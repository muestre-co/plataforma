// Tipos de un perfil de negocio (sin código de servidor: los usan también los formularios).

export type DiaSemana = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";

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
  id?: string; // los de Supabase
  slug: string;
  ciudad: { slug: string; nombre: string; departamento: string };
  categoria: Categoria;
  nombre: string;
  // Primera línea del perfil: qué hace, dónde y para quién.
  resumen: string;
  servicios: string[];
  direccion: { calle: string; barrio?: string; codigoPostal?: string };
  telefono?: string; // formato E.164: +57...
  whatsapp?: string; // formato E.164
  horarios: Horario[];
  geo?: { lat: number; lng: number };
  zonaServicio: string[];
  enlaces: string[]; // Perfil de Google, Apple, redes: van en sameAs
  preguntas: { pregunta: string; respuesta: string }[];
  actualizado: string; // AAAA-MM-DD
  verificado: boolean;
  // Autorización firmada del dueño (regla 1). Sin ella el perfil no se publica.
  autorizado: boolean;
  // Perfil de ejemplo: nunca se indexa.
  demo?: boolean;
  // Negocio de demostración del proyecto de pruebas: sello "De prueba", nunca se indexa.
  prueba?: boolean;
  // El dueño eligió aparecer en Tejido.
  enTejido?: boolean;
  // Fotos de productos o trabajos que sube el dueño (opcional, máximo 8).
  // Negocios reales: "ruta" en su carpeta. Negocios de prueba: "url" de Unsplash y su autor.
  galeria?: Foto[];
  // Presentación opcional del dueño ("Conoce al dueño").
  dueno?: { nombre: string; cargo?: string; texto?: string };
  // Desde cuándo está en Muestre (fecha ISO).
  desde?: string;
}

// Cómo responde los pedidos de Tejido (medido, últimos 90 días, mínimo 3 pedidos).
export interface Respuesta {
  recibidos: number;
  respondidos: number;
  horasMediana: number | null;
}

export interface Foto {
  ruta?: string;
  url?: string;
  usuario?: string;
  texto?: string;
  // true si al subirla se guardó también una copia de 600 px (<ruta sin .webp>-600.webp).
  miniatura?: boolean;
}

// Reseña de un negocio de Tejido que contrató a este negocio (única fuente de estrellas).
export interface Resena {
  id: number;
  estrellas: number;
  texto: string;
  creado: string;
  autor: { nombre: string; ruta: string; sector: string } | null;
}
