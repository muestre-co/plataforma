import Link from "next/link";
import type { TarjetaNegocio } from "@/lib/directorio";

// Mosaico tipo Pinterest: columnas de CSS, cada tarjeta con su propia altura.
export function MosaicoNegocios({ negocios }: { negocios: TarjetaNegocio[] }) {
  return (
    <ul className="mt-6 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5">
      {negocios.map((n) => (
        <li key={n.id} className="break-inside-avoid">
          <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-azul/40 hover:shadow-lg">
            {n.foto && (
              // eslint-disable-next-line @next/next/no-img-element -- foto ya optimizada por Supabase o Unsplash
              <img
                src={n.foto.src}
                alt={n.foto.alt}
                width={600}
                height={338}
                loading="lazy"
                decoding="async"
                className="-mx-5 -mt-5 mb-4 aspect-video w-[calc(100%+2.5rem)] max-w-none bg-fondo object-cover"
              />
            )}
            <div className="flex items-start justify-between gap-3">
              <span
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-lg font-extrabold text-azul"
                aria-hidden="true"
              >
                {n.nombre.trim().charAt(0).toUpperCase()}
              </span>
              <span className="flex flex-wrap justify-end gap-1.5">
                {n.prueba && <span className="sello bg-amber-100 text-tinta">De prueba</span>}
                {n.enTejido && <span className="sello bg-blue-50 text-azul">En Tejido</span>}
                {n.verificado && (
                  <span className="sello bg-green-50 text-verde">
                    <svg aria-hidden="true" viewBox="0 0 20 20" className="mr-1 inline size-3.5" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Verificado
                  </span>
                )}
              </span>
            </div>
            <h2 className="mt-3 text-lg font-bold leading-snug">
              {n.ruta ? (
                <Link
                  href={n.ruta}
                  className="text-tinta no-underline after:absolute after:inset-0 after:rounded-2xl after:content-[''] group-hover:text-azul"
                >
                  {n.nombre}
                </Link>
              ) : (
                <span className="text-tinta">{n.nombre}</span>
              )}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-azul">{n.sectorNombre}</p>
            {n.resumen && <p className="mt-3 text-sm leading-relaxed text-gris">{n.resumen}</p>}
            {n.servicios.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Servicios">
                {n.servicios.slice(0, 4).map((s) => (
                  <li key={s} className="rounded-md bg-fondo px-2 py-1 text-xs text-tinta">
                    {s}
                  </li>
                ))}
                {n.servicios.length > 4 && <li className="px-1 py-1 text-xs text-gris">+{n.servicios.length - 4} más</li>}
              </ul>
            )}
            <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-sm text-gris">
              <div className="flex items-center gap-2">
                <dt className="sr-only">Dónde</dt>
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M10 18s6-5.3 6-10a6 6 0 10-12 0c0 4.7 6 10 6 10z" />
                  <circle cx="10" cy="8" r="2" />
                </svg>
                <dd>{n.lugar}</dd>
              </div>
              {n.horarioSemana && (
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Horario</dt>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="size-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  >
                    <circle cx="10" cy="10" r="7" />
                    <path d="M10 6v4l2.5 2" />
                  </svg>
                  <dd>{n.horarioSemana}</dd>
                </div>
              )}
            </dl>
            {(n.estado || n.ruta) && (
              <div className="mt-4 flex items-center justify-between gap-2">
                {n.estado ? (
                  <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${n.estado.clase}`}>{n.estado.texto}</span>
                ) : (
                  <span />
                )}
                {n.ruta && (
                  <span aria-hidden="true" className="text-sm font-semibold text-azul transition group-hover:translate-x-0.5">
                    Ver perfil →
                  </span>
                )}
              </div>
            )}
          </article>
        </li>
      ))}
    </ul>
  );
}
