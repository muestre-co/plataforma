import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { EditorGaleria } from "./EditorGaleria";
import { FormularioPerfil } from "./FormularioPerfil";
import { Personas } from "./Personas";
import { faltantesPerfil } from "@/lib/negocios";
import type { Horario } from "@/lib/negocios-tipos";

export const metadata: Metadata = {
  title: "Editar perfil",
  robots: { index: false, follow: false },
};

export default async function EditarNegocio({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ personas?: string }>;
}) {
  const { id } = await params;
  const { personas: avisoPersonas } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const usuario = await usuarioActual();
  if (!usuario) redirect(`/entrar?siguiente=/panel/negocio/${id}`);
  const supabase = (await clienteSupabase())!;

  // Solo si la persona es miembro: la consulta pasa por miembros, que la seguridad por fila filtra.
  const { data } = await supabase
    .from("miembros")
    .select(
      "rol, negocios(id, slug, ciudad_slug, categoria_slug, nombre, resumen, servicios, zona_servicio, telefono, whatsapp, horarios, direccion, verificado, autorizado, en_tejido, enlaces, galeria, dueno_nombre, dueno_cargo, dueno_texto)",
    )
    .eq("usuario_id", usuario.id)
    .eq("negocio_id", id)
    .maybeSingle();
  type Fila = {
    id: string;
    slug: string;
    ciudad_slug: string;
    categoria_slug: string;
    nombre: string;
    resumen: string;
    servicios: string[];
    zona_servicio: string[];
    telefono: string | null;
    whatsapp: string | null;
    horarios: Horario[] | null;
    direccion: { calle?: string; barrio?: string; municipio?: string } | null;
    verificado: boolean;
    autorizado: boolean;
    en_tejido: boolean;
    enlaces: string[] | null;
    dueno_nombre: string | null;
    dueno_cargo: string | null;
    dueno_texto: string | null;
    galeria: { ruta?: string; url?: string; texto?: string }[] | null;
  };
  const miembro = data as unknown as {
    rol: string;
    negocios: Fila | null;
  } | null;
  const fila = miembro?.negocios;
  if (!fila) notFound();
  const n = {
    ...fila,
    horarios: fila.horarios ?? [],
    enlaces: fila.enlaces ?? [],
    galeria: fila.galeria ?? [],
  };
  const ruta = `/${n.ciudad_slug}/${n.categoria_slug}/${n.slug}`;
  const falta = faltantesPerfil({
    resumen: n.resumen ?? "",
    servicios: n.servicios ?? [],
    horarios: n.horarios,
    telefono: n.telefono ?? undefined,
    direccion: { calle: n.direccion?.calle ?? "" },
  });

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/panel" className="text-sm text-gris">
        ← Volver al panel
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold">{n.nombre}</h1>
      <p className="mt-2 text-gris">
        {n.verificado
          ? "Perfil verificado."
          : "El sello Verificado aparece cuando confirmamos el NIT."}{" "}
        El nombre, el NIT y el plan los cambia el equipo de Muestre: escríbanos
        si hay que corregirlos.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {n.autorizado && (
          <Link href={ruta} className="enlace-secundario">
            Ver mi perfil público
          </Link>
        )}
        {falta.length === 0 ? (
          <span className="sello bg-green-50 text-verde">
            Perfil completo: puede aparecer en Google
          </span>
        ) : (
          <p className="text-sm text-gris">
            Para que su perfil aparezca en Google le falta: {falta.join(", ")}.
          </p>
        )}
      </div>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <FormularioPerfil perfil={n} />
      </div>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-bold">Fotos de productos y trabajos</h2>
        <p className="mt-1 text-sm text-gris">
          Opcional. Hasta 8 fotos; se ven en un carrusel en su perfil. Suba solo
          fotos propias, sin personas que no hayan dado permiso.
        </p>
        <EditorGaleria
          negocio={n.id}
          inicial={n.galeria.filter(
            (f): f is { ruta: string; texto?: string } =>
              typeof f.ruta === "string",
          )}
        />
      </div>
      <Personas
        negocio={n.id}
        esDueno={miembro?.rol === "dueno"}
        yo={usuario.id}
        aviso={avisoPersonas}
      />
    </section>
  );
}
