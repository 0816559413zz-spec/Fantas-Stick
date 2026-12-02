# elf_build.py — Elf Village kit for Map Builder (user 2026-12-02: elf village houses, trees, wooden walls, bridges)
# Run:  "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b --factory-startup --python assets/src/elf_build.py -- [--only id,id] [--render] [--noexport]
# Out:  assets/mapkit/elf.glb (node ev_<id>, origin = footprint centre on the ground, front = +z in three)
#       assets/mapkit/elf.info.json (bbox + tris per piece) • shots/elf_<id>.png previews with --render
# Look: mix of elegant elves (white stone, swooping leaf roofs, gold trim, cyan-green glow) and cosy forest elves
#       (round cottages, layered leaf roofs, round doors). Muted watercolour-friendly palette, one palette texture + one glow material.
# Geometry is written in three.js coords (x right, y up, z front) and converted by P().
import sys, os, math, json, random, zlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix
from _kit import reset, mat, palette, swuv, ROOT, export

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ONLY = None
if '--only' in ARGS: ONLY = set(ARGS[ARGS.index('--only') + 1].split(','))
RENDER = '--render' in ARGS
EXPORT = '--noexport' not in ARGS
TAU = math.tau

# ---------------- palette (8x8 cells, sRGB) ----------------
PAL = ['#7a5d45', '#5b4434', '#b8956c', '#9c7a56', '#e6decb', '#bdb39f', '#efe6d0', '#cdbd9e',     # 0-7 bark, bark dark, wood light, plank, silver bark, silver shade, white stone, stone shade
       '#8ea468', '#7ea263', '#5c8457', '#bcc27c', '#6fa394', '#719c69', '#557f5b', '#d3b67d',     # 8-15 moss, leaf, leaf dark, leaf gold, leaf teal, roof leaf, roof leaf dark, thatch
       '#f2e8cf', '#8a5f40', '#4c6470', '#cfae66', '#c26a55', '#f5ecd9', '#c9b182', '#6e7378',     # 16-23 plaster, door, window, gold trim, red cap, cap spots, rope, metal
       '#dc9aab', '#9dbde0', '#9b84bd', '#6f9a78', '#6888b0', '#a89273', '#6fa6b3', '#664e3b',     # 24-31 pink, blue, purple, fabric green, fabric blue, dirt, water, root
       '#95b072', '#4d7448', '#e4cf98', '#a8bfae', '#cddca8', '#7f6650', '#e0d6bf', '#9e8a6c']     # 32-39 leaf mid, leaf deep, pale gold, sage, leaf pale, wood dark, stone light, stone warm
PAL += ['#a19a8c', '#827b70', '#bdb6a6', '#8fa862', '#a7d2d6', '#eef6f2', '#8fdcd4', '#a68fc8',     # 40-47 rock, rock dark, rock light, grass, water light, foam, crystal, mushroom violet
        '#ecc2cc', '#d69a5c', '#bd6c50', '#b25a4b', '#dcbc66', '#dcc78a', '#7fa45c', '#4f8394']     # 48-55 blossom, autumn orange, autumn red, cloth red, cloth gold, hay, lily, deep water
PAL += ['#e4dcc8', '#8e8476', '#6b6358', '#f6f0e2', '#7dbb52', '#a8d273']   # 56-61 rock top, side, shade, edge, grass bright, grass light                                                # 56-59 rock top, rock side, rock shade, rock edge (stylised crags)
PAL += ['#ff00ff'] * (64 - len(PAL))
C = dict(bark=0, barkD=1, woodL=2, plank=3, silver=4, silverD=5, stone=6, stoneD=7, moss=8, leaf=9, leafD=10, leafG=11, leafT=12,
         roof=13, roofD=14, thatch=15, plaster=16, door=17, glass=18, gold=19, cap=20, spot=21, rope=22, metal=23, pink=24, blue=25,
         purple=26, clothG=27, clothB=28, dirt=29, water=30, root=31, leafM=32, leafX=33, paleG=34, sage=35, leafP=36, woodD=37, stoneL=38, stoneW=39,
         rock=40, rockD=41, rockL=42, grass=43, waterL=44, foam=45, crystal=46, violet=47, blossom=48, autO=49, autR=50, clothR=51, clothY=52,
         hay=53, lily=54, waterD=55, rockT=56, rockS=57, rockSD=58, rockE=59, grassB=60, grassL=61)
CRACKED = {40, 41, 42, 56, 57, 58}     # atlas cells with painted cracks

reset()
WC_PX = 128          # px per palette cell in the watercolour atlas (8x8 cells -> 1024 px)
WC_TILE = 3.2        # metres of surface per wash tile
WC_MARGIN = .07      # keep UVs off the cell borders (mipmap bleed)

def wash_atlas(name, cols, n=8, px=WC_PX, seed=11, cracks=()):
    """watercolour atlas: each palette cell = a wash of its colour with soft blotches, tide-line edges,
    paper grain and a little warm/cool drift (same hand-painted family as the concept art)"""
    import numpy as np
    rng = np.random.default_rng(seed); S = n * px
    def smooth(k):                                   # low-frequency noise: bilinear upsample of a k x k random grid
        g = rng.uniform(-1, 1, (k + 1, k + 1)); t = np.linspace(0, k, px, endpoint=False); i = t.astype(int); f = t - i
        f = f * f * (3 - 2 * f)
        a = g[i][:, i] * (1 - f)[None, :] + g[i][:, i + 1] * f[None, :]
        b = g[i + 1][:, i] * (1 - f)[None, :] + g[i + 1][:, i + 1] * f[None, :]
        return a * (1 - f)[:, None] + b * f[:, None]
    paper = np.array([.965, .945, .9])
    img = np.zeros((S, S, 3))
    for idx, h in enumerate(cols):
        c = np.array([int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)]) / 255.0
        w = .65 * smooth(2) + .35 * smooth(5)                         # wash blotches
        w2 = smooth(4)                                               # warm/cool drift
        grain = rng.normal(0, 1, (px, px)); grain = (grain + np.roll(grain, 1, 0) + np.roll(grain, 1, 1)) / 3
        col = c[None, None, :] * (1 + .13 * w[..., None])
        col = col + (paper - c)[None, None, :] * (.22 * np.clip(w, 0, 1))[..., None]       # light blooms toward paper
        edge = np.exp(-((w - .22) / .045) ** 2)       # tide lines (pigment pooled at wash edges)
        col = col * (1 - .07 * edge)[..., None]
        col = col + np.array([.035, .018, -.03])[None, None, :] * w2[..., None]             # warm <-> cool drift
        col = col * (1 + .035 * grain)[..., None]
        if idx in cracks:                                            # painted cracks: thin soft wandering lines with a faint pale lip
            cr = np.random.default_rng(seed * 100 + idx); ink = np.zeros((px, px))
            def splat(x, y, sg, v):
                xi, yi = int(x), int(y)
                for dy in (-1, 0, 1, 2):
                    for dx in (-1, 0, 1, 2):
                        X, Y = xi + dx, yi + dy
                        if 0 <= X < px and 0 <= Y < px:
                            ink[Y, X] = max(ink[Y, X], v * math.exp(-((X + .5 - x) ** 2 + (Y + .5 - y) ** 2) / (2 * sg * sg)))
            def walk(x, y, a, steps, sg, v):
                for _ in range(steps):
                    a += cr.normal(0, .16); x += math.cos(a); y += math.sin(a)
                    if not (3 <= x < px - 4 and 3 <= y < px - 4): return
                    splat(x, y, sg, v)
                    if cr.random() < .035: walk(x, y, a + cr.choice((-1, 1)) * cr.uniform(.5, 1.1), int(cr.integers(6, 16)), sg * .8, v * .8)
            for q in range(int(cr.integers(2, 4))):
                walk(cr.uniform(16, px - 16), cr.uniform(16, px - 16), cr.uniform(0, 2 * math.pi), int(cr.integers(22, 50)), .55, .62)
            for q in range(int(cr.integers(3, 6))):                   # tiny chips
                splat(cr.uniform(8, px - 8), cr.uniform(8, px - 8), .5, .4)
            lip = np.roll(ink, 2, axis=0) * (ink < .05)
            col = col * (1 - ink)[..., None]; col = col + (paper - col) * (lip * .35)[..., None]
        cx, cy = (idx % n) * px, (idx // n) * px
        img[cy:cy + px, cx:cx + px] = np.clip(col, 0, 1)
    im = bpy.data.images.new(name, S, S, alpha=False)
    rgba = np.concatenate([img, np.ones((S, S, 1))], axis=2).astype(np.float32)
    im.pixels.foreach_set(rgba.ravel())                         # bpy rows start at the bottom = cell row 0 (matches swuv)
    im.file_format = 'PNG'; im.pack()
    return im

PIMG = wash_atlas('elf_wash', PAL, cracks=CRACKED)
M_PAL = mat('elf_vc', '#ffffff', rough=0.95, img=PIMG, double=True)
M_PAL.node_tree.nodes['Image Texture'].interpolation = 'Linear'
M_GLOW = mat('elf_glow', '#bff7e6', rough=0.5, emit='#9ff0d8', emit_k=3.0, double=True)

def P(x, y, z): return Vector((x, -z, y))          # three -> blender

class Piece:
    """one kit asset: faces in three coords, palette cell per face, glow faces on their own material"""
    def __init__(self, pid):
        self.id = pid; self.bm = bmesh.new(); self.uv = self.bm.loops.layers.uv.new('UVMap'); self.R = random.Random(zlib.crc32(pid.encode()) & 0xffff)   # stable per piece (str hash is salted per run)
        self.cb = []; self.fl = []
    def face(self, pts, cell, glow=False, smooth=False):
        vs = [self.bm.verts.new(P(*p)) for p in pts]
        try: f = self.bm.faces.new(vs)
        except ValueError: return None
        f.material_index = 1 if glow else 0; f.smooth = smooth
        if glow:
            u = swuv(cell, 8)
            for l in f.loops: l[self.uv].uv = u
            return f
        nx = ny = nz = 0.0                                                  # Newell normal (three coords)
        for i, a in enumerate(pts):
            b = pts[(i + 1) % len(pts)]
            nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1])
        ax = max(range(3), key=lambda k: abs((nx, ny, nz)[k]))
        pr = [((p[2], p[1]) if ax == 0 else (p[0], p[2]) if ax == 1 else (p[0], p[1])) for p in pts]
        su = [q[0] / WC_TILE for q in pr]; sv = [q[1] / WC_TILE for q in pr]
        u0, v0 = math.floor(min(su)), math.floor(min(sv))
        lu = [x - u0 for x in su]; lv = [y - v0 for y in sv]
        ext = max(max(lu), max(lv), 1e-6); k = 1 / ext if ext > 1 else 1.0
        cu, cv = (cell % 8) / 8, (cell // 8) / 8; span = (1 - 2 * WC_MARGIN) / 8
        for l, a, b in zip(f.loops, lu, lv): l[self.uv].uv = (cu + WC_MARGIN / 8 + a * k * span, cv + WC_MARGIN / 8 + b * k * span)
        return f
    def quad(self, a, b, c, d, cell, **k): return self.face([a, b, c, d], cell, **k)
    # grid surface: rows of points (list of lists), cells(i,j) -> palette cell
    def grid(self, rows, cell, closed=False, glow=False, smooth=False):
        nr, nc = len(rows), len(rows[0])
        for i in range(nr - 1):
            for j in range(nc if closed else nc - 1):
                j2 = (j + 1) % nc
                a, b, c2, d = rows[i][j], rows[i][j2], rows[i + 1][j2], rows[i + 1][j]
                k = cell(i, j) if callable(cell) else cell
                if (a - d).length < 1e-6 if isinstance(a, Vector) else False: continue
                self.face([a, b, c2, d], k, glow=glow, smooth=smooth)
    def box(self, x0, y0, z0, x1, y1, z1, cell, top=None, glow=False):
        v = [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), (x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)]
        t = top if top is not None else cell
        for f, k in (((0, 1, 2, 3), cell), ((4, 7, 6, 5), t), ((0, 4, 5, 1), cell), ((1, 5, 6, 2), cell), ((2, 6, 7, 3), cell), ((3, 7, 4, 0), cell)):
            self.face([v[i] for i in f], k, glow=glow)
    def bx(self, cx, y0, cz, w, h, d, cell, **k): self.box(cx - w / 2, y0, cz - d / 2, cx + w / 2, y0 + h, cz + d / 2, cell, **k)
    # oriented box: centre c, axes (ux, uy, uz) unit vectors, half sizes
    def obox(self, c, ax, hs, cell, glow=False):
        c = Vector(c); ux, uy, uz = [Vector(a) for a in ax]
        pts = [c + ux * sx * hs[0] + uy * sy * hs[1] + uz * sz * hs[2] for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
        T = lambda i: tuple(pts[i])
        for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)): self.face([T(i) for i in f], cell, glow=glow)
    def lathe(self, prof, n, cell, cx=0, cz=0, a0=0.0, cap_top=True, cap_bot=False, glow=False, smooth=False, wob=None):
        """prof = [(r, y)] bottom -> top; wob(i, j, ang) -> radius factor"""
        rows = []
        for i, (r, y) in enumerate(prof):
            row = []
            for j in range(n):
                a = a0 + j / n * TAU; k = wob(i, j, a) if wob else 1.0
                row.append((cx + math.cos(a) * r * k, y, cz + math.sin(a) * r * k))
            rows.append(row)
        for i in range(len(rows) - 1):
            for j in range(n):
                j2 = (j + 1) % n; k = cell(i, j) if callable(cell) else cell
                self.face([rows[i][j], rows[i][j2], rows[i + 1][j2], rows[i + 1][j]], k, glow=glow, smooth=smooth)
        kt = cell(len(rows) - 1, 0) if callable(cell) else cell
        if cap_top and prof[-1][0] > 1e-3: self.face(list(reversed(rows[-1])), kt, glow=glow)
        if cap_bot and prof[0][0] > 1e-3: self.face(rows[0], cell(0, 0) if callable(cell) else cell, glow=glow)
        return rows
    def cyl(self, cx, y0, cz, r0, y1, r1, n, cell, **k): return self.lathe([(r0, y0), (r1, y1)], n, cell, cx, cz, **k)
    def tube(self, pts, rads, n, cell, cap=True, glow=False, smooth=True):
        """tube along a polyline (three coords), radius per point"""
        pts = [Vector(p) for p in pts]; rows = []; prev = None
        for i, p in enumerate(pts):
            d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            if prev is None:
                up = Vector((0, 1, 0)) if abs(d.y) < .9 else Vector((1, 0, 0)); prev = d.cross(up).normalized()
            s = (prev - d * prev.dot(d)).normalized(); t = d.cross(s); prev = s
            rows.append([tuple(p + (s * math.cos(j / n * TAU) + t * math.sin(j / n * TAU)) * rads[i]) for j in range(n)])
        for i in range(len(rows) - 1):
            for j in range(n):
                j2 = (j + 1) % n; k = cell(i, j) if callable(cell) else cell
                self.face([rows[i][j], rows[i][j2], rows[i + 1][j2], rows[i + 1][j]], k, glow=glow, smooth=smooth)
        if cap and rads[-1] > 1e-3: self.face(list(reversed(rows[-1])), cell(len(rows) - 1, 0) if callable(cell) else cell, glow=glow)
    def cone(self, cx, y0, cz, r, h, n, cell, a0=0.0, glow=False):
        tip = (cx, y0 + h, cz)
        for j in range(n):
            a, b = a0 + j / n * TAU, a0 + (j + 1) / n * TAU
            self.face([(cx + math.cos(a) * r, y0, cz + math.sin(a) * r), tip, (cx + math.cos(b) * r, y0, cz + math.sin(b) * r)], cell, glow=glow)
    def blob(self, cx, cy, cz, rx, ry, rz, cells, sub=2, noise=.18, flat=.0):
        """leafy canopy lump: icosphere pushed by noise, faces coloured from `cells` by height (lower = darker)"""
        tmp = bmesh.new(); bmesh.ops.create_icosphere(tmp, subdivisions=sub, radius=1.0)
        R = self.R; ph = [R.uniform(0, TAU) for _ in range(6)]
        for v in tmp.verts:
            x, y, z = v.co.x, v.co.z, -v.co.y
            k = 1 + noise * (math.sin(x * 3.1 + ph[0]) * math.sin(y * 2.7 + ph[1]) + .6 * math.sin(z * 3.7 + ph[2]) * math.cos(x * 2.3 + ph[3]))
            if y < 0: y *= (1 - flat)
            v.co = Vector((x * k, y * k, z * k))
        for f in tmp.faces:
            pts = [(cx + v.co.x * rx, cy + v.co.y * ry, cz + v.co.z * rz) for v in f.verts]
            h = sum(v.co.y for v in f.verts) / 3
            idx = min(len(cells) - 1, max(0, int((h + 1) / 2 * len(cells) + R.uniform(-.6, .6))))
            self.face(pts, cells[idx])
        tmp.free()
    def ring_band(self, cx, cy, cz, r, w, h, n, cell):
        """flat ring (deck rim / trim) of radial width w and thickness h"""
        self.lathe([(r - w, cy), (r, cy), (r, cy + h), (r - w, cy + h), (r - w, cy)], n, cell, cx, cz, cap_top=False)
    def build(self):
        me = bpy.data.meshes.new('ev_' + self.id)
        bmesh.ops.remove_doubles(self.bm, verts=self.bm.verts, dist=1e-5)
        # Map Builder centres kit models on their bbox and lifts min y to 0: lift here (shift cb/fl with it)
        # and add tiny anchor triangles at two diagonal corners so the x/z bbox is symmetric about the origin
        vs = self.bm.verts; dy = max(0.0, -min(v.co.z for v in vs))
        for v in vs: v.co.z += dy
        for f in self.fl:
            for k in ('y', 'y2'):
                if k in f: f[k] = round(f[k] + dy, 3)
        for b in self.cb: b[5] = round(b[5] + dy, 3)
        ex = max(abs(v.co.x) for v in vs); ez = max(abs(v.co.y) for v in vs)
        for sx, sz in ((1, 1), (-1, -1)):
            a = [self.bm.verts.new(Vector((sx * ex, sz * ez, 0))), self.bm.verts.new(Vector((sx * ex - sx * .004, sz * ez, 0))), self.bm.verts.new(Vector((sx * ex, sz * ez - sz * .004, 0)))]
            f = self.bm.faces.new(a); f.material_index = 0
            for l in f.loops: l[self.uv].uv = swuv(C['dirt'], 8)
        self.dy = dy
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        self.bm.to_mesh(me); self.bm.free()
        me.materials.append(M_PAL); me.materials.append(M_GLOW)
        ob = bpy.data.objects.new('ev_' + self.id, me); bpy.context.scene.collection.objects.link(ob)
        return ob

# ---------------- shared parts ----------------
def arch_pts(cx, y0, cz, w, h, n=8, face_z=0.0):
    """outline of an arched opening (rect + half circle) in the x/y plane at z = cz + face_z"""
    r = w / 2; pts = [(cx - r, y0, cz + face_z), (cx + r, y0, cz + face_z)]
    for i in range(n + 1):
        a = i / n * math.pi; pts.append((cx + math.cos(a) * r, y0 + h - r + math.sin(a) * r, cz + face_z))
    return pts

def door_arch(G, cx, y0, cz, w, h, ang, out=.06):
    """arched door slab with gold frame, facing direction ang (0 = +z)"""
    ca, sa = math.cos(ang), math.sin(ang)
    T = lambda x, y, z: (cx + x * ca + z * sa, y, cz - x * sa + z * ca)
    pts = arch_pts(0, y0, 0, w, h, 8, out)
    G.face([T(*p) for p in pts], C['door'])
    fr = arch_pts(0, y0, 0, w + .22, h + .11, 8, out - .02)
    G.face([T(*p) for p in fr], C['gold'])
    for i in range(len(fr)):                                                                            # frame depth into the wall
        a, b = fr[i], fr[(i + 1) % len(fr)]; G.face([T(a[0], a[1], out - .02), T(a[0], a[1], out - .5), T(b[0], b[1], out - .5), T(b[0], b[1], out - .02)], C['gold'])
    # planks lines: two thin vertical strips
    for x in (-w / 6, w / 6): G.face([T(x - .02, y0 + .05, out + .01), T(x + .02, y0 + .05, out + .01), T(x + .02, y0 + h - w / 2, out + .01), T(x - .02, y0 + h - w / 2, out + .01)], C['woodD'])

def round_win(G, cx, cy, cz, r, ang, out=.05, cross=True, glow=False, n=10):
    ca, sa = math.cos(ang), math.sin(ang)
    T = lambda x, y, z: (cx + x * ca + z * sa, cy + y, cz - x * sa + z * ca)
    G.face([T(math.cos(i / n * TAU) * (r + .1), math.sin(i / n * TAU) * (r + .1), out - .02) for i in range(n)], C['gold'])
    ring = [(math.cos(i / n * TAU) * (r + .1), math.sin(i / n * TAU) * (r + .1)) for i in range(n)]
    for i in range(n):                                                                                  # frame depth into the wall
        a, b = ring[i], ring[(i + 1) % n]; G.face([T(a[0], a[1], out - .02), T(a[0], a[1], out - .45), T(b[0], b[1], out - .45), T(b[0], b[1], out - .02)], C['gold'])
    G.face([T(math.cos(i / n * TAU) * r, math.sin(i / n * TAU) * r, out) for i in range(n)], C['glass'] if not glow else C['paleG'], glow=glow)
    if cross:
        G.face([T(-r, -.03, out + .01), T(r, -.03, out + .01), T(r, .03, out + .01), T(-r, .03, out + .01)], C['woodD'])
        G.face([T(-.03, -r, out + .01), T(.03, -r, out + .01), T(.03, r, out + .01), T(-.03, r, out + .01)], C['woodD'])

def arch_win(G, cx, y0, cz, w, h, ang, out=.05):
    ca, sa = math.cos(ang), math.sin(ang)
    T = lambda x, y, z: (cx + x * ca + z * sa, y, cz - x * sa + z * ca)
    fr = arch_pts(0, y0 - .08, 0, w + .18, h + .14, 8, out - .02)
    G.face([T(*p) for p in fr], C['gold'])
    for i in range(len(fr)):                                                                            # frame depth into the wall
        a, b = fr[i], fr[(i + 1) % len(fr)]; G.face([T(a[0], a[1], out - .02), T(a[0], a[1], out - .45), T(b[0], b[1], out - .45), T(b[0], b[1], out - .02)], C['gold'])
    G.face([T(*p) for p in arch_pts(0, y0, 0, w, h, 8, out)], C['glass'])
    G.face([T(-.025, y0, out + .01), T(.025, y0, out + .01), T(.025, y0 + h - .05, out + .01), T(-.025, y0 + h - .05, out + .01)], C['gold'])

def lantern(G, x, y, z, s=1.0, hang=0.0):
    """small elven lantern: gold cap, glowing body; hang = chain length above"""
    if hang > 0: G.tube([(x, y + .35 * s, z), (x, y + .35 * s + hang, z)], [.015, .015], 4, C['metal'], smooth=False)
    G.cone(x, y + .28 * s, z, .16 * s, .14 * s, 6, C['gold'])
    G.lathe([(.06 * s, y), (.13 * s, y + .08 * s), (.13 * s, y + .22 * s), (.06 * s, y + .28 * s), (.05 * s, y + .34 * s)], 6, C['paleG'], x, z, glow=True)
    G.cone(x, y, z, .07 * s, -.12 * s, 6, C['gold'])
    if hang <= 0:
        G.cyl(x, y - .3 * s, z, .028 * s, y - .05 * s, .028 * s, 5, C['gold'])     # socket stem into whatever holds it
        G.cyl(x, y + .3 * s, z, .022 * s, y + .5 * s, .014 * s, 5, C['gold'])     # top pin through the cap

def leaf_finial(G, x, y, z, s=1.0, glow=True):
    G.cyl(x, y, z, .05 * s, y + .5 * s, .03 * s, 6, C['gold'])
    G.lathe([(0, y + .5 * s), (.13 * s, y + .62 * s), (.1 * s, y + .8 * s), (0, y + 1.0 * s)], 6, C['paleG'], x, z, glow=glow, cap_top=False)

def swoop_roof(G, cx, y0, cz, R, H, sides, curl, cells, a0=0.0, nv=7, droop=1.7, th=.18):
    """elven swooping roof: concave profile, corners curl up; double layer for thickness"""
    nu = sides * 4
    def pt(j, v, off=0.0):
        a = a0 + j / nu * TAU
        poly = math.cos(math.pi / sides) / math.cos(((a - a0) % (TAU / sides)) - math.pi / sides)   # polygon radius factor
        corner = abs(math.cos((a - a0) * sides / 2)) ** 6
        r = R * poly * (1 - v) ** droop + .02
        y = y0 + H * (1 - (1 - v) ** 1.25) + curl * corner * (1 - v) ** 3 + off
        return (cx + math.cos(a) * r, y, cz + math.sin(a) * r)
    rows = [[pt(j, i / nv) for j in range(nu)] for i in range(nv + 1)]
    G.grid(rows, lambda i, j: cells[(i + (j // 4)) % len(cells)], closed=True)
    under = [[pt(j, i / nv, -th) for j in range(nu)] for i in range(2)]
    G.grid([rows[0], under[0]], C['woodD'], closed=True)            # eave edge thickness
    G.grid([under[0], under[1]], C['woodD'], closed=True)           # soffit ring

def leaf_roof(G, cx, y0, cz, R, H, layers, cells, scal=10, tip_bend=.6):
    """cosy layered leaf roof: stacked drooping scalloped skirts + bent tip"""
    for L in range(layers):
        t0, t1 = L / layers, (L + 1) / layers
        r0, r1 = R * (1 - t0 * .82), R * (1 - t1 * .82) * .9
        ya, yb = y0 + H * t0 * .78, y0 + H * t1 * .78 + .25
        n = scal * 3
        def rim(j, r, y, drop):
            a = j / n * TAU; k = 1 + .08 * math.sin(a * scal); return (cx + math.cos(a) * r * k, y - drop * (.5 + .5 * math.cos(a * scal)), cz + math.sin(a) * r * k)
        rows = [[rim(j, r0 * 1.04, ya - .1, .22) for j in range(n)], [rim(j, (r0 + r1) / 2, (ya + yb) / 2, .05) for j in range(n)], [rim(j, r1, yb, 0) for j in range(n)]]
        G.grid(rows, lambda i, j, L=L: cells[(L + i) % len(cells)], closed=True)
    # bent tip
    G.lathe([(R * .92, y0 - .05), (R * .5, y0 + H * .45), (R * .16, y0 + H * .8)], scal * 2, cells[-1], cx, cz, cap_top=False)   # core under the skirts
    ty = y0 + H * .78 + .25; tr = R * .2
    pts = [(cx, ty - .7, cz), (cx, ty + H * .18, cz), (cx + tip_bend * .5, ty + H * .3, cz + .1), (cx + tip_bend, ty + H * .32, cz + .2)]
    G.tube(pts, [tr, tr * .55, tr * .3, .02], 8, cells[0])

def tree_trunk(G, h, r0, r1, cells, n=10, twist=.4, flare=1.6, cx=0, cz=0, seed=0):
    R = random.Random(seed); ph = [R.uniform(0, TAU) for _ in range(4)]
    prof = []
    for i in range(9):
        t = i / 8; r = r1 + (r0 - r1) * (1 - t) ** 1.4 + (flare - 1) * r0 * max(0, 1 - t * 5) ** 2
        prof.append((r, h * t))
    def wob(i, j, a): return 1 + .1 * math.sin(a * 3 + ph[0] + i * twist) + .05 * math.sin(a * 5 + ph[1])
    rows = []
    for i, (r, y) in enumerate(prof):
        tw = twist * i / 8 * 2
        rows.append([(cx + math.cos(j / n * TAU + tw) * r * wob(i, j, j / n * TAU), y, cz + math.sin(j / n * TAU + tw) * r * wob(i, j, j / n * TAU)) for j in range(n)])
    G.grid(rows, lambda i, j: cells[(j + i // 3) % len(cells)], closed=True, smooth=True)
    return prof

def roots(G, cx, cz, r, n, reach, cells, seed=1, y=1.0, skip=None):
    R = random.Random(seed)
    for k in range(n):
        a = k / n * TAU + R.uniform(-.3, .3); rr = reach * R.uniform(.75, 1.1)
        if skip is not None and abs(math.atan2(math.sin(a - skip), math.cos(a - skip))) < .5: continue
        pts = [(cx + math.cos(a) * r * .6, y, cz + math.sin(a) * r * .6), (cx + math.cos(a) * (r + rr * .35), y * .45, cz + math.sin(a) * (r + rr * .35)),
               (cx + math.cos(a + .15) * (r + rr * .75), .12, cz + math.sin(a + .15) * (r + rr * .75)), (cx + math.cos(a + .2) * (r + rr), -.05, cz + math.sin(a + .2) * (r + rr))]
        G.tube(pts, [r * .42, r * .3, r * .16, .03], 6, cells[k % len(cells)])

def branch(G, base, dirv, length, r0, cells, bend=.3, seg=4):
    pts = []; p = Vector(base); d = Vector(dirv).normalized()
    for i in range(seg + 1):
        pts.append(tuple(p)); d = (d + Vector((0, bend / seg, 0))).normalized(); p = p + d * (length / seg)
    G.tube(pts, [r0 * (1 - i / (seg + 1)) + .02 for i in range(seg + 1)], 6, cells)
    return Vector(pts[-1])

PIECES = {}
def piece(pid, name, cat, col=1, **meta):
    def deco(fn):
        PIECES[pid] = dict(fn=fn, name=name, cat=cat, col=col, **meta); return fn
    return deco

# ================= pieces =================
@piece('house_spire', 'Elven Spire House (2 floors)', 'build')
def house_spire(G):
    G.lathe([(3.45, 0), (3.45, .45), (3.2, .5)], 8, C['stoneD'], a0=math.pi / 8)                       # plinth
    walls = G.lathe([(3.05, .45), (3.05, 3.5)], 8, lambda i, j: C['stone'], a0=math.pi / 8, cap_top=False)
    for j in range(8):                                                                                  # stone course lines
        a, b = math.pi / 8 + j / 8 * TAU, math.pi / 8 + (j + 1) / 8 * TAU
        for yy in (1.3, 2.4):
            G.quad((math.cos(a) * 3.08, yy, math.sin(a) * 3.08), (math.cos(b) * 3.08, yy, math.sin(b) * 3.08), (math.cos(b) * 3.08, yy + .07, math.sin(b) * 3.08), (math.cos(a) * 3.08, yy + .07, math.sin(a) * 3.08), C['stoneD'])
    G.lathe([(3.22, 3.5), (3.22, 3.78), (2.75, 3.82)], 8, C['plank'], a0=math.pi / 8)                    # ring beam
    face_r = 3.05 * math.cos(math.pi / 8)
    door_arch(G, 0, .5, face_r, 1.35, 2.45, 0)
    lantern(G, .95, 2.6, face_r + .25, 1.0, hang=.25)
    for k in (1, 3, 5, 7):
        a = k * TAU / 8 + math.pi / 2; arch_win(G, math.sin(a) * face_r, 1.25, math.cos(a) * face_r, .8, 1.55, a)
    G.lathe([(2.62, 3.8), (2.62, 6.35)], 8, C['plaster'], a0=math.pi / 8, cap_top=False)                # upper floor
    fr2 = 2.62
    for j in range(8):                                                                                  # timber posts at the corners
        a = math.pi / 8 + j / 8 * TAU
        G.obox((math.cos(a) * fr2, 5.07, math.sin(a) * fr2), ((-math.sin(a), 0, math.cos(a)), (0, 1, 0), (math.cos(a), 0, math.sin(a))), (.11, 1.28, .1), C['woodD'])
    up_r = fr2 * math.cos(math.pi / 8)
    for k in range(4):
        a = k * TAU / 4; round_win(G, math.sin(a) * up_r, 5.05, math.cos(a) * up_r, .42, a)
    # little balcony over the door
    G.box(-1.1, 3.82, up_r - .05, 1.1, 3.98, up_r + .85, C['plank'])
    for x in (-1.0, -.5, 0, .5, 1.0): G.tube([(x, 3.98, up_r + .78), (x, 4.6, up_r + .78)], [.04, .04], 5, C['woodL'], smooth=False)
    G.tube([(-1.05, 4.62, up_r + .78), (1.05, 4.62, up_r + .78)], [.05, .05], 6, C['gold'])
    swoop_roof(G, 0, 6.25, 0, 4.05, 4.6, 8, 1.15, [C['roof'], C['roofD'], C['roof'], C['leafM']], a0=math.pi / 8)
    G.cyl(0, 10.5, 0, .14, 11.6, .05, 8, C['gold'])
    leaf_finial(G, 0, 11.4, 0, 1.3)
    # curled tips get tiny glow drops
    for j in range(8):
        a = math.pi / 8 + j / 8 * TAU; r = 4.05 + .05
        lantern(G, math.cos(a) * r * .97, 6.25 + 1.15 - .55, math.sin(a) * r * .97, .7, hang=.2)
    G.cb.append([0, 0, 6.2, 6.2, 6.4, 0])

@piece('house_round', 'Round Leaf Cottage', 'build')
def house_round(G):
    R = 2.5
    G.lathe([(R + .35, 0), (R + .3, .35), (R + .05, .42)], 14, C['stoneW'])                            # stone footing
    G.lathe([(R, .4), (R * 1.02, 1.4), (R, 2.75)], 16, C['plaster'], cap_top=False, smooth=True)       # walls
    for j in range(6):                                                                                  # curved posts
        a = j / 6 * TAU + .26
        G.tube([(math.cos(a) * (R + .06), .4, math.sin(a) * (R + .06)), (math.cos(a) * (R * 1.02 + .07), 1.4, math.sin(a) * (R * 1.02 + .07)), (math.cos(a) * (R + .06), 2.75, math.sin(a) * (R + .06))], [.1, .1, .1], 6, C['woodD'])
    # round door (circle) facing +z
    n = 14; dr = .72; dz = R + .02
    G.face([(math.cos(i / n * TAU) * (dr + .14), 1.25 + math.sin(i / n * TAU) * (dr + .14), dz) for i in range(n)], C['woodL'])
    G.face([(math.cos(i / n * TAU) * dr, 1.25 + math.sin(i / n * TAU) * dr, dz + .03) for i in range(n)], C['door'])
    G.face([(.25, 1.15, dz + .05), (.37, 1.15, dz + .05), (.37, 1.3, dz + .05), (.25, 1.3, dz + .05)], C['gold'])
    G.box(-.9, .4, R - .1, .9, .5, R + .45, C['stoneL'])                                                 # door step
    for a in (.95, -.95, 2.4):
        round_win(G, math.sin(a) * (R + .01), 1.65, math.cos(a) * (R + .01), .38, a, glow=(a == 2.4))
    leaf_roof(G, 0, 2.6, 0, R + .6, 4.3, 4, [C['roof'], C['leafM'], C['roofD'], C['leafG']], scal=9, tip_bend=.7)
    # chimney of stacked stones with glow smoke hole
    for i, (r, y) in enumerate([(.42, 3.2), (.38, 3.6), (.36, 4.0), (.33, 4.35)]):
        G.cyl(-1.35, y, -.7, r, y + .44, r * .95, 7, C['stoneD'] if i % 2 else C['stoneW'])
    # mushrooms + flowers at the base
    for (x, z, s) in ((1.9, 2.3, .55), (2.3, 1.7, .4), (-2.2, 2.0, .45)): mushroom(G, x, z, .5 * s, .32 * s, C['cap'])
    for k in range(7):
        a = 1.9 + k * .22; x, z = math.cos(a) * (R + .55), math.sin(a) * (R + .55)
        G.cyl(x, 0, z, .025, .3, .02, 4, C['leafD']); G.lathe([(0, .28), (.09, .33), (0, .38)], 5, C['pink'] if k % 2 else C['blue'], x, z, cap_top=False)
    G.cb.append([0, 0, 5.4, 5.4, 4.5, 0])

@piece('treehouse', 'Great Tree House (deck 6m, stairs)', 'build')
def treehouse(G):
    tree_trunk(G, 18, 2.1, 1.1, [C['bark'], C['barkD'], C['bark'], C['root']], n=12, twist=.5, flare=1.55, seed=3)
    roots(G, 0, 0, 1.9, 7, 3.2, [C['bark'], C['barkD'], C['root']], seed=5, y=1.6)
    tops = []
    for k, (a, up, L) in enumerate([(.3, .45, 6.0), (2.0, .4, 6.5), (3.6, .5, 5.8), (5.0, .35, 6.2), (1.2, .9, 4.0)]):
        d = Vector((math.cos(a), up, math.sin(a))); tops.append(branch(G, (math.cos(a) * .6, 13.0 + k * .4, math.sin(a) * .6), d, L, .6, C['bark'], bend=.2))
    leaves = [C['leafX'], C['leafD'], C['leaf'], C['leafM'], C['leafG']]
    G.blob(0, 19.0, 0, 6.2, 3.4, 6.2, leaves, sub=2, noise=.22, flat=.4)
    for t in tops: G.blob(t.x, t.y + .7, t.z, 4.2, 2.7, 4.2, leaves, sub=2, noise=.25, flat=.45)
    # deck: octagon at 6 m around the trunk
    DY, DR = 6.0, 4.6
    G.lathe([(1.2, DY), (DR, DY), (DR, DY + .3), (1.2, DY + .3)], 8, C['plank'], a0=math.pi / 8, cap_top=False)
    for j in range(8):                                                                                  # plank lines
        a = math.pi / 8 + j / 8 * TAU + math.pi / 8
        G.quad((math.cos(a) * 1.4, DY + .31, math.sin(a) * 1.4), (math.cos(a) * DR * .92, DY + .31, math.sin(a) * DR * .92), (math.cos(a + .02) * DR * .92, DY + .31, math.sin(a + .02) * DR * .92), (math.cos(a + .02) * 1.4, DY + .31, math.sin(a + .02) * 1.4), C['woodD'])
    for j in range(8):                                                                                  # posts + braces
        a = math.pi / 8 + j / 8 * TAU; x, z = math.cos(a) * (DR - .35), math.sin(a) * (DR - .35)
        G.cyl(x, 0, z, .16, DY, .14, 6, C['woodD'])
        G.tube([(x, DY - 1.8, z), (x * .45, DY - .05, z * .45)], [.08, .08], 5, C['woodD'], smooth=False)
    # rail with a gap at +z for the stairs
    for j in range(16):
        a = j / 16 * TAU
        if abs(math.atan2(math.sin(a - math.pi / 2), math.cos(a - math.pi / 2))) < .3: continue
        x, z = math.cos(a) * (DR - .12), math.sin(a) * (DR - .12); G.cyl(x, DY + .3, z, .05, DY + 1.3, .05, 5, C['woodL'])
    rail = [(math.cos(a) * (DR - .12), DY + 1.3, math.sin(a) * (DR - .12)) for a in [math.pi / 2 + .32 + i / 24 * (TAU - .64) for i in range(25)]]
    G.tube(rail, [.06] * len(rail), 6, C['gold'], cap=True)
    # hut on the deck (back side, wraps into the trunk)
    hx, hz = 0, -2.6
    G.lathe([(1.7, DY + .3), (1.75, DY + 1.4), (1.7, DY + 2.5)], 12, C['plaster'], hx, hz, cap_top=False, smooth=True)
    G.face([(hx + math.cos(i / 12 * TAU) * .55, DY + 1.25 + math.sin(i / 12 * TAU) * .65, hz + 1.72) for i in range(12)], C['door'])
    round_win(G, hx + 1.2, DY + 1.7, hz + 1.22, .3, .8, glow=True)
    leaf_roof(G, hx, DY + 2.35, hz, 2.45, 3.2, 3, [C['roof'], C['leafM'], C['roofD']], scal=8, tip_bend=.4)
    for a in (.7, 2.4, 4.0, 5.6): lantern(G, math.cos(a) * (DR - .1), DY + 1.45, math.sin(a) * (DR - .1), .9)
    # switchback stairs at +z: flight A x=-1 from deck edge down to the landing, flight B x=+1 back to the ground
    SW, z0, z1, LY = 1.6, DR - .2, DR + 5.4, 3.0
    def flight(xc, za, ya, zb, yb, steps=11):
        for s in range(steps):
            t0, t1 = s / steps, (s + 1) / steps
            zA, zB = za + (zb - za) * t0, za + (zb - za) * t1; y = ya + (yb - ya) * t1
            G.box(xc - SW / 2, y - .18, min(zA, zB), xc + SW / 2, y, max(zA, zB), C['plank'], top=C['woodL'])
        for sx in (-1, 1):                                                                              # stringers + rails
            G.tube([(xc + sx * (SW / 2 + .05), ya - .2, za), (xc + sx * (SW / 2 + .05), yb - .2, zb)], [.09, .09], 5, C['woodD'], smooth=False)
            G.tube([(xc + sx * (SW / 2 + .05), ya + 1.0, za), (xc + sx * (SW / 2 + .05), yb + 1.0, zb)], [.05, .05], 5, C['gold'], smooth=False)
            for t in (.0, .5, 1.0): G.cyl(xc + sx * (SW / 2 + .05), ya + (yb - ya) * t - .2, za + (zb - za) * t, .05, ya + (yb - ya) * t + 1.0, .05, 5, C['woodL'])
    flight(-1.0, z0, DY + .3, z1, LY)
    G.box(-2.0, LY - .25, z1, 2.0, LY, z1 + 1.8, C['plank'], top=C['woodL'])                              # landing
    for (x, z) in ((-1.85, z1 + .15), (1.85, z1 + .15), (-1.85, z1 + 1.65), (1.85, z1 + 1.65)): G.cyl(x, 0, z, .12, LY - .25, .12, 6, C['woodD'])
    flight(1.0, z1, LY, z0 + .4, 0.15)
    lantern(G, -1.95, LY + 1.1, z1 + 1.75, .9)
    G.cb += [[0, 0, 3.8, 3.8, 20, 0]] + [[math.cos(math.pi / 8 + j / 8 * TAU) * (DR - .35), math.sin(math.pi / 8 + j / 8 * TAU) * (DR - .35), .4, .4, DY - .2, 0] for j in range(8)]
    G.cb += [[-1.85, z1 + .9, .3, 1.8, LY - .3, 0], [1.85, z1 + .9, .3, 1.8, LY - .3, 0]]
    G.fl += [dict(x=0, z=0, w=8.4, d=8.4, y=DY + .3, y2=DY + .3, sol=0),
             dict(x=-1.0, z=(z0 + z1) / 2, w=SW, d=z1 - z0, y=DY + .3, y2=LY),
             dict(x=0, z=z1 + .9, w=4, d=1.8, y=LY, y2=LY, sol=0),
             dict(x=1.0, z=(z0 + .4 + z1) / 2, w=SW, d=z1 - z0 - .4, y=.15, y2=LY)]

@piece('tree_elder', 'Silverbark Elder Tree', 'tree')
def tree_elder(G):
    tree_trunk(G, 11, 1.0, .45, [C['silver'], C['silverD'], C['silver'], C['stoneL']], n=10, twist=1.1, flare=1.7, seed=11)
    roots(G, 0, 0, 1.1, 6, 2.2, [C['silver'], C['silverD']], seed=12, y=1.0)
    leaves = [C['leafT'], C['leaf'], C['leafM'], C['leafG'], C['paleG']]
    tips = []
    for k, (a, up, L) in enumerate([(0, .55, 4.2), (1.3, .7, 3.6), (2.6, .5, 4.4), (3.9, .65, 3.8), (5.2, .5, 4.0)]):
        tips.append(branch(G, (math.cos(a) * .3, 8.0 + k * .5, math.sin(a) * .3), (math.cos(a), up, math.sin(a)), L, .3, C['silver'], bend=.35))
    for i, t in enumerate(tips): G.blob(t.x, t.y + .3, t.z, 2.6, 1.3, 2.6, leaves, sub=2, noise=.25, flat=.5)
    G.blob(0, 13.6, 0, 3.2, 1.7, 3.2, leaves, sub=2, noise=.22, flat=.5)
    for i, t in enumerate(tips[:4]):                                                                     # hanging glow seeds
        G.tube([(t.x + .4, t.y - .4, t.z), (t.x + .4, t.y - 1.4, t.z)], [.015, .015], 4, C['gold'], smooth=False)
        G.lathe([(0, t.y - 1.75), (.12, t.y - 1.6), (0, t.y - 1.4)], 6, C['paleG'], t.x + .4, t.z, glow=True, cap_top=False)
    G.cb.append([0, 0, 1.8, 1.8, 10, 0])

@piece('palisade_4', 'Elven Palisade 4m', 'fence')
def palisade_4(G):
    R = G.R; n = 12
    for i in range(n):
        x = -2 + (i + .5) * 4 / n; h = 3.0 + R.uniform(-.25, .25) + (.35 if i % 3 == 1 else 0); r = .155 + R.uniform(-.015, .015)
        G.cyl(x, 0, 0, r, h, r * .95, 7, C['plank'] if i % 2 else C['bark'], a0=R.uniform(0, 1))
        G.cone(x, h, 0, r * .95, .55, 7, C['woodL'])
    for y in (.85, 2.3):
        G.box(-2.02, y, .12, 2.02, y + .2, .3, C['woodD'])
        for x in (-1.5, 0, 1.5): G.cyl(x, y - .06, .21, .14, y + .26, .14, 6, C['rope'])
    # vine with leaves along the top beam
    pts = [(-2 + t * 4, 2.55 + .25 * math.sin(t * 9), .34) for t in [i / 14 for i in range(15)]]
    G.tube(pts, [.035] * len(pts), 4, C['leafD'])
    for i, p in enumerate(pts[1:-1]):
        G.face([(p[0], p[1], p[2] + .02), (p[0] + .13, p[1] + .12 * (1 if i % 2 else -1), p[2] + .06), (p[0] + .26, p[1], p[2] + .02), (p[0] + .13, p[1] - .05, p[2] + .04)], C['leaf'] if i % 2 else C['leafG'])
    G.cb.append([0, 0, 4, .45, 3.0, 0])

@piece('gate_arch', 'Elven Gate Arch (3m opening)', 'fence')
def gate_arch(G):
    for sx in (-1, 1):
        x = sx * 1.85
        G.lathe([(.42, 0), (.42, .3), (.32, .36)], 8, C['stoneW'], x, 0)
        G.cyl(x, .36, 0, .28, 4.4, .24, 8, C['plank'])
        for y in (1.2, 2.6, 3.8): G.cyl(x, y, 0, .31, y + .14, .31, 8, C['gold'])
        leaf_finial(G, x, 4.4, 0, 1.4)
    # double arch beam
    arc = [(-1.85 + 3.7 * t, 4.05 + 1.25 * math.sin(math.pi * t), 0) for t in [i / 16 for i in range(17)]]
    G.tube(arc, [.2] * len(arc), 7, C['plank'])
    arc2 = [(p[0], p[1] - .55 - .25 * math.sin(math.pi * i / 16), .0) for i, p in enumerate(arc)]
    G.tube(arc2[2:-2], [.09] * (len(arc2) - 4), 6, C['gold'])
    # leaf garland + lantern
    for i in range(1, 16, 2):
        p = arc[i]; G.blob(p[0], p[1] + .2, p[2], .36, .24, .3, [C['leafD'], C['leaf'], C['leafG']], sub=1, noise=.2)
    lantern(G, 0, 3.75, 0, 1.2, hang=.6)
    G.cb += [[-1.85, 0, .8, .8, 4.4, 0], [1.85, 0, .8, .8, 4.4, 0]]

@piece('bridge_arch', 'Arched Wood Bridge 10m (walkable)', 'road')
def bridge_arch(G):
    L, W, Hm = 10.0, 2.4, 1.45
    yz = lambda z: .15 + Hm * math.cos(math.pi * z / L) ** 1.2 if abs(z) < L / 2 else .15
    n = 30
    for i in range(n):                                                                                  # planks across x
        z0, z1 = -L / 2 + i * L / n + .02, -L / 2 + (i + 1) * L / n - .02; zm = (z0 + z1) / 2; y = yz(zm)
        G.box(-W / 2 - (.06 if i % 2 else 0), y - .14, z0, W / 2 + (0 if i % 2 else .06), y, z1, C['plank'] if i % 3 else C['woodL'])
    zs = [-L / 2 + i * L / 20 for i in range(21)]
    for sx in (-1, 1):
        G.tube([(sx * (W / 2 - .15), yz(z) - .3, z) for z in zs], [.16] * 21, 6, C['woodD'])               # stringers under the deck
        G.tube([(sx * (W / 2 + .05), yz(z) + 1.0, z) for z in zs], [.055] * 21, 6, C['gold'])            # hand rail
        for k in range(9):
            z = -L / 2 + .35 + k * (L - .7) / 8; y = yz(z)
            G.tube([(sx * (W / 2 + .05), y - .05, z), (sx * (W / 2 + .05), y + .95, z), (sx * (W / 2 + .12), y + 1.12, z + .1)], [.06, .055, .03], 5, C['woodL'], smooth=False)
        for z in (-L / 2 + .2, L / 2 - .2):
            G.cyl(sx * (W / 2 + .1), 0, z, .15, yz(z) + 1.3, .13, 7, C['plank'])
            lantern(G, sx * (W / 2 + .1), yz(z) + 1.32, z, .9)
    G.fl += [dict(x=0, z=-3.75, w=W, d=2.5, y=yz(-5), y2=yz(-2.5)), dict(x=0, z=-1.25, w=W, d=2.5, y=yz(-2.5), y2=yz(0)),
             dict(x=0, z=1.25, w=W, d=2.5, y=yz(0), y2=yz(2.5)), dict(x=0, z=3.75, w=W, d=2.5, y=yz(2.5), y2=yz(5))]

# ================= full kit: shared helpers =================
def _oface(G, pts, cen, cell):
    """face wound so its normal points away from cen (body centre)"""
    nx = ny = nz = 0.0
    for i, a in enumerate(pts):
        b = pts[(i + 1) % len(pts)]
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1])
    c = [sum(p[k] for p in pts) / len(pts) for k in range(3)]
    if nx * (c[0] - cen[0]) + ny * (c[1] - cen[1]) + nz * (c[2] - cen[2]) < 0: pts = pts[::-1]
    G.face(pts, cell)

def tuft(G, x, y, z, n=9, h=.4, seed=0, spread=.16, cells=None, out=None):
    """grass clump: blades fanning out from a point (base a little below y so it sits in the surface)"""
    R = random.Random(seed); cells = cells or [C['grassB'], C['grass'], C['grassL'], C['grassB'], C['leafM']]
    for k in range(n):
        a = R.uniform(0, TAU); rr = R.uniform(0, spread); bx, bz = x + math.cos(a) * rr, z + math.sin(a) * rr
        hh = h * R.uniform(.6, 1.15); w = max(.025, .045 * h / .4); ln = (a if out is None else out) + R.uniform(-.5, .5) * (1 if out is None else 1.8); out = hh * R.uniform(.25, .55)
        G.face([(bx - math.sin(ln) * w, y - .04, bz + math.cos(ln) * w), (bx + math.sin(ln) * w, y - .04, bz - math.cos(ln) * w),
                (bx + math.cos(ln) * out, y + hh, bz + math.sin(ln) * out)], cells[k % len(cells)])

def crag(G, cx, cz, w, d, h, y0=0.0, sides=6, tilt=.12, taper=.85, bev=.1, seed=0, tufts=2, base_tufts=2, a0=None, top=None, bulge=.08, th=None, lean=(0.0, 0.0)):
    """stylised faceted rock / column: angular prism with a few big planes, pale bevelled top edge, light top,
    darker cracked sides (lower band darker), grass tufts on top and round the foot. Returns (top ring, ytop(x,z))."""
    R = random.Random(seed); a0 = R.uniform(0, TAU) if a0 is None else a0
    ang = [a0 + (j + R.uniform(-.28, .28)) / sides * TAU for j in range(sides)]
    rad = [R.uniform(.86, 1.1) for _ in range(sides)]
    tx, tz = R.uniform(-1, 1) * tilt, R.uniform(-1, 1) * tilt
    ytop = lambda x, z: y0 + h + tx * (x - cx - lean[0]) + tz * (z - cz - lean[1])
    P2 = lambda j, s, t=0.0: (cx + lean[0] * t + math.cos(ang[j]) * w / 2 * s * rad[j], cz + lean[1] * t + math.sin(ang[j]) * d / 2 * s * rad[j])   # t = height fraction (lean)
    nm = max(1, int(h / 2.6))                                                   # mid rings break tall sides into big planes
    rings = [[(*P2(j, 1.0), y0) for j in range(sides)]]
    for m in range(nm):
        t = (m + 1) / (nm + 1)
        ring = []
        for j in range(sides):
            sj = 1 + (taper - 1) * t + R.uniform(-bulge, bulge); x, z = P2(j, sj, t)
            ring.append((x, z, y0 + (ytop(x, z) - bev - y0) * (t + R.uniform(-.12, .12) / (nm + 1))))
        rings.append(ring)
    sh = [(*P2(j, taper, 1.0), 0) for j in range(sides)]; rings.append([(x, z, ytop(x, z) - bev) for x, z, _ in sh])
    ins = taper * max(.5, 1 - 2.2 * bev / max(.2, min(w, d)))
    tp = [(*P2(j, ins, 1.0), 0) for j in range(sides)]; tp = [(x, z, ytop(x, z)) for x, z, _ in tp]
    cen = (cx, y0 + h * .45, cz)
    T = lambda q: (q[0], q[2], q[1])
    ch = min(.09, max(.03, .03 * min(w, d)))                                    # corner chamfer width (m): pale vertical edges
    def cham(rg):
        out = []
        for j in range(sides):
            p, a, b = rg[j], rg[j - 1], rg[(j + 1) % sides]
            fa = min(.3, ch / max(1e-3, math.dist(p, a))); fb = min(.3, ch / max(1e-3, math.dist(p, b)))
            out += [tuple(p[k] + (a[k] - p[k]) * fa for k in range(3)), tuple(p[k] + (b[k] - p[k]) * fb for k in range(3))]
        return out
    crings = [cham(rg) for rg in rings]; ctp = cham(tp); S2 = 2 * sides
    for r in range(len(crings) - 1):
        for k in range(S2):
            k2 = (k + 1) % S2
            if k % 2 == 0: cell = C['rockL'] if r > 0 else C['rockS']
            else: cell = (C['rockSD'] if R.random() < .6 else C['rockS']) if r == 0 else (C['rockS'] if R.random() < .75 else C['rockSD'])
            _oface(G, [T(crings[r][k]), T(crings[r][k2]), T(crings[r + 1][k2]), T(crings[r + 1][k])], cen, cell)
    for k in range(S2):
        k2 = (k + 1) % S2
        _oface(G, [T(crings[-1][k]), T(crings[-1][k2]), T(ctp[k2]), T(ctp[k])], cen, C['rockE'])
    _oface(G, [T(q) for q in ctp], cen, C['rockT'] if top is None else top)
    if y0 > .01: _oface(G, [T(q) for q in crings[0]], cen, C['rockSD'])
    th = th or min(.6, .28 + .08 * min(w, d))
    tcx, tcz = sum(q[0] for q in tp) / sides, sum(q[1] for q in tp) / sides
    js = R.sample(range(sides), min(sides, tufts + (1 if tufts and min(w, d) > 1.5 else 0)))
    for k, j in enumerate(js):                                                  # fringe clumps near the top edge, leaning out over it
        x = tp[j][0] * .82 + tcx * .18; z = tp[j][1] * .82 + tcz * .18
        tuft(G, x, ytop(x, z), z, n=18, h=th * 1.2, seed=seed * 7 + k, spread=min(.24, .09 * min(w, d)), out=math.atan2(z - tcz, x - tcx))
    if y0 < .01:
        for k in range(base_tufts):
            j = R.randrange(sides); x, z = P2(j, 1.04)
            tuft(G, x, 0, z, n=18, h=th * 1.3, seed=seed * 11 + k, spread=.18, out=math.atan2(z - cz, x - cx))
    return tp, ytop

def rock(G, cx, cy, cz, rx, ry, rz, cells=None, moss=.62, sub=1, noise=.22, seed=0, flatb=.55):
    """faceted chunk (stylised crag) filling roughly the old ellipsoid box; near-ground rocks sit on the ground"""
    lo = cy - ry * .6
    y0 = 0.0 if lo < .6 else lo
    R = random.Random(seed * 3 + 1)
    crag(G, cx, cz, rx * 2, rz * 2, cy + ry * .8 - y0, y0=y0, sides=5 + seed % 3, tilt=.22, taper=R.uniform(.62, .8), bev=min(.12, ry * .16),
         seed=seed, tufts=(2 if (moss is not None and rx > .45) else 0), base_tufts=(1 if (y0 == 0 and rx > .5) else 0), bulge=.12,
         lean=(R.uniform(-.15, .15) * rx, R.uniform(-.15, .15) * rz))

def colwall(G, x0, x1, z0, z1, H, seed, cw=1.15, cd=1.3, tufts=True, core_top=None):
    """block of basalt-like columns filling a rect (edge columns only) + a core box so no gaps show; tops about H"""
    R = random.Random(seed); nx = max(1, round((x1 - x0) / cw)); nz = max(1, round((z1 - z0) / cd))
    sx, sz = (x1 - x0) / nx, (z1 - z0) / nz
    G.box(x0 + .25, 0, z0 + .25, x1 - .25, H - .05, z1 - .25, C['rockSD'], top=C['moss'] if core_top is None else core_top)
    for i in range(nx):
        for k in range(nz):
            if 0 < i < nx - 1 and 0 < k < nz - 1: continue
            x = x0 + (i + .5) * sx + R.uniform(-.08, .08); z = z0 + (k + .5) * sz + R.uniform(-.08, .08)
            crag(G, x, z, sx * 1.2, sz * 1.2, H + R.uniform(-.12, .05), sides=R.choice((5, 6, 6, 7)), tilt=.05, taper=R.uniform(.86, .94),
                 bev=.1, seed=seed * 50 + i * 7 + k, tufts=(R.randrange(1, 3) if tufts else 0), base_tufts=(1 if k == nz - 1 and R.random() < .5 else 0), bulge=.05)

def deck(G, x0, z0, x1, z1, y, th=.16, run='z', pw=.34, cells=None):
    """plank floor with top at y; run = walking direction (planks lie across it)"""
    cells = cells or [C['plank'], C['woodL'], C['plank'], C['bark']]
    if run == 'z':
        n = max(1, int(round((z1 - z0) / pw)))
        for i in range(n):
            a, b = z0 + (z1 - z0) * i / n + .012, z0 + (z1 - z0) * (i + 1) / n - .012
            G.box(x0 - (.04 if i % 2 else 0), y - th, a, x1 + (0 if i % 2 else .04), y, b, cells[i % len(cells)])
    else:
        n = max(1, int(round((x1 - x0) / pw)))
        for i in range(n):
            a, b = x0 + (x1 - x0) * i / n + .012, x0 + (x1 - x0) * (i + 1) / n - .012
            G.box(a, y - th, z0 - (.04 if i % 2 else 0), b, y, z1 + (0 if i % 2 else .04), cells[i % len(cells)])

def post(G, x, z, y0, y1, r=.12, cell=None, n=6, cap=True):
    G.cyl(x, y0, z, r, y1, r * .9, n, C['woodD'] if cell is None else cell)
    if cap: G.cone(x, y1, z, r * 1.05, r * 1.6, n, C['woodL'])

def rope(G, a, b, sag=.2, n=6, r=.035, cell=None):
    pts = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * math.sin(math.pi * t), a[2] + (b[2] - a[2]) * t) for t in [i / n for i in range(n + 1)]]
    G.tube(pts, [r] * len(pts), 5, C['rope'] if cell is None else cell)
    return pts

def stilts(G, xs, zs, y, r=.14):
    """posts from the ground to a deck at y with diagonal braces"""
    for x in xs:
        for z in zs:
            G.cyl(x, 0, z, r, y - .15, r * .9, 6, C['woodD'])
            G.cb.append([x, z, r * 3, r * 3, y - .3, 0])
    for z in zs: G.tube([(xs[0], y * .45, z), (xs[-1], y - .3, z)], [.07, .07], 5, C['woodD'], smooth=False)

def deck_cb(G, cx, cz, w, d, top):
    """ruin-style solid block under a walkable top: 2 m grid of boxes 0.6 m under the top"""
    nx, nz = max(1, round(w / 2)), max(1, round(d / 2))
    for i in range(nx):
        for j in range(nz):
            G.cb.append([round(cx - w / 2 + (i + .5) * w / nx, 3), round(cz - d / 2 + (j + .5) * d / nz, 3), round(w / nx, 3), round(d / nz, 3), round(top - .6, 3), 0])

def gable_roof(G, cx, y0, cz, L, W, H, curl, cells, nu=12, nv=6, th=.18, walls=None):
    """long elven roof along x: concave slopes to eaves at z = +-W/2, gable ends and eave corners curl up.
    walls = (xw, yw, wd, cell) closes both gable ends above walls of half length xw, top yw, half depth wd"""
    def pt(u, v, off=0.0):
        return (cx + u * L / 2, y0 + H * (1 - abs(v)) ** 1.5 + curl * abs(u) ** 5 * (.35 + .65 * abs(v)) + off, cz + v * W / 2)
    rows = [[pt(-1 + 2 * j / nu, -1 + 2 * i / nv) for j in range(nu + 1)] for i in range(nv + 1)]
    G.grid(rows, lambda i, j: cells[min(i, nv - 1 - i) % len(cells)])
    for v in (-1, 1): G.grid([[pt(-1 + 2 * j / nu, v) for j in range(nu + 1)], [pt(-1 + 2 * j / nu, v, -th) for j in range(nu + 1)]], C['woodD'])
    for u in (-1, 1): G.grid([[pt(u, -1 + 2 * i / nv) for i in range(nv + 1)], [pt(u, -1 + 2 * i / nv, -th) for i in range(nv + 1)]], C['woodD'])
    if walls:
        xw, yw, wd, wc = walls
        for s in (-1, 1):
            u = s * xw / (L / 2); vw = wd / (W / 2)
            top = [pt(u, -vw + 2 * vw * k / 12, -.1) for k in range(13)]
            G.face([(cx + s * xw, yw, cz - wd)] + [(cx + s * xw, p[1], p[2]) for p in top] + [(cx + s * xw, yw, cz + wd)], wc)
    return pt

def spiral_roof(G, cx, y0, cz, R, H, turns, cells, n=16, nv=10, bend=.6):
    """twisting cone roof with spiral stripes, scalloped eave and a bent tip"""
    rows = []
    for i in range(nv + 1):
        t = i / nv; r = R * (1 - t) ** 1.2 + .03; y = y0 + H * t; off = turns * TAU * t; bx = bend * t ** 4
        rows.append([(cx + bx + math.cos(j / n * TAU + off) * r, y - (.28 if (i == 0 and j % 2 == 0) else 0), cz + math.sin(j / n * TAU + off) * r) for j in range(n)])
    G.grid(rows, lambda i, j: cells[(j // 2) % len(cells)], closed=True)
    G.grid([rows[0], [(p[0], p[1] - .16, p[2]) for p in rows[0]]], C['woodD'], closed=True)

def side_T(ang):
    ca, sa = math.cos(ang), math.sin(ang)
    return lambda x, y, z: (x * ca + z * sa, y, -x * sa + z * ca)

def crystal(G, base, dirv, r, h, glow=True, cell=None):
    """hexagonal crystal from base along dirv"""
    b = Vector(base); d = Vector(dirv).normalized(); up = Vector((0, 1, 0)) if abs(d.y) < .95 else Vector((1, 0, 0))
    s = d.cross(up).normalized(); t = d.cross(s)
    ring = lambda c, rr: [tuple(c + (s * math.cos(j / 6 * TAU) + t * math.sin(j / 6 * TAU)) * rr) for j in range(6)]
    r0, r1 = ring(b, r), ring(b + d * h, r * .9); tip = tuple(b + d * (h + r * 1.6))
    k = C['crystal'] if cell is None else cell
    for j in range(6):
        j2 = (j + 1) % 6
        G.face([r0[j], r0[j2], r1[j2], r1[j]], k, glow=glow); G.face([r1[j], r1[j2], tip], k, glow=glow)

def frond(G, x, y, z, a, L, w, cells, rise=.8, seg=5):
    """leaf ribbon from (x,y,z) outward along angle a, arching up then down, tapering"""
    ca, sa = math.cos(a), math.sin(a); px, pz = -sa, ca; prev = None
    for i in range(seg + 1):
        t = i / seg; r = L * t; yy = y + rise * math.sin(t * math.pi * .85) - .3 * t * t; ww = w * (1 - t * .9) * min(1, t * 4 + .3)
        cur = ((x + ca * r - px * ww, yy, z + sa * r - pz * ww), (x + ca * r + px * ww, yy, z + sa * r + pz * ww))
        if prev: G.quad(prev[0], prev[1], cur[1], cur[0], cells[i % len(cells)])
        prev = cur

def mushroom(G, x, z, h, r, capc, stemc=None, glow_under=False, spots=0, seed=0):
    G.lathe([(r * .32, 0), (r * .24, h * .5), (r * .2, h * .92)], 8, C['spot'] if stemc is None else stemc, x, z, cap_top=False)
    G.lathe([(r * .2, h * .88), (r, h * .86)], 12, C['paleG'] if glow_under else C['stoneW'], x, z, cap_top=False, glow=glow_under)
    G.lathe([(r, h * .86), (r * 1.02, h * .95), (r * .75, h * 1.12), (r * .35, h * 1.22), (0, h * 1.25)], 12, capc, x, z, cap_top=False, smooth=True)
    R = random.Random(seed)
    for k in range(spots):
        a = R.uniform(0, TAU); prof = [(r * 1.02, h * .95), (r * .75, h * 1.12), (r * .35, h * 1.22)]; i = R.randrange(2); t = R.uniform(.2, .8)
        rr = (prof[i][0] + (prof[i + 1][0] - prof[i][0]) * t) * .97; yy = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * t - r * .02
        G.blob(x + math.cos(a) * rr, yy, z + math.sin(a) * rr, r * .13, r * .06, r * .13, [C['spot']], sub=1, noise=.05)

def barrel_at(G, x, y, z, s=1.0):
    G.lathe([(.36 * s, y), (.42 * s, y + .45 * s), (.36 * s, y + .9 * s)], 10, C['plank'], x, z, cap_top=True, cap_bot=True, smooth=True)
    for yy in (.14, .76): G.lathe([(.39 * s, y + yy * s), (.41 * s, y + (yy + .08) * s)], 10, C['metal'], x, z, cap_top=False)

def crate_at(G, x, y, z, s=1.0, ang=0.0):
    h = .38 * s; T = side_T(ang)
    G.obox((x, y + h, z), (T(1, 0, 0), (0, 1, 0), T(0, 0, 1)), (h, h, h), C['plank'])
    for sx in (-1, 1):
        for sz in (-1, 1):
            c = T(sx * h * .92, 0, sz * h * .92); G.obox((x + c[0], y + h, z + c[2]), (T(1, 0, 0), (0, 1, 0), T(0, 0, 1)), (.05 * s, h * 1.01, .05 * s), C['woodD'])

def grass(G, x, z, n, h, seed=0, cells=None):
    R = random.Random(seed); cells = cells or [C['grass'], C['leafM'], C['leaf']]
    for k in range(n):
        a = R.uniform(0, TAU); rr = R.uniform(0, .35); bx, bz = x + math.cos(a) * rr, z + math.sin(a) * rr
        lean = R.uniform(0, TAU); hh = h * R.uniform(.6, 1.1); w = .06
        G.face([(bx - math.sin(lean) * w, 0, bz + math.cos(lean) * w), (bx + math.sin(lean) * w, 0, bz - math.cos(lean) * w),
                (bx + math.cos(lean) * hh * .35, hh, bz + math.sin(lean) * hh * .35)], cells[k % len(cells)])

def flower(G, x, z, h, cell, y0=0.0):
    G.cyl(x, y0, z, .02, y0 + h, .015, 4, C['leafD'], cap_top=False)
    G.lathe([(0, y0 + h - .02), (.09, y0 + h + .03), (0, y0 + h + .08)], 5, cell, x, z, cap_top=False)

def pad(G, x, y, z, r, rot, cell, n=10):
    """lily pad: fan of triangles with a notch"""
    pts = [(x + math.cos(rot + j / n * (TAU - .5)) * r, y, z + math.sin(rot + j / n * (TAU - .5)) * r) for j in range(n + 1)]
    for j in range(n): G.face([(x, y, z), pts[j + 1], pts[j]], cell)

def slab(G, a, b, w, th, cell):
    """plank between two centre-line top points a -> b (sloping along z), width w across x"""
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); n = Vector((0, d.z, -d.y)); x = Vector((w / 2, 0, 0))
    v = [a - x, a + x, b + x, b - x]; u = [p - n * th for p in v]
    T = lambda q: tuple(q)
    G.face([T(q) for q in v], cell); G.face([T(q) for q in reversed(u)], cell)
    for i in range(4): G.face([T(v[i]), T(u[i]), T(u[(i + 1) % 4]), T(v[(i + 1) % 4])], cell)

# ================= houses =================
@piece('house_trunk', 'Hollow Trunk House', 'build')
def house_trunk(G):
    R0 = 2.3
    wob = lambda i, j, a: 1 + .05 * math.sin(a * 5 + i * .8) + .03 * math.sin(a * 9)
    G.lathe([(R0 * 1.25, 0), (R0 * 1.05, .6), (R0, 1.4), (R0 * .96, 3.4), (R0 * .93, 5.4), (R0 * .98, 5.9)], 16,
            lambda i, j: [C['bark'], C['barkD'], C['bark'], C['root']][j % 4], cap_top=False, smooth=True, wob=wob)
    G.lathe([(R0 * .98, 5.9), (R0 * .8, 6.0)], 16, C['woodL'], cap_top=True)
    roots(G, 0, 0, R0, 8, 2.6, [C['bark'], C['barkD'], C['root']], seed=31, y=1.1, skip=math.pi / 2)
    zf = R0 * 1.12
    G.box(-.62, .5, R0 * .7, .62, 1.75, zf - .01, C['woodD'])
    door_arch(G, 0, .55, 0, 1.2, 2.25, 0, out=zf)
    G.box(-.85, 0, zf - .5, .85, .5, zf + .55, C['stoneL'])
    lantern(G, 1.0, 2.35, zf + .2, 1.0, hang=.25)
    for a, y, gl in ((0, 4.1, True), (1.25, 2.3, False), (-1.3, 3.9, True), (2.7, 2.6, False), (-2.6, 4.2, False)):
        round_win(G, math.sin(a) * R0 * 1.06, y, math.cos(a) * R0 * 1.06, .42, a, glow=gl)
    swoop_roof(G, 0, 5.75, 0, 3.7, 2.8, 7, .7, [C['leafD'], C['roof'], C['leafM'], C['roofD']], nv=6, droop=1.4)
    tip = branch(G, (.4, 7.4, -.3), (.35, 1, .25), 2.4, .32, C['bark'], bend=.1)
    G.blob(tip.x, tip.y + .5, tip.z, 1.5, 1.0, 1.5, [C['leafD'], C['leaf'], C['leafM'], C['leafG']], sub=2, noise=.25, flat=.4)
    for a, y in ((-.9, 2.0), (-1.05, 2.5), (2.2, 3.2), (2.05, 3.7)):                                    # shelf fungi
        G.blob(math.sin(a) * (R0 + .05), y, math.cos(a) * (R0 + .05), .6, .1, .6, [C['stoneW'], C['hay']], sub=1, noise=.1)
    G.cb.append([0, 0, R0 * 2.2, R0 * 2.2, 6.5, 0])

@piece('house_mushroom', 'Mushroom House', 'build')
def house_mushroom(G):
    wob = lambda i, j, a: 1 + .03 * math.sin(a * 4 + i)
    G.lathe([(2.3, 0), (2.1, .5), (1.85, 1.8), (1.75, 3.2), (1.9, 3.7)], 14, lambda i, j: C['stoneW'] if i == 0 else C['plaster'], cap_top=False, smooth=True, wob=wob)
    cap = [(1.7, 3.55), (4.3, 3.45), (4.45, 3.85), (4.1, 4.75), (3.25, 5.65), (1.9, 6.35), (0, 6.6)]
    G.lathe(cap, 18, lambda i, j: C['stoneW'] if i == 0 else C['cap'], cap_top=False, smooth=True)
    R = random.Random(7)
    for k in range(16):
        i = R.randrange(3, 6); t = R.uniform(0, 1); a = R.uniform(0, TAU)
        (r0, y0), (r1, y1) = cap[i], cap[i + 1]; rr, yy = r0 + (r1 - r0) * t, y0 + (y1 - y0) * t
        G.blob(math.cos(a) * rr, yy, math.sin(a) * rr, .38, .2, .38, [C['spot']], sub=1, noise=.08)
    zf = 2.15
    G.box(-.55, .45, 1.4, .55, 1.85, zf - .01, C['woodD'])
    door_arch(G, 0, .45, 0, 1.1, 2.05, 0, out=zf)
    G.box(-.8, 0, 1.9, .8, .45, 2.7, C['stoneL'])
    for a in (1.1, -1.1, 2.8): round_win(G, math.sin(a) * 1.9, 2.45, math.cos(a) * 1.9, .36, a, glow=(a == 2.8))
    for a in (.4, 2.0, 3.6, 5.2): lantern(G, math.cos(a) * 4.0, 2.9, math.sin(a) * 4.0, .9, hang=.4)
    for i, (r, y) in enumerate([(.36, 5.7), (.33, 6.1), (.3, 6.5), (.28, 6.85)]):
        G.cyl(-1.7, y, -.7, r, y + .44, r * .95, 7, C['stoneD'] if i % 2 else C['stoneW'])
    for k in range(9):
        a = 1.0 + k * .16; flower(G, math.cos(a) * 2.6, math.sin(a) * 2.6, .32, [C['pink'], C['blue'], C['purple']][k % 3])
    G.cb.append([0, 0, 4.4, 4.4, 4.0, 0])

@piece('house_manor', 'Elven Two-Floor House', 'build')
def house_manor(G):
    h = 2.9; r = h * math.sqrt(2); a0 = math.pi / 4
    G.lathe([(r + .45, 0), (r + .45, .4), (r + .1, .45)], 4, C['stoneD'], a0=a0)
    G.lathe([(r, .4), (r, 3.0)], 4, C['stone'], a0=a0, cap_top=False)
    G.lathe([(r + .4, 3.0), (r + .4, 3.25), (r, 3.3)], 4, C['plank'], a0=a0)
    h2 = 3.15; r2 = h2 * math.sqrt(2)
    G.lathe([(r2, 3.25), (r2, 5.95)], 4, C['plaster'], a0=a0, cap_top=False)
    door_arch(G, 0, .45, 0, 1.4, 2.4, 0, out=h + .02)
    for x in (-1.75, 1.75): arch_win(G, x, 1.2, 0, .7, 1.4, 0, out=h + .02)
    lantern(G, 1.05, 2.55, h + .25, 1.0, hang=.25); lantern(G, -1.05, 2.55, h + .25, 1.0, hang=.25)
    for k in range(4):
        ang = k * math.pi / 2; T = side_T(ang)
        if k: arch_win(G, 0, 1.2, 0, .85, 1.55, ang, out=h + .02)
        for x in (-h2, -1.0, 1.0, h2): G.tube([T(x, 3.3, h2 + .03), T(x, 5.95, h2 + .03)], [.09, .09], 4, C['woodD'], smooth=False)
        G.tube([T(-h2, 4.6, h2 + .03), T(h2, 4.6, h2 + .03)], [.07, .07], 4, C['woodD'], smooth=False)
        for sx in (-1, 1): G.tube([T(sx * h2, 3.35, h2 + .03), T(sx * 1.0, 4.55, h2 + .03)], [.06, .06], 4, C['woodD'], smooth=False)
        round_win(G, 0, 5.2, 0, .45, ang, out=h2 + .05, glow=(k == 2))
    G.box(-1.5, 3.25, h2, 1.5, 3.42, h2 + 1.0, C['plank'])
    for x in (-1.4, -.7, 0, .7, 1.4): G.tube([(x, 3.42, h2 + .92), (x, 4.05, h2 + .92)], [.04, .04], 5, C['woodL'], smooth=False)
    G.tube([(-1.5, 4.07, h2 + .92), (1.5, 4.07, h2 + .92)], [.05, .05], 6, C['gold'])
    RR = (h2 + 1.05) * math.sqrt(2)
    swoop_roof(G, 0, 5.85, 0, RR, 4.2, 4, 1.1, [C['roof'], C['roofD'], C['roof'], C['leafM']], a0=a0, nv=7, droop=1.5)
    G.cyl(0, 9.6, 0, .13, 10.5, .05, 8, C['gold']); leaf_finial(G, 0, 10.3, 0, 1.2)
    for k in range(4):
        a = a0 + k * math.pi / 2; lantern(G, math.cos(a) * RR * .96, 5.85 + 1.1 - .6, math.sin(a) * RR * .96, .8, hang=.2)
    G.cb.append([0, 0, 2 * h + .9, 2 * h + .9, 6.0, 0])

@piece('house_hall', 'Elven Long Hall', 'build')
def house_hall(G):
    XW, ZW, HW = 5.5, 3.0, 3.2
    G.box(-XW - .3, 0, -ZW - .3, XW + .3, .45, ZW + .3, C['stoneD'], top=C['stoneL'])
    G.box(-XW, .45, -ZW, XW, HW, ZW, C['plaster'])
    for x in [-XW + i * (2 * XW) / 6 for i in range(7)]:
        for z in (-ZW - .04, ZW + .04): G.tube([(x, .45, z), (x, HW, z)], [.11, .11], 4, C['woodD'], smooth=False)
    for z in (-ZW - .04, ZW + .04): G.tube([(-XW, HW - .1, z), (XW, HW - .1, z)], [.1, .1], 4, C['woodD'], smooth=False)
    for x in (-XW - .04, XW + .04):
        for z in (-ZW, 0, ZW): G.tube([(x, .45, z), (x, HW, z)], [.11, .11], 4, C['woodD'], smooth=False)
    gable_roof(G, 0, HW - .55, 0, 2 * XW + 2.2, 2 * ZW + 2.6, 3.8, 1.3, [C['roof'], C['roofD'], C['leafM'], C['roof']], nu=14, walls=(XW, HW, ZW, C['plaster']))
    door_arch(G, 0, .45, 0, 1.6, 2.55, 0, out=ZW + .03)
    for x in (-3.7, -2.0, 2.0, 3.7): arch_win(G, x, 1.25, 0, .75, 1.45, 0, out=ZW + .03)
    for x in (-3.0, -1.0, 1.0, 3.0): arch_win(G, x, 1.25, 0, .75, 1.45, math.pi, out=ZW + .03)
    for s in (-1, 1): round_win(G, 0, 4.3, 0, .55, s * math.pi / 2, out=XW + .03, glow=True)
    for x in (-1.3, 1.3):                                                                                # porch posts + canopy
        G.cyl(x, .45, ZW + 1.5, .14, 3.0, .12, 8, C['plank']); G.cyl(x, 2.9, ZW + 1.5, .17, 3.05, .17, 8, C['gold'])
        G.face([(x - .3, 2.7, ZW + 1.66), (x + .3, 2.7, ZW + 1.66), (x + .3, 1.1, ZW + 1.66), (x, .8, ZW + 1.66), (x - .3, 1.1, ZW + 1.66)], C['clothG'])
        G.face([(x - .08, 2.2, ZW + 1.67), (x + .08, 2.2, ZW + 1.67), (x + .08, 1.6, ZW + 1.67), (x - .08, 1.6, ZW + 1.67)], C['gold'])
    G.box(-1.8, .3, ZW, 1.8, .45, ZW + 2.0, C['stoneL'])
    swoop_roof(G, 0, 2.95, ZW + 1.0, 2.6, 1.1, 4, .45, [C['roof'], C['leafM']], a0=math.pi / 4, nv=4)
    lantern(G, 0, 2.3, ZW + 1.5, 1.1, hang=.4)
    G.cb.append([0, 0, 2 * XW + .6, 2 * ZW + .6, 5.0, 0])

@piece('house_tower', 'Elven Spiral Tower', 'build')
def house_tower(G):
    G.lathe([(2.2, 0), (2.2, .4), (1.95, .45)], 10, C['stoneD'])
    G.lathe([(1.9, .4), (1.7, 4.0), (1.55, 8.0)], 10, lambda i, j: C['stone'], cap_top=False)
    for y in (2.6, 5.4): G.lathe([(1.82 - y * .03, y), (1.82 - y * .03, y + .1)], 10, C['stoneD'], cap_top=False)
    G.lathe([(1.7, 7.9), (2.15, 8.2), (2.15, 8.35)], 10, C['plank'])
    G.lathe([(2.05, 8.3), (2.05, 10.4)], 10, C['plaster'], cap_top=False)
    for k in range(10):
        a = k / 10 * TAU; G.tube([(math.cos(a) * 2.08, 8.3, math.sin(a) * 2.08), (math.cos(a) * 2.08, 10.4, math.sin(a) * 2.08)], [.07, .07], 4, C['woodD'], smooth=False)
    for a in (0, math.pi / 2, math.pi, -math.pi / 2): round_win(G, math.sin(a) * 2.02, 9.35, math.cos(a) * 2.02, .4, a, glow=True)
    for a, y in ((.9, 3.1), (-1.6, 5.6), (2.6, 4.2)): arch_win(G, math.sin(a) * 1.72, y, math.cos(a) * 1.72, .32, 1.0, a)
    door_arch(G, 0, .45, 0, 1.1, 2.15, 0, out=1.95)
    spiral_roof(G, 0, 10.25, 0, 3.0, 5.4, .55, [C['roof'], C['roofD'], C['leafM'], C['roofD']], n=20, nv=10, bend=.7)
    leaf_finial(G, .7, 15.55, 0, 1.0)
    for k in range(26):                                                                                  # decorative outer stair
        t = k / 25; a = math.pi / 2 + .9 + t * TAU * 1.05; y = .5 + t * 7.2
        wr = 1.9 - .2 * (y - .4) / 3.6 if y < 4 else 1.7 - .15 * (y - 4) / 4; rs = wr + .32
        G.obox((math.cos(a) * rs, y, math.sin(a) * rs), ((-math.sin(a), 0, math.cos(a)), (0, 1, 0), (math.cos(a), 0, math.sin(a))), (.3, .07, .55), C['plank'])
    lantern(G, .85, 2.3, 2.15, .9, hang=.2)
    G.cb.append([0, 0, 4.2, 4.2, 10.0, 0])

@piece('house_cottage', 'Thatch Leaf Cottage', 'build')
def house_cottage(G):
    XW, ZW, HW = 2.4, 2.0, 2.6
    G.box(-XW - .2, 0, -ZW - .2, XW + .2, .35, ZW + .2, C['stoneW'], top=C['stoneL'])
    G.box(-XW, .35, -ZW, XW, HW, ZW, C['plaster'])
    for x in (-XW - .03, XW + .03):
        for z in (-ZW - .03, ZW + .03): G.tube([(x, .35, z), (x, HW, z)], [.1, .1], 4, C['woodD'], smooth=False)
    for z in (-ZW - .03, ZW + .03): G.tube([(-XW, 1.5, z), (XW, 1.5, z)], [.07, .07], 4, C['woodD'], smooth=False)
    gable_roof(G, 0, 2.2, 0, 2 * XW + 1.6, 2 * ZW + 1.8, 2.7, .55, [C['thatch'], C['moss'], C['thatch'], C['leafG']], walls=(XW, HW, ZW, C['plaster']))
    n = 14; dr = .65; dz = ZW + .03
    G.face([(math.cos(i / n * TAU) * (dr + .13) - .6, 1.15 + math.sin(i / n * TAU) * (dr + .13), dz) for i in range(n)], C['woodL'])
    G.face([(math.cos(i / n * TAU) * dr - .6, 1.15 + math.sin(i / n * TAU) * dr, dz + .02) for i in range(n)], C['door'])
    round_win(G, 1.2, 1.55, 0, .38, 0, out=ZW + .03, glow=True)
    G.box(.75, .95, ZW, 1.65, 1.15, ZW + .3, C['woodD'])
    for k in range(5): flower(G, .85 + k * .2, ZW + .15, .12, [C['pink'], C['blue'], C['purple'], C['spot'], C['pink']][k])
    for i, (r, y) in enumerate([(.34, 3.2), (.31, 3.6), (.29, 4.0), (.27, 4.35)]):
        G.cyl(1.4, y, -.8, r, y + .44, r * .95, 7, C['stoneD'] if i % 2 else C['stoneW'])
    for k in range(4): G.blob(-XW + .6 + k * 1.3, .25, ZW + .4, .45, .35, .35, [C['leafD'], C['leaf'], C['leafG']], sub=1, noise=.2)
    G.cb.append([0, 0, 2 * XW + .4, 2 * ZW + .4, 3.5, 0])

@piece('shed_open', 'Open Workshop Shed', 'build')
def shed_open(G):
    for x in (-2.0, 2.0):
        for z in (-1.5, 1.5): G.cyl(x, 0, z, .14, 2.7, .12, 6, C['plank']); G.cb.append([x, z, .4, .4, 2.6, 0])
    for z in (-1.5, 1.5): G.tube([(-2.1, 2.65, z), (2.1, 2.65, z)], [.1, .1], 4, C['woodD'], smooth=False)
    gable_roof(G, 0, 2.3, 0, 5.6, 4.6, 1.8, .45, [C['roof'], C['leafM'], C['roofD']])
    G.box(-1.6, .85, -1.3, 1.6, 1.0, -.5, C['woodL']); post(G, -1.45, -.65, 0, .85, .07, cap=False); post(G, 1.45, -.65, 0, .85, .07, cap=False)
    post(G, -1.45, -1.15, 0, .85, .07, cap=False); post(G, 1.45, -1.15, 0, .85, .07, cap=False)
    for i in range(4): G.tube([(-1.2 + i * .25, 1.0, -.9), (-1.2 + i * .25 + .05, 1.04, -.6)], [.03, .03], 4, C['metal'], smooth=False)
    for k in range(5): G.cyl(.8 - k * .02, 0 + k * .0, .6 + (k % 2) * .5, .3, .45, .3, 8, C['bark'] if k % 2 else C['woodL'])
    G.tube([(-1.3, .2, .9), (.4, .2, 1.2)], [.2, .2], 7, C['bark'])
    lantern(G, 0, 2.1, 0, 1.0, hang=.35)
    G.cb.append([0, -.9, 3.3, 1.0, 1.0, 0])

# ================= trees & plants =================
LEAVES = [C['leafX'], C['leafD'], C['leaf'], C['leafM'], C['leafG']]

@piece('tree_giant', 'Giant Elf Oak', 'tree')
def tree_giant(G):
    tree_trunk(G, 10, 1.5, .7, [C['bark'], C['barkD'], C['bark'], C['root']], n=12, twist=.6, flare=1.6, seed=41)
    roots(G, 0, 0, 1.5, 7, 3.0, [C['bark'], C['barkD'], C['root']], seed=42, y=1.3)
    tips = [branch(G, (math.cos(a) * .5, 6.5 + k * .6, math.sin(a) * .5), (math.cos(a), up, math.sin(a)), L, .5, C['bark'], bend=.25)
            for k, (a, up, L) in enumerate([(0, .35, 5.5), (1.25, .45, 5), (2.5, .3, 5.8), (3.8, .4, 5.2), (5.0, .35, 5.6)])]
    G.blob(0, 13.2, 0, 5.6, 3.4, 5.6, LEAVES, sub=2, noise=.22, flat=.4)
    for t in tips: G.blob(t.x, t.y + .5, t.z, 3.5, 2.3, 3.5, LEAVES, sub=2, noise=.25, flat=.45)
    G.cb.append([0, 0, 3.0, 3.0, 9, 0])

@piece('tree_round', 'Round Leaf Tree', 'tree')
def tree_round(G):
    tree_trunk(G, 5.5, .5, .3, [C['bark'], C['barkD']], n=8, twist=.5, flare=1.5, seed=43)
    roots(G, 0, 0, .5, 5, 1.0, [C['bark'], C['barkD']], seed=44, y=.5)
    for a in (.5, 2.6, 4.4): branch(G, (0, 3.8, 0), (math.cos(a), .9, math.sin(a)), 1.8, .18, C['bark'], bend=.2)
    G.blob(0, 6.6, 0, 3.0, 2.5, 3.0, LEAVES, sub=2, noise=.2, flat=.3)
    G.blob(1.6, 5.5, .6, 1.6, 1.3, 1.6, LEAVES, sub=1, noise=.2); G.blob(-1.3, 5.8, -1.0, 1.5, 1.2, 1.5, LEAVES, sub=1, noise=.2)
    G.cb.append([0, 0, 1.0, 1.0, 5, 0])

@piece('tree_slim', 'Slender Silver Tree', 'tree')
def tree_slim(G):
    tree_trunk(G, 14, .42, .14, [C['silver'], C['silverD'], C['silver'], C['stoneL']], n=8, twist=.8, flare=1.6, seed=45)
    roots(G, 0, 0, .42, 5, 1.0, [C['silver'], C['silverD']], seed=46, y=.4)
    cells = [C['leafT'], C['leaf'], C['leafM'], C['paleG'], C['leafP']]
    for k, (y, r) in enumerate([(6.5, 1.9), (8.6, 1.8), (10.6, 1.5), (12.4, 1.2), (14.0, .8)]):
        G.blob(math.sin(k * 2.1) * .3, y, math.cos(k * 2.1) * .3, r, r * .75, r, cells, sub=2, noise=.22, flat=.3)
    G.cb.append([0, 0, .8, .8, 6, 0])

@piece('tree_willow', 'Weeping Willow', 'tree')
def tree_willow(G):
    tree_trunk(G, 6, .75, .45, [C['bark'], C['barkD'], C['root']], n=9, twist=1.0, flare=1.7, seed=47)
    roots(G, 0, 0, .75, 6, 1.6, [C['bark'], C['barkD']], seed=48, y=.7)
    for a in (0, 2.1, 4.2): branch(G, (0, 5.0, 0), (math.cos(a), .7, math.sin(a)), 2.6, .25, C['bark'], bend=.2)
    cells = [C['leafM'], C['leaf'], C['leafG'], C['leafP']]
    G.blob(0, 7.4, 0, 3.8, 1.9, 3.8, cells, sub=2, noise=.18, flat=.5)
    R = random.Random(49)
    for k in range(40):
        a = k / 40 * TAU + R.uniform(-.06, .06); r0 = R.uniform(2.5, 3.2); L = R.uniform(3.6, 5.6); ca, sa = math.cos(a), math.sin(a)
        prev = None
        for i in range(5):
            t = i / 4; rr = r0 + .5 * math.sin(t * math.pi * .7); y = 7.3 - L * t; w = .26 * (1 - t * .6)
            cur = ((ca * rr + sa * w, y, sa * rr - ca * w), (ca * rr - sa * w, y, sa * rr + ca * w))
            if prev: G.quad(prev[0], prev[1], cur[1], cur[0], cells[(k + i) % len(cells)])
            prev = cur
    G.cb.append([0, 0, 1.5, 1.5, 6, 0])

@piece('tree_young', 'Young Sapling', 'tree', col=0)
def tree_young(G):
    tree_trunk(G, 2.6, .14, .06, [C['bark'], C['barkD']], n=6, twist=.6, flare=1.4, seed=50)
    G.blob(0, 2.9, 0, 1.0, .9, 1.0, LEAVES, sub=1, noise=.22); G.blob(.5, 2.3, .3, .6, .5, .6, LEAVES, sub=1, noise=.2)
    G.cyl(0, 0, 0, .5, .08, .45, 8, C['dirt'])

@piece('tree_pine', 'Elven Pine', 'tree')
def tree_pine(G):
    tree_trunk(G, 13, .5, .15, [C['bark'], C['barkD']], n=8, twist=.3, flare=1.5, seed=51)
    cells = [C['leafX'], C['leafD'], C['leafT'], C['leafD']]
    for k in range(7):
        t = k / 7; y = 2.6 + t * 10.2; r = 3.6 * (1 - t) + .6
        wob = lambda i, j, a, k=k: 1 + .14 * math.sin(a * 7 + k)
        G.lathe([(r, y), (r * .78, y + .5), (r * .3, y + 1.4), (.1, y + 1.75)], 14, lambda i, j, k=k: cells[(k + i) % len(cells)], cap_top=False, wob=wob)
    G.cone(0, 12.8, 0, .5, 1.9, 8, C['leafT']); G.cyl(0, 12.0, 0, .08, 14.9, .02, 5, C['leafT'])   # leader shoot ties the tip to the trunk
    G.cb.append([0, 0, 1.0, 1.0, 6, 0])

@piece('tree_blossom', 'Blossom Tree', 'tree')
def tree_blossom(G):
    tree_trunk(G, 5, .55, .3, [C['barkD'], C['bark']], n=8, twist=1.3, flare=1.6, seed=52)
    roots(G, 0, 0, .55, 5, 1.2, [C['barkD'], C['bark']], seed=53, y=.5)
    cells = [C['pink'], C['blossom'], C['spot'], C['blossom'], C['pink']]
    tips = [branch(G, (0, 3.6 + k * .4, 0), (math.cos(a), .6, math.sin(a)), 2.6, .22, C['barkD'], bend=.25) for k, a in enumerate((.3, 2.4, 4.4))]
    G.blob(0, 6.4, 0, 2.6, 1.8, 2.6, cells, sub=2, noise=.25, flat=.4)
    for t in tips: G.blob(t.x, t.y + .3, t.z, 1.8, 1.2, 1.8, cells, sub=2, noise=.25, flat=.4)
    R = random.Random(54)
    for k in range(14):                                                                                  # petals on the ground
        a = R.uniform(0, TAU); rr = R.uniform(1, 3.5); x, z = math.cos(a) * rr, math.sin(a) * rr
        G.face([(x, .02, z), (x + .12, .02, z + .05), (x + .05, .02, z + .14)], C['blossom'])
    G.cb.append([0, 0, 1.1, 1.1, 5, 0])

@piece('tree_autumn', 'Golden Autumn Tree', 'tree')
def tree_autumn(G):
    tree_trunk(G, 6, .6, .32, [C['bark'], C['barkD']], n=8, twist=.7, flare=1.5, seed=55)
    roots(G, 0, 0, .6, 5, 1.3, [C['bark'], C['barkD']], seed=56, y=.6)
    cells = [C['autR'], C['autO'], C['leafG'], C['gold'], C['autO']]
    tips = [branch(G, (0, 4.2 + k * .4, 0), (math.cos(a), .8, math.sin(a)), 2.4, .22, C['bark'], bend=.2) for k, a in enumerate((1.0, 3.1, 5.2))]
    G.blob(0, 7.4, 0, 3.0, 2.3, 3.0, cells, sub=2, noise=.22, flat=.35)
    for t in tips: G.blob(t.x, t.y + .4, t.z, 1.9, 1.4, 1.9, cells, sub=2, noise=.22, flat=.4)
    G.cb.append([0, 0, 1.2, 1.2, 6, 0])

@piece('bush_round', 'Round Bush', 'plant', col=0)
def bush_round(G):
    G.blob(0, .8, 0, 1.3, .95, 1.2, LEAVES, sub=2, noise=.22, flat=.6)
    G.blob(1.0, .5, .4, .8, .6, .8, LEAVES, sub=1, noise=.22, flat=.6); G.blob(-.9, .45, -.3, .7, .55, .7, LEAVES, sub=1, noise=.22, flat=.6)

@piece('bush_fern', 'Fern Clump', 'plant', col=0)
def bush_fern(G):
    R = random.Random(57)
    for k in range(11):
        a = k / 11 * TAU + R.uniform(-.2, .2); frond(G, 0, .05, 0, a, R.uniform(1.1, 1.6), .22, [C['leafD'], C['leaf'], C['leafM']], rise=R.uniform(.6, 1.0))
    for k in range(5):
        a = k / 5 * TAU + .3; frond(G, 0, .05, 0, a, .8, .16, [C['leafM'], C['leafG']], rise=1.0)

@piece('bush_flower', 'Flowering Bush', 'plant', col=0)
def bush_flower(G):
    G.bm.verts.ensure_lookup_table(); n0 = len(G.bm.verts)
    G.blob(0, .7, 0, 1.1, .85, 1.0, LEAVES, sub=2, noise=.2, flat=.6)
    G.bm.verts.ensure_lookup_table(); sv = [(v.co.x, v.co.z, -v.co.y) for v in list(G.bm.verts)[n0:]]   # bush surface (three coords)
    R = random.Random(58)
    for k in range(22):
        a = R.uniform(0, TAU); el = R.uniform(.1, 1.2); d = (math.cos(a) * math.cos(el), math.sin(el), math.sin(a) * math.cos(el))
        q = max(sv, key=lambda p: (p[0] * d[0] + (p[1] - .7) * d[1] + p[2] * d[2]) / (math.dist(p, (0, .7, 0)) + 1e-6))   # surface point in that direction
        x, y, z = q[0] * .97, .7 + (q[1] - .7) * .97, q[2] * .97
        G.blob(x, y, z, .11, .08, .11, [[C['pink'], C['spot'], C['purple'], C['blue']][k % 4]], sub=1, noise=.05)

@piece('hedge_4', 'Leaf Hedge 4m', 'fence')
def hedge_4(G):
    for k in range(4): G.blob(-1.5 + k, .85, 0, .8, .95, .6, LEAVES, sub=2, noise=.2, flat=.7)
    G.box(-2, 0, -.4, 2, .4, .4, C['leafD'])
    G.cb.append([0, 0, 4, .9, 1.6, 0])

@piece('stump', 'Mossy Stump', 'tree')
def stump(G):
    G.lathe([(.95, 0), (.75, .3), (.7, .9)], 10, lambda i, j: [C['bark'], C['barkD']][j % 2], cap_top=False, smooth=True)
    G.face([(math.cos(-j / 10 * TAU) * .7, .9, math.sin(-j / 10 * TAU) * .7) for j in range(10)], C['woodL'])
    G.lathe([(.45, .91), (.5, .92)], 10, C['plank'], cap_top=False)
    roots(G, 0, 0, .7, 5, 1.0, [C['bark'], C['barkD']], seed=59, y=.4)
    G.blob(-.3, .95, .2, .35, .08, .3, [C['moss']], sub=1, noise=.1)
    mushroom(G, .85, .4, .3, .14, C['cap'], spots=2, seed=1); mushroom(G, .95, .15, .2, .1, C['cap'])
    G.cb.append([0, 0, 1.4, 1.4, .9, 0])

@piece('log_fallen', 'Fallen Log', 'tree')
def log_fallen(G):
    pts = [(-3, .5, 0), (-1, .52, .1), (1, .5, -.05), (3, .46, .05)]
    G.tube(pts, [.55, .56, .54, .5], 9, lambda i, j: [C['bark'], C['barkD'], C['bark']][j % 3])
    G.face([(-3, .5 + math.sin(j / 9 * TAU) * .55, math.cos(j / 9 * TAU) * .55) for j in range(9)], C['woodL'])
    G.blob(-.5, 1.0, .05, .9, .15, .4, [C['moss'], C['leafM']], sub=1, noise=.15); G.blob(1.6, .95, 0, .6, .12, .35, [C['moss']], sub=1, noise=.15)
    branch(G, (.6, .7, .3), (.3, .8, 1), 1.0, .12, C['bark'], bend=.1)
    mushroom(G, -1.8, .55, .28, .13, C['cap']); mushroom(G, -1.5, .62, .2, .1, C['cap'])
    G.cb.append([0, 0, 6, 1.1, 1.0, 0])

@piece('log_tunnel', 'Giant Hollow Log (walk through)', 'tree')
def log_tunnel(G):
    L, RO, RI, CY, n = 9.0, 2.6, 2.2, 2.3, 16
    ring = lambda r, z, w=0: [(math.cos(j / n * TAU) * r * (1 + (.05 * math.sin(j * 1.7 + z) if w else 0)), max(0.0, CY + math.sin(j / n * TAU) * r * (1 + (.05 * math.sin(j * 1.7 + z) if w else 0))), z) for j in range(n)]
    zs = [-L / 2 + i * L / 6 for i in range(7)]
    outer = [ring(RO, z, 1) for z in zs]; inner = [ring(RI, z) for z in zs]
    G.grid(outer, lambda i, j: [C['bark'], C['barkD'], C['bark'], C['root']][j % 4], closed=True)
    G.grid(inner, lambda i, j: [C['woodL'], C['plank']][j % 2], closed=True)
    for k in (0, -1): G.grid([outer[k], inner[k]], C['woodL'], closed=True)
    deck(G, -1.3, -L / 2, 1.3, L / 2, .5, th=.3, run='z', pw=.6, cells=[C['woodD'], C['plank']])
    for x in (-1.0, .6, 2.0): G.blob(x, CY + math.sqrt(RO * RO - x * x) - .1, x * .8, 1.1, .25, .9, [C['moss'], C['leafM'], C['moss']], sub=1, noise=.15)
    for k in range(6):
        a = 2.2 + k * .25; G.tube([(math.cos(a) * RO, CY + math.sin(a) * RO, -L / 2 - .02 + k * .02), (math.cos(a) * RO * 1.02, CY + math.sin(a) * RO - 1.2 - k % 2 * .5, -L / 2 - .08)], [.04, .02], 4, C['leafD'], smooth=False)
    mushroom(G, 2.6, -1.5, .45, .22, C['cap'], spots=3, seed=2); mushroom(G, 2.7, -1.0, .3, .15, C['violet'], glow_under=True)
    branch(G, (-1.6, 4.0, 1.5), (-.5, 1, .2), 1.6, .25, C['bark'], bend=.1)
    lantern(G, 0, CY + RI - 1.0, 0, 1.0, hang=.8)
    G.fl.append(dict(x=0, z=0, w=2.6, d=L, y=.5, y2=.5))
    for s in (-1, 1): G.cb.append([s * 2.05, 0, 1.0, L, 4.6, 0])

@piece('root_arch', 'Giant Root Arch', 'tree')
def root_arch(G):
    for k, (dz, s) in enumerate(((-.5, 1), (.5, -1))):
        pts = [(-4.2 * s, 0, dz - .4), (-3.2 * s, 2.4, dz), (-1.4 * s, 4.1, dz + .3 * s), (.8 * s, 4.4, dz), (2.8 * s, 3.0, dz - .2), (4.0 * s, .6, dz + .3), (4.4 * s, -.05, dz + .5)]
        G.tube(pts, [.95, .8, .65, .6, .65, .8, .5], 9, lambda i, j: [C['bark'], C['barkD'], C['root']][(i + j) % 3])
    for s in (-1, 1): roots(G, s * 4.0, 0, .8, 4, 1.4, [C['bark'], C['root']], seed=60 + s, y=.6)
    for x in (-1.0, .8, 2.2): G.blob(x, 4.9, 0, .9, .3, .8, [C['moss'], C['leafM']], sub=1, noise=.15)
    R = random.Random(61)
    for k in range(10):
        x = -2.5 + k * .55; y = 4.2 - .3 * abs(x) / 2; L = R.uniform(.8, 2.0); zv = R.uniform(-.3, .3)
        G.tube([(x, y + .3, zv), (x + .05, y - L, zv)], [.03, .02], 4, C['leafD'], smooth=False)
        if k % 3 == 0: G.lathe([(0, y - L - .17), (.08, y - L - .07), (.03, y - L + .04)], 6, C['paleG'], x + .05, zv, glow=True, cap_top=False)
    G.cb += [[-3.8, 0, 2.0, 2.0, 2.4, 0], [3.9, 0, 2.0, 2.0, 2.4, 0]]

@piece('mushroom_giant', 'Giant Glow Mushrooms', 'plant')
def mushroom_giant(G):
    mushroom(G, 0, 0, 4.6, 2.4, C['violet'], glow_under=True, spots=10, seed=3)
    mushroom(G, 2.6, 1.3, 3.0, 1.5, C['crystal'], glow_under=True, spots=6, seed=4)
    mushroom(G, -2.0, 1.6, 1.8, .9, C['violet'], glow_under=True, spots=4, seed=5)
    mushroom(G, 1.2, 2.6, .9, .45, C['crystal'], glow_under=True, seed=6)
    G.cb += [[0, 0, 1.6, 1.6, 4.0, 0], [2.6, 1.3, 1.0, 1.0, 2.6, 0], [-2.0, 1.6, .7, .7, 1.6, 0]]

@piece('mushroom_small', 'Glow Mushroom Patch', 'plant', col=0)
def mushroom_small(G):
    R = random.Random(62)
    for k in range(8):
        a = R.uniform(0, TAU); rr = R.uniform(0, .9); s = R.uniform(.5, 1.0)
        mushroom(G, math.cos(a) * rr, math.sin(a) * rr, .5 * s, .22 * s, [C['violet'], C['crystal'], C['cap']][k % 3], glow_under=(k % 3 != 2), seed=k)

@piece('flowers', 'Wildflower Patch', 'plant', col=0)
def flowers(G):
    R = random.Random(63)
    for k in range(26):
        a = R.uniform(0, TAU); rr = R.uniform(0, 1.3); flower(G, math.cos(a) * rr, math.sin(a) * rr, R.uniform(.2, .45), [C['pink'], C['blue'], C['purple'], C['spot'], C['clothY']][k % 5])
    for k in range(5): grass(G, R.uniform(-1, 1), R.uniform(-1, 1), 6, .35, seed=k)

@piece('grass_tuft', 'Tall Grass Tufts', 'plant', col=0)
def grass_tuft(G):
    for k, (x, z) in enumerate(((0, 0), (.6, .3), (-.5, .4), (.2, -.5))): grass(G, x, z, 12, .7 - k * .08, seed=k + 10)

@piece('reeds', 'Reeds & Cattails', 'plant', col=0)
def reeds(G):
    R = random.Random(64)
    for k in range(16):
        a = R.uniform(0, TAU); rr = R.uniform(0, .9); x, z = math.cos(a) * rr, math.sin(a) * rr; h = R.uniform(1.0, 1.8); lx = R.uniform(-.15, .15)
        G.tube([(x, 0, z), (x + lx, h, z + lx * .5)], [.025, .012], 4, C['leafM'] if k % 2 else C['grass'], smooth=False)
        if k % 3 == 0: G.tube([(x + lx * .8, h * .78, z + lx * .4), (x + lx * .9, h * .92, z + lx * .45)], [.05, .05], 6, C['door'])
    for k in range(4): frond(G, R.uniform(-.4, .4), 0, R.uniform(-.4, .4), R.uniform(0, TAU), .9, .1, [C['grass'], C['leafM']], rise=.9)

@piece('lilypads', 'Lily Pads (for water)', 'plant', col=0)
def lilypads(G):
    R = random.Random(65)
    for k in range(7):
        a = R.uniform(0, TAU); rr = R.uniform(0, 1.6); x, z = math.cos(a) * rr, math.sin(a) * rr; r = R.uniform(.3, .5); rot = R.uniform(0, TAU)
        pad(G, x, .03 + k * .006, z, r, rot, C['lily'] if k % 2 else C['leafD'])
        if k % 3 == 0: G.lathe([(0, .03), (.14, .1), (.06, .2)], 6, C['blossom'], x + .1, z, cap_top=False)

# ================= fences & walls =================
def palisade(G, W, n, seed=0):
    R = random.Random(seed)
    for i in range(n):
        x = -W / 2 + (i + .5) * W / n; h = 3.0 + R.uniform(-.25, .25) + (.35 if i % 3 == 1 else 0); r = .155 + R.uniform(-.015, .015)
        G.cyl(x, 0, 0, r, h, r * .95, 7, C['plank'] if i % 2 else C['bark'], a0=R.uniform(0, 1)); G.cone(x, h, 0, r * .95, .55, 7, C['woodL'])
    for y in (.85, 2.3):
        G.box(-W / 2 - .02, y, .12, W / 2 + .02, y + .2, .3, C['woodD'])

@piece('palisade_2', 'Elven Palisade 2m', 'fence')
def palisade_2(G):
    palisade(G, 2, 6, seed=70); G.cb.append([0, 0, 2, .45, 3.0, 0])

@piece('palisade_corner', 'Palisade Corner Tower', 'fence')
def palisade_corner(G):
    G.cyl(0, 0, 0, .55, 4.2, .5, 9, C['bark']); G.cone(0, 4.2, 0, .75, 1.2, 9, C['roof'])
    for y in (1.0, 2.6, 3.8): G.cyl(0, y, 0, .58, y + .14, .58, 9, C['gold'])
    leaf_finial(G, 0, 5.3, 0, 1.0); lantern(G, 0, 3.1, .7, .9, hang=.2)
    G.cb.append([0, 0, 1.2, 1.2, 4.2, 0])

@piece('wall_post', 'Gate Post with Lantern', 'fence')
def wall_post(G):
    G.lathe([(.38, 0), (.38, .3), (.28, .35)], 8, C['stoneW'])
    G.cyl(0, .35, 0, .22, 3.2, .19, 8, C['plank'])
    for y in (1.0, 2.2): G.cyl(0, y, 0, .25, y + .12, .25, 8, C['gold'])
    G.tube([(0, 3.0, 0), (0, 3.35, .25), (0, 3.25, .65)], [.05, .04, .03], 5, C['gold']); lantern(G, 0, 2.75, .65, 1.0, hang=.2)
    leaf_finial(G, 0, 3.2, 0, 1.0)
    G.cb.append([0, 0, .7, .7, 3.2, 0])

@piece('fence_low', 'Low Elven Fence 4m', 'fence')
def fence_low(G):
    for x in (-2, -1, 0, 1, 2):
        G.cyl(x, 0, 0, .07, 1.0, .06, 6, C['woodL']); G.lathe([(.08, .95), (.1, 1.05), (0, 1.25)], 6, C['gold'], x, 0, cap_top=False)
    for x0 in (-2, -1, 0, 1):
        G.tube([(x0 + t, .95 - .18 * math.sin(math.pi * t), 0) for t in (0, .25, .5, .75, 1)], [.04] * 5, 5, C['woodL'])
        G.tube([(x0 + t, .45 + .1 * math.sin(math.pi * t), 0) for t in (0, .5, 1)], [.035] * 3, 5, C['plank'])
        G.face([(x0 + .5, .55, .02), (x0 + .62, .7, .03), (x0 + .5, .85, .02), (x0 + .38, .7, .03)], C['leafG'])
    G.cb.append([0, 0, 4, .3, 1.0, 0])

@piece('fence_woven', 'Woven Wattle Fence 4m', 'fence')
def fence_woven(G):
    xs = [-2 + i * .5 for i in range(9)]
    for x in xs: G.cyl(x, 0, 0, .06, 1.35, .05, 5, C['bark'])
    for k in range(6):
        y = .25 + k * .17
        G.tube([(x, y, (.07 if (i + k) % 2 else -.07)) for i, x in enumerate(xs)], [.035] * len(xs), 4, C['hay'] if k % 2 else C['woodL'])
    G.cb.append([0, 0, 4, .3, 1.3, 0])

@piece('fence_rope', 'Rope Fence 4m', 'fence', col=0)
def fence_rope(G):
    for x in (-2, 0, 2): post(G, x, 0, 0, .95, .07)
    for x0 in (-2, 0): rope(G, (x0, .85, 0), (x0 + 2, .85, 0), sag=.15); rope(G, (x0, .45, 0), (x0 + 2, .45, 0), sag=.08, r=.025)

@piece('wall_stone', 'White Stone Wall 4m', 'fence')
def wall_stone(G):
    G.box(-2, 0, -.35, 2, .3, .35, C['stoneD'])
    G.box(-1.95, .3, -.28, 1.95, 1.2, .28, C['stone'])
    G.box(-2.05, 1.2, -.38, 2.05, 1.38, .38, C['stoneL'], top=C['stone'])
    for x in (-1.0, 1.0): G.face(arch_pts(x, .45, 0, .5, .6, 6, .29), C['stoneD'])
    for x in (-1.6, .3, 1.5): G.blob(x, 1.42, 0, .35, .1, .25, [C['moss'], C['leafM']], sub=1, noise=.1)
    G.cb.append([0, 0, 4.1, .8, 1.4, 0])

@piece('gate_wood', 'Wooden Gate (closed, 4m)', 'fence')
def gate_wood(G):
    for s in (-1, 1):
        G.cyl(s * 2.15, 0, 0, .35, 4.6, .32, 9, C['bark']); G.cone(s * 2.15, 4.6, 0, .5, .9, 9, C['roof']); leaf_finial(G, s * 2.15, 5.4, 0, .9)
        for y in (1.0, 2.6, 3.9): G.cyl(s * 2.15, y, 0, .37, y + .12, .37, 9, C['gold'])
    for s in (-1, 1):
        for i in range(5):
            x = s * (.2 + i * .37); G.box(x - .17, .1, -.1, x + .17, 3.5 - i * .06 * 0, .1, C['plank'] if i % 2 else C['woodL'])
        G.box(s * .05, .7, .1, s * 1.85, .9, .18, C['woodD']); G.box(s * .05, 2.6, .1, s * 1.85, 2.8, .18, C['woodD'])
        G.tube([(s * .18, 1.5, .12), (s * .18, 1.9, .17), (s * .18, 2.2, .12)], [.05] * 3, 5, C['gold'])
    G.face([(0, 2.1, .11), (.35, 2.55, .11), (0, 3.15, .11), (-.35, 2.55, .11)], C['leafG'])
    G.face([(0, 2.3, .12), (.18, 2.55, .12), (0, 2.9, .12), (-.18, 2.55, .12)], C['gold'])
    G.tube([(-2.2, 3.85, 0), (0, 4.4, 0), (2.2, 3.85, 0)], [.16] * 3, 7, C['plank'])
    lantern(G, 0, 3.6, .1, 1.0, hang=.3)
    G.cb.append([0, 0, 4.9, .8, 4.0, 0])

@piece('arch_flower', 'Flower Trellis Arch', 'fence')
def arch_flower(G):
    for s in (-1, 1):
        for dz in (-.3, .3): G.cyl(s * 1.2, 0, dz, .06, 2.3, .06, 5, C['woodL'])
    arc = [(-1.2 + 2.4 * t, 2.3 + .7 * math.sin(math.pi * t), 0) for t in [i / 10 for i in range(11)]]
    for dz in (-.3, .3): G.tube([(p[0], p[1], dz) for p in arc], [.05] * 11, 5, C['woodL'])
    R = random.Random(66)
    for k in range(18):
        p = arc[k % 11] if k < 11 else (R.choice((-1.2, 1.2)), R.uniform(.5, 2.2), 0)
        G.blob(p[0], p[1] + .1, R.uniform(-.25, .25), .26, .2, .22, [C['leafD'], C['leaf']], sub=1, noise=.2)
        G.blob(p[0] + .1, p[1] + .22, .2, .08, .06, .08, [[C['pink'], C['spot'], C['purple']][k % 3]], sub=1, noise=.05)
    G.cb += [[-1.2, 0, .3, .8, 2.3, 0], [1.2, 0, .3, .8, 2.3, 0]]

# ================= walkways (walkable; standard deck height 3 m, stairs climb towards +z) =================
DH = 3.0

@piece('bridge_flat', 'Log Bridge 8m (walkable)', 'road')
def bridge_flat(G):
    L, W, Y = 8.0, 2.4, .45
    for x in (-.8, .8): G.tube([(x, .22, -L / 2), (x, .22, L / 2)], [.24, .24], 8, C['bark'])
    deck(G, -W / 2, -L / 2, W / 2, L / 2, Y, run='z')
    for sx in (-1, 1):
        for z in (-L / 2 + .2, 0, L / 2 - .2): post(G, sx * (W / 2 + .05), z, 0, Y + 1.0, .09)
        rope(G, (sx * (W / 2 + .05), Y + .95, -L / 2 + .2), (sx * (W / 2 + .05), Y + .95, 0), sag=.12); rope(G, (sx * (W / 2 + .05), Y + .95, 0), (sx * (W / 2 + .05), Y + .95, L / 2 - .2), sag=.12)
    G.fl.append(dict(x=0, z=0, w=W, d=L, y=Y, y2=Y))

@piece('bridge_rope', 'Rope Bridge 12m (3m high, walkable)', 'road')
def bridge_rope(G):
    L, W = 12.0, 1.8; yz = lambda z: DH - .55 * math.cos(math.pi * z / L)
    n = 30
    for i in range(n):
        z0, z1 = -L / 2 + i * L / n + .05, -L / 2 + (i + 1) * L / n - .05; y = yz((z0 + z1) / 2)
        G.box(-W / 2 + (.05 if i % 3 == 0 else 0), y - .08, z0, W / 2 - (.04 if i % 2 else 0), y, z1, C['plank'] if i % 3 else C['woodL'])
    zs = [-L / 2 + i * L / 12 for i in range(13)]
    for sx in (-1, 1):
        G.tube([(sx * (W / 2 - .05), yz(z) - .1, z) for z in zs], [.04] * 13, 5, C['rope'])
        G.tube([(sx * (W / 2 + .05), yz(z) + 1.05 - .1 * math.cos(math.pi * z / L), z) for z in zs], [.045] * 13, 5, C['rope'])
        for z in zs[1:-1]: G.tube([(sx * (W / 2), yz(z) - .1, z), (sx * (W / 2 + .05), yz(z) + 1.0 - .1 * math.cos(math.pi * z / L), z)], [.02, .02], 4, C['rope'], smooth=False)
        for z in (-L / 2, L / 2):
            post(G, sx * (W / 2 + .1), z, 0, DH + 1.4, .12); lantern(G, sx * (W / 2 + .1), DH + 1.42, z, .8); G.cb.append([round(sx * (W / 2 + .1), 3), z, .4, .4, DH + 1.4, 0])
    G.fl += [dict(x=0, z=-L / 2 + L / 8 + i * L / 4, w=W, d=L / 4, y=round(yz(-L / 2 + i * L / 4), 3), y2=round(yz(-L / 2 + (i + 1) * L / 4), 3), sol=0) for i in range(4)]

@piece('walkway_4', 'Raised Walkway 2x4m (3m)', 'road')
def walkway_4(G):
    W, L = 2.0, 4.0
    deck(G, -W / 2, -L / 2, W / 2, L / 2, DH, run='z')
    G.box(-W / 2, DH - .4, -L / 2, -W / 2 + .12, DH - .16, L / 2, C['woodD']); G.box(W / 2 - .12, DH - .4, -L / 2, W / 2, DH - .16, L / 2, C['woodD'])
    stilts(G, (-W / 2 + .15, W / 2 - .15), (-L / 2 + .3, L / 2 - .3), DH)
    for sx in (-1, 1):
        for z in (-L / 2 + .3, L / 2 - .3): post(G, sx * (W / 2 + .03), z, DH - .1, DH + 1.0, .07)
        rope(G, (sx * (W / 2 + .03), DH + .95, -L / 2 + .3), (sx * (W / 2 + .03), DH + .95, L / 2 - .3), sag=.15)
    G.fl.append(dict(x=0, z=0, w=W, d=L, y=DH, y2=DH, sol=0))

@piece('deck_4', 'Platform 4x4m (3m)', 'road')
def deck_4(G):
    S = 4.0
    deck(G, -S / 2, -S / 2, S / 2, S / 2, DH, run='z')
    for x in (-S / 2, S / 2 - .12): G.box(x, DH - .4, -S / 2, x + .12, DH - .16, S / 2, C['woodD'])
    stilts(G, (-S / 2 + .2, 0, S / 2 - .2), (-S / 2 + .2, S / 2 - .2), DH)
    for sx in (-1, 1):
        for z in (-S / 2 + .2, S / 2 - .2): post(G, sx * (S / 2 + .03), z, DH - .1, DH + 1.0, .08)
        rope(G, (sx * (S / 2 + .03), DH + .95, -S / 2 + .2), (sx * (S / 2 + .03), DH + .95, S / 2 - .2), sag=.18)
    lantern(G, S / 2 + .03, DH + 1.05, -S / 2 + .2, .8); lantern(G, -S / 2 - .03, DH + 1.05, S / 2 - .2, .8)
    G.fl.append(dict(x=0, z=0, w=S, d=S, y=DH, y2=DH, sol=0))

@piece('deck_ring', 'Tree Ring Deck (3m, fits a trunk)', 'road')
def deck_ring(G):
    RO, RI = 3.4, 1.5
    for j in range(16):
        a, b = j / 16 * TAU, (j + 1) / 16 * TAU
        pts = [(math.cos(a) * RI, DH, math.sin(a) * RI), (math.cos(a) * RO, DH, math.sin(a) * RO), (math.cos(b) * RO, DH, math.sin(b) * RO), (math.cos(b) * RI, DH, math.sin(b) * RI)]
        G.face(pts, C['plank'] if j % 2 else C['woodL']); G.face([(p[0], p[1] - .18, p[2]) for p in reversed(pts)], C['woodD'])
        G.quad((math.cos(a) * RO, DH, math.sin(a) * RO), (math.cos(b) * RO, DH, math.sin(b) * RO), (math.cos(b) * RO, DH - .18, math.sin(b) * RO), (math.cos(a) * RO, DH - .18, math.sin(a) * RO), C['woodD'])
    for j in range(6):
        a = j / 6 * TAU + .26; x, z = math.cos(a) * (RO - .3), math.sin(a) * (RO - .3)
        G.cyl(x, 0, z, .13, DH - .18, .12, 6, C['woodD']); G.cb.append([round(x, 3), round(z, 3), .4, .4, DH - .3, 0])
        G.tube([(x, DH - 1.4, z), (x * .5, DH - .2, z * .5)], [.07, .07], 5, C['woodD'], smooth=False)
    rail = [(math.cos(a) * (RO - .05), DH + 1.0, math.sin(a) * (RO - .05)) for a in [math.pi / 2 + .4 + i / 20 * (TAU - .8) for i in range(21)]]
    G.tube(rail, [.05] * 21, 5, C['gold'])
    for p in rail[::2]: G.cyl(p[0], DH, p[2], .045, DH + 1.0, .04, 5, C['woodL'])
    G.fl.append(dict(x=0, z=0, w=2 * RO * .9, d=2 * RO * .9, y=DH, y2=DH, sol=0))

def stair_run(G, W, L, H, steps, cell_top=None):
    """stairs climbing towards +z from y=0 at z=-L/2 to y=H at z=+L/2"""
    for s in range(steps):
        z0 = -L / 2 + s * L / steps; z1 = z0 + L / steps + .02; y = H * (s + 1) / steps
        G.box(-W / 2, y - .16, z0, W / 2, y, z1 + .1, C['plank'], top=C['woodL'] if cell_top is None else cell_top)
    for sx in (-1, 1):
        G.tube([(sx * (W / 2 + .06), 0, -L / 2), (sx * (W / 2 + .06), H - .15, L / 2)], [.1, .1], 4, C['woodD'], smooth=False)
        G.tube([(sx * (W / 2 + .06), 1.0, -L / 2 + .2), (sx * (W / 2 + .06), H + 1.0, L / 2)], [.05, .05], 5, C['gold'], smooth=False)
        for t in (0, .33, .66, 1.0): G.cyl(sx * (W / 2 + .06), H * t * (1 - .2 / L) if t < 1 else H - .2, -L / 2 + .2 + (L - .2) * t, .05, H * t + 1.0, .045, 5, C['woodL'])
    G.fl.append(dict(x=0, z=0, w=W, d=L, y=0, y2=H))

@piece('stairs_3', 'Wood Stairs up 3m (+z)', 'road')
def stairs_3(G):
    stair_run(G, 2.0, 4.8, DH, 14)
    for z in (-.6, 1.4): post(G, -.85, z, 0, DH * (z / 4.8 + .5) - .1, .09, cap=False); post(G, .85, z, 0, DH * (z / 4.8 + .5) - .1, .09, cap=False)

@piece('stairs_6', 'Wood Stairs up 6m (+z)', 'road')
def stairs_6(G):
    stair_run(G, 2.0, 9.0, 6.0, 26)
    for z in (-2.0, .5, 3.0): post(G, -.85, z, 0, 6.0 * (z / 9 + .5) - .1, .1, cap=False); post(G, .85, z, 0, 6.0 * (z / 9 + .5) - .1, .1, cap=False)

@piece('ramp_3', 'Plank Ramp up 3m (+z)', 'road')
def ramp_3(G):
    L, W = 7.5, 2.2
    for i in range(22):
        t0, t1 = i / 22, (i + 1) / 22; z0, z1 = -L / 2 + L * t0, -L / 2 + L * t1
        slab(G, (0, DH * (z0 + L / 2) / L, z0), (0, DH * (z1 + L / 2) / L, z1), W - (.08 if i % 2 else 0), .12, C['plank'] if i % 3 else C['woodL'])
        if i % 3 == 1: G.box(-W / 2 + .1, DH * t1 - .02, z1 - .08, W / 2 - .1, DH * t1 + .05, z1, C['woodD'])
    for z in (-1.5, .6, 2.6): G.cyl(-.9, 0, z, .1, DH * (z / L + .5) - .1, .09, 6, C['woodD']); G.cyl(.9, 0, z, .1, DH * (z / L + .5) - .1, .09, 6, C['woodD'])
    G.fl.append(dict(x=0, z=0, w=W, d=L, y=0, y2=DH))

@piece('dock', 'Lake Dock 2.4x6m', 'road')
def dock(G):
    L, W, Y = 6.0, 2.4, .4
    deck(G, -W / 2, -L / 2, W / 2, L / 2, Y, run='z')
    for z in (-2.6, 0, 2.6):
        for x in (-1.05, 1.05): G.cyl(x, 0, z, .13, Y + (.6 if z == 2.6 else -.1), .12, 6, C['woodD'])
    rope(G, (-1.05, Y + .5, 2.6), (1.05, Y + .5, 2.6), sag=.15)
    lantern(G, 1.05, Y + .62, 2.6, .9)
    G.fl.append(dict(x=0, z=0, w=W, d=L, y=Y, y2=Y))

@piece('root_bridge', 'Living Root Bridge 10m (walkable)', 'road')
def root_bridge(G):
    L, W, Hm = 10.0, 2.2, 1.9
    yz = lambda z: .2 + Hm * math.cos(math.pi * z / L) ** 1.4 if abs(z) < L / 2 else .2
    for i in range(24):
        z0, z1 = -L / 2 + i * L / 24 + .01, -L / 2 + (i + 1) * L / 24 - .01; y = yz((z0 + z1) / 2)
        G.box(-W / 2 + .1 * math.sin(i), y - .3, z0, W / 2 - .1 * math.cos(i * 1.3), y, z1, C['bark'] if i % 2 else C['root'], top=C['moss'] if i % 4 == 0 else C['bark'])
    zs = [-L / 2 + i * L / 16 for i in range(17)]
    for k, sx in enumerate((-1, 1, -.4, .5)):
        G.tube([(sx * (W / 2 + .1) + .15 * math.sin(z * 1.3 + k), yz(z) - .3 + .15 * math.cos(z * 1.7 + k), z) for z in zs], [.28 if abs(sx) == 1 else .22] * 17, 6, lambda i, j: [C['bark'], C['root'], C['barkD']][(i + j) % 3])
    for sx in (-1, 1):
        G.tube([(sx * (W / 2 + .15), yz(z) + .9 + .1 * math.sin(z * 2), z) for z in zs[1:-1]], [.08] * 15, 5, C['bark'])
        for z in zs[1:-1:3]: G.tube([(sx * (W / 2 + .15), yz(z) - .2, z), (sx * (W / 2 + .15), yz(z) + .95 + .1 * math.sin(z * 2), z)], [.09, .07], 5, C['bark'], smooth=False)
    for s in (-1, 1): roots(G, 0, s * (L / 2 - .6), 1.0, 4, 1.6, [C['bark'], C['root']], seed=80 + s, y=.3)
    for z in (-2, 1, 3): G.blob(0, yz(z) + .02, z, .7, .06, .5, [C['moss'], C['leafM']], sub=1, noise=.1)
    G.fl += [dict(x=0, z=-L / 2 + L / 8 + i * L / 4, w=W, d=L / 4, y=round(yz(-L / 2 + i * L / 4), 3), y2=round(yz(-L / 2 + (i + 1) * L / 4), 3)) for i in range(4)]

@piece('stepping_stones', 'Stepping Stones 6m', 'road', col=0)
def stepping_stones(G):
    for k in range(6):
        x = .35 * math.sin(k * 1.4); z = -2.5 + k
        G.lathe([(.38, 0), (.36, .1), (.3, .14)], 7, C['stoneL'] if k % 2 else C['rockL'], x, z, wob=lambda i, j, a, k=k: 1 + .12 * math.sin(a * 3 + k))
        grass(G, x + .4, z + .2, 3, .25, seed=k)

@piece('path_boards', 'Boardwalk Path 2x4m', 'road', col=0)
def path_boards(G):
    for x in (-.7, .7): G.box(x - .06, 0, -2, x + .06, .08, 2, C['woodD'])
    deck(G, -1, -2, 1, 2, .16, th=.08, run='z', pw=.3)

# ================= nature structures =================
@piece('rock_big', 'Big Boulder', 'rock')
def rock_big(G):
    crag(G, -.3, -.3, 2.8, 2.4, 2.5, sides=6, tilt=.22, taper=.74, bev=.14, seed=90, tufts=2, base_tufts=3, bulge=.14, lean=(.25, .1))
    crag(G, .9, .5, 1.9, 1.6, 1.9, sides=5, tilt=.35, taper=.66, bev=.11, seed=91, tufts=1, base_tufts=2, bulge=.14, lean=(.35, .2))
    crag(G, -1.2, .7, 1.3, 1.1, 1.2, sides=5, tilt=.3, taper=.68, bev=.09, seed=89, tufts=1, base_tufts=1, bulge=.12, lean=(-.2, .15))
    crag(G, 1.9, 1.2, .8, .7, .5, sides=5, tilt=.3, taper=.7, bev=.06, seed=92, tufts=0, base_tufts=1)
    G.cb.append([0, 0, 3.6, 3.2, 2.6, 0])

@piece('rock_cluster', 'Rock Cluster', 'rock')
def rock_cluster(G):
    crag(G, 0, 0, 2.2, 1.8, 1.5, sides=6, tilt=.2, taper=.74, bev=.1, seed=93, tufts=2, base_tufts=2, bulge=.14, lean=(-.15, .1))
    crag(G, 1.4, .6, 1.3, 1.1, .9, sides=5, tilt=.25, taper=.72, bev=.08, seed=94, tufts=1, base_tufts=1, bulge=.12, lean=(.25, .1))
    crag(G, -1.2, .8, 1.0, .9, .6, sides=5, tilt=.25, taper=.7, bev=.07, seed=95, tufts=0, base_tufts=1)
    crag(G, .4, 1.4, .7, .6, .4, sides=5, tilt=.3, taper=.7, bev=.05, seed=96, tufts=0, base_tufts=0)
    G.cb += [[0, 0, 2.4, 2.0, 1.6, 0], [1.4, .6, 1.4, 1.2, 1.0, 0]]

@piece('rock_ledge', 'Flat Rock Ledge (walkable 1.2m)', 'rock')
def rock_ledge(G):
    crag(G, 0, 0, 5.4, 5.0, 1.2, sides=9, tilt=0, taper=.93, bev=.12, seed=97, tufts=4, base_tufts=4, bulge=.04, a0=.3)
    crag(G, 2.5, 1.5, 1.2, 1.0, .7, sides=5, tilt=.25, taper=.72, bev=.08, seed=98, tufts=1, base_tufts=1)
    G.fl.append(dict(x=0, z=0, w=3.4, d=3.4, y=1.2, y2=1.2, sol=0)); deck_cb(G, 0, 0, 3.6, 3.6, 1.2)

def cliff(G, W, H, D, seed):
    colwall(G, -W / 2, W / 2, -D / 2, D / 2, H, seed)
    R = random.Random(seed + 9)
    for k in range(3): crag(G, -W / 2 + 1 + k * 2.1 + R.uniform(-.3, .3), D / 2 + .25, R.uniform(.6, .9), R.uniform(.5, .7), R.uniform(.35, .6), sides=5, tilt=.3, taper=.7, bev=.06, seed=seed * 9 + k, tufts=0, base_tufts=1)
    G.fl.append(dict(x=0, z=0, w=W, d=D, y=round(H + .02, 3), y2=round(H + .02, 3), sol=0)); deck_cb(G, 0, 0, W, D, H)

@piece('cliff_3', 'Cliff Block 6x3m, 3m high (walkable top)', 'rock')
def cliff_3(G): cliff(G, 6.0, 3.0, 3.0, 1)

@piece('cliff_6', 'Cliff Block 6x3m, 6m high (walkable top)', 'rock')
def cliff_6(G): cliff(G, 6.0, 6.0, 3.0, 2)

@piece('rock_spire', 'Rock Spire with Tree', 'rock')
def rock_spire(G):
    crag(G, 0, 0, 2.4, 2.2, 8.6, sides=6, tilt=.06, taper=.78, bev=.14, seed=101, tufts=3, base_tufts=2)
    for k, (x, z, w, h) in enumerate(((-1.15, .5, 1.4, 5.2), (.95, .8, 1.3, 3.6), (.75, -.95, 1.2, 6.4), (-.65, -.85, 1.0, 2.6))):
        crag(G, x, z, w, w * .92, h, sides=5 + k % 2, tilt=.12, taper=.8, bev=.1, seed=102 + k, tufts=2, base_tufts=1)
    crag(G, -1.9, 1.3, .8, .7, .5, sides=5, tilt=.3, taper=.7, bev=.06, seed=107, tufts=0, base_tufts=1)
    crag(G, 2.0, -.2, .7, .6, .4, sides=5, tilt=.3, taper=.7, bev=.05, seed=108, tufts=0, base_tufts=1)
    G.cyl(.15, 8.3, .1, .14, 10.6, .06, 6, C['bark'])
    G.blob(.15, 11.0, .1, 1.2, .9, 1.2, LEAVES, sub=1, noise=.2); G.blob(.75, 10.4, .4, .7, .5, .7, LEAVES, sub=1, noise=.2)
    G.cb.append([0, 0, 3.4, 3.0, 8, 0])

@piece('rock_arch', 'Natural Stone Arch', 'rock')
def rock_arch(G):
    for s in (-1, 1):
        for k, (y, r) in enumerate([(.9, 1.5), (2.4, 1.3), (3.8, 1.1)]): rock(G, s * (3.9 - k * .15), y, 0, r, 1.0, r * .9, sub=1, seed=110 + k + (s > 0) * 5)
    for k in range(13):
        t = k / 12; a = math.pi * t; x = -3.6 * math.cos(a); y = 3.6 + 2.2 * math.sin(a)
        rock(G, x, y, 0, 1.25, 1.0, 1.15, sub=1, seed=120 + k, moss=.55)
    R = random.Random(121)
    for k in range(8):
        x = -2.4 + k * .7; y = 3.6 + 2.2 * math.sin(math.acos(max(-1, min(1, -x / 3.6)))) - .35; L = R.uniform(.8, 1.9)
        zz = R.uniform(-.3, .3); G.tube([(x, y + .3, zz), (x, y - L, zz + R.uniform(-.1, .1))], [.03, .02], 4, C['leafD'], smooth=False)
    G.cb += [[-3.8, 0, 2.6, 2.2, 4.0, 0], [3.8, 0, 2.6, 2.2, 4.0, 0]]

@piece('waterfall', 'Waterfall Cliff with Pool', 'rock')
def waterfall(G):
    W, H, D = 8.0, 6.0, 3.0
    R = random.Random(130)
    colwall(G, -W / 2, -1.3, -D / 2 - 1.2, D / 2 - 1.2, H, 131); colwall(G, 1.3, W / 2, -D / 2 - 1.2, D / 2 - 1.2, H, 132)   # cliff with a notch in the middle
    colwall(G, -1.3, 1.3, -D / 2 - 1.2, D / 2 - 2.1, H - .3, 133, cw=1.3, tufts=False, core_top=C['rockT'])
    cols = 7; rows = 12
    grid = []
    for i in range(rows + 1):
        t = i / rows; y = H - .3 - t * (H - .3); z = D / 2 - 1.8 + .15 + .9 * t ** 1.5
        grid.append([(-1.1 + 2.2 * j / cols + .05 * math.sin(i + j), y, z + .04 * math.sin(j * 2 + i)) for j in range(cols + 1)])
    G.grid(grid[:-3], lambda i, j: C['foam'] if i == 0 else (C['waterL'] if (j + i // 3) % 2 else C['water']))
    G.grid(grid[-4:], lambda i, j: C['foam'], glow=True)
    pool = [(math.cos(j / 18 * TAU) * 3.2 * (1 + .08 * math.sin(j * 2.3)), .08, 1.8 + math.sin(j / 18 * TAU) * 2.4) for j in range(18)]
    G.face(list(reversed(pool)), C['water'])
    G.face([(math.cos(-j / 10 * TAU) * 1.4, .1, 1.1 + math.sin(-j / 10 * TAU) * .8) for j in range(10)], C['foam'], glow=True)
    for k in range(13):
        p = pool[k] if k < 13 else pool[0]
        if p[2] < .1: continue
        rock(G, p[0] * 1.05, .25, p[2] * 1.04 + .2, R.uniform(.4, .65), R.uniform(.3, .45), R.uniform(.35, .55), sub=1, seed=150 + k)
    for k in range(4): G.blob(-.8 + k * .55, .5, 1.0, .5, .4, .4, [C['foam'], C['waterL']], sub=1, noise=.2)
    for x in (-3.2, 3.0): grass(G, x, 3.6, 8, .7, seed=int(x * 10) + 99)
    G.fl.append(dict(x=0, z=-1.2, w=W, d=D, y=H + .02, y2=H + .02, sol=0))
    for sx in (-1, 1): G.cb.append([sx * 2.65, -1.2, 2.7, D, H - .6, 0])
    G.cb.append([0, -1.6, 2.6, 2.2, H - .6, 0])

@piece('pond', 'Pond with Stones', 'rock', col=0)
def pond(G):
    R = random.Random(160)
    rim = [(math.cos(j / 20 * TAU) * 3.0 * (1 + .1 * math.sin(j * 1.9)), math.sin(j / 20 * TAU) * 2.4 * (1 + .1 * math.cos(j * 1.3))) for j in range(20)]
    G.face([(x * 1.08, .03, z * 1.08) for x, z in reversed(rim)], C['dirt'])
    G.face([(x, .07, z) for x, z in reversed(rim)], C['water'])
    G.face([(x * .55, .08, z * .55) for x, z in reversed(rim)], C['waterD'])
    for k, (x, z) in enumerate(rim):
        if k % 2: rock(G, x * 1.08, .2, z * 1.08, R.uniform(.35, .6), R.uniform(.25, .4), R.uniform(.3, .5), sub=1, seed=161 + k)
    for k in range(5):
        a = R.uniform(0, TAU); rr = R.uniform(.5, 1.8); x, z = math.cos(a) * rr, math.sin(a) * rr * .8; r = R.uniform(.25, .4); rot = R.uniform(0, TAU)
        pad(G, x, .1 + k * .006, z, r, rot, C['lily'])
    G.lathe([(0, .1), (.14, .17), (.06, .27)], 6, C['blossom'], .6, .4, cap_top=False)
    for k in range(10):
        x, z = rim[k * 2 % 20]; x, z = x * 1.25, z * 1.25
        if k % 3 == 0: G.tube([(x, 0, z), (x + .05, 1.3, z)], [.025, .012], 4, C['leafM'], smooth=False)

@piece('stream_8', 'Stream Section 8m', 'rock', col=0)
def stream_8(G):
    n = 12; L = 8.0
    cx = lambda z: .5 * math.sin(z / L * TAU * .5 * 2)
    rows = []
    for i in range(n + 1):
        z = -L / 2 + i * L / n; w = 1.25 + .2 * math.sin(i * 1.3)
        rows.append([(cx(z) - w - .4, .02, z), (cx(z) - w, .06, z), (cx(z), .07, z), (cx(z) + w, .06, z), (cx(z) + w + .4, .02, z)])
    G.grid(rows, lambda i, j: [C['dirt'], C['water'], C['waterL'] if i % 3 == 0 else C['water'], C['dirt']][j])
    R = random.Random(170)
    for k in range(14):
        z = -L / 2 + .3 + k * (L - .6) / 13; s = R.choice((-1, 1)); x = cx(z) + s * R.uniform(1.4, 1.9)
        rock(G, x, .15, z, R.uniform(.25, .5), R.uniform(.2, .35), R.uniform(.25, .45), sub=1, seed=171 + k)
    for k in range(3): rock(G, cx(-2 + k * 2) + R.uniform(-.5, .5), .05, -2 + k * 2, .35, .2, .3, sub=1, moss=None, seed=190 + k)
    for z in (-3, 2.5): grass(G, cx(z) + 2.0, z, 7, .7, seed=int(z * 10) + 50)

@piece('standing_stones', 'Elven Rune Stones', 'rock')
def standing_stones(G):
    for k, (x, z, h, rot) in enumerate(((0, 0, 3.4, 0), (-1.8, .6, 2.5, .4), (1.7, .7, 2.2, -.5))):
        jit = [1, .9, 1.05, .95, 1.1]
        G.lathe([(.65, 0), (.6, h * .5), (.42, h), (.2, h + .3)], 5, lambda i, j: [C['rockS'], C['rockSD'], C['rockT']][i % 3], x, z, a0=rot, wob=lambda i, j, a: jit[j])
        prof = [(.65, 0), (.6, h * .5), (.42, h), (.2, h + .3)]
        def front(y):                                                                                   # stone surface depth straight ahead (+z) at height y
            for i in range(len(prof) - 1):
                (r0, y0), (r1, y1) = prof[i], prof[i + 1]
                if y0 <= y <= y1: rr = r0 + (r1 - r0) * (y - y0) / (y1 - y0); break
            for j in range(5):
                a0, a1 = rot + j / 5 * TAU, rot + (j + 1) / 5 * TAU
                p0 = (math.cos(a0) * rr * jit[j], math.sin(a0) * rr * jit[j]); p1 = (math.cos(a1) * rr * jit[(j + 1) % 5], math.sin(a1) * rr * jit[(j + 1) % 5])
                if (p0[0] <= 0 <= p1[0] or p1[0] <= 0 <= p0[0]) and p0[1] + p1[1] > 0:
                    t = (0 - p0[0]) / (p1[0] - p0[0]) if p1[0] != p0[0] else 0; return p0[1] + (p1[1] - p0[1]) * t
            return rr
        for i in range(3):
            y = .7 + i * h * .22; zf = z + front(y + .05) + .015
            G.face([(x - .12, y, zf), (x + .12, y, zf), (x + .12, y + .08, zf), (x - .12, y + .08, zf)] if k else [(x - .15, y, zf), (x + .15, y, zf), (x, y + .3, z + front(y + .3) + .015)], C['paleG'], glow=True)
        G.cb.append([x, z, 1.2, 1.2, h, 0])
    for k in range(4): grass(G, -2 + k * 1.3, 1.4, 5, .4, seed=k + 20)

@piece('stone_circle', 'Stone Circle with Altar', 'rock')
def stone_circle(G):
    for k in range(7):
        a = k / 7 * TAU; x, z = math.cos(a) * 5, math.sin(a) * 5; h = 2.2 + .5 * math.sin(k * 2.3)
        G.lathe([(.5, 0), (.45, h * .6), (.3, h)], 5, lambda i, j: [C['rockS'], C['rockT']][i % 2], x, z, a0=a, wob=lambda i, j, b: 1 + .1 * math.sin(j * 2 + k))
        G.face([(x - math.sin(a) * .1, h * .55, z + math.cos(a) * .1), (x + math.sin(a) * .1, h * .55, z - math.cos(a) * .1), (x, h * .75, z)], C['paleG'], glow=True)
        G.cb.append([round(x, 3), round(z, 3), .9, .9, h, 0])
    G.lathe([(1.3, 0), (1.3, .25), (1.0, .3), (.9, .8), (1.1, .9), (1.1, 1.0)], 8, C['stone'])
    crystal(G, (0, 1.0, 0), (0, 1, 0), .22, .7); crystal(G, (.25, 1.0, .1), (.4, 1, .2), .14, .4); crystal(G, (-.2, 1.0, -.15), (-.3, 1, -.2), .12, .35)
    G.cb.append([0, 0, 2.2, 2.2, 1.0, 0])

@piece('crystal_cluster', 'Glow Crystal Cluster', 'light')
def crystal_cluster(G):
    rock(G, 0, .3, 0, 1.1, .5, 1.0, sub=1, seed=200)
    R = random.Random(201)
    for k in range(8):
        a = k / 8 * TAU + R.uniform(-.2, .2); tilt = R.uniform(.15, .55) if k else 0
        crystal(G, (math.cos(a) * .35 * (k > 0), .5, math.sin(a) * .35 * (k > 0)), (math.cos(a) * tilt, 1, math.sin(a) * tilt), R.uniform(.12, .22) * (1.5 if k == 0 else 1), R.uniform(.6, 1.2) * (1.8 if k == 0 else 1))
    G.cb.append([0, 0, 1.6, 1.6, 1.6, 0])

# ================= props & lights =================
@piece('lantern_post', 'Elven Lantern Post', 'light')
def lantern_post(G):
    G.lathe([(.3, 0), (.3, .2), (.2, .25)], 6, C['stoneW'])
    G.tube([(0, .25, 0), (0, 2.4, 0), (.1, 2.95, .1), (.5, 3.15, .45), (.75, 3.0, .7)], [.08, .07, .06, .05, .04], 6, C['woodL'])
    G.tube([(0, 2.2, 0), (-.3, 2.6, -.1), (-.35, 2.9, -.2)], [.04, .03, .02], 5, C['woodL'])
    G.face([(-.35, 2.9, -.2), (-.2, 3.05, -.18), (-.38, 3.2, -.25), (-.5, 3.02, -.22)], C['leafG'])
    lantern(G, .75, 2.55, .7, 1.2, hang=.15)
    G.cb.append([0, 0, .5, .5, 2.4, 0])

@piece('lantern_crystal', 'Crystal Pillar Light', 'light')
def lantern_crystal(G):
    G.lathe([(.45, 0), (.45, .2), (.3, .3), (.24, 1.2), (.36, 1.35), (.36, 1.45)], 6, C['stone'])
    crystal(G, (0, 1.45, 0), (0, 1, 0), .16, .5); crystal(G, (.12, 1.45, .05), (.4, 1, .1), .09, .3); crystal(G, (-.1, 1.45, -.08), (-.35, 1, -.15), .08, .26)
    G.cb.append([0, 0, .8, .8, 1.5, 0])

@piece('lantern_string', 'String of Lanterns 6m', 'light')
def lantern_string(G):
    for x in (-3, 3):
        G.cyl(x, 0, 0, .1, 3.2, .08, 6, C['woodL']); leaf_finial(G, x, 3.2, 0, .8)
    pts = rope(G, (-3, 3.05, 0), (3, 3.05, 0), sag=.6, n=12, r=.02)
    for p in pts[1:-1:2]: lantern(G, p[0], p[1] - .45, p[2], .8, hang=.08)
    G.cb += [[-3, 0, .4, .4, 3.2, 0], [3, 0, .4, .4, 3.2, 0]]

@piece('lantern_ground', 'Small Path Lantern', 'light', col=0)
def lantern_ground(G):
    G.cyl(0, 0, 0, .04, .7, .035, 5, C['woodD']); lantern(G, 0, .62, 0, 1.0)
    G.face([(0, .5, 0), (.15, .55, .05), (.2, .45, .02)], C['leafG'])

@piece('well', 'Elven Well', 'prop')
def well(G):
    G.lathe([(1.0, 0), (1.0, .9), (.8, .95), (.8, .3)], 10, lambda i, j: [C['stone'], C['stoneD']][(j + i) % 2], cap_top=False)
    G.face([(math.cos(-j / 10 * TAU) * .8, .55, math.sin(-j / 10 * TAU) * .8) for j in range(10)], C['water'])
    for s in (-1, 1): G.cyl(s * .9, .9, 0, .08, 2.4, .07, 6, C['plank'])
    G.tube([(-.95, 2.0, 0), (.95, 2.0, 0)], [.06, .06], 6, C['woodD']); G.tube([(0, 2.0, 0), (0, 1.43, 0)], [.015, .015], 4, C['rope'], smooth=False); G.tube([(-.14, 1.28, 0), (0, 1.45, 0), (.14, 1.28, 0)], [.015] * 3, 4, C['metal'])
    G.lathe([(.12, 1.05), (.15, 1.3)], 7, C['plank'], 0, 0, cap_bot=True, cap_top=False)
    swoop_roof(G, 0, 2.3, 0, 1.45, 1.0, 4, .3, [C['roof'], C['leafM']], a0=math.pi / 4, nv=4)
    G.cb.append([0, 0, 2.0, 2.0, 1.0, 0])

@piece('market_stall', 'Leaf Market Stall', 'prop')
def market_stall(G):
    G.box(-1.5, 0, -.2, 1.5, .95, .55, C['woodL'], top=C['plank'])
    for x in (-1.45, 1.45):
        for z in (-.55, .5): G.cyl(x, 0, z, .07, 2.5, .06, 6, C['woodD'])
    swoop_roof(G, 0, 2.35, 0, 2.3, .9, 4, .35, [C['clothG'], C['leafG'], C['clothG']], a0=math.pi / 4, nv=4)
    R = random.Random(210)
    for k in range(9): G.blob(-1.2 + k * .3, 1.05, .2 + R.uniform(-.1, .1), .11, .1, .11, [[C['cap'], C['autO'], C['leafG'], C['clothY']][k % 4]], sub=1, noise=.05)
    for k in range(3): G.box(-1.2 + k * .55, .95, -.15, -.85 + k * .55, 1.05, .1, [C['clothB'], C['clothR'], C['purple']][k])
    barrel_at(G, 1.9, 0, .6, .8); crate_at(G, -1.9, 0, .5, .8, .3)
    G.box(-.5, 1.65, .58, .5, 2.0, .62, C['woodL'])
    for x in (-.4, .4): G.tube([(x, 1.95, .6), (x, 2.75, .6)], [.012, .012], 4, C['rope'], smooth=False)
    G.cb.append([0, .15, 3.1, 1.2, 1.0, 0])

@piece('sign_post', 'Signpost', 'prop', col=0)
def sign_post(G):
    G.cyl(0, 0, 0, .08, 2.4, .07, 6, C['woodD']); leaf_finial(G, 0, 2.4, 0, .6, glow=False)
    for k, (y, a) in enumerate(((2.0, .3), (1.6, 2.6), (1.25, -.9))):
        T = side_T(a); pts = [T(.05, y - .13, .05), T(.85, y - .13, .05), T(1.0, y, .05), T(.85, y + .13, .05), T(.05, y + .13, .05)]
        G.face(pts, C['woodL'] if k % 2 else C['plank']); G.face([T(.2, y - .02, .06), T(.7, y - .02, .06), T(.7, y + .02, .06), T(.2, y + .02, .06)], C['gold'])

@piece('bench', 'Curved Wood Bench', 'prop')
def bench(G):
    seat = [(-1.0 + 2 * t, .45 - .05 * math.sin(math.pi * t), .1 * math.sin(math.pi * t)) for t in [i / 8 for i in range(9)]]
    for dz in (-.15, 0, .15): G.tube([(p[0], p[1], p[2] + dz) for p in seat], [.07] * 9, 4, C['plank'], smooth=False)
    back = [(p[0], .95 + .12 * math.sin(math.pi * i / 8), p[2] - .32) for i, p in enumerate(seat)]
    G.tube(back, [.06] * 9, 5, C['woodL'])
    for x in (-.85, .85):
        G.tube([(x, 0, .12), (x, .42, 0)], [.06, .06], 5, C['woodD'], smooth=False); G.tube([(x, 0, -.2), (x, .95, -.3)], [.06, .05], 5, C['woodD'], smooth=False)
    G.face([(0, .88, -.27), (.2, 1.05, -.27), (0, 1.25, -.27), (-.2, 1.05, -.27)], C['leafG'])
    G.cb.append([0, 0, 2.0, .6, .9, 0])

@piece('table_round', 'Round Table & Stools', 'prop')
def table_round(G):
    G.lathe([(.9, .78), (.9, .86)], 12, C['plank'], cap_bot=True)
    G.cyl(0, 0, 0, .1, .78, .1, 6, C['woodD']); G.lathe([(.4, 0), (.1, .15)], 6, C['woodD'])
    for k in range(3):
        a = k / 3 * TAU + .5; x, z = math.cos(a) * 1.35, math.sin(a) * 1.35
        G.lathe([(.25, 0), (.2, .25), (.2, .45), (.27, .5)], 7, C['bark'], x, z)
    G.lathe([(.1, .86), (.12, 1.0), (.06, 1.12)], 6, C['clothB'], .2, .1, cap_top=True); G.lathe([(0, .86), (.14, .92), (0, .98)], 6, C['autO'], -.3, -.2, cap_top=False)
    G.cb.append([0, 0, 1.8, 1.8, .86, 0])

@piece('barrel', 'Barrel', 'prop')
def barrel(G): barrel_at(G, 0, 0, 0); G.cb.append([0, 0, .85, .85, .9, 0])

@piece('crate_stack', 'Crate Stack', 'prop')
def crate_stack(G):
    crate_at(G, 0, 0, 0, 1.0); crate_at(G, .85, 0, .1, .9, .4); crate_at(G, .2, .76, .05, .8, -.3); barrel_at(G, -.9, 0, .3, .85)
    G.cb.append([0, 0, 2.4, 1.2, 1.4, 0])

@piece('target', 'Archery Target', 'prop')
def target(G):
    for (x, z) in ((-.5, -.3), (.5, -.3), (0, .45)): G.tube([(x, 0, z), (0, 1.9, -.05)], [.05, .04], 5, C['woodD'], smooth=False)
    T = lambda x, y: (x, 1.25 + y * .96, .08 - y * .25)
    for k, (r, c) in enumerate(((.65, C['hay']), (.5, C['spot']), (.36, C['clothR']), (.2, C['spot']), (.09, C['gold']))):
        G.face([(p[0], p[1], p[2] + .01 * (k + 1)) for p in [T(math.cos(j / 16 * TAU) * r, math.sin(j / 16 * TAU) * r) for j in range(16)]], c)
    G.tube([(.1, 1.3, .0), (.35, 1.45, .6)], [.012, .012], 4, C['woodL'], smooth=False)
    G.cb.append([0, 0, 1.3, 1.0, 1.9, 0])

@piece('bow_rack', 'Bow & Quiver Rack', 'prop')
def bow_rack(G):
    for x in (-.9, .9): G.cyl(x, 0, 0, .06, 1.7, .05, 5, C['woodD'])
    for y in (.6, 1.55): G.tube([(-.95, y, 0), (.95, y, 0)], [.045, .045], 5, C['woodL'], smooth=False)
    for k in range(3):
        x = -.5 + k * .5; arc = [(x + .18 * math.sin(math.pi * t), .3 + 1.4 * t, .08) for t in [i / 8 for i in range(9)]]
        G.tube(arc, [.03] * 9, 4, C['woodL']); G.tube([(x, .3, .08), (x, 1.7, .08)], [.006, .006], 3, C['spot'], smooth=False)
    G.lathe([(.13, .02), (.15, .7), (.16, .75)], 7, C['door'], 1.2, .2, cap_bot=True, cap_top=False)
    for k in range(4): G.tube([(1.15 + k * .03, .7, .2), (1.15 + k * .03, 1.05, .2 + k * .02)], [.012, .012], 3, C['woodL'], smooth=False); G.cone(1.15 + k * .03, 1.05, .2 + k * .02, .04, .1, 3, C['spot'])
    G.cb.append([0, 0, 2.2, .5, 1.7, 0])

@piece('campfire', 'Campfire', 'prop', col=0)
def campfire(G):
    for k in range(9):
        a = k / 9 * TAU; rock(G, math.cos(a) * .85, .12, math.sin(a) * .85, .22, .18, .2, sub=1, moss=None, seed=220 + k)
    for k in range(4):
        a = k / 4 * TAU + .4; G.tube([(math.cos(a) * .6, .08, math.sin(a) * .6), (math.cos(a) * .1, .45, math.sin(a) * .1)], [.08, .06], 6, C['bark'] if k % 2 else C['woodD'], smooth=False)
    for k, (h, r, c) in enumerate(((.9, .32, C['autO']), (.7, .22, C['clothY']), (.5, .14, C['foam']))):
        G.cone(.04 * k, .2, -.03 * k, r, h, 6, c, a0=k * .4, glow=True)
    G.tube([(-1.4, .17, .2), (-.6, .17, 1.2)], [.18, .18], 7, C['bark'])

@piece('banner', 'Elven Banner Pole', 'prop')
def banner(G):
    G.cyl(0, 0, 0, .06, 4.0, .05, 6, C['woodL']); leaf_finial(G, 0, 4.0, 0, .9)
    G.tube([(-.05, 3.7, 0), (.95, 3.75, 0)], [.03, .03], 5, C['gold'], smooth=False)
    pts = [(.05, 3.65, .02), (.9, 3.65, .02), (.9, 1.6, .02), (.475, 1.15, .02), (.05, 1.6, .02)]
    G.face(pts, C['clothG'])
    G.face([(.475, 2.1, .03), (.7, 2.6, .03), (.475, 3.25, .03), (.25, 2.6, .03)], C['gold'])
    G.face([(.475, 2.35, .04), (.6, 2.6, .04), (.475, 2.95, .04), (.35, 2.6, .04)], C['leafG'])
    G.cb.append([0, 0, .3, .3, 4.0, 0])

@piece('cart', 'Leaf Cart', 'prop')
def cart(G):
    G.box(-.85, .55, -1.2, .85, .75, 1.2, C['plank'])
    for sx in (-1, 1): G.box(sx * .85 - .06, .75, -1.2, sx * .85 + .06, 1.15, 1.2, C['woodL'])
    for sz in (-1, 1): G.box(-.85, .75, sz * 1.2 - .06, .85, 1.15, sz * 1.2 + .06, C['woodL'])
    for sx in (-1, 1):
        rim = [(sx * .98, .55 + math.sin(j / 12 * TAU) * .5, math.cos(j / 12 * TAU) * .5) for j in range(13)]
        G.tube(rim, [.06] * 13, 5, C['woodD'])
        for j in range(0, 12, 3): G.tube([(sx * .98, .55, 0), rim[j]], [.03, .03], 4, C['woodL'], smooth=False)
    G.tube([(-.4, .65, 1.2), (-.35, .55, 2.3)], [.05, .05], 5, C['woodD'], smooth=False); G.tube([(.4, .65, 1.2), (.35, .55, 2.3)], [.05, .05], 5, C['woodD'], smooth=False)
    for k in range(3): G.blob(-.4 + k * .4, .95, -.4 + k * .35, .32, .28, .3, [C['hay'], C['rope']], sub=1, noise=.15)
    G.cb.append([0, 0, 2.0, 2.6, 1.2, 0])

@piece('wood_pile', 'Firewood Pile', 'prop')
def wood_pile(G):
    for row in range(3):
        for k in range(5 - row):
            x = -1.0 + row * .25 + k * .5; y = .22 + row * .4
            G.tube([(x, y, -.7), (x, y, .7)], [.21, .21], 7, C['bark'] if (k + row) % 2 else C['barkD'])
            G.face([(x + math.cos(j / 7 * TAU) * .2, y + math.sin(j / 7 * TAU) * .2, .71) for j in range(7)], C['woodL'])
    G.cb.append([0, 0, 2.6, 1.5, 1.2, 0])

@piece('statue', 'Elven Statue with Light', 'prop')
def statue(G):
    G.lathe([(1.0, 0), (1.0, .3), (.8, .35), (.75, 1.1), (.9, 1.2), (.9, 1.3)], 8, C['stoneD'])
    G.lathe([(.7, 1.3), (.55, 2.2), (.38, 3.1), (.28, 3.5)], 10, C['stone'], smooth=True)
    G.lathe([(.16, 3.45), (.2, 3.65), (.17, 3.85), (0, 3.97)], 8, C['stone'], smooth=True)
    G.lathe([(.23, 3.55), (.27, 3.75), (.2, 3.98), (0, 4.05)], 8, C['stoneL'], -0.0, -.04, smooth=True)
    for s in (-1, 1): G.tube([(s * .3, 3.35, 0), (s * .38, 2.9, .2), (s * .15, 2.75, .45)], [.09, .08, .07], 6, C['stone'])
    G.lathe([(0, 2.75), (.22, 2.95), (0, 3.18)], 8, C['paleG'], 0, .5, glow=True, cap_top=False)
    G.cb.append([0, 0, 2.0, 2.0, 3.0, 0])

@piece('planter', 'Flower Planter Box', 'prop', col=0)
def planter(G):
    G.box(-.8, 0, -.3, .8, .5, .3, C['plank'], top=C['dirt'])
    for x in (-.8, .8): G.box(x - .05, 0, -.33, x + .05, .55, .33, C['woodD'])
    for k in range(8): flower(G, -.65 + k * .19, .05 * (k % 2), .3 + .1 * (k % 3), [C['pink'], C['blue'], C['purple'], C['spot']][k % 4], y0=.5)
    for k in range(4): G.blob(-.55 + k * .37, .55, -.1, .2, .12, .16, [C['leafD'], C['leaf']], sub=1, noise=.2)

@piece('fountain', 'Elven Fountain', 'prop')
def fountain(G):
    G.lathe([(2.0, 0), (2.0, .55), (1.75, .6), (1.75, .2)], 12, lambda i, j: [C['stone'], C['stoneD']][(i + j) % 2], cap_top=False)
    G.face([(math.cos(-j / 12 * TAU) * 1.75, .45, math.sin(-j / 12 * TAU) * 1.75) for j in range(12)], C['water'])
    G.lathe([(.35, .45), (.25, 1.5), (.9, 1.7), (.9, 1.85), (.2, 1.9), (.15, 2.6)], 10, C['stone'])
    G.face([(math.cos(-j / 10 * TAU) * .8, 1.82, math.sin(-j / 10 * TAU) * .8) for j in range(10)], C['waterL'])
    for k in range(4):
        a = k / 4 * TAU; G.face([(math.cos(a) * .15, 2.6, math.sin(a) * .15), (math.cos(a + .3) * .55, 3.1, math.sin(a + .3) * .55), (math.cos(a) * .35, 3.3, math.sin(a) * .35), (math.cos(a - .3) * .5, 2.95, math.sin(a - .3) * .5)], C['leafG'])
    G.lathe([(0, 2.6), (.18, 2.8), (0, 3.05)], 6, C['paleG'], glow=True, cap_top=False)
    for k in range(6):
        a = k / 6 * TAU; G.tube([(math.cos(a) * .85, 1.75, math.sin(a) * .85), (math.cos(a) * 1.25, 1.3, math.sin(a) * 1.25), (math.cos(a) * 1.4, .5, math.sin(a) * 1.4)], [.03, .04, .05], 4, C['foam'], glow=True)
    G.cb.append([0, 0, 4.0, 4.0, .6, 0])

@piece('chest', 'Treasure Chest', 'prop')
def chest(G):
    G.box(-.5, 0, -.32, .5, .45, .32, C['door'])
    lid = [(-.5, .45 + .18 * math.sin(math.pi * t), -.32 + .64 * t) for t in [i / 6 for i in range(7)]]
    G.grid([lid, [(.5, p[1], p[2]) for p in lid]], C['door'])
    G.face(lid, C['door']); G.face([(.5, p[1], p[2]) for p in reversed(lid)], C['door'])
    for x in (-.35, .35): G.grid([[(x - .04, p[1] + .01, p[2]) for p in lid], [(x + .04, p[1] + .01, p[2]) for p in lid]], C['gold']); G.box(x - .04, 0, .32, x + .04, .45, .34, C['gold'])
    G.box(-.08, .3, .33, .08, .48, .36, C['gold'])
    G.cb.append([0, 0, 1.0, .7, .6, 0])

@piece('vases', 'Clay Vase Set', 'prop', col=0)
def vases(G):
    for k, (x, z, s, c) in enumerate(((0, 0, 1.0, C['autO']), (.5, .2, .7, C['clothB']), (-.4, .3, .55, C['stoneW']))):
        G.lathe([(.15 * s, 0), (.3 * s, .25 * s), (.25 * s, .55 * s), (.1 * s, .7 * s), (.14 * s, .8 * s)], 9, c, x, z, cap_bot=True, cap_top=False, smooth=True)

@piece('weapon_rack', 'Spear & Shield Rack', 'prop')
def weapon_rack(G):
    for x in (-.8, .8): G.cyl(x, 0, 0, .06, 1.5, .05, 5, C['woodD'])
    G.tube([(-.85, 1.3, 0), (.85, 1.3, 0)], [.04, .04], 5, C['woodL'], smooth=False); G.tube([(-.85, .3, 0), (.85, .3, 0)], [.04, .04], 5, C['woodL'], smooth=False)
    for k in range(4):
        x = -.55 + k * .37; G.tube([(x, 0, .05), (x + .02, 2.1, .08)], [.025, .02], 4, C['woodL'], smooth=False)
        G.lathe([(0, 2.1), (.06, 2.2), (0, 2.45)], 4, C['metal'], x + .02, .08, cap_top=False)
    T = lambda u, v: (u, .85 + v, .07)
    G.face([T(math.cos(j / 10 * TAU) * .38 * (1 - .3 * max(0, -math.sin(j / 10 * TAU))) + .0, math.sin(j / 10 * TAU) * .5) for j in range(10)], C['clothG'])
    G.face([(p[0], p[1], .08) for p in [T(math.cos(j / 6 * TAU) * .12, math.sin(j / 6 * TAU) * .16) for j in range(6)]], C['gold'])
    G.box(-.05, .3, -.02, .05, 1.3, .08, C['woodL'])
    G.cb.append([0, 0, 1.8, .5, 2.0, 0])

# ================= build / export =================
objs = []; info = {}
for pid, spec in PIECES.items():
    if ONLY and pid not in ONLY: continue
    G = Piece(pid); spec['fn'](G)
    cb, fl = G.cb, G.fl
    ob = G.build(); objs.append(ob)
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    xs, ys, zs = [v.x for v in bb], [v.z for v in bb], [-v.y for v in bb]
    info[pid] = dict(name=spec['name'], cat=spec['cat'], col=spec['col'], w=round(max(xs) - min(xs), 2), d=round(max(zs) - min(zs), 2), h=round(max(ys), 2),
                     tris=sum(len(p.vertices) - 2 for p in ob.data.polygons), cb=cb, fl=fl,
                     off=[round((max(xs) + min(xs)) / 2, 3), round((max(zs) + min(zs)) / 2, 3)])
    print('piece', pid, info[pid]['tris'], 'tris', info[pid]['w'], 'x', info[pid]['d'], 'x', info[pid]['h'])

if EXPORT and not ONLY:
    sz = export(objs, 'assets/mapkit/elf.glb')
    json.dump(info, open(os.path.join(ROOT, 'assets', 'mapkit', 'elf.info.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('exported elf.glb', sz // 1024, 'KB')

if RENDER:
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.device = 'CPU'
    try: sc.cycles.use_denoising = True
    except Exception: pass
    sc.render.resolution_x, sc.render.resolution_y = 720, 600; sc.render.film_transparent = False
    sc.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.62, 0.72, 0.78, 1); bg.inputs[1].default_value = 0.9
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
    sun.data.energy = 3.2; sun.data.color = (1, .95, .85); sun.data.angle = .3
    sun.rotation_euler = (math.radians(52), 0, math.radians(35))
    gm = bpy.data.meshes.new('ground'); gb = bmesh.new(); bmesh.ops.create_grid(gb, x_segments=1, y_segments=1, size=60); gb.to_mesh(gm); gb.free()
    gnd = bpy.data.objects.new('ground', gm); sc.collection.objects.link(gnd); gm.materials.append(mat('gnd', '#8fa275', rough=1))
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 50
    os.makedirs(os.path.join(ROOT, 'shots'), exist_ok=True)
    for ob in objs: ob.hide_render = True
    for ob in objs:
        ob.hide_render = False
        bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
        mn = Vector((min(v.x for v in bb), min(v.y for v in bb), min(v.z for v in bb))); mx = Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
        ctr = (mn + mx) / 2; rad = (mx - mn).length / 2
        d = rad / math.tan(cam.data.angle / 2) * 1.05
        dirv = Vector((math.sin(math.radians(35)), -math.cos(math.radians(35)), .42)).normalized()   # front-left 3/4 (front = -Y in blender)
        cam.location = ctr + dirv * d
        cam.rotation_euler = (ctr - cam.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(ROOT, 'shots', ob.name.replace('ev_', 'elf_') + '.png')
        bpy.ops.render.render(write_still=True)
        ob.hide_render = True
        print('rendered', sc.render.filepath)
