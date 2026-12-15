"use client";

import { useActionState } from "react";
import { pedirReclamo } from "./acciones";
import {
  type EstadoReclamo,
  RELACIONES,
  TEXTO_AUTORIZACION_RECLAMO,
} from "@/lib/reclamo";

type Opcion = { slug: string; nombre: string };
const campo =
  "mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base text-tinta focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/30";

function Error({ id, texto }: { id: string; texto?: string }) {
  return texto ? (
    <p id={id} className="mt-1 text-sm font-medium text-red-700">
      {texto}
    </p>
  ) : null;
}

export function FormularioReclamo({
  sectores,
  negocio,
}: {
  sectores: Opcion[];
  negocio?: { id: string; nombre: string; sector: string };
}) {
  const [estado, enviar, enviando] = useActionState<EstadoReclamo, FormData>(
    pedirReclamo,
    { estado: "inicial", mensaje: "" },
  );
  const e = estado.errores ?? {};
  const v = estado.valores ?? {};

  return (
    <form
      key={estado.intento ?? 0}
      action={enviar}
      noValidate
      className="grid gap-5 sm:grid-cols-2"
    >
      <input type="hidden" name="negocio_id" value={negocio?.id ?? ""} />
      <div className="sm:col-span-2">
        <label htmlFor="nombre" className="font-semibold">
          Nombre del negocio
        </label>
        <input
          id="nombre"
          name="nombre"
          required
          defaultValue={v.nombre ?? negocio?.nombre}
          readOnly={Boolean(negocio)}
          className={campo}
          aria-invalid={Boolean(e.nombre)}
          aria-describedby={e.nombre ? "e-nombre" : undefined}
        />
        <Error id="e-nombre" texto={e.nombre} />
      </div>
      <div>
        <label htmlFor="sector" className="font-semibold">
          Sector
        </label>
        <select
          id="sector"
          name="sector"
          required
          defaultValue={v.sector ?? negocio?.sector ?? ""}
          className={campo}
          aria-invalid={Boolean(e.sector)}
          aria-describedby={e.sector ? "e-sector" : undefined}
        >
          <option value="" disabled>
            Elija uno
          </option>
          {sectores.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.nombre}
            </option>
          ))}
        </select>
        <Error id="e-sector" texto={e.sector} />
      </div>
      <div>
        <label htmlFor="nit" className="font-semibold">
          NIT <span className="font-normal text-gris">(si tiene)</span>
        </label>
        <input
          id="nit"
          name="nit"
          inputMode="numeric"
          defaultValue={v.nit}
          placeholder="900123456-7"
          className={campo}
          aria-invalid={Boolean(e.nit)}
          aria-describedby={e.nit ? "e-nit" : "ayuda-nit"}
        />
        {e.nit ? (
          <Error id="e-nit" texto={e.nit} />
        ) : (
          <p id="ayuda-nit" className="mt-1 text-sm text-gris">
            Con el NIT su perfil puede llevar el sello Verificado.
          </p>
        )}
      </div>
      <div>
        <label htmlFor="municipio" className="font-semibold">
          Municipio
        </label>
        <input
          id="municipio"
          name="municipio"
          defaultValue={v.municipio ?? "Pereira"}
          autoComplete="address-level2"
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="direccion" className="font-semibold">
          Dirección{" "}
          <span className="font-normal text-gris">
            (si atiende en un local)
          </span>
        </label>
        <input
          id="direccion"
          name="direccion"
          defaultValue={v.direccion}
          autoComplete="street-address"
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="telefono" className="font-semibold">
          Celular del negocio
        </label>
        <input
          id="telefono"
          name="telefono"
          type="tel"
          inputMode="tel"
          required
          defaultValue={v.telefono}
          placeholder="310 123 4567"
          className={campo}
          aria-invalid={Boolean(e.telefono)}
          aria-describedby={e.telefono ? "e-telefono" : "ayuda-telefono"}
        />
        {e.telefono ? (
          <Error id="e-telefono" texto={e.telefono} />
        ) : (
          <p id="ayuda-telefono" className="mt-1 text-sm text-gris">
            Es el número que verán sus clientes para llamarlo o escribirle.
          </p>
        )}
      </div>
      <fieldset>
        <legend className="font-semibold">Usted…</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          {RELACIONES.map((r) => (
            <label key={r.valor} className="flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name="relacion"
                value={r.valor}
                defaultChecked={v.relacion === r.valor}
                className="size-5 accent-[#1e3a8a]"
              />
              {r.texto}
            </label>
          ))}
        </div>
        <Error id="e-relacion" texto={e.relacion} />
      </fieldset>
      <div className="sm:col-span-2 rounded-xl bg-fondo p-4">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="autorizo"
            value="si"
            className="mt-1 size-5 shrink-0 accent-[#1e3a8a]"
            aria-invalid={Boolean(e.autorizo)}
            aria-describedby={e.autorizo ? "e-autorizo" : undefined}
          />
          <span className="text-sm text-tinta">
            {TEXTO_AUTORIZACION_RECLAMO}
          </span>
        </label>
        <Error id="e-autorizo" texto={e.autorizo} />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? "Enviando…" : "Enviar solicitud"}
        </button>
      </div>
      {estado.mensaje && (
        <p
          role="alert"
          className="sm:col-span-2 rounded-xl bg-red-50 p-3 text-sm text-red-800"
        >
          {estado.mensaje}
        </p>
      )}
    </form>
  );
}
