import type { MetadataRoute } from "next";
import { ES_SITIO_PRINCIPAL, urlAbsoluta } from "@/lib/sitio";

// Puertas abiertas a buscadores y a rastreadores de IA (regla 5 de la arquitectura).
// Los de entrenamiento también están permitidos; la decisión se puede revisar.
const RASTREADORES_IA = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "Googlebot",
];

// Páginas de cuenta: no tienen nada que indexar.
const PRIVADAS = ["/panel", "/equipo", "/entrar", "/reclamar", "/auth/", "/salir", "/api/"];

export default function robots(): MetadataRoute.Robots {
  if (!ES_SITIO_PRINCIPAL) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVADAS },
      { userAgent: RASTREADORES_IA, allow: "/", disallow: PRIVADAS },
    ],
    sitemap: urlAbsoluta("/sitemap.xml"),
  };
}
