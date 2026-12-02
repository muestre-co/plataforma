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
      "5 empresas sugeridas de su cadena en Tejido",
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
      "Catálogo de lo que vende y compra en Tejido",
      "Mensajes con otras empresas de la red",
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
      "Proveedores y clientes sugeridos sin límite en Tejido",
      "Pedidos de Tejido por WhatsApp y asistente con IA",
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
      "Prioridad en los pedidos de Tejido y sello de proveedor destacado",
    ],
  },
];

export const SITIO_WEB = {
  montajeDesde: 690000,
  montajeHasta: 1190000,
  mes: 44900,
};

export function pesos(valor: number): string {
  return `$${valor.toLocaleString("es-CO")}`;
}
