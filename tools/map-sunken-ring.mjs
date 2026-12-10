// Sunken Temple (id sunken-ring, round 2 2026-12-10, notes/TDM-MAP-RESEARCH.md): two full floors.
// Surface = temple ruins on a stone deck (0 m) over a full catacomb level (−6 m) that covers the middle 160×130 m.
// 5 sinkholes (centre one holds the obelisk landmark + big health) give cross-floor sightlines; 4 stairwells + 4 tunnel mouths + drop holes link floors.
// Team temple roofs (+6.5) overlook the centre sinkhole (counter perches). North/south colonnade walks (+6.5) = long lanes.
// Run: node tools/map-sunken-ring.mjs → export: node tools/headless.js --url "mapbuild.html?export=sunken-ring" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 260, H = 180, CX = 130, CZ = 90, LO = -6, UP = 6.5;
const A = mk({ id: 'sunken-ring', name: 'Sunken Temple (วิหารจม)', W, H, sky: 'sunset', surf: 8,
  desc: 'วิหารทะเลทราย 2 ชั้นเต็ม: ซากวิหารบนดิน + สุสานใต้ดินทั้งแผ่น หลุมยุบ 5 จุดมองทะลุชั้น • ตรงกลาง = เสาหินใหญ่ + เลือดใหญ่ใต้ดิน • หลังคาวิหารทีม +6.5 คุมกลาง',
  fog: ['#e9c79a', 140, 520] });
const M = A.M; M.style = 'castle-stone';
// catacomb box (under the stone deck)
const R = [50, 25, 210, 155];
const inR = (x, z, m = 0) => x > R[0] + m && x < R[2] - m && z > R[1] + m && z < R[3] - m;
const rel = (x, z, abs) => abs - (inR(x, z) ? LO : 0);   // object y = lift above the terrain under it
// holes in the deck: [x0,z0,x1,z1]
const SINK_C = [112, 76, 148, 104];
const holes = [SINK_C];
sym2(W, H, T => {
  const r = (x0, z0, x1, z1) => { const [a, b] = T(x0, z0), [c, d] = T(x1, z1); return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]; };
  holes.push(r(64, 42, 82, 56));      // side sinkhole NW
  holes.push(r(64, 124, 82, 138));    // side sinkhole SW
  holes.push(r(50, 54, 66, 62));      // tunnel mouth (stairs from the team side)
  holes.push(r(50, 118, 66, 126));
  holes.push(r(104, 36, 120, 42));    // stairwell N
  holes.push(r(100, 140, 106, 146));  // drop hole S
  holes.push(r(150, 60, 156, 66));    // drop hole near centre
});
// terrain: catacomb floor −6 inside R, desert dunes outside the play edge, flat 0 elsewhere
A.terrain((x, z) => {
  if (inR(x, z)) return LO;
  const e = Math.min(x, z, W - x, H - z);
  if (e < 8) return 0.6 * (8 - e) + 1.2 * Math.sin(x * 0.11) * Math.sin(z * 0.13) * (8 - e) / 8;
  return 0;
});
A.paint((x, z) => inR(x, z) ? 7 : (Math.abs(z - CZ) < 4 && (x < R[0] || x > R[2])) ? 6 : 8);
// catacomb outline walls (hide the terrain cliff)
A.box(130, R[1] + 0.4, 160, 0.8, 6, '#6e5a48', { y: 0 });
A.box(130, R[3] - 0.4, 160, 0.8, 6, '#6e5a48', { y: 0 });
A.box(R[0] + 0.4, 90, 0.8, 130, 6, '#6e5a48', { y: 0 });
A.box(R[2] - 0.4, 90, 0.8, 130, 6, '#6e5a48', { y: 0 });
// the stone deck = surface over the catacombs (pillars below on a 16 m grid, kept out of sinkholes/lanes)
A.slab(R[0], R[1], R[2], R[3], 0, { holes, terr: LO, c: '#c9b089', pil: 16, pd: 1.6, pc: '#7a6550',
  noPil: (x, z) => holes.some(h => x > h[0] - 3 && x < h[2] + 3 && z > h[1] - 3 && z < h[3] + 3) });
// connectors down: stairs inside sinkholes + tunnel mouths + stairwell
sym2(W, H, (T, k) => {
  const st = (xa, za, xb, zb, w, ya, yb) => { const [a, b] = T(xa, za), [c, d] = T(xb, zb); A.stair(a, b, c, d, w, ya, yb, '#b49a76', { terr: LO, base: LO }); };
  st(113.5, 104, 113.5, 83, 3, 0, LO + 0.05);   // centre sinkhole west stair (on its edge)
  st(64, 54.3, 80, 54.3, 3.4, 0, LO + 0.05);        // side sinkhole NW
  st(64, 136.3, 80, 136.3, 3.4, 0, LO + 0.05);      // side sinkhole SW
  st(50.5, 58, 65.5, 58, 7, 0, LO + 0.05);      // tunnel mouth W1 (from the team side)
  st(50.5, 122, 65.5, 122, 7, 0, LO + 0.05);    // tunnel mouth W2
  st(104.5, 39, 119.5, 39, 5, 0, LO + 0.05);    // stairwell N
});
// catacomb crypt walls: three halls (north crypt / centre hall / south crypt) with wide doorways
for (const zw of [56, 124]) for (const [x0, x1] of [[50, 66], [76, 98], [108, 124], [136, 152], [162, 184], [194, 210]]) {
  if (x0 === 50 || x0 === 194) continue;   // tunnel mouths come down here
  A.box((x0 + x1) / 2, zw, x1 - x0, 1.2, 5.3, '#6b5644', { y: LO });
}
// crypt tombs (low cover in the catacombs)
sym2(W, H, T => { for (const [x, z, sx, sz] of [[90, 36, 6, 2.4], [130, 40, 2.4, 7], [170, 34, 6, 2.4], [95, 70, 2.4, 6], [100, 112, 7, 2.4], [160, 70, 7, 2.4]]) { const [a, b] = T(x, z); A.box(a, b, sx, sz, 1.2, '#5e4b3c', { y: LO }); } });
// centre: obelisk landmark rising out of the sinkhole + big health at its foot
A.box(CX, CZ, 4, 4, 1.4, '#8c7458', { y: LO });
A.obj({ t: 'cone', x: CX, z: CZ, sx: 3.2, sz: 3.2, sy: 38, y: LO + 1.4, c: '#d8c39a', col: 1 });
A.hp(CX + 6, CZ, 0, 1);
A.light(CX, CZ, 4, '#ffb070', 1.6, 26);
// surface: team temples with a +6.5 roof (counter perches overlooking the centre sinkhole), stairs up the back
sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z), bx = (x, z, sx, sz, sy, c, y = 0) => { const [a, b] = P(x, z); A.box(a, b, sx, sz, sy, c, { y: rel(a, b, y) }); };
  // temple: 4 corner piers + roof slab (walk under = shaded ground)
  for (const [x, z] of [[84, 80], [100, 80], [84, 100], [100, 100]]) bx(x, z, 2.2, 2.2, UP - 0.5, '#bfa47c');
  { const [a, b] = P(92, 90); A.floor(a, b, 20, 24, UP, UP, '#d2b98e', { th: 0.5 }); A.ceil(a - 10, b - 12, a + 10, b + 12, UP - LO - 0.7, -LO + 3.5); }
  A.parapet(...P(102, 78.5), ...P(102, 101.5), UP, { seg: 6, gap: 3, terr: LO });
  A.stair(...P(77, 104), ...P(77, 86), 4, 0, UP, null, { terr: LO, base: 0 });
  // colonnade walk (+6.5) along the north edge: long lane with arches (gaps) + stairs at both ends + one drop in the middle
  { const [a, b] = P(130, 14); A.floor(a, b, 120, 5, UP, UP, '#d6be93', { th: 0.6 }); }
  for (let x = 74; x <= 186; x += 14) bx(x, 14, 1.6, 1.6, UP - 0.6, '#c6ab80');
  A.parapet(...P(70, 11.6), ...P(190, 11.6), UP, { seg: 10, gap: 4 });
  A.stair(...P(56, 18), ...P(70, 18), 4, 0, UP);
  // surface ruins: broken walls + columns + tents as cover (stay out of sinkholes)
  for (const [x, z, sx, sz, sy] of [[40, 40, 10, 1.4, 3.2], [36, 70, 1.4, 12, 2.4], [96, 50, 1.4, 10, 2.6], [120, 30, 10, 1.4, 1.2], [140, 56, 12, 1.4, 2.8], [96, 122, 12, 1.4, 1.2], [160, 112, 1.4, 10, 2.4], [56, 100, 1.4, 8, 1.2], [26, 150, 12, 1.4, 3]]) bx(x, z, sx, sz, sy, '#b39a76');
  for (const [x, z, id] of [[44, 54, 'ruins/ruins_column_0'], [58, 32, 'ruins/ruins_column_5'], [88, 60, 'ruins/ruins_fallen_0'], [124, 64, 'ruins/ruins_statue'], [30, 110, 'ruins/ruins_tent_0'], [24, 128, 'ruins/ruins_tent_1'], [70, 150, 'ruins/ruins_rubble'], [114, 150, 'ruins/ruins_obelisk_2'], [148, 30, 'ruins/ruins_brazier_0'], [40, 160, 'ruins/ruins_column_9'], [16, 30, 'ruins/ruins_obelisk_0']]) { const [a, b] = P(x, z); A.kit(id, a, b, { rot: k * Math.PI + (x % 7) * 0.4, y: rel(a, b, 0), s: 1.6 }); }
  // surface mass: ruined halls (2 walls + broken back = 3 entrances), column rows along the centre approach
  for (const [x, z] of [[108, 52], [150, 132]]) {
    bx(x - 7, z, 1.4, 12, 4.6, '#b8a07a'); bx(x + 7, z, 1.4, 12, 3.4, '#b8a07a'); bx(x - 3.5, z - 6, 7, 1.4, 4.6, '#b8a07a');
  }
  for (let x = 58; x <= 102; x += 11) { bx(x, 72, 1.5, 1.5, 5.2 - (x % 3), '#d1bb92'); bx(x, 108, 1.5, 1.5, 4.4 + (x % 2), '#d1bb92'); }
  bx(40, 90, 3, 14, 3.2, '#b49b74'); bx(150, 90, 1.4, 10, 2.2, '#b49b74');
  // health: catacomb crypts + surface edge + exposed colonnade
  { const [a, b] = P(92, 40); A.hp(a, b, 0); }   // catacomb (lift above its floor)
  { const [a, b] = P(30, 90); A.hp(a, b, 0); }
  { const [a, b] = P(130, 14); A.hp(a, b, UP); }
  // catacomb lights (warm braziers in the dark)
  { const [a, b] = P(80, 40); A.light(a, b, 3.5, '#ff9a50', 1.3, 20); }
  { const [a, b] = P(90, 120); A.light(a, b, 3.5, '#ff9a50', 1.3, 20); }
  { const [a, b] = P(170, 50); A.light(a, b, 3.5, '#ffb070', 1.1, 20); }
  { const [a, b] = P(92, 90); A.light(a, b, UP - 1.2 - LO, '#ffd29a', 0.9, 14); }
  // jump pad: from the catacomb centre hall up through the side sinkhole to the deck
  { const [a, b] = P(73, 49); A.pad(a, b, 8.5, 0); }
  // spawns: team side (surface, x < 45), three clusters near two tunnel mouths and the colonnade stair
  A.spawns(k, [[18, 52], [22, 90], [18, 128], [36, 60], [36, 120]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
});
// FFA spawns spread on both floors
for (const [x, z] of [[30, 30], [230, 150], [130, 40], [130, 140], [80, 90], [180, 90], [200, 30], [60, 150]]) A.obj({ t: 'spawn', x, z, rot: 0 });
// containment: invisible boundary + ceiling over the whole map
for (const [x, z, sx, sz] of [[W / 2, 2, W, 1.4], [W / 2, H - 2, W, 1.4], [2, H / 2, 1.4, H], [W - 2, H / 2, 1.4, H]]) A.box(x, z, sx, sz, 40, '#ff5a5a', { vis: 0 });
A.ceil(0, 0, W, H, 22, 999);
console.log(A.save());
