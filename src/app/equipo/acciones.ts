"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { clienteSupabase } from "@/lib/supabase/servidor";
import { personaDelEquipo, ESTADOS_SOLICITUD } from "@/lib/equipo";
import { limpiar } from "@/lib/diagnostico";

export type EstadoRevision = { estado: "inicial" | "hecho" | "error"; mensaje: string };

async function soloEquipo() {
  if (!(await personaDelEquipo())) notFound();
  return (await clienteSupabase())!;
}

export async function aprobarReclamo(id: number, _anterior: EstadoRevision, datos: FormData): Promise<EstadoRevision> {
  const supabase = await soloEquipo();
  if (datos.get("llamada") !== "si") {
    return { estado: "error", mensaje: "Primero llame al número del negocio y confirme que es de quien lo pide." };
  }
  const { error } = await supabase.rpc("equipo_aprobar_reclamo", { p_reclamo: id, p_llamada_confirmada: true });
  if (error) {
    console.error("[equipo] aprobar", id, error.code, error.message);
    return { estado: "error", mensaje: `No se pudo aprobar: ${error.message}` };
  }
  revalidatePath("/equipo");
  return { estado: "hecho", mensaje: "Aprobado. El negocio ya aparece en el panel de la persona." };
}

export async function rechazarReclamo(id: number, _anterior: EstadoRevision, datos: FormData): Promise<EstadoRevision> {
  const supabase = await soloEquipo();
  const nota = limpiar(datos.get("nota"), 300);
  if (nota.length < 5) return { estado: "error", mensaje: "Escriba el motivo; la persona lo ve en su panel." };
  const { error } = await supabase.rpc("equipo_rechazar_reclamo", { p_reclamo: id, p_nota: nota });
  if (error) {
    console.error("[equipo] rechazar", id, error.code, error.message);
    return { estado: "error", mensaje: `No se pudo rechazar: ${error.message}` };
  }
  revalidatePath("/equipo");
  return { estado: "hecho", mensaje: "Rechazado. La persona ve el motivo en su panel." };
}

export async function cambiarEstadoSolicitud(id: number, datos: FormData): Promise<void> {
  const supabase = await soloEquipo();
  const estado = String(datos.get("estado") ?? "");
  if (!ESTADOS_SOLICITUD.some((e) => e.valor === estado)) return;
  const { error } = await supabase.rpc("equipo_estado_solicitud", { p_solicitud: id, p_estado: estado });
  if (error) console.error("[equipo] solicitud", id, error.code, error.message);
  revalidatePath("/equipo");
}
