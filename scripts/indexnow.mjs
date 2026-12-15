// Avisa a Bing y a los demás motores de IndexNow de todas las páginas del mapa del sitio.
// Uso: node scripts/indexnow.mjs [https://muestre.com]
// Lo corre GitHub Actions después de cada publicación y una vez por semana.
const SITIO = (process.argv[2] ?? "https://muestre.com").replace(/\/$/, "");
const CLAVE = process.env.INDEXNOW_KEY ?? "b002ba557a65f306d970271d025e665b";

async function esperarClave() {
  // Cloudflare tarda unos minutos en publicar: espera hasta que el archivo de la clave responda.
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`${SITIO}/${CLAVE}.txt`, { cache: "no-store" });
      if (r.ok && (await r.text()).trim() === CLAVE) return;
    } catch {}
    await new Promise((res) => setTimeout(res, 15000));
  }
  throw new Error(`El archivo ${SITIO}/${CLAVE}.txt no está publicado`);
}

await esperarClave();
const mapa = await (await fetch(`${SITIO}/sitemap.xml`, { cache: "no-store" })).text();
const urls = [...mapa.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (urls.length === 0) throw new Error("El mapa del sitio no trae direcciones");

const r = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(SITIO).host,
    key: CLAVE,
    keyLocation: `${SITIO}/${CLAVE}.txt`,
    urlList: urls.slice(0, 10000),
  }),
});
console.log(`IndexNow: ${urls.length} direcciones, respuesta ${r.status}`);
// 200 y 202 son aceptadas; 202 significa que la clave todavía se está validando.
if (![200, 202].includes(r.status)) {
  console.error(await r.text());
  process.exit(1);
}
