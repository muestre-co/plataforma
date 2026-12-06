import "server-only";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";

// Persona del equipo de Muestre que inició sesión, o null. La tabla equipo solo deja ver
// la fila propia, así que esta consulta no revela quién más está en el equipo.
export async function personaDelEquipo(): Promise<{ id: string; nombre: string; correo: string | null } | null> {
  const usuario = await usuarioActual();
  if (!usuario) return null;
  const supabase = (await clienteSupabase())!;
  const { data } = await supabase.from("equipo").select("nombre").eq("usuario_id", usuario.id).maybeSingle();
  return data ? { id: usuario.id, nombre: data.nombre as string, correo: usuario.correo } : null;
}

// +573101112233 → 310 111 2233
export function celularLegible(numero: string | null | undefined): string {
  const d = (numero ?? "").replace(/^\+57/, "");
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : (numero ?? "");
}

export const ESTADOS_SOLICITUD = [
  { valor: "nueva", texto: "Nueva" },
  { valor: "contactada", texto: "Contactada" },
  { valor: "hecha", texto: "Diagnóstico hecho" },
  { valor: "descartada", texto: "Descartada" },
] as const;
