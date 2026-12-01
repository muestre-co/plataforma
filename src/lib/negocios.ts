// Modelo de un perfil de negocio. Hoy los datos viven aquí; después vendrán de Supabase
// sin cambiar las páginas, porque todas leen a través de estas funciones.

export type DiaSemana =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface Horario {
  dias: DiaSemana[];
  abre: string; // "08:00"
  cierra: string; // "18:00"
}

export interface Categoria {
  slug: string;
  nombre: string;
  // Subtipo de schema.org más específico que aplique (p. ej. "Electrician", "HardwareStore").
  tipoSchema: string;
}

export interface Negocio {
  slug: string;
  ciudad: { slug: string; nombre: string; departamento: string };
  categoria: Categoria;
  nombre: string;
  // Primera línea del perfil: qué hace, dónde y para quién.
  resumen: string;
  servicios: string[];
  direccion: { calle: string; barrio: string; codigoPostal?: string };
  telefono: string; // formato E.164: +57...
  whatsapp?: string; // formato E.164
  horarios: Horario[];
  geo: { lat: number; lng: number };
  zonaServicio: string[];
  enlaces: string[]; // Perfil de Google, Apple, redes: van en sameAs
  preguntas: { pregunta: string; respuesta: string }[];
  actualizado: string; // AAAA-MM-DD
  verificado: boolean;
  // Autorización firmada del dueño (regla 1). Sin ella el perfil no se publica.
  autorizado: boolean;
  // Perfil de muestra: nunca se indexa.
  demo?: boolean;
}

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

// Un perfil se puede mostrar si es de muestra o si el dueño lo autorizó.
function visible(n: Negocio): boolean {
  return n.demo === true || n.autorizado;
}

// Contenido mínimo para entrar al índice de buscadores (regla 4 de la arquitectura).
export function perfilCompleto(n: Negocio): boolean {
  return (
    n.autorizado &&
    !n.demo &&
    n.resumen.length >= 60 &&
    n.servicios.length >= 2 &&
    n.horarios.length > 0 &&
    Boolean(n.telefono)
  );
}

export async function listarNegocios(): Promise<Negocio[]> {
  return NEGOCIOS.filter(visible);
}

export async function buscarNegocio(
  ciudad: string,
  categoria: string,
  slug: string,
): Promise<Negocio | undefined> {
  return NEGOCIOS.find(
    (n) =>
      visible(n) && n.ciudad.slug === ciudad && n.categoria.slug === categoria && n.slug === slug,
  );
}

export function rutaNegocio(n: Negocio): string {
  return `/${n.ciudad.slug}/${n.categoria.slug}/${n.slug}`;
}
