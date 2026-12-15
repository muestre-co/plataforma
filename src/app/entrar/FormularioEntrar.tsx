"use client";

import { useActionState } from "react";
import { entrar } from "./acciones";
import type { EstadoEntrar } from "./tipos";

const campo =
  "mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base text-tinta focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/30";

export function FormularioEntrar({ siguiente }: { siguiente: string }) {
  const [estado, enviar, enviando] = useActionState<EstadoEntrar, FormData>(entrar, { paso: "correo", correo: "", siguiente });
  const error = estado.error;

  return (
    <form action={enviar} className="space-y-4" key={`${estado.paso}-${error ?? ""}`}>
      <input type="hidden" name="siguiente" value={siguiente} />
      <input type="hidden" name="paso" value={estado.paso} />
      {estado.paso === "correo" ? (
        <>
          <div>
            <label htmlFor="correo" className="font-semibold">
              Su correo
            </label>
            <input
              id="correo"
              name="correo"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              defaultValue={estado.correo}
              className={campo}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "error-entrar" : undefined}
            />
          </div>
          {error && (
            <p id="error-entrar" role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          <button type="submit" className="boton w-full" disabled={enviando}>
            {enviando ? "Enviando…" : "Enviarme un código"}
          </button>
          <p className="text-sm text-gris">Le enviamos un código de 6 dígitos. No necesita contraseña.</p>
        </>
      ) : (
        <>
          <input type="hidden" name="correo" value={estado.correo} />
          <p className="rounded-xl bg-green-50 p-3 text-sm text-tinta">
            Le enviamos un correo a <strong>{estado.correo}</strong> con un código y un enlace: escriba el código aquí o abra el enlace en
            este mismo navegador. Puede tardar un minuto; revise también el correo no deseado.
          </p>
          <div>
            <label htmlFor="codigo" className="font-semibold">
              Código
            </label>
            <input
              id="codigo"
              name="codigo"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={10}
              required
              className={`${campo} text-lg tracking-[0.4em]`}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "error-entrar" : undefined}
            />
          </div>
          {error && (
            <p id="error-entrar" role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          <button type="submit" className="boton w-full" disabled={enviando}>
            {enviando ? "Revisando…" : "Entrar"}
          </button>
          <p className="text-sm text-gris">
            ¿No le llegó? {/* Recarga completa a propósito: vuelve al paso 1 con el formulario limpio. */}
            <a href={`/entrar?siguiente=${encodeURIComponent(siguiente)}`}>Pedir otro código</a>
          </p>
        </>
      )}
    </form>
  );
}
