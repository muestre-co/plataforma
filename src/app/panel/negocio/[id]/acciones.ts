"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { limpiar, normalizarCelular } from "@/lib/diagnostico";
import { leerHorario } from "@/lib/horario";
import { avisarIndexNow } from "@/lib/indexnow";
import { urlPublicaSiCompleto } from "@/lib/negocios";

export type EstadoEdicion = {
  estado: "inicial" | "guardado" | "error";
  mensaje: string;
  intento?: number;
};

export async function guardarPerfil(
  id: string,
  anterior: EstadoEdicion,
  datos: FormData,
): Promise<EstadoEdicion> {
  const intento = (anterior.intento ?? 0) + 1;
  if (!(await usuarioActual()))
    redirect(`/entrar?siguiente=/panel/negocio/${id}`);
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
    return {
      estado: "error",
      mensaje: "Los celulares deben ser de Colombia, de 10 dígitos.",
      intento,
    };
  }
  const horario = leerHorario(datos);
  if ("error" in horario)
    return { estado: "error", mensaje: horario.error, intento };
  const enlaces = leerEnlaces(String(datos.get("enlaces") ?? ""));
  if (enlaces.error)
    return { estado: "error", mensaje: enlaces.error, intento };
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
      enlaces: enlaces.lista,
      dueno_nombre: limpiar(datos.get("dueno_nombre"), 60) || null,
      dueno_cargo: limpiar(datos.get("dueno_cargo"), 60) || null,
      dueno_texto:
        String(datos.get("dueno_texto") ?? "")
          .trim()
          .slice(0, 400) || null,
    })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) {
    return {
      estado: "error",
      mensaje: "No pudimos guardar. Revise que este negocio sea suyo.",
      intento,
    };
  }
  revalidatePath(`/panel/negocio/${id}`);
  revalidatePath("/[ciudad]/[categoria]/[negocio]", "page");
  revalidatePath("/panel/tejido");
  avisarCambio(id);
  return {
    estado: "guardado",
    mensaje: "Guardado. Los cambios se ven en su perfil de Muestre.",
    intento,
  };
}

// Después de responder, avisa a Bing por IndexNow si el perfil quedó completo (regla 6).
function avisarCambio(id: string) {
  after(async () => {
    const url = await urlPublicaSiCompleto(id);
    if (url) await avisarIndexNow([url]);
  });
}

// Redes y página web: una por línea; se agrega https:// si falta. Solo direcciones web.
function leerEnlaces(texto: string): { lista: string[]; error?: string } {
  const lineas = texto
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lineas.length > 8)
    return { lista: [], error: "Puede poner máximo 8 redes o enlaces." };
  const lista: string[] = [];
  for (const l of lineas) {
    const conProtocolo = /^https?:\/\//i.test(l)
      ? l.replace(/^http:/i, "https:")
      : `https://${l}`;
    try {
      const url = new URL(conProtocolo);
      if (
        !url.hostname.includes(".") ||
        /[<>"\s]/.test(conProtocolo) ||
        conProtocolo.length > 300
      )
        throw new Error();
      lista.push(url.toString());
    } catch {
      return { lista: [], error: `Revise este enlace: ${l.slice(0, 60)}` };
    }
  }
  return { lista: [...new Set(lista)] };
}

export async function guardarGaleria(
  id: string,
  fotos: { ruta: string; texto?: string; miniatura?: boolean }[],
): Promise<{ ok: boolean; mensaje: string }> {
  if (!(await usuarioActual()))
    return { ok: false, mensaje: "Su sesión se cerró. Entre de nuevo." };
  if (!Array.isArray(fotos) || fotos.length > 8)
    return { ok: false, mensaje: "Máximo 8 fotos." };
  const limpias = fotos.map((f) => ({
    ruta: String(f.ruta),
    texto: String(f.texto ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120),
    ...(f.miniatura === true ? { miniatura: true } : {}),
  }));
  const supabase = (await clienteSupabase())!;
  // La base revisa que cada foto esté en la carpeta de este negocio.
  const { data, error } = await supabase
    .from("negocios")
    .update({ galeria: limpias })
    .eq("id", id)
    .select("id");
  if (error || !data?.length)
    return {
      ok: false,
      mensaje: "No pudimos guardar las fotos. Intente de nuevo.",
    };
  revalidatePath(`/panel/negocio/${id}`);
  revalidatePath("/[ciudad]/[categoria]/[negocio]", "page");
  avisarCambio(id);
  return { ok: true, mensaje: "Fotos guardadas. Ya se ven en su perfil." };
}
