import { clienteSupabase } from "@/lib/supabase/servidor";
import {
  cancelarInvitacion,
  invitarPersona,
  quitarPersona,
} from "@/app/panel/personas-acciones";

type Fila = {
  tipo: "miembro" | "invitacion";
  usuario_id: string | null;
  invitacion_id: number | null;
  correo: string | null;
  rol: "dueno" | "empleado";
  desde: string;
};

const AVISOS: Record<string, { texto: string; bien: boolean }> = {
  invitada: {
    texto:
      "Invitación guardada. Pídale a esa persona que entre a muestre.com/entrar con ese mismo correo: la verá en su panel.",
    bien: true,
  },
  cancelada: { texto: "Invitación cancelada.", bien: true },
  quitada: {
    texto: "Listo. Esa persona ya no administra el negocio.",
    bien: true,
  },
  "esa-persona-ya-esta": {
    texto: "Esa persona ya administra el negocio, o es usted.",
    bien: false,
  },
  "correo-no-valido": {
    texto: "Revise el correo: parece mal escrito.",
    bien: false,
  },
  demasiadas: {
    texto:
      "Tiene 10 invitaciones sin aceptar. Cancele alguna antes de invitar a otra persona.",
    bien: false,
  },
  "sin-dueno": {
    texto:
      "El negocio no puede quedar sin dueño. Primero agregue a otro dueño.",
    bien: false,
  },
  "sin-permiso": {
    texto: "Solo el dueño puede invitar o quitar personas.",
    bien: false,
  },
  error: {
    texto: "No pudimos hacer el cambio. Intente de nuevo en unos minutos.",
    bien: false,
  },
};

const ROL = { dueno: "Dueño", empleado: "Empleado" } as const;

// Quién administra el negocio y a quién se invitó. Solo el dueño invita y quita.
export async function Personas({
  negocio,
  esDueno,
  yo,
  aviso,
}: {
  negocio: string;
  esDueno: boolean;
  yo: string;
  aviso?: string;
}) {
  const supabase = (await clienteSupabase())!;
  const { data, error } = await supabase.rpc("equipo_del_negocio", {
    p_negocio: negocio,
  });
  if (error) console.error("[personas]", error.message);
  const filas = (data ?? []) as Fila[];
  const a = aviso ? AVISOS[aviso] : undefined;

  return (
    <div
      id="personas"
      className="mt-6 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6"
    >
      <h2 className="text-xl font-bold">Personas que administran el negocio</h2>
      <p className="mt-1 text-sm text-gris">
        Agregue a un socio o a un empleado para que también pueda editar el
        perfil y responder en Tejido. Entra con su propio correo; nunca comparta
        el suyo.
      </p>

      {a && (
        <p
          role="status"
          className={`mt-4 rounded-xl p-3 text-sm ${a.bien ? "bg-green-50 text-tinta" : "bg-red-50 text-red-800"}`}
        >
          {a.texto}
        </p>
      )}

      <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
        {filas.map((f) => (
          <li
            key={f.usuario_id ?? `i${f.invitacion_id}`}
            className="flex flex-wrap items-center gap-3 p-3 text-sm"
          >
            <span className="min-w-0 flex-1 truncate font-medium">
              {f.correo ?? "Sin correo"}
              {f.usuario_id === yo && (
                <span className="text-gris"> (usted)</span>
              )}
            </span>
            <span className="sello bg-fondo text-tinta">{ROL[f.rol]}</span>
            {f.tipo === "invitacion" && (
              <span className="sello bg-amber-100 text-tinta">
                Invitación sin aceptar
              </span>
            )}
            {esDueno && f.tipo === "invitacion" && f.invitacion_id && (
              <form action={cancelarInvitacion}>
                <input type="hidden" name="negocio" value={negocio} />
                <input
                  type="hidden"
                  name="invitacion"
                  value={f.invitacion_id}
                />
                <button
                  type="submit"
                  className="text-sm font-semibold text-red-700 hover:underline"
                >
                  Cancelar
                </button>
              </form>
            )}
            {esDueno &&
              f.tipo === "miembro" &&
              f.usuario_id &&
              f.usuario_id !== yo && (
                <form action={quitarPersona}>
                  <input type="hidden" name="negocio" value={negocio} />
                  <input type="hidden" name="usuario" value={f.usuario_id} />
                  <button
                    type="submit"
                    className="text-sm font-semibold text-red-700 hover:underline"
                  >
                    Quitar
                  </button>
                </form>
              )}
          </li>
        ))}
      </ul>

      {esDueno ? (
        <form
          action={invitarPersona}
          className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end"
        >
          <input type="hidden" name="negocio" value={negocio} />
          <div>
            <label htmlFor="correo-invitado" className="text-sm font-semibold">
              Correo de la persona
            </label>
            <input
              id="correo-invitado"
              name="correo"
              type="email"
              required
              autoComplete="off"
              placeholder="nombre@correo.com"
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/30"
            />
          </div>
          <div>
            <label htmlFor="rol-invitado" className="text-sm font-semibold">
              Como
            </label>
            <select
              id="rol-invitado"
              name="rol"
              defaultValue="empleado"
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-azul focus:outline-none focus:ring-2 focus:ring-azul/30"
            >
              <option value="empleado">Empleado</option>
              <option value="dueno">Dueño (también invita y quita)</option>
            </select>
          </div>
          <button type="submit" className="boton h-11 py-0 text-sm">
            Invitar
          </button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-gris">
          Solo el dueño puede invitar o quitar personas.
        </p>
      )}
    </div>
  );
}
