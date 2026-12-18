-- 1) Datos privados del negocio fuera de la lectura pública.
--    El NIT y el plan ya no se leen con la llave pública: ni visitantes ni otros negocios.
--    Cada quien ve los de sus negocios con mis_negocios_privado(); el equipo, con equipo_negocios_privado().
-- 2) Invitaciones: el dueño agrega personas a su negocio por correo. La persona entra a Muestre
--    con ese correo y acepta en su panel. Sin llamadas ni aprobación del equipo (decisión 102).

revoke select on public.negocios from anon, authenticated;
grant select (
  id, slug, ciudad_slug, categoria_slug, nombre, resumen, servicios, direccion, telefono, whatsapp,
  horarios, geo, zona_servicio, enlaces, preguntas, verificado, autorizado, retirado, demo,
  creado, actualizado, prueba, en_tejido, galeria, dueno_nombre, dueno_cargo, dueno_texto
) on public.negocios to anon, authenticated;

create or replace function public.mis_negocios_privado()
returns table (id uuid, plan text, nit text)
language sql stable security definer set search_path = public as $$
  select n.id, n.plan, n.nit
    from public.negocios n
    join public.miembros m on m.negocio_id = n.id
   where m.usuario_id = auth.uid();
$$;

create or replace function public.equipo_negocios_privado()
returns table (id uuid, plan text, nit text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.es_equipo() then
    raise exception 'Solo el equipo' using errcode = '42501';
  end if;
  return query select n.id, n.plan, n.nit from public.negocios n;
end;
$$;

revoke all on function public.mis_negocios_privado() from public, anon;
revoke all on function public.equipo_negocios_privado() from public, anon;
grant execute on function public.mis_negocios_privado() to authenticated;
grant execute on function public.equipo_negocios_privado() to authenticated;

-- Invitaciones ---------------------------------------------------------------
create table public.invitaciones (
  id          bigint generated always as identity primary key,
  negocio_id  uuid not null references public.negocios(id) on delete cascade,
  correo      text not null check (correo = lower(correo) and correo ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  rol         text not null default 'empleado' check (rol in ('dueno', 'empleado')),
  invitado_por uuid not null,
  creado      timestamptz not null default now(),
  aceptada    timestamptz,
  unique (negocio_id, correo)
);
alter table public.invitaciones enable row level security;
-- Nadie lee ni escribe la tabla directo: todo pasa por las funciones de abajo.
revoke all on public.invitaciones from anon, authenticated;

create or replace function public.correo_sesion() returns text
language sql stable as $$
  select lower(coalesce(
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email',
    nullif(current_setting('request.jwt.claim.email', true), '')));
$$;

create or replace function public.es_dueno(p_negocio uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.miembros
                  where negocio_id = p_negocio and usuario_id = auth.uid() and rol = 'dueno');
$$;

-- El dueño invita (máximo 10 invitaciones sin aceptar por negocio).
create or replace function public.invitar_miembro(p_negocio uuid, p_correo text, p_rol text)
returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_correo text := lower(trim(p_correo));
  v_id bigint;
begin
  if not public.es_dueno(p_negocio) then
    raise exception 'Solo el dueño invita' using errcode = '42501';
  end if;
  if p_rol not in ('dueno', 'empleado') then
    raise exception 'Rol no válido' using errcode = '23514';
  end if;
  if v_correo = public.correo_sesion() then
    raise exception 'Ya es usted' using errcode = '23505';
  end if;
  if exists (select 1 from public.miembros m join auth.users u on u.id = m.usuario_id
              where m.negocio_id = p_negocio and lower(u.email) = v_correo) then
    raise exception 'Esa persona ya está en el negocio' using errcode = '23505';
  end if;
  if (select count(*) from public.invitaciones where negocio_id = p_negocio and aceptada is null) >= 10 then
    raise exception 'Demasiadas invitaciones' using errcode = '54000';
  end if;
  insert into public.invitaciones (negocio_id, correo, rol, invitado_por)
  values (p_negocio, v_correo, p_rol, auth.uid())
  on conflict (negocio_id, correo) do update set rol = excluded.rol, creado = now(), aceptada = null,
                                                 invitado_por = excluded.invitado_por
  returning id into v_id;
  return v_id;
end;
$$;

-- El dueño ve quiénes están y a quién invitó.
create or replace function public.equipo_del_negocio(p_negocio uuid)
returns table (tipo text, usuario_id uuid, invitacion_id bigint, correo text, rol text, desde timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.es_miembro(p_negocio) then
    raise exception 'No es su negocio' using errcode = '42501';
  end if;
  return query
    select 'miembro'::text, m.usuario_id, null::bigint, lower(u.email)::text, m.rol, m.creado
      from public.miembros m left join auth.users u on u.id = m.usuario_id
     where m.negocio_id = p_negocio
    union all
    select 'invitacion'::text, null::uuid, i.id, i.correo, i.rol, i.creado
      from public.invitaciones i
     where i.negocio_id = p_negocio and i.aceptada is null
    order by 1 desc, 6;
end;
$$;

create or replace function public.cancelar_invitacion(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare v_neg uuid;
begin
  select negocio_id into v_neg from public.invitaciones where id = p_id and aceptada is null;
  if v_neg is null or not public.es_dueno(v_neg) then
    raise exception 'No se puede cancelar' using errcode = '42501';
  end if;
  delete from public.invitaciones where id = p_id;
end;
$$;

-- El dueño quita a alguien. Nunca deja el negocio sin dueño.
create or replace function public.quitar_miembro(p_negocio uuid, p_usuario uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.es_dueno(p_negocio) then
    raise exception 'Solo el dueño quita personas' using errcode = '42501';
  end if;
  if (select rol from public.miembros where negocio_id = p_negocio and usuario_id = p_usuario) = 'dueno'
     and (select count(*) from public.miembros where negocio_id = p_negocio and rol = 'dueno') <= 1 then
    raise exception 'El negocio no puede quedar sin dueño' using errcode = '23514';
  end if;
  delete from public.miembros where negocio_id = p_negocio and usuario_id = p_usuario;
end;
$$;

-- La persona invitada ve sus invitaciones (por el correo con que entró) y las acepta.
create or replace function public.mis_invitaciones()
returns table (id bigint, negocio_id uuid, negocio text, rol text, creado timestamptz)
language sql stable security definer set search_path = public as $$
  select i.id, i.negocio_id, n.nombre, i.rol, i.creado
    from public.invitaciones i join public.negocios n on n.id = i.negocio_id
   where i.aceptada is null and i.correo = public.correo_sesion() and not n.retirado
   order by i.creado;
$$;

create or replace function public.aceptar_invitacion(p_id bigint) returns uuid
language plpgsql security definer set search_path = public as $$
declare v public.invitaciones;
begin
  if auth.uid() is null then
    raise exception 'Hay que iniciar sesión' using errcode = '42501';
  end if;
  select * into v from public.invitaciones
   where id = p_id and aceptada is null and correo = public.correo_sesion();
  if not found then
    raise exception 'Invitación no encontrada' using errcode = '42501';
  end if;
  insert into public.miembros (negocio_id, usuario_id, rol)
  values (v.negocio_id, auth.uid(), v.rol)
  on conflict (negocio_id, usuario_id) do update set rol = excluded.rol;
  update public.invitaciones set aceptada = now() where id = p_id;
  return v.negocio_id;
end;
$$;

revoke all on function public.es_dueno(uuid) from public, anon;
revoke all on function public.invitar_miembro(uuid, text, text) from public, anon;
revoke all on function public.equipo_del_negocio(uuid) from public, anon;
revoke all on function public.cancelar_invitacion(bigint) from public, anon;
revoke all on function public.quitar_miembro(uuid, uuid) from public, anon;
revoke all on function public.mis_invitaciones() from public, anon;
revoke all on function public.aceptar_invitacion(bigint) from public, anon;
grant execute on function public.es_dueno(uuid) to authenticated;
grant execute on function public.invitar_miembro(uuid, text, text) to authenticated;
grant execute on function public.equipo_del_negocio(uuid) to authenticated;
grant execute on function public.cancelar_invitacion(bigint) to authenticated;
grant execute on function public.quitar_miembro(uuid, uuid) to authenticated;
grant execute on function public.mis_invitaciones() to authenticated;
grant execute on function public.aceptar_invitacion(bigint) to authenticated;
