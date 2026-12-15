// Aviso inmediato a Bing (y demás motores de IndexNow: Yandex, Naver, Seznam) cuando se crea o
// cambia un perfil. El índice de Bing alimenta a Copilot y a otros asistentes de IA.
// La clave de IndexNow es pública por diseño: el archivo /<clave>.txt prueba que el dominio es nuestro.
// Si se cambia, cambiar también el archivo en public/ y CLAVE en scripts/indexnow.mjs.
import { ES_SITIO_PRINCIPAL, SITIO } from "./sitio";

export const CLAVE_INDEXNOW = process.env.INDEXNOW_KEY ?? "b002ba557a65f306d970271d025e665b";

export async function avisarIndexNow(urls: string[]): Promise<boolean> {
  // Solo el dominio definitivo avisa; las pruebas y vistas previas no.
  if (!ES_SITIO_PRINCIPAL || urls.length === 0) return false;
  const host = new URL(SITIO.url).host;
  try {
    const respuesta = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key: CLAVE_INDEXNOW,
        keyLocation: `${SITIO.url}/${CLAVE_INDEXNOW}.txt`,
        urlList: urls.slice(0, 10000),
      }),
    });
    if (!respuesta.ok) console.error("[indexnow]", respuesta.status);
    return respuesta.ok;
  } catch (e) {
    console.error("[indexnow]", e instanceof Error ? e.message : e);
    return false;
  }
}
