import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "./globals.css";
import Link from "next/link";
import { SITIO } from "@/lib/sitio";
import { JsonLd } from "@/components/JsonLd";
import { schemaOrganizacion } from "@/lib/schema";

export const metadata: Metadata = {
  metadataBase: new URL(SITIO.url),
  title: {
    default: `${SITIO.nombre}: ${SITIO.eslogan}`,
    template: `%s | ${SITIO.nombre}`,
  },
  description: SITIO.descripcion,
  openGraph: { siteName: SITIO.nombre, locale: "es_CO", type: "website" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#1e3a8a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={SITIO.idioma}>
      <body className="min-h-dvh flex flex-col">
        <JsonLd datos={schemaOrganizacion()} />
        <header className="border-b border-slate-200 bg-white">
          <nav
            aria-label="Principal"
            className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3"
          >
            <Link href="/" className="font-[family-name:var(--font-titulo)] text-2xl font-extrabold text-azul no-underline">
              Muestre
            </Link>
            <Link href="/#diagnostico" className="boton text-sm">
              Diagnóstico gratis
            </Link>
          </nav>
        </header>
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-gris">
            <p>
              {SITIO.nombre} · {SITIO.ciudadBase}, Colombia · {SITIO.eslogan}
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
