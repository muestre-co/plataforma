-- Reseñas DE PRUEBA entre negocios de prueba (solo muestre-pruebas, nunca en producción).
-- Cada una nace de un pedido de Tejido cerrado, como en la vida real. Se borran con los
-- negocios de prueba (delete from negocios where prueba).
-- El pedido de Hotel Centro de noviembre queda SIN reseña, para probar "Hice negocio con…".
begin;

delete from tejido_pedidos where titulo like '%(prueba, reseña)%';

with datos(autor, elegido, sector, titulo, detalle, valor, estrellas, texto, dias) as (values
  ('hostal-los-guaduales-prueba', 'lavanderia-la-pradera-prueba', 'limpieza-y-mantenimiento',
   'Lavado semanal de sábanas (prueba, reseña)', 'Lavado semanal de 30 juegos de sábanas y toallas, con recogida los lunes.', 420000,
   5, 'Recogen y entregan el día acordado, la lencería llega bien doblada y sin manchas. Ya llevamos dos meses con ellos.', 40),
  ('distribuidora-la-circunvalar-prueba', 'lavanderia-la-pradera-prueba', 'limpieza-y-mantenimiento',
   'Lavado de uniformes (prueba, reseña)', 'Lavado de 25 uniformes de bodega cada quince días.', 180000,
   4, 'Buen precio y cumplidos. Una vez se demoraron un día, pero avisaron con tiempo.', 25),
  ('obras-y-acabados-otun-prueba', 'brillo-total-prueba', 'limpieza-y-mantenimiento',
   'Aseo de obra terminada (prueba, reseña)', 'Aseo final de un local de 120 m² después de la remodelación.', 650000,
   5, 'Dejaron el local listo para entregar al cliente en un día. Muy recomendados para aseo después de obra.', 15),
  ('hostal-los-guaduales-prueba', 'distribuidora-la-circunvalar-prueba', 'comercio-y-distribucion',
   'Productos de aseo mensuales (prueba, reseña)', 'Pedido mensual de jabones, papel y desechables para 14 habitaciones.', 390000,
   4, 'Entregan cada semana sin falta y facturan electrónico. Les falta más variedad de desechables.', 30)
), pedidos as (
  insert into tejido_pedidos (negocio_id, usuario_id, sector, titulo, detalle, municipio, estado, vence, creado, elegido_id)
  select a.id, gen_random_uuid(), d.sector, d.titulo, d.detalle, 'Pereira', 'cerrado',
         now() - (d.dias || ' days')::interval + interval '24 hours', now() - (d.dias || ' days')::interval, e.id
  from datos d join negocios a on a.slug = d.autor join negocios e on e.slug = d.elegido
  returning id, negocio_id, elegido_id, titulo
), destinos as (
  insert into tejido_destinos (pedido_id, negocio_id, estado, respuesta, valor, plazo, respondido)
  select p.id, p.elegido_id, 'respondido', 'Propuesta enviada por Tejido.', d.valor, '1 semana', now()
  from pedidos p join datos d on d.titulo = p.titulo
  returning pedido_id
)
insert into resenas (negocio_id, autor_id, pedido_id, usuario_id, estrellas, texto, publica)
select p.elegido_id, p.negocio_id, p.id, gen_random_uuid(), d.estrellas, d.texto, true
from pedidos p join datos d on d.titulo = p.titulo;

commit;

select n.nombre, count(r.*) as resenas, round(avg(r.estrellas), 1) as promedio
from negocios n join resenas r on r.negocio_id = n.id group by n.nombre;
