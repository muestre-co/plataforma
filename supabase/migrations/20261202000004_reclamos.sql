-- Reclamo de perfiles (regla 1: nada se toca sin autorización del dueño).
-- La persona inicia sesión y pide administrar un negocio: uno que ya está en Muestre o uno
-- nuevo. Muestre verifica que de verdad es del negocio (llamando al número del negocio o con
-- el NIT) y solo entonces la vuelve dueña. Nadie reclama perfiles ajenos para presionar.

create table public.reclamos (
  id              bigint generated always as identity primary key,
  usuario_id      uuid not null,
  -- Negocio que ya existe en Muestre; nulo si es un negocio nuevo.
  negocio_id      uuid references public.negocios(id) on delete cascade,
  nombre_negocio  text not null check (length(nombre_negocio) between 2 and 120),
  sector          text not null,
  nit             text check (nit is null or nit ~ '^[0-9]{6,12}(-?[0-9])?$'),
  municipio       text not null default 'Pereira',
  direccion       text,
  telefono        text not null check (telefono ~ '^\+57[0-9]{10}$'),
  relacion        text not null check (relacion in ('dueno', 'administrador')),
  -- Texto exacto de la autorización que la persona aceptó (regla 1 y Ley 1581).
  texto_autorizacion text not null,
  autorizo        boolean not null check (autorizo),
  estado          text not null default 'pendiente'
                  check (estado in ('pendiente', 'aprobado', 'rechazado', 'retirado')),
  nota_revision   text,
  creado          timestamptz not null default now(),
  revisado        timestamptz
);

create index reclamos_usuario_idx on public.reclamos (usuario_id, creado desc);
create index reclamos_pendientes_idx on public.reclamos (creado) where estado = 'pendiente';
-- Una sola solicitud pendiente por persona y negocio existente.
create unique index reclamos_un_pendiente_idx on public.reclamos (usuario_id, negocio_id)
  where estado = 'pendiente' and negocio_id is not null;

alter table public.reclamos enable row level security;

-- Cada persona ve solo sus solicitudes. Crearlas: solo con pedir_reclamo().
create policy reclamos_propios on public.reclamos
  for select to authenticated
  using (usuario_id = auth.uid());

grant select on public.reclamos to authenticated;
grant all on public.reclamos to service_role;

-- La persona con sesión pide administrar un negocio. Devuelve el id de la solicitud.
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

  insert into public.reclamos (usuario_id, negocio_id, nombre_negocio, sector, nit, municipio,
                               direccion, telefono, relacion, texto_autorizacion, autorizo)
  values (v_usuario, p_negocio_id, trim(p_nombre_negocio), p_sector, nullif(trim(p_nit), ''),
          coalesce(nullif(trim(p_municipio), ''), 'Pereira'), nullif(trim(p_direccion), ''),
          p_telefono, p_relacion, p_texto_autorizacion, true)
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.pedir_reclamo(uuid, text, text, text, text, text, text, text, text, boolean) from public, anon;
grant execute on function public.pedir_reclamo(uuid, text, text, text, text, text, text, text, text, boolean) to authenticated, service_role;

-- Muestre aprueba después de verificar. Si el negocio no existía, lo crea con los datos del
-- reclamo; en ambos casos vuelve dueña a la persona. Solo el servidor (o el equipo desde el
-- panel de Supabase) puede llamarla.
create or replace function public.aprobar_reclamo(p_reclamo bigint, p_slug text default null)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  r public.reclamos;
  v_negocio uuid;
  v_slug text;
  v_ciudad text;
  v_n int := 1;
begin
  select * into r from public.reclamos where id = p_reclamo for update;
  if not found then raise exception 'No existe el reclamo %', p_reclamo; end if;
  if r.estado <> 'pendiente' then raise exception 'El reclamo % ya está %', p_reclamo, r.estado; end if;

  if r.negocio_id is null then
    v_slug := coalesce(p_slug,
      trim(both '-' from regexp_replace(lower(translate(r.nombre_negocio,
        'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunAEIOUUN')), '[^a-z0-9]+', '-', 'g')));
    v_ciudad := case when lower(r.municipio) like 'dosquebradas%' then 'dosquebradas' else 'pereira' end;
    -- Si ya hay un negocio con ese nombre en la misma ciudad y sector, se agrega -2, -3...
    while exists (select 1 from public.negocios
                   where ciudad_slug = v_ciudad and categoria_slug = r.sector
                     and slug = v_slug || case when v_n = 1 then '' else '-' || v_n end) loop
      v_n := v_n + 1;
    end loop;
    if v_n > 1 then v_slug := v_slug || '-' || v_n; end if;
    insert into public.negocios (slug, ciudad_slug, categoria_slug, nombre, nit, telefono, direccion, autorizado)
    values (v_slug, v_ciudad,
            r.sector, r.nombre_negocio, r.nit, r.telefono,
            jsonb_build_object('calle', coalesce(r.direccion, ''), 'municipio', r.municipio),
            true)
    returning id into v_negocio;
  else
    v_negocio := r.negocio_id;
    -- El dueño ya firmó la autorización en el reclamo.
    update public.negocios set autorizado = true where id = v_negocio;
  end if;

  insert into public.miembros (negocio_id, usuario_id, rol)
  values (v_negocio, r.usuario_id, 'dueno')
  on conflict (negocio_id, usuario_id) do update set rol = 'dueno';

  update public.reclamos
     set estado = 'aprobado', revisado = now(), negocio_id = v_negocio
   where id = p_reclamo;

  insert into public.eventos (negocio_id, tipo, fuente, datos)
  values (v_negocio, 'cambio_perfil', 'muestre', jsonb_build_object('que', 'reclamo_aprobado'));
  return v_negocio;
end;
$$;

create or replace function public.rechazar_reclamo(p_reclamo bigint, p_nota text)
returns void
language sql security definer set search_path = public as $$
  update public.reclamos
     set estado = 'rechazado', revisado = now(), nota_revision = p_nota
   where id = p_reclamo and estado = 'pendiente';
$$;

revoke all on function public.aprobar_reclamo(bigint, text) from public, anon, authenticated;
revoke all on function public.rechazar_reclamo(bigint, text) from public, anon, authenticated;
grant execute on function public.aprobar_reclamo(bigint, text) to service_role;
grant execute on function public.rechazar_reclamo(bigint, text) to service_role;
