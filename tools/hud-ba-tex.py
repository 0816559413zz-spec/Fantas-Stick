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
        c = 0.05 * np.sin(2 * math.pi * (1.2 * s - ph)) * s + 0.02 * np.sin(2 * math.pi * (3 * s - 2 * ph)) * s
        w = ry * (1.05 + 0.9 * np.sin(math.pi * s * 0.7)) * (1 - s) ** 0.9
        d = np.abs(yy - c) / np.maximum(w, 1e-4)
        ft = (1 - d) * (1 - s) ** 0.45 - 2.5 * np.clip(hx - u, 0, 1) / rx   # fades into the head, no seam
        fh = 1 - np.sqrt(((u - hx) / rx) ** 2 + (yy / ry) ** 2)
        n = fbm(u * 6 - ph * 4, yy * 6 + 3, 4)               # flows back along the tail, loops after 4 cells
        n2 = fbm(u * 9 - ph * 8 + 1.7, yy * 9 + 7, 8)
        A, B = fh * 1.25 + 0.05, ft
        F = np.logaddexp(A * 9, B * 9) / 9 + (n - 0.5) * (0.15 + 1.1 * s)
        F = np.where(n2 < 0.44, F - 0.6 * s * np.clip((s - 0.08) / 0.2, 0, 1), F)  # tendril gaps in the tail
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


def bolts():
    random.seed(11)
    W, H = FW * SS, FH * SS
    sheet = Image.new('RGBA', (FW * COLS, FH * ROWS), (0, 0, 0, 0))
    for f in range(N):
        pts, x, y, sg = [], 8 * SS, H / 2, 1
        pts.append((x, y))
        while x < W - 14 * SS:
            x += random.uniform(40, 75) * SS   # long runs before each bend (user: not bending close together)
            sg = -sg if random.random() < 0.85 else sg
            y = H / 2 + sg * random.uniform(10, 30) * SS
            pts.append((min(x, W - 8 * SS), y))
        forks = []
        for k in random.sample(range(1, len(pts) - 1), min(1, len(pts) - 2)):
            fx, fy = pts[k]; d = 1 if fy < H / 2 else -1
            forks.append([(fx, fy), (fx + 30 * SS, fy + d * 22 * SS), (fx + 56 * SS, fy + d * 12 * SS)])   # one long fork, no tiny wiggles
        glow = Image.new('L', (W, H), 0); g = ImageDraw.Draw(glow)
        for p in [pts] + forks: g.line(p, fill=255, width=18 * SS, joint='curve')
        glow = glow.filter(ImageFilter.GaussianBlur(7 * SS))
        im = Image.new('RGBA', (W, H), (60, 130, 255, 0)); im.putalpha(glow.point(lambda a: int(a * 0.6)))
        d = ImageDraw.Draw(im)
        for p, sc in [(pts, 1)] + [(q, 0.6) for q in forks]:
            d.line(p, fill=(40, 110, 255, 255), width=int(9 * SS * sc))      # harsh angular edge (no curve joints)
            d.line(p, fill=(170, 225, 255, 255), width=int(5 * SS * sc))
            d.line(p, fill=(255, 255, 255, 255), width=max(2, int(2 * SS * sc)))
        sheet.alpha_composite(im.resize((FW, FH), Image.LANCZOS), ((f % COLS) * FW, (f // COLS) * FH))
    sheet.save(os.path.join(ROOT, 'hud_storm_bolt.png'))
    meta('hud_storm_bolt', 'HUD ช่อง BA Storm: สายฟ้าเส้นหนา หักเป็นมุมแหลมดุดัน ขอบฟ้า แกนขาว มีกิ่ง 1-2 • 16 แบบสุ่ม (ใช้สลับเฟรม)', 14)


if __name__ == '__main__':
    comet(); bolts(); print('ok')
