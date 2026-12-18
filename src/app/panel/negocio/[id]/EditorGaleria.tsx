"use client";
/* eslint-disable @next/next/no-img-element -- vista previa de fotos propias */

import { useRef, useState } from "react";
import { clienteNavegador } from "@/lib/supabase/navegador";
import { SUPABASE_URL } from "@/lib/supabase/config";
import { guardarGaleria } from "./acciones";

type Foto = { ruta: string; texto?: string; miniatura?: boolean };
const MAXIMO = 8;
const LADO = 1600; // px del lado más largo después de comprimir
const LADO_MINI = 600; // copia pequeña para el celular y el directorio

const url = (ruta: string) =>
  `${SUPABASE_URL}/storage/v1/object/public/galeria/${ruta}`;

// Reduce la foto a 1600 px y la pasa a WebP (unos 200-400 KB): carga rápido en el celular.
// Con lado = 600 se hace la copia pequeña que usan el celular y el directorio.
async function comprimir(archivo: File, lado = LADO): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, lado / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  return new Promise((ok, mal) =>
    lienzo.toBlob(
      (b) => (b ? ok(b) : mal(new Error("sin imagen"))),
      "image/webp",
      0.82,
    ),
  );
}

function idAleatorio() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
}

export function EditorGaleria({
  negocio,
  inicial,
}: {
  negocio: string;
  inicial: Foto[];
}) {
  const [fotos, setFotos] = useState<Foto[]>(inicial);
  const [borradas, setBorradas] = useState<string[]>([]);
  const [estado, setEstado] = useState<{
    tipo: "" | "ok" | "error" | "trabajando";
    texto: string;
  }>({ tipo: "", texto: "" });
  const entrada = useRef<HTMLInputElement>(null);
  const cambios = JSON.stringify(fotos) !== JSON.stringify(inicial);

  async function subir(archivos: FileList | null) {
    if (!archivos?.length) return;
    const espacio = MAXIMO - fotos.length;
    if (espacio <= 0)
      return setEstado({
        tipo: "error",
        texto: `Ya tiene ${MAXIMO} fotos. Quite una para subir otra.`,
      });
    const lista = Array.from(archivos).slice(0, espacio);
    setEstado({
      tipo: "trabajando",
      texto: `Subiendo ${lista.length} ${lista.length === 1 ? "foto" : "fotos"}…`,
    });
    const supabase = clienteNavegador();
    const nuevas: Foto[] = [];
    for (const archivo of lista) {
      if (!archivo.type.startsWith("image/")) continue;
      try {
        const blob = await comprimir(archivo);
        const ruta = `${negocio}/${idAleatorio()}.webp`;
        const { error } = await supabase.storage
          .from("galeria")
          .upload(ruta, blob, {
            contentType: "image/webp",
            cacheControl: "31536000",
          });
        if (error) throw error;
        // Copia de 600 px: si falla, la foto queda sin ella y se usa la grande.
        const mini = await comprimir(archivo, LADO_MINI);
        const { error: errorMini } = await supabase.storage
          .from("galeria")
          .upload(ruta.replace(/\.webp$/, "-600.webp"), mini, {
            contentType: "image/webp",
            cacheControl: "31536000",
          });
        nuevas.push({
          ruta,
          texto: "",
          ...(errorMini ? {} : { miniatura: true }),
        });
      } catch {
        setEstado({
          tipo: "error",
          texto: `No pudimos subir “${archivo.name}”. Pruebe con una foto JPG o PNG.`,
        });
      }
    }
    setFotos((f) => [...f, ...nuevas]);
    if (nuevas.length)
      setEstado({
        tipo: "",
        texto: "Fotos listas. Escriba qué muestra cada una y guarde.",
      });
    if (entrada.current) entrada.current.value = "";
  }

  function quitar(ruta: string) {
    const foto = fotos.find((x) => x.ruta === ruta);
    setFotos((f) => f.filter((x) => x.ruta !== ruta));
    setBorradas((b) => [
      ...b,
      ruta,
      ...(foto?.miniatura ? [ruta.replace(/\.webp$/, "-600.webp")] : []),
    ]);
  }

  function mover(i: number, dir: -1 | 1) {
    setFotos((f) => {
      const copia = [...f];
      const j = i + dir;
      if (j < 0 || j >= copia.length) return f;
      [copia[i], copia[j]] = [copia[j], copia[i]];
      return copia;
    });
  }

  async function guardar() {
    setEstado({ tipo: "trabajando", texto: "Guardando…" });
    const r = await guardarGaleria(negocio, fotos);
    if (r.ok && borradas.length) {
      await clienteNavegador().storage.from("galeria").remove(borradas);
      setBorradas([]);
    }
    setEstado({ tipo: r.ok ? "ok" : "error", texto: r.mensaje });
  }

  return (
    <div className="mt-5">
      {fotos.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {fotos.map((f, i) => (
            <li
              key={f.ruta}
              className="overflow-hidden rounded-xl border border-slate-200"
            >
              <img
                src={url(f.ruta)}
                alt=""
                className="aspect-[4/3] w-full bg-fondo object-cover"
              />
              <div className="p-3">
                <label className="text-sm font-semibold" htmlFor={`texto-${i}`}>
                  ¿Qué muestra esta foto?
                </label>
                <input
                  id={`texto-${i}`}
                  value={f.texto ?? ""}
                  maxLength={120}
                  onChange={(e) =>
                    setFotos((lista) =>
                      lista.map((x) =>
                        x.ruta === f.ruta ? { ...x, texto: e.target.value } : x,
                      ),
                    )
                  }
                  placeholder="Cortinas lavadas para el Hotel Centro"
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="mt-2 flex flex-wrap gap-2 text-sm">
                  <button
                    type="button"
                    onClick={() => mover(i, -1)}
                    disabled={i === 0}
                    className="rounded-lg border border-slate-300 px-2.5 py-1 disabled:opacity-40"
                  >
                    ← Antes
                  </button>
                  <button
                    type="button"
                    onClick={() => mover(i, 1)}
                    disabled={i === fotos.length - 1}
                    className="rounded-lg border border-slate-300 px-2.5 py-1 disabled:opacity-40"
                  >
                    Después →
                  </button>
                  <button
                    type="button"
                    onClick={() => quitar(f.ruta)}
                    className="ml-auto rounded-lg px-2.5 py-1 text-red-700 hover:bg-red-50"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {fotos.length < MAXIMO && (
          <label className="enlace-secundario cursor-pointer">
            <input
              ref={entrada}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              onChange={(e) => subir(e.target.files)}
              disabled={estado.tipo === "trabajando"}
            />
            Subir fotos ({fotos.length} de {MAXIMO})
          </label>
        )}
        <button
          type="button"
          className="boton"
          onClick={guardar}
          disabled={!cambios || estado.tipo === "trabajando"}
        >
          Guardar fotos
        </button>
        {estado.texto && (
          <p
            role="status"
            className={`text-sm ${estado.tipo === "error" ? "text-red-800" : estado.tipo === "ok" ? "text-verde" : "text-gris"}`}
          >
            {estado.texto}
          </p>
        )}
      </div>
    </div>
  );
}
