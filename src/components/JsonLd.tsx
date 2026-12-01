import { jsonLdSeguro } from "@/lib/schema";

export function JsonLd({ datos }: { datos: Record<string, unknown> | null }) {
  if (!datos) return null;
  return (
    <script
      type="application/ld+json"
      // El contenido sale de jsonLdSeguro, que escapa "<".
      dangerouslySetInnerHTML={{ __html: jsonLdSeguro(datos) }}
    />
  );
}
