import type { MetadataRoute } from "next";
import { listarNegocios, perfilCompleto, rutaNegocio } from "@/lib/negocios";
import { urlAbsoluta } from "@/lib/sitio";

// Solo entran al mapa del sitio los perfiles completos y autorizados.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const negocios = (await listarNegocios()).filter(perfilCompleto);
  return [
    { url: urlAbsoluta("/"), changeFrequency: "weekly", priority: 1 },
    ...negocios.map((n) => ({
      url: urlAbsoluta(rutaNegocio(n)),
      lastModified: n.actualizado,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
