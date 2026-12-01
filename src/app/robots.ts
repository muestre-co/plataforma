import type { MetadataRoute } from "next";
import { urlAbsoluta } from "@/lib/sitio";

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

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/panel/", "/api/"] },
      { userAgent: RASTREADORES_IA, allow: "/", disallow: ["/panel/", "/api/"] },
    ],
    sitemap: urlAbsoluta("/sitemap.xml"),
  };
}
