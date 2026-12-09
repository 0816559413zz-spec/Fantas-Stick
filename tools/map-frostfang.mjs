// Frostfang Pass (ช่องเขาเขี้ยวน้ำแข็ง, 2026-12-09 autonomous run, user: "snow biome with assets", every map its own gimmicks):
// snowy mountain pass 96×64 m play area, fast TDM. Red west / blue east. Fair by point symmetry (x,z) → (96-x, 64-z) for gameplay
// pieces; decoration differs per side.
//  • Middle: frozen lake (ice = slippery, js/09-arena-sys) with a rock island + BIG health cube.
//  • Gusts over the lake: north wind and south wind take turns (blow 3 s, calm 7 s, offset 5 s) → shoves everyone on the ice.
//  • Breakable ice walls on the lake (cover you can shatter).
//  • Two ridges 3.6 m (north one west of centre, south one east = mirror): walk up the outer slope or take the booster at the lake-side foot;
//    small health cube on top.
//  • Flanks: pines (breakable), rocks, snow drifts, snowmen; little market stalls + lamps at the spawns.
// Run: node tools/map-frostfang.mjs → export: python tools/serve.py (other window) then
//   node tools/headless.js --url "mapbuild.html?export=frostfang" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=frostfang
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const K = 1.3, PW = 96, PH = 64, MG = 18, W = PW * K + 2 * MG, H = PH * K + 2 * MG, CX = PW / 2, CZ = PH / 2;   // plan 96×64 drawn ×K (user round 3 2026-12-09: a lot bigger, fewer box covers, higher ridges) → 125×83 m (round 8, user tried it: too big, half), props a bit bigger (KS)
const M = MD.newMap({ id: 'frostfang', name: 'Frostfang Pass (ช่องเขาเขี้ยวน้ำแข็ง)', W, H, surf: 9 });
M.desc = 'ช่องเขาหิมะ 125×83 ม. • ทะเลสาบน้ำแข็งกลาง (ลื่น) + เกาะหินกล่องเลือดใหญ่ • ลมกระโชกเหนือ/ใต้สลับกันทุก 5 วิ • ผนังน้ำแข็งพังได้ • สันเขา 3.6 ม. 2 ฝั่ง (ทางลาด + booster)';
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'day'; M.skirt = 0;
M.fx = ['snow']; M.noEnv = ['ice'];   // round 8 (user): the frozen lake looks icy but is no longer slippery M.music = 'lake';
M.lt = { hemi: ['#e8f2ff', '#8a96a8', 0.8], sun: ['#fff4e6', 1.25, [-50, 70, 40]], exp: 0.86 };
M.fog = ['#dfe8f2', 120, 520];
const { nx, ny } = M, C = MD.C;
let id = 1;
const nid = () => id++;
const X = v => v * K + MG, Z = v => v * K + MG;   // plan → map m
const S = { snow: 9, ice: 14, rock: 5, dark: 7, path: 4, gravel: 18 };
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const obj = o => M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o));
const KS = 1.15;   // props/cover grow a bit with the map (user: cover bigger/higher)
// round 6 (user: the dark lake rocks looked like floating black gems): every lake rock becomes an ice chunk, sunk a little into the snow
const ROCK2ICE = { 'lake/lake_rock': 'lake/lake_chunk_0', 'lake/lake_rock.006': 'lake/lake_chunk_4', 'lake/lake_rock.012': 'lake/lake_chunk_6' };
const kit = (k, x, z, s = 1, rot = 0, y = 0) => { const r = ROCK2ICE[k]; return obj({ t: 'kit:' + (r || k), x: X(x), z: Z(z), s: s * KS, rot, y: r ? Math.min(y, -0.3) : y }); };
const box = (x, z, sx, sz, sy, c, o = {}) => obj(Object.assign({ t: 'box', x: X(x), z: Z(z), sx, sz, sy, c, col: 1 }, o));
const deco = (t, x, z, sx, sz, sy, y, c, o = {}) => obj(Object.assign({ t, x: X(x), z: Z(z), sx, sz, sy, y, c, col: 0, nosink: 1 }, o));
const wall = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts: pts.map(([x, z]) => [X(x), Z(z)]), th: 0.6, h: 3.5, c: '#bfe6ff', m: 'ice', closed: 0, curve: 0, brk: 1 }, o));
const mir = (x, z) => [PW - x, PH - z];
const both = (fn, x, z, ...a) => { fn(x, z, ...a); const [mx, mz] = mir(x, z); fn(mx, mz, ...a); };

// ---------- terrain ----------
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const noise = (x, z) => Math.sin(x * 0.21 + z * 0.13) * 0.5 + Math.sin(x * 0.07 - z * 0.19) * 0.8 + Math.sin(x * 0.43 + z * 0.37) * 0.25;
const LAKE = { x: CX, z: CZ, rx: 17, rz: 11 };
const lakeD = (x, z) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);   // < 1 inside
// ridge: plateau top 3.6, outer end ramp (walkable), other sides steep
const RIDGE = { x0: 24, x1: 54, z0: 3, z1: 13, top: 9, ramp: 12 };   // north ridge (west of centre); south = point mirror
function ridgeH(x, z) {
  const r = RIDGE; if (z < r.z0 - 1 || z > r.z1 + 1) return 0;
  const inZ = sm(r.z1 + 0.9, r.z1 - 0.1, z) * (z < r.z0 ? sm(r.z0 - 1, r.z0, z) : 1);
  if (x > r.x1 + 1 || x < r.x0 - r.ramp) return 0;
  const inX = x < r.x0 ? (x - (r.x0 - r.ramp)) / r.ramp : sm(r.x1 + 0.9, r.x1 - 0.1, x);   // west end = long ramp, east end steep
  return r.top * Math.max(0, Math.min(1, inX)) * inZ;
}
function hAt(x, z) {   // play coords (m)
  const ox = Math.max(0, -x, x - PW), oz = Math.max(0, -z, z - PH), out = Math.hypot(ox, oz);
  let h = 0;
  if (out > 0) h = Math.min(17, out * 0.95 + (noise(x, z) + 1.2) * Math.min(out, 8) * 0.45 + Math.max(0, noise(x * 2.3, z * 2.3)) * 1.2);   // mountains round the pass (jagged)
  h += Math.max(ridgeH(x, z), ridgeH(PW - x, PH - z));
  const ld = lakeD(x, z); if (ld < 1.15) h -= 0.45 * sm(1.15, 0.95, ld);              // lake bowl
  const isl = Math.hypot(x - CX, z - CZ); if (isl < 3.4) h += 1.05 * sm(3.4, 2.4, isl);     // rock island (0.6 above the ice)
  return h;
}
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
  const x = (i * C - MG) / K, z = (j * C - MG) / K, k = j * nx + i, h = hAt(x, z);
  M.hg[k] = Math.round(h * 100) / 100;
  let s = S.snow;
  const ld = lakeD(x, z), isl = Math.hypot(x - CX, z - CZ);
  if (ld < 0.97 && isl > 3.0) s = S.ice;
  else if (isl <= 3.0) s = S.rock;
  else {   // steep = rock
    const hx = hAt(x + 0.5, z) - hAt(x - 0.5, z), hz = hAt(x, z + 0.5) - hAt(x, z - 0.5);
    const sl = Math.hypot(hx, hz), out = Math.max(0, -x, x - PW, -z, z - PH);
    if (out > 0) s = sl > 1.25 + 0.5 * noise(x * 1.7, z * 1.7) ? S.rock : S.snow;   // mountains: snow on the gentler bits
    else if (sl > 1.1) s = S.rock; else if (sl > 0.6) s = S.gravel;
  }
  // packed-snow trails: spawn → lake edge (both sides)
  for (const [ax, az] of [[8, CZ], mir(8, CZ)]) { const dx = x - ax, dz = z - az; if (Math.abs(dz + Math.sin(dx * 0.15) * 2) < 1.3 && Math.abs(dx) < 24 && s === S.snow) s = S.gravel; }
  M.sf[k] = s;
}

// ---------- invisible boundary walls (80 m) ----------
for (const [x, z, sx, sz] of [[CX, -0.7, PW + 2, 1.4], [CX, PH + 0.7, PW + 2, 1.4], [-0.7, CZ, 1.4, PH + 2], [PW + 0.7, CZ, 1.4, PH + 2]]) box(x, z, sx * (sx > 2 ? K : 1), sz * (sz > 2 ? K : 1), 80, '#ff5a5a', { vis: 0 });

// ---------- spawns ----------
for (const z of [CZ - 6, CZ - 2, CZ + 2, CZ + 6]) { obj({ t: 'spawnR', x: X(4), z: Z(z), rot: Math.PI / 2 }); obj({ t: 'spawnB', x: X(PW - 4), z: Z(PH - z), rot: -Math.PI / 2 }); }
for (const [x, z] of [[CX - 14, 18], [CX + 14, PH - 18], [10, 14], [PW - 10, PH - 14], [8, PH - 6], [PW - 8, 6]]) obj({ t: 'spawn', x: X(x), z: Z(z), rot: 0 });

// ---------- lake: island + big cube, ice walls, gusts ----------
obj({ t: 'hpc', x: X(CX), z: Z(CZ), y: 0, big: 1 });
kit('lake/lake_glow_0', CX + 2.2, CZ - 1.4, 0.8, 0.6); kit('lake/lake_glow_3', CX - 2.1, CZ + 1.6, 0.8, 2.2);
// breakable ice walls (point-symmetric pairs)
both((x, z) => wall([[x, z], [x + 5, z - 1]]), CX - 5, CZ + 6.5);  // south-west slab
// gusts: two zones over the lake taking turns (north wind pushes south, then south wind pushes north)
const LZ = { x: X(CX), z: Z(CZ), sx: (2 * LAKE.rx + 2) * K, sz: (2 * LAKE.rz + 2) * K };
obj({ t: 'wind', ...LZ, dir: 0, str: 5.5, gon: 3, goff: 7, gph: 0 });
obj({ t: 'wind', ...LZ, dir: 180, str: 5.5, gon: 3, goff: 7, gph: 5 });
for (const [x, z, k, s, r] of [[CX - 12, CZ - 9, 'lake/lake_chunk_0', 1, 0.4], [CX + 13, CZ + 8, 'lake/lake_chunk_4', 1, 2.1], [CX + 15, CZ - 7, 'lake/lake_chunk_6', 0.9, 1.2], [CX - 15, CZ + 7.5, 'lake/lake_chunk_0', 0.9, 3.4]]) kit(k, x, z, s, r, -0.3);

// ---------- ridges: booster at the lake-side foot (east end), small cube on top ----------
both((x, z) => obj({ t: 'jpad', x: X(x), z: Z(z), y: 0, up: 10.6 }), RIDGE.x1 - 3, RIDGE.z1 + 2.6);
both((x, z) => obj({ t: 'hpc', x: X(x), z: Z(z), y: 0 }), RIDGE.x0 + 6, (RIDGE.z0 + RIDGE.z1) / 2);
// ridge cover: rocks on top (crouch behind) — north side look: pines; south side look: ruined stones
for (let i = 0; i < 7; i++) kit(['lake/lake_tree', 'lake/lake_tree.013', 'lake/lake_tree.026'][i % 3], RIDGE.x0 + 2 + i * 4.3, RIDGE.z0 - 0.5 + rnd(), 0.9 + rnd() * 0.3, rnd() * 6);

// ---------- flanks (between spawn and lake) ----------
// near-spawn: stalls + lamps (red side = market, blue side = same pieces turned) — block the spawn-to-lake straight line
both((x, z) => kit('hogsmeade/hog_stall_0', x, z, 1, Math.PI / 2), 13, CZ - 7);
both((x, z) => kit('hogsmeade/hog_stall_2', x, z, 1, Math.PI / 2), 13, CZ + 7.5);
both((x, z) => kit('hogsmeade/hog_lamp_0', x, z, 1, 0), 9, CZ - 11);
both((x, z) => kit('hogsmeade/hog_lamp_4', x, z, 1, 0), 9, CZ + 11);
both((x, z) => kit('hogsmeade/hog_snowman', x, z, 1, 1.2), 19, CZ + 2.5);
both((x, z) => kit('hogsmeade/hog_fence', x, z, 1, 0), 6, CZ - 14);
// mid flank: rocks (hard cover) + breakable pines
both((x, z) => obj({ t: 'ppine', x: X(x), z: Z(z), rot: 0 }), 20, 20);
both((x, z) => obj({ t: 'ppine', x: X(x), z: Z(z), rot: 0 }), 22, 46);
both((x, z) => obj({ t: 'ppine', x: X(x), z: Z(z), rot: 0 }), 34, 50);
// corners: extra pines + drifts (look; a few block long sight lines)
for (const [x, z] of [[4, 4], [8, 18], [3, 56], [12, 60], [62, 2], [70, 6], [86, 2], [92, 20], [90, 60], [76, 58], [40, 62], [28, 60]]) kit(['hogsmeade/hog_tree', 'hogsmeade/hog_tree.013', 'hogsmeade/hog_tree.025'][(x + z) % 3], x, z, 0.9 + rnd() * 0.4, rnd() * 6);
for (const [x, z] of [[16, 26], [30, 40], [66, 24], [80, 38], [10, 50], [86, 14], [44, 18], [52, 46]]) kit(['hogsmeade/hog_drift', 'lake/lake_drift.025', 'hogsmeade/hog_drift.039'][(x * 3 + z) % 3], x, z, 1.2, rnd() * 6);
// more cover rhythm: ice chunk clusters + a broken stone wall on each flank (breakable)
// ridge front: boulders at the cliff foot (look + small cover)
// mountain-side pines (look only, outside the play area)
for (let i = 0; i < 46; i++) { const side = i % 4, t = rnd(), d = 3 + rnd() * 9;
  const [x, z] = side === 0 ? [t * PW, -d] : side === 1 ? [t * PW, PH + d] : side === 2 ? [-d, t * PH] : [PW + d, t * PH];
  kit(['lake/lake_tree', 'lake/lake_tree.013', 'hogsmeade/hog_tree.025'][i % 3], x, z, 1 + rnd() * 0.5, rnd() * 6); }
// extra cover (user 2026-12-09: "more cover thing"): ruined stone huts, low walls, logs, rock + ice clusters, pines
const stoneW = (pts, h = 2.6) => wall(pts, { m: 'stone', c: '#8d939c', h, th: 0.8 });
both((x, z) => stoneW([[x, z], [x + 6, z], [x + 6, z + 4]], 3.4), 17, 9);            // ruin L (north-west of spawn) — the one stone ruin kept (round 3), taller
both((x, z) => obj({ t: 'ppine', x: X(x), z: Z(z), rot: 0 }), 9, 44);
both((x, z) => obj({ t: 'ppine', x: X(x), z: Z(z), rot: 0 }), 31, 6);
both((x, z) => obj({ t: 'pbarrel', x: X(x), z: Z(z), rot: 0 }), 21, 11.5);
// round 3: big boulders where the box covers were (natural shapes, tall cover)
// ---------- ice formations (round 7, user: placement looked random) ----------
// Each formation = one big chunk + two small ones leaning on it. They sit where a fight needs cover, in readable lines:
//  • the two approach lanes spawn → lake (north z≈19, south z≈45): two formations each, staggered so you hop from one to the next
//  • the middle trail: one big formation breaks the straight spawn → lake sight line
//  • the foot of each ridge cliff: a row of three, like ice fallen from the cliff
//  • on top of each ridge: two, so the high ground has something to hide behind
const ICE = ['lake/lake_chunk_0', 'lake/lake_chunk_4', 'lake/lake_chunk_6'];
const ice = (x, z, s = 1, a = 0) => {   // a = facing (rad); small pieces sit on the lake-facing side
  kit(ICE[0], x, z, 1.25 * s, a, -0.3);
  kit(ICE[1], x + Math.cos(a) * 2.2 * s, z + Math.sin(a) * 2.2 * s, 0.75 * s, a + 1.1, -0.3);
  kit(ICE[2], x + Math.cos(a + 2.2) * 2 * s, z + Math.sin(a + 2.2) * 2 * s, 0.6 * s, a + 2.4, -0.3);
};
both((x, z) => ice(x, z, 1, 0.3), 17, 19); both((x, z) => ice(x, z, 1, -0.4), 27, 16.5);   // north lane
both((x, z) => ice(x, z, 1, -0.3), 18, 45); both((x, z) => ice(x, z, 1, 0.5), 28, 47.5);   // south lane
both((x, z) => ice(x, z, 1.3, 0), 23, 32);                                                // middle trail
for (const x of [30, 39, 48]) both((x, z) => ice(x, z, 0.85, Math.PI / 2), x, RIDGE.z1 + 2.2);   // ridge foot row
for (const x of [RIDGE.x0 + 8, RIDGE.x0 + 22]) both((x, z) => ice(x, z, 0.8, 1.3), x, (RIDGE.z0 + RIDGE.z1) / 2 + 1);   // ridge top
// on the ice: two more breakable slabs (north + south of the island)
both((x, z) => wall([[x, z], [x + 4, z]]), CX - 2, CZ - 8.5);
// avalanche lanes (user 2026-12-09 "more gimmicks"): a strip each side of the lake, every 20 s a 1.5 s wall of snow sweeps it
// (rumble + puffs 3 s before), shoves hard along the lane and takes 12% HP once. West lane runs north→south, east lane south→north (10 s later).
obj({ t: 'wind', x: X(28), z: Z(PH / 2), sx: 6 * K, sz: PH * K, dir: 0, str: 13, gon: 1.5, goff: 18.5, gph: 0, gdm: 0.12, gwn: 3 });
obj({ t: 'wind', x: X(PW - 28), z: Z(PH / 2), sx: 6 * K, sz: PH * K, dir: 180, str: 13, gon: 1.5, goff: 18.5, gph: 10, gdm: 0.12, gwn: 3 });
both((x, z) => { for (const dx of [-3.2, 3.2]) { box(x + dx, z, 0.25, 0.25, 2.6, '#c8343a', { col: 0 }); deco('box', x + dx, z, 0.3, 0.3, 0.3, 2.3, '#f2f2f2'); } }, 28, 24);   // red warning posts at the lane edges
both((x, z) => { for (const dx of [-3.2, 3.2]) { box(x + dx, z, 0.25, 0.25, 2.6, '#c8343a', { col: 0 }); deco('box', x + dx, z, 0.3, 0.3, 0.3, 2.3, '#f2f2f2'); } }, 28, 40);
// hot springs (heal 10 HP/s while standing in the steam) — far corners, a detour off the main routes
both((x, z) => obj({ t: 'hz', x: X(x), z: Z(z), sx: 5.5, sz: 4.5, k: 'spring', v: -10, on: 0, off: 0, ph: 0 }), 20, 58);
both((x, z) => kit('lake/lake_rock', x, z, 0.8, 1.2), 23.5, 60);
// lights round the lake (look)
for (const [x, z] of [[CX - 18, CZ], [CX + 18, CZ], [CX, CZ - 13], [CX, CZ + 13]]) obj({ t: 'light', x: X(x), z: Z(z), y: 2.4, c: '#bfe6ff', int: 1.8, dist: 16 });

M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/frostfang.json', JSON.stringify(MD.pack(M)));
console.log('frostfang written • objs', M.objs.length, 'walls', M.walls.length, '•', W, '×', H);
