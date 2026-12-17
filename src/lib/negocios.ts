import "server-only";
import { cache } from "react";
import { clientePublico } from "@/lib/supabase/publico";
import { buscarSector } from "@/lib/sectores";
import { urlAbsoluta } from "@/lib/sitio";

// Modelo de un perfil de negocio. Los perfiles reales vienen de Supabase (negocios
// aprobados en /equipo y completados por su dueño en /panel); el de ejemplo vive aquí.
// Todas las páginas leen a través de estas funciones.

export type { DiaSemana, Horario, Categoria, Negocio } from "./negocios-tipos";
import type { Foto, Horario, Negocio, Resena, Respuesta } from "./negocios-tipos";
import { SUPABASE_URL } from "@/lib/supabase/config";

const NEGOCIOS: Negocio[] = [
  {
    slug: "electricos-ejemplo",
    ciudad: { slug: "pereira", nombre: "Pereira", departamento: "Risaralda" },
    categoria: { slug: "electricistas", nombre: "Electricistas", tipoSchema: "Electrician" },
    nombre: "Eléctricos Ejemplo",
    resumen:
      "Electricistas en Pereira para hogares y locales: reparaciones, instalaciones y revisión de redes después del sismo, con visita el mismo día.",
    servicios: [
      "Revisión eléctrica después del sismo",
      "Instalación de tomas, luces y tableros",
      "Reparación de cortos y fallas",
      "Certificación para reconexión",
    ],
    direccion: { calle: "Carrera 0 # 00-00", barrio: "Centro" },
    telefono: "+570000000000",
    whatsapp: "+570000000000",
    horarios: [
      { dias: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], abre: "07:00", cierra: "18:00" },
      { dias: ["Saturday"], abre: "08:00", cierra: "13:00" },
    ],
    geo: { lat: 4.8133, lng: -75.6961 },
    zonaServicio: ["Pereira", "Dosquebradas", "Santa Rosa de Cabal"],
    enlaces: [],
    preguntas: [
      {
        pregunta: "¿Hacen visitas el mismo día?",
        respuesta: "Sí, de lunes a sábado, si la solicitud llega antes del mediodía.",
      },
      {
        pregunta: "¿Atienden en Dosquebradas?",
        respuesta: "Sí, atendemos Pereira, Dosquebradas y Santa Rosa de Cabal.",
      },
    ],
    actualizado: "2026-12-01",
    verificado: false,
    autorizado: false,
    demo: true,
  },
];

// Subtipo de schema.org por sector (el más específico que sirve para todo el sector).
const TIPO_SCHEMA: Record<string, string> = {
  "construccion-y-oficios": "HomeAndConstructionBusiness",
  "ferreterias-y-materiales": "HardwareStore",
  "hoteles-y-restaurantes": "LocalBusiness",
  "limpieza-y-mantenimiento": "HomeAndConstructionBusiness",
  "contadores-y-abogados": "ProfessionalService",
  "comercio-y-distribucion": "Store",
};

const CIUDADES: Record<string, { nombre: string; departamento: string }> = {
  pereira: { nombre: "Pereira", departamento: "Risaralda" },
  dosquebradas: { nombre: "Dosquebradas", departamento: "Risaralda" },
};

const DIAS_VALIDOS = new Set(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);

type Fila = {
  id: string;
  slug: string;
  ciudad_slug: string;
  categoria_slug: string;
  nombre: string;
  resumen: string;
  servicios: string[];
  direccion: { calle?: string; barrio?: string; municipio?: string } | null;
  telefono: string | null;
  whatsapp: string | null;
  horarios: Horario[] | null;
  geo: { lat?: number; lng?: number } | null;
  zona_servicio: string[];
  enlaces: string[];
  preguntas: { pregunta: string; respuesta: string }[] | null;
  verificado: boolean;
  autorizado: boolean;
  prueba: boolean;
  en_tejido: boolean;
  galeria: Foto[] | null;
  dueno_nombre: string | null;
  dueno_cargo: string | null;
  dueno_texto: string | null;
  creado: string;
  actualizado: string;
};

const CAMPOS =
  "id, slug, ciudad_slug, categoria_slug, nombre, resumen, servicios, direccion, telefono, whatsapp, horarios, geo, zona_servicio, enlaces, preguntas, verificado, autorizado, prueba, en_tejido, galeria, dueno_nombre, dueno_cargo, dueno_texto, creado, actualizado";

function deFila(f: Fila): Negocio {
  const sector = buscarSector(f.categoria_slug);
  const ciudad = CIUDADES[f.ciudad_slug] ?? { nombre: f.ciudad_slug, departamento: "Risaralda" };
  const geo = f.geo && typeof f.geo.lat === "number" && typeof f.geo.lng === "number" ? { lat: f.geo.lat, lng: f.geo.lng } : undefined;
  return {
    id: f.id,
    slug: f.slug,
    ciudad: { slug: f.ciudad_slug, ...ciudad },
    categoria: {
      slug: f.categoria_slug,
      nombre: sector?.nombre ?? f.categoria_slug,
      tipoSchema: TIPO_SCHEMA[f.categoria_slug] ?? "LocalBusiness",
    },
    nombre: f.nombre,
    resumen: f.resumen ?? "",
    servicios: f.servicios ?? [],
    direccion: { calle: f.direccion?.calle ?? "", barrio: f.direccion?.barrio || undefined },
    telefono: f.telefono ?? undefined,
    whatsapp: f.whatsapp ?? undefined,
    horarios: (f.horarios ?? []).filter(
      (h) =>
        Array.isArray(h?.dias) &&
        h.dias.every((d) => DIAS_VALIDOS.has(d)) &&
        /^\d{2}:\d{2}$/.test(h.abre) &&
        /^\d{2}:\d{2}$/.test(h.cierra),
    ),
    geo,
    zonaServicio: f.zona_servicio ?? [],
    enlaces: f.enlaces ?? [],
    preguntas: (f.preguntas ?? []).filter((q) => q?.pregunta && q?.respuesta),
    actualizado: String(f.actualizado).slice(0, 10),
    verificado: f.verificado,
    autorizado: f.autorizado,
    prueba: f.prueba === true,
    enTejido: f.en_tejido === true,
    galeria: (f.galeria ?? []).filter((g) => typeof g?.ruta === "string" || typeof g?.url === "string"),
    dueno: f.dueno_nombre ? { nombre: f.dueno_nombre, cargo: f.dueno_cargo ?? undefined, texto: f.dueno_texto ?? undefined } : undefined,
    desde: f.creado ? String(f.creado).slice(0, 10) : undefined,
  };
}

// Un perfil se puede mostrar si es de ejemplo o si el dueño lo autorizó.
function visible(n: Negocio): boolean {
  return n.demo === true || n.autorizado;
}

// Contenido mínimo para entrar al índice de buscadores (regla 4 de la arquitectura).
export function perfilCompleto(n: Negocio): boolean {
  return (
    n.autorizado &&
    !n.demo &&
    !n.prueba &&
    n.resumen.length >= 60 &&
    n.servicios.length >= 2 &&
    n.horarios.length > 0 &&
    Boolean(n.telefono) &&
    Boolean(n.direccion.calle)
  );
}

// Qué le falta a un perfil para estar completo (se le muestra al dueño en su panel).
export function faltantesPerfil(n: Pick<Negocio, "resumen" | "servicios" | "horarios" | "telefono" | "direccion">): string[] {
  const falta: string[] = [];
  if (n.resumen.length < 60) falta.push("una descripción de al menos 60 letras");
  if (n.servicios.length < 2) falta.push("al menos dos servicios");
  if (n.horarios.length === 0) falta.push("el horario");
  if (!n.telefono) falta.push("un teléfono");
  if (!n.direccion.calle) falta.push("la dirección");
  return falta;
}

export async function listarNegocios(): Promise<Negocio[]> {
  const supabase = clientePublico();
  const { data, error } = supabase ? await supabase.from("negocios").select(CAMPOS).limit(5000) : { data: [], error: null };
  if (error) console.error("[negocios] listar", error.message);
  return [...NEGOCIOS.filter(visible), ...((data ?? []) as Fila[]).map(deFila).filter(visible)];
}

export async function buscarNegocio(ciudad: string, categoria: string, slug: string): Promise<Negocio | undefined> {
  const ejemplo = NEGOCIOS.find((n) => visible(n) && n.ciudad.slug === ciudad && n.categoria.slug === categoria && n.slug === slug);
  if (ejemplo) return ejemplo;
  const supabase = clientePublico();
  if (!supabase || !/^[a-z0-9-]{1,120}$/.test(slug)) return undefined;
  const { data, error } = await supabase
    .from("negocios")
    .select(CAMPOS)
    .eq("ciudad_slug", ciudad)
    .eq("categoria_slug", categoria)
    .eq("slug", slug)
    .maybeSingle();
  if (error) console.error("[negocios] buscar", error.message);
  const n = data ? deFila(data as Fila) : undefined;
  return n && visible(n) ? n : undefined;
}

export function rutaNegocio(n: Pick<Negocio, "ciudad" | "categoria" | "slug">): string {
  return `/${n.ciudad.slug}/${n.categoria.slug}/${n.slug}`;
}

// Dirección pública de una foto de la galería (carpeta pública "galeria" de Supabase).
export function urlFoto(foto: Foto | string, ancho = 1200): string {
  const f = typeof foto === "string" ? { ruta: foto } : foto;
  if (f.url) return `${f.url}?w=${ancho}&q=75&auto=format&fit=crop`;
  const ruta = f.miniatura && ancho <= 600 && f.ruta ? f.ruta.replace(/\.webp$/, "-600.webp") : f.ruta;
  return `${SUPABASE_URL}/storage/v1/object/public/galeria/${ruta}`;
}

// Tamaños disponibles de una foto para srcset: el navegador baja la más pequeña que le sirve
// (600 px en el celular, la grande en pantallas anchas). Sin copia pequeña, no hay srcset.
export function srcsetFoto(foto: Foto): string | undefined {
  if (foto.url) return [400, 600, 900, 1200].map((w) => `${urlFoto(foto, w)} ${w}w`).join(", ");
  if (foto.miniatura) return `${urlFoto(foto, 600)} 600w, ${urlFoto(foto, 1600)} 1600w`;
  return undefined;
}

type FilaResena = {
  id: number;
  estrellas: number;
  texto: string;
  creado: string;
  autor: { nombre: string; slug: string; ciudad_slug: string; categoria_slug: string } | null;
};

type FilaPerfil = Fila & { resenas: FilaResena[] | null };

function deResena(r: FilaResena): Resena {
  return {
    id: r.id,
    estrellas: r.estrellas,
    texto: r.texto,
    creado: r.creado,
    autor: r.autor
      ? {
          nombre: r.autor.nombre,
          ruta: `/${r.autor.ciudad_slug}/${r.autor.categoria_slug}/${r.autor.slug}`,
          sector: buscarSector(r.autor.categoria_slug)?.nombre ?? r.autor.categoria_slug,
        }
      : null,
  };
}

export type Perfil = { negocio: Negocio; resenas: Resena[]; respuesta: Respuesta | null; relacionados: Negocio[] };

// Todo lo que necesita la página de un perfil, en UNA ida a la base: el negocio con sus
// reseñas, los relacionados y el tiempo de respuesta se piden en paralelo, sin esperar el id.
// cache() evita repetir la consulta entre generateMetadata y la página.
export const cargarPerfil = cache(async (ciudad: string, categoria: string, slug: string): Promise<Perfil | undefined> => {
  const ejemplo = NEGOCIOS.find((n) => visible(n) && n.ciudad.slug === ciudad && n.categoria.slug === categoria && n.slug === slug);
  if (ejemplo) return { negocio: ejemplo, resenas: [], respuesta: null, relacionados: [] };
  const supabase = clientePublico();
  if (!supabase || !/^[a-z0-9-]{1,120}$/.test(slug) || !/^[a-z0-9-]{1,60}$/.test(ciudad) || !/^[a-z0-9-]{1,60}$/.test(categoria))
    return undefined;
  const [principal, cercanos, tiempos] = await Promise.all([
    supabase
      .from("negocios")
      .select(
        `${CAMPOS}, resenas!resenas_negocio_id_fkey(id, estrellas, texto, creado, autor:negocios!resenas_autor_id_fkey(nombre, slug, ciudad_slug, categoria_slug))`,
      )
      .eq("ciudad_slug", ciudad)
      .eq("categoria_slug", categoria)
      .eq("slug", slug)
      .order("creado", { referencedTable: "resenas", ascending: false })
      .limit(30, { referencedTable: "resenas" })
      .maybeSingle(),
    supabase.from("negocios").select(CAMPOS).or(`categoria_slug.eq.${categoria},ciudad_slug.eq.${ciudad}`).neq("slug", slug).limit(40),
    supabase.rpc("tejido_respuesta_ruta", { p_ciudad: ciudad, p_categoria: categoria, p_slug: slug }),
  ]);
  if (principal.error) console.error("[negocios] perfil", principal.error.message);
  if (cercanos.error) console.error("[negocios] relacionados", cercanos.error.message);
  const fila = principal.data as FilaPerfil | null;
  if (!fila) return undefined;
  const negocio = deFila(fila);
  if (!visible(negocio)) return undefined;
  const puntaje = (x: Negocio) => (x.categoria.slug === categoria ? 2 : 0) + (x.ciudad.slug === ciudad ? 1 : 0);
  const relacionados = ((cercanos.data ?? []) as Fila[])
    .map(deFila)
    .filter((x) => visible(x) && !x.demo && x.id !== negocio.id)
    .sort((a, b) => puntaje(b) - puntaje(a) || a.nombre.localeCompare(b.nombre, "es"))
    .slice(0, 8);
  const t = (tiempos.data as { recibidos: number; respondidos: number; horas_mediana: number | null }[] | null)?.[0];
  return {
    negocio,
    resenas: (fila.resenas ?? []).map(deResena),
    respuesta: t
      ? { recibidos: t.recibidos, respondidos: t.respondidos, horasMediana: t.horas_mediana === null ? null : Number(t.horas_mediana) }
      : null,
    relacionados,
  };
});

// Dirección pública de un negocio, solo si su perfil está completo (para avisar a IndexNow).
export async function urlPublicaSiCompleto(id: string): Promise<string | null> {
  const supabase = clientePublico();
  if (!supabase) return null;
  const { data, error } = await supabase.from("negocios").select(CAMPOS).eq("id", id).maybeSingle();
  if (error || !data) return null;
  const n = deFila(data as Fila);
  return visible(n) && perfilCompleto(n) ? urlAbsoluta(rutaNegocio(n)) : null;
}
