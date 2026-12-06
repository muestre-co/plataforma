import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Muestre en Cloudflare Workers (plan gratis). Sin caché incremental en R2 por ahora:
// las páginas públicas se generan al construir y las privadas en cada visita.
export default defineCloudflareConfig();
