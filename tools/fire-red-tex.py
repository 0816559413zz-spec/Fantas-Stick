# Red brush-stroke fire for the Pyro fan kit (user 2026-12-08: fire tornado reference = brush flame RIBBONS twisting in a
#  spiral, very bright yellow-white core, dark edges/streaks, spark streak lines, swirl ring on the ground — "but RED").
#   python tools/fire-red-tex.py
#     -> assets/fx/tex/fire_red_ribbon|fire_red_core|fire_red_wisp .png + .tex.json
#     -> assets/fx/mesh/fire_fan_funnel|fire_fan_core|fire_fan_ribbons|fire_fan_swirl|fire_amp_twist|fire_amp_ring .mesh.json (poly ribbons with their own uv)
# Colours: red #ff4a2a / #e8201a, crimson edges #7a0806, hot core #fff0a0 -> #ffd040 only in the very centre.
import json, math, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, '..', 'assets', 'fx', 'tex')
MESH = os.path.join(HERE, '..', 'assets', 'fx', 'mesh')
C = dict(dark='#3c0303', crim='#7a0806', red='#e8201a', red2='#ff4a2a', hot='#ffd040', core='#fff0a0')
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
SS = 2
TAU = 2 * math.pi

def ramp(v, stops):
    """smooth-ish colour ramp: stops = [(pos, hex)...] ascending"""
    out = np.zeros(v.shape + (3,))
    ps = [p for p, _ in stops]; cs = [rgb(c) for _, c in stops]
    for ch in range(3):
        out[..., ch] = np.interp(v, ps, [c[ch] for c in cs])
    return out

def down(img):
    h, w = img.shape[:2]
    return img.reshape(h // SS, SS, w // SS, SS, -1).mean(axis=(1, 3))

def save(name, img, desc, px, cols=1, rows=1, kind='loop', fps=24, extra=None, dark=True, add=False):
    img = img.copy()
    a = img[..., 3:4]
    c = np.where(a > 1e-4, img[..., :3] / np.maximum(a, 1e-4), 0)   # straight alpha
    img[..., :3] = np.clip(c, 0, 1) ** (2.2 if dark else 1)   # mesh mat:tex: pre-darken (no sRGB decode) • particle fb: keep as painted
    Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(os.path.join(TEX, name + '.png'))
    meta = {'v': 1, 'desc': desc, 'gen': 'image', 'seed': 1, 'px': px, 'cols': cols, 'rows': rows, 'kind': kind, 'fps': fps, 'ramp': 'white', 'add': add, 'p': {}}
    if extra: meta.update(extra)
    with open(os.path.join(TEX, name + '.tex.json'), 'w', encoding='utf-8') as f: json.dump(meta, f, ensure_ascii=False, indent=1)
    print('tex/' + name, img.shape[1], 'x', img.shape[0])

def pnoise(u, v, ku, kv, seed, n=6):
    """periodic-in-u noise (sum of sines with integer u frequencies)"""
    rs = np.random.RandomState(seed); s = 0
    for i in range(n):
        a = int(rs.randint(ku[0], ku[1] + 1)); b = rs.uniform(*kv); p = rs.uniform(0, TAU); q = rs.uniform(0, TAU)
        s = s + np.sin(TAU * a * u + b * v * TAU + p + 0.8 * np.sin(TAU * int(rs.randint(1, 4)) * u + q))
    return s / n

def wrapd(u, u0):
    """signed periodic distance u - u0 in [-0.5, 0.5)"""
    return (u - u0 + 0.5) % 1.0 - 0.5

# ---------- ribbon: horizontal brush flame band (u = along, tileable • v = across) ----------
W, H = 512, 128
y, x = np.mgrid[0:H * SS, 0:W * SS]
u = (x + 0.5) / (W * SS); v = (y + 0.5) / (H * SS)
cen = 0.47 + 0.04 * np.sin(TAU * 2 * u) + 0.02 * np.sin(TAU * 5 * u + 1.3)         # wavy spine
hw = 0.36 + 0.04 * np.sin(TAU * 3 * u + 0.5) + 0.02 * np.sin(TAU * 7 * u + 2.0)      # half width
fib = 0.5 + 0.5 * pnoise(u, v, (1, 4), (10, 30), 3, 9)                                   # brush fibres along u (soft shading only)
fib2 = 0.5 + 0.5 * pnoise(u, v, (2, 7), (34, 70), 11, 7)
d = (v - cen) / hw                                                                       # -1 .. 1 across
ad = np.abs(d)
rag = 0.5 + 0.5 * pnoise(u, v, (5, 16), (0, 2), 21, 7)                                   # ragged brush ends on the edges
edge = 1.0 - 0.22 * rag * (0.7 + 0.5 * fib2)
saw = ((u * 5 + 1.1 * np.clip(d, 0, None)) % 1.0)                                         # flame licks trailing off the lower edge
lick = (d > 0) & (ad < 1.0 + 0.3 * saw ** 2.2 * (1 - saw) ** 0.4 * 2.6) & (fib > 0.3)
hair = (ad > 0.82) & (fib2 < 0.2)                                                       # gaps between brush hairs at the very edge
inside = ((ad < edge) | lick) & ~hair
heat = (1 - np.clip(ad, 0, 1.8) ** 1.5) * (0.85 + 0.25 * fib)
col = ramp(np.clip(heat, -0.8, 1), [(-0.8, C['dark']), (0.0, C['crim']), (0.18, '#b8120c'), (0.4, C['red']), (0.7, '#f43420'), (1, C['red2'])])
# hot core line: ~2x wider, soft falloff into #ff4a2a
cw = 0.085 + 0.045 * (0.5 + 0.5 * np.sin(TAU * 3 * u + 0.7))
core = np.exp(-((v - cen) / cw) ** 2) * (0.75 + 0.25 * fib)
col = col * (1 - core[..., None]) + ramp(core, [(0, C['red2']), (0.6, '#ff6230'), (0.86, C['hot']), (1, C['core'])]) * core[..., None]
# 4 irregular dark brush streaks: tapered, wavy, different lengths/widths, kept off the hot core
dk = np.zeros_like(u)
for (u0, ln, vb, amp, wd, ph) in [(0.08, 0.42, 0.62, 0.05, 0.05, 0.3), (0.55, 0.30, 0.30, 0.04, 0.035, 1.7),
                                  (0.36, 0.22, 0.74, 0.03, 0.03, 2.9), (0.82, 0.34, 0.24, 0.05, 0.045, 4.1)]:
    s = wrapd(u, u0 + ln / 2) / (ln / 2)                                                  # -1 .. 1 along the streak
    on = np.abs(s) < 1
    taper = np.clip(1 - np.abs(s), 0, 1) ** 0.6 * (0.55 + 0.45 * (s + 1) / 2)
    vc = cen + (vb - 0.47) * (hw / 0.36) + amp * np.sin(TAU * 3 * u + ph) + 0.015 * np.sin(TAU * 11 * u + ph * 2)
    m = np.exp(-((v - vc) / (wd * taper + 1e-4)) ** 2) * on * (0.6 + 0.4 * fib2)
    dk = np.maximum(dk, m)
dk = dk * (1 - np.clip(core * 1.6, 0, 1))
col = col * (1 - 0.8 * dk[..., None]) + (rgb(C['crim']) * 0.6 + rgb(C['dark']) * 0.4) * 0.8 * dk[..., None]
lite = (fib > 0.82) & (ad < 0.55) & (core < 0.35)                                       # a few pale brush highlights
col[lite] = col[lite] * 0.7 + rgb('#ff7a62') * 0.3
rimk = np.clip((ad - 0.86) / 0.12, 0, 1)[..., None] * (~lick)[..., None]                # deep crimson rim: outer ~12% only
col = col * (1 - 0.75 * rimk) + rgb(C['crim']) * 0.75 * rimk
lk = lick & (ad >= 0.95)
col[lk] = rgb(C['crim']) * 0.55 + rgb(C['red']) * 0.45 * fib[lk][:, None]
alpha = inside.astype(float)
img = down(np.dstack([col * alpha[..., None], alpha]))
save('fire_red_ribbon', img, 'ไฟแดงพู่กัน (ชุดคลื่นไฟ Pyro): แถบเปลวไฟแนวนอน แกนเหลืองขาวกลางนุ่มๆ ตัวแดง ขอบแดงเข้มขาดแบบพู่กัน + รอยพู่กันเข้ม 4 เส้นไม่สม่ำเสมอ ต่อกันได้ตามแนว u (uvScroll ให้ไหล) — ใช้บนโมเดลริบบิ้น mat tex (ทึบ)', W)

# ---------- core: additive hot flame band (yellow-white centre -> red glow), tileable along u ----------
W2, H2 = 512, 64
y, x = np.mgrid[0:H2 * SS, 0:W2 * SS]
u = (x + 0.5) / (W2 * SS); v = (y + 0.5) / (H2 * SS)
cen = 0.5 + 0.05 * np.sin(TAU * 2 * u + 0.4) + 0.025 * np.sin(TAU * 7 * u + 2.1)
fb = 0.5 + 0.5 * pnoise(u, v, (1, 5), (6, 22), 7, 9)
dd = (v - cen) / (0.4 + 0.05 * np.sin(TAU * 3 * u))
prof = np.exp(-dd ** 2 * 1.6) * (0.6 + 0.55 * fb)                                        # soft band, streaky brightness
prof *= np.clip(1.15 - np.abs(dd) * 0.7, 0, 1)
hotl = np.exp(-(dd / 0.22) ** 2) * (0.7 + 0.3 * fb)                                       # narrow hot line
col = ramp(np.clip(prof, 0, 1), [(0, C['crim']), (0.25, C['red']), (0.6, C['red2']), (1, '#ff7038')])
col = col * (1 - hotl[..., None]) + ramp(hotl, [(0, C['red2']), (0.5, C['hot']), (1, C['core'])]) * hotl[..., None]
alpha = np.clip(np.maximum(prof * 0.85, hotl), 0, 1)
img = down(np.dstack([col * alpha[..., None], alpha]))
save('fire_red_core', img, 'แกนไฟร้อน (ชุดคลื่นไฟ Pyro): แถบเรืองแสงบวก เส้นกลางเหลืองขาว ไล่เป็นแดง ลายพู่กันตามยาว ต่อกันได้ตามแนว u — ใช้บนโมเดล mat tex ชั้นแกนร้อน/เรืองใต้ริบบิ้น', W2, add=True)

# ---------- wisp: red brush flame flick for particles (4x4 over the particle's life) ----------
PX, G = 64, 4
N = PX * SS
y, x = np.mgrid[0:N, 0:N]
a = (x + 0.5) / N * 2 - 1; b = 1 - (y + 0.5) / N * 2
sheet = np.zeros((G * PX, G * PX, 4))
for f in range(G * G):
    t = f / (G * G - 1)
    s = (b + 0.85) / 1.75                                         # 0 bottom (head) -> 1 top (tail)
    spine = 0.22 * np.sin(s * 2.6 + 0.4) - 0.1 + 0.08 * t * np.sin(s * 5)   # curved flick
    wdt = 0.36 * np.clip(1 - s, 0, 1) ** 0.55 * np.clip(s * 5, 0, 1) ** 0.5 * (1 - 0.35 * t)
    dd = (a - spine) / np.maximum(wdt, 1e-3)
    fibw = 0.5 + 0.5 * np.sin(a * 23 + b * 6 + 2) * np.sin(a * 11 - b * 3 + 1)
    inside = (np.abs(dd) < 1 - 0.25 * fibw) & (s > 0) & (s < 1)
    inside &= ~((fibw > 0.62 + 0.38 * (1 - t)) & (s > 0.35 - 0.3 * t))     # breaks up from the tail as it ages
    heat = np.clip(1 - np.abs(dd), 0, 1) ** 0.7 * np.clip(1 - 1.5 * s, 0, 1) * (1.05 - 0.95 * t) + 0.06 * fibw
    col = ramp(np.clip(heat, 0, 1), [(0, C['crim']), (0.12, C['red']), (0.55, C['red2']), (0.84, C['hot']), (1, C['core'])])   # hot only at the head tip
    col[np.abs(dd) > 0.78] = col[np.abs(dd) > 0.78] * 0.3 + rgb(C['crim']) * 0.7
    img = down(np.dstack([col * inside[..., None], inside.astype(float)]))
    gy, gx = divmod(f, G)
    sheet[gy * PX:(gy + 1) * PX, gx * PX:(gx + 1) * PX] = img
save('fire_red_wisp', sheet, 'ไฟแดงพู่กัน: เปลวไฟสะบัดโค้งแบบพู่กัน หัวเหลืองแค่ปลาย ตัวแดง ขอบแดงเข้ม แล้วเย็นลงแตกหายจากปลาย (ตามอายุเม็ด) — อนุภาค fb', PX, G, G, 'life', 24, extra={'rot': 0.6}, dark=False)

# ---------- poly ribbon models ----------
def ribbon(pts, wv, wid, u_per_m=0.45, v0=0.0, v1=1.0):
    """pts: centre points (n,3) • wv: width direction per point (n,3, unit) • wid: width per point (n). Returns v, f, uv"""
    pts = np.asarray(pts, float); wv = np.asarray(wv, float); wid = np.asarray(wid, float)
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    V, UV, F = [], [], []
    for i in range(len(pts)):
        for side, vv in ((-0.5, v0), (0.5, v1)):
            V.append([round(float(c), 4) for c in pts[i] + wv[i] * wid[i] * side])
            UV.append([round(float(seg[i] * u_per_m), 4), vv])
    for i in range(len(pts) - 1):
        a0, a1, b0, b1 = 2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 3
        F.append([a0, b0, b1, a1])
    return V, F, UV

def unit(v):
    v = np.asarray(v, float); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

def taper2(t, peak=0.6, p=0.7):
    """0 at both ends, 1 at t = peak"""
    t = np.clip(t, 0, 1); k = math.log(0.5) / math.log(peak)
    return np.sin(math.pi * t ** k) ** p

def arc_ribbon(r0, r1, th0, th1, y0, n=40, turns=1.5, phase=0.0, helix=0.25, W=0.7, yrise=0.0):
    """twisting ribbon along an arc in front (theta 0 = forward +z, + = right); cross-section rotates about the tangent"""
    t = np.linspace(0, 1, n)
    th = th0 + (th1 - th0) * t
    R = r0 + (r1 - r0) * t
    radial = np.stack([np.sin(th), 0 * th, np.cos(th)], -1)
    up = np.tile([0.0, 1.0, 0.0], (n, 1))
    ph = phase + TAU * turns * t
    c = radial * R[:, None] + up * (y0 + yrise * t)[:, None]
    c = c + (np.cos(ph)[:, None] * radial + np.sin(ph)[:, None] * up) * helix * np.sin(math.pi * t)[:, None] ** 0.5
    wv = unit(np.cos(ph + math.pi / 2)[:, None] * radial + np.sin(ph + math.pi / 2)[:, None] * up)
    wid = W * taper2(t, 0.62, 0.6)                    # pointed both ends, fat towards the head (right)
    return ribbon(c, wv, np.maximum(wid, 0.01))

def flat_spiral(r0, r1, th0, th1, n=40, W=0.5, y=0.0):
    t = np.linspace(0, 1, n)
    th = th0 + (th1 - th0) * t ** 0.9; R = r0 + (r1 - r0) * t
    c = np.stack([np.sin(th) * R, 0 * t + y, np.cos(th) * R], -1)
    tan = unit(np.gradient(c, axis=0)); wv = unit(np.cross(tan, [0, 1, 0]))
    wid = W * taper2(t, 0.6, 0.6)
    return ribbon(c, wv, np.maximum(wid, 0.01))

def helix_up(R0, R1, h0, h1, turns, phase, n=44, W=0.42, twist=1.0, wob=0.06, wph=0.0):
    t = np.linspace(0, 1, n)
    al = phase + TAU * turns * t
    R = (R0 + (R1 - R0) * t ** 1.4) * (1 + wob * np.sin(3 * al + wph))     # flares out at the top + wobble
    c = np.stack([np.sin(al) * R, h0 + (h1 - h0) * t, np.cos(al) * R], -1)
    tan = unit(np.gradient(c, axis=0)); rad = unit(np.stack([np.sin(al), 0 * t, np.cos(al)], -1))
    side = unit(np.cross(tan, rad))                     # roughly up, perpendicular to path
    tw = TAU * twist * t
    wv = unit(np.cos(tw)[:, None] * side + np.sin(tw)[:, None] * rad * 0.6)
    wid = W * taper2(t, 0.45, 0.7)
    return ribbon(c, wv, np.maximum(wid, 0.01))

def funnel(z0, z1, k, nrib, turns, R0=0.18, R1=1.0, W0=0.12, W1=0.7, n=44, fin=0.35):
    """one ribbon of a flame funnel lying along +z (a fire tornado on its side): one long brush stroke on a widening cone"""
    t = np.linspace(0, 1, n)
    ph = TAU * k / nrib + TAU * turns * t
    R = R0 + (R1 - R0) * t ** 1.1
    rad = np.stack([np.cos(ph), np.sin(ph), 0 * t], -1)
    c = np.stack([0 * t, 0 * t, z0 + (z1 - z0) * t], -1) + rad * R[:, None]
    tan = unit(np.gradient(c, axis=0))
    surf = unit(np.cross(tan, rad))                       # on the cone, across the path
    wv = unit(rad * fin + surf * (1 - fin * 0.5))         # mostly lying on the cone, a little fin
    wid = (W0 + (W1 - W0) * t) * taper2(t, 0.72, 0.6)
    return ribbon(c, wv, np.maximum(wid, 0.01))

def core_strip(z0, z1, ang, W0, W1, twist=0.25, n=30):
    """flat strip through the funnel axis (several at different angles = soft glowing body seen from any side)"""
    t = np.linspace(0, 1, n)
    a = ang + TAU * twist * t
    c = np.stack([0 * t, 0 * t, z0 + (z1 - z0) * t], -1)
    wv = np.stack([np.cos(a), np.sin(a), 0 * t], -1)
    wid = (W0 + (W1 - W0) * t ** 0.8) * np.clip(t * 8, 0, 1) ** 0.6 * np.clip((1 - t) * 4, 0, 1) ** 0.7
    return ribbon(c, wv, np.maximum(wid, 0.01), u_per_m=0.35)

def save_mesh(name, desc, parts, tags):
    out = {'v': 1, 'desc': desc, 'mat': 'energy', 'pal': 'fire', 'tags': tags, 'parts': []}
    for pid, (V, F, UV) in parts:
        out['parts'].append({'id': pid, 'k': 'poly', 'flat': False, 'v': V, 'f': F, 'uv': UV})
    with open(os.path.join(MESH, name + '.mesh.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print('mesh/' + name, sum(len(p[1][0]) for p in parts), 'verts')

D = math.radians
save_mesh('fire_fan_ribbons', 'คลื่นไฟพัด Pyro: ริบบิ้นไฟกว้างบิดเกลียว 3 เส้นโค้งตามพัดด้านหน้า (±38°, รัศมี 2.3–6 ม.) ปลายแหลมทั้งสองข้าง — ใช้กับ tex/fire_red_ribbon', [
    ('r1', arc_ribbon(2.3, 3.1, D(-38), D(36), 0.55, turns=0.7, phase=0.6, helix=0.18, W=1.2)),
    ('r2', arc_ribbon(3.6, 4.6, D(-36), D(38), 0.7, turns=0.9, phase=2.2, helix=0.22, W=1.45)),
    ('r3', arc_ribbon(5.0, 6.0, D(-38), D(38), 0.45, turns=0.8, phase=0.9, helix=0.2, W=1.3)),
], ['fire', 'pyro', 'wave'])
save_mesh('fire_fan_funnel', 'คลื่นไฟพัด Pyro: กรวยพายุไฟนอนชี้ไปหน้า (+z) ริบบิ้นพู่กันกว้าง 2 เส้นเกลียวรอบแกน ~1.2 รอบ 1.1→6.2 ม. ปากกรวยกว้างขึ้น 0.2→1 ม. ปลายเรียวทั้งสองข้าง — ใช้กับ tex/fire_red_ribbon', [
    ('f%d' % k, funnel(1.1, 6.2, k, 2, 1.2, W0=0.3, W1=1.75)) for k in range(2)
], ['fire', 'pyro', 'wave'])
save_mesh('fire_fan_core', 'คลื่นไฟพัด Pyro: แกนร้อนในกรวยพายุไฟนอน (+z) แผ่น 3 แผ่นไขว้ผ่านแกน 1.6→6 ม. กว้างขึ้นไปทางปาก — ใช้กับ tex/fire_red_core (เรืองบวก)', [
    ('c%d' % i, core_strip(1.6, 6.0, i * math.pi / 3, 0.12, 1.0)) for i in range(3)
], ['fire', 'pyro', 'wave'])
save_mesh('fire_fan_swirl', 'คลื่นไฟพัด Pyro: ลายวนบนพื้นในพัด ±36° (1.5–6.4 ม.) = โค้งไฟ 4 วงซ้อน + 2 แขนม้วน สมมาตรซ้ายขวา — ใช้กับ tex/fire_red_ribbon หรือ fire_red_core', [
    ('a1', flat_spiral(1.5, 2.3, D(-34), D(34), W=0.8)),
    ('a2', flat_spiral(2.9, 3.7, D(-36), D(34), W=1.0)),
    ('a3', flat_spiral(4.2, 5.1, D(-34), D(36), W=1.1)),
    ('a4', flat_spiral(5.7, 6.4, D(-36), D(36), n=48, W=1.0)),
    ('c1', flat_spiral(1.6, 4.4, D(-30), D(6), n=28, W=0.7)),
    ('c2', flat_spiral(2.4, 5.6, D(-4), D(32), n=28, W=0.7)),
], ['fire', 'pyro', 'ground'])
save_mesh('fire_amp_twist', 'ไฟเผาขยาย Pyro: ริบบิ้นไฟ 5 เส้นเกลียวขึ้นรอบตัว เว้นระยะเท่ากัน (รัศมี 0.6 ที่เท้า → 0.9 ที่ 2.2 ม., ปลายเรียว) = พายุไฟเล็ก — ใช้กับ tex/fire_red_ribbon', [
    ('h%d' % i, helix_up(R0, R1, h0, h1, tn, TAU * i / 5, W=w, twist=tw, wob=0.07, wph=i * 1.3)) for i, (R0, R1, h0, h1, tn, w, tw) in enumerate([
        (0.6, 0.9, 0.0, 2.15, 1.0, 0.36, 0.8), (0.62, 0.88, 0.18, 2.2, 0.9, 0.3, -0.6), (0.58, 0.92, 0.32, 2.1, 1.1, 0.28, 1.0),
        (0.64, 0.86, 0.08, 1.95, 0.95, 0.32, 0.5), (0.6, 0.9, 0.24, 2.2, 1.05, 0.26, -0.9)])
], ['fire', 'pyro', 'aura'])
save_mesh('fire_amp_ring', 'ไฟเผาขยาย Pyro: วงวนบนพื้น 4 แขน (0.3–1.1 ม.) — ใช้กับ tex/fire_red_ribbon', [
    ('g%d' % i, flat_spiral(0.35, 1.1, TAU * i / 4, TAU * i / 4 + D(150), n=28, W=0.28)) for i in range(4)
], ['fire', 'pyro', 'ground'])
