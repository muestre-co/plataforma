-- Pruebas de seguridad por fila. Si algo falla, el script se detiene con error.
\set ON_ERROR_STOP on
-- Sin permisos extra: se prueban solo los que dan las migraciones (como en los proyectos
-- de Supabase de Muestre, creados sin acceso automático a tablas nuevas). Para el caso en
-- que Supabase sí dé todos los permisos, correr con -v todos=1.
\if :{?todos}
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
\endif

-- Datos: dos negocios con dueños distintos, uno sin autorizar y uno de ejemplo.
insert into negocios (id, slug, categoria_slug, nombre, autorizado) values
 ('00000000-0000-0000-0000-00000000000a','ferreteria-a','ferreterias','Ferretería A', true),
 ('00000000-0000-0000-0000-00000000000b','pinturas-b','pintores','Pinturas B', false);
insert into negocios (slug, categoria_slug, nombre, autorizado, demo) values
 ('ejemplo','electricistas','Ejemplo', true, true);
insert into miembros values
 ('00000000-0000-0000-0000-00000000000a','11111111-1111-1111-1111-111111111111','dueno'),
 ('00000000-0000-0000-0000-00000000000b','22222222-2222-2222-2222-222222222222','dueno');
insert into eventos (negocio_id, tipo, fuente) values
 ('00000000-0000-0000-0000-00000000000a','vista_perfil','google'),
 ('00000000-0000-0000-0000-00000000000a','clic_whatsapp','muestre'),
 ('00000000-0000-0000-0000-00000000000b','vista_perfil','google');

create function pg_temp.debe(cond boolean, que text) returns void language plpgsql as $$
begin if not cond then raise exception 'FALLÓ: %', que; end if; raise notice 'ok: %', que; end $$;

-- Pasa si la consulta no devuelve filas o si el rol ni siquiera tiene permiso de leer.
create function pg_temp.no_ve(consulta text, que text) returns void language plpgsql as $$
declare n bigint;
begin
  execute 'select count(*) from (' || consulta || ') x' into n;
  if n <> 0 then raise exception 'FALLÓ: %', que; end if;
  raise notice 'ok: %', que;
exception when insufficient_privilege then raise notice 'ok: %', que;
end $$;

-- Visitante: solo el perfil publicable.
set role anon;
select pg_temp.debe((select count(*) from negocios) = 1, 'el visitante ve solo el perfil autorizado y real');
select pg_temp.no_ve('select * from eventos', 'el visitante no ve eventos');
reset role;

-- Dueño de B (perfil sin autorizar): ve su negocio y sus eventos, no los de A.
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select pg_temp.debe((select count(*) from negocios where slug='pinturas-b') = 1, 'el dueño ve su perfil aunque no esté publicado');
select pg_temp.debe((select count(*) from eventos) = 1, 'el dueño ve solo los eventos de su negocio');
select pg_temp.debe((select coalesce(sum(total),0) from eventos_por_mes) = 1, 'el resumen mensual respeta la seguridad por fila');
select pg_temp.debe((select count(*) from miembros) = 1, 'el dueño ve solo sus miembros');
-- Intenta editar el negocio de A: no lo toca.
update negocios set nombre = 'hackeado' where slug = 'ferreteria-a';
reset role;
select pg_temp.debe((select nombre from negocios where slug='ferreteria-a') = 'Ferretería A', 'un dueño no puede editar el negocio de otro');

-- Dueño de B edita su resumen: sí. Intenta ponerse el sello Verificado: no.
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
update negocios set resumen = 'Pintura de casas' where slug = 'pinturas-b';
do $$ begin
  update negocios set verificado = true where slug = 'pinturas-b';
  raise exception 'FALLÓ: el dueño pudo ponerse el sello';
exception when raise_exception then
  if sqlerrm like 'FALLÓ%' then raise; end if;
  raise notice 'ok: el dueño no puede ponerse el sello Verificado ni autorizarse solo';
end $$;
reset role;
select pg_temp.debe((select resumen from negocios where slug='pinturas-b') = 'Pintura de casas', 'el dueño sí edita su resumen');

-- Usuario sin negocio: no ve eventos ni perfiles privados.
set role authenticated;
select set_config('request.jwt.claim.sub','33333333-3333-3333-3333-333333333333',false);
select pg_temp.debe((select count(*) from eventos) = 0, 'una persona sin negocio no ve eventos');
select pg_temp.debe((select count(*) from negocios) = 1, 'una persona sin negocio ve solo perfiles públicos');
reset role;

-- Tablas internas: cerradas para personas, aunque tengan permisos de tabla.
set role service_role;
insert into trabajos (tipo, datos) values ('correo','{}');
insert into uso_ia (proposito, modelo, respuesta) values ('agente','prueba','texto privado');
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select pg_temp.no_ve('select * from trabajos', 'la cola de trabajos está cerrada para personas');
select pg_temp.no_ve('select * from uso_ia', 'las respuestas guardadas del agente están cerradas para personas');
select pg_temp.no_ve('select * from webhooks_recibidos', 'los avisos de pago están cerrados para personas');
do $$ begin
  insert into solicitudes_diagnostico (negocio, sector, contacto, whatsapp, autorizo, texto_autorizacion)
  values ('X','otro','Y','+573101234567', true, 'texto');
  raise exception 'FALLÓ: una persona escribió directo en las solicitudes';
exception when insufficient_privilege then raise notice 'ok: las solicitudes de diagnóstico solo las guarda el servidor';
end $$;
do $$ begin
  insert into negocios (slug, categoria_slug, nombre, autorizado) values ('falso','x','Falso', true);
  raise exception 'FALLÓ: una persona creó un negocio';
exception when insufficient_privilege then raise notice 'ok: una persona no puede crear negocios';
end $$;
do $$ begin
  insert into eventos (negocio_id, tipo) values ('00000000-0000-0000-0000-00000000000b','vista_perfil');
  raise exception 'FALLÓ: una persona inventó eventos';
exception when insufficient_privilege then raise notice 'ok: una persona no puede inventar visitas ni clics';
end $$;
do $$ begin
  insert into miembros values ('00000000-0000-0000-0000-00000000000a','22222222-2222-2222-2222-222222222222','dueno');
  raise exception 'FALLÓ: una persona se hizo dueña de otro negocio';
exception when insufficient_privilege then raise notice 'ok: nadie se hace dueño de un negocio ajeno';
end $$;
do $$ begin delete from negocios where slug = 'ferreteria-a'; exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.debe((select count(*) from negocios where slug='ferreteria-a') = 1, 'una persona no puede borrar negocios');
set role authenticated;
do $$ begin
  perform public.tomar_trabajos(1);
  raise exception 'FALLÓ: una persona pudo tomar trabajos';
exception when insufficient_privilege then raise notice 'ok: solo el servidor toma trabajos';
end $$;
reset role;

-- Punto 3: cola con reintentos.
set role service_role;
delete from trabajos;
delete from uso_ia;
insert into trabajos (tipo, datos, clave_unica) values ('whatsapp','{"plantilla":"x"}','envio-1');
do $$ begin
  insert into trabajos (tipo, datos, clave_unica) values ('whatsapp','{"plantilla":"x"}','envio-1');
  raise exception 'FALLÓ: se encoló dos veces';
exception when unique_violation then raise notice 'ok: el mismo envío no se encola dos veces';
end $$;
select pg_temp.debe((select count(*) from tomar_trabajos(10)) = 1, 'el servidor toma el trabajo listo');
select pg_temp.debe((select count(*) from tomar_trabajos(10)) = 0, 'un trabajo en curso no lo toma otro proceso');
select terminar_trabajo((select id from trabajos where clave_unica='envio-1'), 'Meta no respondió');
select pg_temp.debe((select estado = 'pendiente' and correr_desde > now() from trabajos where clave_unica='envio-1'), 'si falla, vuelve a la cola con espera');
update trabajos set intentos = 5, estado='en_curso' where clave_unica='envio-1';
select terminar_trabajo((select id from trabajos where clave_unica='envio-1'), 'otra vez');
select pg_temp.debe((select estado from trabajos where clave_unica='envio-1') = 'fallido', 'tras 5 intentos queda fallido para revisión');

-- Punto 4: webhook una sola vez.
insert into webhooks_recibidos (proveedor, id_externo) values ('wompi','tx-1');
do $$ begin
  insert into webhooks_recibidos (proveedor, id_externo) values ('wompi','tx-1');
  raise exception 'FALLÓ: el mismo pago se registró dos veces';
exception when unique_violation then raise notice 'ok: el mismo aviso de pago se procesa una sola vez';
end $$;

-- Solicitudes de diagnóstico: exigen autorización y celular válido.
insert into solicitudes_diagnostico (negocio, sector, contacto, whatsapp, autorizo, texto_autorizacion)
values ('Hotel de prueba','hoteles-y-restaurantes','Liz','+573101234567', true, 'texto');
do $$ begin
  insert into solicitudes_diagnostico (negocio, sector, contacto, whatsapp, autorizo, texto_autorizacion)
  values ('Hotel','otro','Liz','+573101234567', false, 'texto');
  raise exception 'FALLÓ: se guardó una solicitud sin autorización';
exception when check_violation then raise notice 'ok: sin autorización no se guarda la solicitud';
end $$;
do $$ begin
  insert into solicitudes_diagnostico (negocio, sector, contacto, whatsapp, autorizo, texto_autorizacion)
  values ('Hotel','otro','Liz','12345', true, 'texto');
  raise exception 'FALLÓ: se guardó un celular inválido';
exception when check_violation then raise notice 'ok: el celular debe ser de Colombia y completo';
end $$;

-- Punto 5: tope de Claude.
select pg_temp.debe(puede_usar_ia('00000000-0000-0000-0000-00000000000a'), 'sin gasto, se puede usar Claude');
insert into uso_ia (negocio_id, proposito, modelo, costo_usd) values ('00000000-0000-0000-0000-00000000000a','agente','prueba',3.10);
select pg_temp.debe(not puede_usar_ia('00000000-0000-0000-0000-00000000000a'), 'pasado el tope del negocio, se frena');
select pg_temp.debe(puede_usar_ia('00000000-0000-0000-0000-00000000000b'), 'el tope de un negocio no frena a los demás');
reset role;

-- Reclamos: pedir, ver los propios, aprobar solo el servidor.
set role authenticated;
select set_config('request.jwt.claim.sub','44444444-4444-4444-4444-444444444444',false);
select pg_temp.debe(
  pedir_reclamo(null, 'Aseo Brillante', 'limpieza-y-mantenimiento', '900123456', 'Pereira', 'Calle 1', '+573101112233', 'dueno', 'texto', true) > 0,
  'una persona con sesión pide administrar un negocio nuevo');
select pedir_reclamo('00000000-0000-0000-0000-00000000000a', 'Ferretería A', 'ferreterias-y-materiales', null, 'Pereira', null, '+573104445566', 'administrador', 'texto', true);
do $$ begin
  perform pedir_reclamo('00000000-0000-0000-0000-00000000000a', 'Ferretería A', 'ferreterias-y-materiales', null, 'Pereira', null, '+573104445566', 'administrador', 'texto', true);
  raise exception 'FALLÓ: se pidió dos veces el mismo negocio';
exception when unique_violation then raise notice 'ok: no se repite una solicitud pendiente del mismo negocio';
end $$;
do $$ begin
  perform pedir_reclamo(null, 'Sin permiso', 'comercio-y-distribucion', null, 'Pereira', null, '+573101112233', 'dueno', 'texto', false);
  raise exception 'FALLÓ: se pidió sin autorización';
exception when check_violation then raise notice 'ok: sin autorización no hay solicitud';
end $$;
do $$ begin
  insert into reclamos (usuario_id, nombre_negocio, sector, telefono, relacion, texto_autorizacion, autorizo)
  values ('44444444-4444-4444-4444-444444444444', 'Directo', 'otro', '+573101112233', 'dueno', 't', true);
  raise exception 'FALLÓ: se insertó un reclamo sin la función';
exception when insufficient_privilege then raise notice 'ok: los reclamos solo se crean con la función';
end $$;
select pg_temp.debe((select count(*) from reclamos) = 2, 'la persona ve sus dos solicitudes');
do $$ begin
  perform aprobar_reclamo((select min(id) from reclamos));
  raise exception 'FALLÓ: una persona aprobó su propio reclamo';
exception when insufficient_privilege then raise notice 'ok: nadie aprueba su propio reclamo';
end $$;
select pg_temp.debe((select count(*) from negocios where slug = 'pinturas-b') = 0, 'quien pide un reclamo todavía no ve perfiles privados');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select pg_temp.debe((select count(*) from reclamos) = 0, 'una persona no ve las solicitudes de otra');
do $$ begin
  perform pedir_reclamo('00000000-0000-0000-0000-00000000000b', 'Pinturas B', 'construccion-y-oficios', null, 'Pereira', null, '+573101112233', 'dueno', 'texto', true);
  raise exception 'FALLÓ: pidió un negocio que ya administra';
exception when unique_violation then raise notice 'ok: no se pide un negocio que ya administra';
end $$;
reset role;

set role anon;
select set_config('request.jwt.claim.sub','',false);
do $$ begin
  perform pedir_reclamo(null, 'Anónimo', 'otro', null, 'Pereira', null, '+573101112233', 'dueno', 'texto', true);
  raise exception 'FALLÓ: un visitante sin sesión pidió un reclamo';
exception when insufficient_privilege then raise notice 'ok: sin sesión no se puede pedir un reclamo';
end $$;
reset role;

-- El servidor aprueba: crea el negocio nuevo y vuelve dueña a la persona.
set role service_role;
select pg_temp.debe(aprobar_reclamo((select id from reclamos where nombre_negocio = 'Aseo Brillante')) is not null, 'Muestre aprueba el reclamo');
reset role;
select pg_temp.debe((select autorizado from negocios where slug = 'aseo-brillante'), 'el negocio aprobado queda creado y autorizado');
set role authenticated;
select set_config('request.jwt.claim.sub','44444444-4444-4444-4444-444444444444',false);
select pg_temp.debe((select count(*) from miembros m join negocios n on n.id = m.negocio_id where n.slug = 'aseo-brillante') = 1, 'tras la aprobación la persona es dueña de su negocio');
update negocios set resumen = 'Aseo para oficinas y hoteles' where slug = 'aseo-brillante';
reset role;
select pg_temp.debe((select resumen from negocios where slug = 'aseo-brillante') = 'Aseo para oficinas y hoteles', 'la nueva dueña edita su perfil');
