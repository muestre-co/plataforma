import Link from "next/link";
import { SECTORES } from "@/lib/sectores";
import { conFiltros, MUNICIPIOS, type Filtros } from "@/lib/directorio";

type Props = {
  base: string;
  filtros: Filtros;
  total: number;
  extra?: Record<string, string>; // otros parámetros que se conservan (p. ej. vista)
  estados?: { valor: string; texto: string }[]; // solo en la vista del equipo
  conteos?: Record<string, number>; // negocios por sector con la búsqueda y el municipio actuales
};

// Barra de búsqueda y filtros. Funciona sin JavaScript: es un formulario GET y los
// sectores son enlaces, así que cada combinación tiene su propia dirección.
export function BarraFiltros({
  base,
  filtros,
  total,
  extra = {},
  estados,
  conteos,
}: Props) {
  const hayFiltros = Boolean(
    filtros.q || filtros.sector || filtros.municipio || filtros.estado,
  );
  const campo =
    "h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-tinta focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/30";
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <form
        method="get"
        action={base}
        role="search"
        aria-label="Buscar negocios"
        className="flex flex-wrap items-center gap-3"
      >
        {Object.entries(extra).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        {filtros.sector && (
          <input type="hidden" name="sector" value={filtros.sector} />
        )}
        <div className="relative min-w-[220px] flex-1">
          <label htmlFor="q" className="sr-only">
            Buscar por nombre o servicio
          </label>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-gris"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <circle cx="9" cy="9" r="6" />
            <path d="M13.5 13.5L17 17" />
          </svg>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={filtros.q}
            placeholder="Buscar por nombre o servicio"
            className={`${campo} w-full pl-10`}
          />
        </div>
        <label htmlFor="municipio" className="sr-only">
          Municipio
        </label>
        <select
          id="municipio"
          name="municipio"
          defaultValue={filtros.municipio}
          className={`${campo} flex-1 sm:flex-none`}
        >
          <option value="">Todos los municipios</option>
          {MUNICIPIOS.map((m) => (
            <option key={m.valor} value={m.valor}>
              {m.texto}
            </option>
          ))}
        </select>
        {estados && (
          <>
            <label htmlFor="estado" className="sr-only">
              Estado
            </label>
            <select
              id="estado"
              name="estado"
              defaultValue={filtros.estado}
              className={campo}
            >
              <option value="">Todos los estados</option>
              {estados.map((e) => (
                <option key={e.valor} value={e.valor}>
                  {e.texto}
                </option>
              ))}
            </select>
          </>
        )}
        <button type="submit" className="boton h-11 py-0 text-sm">
          Buscar
        </button>
      </form>

      <nav
        aria-label="Sectores"
        className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible"
      >
        {[{ slug: "", nombre: "Todos" }, ...SECTORES].map((s) => {
          const activo = filtros.sector === s.slug;
          return (
            <Link
              key={s.slug || "todos"}
              href={conFiltros(base, {
                ...extra,
                q: filtros.q,
                municipio: filtros.municipio,
                estado: filtros.estado,
                sector: s.slug,
              })}
              aria-current={activo ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium no-underline transition ${
                activo
                  ? "border-azul bg-azul text-white"
                  : "border-slate-200 bg-fondo text-tinta hover:border-azul hover:text-azul"
              }`}
            >
              {s.nombre}
              {conteos && (
                <span
                  className={`text-xs tabular-nums ${activo ? "text-blue-100" : "text-gris"}`}
                >
                  {s.slug
                    ? (conteos[s.slug] ?? 0)
                    : Object.values(conteos).reduce((a, b) => a + b, 0)}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm text-gris">
        <p aria-live="polite">
          {total} {total === 1 ? "negocio" : "negocios"}
        </p>
        {hayFiltros && (
          <Link href={conFiltros(base, extra)} className="font-semibold">
            Quitar filtros
          </Link>
        )}
      </div>
    </div>
  );
}
