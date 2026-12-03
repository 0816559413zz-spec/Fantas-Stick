// kit-autocol.mjs — collision from the real model shape for any Map Builder kit (user 2026-12-03: "ground check" of models, characters walk through them).
// Reads the kit's .glb, samples every triangle of the row's node onto a height grid and writes cb (collision boxes) + fl (walkable tops) into kit.json.
//   node tools/kit-autocol.mjs --src mapkit/elf.glb [--ids elf/house_,elf/tree_] [--force] [--dry]
// Same rules as autoCol in tools/elf-assets.mjs: grounded solid → box up to top−0.6 + walkable floor on top (step onto low rocks/roots, stand on roofs);
// overhead parts (caps, arches, canopies) → box between their bottom and top, walk underneath; enclosed cells (inside a hollow house) count as solid.
// Rows with hand-made walkable floors (stairs, bridges, decks, tree house): their floors + hand boxes are kept and auto boxes are added only OUTSIDE the floor
// footprints (roots, rails, posts, roofs) — --force replaces everything. Re-running keeps the original hand shapes (saved once in row.hand). Trees: trunk zone only (maxY).
// Model frame = what Map Builder / the game use: node position and yaw dropped, bbox centred on x/z, base at y = 0 (mapbuild/app.js kitTpl).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = k => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const SRC = arg('src'), IDS = arg('ids') ? String(arg('ids')).split(',') : null, FORCE = !!arg('force'), DRY = !!arg('dry');
if (!SRC) { console.log('usage: node tools/kit-autocol.mjs --src mapkit/<file>.glb [--ids prefix,prefix] [--force] [--dry]'); process.exit(1); }

// ---------- glb reader: triangles per named node (with descendants), node yaw/position dropped ----------
const raw = fs.readFileSync(path.join(ROOT, 'assets', SRC)), jl = raw.readUInt32LE(12), J = JSON.parse(raw.slice(20, 20 + jl).toString('utf8')), BIN = 20 + jl + 8;
function acc(i) { const a = J.accessors[i], bv = J.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType];
  const off = BIN + (bv.byteOffset || 0) + (a.byteOffset || 0), stride = bv.byteStride || 0, es = T.BYTES_PER_ELEMENT;
  if (!stride || stride === n * es) return { n, v: new T(raw.buffer.slice(raw.byteOffset + off, raw.byteOffset + off + a.count * n * es)) };
  const v = new T(a.count * n), dv = new DataView(raw.buffer, raw.byteOffset); for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { const p = off + k * stride + c * es; v[k * n + c] = es === 4 ? (T === Float32Array ? dv.getFloat32(p, true) : dv.getUint32(p, true)) : es === 2 ? dv.getUint16(p, true) : dv.getUint8(p); } return { n, v }; }
const I4 = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mm = (a, b) => { const o = new Array(16).fill(0); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };   // column-major
function local(n, top) { if (n.matrix) return n.matrix.slice(); let [x, y, z, w] = n.rotation || [0, 0, 0, 1]; const [sx, sy, sz] = n.scale || [1, 1, 1], t = top ? [0, 0, 0] : (n.translation || [0, 0, 0]);
  if (top) { const yawOnly = Math.abs(x) < 1e-6 && Math.abs(z) < 1e-6; if (yawOnly) { x = 0; y = 0; z = 0; w = 1; } }   // Map Builder zeroes the node's position and yaw
  return [(1 - 2 * (y * y + z * z)) * sx, (2 * (x * y + z * w)) * sx, (2 * (x * z - y * w)) * sx, 0, (2 * (x * y - z * w)) * sy, (1 - 2 * (x * x + z * z)) * sy, (2 * (y * z + x * w)) * sy, 0,
    (2 * (x * z + y * w)) * sz, (2 * (y * z - x * w)) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, t[0], t[1], t[2], 1]; }
function nodeTris(ni) { const out = []; const walk = (i, M, top) => { const n = J.nodes[i], W = mm(M, local(n, top));
    if (n.mesh != null) for (const pr of J.meshes[n.mesh].primitives) { if (pr.mode != null && pr.mode !== 4) continue; const P = acc(pr.attributes.POSITION).v, idx = pr.indices != null ? acc(pr.indices).v : null, cnt = idx ? idx.length : P.length / 3;
      for (let k = 0; k < cnt; k++) { const q = (idx ? idx[k] : k) * 3, x = P[q], y = P[q + 1], z = P[q + 2]; out.push(W[0] * x + W[4] * y + W[8] * z + W[12], W[1] * x + W[5] * y + W[9] * z + W[13], W[2] * x + W[6] * y + W[10] * z + W[14]); } }
    for (const c of n.children || []) walk(c, W, false); };
  walk(ni, I4(), true); return Float64Array.from(out); }

// ---------- auto collision on a height grid (port of autoCol in tools/elf-assets.mjs) ----------
function autoCol(P, cell, maxY = 1e9, skip = null) { const T = P.length / 9, cb = [], fl = [];   // skip(x, z) = true → leave that spot empty (hand floors own it)
  let bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let k = 0; k < P.length; k += 3) for (let a = 0; a < 3; a++) { bb[a] = Math.min(bb[a], P[k + a]); bb[a + 3] = Math.max(bb[a + 3], P[k + a]); }
  const x0 = bb[0] - cell, z0 = bb[2] - cell, nx = Math.max(1, Math.ceil((bb[3] - x0) / cell) + 1), nz = Math.max(1, Math.ceil((bb[5] - z0) / cell) + 1);
  const lo = new Float32Array(nx * nz).fill(1e9), hi = new Float32Array(nx * nz).fill(-1e9);
  const mark = (i, j, y) => { if (i < 0 || j < 0 || i >= nx || j >= nz) return; const k = j * nx + i; if (y < lo[k]) lo[k] = y; if (y > hi[k]) hi[k] = y; };
  for (let t = 0; t < T; t++) { const o = t * 9, ax = P[o], ay = P[o + 1], az = P[o + 2], bx = P[o + 3], by = P[o + 4], bz = P[o + 5], cx = P[o + 6], cy = P[o + 7], cz = P[o + 8];
    const ty0 = Math.min(ay, by, cy), ty1 = Math.max(ay, by, cy); if (ty1 < 0.25 || ty0 > maxY) continue;
    const e = Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az), Math.hypot(cx - bx, cy - by, cz - bz)), ns = Math.max(1, Math.ceil(e / (cell * 0.45)));
    for (let u = 0; u <= ns; u++) for (let v = 0; v <= ns - u; v++) { const fu = u / ns, fv = v / ns, py = ay + (by - ay) * fu + (cy - ay) * fv; if (py > maxY + 0.6) continue;
      const px = ax + (bx - ax) * fu + (cx - ax) * fv, pz = az + (bz - az) * fu + (cz - az) * fv; if (skip && skip(px, pz, py)) continue; mark(Math.floor((px - x0) / cell), Math.floor((pz - z0) / cell), py); } }
  const GR = 0.7, out = new Uint8Array(nx * nz), q = [], pass = k => hi[k] < -1e8 || lo[k] > GR;
  for (let i = 0; i < nx; i++) for (const j of [0, nz - 1]) { const k = j * nx + i; if (pass(k) && !out[k]) { out[k] = 1; q.push(k); } }
  for (let j = 0; j < nz; j++) for (const i of [0, nx - 1]) { const k = j * nx + i; if (pass(k) && !out[k]) { out[k] = 1; q.push(k); } }
  while (q.length) { const k = q.pop(), i = k % nx, j = (k / nx) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const kk = b * nx + a; if (!out[kk] && pass(kk)) { out[kk] = 1; q.push(kk); } } }
  const qz = v => Math.round(v * 5) / 5, key = new Array(nx * nz).fill(null);
  for (let k = 0; k < nx * nz; k++) { if (hi[k] < 0.3) continue; const g = lo[k] <= GR || !out[k]; key[k] = g ? 'G' + qz(hi[k]) : (hi[k] - lo[k] > 0.12 ? 'O' + qz(lo[k]) + '/' + qz(hi[k]) : null); }
  const used = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k0 = j * nx + i, K = key[k0]; if (!K || used[k0]) continue;
    let w = 1; while (i + w < nx && !used[j * nx + i + w] && key[j * nx + i + w] === K) w++;
    let h = 1; grow: while (j + h < nz) { for (let a = 0; a < w; a++) { const kk = (j + h) * nx + i + a; if (used[kk] || key[kk] !== K) break grow; } h++; }
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) used[(j + b) * nx + i + a] = 1;
    const xa = x0 + i * cell, za = z0 + j * cell, xb = xa + w * cell, zb = za + h * cell, bx = [(xa + xb) / 2, (za + zb) / 2, xb - xa, zb - za];
    if (K[0] === 'G') { const top = +K.slice(1); if (top - 0.6 > 0.05) cb.push([...bx, top - 0.6, 0]); fl.push({ x: bx[0], z: bx[1], w: bx[2], d: bx[3], y: top, y2: top, sol: 0 }); }
    else { const [l, t] = K.slice(1).split('/').map(Number); cb.push([...bx, Math.max(0.2, t - l), l]); fl.push({ x: bx[0], z: bx[1], w: bx[2], d: bx[3], y: t, y2: t, sol: 0 }); } }
  return { cb, fl }; }

// ---------- run over the kit rows ----------
const kp = path.join(ROOT, 'assets', 'mapkit', 'kit.json'), K = JSON.parse(fs.readFileSync(kp, 'utf8')), r2 = v => Math.round(v * 100) / 100;
const rows = [...(K.assets || []), ...(K.user || [])].filter(r => r.src === SRC && r.col && r.node && (!IDS || IDS.some(p => r.id.startsWith(p))));
const byName = new Map(J.nodes.map((n, i) => [n.name, i])); let done = 0, kept = 0, rects = 0; const rep = [];
for (const r of rows) {
  if (!r.hand && r.fl && r.fl.length) r.hand = { cb: r.cb || [], fl: r.fl };   // remember the hand-made shapes once
  const hand = !FORCE && r.hand && r.hand.fl.length ? r.hand : null; if (FORCE) delete r.hand; if (hand) kept++;
  const ni = byName.get(r.node); if (ni == null) { console.log('missing node', r.node); continue; }
  const P = nodeTris(ni); let bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let k = 0; k < P.length; k += 3) for (let a = 0; a < 3; a++) { bb[a] = Math.min(bb[a], P[k + a]); bb[a + 3] = Math.max(bb[a + 3], P[k + a]); }
  const cx = (bb[0] + bb[3]) / 2, cz = (bb[2] + bb[5]) / 2, s = r.s || 1; for (let k = 0; k < P.length; k += 3) { P[k] = (P[k] - cx) * s; P[k + 1] = (P[k + 1] - bb[1]) * s; P[k + 2] = (P[k + 2] - cz) * s; }
  const size = Math.max(bb[3] - bb[0], bb[5] - bb[2]) * s, tree = r.cat === 'tree' || /tree|pine|oak|willow|birch/i.test(r.id), maxY = tree ? 5 : 1e9, lim = size > 12 ? 90 : size > 5 ? 50 : 24;
  let cell = size > 14 ? 1.0 : size > 4 ? 0.6 : 0.4, res;
  // a point belongs to a hand floor when it is inside its footprint AND at the slab (sol 0: within 1 m under it) or anywhere below a solid-below stair/ramp
  const skip = hand ? (x, z, y) => hand.fl.some(f => { if (Math.abs(x - f.x) > f.w / 2 + 0.3 || Math.abs(z - f.z) > f.d / 2 + 0.3) return false; const top = Math.max(f.y, f.y2 == null ? f.y : f.y2), bot = Math.min(f.y, f.y2 == null ? f.y : f.y2);
    return y <= top + 0.35 && (f.sol === 0 ? y >= bot - 1.0 : true); }) : null;
  for (let t = 0; t < 6; t++) { res = autoCol(P, cell, maxY, skip); if (res.cb.length <= lim) break; cell *= 1.3; }
  if (hand) { res.cb = [...hand.cb, ...res.cb]; res.fl = [...hand.fl, ...res.fl]; }
  r.cb = res.cb.map(b => b.map(r2)); r.fl = res.fl.map(f => { const o = {}; for (const q in f) o[q] = r2(f[q]); return o; }); r.cs = 1; if (s !== 1) { r.cb = r.cb.map(b => [b[0] / s, b[1] / s, b[2] / s, b[3] / s, b[4] / s, b[5] / s].map(r2)); r.fl = r.fl.map(f => ({ ...f, x: r2(f.x / s), z: r2(f.z / s), w: r2(f.w / s), d: r2(f.d / s), y: r2(f.y / s), y2: r2(f.y2 / s) })); }
  delete r.cs; done++; rects += r.cb.length; rep.push(r.id.split('/').pop() + ':' + r.cb.length + '@' + cell.toFixed(2));
}
console.log(DRY ? '(dry run) ' : '', 'auto collision:', done, 'rows,', rects, 'boxes; rows with hand floors kept + auto boxes outside them:', kept);
console.log(rep.join('  '));
if (!DRY) { K.v = K.v || 1; fs.writeFileSync(kp, '{\n "_about": ' + JSON.stringify(K._about) + ',\n "v": ' + K.v + ',\n "assets": [\n  ' + K.assets.map(a => JSON.stringify(a)).join(',\n  ') + '\n ],\n "user": [\n  ' + K.user.map(a => JSON.stringify(a)).join(',\n  ') + '\n ]\n}\n'); console.log('wrote', path.relative(ROOT, kp)); }
