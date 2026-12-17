/* eslint-disable @next/next/no-img-element -- fotos de Supabase Storage, ya comprimidas al subir */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cargarPerfil, perfilCompleto, rutaNegocio, srcsetFoto, urlFoto } from "@/lib/negocios";
import type { Horario, Negocio, Resena, Respuesta } from "@/lib/negocios-tipos";
import { schemaMigas, schemaNegocio, schemaPreguntas } from "@/lib/schema";
import { JsonLd } from "@/components/JsonLd";
import { Carrusel } from "@/components/Carrusel";
import { buscarSector, rutaSector } from "@/lib/sectores";
import { ES_SITIO_PRINCIPAL } from "@/lib/sitio";

type Params = { ciudad: string; categoria: string; negocio: string };

// Los perfiles salen de Supabase en cada visita: lo que el dueño cambia en su panel se ve
// de inmediato. El HTML sigue armándose en el servidor (los rastreadores de IA no ejecutan
// JavaScript) y una ruta que no existe da 404 real.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { ciudad, categoria, negocio } = await params;
  const n = (await cargarPerfil(ciudad, categoria, negocio))?.negocio;
  if (!n) return {};
  const foto = n.galeria?.[0];
  return {
    title: `${n.nombre} en ${n.ciudad.nombre}`,
    description: recortar(`${n.categoria.nombre} en ${n.ciudad.nombre}. ${n.resumen}`, 155),
    alternates: { canonical: rutaNegocio(n) },
    // Perfiles de ejemplo, de prueba o incompletos quedan fuera del índice (regla 4).
    robots: ES_SITIO_PRINCIPAL && perfilCompleto(n) ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: n.nombre,
      description: n.resumen,
      url: rutaNegocio(n),
      type: "website",
      images: foto ? [urlFoto(foto)] : undefined,
    },
  };
}

// Corta en el último espacio para que Google no muestre una palabra a medias.
function recortar(texto: string, maximo: number) {
  if (texto.length <= maximo) return texto;
  return `${texto.slice(0, texto.lastIndexOf(" ", maximo - 1))}…`;
}

const SEMANA = [
  { clave: "Monday", nombre: "Lunes", corto: "Lun" },
  { clave: "Tuesday", nombre: "Martes", corto: "Mar" },
  { clave: "Wednesday", nombre: "Miércoles", corto: "Mié" },
  { clave: "Thursday", nombre: "Jueves", corto: "Jue" },
  { clave: "Friday", nombre: "Viernes", corto: "Vie" },
  { clave: "Saturday", nombre: "Sábado", corto: "Sáb" },
  { clave: "Sunday", nombre: "Domingo", corto: "Dom" },
] as const;

function telefonoLegible(e164: string): string {
  return e164.replace(/^\+57/, "").replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");
}

function es24h(h: Horario) {
  return h.abre === "00:00" && h.cierra >= "23:59";
}

function textoFranja(h: Horario | undefined) {
  if (!h) return "Cerrado";
  return es24h(h) ? "24 horas" : `${h.abre} – ${h.cierra}`;
}

// Agrupa días seguidos con el mismo horario: "Lun – Sáb  06:00 – 19:00".
function horarioCompacto(horarios: Horario[]) {
  const grupos: { desde: number; hasta: number; texto: string; dias: string[] }[] = [];
  SEMANA.forEach((d, i) => {
    const texto = textoFranja(horarios.find((h) => h.dias.includes(d.clave)));
    const ultimo = grupos.at(-1);
    if (ultimo && ultimo.texto === texto) {
      ultimo.hasta = i;
      ultimo.dias.push(d.clave);
    } else grupos.push({ desde: i, hasta: i, texto, dias: [d.clave] });
  });
  return grupos.map((g) => ({
    ...g,
    etiqueta:
      g.desde === g.hasta
        ? SEMANA[g.desde].nombre
        : g.desde === 0 && g.hasta === 6
          ? "Todos los días"
          : `${SEMANA[g.desde].corto} – ${SEMANA[g.hasta].corto}`,
  }));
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

// Redes: se nombran por su dirección; el ícono es genérico (no usamos logos de marcas).
function nombreRed(url: string) {
  let host = "";
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    host = "";
  }
  const redes: [RegExp, string][] = [
    [/instagram\.com$/, "Instagram"],
    [/facebook\.com$|fb\.com$/, "Facebook"],
    [/tiktok\.com$/, "TikTok"],
    [/youtube\.com$|youtu\.be$/, "YouTube"],
    [/linkedin\.com$/, "LinkedIn"],
    [/^x\.com$|twitter\.com$/, "X"],
    [/g\.page$|maps\.app\.goo\.gl$|google\.com$/, "Google"],
  ];
  return redes.find(([r]) => r.test(host))?.[1] ?? (host ? "Sitio web" : "Enlace");
}

// Atención medida en Tejido: porcentaje de pedidos respondidos y tiempo típico.
// "Responde rápido" solo con 80 % o más respondidos y mediana de 4 horas o menos.
function medirAtencion(r: Respuesta | null) {
  if (!r || r.recibidos < 3) return null;
  const tasa = Math.round((r.respondidos / r.recibidos) * 100);
  const h = r.horasMediana;
  const tiempo =
    h === null
      ? null
      : h < 1
        ? "menos de 1 hora"
        : h < 24
          ? `unas ${Math.round(h)} ${Math.round(h) === 1 ? "hora" : "horas"}`
          : "más de un día";
  return { tasa, tiempo, rapido: tasa >= 80 && h !== null && h <= 4, recibidos: r.recibidos };
}

function promedio(resenas: Resena[]) {
  return resenas.length ? resenas.reduce((s, r) => s + r.estrellas, 0) / resenas.length : 0;
}

// Íconos de una sola familia: trazo de 1,75 px.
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
  enlace: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
  foto: "M4 5h16v14H4zM4 15l4-4 5 5M14 14l2-2 4 4M15.5 8.5h.01",
  estrella: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z",
  persona: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0",
  pregunta: "M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
};

function Estrellas({ valor, tamano = "size-4" }: { valor: number; tamano?: string }) {
  const llenas = Math.round(valor);
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={`${valor.toLocaleString("es-CO", { maximumFractionDigits: 1 })} de 5 estrellas`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={`${tamano} ${i <= llenas ? "fill-ambar text-ambar" : "fill-slate-200 text-slate-200"}`}
        >
          <path d={I.estrella} stroke="currentColor" strokeWidth={1} strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}

function Seccion({
  id,
  titulo,
  icono,
  subtitulo,
  children,
}: {
  id: string;
  titulo: string;
  icono: string;
  subtitulo?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-azul">
          <Icono d={icono} />
        </span>
        <div>
          <h2 id={`${id}-titulo`} className="text-xl font-bold">
            {titulo}
          </h2>
          {subtitulo && <p className="mt-0.5 text-sm text-gris">{subtitulo}</p>}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function PerfilNegocio({ params }: { params: Promise<Params> }) {
  const { ciudad, categoria, negocio } = await params;
  const perfil = await cargarPerfil(ciudad, categoria, negocio);
  if (!perfil) notFound();
  const { negocio: n, resenas, respuesta, relacionados: cercanos } = perfil;
  const atencion = medirAtencion(respuesta);

  const sector = buscarSector(n.categoria.slug);
  const consultaMapa = n.geo
    ? `${n.geo.lat},${n.geo.lng}`
    : // Sin el nombre: el mapa no debe señalar otro negocio que se llame parecido.
      [n.direccion.calle, n.direccion.barrio, n.ciudad.nombre, n.ciudad.departamento, "Colombia"].filter(Boolean).join(", ");
  const mapa = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(consultaMapa)}`;
  const mapaEmbebido = `https://www.google.com/maps?q=${encodeURIComponent(consultaMapa)}&z=${n.direccion.calle || n.geo ? 16 : 14}&output=embed`;
  const whatsapp = n.whatsapp
    ? `https://wa.me/${n.whatsapp.replace("+", "")}?text=${encodeURIComponent("Hola, vi su perfil en Muestre y quiero información.")}`
    : null;
  const fecha = new Date(`${n.actualizado}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
  const estado = estadoAhora(n);
  const lugar = [n.direccion.barrio, n.ciudad.nombre].filter(Boolean).join(", ");
  const principal = whatsapp ? "whatsapp" : n.telefono ? "llamar" : null;
  const horario = horarioCompacto(n.horarios);
  const fotos = n.galeria ?? [];
  const media = promedio(resenas);
  const clientes = [...new Map(resenas.filter((r) => r.autor).map((r) => [r.autor!.ruta, r.autor!])).values()];
  const redes = n.enlaces.map((url) => ({ url, nombre: nombreRed(url) }));
  const decimal = (v: number) => v.toLocaleString("es-CO", { maximumFractionDigits: 1 });

  const acciones = (compacto: boolean) => (
    <div className={compacto ? "flex gap-2" : "grid gap-2.5"}>
      {whatsapp && (
        <a href={whatsapp} className={`boton ${compacto ? "flex-1" : "w-full"}`} rel="noopener">
          <Icono d={I.chat} />
          {compacto ? "WhatsApp" : "Escribir por WhatsApp"}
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

  const listaRedes = (
    <ul className="flex flex-wrap gap-2" aria-label="Redes y enlaces">
      {redes.map((r) => (
        <li key={r.url}>
          <a
            href={r.url}
            rel="noopener nofollow"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-tinta no-underline hover:border-azul hover:text-azul"
          >
            <Icono d={I.enlace} className="size-4" />
            {r.nombre}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <article>
      <JsonLd datos={schemaNegocio(n, resenas)} />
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
        <div className="contenedor pb-8 pt-6 sm:pb-10">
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

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10">
            <div className="flex items-start gap-4 sm:gap-5">
              <span
                className="hidden size-20 shrink-0 place-items-center rounded-2xl bg-azul font-titulo text-4xl font-extrabold text-white sm:grid"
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
                  {atencion?.rapido && <span className="sello bg-amber-100 text-tinta">Responde rápido</span>}
                  {n.enTejido && <span className="sello bg-blue-50 text-azul">En Tejido</span>}
                  {n.prueba && <span className="sello bg-amber-100 text-tinta">De prueba</span>}
                </div>
                <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{n.nombre}</h1>
                <p className="mt-2 font-medium text-azul">
                  {n.categoria.nombre}
                  {lugar && <span className="text-gris"> · {lugar}</span>}
                </p>
                {resenas.length > 0 && (
                  <a
                    href="#resenas"
                    className="mt-3 inline-flex flex-wrap items-center gap-2 text-sm text-tinta no-underline hover:text-azul"
                  >
                    <Estrellas valor={media} />
                    <span className="font-semibold">{decimal(media)}</span>
                    <span className="text-gris">
                      · {resenas.length} {resenas.length === 1 ? "reseña" : "reseñas"} de negocios que lo contrataron
                    </span>
                  </a>
                )}
                {n.resumen && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-tinta/90">{n.resumen}</p>}
              </div>
            </div>

            {/* Contacto: a la derecha del nombre en el computador, debajo en el celular. */}
            <div className="rounded-2xl border border-slate-200 bg-fondo p-5">
              <h2 className="sr-only">Contacto</h2>
              {estado && (
                <p className={`mb-4 flex items-center gap-2 text-sm font-medium ${estado.abierto ? "text-verde" : "text-gris"}`}>
                  <span className={`size-2 rounded-full ${estado.abierto ? "bg-verde" : "bg-slate-400"}`} aria-hidden="true" />
                  {estado.texto}
                </p>
              )}
              {acciones(false)}
              {!n.telefono && !whatsapp && (
                <p className="mt-3 text-sm text-gris">Este negocio todavía no ha publicado un número de contacto.</p>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="contenedor py-8 sm:py-10">
        <div className="min-w-0 space-y-6">
          {fotos.length > 0 && (
            <Seccion
              id="fotos"
              titulo="Productos y trabajos"
              icono={I.foto}
              subtitulo={
                fotos.some((f) => f.url) ? "Fotos libres de ejemplo para este negocio de prueba." : "Fotos publicadas por el negocio."
              }
            >
              <Carrusel etiqueta={`Fotos de ${n.nombre}`} ancho="w-[85%] sm:w-[48%] lg:w-[32%]">
                {fotos.map((f, i) => (
                  <figure key={f.ruta ?? f.url} className="overflow-hidden rounded-xl border border-slate-200 bg-fondo">
                    <img
                      src={urlFoto(f)}
                      srcSet={srcsetFoto(f)}
                      sizes="(min-width: 1024px) 380px, (min-width: 640px) 48vw, 85vw"
                      alt={f.texto || `Foto ${i + 1} de ${n.nombre}`}
                      width={800}
                      height={600}
                      loading={i < 2 ? "eager" : "lazy"}
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    {(f.texto || f.usuario) && (
                      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 py-3 text-sm text-tinta">
                        {f.texto && <span>{f.texto}</span>}
                        {f.url && f.usuario && (
                          <span className="text-xs text-gris">
                            Foto:{" "}
                            <a
                              href={`https://unsplash.com/@${f.usuario}?utm_source=muestre&utm_medium=referral`}
                              rel="noopener nofollow"
                              className="text-gris"
                            >
                              {f.usuario}
                            </a>{" "}
                            en{" "}
                            <a
                              href="https://unsplash.com/?utm_source=muestre&utm_medium=referral"
                              rel="noopener nofollow"
                              className="text-gris"
                            >
                              Unsplash
                            </a>
                          </span>
                        )}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </Carrusel>
            </Seccion>
          )}

          {n.servicios.length > 0 && (
            <Seccion id="servicios" titulo="Servicios" icono={I.check}>
              <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                {n.servicios.map((s) => {
                  const [titulo, ...resto] = s.split(/\s*[:—]\s*/);
                  const detalle = resto.join(": ");
                  return (
                    <li key={s} className="flex items-start gap-2.5 border-b border-slate-100 py-2.5">
                      <Icono d={I.check} className="mt-1 size-4 shrink-0 text-verde" />
                      <span className="leading-snug">
                        <span className="font-medium text-tinta">{titulo}</span>
                        {detalle && <span className="block text-sm text-gris">{detalle}</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Seccion>
          )}

          {(resenas.length > 0 || n.enTejido) && (
            <Seccion
              id="resenas"
              titulo="Reseñas de negocios que lo contrataron"
              icono={I.estrella}
              subtitulo="Verificadas: solo las deja un negocio de Tejido que le pidió una cotización y cerró el negocio con él."
            >
              {resenas.length === 0 ? (
                <p className="rounded-xl bg-fondo p-4 text-sm text-gris">
                  Todavía no tiene reseñas. Cuando un negocio de Tejido lo contrate por un pedido, podrá dejar la suya aquí.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-6 rounded-xl bg-fondo p-5">
                    <div>
                      <p className="font-titulo text-4xl font-extrabold text-tinta">{decimal(media)}</p>
                      <Estrellas valor={media} tamano="size-5" />
                      <p className="mt-1 text-sm text-gris">
                        {resenas.length} {resenas.length === 1 ? "reseña" : "reseñas"}
                      </p>
                    </div>
                    {clientes.length > 0 && (
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-tinta">Han trabajado con {n.nombre}</p>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {clientes.map((c) => (
                            <li key={c.ruta}>
                              <Link
                                href={c.ruta}
                                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-sm font-medium text-tinta no-underline hover:border-azul hover:text-azul"
                              >
                                <span
                                  className="grid size-6 place-items-center rounded-full bg-blue-50 text-xs font-bold text-azul"
                                  aria-hidden="true"
                                >
                                  {c.nombre.charAt(0).toUpperCase()}
                                </span>
                                {c.nombre}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {resenas.map((r) => (
                      <li key={r.id} className="flex flex-col rounded-xl border border-slate-200 p-5">
                        <Estrellas valor={r.estrellas} />
                        <blockquote className="mt-3 flex-1 text-tinta">“{r.texto}”</blockquote>
                        <p className="mt-4 text-sm">
                          {r.autor ? (
                            <Link href={r.autor.ruta} className="font-semibold">
                              {r.autor.nombre}
                            </Link>
                          ) : (
                            <span className="font-semibold">Un negocio de Tejido</span>
                          )}
                          <span className="block text-gris">
                            {r.autor?.sector} ·{" "}
                            {new Date(r.creado).toLocaleDateString("es-CO", { month: "long", year: "numeric", timeZone: "America/Bogota" })}
                          </span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Seccion>
          )}

          {(n.dueno || atencion) && (
            <Seccion id="dueno" titulo={n.dueno ? `Conozca a ${n.dueno.nombre.split(" ")[0]}` : "Cómo atiende"} icono={I.persona}>
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                {n.dueno && (
                  <div className="flex items-center gap-4 sm:w-56 sm:shrink-0 sm:flex-col sm:items-start">
                    <span
                      className="grid size-16 shrink-0 place-items-center rounded-full bg-blue-50 font-titulo text-2xl font-extrabold text-azul"
                      aria-hidden="true"
                    >
                      {n.dueno.nombre.trim().charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-lg font-bold">{n.dueno.nombre}</p>
                      {n.dueno.cargo && <p className="text-sm text-gris">{n.dueno.cargo}</p>}
                    </div>
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <dl className="grid gap-3 sm:grid-cols-3">
                    {n.desde && (
                      <div className="rounded-xl bg-fondo p-3">
                        <dt className="text-xs text-gris">En Muestre desde</dt>
                        <dd className="mt-0.5 font-semibold">
                          {new Date(`${n.desde}T12:00:00`).toLocaleDateString("es-CO", { month: "long", year: "numeric" })}
                        </dd>
                      </div>
                    )}
                    {atencion && (
                      <div className="rounded-xl bg-fondo p-3">
                        <dt className="text-xs text-gris">Pedidos de Tejido respondidos</dt>
                        <dd className="mt-0.5 font-semibold">{atencion.tasa} %</dd>
                      </div>
                    )}
                    {atencion?.tiempo && (
                      <div className="rounded-xl bg-fondo p-3">
                        <dt className="text-xs text-gris">Suele responder en</dt>
                        <dd className="mt-0.5 font-semibold">{atencion.tiempo}</dd>
                      </div>
                    )}
                  </dl>
                  {n.dueno?.texto && <p className="mt-4 whitespace-pre-line leading-relaxed text-tinta">{n.dueno.texto}</p>}
                  {atencion && (
                    <p className="mt-3 text-xs text-gris">
                      Medido por Muestre con los {atencion.recibidos} pedidos de cotización que recibió en Tejido en los últimos 90 días.
                    </p>
                  )}
                </div>
              </div>
            </Seccion>
          )}

          {n.preguntas.length > 0 && (
            <Seccion id="preguntas" titulo="Preguntas frecuentes" icono={I.pregunta}>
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
        </div>
      </div>

      {/* Pie del perfil: dónde está, con mapa. El mapa carga solo al acercarse (lazy). */}
      <section aria-labelledby="ubicacion" className="border-t border-slate-200 bg-white">
        <div className="contenedor grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-fondo">
            <iframe
              title={`Mapa de ${n.nombre}`}
              src={mapaEmbebido}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-72 w-full border-0 sm:h-80 lg:h-full lg:min-h-80"
            />
          </div>
          <div>
            <h2 id="ubicacion" className="flex items-center gap-2 text-xl font-bold">
              <Icono d={I.ruta} className="size-5 text-azul" />
              Dónde está
            </h2>
            <address className="mt-4 not-italic">
              <p className="font-semibold">{n.direccion.calle || lugar}</p>
              <p className="mt-1 text-gris">
                {n.direccion.calle ? `${lugar}, ` : ""}
                {n.ciudad.departamento}
              </p>
            </address>
            {n.zonaServicio.length > 0 && (
              <>
                <p className="mt-5 text-sm font-semibold">Atiende en</p>
                <ul className="mt-2 flex flex-wrap gap-2" aria-label="Municipios donde atiende">
                  {n.zonaServicio.map((z) => (
                    <li key={z} className="rounded-full bg-fondo px-3 py-1 text-sm text-tinta">
                      {z}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {n.horarios.length > 0 && (
              <div className="mt-6 border-t border-slate-200 pt-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <Icono d={I.reloj} className="size-4 text-azul" />
                  Horario
                </h3>
                <dl className="mt-2 space-y-0.5 text-sm">
                  {horario.map((g) => {
                    const hoy = estado ? g.dias.includes(estado.dia) : false;
                    return (
                      <div
                        key={g.desde}
                        className={`flex justify-between gap-3 rounded-md px-2 py-1 ${hoy ? "bg-blue-50 font-medium text-azul" : ""}`}
                      >
                        <dt>{g.etiqueta}</dt>
                        <dd className={`tabular-nums ${g.texto === "Cerrado" && !hoy ? "text-gris" : ""}`}>{g.texto}</dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            )}
            <a href={mapa} className="enlace-secundario mt-6 justify-center gap-2" rel="noopener">
              <Icono d={I.ruta} />
              Cómo llegar
            </a>
            {redes.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-sm font-semibold">Síganos</p>
                {listaRedes}
              </div>
            )}
          </div>
        </div>
      </section>

      {cercanos.length > 0 && (
        <section aria-labelledby="relacionados" className="border-t border-slate-200 bg-fondo">
          <div className="contenedor py-10">
            <h2 id="relacionados" className="text-2xl font-bold">
              Negocios relacionados
            </h2>
            <p className="mt-1 text-gris">
              Más de {n.categoria.nombre.toLowerCase()} y otros negocios de {n.ciudad.nombre} en Muestre.
            </p>
            <div className="mt-4">
              <Carrusel etiqueta="Negocios relacionados" ancho="w-[78%] sm:w-[45%] lg:w-[23.5%]">
                {cercanos.map((c) => (
                  <Link
                    key={rutaNegocio(c)}
                    href={rutaNegocio(c)}
                    className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 text-tinta no-underline shadow-sm transition hover:-translate-y-0.5 hover:border-azul/40 hover:shadow-md"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="grid size-10 place-items-center rounded-xl bg-blue-50 font-extrabold text-azul" aria-hidden="true">
                        {c.nombre.charAt(0).toUpperCase()}
                      </span>
                      {c.verificado && <span className="sello bg-green-50 text-verde">Verificado</span>}
                    </span>
                    <span className="mt-3 font-bold leading-snug">{c.nombre}</span>
                    <span className="mt-0.5 text-sm text-azul">{c.categoria.nombre}</span>
                    <span className="mt-2 line-clamp-2 text-sm text-gris">{c.resumen}</span>
                    <span className="mt-auto pt-3 text-xs text-gris">
                      {[c.direccion.barrio, c.ciudad.nombre].filter(Boolean).join(", ")}
                    </span>
                  </Link>
                ))}
              </Carrusel>
            </div>
          </div>
        </section>
      )}

      <footer className="contenedor py-6 text-sm text-gris">
        <p>
          Información actualizada el <time dateTime={n.actualizado}>{fecha}</time>.{" "}
          {n.verificado ? "Verificado: Muestre confirmó el NIT del negocio. " : ""}
          {n.demo ? (
            <>
              ¿Quiere un perfil así? <Link href="/reclamar">Registre su negocio gratis</Link>.
            </>
          ) : (
            <>
              Perfil administrado por el negocio en Muestre. ¿Un dato está mal? Escríbale al negocio o{" "}
              <Link href="/reclamar">registre el suyo</Link>.
            </>
          )}
        </p>
      </footer>

      {/* En el celular, la acción principal siempre a un toque. */}
      {principal && (
        <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:hidden">{acciones(true)}</div>
      )}
    </article>
  );
}
