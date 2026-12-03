# elf-col-sheet.py - draw elf village kit pieces: real shape vs collision boxes (top + side), red = solid model with no collision.
#   python tools/elf-col-sheet.py [cat=build] [out=shots/elf_col_build.png]
import json, struct, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAT = sys.argv[1] if len(sys.argv) > 1 else 'build'
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'shots', 'elf_col_%s.png' % CAT)
CELL = 0.25
BODY = (0.15, 2.2)   # height band a walking character occupies (m above piece base)

raw = open(os.path.join(ROOT, 'assets/mapkit/elf.glb'), 'rb').read()
jl = struct.unpack_from('<I', raw, 12)[0]
J = json.loads(raw[20:20 + jl])
bin0 = 20 + jl + 8
info = json.load(open(os.path.join(ROOT, 'assets/mapkit/elf.info.json'), encoding='utf8'))
kitrows = {r['id'][4:]: r for r in json.load(open(os.path.join(ROOT, 'assets/mapkit/kit.json'), encoding='utf8'))['user'] if str(r.get('id', '')).startswith('elf/')}
for k, v in info.items():   # collision as the game gets it (kit.json, written by tools/kit-autocol.mjs)
    if k in kitrows: v['cb'] = kitrows[k].get('cb', []); v['fl'] = kitrows[k].get('fl', [])

def acc(i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]
    off = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    n = {'SCALAR': 1, 'VEC3': 3}[a['type']]
    dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]
    return np.frombuffer(raw, dt, a['count'] * n, off).reshape(-1, n) if n > 1 else np.frombuffer(raw, dt, a['count'], off)

def samples(mesh):
    pts = []
    for pr in mesh['primitives']:
        P = acc(pr['attributes']['POSITION']).astype(np.float64); I = acc(pr['indices']).reshape(-1, 3)
        A, B, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]
        size = np.maximum(np.linalg.norm(B - A, axis=1), np.linalg.norm(C - A, axis=1))
        k = np.clip(np.ceil(size / (CELL * 0.5)), 1, 60).astype(int)
        for kk in np.unique(k):
            sel = k == kk; u, v = np.meshgrid(np.arange(kk + 1), np.arange(kk + 1)); m = (u + v) <= kk
            u = u[m] / kk; v = v[m] / kk
            a, b, c = A[sel], B[sel], C[sel]
            pts.append((a[:, None] + (b - a)[:, None] * u[None, :, None] + (c - a)[:, None] * v[None, :, None]).reshape(-1, 3))
    return np.concatenate(pts)

def in_boxes(x, z, y, cbs):
    hit = np.zeros(len(x), bool)
    for cx, cz, w, d, h, y0 in cbs:
        hit |= (np.abs(x - cx) <= w / 2 + CELL) & (np.abs(z - cz) <= d / 2 + CELL) & (y >= y0 - 0.3) & (y <= y0 + h + 0.9)   # +0.6: walkable top over the box
    return hit

ids = [k for k, v in info.items() if v.get('cat') == CAT and v.get('col')]
nodes = {n['name']: n['mesh'] for n in J['nodes']}
S = 26  # px per m
tiles = []
try: F = ImageFont.truetype('arial.ttf', 15); Fs = ImageFont.truetype('arial.ttf', 12)
except Exception: F = Fs = ImageFont.load_default()
report = {}
for pid in ids:
    q = info[pid]; p = samples(J['meshes'][nodes['ev_' + pid]]); x, y, z = p[:, 0], p[:, 1], p[:, 2]
    cbs = q['cb']; fl = [] if len(q.get('fl', [])) > 30 else q.get('fl', [])
    W = max(q['w'], 4) + 2; D = max(q['d'], 4) + 2; H = q['h'] + 1
    tw, th = int(W * S), int(D * S); sw, sh = int(W * S), int(H * S)
    img = Image.new('RGB', (tw + sw + 30, max(th, sh) + 60), (24, 24, 28)); g = ImageDraw.Draw(img)
    g.text((8, 6), '%s  (%s)' % (pid, q['name']), fill=(240, 240, 240), font=F)
    oy = 40
    # top view: body-height band only (what a walking character bumps into)
    band = (y >= BODY[0]) & (y <= BODY[1]); cov = in_boxes(x, z, y, cbs)
    tx = lambda v: 10 + (v + W / 2) * S; tz = lambda v: oy + (v + D / 2) * S
    for sel, col in ((band & cov, (120, 120, 130)), (band & ~cov, (235, 60, 50))):
        for X, Z in zip(x[sel][::3], z[sel][::3]): g.point((tx(X), tz(Z)), fill=col)
    leak_top = int(np.unique(np.stack([np.floor(x[band & ~cov] / 0.5), np.floor(z[band & ~cov] / 0.5)]), axis=1).shape[1]) if (band & ~cov).any() else 0
    for cx, cz, w, d, h, y0 in cbs:
        g.rectangle((tx(cx - w / 2), tz(cz - d / 2), tx(cx + w / 2), tz(cz + d / 2)), outline=(70, 220, 110), width=2)
    for f in fl:
        g.rectangle((tx(f['x'] - f['w'] / 2), tz(f['z'] - f['d'] / 2), tx(f['x'] + f['w'] / 2), tz(f['z'] + f['d'] / 2)), outline=(80, 160, 255), width=1)
    g.text((10, oy + th + 2), 'TOP at body height', fill=(170, 170, 170), font=Fs)
    # side view (looking along +z): all heights
    ox = tw + 20; sx = lambda v: ox + (v + W / 2) * S; sy = lambda v: oy + sh - v * S
    allc = in_boxes(x, z, y, cbs)
    for sel, col in ((allc, (120, 120, 130)), (~allc, (235, 60, 50))):
        for X, Y in zip(x[sel][::4], y[sel][::4]): g.point((sx(X), sy(Y)), fill=col)
    for cx, cz, w, d, h, y0 in cbs:
        g.rectangle((sx(cx - w / 2), sy(y0 + h), sx(cx + w / 2), sy(y0)), outline=(70, 220, 110), width=2)
    g.line((ox, sy(0), ox + sw, sy(0)), fill=(90, 90, 90))
    g.text((ox, oy + sh + 2), 'SIDE (all heights)', fill=(170, 170, 170), font=Fs)
    report[pid] = {'leak_cells_body': leak_top, 'model_top': q['h'], 'box_top': max([b[5] + b[4] for b in cbs] or [0])}
    tiles.append(img)

MAXW = 2200; pos = []; cx = cy = 0; rh = 0
for t in tiles:   # shelf packing
    if cx and cx + t.width > MAXW: cx = 0; cy += rh + 8; rh = 0
    pos.append((cx, cy)); cx += t.width + 8; rh = max(rh, t.height)
sheet = Image.new('RGB', (max(p[0] + t.width for p, t in zip(pos, tiles)), cy + rh + 34), (14, 14, 16)); d = ImageDraw.Draw(sheet)
d.text((10, 8), 'grey = has collision   RED = model, no collision (walk through)   green = collision box   blue = walkable floor', fill=(255, 255, 255), font=F)
for p, t in zip(pos, tiles): sheet.paste(t, (p[0], p[1] + 34))
os.makedirs(os.path.dirname(OUT), exist_ok=True); sheet.save(OUT)
print(json.dumps(report, indent=1)); print('saved', OUT)
