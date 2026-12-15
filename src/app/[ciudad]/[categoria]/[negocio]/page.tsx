import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarNegocio, perfilCompleto, rutaNegocio } from "@/lib/negocios";
import { schemaMigas, schemaNegocio, schemaPreguntas } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { buscarSector, rutaSector } from "@/lib/sectores";
import { ES_SITIO_PRINCIPAL } from "@/lib/sitio";

type Params = { ciudad: string; categoria: string; negocio: string };

// Los perfiles salen de Supabase en cada visita: lo que el dueño cambia en su panel se ve
// de inmediato. El HTML sigue armándose en el servidor (los rastreadores de IA no ejecutan
// JavaScript) y una ruta que no existe da 404 real.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { ciudad, categoria, negocio } = await params;
  const n = await buscarNegocio(ciudad, categoria, negocio);
  if (!n) return {};
  return {
    title: `${n.nombre}: ${n.categoria.nombre} en ${n.ciudad.nombre}`,
    description: n.resumen,
    alternates: { canonical: rutaNegocio(n) },
    // Perfiles de ejemplo o incompletos quedan fuera del índice (regla 4).
    robots: ES_SITIO_PRINCIPAL && perfilCompleto(n) ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { title: n.nombre, description: n.resumen, url: rutaNegocio(n), type: "website" },
  };
}

const DIAS: Record<string, string> = {
  Monday: "Lunes",
  Tuesday: "Martes",
  Wednesday: "Miércoles",
  Thursday: "Jueves",
  Friday: "Viernes",
  Saturday: "Sábado",
  Sunday: "Domingo",
};

function rangoDias(dias: string[]): string {
  if (dias.length === 1) return DIAS[dias[0]];
  return `${DIAS[dias[0]]} a ${DIAS[dias[dias.length - 1]].toLowerCase()}`;
}

function telefonoLegible(e164: string): string {
  return e164.replace(/^\+57/, "").replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");
}

export default async function PerfilNegocio({ params }: { params: Promise<Params> }) {
  const { ciudad, categoria, negocio } = await params;
  const n = await buscarNegocio(ciudad, categoria, negocio);
  if (!n) notFound();

  const destino = n.geo
    ? `${n.geo.lat},${n.geo.lng}`
    : encodeURIComponent([n.nombre, n.direccion.calle, n.direccion.barrio, n.ciudad.nombre, "Colombia"].filter(Boolean).join(", "));
  const mapa = `https://www.google.com/maps/dir/?api=1&destination=${destino}`;
  const whatsapp = n.whatsapp ? `https://wa.me/${n.whatsapp.replace("+", "")}` : null;
  const fecha = new Date(`${n.actualizado}T12:00:00`).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <JsonLd datos={schemaNegocio(n)} />
      <JsonLd datos={schemaMigas(n)} />
      <JsonLd datos={schemaPreguntas(n)} />

      <nav aria-label="Ruta" className="text-sm text-gris">
        <ol className="flex flex-wrap gap-1">
          <li>
            <Link href="/">Inicio</Link> /
          </li>
          <li>{n.ciudad.nombre} /</li>
          <li>
            {buscarSector(n.categoria.slug) ? <Link href={rutaSector(buscarSector(n.categoria.slug)!)}>{n.categoria.nombre}</Link> : n.categoria.nombre}
          </li>
        </ol>
      </nav>

      {n.prueba && (
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-tinta">
          Negocio de prueba para mostrar cómo funciona Tejido. No es un negocio real y se borra antes de abrir.
        </p>
      )}

      {n.demo && (
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-tinta">
          Este es un perfil de ejemplo para ver cómo se verá su negocio en Muestre. Los datos no son reales.
        </p>
      )}

      <header className="mt-4">
        <div className="flex flex-wrap gap-2">
          {n.prueba && <span className="sello bg-amber-100 text-tinta">De prueba</span>}
          {n.verificado && <span className="sello bg-green-50 text-verde">Verificado</span>}
          {n.enTejido && <span className="sello bg-blue-50 text-azul">En Tejido</span>}
          <span className="sello bg-slate-100 text-gris">{n.categoria.nombre}</span>
        </div>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{n.nombre}</h1>
        <p className="mt-3 text-lg">{n.resumen}</p>
      </header>

      <div className="mt-6 flex flex-wrap gap-3">
        {n.telefono && (
          <a href={`tel:${n.telefono}`} className="boton">
            Llamar
          </a>
        )}
        {whatsapp && (
          <a href={whatsapp} className={n.telefono ? "enlace-secundario" : "boton"} rel="noopener">
            Escribir por WhatsApp
          </a>
        )}
        <a href={mapa} className="enlace-secundario" rel="noopener">
          Cómo llegar
        </a>
      </div>

      {n.servicios.length > 0 && (
      <section className="mt-10">
        <h2 className="text-2xl font-bold">Servicios</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {n.servicios.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
      )}

      <section className="mt-10 grid gap-8 sm:grid-cols-2">
        {n.horarios.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold">Horario</h2>
          <dl className="mt-3 space-y-1">
            {n.horarios.map((h) => (
              <div key={h.dias.join()} className="flex justify-between gap-4">
                <dt>{rangoDias(h.dias)}</dt>
                <dd>{h.abre === "00:00" && h.cierra >= "23:59" ? "Abierto 24 horas" : `${h.abre} a ${h.cierra}`}</dd>
              </div>
            ))}
          </dl>
        </div>
        )}
        <div>
          <h2 className="text-2xl font-bold">Dónde está</h2>
          <address className="mt-3 not-italic">
            {n.direccion.calle && (
              <>
                {[n.direccion.calle, n.direccion.barrio].filter(Boolean).join(", ")}
                <br />
              </>
            )}
            {n.ciudad.nombre}, {n.ciudad.departamento}
            {n.telefono && (
              <>
                <br />
                Tel. <a href={`tel:${n.telefono}`}>{telefonoLegible(n.telefono)}</a>
              </>
            )}
          </address>
          {n.zonaServicio.length > 0 && <p className="mt-2 text-gris">Atiende en: {n.zonaServicio.join(", ")}.</p>}
        </div>
      </section>

      {n.preguntas.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">Preguntas frecuentes</h2>
          <dl className="mt-3 space-y-4">
            {n.preguntas.map((q) => (
              <div key={q.pregunta}>
                <dt className="font-semibold">{q.pregunta}</dt>
                <dd className="mt-1 text-gris">{q.respuesta}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <p className="mt-10 text-sm text-gris">
        Información actualizada el <time dateTime={n.actualizado}>{fecha}</time>.
      </p>
      {n.demo ? (
        <p className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-sm text-gris">
          ¿Quiere un perfil así? <Link href="/reclamar">Registre su negocio gratis</Link> y vea cuántas personas lo encuentran.
        </p>
      ) : (
        <p className="mt-6 text-sm text-gris">
          Perfil administrado por el negocio en Muestre. ¿Un dato está mal? Escríbale al negocio o{" "}
          <Link href="/reclamar">registre el suyo</Link>.
        </p>
      )}
    </article>
  );
}
