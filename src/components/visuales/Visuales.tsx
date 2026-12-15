// Visuales tecnológicos de Muestre: SVG en el HTML (sin imágenes ni librerías), decorativos
// (aria-hidden) y animados con CSS (ver "Visuales tecnológicos" en globals.css):
//   .capa (parallax con el scroll) · .traza (líneas que se dibujan con el scroll, con pathLength=1)
//   .entra (tarjetas que llegan con el scroll) · bucles que solo corren en pantalla (.activo).
// Los paquetes que viajan por las líneas usan <animateMotion> (SVG nativo); el script de
// animaciones los pausa fuera de pantalla. Sin nombres ni logos de marcas: solo texto.

const AZUL = "#1E3A8A";
const AZUL_CLARO = "#3B82F6";
const CIELO = "#DBEAFE";
const AMBAR = "#F59E0B";
const VERDE = "#15803D";
const TINTA = "#0F172A";
const LINEA = "#E2E8F0";

function Marco({ children, className = "", vista }: { children: React.ReactNode; className?: string; vista: string }) {
  return (
    // suppressHydrationWarning: el script de animaciones le agrega la clase .activo.
    <div className={`vis ${className}`} aria-hidden="true" suppressHydrationWarning>
      <svg viewBox={vista} fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
        {children}
      </svg>
    </div>
  );
}

// Fondo de puntos que se desvanece hacia los bordes.
function Reticula({ id, w, h, claro = false }: { id: string; w: number; h: number; claro?: boolean }) {
  return (
    <>
      <defs>
        <pattern id={`${id}-p`} width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" fill={claro ? "#FFFFFF" : AZUL} opacity={claro ? 0.18 : 0.13} />
        </pattern>
        <radialGradient id={`${id}-g`} cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-m`}>
          <rect width={w} height={h} fill={`url(#${id}-g)`} />
        </mask>
      </defs>
      <g className="capa lenta">
        <rect width={w} height={h} fill={`url(#${id}-p)`} mask={`url(#${id}-m)`} />
      </g>
    </>
  );
}

function Paquete({ ruta, dur, inicio = "0s", color = AMBAR }: { ruta: string; dur: string; inicio?: string; color?: string }) {
  return (
    <circle className="paquete" r="4" fill={color}>
      <animateMotion dur={dur} begin={inicio} repeatCount="indefinite" path={ruta} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
    </circle>
  );
}

function Check({ x, y, color = VERDE }: { x: number; y: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="9" fill={color} />
      <path d="M-4 0l2.6 2.6L4.2-3" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

// ── Inicio: la búsqueda, el mapa y la IA encuentran al negocio ─────────────────────
export function VisualBusqueda({ className = "" }: { className?: string }) {
  return (
    <Marco className={className} vista="0 0 560 440">
      <Reticula id="vb" w={560} h={440} />
      {/* Líneas de conexión: viajan con el mapa y la IA y nacen debajo de la búsqueda */}
      <g className="capa media">
        <path
          className="traza"
          pathLength={1}
          d="M200 220 C 170 280, 130 300, 120 330"
          stroke={AZUL_CLARO}
          strokeWidth="1.5"
          strokeDasharray="1"
        />
        <path
          className="traza"
          pathLength={1}
          d="M380 220 C 430 260, 450 285, 452 310"
          stroke={AZUL_CLARO}
          strokeWidth="1.5"
          strokeDasharray="1"
        />
        <Paquete ruta="M200 220 C 170 280, 130 300, 120 330" dur="2.6s" />
        <Paquete ruta="M380 220 C 430 260, 450 285, 452 310" dur="2.6s" inicio="1.3s" />
      </g>

      {/* Tarjeta de búsqueda */}
      <g className="capa lenta">
        <g className="entra">
          <rect x="120" y="40" width="320" height="214" rx="18" fill="#fff" stroke={LINEA} />
          <rect x="140" y="60" width="280" height="38" rx="19" fill="#F8FAFC" stroke={LINEA} />
          <circle cx="160" cy="79" r="6" stroke={AZUL} strokeWidth="2" />
          <path d="M164.5 83.5l4 4" stroke={AZUL} strokeWidth="2" strokeLinecap="round" />
          <text x="178" y="84" fontFamily="Inter, sans-serif" fontSize="13" fill={TINTA}>
            ferretería cerca de mí
          </text>
          <rect className="escribe" x="176" y="68" width="150" height="22" fill="#F8FAFC" />
          <rect className="cursor" x="330" y="70" width="1.6" height="18" fill={AZUL} />
          {/* Resultados */}
          <g className="aparece-ciclo">
            <rect x="140" y="112" width="180" height="9" rx="4.5" fill={LINEA} />
            <rect x="140" y="128" width="240" height="7" rx="3.5" fill="#F1F5F9" />
          </g>
          <g className="aparece-ciclo d1">
            <rect x="134" y="148" width="292" height="56" rx="12" fill="#EFF6FF" stroke={AZUL_CLARO} strokeOpacity="0.5" />
            <rect x="146" y="160" width="150" height="10" rx="5" fill={AZUL} />
            <rect x="304" y="158" width="66" height="16" rx="8" fill="#DCFCE7" />
            <text x="337" y="170" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill={VERDE}>
              Verificado
            </text>
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                transform={`translate(${152 + i * 13} 186)`}
                d="M0-5l1.5 3.1 3.4.5-2.5 2.4.6 3.4L0 2.8-3 4.4l.6-3.4L-4.9-1.4l3.4-.5z"
                fill={AMBAR}
              />
            ))}
            <rect x="222" y="182" width="90" height="7" rx="3.5" fill={CIELO} />
          </g>
          <g className="aparece-ciclo d2">
            <rect x="140" y="218" width="200" height="9" rx="4.5" fill={LINEA} />
            <rect x="140" y="234" width="150" height="7" rx="3.5" fill="#F1F5F9" />
          </g>
        </g>
      </g>

      {/* Mapa con el pin del negocio */}
      <g className="capa media">
        <g className="entra t2 flota">
          <rect x="30" y="300" width="190" height="120" rx="16" fill="#fff" stroke={LINEA} />
          <path
            d="M42 350 H208 M90 312 V408 M150 312 C 160 350, 140 380, 170 408 M42 390 C 90 380, 120 395, 208 372"
            stroke={LINEA}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle className="pulso" cx="120" cy="352" r="10" fill={AZUL_CLARO} opacity="0.4" />
          <circle className="pulso d1" cx="120" cy="352" r="10" fill={AZUL_CLARO} opacity="0.4" />
          <path d="M120 366s-14-13-14-23a14 14 0 0 1 28 0c0 10-14 23-14 23z" fill={AZUL} />
          <circle cx="120" cy="343" r="5" fill="#fff" />
        </g>
      </g>

      {/* Respuesta de la IA que nombra al negocio */}
      <g className="capa media">
        <g className="entra t3 flota d1">
          <rect x="350" y="300" width="190" height="112" rx="16" fill={AZUL} />
          <g transform="translate(372 324)">
            <path className="late" d="M0-8l2.2 5.8L8 0l-5.8 2.2L0 8l-2.2-5.8L-8 0l5.8-2.2z" fill={AMBAR} />
          </g>
          <rect x="388" y="318" width="70" height="10" rx="5" fill="#fff" opacity="0.9" />
          <rect x="368" y="344" width="150" height="7" rx="3.5" fill="#fff" opacity="0.35" />
          <rect x="368" y="358" width="120" height="7" rx="3.5" fill="#fff" opacity="0.35" />
          <rect x="368" y="376" width="104" height="20" rx="10" fill={AMBAR} />
          <rect x="378" y="383" width="70" height="6" rx="3" fill={TINTA} opacity="0.7" />
        </g>
      </g>

      {/* Destellos de señal */}
      <circle className="titila" cx="470" cy="70" r="3" fill={AMBAR} />
      <circle className="titila d1" cx="90" cy="110" r="2.5" fill={AZUL_CLARO} />
      <circle className="titila d2" cx="500" cy="210" r="2.5" fill={VERDE} />
    </Marco>
  );
}

// ── Cómo funciona: el radar del diagnóstico revisa cada plataforma ────────────────
export function VisualRadar({ className = "" }: { className?: string }) {
  const nodos = [
    { x: 100, y: 96, t: "Google" },
    { x: 380, y: 110, t: "Bing" },
    { x: 96, y: 300, t: "Apple Maps" },
    { x: 386, y: 296, t: "IA" },
  ];
  return (
    <Marco className={className} vista="0 0 480 400">
      <Reticula id="vr" w={480} h={400} />
      <g className="capa lenta">
        {[150, 110, 70, 30].map((r) => (
          <circle key={r} cx="240" cy="200" r={r} stroke={AZUL} strokeOpacity={0.12 + (150 - r) / 600} />
        ))}
        <path d="M240 50 V350 M90 200 H390" stroke={AZUL} strokeOpacity="0.1" />
        {/* Barrido */}
        <defs>
          <linearGradient id="vr-b" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={AZUL_CLARO} stopOpacity="0" />
            <stop offset="1" stopColor={AZUL_CLARO} stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <g>
          <path d="M240 200 L390 200 A150 150 0 0 0 346 94 Z" fill="url(#vr-b)" />
          <path d="M240 200 L390 200" stroke={AZUL_CLARO} strokeWidth="2" />
          <animateTransform attributeName="transform" type="rotate" from="0 240 200" to="-360 240 200" dur="5s" repeatCount="indefinite" />
        </g>
      </g>
      <circle className="pulso" cx="240" cy="200" r="8" fill={AZUL_CLARO} />
      <circle cx="240" cy="200" r="8" fill={AZUL} />
      {nodos.map((n, i) => (
        <g key={n.t}>
          <path
            className="traza"
            pathLength={1}
            d={`M240 200 L${n.x} ${n.y}`}
            stroke={AZUL_CLARO}
            strokeWidth="1.2"
            strokeDasharray="1"
            opacity="0.6"
          />
          <g className={`entra ${["", "t2", "t2", "t3"][i]}`}>
            <rect x={n.x - 66} y={n.y - 20} width="132" height="40" rx="12" fill="#fff" stroke={LINEA} />
            <text x={n.x - 50} y={n.y + 5} fontFamily="Inter, sans-serif" fontSize="13" fontWeight="600" fill={TINTA}>
              {n.t}
            </text>
            <g className={`aparece-ciclo d${i}`}>
              <Check x={n.x + 46} y={n.y} color={i === 3 ? AMBAR : VERDE} />
            </g>
          </g>
        </g>
      ))}
    </Marco>
  );
}

// ── Lo que hacemos: un perfil, sincronizado en todas partes ───────────────────────
export function VisualSincronia({ className = "" }: { className?: string }) {
  const destinos = [
    { x: 70, y: 70 },
    { x: 330, y: 60 },
    { x: 60, y: 290 },
    { x: 340, y: 290 },
  ];
  return (
    <Marco className={className} vista="0 0 400 360">
      <Reticula id="vs" w={400} h={360} />
      {destinos.map((d, i) => {
        const ruta = `M200 180 C ${(200 + d.x) / 2} 180, ${d.x} ${(180 + d.y) / 2}, ${d.x} ${d.y}`;
        return (
          <g key={i}>
            <path className="traza" pathLength={1} d={ruta} stroke={AZUL_CLARO} strokeWidth="1.5" strokeDasharray="1" />
            <Paquete ruta={ruta} dur="2.2s" inicio={`${i * 0.55}s`} color={i % 2 ? AMBAR : AZUL_CLARO} />
            <g>
              <g className={`entra ${i > 1 ? "t3" : "t2"}`}>
                <rect x={d.x - 34} y={d.y - 24} width="68" height="48" rx="12" fill="#fff" stroke={LINEA} />
                <rect x={d.x - 22} y={d.y - 12} width="44" height="7" rx="3.5" fill={AZUL} opacity="0.85" />
                <rect x={d.x - 22} y={d.y + 1} width="30" height="6" rx="3" fill={LINEA} />
                <g className={`aparece-ciclo d${i}`}>
                  <Check x={d.x + 30} y={d.y - 22} />
                </g>
              </g>
            </g>
          </g>
        );
      })}
      {/* Perfil central */}
      <g className="entra">
        <circle className="pulso" cx="200" cy="180" r="40" fill={CIELO} />
        <rect x="140" y="128" width="120" height="104" rx="20" fill={AZUL} />
        <circle cx="200" cy="164" r="16" fill="#fff" opacity="0.95" />
        <path d="M193 164l5 5 9-10" stroke={AZUL} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="160" y="192" width="80" height="8" rx="4" fill="#fff" opacity="0.9" />
        <rect x="172" y="207" width="56" height="7" rx="3.5" fill={AMBAR} />
      </g>
    </Marco>
  );
}

// ── Lo que nunca hacemos: escudo con candado ──────────────────────────────────────
export function VisualEscudo({ className = "" }: { className?: string }) {
  return (
    <Marco className={className} vista="0 0 200 200">
      <g>
        <circle cx="100" cy="100" r="86" stroke={AZUL_CLARO} strokeWidth="1.5" strokeDasharray="4 10" />
        <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="24s" repeatCount="indefinite" />
      </g>
      <circle className="pulso" cx="100" cy="100" r="40" fill={CIELO} />
      <g className="entra">
        <path d="M100 38l50 18v38c0 32-22 56-50 68-28-12-50-36-50-68V56z" fill={AZUL} />
        <rect x="80" y="96" width="40" height="32" rx="7" fill="#fff" />
        <path d="M87 96v-9a13 13 0 0 1 26 0v9" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        <circle className="late" cx="100" cy="110" r="5" fill={AMBAR} />
        <rect x="98" y="112" width="4" height="9" rx="2" fill={AMBAR} />
      </g>
    </Marco>
  );
}

// ── Tejido: la red de negocios y un pedido que llega por turnos ───────────────────
export function VisualRed({ className = "" }: { className?: string }) {
  const nodos = [
    { x: 240, y: 180, t: "H", principal: true },
    { x: 90, y: 80, t: "C" },
    { x: 220, y: 50, t: "F" },
    { x: 380, y: 80, t: "L" },
    { x: 420, y: 220, t: "A" },
    { x: 330, y: 320, t: "D" },
    { x: 140, y: 310, t: "C" },
    { x: 60, y: 200, t: "L" },
  ];
  const c = nodos[0];
  const destinos = [1, 3, 4, 5, 6];
  return (
    <Marco className={className} vista="0 0 480 380">
      <Reticula id="vt" w={480} h={380} />
      {/* Malla entre vecinos */}
      {nodos.slice(1).map((n, i) => {
        const sig = nodos[((i + 1) % (nodos.length - 1)) + 1];
        return (
          <path
            key={`m${i}`}
            className="traza"
            pathLength={1}
            d={`M${n.x} ${n.y} L${sig.x} ${sig.y}`}
            stroke={AZUL}
            strokeOpacity="0.15"
            strokeDasharray="1"
          />
        );
      })}
      {/* Pedido del hotel a cinco negocios */}
      {destinos.map((k, i) => {
        const n = nodos[k];
        const ruta = `M${c.x} ${c.y} L${n.x} ${n.y}`;
        return (
          <g key={`d${k}`}>
            <path className="flujo" d={ruta} stroke={AZUL_CLARO} strokeWidth="1.6" opacity="0.7" />
            <Paquete ruta={ruta} dur="3s" inicio={`${i * 0.6}s`} />
          </g>
        );
      })}
      {nodos.map((n, i) => (
        <g key={i}>
          <g className={`entra ${i > 4 ? "t3" : i > 2 ? "t2" : ""}`}>
            {n.principal && <circle className="pulso" cx={n.x} cy={n.y} r="30" fill={CIELO} />}
            <circle
              cx={n.x}
              cy={n.y}
              r={n.principal ? 30 : 22}
              fill={n.principal ? AZUL : "#fff"}
              stroke={n.principal ? "none" : LINEA}
              strokeWidth="1.5"
            />
            <text
              x={n.x}
              y={n.y + (n.principal ? 7 : 5)}
              textAnchor="middle"
              fontFamily="Plus Jakarta Sans, Inter, sans-serif"
              fontSize={n.principal ? 20 : 14}
              fontWeight="800"
              fill={n.principal ? "#fff" : AZUL}
            >
              {n.t}
            </text>
            {!n.principal && destinos.includes(i) && (
              <g className={`aparece-ciclo d${destinos.indexOf(i) % 4}`}>
                <Check x={n.x + 17} y={n.y - 17} />
              </g>
            )}
          </g>
        </g>
      ))}
    </Marco>
  );
}

// ── Fundadores: 60 cupos en tres grupos de 20 ─────────────────────────────────────
export function VisualCupos({ className = "" }: { className?: string }) {
  const grupos = ["12 de enero", "2 de febrero", "23 de febrero"];
  return (
    <Marco className={className} vista="0 0 420 300">
      <Reticula id="vc" w={420} h={300} />
      {grupos.map((g, gi) => (
        <g key={g} className={`capa ${["lenta", "media", "rapida"][gi]}`}>
          <g className={`entra ${["", "t2", "t3"][gi]}`}>
            <rect x="20" y={20 + gi * 92} width="380" height="78" rx="16" fill="#fff" stroke={LINEA} />
            <text x="38" y={44 + gi * 92} fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700" fill={AZUL}>
              Grupo {gi + 1} · {g}
            </text>
            {Array.from({ length: 20 }, (_, i) => (
              <rect
                key={i}
                x={38 + i * 17.5}
                y={58 + gi * 92}
                width="12"
                height="24"
                rx="4"
                fill={gi === 0 ? AZUL : gi === 1 ? AZUL_CLARO : CIELO}
                opacity={gi === 2 ? 1 : 0.9}
              />
            ))}
            <rect className="llena" x="38" y={86 + gi * 92} width="344" height="3" rx="1.5" fill={AMBAR} />
          </g>
        </g>
      ))}
    </Marco>
  );
}

// ── Cámaras de comercio: tablero de indicadores (sobre fondo oscuro) ─────────────
export function VisualTablero({ className = "" }: { className?: string }) {
  const barras = [42, 68, 54, 88, 74, 100];
  return (
    <Marco className={className} vista="0 0 360 240">
      <Reticula id="vtb" w={360} h={240} claro />
      <g className="entra">
        <rect x="16" y="16" width="328" height="208" rx="18" fill="#FFFFFF" fillOpacity="0.05" stroke="#FFFFFF" strokeOpacity="0.15" />
        <rect x="36" y="36" width="90" height="9" rx="4.5" fill="#fff" opacity="0.8" />
        <rect x="36" y="52" width="60" height="7" rx="3.5" fill="#fff" opacity="0.3" />
        {barras.map((h, i) => (
          <rect
            key={i}
            className={`crece-y d${i % 3}`}
            x={44 + i * 44}
            y={200 - h}
            width="26"
            height={h}
            rx="6"
            fill={i === barras.length - 1 ? AMBAR : "#93C5FD"}
            opacity={i === barras.length - 1 ? 1 : 0.75}
          />
        ))}
        <path
          className="traza"
          pathLength={1}
          d="M57 150 L101 128 L145 140 L189 104 L233 116 L277 84"
          stroke="#fff"
          strokeWidth="2.5"
          strokeDasharray="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle className="pulso" cx="277" cy="84" r="6" fill={AMBAR} />
        <circle cx="277" cy="84" r="5" fill={AMBAR} />
      </g>
    </Marco>
  );
}
