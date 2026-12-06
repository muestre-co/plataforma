"""Convierte los dibujos de línea originales en dibujos "a mano", sin costo en el navegador.

En vez del filtro feTurbulence (que el navegador recalcula en cada cuadro de animación),
el temblor del trazo se calcula aquí, una sola vez: cada línea se muestrea, se le da un
temblor suave y se vuelve a trazar con curvas. Las líneas largas llevan además un
segundo trazo delgado, como cuando uno repasa con el lápiz. También se agregan
elementos (cerros del Eje Cafetero, sol, nubes, pájaros, sombras rayadas, pasto).

Uso:  python3 scripts/dibujos/trazo_a_mano.py   (escribe src/components/ilustraciones/svgs.ts)
Necesita:  pip install svg.path
"""

import json
import math
import random
import re
from pathlib import Path

from svg.path import Move, parse_path

RAIZ = Path(__file__).resolve().parents[2]
ORIGINALES = RAIZ / "scripts/dibujos/originales"
SALIDA = RAIZ / "src/components/ilustraciones/svgs.ts"
NOMBRES = ["tienda", "cafe", "vitrinaQr", "hotel", "escalera", "equipo", "tablero", "pensando"]

AZUL = "#1E3A8A"
AMBAR = "#F59E0B"
AMBAR_SUAVE = "#FDE7B0"
VERDE_SUAVE = "#CDEBD6"


def num(x: float) -> str:
    s = f"{x:.1f}"
    return s[:-2] if s.endswith(".0") else s


class Temblor:
    """Ruido suave y repetible: dos ondas con fase al azar (semilla fija por trazo)."""

    def __init__(self, semilla: int, amplitud: float):
        r = random.Random(semilla)
        self.a = amplitud
        self.f1, self.f2 = 2 * math.pi / r.uniform(70, 110), 2 * math.pi / r.uniform(28, 45)
        self.p1, self.p2 = r.uniform(0, 6.28), r.uniform(0, 6.28)

    def __call__(self, s: float) -> float:
        return self.a * (0.65 * math.sin(s * self.f1 + self.p1) + 0.35 * math.sin(s * self.f2 + self.p2))


def subtrazos(d: str):
    """Divide un path en tramos continuos [(segmentos, cerrado)]."""
    tramos, actual = [], []
    for seg in parse_path(d):
        if isinstance(seg, Move):
            if actual:
                tramos.append(actual)
            actual = []
            continue
        if actual and abs(actual[-1].end - seg.start) > 0.01:
            tramos.append(actual)
            actual = []
        actual.append(seg)
    if actual:
        tramos.append(actual)
    return [(t, abs(t[0].start - t[-1].end) < 0.01) for t in tramos]


def puntos_de(tramo, paso: float):
    largo = sum(s.length(error=1e-3) for s in tramo)
    pts = []
    for s in tramo:
        l = s.length(error=1e-3)
        n = max(2, int(l / paso) + 1)
        for i in range(n):
            if pts and i == 0:
                continue
            pts.append(s.point(i / (n - 1)))
    return pts, largo


def temblar(pts, cerrado: bool, ruido: Temblor, sobrepaso: float):
    # Normal aproximada en cada punto y desplazamiento según la distancia recorrida.
    salida, recorrido = [], 0.0
    for i, p in enumerate(pts):
        a = pts[i - 1] if i > 0 else (pts[-2] if cerrado and len(pts) > 2 else p)
        b = pts[i + 1] if i < len(pts) - 1 else (pts[1] if cerrado and len(pts) > 2 else p)
        t = b - a
        if abs(t) < 1e-9:
            t = complex(1, 0)
        nrm = complex(-t.imag, t.real) / abs(t)
        if i > 0:
            recorrido += abs(p - pts[i - 1])
        salida.append(p + nrm * ruido(recorrido))
    if cerrado:
        salida[-1] = salida[0]
    elif len(salida) >= 2 and sobrepaso:
        # La mano se pasa un poquito al empezar y al terminar la línea.
        d0 = salida[0] - salida[1]
        d1 = salida[-1] - salida[-2]
        if abs(d0) > 0:
            salida[0] += d0 / abs(d0) * sobrepaso
        if abs(d1) > 0:
            salida[-1] += d1 / abs(d1) * sobrepaso
    return salida


def a_curvas(pts, cerrado: bool) -> str:
    """Curvas suaves por los puntos medios, con coordenadas relativas y enteras."""
    r = [complex(round(p.real), round(p.imag)) for p in pts]
    if len(r) == 2:
        return f"M{int(r[0].real)} {int(r[0].imag)}l{rel(r[1] - r[0])}"
    partes = [f"M{int(r[0].real)} {int(r[0].imag)}q"]
    actual = r[0]
    pares = []
    for i in range(1, len(r) - 1):
        m = complex(round((r[i].real + r[i + 1].real) / 2), round((r[i].imag + r[i + 1].imag) / 2))
        pares.append(f"{rel(r[i] - actual)} {rel(m - actual)}")
        actual = m
    partes.append(" ".join(pares))
    partes.append(f"l{rel(r[-1] - actual)}")
    if cerrado:
        partes.append("z")
    return "".join(partes)


def rel(v: complex) -> str:
    x, y = int(v.real), int(v.imag)
    return f"{x}{'' if y < 0 else ' '}{y}"


def d_a_mano(d: str, semilla: int, amplitud: float, paso: float = 12.0):
    partes, largo_total = [], 0.0
    for k, (tramo, cerrado) in enumerate(subtrazos(d)):
        largo_aprox = sum(sg.length(error=1e-3) for sg in tramo)
        # En trazos cortos y curvos (pájaros, hojas) se toman más puntos para no perder la forma.
        pts, largo = puntos_de(tramo, paso if largo_aprox > 60 else max(4, largo_aprox / 7))
        largo_total += largo
        if largo < 10:  # ojos, puntos y detalles mínimos quedan como estaban
            partes.append(a_curvas(pts, cerrado) if len(pts) > 2 else
                          f"M{num(pts[0].real)},{num(pts[0].imag)} L{num(pts[-1].real)},{num(pts[-1].imag)}")
            continue
        # Las formas chicas (ojos, botones, el hueco del pin) tiemblan menos.
        ruido = Temblor(semilla * 31 + k, min(amplitud, largo / 70))
        partes.append(a_curvas(temblar(pts, cerrado, ruido, 0 if cerrado else 1.3), cerrado))
    return " ".join(partes), largo_total


def atributo(tag: str, nombre: str):
    m = re.search(rf'\s{nombre}="([^"]*)"', tag)
    return m.group(1) if m else None


def figura_a_path(tag: str):
    """rect, circle y ellipse a path, para poder temblarlos."""
    if tag.startswith("<rect"):
        x, y = float(atributo(tag, "x") or 0), float(atributo(tag, "y") or 0)
        w, h = float(atributo(tag, "width")), float(atributo(tag, "height"))
        return f"M{x},{y} L{x + w},{y} L{x + w},{y + h} L{x},{y + h} Z", max(w, h)
    cx, cy = float(atributo(tag, "cx")), float(atributo(tag, "cy"))
    rx = float(atributo(tag, "r") or atributo(tag, "rx"))
    ry = float(atributo(tag, "r") or atributo(tag, "ry"))
    return (f"M{cx + rx},{cy} A{rx},{ry} 0 1,1 {cx - rx},{cy} A{rx},{ry} 0 1,1 {cx + rx},{cy} Z", max(rx, ry))


def procesar(svg: str, semilla_base: int) -> str:
    contador = [0]

    def cambiar(m):
        tag = m.group(0)
        contador[0] += 1
        semilla = semilla_base * 1000 + contador[0]
        if "stroke-dasharray" in tag or 'stroke="none"' in tag:
            return tag
        if tag.startswith("<path"):
            d = atributo(tag, "d")
        else:
            if tag.startswith("<rect") and (
                atributo(tag, "rx") or min(float(atributo(tag, "width") or 0), float(atributo(tag, "height") or 0)) < 14
            ):
                return tag  # cuadritos del QR, ventanas chicas: se dejan rectos
            d, medida = figura_a_path(tag)
            if medida < 5:
                return tag
        ancho = float(atributo(tag, "stroke-width") or 2)
        nuevo_d, largo = d_a_mano(d, semilla, amplitud=0.75 if ancho >= 2 else 0.5)
        attrs = re.sub(r'\s(d|x|y|width|height|cx|cy|r|rx|ry)="[^"]*"', "", tag)
        attrs = re.sub(r"^<(path|rect|circle|ellipse)", "", attrs).rstrip("/>").rstrip()
        if 'class="tr"' in attrs and "pathLength" not in attrs:
            attrs += ' pathLength="1"'
        principal = f'<path d="{nuevo_d}"{attrs}/>'
        # Repaso: segundo trazo delgado en las líneas largas.
        if largo > 220 and ancho >= 2 and 'class="tr"' in tag:
            repaso_d, _ = d_a_mano(d, semilla + 777, amplitud=1.4, paso=20)
            color = atributo(tag, "stroke") or AZUL
            principal += (f'<path class="tr" pathLength="1" d="{repaso_d}" fill="none" stroke="{color}" '
                          f'stroke-width="{num(ancho * 0.45)}" stroke-linecap="round" opacity="0.45"/>')
        return principal

    cuerpo = re.sub(r"<(path|rect|circle|ellipse)\b[^>]*/?>", cambiar, svg)
    return cuerpo


# ── Elementos nuevos ───────────────────────────────────────────────────────────────

def trazo(d, color=AZUL, ancho=2.0, opacidad=None, clase="tr", relleno="none"):
    op = f' opacity="{opacidad}"' if opacidad else ""
    pl = ' pathLength="1"' if clase == "tr" else ""
    return (f'<path class="{clase}"{pl} d="{d}" fill="{relleno}" stroke="{color}" stroke-width="{ancho}" '
            f'stroke-linecap="round" stroke-linejoin="round"{op}/>')


def nube(x, y, e=1.0, color=AZUL, relleno="#FFFFFF"):
    d = (f"M{x},{y} q{-14*e},0 {-14*e},{-11*e} q0,{-12*e} {14*e},{-12*e} q{4*e},{-14*e} {20*e},{-13*e} "
         f"q{14*e},{-1*e} {17*e},{11*e} q{14*e},{-2*e} {16*e},{11*e} q{1*e},{14*e} {-14*e},{14*e} Z")
    return trazo(d, color=color, ancho=1.8, opacidad="0.8", relleno=relleno)


def pajaro(x, y, e=1.0, color=AZUL):
    return trazo(f"M{x},{y} q{3*e},{-8*e} {9*e},{-1*e} q{4*e},{-8*e} {10*e},{1*e}", color=color, ancho=1.7)


def sol(x, y, r=17):
    partes = [f'<circle class="ac" cx="{x}" cy="{y}" r="{r}" fill="{AMBAR_SUAVE}" stroke="{AZUL}" stroke-width="2"/>']
    for i in range(10):
        a = i * math.pi / 5
        x1, y1 = x + math.cos(a) * (r + 6), y + math.sin(a) * (r + 6)
        x2, y2 = x + math.cos(a) * (r + 13), y + math.sin(a) * (r + 13)
        partes.append(trazo(f"M{num(x1)},{num(y1)} L{num(x2)},{num(y2)}", ancho=1.8))
    return "".join(partes)


def pasto(x, y, e=1.0, color=AZUL):
    return trazo(f"M{x},{y} q{-2*e},{-7*e} {-6*e},{-10*e} M{x+3*e},{y} q0,{-9*e} {2*e},{-13*e} "
                 f"M{x+6*e},{y} q{2*e},{-6*e} {7*e},{-8*e}", color=color, ancho=1.6)


def chispa(x, y, e=1.0):
    return trazo(f"M{x},{y-6*e} L{x},{y+6*e} M{x-6*e},{y} L{x+6*e},{y}", color=AMBAR, ancho=1.8, clase="ac")


def rayado(x1, x2, y, paso=9, largo=7, inclinacion=-4, color=AZUL):
    """Sombra rayada a mano sobre el piso."""
    r = random.Random(int(x1 * 7 + y))
    lineas = []
    x = x1
    while x < x2:
        dx = r.uniform(-1.2, 1.2)
        lineas.append(f"M{num(x+dx)},{num(y)} l{inclinacion},{largo}")
        x += paso + r.uniform(-2, 2)
    return trazo(" ".join(lineas), color=color, ancho=1.3, opacidad="0.55")


def piso_de(svg: str):
    """Encuentra la línea del piso: la horizontal más larga en la parte de abajo."""
    mejor = None
    for m in re.finditer(r'd="M([\d.]+),([\d.]+) L([\d.]+),([\d.]+)"[^>]*?stroke="(#[0-9A-Fa-f]+)"', svg):
        x1, y1, x2, y2 = map(float, m.groups()[:4])
        if abs(y1 - y2) < 0.5 and (mejor is None or abs(x2 - x1) > mejor[2]):
            mejor = (min(x1, x2), y1, abs(x2 - x1), m.group(5))
    return mejor


EXTRAS_FONDO = {
    # Cerros del Eje Cafetero detrás de la tienda, sol y nubes.
    "tienda": lambda: (
        trazo("M10,330 Q45,255 92,262 Q120,232 150,250", ancho=1.8, opacidad="0.55")
        + trazo("M470,250 Q505,205 545,222 Q575,198 612,232", ancho=1.8, opacidad="0.55")
        + trazo("M24,318 q10,-8 22,-6 M40,300 q12,-9 25,-5 M490,240 q9,-7 20,-4 M560,226 q10,-8 22,-5", ancho=1.2, opacidad="0.4")
        + sol(62, 62)
        + nube(392, 60, 0.9)
        + nube(552, 36, 0.65)
        + pajaro(296, 44, 1.2) + pajaro(326, 32, 0.9)
    ),
    "cafe": lambda: nube(290, 70, 0.8) + pajaro(150, 50, 1.1),
    "equipo": lambda: nube(90, 70, 0.8) + nube(520, 52, 0.7) + pajaro(300, 40, 0.9),
    "escalera": lambda: nube(420, 70, 0.8) + chispa(70, 60) + chispa(440, 150, 0.8),
    "hotel": lambda: (nube(455, 70, 0.8, color="#FFFFFF", relleno="none") + pajaro(330, 60, 1.0, color="#FFFFFF")
                      + pajaro(356, 50, 0.8, color="#FFFFFF") + chispa(40, 110, 0.7)),
    "vitrinaQr": lambda: (nube(95, 70, 0.9) + pajaro(140, 120, 1.1) + pajaro(166, 110, 0.8)
                          + chispa(330, 130) + chispa(350, 160, 0.6)),
    "tablero": lambda: chispa(470, 60, 0.9),
    "pensando": lambda: chispa(300, 40, 0.7),
}

EXTRAS_FRENTE = {
    # Brillo en la ventana, tapete en la puerta y destellos junto al pin del mapa.
    "tienda": lambda: (
        trazo("M184,186 l18,-18 M184,206 l34,-34 M248,186 l14,-14", ancho=1.4, opacidad="0.5")
        + trazo("M338,424 l70,0", ancho=1.4, opacidad="0.6")
        + chispa(580, 70, 0.8) + chispa(512, 96, 0.6)
    ),
}


def decorar(nombre: str, svg: str) -> str:
    fondo = EXTRAS_FONDO.get(nombre, lambda: "")()
    frente = EXTRAS_FRENTE.get(nombre, lambda: "")()
    piso = piso_de(svg)
    if piso:
        x, y, largo, color = piso
        frente += rayado(x + largo * 0.18, x + largo * 0.82, y + 3, color=color)
        frente += pasto(x + 8, y, color=color) + pasto(x + largo - 22, y, 0.9, color=color)
    # Lo de fondo va antes del dibujo; lo de frente, al final.
    svg = re.sub(r"(</title>)", r"\1" + fondo.replace("\\", "\\\\"), svg, count=1)
    return svg.replace("</svg>", frente + "</svg>")


def main():
    lineas = [
        "// Archivo generado por scripts/dibujos/trazo_a_mano.py a partir de scripts/dibujos/originales.",
        "// No editar a mano: cambiar el script o los originales y volver a generarlo.",
        "// Dibujos de línea con trazo a mano calculado de antemano (sin filtros en el navegador).",
        "",
    ]
    for i, nombre in enumerate(NOMBRES):
        svg = (ORIGINALES / f"{nombre}.svg").read_text()
        svg = decorar(nombre, svg)
        svg = procesar(svg, i + 1)
        svg = svg.replace('class="ilus"', 'class="ilus block h-auto w-full"', 1)
        svg = re.sub(r"\s+", " ", svg)
        lineas.append(f"export const {nombre} = {json.dumps(svg, ensure_ascii=False)};\n")
        print(f"{nombre}: {len(svg) // 1024} KB")
    SALIDA.write_text("\n".join(lineas))


if __name__ == "__main__":
    main()
