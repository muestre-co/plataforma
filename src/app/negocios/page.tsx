import type { Metadata } from "next";
import Link from "next/link";
import {
  listarNegocios,
  rutaNegocio,
  srcsetFoto,
  urlFoto,
} from "@/lib/negocios";
import { BarraFiltros } from "@/components/directorio/BarraFiltros";
import { MosaicoNegocios } from "@/components/directorio/MosaicoNegocios";
import {
  filtrar,
  horarioEntreSemana,
  leerFiltros,
  nombreMunicipio,
  type TarjetaNegocio,
} from "@/lib/directorio";

export const metadata: Metadata = {
  title: "Negocios de Pereira y Dosquebradas",
  description:
    "Directorio de negocios de Pereira y Dosquebradas que administran su propio perfil: construcción, ferreterías, hoteles, limpieza, contadores y comercio, con horario y contacto.",
  alternates: { canonical: "/negocios" },
};

// Se arma en cada visita: un negocio aprobado aparece aquí de inmediato.
export const dynamic = "force-dynamic";

export default async function Directorio({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filtros = leerFiltros(await searchParams);
  const todos: TarjetaNegocio[] = (await listarNegocios())
    .filter((n) => !n.demo)
    .map((n) => ({
      id: n.id ?? n.slug,
      nombre: n.nombre,
      sector: n.categoria.slug,
      sectorNombre: n.categoria.nombre,
      municipio: n.ciudad.slug,
      lugar: [n.direccion.barrio, nombreMunicipio(n.ciudad.slug)]
        .filter(Boolean)
        .join(", "),
      resumen: n.resumen,
      servicios: n.servicios,
      horarioSemana: horarioEntreSemana(n.horarios),
      verificado: n.verificado,
      prueba: n.prueba,
      enTejido: n.enTejido,
      foto: n.galeria?.[0]
        ? {
            src: urlFoto(n.galeria[0], 600),
            srcSet: srcsetFoto(n.galeria[0]),
            alt: n.galeria[0].texto || `Foto de ${n.nombre}`,
          }
        : undefined,
      ruta: rutaNegocio(n),
    }));
  const negocios = filtrar(todos, { ...filtros, estado: "" });
  // Cuántos hay en cada sector con la búsqueda y el municipio actuales.
  const conteos: Record<string, number> = {};
  for (const n of filtrar(todos, { ...filtros, sector: "", estado: "" }))
    conteos[n.sector] = (conteos[n.sector] ?? 0) + 1;
  // Primero los perfiles reales y verificados; los de prueba al final.
  negocios.sort(
    (a, b) =>
      Number(Boolean(a.prueba)) - Number(Boolean(b.prueba)) ||
      Number(b.verificado) - Number(a.verificado) ||
      a.nombre.localeCompare(b.nombre, "es"),
  );

  return (
    <section className="contenedor py-10">
      <h1 className="text-3xl font-extrabold sm:text-4xl">
        Negocios de Pereira y Dosquebradas
      </h1>
      <p className="mt-2 max-w-2xl text-gris">
        Negocios independientes que administran su propio perfil en Muestre.
        Busque por nombre o por lo que necesita.
      </p>
      {todos.length === 0 ? (
        <div className="mt-8 grid gap-6 rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="sello bg-amber-100 text-tinta">
              Registro abierto
            </p>
            <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
              Sea de los primeros negocios de Pereira en Muestre
            </h2>
            <p className="mt-3 max-w-xl text-gris">
              El directorio se llena con negocios que registran y administran su
              propio perfil. Registrar el suyo es gratis y toma unos minutos:
              entra con su correo, firma la autorización y su perfil queda listo
              para completar.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link href="/reclamar" className="boton text-center">
              Registrar mi negocio gratis
            </Link>
            <Link href="/fundadores" className="enlace-secundario text-center">
              Ver el programa de fundadores
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6">
            <BarraFiltros
              base="/negocios"
              filtros={{ ...filtros, estado: "" }}
              total={negocios.length}
              conteos={conteos}
            />
          </div>
          {negocios.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="font-semibold">
                No encontramos negocios con esos filtros.
              </p>
              <p className="mt-1 text-sm text-gris">
                Pruebe con otra palabra o{" "}
                <Link href="/negocios">vea todos</Link>. ¿Tiene un negocio?{" "}
                <Link href="/reclamar">Regístrelo gratis</Link>.
              </p>
            </div>
          ) : (
            <MosaicoNegocios negocios={negocios} />
          )}
        </>
      )}
    </section>
  );
}
