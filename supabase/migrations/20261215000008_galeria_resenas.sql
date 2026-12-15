-- Perfil más completo: galería de fotos, redes y reseñas verificadas de Tejido.
--
-- Reglas que aplican (plan estratégico):
--   - Estrellas solo con reseñas dejadas en Muestre. Aquí solo puede reseñar un negocio de
--     Tejido que pidió una cotización, recibió respuesta del reseñado y dice que hizo negocio
--     con él: una reseña por pedido. Nadie reseña su propio negocio.
--   - "Negocios que han trabajado con…" sale solo de esas reseñas públicas: la relación se
--     muestra porque quien contrató decidió publicarla.
--   - Las reseñas de clientes finales llegarán con un enlace de invitación (se pide a todos
--     los clientes recientes, nunca solo a los contentos ni a cambio de nada).

-- Galería: lista de fotos [{ "ruta": "<negocio>/<archivo>.webp", "texto": "..." }], máximo 8.
alter table public.negocios add column galeria jsonb not null default '[]'::jsonb
  check (jsonb_typeof(galeria) = 'array' and jsonb_array_length(galeria) <= 8);

-- Las fotos de un negocio solo pueden estar en su propia carpeta.
create or replace function public.galeria_valida(p_negocio uuid, p_galeria jsonb)
returns boolean
language sql immutable as $$
  select coalesce(bool_and(
           jsonb_typeof(f) = 'object'
           and (f ->> 'ruta') ~ ('^' || p_negocio::text || '/[A-Za-z0-9_-]{6,64}\.(webp|jpg|jpeg|png)$')
           and length(coalesce(f ->> 'texto', '')) <= 120), true)
  from jsonb_array_elements(p_galeria) f;
$$;

alter table public.negocios add constraint negocios_galeria_propia check (public.galeria_valida(id, galeria));

-- Redes y enlaces (ya existía la columna enlaces): solo direcciones https y máximo 8.
create or replace function public.enlaces_validos(p_enlaces text[])
returns boolean
language sql immutable as $$
  select cardinality(p_enlaces) <= 8
     and not exists (select 1 from unnest(p_enlaces) e where e !~ '^https://[^\s<>"]+$' or length(e) > 300);
$$;

alter table public.negocios add constraint negocios_enlaces_validos check (public.enlaces_validos(enlaces));

-- Carpeta pública de fotos en Storage: 3 MB por foto, solo imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('galeria', 'galeria', true, 3145728, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- La carpeta de cada negocio (su id) solo la tocan sus miembros.
create or replace function public.carpeta_es_mia(p_nombre text)
returns boolean
language plpgsql stable security definer set search_path = public as $$
declare
  v_carpeta text := (storage.foldername(p_nombre))[1];
begin
  if v_carpeta is null or v_carpeta !~ '^[0-9a-f-]{36}$' then
    return false;
  end if;
  return public.es_miembro(v_carpeta::uuid);
end;
$$;

revoke all on function public.carpeta_es_mia(text) from public;
grant execute on function public.carpeta_es_mia(text) to authenticated, service_role;

create policy galeria_subir on storage.objects
  for insert to authenticated
  with check (bucket_id = 'galeria' and public.carpeta_es_mia(name));
create policy galeria_cambiar on storage.objects
  for update to authenticated
  using (bucket_id = 'galeria' and public.carpeta_es_mia(name))
  with check (bucket_id = 'galeria' and public.carpeta_es_mia(name));
create policy galeria_borrar on storage.objects
  for delete to authenticated
  using (bucket_id = 'galeria' and public.carpeta_es_mia(name));
create policy galeria_ver_propias on storage.objects
  for select to authenticated
  using (bucket_id = 'galeria' and public.carpeta_es_mia(name));

-- ---------------------------------------------------------------------------
-- Reseñas verificadas de Tejido
-- ---------------------------------------------------------------------------
alter table public.tejido_pedidos add column elegido_id uuid references public.negocios(id) on delete set null;

create table public.resenas (
  id          bigint generated always as identity primary key,
  negocio_id  uuid not null references public.negocios(id) on delete cascade,  -- a quién
  autor_id    uuid not null references public.negocios(id) on delete cascade,  -- negocio que contrató
  pedido_id   bigint not null unique references public.tejido_pedidos(id) on delete cascade,
  usuario_id  uuid not null,
  estrellas   int not null check (estrellas between 1 and 5),
  texto       text not null check (length(texto) between 10 and 1000),
  publica     boolean not null default true,
  oculta      boolean not null default false,  -- el equipo la oculta si incumple las reglas
  creado      timestamptz not null default now(),
  check (negocio_id <> autor_id)
);

create index resenas_negocio_idx on public.resenas (negocio_id, creado desc);

comment on table public.resenas is
  'Reseña de un negocio de Tejido que contrató al reseñado por un pedido. Una por pedido.';

alter table public.resenas enable row level security;

-- Cualquiera ve las reseñas públicas entre perfiles publicados.
create policy resenas_publicas on public.resenas
  for select to anon, authenticated
  using (
    publica and not oculta
    and exists (select 1 from public.negocios n where n.id = negocio_id and n.autorizado and not n.retirado and not n.demo)
    and exists (select 1 from public.negocios n where n.id = autor_id and n.autorizado and not n.retirado and not n.demo)
  );

-- Cada negocio ve las que escribió y las que recibió; el equipo, todas.
create policy resenas_propias on public.resenas
  for select to authenticated
  using (public.es_miembro(autor_id) or public.es_miembro(negocio_id) or public.es_equipo());

grant select on public.resenas to anon, authenticated;
grant all on public.resenas to service_role;

create or replace function public.tejido_resenar(
  p_pedido    bigint,
  p_elegido   uuid,
  p_estrellas int,
  p_texto     text,
  p_publica   boolean
) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_p public.tejido_pedidos;
  v_id bigint;
begin
  select * into v_p from public.tejido_pedidos where id = p_pedido;
  if not found or not public.es_miembro(v_p.negocio_id) then
    raise exception 'Ese pedido no es suyo' using errcode = '42501';
  end if;
  if not exists (select 1 from public.tejido_destinos
                 where pedido_id = p_pedido and negocio_id = p_elegido and estado = 'respondido') then
    raise exception 'Solo puede reseñar a un negocio que le respondió este pedido' using errcode = '23514';
  end if;
  if exists (select 1 from public.resenas where pedido_id = p_pedido) then
    raise exception 'Ya dejó la reseña de este pedido' using errcode = '23505';
  end if;
  if p_estrellas is null or p_estrellas not between 1 and 5 then
    raise exception 'Escoja de 1 a 5 estrellas' using errcode = '23514';
  end if;
  if length(trim(coalesce(p_texto, ''))) < 10 then
    raise exception 'Cuente en una frase cómo le fue' using errcode = '23514';
  end if;

  update public.tejido_pedidos set elegido_id = p_elegido, estado = 'cerrado' where id = p_pedido;
  insert into public.resenas (negocio_id, autor_id, pedido_id, usuario_id, estrellas, texto, publica)
  values (p_elegido, v_p.negocio_id, p_pedido, auth.uid(), p_estrellas, trim(p_texto), coalesce(p_publica, true))
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.tejido_resenar(bigint, uuid, int, text, boolean) from public, anon;
grant execute on function public.tejido_resenar(bigint, uuid, int, text, boolean) to authenticated, service_role;

-- El equipo puede ocultar una reseña que incumpla las reglas (nunca editarla).
create or replace function public.equipo_ocultar_resena(p_resena bigint, p_oculta boolean)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.es_equipo() then
    raise exception 'Solo el equipo de Muestre' using errcode = '42501';
  end if;
  update public.resenas set oculta = coalesce(p_oculta, true) where id = p_resena;
end;
$$;

revoke all on function public.equipo_ocultar_resena(bigint, boolean) from public, anon;
grant execute on function public.equipo_ocultar_resena(bigint, boolean) to authenticated, service_role;
