"use server";

import { redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { SECTORES } from "@/lib/sectores";
import { limpiar, normalizarCelular } from "@/lib/diagnostico";
import { type EstadoReclamo, TEXTO_AUTORIZACION_RECLAMO } from "@/lib/reclamo";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function pedirReclamo(
  anterior: EstadoReclamo,
  datos: FormData,
): Promise<EstadoReclamo> {
  const intento = (anterior.intento ?? 0) + 1;
  const usuario = await usuarioActual();
  if (!usuario) redirect("/entrar?siguiente=/reclamar");

  const negocioId = limpiar(datos.get("negocio_id"), 40);
  const nombre = limpiar(datos.get("nombre"), 120);
  const sector = limpiar(datos.get("sector"), 60);
  const nit = limpiar(datos.get("nit"), 20).replace(/[.\s]/g, "");
  const municipio = limpiar(datos.get("municipio"), 60);
  const direccion = limpiar(datos.get("direccion"), 120);
  const telefonoTexto = limpiar(datos.get("telefono"), 30);
  const telefono = normalizarCelular(telefonoTexto);
  const relacion = limpiar(datos.get("relacion"), 20);
  const autorizo = datos.get("autorizo") === "si";
  const valores = {
    negocio_id: negocioId,
    nombre,
    sector,
    nit,
    municipio,
    direccion,
    telefono: telefonoTexto,
    relacion,
  };

  const errores: EstadoReclamo["errores"] = {};
  if (nombre.length < 2) errores.nombre = "Escriba el nombre del negocio.";
  if (!SECTORES.some((s) => s.slug === sector))
    errores.sector = "Elija el sector.";
  if (!telefono)
    errores.telefono = "Escriba el celular del negocio, de 10 dígitos.";
  if (nit && !/^[0-9]{6,12}(-?[0-9])?$/.test(nit))
    errores.nit =
      "Escriba el NIT solo con números; el dígito de verificación va después del guion.";
  if (relacion !== "dueno" && relacion !== "administrador")
    errores.relacion = "Diga si es el dueño o lo administra.";
  if (!autorizo)
    errores.autorizo = "Sin su autorización no podemos administrar el perfil.";
  if (Object.keys(errores).length)
    return {
      estado: "error",
      mensaje: "Revise los campos marcados.",
      errores,
      valores,
      intento,
    };

  const supabase = await clienteSupabase();
  if (!supabase)
    return {
      estado: "error",
      mensaje: "Todavía no recibimos solicitudes.",
      valores,
      intento,
    };

  const { error } = await supabase.rpc("pedir_reclamo", {
    p_negocio_id: UUID.test(negocioId) ? negocioId : null,
    p_nombre_negocio: nombre,
    p_sector: sector,
    p_nit: nit || null,
    p_municipio: municipio || "Pereira",
    p_direccion: direccion || null,
    p_telefono: telefono,
    p_relacion: relacion,
    p_texto_autorizacion: TEXTO_AUTORIZACION_RECLAMO,
    p_autorizo: true,
  });
  if (error) {
    const mensaje =
      error.code === "23505"
        ? "Usted ya administra este negocio. Lo encuentra en su panel."
        : error.code === "55006"
          ? "Este negocio ya tiene dueño en Muestre. Pídale que lo agregue desde su panel."
          : error.code === "54000"
            ? "Registró varios negocios hoy. Intente de nuevo mañana."
            : error.code === "42501"
              ? "Este negocio no se puede reclamar."
              : "No pudimos guardar el registro. Intente de nuevo en unos minutos.";
    return { estado: "error", mensaje, valores, intento };
  }
  redirect("/panel?solicitud=lista");
}
