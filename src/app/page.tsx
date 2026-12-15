import type { Metadata } from "next";
import Link from "next/link";
import { SITIO } from "@/lib/sitio";
import { Ilustracion } from "@/components/ilustraciones/Ilustracion";
import { ActivarAnimaciones } from "@/components/ilustraciones/ActivarAnimaciones";
import { ICONO_WHATSAPP, Icono, plataformas } from "@/components/inicio/datos";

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

export default function Inicio() {
  return (
    <>
      <ActivarAnimaciones />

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

      {/* 4. Siguiente paso */}
      <section className="contenedor pb-20 lg:pb-28">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-azul p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Empiece por el diagnóstico gratis</h2>
            <p className="mt-2 text-blue-100">Le decimos qué dice la IA de su negocio y qué falta. Le escribe una persona: Liz o Santi.</p>
          </div>
          <Link href="/fundadores#diagnostico" className="boton shrink-0">
            <Icono d={ICONO_WHATSAPP} />
            Pedir mi diagnóstico gratis
          </Link>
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
