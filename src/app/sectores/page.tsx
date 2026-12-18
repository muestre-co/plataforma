import type { Metadata } from "next";
import Link from "next/link";
import { SECTORES, rutaSector } from "@/lib/sectores";
import { JsonLd } from "@/components/JsonLd";
import { schemaMigasRuta } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Sectores de negocios en Pereira y Dosquebradas",
  description:
    "Construcción, ferreterías, hoteles, limpieza, contadores y comercio: qué hace Muestre por cada sector de Pereira y Dosquebradas.",
  alternates: { canonical: "/sectores" },
};

export default function Sectores() {
  return (
    <section className="contenedor pb-20 pt-12 sm:pt-16">
      <JsonLd
        datos={schemaMigasRuta([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Sectores", ruta: "/sectores" },
        ])}
      />
      <nav aria-label="Ruta" className="text-sm text-gris">
        <Link href="/" className="text-gris">
          Inicio
        </Link>{" "}
        / Sectores
      </nav>
      <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
        Seis sectores de Pereira que se compran entre sí
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-gris">
        Muestre arranca con negocios que se necesitan unos a otros. Así Tejido
        funciona desde el primer día. Escoja el suyo para ver qué hacemos en su
        caso.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECTORES.map((s) => (
          <li key={s.slug}>
            <Link
              href={rutaSector(s)}
              className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 text-tinta no-underline transition hover:-translate-y-0.5 hover:border-azul/40 hover:shadow-lg hover:shadow-slate-900/5"
            >
              <span className="text-lg font-bold">{s.nombre}</span>
              <span className="mt-2 flex-1 text-gris">{s.resumen}</span>
              <span className="mt-4 text-sm font-semibold text-azul">
                Ver el sector{" "}
                <span
                  aria-hidden="true"
                  className="inline-block transition group-hover:translate-x-0.5"
                >
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
