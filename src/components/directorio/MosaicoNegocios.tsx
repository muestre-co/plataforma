import Link from "next/link";
import type { TarjetaNegocio } from "@/lib/directorio";

const ICONO_LUGAR = (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    className="size-4 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <path d="M10 18s6-5.3 6-10a6 6 0 10-12 0c0 4.7 6 10 6 10z" />
    <circle cx="10" cy="8" r="2" />
  </svg>
);
const ICONO_HORA = (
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
);

// Cuadrícula pareja: todas las tarjetas del mismo alto, la portada del mismo tamaño y los
// datos siempre en el mismo lugar, para comparar negocios de un vistazo.
export function MosaicoNegocios({ negocios }: { negocios: TarjetaNegocio[] }) {
  return (
    <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {negocios.map((n, i) => (
        <li key={n.id}>
          <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-azul/40 hover:shadow-md">
            <div className="relative aspect-[2/1] bg-blue-50 sm:aspect-[16/9]">
              {n.foto ? (
                // eslint-disable-next-line @next/next/no-img-element -- foto ya optimizada por Supabase o Unsplash
                <img
                  src={n.foto.src}
                  srcSet={n.foto.srcSet}
                  sizes="(min-width: 1024px) 380px, (min-width: 640px) 48vw, 95vw"
                  alt={n.foto.alt}
                  width={600}
                  height={338}
                  // Las primeras fotos se ven al abrir: cargan de una (la primera es el LCP).
                  loading={i < 3 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                  decoding="async"
                  className="size-full object-cover"
                />
              ) : (
                <div
                  className="grid size-full place-items-center"
                  aria-hidden="true"
                >
                  <span className="grid size-16 place-items-center rounded-2xl bg-white text-2xl font-extrabold text-azul shadow-sm">
                    {n.nombre.trim().charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              {(n.prueba || n.verificado || n.enTejido) && (
                <span className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  {n.verificado && (
                    <span className="sello bg-white text-verde shadow-sm">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        className="mr-1 inline size-3.5"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Verificado
                    </span>
                  )}
                  {n.enTejido && (
                    <span className="sello bg-white text-azul shadow-sm">
                      En Tejido
                    </span>
                  )}
                  {n.prueba && (
                    <span className="sello bg-amber-100 text-tinta shadow-sm">
                      De prueba
                    </span>
                  )}
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-azul">
                {n.sectorNombre}
              </p>
              <h2 className="mt-1 text-lg font-bold leading-snug">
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
              {n.resumen && (
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gris">
                  {n.resumen}
                </p>
              )}
              {n.servicios.length > 0 && (
                <ul
                  className="mt-3 flex flex-wrap gap-1.5"
                  aria-label="Servicios"
                >
                  {n.servicios.slice(0, 3).map((s) => (
                    <li
                      key={s}
                      className="max-w-full truncate rounded-md bg-fondo px-2 py-1 text-xs text-tinta"
                    >
                      {s.split(":")[0]}
                    </li>
                  ))}
                  {n.servicios.length > 3 && (
                    <li className="px-1 py-1 text-xs text-gris">
                      +{n.servicios.length - 3}
                    </li>
                  )}
                </ul>
              )}

              <div className="mt-auto pt-4">
                <dl className="space-y-1.5 border-t border-slate-100 pt-3 text-sm text-gris">
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">Dónde</dt>
                    {ICONO_LUGAR}
                    <dd className="truncate">{n.lugar}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">Horario</dt>
                    {ICONO_HORA}
                    <dd className="truncate">
                      {n.horarioSemana ?? "Horario sin publicar"}
                    </dd>
                  </div>
                </dl>

                {(n.estado || n.ruta) && (
                  <div className="mt-4 flex items-center justify-between gap-2">
                    {n.estado ? (
                      <span
                        className={`rounded-lg px-2 py-1 text-xs font-semibold ${n.estado.clase}`}
                      >
                        {n.estado.texto}
                      </span>
                    ) : (
                      <span />
                    )}
                    {n.ruta && (
                      <span
                        aria-hidden="true"
                        className="text-sm font-semibold text-azul transition group-hover:translate-x-0.5"
                      >
                        Ver perfil →
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
