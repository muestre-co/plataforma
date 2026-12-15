import type { Metadata } from "next";
import Link from "next/link";
import { SITIO } from "@/lib/sitio";
import { PLANES, SITIO_WEB, pesos } from "@/lib/planes";
import { JsonLd } from "@/components/JsonLd";
import { schemaPreguntasLista } from "@/lib/schema";
import { Ilustracion } from "@/components/ilustraciones/Ilustracion";
import { ActivarAnimaciones } from "@/components/ilustraciones/ActivarAnimaciones";
import { ICONO_WHATSAPP, Icono, pasos, plataformas, preguntas } from "@/components/inicio/datos";

export const metadata: Metadata = {
  title: { absolute: `${SITIO.titulo} | Negocios de Pereira` },
  alternates: { canonical: "/" },
};

// El inicio resume y lleva a cada sección del menú; el detalle vive en su propia página.
const SECCIONES = [
  {
    ruta: "/como-funciona",
    titulo: "Cómo funciona",
    texto: "Diagnóstico gratis, su autorización, el trabajo de cada mes y el informe del día 3.",
    accion: "Ver el proceso",
    icono: "M4 6h16M4 12h10M4 18h7 M17 15l3 3-3 3",
  },
  {
    ruta: "/negocios",
    titulo: "Negocios",
    texto: "El directorio de negocios verificados de Pereira y Dosquebradas, con filtros por sector y municipio.",
    accion: "Ver negocios",
    icono: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
  },
  {
    ruta: "/tejido",
    titulo: "Tejido",
    texto: "La red donde los negocios se piden cotizaciones entre sí, por turnos y sin comisión.",
    accion: "Conocer Tejido",
    icono: "M6 7a3 3 0 1 0 0-.01M18 7a3 3 0 1 0 0-.01M12 19a3 3 0 1 0 0-.01M8.5 8.5l2.3 7.8M15.5 8.5l-2.3 7.8M9 7h6",
  },
  {
    ruta: "/planes",
    titulo: "Planes",
    texto: "Gratis, Visible, Crece y Líder, con IVA incluido y beneficios por permanencia.",
    accion: "Comparar planes",
    icono: "M5 5h14v14H5z M5 10h14 M10 10v9",
  },
  {
    ruta: "/fundadores",
    titulo: "Fundadores 2027",
    texto: "60 cupos en tres grupos de 20, con tres meses del plan Crece becados.",
    accion: "Ver el programa",
    icono: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z",
  },
  {
    ruta: "/sectores",
    titulo: "Sectores",
    texto: "Construcción, ferreterías, hoteles, limpieza, contadores y comercio: qué hacemos en cada uno.",
    accion: "Ver sectores",
    icono: "M3 21h18M5 21V8l7-4 7 4v13M9 21v-6h6v6",
  },
];

// Preguntas generales; las del proceso están en /como-funciona.
const preguntasInicio = preguntas.filter((q) =>
  ["¿Me garantizan más clientes?", "¿Para qué negocios es Muestre?", "¿Y si quiero cancelar?"].includes(q.pregunta),
);

export default function Inicio() {
  return (
    <>
      <ActivarAnimaciones />
      <JsonLd datos={schemaPreguntasLista(preguntasInicio)} />

      {/* 1. Portada */}
      <section className="contenedor grid items-center gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-gris">
            <span aria-hidden="true" className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-verde/50 motion-reduce:animate-none [animation-iteration-count:3]" />
              <span className="relative inline-flex size-2 rounded-full bg-verde" />
            </span>
            Pereira y Dosquebradas · Cupos de Fundadores 2027 abiertos
          </p>
          <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Que a su negocio lo encuentren, le crean y le compren.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-gris">
            Ponemos su negocio a la vista en Google, Bing, Apple Maps y los asistentes de IA, con datos correctos y verificados. Usted
            atiende; nosotros hacemos el trabajo y el día 3 de cada mes le mostramos qué pasó.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/fundadores#diagnostico" className="boton px-6 text-base">
              <Icono d={ICONO_WHATSAPP} />
              Pedir mi diagnóstico gratis
            </Link>
            <Link href="/reclamar" className="font-semibold">
              o registre su negocio gratis
            </Link>
          </div>
          <p className="mt-6 text-sm text-gris">
            Sin tarjeta. Nunca le pedimos su contraseña. Usted sigue siendo el dueño de sus perfiles.
          </p>
        </div>

        <Ilustracion nombre="tienda" className="mx-auto w-full max-w-[600px]" />
      </section>

      {/* 2. Dónde lo ponemos */}
      <section aria-label="Dónde lo ponemos" className="border-y border-slate-200 bg-white">
        <div className="contenedor flex flex-wrap items-center gap-x-8 gap-y-3 py-5 text-sm">
          <p className="font-semibold text-tinta">Donde lo buscan, ahí lo ponemos:</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-2 text-gris">
            {plataformas.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Todo Muestre, por secciones */}
      <section aria-labelledby="secciones" className="contenedor py-20 lg:py-24">
        <h2 id="secciones" className="text-3xl font-extrabold leading-tight sm:text-4xl">
          Todo lo que hace Muestre, por partes
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-gris">Escoja por dónde empezar. Cada sección le explica una cosa, sin letra pequeña.</p>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECCIONES.map((c) => (
            <li key={c.ruta}>
              <Link
                href={c.ruta}
                className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 text-tinta no-underline transition hover:-translate-y-0.5 hover:border-azul/40 hover:shadow-lg hover:shadow-slate-900/5"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-azul">
                  <Icono d={c.icono} />
                </span>
                <span className="mt-4 text-lg font-bold">{c.titulo}</span>
                <span className="mt-1.5 flex-1 text-gris">{c.texto}</span>
                <span className="mt-4 text-sm font-semibold text-azul">
                  {c.accion}{" "}
                  <span aria-hidden="true" className="inline-block transition group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Cómo funciona, en corto */}
      <section aria-labelledby="pasos" className="border-y border-slate-200 bg-white">
        <div className="contenedor py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="pasos" className="text-2xl font-extrabold sm:text-3xl">
              Cómo funciona, en cuatro pasos
            </h2>
            <Link href="/como-funciona" className="font-semibold">
              Ver el proceso completo
            </Link>
          </div>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pasos.map((p, i) => (
              <li key={p.titulo} className="border-t-4 border-azul pt-4">
                <span aria-hidden="true" className="font-titulo text-sm font-extrabold text-ambar">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-1 text-lg font-bold text-tinta">{p.titulo}</h3>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Tejido */}
      <section className="bg-azul text-white">
        <div className="contenedor grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <p className="text-sm font-semibold text-amber-300">Tejido, la red de Muestre</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-[2.6rem]">
              El hotel necesita mantenimiento. El contratista necesita contador. Los dos están en Pereira.
            </h2>
            <p className="mt-5 text-lg text-blue-100">
              Pida lo que necesita y reciba cotizaciones de negocios verificados de la ciudad. Tejido los conecta; el negocio lo cierran
              ustedes, sin comisión.
            </p>
            <ul className="mt-6 space-y-2 text-blue-100">
              {[
                "El orden en Tejido no se compra.",
                "Muestre no maneja la plata de nadie.",
                "Solo negocios verificados, con su autorización.",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span aria-hidden="true" className="text-amber-300">
                    —
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/tejido" className="boton">
                Conocer Tejido
              </Link>
              <Link
                href="/negocios"
                className="inline-flex min-h-12 items-center rounded-xl border border-white/30 px-5 font-semibold text-white no-underline hover:bg-white/10"
              >
                Ver negocios en Muestre
              </Link>
            </div>
          </div>
          <div>
            <div className="rounded-3xl bg-white/[0.06] p-2 ring-1 ring-white/10">
              <Ilustracion nombre="hotel" className="mx-auto max-w-[420px] opacity-90" />
            </div>
            <div
              suppressHydrationWarning
              className="chat relative -mt-10 ml-auto max-w-md rounded-3xl bg-slate-100 p-5 text-sm text-tinta shadow-2xl shadow-black/20"
            >
              <p className="mensaje text-center text-xs font-semibold text-gris">Ejemplo de conversación</p>
              <p className="mensaje mt-3 ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-green-100 px-4 py-3">
                Hola. Somos un hotel en el centro. Necesitamos mantenimiento de aires acondicionados para 14 habitaciones esta semana.
              </p>
              <p className="mensaje mt-3 max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-4 py-3">
                Listo. Se lo enviamos a los técnicos verificados de Tejido que atienden el centro. Le llegan las cotizaciones aquí mismo.
              </p>
              <div className="mensaje mt-3 max-w-[70%] rounded-2xl bg-white px-4 py-3">
                <p className="font-semibold">Cotización de un negocio verificado</p>
                <p className="mt-1 flex items-center gap-2 text-gris">
                  <span className="inline-block h-2 w-14 rounded bg-slate-200" aria-hidden="true" />
                  <span className="sr-only">Valor y fecha de entrega</span>·<span className="sello bg-green-50 text-verde">Verificado</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Planes */}
      <section className="contenedor py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Planes claros, sin letra pequeña</h2>
            <p className="mt-3 max-w-xl text-gris">
              Precios con IVA incluido. Pagando el año, son 12 meses por el precio de 10. Puede pausar de uno a tres meses o cancelar cuando
              quiera.
            </p>
          </div>
          <Link href="/planes" className="font-semibold">
            Comparar todo lo que incluye
          </Link>
        </div>
        <ul className="mt-10 grid overflow-hidden rounded-3xl border border-slate-200 bg-white sm:grid-cols-2 lg:grid-cols-4">
          {PLANES.map((p) => (
            <li
              key={p.id}
              className={`relative flex flex-col p-7 ${p.destacado ? "bg-blue-50 ring-2 ring-inset ring-azul" : "border-slate-200 [&:not(:first-child)]:border-t sm:[&:nth-child(2)]:border-t-0 lg:border-t-0 lg:[&:not(:first-child)]:border-l"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-tinta">{p.nombre}</h3>
                {p.destacado && <span className="sello bg-white text-azul">El de los fundadores</span>}
              </div>
              <p className="mt-4 font-titulo text-3xl font-extrabold text-tinta">
                {p.anio ? pesos(p.anio) : "$0"}
                {p.anio ? <span className="text-base font-semibold text-gris"> /año</span> : null}
              </p>
              <p className="mt-1 text-sm text-gris">{p.mes ? `o ${pesos(p.mes)} al mes` : "Para empezar a aparecer."}</p>
              <ul className="mt-5 space-y-2 text-sm text-tinta">
                {p.incluye.slice(0, 4).map((i) => (
                  <li key={i} className="flex gap-2">
                    <Icono d="M5 12l4 4 10-10" className="mt-0.5 size-4 shrink-0 text-verde" />
                    {i}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-7">
                <Link
                  href={p.id === "gratis" ? "/reclamar" : "/fundadores#diagnostico"}
                  className={`flex min-h-12 items-center justify-center rounded-xl font-semibold no-underline ${p.destacado ? "bg-azul text-white hover:bg-tinta" : "border border-slate-300 text-azul hover:border-azul"}`}
                >
                  {p.id === "gratis" ? "Empezar gratis" : `Elegir ${p.nombre}`}
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-gris">
          ¿Necesita página web? Desde {pesos(SITIO_WEB.montajeDesde)} hasta {pesos(SITIO_WEB.montajeHasta)}, más {pesos(SITIO_WEB.mes)} al
          mes de mantenimiento.
        </p>
      </section>

      {/* 9. Para cámaras y programas */}
      <section className="bg-tinta text-white">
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

      {/* 8. Preguntas generales y siguiente paso */}
      <section className="contenedor grid gap-12 py-20 lg:grid-cols-[1fr_1.4fr] lg:py-28">
        <div>
          <Ilustracion nombre="pensando" className="max-w-[180px]" />
          <h2 className="mt-6 text-2xl font-extrabold">¿Listo para empezar?</h2>
          <p className="mt-3 text-gris">El primer paso es un diagnóstico gratis: le decimos qué dice la IA de su negocio y qué falta.</p>
          <Link href="/fundadores#diagnostico" className="boton mt-6">
            <Icono d={ICONO_WHATSAPP} />
            Pedir mi diagnóstico gratis
          </Link>
        </div>
        <div>
          <h2 className="text-3xl font-extrabold">Preguntas frecuentes</h2>
          <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            {preguntasInicio.map((q) => (
              <details key={q.pregunta} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold text-tinta [&::-webkit-details-marker]:hidden">
                  {q.pregunta}
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-50 text-azul transition-transform duration-200 group-open:rotate-45"
                  >
                    <Icono d="M12 5v14M5 12h14" className="size-4" />
                  </span>
                </summary>
                <p className="pb-5 text-gris">{q.respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Botón fijo en celular */}
      <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur sm:hidden">
        <Link href="/fundadores#diagnostico" className="boton w-full">
          <Icono d={ICONO_WHATSAPP} />
          Pedir mi diagnóstico gratis
        </Link>
      </div>
    </>
  );
}
