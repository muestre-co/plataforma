// Revisión automática de visibilidad (regla 12 de la arquitectura).
// Uso: npm run build && npm run revisar:seo
// Arranca el sitio construido, pide las páginas públicas como lo haría un rastreador
// que no ejecuta JavaScript, y falla si algo importante no viene en el HTML.
import { spawn } from "node:child_process";

const PUERTO = 3457;
const BASE = `http://localhost:${PUERTO}`;
const fallas = [];

function revisar(condicion, mensaje) {
  if (!condicion) fallas.push(mensaje);
}

async function esperarServidor() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(BASE);
      if (r.ok) return;
    } catch {}
    await new Promise((res) => setTimeout(res, 500));
  }
  throw new Error("El servidor no arrancó");
}

async function pedir(ruta) {
  const r = await fetch(BASE + ruta, { headers: { "User-Agent": "GPTBot/1.0" } });
  return { estado: r.status, html: await r.text() };
}

function jsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) =>
    JSON.parse(m[1]),
  );
}

const servidor = spawn("npx", ["next", "start", "-p", String(PUERTO)], { stdio: "ignore" });

try {
  await esperarServidor();

  // Inicio
  const inicio = await pedir("/");
  revisar(inicio.estado === 200, "Inicio no responde 200");
  revisar((inicio.html.match(/<h1[\s>]/g) ?? []).length === 1, "Inicio debe tener un solo h1");
  revisar(/<html lang="es-CO"/.test(inicio.html), "Falta lang=es-CO");
  revisar(/rel="canonical"/.test(inicio.html), "Inicio sin canonical");
  revisar(jsonLd(inicio.html).some((d) => d["@type"] === "Organization"), "Inicio sin JSON-LD Organization");

  revisar(jsonLd((await pedir("/como-funciona")).html).some((d) => d["@type"] === "FAQPage"), "Cómo funciona sin JSON-LD FAQPage");
  const fundadores = await pedir("/fundadores");
  revisar(/<form/.test(fundadores.html) && fundadores.html.includes('name="whatsapp"'), "El formulario de diagnóstico no viene en el HTML de /fundadores");

  // Páginas de sector, planes y Tejido: contenido en el HTML, un h1, canonical y datos estructurados
  const SECTORES = [
    "construccion-y-oficios",
    "ferreterias-y-materiales",
    "hoteles-y-restaurantes",
    "limpieza-y-mantenimiento",
    "contadores-y-abogados",
    "comercio-y-distribucion",
  ];
  for (const ruta of [...SECTORES.map((s) => `/sectores/${s}`), "/planes", "/tejido", "/como-funciona", "/fundadores", "/sectores"]) {
    const p = await pedir(ruta);
    revisar(p.estado === 200, `${ruta} no responde 200`);
    revisar((p.html.match(/<h1[\s>]/g) ?? []).length === 1, `${ruta} debe tener un solo h1`);
    revisar(new RegExp(`rel="canonical" href="[^"]*${ruta}"`).test(p.html), `${ruta} sin canonical propio`);
    const d = jsonLd(p.html);
    if (ruta !== "/sectores") revisar(d.some((x) => x["@type"] === "Service"), `${ruta} sin JSON-LD Service`);
    revisar(d.some((x) => x["@type"] === "BreadcrumbList"), `${ruta} sin BreadcrumbList`);
    revisar(!/<meta name="robots" content="noindex/.test(p.html), `${ruta} no debe ser noindex`);
  }
  const planes = await pedir("/planes");
  revisar(planes.html.includes("99.900"), "Los precios no vienen en el HTML de /planes");
  const sectorFalso = await pedir("/sectores/no-existe");
  revisar(sectorFalso.estado === 404, "Un sector inexistente debe dar 404");

  // Perfil de ejemplo
  const perfil = await pedir("/pereira/electricistas/electricos-ejemplo");
  revisar(perfil.estado === 200, "Perfil de ejemplo no responde 200");
  revisar((perfil.html.match(/<h1[\s>]/g) ?? []).length === 1, "Perfil debe tener un solo h1");
  revisar(perfil.html.includes("Eléctricos Ejemplo"), "El nombre del negocio no viene en el HTML");
  revisar(perfil.html.includes("Revisión eléctrica después del sismo"), "Los servicios no vienen en el HTML");
  const datos = jsonLd(perfil.html);
  revisar(datos.some((d) => d["@type"] === "Electrician" && d.address && d.openingHoursSpecification), "Perfil sin JSON-LD LocalBusiness completo");
  revisar(datos.some((d) => d["@type"] === "BreadcrumbList"), "Perfil sin BreadcrumbList");
  revisar(!datos.some((d) => d.aggregateRating), "Hay estrellas sin reseñas de Muestre");
  revisar(/<meta name="robots" content="noindex/.test(perfil.html), "El perfil de ejemplo debe ser noindex");
  revisar(/href="tel:/.test(perfil.html), "Falta el botón de llamar");

  // robots.txt y sitemap
  const robots = await pedir("/robots.txt");
  revisar(/Sitemap: .*sitemap\.xml/.test(robots.html), "robots.txt sin Sitemap");
  revisar(/OAI-SearchBot/.test(robots.html) && /Claude-SearchBot/.test(robots.html), "robots.txt no nombra a los rastreadores de IA");
  const mapa = await pedir("/sitemap.xml");
  revisar(mapa.estado === 200, "sitemap.xml no responde");
  revisar(!mapa.html.includes("electricos-ejemplo"), "El perfil de ejemplo no debe estar en el sitemap");
  revisar(mapa.html.includes("/sectores/hoteles-y-restaurantes") && mapa.html.includes("/tejido"), "El sitemap no tiene sectores o Tejido");

  revisar(/Disallow: \/panel/.test(robots.html) && /Disallow: \/entrar/.test(robots.html) && /Disallow: \/equipo/.test(robots.html), "robots.txt debe cerrar las páginas de cuenta");
  for (const ruta of ["/entrar", "/panel", "/reclamar"]) {
    const p = await pedir(ruta);
    revisar(p.estado === 200 || p.estado === 307, `${ruta} no responde`);
    if (p.estado === 200) revisar(/<meta name="robots" content="noindex/.test(p.html), `${ruta} debe ser noindex`);
  }
  revisar(!mapa.html.includes("/panel") && !mapa.html.includes("/entrar"), "El sitemap no debe tener páginas de cuenta");

  const llms = await pedir("/llms.txt");
  revisar(llms.estado === 200, "Falta llms.txt");

  // Inexistente
  const nada = await pedir("/pereira/electricistas/no-existe");
  revisar(nada.estado === 404, "Un perfil inexistente debe dar 404");
} finally {
  servidor.kill();
}

if (fallas.length) {
  console.error("Revisión de visibilidad: FALLÓ");
  for (const f of fallas) console.error(" - " + f);
  process.exit(1);
}
console.log("Revisión de visibilidad: todo en orden");
