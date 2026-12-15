import type { Metadata } from "next";
import Link from "next/link";
import { PERMANENCIA, PLANES, SITIO_WEB, pesos } from "@/lib/planes";
import { JsonLd } from "@/components/JsonLd";
import { Ilustracion } from "@/components/ilustraciones/Ilustracion";
import { schemaMigasRuta, schemaPreguntasLista, schemaServicio } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Planes y precios para negocios de Pereira",
  description:
    "Planes de Muestre con IVA incluido: Gratis, Visible desde $44.900, Crece y Líder. Pause o cancele cuando quiera, sin multa.",
  alternates: { canonical: "/planes" },
};

const preguntas = [
  {
    pregunta: "¿El precio incluye IVA?",
    respuesta: "Sí. Todos los precios de esta página incluyen IVA.",
  },
  {
    pregunta: "¿Cuánto ahorro con el plan anual?",
    respuesta: "El plan anual equivale a dos meses gratis frente a pagar mes a mes.",
  },
  {
    pregunta: "¿Puedo cancelar o pausar?",
    respuesta:
      "Sí. Cancela sin multa y sin llamadas para convencerlo, o pausa su plan de uno a tres meses. Le avisamos cinco días antes de cada primer cobro.",
  },
  {
    pregunta: "¿Gano algo por quedarme?",
    respuesta:
      "Sí. A los 3, 6, 12 y 24 meses pagos recibe un premio, hasta tener su precio congelado. Pausar no reinicia la cuenta; cancelar sí. Los premios no se cambian por dinero.",
  },
  {
    pregunta: "¿Qué pasa con mi perfil si cancelo?",
    respuesta: "Su perfil sigue siendo suyo. Vuelve al plan Gratis y conserva el control de sus cuentas de Google y Apple.",
  },
];

export default function Planes() {
  return (
    <>
      <JsonLd
        datos={schemaServicio({
          nombre: "Planes de Muestre",
          descripcion: "Presencia digital en Google, Apple y la IA, y conexión con otros negocios en Tejido.",
          ruta: "/planes",
          ofertas: PLANES.filter((p) => p.mes).map((p) => ({ nombre: `Plan ${p.nombre} (mes)`, precio: p.mes! })),
        })}
      />
      <JsonLd
        datos={schemaMigasRuta([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Planes", ruta: "/planes" },
        ])}
      />
      <JsonLd datos={schemaPreguntasLista(preguntas)} />

      <section className="bg-white">
        <div className="contenedor py-12 sm:py-16">
          <h1 className="text-3xl font-extrabold sm:text-4xl">Planes y precios</h1>
          <p className="mt-4 max-w-2xl text-lg text-gris">
            Empiece gratis. Pague solo si quiere que hagamos el trabajo por usted. Precios con IVA incluido; el plan anual equivale a dos
            meses gratis.
          </p>
        </div>
      </section>

      <section className="contenedor py-12">
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {PLANES.map((p) => (
            <li
              key={p.id}
              className={`flex flex-col rounded-2xl bg-white p-6 ${p.destacado ? "border-2 border-ambar" : "border border-slate-200"}`}
            >
              {p.destacado && <span className="sello mb-3 self-start bg-amber-100 text-tinta">El más completo para empezar</span>}
              <h2 className="text-2xl font-bold">{p.nombre}</h2>
              <p className="mt-1 text-sm text-gris">{p.paraQuien}</p>
              <p className="mt-4">
                <span className="text-3xl font-extrabold text-tinta">{p.mes ? pesos(p.mes) : "$0"}</span>
                {p.mes ? <span className="text-gris"> al mes</span> : null}
              </p>
              {p.anio ? <p className="text-sm text-gris">o {pesos(p.anio)} al año</p> : <p className="text-sm text-gris">Para siempre</p>}
              <ul className="mt-5 space-y-2 text-sm">
                {p.incluye.map((i) => (
                  <li key={i} className="flex gap-2">
                    <span aria-hidden="true" className="font-bold text-verde">
                      ✓
                    </span>
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <Link href="/fundadores#diagnostico" className={`${p.destacado ? "boton" : "enlace-secundario"} w-full`}>
                  {p.mes ? "Pedir diagnóstico" : "Reclamar mi perfil"}
                </Link>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold">Sitio web propio (adicional)</h2>
          <p className="mt-2 text-gris">
            Montaje de {pesos(SITIO_WEB.montajeDesde)} a {pesos(SITIO_WEB.montajeHasta)} y {pesos(SITIO_WEB.mes)} al mes de alojamiento y
            mantenimiento, IVA incluido. Plantilla por sector, su dominio, conectado a su perfil y preparado para Google y la IA. Disponible
            con cualquier plan pago.
          </p>
        </div>
      </section>

      <section className="contenedor pb-14">
        <h2 className="text-2xl font-bold">Premios por quedarse</h2>
        <p className="mt-2 max-w-2xl text-gris">
          Para todos los planes pagos. Cuentan los meses pagos; si pausa, la cuenta sigue donde iba. Su informe mensual le dice cuánto le
          falta para el siguiente.
        </p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PERMANENCIA.map((p) => (
            <li key={p.meses} className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="sello bg-green-50 text-verde">{p.meses} meses</span>
              <p className="mt-3 text-sm">{p.premio}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="contenedor pb-14">
        <h2 className="text-2xl font-bold">Preguntas sobre los planes</h2>
        <div className="mt-6 max-w-3xl divide-y divide-slate-200 border-y border-slate-200">
          {preguntas.map((q) => (
            <details key={q.pregunta} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold text-tinta [&::-webkit-details-marker]:hidden">
                {q.pregunta}
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-50 text-xl leading-none text-azul transition-transform duration-200 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="pb-5 text-gris">{q.respuesta}</p>
            </details>
          ))}
        </div>
      </section>
      {/* Para cámaras y programas (plan Reactivación) */}
      <section id="camaras" className="scroll-mt-20 bg-tinta text-white">
        <div className="contenedor grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-24">
          <div>
            <div className="max-w-[260px] rounded-2xl bg-white/[0.04] p-2 ring-1 ring-white/10">
              <Ilustracion nombre="tablero" />
            </div>
            <h2 className="mt-8 text-3xl font-extrabold text-white">Para cámaras de comercio y programas de apoyo</h2>
            <p className="mt-3 text-lg text-slate-300">
              Con el plan Reactivación, su entidad lleva negocios a internet y recibe indicadores que puede reportar.
            </p>
            <Link
              href="/fundadores#diagnostico"
              className="mt-7 inline-flex min-h-12 items-center rounded-xl border border-white/30 px-5 font-semibold text-white no-underline hover:bg-white/10"
            >
              Pedir una reunión
            </Link>
          </div>
          <dl className="grid overflow-hidden rounded-2xl border border-white/10 sm:grid-cols-2">
            {[
              ["Perfiles verificados", "por sector y barrio"],
              ["Llamadas y mensajes", "que recibieron los negocios"],
              ["Cotizaciones en Tejido", "entre negocios de la región"],
              ["Informe mensual", "listo para su reporte"],
            ].map(([t, d]) => (
              <div
                key={t}
                className="border-white/10 p-6 [&:nth-child(n+2)]:border-t sm:[&:nth-child(2)]:border-t-0 sm:[&:nth-child(even)]:border-l"
              >
                <dt className="font-semibold text-white">{t}</dt>
                <dd className="mt-1 text-sm text-slate-400">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
