// Shared helpers for the TDM map generators (tools/map-*.mjs, 2026-12-10). Plan coords = map metres (0..W, 0..H).
// Writes maps/build/<id>.json (Map Builder source). Export to the game: python tools/serve.py, then
//   node tools/headless.js --url "mapbuild.html?export=<id>" --js tools/mb-export.js --quiet
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
export function mk(o) {
  const M = MD.newMap({ id: o.id, name: o.name, W: o.W, H: o.H, surf: o.surf ?? 6 });
  M.desc = o.desc || ''; M.nosurf = 1; M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = o.sky || 'day'; M.skirt = 30;
  if (o.lt) M.lt = o.lt; if (o.fog) M.fog = o.fog;
  let id = 1; const nid = () => id++;
  const A = {
    M, nid,
    // terrain: fn(x,z) → height (m) or null = leave
    terrain(fn) { const { nx, ny } = M; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const h = fn(i * MD.C, j * MD.C); if (h != null) M.hg[j * nx + i] = Math.max(MD.HMIN, Math.min(MD.HMAX, h)); } },
    paint(fn) { const { nx, ny } = M; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const s = fn(i * MD.C, j * MD.C); if (s != null) M.sf[j * nx + i] = s; } },
    obj(o) { M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o)); },
    box(x, z, sx, sz, sy, c, o = {}) { A.obj(Object.assign({ t: 'box', x, z, sx, sz, sy, c, col: 1 }, o)); },
    cyl(x, z, d, sy, c, o = {}) { A.obj(Object.assign({ t: 'cyl', x, z, sx: d, sz: d, sy, c, col: 1 }, o)); },
    deco(t, x, z, sx, sz, sy, y, c, o = {}) { A.obj(Object.assign({ t, x, z, sx, sz, sy, y, c, col: 0, nosink: 1 }, o)); },
    wall(pts, o = {}) { M.walls.push(Object.assign({ id: nid(), pts, th: 0.8, h: 3, c: '#6e6a74', m: 'stone', closed: 0, curve: 0, brk: 0 }, o)); },
    floor(x, z, w, d, y, y2, c, o = {}) { M.floors.push(Object.assign({ id: nid(), x, z, w, d, rot: 0, y, y2, th: 0.6, c, steps: 0 }, o)); },
    hp(x, z, y = 0, big = 0) { A.obj({ t: 'hpc', x, z, y, big }); },
    pad(x, z, up, y = 0) { A.obj({ t: 'jpad', x, z, y, up }); },
    light(x, z, y, c, int = 1.2, dist = 18) { A.obj({ t: 'light', x, z, y, c, int, dist }); },
    spawns(team, pts, rot) { for (const [x, z] of pts) A.obj({ t: team ? 'spawnB' : 'spawnR', x, z, rot }); },
    // ring of points (closed outline), r may be a fn(angle)
    ring(cx, cz, r, n, a0 = 0) { const P = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2, rr = typeof r === 'function' ? r(a) : r; P.push([cx + Math.cos(a) * rr, cz + Math.sin(a) * rr]); } return P; },
    arc(cx, cz, r, a0, a1, n) { const P = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return P; },
    save() {
      M.seq = id; fs.mkdirSync('maps/build', { recursive: true });
      fs.writeFileSync(`maps/build/${M.id}.json`, JSON.stringify(MD.pack(M)));
      const chk = MD.check ? (() => { try { return MD.check(M); } catch (e) { return ['check failed: ' + e.message]; } })() : [];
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
