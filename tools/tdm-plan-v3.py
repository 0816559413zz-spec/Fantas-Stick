# TDM maps round 3 — top-down PLAN pictures for review (design only, the game does not read these).
# User 2026-12-11: only Highkeep keeps a second floor; every floor must have real play spaces
# (cover, height steps, balconies, named zones), not empty slabs. Run: python tools/tdm-plan-v3.py
import math, os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), '..', 'designs', 'tdm-maps-v3')
os.makedirs(OUT, exist_ok=True)
PX = 6  # pixels per metre
FT = 'C:/Windows/Fonts/LeelawUI.ttf'
FB = 'C:/Windows/Fonts/leelawdb.ttf'
f_s, f_m, f_b, f_t = ImageFont.truetype(FT, 13), ImageFont.truetype(FT, 15), ImageFont.truetype(FB, 16), ImageFont.truetype(FB, 24)

COL = dict(ground='#ece2cc', step='#dccaa0', raised='#c9a76a', pit='#a8977a', water='#79b8dc', ford='#a9d4ea',
           bld='#6e5e4e', wall='#33302c', low='#8c7b62', pillar='#4b4540', balc='#b98a4a', bridge='#a47a48',
           arcade='#cdb58a', hall='#e6d6b6', void='#efe9dc', upper='#c27f3a', upper2='#8f4f1f', dune='#e3cf9e', grass='#b9c98e')
LEG = [('ground', 'พื้นปกติ (0 ม.)'), ('step', 'ยกต่ำ +1.2 ม. (เดินขึ้น/กระโดด)'), ('raised', 'ยกสูง +2.4 ม. (เกาะขอบ/บันได)'),
       ('balc', 'ระเบียง +3.5 ม. (บันได/กระโดด 2 ที)'), ('pit', 'หลุม −3 ม. (ลาด/บันได)'), ('water', 'น้ำ (เดินช้า)'),
       ('bld', 'ตึก (เข้าไม่ได้)'), ('wall', 'กำแพงสูง (บังทั้งตัว)'), ('low', 'ที่กำบังเตี้ย 1.2 ม. (ยิงข้ามได้)'),
       ('arcade', 'ทางเดินมีหลังคา'), ('bridge', 'สะพาน')]


def sym(items, W, H):
    """Point symmetry (180°): every item in the list also appears rotated around the centre."""
    out = []
    for it in items:
        out.append(it)
        k = it[0]
        if it[-1] == 'C' if isinstance(it[-1], str) else False:   # centre item: draw once
            continue
        if k in ('r', 'u'):
            _, x, y, w, h, kind, *rest = it
            out.append((k, W - x - w, H - y - h, w, h, kind, *rest))
        elif k in ('c', 'hp', 'HP', 'jp', 'st', 'txt', 'dr'):
            _, x, y, *rest = it
            if k == 'txt' and x == W / 2:   # label on the centre line: once
                continue
            if k == 'st':   # stairs: direction rotates 180°
                rest = [rest[0] + 180] + rest[1:]
            out.append((k, W - x, H - y, *rest))
    return out


def draw_plan(name, title, sub, W, H, items, lanes, notes, upper=None, fname=None):
    M = 40
    panels = [items] if upper is None else [items, upper]
    pw = W * PX
    LW = 330
    img = Image.new('RGB', (M * 2 + pw * len(panels) + (len(panels) - 1) * 30 + LW, M * 2 + H * PX + 70 + 22 * len(notes)), '#f7f3ea')
    d = ImageDraw.Draw(img)
    d.text((M, 8), title, fill='#222', font=f_t)
    d.text((M + d.textlength(title, font=f_t) + 14, 16), sub, fill='#555', font=f_m)
    for pi, its in enumerate(panels):
        ox, oy = M + pi * (pw + 30), M + 10
        X = lambda v: ox + v * PX
        Y = lambda v: oy + v * PX
        base = COL['ground'] if pi == 0 else '#e9e4da'
        d.rectangle([X(0), Y(0), X(W), Y(H)], fill=base, outline='#333', width=2)
        if pi == 1:   # faded ground-floor footprint under the upper floor
            for it in items:
                if it[0] == 'r' and it[5] in ('bld', 'wall'):
                    _, x, y, w, h, kind, *_ = it
                    d.rectangle([X(x), Y(y), X(x + w), Y(y + h)], fill='#d6d0c4')
        for gx in range(0, W + 1, 10):
            d.line([X(gx), Y(0), X(gx), Y(H)], fill='#00000014' if False else '#e0d6c0', width=1)
        for gy in range(0, H + 1, 10):
            d.line([X(0), Y(gy), X(W), Y(gy)], fill='#e0d6c0', width=1)
        d.rectangle([X(0), Y(0), X(W), Y(H)], outline='#333', width=2)
        order = ['dune', 'grass', 'step', 'raised', 'pit', 'water', 'ford', 'arcade', 'bridge', 'balc', 'upper', 'bld', 'hall', 'void', 'upper2', 'low', 'wall']
        rects = sorted([it for it in its if it[0] in ('r', 'u')], key=lambda it: order.index(it[5]) if it[5] in order else 0)
        for it in rects:
            _, x, y, w, h, kind, *rest = it
            lab = rest[0] if rest and isinstance(rest[0], str) and rest[0] != 'C' else None
            d.rectangle([X(x), Y(y), X(x + w), Y(y + h)], fill=COL[kind], outline='#00000055' if kind not in ('water', 'ford') else None)
            if kind == 'arcade':
                for px in range(int(x) + 2, int(x + w), 5):
                    d.ellipse([X(px) - 3, Y(y) - 3 + 4, X(px) + 3, Y(y) + 3 + 4], fill=COL['pillar'])
                    d.ellipse([X(px) - 3, Y(y + h) - 3 - 4, X(px) + 3, Y(y + h) + 3 - 4], fill=COL['pillar'])
            if kind == 'balc':
                for k in range(int(w * PX // 8)):
                    d.line([X(x) + k * 8, Y(y), X(x) + k * 8 + 6, Y(y + h)], fill='#8a6030', width=1)
            if lab:
                tw = d.textlength(lab, font=f_s)
                tc = '#fff' if kind in ('bld', 'wall', 'upper2', 'bridge', 'upper') else '#3a2f22'
                d.text((X(x + w / 2) - tw / 2, Y(y + h / 2) - 8), lab, fill=tc, font=f_s)
        for it in its:
            k = it[0]
            if k == 'c':
                _, x, y, r, *rest = it
                d.ellipse([X(x - r), Y(y - r), X(x + r), Y(y + r)], fill=COL['pillar'])
            elif k in ('hp', 'HP'):
                _, x, y, *rest = it
                s = 10 if k == 'HP' else 7
                d.rectangle([X(x) - s, Y(y) - s, X(x) + s, Y(y) + s], fill='#e2453c', outline='#fff', width=2)
                d.rectangle([X(x) - s + 3, Y(y) - 2, X(x) + s - 3, Y(y) + 2], fill='#fff')
                d.rectangle([X(x) - 2, Y(y) - s + 3, X(x) + 2, Y(y) + s - 3], fill='#fff')
            elif k == 'jp':
                _, x, y, *rest = it
                d.ellipse([X(x) - 8, Y(y) - 8, X(x) + 8, Y(y) + 8], fill='#7fe0ff', outline='#1d7fa8', width=2)
                d.text((X(x) - 4, Y(y) - 10), '↑', fill='#0b4d68', font=f_b)
            elif k == 'dr':
                _, x, y, r, *rest = it
                for a in range(0, 360, 30):
                    d.arc([X(x - r), Y(y - r), X(x + r), Y(y + r)], a, a + 15, fill='#7a3d12', width=2)
            elif k == 'st':
                _, x, y, ang, ln, *rest = it
                a = math.radians(ang)
                x2, y2 = x + math.cos(a) * ln, y + math.sin(a) * ln
                nx, ny = -math.sin(a), math.cos(a)
                for t in range(0, int(ln) + 1, 1):
                    cx, cy = x + math.cos(a) * t, y + math.sin(a) * t
                    d.line([X(cx + nx * 2), Y(cy + ny * 2), X(cx - nx * 2), Y(cy - ny * 2)], fill='#5a4632', width=2)
                d.line([X(x), Y(y), X(x2), Y(y2)], fill='#2b2118', width=2)
                hx, hy = X(x2), Y(y2)
                d.polygon([(hx + math.cos(a) * 9, hy + math.sin(a) * 9), (hx + nx * 6, hy + ny * 6), (hx - nx * 6, hy - ny * 6)], fill='#2b2118')
            elif k == 'txt':
                _, x, y, s, *rest = it
                fnt = f_b if rest and rest[0] == 'b' else f_s
                tw = d.textlength(s, font=fnt)
                d.rectangle([X(x) - tw / 2 - 3, Y(y) - 9, X(x) + tw / 2 + 3, Y(y) + 10], fill='#ffffffcc')
                d.text((X(x) - tw / 2, Y(y) - 9), s, fill='#1d1a16', font=fnt)
        if pi == 0:
            for (team, col, x0) in (('แดง', '#d9453b', 0), ('น้ำเงิน', '#3a6fd9', W - 14)):
                d.rectangle([X(x0), Y(H / 2 - 10), X(x0 + 14), Y(H / 2 + 10)], outline=col, width=4)
                d.text((X(x0 + 7) - d.textlength('เกิด ' + team, font=f_b) / 2, Y(H / 2) - 10), 'เกิด ' + team, fill=col, font=f_b)
            for ln, col in lanes:
                pts = [(X(a), Y(b)) for a, b in ln]
                for i in range(len(pts) - 1):
                    (x1, y1), (x2, y2) = pts[i], pts[i + 1]
                    L = math.hypot(x2 - x1, y2 - y1)
                    for s in range(0, int(L), 14):
                        t0, t1 = s / L, min(1, (s + 8) / L)
                        d.line([x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0, x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1], fill=col, width=3)
        lbl = 'ชั้นล่าง (0 ม.)' if pi == 0 and upper else ('ชั้น 2 (+6.5 ม.) — สีส้ม = เดินได้, เทา = ชั้นล่าง' if pi == 1 else 'ผังทั้งแผนที่')
        d.text((ox, oy + H * PX + 6), lbl + f'   •   ช่องตาราง 10 ม.   •   ขนาด {W}×{H} ม.', fill='#333', font=f_m)
    # legend
    lx, ly = M + len(panels) * (pw + 30) - 10, M + 10
    d.text((lx, ly), 'สัญลักษณ์', fill='#222', font=f_b); ly += 26
    leg = LEG + ([('upper', 'ชั้น 2 (+6.5 ม.)'), ('upper2', 'ยอดหอ +10 ม.')] if upper else [])
    for kind, t in leg:
        d.rectangle([lx, ly + 2, lx + 22, ly + 16], fill=COL[kind], outline='#555')
        d.text((lx + 30, ly), t, fill='#333', font=f_s); ly += 21
    for sym_, t in [('pillar', 'เสา / ต้นไม้ (บังได้)'), ('hp', 'เลือดเล็ก +25%'), ('HP', 'เลือดใหญ่ +60%'), ('st', 'บันได/ทางลาด (หัวลูกศร = ขึ้น)'),
                    ('jp', 'แท่นกระโดด (ขึ้นอย่างเดียว)'), ('dr', 'ช่องกระโดดลง (ลงอย่างเดียว)')]:
        if sym_ == 'pillar':
            d.ellipse([lx + 5, ly + 3, lx + 17, ly + 15], fill=COL['pillar'])
        elif sym_ in ('hp', 'HP'):
            d.rectangle([lx + 4, ly + 2, lx + 18, ly + 16], fill='#e2453c'); d.text((lx + 7, ly - 3), '+', fill='#fff', font=f_b)
        elif sym_ == 'st':
            d.line([lx, ly + 9, lx + 20, ly + 9], fill='#2b2118', width=2); d.polygon([(lx + 24, ly + 9), (lx + 17, ly + 4), (lx + 17, ly + 14)], fill='#2b2118')
        elif sym_ == 'jp':
            d.ellipse([lx + 3, ly + 1, lx + 19, ly + 17], fill='#7fe0ff', outline='#1d7fa8', width=2)
        elif sym_ == 'dr':
            d.arc([lx + 3, ly + 1, lx + 19, ly + 17], 0, 300, fill='#7a3d12', width=2)
        d.text((lx + 30, ly), t, fill='#333', font=f_s); ly += 21
    ly += 6
    for col, t in [('#d9453b', 'เส้นทางหลัก (เส้นประ)'), ('#2f8f4e', 'เส้นทางข้าง'), ('#7a4fc0', 'ทางกลาง เสี่ยงแต่เร็ว')]:
        d.line([lx, ly + 9, lx + 22, ly + 9], fill=col, width=3); d.text((lx + 30, ly), t, fill='#333', font=f_s); ly += 21
    ny = M + 10 + H * PX + 34
    for n in notes:
        d.text((M, ny), '• ' + n, fill='#2a2520', font=f_m); ny += 22
    img.save(os.path.join(OUT, fname or (name + '.png')))
    return img


C = 'C'
R, G, P = '#d9453b', '#2f8f4e', '#7a4fc0'

# ------------------------------------------------------------------ 1. HIGHKEEP (the only 2-floor map) 170 × 120
W, H = 170, 120
hk_g = [
    ('r', 0, 0, 170, 7, 'wall', 'กำแพงเมือง'), ('r', 0, 113, 170, 7, 'wall', C),
    ('r', 4, 46, 16, 28, 'step', C), ('r', 22, 50, 2, 20, 'wall'),
    # town blocks (left half, mirrored)
    ('r', 26, 12, 16, 13, 'bld', 'บ้านขุนนาง'), ('r', 26, 25, 16, 4, 'balc'),
    ('r', 47, 12, 13, 11, 'bld', 'โรงตีเหล็ก'), ('r', 47, 23, 13, 4, 'balc'), ('st', 62, 31, -90, 6),
    ('r', 28, 36, 22, 14, 'step', 'ลานตลาด'), ('r', 31, 39, 6, 2, 'low'), ('r', 41, 45, 6, 2, 'low'), ('r', 33, 46, 2, 2, 'low'),
    ('r', 24, 84, 16, 14, 'bld', 'โรงเตี๊ยม'), ('r', 24, 80, 16, 4, 'balc'), ('st', 42, 84, -90, 6),
    ('r', 46, 92, 12, 13, 'bld', 'โบสถ์'),
    ('r', 30, 62, 12, 12, 'pit', 'ลานบ่อน้ำ'), ('c', 36, 68, 1.6), ('st', 30, 68, 0, 4), ('st', 42, 68, 180, 4),
    ('r', 48, 58, 2, 10, 'low'), ('r', 54, 34, 2, 8, 'wall'), ('c', 52, 76, 1.5), ('c', 58, 52, 1.5),
    # keep (centre, ground floor = great hall)
    ('r', 64, 40, 42, 40, 'bld', C), ('r', 68, 44, 34, 32, 'hall', C),
    ('r', 64, 56, 4, 8, 'hall', C), ('r', 102, 56, 4, 8, 'hall', C), ('r', 81, 40, 8, 4, 'hall', C), ('r', 81, 76, 8, 4, 'hall', C),
    ('r', 79, 54, 12, 12, 'void', 'ใต้ช่องโล่ง', C), ('c', 73, 49, 1.4), ('c', 97, 71, 1.4), ('c', 97, 49, 1.4), ('c', 73, 71, 1.4),
    ('r', 72, 58, 5, 2, 'low'), ('st', 70, 46, 0, 9),
    ('HP', 85, 66, C), ('hp', 38, 33), ('hp', 36, 103), ('hp', 12, 30), ('jp', 18, 40), ('jp', 26, 104),
    ('st', 14, 18, -90, 9), ('st', 60, 18, -90, 9),
    ('txt', 85, 44, 'ห้องโถงใหญ่ (ในป้อม)', 'b'),
]
hk_u = [
    ('u', 4, 7, 162, 6, 'upper', 'ทางเดินบนกำแพงเหนือ (กำบังเตี้ยเป็นช่วง)', C), ('u', 4, 107, 162, 6, 'upper', C),
    ('u', 64, 40, 42, 40, 'upper', C), ('u', 79, 54, 12, 12, 'void', 'ช่องโล่ง', C),
    ('u', 82, 13, 6, 27, 'bridge', C), ('u', 82, 80, 6, 27, 'bridge', C),
    ('u', 64, 40, 8, 8, 'upper2', 'หอ', C), ('u', 98, 72, 8, 8, 'upper2', 'หอ', C),
    ('u', 26, 25, 16, 4, 'balc'), ('u', 47, 23, 13, 4, 'balc'), ('u', 24, 80, 16, 4, 'balc'),
    ('r', 70, 50, 2, 6, 'low'), ('r', 98, 64, 2, 6, 'low'), ('r', 76, 42, 6, 2, 'low'), ('r', 88, 76, 6, 2, 'low'),
    ('dr', 85, 60, 6, C), ('hp', 68, 44, C), ('hp', 102, 76, C),
    ('dr', 50, 10, 2.5),
    ('txt', 85, 26, 'สะพานหิน (ยิงโล่ง)', 'b'), ('txt', 85, 52, 'ระเบียงในป้อม', 'b'),
    ('txt', 40, 26, 'ระเบียง', ''),
]
hk_lanes = [([(18, 60), (30, 56), (55, 60), (66, 60), (104, 60), (115, 60), (140, 64), (152, 60)], P),
            ([(18, 52), (22, 34), (60, 31), (110, 32), (150, 34), (152, 52)], R),
            ([(18, 68), (24, 78), (60, 79), (110, 88), (148, 86), (152, 68)], G)]
draw_plan('highkeep', 'Highkeep (ป้อมกลางเมือง) — แผนที่เดียวที่มีชั้น 2', 'ชั้น 2 มีเฉพาะที่มีเหตุผล: บนกำแพงเมือง, สะพาน, ระเบียงในป้อม, หอ',
          W, H, sym(hk_g, W, H), hk_lanes,
          ['ชั้น 2 ไม่ปูทั้งแผ่นแล้ว: มีแค่ทางเดินบนกำแพงเหนือ/ใต้ + สะพานหินเข้าป้อม + ระเบียงรอบช่องโล่งในป้อม + หอ 2 มุม (ประมาณ 30% ของแผนที่)',
           'ห้องโถงใหญ่ในป้อม = ระยะใกล้ มีเสาบัง ประตู 4 ทาง เลือดใหญ่อยู่ใต้ช่องโล่ง = คนบนระเบียงยิงลงมาได้ แต่ต้องโผล่ตัว',
           'กำแพงเมือง = ระยะไกล มองลงเมืองได้ แต่ขึ้นทางบันไดหัวท้าย/แท่นกระโดด และกระโดดลงได้หลายจุด = ยืนนานไม่ได้',
           'ในเมือง: ลานตลาด (แผงขายของ = ที่กำบังเตี้ย), ลานบ่อน้ำ (หลุมตื้น), ระเบียงบ้านสูง 3.5 ม. ขึ้นด้วยบันได — สู้ระยะกลาง'],
          upper=sym(hk_u, W, H))

# ------------------------------------------------------------------ 2. SUNKEN TEMPLE (1 floor + sunken court) 150 × 100
W, H = 150, 100
st = [
    ('r', 0, 0, 150, 5, 'dune', C), ('r', 0, 95, 150, 5, 'dune', C),
    ('r', 3, 40, 14, 20, 'raised', C), ('r', 21, 42, 2, 16, 'wall'),
    ('r', 30, 8, 40, 7, 'raised', 'ทางเดินเสาเรียง +2.4'), ('st', 26, 11, 0, 4), ('st', 72, 12, 180, 4),
    *[('c', x, 18, 1.2) for x in range(32, 70, 6)],
    ('r', 30, 22, 2, 9, 'wall'), ('r', 40, 26, 8, 2, 'low'), ('hp', 44, 33),
    ('r', 28, 70, 15, 16, 'bld', 'ซากบ้าน'), ('r', 28, 66, 15, 4, 'balc'), ('st', 46, 72, -90, 6),
    ('r', 50, 80, 12, 12, 'step', 'ลานแตก'), ('r', 53, 84, 2, 6, 'low'), ('hp', 58, 90),
    ('r', 36, 44, 2, 12, 'wall'), ('r', 46, 36, 2, 8, 'low'), ('r', 46, 58, 2, 8, 'low'),
    ('r', 54, 31, 42, 38, 'pit', C), ('r', 58, 35, 34, 30, 'pit', C),
    ('st', 54, 50, 0, 6), ('st', 75, 31, 90, 5), ('st', 58, 36, 45, 5),
    ('r', 62, 40, 7, 2, 'low'), ('r', 64, 56, 2, 7, 'low'), ('c', 75, 50, 3.2, C),
    ('HP', 75, 59, C), ('txt', 75, 44, 'ลานจม −3 ม. + เสาโอเบลิสก์', 'b'),
    ('r', 20, 22, 6, 6, 'step'), ('jp', 23, 25),
]
st_lanes = [([(17, 50), (36, 40), (56, 50), (94, 50), (114, 60), (133, 50)], P),
            ([(17, 44), (26, 14), (74, 12), (124, 22), (133, 44)], R),
            ([(17, 56), (26, 78), (76, 88), (124, 86), (133, 56)], G)]
draw_plan('sunken-temple', 'Sunken Temple (ซากวิหาร) — ชั้นเดียว + ลานจมกลาง', 'ไม่มีสุสานใต้ดินแล้ว ความสูงเหลือ −3 / 0 / +2.4 / +3.5',
          W, H, sym(st, W, H), st_lanes,
          ['กลาง = ลานจม −3 ม. มีเสาโอเบลิสก์ใหญ่บัง + เลือดใหญ่ = ลงไปเก็บต้องโดนยิงจากขอบลานทุกทาง (ได้ของ = เสี่ยง)',
           'ข้างเหนือ/ใต้ = ทางเดินเสาเรียงยกสูง 2.4 ม. (ยิงลงลานได้, เสาบังเป็นช่วง ๆ) สลับกับซากบ้านมีระเบียง 3.5 ม.',
           'ระหว่างทาง: กำแพงสูงสั้น ๆ + ที่กำบังเตี้ยทุก 10-15 ม. ไม่มีที่โล่งยาวเกิน ~40 ม.',
           'ขนาดเล็กลงจาก 260×180 = 150×100 ม. (วิ่งข้ามแมพ ~15 วิ) ให้เจอกันบ่อยขึ้น'])

# ------------------------------------------------------------------ 3. TWIN BRIDGES (1 floor, river + 2 bridges + ford) 150 × 100
tb = [
    ('r', 0, 0, 150, 4, 'grass', C), ('r', 0, 96, 150, 4, 'grass', C),
    ('r', 3, 40, 14, 20, 'step', C), ('r', 20, 42, 2, 16, 'wall'),
    ('r', 26, 6, 16, 14, 'bld', 'บ้าน'), ('r', 26, 20, 16, 4, 'balc'), ('st', 44, 24, -90, 5),
    ('r', 46, 8, 10, 10, 'bld', 'โรงสี'), ('c', 52, 24, 1.5),
    ('r', 40, 60, 13, 14, 'bld', 'ร้านค้า'), ('r', 53, 60, 4, 14, 'balc', ''), ('st', 47, 77, -90, 3),
    ('r', 24, 78, 14, 14, 'bld', 'บ้าน'),
    ('r', 30, 40, 7, 2, 'low'), ('r', 30, 56, 7, 2, 'low'), ('r', 41, 46, 2, 8, 'low'), ('txt', 34, 49, 'ตลาดริมน้ำ', 'b'),
    ('r', 58, 32, 9, 26, 'step', 'ท่าน้ำ +1.2'), ('r', 65, 34, 2, 6, 'low'), ('r', 65, 48, 2, 6, 'low'),
    ('r', 67, 0, 16, 100, 'water', C), ('r', 67, 44, 16, 12, 'ford', C), ('r', 71, 46, 8, 8, 'step', C),
    ('HP', 75, 50, C), ('c', 69, 48, 1.3), ('c', 81, 52, 1.3),
    ('r', 58, 14, 34, 8, 'bridge', 'สะพานหิน (ราวกันตกเตี้ย)'), ('r', 58, 13, 34, 1, 'low'), ('r', 58, 22, 34, 1, 'low'),
    ('hp', 34, 30), ('hp', 54, 88), ('jp', 24, 32),
]
tb_lanes = [([(17, 50), (40, 50), (60, 46), (75, 50), (90, 54), (110, 50), (133, 50)], P),
            ([(17, 44), (30, 28), (58, 18), (92, 18), (118, 28), (133, 44)], R),
            ([(17, 56), (32, 72), (58, 82), (92, 82), (118, 72), (133, 56)], G)]
draw_plan('twin-bridges', 'Twin Bridges (หุบสองสะพาน) — ชั้นเดียว', 'แม่น้ำกลาง + สะพาน 2 ฝั่ง + ทางข้ามน้ำตื้นตรงกลาง',
          W, H, sym(tb, W, H), tb_lanes,
          ['แม่น้ำกลางแผนที่: ข้ามได้ 3 ทาง — สะพานเหนือ, สะพานใต้ (ราวเตี้ยบัง ยิงข้ามได้), ทางน้ำตื้นตรงกลาง (เดินช้า แต่ใกล้เลือดใหญ่)',
           'เลือดใหญ่บนเกาะหินกลางน้ำ = ต้องเดินลุยน้ำช้า ๆ เข้าไปเก็บ = เป้านิ่ง',
           'ฝั่งเมือง: ตลาดริมน้ำ (แผงขายของ = กำบังเตี้ย), ท่าน้ำยก 1.2 ม., บ้านมีระเบียงหันหน้าลงแม่น้ำ',
           'ไม่มีชั้นล่างสะพาน/ก้นหุบแล้ว ทุกอย่างอยู่ระดับเดียวกัน ±3.5 ม.'])

# ------------------------------------------------------------------ 4. LANTERN CANAL (1 floor, canal + arcades) 150 × 100
lc = [
    ('r', 3, 40, 14, 20, 'step', C), ('r', 20, 34, 2, 10, 'wall'), ('r', 20, 56, 2, 10, 'wall'),
    ('r', 24, 46, 102, 8, 'water', C),
    ('r', 38, 44, 8, 12, 'bridge', 'สะพาน'),
    ('r', 68, 42, 14, 16, 'bridge', C), ('c', 75, 50, 2.6, C), ('HP', 75, 55, C), ('txt', 75, 39, 'สะพานหอโคม (กลาง)', 'b'),
    ('r', 24, 4, 18, 14, 'bld', 'ร้านโคม'), ('r', 24, 18, 18, 3, 'balc'), ('st', 44, 20, -90, 4),
    ('r', 48, 4, 16, 12, 'bld', 'บ้าน'), ('r', 48, 16, 16, 3, 'balc'),
    ('r', 28, 27, 40, 9, 'arcade', 'ทางเดินมีหลังคา (กำบังจากที่สูง)'),
    ('r', 26, 66, 14, 26, 'bld', 'โกดัง'), ('r', 40, 66, 3, 14, 'balc'), ('st', 41, 83, -90, 3),
    ('r', 48, 74, 18, 12, 'step', 'ตลาดน้ำ +1.2'), ('r', 51, 77, 5, 2, 'low'), ('r', 59, 81, 5, 2, 'low'), ('r', 56, 70, 2, 3, 'low'),
    ('r', 30, 40, 6, 2, 'low'), ('r', 52, 40, 8, 2, 'low'), ('r', 52, 58, 2, 6, 'low'),
    ('hp', 34, 24), ('hp', 62, 92), ('jp', 22, 24),
]
lc_lanes = [([(17, 50), (36, 42), (60, 40), (75, 46), (90, 60), (114, 58), (133, 50)], P),
            ([(17, 44), (24, 30), (60, 31), (100, 24), (126, 30), (133, 44)], R),
            ([(17, 56), (44, 62), (60, 70), (106, 70), (126, 70), (133, 56)], G)]
draw_plan('lantern-canal', 'Lantern Canal (คลองโคมไฟ) — ชั้นเดียว', 'คลองแบ่งเมืองครึ่งเหนือ/ใต้ ข้ามได้ 3 สะพาน',
          W, H, sym(lc, W, H), lc_lanes,
          ['คลองกลางยาวตลอด แบ่งเหนือ-ใต้ ข้ามได้ 3 จุด: สะพานเล็กใกล้ฐานแต่ละทีม + สะพานหอโคมกว้างตรงกลาง (เลือดใหญ่ ใต้หอโคม)',
           'ทางเดินมีหลังคา (arcade) เลียบคลอง = ปลอดภัยจากระเบียง แต่เปิดด้านคลอง = สู้ข้ามคลองระยะกลาง',
           'ตกคลอง = เดินช้า ปีนขึ้นได้ที่บันไดท่าน้ำ — ไม่มีหลังคาให้เดินแล้ว ความสูงสุดคือระเบียงร้าน 3.5 ม.',
           'ตลาดน้ำยก 1.2 ม. + แผงขายของ = จุดสู้ระยะใกล้ฝั่งใต้'])
print('ok')
