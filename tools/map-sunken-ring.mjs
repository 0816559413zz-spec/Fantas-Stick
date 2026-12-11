// Sunken Temple (id sunken-ring, round 3 2026-12-11, plan designs/tdm-maps-v3/sunken-temple.png, user-approved plan).
// One floor, 150×100 m. Heights only −3 (centre sunken court) / 0 / +1.2 / +2.4 (colonnade walks) / +3.5 (ruin balconies).
// Centre = sunken court with the obelisk landmark + big health (dropping in = exposed from every rim).
// North (rotated: south) = raised colonnade walk with a pillar row; ruined houses with balconies; low cover every 10–15 m.
// Point symmetric (rotate 180° about the centre). Plan x → map x, plan y → map z.
// Run: node tools/map-sunken-ring.mjs → export: node tools/headless.js --url "mapbuild.html?export=sunken-ring" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 150, H = 100, CX = 75, CZ = 50, PIT = -3;
const A = mk({ id: 'sunken-ring', name: 'Sunken Temple (ซากวิหาร)', W, H, S: 1.25, KS: 1.15, dress: 1, win: '#1e2a22', sky: 'day', surf: 0,
  desc: 'ซากวิหารชั้นเดียว 150×100 ม. • กลาง = ลานจม −3 ม. มีเสาโอเบลิสก์ + เลือดใหญ่ (ลงไปเก็บต้องโดนยิงจากขอบ) • เหนือ/ใต้ = ทางเดินเสาเรียงยกสูง 2.4 ม. • ซากบ้านมีระเบียง 3.5 ม. • ที่กำบังทุก 10-15 ม.',
  fog: ['#9fb89c', 120, 430] });
const M = A.M; M.style = 'stone-tint'; M.look = 'gorge';   // stone texture in this map's own colours + misty forest look
const nz = (x, z) => Math.sin(x * 0.19 + 1.3) + Math.sin(z * 0.23 + x * 0.07);   // ground patches

const ST = '#7c8874', ST2 = '#7b876f', DK = '#56604f', LOWC = '#6c7662';   // mossy grey-green stone
const PITR = [54, 31, 96, 69];   // pit rim (plan coords)
const inPit = (x, z) => x > PITR[0] && x < PITR[2] && z > PITR[1] && z < PITR[3];
// terrain: sunken court, dunes outside the play edge
A.terrain((x, z) => {
  if (inPit(x, z)) return PIT;
  const e = Math.min(x, z, W - x, H - z);
  return e < 5 ? (5 - e) * 0.9 : 0;
});
A.paint((x, z) => inPit(x, z) ? 5 : Math.min(x, z, W - x, H - z) < 5 ? 1 : Math.abs(z - CZ) < 2.2 && (x < PITR[0] || x > PITR[2]) ? 4 : nz(x, z) > 0.9 ? 1 : nz(x, z) < -1.1 ? 3 : 0);
// pit walls (cover the terrain cliff) with gaps for the stairs
sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z);
  const bx = (x, z, sx, sz, sy, c, y = 0) => { const [a, b] = P(x, z); A.box(a, b, sx, sz, sy, c, { y }); };
  // ---- pit rim walls: west edge (gap z 47..53 for the west stair) + north edge (gap x 72..78 for the north stair). Rotated copy = east + south.
  // retaining walls just OUTSIDE the rim (terrain 0), sunk so their top is flush with the ground (+0.5 lip)
  { const [a, b] = P(PITR[0] - 0.4, (PITR[1] + 47) / 2); A.box(a, b, 0.8, 47 - PITR[1], -PIT + 0.5, DK, { y: PIT }); }
  { const [a, b] = P(PITR[0] - 0.4, (53 + PITR[3]) / 2); A.box(a, b, 0.8, PITR[3] - 53, -PIT + 0.5, DK, { y: PIT }); }
  { const [a, b] = P((PITR[0] + 72) / 2, PITR[1] - 0.4); A.box(a, b, 72 - PITR[0], 0.8, -PIT + 0.5, DK, { y: PIT }); }
  { const [a, b] = P((78 + PITR[2]) / 2, PITR[1] - 0.4); A.box(a, b, PITR[2] - 78, 0.8, -PIT + 0.5, DK, { y: PIT }); }
  // stairs into the pit (west + north on this half)
  A.stair(...P(51, 50), ...P(61, 50), 5, 0, PIT, ST2, { block: false });
  A.stair(...P(75, 28), ...P(75, 37), 5, 0, PIT, ST2, { block: false });
  // pit cover (in the court, y relative to the pit floor)
  bx(65.5, 41, 7, 1.2, 1.2, LOWC, 0); bx(65, 59.5, 1.2, 7, 1.2, LOWC, 0);
  { const [a, b] = P(61, 64); A.kit('ruins/ruins_fallen_0', a, b, { rot: 0.4 + k * Math.PI, s: 1.2 }); }
  // ---- spawn temple steps (+2.4) with a shield wall in front
  bx(10, 50, 14, 20, 2.4, ST, 0);
  A.stair(...P(20.5, 44), ...P(17.2, 44), 5, 0, 2.4, ST2); A.stair(...P(20.5, 56), ...P(17.2, 56), 5, 0, 2.4, ST2);
  bx(22, 50, 1.6, 16, 3.4, DK, 0);
  for (const z of [41, 59]) { const [a, b] = P(5, z); A.kit('ruins/ruins_column_0', a, b, { y: 2.4, s: 1.1 }); }
  // ---- north colonnade walk (+2.4) x 30..70, z 8..15 + pillar row on its south edge
  bx(50, 11.5, 40, 7, 2.4, ST, 0);
  A.stair(...P(26, 11.5), ...P(30.2, 11.5), 4, 0, 2.4, ST2); A.stair(...P(74, 11.5), ...P(69.8, 11.5), 4, 0, 2.4, ST2);
  for (let x = 32; x < 70; x += 6) { const [a, b] = P(x, 18); A.cyl(a, b, 1.4, 5, ST2); }
  for (let x = 34; x < 70; x += 12) { const [a, b] = P(x, 9.2); A.box(a, b, 3, 0.6, 1.1, LOWC, { y: 2.4 }); }   // parapet bits on the walk
  // ---- side cover between the walk and the pit
  bx(31, 26.5, 1.6, 9, 3.2, DK); bx(44, 27, 8, 1.2, 1.2, LOWC); bx(47, 40, 1.2, 8, 1.2, LOWC); bx(47, 62, 1.2, 8, 1.2, LOWC); bx(37, 50, 1.6, 12, 3.2, DK);
  { const [a, b] = P(23, 25); A.box(a, b, 6, 6, 1.2, ST, { y: 0 }); A.pad(a, b, 7.5, 1.2); }   // jump pad on a low block → colonnade
  // ---- south-west ruins: house with a north balcony (+3.5) + broken yard (+1.2)
  bx(35.5, 78, 15, 16, 7, DK); bx(35.5, 68, 15, 4, 3.5, ST2);
  A.stair(...P(46, 74), ...P(46, 69.8), 3, 0, 3.5, ST2);
  { const [a, b] = P(35.5, 66.3); A.box(a, b, 15, 0.5, 1.1, LOWC, { y: 3.5 }); }
  bx(56, 86, 12, 12, 1.2, ST); bx(54, 87, 1.2, 6, 1.3, LOWC, 1.2);
  for (const [x, z, id, s, r] of [[28, 36, 'ruins/ruins_column_5', 1.2, 0], [62, 22, 'ruins/ruins_rubble', 1.4, 0.3], [24, 88, 'ruins/ruins_statue', 1.3, 1.57], [42, 92, 'ruins/ruins_column_9', 1.1, 0], [12, 20, 'ruins/ruins_tent_0', 1, 0.8], [12, 80, 'ruins/ruins_tent_1', 1, 2.2], [66, 76, 'ruins/ruins_brazier_0', 1.2, 0]])
    { const [a, b] = P(x, z); A.kit(id, a, b, { s, rot: r + k * Math.PI }); }
  // health: small on the side lanes
  { const [a, b] = P(44, 33); A.hp(a, b, 0); } { const [a, b] = P(58, 90); A.hp(a, b, 1.2); }
  { const [a, b] = P(40, 50); A.light(a, b, 4, '#ffcf8a', 1.0, 20); }
  A.spawns(k, [[8, 44], [8, 56], [12, 50], [6, 40], [6, 60]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
});
// centre: obelisk + big health in the court
A.kit('ruins/ruins_obelisk_0', CX, CZ, { s: 1.6, y: 2 });
A.cyl(CX, CZ, 6, 2, '#8f7a5c');
A.hp(CX, CZ + 9, 0, 1);
A.light(CX, CZ + 4, 3, '#ffd59a', 1.2, 22);
for (const [x, z] of [[30, 50], [120, 50], [75, 20], [75, 80], [40, 85], [110, 15]]) A.obj({ t: 'spawn', x, z, rot: 0 });
for (const [x, z, sx, sz] of [[W / 2, 1, W, 1.4], [W / 2, H - 1, W, 1.4], [1, H / 2, 1.4, H], [W - 1, H / 2, 1.4, H]]) A.box(x, z, sx, sz, 40, '#ff5a5a', { vis: 0 });
A.ceil(0, 0, W, H, 22, 999);
// jungle fill: trees, boulders, mossy wall stubs, fallen columns (every ~13 m, never in the pit or at the edge)
const PL = (x, z, r, f) => {
  const k = r(), rot = r() * 6.28 + f * Math.PI;
  if (k < 0.32) A.kit('ptree/tree_' + 'abcd'[Math.floor(r() * 4)], x, z, { rot, s: 0.85 + r() * 0.3 });
  else if (k < 0.55) A.kit('gorge/boulder_' + 'abcd'[Math.floor(r() * 4)], x, z, { rot, s: 0.8 + r() * 0.4 });
  else if (k < 0.75) A.box(x, z, 4.5, 1.2, 1.2 + Math.floor(r() * 2) * 1.0, '#6c7662', { rot });
  else if (k < 0.88) A.kit('ruins/ruins_column_' + [0, 5, 9][Math.floor(r() * 3)], x, z, { rot, s: 1.0 });
  else A.kit('ptree/bush_' + 'ab'[Math.floor(r() * 2)], x, z, { rot, s: 1.2 });
};
A.fill(10, 4.2, (x, z) => Math.min(x, z, W - x, H - z) > 6 && !(x > PITR[0] - 3 && x < PITR[2] + 3 && z > PITR[1] - 3 && z < PITR[3] + 3), PL);
A.fillTops(PL);
for (const [x, z] of [[40, 25], [110, 75], [30, 75], [120, 25]]) A.light(x, z, 4, '#e8ffd0', 0.8, 26);
console.log(A.save());
