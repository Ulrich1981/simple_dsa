#!/usr/bin/env python3
"""Erzeugt die Aventurien-Karte und die Regionsausschnitte als SVG.

Die Geodaten (Küsten, Regionen, Flüsse, Gebirge, Orte) stehen in kartendaten.py. Sie
werden mit avesmaps_import.py von avesmaps.de geholt; Grundlage ist die offizielle
Aventurienkarte aus dem Ulisses-Kartenpaket (Lizenz:
https://de.wiki-aventurica.de/wiki/Kartenpaket/Lizenz, nicht-kommerziell, Fanprojekt).
Aufruf aus dem Repo-Root:  python3 welt/karte/karten.py
Schreibt welt/karte/aventurien.svg und welt/karte/<region>.svg.
Eine neue Region braucht einen Eintrag in REGIONEN (avesmaps_import.py) und in
REGION_PAGES (Ausschnitt, der erzeugt wird).
"""

import math
import os

from kartendaten import (AREAS, CITIES, COAST, H, ISLANDS, LANDSCAPES, MOUNTAINS, PLATEAUS, POINTS, PROVINCE_LABELS, PROVINCE_LINES,
                         REGION_LABELS, REGIONS, RIVERS, SEAS, W)

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
LIZENZ = "https://de.wiki-aventurica.de/wiki/Kartenpaket/Lizenz"

MOUNTAIN_LABELS_LEFT = {"Ehernes Schwert"}


def marker(name, radius, label=None, side="below"):
    """Markierung; side legt fest, wo die Beschriftung steht: below, above, left oder right."""
    x, y = POINTS[name]
    return (x, y, radius, label or name, side)


def flaeche(key, label, at=None, dashed=False):
    """Flächenmarkierung aus AREAS; at = Kartenpunkt (x, y) der Beschriftung, sonst Mitte der größten Teilfläche."""
    return ("area", AREAS[key], label, at, dashed)


# Regionsseiten: Dateiname -> (hervorgehobene Regionen, Rand in Pixeln, Markierungen aus marker() und flaeche()).
# Ohne Regionen zeigt der Ausschnitt den ganzen Kontinent.
REGION_PAGES = {
    "thorwal": (["thorwal"], 60, []),
    "mittelreich": (["mittelreich"], 40, []),
    # Provinzen des Mittelreichs (Flächen aus province_areas)
    "garetien": (["garetien"], 60, []),
    "kosch": (["kosch"], 80, []),
    "nordmarken": (["nordmarken"], 70, []),
    "albernia": (["albernia"], 70, []),
    "windhag": (["windhag"], 80, []),
    "almada": (["almada"], 70, []),
    "weiden": (["weiden"], 60, []),
    "greifenfurt": (["greifenfurt"], 70, []),
    "darpatien": (["darpatien"], 60, []),
    "tobrien": (["tobrien"], 60, []),
    "beilunk": (["beilunk"], 80, []),
    "warunk": (["warunk"], 90, []),
    "liebliches-feld": (["liebliches_feld"], 60, []),
    "nostria-andergast": (["nostria_andergast"], 70, []),
    "svellttal-orkland": (["svellttal", "orkland"], 50, []),
    "bornland": (["bornland"], 50, []),
    "hoher-norden": (["hoher_norden"], 30, []),
    "tulamidenlande": (["tulamidenlande"], 40, []),
    "khom": (["khom"], 50, []),
    "aranien": (["aranien"], 70, []),
    "maraskan": (["maraskan"], 80, []),
    "al-anfa": (["al_anfa"], 40, []),
    "zwergen-elfenlande": ([], 0, [
        marker("Amboss", 26, "Tosch Mur (Amboss)"), marker("Kosch", 24), marker("Xorlosch", 18, side="left"),
        marker("Lorgolosch", 22),
        marker("Salamandersteine", 30), marker("Grüne Ebene", 24, "Steppenelfen"),
        flaeche("Ewiges Eis", "Firnelfen (ewiges Eis)", POINTS["Firnelfen"]), flaeche("Auelfen", "Auelfen", POINTS["Auelfen"]),
        flaeche("Brobim", "Brobim (Wilde Zwerge)", POINTS["Brobim"], dashed=True),
    ]),
}

# ---------------------------------------------------------------------------

PALETTE = {
    "sea": "#cfdfe6", "land": "#f1e7cc", "coast": "#7d6a4b", "ice": "#ffffff",
    "river": "#6f97b0", "mountain": "#8a7558", "text": "#3b3226", "city": "#3b3226",
    "hl_fill": "#b5432b", "hl_stroke": "#8c2a17", "border": "#a9967a",
    "plateau": "#dca58f", "plateau_rim": "#9a5b46", "plateau_text": "#6e3424",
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


def _ring_area(ring):
    return sum(ring[i - 1][0] * ring[i][1] - ring[i][0] * ring[i - 1][1] for i in range(len(ring))) / 2


def _inside(x, y, ring):
    res = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
            res = not res
    return res


def province_areas():
    """Flächen der Provinzen: die Felder, in die die Provinzgrenzen den Umriss des Mittelreichs teilen.
    Umriss und Grenzen teilen sich ihre Knotenpunkte (beide stammen aus derselben Einteilung im
    Importskript); jede Fläche gehört der Provinz, deren Beschriftungspunkt in ihr liegt."""
    outline = REGIONS["mittelreich"][1]
    lines = [outline + outline[:1]] + PROVINCE_LINES
    nbrs = {}
    for line in lines:
        for a, b in zip(line, line[1:]):
            if a != b:
                nbrs.setdefault(a, set()).add(b)
                nbrs.setdefault(b, set()).add(a)
    # Wo eine Grenze an einem Binnengewässer unterbrochen ist, die beiden losen Enden verbinden
    loose = [v for v, ns in nbrs.items() if len(ns) == 1]
    while len(loose) > 1:
        a = loose.pop()
        b = min(loose, key=lambda v: math.dist(a, v))
        loose.remove(b)
        nbrs[a].add(b)
        nbrs[b].add(a)
    angle = lambda a, b: math.atan2(b[1] - a[1], b[0] - a[0])
    order = {v: sorted(ns, key=lambda n, v=v: angle(v, n)) for v, ns in nbrs.items()}
    seen, faces = set(), []
    for u in nbrs:
        for v in nbrs[u]:
            if (u, v) in seen:
                continue
            face, a, b = [], u, v
            while (a, b) not in seen:
                seen.add((a, b))
                face.append(a)
                ns = order[b]
                a, b = b, ns[(ns.index(a) - 1) % len(ns)]  # nächste Kante im Uhrzeigersinn
            faces.append(face)
    faces = [f for f in faces if _ring_area(f) > 0]
    areas = {}
    for key, (_, x, y) in PROVINCE_LABELS.items():
        if key in REGIONS:  # Maraskan ist Provinz, aber eine eigene Region
            continue
        hits = [f for f in faces if _inside(x, y, f)]
        if hits:
            areas[key] = min(hits, key=_ring_area)
    return areas


COAST_SHAPE = COAST
ISLAND_SHAPES = ISLANDS
REGION_SHAPES = {rid: wobble(poly, amp=1.5, seg=13) for rid, (_, poly) in REGIONS.items()}
PROVINCE_AREAS = province_areas()
REGION_SHAPES.update({key: wobble(ring, amp=1.5, seg=13) for key, ring in PROVINCE_AREAS.items()})
PROVINCE_SHAPES = [wobble(line, amp=1.5, seg=13, closed=False) for line in PROVINCE_LINES]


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
    # Provinzgrenzen des Mittelreichs
    parts.append(f'<g clip-path="url(#land)" fill="none" stroke="{PALETTE["border"]}" stroke-width="{0.9 * s:.2f}" '
                 f'stroke-dasharray="{1.2 * s:.1f} {2.4 * s:.1f}" stroke-linecap="round">')
    for line in PROVINCE_SHAPES:
        parts.append('<path d="M' + " L".join(f"{x:.1f},{y:.1f}" for x, y in line) + '"/>')
    parts.append("</g>")
    for hid in highlight:
        parts.append(f'<g clip-path="url(#land)"><path d="{poly_path(REGION_SHAPES[hid])}" fill="{PALETTE["hl_fill"]}" fill-opacity="0.2" '
                     f'stroke="{PALETTE["hl_stroke"]}" stroke-width="{3 * s:.2f}" stroke-linejoin="round"/></g>')
    # Hochebenen mit Steilrand (wie der Gor auf der offiziellen Karte): Schattenkante, Fläche, Name
    for name, ring in PLATEAUS:
        d = smooth_path(ring)
        parts.append(f'<path d="{d}" transform="translate({1.2 * s:.1f} {1.8 * s:.1f})" fill="{PALETTE["plateau_rim"]}"/>')
        parts.append(f'<path d="{d}" fill="{PALETTE["plateau"]}" stroke="{PALETTE["plateau_rim"]}" stroke-width="{0.8 * s:.2f}"/>')
        cx = sum(p[0] for p in ring) / len(ring)
        cy = sum(p[1] for p in ring) / len(ring)
        parts.append(f'<text x="{cx:.1f}" y="{cy + 3.5 * s:.1f}" font-family="Georgia, serif" font-size="{9.5 * s:.1f}" '
                     f'letter-spacing="{2 * s:.1f}" fill="{PALETTE["plateau_text"]}" text-anchor="middle">{esc(name.upper())}</text>')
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
            tx = min(x - 12 * s, W - 10) if left else x + 12 * s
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
    if region_labels:
        for name, x, y in LANDSCAPES:
            parts.append(f'<text x="{x}" y="{y}" {font} font-size="{10.5 * s:.1f}" font-style="italic" letter-spacing="{2 * s:.1f}" '
                         f'fill="{PALETTE["mountain"]}" text-anchor="middle">{esc(name)}</text>')
    if region_labels:
        for key, (name, x, y) in PROVINCE_LABELS.items():
            weight = ' font-weight="bold"' if key in highlight and key not in REGIONS else ""
            parts.append(f'<text x="{x}" y="{y}" {font} font-size="{9.5 * s:.1f}" font-style="italic"{weight} fill="{PALETTE["text"]}" '
                         f'fill-opacity="0.6" text-anchor="middle">{esc(name)}</text>')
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
    body += "\n" + compass(W - 50, H - 90, 1.3)
    footer = [("Aventurien um 1000 BF · Fanprojekt", 12), ("vereinfacht nach avesmaps.de und der offiziellen Karte", 10),
              ("von Ina Kramer (Ulisses Spiele); Lizenz Ulisses-Kartenpaket:", 10), (LIZENZ, 10)]
    for k, (line, size) in enumerate(footer):
        body += (f'\n<text x="20" y="{24 + 15 * k}" font-family="Georgia, serif" font-size="{size}" '
                 f'fill="{PALETTE["text"]}" fill-opacity="0.7">{esc(line)}</text>')
    write("aventurien.svg", svg_doc((0, 0, W, H), body, W))


def area_marker(rings, label, at, dashed, s):
    dash = f' stroke-dasharray="{6 * s:.1f} {4 * s:.1f}"' if dashed else ""
    d = " ".join(smooth_path(r) for r in rings)
    if at is None:
        big = max(rings, key=lambda r: abs(sum(r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1] for i in range(len(r)))))
        at = (sum(p[0] for p in big) / len(big), sum(p[1] for p in big) / len(big))
    return (f'<path clip-path="url(#land)" d="{d}" fill="{PALETTE["hl_fill"]}" fill-opacity="0.2" fill-rule="nonzero" stroke="{PALETTE["hl_stroke"]}" '
            f'stroke-width="{1.8 * s:.2f}" stroke-linejoin="round"{dash}/>'
            f'\n<text x="{at[0]:.1f}" y="{at[1]:.1f}" font-family="Georgia, serif" font-size="{12 * s:.1f}" font-weight="bold" '
            f'fill="{PALETTE["hl_stroke"]}" text-anchor="middle" paint-order="stroke" stroke="{PALETTE["land"]}" '
            f'stroke-width="{3 * s:.1f}">{esc(label)}</text>')


def region_map(name, rids, pad, markers):
    if rids:
        pts = [p for rid in rids for p in (REGIONS[rid][1] if rid in REGIONS else PROVINCE_AREAS[rid])]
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
    for m in markers:
        if m[0] == "area":
            body += "\n" + area_marker(*m[1:], s)
            continue
        mx, my, r, label, side = m
        lx, ly, anchor = {
            "below": (mx, my + r + 14 * s, "middle"),
            "above": (mx, my - r - 6 * s, "middle"),
            "left": (mx - r - 4 * s, my + 4 * s, "end"),
            "right": (mx + r + 4 * s, my + 4 * s, "start"),
        }[side]
        body += (f'\n<circle cx="{mx}" cy="{my}" r="{r}" fill="{PALETTE["hl_fill"]}" fill-opacity="0.2" stroke="{PALETTE["hl_stroke"]}" stroke-width="{2.5 * s:.2f}"/>'
                 f'\n<text x="{lx:.1f}" y="{ly:.1f}" font-family="Georgia, serif" font-size="{12 * s:.1f}" font-weight="bold" fill="{PALETTE["hl_stroke"]}" text-anchor="{anchor}" '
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
