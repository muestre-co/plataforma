"use client";

import { useActionState } from "react";
import { type EstadoEdicion, guardarPerfil } from "./acciones";

const campo =
  "mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base text-tinta focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/30";

type Perfil = { id: string; resumen: string; servicios: string[]; zona_servicio: string[]; telefono: string | null; whatsapp: string | null };

function local(e164: string | null) {
  return e164 ? e164.replace(/^\+57/, "") : "";
}

export function FormularioPerfil({ perfil }: { perfil: Perfil }) {
  const [estado, enviar, enviando] = useActionState<EstadoEdicion, FormData>(guardarPerfil.bind(null, perfil.id), { estado: "inicial", mensaje: "" });
  return (
    <form action={enviar} className="grid gap-5">
      <div>
        <label htmlFor="resumen" className="font-semibold">Qué hace su negocio, dónde y para quién</label>
        <textarea id="resumen" name="resumen" rows={3} maxLength={300} defaultValue={perfil.resumen} className={campo} aria-describedby="ayuda-resumen" />
        <p id="ayuda-resumen" className="mt-1 text-sm text-gris">Es la primera línea de su perfil. Ejemplo: “Electricistas en Pereira para hogares y locales, con visita el mismo día”.</p>
      </div>
      <div>
        <label htmlFor="servicios" className="font-semibold">Servicios <span className="font-normal text-gris">(uno por línea)</span></label>
        <textarea id="servicios" name="servicios" rows={5} defaultValue={perfil.servicios.join("\n")} className={campo} />
      </div>
      <div>
        <label htmlFor="zona" className="font-semibold">Dónde atiende <span className="font-normal text-gris">(separado por comas)</span></label>
        <input id="zona" name="zona" defaultValue={perfil.zona_servicio.join(", ")} placeholder="Pereira, Dosquebradas" className={campo} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="telefono" className="font-semibold">Teléfono para llamar</label>
          <input id="telefono" name="telefono" type="tel" inputMode="tel" defaultValue={local(perfil.telefono)} className={campo} />
        </div>
        <div>
          <label htmlFor="whatsapp" className="font-semibold">WhatsApp</label>
          <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" defaultValue={local(perfil.whatsapp)} className={campo} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="boton" disabled={enviando}>{enviando ? "Guardando…" : "Guardar cambios"}</button>
        {estado.mensaje && (
          <p role="status" className={`rounded-xl p-3 text-sm ${estado.estado === "guardado" ? "bg-green-50 text-verde" : "bg-red-50 text-red-800"}`}>
            {estado.mensaje}
          </p>
        )}
      </div>
    </form>
  );
}
