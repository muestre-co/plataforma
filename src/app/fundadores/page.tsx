import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { schemaMigasRuta, schemaPreguntasLista, schemaServicio } from "@/lib/schema";
import { SECTORES, rutaSector } from "@/lib/sectores";
import { FormularioDiagnostico } from "@/components/FormularioDiagnostico";
import { Ilustracion } from "@/components/ilustraciones/Ilustracion";
import { Icono, opcionesSector } from "@/components/inicio/datos";

export const metadata: Metadata = {
  title: "Fundadores 2027: 60 negocios de Pereira",
  description:
    "60 negocios de Pereira y Dosquebradas en tres grupos de 20, con tres meses del plan Crece becados. Empiece con un diagnóstico gratis.",
  alternates: { canonical: "/fundadores" },
};

const preguntasFundadores = [
  {
    pregunta: "¿Qué recibe una empresa fundadora?",
    respuesta: "Tres meses del plan Crece becados. Después siguen 15 meses por $999.000, y le avisamos cinco días antes del primer cobro.",
  },
  {
    pregunta: "¿Cuándo empiezan los grupos?",
    respuesta: "Hay tres grupos de 20 negocios: 12 de enero, 2 de febrero y 23 de febrero de 2027.",
  },
  {
    pregunta: "¿Cuesta algo aplicar?",
    respuesta: "No. Se empieza con el diagnóstico gratis y sin compromiso. Le escribe una persona: Liz o Santi.",
  },
  {
    pregunta: "¿Qué negocios pueden ser fundadores?",
    respuesta:
      "Negocios independientes de Pereira y Dosquebradas de los seis sectores de Muestre, que se compran entre sí: construcción y oficios, ferreterías, hoteles y restaurantes, limpieza y mantenimiento, contadores y abogados, y comercio.",
  },
];

export default function Fundadores() {
  return (
    <>
      <JsonLd
        datos={schemaServicio({
          nombre: "Programa Fundadores 2027 de Muestre",
          descripcion: "60 negocios de Pereira y Dosquebradas, en tres grupos de 20, con tres meses del plan Crece becados.",
          ruta: "/fundadores",
          publico: "Negocios independientes de Pereira y Dosquebradas",
        })}
      />
      <JsonLd
        datos={schemaMigasRuta([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Fundadores 2027", ruta: "/fundadores" },
        ])}
      />
      <JsonLd datos={schemaPreguntasLista(preguntasFundadores)} />

      <section className="contenedor grid items-start gap-12 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1fr_1.15fr] lg:pb-24">
        <div>
          <nav aria-label="Ruta" className="text-sm text-gris">
            <Link href="/" className="text-gris">
              Inicio
            </Link>{" "}
            / Fundadores 2027
          </nav>
          <p className="mt-5 text-sm font-semibold text-amber-800">Fundadores 2027 · 60 cupos en tres grupos de 20</p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.08] tracking-tight text-tinta sm:text-5xl">
            Buscamos 60 negocios de Pereira y Dosquebradas para empezar juntos
          </h1>
          <p className="mt-5 text-lg text-gris">Negocios de varios sectores que se compran entre sí:</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {SECTORES.map((s) => (
              <li key={s.slug}>
                <Link
                  href={rutaSector(s)}
                  className="inline-block rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-tinta no-underline hover:border-azul hover:text-azul"
                >
                  {s.nombre}
                </Link>
              </li>
            ))}
          </ul>
          <dl className="mt-8 grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-3">
            <dt className="font-bold text-azul">3 meses</dt>
            <dd className="text-gris">del plan Crece, becados.</dd>
            <dt className="font-bold text-azul">15 meses</dt>
            <dd className="text-gris">después, por $999.000. Le avisamos cinco días antes del primer cobro.</dd>
            <dt className="font-bold text-azul">Grupos</dt>
            <dd className="text-gris">12 de enero, 2 de febrero y 23 de febrero de 2027.</dd>
          </dl>
          <Ilustracion nombre="equipo" className="mt-10 hidden max-w-[420px] lg:block" />
        </div>
        <div id="diagnostico" className="scroll-mt-24 lg:sticky lg:top-24">
          <h2 className="text-2xl font-bold text-tinta">Empiece por el diagnóstico gratis</h2>
          <p className="mt-2 text-sm text-gris">Le escribe una persona: Liz o Santi.</p>
          <div className="mt-5 [&_form]:shadow-xl [&_form]:shadow-slate-900/5">
            <FormularioDiagnostico sectores={opcionesSector} />
          </div>
        </div>
      </section>

      <section aria-labelledby="preguntas" className="border-t border-slate-200 bg-white">
        <div className="contenedor grid gap-12 py-20 lg:grid-cols-[1fr_1.6fr] lg:py-24">
          <div>
            <h2 id="preguntas" className="text-3xl font-extrabold">
              Preguntas de las empresas fundadoras
            </h2>
            <p className="mt-3 text-gris">
              ¿Quiere ver qué incluye cada plan? <Link href="/planes">Compare los planes</Link>.
            </p>
          </div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {preguntasFundadores.map((q) => (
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
    </>
  );
}
