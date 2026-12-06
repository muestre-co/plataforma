import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_LLAVE_PUBLICA, SUPABASE_URL, supabaseConfigurado } from "@/lib/supabase/config";

// Refresca la sesión de Supabase en las páginas privadas y manda a /entrar a quien no
// haya iniciado sesión. Las páginas públicas no pasan por aquí.
export async function proxy(request: NextRequest) {
  // Si Supabase no reconoce la dirección de regreso, manda el enlace del correo a la página
  // principal con ?code=. Lo pasamos a /auth/confirmar para que la persona igual entre.
  if (request.nextUrl.pathname === "/") {
    const codigo = request.nextUrl.searchParams.get("code");
    if (!codigo) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = "/auth/confirmar";
    url.search = `?code=${encodeURIComponent(codigo)}&siguiente=/panel`;
    return NextResponse.redirect(url);
  }
  const respuesta = NextResponse.next({ request });
  if (!supabaseConfigurado()) return respuesta;

  let salida = respuesta;
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_LLAVE_PUBLICA, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(galletas, cabeceras) {
        for (const { name, value } of galletas) request.cookies.set(name, value);
        salida = NextResponse.next({ request });
        for (const { name, value, options } of galletas) salida.cookies.set(name, value, options);
        for (const [k, v] of Object.entries(cabeceras ?? {})) salida.headers.set(k, v);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const conSesion = Boolean(data?.claims?.sub);
  const ruta = request.nextUrl.pathname;
  const privada = ruta.startsWith("/panel") || ruta.startsWith("/reclamar") || ruta.startsWith("/equipo");

  if (privada && !conSesion) {
    const url = request.nextUrl.clone();
    url.pathname = "/entrar";
    url.search = `?siguiente=${encodeURIComponent(ruta + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  return salida;
}

export const config = {
  matcher: ["/", "/panel/:path*", "/equipo/:path*", "/reclamar/:path*", "/entrar", "/auth/:path*"],
};
