# Storm wave mark picture (notes/storm-mark-design.md, user 2026-12-02).
# assets/fx/tex/storm_mark.png = atlas 2 cols x 3 rows of 256 px, real colours (not tinted):
#   col 0 = side bolt (the RIGHT one; the game mirrors it for the left) • col 1 = middle arrowhead pointing down
#   row 0 = gold (white-hot core -> gold -> orange edge) • row 1 = cyan (same, for the full/charging state + god)
#   row 2 = off (grey outline, faint dark fill)
# Also assets/fx/tex/storm_mark_bits.png (2 x 1: cyan side + middle) for the burst pieces.
# Used by stormMarkSet() in js/68-storm-bow.js. Needs numpy + Pillow.  Run: python tools/storm-mark-gen.py
import json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'fx', 'tex')
PX, COLS, ROWS, SS = 256, 2, 3, 3
W = PX * SS

BOLT = [(14, -34), (-8, 1), (5, 1), (-12, 34), (17, -9), (4, -9)]   # notes/storm-mark-ref.svg shape, a bit thicker so it reads small
ARROW = [(0, 30), (30, -16), (0, -4), (-30, -16)]


def place(pts, scale, rot=0.0, dy=0.0):
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    out = []
    for x, y in pts:
        x, y = x * c - y * s, x * s + y * c
        out.append(((x * scale + 1) * W / 2, ((y + dy) * scale + 1) * W / 2))
    return out


def mask(poly):
    im = Image.new('L', (W, W), 0)
    ImageDraw.Draw(im).polygon(poly, fill=255)
    return im


def dist(m):
    # approximate inside distance (px at SS) by repeated erosion
    d = np.zeros((W, W), np.float32)
    cur = m
    for i in range(60):
        a = np.asarray(cur, np.float32) / 255
        if a.max() < 0.5:
            break
        d += a
        cur = cur.filter(ImageFilter.MinFilter(3))
    return d


def ramp(t, stops):
    t = np.clip(t, 0, 1)
    out = np.zeros(t.shape + (3,), np.float32)
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        ca = np.array([int(ca[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
        cb = np.array([int(cb[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
        k = np.clip((t - a) / (b - a), 0, 1)[..., None]
        sel = ((t >= a) & (t <= b))[..., None]
        out = np.where(sel, ca + (cb - ca) * k, out)
    return out


GOLD = [(0, '#4a1c00'), (0.14, '#b85200'), (0.32, '#ffa818'), (0.62, '#ffe070'), (1, '#ffffff')]   # dark edge band = readable on a bright sky
CYAN = [(0, '#032040'), (0.14, '#0a5fa8'), (0.32, '#1fb8f0'), (0.62, '#9af0ff'), (1, '#ffffff')]


def lit(poly, stops):
    m = mask(poly)
    d = dist(m)
    t = d / max(1.0, d.max() * 0.95)
    rgb = ramp(t, stops)
    a = np.asarray(m, np.float32) / 255
    return np.dstack([rgb, a * 255])


def off(poly):
    m = mask(poly)
    a = np.asarray(m, np.float32) / 255
    inner = np.asarray(m.filter(ImageFilter.MinFilter(19)), np.float32) / 255
    rim = np.clip(a - inner, 0, 1)
    rgb = np.zeros((W, W, 3), np.float32) + np.array([154, 163, 179], np.float32)
    rgb = rgb * rim[..., None] + np.array([30, 36, 48], np.float32) * (1 - rim[..., None])
    alpha = rim * 230 + (a - rim) * 90
    return np.dstack([rgb, alpha])


side = place(BOLT, 0.026, rot=10)
mid = place(ARROW, 0.028, dy=-7)
cells = [[lit(side, GOLD), lit(mid, GOLD)], [lit(side, CYAN), lit(mid, CYAN)], [off(side), off(mid)]]
atlas = Image.new('RGBA', (PX * COLS, PX * ROWS), (0, 0, 0, 0))
for r, row in enumerate(cells):
    for c, arr in enumerate(row):
        im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA').resize((PX, PX), Image.LANCZOS)
        atlas.paste(im, (c * PX, r * PX))
atlas.save(os.path.join(ROOT, 'storm_mark.png'))
meta = {"v": 1, "desc": "Storm wave mark (notes/storm-mark-design.md): col 0 side bolt (right, mirrored for left) / col 1 middle arrow down • row 0 gold / row 1 cyan / row 2 off • tools/storm-mark-gen.py",
        "gen": "image", "seed": 1, "px": PX, "cols": COLS, "rows": ROWS, "kind": "loop", "fps": 4, "ramp": "white", "add": False, "p": {}}
json.dump(meta, open(os.path.join(ROOT, 'storm_mark.tex.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# burst pieces: cyan side + cyan middle, picked at random per particle (fx storm/mark_burst)
bits = Image.new('RGBA', (PX * 2, PX), (0, 0, 0, 0))
for c in range(2):
    bits.paste(atlas.crop((c * PX, PX, c * PX + PX, 2 * PX)), (c * PX, 0))
bits.save(os.path.join(ROOT, 'storm_mark_bits.png'))
json.dump({"v": 1, "desc": "Storm mark burst pieces (cyan side bolt / middle arrow) • tools/storm-mark-gen.py", "gen": "image", "seed": 1, "px": PX, "cols": 2, "rows": 1,
           "kind": "loop", "fps": 4, "ramp": "white", "add": False, "rand": True, "spin": 6, "p": {}},
          open(os.path.join(ROOT, 'storm_mark_bits.tex.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok')
