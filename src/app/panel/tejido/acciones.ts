"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { limpiar } from "@/lib/diagnostico";
import { buscarSector } from "@/lib/sectores";

export type EstadoTejido = {
  estado: "inicial" | "listo" | "error";
  mensaje: string;
  intento?: number;
};

// Los mensajes de la base ya están en español y de usted; los que no, se cambian por uno claro.
const CONOCIDOS = [
  "Hay que iniciar sesión",
  "Ese negocio no es suyo",
  "Su negocio todavía no está verificado",
  "Primero active Tejido en su perfil",
  "Con el plan Gratis",
  "Ya usó sus",
  "Tiene demasiados pedidos abiertos",
  "Todavía no hay negocios de ese sector en Tejido",
  "Ese pedido no le llegó a usted",
  "Ya respondió este pedido",
  "El pedido ya se cerró",
  "Escriba su propuesta",
  "Solo puede reseñar",
  "Ya dejó la reseña",
  "Escoja de 1 a 5 estrellas",
  "Cuente en una frase",
];

function mensaje(error: { message?: string } | null, porDefecto: string) {
  const m = error?.message ?? "";
  return CONOCIDOS.some((c) => m.startsWith(c))
    ? `${m}.`.replace(/\.\.$/, ".")
    : porDefecto;
}

export async function pedirCotizacion(
  negocio: string,
  anterior: EstadoTejido,
  datos: FormData,
): Promise<EstadoTejido> {
  const intento = (anterior.intento ?? 0) + 1;
  if (!(await usuarioActual())) redirect("/entrar?siguiente=/panel/tejido");
  const sector = String(datos.get("sector") ?? "");
  const titulo = limpiar(datos.get("titulo"), 120);
  const detalle = String(datos.get("detalle") ?? "")
    .trim()
    .slice(0, 2000);
  const paraCuando = limpiar(datos.get("para_cuando"), 80);
  const municipio = limpiar(datos.get("municipio"), 60);
  if (!buscarSector(sector))
    return {
      estado: "error",
      mensaje: "Escoja el sector al que le pide la cotización.",
      intento,
    };
  if (titulo.length < 5)
    return {
      estado: "error",
      mensaje: "Escriba en pocas palabras qué necesita (mínimo 5 letras).",
      intento,
    };
  if (detalle.length < 10)
    return {
      estado: "error",
      mensaje:
        "Cuente un poco más: cantidades, medidas o lo que haga falta para cotizar.",
      intento,
    };

  const supabase = (await clienteSupabase())!;
  const { error } = await supabase.rpc("tejido_pedir", {
    p_negocio: negocio,
    p_sector: sector,
    p_titulo: titulo,
    p_detalle: detalle,
    p_para_cuando: paraCuando,
    p_municipio: municipio,
  });
  if (error)
    return {
      estado: "error",
      mensaje: mensaje(
        error,
        "No pudimos enviar el pedido. Intente de nuevo en un momento.",
      ),
      intento,
    };
  revalidatePath("/panel/tejido");
  redirect(`/panel/tejido?negocio=${negocio}&ver=pedidos&enviado=1`);
}

export async function responderPedido(
  destino: number,
  anterior: EstadoTejido,
  datos: FormData,
): Promise<EstadoTejido> {
  const intento = (anterior.intento ?? 0) + 1;
  if (!(await usuarioActual())) redirect("/entrar?siguiente=/panel/tejido");
  const puede = datos.get("puede") !== "no";
  const respuesta = String(datos.get("respuesta") ?? "")
    .trim()
    .slice(0, 2000);
  const valorTexto = String(datos.get("valor") ?? "").replace(/\D/g, "");
  const valor = valorTexto ? Number(valorTexto) : null;
  const plazo = limpiar(datos.get("plazo"), 80);
  if (puede && respuesta.length < 5) {
    return {
      estado: "error",
      mensaje: "Escriba su propuesta: qué incluye y cualquier condición.",
      intento,
    };
  }
  const supabase = (await clienteSupabase())!;
  const { error } = await supabase.rpc("tejido_responder", {
    p_destino: destino,
    p_puede: puede,
    p_respuesta: respuesta,
    p_valor: valor,
    p_plazo: plazo,
  });
  if (error)
    return {
      estado: "error",
      mensaje: mensaje(
        error,
        "No pudimos guardar su respuesta. Intente de nuevo.",
      ),
      intento,
    };
  revalidatePath("/panel/tejido");
  return {
    estado: "listo",
    mensaje: puede
      ? "Respuesta enviada. El negocio la ve en su panel."
      : "Listo. Le avisamos que esta vez no puede.",
    intento,
  };
}

export async function cerrarPedido(datos: FormData) {
  if (!(await usuarioActual())) redirect("/entrar?siguiente=/panel/tejido");
  const pedido = Number(datos.get("pedido"));
  const negocio = String(datos.get("negocio") ?? "");
  const supabase = (await clienteSupabase())!;
  await supabase.rpc("tejido_cerrar", { p_pedido: pedido });
  revalidatePath("/panel/tejido");
  redirect(`/panel/tejido?negocio=${negocio}&ver=pedidos`);
}

export async function resenar(
  pedido: number,
  elegido: string,
  anterior: EstadoTejido,
  datos: FormData,
): Promise<EstadoTejido> {
  const intento = (anterior.intento ?? 0) + 1;
  if (!(await usuarioActual())) redirect("/entrar?siguiente=/panel/tejido");
  const estrellas = Number(datos.get("estrellas"));
  const texto = String(datos.get("texto") ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1000);
  if (!(estrellas >= 1 && estrellas <= 5))
    return { estado: "error", mensaje: "Escoja de 1 a 5 estrellas.", intento };
  if (texto.length < 10)
    return {
      estado: "error",
      mensaje: "Cuente en una frase cómo le fue (mínimo 10 letras).",
      intento,
    };
  const supabase = (await clienteSupabase())!;
  const { error } = await supabase.rpc("tejido_resenar", {
    p_pedido: pedido,
    p_elegido: elegido,
    p_estrellas: estrellas,
    p_texto: texto,
    p_publica: datos.get("publica") === "si",
  });
  if (error)
    return {
      estado: "error",
      mensaje: mensaje(
        error,
        "No pudimos guardar su reseña. Intente de nuevo.",
      ),
      intento,
    };
  revalidatePath("/panel/tejido");
  revalidatePath("/[ciudad]/[categoria]/[negocio]", "page");
  return {
    estado: "listo",
    mensaje: "Gracias. Su reseña ya se ve en el perfil del negocio.",
    intento,
  };
}
