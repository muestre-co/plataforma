import "server-only";
import { clientePublico } from "@/lib/supabase/publico";
import { buscarSector } from "@/lib/sectores";

// Modelo de un perfil de negocio. Los perfiles reales vienen de Supabase (negocios
// aprobados en /equipo y completados por su dueño en /panel); el de ejemplo vive aquí.
// Todas las páginas leen a través de estas funciones.

export type { DiaSemana, Horario, Categoria, Negocio } from "./negocios-tipos";
import type { Foto, Horario, Negocio, Resena } from "./negocios-tipos";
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
  actualizado: string;
};

const CAMPOS =
  "id, slug, ciudad_slug, categoria_slug, nombre, resumen, servicios, direccion, telefono, whatsapp, horarios, geo, zona_servicio, enlaces, preguntas, verificado, autorizado, prueba, en_tejido, galeria, actualizado";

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
  return `${SUPABASE_URL}/storage/v1/object/public/galeria/${f.ruta}`;
}

type FilaResena = {
  id: number;
  estrellas: number;
  texto: string;
  creado: string;
  autor: { nombre: string; slug: string; ciudad_slug: string; categoria_slug: string } | null;
};

// Reseñas públicas de un negocio: solo de negocios de Tejido que lo contrataron.
export async function resenasDe(negocioId: string | undefined): Promise<Resena[]> {
  const supabase = clientePublico();
  if (!supabase || !negocioId) return [];
  const { data, error } = await supabase
    .from("resenas")
    .select("id, estrellas, texto, creado, autor:negocios!resenas_autor_id_fkey(nombre, slug, ciudad_slug, categoria_slug)")
    .eq("negocio_id", negocioId)
    .order("creado", { ascending: false })
    .limit(30);
  if (error) console.error("[negocios] reseñas", error.message);
  return ((data ?? []) as unknown as FilaResena[]).map((r) => ({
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
  }));
}

// Negocios relacionados: primero del mismo sector, después del mismo municipio.
export async function relacionados(n: Negocio, cuantos = 8): Promise<Negocio[]> {
  const todos = (await listarNegocios()).filter((x) => !x.demo && x.id !== n.id && x.slug !== n.slug);
  const puntaje = (x: Negocio) => (x.categoria.slug === n.categoria.slug ? 2 : 0) + (x.ciudad.slug === n.ciudad.slug ? 1 : 0);
  return todos
    .filter((x) => puntaje(x) > 0)
    .sort((a, b) => puntaje(b) - puntaje(a) || a.nombre.localeCompare(b.nombre, "es"))
    .slice(0, cuantos);
}
