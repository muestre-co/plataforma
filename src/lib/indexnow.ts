// Aviso inmediato a Bing (y demás motores de IndexNow) cuando se crea o cambia un perfil.
// El índice de Bing alimenta a Copilot. Requiere INDEXNOW_KEY y el archivo /<clave>.txt publicado.
import { SITIO } from "./sitio";

export async function avisarIndexNow(urls: string[]): Promise<boolean> {
  const clave = process.env.INDEXNOW_KEY;
  if (!clave || urls.length === 0) return false;
  const host = new URL(SITIO.url).host;
  const respuesta = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key: clave,
      keyLocation: `${SITIO.url}/${clave}.txt`,
      urlList: urls.slice(0, 10000),
    }),
  });
  return respuesta.ok;
}
