import * as svgs from "./svgs";

// Inserta uno de los dibujos de línea. La animación (trazo que se dibuja al entrar en
// pantalla y pequeños movimientos) es solo CSS y se apaga con "reducir movimiento".
export function Ilustracion({ nombre, className = "" }: { nombre: keyof typeof svgs; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: svgs[nombre] }} />;
}
