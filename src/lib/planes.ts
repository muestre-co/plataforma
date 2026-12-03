// Planes aprobados (precios con IVA incluido). Contenido tomado del plan estratégico.
export interface Plan {
  id: "gratis" | "visible" | "crece" | "lider";
  nombre: string;
  mes: number | null;
  anio: number | null;
  paraQuien: string;
  incluye: string[];
  destacado?: boolean;
}

export const PLANES: Plan[] = [
  {
    id: "gratis",
    nombre: "Gratis",
    mes: 0,
    anio: 0,
    paraQuien: "Para todos: es la puerta de entrada",
    incluye: [
      "Perfil reclamado con datos básicos verificados",
      "Horario, mapa y enlaces a sus redes",
      "3 fotos",
      "Botones de llamar y WhatsApp",
      "QR de vitrina",
      "Aparece en Tejido y responde las cotizaciones que le pidan",
    ],
  },
  {
    id: "visible",
    nombre: "Visible",
    mes: 44900,
    anio: 449000,
    paraQuien: "Para el negocio que quiere verse profesional",
    incluye: [
      "Todo lo del plan Gratis",
      "Galería, servicios con precios y preguntas frecuentes",
      "Sin anuncios de competidores en su perfil",
      "En Tejido: pide hasta 3 cotizaciones al mes y ve los beneficios de la red",
      "Informe mensual básico",
    ],
  },
  {
    id: "crece",
    nombre: "Crece",
    mes: 99900,
    anio: 999000,
    paraQuien: "El plan donde está el valor",
    destacado: true,
    incluye: [
      "Todo lo del plan Visible",
      "Gestión de su perfil de Google y demás plataformas",
      "Reseñas pedidas por WhatsApp a todos sus clientes",
      "Borradores de respuesta a reseñas que usted aprueba",
      "Publicaciones mensuales",
      "Medición de cómo lo menciona la IA",
      "En Tejido: cotizaciones sin límite, publica un beneficio y usa el tablero busco y ofrezco",
      "Avisos de pedidos de Tejido por WhatsApp",
    ],
  },
  {
    id: "lider",
    nombre: "Líder",
    mes: 219900,
    anio: 2199000,
    paraQuien: "Para servicios de alto valor y empresas con sedes",
    incluye: [
      "Todo lo del plan Crece",
      "Posición destacada en su categoría y ciudad",
      "Páginas por servicio y por barrio, varias sedes",
      "Sitio web incluido en el plan anual",
      "Revisión trimestral con una persona",
      "En Tejido: beneficios sin límite, compras conjuntas, 2 presentaciones directas al mes y prioridad en los encuentros",
    ],
  },
];

// Programa de permanencia (decisión 74). Solo cuentan meses pagos; pausar no reinicia el contador, cancelar sí.
export const PERMANENCIA = [
  { meses: 3, premio: "Una publicación dedicada a su negocio en las redes de Muestre, con su aprobación." },
  { meses: 6, premio: "Un mes gratis del plan de arriba. En Líder, una sesión de estrategia con Liz o Santi." },
  { meses: 12, premio: "Al renovar, 13 meses por el precio de 12, el informe de su año y el sello «En Muestre desde»." },
  { meses: 24, premio: "Su precio queda congelado mientras siga con nosotros." },
];

export const SITIO_WEB = {
  montajeDesde: 690000,
  montajeHasta: 1190000,
  mes: 44900,
};

export function pesos(valor: number): string {
  return `$${valor.toLocaleString("es-CO")}`;
}
