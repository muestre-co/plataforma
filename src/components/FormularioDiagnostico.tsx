"use client";

import { useActionState } from "react";
import { pedirDiagnostico } from "@/app/diagnostico/acciones";
import { type EstadoSolicitud, TEXTO_AUTORIZACION } from "@/lib/diagnostico";

type Opcion = { slug: string; nombre: string };

const INICIAL: EstadoSolicitud = { estado: "inicial", mensaje: "" };

const campo =
  "mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base text-tinta focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/30";

function Error({ id, texto }: { id: string; texto?: string }) {
  if (!texto) return null;
  return (
    <p id={id} className="mt-1 text-sm font-medium text-red-700">
      {texto}
    </p>
  );
}

export function FormularioDiagnostico({ sectores, sectorInicial }: { sectores: Opcion[]; sectorInicial?: string }) {
  const [estado, enviar, enviando] = useActionState(pedirDiagnostico, INICIAL);
  const e = estado.errores ?? {};
  const v = estado.valores ?? {};

  if (estado.estado === "enviada") {
    return (
      <div role="status" className="rounded-2xl border border-green-200 bg-green-50 p-6 text-tinta">
        <p className="text-lg font-semibold text-verde">Solicitud recibida</p>
        <p className="mt-2">{estado.mensaje}</p>
      </div>
    );
  }

  return (
    <form
      key={estado.intento ?? 0}
      action={enviar}
      noValidate
      className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <label htmlFor="negocio" className="font-semibold">
          Nombre de su negocio
        </label>
        <input
          id="negocio"
          name="negocio"
          defaultValue={v.negocio}
          required
          autoComplete="organization"
          className={campo}
          aria-invalid={Boolean(e.negocio)}
          aria-describedby={e.negocio ? "error-negocio" : undefined}
        />
        <Error id="error-negocio" texto={e.negocio} />
      </div>

      <div>
        <label htmlFor="sector" className="font-semibold">
          Sector
        </label>
        <select
          id="sector"
          name="sector"
          required
          defaultValue={v.sector ?? sectorInicial ?? ""}
          className={campo}
          aria-invalid={Boolean(e.sector)}
          aria-describedby={e.sector ? "error-sector" : undefined}
        >
          <option value="" disabled>
            Elija uno
          </option>
          {sectores.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.nombre}
            </option>
          ))}
          <option value="otro">Otro</option>
        </select>
        <Error id="error-sector" texto={e.sector} />
      </div>

      <div>
        <label htmlFor="municipio" className="font-semibold">
          Municipio <span className="font-normal text-gris">(opcional)</span>
        </label>
        <input
          id="municipio"
          name="municipio"
          defaultValue={v.municipio}
          autoComplete="address-level2"
          placeholder="Pereira"
          className={campo}
        />
      </div>

      <div>
        <label htmlFor="contacto" className="font-semibold">
          Su nombre
        </label>
        <input
          id="contacto"
          name="contacto"
          defaultValue={v.contacto}
          required
          autoComplete="name"
          className={campo}
          aria-invalid={Boolean(e.contacto)}
          aria-describedby={e.contacto ? "error-contacto" : undefined}
        />
        <Error id="error-contacto" texto={e.contacto} />
      </div>

      <div>
        <label htmlFor="whatsapp" className="font-semibold">
          Celular con WhatsApp
        </label>
        <input
          id="whatsapp"
          name="whatsapp"
          defaultValue={v.whatsapp}
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel-national"
          placeholder="310 123 4567"
          className={campo}
          aria-invalid={Boolean(e.whatsapp)}
          aria-describedby={e.whatsapp ? "error-whatsapp" : undefined}
        />
        <Error id="error-whatsapp" texto={e.whatsapp} />
      </div>

      {/* Campo trampa para robots: oculto a las personas y a los lectores de pantalla. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="sitio_web">No llene este campo</label>
        <input id="sitio_web" name="sitio_web" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="sm:col-span-2">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="autorizo"
            value="si"
            required
            className="mt-1 size-5 shrink-0 accent-[#1e3a8a]"
            aria-invalid={Boolean(e.autorizo)}
            aria-describedby={e.autorizo ? "error-autorizo" : undefined}
          />
          <span className="text-sm text-gris">{TEXTO_AUTORIZACION}</span>
        </label>
        <Error id="error-autorizo" texto={e.autorizo} />
      </div>

      <div className="sm:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? "Enviando…" : "Pedir mi diagnóstico gratis"}
        </button>
        <p className="text-sm text-gris">Le escribe una persona del equipo, no un robot.</p>
      </div>

      {estado.mensaje && (
        <p
          aria-live="polite"
          className={`sm:col-span-2 rounded-xl p-3 text-sm ${estado.estado === "no_disponible" ? "bg-amber-50 text-tinta" : "bg-red-50 text-red-800"}`}
        >
          {estado.mensaje}
        </p>
      )}
    </form>
  );
}
