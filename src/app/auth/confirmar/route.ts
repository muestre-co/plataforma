import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { clienteSupabase } from "@/lib/supabase/servidor";
import { rutaSegura } from "@/lib/rutas";

// Llegada desde el enlace del correo: confirma la sesión y lleva a la página pedida.
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const siguiente = rutaSegura(url.searchParams.get("siguiente"));
  const supabase = await clienteSupabase();
  if (supabase) {
    const codigo = url.searchParams.get("code");
    const tokenHash = url.searchParams.get("token_hash");
    const tipo = url.searchParams.get("type") as EmailOtpType | null;
    const { error } = codigo
      ? await supabase.auth.exchangeCodeForSession(codigo)
      : tokenHash && tipo
        ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo })
        : { error: new Error("sin datos") };
    if (!error) return NextResponse.redirect(new URL(siguiente, url.origin));
  }
  return NextResponse.redirect(new URL(`/entrar?error=enlace&siguiente=${encodeURIComponent(siguiente)}`, url.origin));
}
