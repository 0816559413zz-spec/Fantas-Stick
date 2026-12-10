# HUD BA panel flipbooks (user 2026-12-10, reference = toon comet fireball: white-hot oval head, cel flame bands, curling tail tendrils).
#   python tools/hud-ba-tex.py  -> assets/fx/tex/hud_fire_comet.png (+ .tex.json), hud_storm_bolt.png (+ .tex.json)
# Comet flies LEFT (head on the left, tail flows right). Bolts = thick angular zigzags (few, big, harsh).
import json, math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'fx', 'tex')
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
SS = 2
FW, FH, COLS, ROWS = 256, 96, 4, 4
N = COLS * ROWS


def meta(name, desc, fps):
    m = {'v': 1, 'desc': desc, 'gen': 'image', 'seed': 1, 'px': FW, 'cols': COLS, 'rows': ROWS, 'kind': 'loop', 'fps': fps,
         'ramp': 'white', 'add': False, 'p': {}}
    with open(os.path.join(ROOT, name + '.tex.json'), 'w', encoding='utf-8') as f:
        json.dump(m, f, ensure_ascii=False, indent=1)


# ---------- tiled value noise (period px cells in x, py in y) ----------
rs = np.random.RandomState(7)
G = rs.rand(64, 64)


def vnoise(x, y, per=4):
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - xi, y - yi
    sx, sy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    g = lambda a, b: G[(b % 64), (a % per)]
    a = g(xi, yi) * (1 - sx) + g(xi + 1, yi) * sx
    b = g(xi, yi + 1) * (1 - sx) + g(xi + 1, yi + 1) * sx
    return a * (1 - sy) + b * sy


def fbm(x, y, per=4):
    v, amp, s, t = 0, 0.6, 1, 0
    for _ in range(3):
        v += amp * vnoise(x * s, y * s, per * s)
        t += amp; amp *= 0.5; s *= 2
    return v / t


def comet():
    W, H = FW * SS, FH * SS
    px, py = np.meshgrid(np.arange(W) + 0.5, np.arange(H) + 0.5)
    u, yy = px / W, (py - H / 2) / W
    stops = [(0.10, '#7a1006'), (0.24, '#d8281a'), (0.38, '#ff5a1e'), (0.52, '#ff8a2a'), (0.64, '#ff4f78'), (0.76, '#ffd0d8'), (9, '#fffdf4')]
    sheet = np.zeros((FH * ROWS, FW * COLS, 4))
    hx, rx, ry = 0.21, 0.135, 0.088
    for f in range(N):
        ph = f / N
        s = np.clip((u - hx) / (1 - hx), 0, 1)
        c = 0.03 * np.sin(2 * math.pi * (1.2 * s - ph)) * s + 0.008 * np.sin(2 * math.pi * (3 * s - 2 * ph)) * s
        w = ry * (1.0 + 0.25 * np.sin(math.pi * s * 0.6)) * (1 - s) ** 1.1
        d = np.abs(yy - c) / np.maximum(w, 1e-4)
        ft = (1 - d) * (1 - s) ** 0.45 - 2.5 * np.clip(hx - u, 0, 1) / rx   # fades into the head, no seam
        fh = 1 - np.sqrt(((u - hx) / rx) ** 2 + (yy / ry) ** 2)
        n = fbm(u * 6 - ph * 4, yy * 6 + 3, 4)               # flows back along the tail, loops after 4 cells
        n2 = fbm(u * 9 - ph * 8 + 1.7, yy * 9 + 7, 8)
        A, B = fh * 1.25 + 0.05, ft
        F = np.logaddexp(A * 9, B * 9) / 9 + (n - 0.5) * (0.1 + 0.35 * s)
        # no tendril holes: user found the broken tail weird in grey (2026-12-10)
        F = np.where(u < hx - rx - 0.01, -1, F)
        img = np.zeros((H, W, 4))
        for e, col in reversed(stops):
            img[F < e, :3] = rgb(col)
        img[..., 3] = (F > stops[0][0] * 0 + 0.0).astype(float) * (F > 0.0)
        img[F <= 0.0, 3] = 0
        # glossy highlight crescent on the head (like the reference)
        hl = (((u - hx + 0.03) / (rx * 0.75)) ** 2 + ((yy + ry * 0.45) / (ry * 0.28)) ** 2) < 1
        img[hl & (fh > 0.2), :3] = rgb('#ffffff')
        im = Image.fromarray((img * 255).astype(np.uint8), 'RGBA')
        # soft hot rim glow under the head
        gm = Image.fromarray(((np.clip(fh + 0.25, 0, 1) > 0) * 200).astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(10 * SS))
        glow = Image.new('RGBA', (W, H), (255, 70, 90, 0)); glow.putalpha(gm.point(lambda a: int(a * 0.55)))
        glow.alpha_composite(im)
        glow = glow.resize((FW, FH), Image.LANCZOS)
        sheet[(f // COLS) * FH:(f // COLS + 1) * FH, (f % COLS) * FW:(f % COLS + 1) * FW] = np.asarray(glow, float) / 255
    Image.fromarray((sheet * 255 + 0.5).astype(np.uint8), 'RGBA').save(os.path.join(ROOT, 'hud_fire_comet.png'))
    meta('hud_fire_comet', 'HUD ช่อง BA Pyro: ลูกไฟดาวหางการ์ตูน หัวรีขาวร้อน แถบไฟแดง/ส้ม/ชมพู หางม้วนไหลไปทางขวา (บินไปซ้าย) • 4×4 วน', 20)


BOLT_COL = (150, 215, 255, 255)   # one flat colour, 2D look (user 2026-12-10: no glow / no white core)


def ribbon(pts, wmax, taper):
    """Polygon of a polyline with sharp miter joints; width tapers to a point at both ends (slanted tips, not square)."""
    P = [np.array(p, float) for p in pts]
    L = [0.0]
    for i in range(1, len(P)): L.append(L[-1] + np.linalg.norm(P[i] - P[i - 1]))
    tot = L[-1]; left, right = [], []
    for i, p in enumerate(P):
        hw = wmax * min(1, L[i] / taper, (tot - L[i]) / taper)
        dirs = []
        if i > 0: dirs.append((p - P[i - 1]) / np.linalg.norm(p - P[i - 1]))
        if i < len(P) - 1: dirs.append((P[i + 1] - p) / np.linalg.norm(P[i + 1] - p))
        n = [np.array([-d[1], d[0]]) for d in dirs]
        m = n[0] if len(n) == 1 else (n[0] + n[1]); m = m / np.linalg.norm(m)
        k = hw / max(0.35, float(np.dot(m, n[0])))           # miter length, capped
        left.append(tuple(p + m * k)); right.append(tuple(p - m * k))
    return left + right[::-1]


def bolts():
    random.seed(11)
    W, H = FW * SS, FH * SS
    sheet = Image.new('RGBA', (FW * COLS, FH * ROWS), (0, 0, 0, 0))
    for f in range(N):
        pts, x, sg = [(6 * SS, H / 2 + random.uniform(-6, 6) * SS)], 6 * SS, random.choice([-1, 1])
        while x < W - 30 * SS:
            x += random.uniform(55, 90) * SS   # long runs, few bends
            sg = -sg
            pts.append((min(x, W - 6 * SS), H / 2 + sg * random.uniform(10, 26) * SS))
        # tips run on a little past the last bend so they end in a slanted point
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(im).polygon(ribbon(pts, 6.5 * SS, 30 * SS), fill=BOLT_COL)
        sheet.alpha_composite(im.resize((FW, FH), Image.LANCZOS), ((f % COLS) * FW, (f // COLS) * FH))
    sheet.save(os.path.join(ROOT, 'hud_storm_bolt.png'))
    meta('hud_storm_bolt', 'HUD ช่อง BA Storm: สายฟ้าสีเดียวแบบ 2D เส้นหนา หักมุมน้อยครั้ง ปลายเรียวแหลมเฉียง • 16 แบบสุ่ม (ใช้สลับเฟรม)', 14)


def ribbon_w(pts, ws):
    """Polygon along a polyline with a width per point (smooth strands)."""
    P = [np.array(p, float) for p in pts]; left, right = [], []
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]); d = d / (np.linalg.norm(d) + 1e-9)
        n = np.array([-d[1], d[0]]) * ws[i]
        left.append(tuple(p + n)); right.append(tuple(p - n))
    return left + right[::-1]


def fireball(mode='v1', name='hud_fire_comet'):
    """User ref 2026-12-10 'classic fireball': round head with a bright rim + hot core, tail = many thin flowing flame strands
    and one twisting ribbon, a few embers. Flies LEFT (head left)."""
    W, H = FW * SS, FH * SS
    hx, cy, R = 34 * SS, H / 2, 17 * SS
    rnd = random.Random(5)
    ST = [dict(L=rnd.uniform(120, 200) * SS, amp=rnd.uniform(3, 9) * SS, f=rnd.uniform(0.8, 1.6), ph=rnd.uniform(0, 6.28),
               y0=(k - 3.5) / 3.5 * R * 0.95, w=rnd.uniform(2.6, 4.6) * SS, x0=-R * rnd.uniform(0.1, 0.7) * (abs(k - 3.5) / 3.5), col=[(255, 196, 80), (255, 130, 40), (240, 70, 50), (210, 40, 90)][k % 4],
               a=rnd.uniform(215, 255)) for k in range(8)]
    sheet = Image.new('RGBA', (FW * COLS, FH * ROWS), (0, 0, 0, 0))
    for f in range(N):
        ph = f / N * 2 * math.pi
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
        # twisting ribbon (wide, dim magenta-red) behind everything
        pts, ws = [], []
        for i in range(40):
            t = i / 39; x = hx + R * 0.2 + t * 205 * SS
            pts.append((x, cy + 8 * SS * math.sin(2 * math.pi * 1.3 * t - ph) * t))
            ws.append(max(0.3, 11 * SS * math.sin(math.pi * min(1, t * 1.3)) * (1 - t) ** 0.6 * (0.6 + 0.4 * abs(math.cos(2 * math.pi * 1.3 * t - ph)))))
        d.polygon(ribbon_w(pts, ws), fill=(200, 40, 80, 220))
        # thick flame body: wide at the ball, tapering back, with curved flame tongues sweeping backwards off both edges (user: thicker, real flame)
        def bez(p0, p1, p2, n=10):
            return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / n for i in range(n + 1)]]
        def flame(Lt, w0, col, nt, sh, th):
            up, dn, M = [], [], 60
            edge = lambda t, sg: (hx - R * 0.2 + t * Lt, cy + 4 * SS * math.sin(2 * math.pi * 1.1 * t - ph) * t + sg * w0 * (1 - t) ** 0.85 * (0.9 + 0.1 * math.sin(2 * math.pi * 2 * t - ph)))
            for i in range(M):
                t = i / (M - 1); up.append(edge(t, -1)); dn.append(edge(t, 1))
            d.polygon(up + dn[::-1], fill=col)
            for sg in (-1, 1):
                for j in range(nt):
                    tb = ((j + 0.5) / nt + (f / N) / nt + sh + (0.5 / nt if sg > 0 else 0)) % 1 * 0.75   # tongues drift back along the body
                    bx, by = edge(tb, sg); w = w0 * (1 - tb) ** 0.85; Lg = (18 + 16 * (1 - tb)) * SS * th
                    a0 = (bx - 7 * SS, edge(max(0, tb - 0.04), sg)[1]); a2 = (bx + 9 * SS, edge(min(1, tb + 0.05), sg)[1])
                    tip = (bx + Lg, by + sg * w * 0.75 * th)
                    pts = bez(a0, (bx + Lg * 0.35, by + sg * w * 0.65 * th), tip) + bez(tip, (bx + Lg * 0.55, by + sg * w * 0.1), a2)[1:]
                    d.polygon(pts, fill=col)
        if mode == 'v1':
            flame(180 * SS, R * 1.0, (225, 50, 40, 235), 4, 0.0, 1.0)
            flame(145 * SS, R * 0.75, (255, 110, 30, 245), 4, 0.13, 0.8)
            flame(100 * SS, R * 0.45, (255, 195, 80, 250), 3, 0.27, 0.6)
        elif mode == 'b':   # v1 + much more fire on the tail: longer layers, more + bigger tongues, loose flame bits flying off the end
            flame(210 * SS, R * 1.05, (225, 50, 40, 235), 6, 0.0, 1.35)
            flame(170 * SS, R * 0.8, (255, 110, 30, 245), 6, 0.08, 1.15)
            flame(125 * SS, R * 0.5, (255, 195, 80, 250), 5, 0.21, 0.9)
            for e in range(6):   # detached flame tongues
                u = ((f / N) * 1.5 + e / 6) % 1; ex = hx + (110 + 120 * u) * SS; ey = cy + ((e % 3) - 1) * 9 * SS + 4 * SS * math.sin(ph + e)
                L = (28 - 12 * u) * SS; hh = (6 - 3 * u) * SS; col = [(255, 140, 40), (255, 90, 40), (255, 205, 90)][e % 3]
                d.polygon(bez((ex, ey - hh), (ex + L * 0.4, ey - hh * 1.2), (ex + L, ey + hh * 0.3)) + bez((ex + L, ey + hh * 0.3), (ex + L * 0.3, ey + hh), (ex, ey + hh * 0.6))[1:], fill=col + (int(240 * (1 - u)),))
        elif mode == 'a':   # closer to the painted ref: long soft gradient flame strands (yellow at the ball -> orange -> red -> magenta), twisting
            GR = [(0, (255, 240, 160)), (0.25, (255, 176, 48)), (0.55, (255, 80, 32)), (0.85, (192, 32, 96)), (1, (150, 20, 90))]
            def gcol(t):
                for (a0, c0), (a1, c1) in zip(GR, GR[1:]):
                    if t <= a1:
                        k = (t - a0) / (a1 - a0); return tuple(int(c0[j] + (c1[j] - c0[j]) * k) for j in range(3))
                return GR[-1][1]
            for k in range(16):   # more + longer strands (user: more tail)
                r2 = random.Random(100 + k); L = r2.uniform(170, 238) * SS; amp = r2.uniform(6, 15) * SS; fq = r2.uniform(0.7, 1.5); p0 = r2.uniform(0, 6.28)
                y0 = (k - 7.5) / 7.5 * R * 1.0; w0 = r2.uniform(2.2, 5) * SS; pts, ws = [], []
                for i in range(40):
                    t = i / 39; x = hx - R * 0.3 * (1 - abs(k - 7.5) / 7.5) * (1 - t) + t * L
                    pts.append((x, cy + y0 * (1 - t) ** 1.4 + amp * math.sin(2 * math.pi * fq * t - ph * (1 + k % 2) + p0) * t ** 0.9))
                    ws.append(max(0.3, w0 * (1 - t) ** 0.8 * min(1, t * 4 + 0.6)))
                for i in range(39):
                    q = ribbon_w(pts[i:i + 2], ws[i:i + 2]); t = i / 39
                    d.polygon(q, fill=gcol(t) + (int(250 * (1 - t) ** 0.45),))
            lay = Image.alpha_composite(lay.filter(ImageFilter.GaussianBlur(2 * SS)), lay); d = ImageDraw.Draw(lay)   # soft glow under crisp strands (painted look)
        for k, S in enumerate(ST if mode != 'a' else []):
            pts, ws = [], []
            for i in range(36):
                t = i / 35; x = hx + S['x0'] * (1 - t) ** 2 + t * S['L']
                y = cy + S['y0'] * (1 - t) ** 1.6 + S['amp'] * math.sin(2 * math.pi * S['f'] * t - ph * (1 + k % 2) + S['ph']) * t ** 0.9
                pts.append((x, y)); ws.append(max(0.25, S['w'] * (1 - t) ** 0.9 * min(1, t * 5 + 0.5)))
            d.polygon(ribbon_w(pts, ws), fill=S['col'] + (int(S['a']),))
        # embers drifting back (mode a: many more, bigger, spread wider — user: more fire particles)
        NE = 16 if mode == 'a' else 4; er = random.Random(9)
        for e in range(NE):
            u = ((f / N) + e / NE) % 1; ex = hx + (40 + 175 * u) * SS; ey = cy + (er.uniform(-1, 1) * (16 + 20 * u)) * SS + 3 * SS * math.sin(ph + e)
            sz = (2.3 if mode == 'a' else 1) * (1 - 0.5 * u) * er.uniform(0.7, 1.3); col = [(255, 200, 90), (255, 140, 60), (255, 90, 50)][e % 3]
            d.polygon([(ex, ey), (ex + 6 * SS * sz, ey - 1.4 * SS * sz), (ex + 3 * SS * sz, ey + 1.6 * SS * sz)], fill=col + (int(235 * (1 - u)),))
        im.alpha_composite(lay.filter(ImageFilter.GaussianBlur(0.6 * SS)))
        # head: glow, ball, hot core, bright rim
        gl = Image.new('L', (W, H), 0); ImageDraw.Draw(gl).ellipse((hx - R * 1.5, cy - R * 1.5, hx + R * 1.5, cy + R * 1.5), fill=180)
        glow = Image.new('RGBA', (W, H), (255, 170, 60, 0)); glow.putalpha(gl.filter(ImageFilter.GaussianBlur(9 * SS)))
        im = Image.alpha_composite(glow, im)
        hd = Image.new('RGBA', (W, H), (0, 0, 0, 0)); h = ImageDraw.Draw(hd)
        h.ellipse((hx - R, cy - R, hx + R, cy + R), fill=(255, 120, 30, 255))
        sw = ph * 0.5
        for j in range(3):   # swirl strokes inside the ball
            a0 = math.degrees(sw) + j * 120
            h.arc((hx - R * 0.7, cy - R * 0.7, hx + R * 0.7, cy + R * 0.7), a0, a0 + 70, fill=(200, 50, 20, 255), width=int(2.5 * SS))
        core = Image.new('L', (W, H), 0); ImageDraw.Draw(core).ellipse((hx - R * 0.75, cy - R * 0.55, hx + R * 0.35, cy + R * 0.55), fill=255)
        cl = Image.new('RGBA', (W, H), (255, 236, 150, 0)); cl.putalpha(core.filter(ImageFilter.GaussianBlur(3 * SS)))
        hd.alpha_composite(cl)
        h = ImageDraw.Draw(hd); h.ellipse((hx - R, cy - R, hx + R, cy + R), outline=(255, 246, 200, 255), width=int(2.6 * SS))   # bright rim
        im.alpha_composite(hd)
        sheet.alpha_composite(im.resize((FW, FH), Image.LANCZOS), ((f % COLS) * FW, (f // COLS) * FH))
    sheet.save(os.path.join(ROOT, name + '.png'))
    meta(name, 'HUD ช่อง BA Pyro (' + mode + '): ลูกไฟกลม ขอบสว่าง แกนร้อน หางเป็นเส้นไฟเรียวหลายเส้นพลิ้ว + ริบบิ้นบิด + ประกายไฟ (ตามรูปอ้างอิงผู้ใช้ "classic fireball") บินไปซ้าย • 4×4 วน', 20)


if __name__ == '__main__':
    fireball('v1', 'hud_fire_v1'); fireball('a', 'hud_fire_a'); fireball('b', 'hud_fire_b'); bolts(); print('ok')   # comet() = older toon version, kept for reference
