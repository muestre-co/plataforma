"use client";

import { useRef } from "react";

// Carrusel liviano: desplazamiento nativo con "scroll-snap" (funciona con el dedo y sin
// JavaScript); los botones solo mueven la fila. Sin librerías.
// Sin scroll-smooth en la fila: con snap, el navegador hace un desplazamiento suave al
// cargar y Chrome lo toma como interacción, así que deja de medir el LCP (PageSpeed sin nota).
// El desplazamiento suave de los botones va en scrollBy.
export function Carrusel({
  etiqueta,
  children,
  ancho = "w-[80%] sm:w-[46%] lg:w-[31%]",
}: {
  etiqueta: string;
  children: React.ReactNode[];
  ancho?: string;
}) {
  const fila = useRef<HTMLUListElement>(null);
  const mover = (dir: 1 | -1) => {
    const el = fila.current;
    if (!el) return;
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reducir ? "auto" : "smooth" });
  };
  const boton =
    "grid size-10 place-items-center rounded-full border border-slate-300 bg-white text-tinta shadow-sm transition hover:border-azul hover:text-azul focus-visible:outline focus-visible:outline-3 focus-visible:outline-azul";
  return (
    <div role="region" aria-roledescription="carrusel" aria-label={etiqueta}>
      {children.length > 1 && (
        <div className="mb-3 flex justify-end gap-2">
          <button type="button" onClick={() => mover(-1)} className={boton} aria-label="Anterior">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button type="button" onClick={() => mover(1)} className={boton} aria-label="Siguiente">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      )}
      <ul ref={fila} className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3 [scrollbar-width:thin]">
        {children.map((hijo, i) => (
          <li key={i} className={`shrink-0 snap-start ${ancho}`}>
            {hijo}
          </li>
        ))}
      </ul>
    </div>
  );
}
