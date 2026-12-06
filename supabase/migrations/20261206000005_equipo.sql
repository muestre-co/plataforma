-- Panel interno de Muestre (/equipo).
-- Las personas del equipo (Liz, Santi y quien se agregue) revisan los reclamos y las
-- solicitudes de diagnóstico desde la página, sin la llave secreta y sin el editor SQL.
-- Quién es del equipo se decide solo aquí, desde el editor SQL de Supabase:
--   insert into equipo (usuario_id, nombre) select id, 'Liz' from auth.users where email = '...';

create table public.equipo (
  usuario_id uuid primary key,
  nombre     text not null check (length(nombre) between 2 and 60),
  creado     timestamptz not null default now()
);

alter table public.equipo enable row level security;

-- Cada persona puede ver si ella misma es del equipo (la página lo pregunta así).
-- Nadie agrega ni quita personas desde la aplicación.
create policy equipo_propio on public.equipo
  for select to authenticated
  using (usuario_id = auth.uid());

grant select on public.equipo to authenticated;
grant all on public.equipo to service_role;

create or replace function public.es_equipo()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.equipo where usuario_id = auth.uid());
$$;

revoke all on function public.es_equipo() from public;
grant execute on function public.es_equipo() to anon, authenticated, service_role;

-- Reclamos: correo de quien pide y quién lo revisó.
alter table public.reclamos add column correo text;
alter table public.reclamos add column revisado_por uuid;

-- El equipo ve todos los reclamos (cada persona sigue viendo solo los suyos).
create policy reclamos_equipo on public.reclamos
  for select to authenticated
  using (public.es_equipo());

-- El equipo ve las solicitudes de diagnóstico. Cambiar su estado: solo con
-- equipo_estado_solicitud(), para que nadie toque los datos que dejó la persona.
create policy solicitudes_equipo_ver on public.solicitudes_diagnostico
  for select to authenticated
  using (public.es_equipo());

grant select on public.solicitudes_diagnostico to authenticated;

create or replace function public.equipo_estado_solicitud(p_solicitud bigint, p_estado text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.es_equipo() then
    raise exception 'Solo el equipo de Muestre' using errcode = '42501';
  end if;
  update public.solicitudes_diagnostico set estado = p_estado where id = p_solicitud;
  if not found then
    raise exception 'No existe la solicitud %', p_solicitud using errcode = '02000';
  end if;
end;
$$;

revoke all on function public.equipo_estado_solicitud(bigint, text) from public, anon;
grant execute on function public.equipo_estado_solicitud(bigint, text) to authenticated, service_role;

-- pedir_reclamo ahora guarda también el correo de la sesión.
create or replace function public.pedir_reclamo(
  p_negocio_id     uuid,
  p_nombre_negocio text,
  p_sector         text,
  p_nit            text,
  p_municipio      text,
  p_direccion      text,
  p_telefono       text,
  p_relacion       text,
  p_texto_autorizacion text,
  p_autorizo       boolean
) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_usuario uuid := auth.uid();
  v_correo text := coalesce(
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email',
    nullif(current_setting('request.jwt.claim.email', true), ''));
  v_id bigint;
begin
  if v_usuario is null then
    raise exception 'Hay que iniciar sesión' using errcode = '42501';
  end if;
  if not coalesce(p_autorizo, false) then
    raise exception 'Falta la autorización' using errcode = '23514';
  end if;
  -- Freno contra abusos: máximo 5 solicitudes pendientes por persona.
  if (select count(*) from public.reclamos where usuario_id = v_usuario and estado = 'pendiente') >= 5 then
    raise exception 'Tiene demasiadas solicitudes en revisión' using errcode = '54000';
  end if;
  if p_negocio_id is not null and public.es_miembro(p_negocio_id) then
    raise exception 'Ya administra este negocio' using errcode = '23505';
  end if;

  insert into public.reclamos (usuario_id, correo, negocio_id, nombre_negocio, sector, nit, municipio,
                               direccion, telefono, relacion, texto_autorizacion, autorizo)
  values (v_usuario, lower(v_correo), p_negocio_id, trim(p_nombre_negocio), p_sector, nullif(trim(p_nit), ''),
          coalesce(nullif(trim(p_municipio), ''), 'Pereira'), nullif(trim(p_direccion), ''),
          p_telefono, p_relacion, p_texto_autorizacion, true)
  returning id into v_id;
  return v_id;
end;
$$;

-- Aprobar desde el panel. Regla 1: solo después de llamar al negocio y confirmar que es de
-- quien lo pide; la página exige marcarlo y aquí se vuelve a exigir.
create or replace function public.equipo_aprobar_reclamo(p_reclamo bigint, p_llamada_confirmada boolean)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_negocio uuid;
begin
  if not public.es_equipo() then
    raise exception 'Solo el equipo de Muestre' using errcode = '42501';
  end if;
  if not coalesce(p_llamada_confirmada, false) then
    raise exception 'Primero hay que llamar al negocio' using errcode = '23514';
  end if;
  v_negocio := public.aprobar_reclamo(p_reclamo);
  update public.reclamos set revisado_por = auth.uid() where id = p_reclamo;
  return v_negocio;
end;
$$;

create or replace function public.equipo_rechazar_reclamo(p_reclamo bigint, p_nota text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.es_equipo() then
    raise exception 'Solo el equipo de Muestre' using errcode = '42501';
  end if;
  if length(trim(coalesce(p_nota, ''))) < 5 then
    raise exception 'Escriba el motivo' using errcode = '23514';
  end if;
  update public.reclamos
     set estado = 'rechazado', revisado = now(), nota_revision = trim(p_nota), revisado_por = auth.uid()
   where id = p_reclamo and estado = 'pendiente';
  if not found then
    raise exception 'El reclamo % no está pendiente', p_reclamo using errcode = '55000';
  end if;
end;
$$;

revoke all on function public.equipo_aprobar_reclamo(bigint, boolean) from public, anon;
revoke all on function public.equipo_rechazar_reclamo(bigint, text) from public, anon;
grant execute on function public.equipo_aprobar_reclamo(bigint, boolean) to authenticated, service_role;
grant execute on function public.equipo_rechazar_reclamo(bigint, text) to authenticated, service_role;
