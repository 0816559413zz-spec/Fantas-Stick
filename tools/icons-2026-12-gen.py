# Self-made skill icons (2026-12-08): Storm orb kit, Nature bow kit + Dash slot, Earth new skills, Light Prism Lance.
# Writes only the ids below (never an existing hand-made icon).
# White shapes on a 512 grid like the other self-made icons (icons/CREDITS.md). Run: python tools/icons-2026-12-gen.py
import math, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'icons')
def bolt(x, y, s=1.0, a=0.0):
    # small zigzag lightning bolt, centred on (x,y), height ~ 200*s
    pts = [(-30,-100),(40,-100),(5,-20),(50,-20),(-35,100),(-10,15),(-50,15)]
    c, n = math.cos(a), math.sin(a)
    return 'M' + 'L'.join(f'{x+(px*c-py*n)*s:.1f} {y+(px*n+py*c)*s:.1f}' for px, py in pts) + 'Z'
def circ(x, y, r):
    return f'M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z'
def ring(x, y, r, w):
    return circ(x, y, r) + circ(x, y, r - w)
def star(x, y, ro, ri, n=8, a0=-math.pi/2):
    p = []
    for i in range(n*2):
        r = ro if i % 2 == 0 else ri
        a = a0 + i*math.pi/n
        p.append(f'{x+r*math.cos(a):.1f} {y+r*math.sin(a):.1f}')
    return 'M' + 'L'.join(p) + 'Z'
def rot(pts, cx, cy, a):
    c, s = math.cos(a), math.sin(a)
    return [(cx+(x-cx)*c-(y-cy)*s, cy+(x-cx)*s+(y-cy)*c) for x, y in pts]
def poly(pts):
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + 'Z'
def svg(body):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">' + body + '</svg>'
def P(d, extra=''):
    return f'<path fill="#fff" fill-rule="evenodd" d="{d}"{extra}/>'
def S(d, w=18, extra=''):
    return f'<path fill="none" stroke="#fff" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" d="{d}"{extra}/>'
I = {}
# ---------------- Storm orb kit ----------------
# Orb Shot: orb with a bolt inside flying up-right, three trail streaks
I['orbshot'] = svg(P(circ(320, 192, 118) + bolt(320, 192, .82, .35)) +
    S('M70 420L196 300M58 330L170 262M150 456L230 350', 30))
# Overload: dome with lightning cracks + the orb bursting at the top
dome = 'M48 440a208 208 0 0 1 416 0Z'
cracks = bolt(176, 360, .55, -.25) + bolt(330, 352, .6, .3)
I['overload'] = svg(P(dome + cracks) + P(circ(256, 120, 46)) +
    S('M256 30v-6M180 70l-18-18M332 70l18-18M160 136h-26M352 136h26', 20))
# Storm Aura: orb in the middle, ring, six bolts radiating out
aura = P(circ(256, 256, 64) + bolt(256, 256, .4)) + P(ring(256, 256, 150, 22))
for i in range(6):
    a = i*math.pi/3 - math.pi/2
    aura += P(bolt(256 + math.cos(a)*212, 256 + math.sin(a)*212, .34, a + math.pi/2))
I['stormaura'] = svg(aura)
# Lightning Shield: heater shield with a bolt cut through it
shield = 'M256 28L446 92C446 270 382 400 256 486C130 400 66 270 66 92Z'
I['lshield'] = svg(P(shield + bolt(256, 258, 1.25, .12)))
# Aim Mode: crosshair (ring + ticks) with the orb and a laser line through it
I['aimmode'] = svg(P(ring(256, 256, 170, 26)) + S('M256 40v92M256 380v92M40 256h92M380 256h92', 28) +
    P(circ(256, 256, 54) + bolt(256, 256, .36)))
# ---------------- Nature bow kit ----------------
# Verdant Draw: drawn bow, glowing nocked arrow with leaf head
bow = S('M150 60C330 140 330 372 150 452', 30) + S('M150 60L300 256L150 452', 10)
arrow = S('M300 256H96', 20) + P('M300 256C340 200 420 214 470 256C420 298 340 312 300 256Z') + \
        P('M96 256l-46-40h44l40 40-40 40H50Z')
I['verdantdraw'] = svg(bow + arrow + P(star(470, 256, 34, 12, 4)))
# Thornrush: three thorny arrows flying fast, speed streaks
tr = ''
for i, y in enumerate((140, 256, 372)):
    x0 = 70 + (i % 2)*40
    tr += S(f'M{x0} {y}H{x0+300}', 18)
    tr += P(f'M{x0+300} {y-34}L{x0+380} {y}L{x0+300} {y+34}Z')
    tr += P(f'M{x0+120} {y-9}l22-30 10 30Z') + P(f'M{x0+200} {y+9}l22 30 10-30Z')
    tr += S(f'M{x0-50} {y-22}h28M{x0-60} {y+22}h36', 12)
I['thornrush'] = svg(tr)
# Leafveil: a big leaf hiding a closed eye
leaf = 'M60 452C60 210 230 60 470 50C462 290 300 452 60 452Z'
vein = 'M110 402L400 112'
eye = 'M188 300C228 344 300 344 340 300'
I['leafveil'] = svg('<defs><mask id="lv"><rect width="512" height="512" fill="#fff"/>' +
    f'<path d="{vein}" stroke="#000" stroke-width="16" stroke-linecap="round" fill="none"/>' +
    f'<path d="{eye}" stroke="#000" stroke-width="20" stroke-linecap="round" fill="none"/>' +
    '<path d="M206 336l-12 24M264 348v26M322 336l12 24" stroke="#000" stroke-width="14" stroke-linecap="round" fill="none"/>' +
    f'</mask></defs><path fill="#fff" mask="url(#lv)" d="{leaf}"/>')
# Timber Lance: a pine tree lying flat, flung forward (tip = lance head), roots behind, speed streaks
tiers = poly([(170, 150), (300, 256), (170, 362)]) + poly([(250, 170), (380, 256), (250, 342)]) + poly([(330, 190), (480, 256), (330, 322)])
I['timberlance'] = svg(P(poly([(60, 236), (200, 236), (200, 276), (60, 276)])) + P(tiers) +
    S('M66 240L30 206M66 272L30 306M66 256H24', 16) + S('M120 120h70M100 392h80', 16))
# ---------------- Earth ----------------
# Stone Mark: foot stomp ripple + rock spikes running forward, growing
sm = P('M40 452h432v24H40Z')
for i, (x, h) in enumerate(((120, 90), (210, 150), (300, 220), (400, 310))):
    sm += P(poly([(x-44, 452), (x-8, 452-h), (x+10, 452-h+30), (x+44, 452)]))
sm += S('M40 380c10-30 40-30 50 0', 14)
I['stonemark'] = svg(sm)
# Stone Barrage: arc of rocks flying out with trails
sb = ''
rocks = [(150, 330, 46), (250, 236, 54), (372, 170, 62)]
for i, (x, y, r) in enumerate(rocks):
    pts = [(x + r*math.cos(a)*(1 if k % 2 else .78), y + r*math.sin(a)*(1 if k % 2 else .78)) for k, a in enumerate([j*math.pi/3.5 + .3*i for j in range(7)])]
    sb += P(poly(pts))
    sb += S(f'M{x-r-20} {y+r+20}L{x-r-90} {y+r+90}', 16)
sb += S('M48 470C120 360 260 200 470 110', 10, ' stroke-dasharray="4 34"')
I['stonebarrage'] = svg(sb)
# Rock Surf: tilted stone slab with a wave curl and speed lines
slab = poly(rot([(90, 330), (430, 330), (450, 372), (70, 372)], 260, 350, -.18))
I['rocksurf'] = svg(P(slab) + S('M60 450C150 400 230 470 320 420S470 400 490 430', 20) +
    S('M40 250h110M70 200h70M30 300h80', 18) + P(poly([(250, 300), (300, 150), (340, 160), (300, 300)])))
# Rampart: brick wall rising out of the ground, dust at the base
I['rampart'] = svg('<defs><mask id="rp"><rect width="512" height="512" fill="#fff"/>' +
    '<path d="M70 190h372M70 280h372M70 370h372M180 100v90M330 100v90M256 190v90M130 280v90M380 280v90M256 370v80" stroke="#000" stroke-width="14" fill="none"/>' +
    '</mask></defs><path fill="#fff" mask="url(#rp)" d="M70 100h372v350H70Z"/>' +
    S('M36 470h440', 18) + S('M60 90l20-40M256 84V40M452 90l-20-40', 16))
# ---------------- Light ----------------
# Prism Lance: neon spear with a big crystal head, light rays at the tip
spear = poly(rot([(40, 236), (300, 236), (300, 276), (40, 276)], 256, 256, -.785))
head = poly(rot([(290, 196), (470, 256), (290, 316), (250, 256)], 256, 256, -.785))
I['prismlance'] = svg('<defs><mask id="pl"><rect width="512" height="512" fill="#fff"/>' +
    '<path d="M%.1f %.1fL%.1f %.1f" stroke="#000" stroke-width="12" fill="none"/></mask></defs>' % tuple(v for q in rot([(290, 256), (430, 256)], 256, 256, -.785) for v in q) +
    f'<path fill="#fff" mask="url(#pl)" d="{spear + head}"/>' +
    S('M440 108l34-34M404 70l14-40M442 140l40-12', 16) + P(star(118, 394, 50, 14, 4)))
# Radiant Sovereign (Light ult): icons/radiantsovereign.svg already existed (Light round), only registered in ICONS
# Nature Dash (shared Dash slot): leaf swept forward with speed chevrons
I['dsh_nature'] = svg('<defs><mask id="dn"><rect width="512" height="512" fill="#fff"/><path d="M230 372L420 170" stroke="#000" stroke-width="14" stroke-linecap="round"/></mask></defs>' +
    '<path fill="#fff" mask="url(#dn)" d="M200 400C200 250 300 140 470 120C462 290 360 400 200 400Z"/>' + S('M60 180l70 76-70 76M130 180l70 76-70 76', 30))
for k, v in I.items():
    open(os.path.join(OUT, k + '.svg'), 'w', encoding='utf-8').write(v)
print('wrote', len(I), 'icons:', ' '.join(I))
