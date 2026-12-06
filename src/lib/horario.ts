import type { DiaSemana, Horario } from "./negocios-tipos";

// El horario se edita en tres franjas sencillas; se guarda en el formato de schema.org.
export const FRANJAS: { clave: string; nombre: string; dias: DiaSemana[] }[] = [
  { clave: "semana", nombre: "Lunes a viernes", dias: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] },
  { clave: "sabado", nombre: "Sábado", dias: ["Saturday"] },
  { clave: "domingo", nombre: "Domingo", dias: ["Sunday"] },
];

export function franjaDe(horarios: Horario[], dias: DiaSemana[]): Horario | undefined {
  return horarios.find((h) => h.dias.length === dias.length && h.dias.every((d, i) => d === dias[i]));
}

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

// Lee las franjas del formulario. Devuelve el horario o un mensaje de error.
export function leerHorario(datos: FormData): { horarios: Horario[] } | { error: string } {
  const horarios: Horario[] = [];
  for (const f of FRANJAS) {
    if (datos.get(`${f.clave}_abre_check`) !== "si") continue;
    const abre = String(datos.get(`${f.clave}_abre`) ?? "");
    const cierra = String(datos.get(`${f.clave}_cierra`) ?? "");
    if (!HORA.test(abre) || !HORA.test(cierra)) return { error: `Escriba la hora de abrir y de cerrar de ${f.nombre.toLowerCase()}.` };
    if (abre >= cierra) return { error: `En ${f.nombre.toLowerCase()} la hora de cerrar debe ser después de la de abrir.` };
    horarios.push({ dias: f.dias, abre, cierra });
  }
  return { horarios };
}
