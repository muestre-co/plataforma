import { connection } from "next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { buscarSector } from "@/lib/sectores";
import { personaDelEquipo } from "@/lib/equipo";

export const metadata: Metadata = {
  title: "Su panel",
  robots: { index: false, follow: false },
};

const ESTADOS: Record<string, { texto: string; clase: string }> = {
  pendiente: { texto: "En revisión", clase: "bg-amber-100 text-tinta" },
  aprobado: { texto: "Aprobada", clase: "bg-green-100 text-verde" },
  rechazado: { texto: "No aprobada", clase: "bg-red-100 text-red-800" },
  retirado: { texto: "Retirada", clase: "bg-slate-100 text-gris" },
};

type Miembro = {
  rol: string;
  negocios: {
    id: string;
    nombre: string;
    categoria_slug: string;
    verificado: boolean;
    plan: string;
  } | null;
};
type Reclamo = {
  id: number;
  nombre_negocio: string;
  estado: string;
  creado: string;
  nota_revision: string | null;
};

export default async function Panel({
  searchParams,
}: {
  searchParams: Promise<{ solicitud?: string }>;
}) {
  // Siempre en el momento: depende de la sesión de quien entra.
  await connection();
  if (!supabaseConfigurado()) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14">
        <h1 className="text-3xl font-extrabold">Su panel</h1>
        <p className="mt-4 rounded-xl bg-amber-50 p-4">
          El panel se activa el 12 de enero de 2027, con las primeras empresas
          fundadoras.
        </p>
      </section>
    );
  }
  const usuario = await usuarioActual();
  if (!usuario) redirect("/entrar?siguiente=/panel");
  const { solicitud } = await searchParams;
  const supabase = (await clienteSupabase())!;

  const [{ data: miembros }, { data: reclamos }, equipo] = await Promise.all([
    supabase
      .from("miembros")
      .select("rol, negocios(id, nombre, categoria_slug, verificado, plan)")
      .eq("usuario_id", usuario.id),
    supabase
      .from("reclamos")
      .select("id, nombre_negocio, estado, creado, nota_revision")
      .eq("usuario_id", usuario.id)
      .order("creado", { ascending: false }),
    personaDelEquipo(),
  ]);
  const negocios = ((miembros ?? []) as unknown as Miembro[]).filter(
    (m) => m.negocios,
  );
  const solicitudes = ((reclamos ?? []) as Reclamo[]).filter(
    (r) => r.estado !== "aprobado",
  );

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Su panel</h1>
          <p className="mt-1 text-sm text-gris">Entró como {usuario.correo}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {equipo && (
            <Link href="/equipo" className="enlace-secundario">
              Panel del equipo
            </Link>
          )}
          <form action="/salir" method="post">
            <button type="submit" className="enlace-secundario">
              Salir
            </button>
          </form>
        </div>
      </div>

      {solicitud === "lista" && (
        <p role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-tinta">
          Listo. Su negocio ya está en su panel. Complete su perfil para que los
          clientes lo encuentren.
        </p>
      )}

      <h2 className="mt-10 text-2xl font-bold">Sus negocios</h2>
      {negocios.length === 0 ? (
        <p className="mt-3 text-gris">
          Todavía no administra ningún negocio en Muestre.
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {negocios.map(({ negocios: n, rol }) => (
            <li
              key={n!.id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <p className="text-lg font-bold text-azul">{n!.nombre}</p>
              <p className="text-sm text-gris">
                {buscarSector(n!.categoria_slug)?.nombre ?? n!.categoria_slug} ·
                Plan {n!.plan} · {rol === "dueno" ? "Dueño" : "Empleado"}
              </p>
              {n!.verificado && (
                <span className="sello mt-2 bg-green-50 text-verde">
                  Verificado
                </span>
              )}
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href={`/panel/negocio/${n!.id}`}
                  className="enlace-secundario"
                >
                  Editar perfil
                </Link>
                <Link
                  href={`/panel/tejido?negocio=${n!.id}`}
                  className="enlace-secundario"
                >
                  Tejido
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}

      {solicitudes.length > 0 && (
        <>
          <h2 className="mt-10 text-2xl font-bold">Sus solicitudes</h2>
          <ul className="mt-4 space-y-3">
            {solicitudes.map((r) => {
              const e = ESTADOS[r.estado] ?? ESTADOS.pendiente;
              return (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4"
                >
                  <span className="font-semibold">{r.nombre_negocio}</span>
                  <span className={`sello ${e.clase}`}>{e.texto}</span>
                  {r.nota_revision && (
                    <p className="w-full text-sm text-gris">
                      {r.nota_revision}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-6">
        <h2 className="text-xl font-bold">¿Tiene otro negocio?</h2>
        <p className="mt-2 text-gris">
          Regístrelo o reclámelo. Es gratis y queda listo en un minuto.
        </p>
        <Link href="/reclamar" className="boton mt-4">
          Registrar o reclamar un negocio
        </Link>
      </div>
    </section>
  );
}
