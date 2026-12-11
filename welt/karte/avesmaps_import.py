#!/usr/bin/env python3
"""Holt Küsten, Regionen, Gebirge, Flüsse und Orte von avesmaps.de und schreibt kartendaten.py.

Aufruf aus dem Repo-Root:  python3 welt/karte/avesmaps_import.py [CACHE_DIR]
Danach die Karten neu erzeugen:  python3 welt/karte/karten.py

avesmaps.de ist ein Fanprojekt auf Grundlage der offiziellen Aventurienkarte
(Ulisses-Kartenpaket, Lizenz: https://de.wiki-aventurica.de/wiki/Kartenpaket/Lizenz).
Koordinaten bei avesmaps: x nach Osten, y nach Norden, Kontinent etwa 0..1024.
"""

import json
import math
import os
import struct
import subprocess
import sys
import time
import urllib.parse
from collections import deque

BASE = "https://avesmaps.de"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "kartendaten.py")
CACHE = sys.argv[1] if len(sys.argv) > 1 else None

# Ausschnitt in avesmaps-Koordinaten und Maßstab der Karte
X0, YTOP, YBOTTOM, S = 235.0, 1024.0, 40.0, 1.354
W = 880
H = round((YTOP - YBOTTOM) * S)
CELL = 2.0  # Rasterweite für die Regionsgrenzen (avesmaps-Einheiten)

KONTINENT = "9188801c-92e6-4fbf-a6d5-794b7433f846"
# Regionen der Karte: (Anzeigename, avesmaps-Gebiete). Reihenfolge = Vorrang bei Überlappung.
REGIONEN = [
    ("maraskan", "Maraskan", ["0b303e39-035d-4728-8230-7f159ba6f129"]),
    ("aranien", "Aranien", ["d5bddee8-728a-4c97-9022-eccae7c76a5f"]),
    ("khom", "Khôm", ["144e1d29-1b03-493d-b5f2-19a704362a8a"]),
    ("nostria_andergast", "Nostria und Andergast", ["32cec74c-4752-4a75-866d-56d4127b84d0"]),
    ("liebliches_feld", "Liebliches Feld", ["27fdc116-e80a-48f6-b99a-0d4d75e58563"]),
    ("thorwal", "Thorwal", ["b4a68cf9-1a8a-484a-9572-d052cc996a62"]),
    ("gjalskerland", "Gjalskerland", ["dea1d736-a3af-440f-b164-a5a731a83178"]),
    ("orkland", "Orkland", ["3e480a10-441c-4d71-8627-11ba1cc173d9"]),
    ("svellttal", "Svellttal", ["6214b3b8-0a95-42e5-a2d0-9bd7d4969f7b"]),
    ("bornland", "Bornland", ["4e46a827-2a8e-49c9-bdff-f420ae830b1a"]),
    ("al_anfa", "Al'Anfa und der Süden", ["76f556e0-113a-407f-af3f-ae5f826eb137"]),
    ("tulamidenlande", "Tulamidenlande", ["85e650b9-f7ec-42b8-abff-200bef113bc8"]),
    ("mittelreich", "Mittelreich", []),  # Fläche = Provinzen (PROVINZEN), Rest geht an die Nachbarn
    ("hoher_norden", "Hoher Norden", [
        "1f7bedc0-d05f-44d0-a57e-3cc247c5ca05",  # Nivesenland
        "87bc9d56-5f15-41f2-87d8-1faba6dcbd5c",  # Nordaventurien
    ]),
]
# Provinzen des Mittelreichs um 1000 BF (Wiki Aventurica, Provinzhistorie "Stand 1000 BF").
# avesmaps zeigt die politische Lage von 1049 BF; die Provinzen von 1000 BF werden daraus zusammengesetzt:
# Darpatien (794-1028/29 BF) = Rabenmark + Rommilyser Mark + die früheren Trollzacken-Baronien von Perricum;
# die Baronien der Edelgrafschaft Perricum gehörten zu Garetien; Transysilien und Tobimora lagen in Tobrien;
# die Markgrafschaft Beilunk (981/982-1022 BF) entspricht ungefähr der späteren Sonnenmark.
# Einträge: Gebietsname bei avesmaps, oder (übergeordnetes Gebiet, Gebietsname) für Baronien.
PERRICUM = "Markgrafschaft Perricum"
PROVINZEN = [
    ("garetien", "Garetien", ["Königreich Garetien"] + [(PERRICUM, "Baronie " + b) for b in (
        "Brendiltal", "Dürsten-Darrenfurt", "Kaiserlich Gerbenwald", "Gnitzenkuhl", "Haselhain", "Sturmfels",
        "Wasserburg", "Weißbarûn")] + [(PERRICUM, "Land Perrinmarsch")]),
    ("darpatien", "Darpatien", ["Markgrafschaft Rabenmark", "Markgrafschaft Rommilyser Mark"] + [
        (PERRICUM, "Baronie " + b) for b in (
            "Arvepass", "Bergthann", "Gluckenhang", "Knoppsberg", "Trollnase", "Vellberg", "Zackenberg",
            "Kaiserlich Efferdsträne")]),
    ("tobrien", "Tobrien", ["Herzogtum Tobrien", "Herzogtum Transysilien", "Fürstkomturei Tobimora"]),
    ("beilunk", "Beilunk", ["Markgrafschaft Sonnenmark"]),
    ("warunk", "Warunk", ["Markgrafschaft Warunk"]),
    ("greifenfurt", "Greifenfurt", ["Markgrafschaft Greifenfurt"]),
    ("weiden", "Weiden", ["Herzogtum Weiden"]),
    ("kosch", "Kosch", ["Fürstentum Kosch"]),
    ("nordmarken", "Nordmarken", ["Herzogtum Nordmarken"]),
    ("windhag", "Windhag", ["Markgrafschaft Windhag"]),
    ("albernia", "Albernia", ["Fürstentum Albernia"]),
    ("almada", "Almada", ["Fürstentum Almada"]),
]
GEBIETE_STAND = "f1e985f68410"  # Revision der avesmaps-Gebietskacheln
# Orte: Name, Hauptstadt?, Beschriftung links?
ORTE = [
    ("Gareth", True, False), ("Vinsalt", True, False), ("Kuslik", False, True), ("Havena", False, False),
    ("Thorwal", True, False), ("Prem", False, True), ("Olport", False, True), ("Festum", True, True),
    ("Lowangen", False, False), ("Fasar", False, False), ("Khunchom", False, False), ("Mherwed", True, False),
    ("Zorgan", True, False), ("Al'Anfa", True, False), ("Brabak", False, False), ("Mengbilla", False, True),
    ("Punin", False, False), ("Andergast", False, False), ("Nostria", False, False), ("Perricum", False, False),
]
FLUESSE = [("Großer Fluss", "Der Große Fluss"), ("Yaquir", "Yaquir"), ("Mhanadi", "Mhanadi"), ("Born", "Born"),
           ("Darpat", "Darpat"), ("Svellt", "Svellt"), ("Kvill", "Kvill")]
GEBIRGE = ["Ehernes Schwert", "Raschtulswall", "Amboss", "Koschberge", "Salamandersteine", "Eternen",
           "Rote Sichel", "Finsterkamm", "Windhagberge", "Regengebirge"]
# Punkte für Markierungen und Beschriftungen (avesmaps-Koordinaten)
PUNKTE = {
    "Salamandersteine": (581, 722), "Grüne Ebene": (651, 752), "Firnelfen": (565, 910), "Brobim": (690, 885), "Auelfen": (619, 775),
    "Amboss": (494, 479), "Kosch": (466, 532), "Xorlosch": (423, 487), "Lorgolosch": (710, 522),
}
# Flächen für Markierungen (Siedlungsgebiete von Völkern): Schlüssel -> avesmaps-Landschaften (Name, Untertyp).
# Ewiges Eis: alle Eiswüsten des Nordens (Firnelfen, Wiki Aventurica: "verstreut im ewigen Eis").
# Auelfen: Hauptgebiet "nördlich der Salamandersteine bis zum Alavi-See" (Wiki Aventurica, Auelfen).
# Brobim: Infobox "Verbreitung" bei Wiki Aventurica; Murkhall liegt in den Eiszinnen.
FLAECHEN = {
    "Ewiges Eis": [("Eiswüste von Yeti-Land", "eislandschaft"), ("Eiswüste der Nebelzinnen", "eislandschaft"),
                   ("Eiswüste der Firnklippten", "eislandschaft"), ("Eiswüste des Firunsfingers", "eislandschaft"),
                   ("Eiswüste der Grimmfrostöde", "eislandschaft"), ("Ewiges Eis der Eiszinnen", "eislandschaft"),
                   ("Eiswüste des Ehernen Schwerts", "eislandschaft")],
    "Auelfen": [("Auen des Kvill", "auenlandschaft"), ("Westliche Kvillauen", "auenlandschaft"),
                ("Östliche Kvillauen", "auenlandschaft"), ("Auen des Oblomon", "auenlandschaft"), ("Alavi-See", "see")],
    "Brobim": [("Eiszinnen", "gebirge"), ("Cor-Berge", "gebirge"), ("Gipfel der Nordwalser Höhen", "gebirge"),
               ("Ehernes Schwert", "gebirge"), ("Grimmfrostöde", "region")],
}
# Flächen, die als konvexe Hülle ihrer Teile gezeichnet werden (Auen sind im Kartenmaßstab nur schmale Streifen)
FLAECHEN_HUELLE = {"Auelfen"}
# Beschriftungen, die nicht an der automatisch gefundenen Stelle stehen sollen (avesmaps-Koordinaten)
BESCHRIFTUNG = {"liebliches_feld": (420, 340), "maraskan": (745, 400), "al_anfa": (530, 100), "bornland": (770, 740)}
# Landschaften, die als Name auf der Karte stehen (avesmaps-Suche, Art "landschaft", Untertyp "region");
# optional mit eigener Position (avesmaps-Koordinaten), wenn die Mitte schon belegt ist
LANDSCHAFTEN = [("Gorien", (629, 400))]  # Mitte Goriens ist der Gor
# Hochebenen mit Steilrand, gezeichnet wie auf der offiziellen Karte (Fläche mit Schattenkante): (Suchname, Beschriftung)
HOCHEBENEN = [("Gorische Wüste", "Gor")]
PROVINZ_BESCHRIFTUNG = {"garetien": (553, 507), "almada": (482, 444), "windhag": (375, 488), "greifenfurt": (512, 588)}
MEERE = [("Meer der Sieben Winde", 255, 560, -90), ("Perlenmeer", 840, 560, 0),
         ("Südmeer", 640, 160, 0), ("Golf von Perricum", 765, 492, 0)]


# --------------------------------------------------------------------------- Abruf

def fetch(path, binary=False):
    key = urllib.parse.quote(path, safe="")[:180]
    if CACHE:
        os.makedirs(CACHE, exist_ok=True)
        fn = os.path.join(CACHE, key)
        if os.path.exists(fn):
            with open(fn, "rb") as fh:
                data = fh.read()
            return data if binary else json.loads(data)
    # curl statt urllib: urllib hängt bei diesem Server oft eine Minute beim Verbindungsaufbau
    data = subprocess.run(["curl", "-sfL", "-m", "60", "-A", "simple-dsa-karten/1.0", BASE + path],
                          check=True, capture_output=True).stdout
    time.sleep(0.2)
    if CACHE:
        with open(fn, "wb") as fh:
            fh.write(data)
    return data if binary else json.loads(data)


def search(name, kind=None, subtype=None):
    hits = fetch("/api/search?" + urllib.parse.urlencode({"q": name}))["hits"]
    for h in hits:
        if h["name"] == name and (kind is None or h["kind"] == kind) and (subtype is None or h.get("subtype") == subtype):
            return h
    raise SystemExit(f"nicht gefunden: {name}")


def outlines(ids):
    q = urllib.parse.urlencode({"ids": ",".join(ids), "z": "2", "smooth": "true"})
    res = {}
    for f in fetch("/api/areas/outline?" + q)["features"]:
        g = f["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        res[f["properties"]["region_public_id"]] = polys
    return res


# --------------------------------------------------------------------------- Vektorkacheln

def _varint(b, i):
    r = s = 0
    while True:
        c = b[i]
        i += 1
        r |= (c & 0x7F) << s
        s += 7
        if c < 0x80:
            return r, i


def _fields(b):
    i = 0
    while i < len(b):
        key, i = _varint(b, i)
        f, t = key >> 3, key & 7
        if t == 0:
            v, i = _varint(b, i)
        elif t == 2:
            n, i = _varint(b, i)
            v = b[i:i + n]
            i += n
        elif t == 5:
            v = b[i:i + 4]
            i += 4
        elif t == 1:
            v = b[i:i + 8]
            i += 8
        else:
            raise ValueError(t)
        yield f, v


def _packed(b):
    out, i = [], 0
    while i < len(b):
        v, i = _varint(b, i)
        out.append(v)
    return out


def _value(b):
    for f, v in _fields(b):
        if f == 1:
            return v.decode()
        if f == 2:
            return struct.unpack("<f", v)[0]
        if f == 3:
            return struct.unpack("<d", v)[0]
        if f == 6:
            return (v >> 1) ^ -(v & 1)
        return v


def mvt_lines(data, z=0, tx=0, ty=0):
    """Linien aus einer Mapbox-Vektorkachel: [(props, [[(x, y), ...], ...])] in avesmaps-Koordinaten."""
    out = []
    size = 1024.0 / 2 ** z
    for f, layer in _fields(data):
        if f != 3:
            continue
        keys, vals, feats, extent = [], [], [], 4096
        for lf, lv in _fields(layer):
            if lf == 5:
                extent = lv
            elif lf == 3:
                keys.append(lv.decode())
            elif lf == 4:
                vals.append(_value(lv))
            elif lf == 2:
                feats.append(lv)
        for fb in feats:
            tags, geom = [], []
            for ff, fv in _fields(fb):
                if ff == 2:
                    tags = _packed(fv)
                elif ff == 4:
                    geom = _packed(fv)
            props = {keys[tags[k]]: vals[tags[k + 1]] for k in range(0, len(tags), 2)}
            x = y = 0
            parts, i = [], 0
            while i < len(geom):
                op, cnt = geom[i] & 7, geom[i] >> 3
                i += 1
                for _ in range(cnt if op in (1, 2) else 0):
                    dx, dy = geom[i], geom[i + 1]
                    i += 2
                    x += (dx >> 1) ^ -(dx & 1)
                    y += (dy >> 1) ^ -(dy & 1)
                    if op == 1:
                        parts.append([])
                    parts[-1].append((tx * size + x * size / extent, 1024.0 - (ty * size + y * size / extent)))
            out.append((props, parts))
    return out


# --------------------------------------------------------------------------- Geometrie

def to_map(x, y):
    return (round((x - X0) * S, 1), round((YTOP - y) * S, 1))


def signed_area(ring):
    return sum(ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1] for i in range(len(ring) - 1)) / 2


def inside(x, y, ring):
    res = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
            res = not res
    return res


def area(ring):
    return abs(sum(ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1] for i in range(len(ring) - 1))) / 2


def simplify(pts, tol):
    """Douglas-Peucker mit festen Endpunkten."""
    if len(pts) < 3:
        return list(pts)
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1
        n = math.hypot(dx, dy)
        best, idx = 0.0, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * (px - x1) - dx * (py - y1)) / n if n else math.hypot(px - x1, py - y1)
            if d > best:
                best, idx = d, i
        if best > tol:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]


def convex_hull(pts):
    """Konvexe Hülle (Andrew's monotone chain), gegen den Uhrzeigersinn."""
    pts = sorted(set(map(tuple, pts)))

    def half(seq):
        out = []
        for p in seq:
            while len(out) >= 2 and ((out[-1][0] - out[-2][0]) * (p[1] - out[-2][1])
                                     - (out[-1][1] - out[-2][1]) * (p[0] - out[-2][0])) <= 0:
                out.pop()
            out.append(p)
        return out[:-1]
    return half(pts) + half(pts[::-1])


def simplify_ring(ring, tol):
    ring = ring[:-1] if ring[0] == ring[-1] else ring
    far = max(range(len(ring)), key=lambda i: (ring[i][0] - ring[0][0]) ** 2 + (ring[i][1] - ring[0][1]) ** 2)
    return simplify(ring[:far + 1], tol)[:-1] + simplify(ring[far:] + ring[:1], tol)[:-1]


def ridge(polys, step=22):
    """Kammlinie eines Gebirges: Mittellinie entlang der Hauptachse des Umrisses."""
    pts = [p for poly in polys for p in poly[0]]
    mx = sum(p[0] for p in pts) / len(pts)
    my = sum(p[1] for p in pts) / len(pts)
    sxx = sum((p[0] - mx) ** 2 for p in pts)
    syy = sum((p[1] - my) ** 2 for p in pts)
    sxy = sum((p[0] - mx) * (p[1] - my) for p in pts)
    ang = 0.5 * math.atan2(2 * sxy, sxx - syy)
    ux, uy = math.cos(ang), math.sin(ang)
    proj = [((p[0] - mx) * ux + (p[1] - my) * uy, p) for p in pts]
    lo, hi = min(t for t, _ in proj), max(t for t, _ in proj)
    n = max(2, int((hi - lo) // step) + 1)
    line = []
    for k in range(n):
        a = lo + (hi - lo) * k / n
        b = lo + (hi - lo) * (k + 1) / n
        sel = [p for t, p in proj if a <= t <= b]
        if sel:
            line.append((sum(p[0] for p in sel) / len(sel), sum(p[1] for p in sel) / len(sel)))
    return line


def fill_rows(rings, nx, ny):
    """Zellen (c, r), deren Mittelpunkt in den Ringen liegt (gerade-ungerade-Regel)."""
    edges = []
    for ring in rings:
        for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
            if y1 != y2:
                edges.append((x1, y1, x2, y2))
    cells = set()
    for r in range(ny):
        y = YTOP - (r + 0.5) * CELL
        xs = sorted(x1 + (y - y1) * (x2 - x1) / (y2 - y1) for x1, y1, x2, y2 in edges if (y1 > y) != (y2 > y))
        for a, b in zip(xs[0::2], xs[1::2]):
            c0 = max(0, math.ceil((a - X0) / CELL - 0.5))
            c1 = min(nx - 1, math.floor((b - X0) / CELL - 0.5))
            for c in range(c0, c1 + 1):
                cells.add((c, r))
    return cells


def chain_river(parts, tol=4.0):
    """Teilstücke eines Flusses zu einer Linie verbinden, jeweils am nächsten Ende."""
    segs = [list(p) for p in parts if len(p) > 1]
    if not segs:
        return []
    line = max(segs, key=len)
    segs.remove(line)
    dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
    while segs:
        best = None
        for s in segs:
            for cand in (s, s[::-1]):
                for at_end in (True, False):
                    d = dist(line[-1], cand[0]) if at_end else dist(line[0], cand[-1])
                    if best is None or d < best[0]:
                        best = (d, s, cand, at_end)
        d, s, cand, at_end = best
        if d > tol:
            break
        line = line + cand[1:] if at_end else cand[:-1] + line
        segs.remove(s)
    return line


# --------------------------------------------------------------------------- Aufbau

def main():
    nx = int(math.ceil(W / S / CELL))
    ny = int(math.ceil((YTOP - YBOTTOM) / CELL))

    ids = [KONTINENT] + [i for _, _, l in REGIONEN for i in l]
    geo = {}
    for k in range(0, len(ids), 20):
        geo.update(outlines(ids[k:k + 20]))

    # Küste
    main_ring = max((p[0] for p in geo[KONTINENT]), key=area)
    coast = [to_map(*p) for p in simplify_ring(main_ring, 1.0)]
    land_rings = [main_ring]
    land = fill_rows(land_rings, nx, ny)

    # Inseln: Löcher in den Meeresflächen der Wasserkachel
    islands, seen = {}, []
    for props, parts in mvt_lines(fetch("/tiles/vector/terrain_water_tile/0/0/0", binary=True)):
        if props.get("region_type") != "meer" or not parts:
            continue
        outer = signed_area(parts[0] + parts[0][:1])  # erster Ring = Außenring (MVT)
        for ring in parts[1:]:
            ring = tuple(ring + ring[:1])
            sa = signed_area(ring)
            if (sa > 0) == (outer > 0):
                continue
            if abs(sa) < 3:
                continue
            cx = sum(p[0] for p in ring) / len(ring)
            cy = sum(p[1] for p in ring) / len(ring)
            cell = (int((cx - X0) / CELL), int((YTOP - cy) / CELL))
            if cell in land or not (0 <= cell[0] < nx and 0 <= cell[1] < ny):
                continue
            if any(abs(cx - x) < 2 and abs(cy - y) < 2 and abs(abs(sa) - a) < 0.2 * a for x, y, a in seen):
                continue
            seen.append((cx, cy, abs(sa)))
            islands[ring] = abs(sa)
    # Größte zuerst; Löcher, die in einer schon aufgenommenen Insel liegen, sind Doppelungen
    kept = []
    for ring in sorted(islands, key=lambda r: -islands[r]):
        cx = sum(p[0] for p in ring) / len(ring)
        cy = sum(p[1] for p in ring) / len(ring)
        if not any(inside(cx, cy, k) for k in kept):
            kept.append(ring)
    islands = {r: islands[r] for r in kept}
    land_rings += kept
    land = fill_rows(land_rings, nx, ny)
    named = {}
    for k, ring in enumerate(sorted(islands, key=lambda r: -islands[r])):
        named["maraskan" if k == 0 else f"insel{k}"] = [to_map(*p) for p in simplify_ring(list(ring), 0.5)]
    islands = named

    # Provinzen des Mittelreichs (Kennung 100 + Index); sie haben Vorrang vor den Regionen
    PROV = 100
    MR = [k for k, _, _ in REGIONEN].index("mittelreich")
    want = {}
    for p, (_, _, items) in enumerate(PROVINZEN):
        for it in items:
            want[it if isinstance(it, tuple) else ("", it)] = p
    prov_cells = {}
    for tx in range(2):
        for ty in range(2):
            data = fetch(f"/tiles/vector/territory_tile/1/{tx}/{ty}?rev={GEBIETE_STAND}", binary=True)
            for props, parts in mvt_lines(data, 1, tx, ty):
                key = (props.get("parent_name", ""), props.get("name"))
                p = want.get(key, want.get(("", key[1])))
                if p is not None:
                    for cell in fill_rows([list(q) for q in parts], nx, ny):
                        prov_cells.setdefault(cell, p)
    missing = set(want.values()) - set(prov_cells.values())
    if missing:
        raise SystemExit("Provinzen ohne Fläche: " + ", ".join(PROVINZEN[p][0] for p in missing))

    # Regionsraster
    lab = {c: PROV + p for c, p in prov_cells.items() if c in land}
    for idx, (_, _, rids) in enumerate(REGIONEN):
        for rid in rids:
            for poly in geo.get(rid, []):
                for cell in fill_rows([ring for ring in poly], nx, ny):
                    if cell in land and cell not in lab:
                        lab[cell] = idx
    # Unbeschriftetes Land und ein schmaler Meeressaum bekommen die nächste Region
    SEA, FRAME, SAUM = -2, -3, 3
    dist_land = {c: 0 for c in land}
    q = deque(land)
    while q:
        c = q.popleft()
        if dist_land[c] >= SAUM:
            continue
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (c[0] + d[0], c[1] + d[1])
            if 0 <= n[0] < nx and 0 <= n[1] < ny and n not in dist_land:
                dist_land[n] = dist_land[c] + 1
                q.append(n)
    q = deque(lab)
    while q:
        c = q.popleft()
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (c[0] + d[0], c[1] + d[1])
            if n in dist_land and n not in lab:
                lab[n] = lab[c]
                q.append(n)

    # Grenzen glätten: Mehrheitsfilter über die 3x3-Nachbarschaft
    for _ in range(2):
        new = {}
        for c, l in lab.items():
            cnt = {}
            for dc in (-1, 0, 1):
                for dr in (-1, 0, 1):
                    m = lab.get((c[0] + dc, c[1] + dr))
                    if m is not None:
                        cnt[m] = cnt.get(m, 0) + 1
            best = max(cnt, key=cnt.get)
            new[c] = best if cnt[best] >= 5 and best != l else l
        lab = new

    def L(c, r):
        if c < 0 or r < 0 or c >= nx or r >= ny:
            return FRAME
        return lab.get((c, r), SEA)

    def junction(v):
        c, r = v
        q4 = [L(c - 1, r - 1), L(c, r - 1), L(c, r), L(c - 1, r)]
        k = len(set(q4))
        return k >= 3 or (k == 2 and q4[0] == q4[2] and q4[1] == q4[3])

    cache = {}

    def simp(seg):
        canon = min(tuple(seg), tuple(seg[::-1]))
        if canon not in cache:
            cache[canon] = simplify(list(canon), 0.9)
        res = cache[canon]
        return res if canon == tuple(seg) else res[::-1]

    def to_px(pts):
        return [(round(c * CELL * S, 1), round(r * CELL * S, 1)) for c, r in pts]

    def chains(group):
        """Größter Umriss der Zellen mit group(label) == True, zerlegt an den Knoten der vollen Einteilung."""
        inside_ = lambda c, r: group(L(c, r))
        out_edges = {}
        for r in range(ny + 1):
            for c in range(nx):
                a, b = inside_(c, r - 1), inside_(c, r)
                if a and not b:
                    out_edges.setdefault((c, r), []).append((c + 1, r))
                elif b and not a:
                    out_edges.setdefault((c + 1, r), []).append((c, r))
        for c in range(nx + 1):
            for r in range(ny):
                a, b = inside_(c - 1, r), inside_(c, r)
                if a and not b:
                    out_edges.setdefault((c, r + 1), []).append((c, r))
                elif b and not a:
                    out_edges.setdefault((c, r), []).append((c, r + 1))
        rings = []
        while out_edges:
            start = next(iter(out_edges))
            ring, v = [start], start
            while True:
                nxt = out_edges[v].pop()
                if not out_edges[v]:
                    del out_edges[v]
                if nxt == start:
                    break
                ring.append(nxt)
                v = nxt
            rings.append(ring)
        if not rings:
            return []
        ring = max(rings, key=lambda rg: area(rg + rg[:1]))
        js = [i for i, v in enumerate(ring) if junction(v)]
        if not js:
            m = ring.index(min(ring))
            return [ring[m:] + ring[:m] + [ring[m]]]
        ring = ring[js[0]:] + ring[:js[0]]
        js = [i - js[0] for i in js]
        return [ring[a:b + 1] if b < len(ring) else ring[a:] + ring[:1] for a, b in zip(js, js[1:] + [len(ring)])]

    def other_side(seg, own):
        """Kennung jenseits der ersten Kante eines Grenzstücks."""
        (c1, r1), (c2, r2) = seg[0], seg[1]
        if r1 == r2:
            c = min(c1, c2)
            a, b = L(c, r1 - 1), L(c, r1)
        else:
            r = min(r1, r2)
            a, b = L(c1 - 1, r), L(c1, r)
        return b if own(a) else a

    def pole(group):
        """Stelle, die am weitesten vom Rand der Fläche entfernt ist."""
        cells = [c for c, l in lab.items() if group(l) and c in land]
        dist, q = {}, deque()
        for c in cells:
            if any(not group(lab.get((c[0] + d[0], c[1] + d[1]), SEA)) or (c[0] + d[0], c[1] + d[1]) not in land
                   for d in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                dist[c] = 0
                q.append(c)
        cellset = set(cells)
        while q:
            c = q.popleft()
            for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                n = (c[0] + d[0], c[1] + d[1])
                if n in cellset and n not in dist:
                    dist[n] = dist[c] + 1
                    q.append(n)
        best = max(cells, key=lambda c: (dist.get(c, 0), -c[1]))
        return (round((best[0] + 0.5) * CELL * S), round((best[1] + 0.5) * CELL * S))

    regions, labels = {}, {}
    for idx, (key, name, _) in enumerate(REGIONEN):
        group = (lambda l: l >= PROV) if idx == MR else (lambda l, i=idx: l == i)
        segs = chains(group)
        if not segs:
            print("Region ohne Fläche:", key)
            continue
        pts = []
        for seg in segs:
            pts += simp(seg)[:-1]
        regions[key] = (name, to_px(pts))
        labels[key] = pole(group)

    # Provinzgrenzen: nur die Stücke zwischen zwei Provinzen, jedes einmal
    province_lines, province_labels = [], {}
    for p, (key, name, _) in enumerate(PROVINZEN):
        own = lambda l, i=PROV + p: l == i
        for seg in chains(own):
            o = other_side(seg, own)
            if o > PROV + p:
                province_lines.append(to_px(simp(seg)))
        province_labels[key] = (name, *pole(own))

    for key, (x, y) in BESCHRIFTUNG.items():
        labels[key] = tuple(round(v) for v in to_map(x, y))
    # Maraskan ist um 1000 BF Provinz des Mittelreichs (Fürstentum Maraskan, 987-1020 BF), aber eine eigene Region
    province_labels["maraskan"] = ("Provinz des Mittelreichs", labels["maraskan"][0], labels["maraskan"][1] + 14)
    for key, (x, y) in PROVINZ_BESCHRIFTUNG.items():
        province_labels[key] = (province_labels[key][0], *(round(v) for v in to_map(x, y)))

    # Orte
    cities = []
    for name, capital, left in ORTE:
        h = search(name, kind="ort")
        cities.append((*to_map(h["x"], h["y"]), name, capital, left))

    # Flüsse
    lines = mvt_lines(fetch("/tiles/vector/path_tile/0/0/0", binary=True))
    rivers = []
    for label, name in FLUESSE:
        parts = [p for props, ps in lines if props.get("subtype") == "Flussweg" and props.get("name") == name for p in ps]
        line = simplify(chain_river(parts), 1.2)
        rivers.append((label, [to_map(*p) for p in line]))

    # Gebirge
    mountains = []
    mids = {name: search(name, kind="landschaft", subtype="gebirge")["region"] for name in GEBIRGE}
    mgeo = outlines(list(mids.values()))
    for name in GEBIRGE:
        line = ridge(mgeo[mids[name]])
        mountains.append((name, [to_map(*p) for p in line]))

    points = {k: to_map(*v) for k, v in PUNKTE.items()}
    areas = {}
    for key, parts in FLAECHEN.items():
        ids = [search(name, kind="landschaft", subtype=sub)["region"] for name, sub in parts]
        geo = outlines(ids)
        rings = [simplify_ring(poly[0], 0.4) for rid in ids for poly in geo[rid]]
        if key in FLAECHEN_HUELLE:
            rings = [convex_hull([p for r in rings for p in r])]
        areas[key] = [[to_map(*p) for p in r] for r in rings if len(r) >= 3 and area(r) > 1.0]
    plateaus = []
    for name, label in HOCHEBENEN:
        rid = search(name, kind="landschaft", subtype="hochebene")["region"]
        ring = max((p[0] for p in outlines([rid])[rid]), key=area)
        plateaus.append((label, [to_map(*p) for p in simplify_ring(ring, 0.3)]))
    landscapes = []
    for name, pos in LANDSCHAFTEN:
        if pos is None:
            h = search(name, kind="landschaft", subtype="region")
            pos = (h["x"], h["y"])
        landscapes.append((name, *to_map(*pos)))
    seas = [(n, *to_map(x, y), rot) for n, x, y, rot in MEERE]

    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write('"""Kartendaten, erzeugt von avesmaps_import.py aus avesmaps.de. Nicht von Hand bearbeiten.\n\n'
                 "Grundlage: offizielle Aventurienkarte (Ina Kramer, Ulisses Spiele), bereitgestellt über das\n"
                 "Ulisses-Kartenpaket; Lizenz: https://de.wiki-aventurica.de/wiki/Kartenpaket/Lizenz\n"
                 '(nicht-kommerziell, als Fanprojekt gekennzeichnet). Aufbereitung: avesmaps.de."""\n\n')
        fh.write(f"W, H = {W}, {H}\n\n")
        fh.write(f"COAST = {coast!r}\n\n")
        fh.write("ISLANDS = {\n" + "".join(f"    {k!r}: {v!r},\n" for k, v in islands.items()) + "}\n\n")
        fh.write("REGIONS = {\n" + "".join(f"    {k!r}: ({n!r}, {p!r}),\n" for k, (n, p) in regions.items()) + "}\n\n")
        fh.write(f"REGION_LABELS = {labels!r}\n\n")
        fh.write("PROVINCE_LINES = [\n" + "".join(f"    {p!r},\n" for p in province_lines) + "]\n\n")
        fh.write("PROVINCE_LABELS = {\n" + "".join(f"    {k!r}: {v!r},\n" for k, v in province_labels.items()) + "}\n\n")
        fh.write("CITIES = [\n" + "".join(f"    {c!r},\n" for c in cities) + "]\n\n")
        fh.write("RIVERS = [\n" + "".join(f"    {r!r},\n" for r in rivers) + "]\n\n")
        fh.write("MOUNTAINS = [\n" + "".join(f"    {m!r},\n" for m in mountains) + "]\n\n")
        fh.write(f"SEAS = {seas!r}\n\n")
        fh.write(f"POINTS = {points!r}\n\n")
        fh.write("AREAS = {\n" + "".join(f"    {k!r}: {v!r},\n" for k, v in areas.items()) + "}\n\n")
        fh.write(f"LANDSCAPES = {landscapes!r}\n\n")
        fh.write(f"PLATEAUS = {plateaus!r}\n")
    print("geschrieben:", OUT, "| Küste", len(coast), "Punkte,", len(islands), "Inseln,",
          ", ".join(f"{k} {len(p)}" for k, (_, p) in regions.items()))


if __name__ == "__main__":
    main()
