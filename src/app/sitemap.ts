import type { MetadataRoute } from "next";
import { listarNegocios, perfilCompleto, rutaNegocio } from "@/lib/negocios";
import { urlAbsoluta } from "@/lib/sitio";
import { SECTORES, rutaSector } from "@/lib/sectores";

// Se arma en cada visita, para que entren los perfiles que se completan en el día.
export const dynamic = "force-dynamic";

// Solo entran al mapa del sitio los perfiles completos y autorizados.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const negocios = (await listarNegocios()).filter(perfilCompleto);
  return [
    { url: urlAbsoluta("/"), changeFrequency: "weekly", priority: 1 },
    { url: urlAbsoluta("/como-funciona"), changeFrequency: "monthly", priority: 0.8 },
    { url: urlAbsoluta("/fundadores"), changeFrequency: "weekly", priority: 0.8 },
    { url: urlAbsoluta("/sectores"), changeFrequency: "monthly", priority: 0.7 },
    { url: urlAbsoluta("/negocios"), changeFrequency: "daily", priority: 0.9 },
    { url: urlAbsoluta("/planes"), changeFrequency: "monthly", priority: 0.7 },
    { url: urlAbsoluta("/tejido"), changeFrequency: "monthly", priority: 0.7 },
    ...SECTORES.map((s) => ({
      url: urlAbsoluta(rutaSector(s)),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...negocios.map((n) => ({
      url: urlAbsoluta(rutaNegocio(n)),
      lastModified: n.actualizado,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
