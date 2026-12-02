-- Base de datos de Muestre: decisiones de arquitectura aprobadas el 2 de diciembre de 2026.
--   Punto 2: seguridad por fila (RLS). Cada negocio ve solo lo suyo, y la base lo impone
--            aunque haya un error en la página.
--   Punto 3: cola de trabajos con reintentos (WhatsApp, IndexNow, correos).
--   Punto 4: webhooks de Meta y Wompi procesados una sola vez.
--   Punto 5: registro y tope de gasto de Claude.
--   Punto 6: una sola tabla de eventos para el tablero y el informe mensual.
--
-- Roles de Supabase: "anon" (visitante), "authenticated" (persona con sesión) y
-- "service_role" (el servidor). service_role se salta RLS; las tablas internas solo las
-- toca el servidor.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Negocios y quién los administra
-- ---------------------------------------------------------------------------

create table public.negocios (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null,
  ciudad_slug     text not null default 'pereira',
  categoria_slug  text not null,
  nombre          text not null,
  nit             text,
  resumen         text not null default '',
  servicios       text[] not null default '{}',
  direccion       jsonb not null default '{}'::jsonb,
  telefono        text,
  whatsapp        text,
  horarios        jsonb not null default '[]'::jsonb,
  geo             jsonb,
  zona_servicio   text[] not null default '{}',
  enlaces         text[] not null default '{}',
  preguntas       jsonb not null default '[]'::jsonb,
  -- Sello Verificado: solo con NIT confirmado. Lo pone el servidor, nunca el dueño.
  verificado      boolean not null default false,
  -- Regla 1: sin autorización firmada del dueño el perfil no se publica.
  autorizado      boolean not null default false,
  -- El dueño pidió retirar su perfil (regla 6: retirar debe ser fácil).
  retirado        boolean not null default false,
  demo            boolean not null default false,
  plan            text not null default 'gratis'
                  check (plan in ('gratis', 'visible', 'crece', 'lider', 'reactivacion')),
  creado          timestamptz not null default now(),
  actualizado     timestamptz not null default now(),
  unique (ciudad_slug, categoria_slug, slug),
  check (telefono is null or telefono ~ '^\+[0-9]{8,15}$'),
  check (whatsapp is null or whatsapp ~ '^\+[0-9]{8,15}$')
);

comment on table public.negocios is
  'Un perfil de negocio. Público solo si está autorizado, no retirado y no es de ejemplo.';

create table public.miembros (
  negocio_id  uuid not null references public.negocios(id) on delete cascade,
  usuario_id  uuid not null,
  rol         text not null default 'dueno' check (rol in ('dueno', 'empleado')),
  creado      timestamptz not null default now(),
  primary key (negocio_id, usuario_id)
);

create index miembros_usuario_idx on public.miembros (usuario_id);

comment on table public.miembros is
  'Quién administra cada negocio. La crea el servidor al confirmar el reclamo del perfil.';

-- Funciones de apoyo. SECURITY DEFINER para que la consulta a miembros no dependa de su
-- propia política (evita recursión) y con search_path fijo por seguridad.
create or replace function public.es_miembro(p_negocio uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.miembros m
    where m.negocio_id = p_negocio and m.usuario_id = auth.uid()
  );
$$;

create or replace function public.es_dueno(p_negocio uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.miembros m
    where m.negocio_id = p_negocio and m.usuario_id = auth.uid() and m.rol = 'dueno'
  );
$$;

revoke all on function public.es_miembro(uuid) from public;
revoke all on function public.es_dueno(uuid) from public;
grant execute on function public.es_miembro(uuid) to anon, authenticated, service_role;
grant execute on function public.es_dueno(uuid) to anon, authenticated, service_role;

-- Fecha de actualización automática.
create or replace function public.tocar_actualizado()
returns trigger language plpgsql as $$
begin
  new.actualizado := now();
  return new;
end;
$$;

create trigger negocios_actualizado before update on public.negocios
  for each row execute function public.tocar_actualizado();

-- El dueño puede editar su perfil, pero no los campos que decide Muestre.
create or replace function public.proteger_campos_negocio()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.verificado is distinct from old.verificado
       or new.autorizado is distinct from old.autorizado
       or new.plan is distinct from old.plan
       or new.demo is distinct from old.demo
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

create trigger negocios_campos_protegidos before update on public.negocios
  for each row execute function public.proteger_campos_negocio();

alter table public.negocios enable row level security;
alter table public.miembros enable row level security;

-- Cualquiera ve los perfiles publicables; cada miembro ve además el suyo aunque no esté
-- publicado.
create policy negocios_publicos on public.negocios
  for select to anon, authenticated
  using (autorizado and not retirado and not demo);

create policy negocios_propios_ver on public.negocios
  for select to authenticated
  using (public.es_miembro(id));

create policy negocios_propios_editar on public.negocios
  for update to authenticated
  using (public.es_miembro(id))
  with check (public.es_miembro(id));

-- Crear y borrar negocios es cosa del servidor (reclamo verificado, retiro).

create policy miembros_ver_propios on public.miembros
  for select to authenticated
  using (usuario_id = auth.uid() or public.es_dueno(negocio_id));

-- ---------------------------------------------------------------------------
-- Punto 6: eventos
-- ---------------------------------------------------------------------------

create table public.eventos (
  id          bigint generated always as identity primary key,
  negocio_id  uuid references public.negocios(id) on delete cascade,
  tipo        text not null check (tipo in (
                'vista_perfil', 'clic_llamar', 'clic_whatsapp', 'clic_como_llegar',
                'clic_sitio', 'escaneo_qr', 'resena_pedida', 'resena_nueva',
                'mensaje_recibido', 'mensaje_enviado', 'cotizacion_pedida',
                'cotizacion_respondida', 'mencion_ia', 'cambio_perfil',
                'plan_cambiado', 'pago_recibido', 'diagnostico_hecho')),
  -- Dónde pasó: 'muestre', 'google', 'bing', 'apple', 'whatsapp', 'tejido', 'chatgpt'...
  fuente      text not null default 'muestre',
  ocurrio     timestamptz not null default now(),
  -- Sin datos personales: nada de nombres, teléfonos ni textos de mensajes (Ley 1581).
  datos       jsonb not null default '{}'::jsonb,
  -- Para no contar dos veces lo que llega repetido de otra plataforma.
  clave_unica text unique
);

create index eventos_negocio_fecha_idx on public.eventos (negocio_id, ocurrio desc);
create index eventos_tipo_fecha_idx on public.eventos (tipo, ocurrio desc);

alter table public.eventos enable row level security;

-- El dueño lee los eventos de su negocio. Los escribe solo el servidor.
create policy eventos_propios on public.eventos
  for select to authenticated
  using (negocio_id is not null and public.es_miembro(negocio_id));

-- Resumen mensual para el tablero y el informe. security_invoker: respeta RLS de quien
-- consulta, así cada dueño ve solo sus números.
create view public.eventos_por_mes
with (security_invoker = true) as
select
  negocio_id,
  date_trunc('month', ocurrio at time zone 'America/Bogota')::date as mes,
  tipo,
  fuente,
  count(*)::int as total
from public.eventos
group by 1, 2, 3, 4;

-- ---------------------------------------------------------------------------
-- Punto 3: cola de trabajos con reintentos
-- ---------------------------------------------------------------------------

create table public.trabajos (
  id          bigint generated always as identity primary key,
  tipo        text not null check (tipo in ('whatsapp', 'indexnow', 'correo', 'informe_mensual')),
  datos       jsonb not null,
  estado      text not null default 'pendiente'
              check (estado in ('pendiente', 'en_curso', 'hecho', 'fallido')),
  intentos    int not null default 0,
  max_intentos int not null default 5,
  correr_desde timestamptz not null default now(),
  ultimo_error text,
  -- Evita encolar dos veces el mismo envío.
  clave_unica text unique,
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now()
);

create index trabajos_listos_idx on public.trabajos (correr_desde)
  where estado = 'pendiente';

create trigger trabajos_actualizado before update on public.trabajos
  for each row execute function public.tocar_actualizado();

alter table public.trabajos enable row level security;
-- Sin políticas: solo el servidor (service_role) la usa.

-- Toma hasta p_cuantos trabajos listos sin que dos procesos tomen el mismo.
create or replace function public.tomar_trabajos(p_cuantos int default 10)
returns setof public.trabajos
language sql security definer set search_path = public as $$
  update public.trabajos t
     set estado = 'en_curso', intentos = t.intentos + 1
   where t.id in (
     select id from public.trabajos
      where estado = 'pendiente' and correr_desde <= now()
      order by correr_desde
      limit p_cuantos
      for update skip locked)
  returning t.*;
$$;

-- Marca el resultado. Si falló, reintenta con espera creciente (1, 4, 9, 16 minutos...)
-- hasta max_intentos; después queda 'fallido' para que una persona lo revise.
create or replace function public.terminar_trabajo(p_id bigint, p_error text default null)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_error is null then
    update public.trabajos set estado = 'hecho', ultimo_error = null where id = p_id;
  else
    update public.trabajos
       set ultimo_error = p_error,
           estado = case when intentos >= max_intentos then 'fallido' else 'pendiente' end,
           correr_desde = now() + make_interval(mins => intentos * intentos)
     where id = p_id;
  end if;
end;
$$;

revoke all on function public.tomar_trabajos(int) from public, anon, authenticated;
revoke all on function public.terminar_trabajo(bigint, text) from public, anon, authenticated;
grant execute on function public.tomar_trabajos(int) to service_role;
grant execute on function public.terminar_trabajo(bigint, text) to service_role;

-- ---------------------------------------------------------------------------
-- Punto 4: webhooks recibidos una sola vez
-- ---------------------------------------------------------------------------

create table public.webhooks_recibidos (
  proveedor   text not null check (proveedor in ('meta', 'wompi')),
  -- Identificador que manda el proveedor (id del mensaje o de la transacción).
  id_externo  text not null,
  recibido    timestamptz not null default now(),
  procesado   timestamptz,
  primary key (proveedor, id_externo)
);

alter table public.webhooks_recibidos enable row level security;
-- Sin políticas: solo el servidor. La firma se valida en el código antes de insertar;
-- si el insert choca con la llave primaria, el aviso ya se procesó y se ignora.

-- ---------------------------------------------------------------------------
-- Punto 5: uso y tope de gasto de Claude
-- ---------------------------------------------------------------------------

create table public.uso_ia (
  id            bigint generated always as identity primary key,
  negocio_id    uuid references public.negocios(id) on delete set null,
  proposito     text not null check (proposito in ('agente', 'diagnostico', 'borrador_resena', 'informe', 'otro')),
  modelo        text not null,
  tokens_entrada int not null default 0,
  tokens_salida  int not null default 0,
  costo_usd     numeric(10, 5) not null default 0,
  -- Lo que respondió el agente, para revisar si un cliente reclama.
  respuesta     text,
  creado        timestamptz not null default now()
);

create index uso_ia_mes_idx on public.uso_ia (creado);
create index uso_ia_negocio_mes_idx on public.uso_ia (negocio_id, creado);

alter table public.uso_ia enable row level security;
-- Sin políticas: solo el servidor.

create table public.limites_ia (
  id               boolean primary key default true check (id),
  tope_mes_usd     numeric(10, 2) not null default 150,
  tope_negocio_usd numeric(10, 2) not null default 3
);

insert into public.limites_ia default values;

alter table public.limites_ia enable row level security;

-- El servidor la llama antes de cada llamada a Claude: falso si se pasaría del tope.
create or replace function public.puede_usar_ia(p_negocio uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  with lim as (select * from public.limites_ia),
       mes as (select date_trunc('month', now() at time zone 'America/Bogota') at time zone 'America/Bogota' as inicio)
  select
    (select coalesce(sum(costo_usd), 0) from public.uso_ia, mes where creado >= mes.inicio)
      < (select tope_mes_usd from lim)
    and (
      p_negocio is null or
      (select coalesce(sum(costo_usd), 0) from public.uso_ia, mes
        where negocio_id = p_negocio and creado >= mes.inicio)
      < (select tope_negocio_usd from lim)
    );
$$;

revoke all on function public.puede_usar_ia(uuid) from public, anon, authenticated;
grant execute on function public.puede_usar_ia(uuid) to service_role;
