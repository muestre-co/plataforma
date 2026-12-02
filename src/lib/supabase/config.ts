// Variables de Supabase. La URL y la llave publicable pueden ir al navegador; la llave de
// servicio NUNCA: solo la usa el servidor y vive en las variables de Vercel.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
export const SUPABASE_LLAVE_PUBLICA = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export function supabaseConfigurado(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_LLAVE_PUBLICA);
}
