"use server";

import { SECTORES } from "@/lib/sectores";
import { type EstadoSolicitud, TEXTO_AUTORIZACION, limpiar, normalizarCelular } from "@/lib/diagnostico";

export async function pedirDiagnostico(
  _anterior: EstadoSolicitud,
  datos: FormData,
): Promise<EstadoSolicitud> {
  // Campo trampa: lo llenan los robots, no las personas.
  if (limpiar(datos.get("sitio_web"), 200)) {
    return { estado: "enviada", mensaje: "Recibimos su solicitud." };
  }

  const negocio = limpiar(datos.get("negocio"), 120);
  const sector = limpiar(datos.get("sector"), 60);
  const contacto = limpiar(datos.get("contacto"), 80);
  const whatsapp = normalizarCelular(limpiar(datos.get("whatsapp"), 30));
  const municipio = limpiar(datos.get("municipio"), 60) || null;
  const autorizo = datos.get("autorizo") === "si";
  const intento = (_anterior.intento ?? 0) + 1;
  const valores = {
    negocio,
    sector,
    contacto,
    whatsapp: limpiar(datos.get("whatsapp"), 30),
    municipio: municipio ?? "",
  };

  const errores: EstadoSolicitud["errores"] = {};
  if (negocio.length < 2) errores.negocio = "Escriba el nombre de su negocio.";
  if (!SECTORES.some((s) => s.slug === sector) && sector !== "otro") errores.sector = "Elija su sector.";
  if (contacto.length < 2) errores.contacto = "Escriba su nombre.";
  if (!whatsapp) errores.whatsapp = "Escriba un celular de Colombia de 10 dígitos, por ejemplo 310 123 4567.";
  if (!autorizo) errores.autorizo = "Necesitamos su autorización para escribirle.";
  if (Object.keys(errores).length > 0) {
    return { estado: "error", mensaje: "Revise los campos marcados.", errores, valores, intento };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !llave) {
    return {
      estado: "no_disponible",
      mensaje:
        "Todavía no estamos recibiendo solicitudes por aquí. Abrimos el 12 de enero de 2027; no guardamos lo que escribió.",
      valores,
      intento,
    };
  }

  const respuesta = await fetch(`${url}/rest/v1/solicitudes_diagnostico`, {
    method: "POST",
    headers: {
      apikey: llave,
      Authorization: `Bearer ${llave}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      negocio,
      sector,
      contacto,
      whatsapp,
      municipio,
      autorizo: true,
      texto_autorizacion: TEXTO_AUTORIZACION,
    }),
    cache: "no-store",
  });

  if (!respuesta.ok) {
    return {
      estado: "error",
      mensaje: "No pudimos guardar su solicitud. Intente de nuevo en unos minutos.",
      valores,
      intento,
    };
  }

  return {
    estado: "enviada",
    mensaje: `Listo, ${contacto}. Le escribimos por WhatsApp para acordar los 15 minutos del diagnóstico de ${negocio}.`,
  };
}
