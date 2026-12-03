import type { Metadata } from "next";
import Link from "next/link";
import { SECTORES, enFrase, rutaSector } from "@/lib/sectores";
import { JsonLd } from "@/components/JsonLd";
import { schemaMigasRuta, schemaPreguntasLista, schemaServicio } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Tejido, la red de negocios de Muestre",
  description:
    "Tejido conecta negocios verificados de Pereira para pedirse cotizaciones, ofrecerse beneficios y comprar juntos. Muestre conecta; cada negocio le paga directamente al otro.",
  alternates: { canonical: "/tejido" },
};

const etapas = [
  {
    nombre: "Encontrarse",
    cuando: "Desde enero de 2027",
    texto:
      "Directorio de negocios verificados, tablero de busco y ofrezco para pedir y responder cotizaciones, y avisos de compras del Estado que encajan con lo que usted vende.",
  },
  {
    nombre: "Beneficios entre miembros",
    cuando: "Desde febrero de 2027",
    texto:
      "Descuentos que los negocios de la red se ofrecen entre sí, beneficios que Muestre negocia para toda la red y un encuentro presencial cada mes.",
  },
  {
    nombre: "Comprar juntos",
    cuando: "Después de probarlo con las fundadoras",
    texto: "Varios negocios juntan un pedido para comprar con más volumen. Cada uno le paga directamente al proveedor.",
  },
];

const reglas = [
  "Solo participan negocios verificados, con sus datos de pago a nombre de la empresa.",
  "Cada pedido llega a máximo cinco negocios de la categoría, por turnos, para que nadie reciba mensajes de más.",
  "Si en 24 horas nadie responde su pedido, le ayudamos a buscar.",
  "Nadie paga por aparecer primero ni por recibir pedidos.",
  "Nadie ve sus precios de venta ni sus clientes: las cotizaciones son entre las dos partes.",
  "Muestre conecta, pero no recibe ni reparte la plata de nadie.",
  "Usted decide si aparece en Tejido y puede salir cuando quiera.",
  "Las reseñas entre negocios solo se dejan después de un negocio cerrado.",
  "Si un negocio le pide pagar a una cuenta nueva, confírmelo por teléfono antes de pagar.",
  "No prometemos que todo salga más barato: le mostramos el ahorro cuando lo hay, medido.",
];

const preguntas = [
  {
    pregunta: "¿Tejido cobra comisión por los negocios que cierre?",
    respuesta: "No. Tejido viene dentro de los planes. Muestre no cobra comisión sobre lo que usted venda o compre.",
  },
  {
    pregunta: "¿Puedo pagar para que me lleguen más pedidos?",
    respuesta: "No. Los pedidos se reparten por turnos entre los negocios de la categoría que responden. El orden en Tejido no se vende.",
  },
  {
    pregunta: "¿Desde qué plan puedo pedir y responder cotizaciones?",
    respuesta:
      "Con el plan Gratis aparece en Tejido y responde las cotizaciones que le pidan. Con Visible pide hasta tres al mes; con Crece, sin límite y puede publicar un beneficio; con Líder, además compra junto con otros y le presentamos dos negocios al mes.",
  },
];

export default function Tejido() {
  return (
    <>
      <JsonLd
        datos={schemaServicio({
          nombre: "Tejido, la red de negocios de Muestre",
          descripcion: "Red de negocios verificados de Pereira para pedirse cotizaciones, ofrecerse beneficios y comprar juntos.",
          ruta: "/tejido",
        })}
      />
      <JsonLd datos={schemaMigasRuta([{ nombre: "Inicio", ruta: "/" }, { nombre: "Tejido", ruta: "/tejido" }])} />
      <JsonLd datos={schemaPreguntasLista(preguntas)} />

      <section className="bg-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
          <p className="sello bg-blue-50 text-azul">Tejido, la red de Muestre</p>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold sm:text-4xl">Encuentre con quién hacer negocios en Pereira</h1>
          <p className="mt-4 max-w-2xl text-lg text-gris">
            Un hotel necesita aseo y mantenimiento. Un contratista necesita materiales y un contador. Una ferretería
            necesita a quién venderle. En Tejido se encuentran negocios verificados que se compran y se venden entre sí.
          </p>
          <Link href="/#diagnostico" className="boton mt-8">Quiero entrar a Tejido</Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-2xl font-bold">Quién le compra a quién</h2>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-fondo text-tinta">
              <tr>
                <th scope="col" className="px-4 py-3">Sector</th>
                <th scope="col" className="px-4 py-3">Suele comprar</th>
                <th scope="col" className="px-4 py-3">Les vende a otros</th>
              </tr>
            </thead>
            <tbody>
              {SECTORES.map((s) => (
                <tr key={s.slug} className="border-t border-slate-100 align-top">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    <Link href={rutaSector(s)}>{s.nombre}</Link>
                  </th>
                  <td className="px-4 py-3 text-gris">{enFrase(s.compra)}</td>
                  <td className="px-4 py-3 text-gris">{enFrase(s.vende)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-5xl px-4 py-14">
          <h2 className="text-2xl font-bold">Cómo va a crecer</h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-3">
            {etapas.map((e, i) => (
              <li key={e.nombre} className="rounded-2xl border border-slate-200 p-5">
                <span className="text-sm font-semibold text-gris">Etapa {i + 1} · {e.cuando}</span>
                <h3 className="mt-2 text-lg font-bold">{e.nombre}</h3>
                <p className="mt-2 text-gris">{e.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-2xl font-bold">Las reglas de Tejido</h2>
        <ul className="mt-6 space-y-3">
          {reglas.map((r) => (
            <li key={r} className="flex gap-3 rounded-xl bg-white p-4">
              <span aria-hidden="true" className="font-bold text-verde">✓</span>
              <span>{r}</span>
            </li>
          ))}
        </ul>
        <h2 className="mt-12 text-2xl font-bold">Preguntas sobre Tejido</h2>
        <dl className="mt-6 space-y-6">
          {preguntas.map((q) => (
            <div key={q.pregunta}>
              <dt className="text-lg font-semibold">{q.pregunta}</dt>
              <dd className="mt-1 text-gris">{q.respuesta}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
