-- "Conoce al dueño" y tiempo de respuesta en Tejido (inspirado en el anfitrión de Airbnb).
--   - El dueño decide si muestra su nombre y una presentación corta (opcional).
--   - El tiempo de respuesta se calcula con los pedidos reales de Tejido: no se promete,
--     se mide. Solo se publica con 3 o más pedidos recibidos en 90 días, para no juzgar a
--     un negocio por un solo pedido.

alter table public.negocios add column dueno_nombre text check (dueno_nombre is null or length(dueno_nombre) <= 60);
alter table public.negocios add column dueno_cargo  text check (dueno_cargo is null or length(dueno_cargo) <= 60);
alter table public.negocios add column dueno_texto  text check (dueno_texto is null or length(dueno_texto) <= 400);

create or replace function public.tejido_respuesta(p_negocio uuid)
returns table (recibidos int, respondidos int, horas_mediana numeric)
language sql stable security definer set search_path = public as $$
  with d as (
    select dd.estado, dd.creado, dd.respondido
    from public.tejido_destinos dd
    join public.negocios n on n.id = dd.negocio_id
    where dd.negocio_id = p_negocio
      and n.autorizado and not n.retirado and not n.demo
      and dd.creado > now() - interval '90 days'
  )
  select count(*)::int,
         count(*) filter (where estado in ('respondido', 'no_puede'))::int,
         round((percentile_cont(0.5) within group (
           order by extract(epoch from (respondido - creado)) / 3600.0)
           filter (where respondido is not null))::numeric, 1)
  from d
  having count(*) >= 3;
$$;

revoke all on function public.tejido_respuesta(uuid) from public;
grant execute on function public.tejido_respuesta(uuid) to anon, authenticated, service_role;

-- Lo mismo, pero buscando el negocio por su dirección: así el perfil lo pide en paralelo
-- con los demás datos, en una sola ida a la base.
create or replace function public.tejido_respuesta_ruta(p_ciudad text, p_categoria text, p_slug text)
returns table (recibidos int, respondidos int, horas_mediana numeric)
language sql stable security definer set search_path = public as $$
  select r.* from public.negocios n, public.tejido_respuesta(n.id) r
  where n.ciudad_slug = p_ciudad and n.categoria_slug = p_categoria and n.slug = p_slug;
$$;

revoke all on function public.tejido_respuesta_ruta(text, text, text) from public;
grant execute on function public.tejido_respuesta_ruta(text, text, text) to anon, authenticated, service_role;
