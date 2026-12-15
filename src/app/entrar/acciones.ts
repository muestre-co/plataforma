"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clienteSupabase } from "@/lib/supabase/servidor";
import { SITIO } from "@/lib/sitio";
import { rutaSegura } from "@/lib/rutas";
import type { EstadoEntrar } from "./tipos";

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Traduce el error de Supabase a algo que la persona entienda. En el computador de pruebas
// (npm run dev) agrega el detalle técnico para encontrar la causa rápido.
function mensajeDeError(error: { status?: number; code?: string; message: string }) {
  const texto = `${error.code ?? ""} ${error.message}`;
  let mensaje = "No pudimos enviar el código. Revise el correo e intente de nuevo.";
  if (/rate|seconds|too many|over_email_send_rate_limit/i.test(texto)) {
    mensaje = "Ya le enviamos un correo hace poco. Espere unos minutos y vuelva a pedirlo.";
  } else if (/not authorized|email_address_not_authorized/i.test(texto)) {
    mensaje = "Por ahora solo podemos enviar correos a las personas del equipo de Muestre.";
  } else if (/invalid api key|no api key|401/i.test(texto) || error.status === 401) {
    mensaje = "La llave de Supabase de este computador no es válida. Revise .env.local.";
  } else if (/fetch failed|network|ENOTFOUND|ECONNREFUSED/i.test(texto)) {
    mensaje = "No pudimos conectarnos con Supabase. Revise la dirección en .env.local y su internet.";
  }
  if (process.env.NODE_ENV !== "production") mensaje += ` (Detalle: ${error.status ?? "-"} ${error.code ?? ""} ${error.message})`;
  return mensaje;
}

// Dirección a la que vuelve el enlace del correo. Manda NEXT_PUBLIC_SITE_URL (en Cloudflare
// es la dirección publicada): detrás de Cloudflare el encabezado "host" que ve el servidor no
// siempre es el público, y si Supabase no reconoce la dirección manda el enlace a su "Site
// URL" (localhost). Sin esa variable se usa la dirección de la petición (útil en local).
async function origenActual() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return SITIO.url;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return SITIO.url;
  const protocolo = h.get("x-forwarded-proto") ?? (/^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https");
  return `${protocolo}://${host}`;
}

async function enviarCodigo(_anterior: EstadoEntrar, datos: FormData): Promise<EstadoEntrar> {
  const correo = String(datos.get("correo") ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 200);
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
      emailRedirectTo: `${await origenActual()}/auth/confirmar?siguiente=${encodeURIComponent(siguiente)}`,
    },
  });
  if (error) {
    // Queda en la terminal donde corre la página, para saber la causa real.
    console.error("[entrar] Supabase no envió el correo:", error.status, error.code, error.message);
    return { paso: "correo", correo, siguiente, error: mensajeDeError(error) };
  }
  return { paso: "codigo", correo, siguiente };
}

async function verificarCodigo(_anterior: EstadoEntrar, datos: FormData): Promise<EstadoEntrar> {
  const correo = String(datos.get("correo") ?? "")
    .trim()
    .toLowerCase();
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
