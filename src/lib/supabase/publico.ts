import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_LLAVE_PUBLICA, SUPABASE_URL, supabaseConfigurado } from "./config";

// Cliente para leer lo público (perfiles autorizados), sin la sesión de nadie: la
// seguridad por fila solo le deja ver negocios autorizados, no retirados y reales.
export function clientePublico() {
  if (!supabaseConfigurado()) return null;
  return createClient(SUPABASE_URL, SUPABASE_LLAVE_PUBLICA, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }) },
  });
}
