#!/usr/bin/env python3
"""Erzeugt die schematische Aventurien-Karte und die Regionsausschnitte als SVG.

Eigene, vereinfachte Zeichnung (keine Kopie der offiziellen Karte).
Aufruf aus dem Repo-Root:  python3 welt/karte/karten.py
Schreibt welt/karte/aventurien.svg und welt/karte/<region>.svg.
Eine neue Region braucht einen Eintrag in REGIONS (Polygon, wird auf das Land
zugeschnitten) und in REGION_PAGES (Ausschnitt, der erzeugt wird).
"""

import math
import os

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
W, H = 880, 1220

# Kuestenlinie des Festlands, im Uhrzeigersinn ab Nordwesten.
# Nord- und Ostrand oberhalb des Perlenmeers sind Kartenrand (Land geht weiter).
COAST = [
    (60, 0), (900, 0), (900, 360), (900, 365), (780, 372), (740, 385), (700, 398), (688, 420),
    (668, 452), (652, 485), (640, 522), (625, 562), (610, 598), (622, 624), (652, 616),
    (692, 624), (730, 640), (758, 666), (764, 700), (745, 730), (714, 746), (690, 772),
    (674, 802), (664, 832), (650, 862), (640, 900), (620, 940), (600, 980), (588, 1020),
    (570, 1062), (546, 1102), (520, 1150), (492, 1186), (468, 1195), (438, 1172),
    (402, 1150), (362, 1124), (334, 1132), (318, 1102), (338, 1070), (330, 1040),
    (312, 1012), (290, 990), (270, 952), (248, 912), (220, 882), (188, 862), (150, 852),
    (112, 832), (92, 802), (96, 772), (80, 742), (90, 712), (110, 690), (120, 660),
    (110, 632), (92, 602), (100, 572), (120, 546), (110, 516), (82, 492), (70, 462),
    (76, 432), (60, 402), (70, 372), (90, 342), (80, 312), (60, 282), (50, 242),
    (40, 200), (30, 150), (40, 100), (50, 55),
]

ISLANDS = {
    "maraskan": [(800, 640), (830, 628), (856, 660), (862, 712), (846, 762), (814, 778), (794, 742), (788, 690)],
    "olport": [(38, 330), (52, 322), (60, 336), (48, 348)],
    "olport2": [(28, 356), (40, 352), (42, 366), (30, 368)],
    "zyklopen1": [(48, 872), (66, 866), (72, 882), (56, 892)],
    "zyklopen2": [(28, 900), (42, 894), (46, 910), (32, 914)],
}

# Grobe Regionspolygone; sie werden auf Festland und Inseln zugeschnitten.
REGIONS = {
    "hoher_norden": ("Hoher Norden", [(0, 0), (900, 0), (900, 250), (560, 262), (420, 292), (260, 252), (0, 252)]),
    "gjalskerland": ("Gjalskerland", [(0, 252), (260, 252), (250, 368), (0, 368)]),
    "thorwal": ("Thorwal", [(0, 368), (250, 368), (238, 470), (0, 490)]),
    "orkland": ("Orkland", [(260, 252), (420, 292), (420, 470), (238, 470), (250, 368)]),
    "svellttal": ("Svellttal", [(420, 292), (560, 262), (560, 482), (420, 470)]),
    "bornland": ("Bornland", [(560, 262), (900, 250), (900, 482), (560, 482)]),
    "nostria_andergast": ("Nostria und Andergast", [(0, 490), (238, 470), (300, 480), (300, 560), (0, 572)]),
    "mittelreich": ("Mittelreich", [(0, 572), (300, 560), (300, 480), (420, 470), (560, 482), (900, 482),
                                    (900, 560), (650, 600), (600, 640), (560, 720), (470, 760), (330, 772),
                                    (260, 722), (0, 702)]),
    "liebliches_feld": ("Liebliches Feld", [(0, 702), (260, 722), (330, 772), (330, 862), (0, 885)]),
    "khom": ("Khôm", [(330, 772), (470, 760), (520, 782), (548, 952), (330, 962), (330, 862)]),
    "tulamidenlande": ("Tulamidenlande", [(470, 760), (560, 720), (600, 640), (640, 700), (700, 762),
                                          (900, 800), (900, 985), (548, 952), (520, 782)]),
    "aranien": ("Aranien", [(600, 640), (650, 600), (780, 600), (780, 790), (700, 762), (640, 700)]),
    "maraskan": ("Maraskan", [(785, 620), (870, 620), (870, 790), (785, 790)]),
    "al_anfa": ("Al'Anfa und der Süden", [(0, 885), (330, 862), (330, 962), (548, 952), (900, 985), (900, 1220), (0, 1220)]),
}

# Position der Regionsbeschriftung auf der Übersichtskarte
REGION_LABELS = {
    "hoher_norden": (420, 150), "gjalskerland": (150, 300), "thorwal": (150, 395),
    "orkland": (330, 360), "svellttal": (490, 330), "bornland": (620, 330),
    "nostria_andergast": (200, 505), "mittelreich": (450, 545), "liebliches_feld": (180, 735),
    "khom": (420, 900), "tulamidenlande": (650, 905), "aranien": (705, 660),
    "maraskan": (826, 800), "al_anfa": (440, 1080),
}

# Orte: (x, y, Name, Hauptstadt?, Beschriftung links?)
CITIES = [
    (430, 640, "Gareth", True, False), (190, 792, "Vinsalt", True, False), (104, 768, "Kuslik", False, False),
    (124, 622, "Havena", False, False), (80, 430, "Thorwal", True, False), (92, 470, "Prem", False, False),
    (50, 336, "Olport", False, True), (676, 428, "Festum", True, True), (470, 402, "Lowangen", False, False),
    (575, 815, "Fasar", False, False), (662, 832, "Khunchom", False, False), (452, 884, "Mherwed", True, False),
    (700, 690, "Zorgan", True, False), (322, 1018, "Al'Anfa", True, False), (346, 1110, "Brabak", False, False),
    (584, 1012, "Mengbilla", False, True), (300, 760, "Punin", False, False), (222, 522, "Andergast", False, False),
    (118, 530, "Nostria", False, False), (612, 598, "Perricum", False, True),
]

RIVERS = [
    ("Großer Fluss", [(368, 610), (300, 598), (232, 610), (172, 614), (126, 622)]),
    ("Yaquir", [(250, 770), (190, 792), (140, 776), (104, 768)]),
    ("Mhanadi", [(528, 842), (575, 836), (620, 852), (662, 832)]),
    ("Born", [(650, 290), (668, 360), (676, 428)]),
    ("Darpat", [(500, 600), (560, 614), (612, 598)]),
]

MOUNTAINS = [
    ("Ehernes Schwert", [(770, 30), (752, 140), (742, 250), (726, 350)]),
    ("Raschtulswall", [(520, 790), (532, 870), (522, 948)]),
    ("Amboss", [(372, 726), (420, 738)]),
    ("Kosch", [(330, 616), (370, 604)]),
    ("Salamandersteine", [(262, 452), (300, 494)]),
    ("Eternen", [(246, 726), (300, 768)]),
]

MOUNTAIN_LABELS_LEFT = {"Raschtulswall"}

SEAS = [
    ("Meer der Sieben Winde", 22, 640, -90),
    ("Perlenmeer", 720, 520, 0),
    ("Südmeer", 660, 1150, 0),
    ("Golf von Perricum", 640, 588, 0),
]

# Regionsseiten, für die ein Ausschnitt erzeugt wird: id -> Rand um die Region (Pixel)
# Regionsseiten: Dateiname -> (hervorgehobene Regionen, Rand in Pixeln, Markierungen (x, y, Radius, Beschriftung)).
# Ohne Regionen zeigt der Ausschnitt den ganzen Kontinent.
REGION_PAGES = {
    "thorwal": (["thorwal"], 150, []),
    "mittelreich": (["mittelreich"], 60, []),
    "liebliches-feld": (["liebliches_feld"], 120, []),
    "nostria-andergast": (["nostria_andergast"], 130, []),
    "svellttal-orkland": (["svellttal", "orkland"], 100, []),
    "bornland": (["bornland"], 110, []),
    "hoher-norden": (["hoher_norden"], 40, []),
    "tulamidenlande": (["tulamidenlande"], 90, []),
    "khom": (["khom"], 110, []),
    "aranien": (["aranien"], 130, []),
    "maraskan": (["maraskan"], 150, []),
    "al-anfa": (["al_anfa"], 60, []),
    "zwergen-elfenlande": ([], 0, [
        (395, 732, 34, "Tosch Mur (Amboss)"), (350, 610, 30, "Kosch"),
        (280, 472, 36, "Salamandersteine"), (420, 120, 60, "Firnelfen"),
    ]),
}

# ---------------------------------------------------------------------------

PALETTE = {
    "sea": "#cfdfe6", "land": "#f1e7cc", "coast": "#7d6a4b", "ice": "#ffffff",
    "river": "#6f97b0", "mountain": "#8a7558", "text": "#3b3226", "city": "#3b3226",
    "hl_fill": "#b5432b", "hl_stroke": "#8c2a17", "border": "#a9967a",
}


def smooth_path(points, closed=True):
    """Catmull-Rom-Spline durch die Punkte als SVG-Pfad (wirkt handgezeichnet)."""
    pts = list(points)
    n = len(pts)
    if n < 3:
        return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    d = [f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"]
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = pts[(i - 1) % n] if closed or i > 0 else pts[0]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if closed or i + 2 < n else pts[-1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d.append(f"C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}")
    if closed:
        d.append("Z")
    return " ".join(d)


def poly_path(points):
    return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in points) + " Z"


def _noise(x, y, k):
    v = math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453
    return (v - math.floor(v)) * 2 - 1


def _on_map_edge(a, b):
    return (a[0] >= W and b[0] >= W) or (a[1] <= 0 and b[1] <= 0) or (a[0] <= 0 and b[0] <= 0) or (a[1] >= H and b[1] >= H)


def wobble(points, amp, seg, closed=True):
    """Unterteilt jede Kante und versetzt sie unregelmäßig. Das Ergebnis hängt nur von
    den Endpunkten der Kante ab, so dass benachbarte Regionen dieselbe Grenze bekommen."""
    pts = list(points)
    edges = zip(pts, pts[1:] + pts[:1]) if closed else zip(pts, pts[1:])
    out = []
    for a, b in edges:
        out.append(a)
        if _on_map_edge(a, b):
            continue
        p, q = (a, b) if a <= b else (b, a)
        length = math.hypot(q[0] - p[0], q[1] - p[1])
        n = max(1, int(length // seg))
        nx, ny = (-(q[1] - p[1]) / length, (q[0] - p[0]) / length) if length else (0, 0)
        mids = []
        for i in range(1, n):
            t = i / n
            off = amp * _noise(p[0] + q[0], p[1] + q[1], i) * math.sin(math.pi * t) ** 0.5
            mids.append((p[0] + (q[0] - p[0]) * t + nx * off, p[1] + (q[1] - p[1]) * t + ny * off))
        out.extend(mids if a <= b else mids[::-1])
    return out


COAST_SHAPE = wobble(COAST, amp=5, seg=11)
ISLAND_SHAPES = {k: wobble(v, amp=2.5, seg=9) for k, v in ISLANDS.items()}
REGION_SHAPES = {rid: wobble(poly, amp=6, seg=13) for rid, (_, poly) in REGIONS.items()}


def mountain_marks(line, step=15, size=7):
    """Kleine Bergsymbole entlang einer Kammlinie."""
    marks = []
    for (x1, y1), (x2, y2) in zip(line, line[1:]):
        length = math.hypot(x2 - x1, y2 - y1)
        count = max(1, int(length // step))
        for k in range(count):
            t = k / count
            x, y = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
            s = size * (0.8 + 0.4 * ((k * 7) % 3) / 2)
            marks.append(f"M{x - s:.1f},{y + s * 0.6:.1f} L{x:.1f},{y - s * 0.8:.1f} L{x + s:.1f},{y + s * 0.6:.1f}")
    return " ".join(marks)


def path_length_mid(line):
    mid = len(line) // 2
    (x1, y1), (x2, y2) = line[mid - 1], line[mid]
    return (x1 + x2) / 2, (y1 + y2) / 2, math.degrees(math.atan2(y2 - y1, x2 - x1))


def esc(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def map_body(highlight=(), scale=1.0, region_labels=True, detail=True):
    """Kartenebenen; scale passt Schrift und Strichstärken an den Ausschnitt an."""
    s = scale
    land_shapes = [smooth_path(COAST_SHAPE)] + [smooth_path(p) for p in ISLAND_SHAPES.values()]
    parts = []
    parts.append("<defs>")
    clip = "".join('<path d="' + d + '"/>' for d in land_shapes)
    parts.append(f'<clipPath id="land">{clip}</clipPath>')
    parts.append('<linearGradient id="eis" x1="0" y1="0" x2="0" y2="1">'
                 f'<stop offset="0" stop-color="{PALETTE["ice"]}" stop-opacity="0.95"/>'
                 f'<stop offset="1" stop-color="{PALETTE["ice"]}" stop-opacity="0"/></linearGradient>')
    parts.append("</defs>")
    parts.append(f'<rect x="-2000" y="-2000" width="5000" height="5000" fill="{PALETTE["sea"]}"/>')
    # Wellenlinien im Meer
    waves = []
    for y in range(40, H, 70):
        for x in range(-20, W, 120):
            off = (y // 70) % 2 * 60
            waves.append(f"M{x + off},{y} q8,-5 16,0 t16,0")
    parts.append(f'<path d="{" ".join(waves)}" fill="none" stroke="#b3c9d3" stroke-width="{1.2 * s:.2f}"/>')
    for d in land_shapes:
        parts.append(f'<path d="{d}" fill="{PALETTE["land"]}" stroke="{PALETTE["coast"]}" stroke-width="{2.2 * s:.2f}" stroke-linejoin="round"/>')
    parts.append(f'<rect x="0" y="0" width="{W}" height="120" fill="url(#eis)" clip-path="url(#land)"/>')
    # Regionsgrenzen
    parts.append(f'<g clip-path="url(#land)" fill="none" stroke="{PALETTE["border"]}" stroke-width="{1.2 * s:.2f}" stroke-dasharray="{5 * s:.1f} {4 * s:.1f}">')
    for rid in REGIONS:
        if rid != "maraskan":
            parts.append(f'<path d="{poly_path(REGION_SHAPES[rid])}"/>')
    parts.append("</g>")
    for hid in highlight:
        parts.append(f'<g clip-path="url(#land)"><path d="{poly_path(REGION_SHAPES[hid])}" fill="{PALETTE["hl_fill"]}" fill-opacity="0.2" '
                     f'stroke="{PALETTE["hl_stroke"]}" stroke-width="{3 * s:.2f}" stroke-linejoin="round"/></g>')
    # Flüsse
    for name, line in RIVERS:
        parts.append(f'<path d="{smooth_path(line, closed=False)}" fill="none" stroke="{PALETTE["river"]}" stroke-width="{2 * s:.2f}" stroke-linecap="round"/>')
    # Gebirge
    for name, line in MOUNTAINS:
        parts.append(f'<path d="{mountain_marks(line, 15 * s, 6 * s)}" fill="none" stroke="{PALETTE["mountain"]}" stroke-width="{1.5 * s:.2f}" stroke-linejoin="round"/>')
    font = "font-family=\"Georgia, 'Times New Roman', serif\""
    if detail:
        for name, line in MOUNTAINS:
            x, y, _ = path_length_mid(line)
            left = x > W - 140 or name in MOUNTAIN_LABELS_LEFT
            tx = x - 12 * s if left else x + 12 * s
            parts.append(f'<text x="{tx:.1f}" y="{y + 4 * s:.1f}" {font} font-size="{10 * s:.1f}" font-style="italic" fill="{PALETTE["mountain"]}" text-anchor="{"end" if left else "start"}">{esc(name)}</text>')
        for name, line in RIVERS:
            x, y, _ = path_length_mid(line)
            parts.append(f'<text x="{x:.1f}" y="{y - 5 * s:.1f}" {font} font-size="{9 * s:.1f}" font-style="italic" fill="{PALETTE["river"]}" text-anchor="middle">{esc(name)}</text>')
    for name, x, y, rot in SEAS:
        parts.append(f'<text x="{x}" y="{y}" {font} font-size="{13 * s:.1f}" font-style="italic" letter-spacing="{2 * s:.1f}" fill="#5f8398" text-anchor="middle" transform="rotate({rot} {x} {y})">{esc(name)}</text>')
    if region_labels:
        for rid, (x, y) in REGION_LABELS.items():
            name = REGIONS[rid][0]
            weight = "bold" if rid in highlight else "normal"
            parts.append(f'<text x="{x}" y="{y}" {font} font-size="{12 * s:.1f}" font-weight="{weight}" letter-spacing="{1.5 * s:.1f}" fill="{PALETTE["text"]}" fill-opacity="0.75" text-anchor="middle">{esc(name.upper())}</text>')
    for x, y, name, capital, left in CITIES:
        if capital:
            parts.append(f'<rect x="{x - 4 * s:.1f}" y="{y - 4 * s:.1f}" width="{8 * s:.1f}" height="{8 * s:.1f}" fill="{PALETTE["city"]}"/>')
        else:
            parts.append(f'<circle cx="{x}" cy="{y}" r="{3.5 * s:.1f}" fill="{PALETTE["city"]}"/>')
        anchor = "end" if left else "start"
        dx = -8 * s if left else 8 * s
        parts.append(f'<text x="{x + dx:.1f}" y="{y + 4 * s:.1f}" {font} font-size="{11 * s:.1f}" fill="{PALETTE["text"]}" text-anchor="{anchor}" '
                     f'paint-order="stroke" stroke="{PALETTE["land"]}" stroke-width="{3 * s:.1f}">{esc(name)}</text>')
    return "\n".join(parts)


def compass(x, y, s):
    return (f'<g transform="translate({x} {y}) scale({s})" fill="{PALETTE["text"]}">'
            '<path d="M0,-22 L5,0 L0,4 L-5,0 Z"/><path d="M0,22 L5,0 L0,-4 L-5,0 Z" fill-opacity="0.35"/>'
            '<text x="0" y="-26" font-family="Georgia, serif" font-size="11" text-anchor="middle">N</text></g>')


def svg_doc(view, body, width):
    vx, vy, vw, vh = view
    height = round(width * vh / vw)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx:.0f} {vy:.0f} {vw:.0f} {vh:.0f}" width="{width}" height="{height}" role="img">\n'
            f"{body}\n</svg>\n")


def write(name, content):
    with open(os.path.join(OUT_DIR, name), "w", encoding="utf-8") as fh:
        fh.write(content)


def overview():
    body = map_body()
    body += "\n" + compass(830, 1150, 1.3)
    body += (f'\n<text x="20" y="1205" font-family="Georgia, serif" font-size="11" fill="{PALETTE["text"]}" fill-opacity="0.7">'
             "Schematische Karte, nicht maßstabsgetreu · Aventurien um 1000 BF</text>")
    write("aventurien.svg", svg_doc((0, 0, W, H), body, W))


def region_map(name, rids, pad, markers):
    if rids:
        pts = [p for rid in rids for p in REGIONS[rid][1]]
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        x0, y0 = max(min(xs) - pad, -40), max(min(ys) - pad, -10)
        x1, y1 = min(max(xs) + pad, W + 40), min(max(ys) + pad, H)
    else:
        x0, y0, x1, y1 = 0, 0, W, H
    vw, vh = x1 - x0, y1 - y0
    # Teilkarten mindestens etwas breiter als hoch, damit der Ausschnitt nicht zu schmal wird
    if rids and vw < vh * 1.1:
        extra = vh * 1.1 - vw
        x0 -= extra / 2
        vw = vh * 1.1
    s = max(vw / 600, 0.45)
    body = map_body(highlight=rids, scale=s)
    for mx, my, r, label in markers:
        body += (f'\n<circle cx="{mx}" cy="{my}" r="{r}" fill="{PALETTE["hl_fill"]}" fill-opacity="0.2" stroke="{PALETTE["hl_stroke"]}" stroke-width="{2.5 * s:.2f}"/>'
                 f'\n<text x="{mx}" y="{my + r + 14 * s:.1f}" font-family="Georgia, serif" font-size="{12 * s:.1f}" font-weight="bold" fill="{PALETTE["hl_stroke"]}" text-anchor="middle" '
                 f'paint-order="stroke" stroke="{PALETTE["land"]}" stroke-width="{3 * s:.1f}">{esc(label)}</text>')
    if rids:
        # Übersichtskärtchen unten rechts
        inset_w = vw * 0.16
        k = inset_w / W
        ix, iy = x0 + vw - inset_w - 8 * s, y0 + vh - H * k - 8 * s
        body += (f'\n<g transform="translate({ix:.1f} {iy:.1f}) scale({k:.4f})">'
                 f'<rect x="0" y="0" width="{W}" height="{H}" fill="{PALETTE["sea"]}" stroke="{PALETTE["coast"]}" stroke-width="{4 / k * s * 0.15:.1f}"/>'
                 f'<path d="{smooth_path(COAST_SHAPE)}" fill="{PALETTE["land"]}" stroke="{PALETTE["coast"]}" stroke-width="6"/>'
                 f'<path d="{smooth_path(ISLAND_SHAPES["maraskan"])}" fill="{PALETTE["land"]}" stroke="{PALETTE["coast"]}" stroke-width="6"/>'
                 f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{vw:.1f}" height="{vh:.1f}" fill="{PALETTE["hl_fill"]}" fill-opacity="0.25" stroke="{PALETTE["hl_stroke"]}" stroke-width="14"/>'
                 "</g>")
    body += "\n" + compass(x0 + 26 * s, y0 + 40 * s, s)
    write(f"{name}.svg", svg_doc((x0, y0, vw, vh), body, 600))


if __name__ == "__main__":
    overview()
    for name, (rids, pad, markers) in REGION_PAGES.items():
        region_map(name, rids, pad, markers)
    print("Karten geschrieben nach", OUT_DIR)
