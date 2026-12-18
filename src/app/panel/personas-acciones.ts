"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";

const UUID = /^[0-9a-f-]{36}$/;

// Mensajes por código de error de la base (ver migración 0012).
function mensaje(codigo?: string) {
  switch (codigo) {
    case "23505":
      return "esa-persona-ya-esta";
    case "23514":
      return "correo-no-valido";
    case "54000":
      return "demasiadas";
    case "42501":
      return "sin-permiso";
    default:
      return "error";
  }
}

function volver(negocio: string, aviso: string): never {
  redirect(`/panel/negocio/${negocio}?personas=${aviso}#personas`);
}

export async function invitarPersona(datos: FormData) {
  const negocio = String(datos.get("negocio") ?? "");
  if (!UUID.test(negocio)) redirect("/panel");
  if (!(await usuarioActual()))
    redirect(`/entrar?siguiente=/panel/negocio/${negocio}`);
  const correo = String(datos.get("correo") ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 200);
  const rol = datos.get("rol") === "dueno" ? "dueno" : "empleado";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo))
    volver(negocio, "correo-no-valido");
  const supabase = (await clienteSupabase())!;
  const { error } = await supabase.rpc("invitar_miembro", {
    p_negocio: negocio,
    p_correo: correo,
    p_rol: rol,
  });
  if (error) volver(negocio, mensaje(error.code));
  revalidatePath(`/panel/negocio/${negocio}`);
  volver(negocio, "invitada");
}

export async function cancelarInvitacion(datos: FormData) {
  const negocio = String(datos.get("negocio") ?? "");
  const id = Number(datos.get("invitacion"));
  if (!UUID.test(negocio) || !Number.isInteger(id)) redirect("/panel");
  const supabase = (await clienteSupabase())!;
  const { error } = await supabase.rpc("cancelar_invitacion", { p_id: id });
  volver(negocio, error ? mensaje(error.code) : "cancelada");
}

export async function quitarPersona(datos: FormData) {
  const negocio = String(datos.get("negocio") ?? "");
  const usuario = String(datos.get("usuario") ?? "");
  if (!UUID.test(negocio) || !UUID.test(usuario)) redirect("/panel");
  const supabase = (await clienteSupabase())!;
  const { error } = await supabase.rpc("quitar_miembro", {
    p_negocio: negocio,
    p_usuario: usuario,
  });
  volver(
    negocio,
    error
      ? error.code === "23514"
        ? "sin-dueno"
        : mensaje(error.code)
      : "quitada",
  );
}

export async function aceptarInvitacion(datos: FormData) {
  const id = Number(datos.get("invitacion"));
  if (!Number.isInteger(id)) redirect("/panel");
  if (!(await usuarioActual())) redirect("/entrar?siguiente=/panel");
  const supabase = (await clienteSupabase())!;
  const { data, error } = await supabase.rpc("aceptar_invitacion", {
    p_id: id,
  });
  if (error || typeof data !== "string") redirect("/panel?invitacion=error");
  revalidatePath("/panel");
  redirect(`/panel/negocio/${data}`);
}
