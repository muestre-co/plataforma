import { connection } from "next/server";
import type { Metadata } from "next";
import { SECTORES } from "@/lib/sectores";
import { clienteSupabase } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { FormularioReclamo } from "./FormularioReclamo";

export const metadata: Metadata = {
  title: "Registrar o reclamar su negocio",
  robots: { index: false, follow: false },
};

const pasos = [
  "Llene estos datos y autorice a Muestre.",
  "Su negocio queda en su panel de inmediato, listo para completar.",
  "Complete horario, fotos y servicios, y su perfil se publica.",
];

export default async function Reclamar({
  searchParams,
}: {
  searchParams: Promise<{ negocio?: string }>;
}) {
  // Siempre en el momento: depende de la sesión de quien entra.
  await connection();
  const { negocio: idNegocio } = await searchParams;
  let negocio: { id: string; nombre: string; sector: string } | undefined;
  if (idNegocio && /^[0-9a-f-]{36}$/.test(idNegocio)) {
    const supabase = await clienteSupabase();
    const { data } = (await supabase
      ?.from("negocios")
      .select("id, nombre, categoria_slug")
      .eq("id", idNegocio)
      .maybeSingle()) ?? {
      data: null,
    };
    if (data)
      negocio = {
        id: data.id,
        nombre: data.nombre,
        sector: data.categoria_slug,
      };
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-extrabold">
        {negocio
          ? `Reclamar ${negocio.nombre}`
          : "Registre o reclame su negocio"}
      </h1>
      <p className="mt-3 text-gris">
        Es gratis. Solo el dueño o quien administra el negocio puede pedirlo.
      </p>
      <ol className="mt-6 grid gap-3 sm:grid-cols-3">
        {pasos.map((p, i) => (
          <li key={p} className="rounded-xl bg-white p-4 text-sm">
            <span className="font-semibold text-azul">Paso {i + 1}.</span> {p}
          </li>
        ))}
      </ol>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        {supabaseConfigurado() ? (
          <FormularioReclamo
            sectores={SECTORES.map((s) => ({ slug: s.slug, nombre: s.nombre }))}
            negocio={negocio}
          />
        ) : (
          <p className="text-gris">
            Los registros se abren el 12 de enero de 2027. Mientras tanto, pida
            su diagnóstico gratuito en la página principal.
          </p>
        )}
      </div>
    </section>
  );
}
