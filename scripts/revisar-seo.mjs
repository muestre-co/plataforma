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
