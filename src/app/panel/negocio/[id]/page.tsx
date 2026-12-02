import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { FormularioPerfil } from "./FormularioPerfil";

export const metadata: Metadata = { title: "Editar perfil", robots: { index: false, follow: false } };

export default async function EditarNegocio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const usuario = await usuarioActual();
  if (!usuario) redirect(`/entrar?siguiente=/panel/negocio/${id}`);
  const supabase = (await clienteSupabase())!;

  // Solo si la persona es miembro: la consulta pasa por miembros, que la seguridad por fila filtra.
  const { data } = await supabase
    .from("miembros")
    .select("negocios(id, nombre, resumen, servicios, zona_servicio, telefono, whatsapp, verificado, autorizado)")
    .eq("usuario_id", usuario.id)
    .eq("negocio_id", id)
    .maybeSingle();
  const n = (data as unknown as { negocios: { id: string; nombre: string; resumen: string; servicios: string[]; zona_servicio: string[]; telefono: string | null; whatsapp: string | null; verificado: boolean } | null } | null)?.negocios;
  if (!n) notFound();

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/panel" className="text-sm text-gris">← Volver al panel</Link>
      <h1 className="mt-3 text-3xl font-extrabold">{n.nombre}</h1>
      <p className="mt-2 text-gris">
        {n.verificado ? "Perfil verificado." : "El sello Verificado aparece cuando confirmamos el NIT."} El nombre, el NIT y el plan los cambia el equipo de Muestre: escríbanos si hay que corregirlos.
      </p>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <FormularioPerfil perfil={n} />
      </div>
    </section>
  );
}
