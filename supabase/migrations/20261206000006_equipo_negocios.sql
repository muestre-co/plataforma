-- El equipo ve todos los negocios (también los no publicados o retirados) en /equipo.
create policy negocios_equipo on public.negocios
  for select to authenticated
  using (public.es_equipo());

-- Y quién administra cada uno.
create policy miembros_equipo on public.miembros
  for select to authenticated
  using (public.es_equipo());
