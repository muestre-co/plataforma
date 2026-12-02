-- Permisos explícitos. Los proyectos de Supabase se crearon sin "dar acceso automático a
-- tablas nuevas", así que cada rol recibe solo lo que necesita. La seguridad por fila (RLS)
-- sigue decidiendo qué filas ve cada quien.

grant usage on schema public to anon, authenticated, service_role;

-- Visitantes y dueños: leer perfiles; los dueños, además, editar el suyo (RLS y el
-- disparador de campos protegidos limitan qué filas y qué columnas).
grant select on public.negocios to anon, authenticated;
grant update on public.negocios to authenticated;

-- Dueños: leer sus miembros, sus eventos y su resumen mensual.
grant select on public.miembros, public.eventos, public.eventos_por_mes to authenticated;

-- El servidor: todo, en todas las tablas y secuencias, también las que vengan después.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
