"""Natural Earth (kamu malı) 1:50m ülke sınırlarından Avrupa haritası SVG'si üretir.

Kullanım: python -I tools/build-europe-map.py <ne_50m_admin_0_countries.geojson>
Çıktı: assets/data/europe.svg. İzdüşüm: Lambert eşit alanlı azimut (merkez 15° D, 52° K).
Her ülke `data-iso` öznitelikli bir <path>; vurgulanan ülkeler (DE, FR, IT, TR) ayrıca `id="c-<iso>"` alır.
"""
import json
import math
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "data" / "europe.svg"
LON0, LAT0 = math.radians(15), math.radians(52)
BBOX = (-12.0, 33.0, 46.0, 71.0)  # lon_min, lat_min, lon_max, lat_max (görünür alan)
GEO_BOX = (-40.0, 20.0, 80.0, 84.0)  # izdüşümden önce coğrafi kırpma: kutup ve uzak doğu sarmasını önler
PAD = 6  # px: kırpma çerçevesi görünür alanın bu kadar dışında; kırpma kenarları görünmez
HIGHLIGHT = {"DEU": "de", "FRA": "fr", "ITA": "it", "TUR": "tr"}
WIDTH = 1000
MIN_STEP = 1.6  # px: daha yakın ardışık noktalar atlanır (dosya boyutu)
MIN_AREA = 6.0  # px²: daha küçük adalar atlanır


def project(lon, lat):
    lam, phi = math.radians(lon), math.radians(lat)
    k = math.sqrt(2 / (1 + math.sin(LAT0) * math.sin(phi) + math.cos(LAT0) * math.cos(phi) * math.cos(lam - LON0)))
    x = k * math.cos(phi) * math.sin(lam - LON0)
    y = k * (math.cos(LAT0) * math.sin(phi) - math.sin(LAT0) * math.cos(phi) * math.cos(lam - LON0))
    return x, -y


def frame():
    corners = [project(lon, lat) for lon in (BBOX[0], (BBOX[0] + BBOX[2]) / 2, BBOX[2]) for lat in (BBOX[1], BBOX[3])]
    xs, ys = [c[0] for c in corners], [c[1] for c in corners]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    scale = WIDTH / (x1 - x0)
    return x0, y0, scale, round((y1 - y0) * scale)


def ring_in_view(ring):
    return any(BBOX[0] - 3 <= lon <= BBOX[2] + 3 and BBOX[1] - 3 <= lat <= BBOX[3] + 3 for lon, lat in ring)


def clip(pts, x0, y0, x1, y1):
    """Sutherland-Hodgman: çokgeni [x0, x1] × [y0, y1] dikdörtgenine kırpar."""
    edges = [
        (lambda p: p[0] >= x0, lambda a, b: _cut(a, b, 0, x0)),
        (lambda p: p[0] <= x1, lambda a, b: _cut(a, b, 0, x1)),
        (lambda p: p[1] >= y0, lambda a, b: _cut(a, b, 1, y0)),
        (lambda p: p[1] <= y1, lambda a, b: _cut(a, b, 1, y1)),
    ]
    for inside, cut in edges:
        out = []
        for i, cur in enumerate(pts):
            prev = pts[i - 1]
            if inside(cur):
                if not inside(prev):
                    out.append(cut(prev, cur))
                out.append(cur)
            elif inside(prev):
                out.append(cut(prev, cur))
        pts = out
        if not pts:
            break
    return pts


def _cut(a, b, axis, value):
    t = (value - a[axis]) / (b[axis] - a[axis])
    return (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))


def ring_path(ring, x0, y0, scale, width, height):
    raw = []
    for lon, lat in clip([tuple(c[:2]) for c in ring], *GEO_BOX):
        x, y = project(lon, lat)
        raw.append(((x - x0) * scale, (y - y0) * scale))
    pts, last = [], None
    for q in clip(raw, -PAD, -PAD, width + PAD, height + PAD):
        p = (round(q[0], 1), round(q[1], 1))
        if last is None or math.dist(p, last) >= MIN_STEP:
            pts.append(p)
            last = p
    if len(pts) < 3 or abs(shoelace(pts)) < MIN_AREA:
        return ""
    return "M" + "L".join(f"{x:g},{y:g}" for x, y in pts) + "Z"


def shoelace(pts):
    return sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1])) / 2


def polygons(geom):
    if geom["type"] == "Polygon":
        return [geom["coordinates"]]
    if geom["type"] == "MultiPolygon":
        return geom["coordinates"]
    return []


def main(src):
    data = json.loads(Path(src).read_text(encoding="utf-8"))
    x0, y0, scale, height = frame()
    paths = []
    for feat in data["features"]:
        props = feat["properties"]
        iso = props.get("ADM0_A3") or props.get("ISO_A3")
        d = "".join(
            ring_path(poly[0], x0, y0, scale, WIDTH, height)
            for poly in polygons(feat["geometry"])
            if ring_in_view(poly[0])
        )
        if not d:
            continue
        key = HIGHLIGHT.get(iso)
        attrs = f' id="c-{key}" class="country is-key"' if key else ' class="country"'
        paths.append(f'<path{attrs} data-iso="{iso}" d="{d}"/>')
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {height}" role="img" '
        f'aria-label="Avrupa haritası">\n' + "\n".join(paths) + "\n</svg>\n"
    )
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(svg, encoding="utf-8")
    print(f"{OUT.name}: {len(paths)} ülke, {OUT.stat().st_size // 1024} KB, viewBox 0 0 {WIDTH} {height}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("kullanım: python -I tools/build-europe-map.py <geojson>")
    main(sys.argv[1])
