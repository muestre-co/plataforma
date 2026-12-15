-- Tejido, etapa 1: pedidos de cotización entre negocios de la red.
-- Reglas aprobadas (plan estratégico, decisiones 79, 86 y 88-99):
--   - Un pedido le llega a máximo 5 negocios del sector, por turnos. El orden no se vende.
--   - Cada negocio tiene 24 horas para responder.
--   - Gratis aparece y responde; Visible pide hasta 3 al mes; Crece y Líder, sin límite.
--   - Solo piden negocios autorizados (verificados con llamada) que están en Tejido.
--   - Cada proveedor ve solo su propia respuesta; los precios nunca se cruzan entre proveedores.
--   - Muestre conecta; no maneja plata ni cobra comisión.

-- El dueño decide si aparece en Tejido. "prueba" marca los negocios de demostración del
-- proyecto de pruebas: se ven con el sello "De prueba" y se borran antes de abrir.
alter table public.negocios add column en_tejido boolean not null default false;
alter table public.negocios add column prueba boolean not null default false;

create or replace function public.proteger_campos_negocio()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.verificado is distinct from old.verificado
       or new.autorizado is distinct from old.autorizado
       or new.plan is distinct from old.plan
       or new.demo is distinct from old.demo
       or new.prueba is distinct from old.prueba
       or new.nit is distinct from old.nit
       or new.slug is distinct from old.slug
       or new.ciudad_slug is distinct from old.ciudad_slug
       or new.categoria_slug is distinct from old.categoria_slug
       or new.id is distinct from old.id then
      raise exception 'Ese campo solo lo cambia Muestre';
    end if;
  end if;
  return new;
end;
$$;

create table public.tejido_pedidos (
  id          bigint generated always as identity primary key,
  negocio_id  uuid not null references public.negocios(id) on delete cascade,
  usuario_id  uuid not null,
  sector      text not null,
  titulo      text not null check (length(titulo) between 5 and 120),
  detalle     text not null check (length(detalle) between 10 and 2000),
  para_cuando text check (para_cuando is null or length(para_cuando) <= 80),
  municipio   text not null default 'Pereira',
  estado      text not null default 'abierto' check (estado in ('abierto', 'cerrado')),
  vence       timestamptz not null default now() + interval '24 hours',
  creado      timestamptz not null default now()
);

create index tejido_pedidos_negocio_idx on public.tejido_pedidos (negocio_id, creado desc);

comment on table public.tejido_pedidos is
  'Pedido de cotización de un negocio de Tejido a los negocios de un sector.';

create table public.tejido_destinos (
  id         bigint generated always as identity primary key,
  pedido_id  bigint not null references public.tejido_pedidos(id) on delete cascade,
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  estado     text not null default 'pendiente' check (estado in ('pendiente', 'respondido', 'no_puede')),
  respuesta  text check (respuesta is null or length(respuesta) <= 2000),
  valor      bigint check (valor is null or valor between 0 and 100000000000),
  plazo      text check (plazo is null or length(plazo) <= 80),
  respondido timestamptz,
  creado     timestamptz not null default now(),
  unique (pedido_id, negocio_id)
);

create index tejido_destinos_negocio_idx on public.tejido_destinos (negocio_id, creado desc);

comment on table public.tejido_destinos is
  'A qué negocio le llegó cada pedido y qué respondió. Cada proveedor ve solo su fila.';

alter table public.tejido_pedidos enable row level security;
alter table public.tejido_destinos enable row level security;

-- Funciones de apoyo sin recursión entre políticas.
create or replace function public.tejido_pedido_es_mio(p_pedido bigint)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.tejido_pedidos p where p.id = p_pedido and public.es_miembro(p.negocio_id));
$$;

create or replace function public.tejido_me_llego(p_pedido bigint)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.tejido_destinos d where d.pedido_id = p_pedido and public.es_miembro(d.negocio_id));
$$;

revoke all on function public.tejido_pedido_es_mio(bigint) from public;
revoke all on function public.tejido_me_llego(bigint) from public;
grant execute on function public.tejido_pedido_es_mio(bigint) to authenticated, service_role;
grant execute on function public.tejido_me_llego(bigint) to authenticated, service_role;

-- Pedidos: los ve quien pidió y a quien le llegó. El equipo ve todo para moderar.
create policy tejido_pedidos_ver on public.tejido_pedidos
  for select to authenticated
  using (public.es_miembro(negocio_id) or public.tejido_me_llego(id) or public.es_equipo());

-- Respuestas: cada proveedor ve la suya; quien pidió ve todas las de su pedido.
create policy tejido_destinos_ver on public.tejido_destinos
  for select to authenticated
  using (public.es_miembro(negocio_id) or public.tejido_pedido_es_mio(pedido_id) or public.es_equipo());

-- Nadie escribe directo: solo con las funciones de abajo.
grant select on public.tejido_pedidos, public.tejido_destinos to authenticated;
grant all on public.tejido_pedidos, public.tejido_destinos to service_role;

-- Cuántos pedidos puede hacer al mes cada plan (null = sin límite, 0 = no puede pedir).
create or replace function public.tejido_cupo_mes(p_plan text)
returns int
language sql immutable as $$
  select case p_plan
    when 'gratis' then 0
    when 'visible' then 3
    when 'reactivacion' then 3
    else null
  end;
$$;

-- Pedidos usados este mes (hora de Colombia).
create or replace function public.tejido_pedidos_mes(p_negocio uuid)
returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from public.tejido_pedidos
  where negocio_id = p_negocio
    and creado >= date_trunc('month', now() at time zone 'America/Bogota') at time zone 'America/Bogota';
$$;

revoke all on function public.tejido_pedidos_mes(uuid) from public;
grant execute on function public.tejido_pedidos_mes(uuid) to authenticated, service_role;

create or replace function public.tejido_pedir(
  p_negocio     uuid,
  p_sector      text,
  p_titulo      text,
  p_detalle     text,
  p_para_cuando text,
  p_municipio   text
) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_usuario uuid := auth.uid();
  v_neg public.negocios;
  v_cupo int;
  v_id bigint;
  v_destinos int;
begin
  if v_usuario is null then
    raise exception 'Hay que iniciar sesión' using errcode = '42501';
  end if;
  if not public.es_miembro(p_negocio) then
    raise exception 'Ese negocio no es suyo' using errcode = '42501';
  end if;
  select * into v_neg from public.negocios where id = p_negocio;
  if not v_neg.autorizado or v_neg.retirado then
    raise exception 'Su negocio todavía no está verificado' using errcode = '42501';
  end if;
  if not v_neg.en_tejido then
    raise exception 'Primero active Tejido en su perfil' using errcode = '42501';
  end if;
  v_cupo := public.tejido_cupo_mes(v_neg.plan);
  if v_cupo = 0 then
    raise exception 'Con el plan Gratis responde cotizaciones; para pedirlas necesita el plan Visible' using errcode = 'P0001';
  end if;
  if v_cupo is not null and public.tejido_pedidos_mes(p_negocio) >= v_cupo then
    raise exception 'Ya usó sus % pedidos de este mes' , v_cupo using errcode = 'P0001';
  end if;
  -- Freno contra abusos: máximo 10 pedidos abiertos a la vez.
  if (select count(*) from public.tejido_pedidos where negocio_id = p_negocio and estado = 'abierto' and vence > now()) >= 10 then
    raise exception 'Tiene demasiados pedidos abiertos' using errcode = '54000';
  end if;

  insert into public.tejido_pedidos (negocio_id, usuario_id, sector, titulo, detalle, para_cuando, municipio)
  values (p_negocio, v_usuario, p_sector, trim(p_titulo), trim(p_detalle), nullif(trim(p_para_cuando), ''),
          coalesce(nullif(trim(p_municipio), ''), 'Pereira'))
  returning id into v_id;

  -- Turnos: primero los negocios a los que hace más tiempo no les llega un pedido; entre
  -- iguales, al azar. Se prefiere a quien no ha dejado vencer pedidos recientes.
  insert into public.tejido_destinos (pedido_id, negocio_id)
  select v_id, n.id
  from public.negocios n
  left join lateral (
    select max(d.creado) as ultimo,
           count(*) filter (where d.estado = 'pendiente' and p.vence < now() and d.creado > now() - interval '60 days') as vencidos
    from public.tejido_destinos d join public.tejido_pedidos p on p.id = d.pedido_id
    where d.negocio_id = n.id
  ) t on true
  where n.categoria_slug = p_sector
    and n.en_tejido and n.autorizado and not n.retirado and not n.demo
    and n.id <> p_negocio
  order by least(t.vencidos, 3), t.ultimo nulls first, random()
  limit 5;
  get diagnostics v_destinos = row_count;

  if v_destinos = 0 then
    raise exception 'Todavía no hay negocios de ese sector en Tejido' using errcode = 'P0002';
  end if;
  return v_id;
end;
$$;

revoke all on function public.tejido_pedir(uuid, text, text, text, text, text) from public, anon;
grant execute on function public.tejido_pedir(uuid, text, text, text, text, text) to authenticated, service_role;

create or replace function public.tejido_responder(
  p_destino   bigint,
  p_puede     boolean,
  p_respuesta text,
  p_valor     bigint,
  p_plazo     text
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_d public.tejido_destinos;
  v_p public.tejido_pedidos;
begin
  select * into v_d from public.tejido_destinos where id = p_destino;
  if not found or not public.es_miembro(v_d.negocio_id) then
    raise exception 'Ese pedido no le llegó a usted' using errcode = '42501';
  end if;
  if v_d.estado <> 'pendiente' then
    raise exception 'Ya respondió este pedido' using errcode = '23505';
  end if;
  select * into v_p from public.tejido_pedidos where id = v_d.pedido_id;
  if v_p.estado <> 'abierto' or v_p.vence <= now() then
    raise exception 'El pedido ya se cerró' using errcode = 'P0001';
  end if;
  if coalesce(p_puede, false) then
    if length(trim(coalesce(p_respuesta, ''))) < 5 then
      raise exception 'Escriba su propuesta' using errcode = '23514';
    end if;
    update public.tejido_destinos
       set estado = 'respondido', respuesta = trim(p_respuesta), valor = p_valor,
           plazo = nullif(trim(p_plazo), ''), respondido = now()
     where id = p_destino;
  else
    update public.tejido_destinos
       set estado = 'no_puede', respuesta = nullif(trim(p_respuesta), ''), respondido = now()
     where id = p_destino;
  end if;
end;
$$;

revoke all on function public.tejido_responder(bigint, boolean, text, bigint, text) from public, anon;
grant execute on function public.tejido_responder(bigint, boolean, text, bigint, text) to authenticated, service_role;

create or replace function public.tejido_cerrar(p_pedido bigint)
returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.tejido_pedidos set estado = 'cerrado'
   where id = p_pedido and public.es_miembro(negocio_id);
  if not found then
    raise exception 'Ese pedido no es suyo' using errcode = '42501';
  end if;
end;
$$;

revoke all on function public.tejido_cerrar(bigint) from public, anon;
grant execute on function public.tejido_cerrar(bigint) to authenticated, service_role;
