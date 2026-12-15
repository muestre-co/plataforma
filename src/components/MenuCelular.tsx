"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

// Menú del celular y la tableta: un botón ☰ que abre la lista completa debajo del
// encabezado. Se cierra al escoger una página, con Escape o al tocar fuera.
export function MenuCelular({ enlaces }: { enlaces: { ruta: string; texto: string }[] }) {
  const [abierto, setAbierto] = useState(false);
  const [rutaAbierta, setRutaAbierta] = useState<string | null>(null);
  const ruta = usePathname();
  const id = useId();
  const caja = useRef<HTMLDivElement>(null);

  // Si la página cambió desde que se abrió, el menú se muestra cerrado.
  const visible = abierto && rutaAbierta === ruta;

  useEffect(() => {
    if (!visible) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    const fuera = (e: PointerEvent) => {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("keydown", tecla);
    document.addEventListener("pointerdown", fuera);
    return () => {
      document.removeEventListener("keydown", tecla);
      document.removeEventListener("pointerdown", fuera);
    };
  }, [visible]);

  return (
    <div ref={caja} className="lg:hidden">
      <button
        type="button"
        aria-expanded={visible}
        aria-controls={id}
        onClick={() => {
          setRutaAbierta(ruta);
          setAbierto((v) => !(v && rutaAbierta === ruta));
        }}
        className="grid size-11 place-items-center rounded-xl border border-slate-300 text-tinta hover:border-azul hover:text-azul"
      >
        <span className="sr-only">{visible ? "Cerrar menú" : "Abrir menú"}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          {visible ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {visible && (
        <nav id={id} aria-label="Menú" className="absolute inset-x-0 top-full z-40 border-b border-slate-200 bg-white shadow-lg">
          <ul className="contenedor divide-y divide-slate-100 py-2">
            {enlaces.map((m) => (
              <li key={m.ruta}>
                <Link
                  href={m.ruta}
                  onClick={() => setAbierto(false)}
                  aria-current={ruta === m.ruta ? "page" : undefined}
                  className={`flex min-h-12 items-center justify-between text-base font-semibold no-underline ${ruta === m.ruta ? "text-azul" : "text-tinta"}`}
                >
                  {m.texto}
                  <span aria-hidden="true" className="text-gris">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
