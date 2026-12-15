// Datos estructurados schema.org en JSON-LD. Se insertan en el HTML del servidor,
// porque los rastreadores de IA no ejecutan JavaScript.
import { SITIO, urlAbsoluta } from "./sitio";
import { type Negocio, rutaNegocio } from "./negocios";
import type { Resena } from "./negocios-tipos";

type JsonLd = Record<string, unknown>;

export function schemaOrganizacion(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": urlAbsoluta("/#organizacion"),
    name: SITIO.nombre,
    url: SITIO.url,
    slogan: SITIO.eslogan,
    description: SITIO.descripcion,
    logo: {
      "@type": "ImageObject",
      url: urlAbsoluta("/muestre-logo.svg"),
    },
    image: urlAbsoluta("/apple-icon.png"),
    areaServed: [
      { "@type": "City", name: SITIO.ciudadBase, containedInPlace: { "@type": "Country", name: "Colombia" } },
      { "@type": "City", name: "Dosquebradas", containedInPlace: { "@type": "Country", name: "Colombia" } },
    ],
    knowsAbout: [
      "Perfil de negocio en Google",
      "Apple Maps para negocios",
      "Bing Places",
      "Visibilidad de negocios locales en asistentes de inteligencia artificial",
      "Reseñas de clientes",
    ],
    knowsLanguage: "es-CO",
  };
}

// El sitio como un todo: nombre, idioma y quién lo publica. Ayuda a buscadores y a la IA
// a reconocer la marca y a mostrar el nombre del sitio en los resultados.
export function schemaSitio(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": urlAbsoluta("/#sitio"),
    name: SITIO.nombre,
    alternateName: "muestre.com",
    url: urlAbsoluta("/"),
    inLanguage: SITIO.idioma,
    description: SITIO.descripcion,
    publisher: { "@id": urlAbsoluta("/#organizacion") },
  };
}

export function schemaNegocio(n: Negocio, resenas: Resena[] = []): JsonLd {
  const url = urlAbsoluta(rutaNegocio(n));
  const datos: JsonLd = {
    "@context": "https://schema.org",
    "@type": n.categoria.tipoSchema,
    "@id": `${url}#negocio`,
    name: n.nombre,
    description: n.resumen,
    url,
    ...(n.telefono ? { telephone: n.telefono } : {}),
    address: {
      "@type": "PostalAddress",
      ...(n.direccion.calle ? { streetAddress: n.direccion.calle } : {}),
      addressLocality: n.ciudad.nombre,
      addressRegion: n.ciudad.departamento,
      addressCountry: "CO",
      ...(n.direccion.codigoPostal ? { postalCode: n.direccion.codigoPostal } : {}),
    },
    ...(n.geo ? { geo: { "@type": "GeoCoordinates", latitude: n.geo.lat, longitude: n.geo.lng } } : {}),
    areaServed: n.zonaServicio.map((nombre) => ({ "@type": "City", name: nombre })),
    openingHoursSpecification: n.horarios.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.dias,
      opens: h.abre,
      closes: h.cierra,
    })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Servicios",
      itemListElement: n.servicios.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s },
      })),
    },
    dateModified: n.actualizado,
  };
  if (n.enlaces.length > 0) datos.sameAs = n.enlaces;
  // Estrellas: solo con reseñas dejadas en Muestre (regla 4), y desde 3 reseñas para que el
  // promedio signifique algo. Son reseñas de terceros (negocios que contrataron), no del dueño.
  if (resenas.length >= 3) {
    const media = resenas.reduce((s, r) => s + r.estrellas, 0) / resenas.length;
    datos.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Math.round(media * 10) / 10,
      reviewCount: resenas.length,
      bestRating: 5,
      worstRating: 1,
    };
    datos.review = resenas.slice(0, 5).map((r) => ({
      "@type": "Review",
      reviewRating: { "@type": "Rating", ratingValue: r.estrellas, bestRating: 5 },
      reviewBody: r.texto,
      datePublished: r.creado.slice(0, 10),
      author: { "@type": "Organization", name: r.autor?.nombre ?? "Negocio de Tejido" },
    }));
  }
  return datos;
}

export function schemaMigas(n: Negocio): JsonLd {
  // Las páginas de ciudad y categoría se agregan a la ruta cuando existan.
  const pasos = [
    { nombre: "Inicio", ruta: "/" },
    { nombre: n.nombre, ruta: rutaNegocio(n) },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: pasos.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.nombre,
      item: urlAbsoluta(p.ruta),
    })),
  };
}

export function schemaPreguntas(n: Negocio): JsonLd | null {
  if (n.preguntas.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: n.preguntas.map((q) => ({
      "@type": "Question",
      name: q.pregunta,
      acceptedAnswer: { "@type": "Answer", text: q.respuesta },
    })),
  };
}

// Serializa sin permitir que un texto cierre la etiqueta <script>.
export function jsonLdSeguro(datos: JsonLd): string {
  return JSON.stringify(datos).replace(/</g, "\\u003c");
}

export function schemaMigasRuta(pasos: { nombre: string; ruta: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: pasos.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.nombre,
      item: urlAbsoluta(p.ruta),
    })),
  };
}

export function schemaPreguntasLista(preguntas: { pregunta: string; respuesta: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: preguntas.map((q) => ({
      "@type": "Question",
      name: q.pregunta,
      acceptedAnswer: { "@type": "Answer", text: q.respuesta },
    })),
  };
}

// El servicio de Muestre para un sector, con los planes como ofertas.
export function schemaServicio(opciones: {
  nombre: string;
  descripcion: string;
  ruta: string;
  publico?: string;
  ofertas?: { nombre: string; precio: number }[];
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opciones.nombre,
    description: opciones.descripcion,
    url: urlAbsoluta(opciones.ruta),
    provider: { "@id": urlAbsoluta("/#organizacion") },
    areaServed: { "@type": "City", name: SITIO.ciudadBase },
    ...(opciones.publico ? { audience: { "@type": "BusinessAudience", name: opciones.publico } } : {}),
    ...(opciones.ofertas
      ? {
          offers: opciones.ofertas.map((o) => ({
            "@type": "Offer",
            name: o.nombre,
            price: o.precio,
            priceCurrency: "COP",
            valueAddedTaxIncluded: true,
          })),
        }
      : {}),
  };
}
