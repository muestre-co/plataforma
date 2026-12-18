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

-- Reclamos: registro automático (sin llamada). Quien firma la autorización queda dueño.
set role authenticated;
select set_config('request.jwt.claim.sub','44444444-4444-4444-4444-444444444444',false);
select pg_temp.debe(
  pedir_reclamo(null, 'Aseo Brillante', 'limpieza-y-mantenimiento', '900123456', 'Pereira', 'Calle 1', '+573101112233', 'dueno', 'texto', true) > 0,
  'una persona con sesión registra un negocio nuevo');
select pg_temp.debe((select estado from reclamos where nombre_negocio = 'Aseo Brillante') = 'aprobado', 'el registro queda aprobado solo, sin llamada');
select pg_temp.debe((select count(*) from miembros m join negocios n on n.id = m.negocio_id where n.slug = 'aseo-brillante') = 1, 'la persona queda dueña de inmediato');
do $$ begin
  perform pedir_reclamo('00000000-0000-0000-0000-00000000000a', 'Ferretería A', 'ferreterias-y-materiales', null, 'Pereira', null, '+573104445566', 'administrador', 'texto', true);
  raise exception 'FALLÓ: se reclamó un negocio que ya tiene dueño';
exception when object_in_use then raise notice 'ok: un negocio con dueño no se puede reclamar';
end $$;
do $$ begin
  perform pedir_reclamo(null, 'Sin permiso', 'comercio-y-distribucion', null, 'Pereira', null, '+573101112233', 'dueno', 'texto', false);
  raise exception 'FALLÓ: se pidió sin autorización';
exception when check_violation then raise notice 'ok: sin autorización no hay registro';
end $$;
do $$ begin
  insert into reclamos (usuario_id, nombre_negocio, sector, telefono, relacion, texto_autorizacion, autorizo)
  values ('44444444-4444-4444-4444-444444444444', 'Directo', 'otro', '+573101112233', 'dueno', 't', true);
  raise exception 'FALLÓ: se insertó un reclamo sin la función';
exception when insufficient_privilege then raise notice 'ok: los reclamos solo se crean con la función';
end $$;
do $$ begin
  perform aprobar_reclamo((select min(id) from reclamos));
  raise exception 'FALLÓ: una persona llamó la aprobación interna';
exception when insufficient_privilege then raise notice 'ok: la aprobación interna no se llama desde afuera';
end $$;
select pg_temp.debe((select count(*) from negocios where slug = 'pinturas-b') = 0, 'quien registra no ve perfiles privados ajenos');
-- Freno: máximo 5 registros cada 24 horas.
select pedir_reclamo(null, 'Extra ' || i, 'otro', null, 'Pereira', null, '+573101112233', 'dueno', 'texto', true) from generate_series(1, 4) i;
do $$ begin
  perform pedir_reclamo(null, 'Extra 5', 'otro', null, 'Pereira', null, '+573101112233', 'dueno', 'texto', true);
  raise exception 'FALLÓ: se pasó del tope de registros por día';
exception when program_limit_exceeded then raise notice 'ok: máximo 5 registros por día';
end $$;
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select pg_temp.debe((select count(*) from reclamos) = 0, 'una persona no ve los registros de otra');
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
  raise exception 'FALLÓ: un visitante sin sesión registró un negocio';
exception when insufficient_privilege then raise notice 'ok: sin sesión no se puede registrar';
end $$;
reset role;

select pg_temp.debe((select autorizado from negocios where slug = 'aseo-brillante'), 'el negocio registrado queda creado y autorizado');
set role authenticated;
select set_config('request.jwt.claim.sub','44444444-4444-4444-4444-444444444444',false);
update negocios set resumen = 'Aseo para oficinas y hoteles' where slug = 'aseo-brillante';
update negocios set
  horarios = '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday"],"abre":"07:00","cierra":"17:00"}]'::jsonb,
  direccion = '{"calle":"Calle 1 # 2-3","barrio":"Centro","municipio":"Pereira"}'::jsonb
where slug = 'aseo-brillante';
reset role;
select pg_temp.debe((select horarios->0->>'abre' = '07:00' and direccion->>'barrio' = 'Centro' from negocios where slug = 'aseo-brillante'), 'la dueña guarda horario y dirección');
set role anon;
select pg_temp.debe((select count(*) from negocios where slug = 'aseo-brillante') = 1, 'el perfil registrado ya es público');
reset role;
select pg_temp.debe((select resumen from negocios where slug = 'aseo-brillante') = 'Aseo para oficinas y hoteles', 'la nueva dueña edita su perfil');

-- ---------------------------------------------------------------------------
-- Panel interno (/equipo).
insert into equipo (usuario_id, nombre) values ('99999999-9999-9999-9999-999999999999', 'Liz');

set role authenticated;
select set_config('request.jwt.claim.sub','55555555-5555-5555-5555-555555555555',false);
select set_config('request.jwt.claims','{"email":"Dueno@Ejemplo.com"}',false);
select pg_temp.debe(pedir_reclamo(null, 'Hotel Centro', 'hoteles-y-restaurantes', null, 'Dosquebradas', null, '+573107778899', 'dueno', 'texto', true) > 0, 'se registra el Hotel Centro');
select pg_temp.debe((select correo from reclamos where nombre_negocio = 'Hotel Centro') = 'dueno@ejemplo.com', 'el registro guarda el correo de quien lo pide');
select pg_temp.debe(not es_equipo(), 'una persona común no es del equipo');
select pg_temp.no_ve('select 1 from reclamos where nombre_negocio = ''Aseo Brillante''', 'una persona común no ve registros ajenos');
select pg_temp.no_ve('select 1 from solicitudes_diagnostico', 'una persona común no ve solicitudes de diagnóstico');
select pg_temp.no_ve('select 1 from equipo', 'una persona común no ve quién es del equipo');
do $$ begin
  insert into equipo (usuario_id, nombre) values ('55555555-5555-5555-5555-555555555555', 'Intruso');
  raise exception 'FALLÓ: alguien se agregó solo al equipo';
exception when insufficient_privilege then raise notice 'ok: nadie se agrega solo al equipo';
end $$;
reset role;
select pg_temp.debe((select ciudad_slug from negocios where nombre = 'Hotel Centro') = 'dosquebradas', 'el negocio registrado queda en su municipio');
select pg_temp.debe((select count(*) from miembros m join negocios n on n.id = m.negocio_id
  where n.nombre = 'Hotel Centro' and m.usuario_id = '55555555-5555-5555-5555-555555555555' and m.rol = 'dueno') = 1, 'quien registró queda como dueño');
select pg_temp.debe(to_regprocedure('equipo_aprobar_reclamo(bigint,boolean)') is null, 'ya no existe la aprobación con llamada');

-- Una solicitud de diagnóstico para que el equipo la vea.
insert into solicitudes_diagnostico (negocio, sector, contacto, whatsapp, autorizo, texto_autorizacion)
values ('Panadería Sol', 'comercio-y-distribucion', 'Ana', '+573101234567', true, 'texto');

set role authenticated;
select set_config('request.jwt.claim.sub','99999999-9999-9999-9999-999999999999',false);
select set_config('request.jwt.claims','{"email":"liz@muestre.com.co"}',false);
select pg_temp.debe(es_equipo(), 'Liz es del equipo');
select pg_temp.debe((select count(*) from reclamos) >= 3, 'el equipo ve todos los registros');
select pg_temp.debe((select count(*) from solicitudes_diagnostico where negocio = 'Panadería Sol') = 1, 'el equipo ve las solicitudes de diagnóstico');
select equipo_estado_solicitud((select id from solicitudes_diagnostico where negocio = 'Panadería Sol'), 'contactada');
do $$ begin
  update solicitudes_diagnostico set whatsapp = '+573100000000' where negocio = 'Panadería Sol';
exception when insufficient_privilege then null;
end $$;
reset role;
select pg_temp.debe((select estado = 'contactada' from solicitudes_diagnostico where negocio = 'Panadería Sol'), 'el estado de la solicitud cambió');
select pg_temp.debe((select whatsapp from solicitudes_diagnostico where negocio = 'Panadería Sol') = '+573101234567', 'el equipo no puede cambiar los datos de la solicitud');

-- El equipo ve todos los negocios y sus miembros; una persona común no.
update negocios set retirado = true where nombre = 'Hotel Centro';
set role authenticated;
select set_config('request.jwt.claim.sub','99999999-9999-9999-9999-999999999999',false);
select pg_temp.debe((select count(*) from negocios where nombre = 'Hotel Centro') = 1, 'el equipo ve negocios retirados');
select pg_temp.debe((select count(*) from miembros m join negocios n on n.id = m.negocio_id where n.nombre = 'Hotel Centro') = 1, 'el equipo ve quién administra cada negocio');
select set_config('request.jwt.claim.sub','77777777-7777-7777-7777-777777777777',false);
select pg_temp.no_ve('select 1 from negocios where nombre = ''Hotel Centro''', 'una persona común no ve negocios retirados ajenos');
select pg_temp.no_ve('select 1 from miembros m join negocios n on n.id = m.negocio_id where n.nombre = ''Hotel Centro''', 'una persona común no ve los miembros de otros negocios');
reset role;

-- ---------------------------------------------------------------------------
-- Tejido: pedidos de cotización
-- ---------------------------------------------------------------------------
-- Pide: H1 (Visible). Proveedores de limpieza: L1..L6 (L6 sin Tejido), y uno de otro sector.
insert into negocios (id, slug, categoria_slug, nombre, autorizado, en_tejido, plan) values
 ('a0000000-0000-0000-0000-000000000001','h1','hoteles-y-restaurantes','Hotel Uno', true, true, 'visible'),
 ('a0000000-0000-0000-0000-000000000002','g1','hoteles-y-restaurantes','Gratis Uno', true, true, 'gratis'),
 ('b0000000-0000-0000-0000-000000000001','l1','limpieza-y-mantenimiento','Limpieza 1', true, true, 'gratis'),
 ('b0000000-0000-0000-0000-000000000002','l2','limpieza-y-mantenimiento','Limpieza 2', true, true, 'gratis'),
 ('b0000000-0000-0000-0000-000000000003','l3','limpieza-y-mantenimiento','Limpieza 3', true, true, 'gratis'),
 ('b0000000-0000-0000-0000-000000000004','l4','limpieza-y-mantenimiento','Limpieza 4', true, true, 'gratis'),
 ('b0000000-0000-0000-0000-000000000005','l5','limpieza-y-mantenimiento','Limpieza 5', true, true, 'gratis'),
 ('b0000000-0000-0000-0000-000000000006','l6','limpieza-y-mantenimiento','Limpieza 6', true, true, 'gratis'),
 ('b0000000-0000-0000-0000-000000000007','l7','limpieza-y-mantenimiento','Limpieza sin Tejido', true, false, 'gratis');
insert into miembros values
 ('a0000000-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','dueno'),
 ('a0000000-0000-0000-0000-000000000002','aaaaaaaa-0000-0000-0000-000000000002','dueno'),
 ('b0000000-0000-0000-0000-000000000001','bbbbbbbb-0000-0000-0000-000000000001','dueno'),
 ('b0000000-0000-0000-0000-000000000002','bbbbbbbb-0000-0000-0000-000000000002','dueno');

set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000002',false);
do $$ begin
  perform tejido_pedir('a0000000-0000-0000-0000-000000000002','limpieza-y-mantenimiento','Aseo de habitaciones','Necesito aseo para 10 habitaciones', null, null);
  raise exception 'FALLÓ: el plan Gratis pidió';
exception when raise_exception then raise notice 'ok: el plan Gratis no pide cotizaciones';
end $$;
select set_config('request.jwt.claim.sub','bbbbbbbb-0000-0000-0000-000000000001',false);
do $$ begin
  perform tejido_pedir('a0000000-0000-0000-0000-000000000001','limpieza-y-mantenimiento','Aseo de habitaciones','Necesito aseo para 10 habitaciones', null, null);
  raise exception 'FALLÓ: pidió a nombre de otro negocio';
exception when insufficient_privilege then raise notice 'ok: nadie pide a nombre de otro negocio';
end $$;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
select tejido_pedir('a0000000-0000-0000-0000-000000000001','limpieza-y-mantenimiento','Aseo de habitaciones','Necesito aseo para 10 habitaciones', 'esta semana', 'Pereira');
reset role;
select pg_temp.debe((select count(*) from tejido_destinos) = 5, 'el pedido llega a máximo 5 negocios');
select pg_temp.debe((select count(*) from tejido_destinos d join negocios n on n.id = d.negocio_id where not n.en_tejido) = 0, 'no le llega a quien no está en Tejido');
-- Turnos: el segundo pedido le llega primero al que quedó por fuera.
set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
select tejido_pedir('a0000000-0000-0000-0000-000000000001','limpieza-y-mantenimiento','Lavado de cortinas','Lavado de 40 cortinas del hotel', null, null);
reset role;
select pg_temp.debe((select count(distinct negocio_id) from tejido_destinos) = 6, 'por turnos: el que no recibió el primero recibe el segundo');
set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
select tejido_pedir('a0000000-0000-0000-0000-000000000001','limpieza-y-mantenimiento','Mantenimiento de piscina','Mantenimiento mensual de la piscina', null, null);
do $$ begin
  perform tejido_pedir('a0000000-0000-0000-0000-000000000001','limpieza-y-mantenimiento','Cuarto pedido','Un cuarto pedido este mes', null, null);
  raise exception 'FALLÓ: Visible hizo 4 pedidos en el mes';
exception when raise_exception then raise notice 'ok: Visible pide máximo 3 al mes';
end $$;

-- Responder: L1 responde con precio; L2 no ve el precio de L1.
reset role;
create temp table t_destino as select d.id, d.negocio_id, d.pedido_id from tejido_destinos d
  join tejido_pedidos p on p.id = d.pedido_id where p.titulo = 'Aseo de habitaciones';
grant select on t_destino to authenticated;
set role authenticated;
select set_config('request.jwt.claim.sub','bbbbbbbb-0000-0000-0000-000000000001',false);
select pg_temp.debe((select count(*) from tejido_pedidos where titulo = 'Aseo de habitaciones') =
  (select count(*) from t_destino where negocio_id = 'b0000000-0000-0000-0000-000000000001'), 'el proveedor ve el pedido solo si le llegó');
do $$ declare v bigint; begin
  select id into v from t_destino where negocio_id = 'b0000000-0000-0000-0000-000000000001';
  if v is not null then perform tejido_responder(v, true, 'Le cobro por habitación, incluye insumos', 350000, '2 días'); end if;
end $$;
do $$ declare v bigint; begin
  select id into v from t_destino where negocio_id = 'b0000000-0000-0000-0000-000000000002';
  if v is null then raise notice 'ok: (L2 no recibió este pedido)'; return; end if;
  perform tejido_responder(v, true, 'hackeo', 1, null);
  raise exception 'FALLÓ: L1 respondió por L2';
exception when insufficient_privilege then raise notice 'ok: nadie responde por otro negocio';
end $$;
select set_config('request.jwt.claim.sub','bbbbbbbb-0000-0000-0000-000000000002',false);
select pg_temp.debe((select count(*) from tejido_destinos where valor is not null and negocio_id <> 'b0000000-0000-0000-0000-000000000002') = 0, 'un proveedor no ve los precios de otros');
select pg_temp.no_ve('select 1 from tejido_destinos where negocio_id = ''b0000000-0000-0000-0000-000000000001''', 'un proveedor no ve las respuestas de otros');
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
select pg_temp.debe((select count(*) from tejido_destinos d join tejido_pedidos p on p.id = d.pedido_id where p.titulo = 'Aseo de habitaciones') = 5, 'quien pidió ve a todos los que les llegó');
select tejido_cerrar((select id from tejido_pedidos where titulo = 'Aseo de habitaciones'));
select set_config('request.jwt.claim.sub','77777777-7777-7777-7777-777777777777',false);
select pg_temp.no_ve('select 1 from tejido_pedidos', 'una persona ajena no ve pedidos de Tejido');
do $$ begin
  insert into tejido_pedidos (negocio_id, usuario_id, sector, titulo, detalle) values
   ('a0000000-0000-0000-0000-000000000001','77777777-7777-7777-7777-777777777777','limpieza-y-mantenimiento','Directo','Insertado sin la función');
  raise exception 'FALLÓ: se insertó un pedido directo';
exception when insufficient_privilege then raise notice 'ok: no se insertan pedidos directo';
end $$;
reset role;

-- El sello "De prueba" solo lo pone Muestre.
set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
do $$ begin
  update negocios set prueba = true where id = 'a0000000-0000-0000-0000-000000000001';
  raise exception 'FALLÓ: el dueño cambió prueba';
exception when raise_exception then
  if sqlerrm like 'FALLÓ%' then raise; end if;
  raise notice 'ok: el dueño no cambia la marca de prueba';
end $$;
update negocios set en_tejido = false where id = 'a0000000-0000-0000-0000-000000000001';
reset role;
select pg_temp.debe((select not en_tejido from negocios where id = 'a0000000-0000-0000-0000-000000000001'), 'el dueño decide si aparece en Tejido');

-- ---------------------------------------------------------------------------
-- Galería, enlaces y reseñas de Tejido
-- ---------------------------------------------------------------------------
-- Galería: el dueño guarda fotos de su carpeta; no de otra.
set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
update negocios set galeria = '[{"ruta":"a0000000-0000-0000-0000-000000000001/abc123def.webp","texto":"Lobby"}]' where id = 'a0000000-0000-0000-0000-000000000001';
do $$ begin
  update negocios set galeria = '[{"ruta":"b0000000-0000-0000-0000-000000000001/abc123def.webp"}]' where id = 'a0000000-0000-0000-0000-000000000001';
  raise exception 'FALLÓ: guardó una foto de otra carpeta';
exception when check_violation then raise notice 'ok: la galería solo usa fotos de su propia carpeta';
end $$;
do $$ begin
  update negocios set enlaces = array['javascript:alert(1)'] where id = 'a0000000-0000-0000-0000-000000000001';
  raise exception 'FALLÓ: guardó un enlace peligroso';
exception when check_violation then raise notice 'ok: los enlaces deben ser https';
end $$;
update negocios set enlaces = array['https://www.instagram.com/hoteluno'] where id = 'a0000000-0000-0000-0000-000000000001';
-- Storage: sube a su carpeta, no a la de otro.
insert into storage.objects (bucket_id, name) values ('galeria', 'a0000000-0000-0000-0000-000000000001/abc123def.webp');
do $$ begin
  insert into storage.objects (bucket_id, name) values ('galeria', 'b0000000-0000-0000-0000-000000000001/intruso1.webp');
  raise exception 'FALLÓ: subió a la carpeta de otro negocio';
exception when insufficient_privilege then raise notice 'ok: nadie sube fotos a la carpeta de otro negocio';
end $$;
reset role;
select pg_temp.debe((select jsonb_array_length(galeria) from negocios where id = 'a0000000-0000-0000-0000-000000000001') = 1, 'el dueño guarda su galería');

-- Reseñas: Hotel Uno reseña a Limpieza 1 (le respondió "Aseo de habitaciones").
create temp table t_pedido as select id from tejido_pedidos where titulo = 'Aseo de habitaciones';
grant select on t_pedido to authenticated, anon;
set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
do $$ begin
  perform tejido_resenar((select id from t_pedido), 'b0000000-0000-0000-0000-000000000006', 5, 'Excelente trabajo, muy puntuales', true);
  raise exception 'FALLÓ: reseñó a quien no respondió';
exception when check_violation then raise notice 'ok: solo se reseña a quien respondió el pedido';
end $$;
do $$ declare v uuid; begin
  select negocio_id into v from tejido_destinos where pedido_id = (select id from t_pedido) and estado = 'respondido' limit 1;
  if v is null then raise notice 'ok: (L1 no recibió el pedido; se omite)'; return; end if;
  perform tejido_resenar((select id from t_pedido), v, 5, 'Excelente trabajo, muy puntuales', true);
  begin
    perform tejido_resenar((select id from t_pedido), v, 1, 'Segunda reseña del mismo pedido', true);
    raise exception 'FALLÓ: dos reseñas por pedido';
  exception when unique_violation then raise notice 'ok: una sola reseña por pedido';
  end;
end $$;
select set_config('request.jwt.claim.sub','bbbbbbbb-0000-0000-0000-000000000002',false);
do $$ begin
  perform tejido_resenar((select id from t_pedido), 'b0000000-0000-0000-0000-000000000002', 5, 'Me reseño a mí mismo', true);
  raise exception 'FALLÓ: un proveedor reseñó un pedido ajeno';
exception when insufficient_privilege then raise notice 'ok: solo reseña quien hizo el pedido';
end $$;
do $$ begin
  insert into resenas (negocio_id, autor_id, pedido_id, usuario_id, estrellas, texto)
  values ('b0000000-0000-0000-0000-000000000002','a0000000-0000-0000-0000-000000000001',(select id from t_pedido),'bbbbbbbb-0000-0000-0000-000000000002',5,'Reseña insertada directo');
  raise exception 'FALLÓ: se insertó una reseña directo';
exception when insufficient_privilege or unique_violation then raise notice 'ok: no se insertan reseñas directo';
end $$;
reset role;
create temp table t_esperado as select count(*) as n from resenas;
grant select on t_esperado to anon;
set role anon;
select pg_temp.debe((select count(*) from resenas) = (select n from t_esperado), 'el visitante ve las reseñas públicas');
reset role;
-- Si el negocio reseñado sale de Muestre, su reseña deja de verse.
update negocios set retirado = true where id in (select negocio_id from resenas);
set role anon;
select pg_temp.debe((select count(*) from resenas) = 0, 'no se ven reseñas de negocios retirados');
reset role;

-- Fotos de banco (Unsplash) solo en negocios de prueba; un negocio real usa fotos propias.
do $$ begin
  update negocios set galeria = '[{"url":"https://images.unsplash.com/photo-1604335398980-ededcadcc37d","usuario":"autor"}]'
   where id = 'a0000000-0000-0000-0000-000000000001';
  raise exception 'FALLÓ: un negocio real guardó una foto de banco';
exception when check_violation then raise notice 'ok: un negocio real no usa fotos de banco';
end $$;
do $$ begin
  update negocios set galeria = '[{"texto":"sin foto"}]' where id = 'a0000000-0000-0000-0000-000000000001';
  raise exception 'FALLÓ: guardó una foto sin dirección';
exception when check_violation then raise notice 'ok: cada foto necesita su dirección';
end $$;
update negocios set prueba = true where id = 'a0000000-0000-0000-0000-000000000002';
update negocios set galeria = '[{"url":"https://images.unsplash.com/photo-1604335398980-ededcadcc37d","usuario":"autor"}]'
 where id = 'a0000000-0000-0000-0000-000000000002';
select pg_temp.debe((select jsonb_array_length(galeria) = 1 from negocios where id = 'a0000000-0000-0000-0000-000000000002'), 'un negocio de prueba puede usar fotos libres');

-- Tiempo de respuesta: solo con 3 o más pedidos; el visitante lo puede leer.
set role anon;
select pg_temp.debe((select count(*) from tejido_respuesta('b0000000-0000-0000-0000-000000000007')) = 0, 'sin pedidos suficientes no se publica el tiempo de respuesta');
reset role;
-- El dueño escribe su presentación; no puede pasarse del largo.
set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
update negocios set dueno_nombre = 'Marta Gómez', dueno_cargo = 'Dueña', dueno_texto = 'Atendemos desde 2010.' where id = 'a0000000-0000-0000-0000-000000000001';
do $$ begin
  update negocios set dueno_texto = repeat('a', 401) where id = 'a0000000-0000-0000-0000-000000000001';
  raise exception 'FALLÓ: presentación demasiado larga';
exception when check_violation then raise notice 'ok: la presentación del dueño tiene límite';
end $$;
reset role;
select pg_temp.debe((select dueno_nombre = 'Marta Gómez' from negocios where id = 'a0000000-0000-0000-0000-000000000001'), 'el dueño escribe su presentación');

-- ---------------------------------------------------------------------------
-- Datos privados (NIT y plan) y invitaciones al negocio.
update negocios set nit = '900111222', plan = 'crece' where id = '00000000-0000-0000-0000-00000000000a';
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'dueno.a@ejemplo.com'),
  ('22222222-2222-2222-2222-222222222222', 'dueno.b@ejemplo.com'),
  ('33333333-3333-3333-3333-333333333333', 'ana@ejemplo.com')
on conflict do nothing;

-- Con "todos los permisos" Supabase daría la tabla completa; estas pruebas valen para los
-- proyectos de Muestre, creados sin acceso automático.
\if :{?todos}
\else
set role anon;
select set_config('request.jwt.claim.sub','',false);
do $$ begin
  perform nit from negocios limit 1;
  raise exception 'FALLÓ: un visitante leyó el NIT';
exception when insufficient_privilege then raise notice 'ok: un visitante no lee el NIT';
end $$;
do $$ begin
  perform plan from negocios limit 1;
  raise exception 'FALLÓ: un visitante leyó el plan';
exception when insufficient_privilege then raise notice 'ok: un visitante no lee el plan';
end $$;
select pg_temp.debe((select count(*) from negocios where id = '00000000-0000-0000-0000-00000000000a') = 1, 'el visitante sigue viendo el perfil público');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select set_config('request.jwt.claims','{"email":"dueno.b@ejemplo.com"}',false);
do $$ begin
  perform nit from negocios where id = '00000000-0000-0000-0000-00000000000a';
  raise exception 'FALLÓ: otro negocio leyó el NIT';
exception when insufficient_privilege then raise notice 'ok: otro negocio no lee el NIT';
end $$;
reset role;
\endif
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select set_config('request.jwt.claims','{"email":"dueno.b@ejemplo.com"}',false);
select pg_temp.debe((select count(*) from mis_negocios_privado() where id = '00000000-0000-0000-0000-00000000000a') = 0, 'mis datos privados no traen negocios ajenos');
do $$ begin
  perform invitar_miembro('00000000-0000-0000-0000-00000000000a', 'ana@ejemplo.com', 'empleado');
  raise exception 'FALLÓ: invitó a un negocio ajeno';
exception when insufficient_privilege then raise notice 'ok: nadie invita a un negocio ajeno';
end $$;
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
select set_config('request.jwt.claims','{"email":"dueno.a@ejemplo.com"}',false);
select pg_temp.debe((select plan = 'crece' and nit = '900111222' from mis_negocios_privado() where id = '00000000-0000-0000-0000-00000000000a'), 'el dueño ve su NIT y su plan');
do $$ begin
  perform equipo_negocios_privado();
  raise exception 'FALLÓ: un dueño usó la vista del equipo';
exception when insufficient_privilege then raise notice 'ok: solo el equipo ve los datos privados de todos';
end $$;
select pg_temp.debe(invitar_miembro('00000000-0000-0000-0000-00000000000a', ' Ana@Ejemplo.com ', 'empleado') > 0, 'el dueño invita por correo');
select pg_temp.debe((select count(*) from equipo_del_negocio('00000000-0000-0000-0000-00000000000a') where tipo = 'invitacion' and correo = 'ana@ejemplo.com') = 1, 'el dueño ve la invitación pendiente');
do $$ begin
  perform invitar_miembro('00000000-0000-0000-0000-00000000000a', 'no-es-correo', 'empleado');
  raise exception 'FALLÓ: invitó un correo mal escrito';
exception when check_violation then raise notice 'ok: el correo de la invitación se valida';
end $$;
do $$ begin
  perform quitar_miembro('00000000-0000-0000-0000-00000000000a', '11111111-1111-1111-1111-111111111111');
  raise exception 'FALLÓ: el negocio quedó sin dueño';
exception when check_violation then raise notice 'ok: el negocio nunca queda sin dueño';
end $$;
do $$ begin
  insert into invitaciones (negocio_id, correo, invitado_por) values ('00000000-0000-0000-0000-00000000000a', 'x@ejemplo.com', auth.uid());
  raise exception 'FALLÓ: escribió la tabla de invitaciones directo';
exception when insufficient_privilege then raise notice 'ok: las invitaciones solo se crean con la función';
end $$;
reset role;

-- Otra persona con otro correo no ve ni acepta la invitación.
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select set_config('request.jwt.claims','{"email":"dueno.b@ejemplo.com"}',false);
select pg_temp.debe((select count(*) from mis_invitaciones()) = 0, 'una invitación ajena no se ve');
do $$ begin
  perform aceptar_invitacion((select max(id) from invitaciones));
  raise exception 'FALLÓ: aceptó una invitación ajena';
exception when insufficient_privilege then raise notice 'ok: solo el correo invitado acepta';
end $$;
reset role;

-- Ana entra con su correo y acepta.
set role authenticated;
select set_config('request.jwt.claim.sub','33333333-3333-3333-3333-333333333333',false);
select set_config('request.jwt.claims','{"email":"ana@ejemplo.com"}',false);
select pg_temp.debe((select count(*) from mis_invitaciones() where negocio = 'Ferretería A') = 1, 'la invitada ve su invitación');
select pg_temp.debe(aceptar_invitacion((select id from mis_invitaciones() limit 1)) = '00000000-0000-0000-0000-00000000000a', 'la invitada acepta');
select pg_temp.debe(es_miembro('00000000-0000-0000-0000-00000000000a'), 'la invitada ya administra el negocio');
select pg_temp.debe(not es_dueno('00000000-0000-0000-0000-00000000000a'), 'la invitada entra como empleada');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
select set_config('request.jwt.claims','{"email":"dueno.a@ejemplo.com"}',false);
select quitar_miembro('00000000-0000-0000-0000-00000000000a', '33333333-3333-3333-3333-333333333333');
reset role;
select pg_temp.debe((select count(*) from miembros where negocio_id = '00000000-0000-0000-0000-00000000000a' and usuario_id = '33333333-3333-3333-3333-333333333333') = 0, 'el dueño quita a una persona');
