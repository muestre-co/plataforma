import { FotoIlustrativa } from "@/components/FotoIlustrativa";
import type { Metadata } from "next";
import Link from "next/link";
import { SECTORES, enFrase, rutaSector } from "@/lib/sectores";
import { JsonLd } from "@/components/JsonLd";
import { VisualRed } from "@/components/visuales/Visuales";
import {
  schemaMigasRuta,
  schemaPreguntasLista,
  schemaServicio,
} from "@/lib/schema";

export const metadata: Metadata = {
  title: "Tejido: red de negocios verificados de Pereira",
  description:
    "Pida cotizaciones a negocios verificados de Pereira y Dosquebradas, por turnos y sin comisión. Muestre conecta; cada negocio le paga directo al otro.",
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
    texto:
      "Varios negocios juntan un pedido para comprar con más volumen. Cada uno le paga directamente al proveedor.",
  },
];

// Las reglas agrupadas por lo que protegen. Cada grupo lleva su ícono (trazos simples, 24 px).
const reglas = [
  {
    titulo: "Quién entra",
    icono: "M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z M9 12l2 2 4-4",
    puntos: [
      "Solo participan negocios verificados, con sus datos de pago a nombre de la empresa.",
      "Usted decide si aparece en Tejido y puede salir cuando quiera.",
      "Las reseñas entre negocios solo se dejan después de un negocio cerrado.",
    ],
  },
  {
    titulo: "Pedidos justos",
    icono: "M4 7h16 M4 12h10 M4 17h6 M17 14l3 3-3 3",
    puntos: [
      "Cada pedido llega a máximo cinco negocios de la categoría, por turnos, para que nadie reciba mensajes de más.",
      "Si en 24 horas nadie responde su pedido, le ayudamos a buscar.",
      "Nadie paga por aparecer primero ni por recibir pedidos.",
    ],
  },
  {
    titulo: "Sus datos y su plata",
    icono: "M6 10V8a6 6 0 1112 0v2 M5 10h14v10H5z M12 14v2",
    puntos: [
      "Nadie ve sus precios de venta ni sus clientes: las cotizaciones son entre las dos partes.",
      "Muestre conecta, pero no recibe ni reparte la plata de nadie.",
      "Si un negocio le pide pagar a una cuenta nueva, confírmelo por teléfono antes de pagar.",
    ],
  },
];

const promesa =
  "No prometemos que todo salga más barato: le mostramos el ahorro cuando lo hay, medido.";

const preguntas = [
  {
    pregunta: "¿Tejido cobra comisión por los negocios que cierre?",
    respuesta:
      "No. Tejido viene dentro de los planes. Muestre no cobra comisión sobre lo que usted venda o compre.",
  },
  {
    pregunta: "¿Puedo pagar para que me lleguen más pedidos?",
    respuesta:
      "No. Los pedidos se reparten por turnos entre los negocios de la categoría que responden. El orden en Tejido no se vende.",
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
          descripcion:
            "Red de negocios verificados de Pereira para pedirse cotizaciones, ofrecerse beneficios y comprar juntos.",
          ruta: "/tejido",
        })}
      />
      <JsonLd
        datos={schemaMigasRuta([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Tejido", ruta: "/tejido" },
        ])}
      />
      <JsonLd datos={schemaPreguntasLista(preguntas)} />
      <section className="bg-white">
        <div className="contenedor grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="sello bg-blue-50 text-azul">
              Tejido, la red de Muestre
            </p>
            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold sm:text-4xl">
              Encuentre con quién hacer negocios en Pereira
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-gris">
              Un hotel necesita aseo y mantenimiento. Un contratista necesita
              materiales y un contador. Una ferretería necesita a quién
              venderle. En Tejido se encuentran negocios verificados que se
              compran y se venden entre sí.
            </p>
            <Link href="/fundadores#diagnostico" className="boton mt-8">
              Quiero entrar a Tejido
            </Link>
          </div>
          <VisualRed className="mx-auto hidden w-full max-w-[460px] sm:block" />
        </div>
      </section>

      <section className="contenedor grid items-center gap-10 pt-14 lg:grid-cols-2">
        <FotoIlustrativa
          nombre="tejido"
          alt="Administradora de un hotel dándole la mano a un técnico en el lobby"
        />
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">
            El hotel necesita un técnico. El técnico necesita clientes.
          </h2>
          <p className="mt-3 text-gris">
            En Tejido el pedido le llega a cinco negocios del sector, por
            turnos, y la respuesta queda medida. Después de hacer negocio, quien
            pidió le deja una reseña a quien contrató.
          </p>
        </div>
      </section>

      <section className="contenedor py-14">
        <h2 className="text-2xl font-bold">Quién le compra a quién</h2>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-fondo text-tinta">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Sector
                </th>
                <th scope="col" className="px-4 py-3">
                  Suele comprar
                </th>
                <th scope="col" className="px-4 py-3">
                  Les vende a otros
                </th>
              </tr>
            </thead>
            <tbody>
              {SECTORES.map((s) => (
                <tr
                  key={s.slug}
                  className="border-t border-slate-100 align-top"
                >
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
        <div className="contenedor py-14">
          <h2 className="text-2xl font-bold">Cómo va a crecer</h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-3">
            {etapas.map((e, i) => (
              <li
                key={e.nombre}
                className="rounded-2xl border border-slate-200 p-5"
              >
                <span className="text-sm font-semibold text-gris">
                  Etapa {i + 1} · {e.cuando}
                </span>
                <h3 className="mt-2 text-lg font-bold">{e.nombre}</h3>
                <p className="mt-2 text-gris">{e.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="reglas" className="contenedor py-14">
        <p className="sello bg-green-50 text-verde">Así cuidamos la red</p>
        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
          Las reglas de Tejido
        </h2>
        <p className="mt-2 max-w-2xl text-gris">
          Diez reglas que valen igual para todos los negocios, en cualquier
          plan.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {reglas.map((g, i) => (
            <section
              key={g.titulo}
              aria-labelledby={`regla-${i}`}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-azul"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={g.icono} />
                  </svg>
                </span>
                <h3 id={`regla-${i}`} className="text-lg font-bold">
                  {g.titulo}
                </h3>
              </div>
              <ul className="mt-4 space-y-3">
                {g.puntos.map((r) => (
                  <li key={r} className="flex gap-3 text-tinta">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      className="mt-0.5 size-5 shrink-0 text-verde"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <aside
          aria-labelledby="promesa"
          className="mt-5 flex items-start gap-3 rounded-r-lg border border-l-[3px] border-slate-200 border-l-azul bg-white px-4 py-3 sm:items-center sm:px-5"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="mt-px size-5 shrink-0 text-azul sm:mt-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 16.5h14 M6 13.5v-4 M10 13.5v-7 M14 13.5v-2.5" />
          </svg>
          <p className="text-sm text-gris">
            <strong id="promesa" className="font-semibold text-tinta">
              Promesas claras.{" "}
            </strong>
            {promesa}
          </p>
        </aside>
      </section>

      <section id="preguntas" className="bg-white">
        <div className="contenedor grid gap-8 py-14 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Preguntas sobre Tejido
            </h2>
            <p className="mt-3 text-gris">
              Lo que más nos preguntan los dueños antes de entrar.
            </p>
            <p className="mt-6 text-sm text-gris">
              ¿Tiene otra pregunta? Se la respondemos cuando le hagamos el
              diagnóstico.
            </p>
            <Link
              href="/fundadores#diagnostico"
              className="enlace-secundario mt-3 w-fit"
            >
              Pedir mi diagnóstico gratis
            </Link>
          </div>
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {preguntas.map((q, i) => (
              <details key={q.pregunta} open={i === 0} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-lg font-semibold text-tinta marker:hidden hover:bg-fondo [&::-webkit-details-marker]:hidden">
                  <span>{q.pregunta}</span>
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-50 text-azul transition group-open:rotate-45"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    >
                      <path d="M10 4v12M4 10h12" />
                    </svg>
                  </span>
                </summary>
                <p className="px-5 pb-5 text-gris">{q.respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
