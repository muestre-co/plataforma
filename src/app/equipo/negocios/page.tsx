import { connection } from "next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { SECTORES, buscarSector } from "@/lib/sectores";
import { celularLegible, personaDelEquipo } from "@/lib/equipo";
import { faltantesPerfil } from "@/lib/negocios";
import type { Horario } from "@/lib/negocios-tipos";

export const metadata: Metadata = { title: "Negocios registrados", robots: { index: false, follow: false } };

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
  plan: string;
  creado: string;
  actualizado: string;
  miembros: { rol: string }[];
};

const fecha = (iso: string) =>
  new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeZone: "America/Bogota" }).format(new Date(iso));

function estado(n: Fila): { texto: string; clase: string } {
  if (n.retirado) return { texto: "Retirado", clase: "bg-slate-100 text-gris" };
  if (!n.autorizado) return { texto: "Sin autorizar", clase: "bg-red-50 text-red-800" };
  const falta = faltantesPerfil({
    resumen: n.resumen ?? "",
    servicios: n.servicios ?? [],
    horarios: n.horarios ?? [],
    telefono: n.telefono ?? undefined,
    direccion: { calle: n.direccion?.calle ?? "" },
  });
  return falta.length === 0
    ? { texto: "Publicado y completo", clase: "bg-green-50 text-verde" }
    : { texto: `Publicado, le falta: ${falta.join(", ")}`, clase: "bg-amber-50 text-tinta" };
}

export default async function NegociosRegistrados({ searchParams }: { searchParams: Promise<{ sector?: string }> }) {
  await connection();
  if (!supabaseConfigurado()) notFound();
  if (!(await usuarioActual())) redirect("/entrar?siguiente=/equipo/negocios");
  if (!(await personaDelEquipo())) notFound();
  const { sector } = await searchParams;
  const filtro = sector && buscarSector(sector) ? sector : "";

  const supabase = (await clienteSupabase())!;
  let consulta = supabase
    .from("negocios")
    .select(
      "id, slug, ciudad_slug, categoria_slug, nombre, resumen, servicios, telefono, horarios, direccion, verificado, autorizado, retirado, demo, plan, creado, actualizado, miembros(rol)",
    )
    .eq("demo", false)
    .order("creado", { ascending: false })
    .limit(500);
  if (filtro) consulta = consulta.eq("categoria_slug", filtro);
  const { data, error } = await consulta;
  if (error) console.error("[equipo] negocios", error.message);
  const negocios = (data ?? []) as Fila[];
  const publicados = negocios.filter((n) => n.autorizado && !n.retirado).length;
  const completos = negocios.filter((n) => estado(n).texto === "Publicado y completo").length;

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <nav aria-label="Ruta" className="text-sm text-gris">
        <Link href="/equipo">Panel del equipo</Link> / Negocios registrados
      </nav>
      <h1 className="mt-3 text-3xl font-extrabold">Negocios registrados</h1>
      <p className="mt-2 text-gris">
        {negocios.length} {negocios.length === 1 ? "negocio" : "negocios"} · {publicados} {publicados === 1 ? "publicado" : "publicados"} · {completos}{" "}
        {completos === 1 ? "completo" : "completos"}
        {filtro ? ` en ${buscarSector(filtro)!.nombre}` : ""}
      </p>

      <form method="get" className="mt-6 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="sector" className="text-sm font-semibold">Sector</label>
          <select id="sector" name="sector" defaultValue={filtro} className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2">
            <option value="">Todos</option>
            {SECTORES.map((s) => (
              <option key={s.slug} value={s.slug}>{s.nombre}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="enlace-secundario">Filtrar</button>
      </form>

      {negocios.length === 0 ? (
        <p className="mt-6 rounded-xl bg-white p-4 text-gris">Todavía no hay negocios{filtro ? " en este sector" : ""}.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Negocios registrados en Muestre</caption>
            <thead className="border-b border-slate-200 bg-fondo text-gris">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Negocio</th>
                <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                <th scope="col" className="px-4 py-3 font-semibold">Teléfono</th>
                <th scope="col" className="px-4 py-3 font-semibold">Plan</th>
                <th scope="col" className="px-4 py-3 font-semibold">Registrado</th>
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
                        {publico ? <Link href={`/${n.ciudad_slug}/${n.categoria_slug}/${n.slug}`}>{n.nombre}</Link> : n.nombre}
                        {n.verificado && <span className="sello ml-2 bg-green-50 text-verde">Verificado</span>}
                      </p>
                      <p className="text-gris">
                        {buscarSector(n.categoria_slug)?.nombre ?? n.categoria_slug} · {n.ciudad_slug === "dosquebradas" ? "Dosquebradas" : "Pereira"}
                        {n.miembros.length === 0 ? " · sin dueño en Muestre" : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-lg px-2 py-1 text-xs font-semibold ${e.clase}`}>{e.texto}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {n.telefono ? <a href={`tel:${n.telefono}`}>{celularLegible(n.telefono)}</a> : <span className="text-gris">—</span>}
                    </td>
                    <td className="px-4 py-3 capitalize">{n.plan}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gris">{fecha(n.creado)}</td>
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
