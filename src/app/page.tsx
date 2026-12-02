import type { Metadata } from "next";
import Link from "next/link";
import { SITIO } from "@/lib/sitio";
import { SECTORES, enFrase, rutaSector } from "@/lib/sectores";
import { PLANES, pesos } from "@/lib/planes";
import { JsonLd } from "@/components/JsonLd";
import { schemaPreguntasLista } from "@/lib/schema";
import { FormularioDiagnostico } from "@/components/FormularioDiagnostico";

export const metadata: Metadata = {
  title: { absolute: `${SITIO.titulo} | Negocios de Pereira` },
  alternates: { canonical: "/" },
};

const pasos = [
  {
    titulo: "Le mostramos qué dice la IA de su negocio",
    texto:
      "Preguntamos por su negocio en Google, ChatGPT, Gemini y Copilot, y le mostramos qué aparece y qué falta. Es gratis y toma 15 minutos.",
  },
  {
    titulo: "Lo ponemos a la vista",
    texto:
      "Con su autorización, dejamos su perfil completo y verificado en Google, Apple, Bing y Muestre. Nunca le pedimos su contraseña.",
  },
  {
    titulo: "Lo conectamos con otros negocios",
    texto:
      "En Tejido, la red de Muestre, otros negocios verificados de Pereira le piden cotización y usted encuentra a quién comprarle.",
  },
  {
    titulo: "Le mostramos el resultado cada mes",
    texto: "Cuántas personas lo encontraron, lo llamaron o le escribieron, en un informe corto por WhatsApp.",
  },
];

const parejas = [
  { quien: "Un hotel", necesita: "aseo, mantenimiento y un contador" },
  { quien: "Un contratista", necesita: "materiales, un abogado y aseo al terminar la obra" },
  { quien: "Un restaurante", necesita: "insumos, reparaciones y quien le lleve la contabilidad" },
];

const nuncaHacemos = [
  "Tocar su perfil sin su autorización firmada.",
  "Pedirle su contraseña.",
  "Responder reseñas sin que usted apruebe cada respuesta.",
  "Pedir reseñas solo a los clientes contentos, ni ofrecer algo a cambio.",
  "Prometerle clientes, ventas ni el primer lugar en Google.",
  "Cobrarle sin avisarle cinco días antes.",
];

const preguntas = [
  {
    pregunta: "¿Necesitan mi contraseña de Google?",
    respuesta: "No. Usted nos da acceso como administradores desde su propia cuenta y puede quitarlo cuando quiera.",
  },
  {
    pregunta: "¿Garantizan más clientes?",
    respuesta:
      "No prometemos ventas. Prometemos lo que se puede medir: que su negocio aparezca completo y verificado, y le mostramos cada mes cuántas personas lo encontraron.",
  },
  {
    pregunta: "¿Para qué negocios es Muestre?",
    respuesta:
      "Para negocios independientes de Pereira y Dosquebradas de varios sectores: construcción y oficios, ferreterías, hoteles y restaurantes, limpieza y mantenimiento, contadores y abogados, y comercio.",
  },
  {
    pregunta: "¿Qué es Tejido?",
    respuesta:
      "La red de negocios verificados de Muestre. Ahí los negocios se piden cotizaciones, se ofrecen beneficios y, más adelante, compran juntos. Muestre conecta; cada negocio le paga directamente al otro.",
  },
  {
    pregunta: "¿Puedo cancelar cuando quiera?",
    respuesta: "Sí, sin multa. También puede pausar su plan de uno a tres meses. Su perfil sigue siendo suyo.",
  },
];

const opcionesSector = SECTORES.map((s) => ({ slug: s.slug, nombre: s.nombre }));

export default function Inicio() {
  const crece = PLANES.find((p) => p.id === "crece")!;
  return (
    <>
      <JsonLd datos={schemaPreguntasLista(preguntas)} />

      <section className="bg-white">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
          <p className="sello bg-green-50 text-verde">Pereira y Dosquebradas</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Muestre su negocio donde hoy lo buscan.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-gris">
            Ponemos su negocio a la vista en Google, Apple y los asistentes de IA, lo conectamos con otros negocios
            de Pereira en Tejido y cada mes le mostramos el resultado. Lo hacemos por usted, sin pedirle su
            contraseña.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#diagnostico" className="boton">
              Pedir mi diagnóstico gratis
            </a>
            <a href="#como-funciona" className="enlace-secundario">
              Cómo funciona
            </a>
          </div>
        </div>
      </section>

      <section id="sectores" className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-3xl font-bold">Para negocios de estos sectores</h2>
        <p className="mt-3 max-w-2xl text-gris">
          Empezamos con varios sectores a la vez porque se necesitan entre sí: lo que uno vende, otro lo compra.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECTORES.map((s) => (
            <li key={s.slug}>
              <Link
                href={rutaSector(s)}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 no-underline transition hover:border-azul"
              >
                <span className="text-lg font-bold text-azul">{s.nombre}</span>
                <span className="mt-2 text-sm text-gris">
                  {enFrase(s.quienes.slice(0, 3))}
                </span>
                <span className="mt-auto pt-4 text-sm font-semibold text-tinta">Ver cómo le ayudamos →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-14 lg:grid-cols-2">
          <div>
            <p className="sello bg-blue-50 text-azul">Tejido, la red de Muestre</p>
            <h2 className="mt-3 text-3xl font-bold">Encuentre con quién hacer negocios</h2>
            <p className="mt-3 text-gris">
              Los negocios de Muestre se compran y se venden entre sí. En Tejido usted pide cotizaciones a negocios
              verificados de Pereira y recibe pedidos de los que necesitan lo que usted hace.
            </p>
            <Link href="/tejido" className="enlace-secundario mt-6">
              Conocer Tejido
            </Link>
          </div>
          <ul className="space-y-3">
            {parejas.map((p) => (
              <li key={p.quien} className="rounded-2xl border border-slate-200 bg-fondo p-5">
                <span className="font-semibold text-tinta">{p.quien}</span>{" "}
                <span className="text-gris">necesita {p.necesita}.</span>
                <span className="mt-1 block text-sm text-verde">Los encuentra verificados en Tejido.</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="como-funciona" className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-3xl font-bold">Cómo funciona</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="rounded-2xl border border-slate-200 bg-white p-6">
              <span className="text-sm font-semibold text-gris">Paso {i + 1}</span>
              <h3 className="mt-2 text-xl font-bold">{p.titulo}</h3>
              <p className="mt-2 text-gris">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-14 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">Planes desde $0</h2>
            <p className="mt-3 text-gris">
              Empiece gratis con su perfil reclamado. El plan {crece.nombre}, donde está todo el trabajo hecho por
              usted, cuesta {pesos(crece.mes!)} al mes o {pesos(crece.anio!)} al año, IVA incluido.
            </p>
            <Link href="/planes" className="enlace-secundario mt-6">
              Ver todos los planes
            </Link>
          </div>
          <div className="rounded-2xl border-2 border-ambar bg-amber-50 p-6">
            <p className="sello bg-white text-tinta">Programa de empresas fundadoras</p>
            <h3 className="mt-3 text-2xl font-bold">60 cupos con tres meses del plan Crece sin costo</h3>
            <p className="mt-2 text-tinta">
              Tres grupos de 20 negocios de distintos sectores, desde el 12 de enero de 2027. A cambio, nos ayuda a
              mejorar Muestre con su opinión y presenta a tres negocios de su cadena.
            </p>
            <a href="#diagnostico" className="boton mt-5">
              Quiero un cupo
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-3xl font-bold">Lo que Muestre nunca hace</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {nuncaHacemos.map((t) => (
            <li key={t} className="flex gap-3 rounded-xl bg-white p-4">
              <span aria-hidden="true" className="font-bold text-red-700">✕</span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="diagnostico" className="bg-white scroll-mt-4">
        <div className="mx-auto max-w-5xl px-4 py-14">
          <h2 className="text-3xl font-bold">Diagnóstico gratis: qué dice la IA de su negocio</h2>
          <p className="mt-3 max-w-2xl text-gris">
            Déjenos sus datos y le escribimos por WhatsApp para mostrarle, en 15 minutos, cómo aparece su negocio hoy y
            qué le falta para que lo encuentren.
          </p>
          <div className="mt-8">
            <FormularioDiagnostico sectores={opcionesSector} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-3xl font-bold">Preguntas frecuentes</h2>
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
