# Side-by-side OFF | ON gif from tools/probes/pose-gif.js frames.  python tools/probes/pack-ab.py <class>
import sys, os, glob
from PIL import Image, ImageDraw
cid = sys.argv[1]
d = os.path.join(os.path.dirname(__file__), '..', '..', 'shots')
n = len(glob.glob(os.path.join(d, f'motion_psm_{cid}_off_*.jpg')))
fr = []
for i in range(0, n, 2):   # 60 fps sim frames -> every 2nd at 66 ms = real speed... (1 step = 1/60 s? keep 2 steps per frame)
    a = Image.open(os.path.join(d, f'motion_psm_{cid}_off_{i:03d}.jpg')); b = Image.open(os.path.join(d, f'motion_psm_{cid}_on_{i:03d}.jpg'))
    w, h = a.size; w2, h2 = int(w * .7), int(h * .7)
    S = Image.new('RGB', (w2 * 2, h2)); S.paste(a.resize((w2, h2)), (0, 0)); S.paste(b.resize((w2, h2)), (w2, 0))
    g = ImageDraw.Draw(S)
    for x, t in ((0, 'OFF'), (w2, 'ON')): g.rectangle((x, 0, x + 40, 14), fill=(0, 0, 0)); g.text((x + 4, 2), t, fill=(255, 255, 255))
    fr.append(S.convert('P', palette=Image.ADAPTIVE, colors=128))
out = os.path.join(d, f'psm_{cid}_ab.gif')
fr[0].save(out, save_all=True, append_images=fr[1:], duration=66, loop=0)
print(out, os.path.getsize(out) // 1024, 'KB')
