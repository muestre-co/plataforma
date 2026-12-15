import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "./globals.css";
import Link from "next/link";
import { MenuCelular } from "@/components/MenuCelular";
import { ActivarAnimaciones } from "@/components/ilustraciones/ActivarAnimaciones";
import { ES_SITIO_PRINCIPAL, SITIO } from "@/lib/sitio";
import { SECTORES, rutaSector } from "@/lib/sectores";
import { JsonLd } from "@/components/JsonLd";
import { schemaOrganizacion, schemaSitio } from "@/lib/schema";

export const metadata: Metadata = {
  metadataBase: new URL(SITIO.url),
  title: {
    default: SITIO.titulo,
    template: `%s | ${SITIO.nombre}`,
  },
  description: SITIO.descripcion,
  openGraph: { siteName: SITIO.nombre, locale: "es_CO", type: "website" },
  alternates: { canonical: "/" },
  // Verificación de Bing Webmaster Tools (cuenta lizdeangel2@gmail.com). No quitar.
  verification: { other: { "msvalidate.01": "567C4392A242A4543666B6FB2137D772" } },
  // Fuera del dominio definitivo, ninguna página se indexa.
  ...(ES_SITIO_PRINCIPAL ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  themeColor: "#1e3a8a",
  width: "device-width",
  initialScale: 1,
};

const MENU = [
  { ruta: "/como-funciona", texto: "Cómo funciona" },
  { ruta: "/negocios", texto: "Negocios" },
  { ruta: "/tejido", texto: "Tejido" },
  { ruta: "/planes", texto: "Planes" },
  { ruta: "/fundadores", texto: "Fundadores 2027" },
];
// En el celular y la tableta, "Entrar" va dentro del menú ☰.
const MENU_CELULAR = [...MENU, { ruta: "/entrar", texto: "Entrar" }];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: el script de animaciones le agrega la clase "anima".
    <html lang={SITIO.idioma} suppressHydrationWarning>
      <body className="min-h-dvh flex flex-col">
        <ActivarAnimaciones />
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
        >
          Ir al contenido
        </a>
        <JsonLd datos={schemaOrganizacion()} />
        <JsonLd datos={schemaSitio()} />
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
          <nav aria-label="Principal" className="contenedor flex items-center justify-between gap-4 py-3">
            <Link href="/" className="shrink-0" aria-label="Muestre, inicio">
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático del logo */}
              <img src="/muestre-logo.svg" alt="Muestre" width={137} height={36} className="h-9 w-auto" />
            </Link>
            <ul className="hidden items-center gap-6 text-sm font-semibold lg:flex">
              {MENU.map((m) => (
                <li key={m.ruta}>
                  <Link href={m.ruta} className="text-tinta no-underline hover:text-azul">
                    {m.texto}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 sm:gap-3">
              <Link href="/entrar" className="hidden text-sm font-semibold text-tinta no-underline hover:text-azul lg:inline">
                Entrar
              </Link>
              <Link href="/fundadores#diagnostico" className="boton whitespace-nowrap px-4 text-sm">
                Diagnóstico<span className="hidden min-[400px]:inline">&nbsp;gratis</span>
              </Link>
              <MenuCelular enlaces={MENU_CELULAR} />
            </div>
          </nav>
        </header>
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <footer className="bg-azul text-white">
          <div className="contenedor grid gap-8 py-10 sm:grid-cols-3">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático del logo */}
              <img src="/muestre-logo-sobre-azul.svg" alt="Muestre" width={142} height={40} className="h-10 w-auto" />
              <p className="mt-3 text-sm text-blue-100">
                {SITIO.eslogan} Negocios independientes de {SITIO.ciudadBase} y Dosquebradas, a la vista en Google, Apple, la IA y Tejido.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-white">Sectores</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {SECTORES.map((s) => (
                  <li key={s.slug}>
                    <Link href={rutaSector(s)} className="text-blue-100 no-underline hover:text-white">
                      {s.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-white">Muestre</h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link href="/negocios" className="text-blue-100 no-underline hover:text-white">
                    Negocios en Muestre
                  </Link>
                </li>
                <li>
                  <Link href="/tejido" className="text-blue-100 no-underline hover:text-white">
                    Tejido, la red de Muestre
                  </Link>
                </li>
                <li>
                  <Link href="/planes" className="text-blue-100 no-underline hover:text-white">
                    Planes y precios
                  </Link>
                </li>
                <li>
                  <Link href="/como-funciona" className="text-blue-100 no-underline hover:text-white">
                    Cómo funciona y preguntas
                  </Link>
                </li>
                <li>
                  <Link href="/planes#camaras" className="text-blue-100 no-underline hover:text-white">
                    Para cámaras de comercio
                  </Link>
                </li>
                <li>
                  <Link href="/fundadores#diagnostico" className="text-blue-100 no-underline hover:text-white">
                    Diagnóstico gratis
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <p className="border-t border-white/15 px-4 py-4 text-center text-xs text-blue-100">
            {SITIO.nombre} · {SITIO.ciudadBase}, Colombia · Nunca le pedimos su contraseña.
          </p>
        </footer>
      </body>
    </html>
  );
}
