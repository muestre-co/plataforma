// Texto de la autorización que firma quien reclama un negocio (regla 1). Se guarda tal cual
// en cada solicitud. Debe coincidir con el Acuerdo de empresa fundadora; si los abogados lo
// cambian, se cambia aquí.
export const TEXTO_AUTORIZACION_RECLAMO =
  "Declaro que soy dueño o administrador de este negocio y autorizo a Muestre a crear, reclamar y administrar en su nombre sus perfiles en Muestre, Google, Bing, Apple y los demás servicios de mi plan. Muestre me informará cada cambio, no responderá reseñas sin mi aprobación y nunca me pedirá mis contraseñas. El negocio sigue siendo dueño de sus perfiles y puedo retirar esta autorización cuando quiera.";

export type EstadoReclamo = {
  estado: "inicial" | "error";
  mensaje: string;
  errores?: Partial<Record<"nombre" | "sector" | "telefono" | "nit" | "relacion" | "autorizo", string>>;
  valores?: Record<string, string>;
  intento?: number;
};

export const RELACIONES = [
  { valor: "dueno", texto: "Soy el dueño" },
  { valor: "administrador", texto: "Lo administro" },
];
