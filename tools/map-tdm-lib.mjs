// Shared helpers for the TDM map generators (tools/map-*.mjs, 2026-12-10). Plan coords = map metres (0..W, 0..H).
// Writes maps/build/<id>.json (Map Builder source). Export to the game: python tools/serve.py, then
//   node tools/headless.js --url "mapbuild.html?export=<id>" --js tools/mb-export.js --quiet
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
export function mk(o) {
  // o.S = horizontal scale (plan coords stay in the generator; map = plan × S, heights unchanged), o.KS = kit model scale (default 1)
  const S = o.S || 1, KS = o.KS || 1, PRIM = new Set(['box', 'cyl', 'cone', 'ball', 'wedge', 'ceil', 'water']);
  const M = MD.newMap({ id: o.id, name: o.name, W: Math.round(o.W * S), H: Math.round(o.H * S), surf: o.surf ?? 6 });
  M.desc = o.desc || ''; M.nosurf = 1; M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = o.sky || 'day'; M.skirt = 30;
  if (o.lt) M.lt = o.lt; if (o.fog) M.fog = o.fog;
  let id = 1; const nid = () => id++;
  const A = {
    M, nid,
    // terrain: fn(x,z) → height (m) or null = leave
    terrain(fn) { const { nx, ny } = M; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const h = fn(i * MD.C / S, j * MD.C / S); if (h != null) M.hg[j * nx + i] = Math.max(MD.HMIN, Math.min(MD.HMAX, h)); } },
    paint(fn) { const { nx, ny } = M; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const s = fn(i * MD.C / S, j * MD.C / S); if (s != null) M.sf[j * nx + i] = s; } },
    obj(o) { o = Object.assign({ id: nid(), y: 0, rot: 0 }, o); o.x *= S; o.z *= S;
      if (PRIM.has(o.t)) { if (o.sx != null) o.sx *= S; if (o.sz != null) o.sz *= S; } else if (o.t.startsWith('kit:')) o.s = (o.s || 1) * KS;
      M.objs.push(o); },
    box(x, z, sx, sz, sy, c, o = {}) { A.obj(Object.assign({ t: 'box', x, z, sx, sz, sy, c, col: 1 }, o)); },
    cyl(x, z, d, sy, c, o = {}) { A.obj(Object.assign({ t: 'cyl', x, z, sx: d, sz: d, sy, c, col: 1 }, o)); },
    deco(t, x, z, sx, sz, sy, y, c, o = {}) { A.obj(Object.assign({ t, x, z, sx, sz, sy, y, c, col: 0, nosink: 1 }, o)); },
    wall(pts, o = {}) { M.walls.push(Object.assign({ id: nid(), pts: pts.map(([x, z]) => [x * S, z * S]), th: 0.8, h: 3, c: '#6e6a74', m: 'stone', closed: 0, curve: 0, brk: 0 }, o)); },
    floor(x, z, w, d, y, y2, c, o = {}) { M.floors.push(Object.assign({ id: nid(), x: x * S, z: z * S, w: w * S, d: d * S, rot: 0, y, y2, th: 0.6, c, steps: 0 }, o)); },
    hp(x, z, y = 0, big = 0) { A.obj({ t: 'hpc', x, z, y, big }); },
    pad(x, z, up, y = 0) { A.obj({ t: 'jpad', x, z, y, up }); },
    light(x, z, y, c, int = 1.2, dist = 18) { A.obj({ t: 'light', x, z, y, c, int, dist }); },
    spawns(team, pts, rot) { for (const [x, z] of pts) A.obj({ t: team ? 'spawnB' : 'spawnR', x, z, rot }); },
    // ring of points (closed outline), r may be a fn(angle)
    ring(cx, cz, r, n, a0 = 0) { const P = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2, rr = typeof r === 'function' ? r(a) : r; P.push([cx + Math.cos(a) * rr, cz + Math.sin(a) * rr]); } return P; },
    arc(cx, cz, r, a0, a1, n) { const P = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return P; },
    part(k, o) { const q = MD.partNew(k, Object.assign({ id: nid() }, o)); M.parts.push(q); return q; },
    kit(id, x, z, o = {}) { A.obj(Object.assign({ t: 'kit:' + id, x, z, s: 1, rot: 0 }, o)); },
    ceil(x0, z0, x1, z1, h, zmax) { A.obj({ t: 'ceil', x: (x0 + x1) / 2, z: (z0 + z1) / 2, sx: x1 - x0, sz: z1 - z0, y: h, zmax }); },
    // full upper floor: rect minus hole rects, split into floor pieces (rows merged). top = absolute height of the walking surface,
    // terr = terrain height below (for ceilings / pillars). Adds camera ceilings under it and support pillars on a grid (pil m, 0 = none).
    slab(x0, z0, x1, z1, top, o = {}) {
      const holes = o.holes || [], th = o.th ?? 0.5, terr = o.terr ?? 0, xs = new Set([x0, x1]), zs = new Set([z0, z1]);
      for (const h of holes) { if (h[0] > x0 && h[0] < x1) xs.add(h[0]); if (h[2] > x0 && h[2] < x1) xs.add(h[2]); if (h[1] > z0 && h[1] < z1) zs.add(h[1]); if (h[3] > z0 && h[3] < z1) zs.add(h[3]); }
      const X = [...xs].sort((a, b) => a - b), Z = [...zs].sort((a, b) => a - b), inH = (x, z) => holes.some(h => x > h[0] && x < h[2] && z > h[1] && z < h[3]), out = [];
      for (let j = 0; j < Z.length - 1; j++) { let i = 0; while (i < X.length - 1) {
        const cz = (Z[j] + Z[j + 1]) / 2; if (inH((X[i] + X[i + 1]) / 2, cz)) { i++; continue; }
        let k = i; while (k + 1 < X.length - 1 && !inH((X[k + 1] + X[k + 2]) / 2, cz)) k++;
        out.push([X[i], Z[j], X[k + 1], Z[j + 1]]); i = k + 1; } }
      for (const [a, b, c, d] of out) {
        A.floor((a + c) / 2, (b + d) / 2, c - a, d - b, top, top, o.c || '#b8a888', { th, sol: 0 });
        if (o.ceil !== false) A.ceil(a, b, c, d, +(top - terr - th - 0.15).toFixed(2), +(top - terr - 2.6).toFixed(2));
        if (o.pil) for (let x = a + o.pil / 2; x < c - 1; x += o.pil) for (let z = b + o.pil / 2; z < d - 1; z += o.pil)
          if (!(o.noPil && o.noPil(x, z))) A.cyl(x, z, o.pd || 1.3, top - terr - th, o.pc || '#8f8676');
      }
      return out;
    },
    // straight stair/ramp from A (height yA) to B (yB); w wide; solid blocker under the upper half (one collider)
    stair(xa, za, xb, zb, w, ya, yb, c, o = {}) {
      const dx = xb - xa, dz = zb - za, L = Math.hypot(dx, dz), rot = Math.atan2(dx, dz);
      A.floor((xa + xb) / 2, (za + zb) / 2, w, L, ya, yb, c || '#a89c84', { rot, steps: o.steps ?? 1, sol: 0, th: 0.4 });
      // o.terr = terrain height under the stair, o.base = absolute height of the ground the stair stands on (default = lower end)
      if (o.block !== false) { const lo = Math.min(ya, yb), hi = Math.max(ya, yb), t = yb > ya ? 0.75 : 0.25, base = o.base ?? lo, bh = lo + (hi - lo) * 0.5 - base - 0.35;
        if (bh > 0.6) A.box(xa + dx * t, za + dz * t, w * 0.9, L * 0.5, bh, o.bc || '#6f727c', { rot, y: base - (o.terr ?? 0) }); }
    },
    // parapet boxes along a segment at height y (top of the floor), with gaps every seg m
    parapet(xa, za, xb, zb, y, o = {}) {
      const L = Math.hypot(xb - xa, zb - za), seg = o.seg ?? 9, gap = o.gap ?? 0, n = Math.max(1, Math.round(L / (seg + gap))), rot = Math.atan2(xb - xa, zb - za), h = o.h ?? 1.1;
      for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n - (gap / L), tm = (t0 + t1) / 2, len = (t1 - t0) * L; if (len < 1) continue;
        A.box(xa + (xb - xa) * tm, za + (zb - za) * tm, o.th ?? 0.5, len, h, o.c || '#8c8f96', { rot, y: y - (o.terr ?? 0) }); }
    },
    // fill empty ground with cover so it stays every ~step m (real metres). mask(xp,zp) = allowed (plan coords);
    // place(xp, zp, rnd, flip) draws one piece in plan coords (flip 1 = the mirrored copy: add Math.PI to rotations).
    fill(step, clear, mask, place, seed = 7) {
      let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const near = (q, x, z) => { if (/^spawn/.test(q.t)) return Math.hypot(q.x - x, q.z - z) < clear + 6;
          if (q.t.startsWith('kit:')) return Math.hypot(q.x - x, q.z - z) < clear + 3.5 * (q.s || 1);
          const c = Math.cos(q.rot || 0), sn = Math.sin(q.rot || 0), dx = x - q.x, dz = z - q.z, lx = dx * c - dz * sn, lz = dx * sn + dz * c;   // box footprint in its own frame
          return Math.abs(lx) < (q.sx || 1) / 2 + clear && Math.abs(lz) < (q.sz || 1) / 2 + clear; };
      const busy = (x, z) => M.objs.some(q => !/^(light|ceil|water|hpc)$/.test(q.t) && !(q.vis === 0) && near(q, x, z))
        || M.floors.some(f => Math.abs(f.x - x) < f.w / 2 + clear * 0.6 + Math.abs(Math.sin(f.rot || 0)) * f.d / 2 && Math.abs(f.z - z) < f.d / 2 + clear * 0.6 + Math.abs(Math.sin(f.rot || 0)) * f.w / 2);
      const todo = [];
      for (let z = step / 2; z < M.H; z += step) for (let x = step / 2; x < M.W / 2; x += step) {
        const jx = x + (rnd() - 0.5) * step * 0.5, jz = z + (rnd() - 0.5) * step * 0.5, mx = M.W - jx, mz = M.H - jz;
        if (!mask(jx / S, jz / S) || !mask(mx / S, mz / S) || busy(jx, jz) || busy(mx, mz)) continue;
        todo.push([jx, jz, rnd()]);
      }
      for (const [x, z, r] of todo) { let s2 = Math.floor(r * 1e6) || 1; const rr = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
        place(x / S, z / S, rr, 0); s2 = Math.floor(r * 1e6) || 1; place((M.W - x) / S, (M.H - z) / S, rr, 1); }
      return todo.length * 2;
    },
    save() {
      M.seq = id; fs.mkdirSync('maps/build', { recursive: true });
      fs.writeFileSync(`maps/build/${M.id}.json`, JSON.stringify(MD.pack(M)));
      const chk = MD.check ? (() => { try { return MD.check(M, MD.gameData(M, () => null)).filter(q => q.lv !== 'ok').map(q => q.lv + ': ' + q.t); } catch (e) { return ['check failed (full check runs on export): ' + e.message]; } })() : [];   // kit sizes unknown here → mb-export repeats it with real sizes
      console.log(M.id, 'written • objs', M.objs.length, 'floors', M.floors.length, 'walls', M.walls.length, '•', M.W, '×', M.H);
      return chk;
    }
  };
  return A;
}
// smoothstep ramp helper: 0 at a, 1 at b
export const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
// signed angle difference
export const adiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
// point symmetry helper: f(T) is called twice, T maps plan coords (identity, then 180° about the centre)
export const sym2 = (W, H, f) => { f((x, z) => [x, z], 0); f((x, z) => [W - x, H - z], 1); };
