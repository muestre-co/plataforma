"use client";

import { useActionState } from "react";
import { aprobarReclamo, rechazarReclamo, type EstadoRevision } from "./acciones";

const inicial: EstadoRevision = { estado: "inicial", mensaje: "" };

export function RevisarReclamo({ id }: { id: number }) {
  const [aprobado, aprobar, aprobando] = useActionState(aprobarReclamo.bind(null, id), inicial);
  const [rechazado, rechazar, rechazando] = useActionState(rechazarReclamo.bind(null, id), inicial);
  const ocupado = aprobando || rechazando;

  return (
    <div className="mt-4 grid gap-4 border-t border-slate-200 pt-4 md:grid-cols-2">
      <form action={aprobar} className="space-y-3">
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="llamada" value="si" required className="mt-0.5 size-5 shrink-0 accent-[#1e3a8a]" />
          <span>Ya llamé al número del negocio y confirmé que es de quien lo pide.</span>
        </label>
        <button type="submit" className="boton" disabled={ocupado}>
          {aprobando ? "Aprobando…" : "Aprobar"}
        </button>
        {aprobado.mensaje && (
          <p role="status" className={`text-sm ${aprobado.estado === "error" ? "text-red-700" : "text-verde"}`}>
            {aprobado.mensaje}
          </p>
        )}
      </form>
      <form action={rechazar} className="space-y-3">
        <label htmlFor={`nota-${id}`} className="text-sm font-semibold">
          Motivo si se rechaza
        </label>
        <textarea
          id={`nota-${id}`}
          name="nota"
          rows={2}
          maxLength={300}
          className="block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          placeholder="Por ejemplo: el número no es del negocio."
        />
        <button type="submit" className="enlace-secundario" disabled={ocupado}>
          {rechazando ? "Rechazando…" : "Rechazar"}
        </button>
        {rechazado.mensaje && (
          <p role="status" className={`text-sm ${rechazado.estado === "error" ? "text-red-700" : "text-verde"}`}>
            {rechazado.mensaje}
          </p>
        )}
      </form>
    </div>
  );
}
