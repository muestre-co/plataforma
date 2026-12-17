import { buscarSector } from "./sectores";
import type { Horario } from "./negocios-tipos";

// Lo que muestra una tarjeta del directorio (público y del equipo).
export interface TarjetaNegocio {
  id: string;
  nombre: string;
  sector: string; // slug
  sectorNombre: string;
  municipio: "pereira" | "dosquebradas" | string;
  lugar: string; // "Centro, Pereira"
  resumen: string;
  servicios: string[];
  horarioSemana?: string; // "Lunes a viernes, 07:00 a 20:00"
  telefono?: string;
  verificado: boolean;
  prueba?: boolean;
  enTejido?: boolean;
  // Primera foto de la galería (portada de la tarjeta), con su texto alternativo.
  foto?: { src: string; srcSet?: string; alt: string };
  ruta: string | null; // perfil público, si lo tiene
  estado?: { texto: string; clase: string; clave: string };
  creado?: string;
}

export const MUNICIPIOS = [
  { valor: "pereira", texto: "Pereira" },
  { valor: "dosquebradas", texto: "Dosquebradas" },
];

export function nombreMunicipio(slug: string) {
  return MUNICIPIOS.find((m) => m.valor === slug)?.texto ?? slug;
}

export function nombreSector(slug: string) {
  return buscarSector(slug)?.nombre ?? slug;
}

export function horarioEntreSemana(horarios: Horario[]): string | undefined {
  const h = horarios.find((x) => x.dias.includes("Monday"));
  if (!h) return undefined;
  const dias = h.dias.length >= 5 ? "Lunes a viernes" : "Lunes";
  return h.abre === "00:00" && h.cierra >= "23:59" ? `${dias}, abierto 24 horas` : `${dias}, ${h.abre} a ${h.cierra}`;
}

// Sin tildes ni mayúsculas, para buscar "panaderia" y encontrar "Panadería".
export function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export type Filtros = { q: string; sector: string; municipio: string; estado: string };

export function leerFiltros(p: Record<string, string | string[] | undefined>): Filtros {
  const uno = (k: string) => (typeof p[k] === "string" ? (p[k] as string).trim().slice(0, 80) : "");
  const sector = uno("sector");
  const municipio = uno("municipio");
  return {
    q: uno("q"),
    sector: buscarSector(sector) ? sector : "",
    municipio: MUNICIPIOS.some((m) => m.valor === municipio) ? municipio : "",
    estado: uno("estado"),
  };
}

export function filtrar(lista: TarjetaNegocio[], f: Filtros): TarjetaNegocio[] {
  const palabras = normalizar(f.q).split(/\s+/).filter(Boolean);
  return lista.filter((n) => {
    if (f.sector && n.sector !== f.sector) return false;
    if (f.municipio && n.municipio !== f.municipio) return false;
    if (f.estado && n.estado?.clave !== f.estado) return false;
    if (palabras.length) {
      const texto = normalizar([n.nombre, n.resumen, n.sectorNombre, n.lugar, ...n.servicios].join(" "));
      return palabras.every((p) => texto.includes(p));
    }
    return true;
  });
}

// Arma la dirección de la página conservando los demás filtros.
export function conFiltros(base: string, f: Partial<Filtros> & Record<string, string | undefined>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v) q.set(k, v);
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}
