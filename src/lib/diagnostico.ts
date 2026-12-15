// Piezas del formulario de diagnóstico que usan el servidor y la página.

export type EstadoSolicitud = {
  estado: "inicial" | "enviada" | "error" | "no_disponible";
  mensaje: string;
  errores?: Partial<Record<"negocio" | "sector" | "contacto" | "whatsapp" | "autorizo", string>>;
  // Cambia en cada envío para volver a montar el formulario con lo que la persona escribió.
  intento?: number;
  // Lo que escribió la persona, para no borrárselo si hay que corregir algo.
  valores?: Partial<Record<"negocio" | "sector" | "contacto" | "whatsapp" | "municipio", string>>;
};

export const TEXTO_AUTORIZACION =
  "Autorizo a Muestre a guardar estos datos y a escribirme por WhatsApp solo para hacer el diagnóstico de mi negocio. Puedo pedir que los borren cuando quiera.";

export function limpiar(valor: FormDataEntryValue | null, max: number): string {
  return String(valor ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

// Convierte lo que escriba la persona (310 123 4567, +57 310..., 57310...) a +573101234567.
export function normalizarCelular(texto: string): string | null {
  const digitos = texto.replace(/\D/g, "");
  const local = digitos.length === 12 && digitos.startsWith("57") ? digitos.slice(2) : digitos;
  return /^3\d{9}$/.test(local) ? `+57${local}` : null;
}
