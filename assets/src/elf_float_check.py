# elf_float_check.py — find floating parts in the Elf Village kit (loose mesh islands that touch neither the ground nor another island)
# Run: "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b --factory-startup --python assets/src/elf_float_check.py -- [--only id,id] [--gap 0.04]
# Prints one line per floating island: piece, island centre (three coords x,y,z), size, gap to the nearest other island.
import sys, os, runpy
import bpy, bmesh
from mathutils.bvhtree import BVHTree

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GAP = float(args[args.index('--gap') + 1]) if '--gap' in args else 0.04
only = args[args.index('--only') + 1] if '--only' in args else None
sys.argv = ['x', '--', '--noexport'] + (['--only', only] if only else [])
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'elf_build.py'))

total = 0
for ob in [o for o in bpy.data.objects if o.name.startswith('ev_')]:
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table()
    seen, islands = set(), []
    for f in bm.faces:
        if f.index in seen or f.calc_area() < 1e-7: continue
        stack, isl = [f], []
        seen.add(f.index)
        while stack:
            g = stack.pop(); isl.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h.index not in seen: seen.add(h.index); stack.append(h)
        islands.append(isl)
    trees = []
    for isl in islands:
        vs = sorted({v for f in isl for v in f.verts}, key=lambda v: v.index); idx = {v.index: i for i, v in enumerate(vs)}
        trees.append((BVHTree.FromPolygons([v.co.copy() for v in vs], [[idx[v.index] for v in f.verts] for f in isl]), vs))
    bad = []
    for i, (t, vs) in enumerate(trees):
        zmin = min(v.co.z for v in vs)
        if zmin < GAP or len(vs) <= 3: continue                     # touches the ground (or anchor triangle)
        best = 1e9
        for j, (t2, _) in enumerate(trees):
            if j == i: continue
            if t.overlap(t2): best = 0; break
            for v in vs[::max(1, len(vs) // 40)]:
                hit = t2.find_nearest(v.co)
                if hit[0] is not None: best = min(best, hit[3])
            if best < GAP: break
        if best >= GAP:
            xs, ys, zs = [v.co.x for v in vs], [v.co.y for v in vs], [v.co.z for v in vs]
            bad.append((round((min(xs) + max(xs)) / 2, 2), round((min(zs) + max(zs)) / 2, 2), round(-(min(ys) + max(ys)) / 2, 2),
                        round(max(xs) - min(xs), 2), round(max(zs) - min(zs), 2), round(best, 2)))
    for b in bad: print('FLOAT', ob.name[3:], 'at x,y,z', b[:3], 'size', b[3:5], 'gap', b[5])
    total += len(bad)
    bm.free()
print('FLOAT_TOTAL', total)
