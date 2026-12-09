# Thick rolling red fire puff for the Pyro fire breath (user 2026-12-09: right click = big ninja-style fire release from the mouth,
#  look 1 "ไฟม้วนก้อนหนา" = thick rolling fire clouds, red, bright core). Same red palette as tools/fire-red-tex.py.
#   python tools/fire-breath-tex.py  -> assets/fx/tex/fire_red_puff.png + .tex.json
# 4x4 frames over the particle's life: hot billowing cloud (yellow-white core) -> red -> crimson edges eat in -> dark smoky red, fades.
import json, math, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, '..', 'assets', 'fx', 'tex')
C = dict(dark='#3c0303', crim='#7a0806', red='#e8201a', red2='#ff4a2a', hot='#ffd040', core='#fff0a0', smoke='#2a0c08')
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
SS = 2
PX, G = 128, 4

def ramp(v, stops):
    out = np.zeros(v.shape + (3,))
    ps = [p for p, _ in stops]; cs = [rgb(c) for _, c in stops]
    for ch in range(3):
        out[..., ch] = np.interp(v, ps, [c[ch] for c in cs])
    return out

def sstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

N = PX * SS
y, x = np.mgrid[0:N, 0:N]
a = (x + 0.5) / N * 2 - 1
b = 1 - (y + 0.5) / N * 2
a = a * 0.8; b = b * 0.8   # fill more of the frame
rs = np.random.RandomState(7)
K = 11
ang = rs.uniform(0, 2 * math.pi, K); rad = rs.uniform(0.12, 0.5, K)
bx = np.cos(ang) * rad; by = np.sin(ang) * rad * 0.9 + 0.04
br = rs.uniform(0.2, 0.32, K)
br[0] = 0.36; bx[0] = 0; by[0] = 0   # big centre lump

sheet = np.zeros((G * PX, G * PX, 4))
for f in range(G * G):
    t = f / (G * G - 1)
    # domain warp: curly billowing edges that roll as the puff ages
    wa = a + 0.07 * np.sin(6.5 * b + 5 * t + 0.6) + 0.04 * np.sin(13 * b - 3 * a + 9 * t)
    wb = b + 0.07 * np.sin(6.0 * a - 4 * t + 1.7) + 0.04 * np.sin(12 * a + 2 * b - 7 * t)
    grow = 0.9 + 0.22 * t
    F = np.zeros_like(a); M = np.zeros_like(a)
    for i in range(K):
        px_ = bx[i] * grow; py_ = by[i] * grow + 0.06 * t   # lumps spread out and drift up a little
        e = np.exp(-((wa - px_) ** 2 + (wb - py_) ** 2) / (br[i] * grow) ** 2); F += e; M = np.maximum(M, e)
    lump = M / np.maximum(F, 1e-4)   # 1 = middle of a lump, lower = crease between lumps
    F /= 2.0
    thr = 0.24 + 0.2 * t ** 1.4
    ero = 0.5 + 0.5 * np.sin(17 * a + 3 * b + 2) * np.sin(15 * b - 2 * a + 1)   # uneven erosion near the end
    thr = thr + 0.25 * sstep(0.55, 1.0, t) * ero
    h = np.clip((F - thr) / np.maximum(1e-3, 1.0 - thr), 0, 1)
    inside = F > thr
    heat = h ** 0.8 * (1.0 - 0.9 * t) * (0.7 + 0.38 * lump)   # creases between lumps stay darker = rolling layers
    streak = 0.5 + 0.5 * np.sin(22 * (wa * 0.6 + wb) + 4 * np.sin(5 * wa) + 6 * t)   # faint brush streaks across the puff
    heat = heat * (0.94 + 0.06 * streak)
    col = ramp(heat, [(0, C['crim']), (0.12, C['red']), (0.4, C['red2']), (0.72, C['hot']), (0.96, C['core'])])   # thin dark rim only (less 'popcorn')
    sm = sstep(0.45, 1.0, t)[..., None] if np.ndim(t) else sstep(0.45, 1.0, t)
    col = col * (1 - 0.65 * sm) + rgb(C['smoke']) * 0.65 * sm   # cools to smoky dark red
    edge = sstep(0.0, 0.06, F - thr)
    alpha = edge * inside * (1 - sstep(0.7, 1.0, t) * 0.9)
    img = np.dstack([col * alpha[..., None], alpha])
    img = img.reshape(PX, SS, PX, SS, 4).mean(axis=(1, 3))
    gy, gx = divmod(f, G)
    sheet[gy * PX:(gy + 1) * PX, gx * PX:(gx + 1) * PX] = img

a_ = sheet[..., 3:4]
c_ = np.where(a_ > 1e-4, sheet[..., :3] / np.maximum(a_, 1e-4), 0)   # straight alpha • particle fb: keep painted colours (no pre-darken)
sheet[..., :3] = np.clip(c_, 0, 1)
Image.fromarray((np.clip(sheet, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(os.path.join(TEX, 'fire_red_puff.png'))
meta = {'v': 1, 'desc': 'ไฟม้วนก้อนหนาสีแดง (พ่นไฟ Pyro แบบ 1): ก้อนไฟพองเป็นปุย แกนเหลืองขาว ตัวแดง ขอบแดงเข้ม ลายพู่กันพาดผ่าน แล้วเย็นลงเป็นแดงเข้มอมควัน ขอบกร่อนหาย (ตามอายุเม็ด 4×4) — อนุภาค fb',
        'gen': 'image', 'seed': 7, 'px': PX, 'cols': G, 'rows': G, 'kind': 'life', 'fps': 24, 'ramp': 'white', 'add': False, 'p': {}}
with open(os.path.join(TEX, 'fire_red_puff.tex.json'), 'w', encoding='utf-8') as fh: json.dump(meta, fh, ensure_ascii=False, indent=1)
print('tex/fire_red_puff', sheet.shape[1], 'x', sheet.shape[0])
