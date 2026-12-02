"use server";

import { redirect } from "next/navigation";
import { clienteSupabase } from "@/lib/supabase/servidor";
import { SITIO } from "@/lib/sitio";
import { rutaSegura } from "@/lib/rutas";
import type { EstadoEntrar } from "./tipos";

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function enviarCodigo(_anterior: EstadoEntrar, datos: FormData): Promise<EstadoEntrar> {
  const correo = String(datos.get("correo") ?? "").trim().toLowerCase().slice(0, 200);
  const siguiente = rutaSegura(String(datos.get("siguiente") ?? ""));
  if (!CORREO.test(correo)) {
    return { paso: "correo", correo, siguiente, error: "Escriba un correo válido, por ejemplo nombre@gmail.com." };
  }
  const supabase = await clienteSupabase();
  if (!supabase) {
    return { paso: "correo", correo, siguiente, error: "El ingreso se activa el 12 de enero de 2027, cuando abramos." };
  }
  const { error } = await supabase.auth.signInWithOtp({
    email: correo,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${SITIO.url}/auth/confirmar?siguiente=${encodeURIComponent(siguiente)}`,
    },
  });
  if (error) {
    const espera = /rate|seconds|too many/i.test(error.message);
    return {
      paso: "correo",
      correo,
      siguiente,
      error: espera
        ? "Ya le enviamos un código hace poco. Espere un minuto y vuelva a pedirlo."
        : "No pudimos enviar el código. Revise el correo e intente de nuevo.",
    };
  }
  return { paso: "codigo", correo, siguiente };
}

async function verificarCodigo(_anterior: EstadoEntrar, datos: FormData): Promise<EstadoEntrar> {
  const correo = String(datos.get("correo") ?? "").trim().toLowerCase();
  const codigo = String(datos.get("codigo") ?? "").replace(/\D/g, "");
  const siguiente = rutaSegura(String(datos.get("siguiente") ?? ""));
  if (codigo.length < 6) {
    return { paso: "codigo", correo, siguiente, error: "Escriba el código que le llegó al correo." };
  }
  const supabase = await clienteSupabase();
  if (!supabase) return { paso: "correo", correo, siguiente, error: "El ingreso todavía no está activo." };
  const { error } = await supabase.auth.verifyOtp({ email: correo, token: codigo, type: "email" });
  if (error) {
    return { paso: "codigo", correo, siguiente, error: "Ese código no sirve o ya venció. Pida uno nuevo." };
  }
  redirect(siguiente);
}

// Un solo paso de entrada para el formulario: según el campo "paso", envía el código o lo verifica.
export async function entrar(anterior: EstadoEntrar, datos: FormData): Promise<EstadoEntrar> {
  if (datos.get("paso") === "codigo") return verificarCodigo(anterior, datos);
  return enviarCodigo(anterior, datos);
}
