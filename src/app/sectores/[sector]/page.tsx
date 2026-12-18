import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SECTORES, buscarSector, rutaSector } from "@/lib/sectores";
import { PLANES } from "@/lib/planes";
import { JsonLd } from "@/components/JsonLd";
import {
  schemaMigasRuta,
  schemaPreguntasLista,
  schemaServicio,
} from "@/lib/schema";
import { FormularioDiagnostico } from "@/components/FormularioDiagnostico";
import { FotoIlustrativa } from "@/components/FotoIlustrativa";

const FOTOS: Record<string, string> = {
  "construccion-y-oficios":
    "Electricista instalando una lámpara en un restaurante mientras la dueña mira",
  "ferreterias-y-materiales": "Dueña de ferretería sonriendo en su mostrador",
  "hoteles-y-restaurantes":
    "Dueño de un hotel en la terraza, con la ciudad y las montañas al fondo",
  "limpieza-y-mantenimiento":
    "Pareja de una empresa de aseo llegando a un edificio con su carrito y una escalera",
  "contadores-y-abogados": "Dos profesionales revisando cifras en una tableta",
  "comercio-y-distribucion":
    "Tres comerciantes revisando un pedido en una bodega",
};

type Params = { sector: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return SECTORES.map((s) => ({ sector: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const s = buscarSector((await params).sector);
  if (!s) return {};
  return {
    title: `${s.nombre} en Pereira`,
    description: s.resumen,
    alternates: { canonical: rutaSector(s) },
    openGraph: {
      title: s.titulo,
      description: s.resumen,
      url: rutaSector(s),
      type: "website",
    },
  };
}

export default async function PaginaSector({
  params,
}: {
  params: Promise<Params>;
}) {
  const s = buscarSector((await params).sector);
  if (!s) notFound();
  const ruta = rutaSector(s);

  return (
    <>
      <JsonLd
        datos={schemaServicio({
          nombre: `Presencia digital y Tejido para ${s.nombre.toLowerCase()}`,
          descripcion: s.resumen,
          ruta,
          publico: s.nombre,
          ofertas: PLANES.filter((p) => p.mes !== null).map((p) => ({
            nombre: `Plan ${p.nombre} (mes)`,
            precio: p.mes!,
          })),
        })}
      />
      <JsonLd
        datos={schemaMigasRuta([
          { nombre: "Inicio", ruta: "/" },
          { nombre: s.nombre, ruta },
        ])}
      />
      <JsonLd datos={schemaPreguntasLista(s.preguntas)} />

      <section className="bg-white">
        <div className="contenedor grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <nav aria-label="Ruta" className="text-sm text-gris">
              <Link href="/" className="text-gris">
                Inicio
              </Link>{" "}
              <span aria-hidden="true">›</span> {s.nombre}
            </nav>
            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl">
              {s.titulo}
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-gris">{s.resumen}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#diagnostico" className="boton">
                Pedir mi diagnóstico gratis
              </a>
              <Link href="/planes" className="enlace-secundario">
                Ver planes
              </Link>
            </div>
          </div>
          {FOTOS[s.slug] && (
            <FotoIlustrativa nombre={s.slug} alt={FOTOS[s.slug]} prioridad />
          )}
        </div>
      </section>

      <section className="contenedor grid gap-10 py-14 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">Así lo buscan hoy</h2>
          <p className="mt-2 text-gris">
            Ejemplos de lo que la gente escribe en Google o le pregunta a la IA:
          </p>
          <ul className="mt-4 space-y-2">
            {s.busquedas.map((b) => (
              <li
                key={b}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium"
              >
                “{b}”
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Lo que hacemos por usted</h2>
          <ul className="mt-4 space-y-3">
            {s.queHacemos.map((q) => (
              <li key={q} className="flex gap-3">
                <span aria-hidden="true" className="font-bold text-verde">
                  ✓
                </span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white">
        <div className="contenedor py-14">
          <p className="sello bg-blue-50 text-azul">
            Tejido, la red de Muestre
          </p>
          <h2 className="mt-3 text-2xl font-bold">
            Sus negocios con otros negocios de Pereira
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-5">
              <h3 className="text-lg font-bold">Lo que suele comprar</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-gris">
                {s.compra.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5">
              <h3 className="text-lg font-bold">Lo que les vende a otros</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-gris">
                {s.vende.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </div>
          </div>
          <Link href="/tejido" className="enlace-secundario mt-6">
            Cómo funciona Tejido
          </Link>
        </div>
      </section>

      <section className="contenedor py-14">
        <h2 className="text-2xl font-bold">
          Preguntas de {s.nombre.toLowerCase()}
        </h2>
        <dl className="mt-6 space-y-6">
          {s.preguntas.map((q) => (
            <div key={q.pregunta}>
              <dt className="text-lg font-semibold">{q.pregunta}</dt>
              <dd className="mt-1 text-gris">{q.respuesta}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="diagnostico" className="bg-white scroll-mt-24">
        <div className="contenedor py-14">
          <h2 className="text-2xl font-bold">
            Diagnóstico gratis para su negocio
          </h2>
          <p className="mt-2 max-w-2xl text-gris">
            En 15 minutos le mostramos cómo aparece hoy y qué le falta.
          </p>
          <div className="mt-6">
            <FormularioDiagnostico
              sectores={SECTORES.map((x) => ({
                slug: x.slug,
                nombre: x.nombre,
              }))}
              sectorInicial={s.slug}
            />
          </div>
        </div>
      </section>
    </>
  );
}
