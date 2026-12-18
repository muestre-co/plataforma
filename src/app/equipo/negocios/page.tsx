import { connection } from "next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { buscarSector } from "@/lib/sectores";
import { BarraFiltros } from "@/components/directorio/BarraFiltros";
import { MosaicoNegocios } from "@/components/directorio/MosaicoNegocios";
import {
  conFiltros,
  filtrar,
  horarioEntreSemana,
  leerFiltros,
  nombreMunicipio,
  type TarjetaNegocio,
} from "@/lib/directorio";
import { celularLegible, personaDelEquipo } from "@/lib/equipo";
import { faltantesPerfil } from "@/lib/negocios";
import type { Horario } from "@/lib/negocios-tipos";

export const metadata: Metadata = {
  title: "Negocios registrados",
  robots: { index: false, follow: false },
};

type Fila = {
  id: string;
  slug: string;
  ciudad_slug: string;
  categoria_slug: string;
  nombre: string;
  resumen: string;
  servicios: string[];
  telefono: string | null;
  horarios: Horario[] | null;
  direccion: { calle?: string; barrio?: string } | null;
  verificado: boolean;
  autorizado: boolean;
  retirado: boolean;
  demo: boolean;
  prueba: boolean;
  en_tejido: boolean;
  plan: string;
  creado: string;
  actualizado: string;
  miembros: { rol: string }[];
};

const fecha = (iso: string) =>
  new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeZone: "America/Bogota",
  }).format(new Date(iso));

const ESTADOS = [
  { valor: "completo", texto: "Publicado y completo" },
  { valor: "incompleto", texto: "Publicado, incompleto" },
  { valor: "sin-autorizar", texto: "Sin autorizar" },
  { valor: "retirado", texto: "Retirado" },
];

function estado(n: Fila): { texto: string; clase: string; clave: string } {
  if (n.retirado)
    return {
      texto: "Retirado",
      clase: "bg-slate-100 text-gris",
      clave: "retirado",
    };
  if (!n.autorizado)
    return {
      texto: "Sin autorizar",
      clase: "bg-red-50 text-red-800",
      clave: "sin-autorizar",
    };
  const falta = faltantesPerfil({
    resumen: n.resumen ?? "",
    servicios: n.servicios ?? [],
    horarios: n.horarios ?? [],
    telefono: n.telefono ?? undefined,
    direccion: { calle: n.direccion?.calle ?? "" },
  });
  return falta.length === 0
    ? {
        texto: "Publicado y completo",
        clase: "bg-green-50 text-verde",
        clave: "completo",
      }
    : {
        texto: `Le falta: ${falta.join(", ")}`,
        clase: "bg-amber-50 text-tinta",
        clave: "incompleto",
      };
}

export default async function NegociosRegistrados({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  if (!supabaseConfigurado()) notFound();
  if (!(await usuarioActual())) redirect("/entrar?siguiente=/equipo/negocios");
  if (!(await personaDelEquipo())) notFound();
  const parametros = await searchParams;
  const enTabla = parametros.vista === "tabla";
  const filtros = leerFiltros(parametros);
  if (!ESTADOS.some((e) => e.valor === filtros.estado)) filtros.estado = "";

  const supabase = (await clienteSupabase())!;
  const consulta = supabase
    .from("negocios")
    .select(
      "id, slug, ciudad_slug, categoria_slug, nombre, resumen, servicios, telefono, horarios, direccion, verificado, autorizado, retirado, demo, prueba, en_tejido, creado, actualizado, miembros(rol)",
    )
    .eq("demo", false)
    .order("creado", { ascending: false })
    .limit(1000);
  const { data, error } = await consulta;
  if (error) console.error("[equipo] negocios", error.message);
  const { data: privados } = await supabase.rpc("equipo_negocios_privado");
  const planes = new Map(
    ((privados ?? []) as { id: string; plan: string }[]).map((p) => [
      p.id,
      p.plan,
    ]),
  );
  const filas = ((data ?? []) as Fila[]).map((f) => ({
    ...f,
    plan: planes.get(f.id) ?? "gratis",
  }));
  const todos: (TarjetaNegocio & { fila: Fila })[] = filas.map((n) => ({
    fila: n,
    id: n.id,
    nombre: n.nombre,
    sector: n.categoria_slug,
    sectorNombre: buscarSector(n.categoria_slug)?.nombre ?? n.categoria_slug,
    municipio: n.ciudad_slug,
    lugar: [n.direccion?.barrio, nombreMunicipio(n.ciudad_slug)]
      .filter(Boolean)
      .join(", "),
    resumen: n.resumen ?? "",
    servicios: n.servicios ?? [],
    horarioSemana: horarioEntreSemana(n.horarios ?? []),
    telefono: n.telefono ?? undefined,
    verificado: n.verificado,
    prueba: n.prueba,
    enTejido: n.en_tejido,
    ruta:
      n.autorizado && !n.retirado
        ? `/${n.ciudad_slug}/${n.categoria_slug}/${n.slug}`
        : null,
    estado: estado(n),
    creado: n.creado,
  }));
  const lista = filtrar(todos, filtros) as typeof todos;
  const negocios = lista.map((t) => t.fila);
  const publicados = filas.filter((n) => n.autorizado && !n.retirado).length;
  const completos = filas.filter((n) => estado(n).clave === "completo").length;
  const extra: Record<string, string> = enTabla ? { vista: "tabla" } : {};

  return (
    <section className="contenedor py-12">
      <nav aria-label="Ruta" className="text-sm text-gris">
        <Link href="/equipo">Panel del equipo</Link> / Negocios registrados
      </nav>
      <h1 className="mt-3 text-3xl font-extrabold">Negocios registrados</h1>
      <p className="mt-2 text-gris">
        {filas.length} {filas.length === 1 ? "registrado" : "registrados"} ·{" "}
        {publicados} {publicados === 1 ? "publicado" : "publicados"} ·{" "}
        {completos} {completos === 1 ? "completo" : "completos"}
      </p>

      <div className="mt-4 flex justify-end">
        <div
          className="flex rounded-xl border border-slate-300 bg-white p-1 text-sm"
          role="group"
          aria-label="Cómo ver la lista"
        >
          <Link
            href={conFiltros("/equipo/negocios", {
              q: filtros.q,
              sector: filtros.sector,
              municipio: filtros.municipio,
              estado: filtros.estado,
            })}
            aria-current={!enTabla ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 font-semibold no-underline ${!enTabla ? "bg-azul text-white" : "text-gris"}`}
          >
            Tarjetas
          </Link>
          <Link
            href={conFiltros("/equipo/negocios", {
              vista: "tabla",
              q: filtros.q,
              sector: filtros.sector,
              municipio: filtros.municipio,
              estado: filtros.estado,
            })}
            aria-current={enTabla ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 font-semibold no-underline ${enTabla ? "bg-azul text-white" : "text-gris"}`}
          >
            Tabla
          </Link>
        </div>
      </div>
      <div className="mt-2">
        <BarraFiltros
          base="/equipo/negocios"
          filtros={filtros}
          total={negocios.length}
          extra={extra}
          estados={ESTADOS}
        />
      </div>

      {negocios.length === 0 ? (
        <p className="mt-6 rounded-xl bg-white p-4 text-gris">
          No hay negocios con esos filtros.
        </p>
      ) : !enTabla ? (
        <MosaicoNegocios negocios={lista} />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">
              Negocios registrados en Muestre
            </caption>
            <thead className="border-b border-slate-200 bg-fondo text-gris">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Negocio
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Estado
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Teléfono
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Plan
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Registrado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {negocios.map((n) => {
                const e = estado(n);
                const publico = n.autorizado && !n.retirado;
                return (
                  <tr key={n.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-tinta">
                        {publico ? (
                          <Link
                            href={`/${n.ciudad_slug}/${n.categoria_slug}/${n.slug}`}
                          >
                            {n.nombre}
                          </Link>
                        ) : (
                          n.nombre
                        )}
                        {n.verificado && (
                          <span className="sello ml-2 bg-green-50 text-verde">
                            Verificado
                          </span>
                        )}
                      </p>
                      <p className="text-gris">
                        {buscarSector(n.categoria_slug)?.nombre ??
                          n.categoria_slug}{" "}
                        ·{" "}
                        {n.ciudad_slug === "dosquebradas"
                          ? "Dosquebradas"
                          : "Pereira"}
                        {n.miembros.length === 0
                          ? " · sin dueño en Muestre"
                          : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-lg px-2 py-1 text-xs font-semibold ${e.clase}`}
                      >
                        {e.texto}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {n.telefono ? (
                        <a href={`tel:${n.telefono}`}>
                          {celularLegible(n.telefono)}
                        </a>
                      ) : (
                        <span className="text-gris">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 capitalize">{n.plan}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gris">
                      {fecha(n.creado)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
