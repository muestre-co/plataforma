import { connection } from "next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { clienteSupabase, usuarioActual } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { SECTORES, buscarSector } from "@/lib/sectores";
import { celularLegible } from "@/lib/equipo";
import { cerrarPedido } from "./acciones";
import {
  FormularioPedir,
  FormularioResena,
  FormularioResponder,
} from "./Formularios";

export const metadata: Metadata = {
  title: "Tejido · Su panel",
  robots: { index: false, follow: false },
};

type NegocioPropio = {
  id: string;
  nombre: string;
  plan: string;
  autorizado: boolean;
  retirado: boolean;
  en_tejido: boolean;
  categoria_slug: string;
};
type Perfil = {
  nombre: string;
  slug: string;
  ciudad_slug: string;
  categoria_slug: string;
  verificado: boolean;
  whatsapp: string | null;
  telefono: string | null;
  prueba: boolean;
};
type Destino = {
  id: number;
  negocio_id: string;
  estado: string;
  respuesta: string | null;
  valor: number | null;
  plazo: string | null;
  respondido: string | null;
  negocios: Perfil | null;
};
type Pedido = {
  id: number;
  titulo: string;
  detalle: string;
  sector: string;
  para_cuando: string | null;
  municipio: string;
  estado: string;
  vence: string;
  creado: string;
  elegido_id?: string | null;
};
type PedidoPropio = Pedido & { tejido_destinos: Destino[] };
type Recibido = Omit<Destino, "negocios"> & {
  creado: string;
  tejido_pedidos: (Pedido & { negocios: Perfil | null }) | null;
};

const CUPO: Record<string, number | null> = {
  gratis: 0,
  visible: 3,
  reactivacion: 3,
  crece: null,
  lider: null,
};
const NOMBRE_PLAN: Record<string, string> = {
  gratis: "Gratis",
  visible: "Visible",
  crece: "Crece",
  lider: "Líder",
  reactivacion: "Reactivación",
};

const pesos = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});
const fecha = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Bogota",
});

function faltaPara(vence: string, ahora: number) {
  const ms = new Date(vence).getTime() - ahora;
  if (ms <= 0) return null;
  const h = Math.floor(ms / 3_600_000);
  return h >= 1 ? `${h} h` : `${Math.max(1, Math.round(ms / 60_000))} min`;
}

// Hora de la consulta (la página es dinámica: se calcula en cada visita).
function momentoActual() {
  return Date.now();
}

function rutaPerfil(p: Perfil) {
  return `/${p.ciudad_slug}/${p.categoria_slug}/${p.slug}`;
}

function Sellito({ texto, clase }: { texto: string; clase: string }) {
  return <span className={`sello ${clase}`}>{texto}</span>;
}

export default async function TejidoPanel({
  searchParams,
}: {
  searchParams: Promise<{ negocio?: string; ver?: string; enviado?: string }>;
}) {
  await connection();
  if (!supabaseConfigurado()) redirect("/tejido");
  const usuario = await usuarioActual();
  if (!usuario) redirect("/entrar?siguiente=/panel/tejido");
  const supabase = (await clienteSupabase())!;
  const params = await searchParams;

  const { data: miembros } = await supabase
    .from("miembros")
    .select(
      "negocios(id, nombre, autorizado, retirado, en_tejido, categoria_slug)",
    )
    .eq("usuario_id", usuario.id);
  const propios = (
    (miembros ?? []) as unknown as { negocios: NegocioPropio | null }[]
  )
    .map((m) => m.negocios)
    .filter(Boolean) as NegocioPropio[];
  // El plan ya no se lee de la tabla pública: viene de los datos privados de sus negocios.
  const { data: privados } = await supabase.rpc("mis_negocios_privado");
  const planes = new Map(
    ((privados ?? []) as { id: string; plan: string }[]).map((p) => [
      p.id,
      p.plan,
    ]),
  );
  for (const n of propios) n.plan = planes.get(n.id) ?? "gratis";
  if (propios.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14">
        <Link href="/panel" className="text-sm text-gris">
          ← Volver al panel
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold">Tejido</h1>
        <p className="mt-4 text-gris">
          Para entrar a Tejido primero registre o reclame su negocio. Es gratis
          y queda listo en un minuto.
        </p>
        <Link href="/reclamar" className="boton mt-6">
          Registrar mi negocio
        </Link>
      </section>
    );
  }
  const negocio = propios.find((n) => n.id === params.negocio) ?? propios[0];
  const ahora = momentoActual();

  const [
    { data: recibidosData },
    { data: pedidosData },
    { data: usados },
    { data: red },
    { data: misResenas },
  ] = await Promise.all([
    supabase
      .from("tejido_destinos")
      .select(
        "id, estado, respuesta, valor, plazo, respondido, creado, tejido_pedidos(id, titulo, detalle, sector, para_cuando, municipio, estado, vence, creado, negocios!tejido_pedidos_negocio_id_fkey(nombre, slug, ciudad_slug, categoria_slug, verificado, whatsapp, telefono, prueba))",
      )
      .eq("negocio_id", negocio.id)
      .order("creado", { ascending: false })
      .limit(50),
    supabase
      .from("tejido_pedidos")
      .select(
        "id, titulo, detalle, sector, para_cuando, municipio, estado, vence, creado, elegido_id, tejido_destinos(id, negocio_id, estado, respuesta, valor, plazo, respondido, negocios(nombre, slug, ciudad_slug, categoria_slug, verificado, whatsapp, telefono, prueba))",
      )
      .eq("negocio_id", negocio.id)
      .order("creado", { ascending: false })
      .limit(30),
    supabase.rpc("tejido_pedidos_mes", { p_negocio: negocio.id }),
    supabase
      .from("negocios")
      .select("id, categoria_slug")
      .eq("en_tejido", true),
    supabase
      .from("resenas")
      .select("pedido_id, negocio_id, estrellas")
      .eq("autor_id", negocio.id),
  ]);
  const resenaDe = new Map(
    (
      (misResenas ?? []) as {
        pedido_id: number;
        negocio_id: string;
        estrellas: number;
      }[]
    ).map((r) => [r.pedido_id, r]),
  );
  const recibidos = (recibidosData ?? []) as unknown as Recibido[];
  const pedidos = (pedidosData ?? []) as unknown as PedidoPropio[];
  const porResponder = recibidos.filter(
    (r) =>
      r.estado === "pendiente" &&
      r.tejido_pedidos?.estado === "abierto" &&
      faltaPara(r.tejido_pedidos.vence, ahora),
  );
  const cupo = CUPO[negocio.plan] ?? null;
  const restantes =
    cupo === null ? null : Math.max(0, cupo - Number(usados ?? 0));
  const enRed = (
    (red ?? []) as { id: string; categoria_slug: string }[]
  ).filter((n) => n.id !== negocio.id);
  const sectores = SECTORES.map((s) => ({
    slug: s.slug,
    nombre: s.nombre,
    cuantos: enRed.filter((n) => n.categoria_slug === s.slug).length,
  }));

  const activo = negocio.autorizado && !negocio.retirado;
  const puedePedir =
    activo && negocio.en_tejido && cupo !== 0 && restantes !== 0;
  const ver =
    params.ver === "pedir" ||
    params.ver === "pedidos" ||
    params.ver === "recibidos"
      ? params.ver
      : porResponder.length > 0
        ? "recibidos"
        : "pedidos";
  const enlace = (v: string) => `/panel/tejido?negocio=${negocio.id}&ver=${v}`;
  const pestanas = [
    { clave: "recibidos", texto: "Le piden", cuenta: porResponder.length },
    {
      clave: "pedidos",
      texto: "Sus pedidos",
      cuenta: pedidos.filter(
        (p) => p.estado === "abierto" && faltaPara(p.vence, ahora),
      ).length,
    },
    { clave: "pedir", texto: "Pedir cotización", cuenta: 0 },
  ];

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <Link href="/panel" className="text-sm text-gris">
        ← Volver al panel
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="sello bg-blue-50 text-azul">
            Tejido, la red de Muestre
          </p>
          <h1 className="mt-2 text-3xl font-extrabold">{negocio.nombre}</h1>
        </div>
        {propios.length > 1 && (
          <nav aria-label="Sus negocios" className="flex flex-wrap gap-2">
            {propios.map((n) => (
              <Link
                key={n.id}
                href={`/panel/tejido?negocio=${n.id}`}
                aria-current={n.id === negocio.id ? "page" : undefined}
                className={`rounded-full border px-3 py-1.5 text-sm no-underline ${n.id === negocio.id ? "border-azul bg-azul text-white" : "border-slate-300 text-tinta"}`}
              >
                {n.nombre}
              </Link>
            ))}
          </nav>
        )}
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-gris">En Tejido</dt>
          <dd className="mt-1 font-bold">
            {!activo
              ? "Retirado de Muestre"
              : negocio.en_tejido
                ? "Sí, le llegan pedidos"
                : "No aparece"}
          </dd>
          {activo && !negocio.en_tejido && (
            <Link
              href={`/panel/negocio/${negocio.id}`}
              className="mt-1 inline-block text-sm"
            >
              Activarlo en su perfil
            </Link>
          )}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-gris">
            Plan {NOMBRE_PLAN[negocio.plan] ?? negocio.plan}
          </dt>
          <dd className="mt-1 font-bold">
            {cupo === 0
              ? "Responde cotizaciones"
              : cupo === null
                ? "Pedidos sin límite"
                : `Le quedan ${restantes} de ${cupo} pedidos este mes`}
          </dd>
          {cupo === 0 && (
            <Link href="/planes" className="mt-1 inline-block text-sm">
              Con Visible pide hasta 3 al mes
            </Link>
          )}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-gris">Negocios en la red</dt>
          <dd className="mt-1 font-bold">
            {enRed.length} en {sectores.filter((s) => s.cuantos > 0).length}{" "}
            sectores
          </dd>
          <Link href="/negocios" className="mt-1 inline-block text-sm">
            Ver el directorio
          </Link>
        </div>
      </dl>

      {params.enviado && (
        <p role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-tinta">
          Pedido enviado. Los negocios tienen 24 horas para responder; las
          respuestas le aparecen aquí.
        </p>
      )}

      <nav
        aria-label="Secciones de Tejido"
        className="mt-8 flex gap-1 overflow-x-auto border-b border-slate-200"
      >
        {pestanas.map((p) => (
          <Link
            key={p.clave}
            href={enlace(p.clave)}
            aria-current={ver === p.clave ? "page" : undefined}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold no-underline ${ver === p.clave ? "border-azul text-azul" : "border-transparent text-gris hover:text-tinta"}`}
          >
            {p.texto}
            {p.cuenta > 0 && (
              <span className="rounded-full bg-ambar px-2 py-0.5 text-xs text-tinta">
                {p.cuenta}
              </span>
            )}
          </Link>
        ))}
      </nav>

      {ver === "recibidos" && (
        <div className="mt-6">
          {recibidos.length === 0 ? (
            <p className="rounded-2xl bg-white p-6 text-gris">
              {negocio.en_tejido
                ? "Todavía no le han llegado pedidos. Se reparten por turnos entre los negocios de su sector: cuando sea su turno, le aparecen aquí."
                : "Active Tejido en su perfil para que le lleguen pedidos de cotización de otros negocios."}
            </p>
          ) : (
            <ul className="space-y-4">
              {recibidos.map((r) => {
                const p = r.tejido_pedidos;
                if (!p) return null;
                const falta = faltaPara(p.vence, ahora);
                const abierto =
                  r.estado === "pendiente" && p.estado === "abierto" && falta;
                const estado =
                  r.estado === "respondido"
                    ? { texto: "Respondido", clase: "bg-green-50 text-verde" }
                    : r.estado === "no_puede"
                      ? { texto: "No pudo", clase: "bg-slate-100 text-gris" }
                      : abierto
                        ? {
                            texto: `Responda en ${falta}`,
                            clase: "bg-amber-100 text-tinta",
                          }
                        : { texto: "Venció", clase: "bg-slate-100 text-gris" };
                return (
                  <li
                    key={r.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm text-gris">
                          {p.negocios ? (
                            <Link href={rutaPerfil(p.negocios)}>
                              {p.negocios.nombre}
                            </Link>
                          ) : (
                            "Un negocio de Tejido"
                          )}
                          {p.negocios?.verificado && " · Verificado"} ·{" "}
                          {fecha.format(new Date(p.creado))}
                        </p>
                        <h2 className="mt-1 text-lg font-bold">{p.titulo}</h2>
                      </div>
                      <Sellito {...estado} />
                    </div>
                    <p className="mt-2 whitespace-pre-line text-tinta">
                      {p.detalle}
                    </p>
                    <p className="mt-2 text-sm text-gris">
                      {[p.para_cuando && `Para: ${p.para_cuando}`, p.municipio]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {abierto ? (
                      <FormularioResponder destino={r.id} />
                    ) : (
                      r.respuesta && (
                        <div className="mt-4 rounded-xl bg-fondo p-4 text-sm">
                          <p className="font-semibold">Su respuesta</p>
                          <p className="mt-1 whitespace-pre-line">
                            {r.respuesta}
                          </p>
                          {(r.valor !== null || r.plazo) && (
                            <p className="mt-1 text-gris">
                              {[
                                r.valor !== null && pesos.format(r.valor),
                                r.plazo,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {ver === "pedidos" && (
        <div className="mt-6">
          {pedidos.length === 0 ? (
            <div className="rounded-2xl bg-white p-6">
              <p className="text-gris">Todavía no ha pedido cotizaciones.</p>
              {puedePedir && (
                <Link href={enlace("pedir")} className="boton mt-4">
                  Pedir mi primera cotización
                </Link>
              )}
            </div>
          ) : (
            <ul className="space-y-5">
              {pedidos.map((p) => {
                const falta = faltaPara(p.vence, ahora);
                const abierto = p.estado === "abierto" && falta;
                const respondidos = p.tejido_destinos.filter(
                  (d) => d.estado === "respondido",
                );
                const orden = {
                  respondido: 0,
                  pendiente: 1,
                  no_puede: 2,
                } as Record<string, number>;
                const destinos = [...p.tejido_destinos].sort(
                  (a, b) => (orden[a.estado] ?? 3) - (orden[b.estado] ?? 3),
                );
                return (
                  <li
                    key={p.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm text-gris">
                          {buscarSector(p.sector)?.nombre ?? p.sector} ·{" "}
                          {fecha.format(new Date(p.creado))}
                        </p>
                        <h2 className="mt-1 text-lg font-bold">{p.titulo}</h2>
                      </div>
                      <Sellito
                        texto={
                          abierto
                            ? `Abierto · cierra en ${falta}`
                            : p.estado === "cerrado"
                              ? "Cerrado"
                              : "Terminó el plazo"
                        }
                        clase={
                          abierto
                            ? "bg-amber-100 text-tinta"
                            : "bg-slate-100 text-gris"
                        }
                      />
                    </div>
                    <p className="mt-2 text-sm text-gris">
                      Le llegó a {p.tejido_destinos.length}{" "}
                      {p.tejido_destinos.length === 1 ? "negocio" : "negocios"}{" "}
                      · {respondidos.length}{" "}
                      {respondidos.length === 1 ? "respondió" : "respondieron"}
                    </p>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {destinos.map((d) => {
                        const n = d.negocios;
                        const contacto = n?.whatsapp ?? n?.telefono;
                        return (
                          <li
                            key={d.id}
                            className={`rounded-xl border p-4 ${d.estado === "respondido" ? "border-azul/30 bg-blue-50/40" : "border-slate-200"}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold">
                                {n ? (
                                  <Link href={rutaPerfil(n)}>{n.nombre}</Link>
                                ) : (
                                  "Negocio de Tejido"
                                )}
                              </p>
                              {n?.prueba && (
                                <span className="sello bg-amber-100 text-tinta">
                                  De prueba
                                </span>
                              )}
                            </div>
                            {d.estado === "respondido" ? (
                              <>
                                {d.valor !== null && (
                                  <p className="mt-2 text-xl font-extrabold text-azul">
                                    {pesos.format(d.valor)}
                                  </p>
                                )}
                                {d.plazo && (
                                  <p className="text-sm text-gris">
                                    Plazo: {d.plazo}
                                  </p>
                                )}
                                <p className="mt-2 whitespace-pre-line text-sm">
                                  {d.respuesta}
                                </p>
                                {(() => {
                                  const hecha = resenaDe.get(p.id);
                                  if (hecha?.negocio_id === d.negocio_id)
                                    return (
                                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-verde">
                                        Hizo negocio ·{" "}
                                        {"★".repeat(hecha.estrellas)}
                                      </p>
                                    );
                                  if (hecha) return null;
                                  return (
                                    <FormularioResena
                                      pedido={p.id}
                                      elegido={d.negocio_id}
                                      nombre={n?.nombre ?? "este negocio"}
                                    />
                                  );
                                })()}
                                {n?.whatsapp ? (
                                  <a
                                    href={`https://wa.me/${n.whatsapp.replace("+", "")}?text=${encodeURIComponent(`Hola, vi su cotización en Tejido de Muestre para "${p.titulo}".`)}`}
                                    className="boton mt-3 !min-h-0 !px-4 !py-2 text-sm"
                                  >
                                    Escribir por WhatsApp
                                  </a>
                                ) : contacto ? (
                                  <p className="mt-3 text-sm">
                                    Llamar: {celularLegible(contacto)}
                                  </p>
                                ) : (
                                  n && (
                                    <Link
                                      href={rutaPerfil(n)}
                                      className="mt-3 inline-block text-sm"
                                    >
                                      Ver su perfil y contacto
                                    </Link>
                                  )
                                )}
                              </>
                            ) : d.estado === "no_puede" ? (
                              <p className="mt-2 text-sm text-gris">
                                Esta vez no puede
                                {d.respuesta ? `: ${d.respuesta}` : "."}
                              </p>
                            ) : (
                              <p className="mt-2 text-sm text-gris">
                                {abierto
                                  ? "Todavía no responde."
                                  : "No respondió a tiempo."}
                              </p>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    {p.estado === "abierto" && falta && (
                      <form action={cerrarPedido} className="mt-4">
                        <input type="hidden" name="pedido" value={p.id} />
                        <input
                          type="hidden"
                          name="negocio"
                          value={negocio.id}
                        />
                        <button type="submit" className="enlace-secundario">
                          Ya escogí, cerrar el pedido
                        </button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-6 text-sm text-gris">
            Muestre no cobra comisión ni maneja la plata: usted acuerda y paga
            directo con el negocio que escoja.
          </p>
        </div>
      )}

      {ver === "pedir" && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold">Pedir una cotización</h2>
          {!activo ? (
            <p className="mt-3 text-gris">
              Podrá pedir cotizaciones cuando su negocio esté activo en Muestre.
            </p>
          ) : !negocio.en_tejido ? (
            <p className="mt-3 text-gris">
              Primero{" "}
              <Link href={`/panel/negocio/${negocio.id}`}>
                active Tejido en su perfil
              </Link>
              .
            </p>
          ) : cupo === 0 ? (
            <p className="mt-3 text-gris">
              Con el plan Gratis responde las cotizaciones que le pidan. Para
              pedirlas necesita el plan Visible (hasta 3 al mes) o Crece (sin
              límite). <Link href="/planes">Ver planes</Link>
            </p>
          ) : restantes === 0 ? (
            <p className="mt-3 text-gris">
              Ya usó sus {cupo} pedidos de este mes. El cupo se renueva el
              primer día del mes; con Crece no tiene límite.
            </p>
          ) : (
            <div className="mt-4">
              <FormularioPedir negocio={negocio.id} sectores={sectores} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
