import type { Metadata } from "next";
import { SITIO } from "@/lib/sitio";

export const metadata: Metadata = {
  title: { absolute: `${SITIO.nombre}: ${SITIO.eslogan} Negocios de Pereira en Google, Apple y la IA` },
  alternates: { canonical: "/" },
};

const pasos = [
  {
    titulo: "Le mostramos qué dice la IA de su negocio",
    texto:
      "Preguntamos por su negocio en Google, ChatGPT, Gemini y Copilot, y le mostramos qué aparece y qué falta. Es gratis.",
  },
  {
    titulo: "Lo ponemos a la vista",
    texto:
      "Con su autorización, dejamos su perfil completo y verificado en Google, Apple, Bing y Muestre. Nunca le pedimos su contraseña.",
  },
  {
    titulo: "Le mostramos el resultado cada mes",
    texto:
      "Cuántas personas lo encontraron, lo llamaron o le escribieron, en un reporte corto por WhatsApp.",
  },
];

const preguntas = [
  {
    pregunta: "¿Necesitan mi contraseña de Google?",
    respuesta:
      "No. Usted nos da acceso como administradores desde su propia cuenta y puede quitarlo cuando quiera.",
  },
  {
    pregunta: "¿Garantizan más clientes?",
    respuesta:
      "No prometemos ventas. Prometemos lo que se puede medir: que su negocio aparezca completo y verificado, y le mostramos cada mes cuántas personas lo encontraron.",
  },
  {
    pregunta: "¿Para qué negocios es Muestre?",
    respuesta:
      "Para negocios independientes de Pereira: oficios, contratistas, ferreterías y comercios de barrio que pierden clientes por no aparecer en internet.",
  },
];

export default function Inicio() {
  return (
    <>
      <section className="bg-white">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
          <p className="sello bg-green-50 text-verde">Pereira, Colombia</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Muestre su negocio donde hoy lo buscan.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-gris">{SITIO.descripcion}</p>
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

      <section id="como-funciona" className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-3xl font-bold">Cómo funciona</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="rounded-2xl border border-slate-200 bg-white p-6">
              <span className="text-sm font-semibold text-gris">Paso {i + 1}</span>
              <h3 className="mt-2 text-xl font-bold">{p.titulo}</h3>
              <p className="mt-2 text-gris">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="diagnostico" className="bg-white">
        <div className="mx-auto max-w-5xl px-4 py-14">
          <h2 className="text-3xl font-bold">Diagnóstico gratis: qué dice la IA de su negocio</h2>
          <p className="mt-3 max-w-2xl text-gris">
            En 15 minutos le mostramos cómo aparece su negocio hoy y qué le falta para que lo
            encuentren. El formulario estará disponible muy pronto.
          </p>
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
