"use client";

import { useActionState, useState } from "react";
import {
  type EstadoTejido,
  pedirCotizacion,
  resenar,
  responderPedido,
} from "./acciones";

const campo =
  "mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base text-tinta focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/30";

function Aviso({ estado }: { estado: EstadoTejido }) {
  if (!estado.mensaje) return null;
  return (
    <p
      role="status"
      className={`rounded-xl p-3 text-sm ${estado.estado === "listo" ? "bg-green-50 text-verde" : "bg-red-50 text-red-800"}`}
    >
      {estado.mensaje}
    </p>
  );
}

export function FormularioPedir({
  negocio,
  sectores,
  sectorInicial,
}: {
  negocio: string;
  sectores: { slug: string; nombre: string; cuantos: number }[];
  sectorInicial?: string;
}) {
  const [estado, enviar, enviando] = useActionState<EstadoTejido, FormData>(
    pedirCotizacion.bind(null, negocio),
    {
      estado: "inicial",
      mensaje: "",
    },
  );
  return (
    <form action={enviar} className="grid gap-5">
      <div>
        <label htmlFor="sector" className="font-semibold">
          ¿A qué sector le pide?
        </label>
        <select
          id="sector"
          name="sector"
          required
          defaultValue={sectorInicial ?? ""}
          className={campo}
        >
          <option value="" disabled>
            Escoja un sector
          </option>
          {sectores.map((s) => (
            <option key={s.slug} value={s.slug} disabled={s.cuantos === 0}>
              {s.nombre} ·{" "}
              {s.cuantos === 0
                ? "todavía sin negocios"
                : `${s.cuantos} ${s.cuantos === 1 ? "negocio" : "negocios"} en Tejido`}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="titulo" className="font-semibold">
          ¿Qué necesita?
        </label>
        <input
          id="titulo"
          name="titulo"
          required
          minLength={5}
          maxLength={120}
          placeholder="Aseo profundo de 12 habitaciones"
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="detalle" className="font-semibold">
          Detalles para cotizar
        </label>
        <textarea
          id="detalle"
          name="detalle"
          required
          minLength={10}
          maxLength={2000}
          rows={5}
          placeholder="Cantidades, medidas, materiales, horario en que pueden trabajar, si necesita factura…"
          className={campo}
          aria-describedby="ayuda-detalle"
        />
        <p id="ayuda-detalle" className="mt-1 text-sm text-gris">
          No ponga datos personales de sus clientes. Los negocios ven el nombre
          de su negocio y lo que escriba aquí.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="para_cuando" className="font-semibold">
            ¿Para cuándo?
          </label>
          <input
            id="para_cuando"
            name="para_cuando"
            maxLength={80}
            placeholder="Antes del 20 de diciembre"
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="municipio" className="font-semibold">
            ¿Dónde?
          </label>
          <select
            id="municipio"
            name="municipio"
            defaultValue="Pereira"
            className={campo}
          >
            <option>Pereira</option>
            <option>Dosquebradas</option>
          </select>
        </div>
      </div>
      <p className="rounded-xl bg-fondo p-4 text-sm text-gris">
        El pedido le llega a máximo 5 negocios del sector, por turnos, y tienen
        24 horas para responder. Cada uno ve solo su propia respuesta. Muestre
        no cobra comisión ni maneja la plata: usted acuerda y paga directo con
        el negocio que escoja.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? "Enviando…" : "Enviar pedido"}
        </button>
        <Aviso estado={estado} />
      </div>
    </form>
  );
}

export function FormularioResponder({ destino }: { destino: number }) {
  const [estado, enviar, enviando] = useActionState<EstadoTejido, FormData>(
    responderPedido.bind(null, destino),
    {
      estado: "inicial",
      mensaje: "",
    },
  );
  const [puede, setPuede] = useState(true);
  if (estado.estado === "listo") return <Aviso estado={estado} />;
  return (
    <form
      action={enviar}
      className="mt-4 grid gap-4 border-t border-slate-200 pt-4"
    >
      <fieldset className="flex flex-wrap gap-3">
        <legend className="sr-only">¿Puede cotizar?</legend>
        <label
          className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold ${puede ? "border-azul bg-blue-50 text-azul" : "border-slate-300"}`}
        >
          <input
            type="radio"
            name="puede"
            value="si"
            checked={puede}
            onChange={() => setPuede(true)}
            className="sr-only"
          />
          Sí, le cotizo
        </label>
        <label
          className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold ${!puede ? "border-azul bg-blue-50 text-azul" : "border-slate-300"}`}
        >
          <input
            type="radio"
            name="puede"
            value="no"
            checked={!puede}
            onChange={() => setPuede(false)}
            className="sr-only"
          />
          Esta vez no puedo
        </label>
      </fieldset>
      <div>
        <label htmlFor={`respuesta-${destino}`} className="font-semibold">
          {puede ? "Su propuesta" : "¿Por qué? (opcional)"}
        </label>
        <textarea
          id={`respuesta-${destino}`}
          name="respuesta"
          rows={puede ? 4 : 2}
          maxLength={2000}
          required={puede}
          placeholder={
            puede
              ? "Qué incluye, cómo lo haría y sus condiciones"
              : "Sin cupo esa semana"
          }
          className={campo}
        />
      </div>
      {puede && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`valor-${destino}`} className="font-semibold">
              Valor total (pesos)
            </label>
            <input
              id={`valor-${destino}`}
              name="valor"
              inputMode="numeric"
              placeholder="850.000"
              className={campo}
            />
          </div>
          <div>
            <label htmlFor={`plazo-${destino}`} className="font-semibold">
              Plazo
            </label>
            <input
              id={`plazo-${destino}`}
              name="plazo"
              maxLength={80}
              placeholder="3 días hábiles"
              className={campo}
            />
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="boton" disabled={enviando}>
          {enviando
            ? "Enviando…"
            : puede
              ? "Enviar cotización"
              : "Avisar que no puedo"}
        </button>
        <Aviso estado={estado} />
      </div>
    </form>
  );
}

export function FormularioResena({
  pedido,
  elegido,
  nombre,
}: {
  pedido: number;
  elegido: string;
  nombre: string;
}) {
  const [estado, enviar, enviando] = useActionState<EstadoTejido, FormData>(
    resenar.bind(null, pedido, elegido),
    {
      estado: "inicial",
      mensaje: "",
    },
  );
  const [estrellas, setEstrellas] = useState(0);
  if (estado.estado === "listo") return <Aviso estado={estado} />;
  return (
    <details className="mt-3 rounded-lg border border-slate-200 bg-white">
      <summary className="cursor-pointer list-none px-3 py-2 text-sm font-semibold text-azul">
        Hice negocio con {nombre}
      </summary>
      <form
        action={enviar}
        className="grid gap-3 border-t border-slate-200 p-3"
      >
        <fieldset>
          <legend className="text-sm font-semibold">¿Cómo le fue?</legend>
          <div className="mt-1 flex gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <label key={i} className="cursor-pointer" title={`${i} de 5`}>
                <input
                  type="radio"
                  name="estrellas"
                  value={i}
                  className="sr-only"
                  onChange={() => setEstrellas(i)}
                  required
                />
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={`size-7 ${i <= estrellas ? "fill-ambar text-ambar" : "fill-slate-200 text-slate-300"}`}
                >
                  <path
                    d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"
                    stroke="currentColor"
                    strokeWidth={1}
                  />
                </svg>
                <span className="sr-only">{i} de 5 estrellas</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label
            htmlFor={`resena-${pedido}-${elegido}`}
            className="text-sm font-semibold"
          >
            Su reseña
          </label>
          <textarea
            id={`resena-${pedido}-${elegido}`}
            name="texto"
            rows={3}
            minLength={10}
            maxLength={1000}
            required
            placeholder="Cumplieron el plazo, buena calidad…"
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            name="publica"
            value="si"
            defaultChecked
            className="mt-0.5 size-4 accent-[#1e3a8a]"
          />
          <span>
            Publicarla en el perfil de {nombre}, con el nombre de mi negocio.
          </span>
        </label>
        <p className="text-xs text-gris">
          Cierra el pedido. Escriba solo lo que vivió: Muestre no edita reseñas
          y oculta las que incumplan las reglas.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="boton !min-h-0 !py-2 text-sm"
            disabled={enviando}
          >
            {enviando ? "Enviando…" : "Enviar reseña"}
          </button>
          <Aviso estado={estado} />
        </div>
      </form>
    </details>
  );
}
