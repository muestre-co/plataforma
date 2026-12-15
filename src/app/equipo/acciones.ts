"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { clienteSupabase } from "@/lib/supabase/servidor";
import { personaDelEquipo, ESTADOS_SOLICITUD } from "@/lib/equipo";

async function soloEquipo() {
  if (!(await personaDelEquipo())) notFound();
  return (await clienteSupabase())!;
}

export async function cambiarEstadoSolicitud(
  id: number,
  datos: FormData,
): Promise<void> {
  const supabase = await soloEquipo();
  const estado = String(datos.get("estado") ?? "");
  if (!ESTADOS_SOLICITUD.some((e) => e.valor === estado)) return;
  const { error } = await supabase.rpc("equipo_estado_solicitud", {
    p_solicitud: id,
    p_estado: estado,
  });
  if (error) console.error("[equipo] solicitud", id, error.code, error.message);
  revalidatePath("/equipo");
}
