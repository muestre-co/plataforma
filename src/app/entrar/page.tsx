import { connection } from "next/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { usuarioActual } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { rutaSegura } from "@/lib/rutas";
import { FormularioEntrar } from "./FormularioEntrar";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entre a Muestre para administrar el perfil de su negocio.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/entrar" },
};

export default async function Entrar({ searchParams }: { searchParams: Promise<{ siguiente?: string; error?: string }> }) {
  // Siempre en el momento: depende de la sesión de quien entra.
  await connection();
  const { siguiente: s, error } = await searchParams;
  const siguiente = rutaSegura(s);
  if (await usuarioActual()) redirect(siguiente);

  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-3xl font-extrabold">Entrar a Muestre</h1>
      <p className="mt-3 text-gris">Para administrar el perfil de su negocio y ver sus resultados.</p>
      {!supabaseConfigurado() && (
        <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-tinta">
          El ingreso se activa el 12 de enero de 2027, con las primeras empresas fundadoras.
        </p>
      )}
      {error === "enlace" && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">
          Ese enlace ya no sirve. Pida un código nuevo.
        </p>
      )}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <FormularioEntrar siguiente={siguiente} />
      </div>
    </section>
  );
}
