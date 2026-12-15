-- Negocios DE PRUEBA para ver Tejido como lo verán las primeras empresas.
-- Solo para el proyecto de pruebas (muestre-pruebas). NUNCA correr en producción.
-- No son negocios reales: llevan prueba = true (sello "De prueba", nunca se indexan),
-- no tienen teléfono ni NIT y se borran antes de abrir con:
--   delete from tejido_pedidos where negocio_id = '51b58632-cf48-448f-bc11-2c55d04739cc' and titulo like '%(prueba)%';
--   delete from negocios where prueba;
-- Se puede correr varias veces: borra lo anterior y lo vuelve a crear.

begin;

delete from tejido_pedidos where negocio_id = '51b58632-cf48-448f-bc11-2c55d04739cc' and titulo like '%(prueba)%';
delete from negocios where prueba;

-- Hotel Centro (el negocio de Liz) queda en plan Visible y dentro de Tejido.
update negocios set plan = 'visible', en_tejido = true where id = '51b58632-cf48-448f-bc11-2c55d04739cc';

insert into negocios (slug, ciudad_slug, categoria_slug, nombre, resumen, servicios, direccion, horarios, zona_servicio, autorizado, en_tejido, prueba, plan) values
('brillo-total-prueba', 'pereira', 'limpieza-y-mantenimiento', 'Brillo Total Aseo',
 'Negocio de prueba. Aseo profundo para hoteles, oficinas y obra terminada en Pereira y Dosquebradas, con personal propio e insumos incluidos.',
 array['Aseo de habitaciones','Aseo de obra terminada','Lavado de cortinas','Limpieza de vidrios en altura'],
 '{"calle":"","barrio":"Álamos","municipio":"Pereira"}',
 '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday"],"abre":"07:00","cierra":"18:00"},{"dias":["Saturday"],"abre":"08:00","cierra":"13:00"}]',
 array['Pereira','Dosquebradas'], true, true, true, 'crece'),
('lavanderia-la-pradera-prueba', 'dosquebradas', 'limpieza-y-mantenimiento', 'Lavandería La Pradera',
 'Negocio de prueba. Lavandería industrial para hoteles y restaurantes: lencería, manteles, cortinas y uniformes, con recogida y entrega.',
 array['Lavado de lencería hotelera','Manteles y uniformes','Cortinas y cubrelechos','Recogida y entrega'],
 '{"calle":"","barrio":"La Pradera","municipio":"Dosquebradas"}',
 '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],"abre":"06:00","cierra":"19:00"}]',
 array['Dosquebradas','Pereira'], true, true, true, 'visible'),
('mantenimientos-cuba-prueba', 'pereira', 'limpieza-y-mantenimiento', 'Mantenimientos Cuba',
 'Negocio de prueba. Mantenimiento de piscinas, jardines y zonas comunes para hoteles, conjuntos y oficinas.',
 array['Mantenimiento de piscinas','Jardinería','Fumigación','Zonas comunes'],
 '{"calle":"","barrio":"Cuba","municipio":"Pereira"}',
 '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday"],"abre":"07:00","cierra":"17:00"}]',
 array['Pereira'], true, true, true, 'gratis'),
('obras-y-acabados-otun-prueba', 'pereira', 'construccion-y-oficios', 'Obras y Acabados Otún',
 'Negocio de prueba. Remodelaciones, pintura y acabados para locales y viviendas; cuadrillas propias para reparaciones después del sismo.',
 array['Remodelación de locales','Pintura interior y exterior','Reparación de grietas','Enchapes'],
 '{"calle":"","barrio":"Boston","municipio":"Pereira"}',
 '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday"],"abre":"07:00","cierra":"17:00"},{"dias":["Saturday"],"abre":"07:00","cierra":"12:00"}]',
 array['Pereira','Dosquebradas','Santa Rosa de Cabal'], true, true, true, 'visible'),
('electricos-el-lago-prueba', 'pereira', 'construccion-y-oficios', 'Eléctricos El Lago',
 'Negocio de prueba. Instalaciones y revisiones eléctricas para comercios, hoteles y conjuntos, con certificación RETIE.',
 array['Instalaciones eléctricas','Revisión RETIE','Iluminación','Plantas eléctricas'],
 '{"calle":"","barrio":"Lago Uribe","municipio":"Pereira"}',
 '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday"],"abre":"08:00","cierra":"18:00"}]',
 array['Pereira','Dosquebradas'], true, true, true, 'gratis'),
('ferremateriales-la-popa-prueba', 'dosquebradas', 'ferreterias-y-materiales', 'Ferremateriales La Popa',
 'Negocio de prueba. Cemento, hierro, pintura y herramienta para contratistas, con despacho a obra en Dosquebradas y Pereira.',
 array['Cemento y agregados','Hierro y mallas','Pinturas','Despacho a obra'],
 '{"calle":"","barrio":"La Popa","municipio":"Dosquebradas"}',
 '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],"abre":"07:00","cierra":"18:00"}]',
 array['Dosquebradas','Pereira'], true, true, true, 'crece'),
('distribuidora-la-circunvalar-prueba', 'pereira', 'comercio-y-distribucion', 'Distribuidora La Circunvalar',
 'Negocio de prueba. Distribución de productos de aseo, desechables y cafetería para hoteles, restaurantes y oficinas.',
 array['Productos de aseo','Desechables','Cafetería','Entrega semanal'],
 '{"calle":"","barrio":"Circunvalar","municipio":"Pereira"}',
 '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday"],"abre":"08:00","cierra":"18:00"}]',
 array['Pereira','Dosquebradas'], true, true, true, 'visible'),
('cafe-de-origen-risaralda-prueba', 'pereira', 'comercio-y-distribucion', 'Café de Origen Risaralda',
 'Negocio de prueba. Café tostado de fincas de Risaralda para hoteles, restaurantes y tiendas, por libra o por bulto.',
 array['Café tostado','Café molido para hotel','Venta al por mayor'],
 '{"calle":"","barrio":"Centro","municipio":"Pereira"}',
 '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],"abre":"08:00","cierra":"17:00"}]',
 array['Pereira','Dosquebradas'], true, true, true, 'gratis'),
('contables-del-eje-prueba', 'pereira', 'contadores-y-abogados', 'Contables del Eje',
 'Negocio de prueba. Contabilidad, nómina electrónica y declaraciones para pequeñas empresas de Pereira.',
 array['Contabilidad mensual','Nómina electrónica','Declaración de renta','Facturación electrónica'],
 '{"calle":"","barrio":"Pinares","municipio":"Pereira"}',
 '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday"],"abre":"08:00","cierra":"17:30"}]',
 array['Pereira','Dosquebradas'], true, true, true, 'visible'),
('hostal-los-guaduales-prueba', 'dosquebradas', 'hoteles-y-restaurantes', 'Hostal Los Guaduales',
 'Negocio de prueba. Hostal con 14 habitaciones y cocina, para cuadrillas de obra y grupos de trabajo por semanas.',
 array['Habitaciones por semana','Planes para cuadrillas','Desayuno incluido','Parqueadero'],
 '{"calle":"","barrio":"Santa Isabel","municipio":"Dosquebradas"}',
 '[{"dias":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],"abre":"00:00","cierra":"23:59"}]',
 array['Dosquebradas'], true, true, true, 'gratis');

-- 1) Pedido de Hotel Centro del mes pasado (no gasta el cupo de diciembre), con respuestas.
with p as (
  insert into tejido_pedidos (negocio_id, usuario_id, sector, titulo, detalle, para_cuando, municipio, estado, vence, creado)
  select '51b58632-cf48-448f-bc11-2c55d04739cc', m.usuario_id, 'limpieza-y-mantenimiento',
         'Lavado de cortinas y cubrelechos (prueba)',
         'Lavado de 40 cortinas y 20 cubrelechos del hotel. Necesitamos recogida y entrega, y factura electrónica.',
         'Antes del 30 de noviembre', 'Pereira', 'abierto',
         timestamptz '2026-11-25 10:00-05', timestamptz '2026-11-24 10:00-05'
  from miembros m where m.negocio_id = '51b58632-cf48-448f-bc11-2c55d04739cc' limit 1
  returning id
)
insert into tejido_destinos (pedido_id, negocio_id, estado, respuesta, valor, plazo, respondido, creado)
select p.id, n.id, x.estado, x.respuesta, x.valor, x.plazo, x.respondido, timestamptz '2026-11-24 10:00-05'
from p, negocios n join (values
  ('lavanderia-la-pradera-prueba', 'respondido', 'Recogemos el lunes y entregamos el jueves. Incluye desmanchado y planchado de cortinas. Factura electrónica.', 680000::bigint, '4 días', timestamptz '2026-11-24 13:20-05'),
  ('brillo-total-prueba', 'respondido', 'Lavamos en su sede con máquina portátil para cortinas; cubrelechos en lavandería aliada.', 820000::bigint, '3 días', timestamptz '2026-11-24 16:45-05'),
  ('mantenimientos-cuba-prueba', 'pendiente', null, null::bigint, null, null::timestamptz)
) as x(slug, estado, respuesta, valor, plazo, respondido) on x.slug = n.slug;

-- 2) Pedido que le llega HOY a Hotel Centro, de una constructora de prueba.
with p as (
  insert into tejido_pedidos (negocio_id, usuario_id, sector, titulo, detalle, para_cuando, municipio, vence, creado)
  select id, gen_random_uuid(), 'hoteles-y-restaurantes',
         'Alojamiento para cuadrilla de 6 personas (prueba)',
         'Cuadrilla de 6 personas para una obra en el centro, de lunes a sábado durante 3 semanas. Habitaciones compartidas, desayuno y lugar para guardar herramienta.',
         'Desde el 5 de enero', 'Pereira', now() + interval '22 hours', now() - interval '2 hours'
  from negocios where slug = 'obras-y-acabados-otun-prueba'
  returning id
)
insert into tejido_destinos (pedido_id, negocio_id, creado)
select p.id, n.id, now() - interval '2 hours'
from p, negocios n
where n.id = '51b58632-cf48-448f-bc11-2c55d04739cc' or n.slug = 'hostal-los-guaduales-prueba';

commit;

select nombre, categoria_slug, plan from negocios where prueba or id = '51b58632-cf48-448f-bc11-2c55d04739cc' order by categoria_slug;
