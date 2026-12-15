-- Presentación del dueño y tiempos de respuesta DE PRUEBA (solo muestre-pruebas).
-- Personas inventadas para negocios inventados; se borran con los negocios de prueba.
begin;

update negocios n set dueno_nombre = d.nombre, dueno_cargo = d.cargo, dueno_texto = d.texto
from (values
  ('lavanderia-la-pradera-prueba', 'Gloria Ramírez', 'Dueña', 'Empecé lavando la lencería de dos hoteles de Dosquebradas. Hoy atendemos hoteles, restaurantes y bodegas con recogida y entrega, y respondo yo misma los pedidos.'),
  ('brillo-total-prueba', 'Andrés Castaño', 'Gerente', 'Tenemos cuadrillas propias de aseo para hoteles, oficinas y obra terminada. Llevamos los insumos y dejamos todo listo para entregar.'),
  ('obras-y-acabados-otun-prueba', 'Jorge Herrera', 'Maestro de obra y dueño', 'Remodelamos locales y viviendas en Pereira desde hace 15 años. Después del sismo nos enfocamos en reparación de grietas y acabados.'),
  ('cafe-de-origen-risaralda-prueba', 'Luisa Marín', 'Tostadora y fundadora', 'Compramos café a fincas de Risaralda y lo tostamos cada semana para hoteles, restaurantes y tiendas.')
) as d(slug, nombre, cargo, texto)
where n.slug = d.slug and n.prueba;

-- Tiempos de respuesta realistas para los pedidos de prueba (antes quedaban en 0 horas).
update tejido_destinos d set creado = p.creado, respondido = p.creado + x.horas * interval '1 hour'
from tejido_pedidos p, (values
  ('Lavado semanal de sábanas (prueba, reseña)', 1.5),
  ('Lavado de uniformes (prueba, reseña)', 2.5),
  ('Aseo de obra terminada (prueba, reseña)', 5.0),
  ('Productos de aseo mensuales (prueba, reseña)', 3.0)
) as x(titulo, horas)
where d.pedido_id = p.id and p.titulo = x.titulo and d.estado = 'respondido';

commit;

select n.nombre, n.dueno_nombre, r.* from negocios n
left join lateral public.tejido_respuesta(n.id) r on true
where n.prueba and (n.dueno_nombre is not null or r.recibidos is not null) order by n.nombre;
