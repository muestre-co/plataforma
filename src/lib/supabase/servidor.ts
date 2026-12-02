import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_LLAVE_PUBLICA, SUPABASE_URL, supabaseConfigurado } from "./config";

// Cliente de Supabase que actúa como la persona que inició sesión: la seguridad por fila
// decide qué ve y qué puede cambiar. Devuelve null si Supabase todavía no está configurado.
export async function clienteSupabase() {
  if (!supabaseConfigurado()) return null;
  const almacen = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_LLAVE_PUBLICA, {
    cookies: {
      getAll() {
        return almacen.getAll();
      },
      setAll(galletas) {
        try {
          for (const { name, value, options } of galletas) almacen.set(name, value, options);
        } catch {
          // En un componente de servidor no se pueden escribir cookies; el proxy ya refresca la sesión.
        }
      },
    },
  });
}

// Quién inició sesión, verificado (getClaims valida el token). null si nadie.
export async function usuarioActual(): Promise<{ id: string; correo: string | null } | null> {
  const supabase = await clienteSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getClaims();
  const reclamos = data?.claims;
  if (!reclamos?.sub) return null;
  return { id: reclamos.sub, correo: (reclamos.email as string | undefined) ?? null };
}
