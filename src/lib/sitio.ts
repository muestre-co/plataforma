// Datos de Muestre que se usan en todo el sitio.
export const SITIO = {
  nombre: "Muestre",
  eslogan: "Muestre su negocio.",
  // Título para buscadores: el eslogan ya trae el nombre, así que no se repite.
  titulo: "Muestre su negocio en Google, Apple y la IA",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://muestre.com.co").replace(/\/$/, ""),
  ciudadBase: "Pereira",
  descripcion:
    "Muestre pone a los negocios independientes de Pereira a la vista en Google, Apple, la IA y Tejido, lo hace por ellos y les muestra el resultado cada mes, sin pedirles su contraseña.",
  idioma: "es-CO",
} as const;

export function urlAbsoluta(ruta: string): string {
  return `${SITIO.url}${ruta.startsWith("/") ? ruta : `/${ruta}`}`;
}
