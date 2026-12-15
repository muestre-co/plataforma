import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { schemaMigasRuta, schemaPreguntasLista, schemaServicio } from "@/lib/schema";
import { Ilustracion } from "@/components/ilustraciones/Ilustracion";
import { ActivarAnimaciones } from "@/components/ilustraciones/ActivarAnimaciones";
import { ICONO_WHATSAPP, Icono, nuncaHacemos, pasos, plataformas, preguntas, servicios } from "@/components/inicio/datos";

export const metadata: Metadata = {
  title: "Cómo funciona",
  description:
    "Cómo Muestre pone su negocio a la vista en Google, Bing, Apple Maps y los asistentes de IA: diagnóstico gratis, autorización, trabajo mensual e informe el día 3.",
  alternates: { canonical: "/como-funciona" },
};

// Preguntas sobre el proceso (las generales están en el inicio).
const preguntasProceso = preguntas.filter((q) =>
  ["¿Tengo que darles mi contraseña?", "¿Quién es el dueño de mis perfiles?", "¿Cómo llega mi negocio a Muestre?"].includes(q.pregunta),
);

export default function ComoFunciona() {
  return (
    <>
      <ActivarAnimaciones />
      <JsonLd
        datos={schemaServicio({
          nombre: "Gestión de presencia digital para negocios de Pereira",
          descripcion:
            "Muestre pone negocios a la vista en Google, Bing, Apple Maps y los asistentes de IA, con autorización del dueño, trabajo mensual e informe el día 3.",
          ruta: "/como-funciona",
          publico: "Negocios independientes de Pereira y Dosquebradas",
        })}
      />
      <JsonLd
        datos={schemaMigasRuta([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Cómo funciona", ruta: "/como-funciona" },
        ])}
      />
      <JsonLd datos={schemaPreguntasLista(preguntasProceso)} />

      {/* Encabezado */}
      <section className="contenedor grid items-center gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:pb-20">
        <div>
          <nav aria-label="Ruta" className="text-sm text-gris">
            <Link href="/" className="text-gris">
              Inicio
            </Link>{" "}
            / Cómo funciona
          </nav>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
            Cómo ponemos su negocio a la vista, paso a paso
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-gris">
            Empieza con una pregunta: ¿qué dice la IA de su negocio? Les preguntamos a los asistentes y a los mapas, le contamos por
            WhatsApp qué está bien, qué está mal y qué falta, y lo arreglamos con su autorización.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Dónde lo ponemos">
            {plataformas.map((p) => (
              <li key={p} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-tinta">
                {p}
              </li>
            ))}
          </ul>
        </div>
        <Ilustracion nombre="cafe" className="mx-auto w-full max-w-[460px]" />
      </section>

      {/* Los 4 pasos */}
      <section aria-labelledby="pasos" className="border-y border-slate-200 bg-white">
        <div className="contenedor grid gap-12 py-20 lg:grid-cols-[1.2fr_1fr] lg:py-24">
          <div>
            <h2 id="pasos" className="text-3xl font-extrabold leading-tight sm:text-4xl">
              Cuatro pasos, y usted decide en cada uno
            </h2>
            <ol className="mt-8 border-t border-slate-200">
              {pasos.map((p, i) => (
                <li key={p.titulo} className="grid grid-cols-[3.5rem_1fr] gap-2 border-b border-slate-200 py-7">
                  <span aria-hidden="true" className="font-titulo text-2xl font-extrabold text-azul/80">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-tinta">{p.titulo}</h3>
                    <p className="mt-1.5 text-gris">{p.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="self-center">
            <div suppressHydrationWarning className="informe rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5">
              <p className="text-xs font-semibold text-verde">Así se ve su informe del día 3 · por WhatsApp</p>
              <dl className="mt-4 space-y-3 text-sm">
                {[
                  { que: "Lo vieron", ancho: "w-[86%]" },
                  { que: "Le escribieron", ancho: "w-[52%]" },
                  { que: "Pidieron cómo llegar", ancho: "w-[34%]" },
                ].map((m) => (
                  <div key={m.que}>
                    <dt className="text-gris">{m.que}</dt>
                    <dd className="mt-1 h-2 rounded-full bg-slate-100">
                      <span className={`barra block h-2 rounded-full bg-azul ${m.ancho}`} />
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs text-gris">Ejemplo. Cada negocio recibe sus propias cifras, con una captura.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Lo que hacemos */}
      <section aria-labelledby="hacemos" className="contenedor grid gap-12 py-20 lg:grid-cols-[1fr_2fr] lg:py-24">
        <div>
          <h2 id="hacemos" className="text-3xl font-extrabold leading-tight sm:text-4xl">
            Lo que hacemos por usted, mes a mes
          </h2>
          <Ilustracion nombre="vitrinaQr" className="mt-10 max-w-[360px]" />
        </div>
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {servicios.map((s) => (
            <li key={s.titulo} className="flex gap-4 border-t border-slate-200 py-6">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-azul">
                <Icono d={s.icono} />
              </span>
              <div>
                <h3 className="font-semibold text-tinta">{s.titulo}</h3>
                <p className="mt-1 text-gris">{s.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Lo que nunca hacemos y preguntas del proceso */}
      <section className="border-t border-slate-200 bg-white">
        <div className="contenedor grid gap-12 py-20 lg:grid-cols-[1fr_1.4fr] lg:py-24">
          <div>
            <Ilustracion nombre="pensando" className="max-w-[180px]" />
            <h2 className="mt-6 text-2xl font-extrabold">Lo que nunca hacemos</h2>
            <ul className="mt-5 space-y-3">
              {nuncaHacemos.map((n) => (
                <li key={n} className="flex gap-3 text-tinta">
                  <Icono d="M6 6l12 12M18 6L6 18" className="mt-0.5 size-5 shrink-0 text-red-700" />
                  {n}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-3xl font-extrabold">Preguntas sobre el proceso</h2>
            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {preguntasProceso.map((q) => (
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
        </div>
      </section>

      {/* Siguiente paso */}
      <section className="contenedor py-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-azul p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Empiece por el diagnóstico gratis</h2>
            <p className="mt-2 text-blue-100">Le escribe una persona, Liz o Santi, por WhatsApp. Sin tarjeta y sin compromiso.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/fundadores#diagnostico" className="boton">
              <Icono d={ICONO_WHATSAPP} />
              Pedir mi diagnóstico
            </Link>
            <Link
              href="/planes"
              className="inline-flex min-h-12 items-center rounded-xl border border-white/30 px-5 font-semibold text-white no-underline hover:bg-white/10"
            >
              Ver planes
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
