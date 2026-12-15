"use client";
import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_LLAVE_PUBLICA, SUPABASE_URL } from "./config";

// Cliente del navegador (con la sesión de la persona): solo para subir fotos a su carpeta.
// La seguridad la pone Supabase: cada negocio solo escribe en la carpeta con su id.
export function clienteNavegador() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_LLAVE_PUBLICA);
}
