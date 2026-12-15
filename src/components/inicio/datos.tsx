import { SECTORES } from "@/lib/sectores";

// Textos y piezas compartidas entre el inicio, Cómo funciona y Fundadores 2027.
export const pasos = [
  {
    titulo: "Diagnóstico gratis",
    texto: "Le mostramos cómo lo ven hoy en Google, Bing, Apple Maps y los asistentes de IA.",
  },
  {
    titulo: "Usted autoriza, por escrito",
    texto: "Entra con su correo, registra su negocio y firma la autorización en línea, en un minuto. Sin su autorización no tocamos ningún perfil.",
  },
  {
    titulo: "Lo dejamos a la vista",
    texto: "Datos correctos en todas partes, QR en su vitrina y reseñas pedidas a todos sus clientes recientes.",
  },
  {
    titulo: "Le mostramos el resultado",
    texto: "El día 3 de cada mes: tres números y una captura por WhatsApp. Si tiene dudas, responde ese mismo mensaje.",
  },
];

// Íconos de una sola familia: trazo de 1,8 px, 24 × 24.
export const servicios = [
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

export const permanencia = [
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

export const nuncaHacemos = [
  "Tocar su perfil sin su autorización firmada.",
  "Pedirle su contraseña.",
  "Responder reseñas sin que usted apruebe cada respuesta.",
  "Pedir reseñas solo a los clientes contentos, ni ofrecer algo a cambio.",
  "Prometerle clientes, ventas ni el primer lugar en Google.",
  "Cobrarle sin avisarle cinco días antes.",
];

export const preguntas = [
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

export const plataformas = ["Google", "Bing", "Apple Maps", "Asistentes de IA", "Tejido, la red de Muestre"];
export const opcionesSector = SECTORES.map((s) => ({
  slug: s.slug,
  nombre: s.nombre,
}));

export function Icono({ d, className = "size-5" }: { d: string; className?: string }) {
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

export const ICONO_WHATSAPP = "M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12z";
