// Los seis sectores con los que arranca Muestre (decisión 69, 2 de diciembre de 2026).
// Tejido solo funciona si en la red hay negocios que se compran entre sí, por eso cada
// sector dice qué les compra y qué les vende a los otros.

export interface Sector {
  slug: string;
  nombre: string;
  // Título de la página del sector (un solo h1).
  titulo: string;
  resumen: string;
  quienes: string[];
  // Cómo lo busca hoy un cliente: ejemplos, no cifras.
  busquedas: string[];
  queHacemos: string[];
  compra: string[];
  vende: string[];
  preguntas: { pregunta: string; respuesta: string }[];
}

export const SECTORES: Sector[] = [
  {
    slug: "construccion-y-oficios",
    nombre: "Construcción, reparación y oficios",
    titulo: "Contratistas y oficios de Pereira: que lo encuentren cuando lo necesitan",
    resumen:
      "Para contratistas, maestros de obra, electricistas, plomeros, pintores y ventaneros que trabajan por su cuenta en Pereira y Dosquebradas.",
    quienes: ["Contratistas y maestros de obra", "Electricistas", "Plomeros", "Pintores", "Ventaneros y cerrajeros"],
    busquedas: [
      "electricista cerca de mí",
      "quién arregla grietas después del temblor en Pereira",
      "plomero a domicilio en Dosquebradas",
    ],
    queHacemos: [
      "Dejamos su perfil completo y verificado en Google, Apple, Bing y Muestre, con los servicios que hace y la zona que atiende.",
      "Le pedimos reseñas a todos sus clientes recientes por WhatsApp, sin escoger solo a los contentos.",
      "Le mostramos cada mes cuántas personas lo encontraron, lo llamaron o le escribieron.",
    ],
    compra: ["Materiales a ferreterías", "Contador y abogado", "Aseo al terminar la obra"],
    vende: ["Obras y reparaciones a hoteles, oficinas y locales", "Mantenimiento a conjuntos y edificios"],
    preguntas: [
      {
        pregunta: "Trabajo solo y no tengo local. ¿Puedo estar en Muestre?",
        respuesta:
          "Sí. Su perfil muestra la zona que atiende en vez de una dirección, y los clientes lo contactan por llamada o WhatsApp.",
      },
      {
        pregunta: "¿Me consiguen obras?",
        respuesta:
          "No prometemos obras ni ventas. Hacemos que lo encuentren completo y verificado, y en Tejido le llegan pedidos de cotización de otros negocios de la red.",
      },
    ],
  },
  {
    slug: "ferreterias-y-materiales",
    nombre: "Ferreterías y proveedores de materiales",
    titulo: "Ferreterías y depósitos de Pereira: que los contratistas lo encuentren primero",
    resumen:
      "Para ferreterías, depósitos de materiales y distribuidores que les venden a contratistas, hoteles y comercios de Pereira.",
    quienes: ["Ferreterías de barrio", "Depósitos de materiales", "Distribuidores de pintura, eléctricos y plomería"],
    busquedas: [
      "ferretería abierta cerca",
      "depósito de materiales en Pereira con domicilio",
      "dónde venden tejas en Dosquebradas",
    ],
    queHacemos: [
      "Su perfil con horario real, domicilios, productos principales y botones para llamar o escribir.",
      "Un catálogo de lo que vende, para que los contratistas de Tejido le pidan cotización.",
      "El informe del mes con cuántas personas lo buscaron y cuántas le escribieron.",
    ],
    compra: ["Contador y abogado", "Transporte y mantenimiento del local"],
    vende: ["Materiales a contratistas y oficios", "Insumos a hoteles, restaurantes y comercios"],
    preguntas: [
      {
        pregunta: "¿Tengo que publicar mis precios?",
        respuesta:
          "No. Usted decide qué muestra. En Tejido los precios van solo en cada cotización que usted responde, y nunca se comparten con otros proveedores.",
      },
      {
        pregunta: "¿Qué es una compra conjunta?",
        respuesta:
          "Varios negocios de la red juntan un pedido para comprar con más volumen. Cada uno le paga directamente al proveedor: Muestre no maneja la plata.",
      },
    ],
  },
  {
    slug: "hoteles-y-restaurantes",
    nombre: "Hoteles, restaurantes y turismo",
    titulo: "Hoteles y restaurantes de Pereira: que los encuentren viajeros y empresas",
    resumen:
      "Para hoteles pequeños, restaurantes, cafés y operadores de turismo del Eje Cafetero que dependen de que los encuentren en mapas y asistentes de IA.",
    quienes: ["Hoteles y hostales", "Restaurantes y cafés", "Operadores de turismo", "Salones de eventos"],
    busquedas: [
      "hotel cerca del centro de Pereira",
      "restaurante para almuerzo de empresa",
      "dónde hacer un evento para 40 personas en Pereira",
    ],
    queHacemos: [
      "Su perfil con fotos, horario, servicios y ubicación exacta en Google, Apple y Muestre.",
      "Reseñas pedidas a todos sus clientes y borradores de respuesta que usted aprueba uno por uno.",
      "Seguimiento de lo que responden ChatGPT, Gemini y Copilot cuando alguien pregunta por su categoría.",
    ],
    compra: ["Aseo y mantenimiento", "Reparaciones y obras", "Contador y abogado", "Insumos y alimentos"],
    vende: ["Alojamiento y eventos para empresas", "Almuerzos para obras y oficinas"],
    preguntas: [
      {
        pregunta: "Ya estoy en plataformas de reservas. ¿Para qué Muestre?",
        respuesta:
          "Las plataformas de reservas le cobran comisión por cada huésped. Muestre trabaja su perfil propio en Google, Apple y la IA, y en Tejido le llegan empresas que buscan alojamiento o eventos.",
      },
      {
        pregunta: "¿Responden las reseñas por mí?",
        respuesta: "Preparamos el borrador y usted lo aprueba. Nunca respondemos sin su aprobación.",
      },
    ],
  },
  {
    slug: "limpieza-y-mantenimiento",
    nombre: "Limpieza, mantenimiento y seguridad",
    titulo: "Limpieza y mantenimiento en Pereira: que lo encuentren las empresas que lo necesitan",
    resumen:
      "Para empresas de aseo, mantenimiento de edificios, jardinería, fumigación y vigilancia que atienden hogares y negocios de Pereira.",
    quienes: ["Empresas de aseo", "Mantenimiento de edificios y conjuntos", "Fumigación y jardinería", "Vigilancia"],
    busquedas: [
      "empresa de aseo para oficinas en Pereira",
      "limpieza después de obra",
      "mantenimiento de piscinas en Dosquebradas",
    ],
    queHacemos: [
      "Su perfil con los servicios, la zona que cubre y cómo pedir una visita.",
      "Pedidos de cotización de hoteles, oficinas y obras que están en Tejido.",
      "El informe del mes con las personas y empresas que lo buscaron.",
    ],
    compra: ["Insumos de aseo", "Contador y abogado", "Uniformes y dotación"],
    vende: ["Aseo y mantenimiento a hoteles, oficinas, obras y comercios"],
    preguntas: [
      {
        pregunta: "Trabajo sobre todo con empresas. ¿Me sirve?",
        respuesta:
          "Sí. Ese es el fuerte de Tejido: hoteles, oficinas y contratistas de la red piden cotizaciones de aseo y mantenimiento.",
      },
      {
        pregunta: "¿Cuánto tarda en aparecer mi perfil?",
        respuesta:
          "El perfil de Muestre queda listo el mismo día. Google y Apple revisan los cambios por su cuenta y pueden tardar algunos días.",
      },
    ],
  },
  {
    slug: "contadores-y-abogados",
    nombre: "Contadores y abogados",
    titulo: "Contadores y abogados en Pereira: que las empresas lo encuentren verificado",
    resumen:
      "Para oficinas independientes de contabilidad y de derecho que atienden a pequeñas y medianas empresas de Pereira.",
    quienes: ["Contadores públicos", "Revisores fiscales", "Abogados de empresa, laboral y contratos"],
    busquedas: [
      "contador para pequeña empresa en Pereira",
      "abogado laboral para empresas",
      "quién me ayuda con la declaración de renta de mi negocio",
    ],
    queHacemos: [
      "Su perfil con sus datos verificados, las áreas que atiende y cómo pedir una cita.",
      "Solicitudes de cotización de negocios de la red que necesitan contabilidad, impuestos o contratos.",
      "Respeto a las reglas de publicidad de cada profesión: sin promesas de resultados y sin comisión sobre honorarios.",
    ],
    compra: ["Arreglos y mantenimiento de oficina", "Aseo"],
    vende: ["Contabilidad e impuestos a todos los sectores", "Contratos, trámites y asesoría laboral"],
    preguntas: [
      {
        pregunta: "¿Muestre cobra comisión por los clientes que me lleguen?",
        respuesta: "No. Usted paga solo su plan. Muestre no cobra comisión sobre sus honorarios.",
      },
      {
        pregunta: "¿Cómo se verifican mis datos?",
        respuesta:
          "Confirmamos su identidad y su registro antes de mostrar el sello Verificado. Sin esa confirmación el sello no aparece.",
      },
    ],
  },
  {
    slug: "comercio-y-distribucion",
    nombre: "Comercio y distribución",
    titulo: "Comercios de Pereira: que lo encuentren abierto y le compren",
    resumen:
      "Para tiendas, almacenes y distribuidores de Pereira, incluidos los del Centro que se reubicaron o reabrieron después del sismo.",
    quienes: ["Tiendas y almacenes", "Distribuidores", "Comercios del Centro reubicados"],
    busquedas: [
      "almacén de ropa de trabajo en Pereira",
      "distribuidor de desechables para restaurantes",
      "dónde quedó la tienda que estaba en el Centro",
    ],
    queHacemos: [
      "Su perfil con el horario y la dirección al día, y el sello Reubicado si se trasladó.",
      "Un QR de vitrina para que quien pase por el local guarde su contacto y deje su reseña.",
      "El informe del mes con cuántas personas lo encontraron y cuántas le escribieron.",
    ],
    compra: ["Contador y abogado", "Aseo y reparaciones del local", "Transporte"],
    vende: ["Productos e insumos a hoteles, restaurantes y obras"],
    preguntas: [
      {
        pregunta: "Me cambié de local después del sismo. ¿Me ayudan a que me encuentren?",
        respuesta:
          "Sí. Actualizamos su dirección en Google, Apple, Bing y Muestre, y su perfil muestra el sello Reubicado para que sus clientes sepan dónde quedó.",
      },
      {
        pregunta: "¿Puedo vender por WhatsApp desde mi perfil?",
        respuesta:
          "Su perfil tiene el botón de WhatsApp. El asistente que toma pedidos por WhatsApp llega en febrero de 2027 para el plan Crece.",
      },
    ],
  },
];

export function buscarSector(slug: string): Sector | undefined {
  return SECTORES.find((s) => s.slug === slug);
}

export function rutaSector(s: Sector): string {
  return `/sectores/${s.slug}`;
}

// Une una lista en una frase: "Materiales, contador y abogado, aseo".
export function enFrase(items: string[]): string {
  return items.map((t, i) => (i === 0 ? t : t.charAt(0).toLowerCase() + t.slice(1))).join(", ");
}
