import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarNegocio, perfilCompleto, rutaNegocio } from "@/lib/negocios";
import type { Horario, Negocio } from "@/lib/negocios-tipos";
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
    // Perfiles de ejemplo, de prueba o incompletos quedan fuera del índice (regla 4).
    robots: ES_SITIO_PRINCIPAL && perfilCompleto(n) ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { title: n.nombre, description: n.resumen, url: rutaNegocio(n), type: "website" },
  };
}

const SEMANA = [
  { clave: "Monday", nombre: "Lunes" },
  { clave: "Tuesday", nombre: "Martes" },
  { clave: "Wednesday", nombre: "Miércoles" },
  { clave: "Thursday", nombre: "Jueves" },
  { clave: "Friday", nombre: "Viernes" },
  { clave: "Saturday", nombre: "Sábado" },
  { clave: "Sunday", nombre: "Domingo" },
] as const;

function telefonoLegible(e164: string): string {
  return e164.replace(/^\+57/, "").replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");
}

function es24h(h: Horario) {
  return h.abre === "00:00" && h.cierra >= "23:59";
}

function textoFranja(h: Horario | undefined) {
  if (!h) return "Cerrado";
  return es24h(h) ? "Abierto 24 horas" : `${h.abre} a ${h.cierra}`;
}

// Día y hora de Colombia en el momento de la visita (la página es dinámica).
function ahoraEnColombia() {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Bogota",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const valor = (t: string) => partes.find((p) => p.type === t)?.value ?? "";
  return { dia: valor("weekday"), hora: `${valor("hour")}:${valor("minute")}` };
}

function estadoAhora(n: Negocio) {
  if (n.horarios.length === 0) return null;
  const { dia, hora } = ahoraEnColombia();
  const hoy = n.horarios.find((h) => h.dias.includes(dia as Horario["dias"][number]));
  if (hoy && (es24h(hoy) || (hora >= hoy.abre && hora < hoy.cierra))) {
    return { abierto: true, texto: es24h(hoy) ? "Abierto 24 horas" : `Abierto · cierra a las ${hoy.cierra}`, dia };
  }
  if (hoy && hora < hoy.abre) return { abierto: false, texto: `Cerrado · abre hoy a las ${hoy.abre}`, dia };
  return { abierto: false, texto: "Cerrado ahora", dia };
}

// Íconos de una sola familia: trazo de 1,75 px, 20 px.
function Icono({ d, className = "size-5" }: { d: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}
const I = {
  telefono:
    "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z",
  chat: "M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5Z",
  ruta: "M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Zm0-8.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  reloj: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4l3 2",
  check: "M20 6 9 17l-5-5",
  escudo: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Zm-3-10 2 2 4-4",
  red: "M6 7a3 3 0 1 0 0-.01M18 7a3 3 0 1 0 0-.01M12 19a3 3 0 1 0 0-.01M8.5 8.5l2.3 7.8M15.5 8.5l-2.3 7.8M9 7h6",
  zona: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15",
};

function Seccion({ id, titulo, icono, children }: { id: string; titulo: string; icono: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
      <h2 id={id} className="flex items-center gap-2.5 text-xl font-bold">
        <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-azul">
          <Icono d={icono} />
        </span>
        {titulo}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function PerfilNegocio({ params }: { params: Promise<Params> }) {
  const { ciudad, categoria, negocio } = await params;
  const n = await buscarNegocio(ciudad, categoria, negocio);
  if (!n) notFound();

  const sector = buscarSector(n.categoria.slug);
  const destino = n.geo
    ? `${n.geo.lat},${n.geo.lng}`
    : encodeURIComponent([n.nombre, n.direccion.calle, n.direccion.barrio, n.ciudad.nombre, "Colombia"].filter(Boolean).join(", "));
  const mapa = `https://www.google.com/maps/dir/?api=1&destination=${destino}`;
  const whatsapp = n.whatsapp
    ? `https://wa.me/${n.whatsapp.replace("+", "")}?text=${encodeURIComponent(`Hola, vi su perfil en Muestre y quiero información.`)}`
    : null;
  const fecha = new Date(`${n.actualizado}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
  const estado = estadoAhora(n);
  const lugar = [n.direccion.barrio, n.ciudad.nombre].filter(Boolean).join(", ");
  const principal = whatsapp ? "whatsapp" : n.telefono ? "llamar" : null;

  const acciones = (compacto: boolean) => (
    <div className={compacto ? "flex gap-2" : "grid gap-2.5"}>
      {whatsapp && (
        <a href={whatsapp} className={`boton ${compacto ? "flex-1" : "w-full"}`} rel="noopener">
          <Icono d={I.chat} />
          Escribir por WhatsApp
        </a>
      )}
      {n.telefono && (
        <a
          href={`tel:${n.telefono}`}
          className={`${principal === "llamar" ? "boton" : "enlace-secundario"} ${compacto ? "flex-1" : "w-full"} justify-center gap-2`}
        >
          <Icono d={I.telefono} />
          {compacto ? "Llamar" : `Llamar al ${telefonoLegible(n.telefono)}`}
        </a>
      )}
      {!compacto && (
        <a href={mapa} className="enlace-secundario w-full justify-center gap-2" rel="noopener">
          <Icono d={I.ruta} />
          Cómo llegar
        </a>
      )}
    </div>
  );

  return (
    <article>
      <JsonLd datos={schemaNegocio(n)} />
      <JsonLd datos={schemaMigas(n)} />
      <JsonLd datos={schemaPreguntas(n)} />

      {(n.prueba || n.demo) && (
        <p className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-sm text-tinta">
          {n.prueba
            ? "Negocio de prueba para mostrar cómo funciona Tejido. No es un negocio real y se borra antes de abrir."
            : "Perfil de ejemplo para ver cómo se verá su negocio en Muestre. Los datos no son reales."}
        </p>
      )}

      {/* Encabezado: quién es, qué hace y dónde, en 5 segundos. */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-6 sm:pb-10">
          <nav aria-label="Ruta" className="text-sm text-gris">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="text-gris">
                  Inicio
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/negocios" className="text-gris">
                  Negocios
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                {sector ? (
                  <Link href={rutaSector(sector)} className="text-gris">
                    {n.categoria.nombre}
                  </Link>
                ) : (
                  n.categoria.nombre
                )}
              </li>
            </ol>
          </nav>

          <div className="mt-6 flex items-start gap-4 sm:gap-5">
            <span
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-azul font-titulo text-2xl font-extrabold text-white sm:size-20 sm:text-4xl"
              aria-hidden="true"
            >
              {n.nombre.trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                {n.verificado && (
                  <span className="sello bg-green-50 text-verde">
                    <Icono d={I.escudo} className="mr-1 inline size-3.5" />
                    Verificado
                  </span>
                )}
                {estado && (
                  <span className={`sello ${estado.abierto ? "bg-green-50 text-verde" : "bg-slate-100 text-gris"}`}>
                    {estado.abierto ? "Abierto ahora" : "Cerrado ahora"}
                  </span>
                )}
                {n.enTejido && <span className="sello bg-blue-50 text-azul">En Tejido</span>}
                {n.prueba && <span className="sello bg-amber-100 text-tinta">De prueba</span>}
              </div>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{n.nombre}</h1>
              <p className="mt-2 font-medium text-azul">
                {n.categoria.nombre}
                {lugar && <span className="text-gris"> · {lugar}</span>}
              </p>
              {n.resumen && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-tinta/90">{n.resumen}</p>}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        {/* Columna de contacto: primero en móvil, fija al lado en escritorio. */}
        <aside className="lg:order-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-lg font-bold">Contacto</h2>
            {estado && (
              <p className={`mt-2 flex items-center gap-2 text-sm font-medium ${estado.abierto ? "text-verde" : "text-gris"}`}>
                <span className={`size-2 rounded-full ${estado.abierto ? "bg-verde" : "bg-slate-400"}`} aria-hidden="true" />
                {estado.texto}
              </p>
            )}
            <div className="mt-5">{acciones(false)}</div>
            {!n.telefono && !whatsapp && (
              <p className="mt-3 text-sm text-gris">Este negocio todavía no ha publicado un número de contacto.</p>
            )}

            <dl className="mt-6 space-y-4 border-t border-slate-200 pt-5 text-sm">
              <div>
                <dt className="font-semibold text-tinta">Dirección</dt>
                <dd className="mt-1 text-gris">
                  <address className="not-italic">
                    {n.direccion.calle && (
                      <>
                        {n.direccion.calle}
                        <br />
                      </>
                    )}
                    {lugar}, {n.ciudad.departamento}
                  </address>
                </dd>
              </div>
              {n.zonaServicio.length > 0 && (
                <div>
                  <dt className="font-semibold text-tinta">Atiende en</dt>
                  <dd className="mt-1 text-gris">{n.zonaServicio.join(", ")}</dd>
                </div>
              )}
            </dl>
          </div>
        </aside>

        <div className="space-y-6 lg:order-1">
          {n.servicios.length > 0 && (
            <Seccion id="servicios" titulo="Servicios" icono={I.check}>
              <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {n.servicios.map((s) => (
                  <li key={s} className="flex items-start gap-3 rounded-xl bg-fondo px-4 py-3">
                    <Icono d={I.check} className="mt-0.5 size-4 shrink-0 text-verde" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Seccion>
          )}

          {n.horarios.length > 0 && (
            <Seccion id="horario" titulo="Horario" icono={I.reloj}>
              <table className="w-full text-left">
                <caption className="sr-only">Horario de atención, hora de Colombia</caption>
                <tbody className="divide-y divide-slate-100">
                  {SEMANA.map((d) => {
                    const h = n.horarios.find((x) => x.dias.includes(d.clave));
                    const hoy = estado?.dia === d.clave;
                    return (
                      <tr key={d.clave} className={hoy ? "bg-blue-50/60" : undefined}>
                        <th scope="row" className={`py-2.5 pl-3 font-medium ${hoy ? "text-azul" : "text-tinta"}`}>
                          {d.nombre}
                          {hoy && <span className="ml-2 text-xs font-semibold">Hoy</span>}
                        </th>
                        <td className={`py-2.5 pr-3 text-right tabular-nums ${h ? "text-tinta" : "text-gris"}`}>{textoFranja(h)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-gris">Hora de Colombia.</p>
            </Seccion>
          )}

          <Seccion id="ubicacion" titulo="Dónde está" icono={I.ruta}>
            <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
              <address className="not-italic">
                <p className="font-semibold">{n.direccion.calle || lugar}</p>
                <p className="mt-1 text-gris">
                  {n.direccion.calle ? `${lugar}, ` : ""}
                  {n.ciudad.departamento}
                </p>
                {n.zonaServicio.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2" aria-label="Municipios donde atiende">
                    {n.zonaServicio.map((z) => (
                      <li key={z} className="rounded-full border border-slate-200 px-3 py-1 text-sm text-tinta">
                        {z}
                      </li>
                    ))}
                  </ul>
                )}
              </address>
              <a href={mapa} className="enlace-secundario justify-center gap-2" rel="noopener">
                <Icono d={I.ruta} />
                Abrir en el mapa
              </a>
            </div>
          </Seccion>

          {n.preguntas.length > 0 && (
            <Seccion id="preguntas" titulo="Preguntas frecuentes" icono={I.chat}>
              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {n.preguntas.map((q) => (
                  <details key={q.pregunta} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                      {q.pregunta}
                      <span className="text-xl text-azul transition group-open:rotate-45" aria-hidden="true">
                        +
                      </span>
                    </summary>
                    <p className="mt-2 text-gris">{q.respuesta}</p>
                  </details>
                ))}
              </div>
            </Seccion>
          )}

          {n.enTejido && (
            <section
              aria-labelledby="tejido"
              className="flex flex-col gap-4 rounded-2xl bg-azul p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7"
            >
              <div>
                <h2 id="tejido" className="flex items-center gap-2 text-lg font-bold text-white">
                  <Icono d={I.red} />
                  {n.nombre} está en Tejido
                </h2>
                <p className="mt-1 max-w-xl text-sm text-blue-100">
                  ¿Tiene un negocio verificado en Muestre? Pídale una cotización desde su panel. Muestre no cobra comisión.
                </p>
              </div>
              <Link href="/panel/tejido?ver=pedir" className="boton shrink-0">
                Pedir cotización
              </Link>
            </section>
          )}

          <footer className="flex flex-col gap-2 px-1 text-sm text-gris">
            <p>
              Información actualizada el <time dateTime={n.actualizado}>{fecha}</time>.{" "}
              {n.verificado ? "Verificado: Muestre confirmó el NIT y habló con el negocio por teléfono." : ""}
            </p>
            {n.demo ? (
              <p>
                ¿Quiere un perfil así? <Link href="/reclamar">Registre su negocio gratis</Link>.
              </p>
            ) : (
              <p>
                Perfil administrado por el negocio en Muestre. ¿Un dato está mal? Escríbale al negocio o{" "}
                <Link href="/reclamar">registre el suyo</Link>.
              </p>
            )}
          </footer>
        </div>
      </div>

      {/* En el celular, la acción principal siempre a un toque. */}
      {principal && (
        <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:hidden">{acciones(true)}</div>
      )}
    </article>
  );
}
