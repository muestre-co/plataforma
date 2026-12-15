import { connection } from "next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { buscarSector } from "@/lib/sectores";
import { celularLegible, ESTADOS_SOLICITUD, personaDelEquipo } from "@/lib/equipo";
import { RevisarReclamo } from "./RevisarReclamo";
import { cambiarEstadoSolicitud } from "./acciones";

export const metadata: Metadata = { title: "Equipo", robots: { index: false, follow: false } };

type Reclamo = {
  id: number;
  negocio_id: string | null;
  nombre_negocio: string;
  sector: string;
  nit: string | null;
  municipio: string;
  direccion: string | null;
  telefono: string;
  relacion: string;
  correo: string | null;
  estado: string;
  nota_revision: string | null;
  creado: string;
  revisado: string | null;
};
type Solicitud = {
  id: number;
  negocio: string;
  sector: string;
  contacto: string;
  whatsapp: string;
  municipio: string | null;
  estado: string;
  creado: string;
};

const fecha = (iso: string) =>
  new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota" }).format(new Date(iso));
const sector = (slug: string) => buscarSector(slug)?.nombre ?? slug;

export default async function Equipo() {
  // Siempre en el momento: depende de la sesión y de los reclamos de hoy.
  await connection();
  if (!supabaseConfigurado()) notFound();
  if (!(await usuarioActual())) redirect("/entrar?siguiente=/equipo");
  const persona = await personaDelEquipo();
  // Quien no es del equipo ve la misma página que una dirección que no existe.
  if (!persona) notFound();
  const supabase = (await clienteSupabase())!;

  const campos =
    "id, negocio_id, nombre_negocio, sector, nit, municipio, direccion, telefono, relacion, correo, estado, nota_revision, creado, revisado";
  const [{ data: pendientes }, { data: revisados }, { data: solicitudes }] = await Promise.all([
    supabase.from("reclamos").select(campos).eq("estado", "pendiente").order("creado", { ascending: true }),
    supabase.from("reclamos").select(campos).neq("estado", "pendiente").order("revisado", { ascending: false }).limit(15),
    supabase
      .from("solicitudes_diagnostico")
      .select("id, negocio, sector, contacto, whatsapp, municipio, estado, creado")
      .in("estado", ["nueva", "contactada"])
      .order("creado", { ascending: true })
      .limit(50),
  ]);
  const lista = (pendientes ?? []) as Reclamo[];
  const hechos = (revisados ?? []) as Reclamo[];
  const diagnosticos = (solicitudes ?? []) as Solicitud[];

  return (
    <section className="contenedor py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Panel del equipo</h1>
          <p className="mt-1 text-sm text-gris">Hola, {persona.nombre}. Lo que espera revisión, del más antiguo al más reciente.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/equipo/negocios" className="enlace-secundario">
            Negocios registrados
          </Link>
          <Link href="/panel" className="enlace-secundario">
            Mi panel
          </Link>
        </div>
      </div>

      <h2 className="mt-10 text-2xl font-bold">
        Reclamos por revisar <span className="text-gris">({lista.length})</span>
      </h2>
      <p className="mt-2 text-sm text-gris">
        Regla 1: antes de aprobar, llame al celular del negocio y confirme que quien lo pide es el dueño o lo administra.
      </p>
      {lista.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white p-4 text-gris">No hay reclamos pendientes.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {lista.map((r) => (
            <li key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-bold text-azul">{r.nombre_negocio}</p>
                  <p className="text-sm text-gris">
                    {sector(r.sector)} · {r.municipio}
                    {r.direccion ? ` · ${r.direccion}` : ""}
                  </p>
                </div>
                <span className="sello bg-amber-100 text-tinta">{r.negocio_id ? "Reclama un perfil existente" : "Negocio nuevo"}</span>
              </div>
              <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                <div>
                  <dt className="inline font-semibold">Celular del negocio: </dt>
                  <dd className="inline">
                    <a href={`tel:${r.telefono}`}>{celularLegible(r.telefono)}</a>
                  </dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Quien pide: </dt>
                  <dd className="inline">
                    {r.relacion === "dueno" ? "Dueño" : "Administrador"}
                    {r.correo ? ` · ${r.correo}` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="inline font-semibold">NIT: </dt>
                  <dd className="inline">{r.nit ?? "No lo dio"}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Pedido: </dt>
                  <dd className="inline">{fecha(r.creado)}</dd>
                </div>
              </dl>
              <RevisarReclamo id={r.id} />
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-12 text-2xl font-bold">
        Solicitudes de diagnóstico <span className="text-gris">({diagnosticos.length})</span>
      </h2>
      {diagnosticos.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white p-4 text-gris">No hay solicitudes nuevas ni por terminar.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {diagnosticos.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4">
              <div>
                <p className="font-semibold">{s.negocio}</p>
                <p className="text-sm text-gris">
                  {s.contacto} · <a href={`https://wa.me/${s.whatsapp.replace("+", "")}`}>{celularLegible(s.whatsapp)}</a> ·{" "}
                  {sector(s.sector)}
                  {s.municipio ? ` · ${s.municipio}` : ""} · {fecha(s.creado)}
                </p>
              </div>
              <form action={cambiarEstadoSolicitud.bind(null, s.id)} className="flex items-center gap-2">
                <label htmlFor={`estado-${s.id}`} className="sr-only">
                  Estado
                </label>
                <select
                  id={`estado-${s.id}`}
                  name="estado"
                  defaultValue={s.estado}
                  className="rounded-lg border border-slate-300 px-2 py-2 text-sm"
                >
                  {ESTADOS_SOLICITUD.map((e) => (
                    <option key={e.valor} value={e.valor}>
                      {e.texto}
                    </option>
                  ))}
                </select>
                <button type="submit" className="enlace-secundario">
                  Guardar
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      {hechos.length > 0 && (
        <>
          <h2 className="mt-12 text-2xl font-bold">Revisados hace poco</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {hechos.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3">
                <span className="font-semibold">{r.nombre_negocio}</span>
                <span className="text-gris">
                  {r.estado === "aprobado" ? "Aprobado" : r.estado === "rechazado" ? "Rechazado" : "Retirado"}
                  {r.revisado ? ` · ${fecha(r.revisado)}` : ""}
                  {r.nota_revision ? ` · ${r.nota_revision}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
