"use client";

import { useActionState } from "react";
import { type EstadoEdicion, guardarPerfil } from "./acciones";
import { FRANJAS, franjaDe } from "@/lib/horario";
import type { Horario } from "@/lib/negocios-tipos";

const campo =
  "mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base text-tinta focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/30";

type Perfil = {
  id: string;
  resumen: string;
  servicios: string[];
  zona_servicio: string[];
  telefono: string | null;
  whatsapp: string | null;
  horarios: Horario[];
  direccion: { calle?: string; barrio?: string; municipio?: string } | null;
  en_tejido: boolean;
  enlaces: string[];
  dueno_nombre: string | null;
  dueno_cargo: string | null;
  dueno_texto: string | null;
};

function local(e164: string | null) {
  return e164 ? e164.replace(/^\+57/, "") : "";
}

export function FormularioPerfil({ perfil }: { perfil: Perfil }) {
  const [estado, enviar, enviando] = useActionState<EstadoEdicion, FormData>(
    guardarPerfil.bind(null, perfil.id),
    {
      estado: "inicial",
      mensaje: "",
    },
  );
  return (
    <form action={enviar} className="grid gap-5">
      <div>
        <label htmlFor="resumen" className="font-semibold">
          Qué hace su negocio, dónde y para quién
        </label>
        <textarea
          id="resumen"
          name="resumen"
          rows={3}
          maxLength={300}
          defaultValue={perfil.resumen}
          className={campo}
          aria-describedby="ayuda-resumen"
        />
        <p id="ayuda-resumen" className="mt-1 text-sm text-gris">
          Es la primera línea de su perfil. Ejemplo: “Electricistas en Pereira
          para hogares y locales, con visita el mismo día”.
        </p>
      </div>
      <div>
        <label htmlFor="servicios" className="font-semibold">
          Servicios{" "}
          <span className="font-normal text-gris">(uno por línea)</span>
        </label>
        <textarea
          id="servicios"
          name="servicios"
          rows={5}
          defaultValue={perfil.servicios.join("\n")}
          className={campo}
          aria-describedby="ayuda-servicios"
        />
        <p id="ayuda-servicios" className="mt-1 text-sm text-gris">
          Puede agregar un detalle después de dos puntos. Ejemplo: “Lavado de
          cortinas: con recogida y entrega”.
        </p>
      </div>
      <div>
        <label htmlFor="zona" className="font-semibold">
          Dónde atiende{" "}
          <span className="font-normal text-gris">(separado por comas)</span>
        </label>
        <input
          id="zona"
          name="zona"
          defaultValue={perfil.zona_servicio.join(", ")}
          placeholder="Pereira, Dosquebradas"
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="enlaces" className="font-semibold">
          Redes sociales y página web{" "}
          <span className="font-normal text-gris">
            (una por línea, máximo 8)
          </span>
        </label>
        <textarea
          id="enlaces"
          name="enlaces"
          rows={3}
          defaultValue={perfil.enlaces.join("\n")}
          placeholder={"instagram.com/sunegocio\nfacebook.com/sunegocio"}
          className={campo}
        />
      </div>
      <fieldset className="grid gap-4 rounded-xl border border-slate-200 p-4">
        <legend className="px-1 font-semibold">
          Conozca al dueño{" "}
          <span className="font-normal text-gris">(opcional)</span>
        </legend>
        <p className="-mt-1 text-sm text-gris">
          Si lo llena, su perfil muestra quién atiende. Los clientes confían más
          cuando saben con quién hablan.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="dueno_nombre" className="text-sm font-semibold">
              Nombre
            </label>
            <input
              id="dueno_nombre"
              name="dueno_nombre"
              maxLength={60}
              defaultValue={perfil.dueno_nombre ?? ""}
              placeholder="Marta Gómez"
              className={campo}
            />
          </div>
          <div>
            <label htmlFor="dueno_cargo" className="text-sm font-semibold">
              Cargo
            </label>
            <input
              id="dueno_cargo"
              name="dueno_cargo"
              maxLength={60}
              defaultValue={perfil.dueno_cargo ?? ""}
              placeholder="Dueña y fundadora"
              className={campo}
            />
          </div>
        </div>
        <div>
          <label htmlFor="dueno_texto" className="text-sm font-semibold">
            Presentación{" "}
            <span className="font-normal text-gris">(máximo 400 letras)</span>
          </label>
          <textarea
            id="dueno_texto"
            name="dueno_texto"
            rows={3}
            maxLength={400}
            defaultValue={perfil.dueno_texto ?? ""}
            placeholder="Empecé en 2010 lavando la ropa de dos hoteles del centro…"
            className={campo}
          />
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="telefono" className="font-semibold">
            Teléfono para llamar
          </label>
          <input
            id="telefono"
            name="telefono"
            type="tel"
            inputMode="tel"
            defaultValue={local(perfil.telefono)}
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="whatsapp" className="font-semibold">
            WhatsApp
          </label>
          <input
            id="whatsapp"
            name="whatsapp"
            type="tel"
            inputMode="tel"
            defaultValue={local(perfil.whatsapp)}
            className={campo}
          />
        </div>
      </div>
      <fieldset className="grid gap-5 sm:grid-cols-3">
        <legend className="mb-1 font-semibold">Dirección</legend>
        <div className="sm:col-span-3">
          <label htmlFor="calle" className="text-sm">
            Calle o carrera y número
          </label>
          <input
            id="calle"
            name="calle"
            defaultValue={perfil.direccion?.calle ?? ""}
            placeholder="Carrera 8 # 20-15, local 2"
            autoComplete="street-address"
            className={campo}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="barrio" className="text-sm">
            Barrio
          </label>
          <input
            id="barrio"
            name="barrio"
            defaultValue={perfil.direccion?.barrio ?? ""}
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="municipio" className="text-sm">
            Municipio
          </label>
          <input
            id="municipio"
            name="municipio"
            defaultValue={perfil.direccion?.municipio ?? "Pereira"}
            className={campo}
          />
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-semibold">Horario</legend>
        <p className="mt-1 text-sm text-gris">
          Marque los días que abre y escriba la hora de abrir y de cerrar.
        </p>
        <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200">
          {FRANJAS.map((f) => {
            const h = franjaDe(perfil.horarios, f.dias);
            return (
              <div
                key={f.clave}
                className="flex flex-wrap items-center gap-3 p-3"
              >
                <label className="flex w-40 items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    name={`${f.clave}_abre_check`}
                    value="si"
                    defaultChecked={Boolean(h)}
                    className="size-5 accent-[#1e3a8a]"
                  />
                  {f.nombre}
                </label>
                <label className="sr-only" htmlFor={`${f.clave}_abre`}>
                  {f.nombre}: abre
                </label>
                <input
                  id={`${f.clave}_abre`}
                  name={`${f.clave}_abre`}
                  type="time"
                  defaultValue={h?.abre ?? "08:00"}
                  className="rounded-lg border border-slate-300 px-2 py-2"
                />
                <span aria-hidden="true" className="text-gris">
                  a
                </span>
                <label className="sr-only" htmlFor={`${f.clave}_cierra`}>
                  {f.nombre}: cierra
                </label>
                <input
                  id={`${f.clave}_cierra`}
                  name={`${f.clave}_cierra`}
                  type="time"
                  defaultValue={h?.cierra ?? "18:00"}
                  className="rounded-lg border border-slate-300 px-2 py-2"
                />
              </div>
            );
          })}
        </div>
      </fieldset>
      <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <input
          type="checkbox"
          name="en_tejido"
          value="si"
          defaultChecked={perfil.en_tejido}
          className="mt-1 size-5 accent-[#1e3a8a]"
        />
        <span>
          <span className="font-semibold">Aparecer en Tejido</span>
          <span className="block text-sm text-gris">
            Le llegan pedidos de cotización de otros negocios verificados de su
            sector, por turnos. Puede salir cuando quiera.
          </span>
        </span>
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? "Guardando…" : "Guardar cambios"}
        </button>
        {estado.mensaje && (
          <p
            role="status"
            className={`rounded-xl p-3 text-sm ${estado.estado === "guardado" ? "bg-green-50 text-verde" : "bg-red-50 text-red-800"}`}
          >
            {estado.mensaje}
          </p>
        )}
      </div>
    </form>
  );
}
