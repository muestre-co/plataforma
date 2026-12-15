"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { limpiar, normalizarCelular } from "@/lib/diagnostico";
import { leerHorario } from "@/lib/horario";

export type EstadoEdicion = { estado: "inicial" | "guardado" | "error"; mensaje: string; intento?: number };

export async function guardarPerfil(id: string, anterior: EstadoEdicion, datos: FormData): Promise<EstadoEdicion> {
  const intento = (anterior.intento ?? 0) + 1;
  if (!(await usuarioActual())) redirect(`/entrar?siguiente=/panel/negocio/${id}`);
  const supabase = (await clienteSupabase())!;

  const resumen = limpiar(datos.get("resumen"), 300);
  const servicios = String(datos.get("servicios") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 20)
    .map((s) => s.slice(0, 120));
  const zona = String(datos.get("zona") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);
  const telefonoTexto = limpiar(datos.get("telefono"), 30);
  const whatsappTexto = limpiar(datos.get("whatsapp"), 30);
  const telefono = telefonoTexto ? normalizarCelular(telefonoTexto) : null;
  const whatsapp = whatsappTexto ? normalizarCelular(whatsappTexto) : null;
  if ((telefonoTexto && !telefono) || (whatsappTexto && !whatsapp)) {
    return { estado: "error", mensaje: "Los celulares deben ser de Colombia, de 10 dígitos.", intento };
  }
  const horario = leerHorario(datos);
  if ("error" in horario) return { estado: "error", mensaje: horario.error, intento };
  const calle = limpiar(datos.get("calle"), 120);
  const barrio = limpiar(datos.get("barrio"), 80);
  const municipio = limpiar(datos.get("municipio"), 60);

  // La seguridad por fila solo deja actualizar negocios que la persona administra, y la base
  // rechaza cambios en campos que decide Muestre (sello, plan, autorización).
  const { data, error } = await supabase
    .from("negocios")
    .update({
      resumen,
      servicios,
      zona_servicio: zona,
      telefono,
      whatsapp,
      horarios: horario.horarios,
      direccion: { calle, barrio, municipio },
      en_tejido: datos.get("en_tejido") === "si",
    })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) {
    return { estado: "error", mensaje: "No pudimos guardar. Revise que este negocio sea suyo.", intento };
  }
  revalidatePath(`/panel/negocio/${id}`);
  revalidatePath("/[ciudad]/[categoria]/[negocio]", "page");
  revalidatePath("/panel/tejido");
  return { estado: "guardado", mensaje: "Guardado. Los cambios se ven en su perfil de Muestre.", intento };
}
