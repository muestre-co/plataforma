import { NextResponse, type NextRequest } from "next/server";
import { clienteSupabase } from "@/lib/supabase/servidor";

// Cerrar sesión. Solo por POST, para que un enlace o una imagen no cierren la sesión de nadie.
export async function POST(request: NextRequest) {
  const supabase = await clienteSupabase();
  if (supabase) await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/", request.nextUrl.origin), { status: 303 });
}
