# Cel (anime) fire textures for the Pyro meteor (user 2026-12-08: "fire like the picture" = flat-colour anime fireball,
#  swirling flame bands, hard edges; plus a charge-in effect that is NOT electric).
#   python tools/fire-toon-tex.py  -> assets/fx/tex/fire_toon_ball|fire_toon_band|fire_toon_fleck .png + .tex.json
# Hard colour bands only (dark-red outline / red / orange / amber / yellow / pale core). No soft gradients.
import json, math, os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'fx', 'tex')
C = dict(line='#a3170a', red='#e8401a', orange='#ff7c1c', amber='#ffad2a', yellow='#ffdb4a', pale='#fff6c8')
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
SS = 2   # supersample for clean edges

def bands(v, stops):
    out = np.zeros(v.shape + (3,))
    for e, c in reversed(stops):
        out[v < e] = rgb(c)
    return out

def down(img):
    h, w = img.shape[:2]
    return img.reshape(h // SS, SS, w // SS, SS, -1).mean(axis=(1, 3))

def save(name, img, desc, px, cols=1, rows=1, kind='loop', fps=24, extra=None, dark=True):
    img = img.copy()
    a = img[..., 3:4]
    c = np.where(a > 1e-4, img[..., :3] / np.maximum(a, 1e-4), 0)   # straight alpha
    img[..., :3] = np.clip(c, 0, 1) ** (2.2 if dark else 1)   # mesh mat:tex shows painted colours brighter (no sRGB decode): pre-darken • particles decode sRGB: keep as painted
    Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(os.path.join(ROOT, name + '.png'))
    meta = {'v': 1, 'desc': desc, 'gen': 'image', 'seed': 1, 'px': px, 'cols': cols, 'rows': rows, 'kind': kind, 'fps': fps, 'ramp': 'white', 'add': False, 'p': {}}
    if extra: meta.update(extra)
    with open(os.path.join(ROOT, name + '.tex.json'), 'w', encoding='utf-8') as f: json.dump(meta, f, ensure_ascii=False, indent=1)
    print('tex/' + name, img.shape[1], 'x', img.shape[0])

# ---------- ball: round anime fireball, flame tongues swirl round the rim, swirling bands inside (4x4 loop) ----------
PX, G = 256, 4
N = PX * SS
y, x = np.mgrid[0:N, 0:N]
a = (x + 0.5) / N * 2 - 1; b = 1 - (y + 0.5) / N * 2
r = np.hypot(a, b); th = np.arctan2(b, a)
R0 = 0.58
sheet = np.zeros((G * PX, G * PX, 4))
TONGUES = [(4, 0.24, 1, 0.0), (6, 0.13, -1, 1.3), (3, 0.1, 1, 2.1), (9, 0.06, 2, 0.7)]   # (lobes, amp, turns per loop, phase)
for f in range(G * G):
    ph = 2 * math.pi * f / (G * G)
    tw = th + 3.2 * np.clip(r - R0 * 0.8, 0, None)            # tongues bend sideways = swirl
    up = 1 + 0.35 * np.clip(np.sin(tw), -0.4, 1)        # bigger flames on top
    lob = sum(A * np.clip(np.cos(n * tw - k * ph - c), 0, None) ** 3 for n, A, k, c in TONGUES)
    R = R0 * (1 + lob * up)
    h = 1 - r / R
    inside = h > 0
    sw = 0.07 * np.sin(3 * th + 10 * r - 2 * ph) + 0.05 * np.sin(5 * th - 7 * r + 3 * ph) + 0.03 * np.sin(2 * th + 3 * ph)
    hh = h + sw * np.clip(h * 3, 0, 1)
    col = bands(hh, [(0.05, C['line']), (0.15, C['red']), (0.29, C['orange']), (0.44, C['amber']), (0.62, C['yellow']), (9, C['pale'])])
    img = down(np.dstack([col * inside[..., None], inside.astype(float)]))
    gy, gx = divmod(f, G)
    sheet[gy * PX:(gy + 1) * PX, gx * PX:(gx + 1) * PX] = img
save('fire_toon_ball', sheet, 'ไฟการ์ตูน (อุกกาบาต Pyro): ลูกไฟกลมสีแบน 6 แถบ ขอบแดงเข้ม → แดง → ส้ม → เหลืองส้ม → เหลือง → แกนเหลืองซีด • ลิ้นไฟวนรอบขอบ ลายในหมุนวน • 4×4 วน (ใช้บนแผ่นหันกล้อง mat tex)', PX, G, G, 'loop', 20)

# ---------- band: flame strip that wraps round the ball (wind_pieces models). u = along, v = across ----------
W, H = 512, 128
y, x = np.mgrid[0:H * SS, 0:W * SS]
u = (x + 0.5) / (W * SS); v = (y + 0.5) / (H * SS)
half = 0.4 * np.sin(math.pi * np.clip(u, 0, 1)) ** 0.75 * (0.75 + 0.25 * u)      # head (u=1) thicker, tail pointed
saw = ((u * 7 + 0.18 * (0.5 - v) / 0.4) % 1.0)                                  # flame tongues trailing off the outer edge (slanted)
tng = saw ** 3 * (1 - saw) ** 0.35 * 2.2
outer = half * (1 + 0.7 * tng * np.clip(u * 1.4, 0, 1))
d = 0.5 - v                                                                      # + = outer side (top of image)
k = np.where(d > 0, d / np.maximum(outer, 1e-3), -d / np.maximum(half, 1e-3))
inside = (k < 1) & (half > 0.01)
col = bands(k, [(0.16, C['pale']), (0.36, C['yellow']), (0.58, C['amber']), (0.8, C['orange']), (0.93, C['red']), (9, C['line'])])
img = down(np.dstack([col * inside[..., None], inside.astype(float)]))
save('fire_toon_band', img, 'ไฟการ์ตูน: แถบเปลวไฟพันรอบลูกไฟ กลางเหลืองซีด ขอบส้มแดง ลิ้นไฟแหลมลากตามขอบนอก หัวหนา หางแหลม — ใช้กับโมเดลวง wind_pieces', W)

# ---------- fleck: small cel flame blob that cools and breaks up over its life (particle fb, 4x4 life) ----------
PX, G = 64, 4
N = PX * SS
y, x = np.mgrid[0:N, 0:N]
a = (x + 0.5) / N * 2 - 1; b = 1 - (y + 0.5) / N * 2
r = np.hypot(a, b - 0.08 * (b > 0)); th = np.arctan2(b, a)
sheet = np.zeros((G * PX, G * PX, 4))
for f in range(G * G):
    t = f / (G * G - 1)
    R = (0.78 - 0.4 * t) * (1 + 0.28 * np.clip(np.sin(th), 0, 1) ** 4 + 0.07 * np.cos(5 * th + t * 4))   # teardrop-ish, pointed top
    h = 1 - r / R
    nz = np.sin(9 * a + 2 * th + 3) * np.sin(8 * b - th + 1) * 0.5 + 0.5
    inside = h > np.clip(t - 0.45, 0, 1) * 1.6 * nz   # edge eats in unevenly near the end = breaks up
    c = h * (1.15 - 0.9 * t)
    col = bands(c, [(0.12, C['line']), (0.32, C['red']), (0.55, C['orange']), (0.78, C['yellow']), (9, C['pale'])])
    img = down(np.dstack([col * inside[..., None], inside.astype(float)]))
    gy, gx = divmod(f, G)
    sheet[gy * PX:(gy + 1) * PX, gx * PX:(gx + 1) * PX] = img
save('fire_toon_fleck', sheet, 'ไฟการ์ตูน: เปลวไฟเม็ดเล็กสีแบน ร้อนเหลือง → ส้ม → แดง แล้วแตกเป็นชิ้นหาย (ตามอายุเม็ด) — อนุภาคดูดเข้าลูกไฟ / เศษไฟ', PX, G, G, 'life', 24, dark=False)
