import type { Metadata } from "next";
import Link from "next/link";
import { SITIO } from "@/lib/sitio";
import { SECTORES, rutaSector } from "@/lib/sectores";
import { PLANES, SITIO_WEB, pesos } from "@/lib/planes";
import { JsonLd } from "@/components/JsonLd";
import { schemaPreguntasLista } from "@/lib/schema";
import { FormularioDiagnostico } from "@/components/FormularioDiagnostico";
import { Ilustracion } from "@/components/ilustraciones/Ilustracion";
import { ActivarAnimaciones } from "@/components/ilustraciones/ActivarAnimaciones";

export const metadata: Metadata = {
  title: { absolute: `${SITIO.titulo} | Negocios de Pereira` },
  alternates: { canonical: "/" },
};

const pasos = [
  {
    titulo: "Diagnóstico gratis",
    texto: "Le mostramos cómo lo ven hoy en Google, Bing, Apple Maps y los asistentes de IA.",
  },
  {
    titulo: "Usted autoriza, por escrito",
    texto: "Confirmamos que el negocio es suyo llamando a su número y revisando el NIT. Sin su autorización no tocamos ningún perfil.",
  },
  {
    titulo: "Lo dejamos a la vista",
    texto: "Datos correctos en todas partes, QR en su vitrina y reseñas pedidas a todos sus clientes recientes.",
  },
  {
    titulo: "Le mostramos el resultado",
    texto: "El día 3 de cada mes: tres números y una captura por WhatsApp. Después, Liz o Santi lo llaman.",
  },
];

// Íconos de una sola familia: trazo de 1,8 px, 24 × 24.
const servicios = [
  {
    titulo: "Su perfil, igual en todas partes",
    texto: "Nos dice el cambio una vez y lo actualizamos en Google, Bing y Apple Maps.",
    icono: "M4 6h16M4 12h16M4 18h10 M18 16l2 2 3-3",
  },
  {
    titulo: "Lo que la IA lee de usted",
    texto: "Mejoramos esa información y cada mes le mostramos si los asistentes lo nombran.",
    icono: "M12 3v3M12 18v3M3 12h3M18 12h3 M7.8 7.8l-2-2M16.2 7.8l2-2M7.8 16.2l-2 2M16.2 16.2l2 2 M12 9a3 3 0 100 6 3 3 0 000-6z",
  },
  {
    titulo: "Reseñas, como manda Google",
    texto: "Se piden a todos los clientes recientes, sin regalos. Las respuestas las aprueba usted, una por una.",
    icono: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z",
  },
  {
    titulo: "QR para su vitrina",
    texto: "Lo escanean y lo llaman, le escriben o lo guardan en sus contactos.",
    icono: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2",
  },
  {
    titulo: "Calendario de obligaciones",
    texto: "Le recordamos la renovación de la matrícula y otras fechas que no se pueden pasar.",
    icono: "M5 5h14v15H5z M5 9h14 M9 3v4M15 3v4 M9 14l2 2 4-4",
  },
  {
    titulo: "Sello Verificado",
    texto: "Se gana confirmando que usted es el dueño. Está en todos los planes y nunca se vende.",
    icono: "M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z M9 12l2 2 4-4",
  },
];

const permanencia = [
  {
    cuando: "3 meses",
    que: "Una publicación dedicada a su negocio en las redes de Muestre.",
  },
  { cuando: "6 meses", que: "Un mes gratis del plan de arriba." },
  {
    cuando: "1 año",
    que: "13 meses por 12 al renovar, su informe «un año en números» y el sello «En Muestre desde».",
  },
  {
    cuando: "2 años",
    que: "Su precio queda congelado mientras siga con nosotros.",
  },
];

const nuncaHacemos = [
  "Tocar su perfil sin su autorización firmada.",
  "Pedirle su contraseña.",
  "Responder reseñas sin que usted apruebe cada respuesta.",
  "Pedir reseñas solo a los clientes contentos, ni ofrecer algo a cambio.",
  "Prometerle clientes, ventas ni el primer lugar en Google.",
  "Cobrarle sin avisarle cinco días antes.",
];

const preguntas = [
  {
    pregunta: "¿Me garantizan más clientes?",
    respuesta:
      "No. Nadie honesto puede garantizarlo. Lo que sí hacemos es que lo encuentren con información correcta, y cada mes le mostramos lo que pasó.",
  },
  {
    pregunta: "¿Tengo que darles mi contraseña?",
    respuesta: "Nunca. Usted nos invita como administradores desde su propio perfil y nos puede quitar el acceso cuando quiera.",
  },
  {
    pregunta: "¿Quién es el dueño de mis perfiles?",
    respuesta: "Usted. Solo los administramos con su autorización firmada y, si se va, le entregamos el control completo.",
  },
  {
    pregunta: "¿Cómo llega mi negocio a Muestre?",
    respuesta:
      "Solo si usted, o quien lo administra, lo registra y autoriza. No copiamos datos de otros directorios. Si quiere retirarlo, se lo quitamos con un mensaje.",
  },
  {
    pregunta: "¿Para qué negocios es Muestre?",
    respuesta:
      "Para negocios independientes de Pereira y Dosquebradas: construcción y oficios, ferreterías, hoteles y restaurantes, limpieza y mantenimiento, contadores y abogados, y comercio.",
  },
  {
    pregunta: "¿Y si quiero cancelar?",
    respuesta: "Cancela con un mensaje, sin multa ni trucos. También puede pausar de uno a tres meses.",
  },
];

const plataformas = ["Google", "Bing", "Apple Maps", "Asistentes de IA", "Tejido, la red de Muestre"];
const opcionesSector = SECTORES.map((s) => ({
  slug: s.slug,
  nombre: s.nombre,
}));

function Icono({ d, className = "size-5" }: { d: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

const ICONO_WHATSAPP = "M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12z";

export default function Inicio() {
  return (
    <>
      <ActivarAnimaciones />
      <JsonLd datos={schemaPreguntasLista(preguntas)} />

      {/* 1. Portada */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-gris">
            <span aria-hidden="true" className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-verde/50 motion-reduce:animate-none [animation-iteration-count:3]" />
              <span className="relative inline-flex size-2 rounded-full bg-verde" />
            </span>
            Pereira y Dosquebradas · Cupos de Fundadores 2027 abiertos
          </p>
          <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Que a su negocio lo encuentren, le crean y le compren.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-gris">
            Ponemos su negocio a la vista en Google, Bing, Apple Maps y los asistentes de IA, con datos correctos y verificados. Usted
            atiende; nosotros hacemos el trabajo y el día 3 de cada mes le mostramos qué pasó.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="#diagnostico" className="boton px-6 text-base">
              <Icono d={ICONO_WHATSAPP} />
              Pedir mi diagnóstico gratis
            </Link>
            <Link href="/reclamar" className="font-semibold">
              o registre su negocio gratis
            </Link>
          </div>
          <p className="mt-6 text-sm text-gris">
            Sin tarjeta. Nunca le pedimos su contraseña. Usted sigue siendo el dueño de sus perfiles.
          </p>
        </div>

        <Ilustracion nombre="tienda" className="mx-auto w-full max-w-[600px]" />
      </section>

      {/* 2. Dónde lo ponemos */}
      <section aria-label="Dónde lo ponemos" className="border-y border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-5 text-sm">
          <p className="font-semibold text-tinta">Donde lo buscan, ahí lo ponemos:</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-2 text-gris">
            {plataformas.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Cómo funciona */}
      <section id="como-funciona" className="mx-auto grid max-w-6xl scroll-mt-20 gap-12 px-4 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">Empieza con una pregunta: ¿qué dice la IA de su negocio?</h2>
          <p className="mt-4 max-w-lg text-lg text-gris">
            Les preguntamos a los asistentes de IA y a los mapas por su negocio y le contamos por WhatsApp qué está bien, qué está mal y qué
            falta. Gratis y sin compromiso.
          </p>
          <Ilustracion nombre="cafe" className="mt-10 max-w-[420px]" />
        </div>
        <div className="self-center">
          <ol className="border-t border-slate-200">
            {pasos.map((p, i) => (
              <li key={p.titulo} className="grid grid-cols-[3.5rem_1fr] gap-2 border-b border-slate-200 py-7">
                <span aria-hidden="true" className="font-titulo text-2xl font-extrabold text-azul/80">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-xl font-bold text-tinta">{p.titulo}</h3>
                  <p className="mt-1.5 text-gris">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          <div
            suppressHydrationWarning
            className="informe mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:ml-14"
          >
            <p className="text-xs font-semibold text-verde">Así se ve su informe del día 3 · por WhatsApp</p>
            <dl className="mt-3 space-y-2.5 text-sm">
              {[
                { que: "Lo vieron", ancho: "w-[86%]" },
                { que: "Le escribieron", ancho: "w-[52%]" },
                { que: "Pidieron cómo llegar", ancho: "w-[34%]" },
              ].map((m) => (
                <div key={m.que}>
                  <dt className="text-gris">{m.que}</dt>
                  <dd className="mt-1 h-2 rounded-full bg-slate-100">
                    <span className={`barra block h-2 rounded-full bg-azul ${m.ancho}`} />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-gris">Ejemplo. Cada negocio recibe sus propias cifras, con una captura.</p>
          </div>
        </div>
      </section>

      {/* 4. Lo que hacemos */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 lg:grid-cols-[1fr_2fr] lg:py-28">
          <div>
            <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">Lo que hacemos por usted, mes a mes</h2>
            <Ilustracion nombre="vitrinaQr" className="mt-10 max-w-[360px]" />
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {servicios.map((s) => (
              <li key={s.titulo} className="flex gap-4 border-t border-slate-200 py-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-azul">
                  <Icono d={s.icono} />
                </span>
                <div>
                  <h3 className="font-semibold text-tinta">{s.titulo}</h3>
                  <p className="mt-1 text-gris">{s.texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Tejido */}
      <section className="bg-azul text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <p className="text-sm font-semibold text-amber-300">Tejido, la red de Muestre</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-[2.6rem]">
              El hotel necesita mantenimiento. El contratista necesita contador. Los dos están en Pereira.
            </h2>
            <p className="mt-5 text-lg text-blue-100">
              Pida lo que necesita y reciba cotizaciones de negocios verificados de la ciudad. Tejido los conecta; el negocio lo cierran
              ustedes, sin comisión.
            </p>
            <ul className="mt-6 space-y-2 text-blue-100">
              {[
                "El orden en Tejido no se compra.",
                "Muestre no maneja la plata de nadie.",
                "Solo negocios verificados, con su autorización.",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span aria-hidden="true" className="text-amber-300">
                    —
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/tejido" className="boton">
                Conocer Tejido
              </Link>
              <Link
                href="/negocios"
                className="inline-flex min-h-12 items-center rounded-xl border border-white/30 px-5 font-semibold text-white no-underline hover:bg-white/10"
              >
                Ver negocios en Muestre
              </Link>
            </div>
          </div>
          <div>
            <div className="rounded-3xl bg-white/[0.06] p-2 ring-1 ring-white/10">
              <Ilustracion nombre="hotel" className="mx-auto max-w-[420px] opacity-90" />
            </div>
            <div
              suppressHydrationWarning
              className="chat relative -mt-10 ml-auto max-w-md rounded-3xl bg-slate-100 p-5 text-sm text-tinta shadow-2xl shadow-black/20"
            >
              <p className="mensaje text-center text-xs font-semibold text-gris">Ejemplo de conversación</p>
              <p className="mensaje mt-3 ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-green-100 px-4 py-3">
                Hola. Somos un hotel en el centro. Necesitamos mantenimiento de aires acondicionados para 14 habitaciones esta semana.
              </p>
              <p className="mensaje mt-3 max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-4 py-3">
                Listo. Se lo enviamos a los técnicos verificados de Tejido que atienden el centro. Le llegan las cotizaciones aquí mismo.
              </p>
              <div className="mensaje mt-3 max-w-[70%] rounded-2xl bg-white px-4 py-3">
                <p className="font-semibold">Cotización de un negocio verificado</p>
                <p className="mt-1 flex items-center gap-2 text-gris">
                  <span className="inline-block h-2 w-14 rounded bg-slate-200" aria-hidden="true" />
                  <span className="sr-only">Valor y fecha de entrega</span>·<span className="sello bg-green-50 text-verde">Verificado</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Planes */}
      <section id="planes" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Planes claros, sin letra pequeña</h2>
            <p className="mt-3 max-w-xl text-gris">
              Precios con IVA incluido. Pagando el año, son 12 meses por el precio de 10. Puede pausar de uno a tres meses o cancelar cuando
              quiera.
            </p>
          </div>
          <Link href="/planes" className="font-semibold">
            Comparar todo lo que incluye
          </Link>
        </div>
        <ul className="mt-10 grid overflow-hidden rounded-3xl border border-slate-200 bg-white sm:grid-cols-2 lg:grid-cols-4">
          {PLANES.map((p) => (
            <li
              key={p.id}
              className={`relative flex flex-col p-7 ${p.destacado ? "bg-blue-50 ring-2 ring-inset ring-azul" : "border-slate-200 [&:not(:first-child)]:border-t sm:[&:nth-child(2)]:border-t-0 lg:border-t-0 lg:[&:not(:first-child)]:border-l"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-tinta">{p.nombre}</h3>
                {p.destacado && <span className="sello bg-white text-azul">El de los fundadores</span>}
              </div>
              <p className="mt-4 font-titulo text-3xl font-extrabold text-tinta">
                {p.anio ? pesos(p.anio) : "$0"}
                {p.anio ? <span className="text-base font-semibold text-gris"> /año</span> : null}
              </p>
              <p className="mt-1 text-sm text-gris">{p.mes ? `o ${pesos(p.mes)} al mes` : "Para empezar a aparecer."}</p>
              <ul className="mt-5 space-y-2 text-sm text-tinta">
                {p.incluye.slice(0, 4).map((i) => (
                  <li key={i} className="flex gap-2">
                    <Icono d="M5 12l4 4 10-10" className="mt-0.5 size-4 shrink-0 text-verde" />
                    {i}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-7">
                <Link
                  href={p.id === "gratis" ? "/reclamar" : "#diagnostico"}
                  className={`flex min-h-12 items-center justify-center rounded-xl font-semibold no-underline ${p.destacado ? "bg-azul text-white hover:bg-tinta" : "border border-slate-300 text-azul hover:border-azul"}`}
                >
                  {p.id === "gratis" ? "Empezar gratis" : `Elegir ${p.nombre}`}
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-gris">
          ¿Necesita página web? Desde {pesos(SITIO_WEB.montajeDesde)} hasta {pesos(SITIO_WEB.montajeHasta)}, más {pesos(SITIO_WEB.mes)} al
          mes de mantenimiento.
        </p>
      </section>

      {/* 7. Beneficios por permanencia */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-[1fr_1.6fr] lg:py-28">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Entre más tiempo, más le damos</h2>
            <p className="mt-3 text-gris">En todos los planes pagos. Se regala tiempo, nunca se juega con el precio.</p>
            <Ilustracion nombre="escalera" className="mt-8 max-w-[300px]" />
          </div>
          <ol className="grid gap-6 sm:grid-cols-2">
            {permanencia.map((b, i) => (
              <li key={b.cuando} className={`border-t-4 pt-4 ${i === permanencia.length - 1 ? "border-verde" : "border-azul"}`}>
                <h3 className={`text-xl font-bold ${i === permanencia.length - 1 ? "text-verde" : ""}`}>{b.cuando}</h3>
                <p className="mt-1.5 text-gris">{b.que}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 8. Fundadores y diagnóstico */}
      <section
        id="fundadores"
        className="mx-auto grid max-w-6xl scroll-mt-20 items-start gap-12 px-4 py-20 lg:grid-cols-[1fr_1.15fr] lg:py-28"
      >
        <div>
          <p className="text-sm font-semibold text-amber-800">Fundadores 2027 · 60 cupos en tres grupos de 20</p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight text-tinta sm:text-[2.6rem]">
            Buscamos 60 negocios de Pereira y Dosquebradas para empezar juntos.
          </h2>
          <p className="mt-4 text-lg text-gris">Negocios de varios sectores que se compran entre sí:</p>
          <ul id="sectores" className="mt-4 flex scroll-mt-20 flex-wrap gap-2">
            {SECTORES.map((s) => (
              <li key={s.slug}>
                <Link
                  href={rutaSector(s)}
                  className="inline-block rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-tinta no-underline hover:border-azul hover:text-azul"
                >
                  {s.nombre}
                </Link>
              </li>
            ))}
          </ul>
          <dl className="mt-8 grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-3">
            <dt className="font-bold text-azul">3 meses</dt>
            <dd className="text-gris">del plan Crece, becados.</dd>
            <dt className="font-bold text-azul">15 meses</dt>
            <dd className="text-gris">después, por $999.000. Le avisamos cinco días antes del primer cobro.</dd>
            <dt className="font-bold text-azul">Grupos</dt>
            <dd className="text-gris">12 de enero, 2 de febrero y 23 de febrero de 2027.</dd>
          </dl>
          <Ilustracion nombre="equipo" className="mt-10 max-w-[420px]" />
        </div>
        <div id="diagnostico" className="scroll-mt-20 lg:sticky lg:top-24">
          <h2 className="text-2xl font-bold text-tinta">Empiece por el diagnóstico gratis</h2>
          <p className="mt-2 text-sm text-gris">Le escribe una persona: Liz o Santi.</p>
          <div className="mt-5 [&_form]:shadow-xl [&_form]:shadow-slate-900/5">
            <FormularioDiagnostico sectores={opcionesSector} />
          </div>
        </div>
      </section>

      {/* 9. Para cámaras y programas */}
      <section id="camaras" className="scroll-mt-20 bg-tinta text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:py-24">
          <div>
            <div className="max-w-[260px] rounded-2xl bg-white/[0.04] p-2 ring-1 ring-white/10">
              <Ilustracion nombre="tablero" />
            </div>
            <h2 className="mt-8 text-3xl font-extrabold text-white">Para cámaras de comercio y programas de apoyo</h2>
            <p className="mt-3 text-lg text-slate-300">
              Con el plan Reactivación, su entidad lleva negocios a internet y recibe indicadores que puede reportar.
            </p>
            <Link
              href="#diagnostico"
              className="mt-7 inline-flex min-h-12 items-center rounded-xl border border-white/30 px-5 font-semibold text-white no-underline hover:bg-white/10"
            >
              Pedir una reunión
            </Link>
          </div>
          <dl className="grid overflow-hidden rounded-2xl border border-white/10 sm:grid-cols-2">
            {[
              ["Perfiles verificados", "por sector y barrio"],
              ["Llamadas y mensajes", "que recibieron los negocios"],
              ["Cotizaciones en Tejido", "entre negocios de la región"],
              ["Informe mensual", "listo para su reporte"],
            ].map(([t, d]) => (
              <div
                key={t}
                className="border-white/10 p-6 [&:nth-child(n+2)]:border-t sm:[&:nth-child(2)]:border-t-0 sm:[&:nth-child(even)]:border-l"
              >
                <dt className="font-semibold text-white">{t}</dt>
                <dd className="mt-1 text-sm text-slate-400">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 10. Lo que nunca hacemos y preguntas */}
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-20 lg:grid-cols-[1fr_1.4fr] lg:py-28">
        <div>
          <Ilustracion nombre="pensando" className="max-w-[180px]" />
          <h2 className="mt-6 text-2xl font-extrabold">Lo que nunca hacemos</h2>
          <ul className="mt-5 space-y-3">
            {nuncaHacemos.map((n) => (
              <li key={n} className="flex gap-3 text-tinta">
                <Icono d="M6 6l12 12M18 6L6 18" className="mt-0.5 size-5 shrink-0 text-red-700" />
                {n}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-3xl font-extrabold">Preguntas frecuentes</h2>
          <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            {preguntas.map((q) => (
              <details key={q.pregunta} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold text-tinta [&::-webkit-details-marker]:hidden">
                  {q.pregunta}
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-50 text-azul transition-transform duration-200 group-open:rotate-45"
                  >
                    <Icono d="M12 5v14M5 12h14" className="size-4" />
                  </span>
                </summary>
                <p className="pb-5 text-gris">{q.respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Botón fijo en celular */}
      <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur sm:hidden">
        <Link href="#diagnostico" className="boton w-full">
          <Icono d={ICONO_WHATSAPP} />
          Pedir mi diagnóstico gratis
        </Link>
      </div>
    </>
  );
}
