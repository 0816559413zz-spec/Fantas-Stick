// Elf village kit for Map Builder: separate modular pieces (hollow tree, bridge, roots/cave, cover props), watercolour palette.
// Run: node tools/elf-assets.mjs  → assets/mapkit/elfgate.glb + elfgate.info.json + kit.json "user" rows (id elfgate/*, name "… · Elf Gate")
// (separate from the Blender "Elf Village" pack elf/* in assets/src/elf_build.py — do not reuse its ids or file names)
// Units = game metres. Base at y=0, centred on the bbox. Mesh + GLB writer copied from tools/ruin-assets.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
let R = rng(1);
const lin = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
const col = hex => { const n = parseInt(hex.slice(1), 16); return [lin((n >> 16 & 255) / 255), lin((n >> 8 & 255) / 255), lin((n & 255) / 255)]; };
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const jit = (c, a = 0.08) => mul(c, 1 - a + 2 * a * R());
// watercolour-friendly weathered stone (same family as the town kit / castle stone)
const P = { bark: col('#7a5a3e'), barkD: col('#5e4530'), barkL: col('#94704c'), wood: col('#8a6a4a'), woodL: col('#a8865f'), woodD: col('#6b4f36'),
  moss: col('#7d8f55'), mossL: col('#97a866'), leaf: col('#6f9a4f'), leafL: col('#8fb565'), leafD: col('#557a3c'), cream: col('#e9dfc6'), gold: col('#f0cf78'),
  goldD: col('#c9a24e'), teal: col('#7fb8ae'), tealL: col('#a8d8cf'), stone: col('#b7ad98'), stoneD: col('#8f8674'), dirt: col('#8a7558'), dark: col('#2e2a26'),
  cap: col('#c97a52'), red: col('#b5533c'), redD: col('#8a3a2a'), cliffS: col('#9c917a'), cliffD: col('#7c7362'), petal: col('#e7a6a0'), petalY: col('#f0d77a'), cloth: col('#cfe0c0') };
class Mesh {
  constructor() { this.p = []; this.n = []; this.c = []; this.cb = []; this.fl = []; this.nc = []; this.keep = []; }   // keep = [x0,z0,x1,z1,yMax] areas autoCol keeps walkable (door openings)   // nc = triangle ranges left out of autoCol (thin decor)
  _t(a, b, c, k, hint) {
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz); if (L < 1e-9) return; nx /= L; ny /= L; nz /= L;
    if (hint && nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) { [b, c] = [c, b]; nx = -nx; ny = -ny; nz = -nz; }
    for (const q of [a, b, c]) { this.p.push(q[0], q[1], q[2]); this.n.push(nx, ny, nz); this.c.push(k[0], k[1], k[2]); }
  }
  tri(a, b, c, k, hint) { this._t(a, b, c, k, hint); }
  triNC(a, b, c, na, nb, nc, ka, kb, kc) { for (const [q, n, k] of [[a, na, ka], [b, nb, kb], [c, nc, kc]]) { this.p.push(q[0], q[1], q[2]); this.n.push(n[0], n[1], n[2]); this.c.push(k[0], k[1], k[2]); } }
  triN(a, b, c, na, nb, nc, k) { for (const [q, n] of [[a, na], [b, nb], [c, nc]]) { this.p.push(q[0], q[1], q[2]); this.n.push(n[0], n[1], n[2]); this.c.push(k[0], k[1], k[2]); } }
  quad(a, b, c, d, k, hint) { this._t(a, b, c, k, hint); this._t(a, c, d, k, hint); }
  box(x0, y0, z0, x1, y1, z1, k, o = {}) {
    const top = o.top || k, sk = o.skip || (y0 < 0.02 ? 'b' : ''), v = (x, y, z) => [x, y, z];
    if (!sk.includes('t')) this.quad(v(x0, y1, z0), v(x1, y1, z0), v(x1, y1, z1), v(x0, y1, z1), jit(top, 0.03), [0, 1, 0]);
    if (!sk.includes('b')) this.quad(v(x0, y0, z0), v(x1, y0, z0), v(x1, y0, z1), v(x0, y0, z1), k, [0, -1, 0]);
    if (!sk.includes('f')) this.quad(v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1), jit(k, 0.03), [0, 0, 1]);
    if (!sk.includes('k')) this.quad(v(x0, y0, z0), v(x1, y0, z0), v(x1, y1, z0), v(x0, y1, z0), jit(k, 0.03), [0, 0, -1]);
    if (!sk.includes('r')) this.quad(v(x1, y0, z0), v(x1, y0, z1), v(x1, y1, z1), v(x1, y1, z0), jit(k, 0.03), [1, 0, 0]);
    if (!sk.includes('l')) this.quad(v(x0, y0, z0), v(x0, y0, z1), v(x0, y1, z1), v(x0, y1, z0), jit(k, 0.03), [-1, 0, 0]);
  }
  bx(cx, y0, cz, w, h, d, k, o) { this.box(cx - w / 2, y0, cz - d / 2, cx + w / 2, y0 + h, cz + d / 2, k, o); }
  cyl(cx, y0, cz, r0, y1, r1, n, k, o = {}) {
    const top = o.top || k, a0 = o.a0 || 0, ring = (y, r) => Array.from({ length: n }, (_, i) => { const t = a0 + i / n * Math.PI * 2; return [cx + Math.cos(t) * r, y, cz + Math.sin(t) * r]; });
    const A = ring(y0, r0), B = ring(y1, r1);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, mx = (A[i][0] + A[j][0]) / 2 - cx, mz = (A[i][2] + A[j][2]) / 2 - cz; this.quad(A[i], A[j], B[j], B[i], jit(k, 0.04), [mx, 0, mz]); }
    if (!o.open && r1 > 0.001) for (let i = 1; i < n - 1; i++) this.tri(B[0], B[i], B[i + 1], top, [0, 1, 0]);
    if (o.bottom) for (let i = 1; i < n - 1; i++) this.tri(A[0], A[i], A[i + 1], k, [0, -1, 0]);
  }
  rotAxis(u, ang) { const c = Math.cos(ang), s = Math.sin(ang), t = 1 - c, [x, y, z] = u;
    const M = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
    for (const arr of [this.p, this.n]) for (let i = 0; i < arr.length; i += 3) { const a = arr[i], b = arr[i + 1], d = arr[i + 2]; arr[i] = M[0] * a + M[1] * b + M[2] * d; arr[i + 1] = M[3] * a + M[4] * b + M[5] * d; arr[i + 2] = M[6] * a + M[7] * b + M[8] * d; }
    return this; }
  rotY(a) { return this.rotAxis([0, 1, 0], a); }
  scaleZ(k) { for (let i = 0; i < this.p.length; i += 3) { this.p[i + 2] *= k; const nx = this.n[i], ny = this.n[i + 1], nz = this.n[i + 2] / k, L = Math.hypot(nx, ny, nz) || 1; this.n[i] = nx / L; this.n[i + 1] = ny / L; this.n[i + 2] = nz / L; } for (const b of this.cb) { b[1] *= k; b[3] *= k; } return this; }   // flatten depth (cliff faces that must not bulge into a path)
  move(x, y, z) { for (let i = 0; i < this.p.length; i += 3) { this.p[i] += x; this.p[i + 1] += y; this.p[i + 2] += z; }
    for (const b of this.cb) { b[0] += x; b[1] += z; b[5] += y; } for (const k of this.keep) { k[0] += x; k[2] += x; k[1] += z; k[3] += z; k[4] += y; } for (const f of this.fl) { f.x += x; f.z += z; f.y += y; f.y2 += y; } return this; }
  add(m) { const t0 = this.p.length / 9; for (const k of ['p', 'n', 'c']) { const a = this[k], b = m[k]; for (let i = 0; i < b.length; i++) a.push(b[i]); } for (const [x, y] of m.nc || []) this.nc.push([x + t0, y + t0]); return this; }
  bbox() { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let k = 0; k < this.p.length; k += 3) for (let a = 0; a < 3; a++) { b[a] = Math.min(b[a], this.p[k + a]); b[a + 3] = Math.max(b[a + 3], this.p[k + a]); } return b; }
  lift() { const b = this.bbox(); this.move(0, -b[1], 0);   // keep the modelled origin (grid footprint centre), base at y=0
    const ex = Math.max(-b[0], b[3]), ez = Math.max(-b[2], b[5]), e = 0.004;   // tiny anchors → symmetric bbox (Map Builder centres kit models on their bbox)
    for (const [x, z] of [[-ex, -ez], [ex, ez], [-ex, ez], [ex, -ez]]) this.tri([x, 0, z], [x + (x < 0 ? e : -e), 0, z], [x, 0, z + (z < 0 ? e : -e)], P.dirt, [0, 1, 0]);
    return this; }
  tris() { return this.p.length / 9; }
  // game shapes (local, before lift; lift moves them too)
  colBox(x0, z0, x1, z1, h, y0 = 0) { this.cb.push([(x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(z1 - z0), h, y0]); return this; }
  // walkable block top: floor (not solid-below) + collision box 0.6 m under the top → feet coming off a stair/ramp edge pass over it, ground walkers are stopped
  solidTop(x0, z0, x1, z1, H) { this.floor(x0, z0, x1, z1, H, H, 0); this.colBox(x0, z0, x1, z1, H - 0.6); return this; }   // one box = one game collider (boxes export as a single rect since 2026-11-26; the old 2 m grid only cost colliders)
  floor(x0, z0, x1, z1, y, y2 = y, sol) { const f = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, y, y2 }; if (sol != null) f.sol = sol; this.fl.push(f); return this; }
}

// ---------- shared organic helpers ----------
const V = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// tube along points with radii (roots, branches, vines)
function tube(m, pts0, rads0, n, k, o = {}) { const tStart = m.p.length / 9;
  const pts = [], rads = [], SUB = pts0.length > 2 ? 2 : 1, P = i => pts0[Math.max(0, Math.min(pts0.length - 1, i))];
  for (let i = 0; i < pts0.length - 1; i++) for (let s = 0; s < SUB; s++) { const t = s / SUB, p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), t2 = t * t, t3 = t2 * t;
    pts.push([0, 1, 2].map(c => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))); rads.push(rads0[i] + (rads0[i + 1] - rads0[i]) * t); }
  pts.push(pts0[pts0.length - 1]); rads.push(rads0[rads0.length - 1]); n = rads0[0] < 0.13 ? Math.min(n, 5) : Math.max(6, Math.min(n, 8));   // perf: thin tubes 5 sides, thick ≤ 8
  const fr = [], nr = []; let prevU = null;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const L = Math.hypot(...t) || 1; t = t.map(v => v / L);
    let up = prevU || (Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]); let w = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]]; const Lw = Math.hypot(...w) || 1; w = w.map(v => v / Lw);
    const u = [w[1] * t[2] - w[2] * t[1], w[2] * t[0] - w[0] * t[2], w[0] * t[1] - w[1] * t[0]]; prevU = u;   // parallel-transport-ish frame (no twisting)
    const ring = [], nrm = []; for (let j = 0; j < n; j++) { const an = j / n * Math.PI * 2, dx = u[0] * Math.cos(an) + w[0] * Math.sin(an), dy = u[1] * Math.cos(an) + w[1] * Math.sin(an), dz = u[2] * Math.cos(an) + w[2] * Math.sin(an);
      const r = rads[i] * (1 + (o.bump == null ? 0.06 : o.bump * 0.5) * Math.sin(j * 2.3 + i * 1.7)); ring.push([pts[i][0] + dx * r, pts[i][1] + dy * r, pts[i][2] + dz * r]); nrm.push([dx, dy, dz]); }
    fr.push(ring); nr.push(nrm); }
  for (let i = 0; i < fr.length - 1; i++) for (let j = 0; j < n; j++) { const jj = (j + 1) % n, top = nr[i][j][1] > 0.45 && o.top, kk = jit(top ? o.top : k, 0.035);
    m.triN(fr[i][j], fr[i][jj], fr[i + 1][jj], nr[i][j], nr[i][jj], nr[i + 1][jj], kk); m.triN(fr[i][j], fr[i + 1][jj], fr[i + 1][j], nr[i][j], nr[i + 1][jj], nr[i + 1][j], kk); }
  const e = fr[fr.length - 1], s = pts[pts.length - 1]; for (let j = 0; j < n; j++) m.tri(s, e[j], e[(j + 1) % n], o.end || k);
  if (Math.max(...rads0) < 0.12 && m.nc) m.nc.push([tStart, m.p.length / 9]);   // thin = decor, no collision
}
// beam between two points (box), w = width, h = height
function seg(m, a, b, w, h, k, o) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], hl = Math.hypot(dx, dz), L = Math.hypot(hl, dy);
  const s = new Mesh(); s.box(0, -h / 2, -w / 2, L, h / 2, w / 2, k, Object.assign({ skip: '' }, o)); s.rotAxis([0, 0, 1], Math.atan2(dy, hl)); s.rotY(-Math.atan2(dz, dx)); s.move(a[0], a[1], a[2]); m.add(s); }
// dome (sphere top) by stacked rings
function dome(m, cx, y0, cz, r, h, n, k, o = {}) { const st = o.st || 5, dStart = m.p.length / 9, small = r < 0.32 && h < 0.35; let pr = r, py = y0; for (let i = 1; i <= st; i++) { const t = i / st, ry = y0 + h * Math.sin(t * Math.PI / 2), rr = r * Math.cos(t * Math.PI / 2); m.cyl(cx, py, cz, pr, ry, Math.max(rr, 0.0011), n, o.ring ? o.ring(i) : k, { open: i < st, top: k }); pr = rr; py = ry; }  if (small && m.nc) m.nc.push([dStart, m.p.length / 9]); }
function orb(m, cx, cy, cz, r, k) { dome(m, cx, cy, cz, r, r, 8, k, { st: 3 }); const d = new Mesh(); dome(d, 0, 0, 0, r, r, 8, k, { st: 3 }); d.rotAxis([1, 0, 0], Math.PI).move(cx, cy, cz); m.add(d); }
function mossClump(m, x, y, z, s) { for (let i = 0; i < 3; i++) dome(m, x + (R() - 0.5) * s, y, z + (R() - 0.5) * s, s * (0.35 + R() * 0.25), s * (0.2 + R() * 0.15), 7, jit(R() < 0.5 ? P.moss : P.mossL, 0.08), { st: 2 }); }
// curved bark shell: outer radius Rr, thickness t, angles a0..a1, height H, hole(angle, y) → skip
function shell(m, Rr, t, a0, a1, H, hole) {
  const na = Math.max(8, Math.round((a1 - a0) * Rr / 0.5)), ny = Math.round(H / 0.6);
  const rid = a => 0.24 * Math.sin(a * 23) + 0.1 * Math.sin(a * 57 + 1) + 0.05 * Math.sin(a * 131), drid = a => 5.52 * Math.cos(a * 23) + 5.7 * Math.cos(a * 57 + 1) + 6.55 * Math.cos(a * 131);
  const rin = a => Rr - t - 0.12 * Math.sin(a * 31 + 1) - 0.06 * Math.sin(a * 83), drin = a => -(3.72 * Math.cos(a * 31 + 1) + 4.98 * Math.cos(a * 83));
  const jag = a => H + 1.1 * Math.sin(a * 7 + 0.5) + 0.6 * Math.sin(a * 19) + 0.3 * Math.sin(a * 43), yv = (a, j) => j >= ny ? jag(a) : H * j / ny;
  const P3 = (a, y, r) => [Math.cos(a) * r, y, Math.sin(a) * r];
  const nv = (a, r, dr, sg) => { const u = [Math.cos(a), Math.sin(a)], v = [-Math.sin(a), Math.cos(a)]; const x = sg * (r * u[0] - dr * v[0]), z = sg * (r * u[1] - dr * v[1]), L = Math.hypot(x, z); return [x / L, 0, z / L]; };
  const kOut = (a, y) => { const q = 0.5 + 0.5 * Math.sin(a * 23), base = mix(P.barkD, P.barkL, 0.2 + 0.6 * q * (0.8 + 0.2 * Math.sin(a * 5 + y * 0.3))), mo = Math.max(0, 1 - y / 1.8) * (0.55 + 0.45 * Math.sin(a * 9)) + Math.max(0, Math.sin(a * 3 + y * 0.5) - 0.85) * 3; return mix(base, P.moss, Math.min(1, mo)); };
  const kIn = (a, y) => mix(mix(P.woodD, P.wood, 0.45 + 0.35 * Math.sin(a * 31 + 1) + 0.12 * Math.sin(y * 0.9 + a * 4)), P.moss, Math.max(0, 1 - y / 1.1));
  for (let i = 0; i < na; i++) for (let j = 0; j < ny; j++) { const aa = a0 + (a1 - a0) * i / na, ab = a0 + (a1 - a0) * (i + 1) / na, am = (aa + ab) / 2, ym = H * (j + 0.5) / ny;
    if (hole && hole(am, ym)) continue; const y00 = yv(aa, j), y10 = yv(ab, j), y01 = yv(aa, j + 1), y11 = yv(ab, j + 1);
    const o00 = P3(aa, y00, Rr + rid(aa)), o10 = P3(ab, y10, Rr + rid(ab)), o11 = P3(ab, y11, Rr + rid(ab)), o01 = P3(aa, y01, Rr + rid(aa)), na_ = nv(aa, Rr + rid(aa), drid(aa), 1), nb_ = nv(ab, Rr + rid(ab), drid(ab), 1);
    m.triNC(o00, o10, o11, na_, nb_, nb_, kOut(aa, y00), kOut(ab, y10), kOut(ab, y11)); m.triNC(o00, o11, o01, na_, nb_, na_, kOut(aa, y00), kOut(ab, y11), kOut(aa, y01));
    const i00 = P3(aa, y00, rin(aa)), i10 = P3(ab, y10, rin(ab)), i11 = P3(ab, y11, rin(ab)), i01 = P3(aa, y01, rin(aa)), ia = nv(aa, rin(aa), drin(aa), -1), ib = nv(ab, rin(ab), drin(ab), -1);
    m.triNC(i00, i10, i11, ia, ib, ib, kIn(aa, y00), kIn(ab, y10), kIn(ab, y11)); m.triNC(i00, i11, i01, ia, ib, ia, kIn(aa, y00), kIn(ab, y11), kIn(aa, y01)); }
  for (let i = 0; i < na; i++) { const aa = a0 + (a1 - a0) * i / na, ab = a0 + (a1 - a0) * (i + 1) / na;
    m.quad(P3(aa, jag(aa), Rr + rid(aa)), P3(ab, jag(ab), Rr + rid(ab)), P3(ab, jag(ab), rin(ab)), P3(aa, jag(aa), rin(aa)), jit(P.mossL, 0.06), [0, 1, 0]); }
  for (const a of [a0, a1]) m.quad(P3(a, 0, rin(a)), P3(a, 0, Rr + rid(a)), P3(a, jag(a), Rr + rid(a)), P3(a, jag(a), rin(a)), P.barkD);
  for (let v = 0; v < 2; v++) { const a = a0 + (a1 - a0) * (0.25 + 0.5 * v + (R() - 0.5) * 0.15), pts = []; for (let j = 0; j <= 6; j++) { const aj = a + 0.03 * Math.sin(j * 1.7 + v), y = j / 6 * H * 0.85; if (hole && hole(aj, y)) break; pts.push(P3(aj, y, Rr - t - 0.14)); }
    if (pts.length > 2) tube(m, pts, pts.map((_, j) => 0.32 - j * 0.035), 8, P.barkD, { top: P.moss }); }
  for (let v = 0; v < 2; v++) { const a = a0 + (a1 - a0) * (0.3 + 0.4 * v), y = jag(a) - 0.3, p0 = P3(a, y, Rr - t / 2), p1 = P3(a + 0.05, y + 2.2, Rr + 1.4), p2 = P3(a + 0.1, y + 3.4, Rr + 2.6);
    tube(m, [p0, p1, p2], [0.5, 0.35, 0.2], 8, P.bark, { top: P.barkL }); dome(m, p2[0], p2[1] - 0.6, p2[2], 2.0, 1.5, 10, jit(P.leaf, 0.05), { st: 4, ring: i => jit(i < 2 ? P.leafD : i < 3 ? P.leaf : P.leafL, 0.05) }); }
}
// buttress root flaring out from the trunk base at angle a
function buttress(m, a, s = 1) { const u = r => [Math.cos(a + (r - TR) * 0.025) * r, Math.sin(a + (r - TR) * 0.025) * r];
  const pts = [[TR - 0.5, 3.4 * s], [TR + 0.6, 1.9 * s], [TR + 1.9, 0.75 * s], [TR + 3.2, 0.12], [TR + 4.3, -0.25]].map(([r, y]) => { const q = u(r); return [q[0], y, q[1]]; });
  tube(m, pts, [1.15, 0.95, 0.66, 0.36, 0.12].map(v => v * s), 10, P.bark, { top: P.moss }); const q = u(TR + 1.3); m.colBox(q[0] - 0.8, q[1] - 0.8, q[0] + 0.8, q[1] + 0.8, 1.5 * s); }
// re-centre an arc piece (built around the trunk axis) on its own middle
const centreArc = (m, Rr, am) => { m.move(-Math.cos(am) * (Rr - 0.6), 0, -Math.sin(am) * (Rr - 0.6)); m.rotY(am - Math.PI / 2); return m; };
const arcCols = (m, Rr, a0, a1, H, skip, n = 6) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n; if (skip && skip(a)) continue; const x = Math.cos(a) * (Rr - 0.6), z = Math.sin(a) * (Rr - 0.6); m.colBox(x - 0.9, z - 0.9, x + 0.9, z + 0.9, H); } };

// ---------- 1. hollow tree ----------
const TR = 15, TT = 1.4, TH = 15, Q = Math.PI / 2, GH = 7.5;   // trunk radius / wall / height, GH = bridge deck + plateau height (user 2026-12-03: bigger tree, wider bridge, taller cave)
function trunkWall() { R = rng(11); const m = new Mesh(); shell(m, TR, TT, Math.PI / 4, 3 * Math.PI / 4, TH); arcCols(m, TR, Math.PI / 4, 3 * Math.PI / 4, TH); for (const f of [0.18, 0.52, 0.84]) buttress(m, Math.PI / 4 + Q * f, 0.9 + R() * 0.25);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + Q * (i + 0.5) / 4; mossClump(m, Math.cos(a) * (TR + 0.2), 0, Math.sin(a) * (TR + 0.2), 1.2); }
  return centreArc(m, TR, Q); }
function trunkDoor(y0 = 0, off = 0, dw = 0.2, D0 = 4.6, D1 = 1.8) { R = rng(13 + y0); const m = new Mesh(), am = Q + off;   // arched opening 2·dw·TR wide, D0+D1 high (y0 = sill height: GH = bridge gate); off moves the opening along the arc
  const hole = (a, y) => Math.abs(a - am) < dw && y >= y0 && y < y0 + D0 + D1 * Math.sqrt(Math.max(0, 1 - ((a - am) / dw) ** 2));
  shell(m, TR, TT, Math.PI / 4, 3 * Math.PI / 4, TH, hole); arcCols(m, TR, Math.PI / 4, 3 * Math.PI / 4, TH, a => Math.abs(a - am) < dw + 0.06, y0 ? 18 : 6);
  if (y0) for (let i = 0; i < 18; i++) { const a = Math.PI / 4 + Q * (i + 0.5) / 18; if (Math.abs(a - am) >= dw + 0.06) continue; const x = Math.cos(a) * (TR - 0.6), z = Math.sin(a) * (TR - 0.6); m.colBox(x - 0.9, z - 0.9, x + 0.9, z + 0.9, y0 - 0.6); }
  const fr = []; for (let i = 0; i <= 12; i++) { const s = -1 + i / 6, a = am + s * dw * 1.05, y = i === 0 || i === 12 ? 0 : D0 + D1 * 1.05 * Math.sqrt(Math.max(0, 1 - s * s)); fr.push([Math.cos(a) * (TR + 0.3), Math.min(y, D0 + D1 + 0.1), Math.sin(a) * (TR + 0.3)]); }
  if (!y0) for (const f of [0.12, 0.88]) { const ab = Math.PI / 4 + Q * f; if (Math.abs(ab - am) > 0.42) buttress(m, ab, 0.95); }
  if (y0) for (const f of [0.15, 0.85]) buttress(m, Math.PI / 4 + Q * f, 1.0);
  if (!y0) { const ox = Math.cos(am) * TR, oz = Math.sin(am) * TR, hw = dw * TR + 0.4; m.keep.push([ox - hw, oz - 2.6, ox + hw, oz + 3.2, D0 - 0.2]); }
  for (const q of fr) q[1] += y0; fr[1][1] = y0 + 2.2; fr[11][1] = y0 + 2.2; if (y0) { fr[0][1] = y0; fr[12][1] = y0; } tube(m, fr, fr.map(() => 0.45), 7, P.barkD, { top: P.moss });   // root frame around the door
  if (!y0) for (const s of [-1, 1]) tube(m, [[Math.cos(am + s * 0.24) * (TR + 0.3), 0.8, Math.sin(am + s * 0.24) * (TR + 0.3)], [Math.cos(am + s * 0.3) * (TR + 1.4), 0.2, Math.sin(am + s * 0.3) * (TR + 1.4)], [Math.cos(am + s * 0.34) * (TR + 2.6), 0.05, Math.sin(am + s * 0.34) * (TR + 2.6)]], [0.55, 0.4, 0.15], 7, P.bark, { top: P.moss });
  for (const s of [-1, 1]) { const a = am + s * (dw + 0.04); orb(m, Math.cos(a) * (TR + 0.8), y0 + D0, Math.sin(a) * (TR + 0.8), 0.28, P.gold); }
  return centreArc(m, TR, Q); }
// curved stair, origin = TOP step (at y = rise), heads +z from the top while descending and curving towards -x (mir = mirror in z → heads -z)
function stairCurve(mir) { R = rng(mir ? 18 : 17); const m = new Mesh(), rc = 3.4, w = 2.6, n = 20, rise = 6, sweep = Math.PI * 0.75, zs = mir ? -1 : 1;
  const at = (th, r) => [-rc + Math.cos(th) * r, Math.sin(th) * r * zs];
  for (let i = 0; i < n; i++) { const th = sweep * (i + 0.5) / n, y = rise * (n - i) / n, s = new Mesh(); s.box(-w / 2, y - 0.22, -0.55, w / 2, y, 0.55, jit(i % 2 ? P.wood : P.woodL, 0.05), { top: jit(P.woodL, 0.04), skip: '' });
    s.rotY(-th * zs).move(...((p) => [p[0], 0, p[1]])(at(th, rc))); m.add(s);
    for (const dr of [-0.85, 0, 0.85]) { const p = at(th, rc + dr); m.floor(p[0] - 0.5, p[1] - 0.5, p[0] + 0.5, p[1] + 0.5, y, y, 0); } }
  const str = r => Array.from({ length: 11 }, (_, i) => { const th = sweep * i / 10, p = at(th, r); return [p[0], rise * (1 - i / 10) - 0.25, p[1]]; });
  tube(m, str(rc - w / 2), new Array(11).fill(0.18), 6, P.woodD); tube(m, str(rc + w / 2), new Array(11).fill(0.18), 6, P.woodD);
  for (let i = 0; i <= 10; i += 2) { const th = sweep * i / 10, p = at(th, rc + w / 2), y = rise * (1 - i / 10); seg(m, [p[0], y - 0.2, p[1]], [p[0], y + 1.1, p[1]], 0.14, 0.14, P.woodD); }
  const rl = str(rc + w / 2).map(q => [q[0], q[1] + 1.35, q[2]]); tube(m, rl, new Array(11).fill(0.08), 5, P.woodL);
  for (let i = 0; i < 4; i++) { const q = rl[i * 3 + 1]; tube(m, [q, [q[0] + 0.15, q[1] - 0.7, q[2] + 0.15 * zs]], [0.07, 0.04], 4, P.leaf); }
  return m; }
function landing() { R = rng(19); const m = new Mesh(), r = 3, H = 6;
  m.cyl(0, H - 0.4, 0, r, H, r, 16, jit(P.wood, 0.05), { top: jit(P.woodL, 0.04), bottom: 1 });
  for (let i = -2; i <= 2; i++) seg(m, [-r * Math.sqrt(1 - (i / 3) ** 2) + 0.1, H + 0.01, i * 1.1], [r * Math.sqrt(1 - (i / 3) ** 2) - 0.1, H + 0.01, i * 1.1], 0.06, 0.02, P.woodD);
  tube(m, [[0, 0, 0], [0.3, H * 0.4, 0.2], [0, H - 0.4, 0]], [0.8, 0.55, 0.6], 9, P.bark, { top: P.barkL });
  for (let i = 0; i < 4; i++) { const a = i * Q + 0.4; tube(m, [[0, H * 0.55, 0], [Math.cos(a) * 1.6, H - 0.9, Math.sin(a) * 1.6], [Math.cos(a) * 2.6, H - 0.45, Math.sin(a) * 2.6]], [0.32, 0.22, 0.15], 6, P.bark); }
  for (let i = 0; i < 5; i++) { const a = i * Q + 0.6; tube(m, [[Math.cos(a) * 0.6, 0.6, Math.sin(a) * 0.6], [Math.cos(a) * 1.6, 0.15, Math.sin(a) * 1.6], [Math.cos(a) * 2.4, 0.02, Math.sin(a) * 2.4]], [0.4, 0.26, 0.1], 6, P.bark, { top: P.moss }); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; if (i === 0 || i === 5) continue; seg(m, [Math.cos(a) * (r - 0.15), H, Math.sin(a) * (r - 0.15)], [Math.cos(a) * (r - 0.15), H + 1.1, Math.sin(a) * (r - 0.15)], 0.13, 0.13, P.woodD); }
  m.floor(-2.2, -2.2, 2.2, 2.2, H, H, 0); m.colBox(-0.8, -0.8, 0.8, 0.8, H - 0.6); return m; }
function rootBump() { R = rng(23); const m = new Mesh(); tube(m, [[-2.4, -0.3, 0], [-1.4, 0.8, 0.2], [0, 1.15, -0.1], [1.4, 0.8, 0.15], [2.4, -0.3, 0]], [0.45, 0.6, 0.65, 0.6, 0.45], 9, P.bark, { top: P.moss });
  tube(m, [[-1.8, -0.2, 0.6], [-0.6, 0.55, 0.7], [0.8, 0.5, 0.75], [1.9, -0.2, 0.5]], [0.3, 0.4, 0.38, 0.28], 7, P.barkD, { top: P.mossL }); mossClump(m, 0.4, 0.9, -0.3, 0.9);
  m.colBox(-2.2, -0.7, 2.2, 0.9, 1.2); return m; }
function beam() { R = rng(29); const m = new Mesh(); tube(m, [[-3.2, 0.5, 0], [-1, 0.6, 0.05], [1, 0.55, -0.05], [3.2, 0.5, 0]], [0.5, 0.48, 0.48, 0.5], 8, P.bark, { top: P.moss });
  for (let i = 0; i < 3; i++) { const x = -2 + i * 2; tube(m, [[x, 1.0, -0.2], [x + 0.2, 0.5, -0.55], [x + 0.4, 0, -0.2], [x + 0.6, 0.5, 0.5], [x + 0.8, 1.0, 0.1]], [0.08, 0.08, 0.08, 0.08, 0.08], 4, P.leaf); }
  for (let i = 0; i < 5; i++) tube(m, [[-2.6 + i * 1.3, 0.1, 0.3], [-2.6 + i * 1.3, -0.6 - R() * 0.8, 0.35]], [0.06, 0.03], 4, P.leafL);
  m.move(0, 0.9, 0); return m; }


// stair grown out of the inner trunk wall: from angle a0 (ground) to a1 (6.5 m), steps cantilever from the wall on root brackets, branch rail on the open side
const RIN = TR - TT, SR0 = RIN - 2.5;
function wallStair(dir) { R = rng(dir > 0 ? 211 : 213); const m = new Mesh(), n = 22, rise = 6.5, A0 = 92 * Math.PI / 180, A1 = 17 * Math.PI / 180, ang = i => dir * (A0 + (A1 - A0) * i / n);
  const P3 = (a, y, r) => [Math.cos(a) * r, y, Math.sin(a) * r];
  for (let i = 0; i < n; i++) { const a = ang(i + 0.5), y = rise * (i + 1) / n, w = Math.abs(A1 - A0) / n * (SR0 + RIN) / 2 + 0.12, st = new Mesh();
    st.box(SR0, y - 0.26, -w / 2, RIN + 0.25, y, w / 2, jit(i % 2 ? P.wood : P.woodL, 0.05), { top: jit(P.woodL, 0.04), skip: '' }); st.rotY(-a); m.add(st);
    for (const r of [SR0 + 0.6, SR0 + 1.6]) { const p = P3(a, 0, r); m.floor(p[0] - 0.5, p[2] - 0.5, p[0] + 0.5, p[2] + 0.5, y, y, 0); }
    if (i % 2 === 1 && y > 0.8) tube(m, [P3(a, y - 1.3, RIN - 0.05), P3(a, y - 0.7, RIN - 0.8), P3(a, y - 0.28, SR0 + 0.5)], [0.22, 0.17, 0.12], 5, P.barkD, { top: P.moss });
    if (i % 4 === 0) seg(m, P3(a, y, SR0 + 0.12), P3(a, y + 1.15, SR0 + 0.12), 0.13, 0.13, P.woodD);
    if (i % 7 === 3) { const q = P3(a, y + 1.8, RIN - 0.25); seg(m, P3(a, y + 1.6, RIN), q, 0.08, 0.08, P.woodD); orb(m, q[0], q[1] - 0.1, q[2], 0.22, P.gold); } }
  const rl = Array.from({ length: 12 }, (_, i) => P3(ang(i * n / 11), rise * (i * n / 11) / n + 1.1, SR0 + 0.12)); tube(m, rl, rl.map(() => 0.08), 5, P.woodL);
  for (let i = 0; i < 5; i++) { const q = rl[i * 2 + 1]; tube(m, [q, [q[0] * 0.98, q[1] - 0.7, q[2] * 0.98]], [0.06, 0.03], 4, P.leaf); }
  return m; }
// balcony at the bridge gate (angles ±21°, 6.5 m) + sill across the wall into the gate
function balcony() { R = rng(215); const m = new Mesh(), H = 6.5, A = 21 * Math.PI / 180, r0 = RIN - 3.4, P3 = (a, y, r) => [Math.cos(a) * r, y, Math.sin(a) * r];
  for (let i = 0; i < 10; i++) { const a0 = -A + 2 * A * i / 10, a1 = -A + 2 * A * (i + 1) / 10, k = jit(i % 2 ? P.wood : P.woodL, 0.05);
    m.quad(P3(a0, H, r0), P3(a1, H, r0), P3(a1, H, RIN + 0.2), P3(a0, H, RIN + 0.2), k, [0, 1, 0]); m.quad(P3(a0, H - 0.3, r0), P3(a1, H - 0.3, r0), P3(a1, H - 0.3, RIN + 0.2), P3(a0, H - 0.3, RIN + 0.2), P.woodD, [0, -1, 0]);
    m.quad(P3(a0, H - 0.3, r0), P3(a1, H - 0.3, r0), P3(a1, H, r0), P3(a0, H, r0), P.woodD, [-Math.cos(a0), 0, -Math.sin(a0)]); }
  m.box(RIN, H - 0.3, -2.1, TR + 0.4, H, 2.1, P.woodL, { skip: 'b' });   // sill through the gate
  for (let i = 0; i < 4; i++) { const a = -A + 2 * A * (i + 0.5) / 4; tube(m, [P3(a, H - 3.2, RIN - 0.05), P3(a, H - 1.6, RIN - 1.2), P3(a, H - 0.35, r0 + 0.5)], [0.4, 0.3, 0.2], 6, P.bark, { top: P.moss }); }
  const rl = Array.from({ length: 9 }, (_, i) => P3(-A * 0.75 + 1.5 * A * i / 8, H + 1.1, r0 + 0.12)); tube(m, rl, rl.map(() => 0.09), 5, P.woodL);
  for (let i = 0; i < 9; i += 2) seg(m, [rl[i][0], H, rl[i][2]], rl[i], 0.14, 0.14, P.woodD);
  for (const s of [-1, 1]) { const q = P3(s * A * 0.6, H + 2.4, RIN - 0.3); orb(m, q[0], q[1], q[2], 0.26, P.gold); }
  for (let x = r0 + 0.5; x < TR + 0.3; x += 1) for (let z = -2; z < 2; z += 1) { const a = Math.atan2(z + 0.5, x + 0.5); if (Math.abs(a) < A || x >= RIN - 0.4) m.floor(x, z, x + 1, z + 1, H, H, 0); }
  return m; }
// root knot: the tree's own roots breaking through the floor (centre cover)
function rootKnot() { R = rng(217); const m = new Mesh();
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, b = a + 2.1 + R() * 0.5, h = 1.0 + R() * 0.6, r0 = 0.45 + R() * 0.2;
    tube(m, [[Math.cos(a) * 3.2, -0.4, Math.sin(a) * 3.2], [Math.cos(a) * 2.0, h * 0.7, Math.sin(a) * 2.0], [Math.cos((a + b) / 2) * 0.6, h, Math.sin((a + b) / 2) * 0.6], [Math.cos(b) * 1.9, h * 0.6, Math.sin(b) * 1.9], [Math.cos(b) * 3.0, -0.4, Math.sin(b) * 3.0]],
      [r0 * 0.8, r0, r0 * 0.9, r0 * 0.8, r0 * 0.6], 10, i % 2 ? P.bark : P.barkD, { top: P.moss }); }
  mossClump(m, 0, 1.0, 0, 1.4); for (let i = 0; i < 7; i++) { const a = i * 0.9, x = Math.cos(a) * 2.3, z = Math.sin(a) * 2.3, h = 0.3 + R() * 0.35; m.cyl(x, 0, z, 0.06, h, 0.05, 6, P.cream); dome(m, x, h, z, 0.24, 0.14, 8, i % 2 ? P.teal : P.tealL, { st: 2 }); }
  m.colBox(-1.9, -1.9, 1.9, 1.9, 1.4); return m; }
function barrels() { R = rng(219); const m = new Mesh(); for (const [x, z, h] of [[0, 0, 1.2], [1.0, 0.3, 1.0], [0.4, -0.9, 1.1]]) { m.cyl(x, 0, z, 0.42, h / 2, 0.48, 10, jit(P.wood, 0.05)); m.cyl(x, h / 2, z, 0.48, h, 0.42, 10, jit(P.wood, 0.05), { top: P.woodL });
  for (const y of [0.15, h - 0.15]) m.cyl(x, y - 0.04, z, 0.47, y + 0.04, 0.47, 10, P.woodD, { open: 1 }); } m.box(-0.6, 1.2, -0.4, 0.2, 1.4, 0.3, P.cloth); m.colBox(-0.5, -1.4, 1.5, 0.8, 1.2); return m; }


function cliffFace(L, H, seed, lod = 1) { R = rng(seed); const m = new Mesh(), BW = lod < 1 ? 1.45 : 1, DN = lod < 1 ? 6 : 7;   // lod < 1 = big landforms: bigger rocks, fewer extras (perf)
  for (let y = 0; y < H - 0.3; ) { const rh = 0.9 + R() * 1.0; let x = -L / 2 - R() * 0.8;
    while (x < L / 2) { const bw = (1.8 + R() * 1.8) * BW, d = 0.9 + R() * 1.1 - y / H * 0.4, c = new Mesh(), top = R() < 0.75 ? jit(P.moss, 0.08) : jit(P.cliffS, 0.06), r = R();
      const kb = jit(r < 0.45 ? P.cliffS : r < 0.75 ? P.cliffD : mix(P.cliffS, P.moss, 0.55), 0.08), hh = Math.min(rh, H - y) + 0.1;
      if (R() < 0.15) c.box(-bw / 2, 0, -0.2, bw / 2, hh, d, kb, { top, skip: '' }); else { dome(c, 0, 0, d * 0.35, bw * 0.6, hh * 1.05, DN, kb, { st: lod < 1 ? 2 : 3, ring: j => j > (lod < 1 ? 0 : 1) ? top : jit(kb, 0.04) }); }
      c.rotAxis([0, 1, 0], (R() - 0.5) * 0.7).rotAxis([1, 0, 0], (R() - 0.5) * 0.25).rotAxis([0, 0, 1], (R() - 0.5) * 0.25);
      c.move(Math.max(-L / 2 + bw / 2 - 0.4, Math.min(L / 2 - bw / 2 + 0.4, x + bw / 2)), y, 0.1 + (R() - 0.5) * 0.3); m.add(c); x += bw * (0.85 + R() * 0.2); }
    y += rh * (0.75 + R() * 0.2); }
  for (let i = 0; i < Math.round(L * H / (lod < 1 ? 30 : 12)); i++) dome(m, -L / 2 + R() * L, 0.5 + R() * (H - 1), 0.9 + R() * 0.5, 0.35 + R() * 0.4, 0.25, 6, jit(R() < 0.5 ? P.moss : P.mossL, 0.08), { st: 2 });   // moss tufts on the face
  for (let i = 0; i < Math.round(L / 1.6); i++) dome(m, -L / 2 + 0.6 + i * 1.6 + (R() - 0.5) * 0.6, H - 0.15, 0.3, 1.0 + R() * 0.5, 0.45, 8, jit(R() < 0.5 ? P.moss : P.mossL, 0.06), { st: 2 });   // moss cap
  for (let i = 0; i < Math.round(L / 2.2); i++) { const x = -L / 2 + 1 + i * 2.2 + (R() - 0.5), low = 1.2 + R() * (H * 0.45), x2 = x + (R() - 0.5) * 1.5;   // roots spilling over the edge
    tube(m, [[x - 0.4, H + 0.1, -0.8], [x, H + 0.15, 0.6], [x + (x2 - x) * 0.3, H - 1.2, 1.25], [x2, low + 1, 1.15], [x2 + 0.2, low, 0.9]], [0.42, 0.36, 0.3, 0.2, 0.08], 9, R() < 0.5 ? P.bark : P.barkD, { top: P.moss }); }
  for (let i = 0; i < Math.round(L / (lod < 1 ? 2.2 : 1.0)); i++) { const x = -L / 2 + 0.3 + i * (lod < 1 ? 2.2 : 1.0) + (R() - 0.5) * 0.4, len = 1.2 + R() * 2.2; tube(m, [[x, H + 0.05, 0.9], [x + 0.1, H - len * 0.5, 1.2], [x + 0.05, H - len, 1.15]], [0.06, 0.05, 0.03], 5, R() < 0.6 ? P.leaf : P.leafL);
    if (R() < 0.6) dome(m, x + 0.05, H - len - 0.15, 1.15, 0.2, 0.15, 6, jit(P.leafL, 0.1), { st: 2 }); }
  for (let i = 0; i < Math.round(L / (lod < 1 ? 3 : 1.4)); i++) { const x = -L / 2 + 0.5 + i * (lod < 1 ? 3 : 1.4) + (R() - 0.5) * 0.6, y = R() < 0.6 ? 0 : 1 + R() * (H - 2.5), z = y ? 0.9 : 1.6 + R() * 0.5;   // ferns at the base and on ledges
    for (let f = 0; f < 5; f++) { const a = f / 5 * Math.PI * 2 + R(); tube(m, [[x, y, z], [x + Math.cos(a) * 0.5, y + 0.5, z + Math.sin(a) * 0.4], [x + Math.cos(a) * 0.95, y + 0.35, z + Math.sin(a) * 0.75]], [0.09, 0.07, 0.02], 4, jit(f % 2 ? P.leaf : P.leafD, 0.08)); } }
  for (let i = 0; i < 3; i++) { const x = -L / 2 + 1 + R() * (L - 2), c = new Mesh(); dome(c, 0, 0, 0, 0.7 + R() * 0.5, 0.6 + R() * 0.4, 8, jit(P.stoneD, 0.06), { st: 3, ring: j => j > 2 ? P.moss : jit(P.stoneD, 0.05) }); c.move(x, 0, 1.6 + R() * 0.6); m.add(c); }
  m.colBox(-L / 2, -0.2, L / 2, 1.6, H); return m; }


// ---------- tree stair (user sketch 2026-12-03): door → short stair → shared face-off landing → one wide main stair → bridge gate ----------
function stairLanding(W = 8, D = 7) { R = rng(401); const m = new Mesh(), H = 2;
  m.box(-W / 2 + 0.3, 0, -D / 2 + 0.3, W / 2 - 0.3, H - 0.22, D / 2 - 0.3, P.dirt, { skip: 'b' });
  for (let z = -D / 2; z < D / 2 - 0.01; z += 0.5) { const k = jit(R() < 0.3 ? P.woodL : P.wood, 0.06), e = (R() - 0.5) * 0.18; m.box(-W / 2 - 0.05 + e, H - 0.22, z + 0.03, W / 2 + 0.05 - e * 0.5, H, z + 0.47, k, { top: k, skip: 'b' }); }
  for (const z of [-D / 2, D / 2]) m.box(-W / 2 - 0.1, H - 0.55, z - 0.13, W / 2 + 0.1, H - 0.2, z + 0.13, P.woodD, { skip: '' });
  for (const x of [-W / 2, W / 2]) m.box(x - 0.13, H - 0.55, -D / 2, x + 0.13, H - 0.2, D / 2, P.woodD, { skip: '' });
  const root = (x, z, nx, nz) => tube(m, [[x - nx * 0.5, H - 0.25, z - nz * 0.5], [x + nx * 0.25, H - 0.45, z + nz * 0.25], [x + nx * 0.6, H * 0.45, z + nz * 0.6], [x + nx * 1.5, -0.1, z + nz * 1.5]], [0.34, 0.32, 0.27, 0.12], 9, R() < 0.5 ? P.bark : P.barkD, { top: P.moss });
  for (let z = -D / 2 + 1.4; z < D / 2 - 0.6; z += 2.4) root(-W / 2, z, -1, 0); for (const x of [-W / 2 + 0.6, W / 2 - 0.9]) { root(x, -D / 2, 0, -1); root(x, D / 2, 0, 1); }
  for (const [x, z] of [[-W / 2 + 0.25, -D / 2 + 0.25], [-W / 2 + 0.25, D / 2 - 0.25]]) { tube(m, [[x, 0, z], [x, H + 1.0, z]], [0.22, 0.17], 8, P.woodD); orb(m, x, H + 1.2, z, 0.22, P.gold); }
  mossClump(m, -W / 2 - 0.6, 0, 0, 1.0); for (let i = 0; i < 4; i++) { const z = -2.5 + i * 1.6, x = -W / 2 - 0.7 - R() * 0.5; m.cyl(x, 0, z, 0.05, 0.35, 0.04, 6, P.cream); dome(m, x, 0.35, z, 0.2, 0.12, 7, P.tealL, { st: 2 }); }
  m.solidTop(-W / 2, -D / 2, W / 2, D / 2, H); return m; }
function shortFlight(W = 4) { R = rng(403); const m = new Mesh(), L = 3.4, H = 2, n = 7, sd = L / n;
  for (let i = 0; i < n; i++) { const z0 = -L / 2 + i * sd, top = (i + 1) * H / n, k = jit(i % 2 ? P.wood : P.woodL, 0.05), e = (R() - 0.5) * 0.14;
    m.box(-W / 2 + 0.2 + e, top - 0.2, z0, W / 2 - 0.2 + e, top, z0 + sd + 0.04, k, { top: jit(P.woodL, 0.04), skip: 'b' }); m.box(-W / 2 + 0.35, 0, z0, W / 2 - 0.35, top - 0.2, z0 + sd, P.dirt, { skip: 'b' }); }
  for (const sx of [-1, 1]) tube(m, [[sx * W / 2, 0.05, -L / 2 - 0.7], [sx * (W / 2 - 0.05), 0.9, -L / 2 + 1.0], [sx * W / 2, 1.85, L / 2 - 0.6], [sx * (W / 2 - 0.1), 2.35, L / 2 + 0.25]], [0.34, 0.31, 0.28, 0.24], 9, sx < 0 ? P.bark : P.barkD, { top: P.moss });
  m.floor(-W / 2, -L / 2, W / 2, L / 2, 0.1, H); return m; }
function mainFlight(W = 6, L = 6.2, Y1 = 6.5, TL = 2.0, TW = 4) { R = rng(405); const m = new Mesh(), Y0 = 2, n = Math.round((Y1 - Y0) / 0.3), sd = L / n, z0r = -(L + TL) / 2, zt = z0r + L;   // origin = middle of stair + sill
  for (let i = 0; i < n; i++) { const z0 = z0r + i * sd, top = Y0 + (i + 1) * (Y1 - Y0) / n, k = jit(i % 2 ? P.wood : P.woodL, 0.05);
    for (const [xa, xb] of [[-W / 2 + 0.2, -0.04], [0.04, W / 2 - 0.2]]) { const e = (R() - 0.5) * 0.12; m.box(xa + e, top - 0.2, z0, xb + e, top, z0 + sd + 0.04, k, { top: jit(P.woodL, 0.04), skip: 'b' }); }
    for (const sx of [-1, 1]) m.quad([sx * W / 2, 0, z0], [sx * W / 2, 0, z0 + sd], [sx * W / 2, top - 0.2, z0 + sd], [sx * W / 2, top - 0.2, z0], jit(mix(P.woodD, P.bark, R()), 0.05), [sx, 0, 0]); }
  m.box(-W / 2 + 0.2, 0, z0r, W / 2 - 0.2, Y0, zt, P.dirt, { skip: 'b' });
  m.box(-TW / 2, Y1 - 0.3, zt, TW / 2, Y1, zt + TL, P.woodL, { skip: 'b' }); for (let x = -TW / 2 + 0.5; x < TW / 2; x += 0.5) seg(m, [x, Y1 + 0.005, zt], [x, Y1 + 0.005, zt + TL], 0.035, 0.01, P.woodD);
  for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.12), rl = []; for (let i = 0; i <= 6; i++) rl.push([x, Y0 + (Y1 - Y0) * i / 6 + 1.05 + 0.07 * Math.sin(i * 2.1), z0r + L * i / 6]);
    tube(m, rl, rl.map(() => 0.1), 8, P.woodL);
    for (const i of [0, 3, 6]) { const p = rl[i]; tube(m, [[x, p[1] - 1.3, p[2]], [x + sx * 0.04, p[1] - 0.5, p[2]], [x, p[1] + 0.1, p[2]]], [0.32, 0.27, 0.24], 9, P.bark, { top: P.moss }); }
    const zm = z0r + L * 0.45, ym = Y0 + (Y1 - Y0) * 0.45; tube(m, [[x + sx * 0.35, 0, zm - 0.2], [x, ym, zm], [x - sx * 0.1, ym + 1.6, zm + 0.25]], [0.8, 0.62, 0.42], 10, P.bark, { top: P.moss });
    m.colBox(x - 0.55, zm - 0.55, x + 0.55, zm + 0.55, ym + 1.6);
    const pt = rl[6]; tube(m, [[x, pt[1], pt[2]], [x, pt[1] + 0.95, pt[2]]], [0.08, 0.07], 6, P.woodD); orb(m, x, pt[1] + 1.1, pt[2], 0.2, P.gold);
    for (let i = 0; i < 5; i++) { const p = rl[1 + i]; tube(m, [[p[0] + sx * 0.06, p[1], p[2]], [p[0] + sx * 0.14, p[1] - 0.55 - R() * 0.6, p[2] + 0.1]], [0.06, 0.03], 5, P.leaf); } }
  m.floor(-W / 2, z0r, W / 2, zt, Y0, Y1); m.floor(-TW / 2, zt, TW / 2, zt + TL, Y1, Y1, 0); return m; }

// ---------- elf shrine = capture point (layer-2 choke: 4 gates between woven walls) ----------
function shrine() { R = rng(501); const m = new Mesh(), RR = 9, GAP = 16 * Math.PI / 180, WH = 2.8, CH = 7.2, P3 = (a, y, r) => [Math.cos(a) * r, y, Math.sin(a) * r];
  m.cyl(0, 0, 0, RR + 0.9, 0.1, RR + 0.9, 36, jit(P.stoneD, 0.03), { top: P.stone }); m.cyl(0, 0.1, 0, RR * 0.62, 0.14, RR * 0.62, 32, P.woodL, { top: mix(P.woodL, P.cream, 0.25) });
  for (let i = 0; i < 32; i++) { const a0 = i / 32 * Math.PI * 2, a1 = (i + 0.6) / 32 * Math.PI * 2; m.quad(P3(a0, 0.15, 3.1), P3(a1, 0.15, 3.1), P3(a1, 0.15, 3.5), P3(a0, 0.15, 3.5), i % 2 ? P.teal : P.tealL, [0, 1, 0]); }
  for (let w = 0; w < 4; w++) { const c = w * Q + Q / 2, a0 = c - Q / 2 + GAP, a1 = c + Q / 2 - GAP;
    for (let i = 0; i <= 9; i++) { const a = a0 + (a1 - a0) * i / 9; tube(m, [P3(a, 0, RR), P3(a, WH + 0.25, RR)], [0.17, 0.12], 6, P.woodD); }
    for (let b = 0; b < 4; b++) { const y = 0.45 + b * 0.62, pts = []; for (let i = 0; i <= 18; i++) pts.push(P3(a0 + (a1 - a0) * i / 18, y, RR + 0.13 * Math.sin(i * Math.PI + b * Math.PI))); tube(m, pts, pts.map(() => 0.13), 7, b % 2 ? P.wood : P.woodL); }
    for (let i = 0; i < 6; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / 6, p = P3(a, WH, RR); dome(m, p[0], p[1] - 0.1, p[2], 1.0, 0.7, 9, jit(P.leaf, 0.05), { st: 3, ring: j => jit(j < 2 ? P.leafD : P.leafL, 0.05) }); const g = P3(a, 0, RR); m.colBox(g[0] - 0.75, g[2] - 0.75, g[0] + 0.75, g[2] + 0.75, WH); } }
  const cols = []; for (let g = 0; g < 4; g++) for (const sg of [-1, 1]) cols.push(g * Q + sg * (GAP + 0.04));
  for (const a of cols) { tube(m, [P3(a, -0.2, RR + 0.6), P3(a, CH * 0.35, RR + 0.1), P3(a + 0.02, CH * 0.75, RR - 0.4), P3(a + 0.04, CH, RR - 1.2)], [0.85, 0.6, 0.5, 0.42], 10, P.bark, { top: P.barkL });
    for (let r = 0; r < 3; r++) { const b = a + (r - 1) * 0.12; tube(m, [P3(a, 0.9, RR + 0.5), P3(b, 0.3, RR + 1.5), P3(b, -0.1, RR + 2.4)], [0.4, 0.25, 0.08], 8, P.barkD, { top: P.moss }); }
    const p = P3(a, 0, RR + 0.4); m.colBox(p[0] - 0.7, p[2] - 0.7, p[0] + 0.7, p[2] + 0.7, CH); }
  const ring = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; ring.push(P3(a, CH - 0.1 + 0.25 * Math.sin(a * 8), RR - 1.2)); } tube(m, ring, ring.map(() => 0.38), 8, P.bark, { top: P.moss });
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + R() * 0.1, p = P3(a, CH + 0.1, RR - 1.0 + (R() - 0.5)); dome(m, p[0], p[1] - 0.4, p[2], 2.5 + R() * 0.6, 1.5, 8, jit(P.leaf, 0.05), { st: 3, ring: j => jit(j < 2 ? P.leafD : j < 3 ? P.leaf : P.leafL, 0.05) }); }
  for (let g = 0; g < 4; g++) { const p = P3(g * Q, CH - 0.4, RR - 1.2); seg(m, p, [p[0], p[1] - 1.4, p[2]], 0.04, 0.04, P.woodD); orb(m, p[0], p[1] - 1.65, p[2], 0.3, P.gold); }
  m.cyl(0, 0, 0, 1.6, 0.9, 1.35, 16, jit(P.stone, 0.04), { top: P.stone }); m.cyl(0, 0.9, 0, 1.35, 1.05, 1.45, 16, P.stoneD, { open: 1 }); m.cyl(0, 0.85, 0, 1.25, 0.95, 1.25, 16, P.tealL, { top: P.tealL });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; tube(m, [[0, 0.9, 0], [Math.cos(a) * 0.35, 1.6, Math.sin(a) * 0.35], [Math.cos(a) * 0.6, 2.0, Math.sin(a) * 0.6]], [0.12, 0.09, 0.03], 6, i % 2 ? P.teal : P.tealL); }
  orb(m, 0, 1.95, 0, 0.32, P.tealL); m.colBox(-1.5, -1.5, 1.5, 1.5, 1.05);
  for (const c of [Q / 2, Q / 2 + Math.PI]) { const pts = []; for (let i = 0; i <= 6; i++) { const a = c - 0.32 + 0.64 * i / 6; pts.push(P3(a, -0.3 + 1.4 * Math.sin(i / 6 * Math.PI), 5.6)); } tube(m, pts, [0.4, 0.5, 0.55, 0.55, 0.55, 0.5, 0.4], 9, P.bark, { top: P.moss }); const g = P3(c, 0, 5.6); m.colBox(g[0] - 1.3, g[2] - 1.3, g[0] + 1.3, g[2] + 1.3, 1.1); }
  return m; }

// ---------- spawns ----------
function weave(m, a, b, H, gaps = []) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, n = Math.ceil(L / 0.7), open = t => gaps.some(([g0, g1]) => t > g0 && t < g1);
  for (let i = 0; i <= n; i++) { const t = i / n * L; if (open(t)) continue; const x = a[0] + ux * t, z = a[1] + uz * t; tube(m, [[x, 0, z], [x + uz * 0.03, H * 0.5, z - ux * 0.03], [x, H + 0.2, z]], [0.15, 0.13, 0.1], 7, P.woodD); }
  const segs = []; let t0 = 0; for (const [g0, g1] of gaps) { segs.push([t0, g0]); t0 = g1; } segs.push([t0, L]);
  for (const [s0, s1] of segs) { if (s1 - s0 < 0.3) continue; for (let bnd = 0; bnd < 5; bnd++) { const y = 0.4 + bnd * (H - 0.6) / 4, pts = [], k = Math.max(2, Math.round((s1 - s0) / 0.7)); for (let i = 0; i <= k; i++) { const t = s0 + (s1 - s0) * i / k, w = 0.12 * Math.sin(i * Math.PI + bnd * Math.PI); pts.push([a[0] + ux * t + uz * w, y, a[1] + uz * t - ux * w]); } tube(m, pts, pts.map(() => 0.12), 6, bnd % 2 ? P.wood : P.woodL); }
    m.colBox(Math.min(a[0] + ux * s0, a[0] + ux * s1) - 0.3 * Math.abs(uz), Math.min(a[1] + uz * s0, a[1] + uz * s1) - 0.3 * Math.abs(ux), Math.max(a[0] + ux * s0, a[0] + ux * s1) + 0.3 * Math.abs(uz), Math.max(a[1] + uz * s0, a[1] + uz * s1) + 0.3 * Math.abs(ux), H); } }
function lodge() { R = rng(601); const m = new Mesh(), W = 14, D = 10, H = 4.2, RH = 7.4;
  m.box(-W / 2, 0, -D / 2, W / 2, 0.25, D / 2, P.wood, { top: P.woodL });
  weave(m, [-W / 2, -D / 2], [-W / 2, D / 2], H, [[D / 2 - 2, D / 2 + 2]]); weave(m, [W / 2, -D / 2], [W / 2, D / 2], H);
  weave(m, [-W / 2, -D / 2], [W / 2, -D / 2], H, [[W / 2 - 1.6, W / 2 + 1.6]]); weave(m, [-W / 2, D / 2], [W / 2, D / 2], H, [[W / 2 - 1.6, W / 2 + 1.6]]);
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) { tube(m, [[x * 1.03, -0.2, z * 1.05], [x, H * 0.6, z], [x * 0.98, H + 0.8, z * 0.96]], [0.55, 0.42, 0.35], 10, P.bark, { top: P.barkL }); m.colBox(x - 0.6, z - 0.6, x + 0.6, z + 0.6, H + 0.8); }
  tube(m, [[-W / 2 - 1, RH, 0], [0, RH + 0.15, 0], [W / 2 + 1, RH, 0]], [0.32, 0.3, 0.32], 8, P.bark, { top: P.moss });
  const rows = 7, cols = 13; for (const sz of [-1, 1]) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const t0 = r / rows, t1 = (r + 1.35) / rows, x0 = -W / 2 - 1 + (W + 2) * c / cols - 0.1, x1 = -W / 2 - 1 + (W + 2) * (c + 1) / cols + 0.1;
    const zz = t => sz * (D / 2 + 1.0) * (1 - t), yy = t => H + 0.2 + (RH - H - 0.2) * Math.sin(t * Math.PI / 2) + 0.12 * (r % 2), k = jit((r + c) % 3 === 0 ? P.leafD : (r + c) % 3 === 1 ? P.leaf : P.leafL, 0.05), xm = (x0 + x1) / 2;
    m.quad([x0, yy(t0), zz(t0)], [x1, yy(t0), zz(t0)], [x1 - 0.05, yy(t1), zz(t1)], [x0 + 0.05, yy(t1), zz(t1)], k, [0, 1, -sz * 0.6]); m.tri([x0, yy(t0), zz(t0)], [x1, yy(t0), zz(t0)], [xm, yy(t0) - 0.15, zz(t0) + sz * 0.35], k, [0, 1, 0]); }
  for (const sx of [-1, 1]) { const x = sx * W / 2; m.tri([x, H, -D / 2], [x, H, D / 2], [x, RH, 0], jit(P.woodD, 0.05), [sx, 0, 0]); for (let i = 1; i < 5; i++) seg(m, [x + sx * 0.05, H + i * 0.6, -D / 2 * (1 - i / 5.5)], [x + sx * 0.05, H + i * 0.6, D / 2 * (1 - i / 5.5)], 0.06, 0.1, P.wood); }
  seg(m, [0, RH, 0], [0, RH - 2, 0], 0.04, 0.04, P.woodD); orb(m, 0, RH - 2.3, 0, 0.35, P.gold); for (const z of [-2.2, 2.2]) { orb(m, -W / 2 - 0.4, 3.0, z, 0.24, P.gold); seg(m, [-W / 2, 3.0, z], [-W / 2 - 0.4, 3.2, z], 0.05, 0.05, P.woodD); }
  return m; }
function palisade() { R = rng(701); const m = new Mesh(), L = 8;
  for (let x = -L / 2 + 0.22; x < L / 2; x += 0.44) { const h = 3.0 + R() * 0.8, z = (R() - 0.5) * 0.1; m.cyl(x, 0, z, 0.22, h, 0.2, 8, jit(R() < 0.5 ? P.bark : P.barkL, 0.06)); m.cyl(x, h, z, 0.2, h + 0.55, 0.001, 8, P.woodL); }
  for (const y of [0.9, 2.3]) seg(m, [-L / 2, y, 0.26], [L / 2, y + 0.05, 0.26], 0.14, 0.18, P.woodD);
  m.colBox(-L / 2, -0.3, L / 2, 0.3, 3.4); return m; }

// ---------- painterly vertex shading (hand-painted look): contact darkening at the base, lit tops, shaded undersides, warm/cool drift ----------
function paintShade(T, ao) { const p = T.p, n = T.n, c = T.c; let h = 1; for (let i = 1; i < p.length; i += 3) h = Math.max(h, p[i]);
  for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], ny = n[i + 1];
    let f = (ny > 0.55 ? 1.07 : ny < -0.35 ? 0.78 : 1) * (1 + 0.08 * (y / h - 0.5)); if (ao) f *= 0.66 + 0.34 * Math.pow(Math.min(1, Math.max(0, y / 1.4)), 0.7);
    const t = 0.5 * Math.sin(x * 0.45 + z * 0.31) + 0.5 * Math.sin(x * 1.3 - z * 0.9 + y * 0.4); c[i] *= f * (1 + 0.05 * t); c[i + 1] *= f; c[i + 2] *= f * (1 - 0.06 * t); } }


// ---------- landforms as models (user 2026-12-03: the whole level sculpted, flat ground underneath) ----------
// rock face helper: cliffFace(L, H) with its back plane on the given line, front facing (sin rot, cos rot)
function faceAt(m, L, H, seed, cx, cz, rot, lod = 0.6, dz = 1) { const f = cliffFace(L, H, seed, lod); if (dz !== 1) f.scaleZ(dz); f.rotY(rot); f.move(cx, 0, cz); m.add(f); }
const tnz = (x, z) => 0.5 + 0.5 * Math.sin(x * 0.9 + z * 0.37) * Math.cos(z * 0.71 - x * 0.23);
// grassy / mossy top surface over [x0,x1]×[z0,z1] at height fy(x,z) (1 m cells, painted patches, a few stones + flowers)
function topSurf(m, x0, z0, x1, z1, fy, o = {}) { const nx = Math.ceil(x1 - x0), nz = Math.ceil(z1 - z0), sx = (x1 - x0) / nx, sz = (z1 - z0) / nz;
  const kk = (x, z) => { const t = tnz(x, z), p = o.path && Math.abs(o.path(x, z)) < 1.1; return p ? jit(mix(P.dirt, P.woodL, 0.25), 0.05) : jit(t < 0.35 ? P.moss : t < 0.7 ? P.leaf : P.mossL, 0.05); };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const xa = x0 + i * sx, xb = xa + sx, za = z0 + j * sz, zb = za + sz, cxm = (xa + xb) / 2, czm = (za + zb) / 2, k = kk(cxm, czm);
    m.quad([xa, fy(xa, za), za], [xb, fy(xb, za), za], [xb, fy(xb, zb), zb], [xa, fy(xa, zb), zb], k, [0, 1, 0]); }
  for (let i = 0; i < (o.stones || 0); i++) { const x = x0 + 1 + R() * (x1 - x0 - 2), z = z0 + 1 + R() * (z1 - z0 - 2); dome(m, x, fy(x, z) - 0.05, z, 0.3 + R() * 0.5, 0.25 + R() * 0.3, 7, jit(R() < 0.5 ? P.stone : P.stoneD, 0.06), { st: 2, ring: j => j > 1 ? P.moss : P.stone }); }
  for (let i = 0; i < (o.tufts || 0); i++) { const x = x0 + 0.5 + R() * (x1 - x0 - 1), z = z0 + 0.5 + R() * (z1 - z0 - 1); dome(m, x, fy(x, z), z, 0.35 + R() * 0.3, 0.25, 6, jit(R() < 0.6 ? P.leafL : P.leaf, 0.08), { st: 2 }); if (R() < 0.5) orb(m, x + 0.1, fy(x, z) + 0.3, z, 0.07, R() < 0.5 ? P.petal : P.petalY); } }
// rock wall whose top follows h(t) along a line (for the ramp sides): boulder rows + moss lip + draping roots
function rampSide(m, za, zb, x, out, hf, seed) { R = rng(seed); const n = Math.ceil((zb - za) / 0.9);
  for (let i = 0; i < n; i++) { const z = za + (i + 0.5) * (zb - za) / n, h = hf(z); if (h < 0.15) continue;
    m.quad([x, 0, z - 0.5], [x, 0, z + 0.5], [x, hf(z + 0.5), z + 0.5], [x, hf(z - 0.5), z - 0.5], jit(mix(P.cliffD, P.cliffS, 0.3 + 0.4 * tnz(x, z)), 0.05), [out, 0, 0]);
    for (let y = 0.4; y < h - 0.2; y += 1.0 + R() * 0.4) { const r = 0.55 + R() * 0.45; const c = new Mesh(); dome(c, 0, 0, 0, r, Math.min(h - y + 0.2, r * 1.6), 7, jit(R() < 0.6 ? P.cliffS : P.cliffD, 0.06), { st: 3, ring: j => j > 1 ? jit(P.moss, 0.06) : jit(P.cliffS, 0.04) }); c.rotAxis([0, 0, 1], out * Math.PI / 2 * 0.85).move(x + out * 0.15, y, z + (R() - 0.5) * 0.5); m.add(c); }
    if (i % 3 === 1 && h > 1.2) tube(m, [[x - out * 0.6, h + 0.05, z], [x + out * 0.35, h - 0.1, z + 0.1], [x + out * 0.55, h * 0.55, z + 0.15]], [0.22, 0.18, 0.08], 6, P.barkD, { top: P.moss });
    if (i % 2 === 0) for (let f = 0; f < 4; f++) { const a = f / 4 * Math.PI * 2 + R(); tube(m, [[x + out * 0.5, 0, z], [x + out * (0.8 + Math.cos(a) * 0.3), 0.5, z + Math.sin(a) * 0.4], [x + out * (1.1 + Math.cos(a) * 0.4), 0.3, z + Math.sin(a) * 0.7]], [0.08, 0.06, 0.02], 4, jit(f % 2 ? P.leaf : P.leafD, 0.08)); } } }

// PLATEAU (GH high) with an L cave tunnel inside: tunnel A x ax0..ax1, z bz0..Z1 (opens in the south face) • tunnel B z bz0..bz1 (o.bSide -1: runs west to X0, +1: east to X1)
// o.TH = tunnel height, o.nGap = [x0,x1] part of the north face left open (a ramp starts there). Collision pushed 1 m out past the rock faces (camera / walk-through fix).
function plateau(X0 = -13, X1 = 13, Z0 = -17, Z1 = 17, ax0 = -1, ax1 = 6, bz0 = -10, bz1 = -3, o = {}) { R = rng(801); const m = new Mesh(), H = GH, IN = 1.3, TH = o.TH || 5.6, bs = o.bSide || -1, ng = o.nGap;
  if (ng) { if (ng[0] - X0 > 0.5) faceAt(m, ng[0] - X0 + 0.2, H + 0.5, 811, (X0 + ng[0]) / 2, Z0 + IN, Math.PI, 0.6, 0.6); if (X1 - ng[1] > 0.5) faceAt(m, X1 - ng[1] + 0.2, H + 0.5, 816, (ng[1] + X1) / 2, Z0 + IN, Math.PI, 0.6, 0.6); }
  else faceAt(m, X1 - X0 + 0.6, H + 0.5, 811, (X0 + X1) / 2, Z0 + IN, Math.PI, 0.6, 0.6);                                                     // north face
  faceAt(m, ax0 - X0 + 0.2, H + 0.5, 812, (X0 + ax0) / 2, Z1 - IN, 0, 0.6, 0.6); faceAt(m, X1 - ax1 + 0.2, H + 0.5, 813, (ax1 + X1) / 2, Z1 - IN, 0, 0.6, 0.6);   // south face (gap = tunnel A mouth)
  const side = (x, rot, s0, s1) => { faceAt(m, bz0 - Z0 + 0.2, H + 0.5, s0, x, (Z0 + bz0) / 2, rot, 0.6, 0.6); faceAt(m, Z1 - bz1 + 0.2, H + 0.5, s1, x, (bz1 + Z1) / 2, rot, 0.6, 0.6); };
  const full = (x, rot, sd) => faceAt(m, Z1 - Z0 + 0.6, H + 0.5, sd, x, (Z0 + Z1) / 2, rot, 0.6, 0.6);
  if (bs < 0) { side(X0 + IN, -Math.PI / 2, 814, 815); if (!o.noE) full(X1 - IN, Math.PI / 2, 817); } else { full(X0 + IN, -Math.PI / 2, 814); side(X1 - IN, Math.PI / 2, 817, 818); }
  topSurf(m, X0, Z0, X1, Z1, (x, z) => H + 0.05 * tnz(x * 2, z * 2), { stones: 14, tufts: 34 });
  // tunnel inside: rock walls facing in (thin lod rocks so the tunnel stays wide), dark ceiling with a few roots, lintels over both mouths
  if (bs < 0) { faceAt(m, Z1 - bz1 + 0.2, TH, 821, ax0 - 0.4, (bz1 + Z1) / 2, Math.PI / 2, 0.5, 0.3); faceAt(m, Z1 - bz0 + 0.2, TH, 822, ax1 + 0.4, (bz0 + Z1) / 2, -Math.PI / 2, 0.5, 0.3);
    faceAt(m, ax1 - X0 + 0.2, TH, 823, (X0 + ax1) / 2, bz0 - 0.4, 0, 0.5, 0.3); faceAt(m, ax0 - X0 + 0.2, TH, 824, (X0 + ax0) / 2, bz1 + 0.4, Math.PI, 0.5, 0.3); }
  else { faceAt(m, Z1 - bz0 + 0.2, TH, 821, ax0 - 0.4, (bz0 + Z1) / 2, Math.PI / 2, 0.5, 0.3); faceAt(m, Z1 - bz1 + 0.2, TH, 822, ax1 + 0.4, (bz1 + Z1) / 2, -Math.PI / 2, 0.5, 0.3);
    faceAt(m, X1 - ax0 + 0.2, TH, 823, (ax0 + X1) / 2, bz0 - 0.4, 0, 0.5, 0.3); faceAt(m, X1 - ax1 + 0.2, TH, 824, (ax1 + X1) / 2, bz1 + 0.4, Math.PI, 0.5, 0.3); }
  const ceil = (x0, z0, x1, z1) => { for (let x = x0; x < x1 - 0.01; x += 1) for (let z = z0; z < z1 - 0.01; z += 1) m.quad([x, TH + 0.25, z], [Math.min(x1, x + 1), TH + 0.25, z], [Math.min(x1, x + 1), TH + 0.25, Math.min(z1, z + 1)], [x, TH + 0.25, Math.min(z1, z + 1)], jit(mix(P.dark, P.cliffD, 0.45 + 0.3 * tnz(x, z)), 0.05), [0, -1, 0]); };
  const bx0 = bs < 0 ? X0 : ax1, bx1 = bs < 0 ? ax0 : X1;   // tunnel B x range (outside tunnel A)
  ceil(ax0 - 0.1, bz0 - 0.1, ax1 + 0.1, Z1 + 0.2); ceil(bx0 - 0.1, bz0 - 0.1, bx1 + 0.1, bz1 + 0.1);
  const t0 = m.p.length / 9;
  for (let i = 0; i < 12; i++) { const z = bz0 + 1 + i * (Z1 - bz0 - 2) / 11, x = ax0 + 0.6 + R() * (ax1 - ax0 - 1.2); tube(m, [[x, TH + 0.2, z], [x + 0.2, TH - 0.4 - R() * 0.5, z + 0.2]], [0.12, 0.04], 5, P.barkD); }
  for (let i = 0; i < 6; i++) { const x = bx0 + 1 + i * (bx1 - bx0 - 2) / 5, z = bz0 + 1 + R() * (bz1 - bz0 - 2); tube(m, [[x, TH + 0.2, z], [x + 0.1, TH - 0.4 - R() * 0.5, z + 0.1]], [0.1, 0.04], 5, P.barkD); }
  m.nc.push([t0, m.p.length / 9]);
  m.box(ax0 - 0.2, TH, Z1 - 1.6, ax1 + 0.2, H, Z1 + 0.2, jit(P.cliffD, 0.05), { top: P.moss, skip: 'b' });
  const sx = bs < 0 ? X0 : X1; m.box(Math.min(sx - 0.2 * bs, sx - 1.6 * bs), TH, bz0 - 0.2, Math.max(sx - 0.2 * bs, sx - 1.6 * bs), H, bz1 + 0.2, jit(P.cliffD, 0.05), { top: P.moss, skip: 'b' });
  for (const [x, z] of [[(ax0 + ax1) / 2, Z1 + 0.1], [sx, (bz0 + bz1) / 2]]) mossClump(m, x, H - 0.4, z, 1.3);
  // collision: three solid blocks (walkable top + box 0.6 under it) pushed out 1 m so the rock faces never poke past it; tunnel roof = walkable slabs + thin boxes in the roof only
  const E = 1.0, xe = o.noE ? 0 : E;
  if (bs < 0) { m.solidTop(X0 - E, Z0 - E, X1 + xe, bz0 - 0.5, H); m.solidTop(X0 - E, bz1 + 0.5, ax0 - 0.5, Z1 + E, H); m.solidTop(ax1 + 0.5, bz0 - 0.5, X1 + xe, Z1 + E, H); }
  else { m.solidTop(X0 - E, Z0 - E, X1 + E, bz0 - 0.5, H); m.solidTop(X0 - E, bz0 - 0.5, ax0 - 0.5, Z1 + E, H); m.solidTop(ax1 + 0.5, bz1 + 0.5, X1 + E, Z1 + E, H); }
  const tb = bs < 0 ? [X0 - E, ax0 - 0.5] : [ax1 + 0.5, X1 + E];
  m.floor(ax0 - 0.5, bz0 - 0.5, ax1 + 0.5, Z1 + E, H, H, 0); m.floor(tb[0], bz0 - 0.5, tb[1], bz1 + 0.5, H, H, 0);
  m.colBox(ax0 - 0.5, bz0 - 0.5, ax1 + 0.5, Z1 + E, H - TH - 0.25, TH + 0.25); m.colBox(tb[0], bz0 - 0.5, tb[1], bz1 + 0.5, H - TH - 0.25, TH + 0.25);   // roof slab (blocks flying up through the tunnel ceiling)
  return m; }

// RETREAT RAMP 24 wide, 22 long, 6.5 → 0 along +z (place with rot π/2 so it runs down towards +x); local x +12 = world north side
function slopeRamp(L = 22, Wd = 24) { R = rng(831); const m = new Mesh(), H = GH, hz = z => Math.max(0, H * (1 - (z + L / 2) / L));
  topSurf(m, -Wd / 2, -L / 2, Wd / 2, L / 2, (x, z) => hz(z) + 0.04 * tnz(x * 2, z * 2), { stones: 9, tufts: 18, path: (x, z) => x - 1.5 * Math.sin(z * 0.25) });
  rampSide(m, -L / 2, L / 2, Wd / 2, 1, hz, 833); rampSide(m, -L / 2, L / 2, -Wd / 2, -1, hz, 835);
  m.floor(-Wd / 2, -L / 2, Wd / 2, L / 2, H, 0.02);   // ramp (solid below)
  return m; }

// ROCK RIDGE 12 × 6 × 10 m: boundary landform (front = +z, rocks/roots/ferns; top bushes; plain back)
function ridge(seed) { R = rng(seed); const m = new Mesh(), L = 12, D = 6, H = 10;
  faceAt(m, L, H, seed + 1, 0, 0, 0); R = rng(seed + 2);
  for (let x = -L / 2; x < L / 2 - 0.01; x += 1.5) m.quad([x, H, -D], [x + 1.5, H, -D], [x + 1.5, H, 0.3], [x, H, 0.3], jit(P.moss, 0.06), [0, 1, 0]);
  m.quad([-L / 2, 0, -D], [L / 2, 0, -D], [L / 2, H, -D], [-L / 2, H, -D], P.cliffD, [0, 0, -1]);
  for (const sx of [-1, 1]) m.quad([sx * L / 2, 0, -D], [sx * L / 2, 0, 0.3], [sx * L / 2, H, 0.3], [sx * L / 2, H, -D], P.cliffD, [sx, 0, 0]);
  for (let i = 0; i < 7; i++) { const x = -L / 2 + 0.8 + R() * (L - 1.6), z = -D + 0.8 + R() * (D - 1.2); dome(m, x, H - 0.1, z, 1.0 + R() * 0.8, 0.9 + R() * 0.6, 8, jit(R() < 0.5 ? P.leaf : P.leafD, 0.06), { st: 3, ring: j => jit(j < 2 ? P.leafD : P.leafL, 0.05) }); }
  m.colBox(-L / 2, -D, L / 2, 1.4, H + 1.8); return m; }

// STREAM BANKS 22 × 4.4 m (water itself = Map Builder water object): mossy stones, pebbles and reeds along both edges
function streamBank(L = 22, W = 4.4) { R = rng(841); const m = new Mesh();
  for (const sz of [-1, 1]) { for (let x = -L / 2; x < L / 2; x += 0.9 + R() * 0.5) { const z = sz * (W / 2 + (R() - 0.3) * 0.5), r = 0.25 + R() * 0.35; dome(m, x, -0.08, z, r, r * (0.6 + R() * 0.4), 7, jit(R() < 0.6 ? P.stone : P.stoneD, 0.07), { st: 2, ring: j => j > 1 && R() < 0.7 ? jit(P.moss, 0.06) : jit(P.stone, 0.05) }); }
    for (let x = -L / 2 + 0.5; x < L / 2; x += 2.0 + R() * 1.2) { const z = sz * (W / 2 + 0.3 + R() * 0.6); mossClump(m, x, 0, z, 0.7); if (R() < 0.6) for (let f = 0; f < 5; f++) { const a = R() * 6.28; tube(m, [[x + Math.cos(a) * 0.1, 0, z + Math.sin(a) * 0.1], [x + Math.cos(a) * 0.2, 0.7 + R() * 0.5, z + Math.sin(a) * 0.2]], [0.035, 0.015], 4, jit(R() < 0.5 ? P.leafD : P.leafL, 0.08)); } } }
  for (let i = 0; i < 26; i++) dome(m, (R() - 0.5) * L, -0.05, (R() - 0.5) * (W - 0.8), 0.12 + R() * 0.12, 0.08, 6, jit(R() < 0.5 ? P.stone : P.cream, 0.06), { st: 2 });
  return m; }


// ---------- automatic collision from the real shape (user 2026-12-03: characters walked through models) ----------
// Height columns on a grid (cell m): grounded solid → collision box up to top−0.6 + walkable floor on top (you can step onto low rocks/roots);
// overhead parts (arch tops, canopies, roofs) → box only between their bottom and top, walk underneath. Thin decor (vines, ferns, small moss/flowers)
// is skipped (Mesh.nc ranges from tube/dome). Enclosed cells (inside a rock / crate) count as solid. Equal cells are merged into rectangles.
function autoCol(m, cell, maxY = 1e9) {   // maxY: ignore geometry that starts above this (canopies / roofs nobody can reach)
  const T = m.p.length / 9, ex = new Uint8Array(T); for (const [a, b] of m.nc || []) for (let i = a; i < b && i < T; i++) ex[i] = 1;
  const bb = m.bbox(), x0 = bb[0] - cell, z0 = bb[2] - cell, nx = Math.max(1, Math.ceil((bb[3] - x0) / cell) + 1), nz = Math.max(1, Math.ceil((bb[5] - z0) / cell) + 1);
  const lo = new Float32Array(nx * nz).fill(1e9), hi = new Float32Array(nx * nz).fill(-1e9), P = m.p;
  const KP = m.keep || [], kept = (x, z, y) => KP.some(k => x > k[0] && x < k[2] && z > k[1] && z < k[3] && y < k[4]);
  const mark = (i, j, y0, y1) => { if (i < 0 || j < 0 || i >= nx || j >= nz) return; const k = j * nx + i; if (y0 < lo[k]) lo[k] = y0; if (y1 > hi[k]) hi[k] = y1; };
  const ci = x => Math.floor((x - x0) / cell), cj = z => Math.floor((z - z0) / cell);
  for (let t = 0; t < T; t++) { if (ex[t]) continue; const o = t * 9;
    const ax = P[o], ay = P[o + 1], az = P[o + 2], bx = P[o + 3], by = P[o + 4], bz = P[o + 5], cx = P[o + 6], cy = P[o + 7], cz = P[o + 8];
    const ty0 = Math.min(ay, by, cy), ty1 = Math.max(ay, by, cy); if (ty1 < 0.25 || ty0 > maxY) continue;
    // sample the triangle surface every ~cell/2 (a slanted root or door frame only marks the cells it really crosses, at the heights it has there)
    const e1 = Math.hypot(bx - ax, by - ay, bz - az), e2 = Math.hypot(cx - ax, cy - ay, cz - az), e3 = Math.hypot(cx - bx, cy - by, cz - bz), ns = Math.max(1, Math.ceil(Math.max(e1, e2, e3) / (cell * 0.45)));
    for (let u = 0; u <= ns; u++) for (let v = 0; v <= ns - u; v++) { const fu = u / ns, fv = v / ns, px = ax + (bx - ax) * fu + (cx - ax) * fv, py = ay + (by - ay) * fu + (cy - ay) * fv, pz = az + (bz - az) * fu + (cz - az) * fv; if (!kept(px, pz, py)) mark(ci(px), cj(pz), py, py); } }
  // flood from the border through empty / overhead cells: what it cannot reach but has geometry = inside a solid → grounded
  const GR = 0.7, out = new Uint8Array(nx * nz), q = [], pass = k => hi[k] < -1e8 || lo[k] > GR;
  for (let i = 0; i < nx; i++) for (const j of [0, nz - 1]) { const k = j * nx + i; if (pass(k) && !out[k]) { out[k] = 1; q.push(k); } }
  for (let j = 0; j < nz; j++) for (const i of [0, nx - 1]) { const k = j * nx + i; if (pass(k) && !out[k]) { out[k] = 1; q.push(k); } }
  while (q.length) { const k = q.pop(), i = k % nx, j = (k / nx) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const kk = b * nx + a; if (!out[kk] && pass(kk)) { out[kk] = 1; q.push(kk); } } }
  // cell key: grounded top (G) or overhead span (O), quantised 0.2 m
  const qz = v => Math.round(v * 5) / 5, key = new Array(nx * nz).fill(null);
  for (let k = 0; k < nx * nz; k++) { if (hi[k] < 0.3) continue; const grounded = lo[k] <= GR || !out[k];
    key[k] = grounded ? 'G' + qz(hi[k]) : (hi[k] - lo[k] > 0.12 ? 'O' + qz(lo[k]) + '/' + qz(hi[k]) : null); }
  const used = new Uint8Array(nx * nz); let n = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k0 = j * nx + i, K = key[k0]; if (!K || used[k0]) continue;
    let w = 1; while (i + w < nx && !used[j * nx + i + w] && key[j * nx + i + w] === K) w++;
    let h = 1; grow: while (j + h < nz) { for (let a = 0; a < w; a++) { const kk = (j + h) * nx + i + a; if (used[kk] || key[kk] !== K) break grow; } h++; }
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) used[(j + b) * nx + i + a] = 1;
    const xa = x0 + i * cell, za = z0 + j * cell, xb = xa + w * cell, zb = za + h * cell; n++;
    if (K[0] === 'G') { const top = +K.slice(1); if (top - 0.6 > 0.05) m.colBox(xa, za, xb, zb, top - 0.6); m.floor(xa, za, xb, zb, top, top, 0); }
    else { const [l, t] = K.slice(1).split('/').map(Number); m.colBox(xa, za, xb, zb, Math.max(0.2, t - l), l); m.floor(xa, za, xb, zb, t, t, 0); } }
  return n; }

// ---------- 2. bridge ----------
function deck() { R = rng(31); const m = new Mesh(), W = 8, D = 4, H = 0.45;
  for (let x = -W / 2; x < W / 2 - 0.01; x += 0.5) { const k = jit(R() < 0.3 ? P.woodL : P.wood, 0.07); m.box(x + 0.03, H - 0.16, -D / 2, x + 0.47, H, D / 2, k, { top: k, skip: '' }); }
  for (const z of [-D / 2 + 0.4, D / 2 - 0.4]) m.box(-W / 2, 0, z - 0.25, W / 2, H - 0.16, z + 0.25, P.woodD, { skip: '' });
  m.box(-W / 2, 0.05, -0.2, W / 2, H - 0.16, 0.2, P.woodD, { skip: '' }); m.floor(-W / 2, -D / 2, W / 2, D / 2, H, H, 0); return m; }
function rail() { R = rng(37); const m = new Mesh(), L = 4;
  for (let i = 0; i <= 2; i++) { const x = -L / 2 + i * L / 2; seg(m, [x, 0, 0], [x, 1.15, 0], 0.18, 0.18, P.woodD); orb(m, x, 1.25, 0, 0.14, P.woodL); }
  tube(m, [[-L / 2, 1.05, 0], [0, 1.0, 0], [L / 2, 1.05, 0]], [0.09, 0.09, 0.09], 6, P.woodL); tube(m, [[-L / 2, 0.55, 0], [0, 0.5, 0], [L / 2, 0.55, 0]], [0.06, 0.06, 0.06], 5, P.wood);
  const v = []; for (let i = 0; i <= 16; i++) { const t = i / 16; v.push([-L / 2 + L * t, 0.78 + 0.25 * Math.sin(t * Math.PI * 4), 0.1 * Math.cos(t * Math.PI * 4)]); } tube(m, v, v.map(() => 0.05), 4, P.leaf);
  for (let i = 0; i < 7; i++) dome(m, -L / 2 + 0.3 + i * 0.57, 0.75 + 0.25 * Math.sin(i * 1.7), 0.08, 0.14, 0.08, 5, jit(P.leafL, 0.1), { st: 2 });
  m.colBox(-L / 2, -0.15, L / 2, 0.15, 1.15); return m; }
function planter() { R = rng(41); const m = new Mesh(); m.box(-1, 0, -0.4, 1, 0.6, 0.4, jit(P.wood, 0.05), { top: P.dirt }); m.box(-1.05, 0.55, -0.45, 1.05, 0.65, 0.45, P.woodD, { skip: 'b' });
  for (let i = 0; i < 9; i++) { const x = -0.8 + R() * 1.6, z = -0.25 + R() * 0.5; dome(m, x, 0.6, z, 0.2 + R() * 0.1, 0.25, 6, jit(P.leaf, 0.1), { st: 2 }); orb(m, x + 0.05, 0.9 + R() * 0.1, z, 0.08, R() < 0.5 ? P.petal : P.petalY); }
  m.colBox(-1, -0.4, 1, 0.4, 0.65); return m; }
function trunkPillar() { R = rng(43); const m = new Mesh(), H = GH - 0.5;
  const pts = [], rs = []; for (let i = 0; i <= 8; i++) { pts.push([0.25 * Math.sin(i * 0.9), H * i / 8, 0.2 * Math.cos(i * 0.7)]); rs.push(1.0 - i * 0.04 + (i === 8 ? 0.15 : 0)); } tube(m, pts, rs, 12, P.bark, { top: P.barkL, bump: 0.2 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; tube(m, [[Math.cos(a) * 0.6, 1.4, Math.sin(a) * 0.6], [Math.cos(a) * 1.3, 0.5, Math.sin(a) * 1.3], [Math.cos(a) * 2.1, 0.05, Math.sin(a) * 2.1]], [0.45, 0.3, 0.08], 6, P.barkD, { top: P.moss }); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; tube(m, [[0, H - 0.6, 0], [Math.cos(a) * 1.2, H - 0.2, Math.sin(a) * 1.2], [Math.cos(a) * 1.8, H, Math.sin(a) * 1.8]], [0.4, 0.3, 0.22], 6, P.bark); }
  mossClump(m, 0.6, 2.6, 0.7, 0.8); mossClump(m, -0.7, 4.2, -0.4, 0.7); m.colBox(-1, -1, 1, 1, H); return m; }
function vineCurtain() { R = rng(47); const m = new Mesh(), L = 4; tube(m, [[-L / 2, 3.2, 0], [-0.6, 3.28, 0.05], [0.7, 3.18, -0.04], [L / 2, 3.22, 0]], [0.24, 0.22, 0.22, 0.24], 8, P.wood, { top: P.moss });
  for (let i = 0; i < 9; i++) mossClump(m, -L / 2 + 0.3 + i * 0.45 + (R() - 0.5) * 0.2, 3.3, 0.02, 0.5);
  for (let i = 0; i < 18; i++) { const x = -L / 2 + 0.1 + R() * (L - 0.2), len = 0.9 + Math.pow(R(), 0.7) * 2.4, sw = (R() - 0.5) * 0.4, pts = [];
    for (let j = 0; j <= 4; j++) { const t = j / 4; pts.push([x + sw * t * t + 0.05 * Math.sin(j * 1.9 + i), 3.15 - len * t, 0.08 * Math.cos(j + i) + (R() - 0.5) * 0.05]); }
    tube(m, pts, [0.05, 0.045, 0.04, 0.03, 0.02], 5, R() < 0.6 ? P.leafD : P.moss);
    for (let j = 1; j <= 4; j++) if (R() < 0.75) for (let l = 0; l < 2; l++) { const p = pts[j], a2 = R() * 6.28, lx = p[0] + Math.cos(a2) * 0.09, lz = p[2] + Math.sin(a2) * 0.09, lk = jit(R() < 0.45 ? P.leafL : R() < 0.5 ? P.leaf : P.mossL, 0.08);
      m.tri([lx, p[1] + 0.02, lz], [lx + Math.cos(a2 + 0.5) * 0.22, p[1] - 0.12, lz + Math.sin(a2 + 0.5) * 0.22], [lx + Math.cos(a2 - 0.5) * 0.22, p[1] - 0.14, lz + Math.sin(a2 - 0.5) * 0.22], lk, [0, 0.5, 1]); }
    if (R() < 0.2) dome(m, pts[4][0], pts[4][1] - 0.08, pts[4][2], 0.12, 0.1, 6, P.petal, { st: 2 }); }
  return m; }
function banner(inv) { R = rng(53 + (inv ? 1 : 0)); const K1 = inv ? P.red : P.leaf, K2 = inv ? P.cream : P.gold, K3 = inv ? P.redD : P.leafD; const m = new Mesh(); seg(m, [0, 0, 0], [0, 4.6, 0], 0.16, 0.16, P.woodD); seg(m, [-0.1, 4.2, 0], [1.6, 4.2, 0], 0.12, 0.12, P.woodD); orb(m, 0, 4.75, 0, 0.18, P.gold);
  const cl = (x0, x1, yt, yb, k) => { m.quad([x0, yt, 0.02], [x1, yt, 0.02], [x1, yb + 0.3, 0.02], [x0, yb + 0.3, 0.02], k, [0, 0, 1]); m.tri([x0, yb + 0.3, 0.02], [x1, yb + 0.3, 0.02], [(x0 + x1) / 2, yb, 0.02], k, [0, 0, 1]); };
  cl(0.2, 1.5, 4.15, 1.6, K1); cl(0.45, 1.25, 3.6, 2.6, K2);
  m.quad([0.85, 3.5, 0.04], [1.1, 3.1, 0.04], [0.85, 2.7, 0.04], [0.6, 3.1, 0.04], K3, [0, 0, 1]); return m; }


// ---------- 2b. giant bridge trees ----------
// big anchor tree: trunk + roots + canopy clumps + a flat branch arm at deck height (+x side) that holds the bridge end
function giantTree(seed, flip) { R = rng(seed); const m = new Mesh(), DY = GH;
  const tp = [], tr = []; for (let i = 0; i <= 8; i++) { tp.push([0.5 * Math.sin(i * 0.6 + seed), 11 * i / 8, 0.4 * Math.cos(i * 0.5)]); tr.push(2.4 - i * 0.16); } tube(m, tp, tr, 14, P.bark, { top: P.barkL, bump: 0.25 });
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.2; tube(m, [[Math.cos(a) * 1.6, 2.2, Math.sin(a) * 1.6], [Math.cos(a) * 2.8, 0.8, Math.sin(a) * 2.8], [Math.cos(a) * 4.2, 0.1, Math.sin(a) * 4.2], [Math.cos(a) * 5.2, -0.1, Math.sin(a) * 5.2]], [0.9, 0.6, 0.35, 0.1], 7, P.barkD, { top: P.moss }); }
  const top = tp[8], limbs = [[2.2, 15.5, 1.0], [-2.4, 16, -0.8], [0.6, 17.5, -2.2], [-0.5, 15, 2.4], [3.4, 13, -1.5]];
  for (const l of limbs) tube(m, [[top[0], 10, top[2]], [(top[0] + l[0]) / 2, (10 + l[1]) / 2 + 0.5, (top[2] + l[2]) / 2], l], [1.0, 0.7, 0.45], 8, P.bark, { top: P.barkL });
  const cl = [[0, 17.5, 0, 5], [3.5, 16, 1.5, 3.6], [-3.5, 16.5, -1, 3.8], [1, 18.5, -3, 3.4], [-1, 16, 3.2, 3.4], [4.2, 14, -2, 3], [-4, 14.5, 2, 2.8]];
  for (const [x, y, z, r] of cl) { dome(m, x, y - r * 0.35, z, r, r * 0.75, 12, jit(P.leaf, 0.05), { st: 4, ring: i => jit(i < 2 ? P.leafD : i < 4 ? P.leaf : P.leafL, 0.05) }); m.cyl(x, y - r * 0.55, z, r * 0.7, y - r * 0.35, r, 12, P.leafD, { open: 1 }); }
  // bridge arm at deck height towards +x, flat top
  tube(m, [[1.6, DY - 1.2, 0], [3.2, DY - 0.55, 0.1], [5.0, DY - 0.45, 0], [6.4, DY - 0.5, 0]], [1.0, 0.8, 0.7, 0.6], 9, P.bark, { top: P.moss });
  tube(m, [[1.4, DY - 3.2, 0.4], [3.2, DY - 1.8, 0.3], [4.6, DY - 0.9, 0.1]], [0.6, 0.45, 0.3], 7, P.barkD);
  m.box(1.8, DY - 0.3, -2, 6.6, DY, 2, jit(P.woodL, 0.04), { top: P.woodL, skip: 'b' });
  for (let x = 2; x < 6.6; x += 0.5) seg(m, [x, DY + 0.005, -2], [x, DY + 0.005, 2], 0.04, 0.01, P.woodD);
  for (let i = 0; i < 6; i++) tube(m, [[2 + i * 0.8, DY - 0.5, 1.9], [2 + i * 0.8 + 0.1, DY - 1.6 - R() * 1.2, 2.0]], [0.06, 0.03], 4, i % 2 ? P.leaf : P.moss);
  orb(m, 6.3, DY + 1.3, 1.8, 0.25, P.gold); seg(m, [6.3, DY, 1.8], [6.3, DY + 1.05, 1.8], 0.1, 0.1, P.woodD);
  mossClump(m, 1.8, 3, 1.4, 1.2); mossClump(m, -1.6, 5.5, -1.2, 1.0);
  m.colBox(-2.2, -2.2, 2.2, 2.2, 11); m.floor(1.8, -2, 6.6, 2, DY, DY, 0);
  if (flip) { m.rotY(Math.PI); for (const b of m.cb) { b[0] = -b[0]; b[1] = -b[1]; } for (const q of m.fl) { q.x = -q.x; q.z = -q.z; } }
  return m; }
function bracket() { R = rng(107); const m = new Mesh(); tube(m, [[0, 0, 0], [0.4, 1.4, 0], [1.6, 2.6, 0], [3.2, 3.1, 0]], [0.5, 0.45, 0.38, 0.3], 8, P.bark, { top: P.moss });
  tube(m, [[0.2, 0.6, 0], [-0.6, 0.2, 0.5], [-1.2, 0, 0.9]], [0.35, 0.22, 0.08], 6, P.barkD, { top: P.moss }); seg(m, [1.2, 3.1, 0], [3.4, 3.2, 0], 0.5, 0.25, P.woodD);
  for (let i = 0; i < 3; i++) tube(m, [[1 + i * 0.8, 2.6 + i * 0.15, 0.3], [1.1 + i * 0.8, 1.6 + i * 0.2 - R() * 0.6, 0.35]], [0.05, 0.03], 4, P.leaf); return m; }

// ---------- 3. roots + cave ----------
function rootArch() { R = rng(59); const m = new Mesh(), S = 4.5, H = 5.5;
  const arc = (dz, h, sp) => Array.from({ length: 11 }, (_, i) => { const t = i / 10, a = Math.PI * t; return [-Math.cos(a) * sp, Math.sin(a) * h - 0.3 + (t < 0.15 || t > 0.85 ? 0 : 0), dz + 0.4 * Math.sin(t * 7)]; });
  tube(m, arc(0, H, S), [1.0, 0.9, 0.8, 0.72, 0.68, 0.66, 0.68, 0.72, 0.8, 0.9, 1.0], 10, P.bark, { top: P.moss });
  tube(m, arc(0.9, H - 0.6, S - 0.7), [0.6, 0.55, 0.48, 0.42, 0.4, 0.4, 0.4, 0.42, 0.48, 0.55, 0.6], 7, P.barkD, { top: P.mossL });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tube(m, [[s * S, 0.6, (i - 1) * 0.5], [s * (S + 1.2), 0.2, (i - 1) * 1.1], [s * (S + 2.2), 0, (i - 1) * 1.6]], [0.5, 0.3, 0.1], 6, P.bark, { top: P.moss });
  for (let i = 0; i < 6; i++) { const t = 0.25 + i * 0.1, a = Math.PI * t; tube(m, [[-Math.cos(a) * S, Math.sin(a) * H - 0.9, 0.2], [-Math.cos(a) * S + 0.1, Math.sin(a) * H - 1.9 - R(), 0.25]], [0.06, 0.03], 4, P.leaf); }
  for (let i = 0; i < 4; i++) { const a = Math.PI * (0.3 + i * 0.13); mossClump(m, -Math.cos(a) * S, Math.sin(a) * H + 0.4, 0, 0.9); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * (S - 0.2) + (R() - 0.5), z = 1 + R() * 0.6; m.cyl(x, 0, z, 0.06, 0.35, 0.05, 5, P.cream); dome(m, x, 0.35, z, 0.2, 0.12, 6, P.teal, { st: 2 }); }
  for (const s of [-1, 1]) m.colBox(s * S - 1.1, -1.1, s * S + 1.1, 1.1, 4); return m; }
function rootSeg() { R = rng(61); const m = new Mesh(); tube(m, [[-3, -0.4, 0], [-1.5, 0.35, 0.2], [0, 0.55, -0.1], [1.5, 0.4, 0.15], [3, -0.3, 0]], [0.55, 0.6, 0.62, 0.55, 0.4], 8, P.bark, { top: P.moss });
  tube(m, [[0.4, 0.5, 0], [1.2, 0.2, 0.9], [2, -0.1, 1.5]], [0.3, 0.2, 0.08], 6, P.barkD, { top: P.moss }); m.colBox(-2.8, -0.6, 2.8, 0.6, 1.0); return m; }
function caveMouth(open, W = 3.2, H = 3.8) { R = rng(67); const m = new Mesh();
  for (let i = 0; i <= 12; i++) { const t = i / 12, a = Math.PI * t, x = -Math.cos(a) * W, y = Math.sin(a) * H * 0.85 + (t > 0.15 && t < 0.85 ? 0.6 : 0), s = 0.9 + R() * 0.5, c = new Mesh();
    c.box(-s / 2, -s / 2, -0.7, s / 2, s / 2, 0.6, jit(R() < 0.75 ? P.stone : P.stoneD, 0.07), { top: P.moss, skip: '' }); c.rotAxis([0, 0, 1], a + R() * 0.3).move(x, Math.max(s / 2, y), 0); m.add(c); }
  if (!open) m.quad([-W + 0.4, 0, -0.65], [W - 0.4, 0, -0.65], [W - 0.6, H * 0.8, -0.65], [-W + 0.6, H * 0.8, -0.65], P.dark, [0, 0, 1]);
  if (!open) m.tri([-W + 0.6, H * 0.8, -0.65], [W - 0.6, H * 0.8, -0.65], [0, H + 0.2, -0.65], P.dark, [0, 0, 1]);
  tube(m, [[-W - 1.2, 0, 0.6], [-W + 0.2, H * 0.9, 0.7], [0, H + 1.0, 0.75], [W - 0.2, H * 0.9, 0.7], [W + 1.2, 0, 0.6]], [0.5, 0.45, 0.42, 0.45, 0.5], 8, P.bark, { top: P.moss });
  { const t0 = m.p.length / 9; for (let i = 0; i < 5; i++) tube(m, [[-1.6 + i * 0.8, H + 0.5, 0.8], [-1.6 + i * 0.8, H - 0.5 - R() * 0.5, 0.9]], [0.06, 0.03], 4, P.leaf); m.nc.push([t0, m.p.length / 9]); }
  mossClump(m, -1.4, H + 0.8, 0.5, 1.1); mossClump(m, 1.3, H + 0.7, 0.5, 1.0);
  m.colBox(-W - 0.8, -0.7, -W + 0.4, 0.7, H * 0.8); m.colBox(W - 0.4, -0.7, W + 0.8, 0.7, H * 0.8); return m; }
function lanternPost() { R = rng(71); const m = new Mesh(); seg(m, [0, 0, 0], [0, 3.2, 0], 0.18, 0.18, P.woodD); tube(m, [[0, 2.9, 0], [0.5, 3.15, 0], [0.9, 3.0, 0]], [0.07, 0.06, 0.05], 5, P.woodD);
  seg(m, [0.9, 3.0, 0], [0.9, 2.65, 0], 0.03, 0.03, P.dark); m.box(0.7, 2.05, -0.2, 1.1, 2.65, 0.2, P.woodD, { skip: '' }); orb(m, 0.9, 2.33, 0, 0.17, P.gold); m.cyl(0.9, 2.65, 0, 0.3, 2.9, 0.001, 4, P.leafD, { a0: Math.PI / 4 });
  mossClump(m, 0, 0, 0, 0.6); return m; }
function glowPatch() { R = rng(73); const m = new Mesh(); for (let i = 0; i < 9; i++) { const x = (R() - 0.5) * 2, z = (R() - 0.5) * 2, h = 0.25 + R() * 0.45, r = 0.12 + h * 0.4;
  m.cyl(x, 0, z, 0.05 + h * 0.06, h, 0.04 + h * 0.05, 5, P.cream); dome(m, x, h, z, r, r * 0.6, 7, i % 3 ? P.teal : P.tealL, { st: 2 }); } mossClump(m, 0, 0, 0, 1.2); return m; }

// ---------- 4. cover props ----------
function giantMush() { R = rng(79); const m = new Mesh(), H = 3.2, r = 2.0;
  tube(m, [[0, 0, 0], [0.15, H * 0.5, 0.1], [0, H, 0]], [0.55, 0.42, 0.45], 10, P.cream); m.cyl(0, H - 0.05, 0, r * 0.95, H + 0.1, r * 0.25, 14, jit(P.cream, 0.04));
  dome(m, 0, H, 0, r, 1.1, 14, P.cap, { st: 5, ring: i => jit(i < 2 ? P.cap : mix(P.cap, P.gold, 0.15), 0.05) });
  for (let i = 0; i < 7; i++) { const a = R() * Math.PI * 2, t = 0.25 + R() * 0.55, rr = r * Math.sin(t * Math.PI / 2 + 0.25), yy = H + 1.1 * Math.cos(t * Math.PI / 2 + 0.25); m.cyl(Math.cos(a) * rr * 0.92, yy - 0.05, Math.sin(a) * rr * 0.92, 0.22, yy + 0.08, 0.18, 6, P.cream); }
  for (let i = 0; i < 3; i++) { const a = i * 2.1; const x = Math.cos(a) * 1.0, z = Math.sin(a) * 1.0, h = 0.7 + R() * 0.5; m.cyl(x, 0, z, 0.15, h, 0.12, 6, P.cream); dome(m, x, h, z, 0.45, 0.3, 8, P.cap, { st: 3 }); }
  mossClump(m, 0, 0, 0, 1.1); m.colBox(-0.6, -0.6, 0.6, 0.6, H); return m; }
function leafStall() { R = rng(83); const m = new Mesh(), W = 3.4, D = 1.8;
  m.box(-W / 2, 0, -D / 2 + 0.6, W / 2, 1.05, D / 2, jit(P.wood, 0.05), { top: P.woodL }); m.box(-W / 2 - 0.05, 1.0, -D / 2 + 0.55, W / 2 + 0.05, 1.1, D / 2 + 0.05, P.woodD);
  for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) for (const z of [-D / 2 - 0.2, D / 2 - 0.1]) seg(m, [x, 0, z], [x, 2.6 + (z < 0 ? 0.3 : 0), z], 0.14, 0.14, P.woodD);
  const nu = 12, nv = 6, Lr = W + 1.6, Wr = D + 1.8, pt = (u, v) => { const x = -Lr / 2 + Lr * u, wd = Math.sin(Math.PI * Math.min(1, u * 1.15)) * Wr / 2, z = (v * 2 - 1) * wd - 0.1, y = 2.8 + 0.35 * Math.sin(Math.PI * u) - 0.35 * (v * 2 - 1) ** 2 - 0.25 * (v * 2 - 1); return [x, y, z]; };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = Math.abs(j - nv / 2 + 0.5) < 0.6 ? P.leafD : jit((i + j) % 2 ? P.leaf : P.leafL, 0.05); m.quad(pt(i / nu, j / nv), pt((i + 1) / nu, j / nv), pt((i + 1) / nu, (j + 1) / nv), pt(i / nu, (j + 1) / nv), k, [0, 1, 0]); }
  tube(m, Array.from({ length: 7 }, (_, i) => pt(i / 6 * 0.98, 0.5)).map(p => [p[0], p[1] + 0.03, p[2]]), new Array(7).fill(0.05), 4, P.leafD);
  for (let i = 0; i < 4; i++) { const x = -1.2 + i * 0.8; m.box(x - 0.25, 1.1, 0.05, x + 0.25, 1.35, 0.5, P.woodL, { skip: '' }); orb(m, x, 1.45, 0.27, 0.13, [P.petal, P.gold, P.leafL, P.teal][i]); }
  m.colBox(-W / 2, -D / 2 + 0.6, W / 2, D / 2, 1.1); return m; }
function crate() { R = rng(89); const m = new Mesh(); m.box(-0.6, 0, -0.6, 0.6, 1.1, 0.6, jit(P.wood, 0.05), { top: P.woodL });
  for (const y of [0.15, 0.95]) m.box(-0.63, y - 0.06, -0.63, 0.63, y + 0.06, 0.63, P.woodD, { skip: '' });
  m.box(-0.5, 1.1, -0.4, 0.4, 1.35, 0.4, P.woodL, { skip: 'b' }); orb(m, 0.35, 1.25, 0.35, 0.15, P.gold); m.colBox(-0.6, -0.6, 0.6, 0.6, 1.1); return m; }
function stoneLantern() { R = rng(97); const m = new Mesh(); m.box(-0.6, 0, -0.6, 0.6, 0.35, 0.6, jit(P.stoneD, 0.05), { top: P.moss }); m.cyl(0, 0.35, 0, 0.28, 1.4, 0.22, 8, jit(P.stone, 0.05));
  m.box(-0.55, 1.4, -0.55, 0.55, 1.55, 0.55, P.stone, { skip: '' });
  for (const x of [-0.42, 0.42]) for (const z of [-0.42, 0.42]) m.box(x - 0.09, 1.55, z - 0.09, x + 0.09, 2.25, z + 0.09, P.stone, { skip: '' });
  orb(m, 0, 1.9, 0, 0.27, P.gold); m.cyl(0, 2.25, 0, 0.85, 2.85, 0.05, 4, jit(P.stoneD, 0.05), { a0: Math.PI / 4, bottom: 1 }); orb(m, 0, 2.9, 0, 0.12, P.stone);
  mossClump(m, 0.4, 0.35, 0.3, 0.5); m.colBox(-0.6, -0.6, 0.6, 0.6, 2.3); return m; }
function runeStone() { R = rng(101); const m = new Mesh(); const c = new Mesh(); c.box(-0.65, 0, -0.35, 0.65, 2.8, 0.35, jit(P.stone, 0.04), { top: P.moss, skip: '' });
  for (let i = 0; i < 4; i++) { const y = 0.7 + i * 0.5; c.box(-0.25 + (i % 2) * 0.15, y, 0.355, 0.25 - (i % 2) * 0.1, y + 0.12, 0.38, P.tealL, { skip: 'b' }); c.box(-0.05, y - 0.15, 0.355, 0.05, y + 0.3, 0.38, P.teal, { skip: 'b' }); }
  c.rotAxis([0, 0, 1], 0.08); m.add(c); mossClump(m, -0.3, 0, 0.4, 0.8); mossClump(m, 0.5, 0, -0.3, 0.6); m.colBox(-0.7, -0.4, 0.7, 0.4, 2.8); return m; }
function signpost() { R = rng(103); const m = new Mesh(); seg(m, [0, 0, 0], [0, 2.7, 0], 0.18, 0.18, P.woodD); orb(m, 0, 2.8, 0, 0.15, P.leafL);
  const arrow = (y, dir, len, k) => { m.box(dir > 0 ? 0.1 : -len, y - 0.2, -0.06, dir > 0 ? len : -0.1, y + 0.2, 0.06, k, { skip: '' }); const tx = dir * (len + 0.35), bx = dir * len;
    m.tri([bx, y + 0.3, 0.065], [bx, y - 0.3, 0.065], [tx, y, 0.065], k, [0, 0, 1]); m.tri([bx, y + 0.3, -0.065], [bx, y - 0.3, -0.065], [tx, y, -0.065], k, [0, 0, -1]); };
  arrow(2.2, 1, 1.2, P.woodL); arrow(1.65, -1, 1.0, P.wood);
  m.quad([0.5, 2.2, 0.08], [0.65, 2.32, 0.08], [0.8, 2.2, 0.08], [0.65, 2.08, 0.08], P.leaf, [0, 0, 1]); mossClump(m, 0, 0, 0, 0.5); return m; }


// ---------- round 3 (user 2026-12-03: "longer + wider bridge, logical world, OW / Valorant / BF level principles") ----------
// BRIDGE SPAN L × W (bridge runs along x): planks across, 3 stringers + living-root edge beams under it, moss on the edges. Top at y 0.9 (place at GH - 0.9).
function span(L = 14, W = 28) { R = rng(901); const m = new Mesh(), H = 0.9;
  for (let x = -L / 2; x < L / 2 - 0.01; x += 0.5) { const k = jit(R() < 0.3 ? P.woodL : P.wood, 0.07), e = (R() - 0.5) * 0.12; m.box(x + 0.03, H - 0.18, -W / 2 + e, x + 0.47, H, W / 2 + e * 0.5, k, { top: k, skip: '' }); }
  for (const z of [-W / 2 + 1.2, -W / 4, 0, W / 4, W / 2 - 1.2]) m.box(-L / 2, 0.2, z - 0.3, L / 2, H - 0.18, z + 0.3, P.woodD, { skip: '' });
  for (let x = -L / 2 + 1; x < L / 2; x += 3) m.box(x - 0.2, 0.05, -W / 2 + 0.6, x + 0.2, 0.3, W / 2 - 0.6, P.woodD, { skip: '' });
  for (const sz of [-1, 1]) { tube(m, [[-L / 2 - 0.2, 0.35, sz * (W / 2 - 0.1)], [-L / 4, 0.3, sz * (W / 2 + 0.05)], [L / 4, 0.38, sz * (W / 2)], [L / 2 + 0.2, 0.33, sz * (W / 2 - 0.1)]], [0.45, 0.42, 0.44, 0.45], 9, P.bark, { top: P.moss });
    for (let x = -L / 2 + 1; x < L / 2; x += 2.6 + R()) mossClump(m, x, 0.6, sz * (W / 2 + 0.1), 0.8); }
  m.floor(-L / 2, -W / 2, L / 2, W / 2, H, H, 0); return m; }
// BRIDGE PAVILION W × D: 6 posts, waist walls on both ends (break the long E-W line), leaf roof 4.2..5.6, lanterns. Roof = exposed flyer perch.
function pavilion(W = 10, D = 7) { R = rng(903); const m = new Mesh(), PH = 4.2;
  for (const x of [-W / 2, 0, W / 2]) for (const z of [-D / 2, D / 2]) { if (x === 0) continue; m.bx(x, 0, z, 0.6, PH, 0.6, jit(P.woodD, 0.05)); tube(m, [[x, 0, z], [x + 0.5, 0.1, z + 0.4 * Math.sign(z)], [x + 0.9, 0, z + 0.8 * Math.sign(z)]], [0.3, 0.2, 0.08], 6, P.bark, { top: P.moss }); }
  for (const x of [-W / 2, W / 2]) { m.box(x - 0.35, 0, -D / 2 + 0.3, x + 0.35, 1.25, D / 2 - 0.3, jit(P.wood, 0.05), { top: P.woodL }); for (let z = -D / 2 + 0.8; z < D / 2 - 0.5; z += 1.1) dome(m, x, 1.25, z, 0.45, 0.35, 7, jit(P.leaf, 0.08), { st: 2 }); }
  for (const z of [-D / 2, D / 2]) m.box(-W / 2 - 0.3, PH - 0.4, z - 0.25, W / 2 + 0.3, PH, z + 0.25, P.woodD, { skip: '' });
  const nu = 14, nv = 8, rw = W + 2.4, rd = D + 2.6, pt = (u, v) => { const x = -rw / 2 + rw * u, z = (v - 0.5) * rd, y = PH + 0.1 + 1.4 * (1 - Math.abs(v - 0.5) * 2) + 0.15 * Math.sin(Math.PI * u); return [x, y, z]; };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = jit((i + j) % 2 ? P.leaf : P.leafL, 0.05); m.quad(pt(i / nu, j / nv), pt((i + 1) / nu, j / nv), pt((i + 1) / nu, (j + 1) / nv), pt(i / nu, (j + 1) / nv), k, [0, 1, 0]); m.quad(pt(i / nu, j / nv), pt((i + 1) / nu, j / nv), pt((i + 1) / nu, (j + 1) / nv), pt(i / nu, (j + 1) / nv), P.leafD, [0, -1, 0]); }
  tube(m, Array.from({ length: 8 }, (_, i) => pt(i / 7, 0.5)).map(p => [p[0], p[1] + 0.05, p[2]]), new Array(8).fill(0.12), 6, P.woodD);
  for (const x of [-W / 4, W / 4]) { seg(m, [x, PH, 0], [x, PH - 0.9, 0], 0.04, 0.04, P.dark); orb(m, x, PH - 1.1, 0, 0.26, P.gold); }
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) m.colBox(x - 0.35, z - 0.35, x + 0.35, z + 0.35, PH);
  for (const x of [-W / 2, W / 2]) m.colBox(x - 0.4, -D / 2 + 0.3, x + 0.4, D / 2 - 0.3, 1.3);
  m.colBox(-W / 2 - 0.6, -D / 2 - 0.6, W / 2 + 0.6, D / 2 + 0.6, 1.3, PH); m.floor(-W / 2 - 0.6, -D / 2 - 0.6, W / 2 + 0.6, D / 2 + 0.6, PH + 1.3, PH + 1.3, 0);
  return m; }
// HEDGE BOX 3 × 1 × 1.4: planter box with a trimmed hedge = waist cover on the deck / terrace
function hedgeBox() { R = rng(905); const m = new Mesh(); m.box(-1.5, 0, -0.5, 1.5, 0.8, 0.5, jit(P.wood, 0.05), { top: P.dirt }); m.box(-1.55, 0.75, -0.55, 1.55, 0.85, 0.55, P.woodD, { skip: 'b' });
  for (let x = -1.2; x <= 1.21; x += 0.6) dome(m, x + (R() - 0.5) * 0.1, 0.8, 0, 0.5, 0.65, 8, jit(R() < 0.5 ? P.leaf : P.leafD, 0.06), { st: 3, ring: j => jit(j < 2 ? P.leafD : P.leafL, 0.05) });
  m.colBox(-1.6, -0.6, 1.6, 0.6, 1.45); return m; }
// MARKET STALL W × D (counter faces +z): counter, posts, flat leaf roof RH..RH+0.5 with overhead collision (stops steep shots from the bridge), goods
function marketStall(W = 6, D = 4, RH = 3.2) { R = rng(907); const m = new Mesh();
  m.box(-W / 2 + 0.2, 0, D / 2 - 1.0, W / 2 - 0.2, 1.05, D / 2 - 0.2, jit(P.wood, 0.05), { top: P.woodL }); m.box(-W / 2 + 0.15, 1.0, D / 2 - 1.05, W / 2 - 0.15, 1.12, D / 2 - 0.15, P.woodD);
  for (const x of [-W / 2 + 0.2, W / 2 - 0.2]) for (const z of [-D / 2 + 0.2, D / 2 - 0.2]) seg(m, [x, 0, z], [x, RH + (z < 0 ? 0.35 : 0), z], 0.16, 0.16, P.woodD);
  const nu = 10, nv = 6, rw = W + 1.0, rd = D + 1.4, pt = (u, v) => [-rw / 2 + rw * u, RH + 0.35 * (1 - v) + 0.12 * Math.sin(Math.PI * u) + 0.08 * Math.sin(u * 17), (v - 0.5) * rd];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = jit((i + j) % 2 ? P.leaf : P.leafL, 0.06); m.quad(pt(i / nu, j / nv), pt((i + 1) / nu, j / nv), pt((i + 1) / nu, (j + 1) / nv), pt(i / nu, (j + 1) / nv), k, [0, 1, 0]); m.quad(pt(i / nu, j / nv), pt((i + 1) / nu, j / nv), pt((i + 1) / nu, (j + 1) / nv), pt(i / nu, (j + 1) / nv), P.leafD, [0, -1, 0]); }
  for (let i = 0; i < 5; i++) { const x = -W / 2 + 0.9 + i * (W - 1.8) / 4; m.box(x - 0.3, 1.12, D / 2 - 0.85, x + 0.3, 1.4, D / 2 - 0.35, P.woodL, { skip: '' }); orb(m, x, 1.52, D / 2 - 0.6, 0.15, [P.petal, P.gold, P.leafL, P.teal, P.cap][i]); }
  for (const x of [-W / 2 + 0.8, W / 2 - 1.2]) { m.box(x - 0.45, 0, -D / 2 + 0.4, x + 0.45, 0.9, -D / 2 + 1.3, jit(P.wood, 0.05), { top: P.woodL }); }
  m.colBox(-W / 2 + 0.2, D / 2 - 1.0, W / 2 - 0.2, D / 2 - 0.2, 1.12); m.colBox(-rw / 2, -rd / 2, rw / 2, rd / 2, 0.55, RH);
  for (const x of [-W / 2 + 0.8, W / 2 - 1.2]) m.colBox(x - 0.45, -D / 2 + 0.4, x + 0.45, -D / 2 + 1.3, 0.9);
  return m; }
// WAGON SHED W × D, open front (+z): plank back wall, short side walls, lean-to roof 4.6 → 3.8 (walk-in roofed pocket out of the bridge's sight)
function shed(W = 10, D = 6) { R = rng(909); const m = new Mesh(), HB = 4.6, HF = 3.8;
  for (let x = -W / 2; x < W / 2 - 0.01; x += 0.5) m.box(x + 0.02, 0, -D / 2, x + 0.48, 2.8 + R() * 0.15, -D / 2 + 0.25, jit(R() < 0.4 ? P.woodL : P.wood, 0.06), { skip: 'b' });
  for (const sx of [-1, 1]) for (let z = -D / 2; z < -D / 2 + 2.4; z += 0.5) m.box(sx * W / 2 - 0.12, 0, z + 0.02, sx * W / 2 + 0.12, 2.6, z + 0.48, jit(P.wood, 0.06), { skip: 'b' });
  for (const x of [-W / 2, -W / 6, W / 6, W / 2]) { seg(m, [x, 0, D / 2 - 0.2], [x, HF, D / 2 - 0.2], 0.2, 0.2, P.woodD); seg(m, [x, 0, -D / 2 + 0.1], [x, HB, -D / 2 + 0.1], 0.2, 0.2, P.woodD); }
  const ry = z => HB + (HF - HB) * (z + D / 2) / D;
  for (let x = -W / 2 - 0.5; x < W / 2 + 0.49; x += 0.5) { const k = jit(R() < 0.5 ? P.leaf : P.leafD, 0.06); m.quad([x, ry(-D / 2 - 0.5) + 0.1, -D / 2 - 0.5], [x + 0.5, ry(-D / 2 - 0.5) + 0.1, -D / 2 - 0.5], [x + 0.5, ry(D / 2 + 0.7), D / 2 + 0.7], [x, ry(D / 2 + 0.7), D / 2 + 0.7], k, [0, 1, 0.2]); m.quad([x, ry(-D / 2 - 0.5), -D / 2 - 0.5], [x + 0.5, ry(-D / 2 - 0.5), -D / 2 - 0.5], [x + 0.5, ry(D / 2 + 0.7) - 0.15, D / 2 + 0.7], [x, ry(D / 2 + 0.7) - 0.15, D / 2 + 0.7], P.woodD, [0, -1, 0]); }
  m.colBox(-W / 2 - 0.1, -D / 2 - 0.1, W / 2 + 0.1, -D / 2 + 0.35, 2.9); for (const sx of [-1, 1]) m.colBox(sx * W / 2 - 0.2, -D / 2, sx * W / 2 + 0.2, -D / 2 + 2.4, 2.6);
  for (const x of [-W / 2, W / 2]) m.colBox(x - 0.25, D / 2 - 0.45, x + 0.25, D / 2 + 0.05, HF);
  m.colBox(-W / 2 - 0.5, -D / 2 - 0.5, W / 2 + 0.5, D / 2 + 0.7, 0.6, HF); m.floor(-W / 2 - 0.5, -D / 2 - 0.5, W / 2 + 0.5, D / 2 + 0.7, HF + 0.6, HF + 0.6, 0);
  return m; }
// FALLEN GIANT TRUNK L m (storm-felled, the defenders' outer line): log you can hop onto
function fallenTrunk(L = 10) { R = rng(911); const m = new Mesh(), r = 1.25;
  const pts = [], rs = []; for (let i = 0; i <= 8; i++) { pts.push([-L / 2 + L * i / 8, r - 0.15 + 0.08 * Math.sin(i * 1.3), 0.12 * Math.sin(i * 0.9)]); rs.push(r * (1 - i * 0.02)); } tube(m, pts, rs, 14, P.bark, { top: P.moss, bump: 0.15 });
  for (const x of [-L / 2, L / 2]) { m.cyl(x, r - 0.15, 0, 0.001, r - 0.15, 0.001, 4, P.woodL); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; tube(m, [[x, r - 0.15 + Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8], [x + Math.sign(x) * 0.5, r - 0.15 + Math.sin(a) * r * 0.6, Math.cos(a) * r * 0.6]], [0.3, 0.15], 6, P.woodL); } }
  for (let i = 0; i < 3; i++) { const x = -L / 3 + i * L / 3; tube(m, [[x, r * 1.8, 0], [x + 0.4, r * 2.4, 0.3], [x + 0.9, r * 2.7, 0.5]], [0.3, 0.2, 0.1], 6, P.barkD, { top: P.moss }); mossClump(m, x + 0.6, r * 1.9, -0.3, 1.0); }
  for (let i = 0; i < 6; i++) { const x = -L / 2 + 0.8 + i * (L - 1.6) / 5; m.cyl(x, 0, r * 0.95, 0.05, 0.3, 0.04, 5, P.cream); dome(m, x, 0.3, r * 0.95, 0.2, 0.12, 6, i % 2 ? P.teal : P.cap, { st: 2 }); }
  m.solidTop(-L / 2 - 0.2, -r - 0.1, L / 2 + 0.2, r + 0.1, 2.35); return m; }
// UPTURNED ROOT PLATE of the fallen tree (7 m disc, 6 m tall): west-lane landmark. Disc in the x = 0 plane.
function rootPlate() { R = rng(913); const m = new Mesh(), Rr = 3.4, cy = 3.0;
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = Rr * (0.85 + R() * 0.3); tube(m, [[0, cy, 0], [0.3, cy + Math.sin(a) * r * 0.5, Math.cos(a) * r * 0.5], [-0.2 + R() * 0.4, cy + Math.sin(a) * r, Math.cos(a) * r], [-0.6 - R() * 0.6, Math.max(0.2, cy + Math.sin(a) * r * 1.15), Math.cos(a) * r * 1.15]], [0.55, 0.45, 0.25, 0.08], 7, i % 2 ? P.bark : P.barkD, { top: P.moss }); }
  m.cyl(0.45, cy, 0, 0.001, cy, 0.001, 3, P.dirt); const d = new Mesh(); d.cyl(0, 0, 0, Rr * 0.9, 1.1, Rr * 0.8, 16, jit(P.dirt, 0.05), { top: P.dirt, bottom: 1 }); d.rotAxis([0, 0, 1], Math.PI / 2).move(0.6, cy, 0); m.add(d);
  for (let i = 0; i < 5; i++) dome(m, 0.3 + R() * 0.5, cy - 2 + R() * 4, (R() - 0.5) * 5, 0.5 + R() * 0.4, 0.4, 7, jit(P.moss, 0.06), { st: 2 });
  for (let i = 0; i < 6; i++) { const z = (R() - 0.5) * 5; tube(m, [[0, cy + 1 + R(), z], [0.1, cy - 0.5 - R(), z + 0.1]], [0.06, 0.03], 4, P.leaf); }
  m.colBox(-1.2, -Rr - 0.4, 1.6, Rr + 0.4, 6.2); return m; }
// BARRICADE L m: sharpened stakes leaning towards +z (the attackers), crossed logs behind (defender-built)
function barricade(L = 6) { R = rng(915); const m = new Mesh();
  tube(m, [[-L / 2, 0.55, -0.3], [0, 0.6, -0.35], [L / 2, 0.55, -0.3]], [0.32, 0.32, 0.32], 8, P.barkL, { top: P.moss }); tube(m, [[-L / 2, 1.15, -0.5], [0, 1.2, -0.55], [L / 2, 1.15, -0.5]], [0.26, 0.26, 0.26], 8, P.bark);
  for (let x = -L / 2 + 0.3; x < L / 2; x += 0.55) { const l = 2.0 + R() * 0.4, tx = x + (R() - 0.5) * 0.2; seg(m, [tx, 0, -0.6], [tx, l * 0.8, 0.6], 0.16, 0.16, jit(R() < 0.5 ? P.bark : P.barkL, 0.06)); m.cyl(tx, l * 0.8, 0.6, 0.11, l * 0.8 + 0.35, 0.001, 5, P.woodL); }
  for (const x of [-L / 2 + 0.6, L / 2 - 0.6]) seg(m, [x, 0, -1.3], [x, 1.4, -0.4], 0.18, 0.18, P.woodD);
  m.colBox(-L / 2, -0.9, L / 2, 0.8, 1.7); return m; }
// PAVISE: invader siege mantlet 3 m (board + red cloth + prop leg), cover outside the camp exits
function pavise() { R = rng(917); const m = new Mesh(); const b = new Mesh();
  for (let x = -1.5; x < 1.49; x += 0.3) b.box(x + 0.02, 0, -0.1, x + 0.28, 2.2 + (R() - 0.5) * 0.1, 0.1, jit(P.wood, 0.06), { skip: 'b' });
  b.box(-1.55, 1.5, -0.16, 1.55, 1.7, 0.16, P.woodD, { skip: '' }); b.box(-1.55, 0.4, -0.16, 1.55, 0.6, 0.16, P.woodD, { skip: '' }); b.quad([-0.9, 2.0, 0.13], [0.9, 2.0, 0.13], [0.9, 0.7, 0.13], [-0.9, 0.7, 0.13], P.red, [0, 0, 1]); b.quad([-0.3, 1.8, 0.14], [0.3, 1.8, 0.14], [0.3, 0.9, 0.14], [-0.3, 0.9, 0.14], P.cream, [0, 0, 1]);
  b.rotAxis([1, 0, 0], -0.15); m.add(b); for (const x of [-1, 1]) seg(m, [x, 0, -1.0], [x, 1.7, -0.1], 0.12, 0.12, P.woodD);
  m.colBox(-1.6, -0.35, 1.6, 0.35, 2.2); return m; }
// TIPPED CART (on its side, defenders dragged it across the road)
function cartTipped() { R = rng(919); const m = new Mesh(), L = 4, Hh = 2.0;
  m.box(-L / 2, 0, -0.9, L / 2, Hh, -0.7, jit(P.wood, 0.05)); for (const z of [-0.8, 0.5]) m.box(-L / 2, 0, z, L / 2, 0.25, z + 0.3, P.woodD, { skip: '' });
  for (let y = 0.1; y < Hh; y += 0.45) m.box(-L / 2, y, -0.7, L / 2, y + 0.35, 0.6, jit(P.woodL, 0.06), { skip: 'k' });
  for (const x of [-L / 2 + 0.7, L / 2 - 0.7]) { const w = new Mesh(); w.cyl(0, 0, 0, 0.75, 0.18, 0.75, 14, P.woodD, { bottom: 1 }); w.cyl(0, 0.18, 0, 0.18, 0.4, 0.18, 8, P.wood); w.move(x, Hh * 0.2, 0.85); m.add(w); }
  for (let i = 0; i < 3; i++) m.bx(-1 + i * 1.1, 0, 1.4 + (i % 2) * 0.4, 0.8, 0.6, 0.7, jit(P.cream, 0.05));
  m.colBox(-L / 2 - 0.1, -1.0, L / 2 + 0.1, 1.9, Hh + 0.2); return m; }
// SPLIT ROCK 14 × 12 × 6: a boulder fallen from the cliff, cracked in two (separates the road from the east lane, hides the camp from the bridge)
function splitRock() { R = rng(921); const m = new Mesh();
  for (const [cx, cz, r, h] of [[-3.4, -1, 4.0, 5.6], [3.2, 0.6, 3.8, 5.0], [-4.6, 3.2, 2.4, 3.0], [4.8, -3.2, 2.2, 2.6], [0.4, -4.0, 2.4, 2.8], [-0.6, 4.0, 2.2, 2.2]]) { const c = new Mesh();
    dome(c, 0, 0, 0, r, h, 11, jit(R() < 0.5 ? P.cliffS : P.cliffD, 0.05), { st: 5, ring: j => j > 3 ? jit(P.moss, 0.06) : jit(R() < 0.6 ? P.cliffS : P.stone, 0.04) }); c.rotAxis([0, 1, 0], R() * 6).move(cx, -0.2, cz); m.add(c); }
  for (let i = 0; i < 8; i++) { const a = R() * 6.28; mossClump(m, Math.cos(a) * 3, 4 + R(), Math.sin(a) * 2.5, 1.2); }
  for (let i = 0; i < 6; i++) { const x = (R() - 0.5) * 10; tube(m, [[x, 5.2, (R() - 0.5) * 4], [x + 0.3, 3 + R(), 4.6], [x + 0.4, 1, 5.2]], [0.3, 0.2, 0.06], 6, P.barkD, { top: P.moss }); }
  m.solidTop(-7.6, -5.8, 7.4, 5.6, 5.4); return m; }
// CLIFF STAIR: rock spur with steps against a 7.5 m face (top at local -z), W wide, L run. Exposed attacker route onto the terrace.
function cliffStair(W = 5, L = 16) { R = rng(923); const m = new Mesh(), H = GH, n = Math.round(H / 0.3), sd = L / n, hz = z => Math.max(0, H * (L / 2 - z) / L);
  for (let i = 0; i < n; i++) { const z1 = L / 2 - i * sd, top = (i + 1) * H / n, k = jit(i % 2 ? P.stone : P.stoneD, 0.05); m.box(-W / 2 + 0.1, top - 0.3, z1 - sd - 0.03, W / 2 - 0.1, top, z1, k, { top: jit(R() < 0.5 ? P.stone : P.moss, 0.05), skip: 'b' }); }
  rampSide(m, -L / 2, L / 2, W / 2, 1, hz, 925); rampSide(m, -L / 2, L / 2, -W / 2, -1, hz, 927);
  for (const sx of [-1, 1]) for (let i = 0; i <= 4; i++) { const z = L / 2 - i * L / 4, y = hz(z); if (y < 0.5) continue; seg(m, [sx * (W / 2 - 0.2), y, z], [sx * (W / 2 - 0.2), y + 1.0, z], 0.12, 0.12, P.woodD); }
  m.floor(-W / 2, -L / 2, W / 2, L / 2, H, 0.02); return m; }

// ---------- list ----------
const A = []; const add = (id, name, mesh, o = {}) => A.push({ id, name, mesh, col: o.col == null ? 1 : o.col, ns: o.ns || 0, cat: o.cat || 'prop', grp: o.grp, ao: o.ao == null ? 1 : o.ao, auto: o.auto, maxY: o.maxY });
add('trunk_wall', 'Hollow Trunk Wall (90° arc, r15 h15)', trunkWall(), { cat: 'build', grp: 1, maxY: 12 });
add('trunk_door', 'Hollow Trunk Doorway (90° arc, 6m arch)', trunkDoor(), { cat: 'build', grp: 1, maxY: 12 });
add('trunk_door_s', 'Hollow Trunk Doorway, opening +28° (90° arc, 7.5m wide)', trunkDoor(0, 28 * Math.PI / 180, 0.25), { cat: 'build', grp: 1, maxY: 12 });
add('trunk_door_n', 'Hollow Trunk Doorway, opening -28° (90° arc, 7.5m wide)', trunkDoor(0, -28 * Math.PI / 180, 0.25), { cat: 'build', grp: 1, maxY: 12 });
add('wall_stair_s', 'Wall Stair grown from trunk (S half, origin = trunk centre)', wallStair(1), { cat: 'build', grp: 1, col: 0 });
add('wall_stair_n', 'Wall Stair grown from trunk (N half, origin = trunk centre)', wallStair(-1), { cat: 'build', grp: 1, col: 0 });
add('balcony', 'Gate Balcony 6.5m (origin = trunk centre)', balcony(), { cat: 'build', grp: 1, col: 0 });
add('root_knot', 'Root Knot Cover (1.3m)', rootKnot(), { cat: 'tree', grp: 1 });
add('barrels', 'Supply Barrels', barrels(), { grp: 1 });
add('trunk_gate', 'Hollow Trunk Bridge Gate (90° arc, 12.6m opening at 7.5m)', trunkDoor(GH, 0, 0.42, 4.6, 1.6), { cat: 'build', grp: 1, auto: 0 });   // hand boxes: autoCol has one span per cell and would fill the raised opening
add('stair_curve', 'Curved Tree Stair R (6m, origin = top)', stairCurve(0), { cat: 'build', grp: 1, col: 0 });
add('stair_curve_l', 'Curved Tree Stair L (6m, origin = top)', stairCurve(1), { cat: 'build', grp: 1, col: 0 });
add('landing', 'Round Tree Landing (6m)', landing(), { cat: 'build', grp: 1 });
add('root_bump', 'Root Bump Cover (1.2m)', rootBump(), { grp: 1 });
add('beam', 'Mossy Branch Beam 6m', beam(), { grp: 1, col: 0, ns: 1, ao: 0 });
add('deck', 'Elf Bridge Deck 8x4', deck(), { cat: 'build', grp: 2 });
add('rail', 'Elf Bridge Rail 4m', rail(), { cat: 'fence', grp: 2 });
add('planter', 'Flower Planter Box 2m', planter(), { grp: 2 });
add('trunk_pillar', 'Living Trunk Pillar (6m)', trunkPillar(), { cat: 'tree', grp: 2 });
add('vine_curtain', 'Vine Curtain 4m (sight only)', vineCurtain(), { cat: 'plant', grp: 2, col: 0, ns: 1, ao: 0 });
add('banner', 'Leaf Banner Pole', banner(), { grp: 2, col: 0, ao: 0 });
add('banner_red', 'Invader Banner Pole', banner(1), { grp: 4, col: 0, ao: 0 });
add('giant_tree_a', 'Giant Bridge Tree A (arm +x at 6.5m)', giantTree(201, 0), { cat: 'tree', grp: 2, auto: 1, maxY: 9 });
add('giant_tree_b', 'Giant Bridge Tree B (arm -x at 6.5m)', giantTree(203, 1), { cat: 'tree', grp: 2, auto: 1, maxY: 9 });
add('bracket', 'Branch Bridge Bracket 3m', bracket(), { cat: 'tree', grp: 2, col: 0, ao: 0 });
add('cliff_face', 'Mossy Rock Cliff Face 8m (7m high, roots over the top)', cliffFace(8, 7, 301), { cat: 'rock', grp: 3 });
add('cliff_face_s', 'Mossy Rock Cliff Face 5m (7m high)', cliffFace(5, 7, 303), { cat: 'rock', grp: 3 });
add('cliff_low', 'Mossy Rock Bank 6m (3.5m high)', cliffFace(6, 3.5, 305), { cat: 'rock', grp: 3 });
add('root_arch', 'Giant Root Arch (9m span)', rootArch(), { cat: 'tree', grp: 3 });
add('root_seg', 'Thick Root Segment 6m', rootSeg(), { cat: 'tree', grp: 3 });
add('cave_mouth', 'Root Cave Entrance', caveMouth(), { cat: 'rock', grp: 3 });
add('cave_open', 'Root Cave Entrance (open, 8m wide 5.4m high, for tunnels)', caveMouth(1, 4.1, 5.0), { cat: 'rock', grp: 3 });
add('lantern_post', 'Elf Lantern Post', lanternPost(), { cat: 'light', grp: 3, col: 0 });
add('glow_mush', 'Glowing Mushroom Patch', glowPatch(), { cat: 'plant', grp: 3, col: 0, ns: 1 });
add('giant_mush', 'Giant Mushroom (shelter cover)', giantMush(), { cat: 'plant', grp: 4 });
add('leaf_stall', 'Leaf-Roof Market Stall', leafStall(), { grp: 4 });
add('crate', 'Elf Market Crate', crate(), { grp: 4 });
add('stone_lantern', 'Carved Stone Lantern', stoneLantern(), { cat: 'light', grp: 4 });
add('rune_stone', 'Glowing Rune Stone', runeStone(), { cat: 'rock', grp: 4 });
add('stair_landing', 'Tree Stair Landing 9x12 (2m, face-off deck)', stairLanding(9, 12), { cat: 'build', grp: 1 });
add('stair_short', 'Short Root Stair 6 wide (2m rise, 3.4m run)', shortFlight(6), { cat: 'build', grp: 1 });
add('stair_main', 'Main Tree Stair 10 wide (2 to 7.5m + 3m sill)', mainFlight(10, 7.8, GH, 3.0, 10), { cat: 'build', grp: 1 });
add('shrine', 'Elf Shrine (capture point, 4 gates, r9)', shrine(), { cat: 'build', grp: 4, maxY: 6, auto: 0 });
add('lodge', 'Elf Lodge 14x10 (spawn hall, 3 doors)', lodge(), { cat: 'build', grp: 4, maxY: 4.5, auto: 0 });
add('palisade', 'Log Palisade 8m (3.5m)', palisade(), { cat: 'fence', grp: 4 });
add('plateau', 'Plateau 26x34 (7.5m) with L cave tunnel 7m wide 5.6m high', plateau(), { cat: 'rock', grp: 3 });
add('terrace', 'Lantern Terrace 28x48 (7.5m), cave tunnel 9m wide 6.5m high: S mouth + E mouth, N side open for a ramp', plateau(-14, 14, -26, 22, -5, 5, -18, -8, { bSide: 1, TH: 6.5, nGap: [-10, 14] }), { cat: 'rock', grp: 3 });
add('slope_ramp24', 'Retreat Ramp 24x24 (7.5m to 0 along +z)', slopeRamp(24, 24), { cat: 'rock', grp: 3 });
add('cave_big', 'Root Cave Entrance (open, 9m wide 6.2m high)', caveMouth(1, 4.8, 6.2), { cat: 'rock', grp: 3, auto: 0 });
add('span', 'Bridge Span 14x28 (top 0.9: place at 6.6)', span(14, 28), { cat: 'build', grp: 2 });
add('pavilion', 'Bridge Pavilion 10x7 (roof perch 5.5m)', pavilion(10, 7), { cat: 'build', grp: 2, auto: 0 });
add('hedge_box', 'Hedge Planter 3x1 (1.45m cover)', hedgeBox(), { grp: 2, auto: 0 });
add('market_stall', 'Gate Market Stall 6x4 (roof 3.2m, blocks shots from above)', marketStall(6, 4, 3.2), { grp: 4, auto: 0 });
add('shed', 'Wagon Shed 10x6 (open front +z, roof 3.8-4.6)', shed(10, 6), { cat: 'build', grp: 4, auto: 0 });
add('fallen_trunk', 'Fallen Giant Trunk 10m (hop-on cover)', fallenTrunk(10), { cat: 'tree', grp: 3 });
add('root_plate', 'Upturned Root Plate 7m (landmark)', rootPlate(), { cat: 'tree', grp: 3, auto: 0 });
add('barricade', 'Stake Barricade 6m (stakes lean +z)', barricade(6), { cat: 'fence', grp: 4, auto: 0 });
add('pavise', 'Invader Pavise 3m (siege mantlet)', pavise(), { grp: 4, auto: 0 });
add('cart_tipped', 'Tipped Cart 4m (road block)', cartTipped(), { grp: 4, auto: 0 });
add('split_rock', 'Split Rock 15x11x5.4 (fallen boulder)', splitRock(), { cat: 'rock', grp: 3 });
add('cliff_stair', 'Cliff Stair 5x16 (0 to 7.5m, top at -z)', cliffStair(5, 16), { cat: 'rock', grp: 3 });
add('stream_bank6', 'Stream Banks 22x6.4', streamBank(22, 6.4), { cat: 'plant', grp: 3, col: 0, ns: 1 });
add('slope_ramp', 'Retreat Ramp 34x24 (7.5m to 0, rot 90° runs +x)', slopeRamp(24, 34), { cat: 'rock', grp: 3 });
add('ridge_a', 'Rock Ridge 12x6x10 A (boundary)', ridge(851), { cat: 'rock', grp: 3, ns: 1, auto: 0 });
add('ridge_b', 'Rock Ridge 12x6x10 B (boundary)', ridge(861), { cat: 'rock', grp: 3, ns: 1, auto: 0 });
add('stream_bank', 'Stream Banks 22x4.4 (stones, reeds)', streamBank(), { cat: 'plant', grp: 3, col: 0, ns: 1 });
add('signpost', 'Leaf Signpost', signpost(), { grp: 4, col: 0 });

// ---------- GLB ----------
function glb(list) {
  const bufs = [], views = [], accs = [], meshes = [], nodes = [];
  const pushBuf = (arr, target) => { let b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); const pad = (4 - b.length % 4) % 4; if (pad) b = Buffer.concat([b, Buffer.alloc(pad)]); const off = bufs.reduce((s, q) => s + q.length, 0); bufs.push(b); views.push({ buffer: 0, byteOffset: off, byteLength: arr.byteLength, target }); return views.length - 1; };
  for (const a of list) {
    const T = a.mesh, Pp = new Float32Array(T.p), N = new Float32Array(T.n), C = new Uint8Array(T.c.length / 3 * 4), n = Pp.length / 3;
    for (let k = 0; k < n; k++) { for (let q = 0; q < 3; q++) C[k * 4 + q] = Math.round(255 * Math.min(1, Math.max(0, T.c[k * 3 + q]))); C[k * 4 + 3] = 255; }
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let k = 0; k < Pp.length; k += 3) for (let q = 0; q < 3; q++) { mn[q] = Math.min(mn[q], Pp[k + q]); mx[q] = Math.max(mx[q], Pp[k + q]); }
    accs.push({ bufferView: pushBuf(Pp, 34962), componentType: 5126, count: n, type: 'VEC3', min: mn, max: mx }); const ap = accs.length - 1;
    accs.push({ bufferView: pushBuf(N, 34962), componentType: 5126, count: n, type: 'VEC3' }); const an = accs.length - 1;
    accs.push({ bufferView: pushBuf(C, 34962), componentType: 5121, normalized: true, count: n, type: 'VEC4' }); const ac = accs.length - 1;
    meshes.push({ name: 'eg_' + a.id, primitives: [{ attributes: { POSITION: ap, NORMAL: an, COLOR_0: ac }, material: 0, mode: 4 }] }); nodes.push({ name: 'eg_' + a.id, mesh: meshes.length - 1 });
  }
  const bin = Buffer.concat(bufs);
  const json = { asset: { version: '2.0', generator: 'tools/elf-assets.mjs' }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes,
    materials: [{ name: 'elf_vc', doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 0.93 } }],
    accessors: accs, bufferViews: views, buffers: [{ byteLength: bin.length }] };
  let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 0x20)]);
  const head = Buffer.alloc(12), c1 = Buffer.alloc(8), c2 = Buffer.alloc(8); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
  c1.writeUInt32LE(js.length, 0); c1.write('JSON', 4); c2.writeUInt32LE(bin.length, 0); c2.write('BIN\0', 4);
  return Buffer.concat([head, c1, js, c2, bin]);
}

const r2 = v => Math.round(v * 100) / 100, inf = {};
const autoN = {}; for (const a of A) { a.mesh.lift(); paintShade(a.mesh, a.ao);
  if (a.col && (a.auto === 1 || (a.auto !== 0 && !a.mesh.fl.length))) { const b0 = a.mesh.bbox(), sz = Math.max(b0[3] - b0[0], b0[5] - b0[2]); let cell = sz > 14 ? 1.0 : 0.75; const c0 = a.mesh.cb.length, f0 = a.mesh.fl.length;
    for (let tries = 0; tries < 4; tries++) { const n = autoCol(a.mesh, cell, a.maxY); if (n <= 140) { autoN[a.id] = n + '@' + cell.toFixed(2); break; } a.mesh.cb.length = c0; a.mesh.fl.length = f0; cell *= 1.4; } } const b = a.mesh.bbox(); inf[a.id] = { w: r2(b[3] - b[0]), d: r2(b[5] - b[2]), h: r2(b[4] - b[1]), tris: a.mesh.tris(), cat: a.cat, col: a.col, grp: a.grp }; }
const buf = glb(A), VV = Date.now(), dir = path.join(ROOT, 'assets', 'mapkit');
fs.writeFileSync(path.join(dir, 'elfgate.glb'), buf);
fs.writeFileSync(path.join(dir, 'elfgate.info.json'), JSON.stringify(inf, null, 0));
const kp = path.join(dir, 'kit.json'), k = JSON.parse(fs.readFileSync(kp, 'utf8'));
k.user = (k.user || []).filter(u => !String(u.id).startsWith('elfgate/'));
for (const a of A) { const r = { id: 'elfgate/' + a.id, name: a.name + ' · Elf Gate', cat: a.cat, src: 'mapkit/elfgate.glb', node: 'eg_' + a.id, col: a.col, brk: 0, ns: a.ns, v: VV };
  if (a.col && (a.mesh.cb.length || a.mesh.fl.length)) r.cb = a.mesh.cb.map(b => b.map(r2));
  if (a.mesh.fl.length) r.fl = a.mesh.fl.map(f => { const o = {}; for (const q in f) o[q] = r2(f[q]); return o; });
  k.user.push(r); }
fs.writeFileSync(kp, '{\n "_about": ' + JSON.stringify(k._about) + ',\n "v": ' + (k.v || 1) + ',\n "assets": [\n  ' + k.assets.map(a => JSON.stringify(a)).join(',\n  ') + '\n ],\n "user": [\n  ' + k.user.map(a => JSON.stringify(a)).join(',\n  ') + '\n ]\n}\n');
const tot = Object.values(inf).reduce((s, q) => s + q.tris, 0);
console.log('auto colliders (rects@cell):', JSON.stringify(autoN));
console.log('OK assets/mapkit/elfgate.glb', (buf.length / 1024).toFixed(0) + ' KB', A.length, 'assets', tot, 'tris');
console.log(Object.entries(inf).map(([id, q]) => `${id}:${q.tris}t ${q.w}x${q.d}x${q.h}`).join('  '));
