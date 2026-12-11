// Highkeep (id hex-keep, round 3 2026-12-11, plan designs/tdm-maps-v3/highkeep.png, user-approved plan). The ONLY TDM map with a second floor.
// 170×120 m castle town. Second floor (+6.5) only where it makes sense (~30 %): north/south town-wall walks, stone bridges from the walls
// to the keep, the keep gallery around an open atrium, and two corner towers (+10). Ground: keep great hall (big health under the atrium,
// columns, 4 doors), market square (+1.2, stalls), well yard (−1.5), houses with balconies (+3.5). Point symmetric.
// Run: node tools/map-hex-keep.mjs → export: node tools/headless.js --url "mapbuild.html?export=hex-keep" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 170, H = 120, CX = 85, CZ = 60, UP = 6.5, TW = 10;
const K = [64, 40, 106, 80], AT = [79, 54, 91, 66];   // keep, atrium hole
const WELL = [30, 62, 42, 74], WD = -1.5;
const A = mk({ id: 'hex-keep', name: 'Highkeep (ป้อมกลางเมือง)', W, H, S: 1.6, KS: 1.3, dress: 1, win: '#2a2e3c', sky: 'day', surf: 5,
  desc: 'เมืองปราสาท 170×120 ม. แผนที่เดียวที่มีชั้น 2: ทางเดินบนกำแพงเมืองเหนือ/ใต้ + สะพานหินเข้าป้อม + ระเบียงรอบช่องโล่งในป้อม + หอ 2 มุม • ชั้นล่าง: ห้องโถงใหญ่ (เลือดใหญ่ใต้ช่องโล่ง) ลานตลาด ลานบ่อน้ำ บ้านมีระเบียง',
  fog: ['#aeb6c4', 140, 500] });
const M = A.M; M.style = 'stone-tint';   // stone texture in this map's own colours (castle-stone made every map beige)
const nz = (x, z) => Math.sin(x * 0.19 + 1.3) + Math.sin(z * 0.23 + x * 0.07);   // ground patches

const inWell = (x, z) => (x > WELL[0] && x < WELL[2] && z > WELL[1] && z < WELL[3]) || (x > W - WELL[2] && x < W - WELL[0] && z > H - WELL[3] && z < H - WELL[1]);
A.terrain((x, z) => inWell(x, z) ? WD : 0);
A.paint((x, z) => (x > K[0] && x < K[2] && z > K[1] && z < K[3]) ? 7 : Math.abs(z - CZ) < 4 ? 5 : Math.min(x, z, W - x, H - z) < 14 ? (nz(x, z) > 0 ? 0 : 1) : nz(x, z) > 1.2 ? 1 : 5);
const ST = '#8a8d96', ST2 = '#747782', WALK = '#a3a6ae', LOWC = '#6a5e58', WOOD = '#6a4a34';
// ---- keep upper gallery (+6.5) with the atrium hole, hall columns, big health under the atrium
A.slab(K[0] + 0.8, K[1] + 0.8, K[2] - 0.8, K[3] - 0.8, UP, { holes: [AT], c: '#8f939c', pil: 0 });
for (const [x, z] of [[73, 49], [97, 49], [73, 71], [97, 71]]) A.cyl(x, z, 1.6, UP - 0.5, ST2);
A.hp(CX, CZ, 0, 1); A.light(CX, CZ, 5, '#ffcf90', 1.5, 26);
sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z);
  const bx = (x, z, sx, sz, sy, c, y = 0) => { const [a, b] = P(x, z); A.box(a, b, sx, sz, sy, c, { y }); };
  const kit = (id, x, z, o = {}) => { const [a, b] = P(x, z); A.kit(id, a, b, Object.assign({}, o, { rot: (o.rot || 0) + k * Math.PI })); };
  const col = k ? 'slate' : 'red';
  const slabR = (x0, z0, x1, z1, top, o) => { const a = P(x0, z0), b = P(x1, z1); return A.slab(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), top, o); };
  // wall pieces along x (z fixed) / along z (x fixed) with gaps
  const wx = (z, x0, x1, gaps, h, y, th = 1.6) => { let s = x0; for (const [g0, g1] of [...gaps, [x1, x1]]) { if (g0 - s > 0.5) bx((s + g0) / 2, z, g0 - s, th, h, ST, y); s = g1; } };
  const wz = (x, z0, z1, gaps, h, y, th = 1.6) => { let s = z0; for (const [g0, g1] of [...gaps, [z1, z1]]) { if (g0 - s > 0.5) bx(x, (s + g0) / 2, th, g0 - s, h, ST, y); s = g1; } };
  // ---- keep shell: north + west walls (rotated = south + east); ground doors, crenels on top
  wx(K[1], K[0], K[2], [[81, 89]], UP, 0); wz(K[0], K[1], K[3], [[56, 64]], UP, 0);
  wx(K[1], K[0], K[2], [[74, 78], [82, 88], [92, 96]], 1.2, UP); wz(K[0], K[1], K[3], [[50, 54], [66, 70]], 1.2, UP);
  // corner tower (+10 perch) at the keep NW corner (rotated = SE), reached by a jump pad on the gallery
  { const [a, b] = P(68, 44); A.cyl(a, b, 8, TW, ST2); A.floor(a, b, 7.6, 7.6, TW, TW, WALK, { th: 0.5 }); A.obj({ t: 'cone', x: a, z: b, sx: 9, sz: 9, sy: 5, y: TW + 3.2, c: k ? '#4c6a9a' : '#9a4c4c', col: 0 });
    for (const [dx, dz] of [[-3.6, 0], [3.6, 0], [0, -3.6], [0, 3.6]]) A.cyl(a + dx, b + dz, 0.6, 3.2, ST2, { y: TW }); }
  { const [a, b] = P(74.5, 46.5); A.pad(a, b, 5.5, UP); }
  { const [a, b] = P(68, 44); A.hp(a, b, TW); }
  // atrium stair (ground → gallery) along the atrium's north edge, rising west
  A.stair(...P(91, 55.3), ...P(78.8, 55.3), 2.6, 0, UP);
  A.parapet(...P(79, 66.2), ...P(91, 66.2), UP, { seg: 4, gap: 3, h: 1.0 });
  // gallery cover
  bx(71, 53, 1.2, 6, 1.2, LOWC, UP); bx(79, 43, 6, 1.2, 1.2, LOWC, UP);
  // hall cover (ground)
  bx(74.5, 59, 5, 1.2, 1.2, LOWC); kit('town/barrels', 76, 74);
  // ---- north town wall: outer wall (blocks the outside) + wall-walk body (+6.5) z 7..13
  bx(85, 3.5, 170, 7, 9, ST2);
  bx(85, 10, 162, 6, UP, ST);
  A.parapet(...P(6, 7.4), ...P(164, 7.4), UP, { seg: 6, gap: 2.5, h: 1.3 });
  for (const x of [30, 70, 118]) bx(x, 12.6, 5, 0.8, 1.1, LOWC, UP);   // short inner parapets (rest = open edge, drop anywhere)
  A.stair(...P(18, 26), ...P(18, 13.2), 4, 0, UP, ST2); A.stair(...P(64, 26), ...P(64, 13.2), 4, 0, UP, ST2);
  { const [a, b] = P(50, 10); A.hp(a, b, UP); }
  // stone bridge wall-walk → keep gallery (+6.5) over the north street, x 82..88
  slabR(82, 13, 88, 40.8, UP, { c: '#8f939c', th: 0.7 });
  A.parapet(...P(81.8, 14), ...P(81.8, 40), UP, { seg: 6, gap: 2.5, h: 1.1 }); A.parapet(...P(88.2, 14), ...P(88.2, 40), UP, { seg: 6, gap: 2.5, h: 1.1 });
  for (const z of [22, 32]) { const [a, b] = P(85, z); A.box(a, b, 5.6, 1.4, UP - 0.7, ST2, { y: 0 }); }   // arches under the bridge (cover below)
  // ---- spawn yard (+0.6) + shield wall
  bx(12, 60, 16, 28, 0.6, ST, 0); bx(23, 60, 1.6, 20, 3.4, ST2);
  // ---- houses with balconies (+3.5)
  kit('town/big_' + col, 34, 17.5); bx(34, 27, 16, 4, 3.5, WOOD); A.stair(...P(44.5, 32), ...P(44.5, 27.2), 3, 0, 3.5, ST2);
  { const [a, b] = P(34, 28.8); A.box(a, b, 16, 0.4, 1.0, LOWC, { y: 3.5 }); }
  kit('town/timber_' + col, 53.5, 17); bx(53.5, 25, 13, 4, 3.5, WOOD); A.stair(...P(58, 31), ...P(58, 25.2), 3, 0, 3.5, ST2);
  kit('town/row_' + col, 32, 91); bx(32, 82, 18, 4, 3.5, WOOD); A.stair(...P(42.5, 77), ...P(42.5, 81.8), 3, 0, 3.5, ST2);
  { const [a, b] = P(32, 80.2); A.box(a, b, 18, 0.4, 1.0, LOWC, { y: 3.5 }); }
  kit('town/towerh_' + col, 52, 98.5);
  // ---- market square (+1.2) with stalls
  bx(39, 43, 22, 14, 1.2, '#a89c84'); A.stair(...P(39, 52.4), ...P(39, 50.2), 6, 0, 1.2, ST2);
  kit('town/stall_red', 34, 40, { y: 1.2 }); kit('town/stall_blue', 44, 46, { y: 1.2, rot: Math.PI }); bx(34, 46.5, 1.2, 3, 1.2, LOWC, 1.2);
  // ---- well yard (−1.5) with a well + steps
  kit('town/well', 36, 68, { y: 0 });
  A.stair(...P(27.5, 68), ...P(31, 68), 4, 0, WD, ST2, { block: false }); A.stair(...P(44.5, 68), ...P(41, 68), 4, 0, WD, ST2, { block: false });
  // ---- street cover
  bx(55, 34, 1.6, 8, 3.2, ST2); bx(49, 63, 1.2, 10, 1.2, LOWC); kit('town/cart_hay', 58, 52, { rot: 0.4 }); kit('ptree/tree_a', 52, 76, { s: 1 });
  kit('town/lamp_post', 26, 34); kit('town/lamp_post', 60, 86); kit('town/barrels', 46, 104);
  // ---- health (ground)
  { const [a, b] = P(39, 33); A.hp(a, b, 0); } { const [a, b] = P(36, 104); A.hp(a, b, 0); }
  { const [a, b] = P(40, 60); A.light(a, b, 4.5, '#ffcf8a', 1.0, 20); }
  A.spawns(k, [[8, 52], [8, 68], [14, 60], [6, 46], [6, 74]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
});
for (const [x, z] of [[30, 60], [140, 60], [100, 28], [70, 92], [40, 100], [130, 20]]) A.obj({ t: 'spawn', x, z, rot: 0 });
for (const [x, z, sx, sz] of [[1, H / 2, 1.4, H], [W - 1, H / 2, 1.4, H]]) A.box(x, z, sx, sz, 40, '#ff5a5a', { vis: 0 });
A.ceil(0, 0, W, H, 24, 999);
// castle-town fill: carts, barrels, market crates, low yard walls, a few trees (every ~13 m, keeps the keep and walls clear)
const PL = (x, z, r, f) => {
  const k = r(), rot = r() * 6.28 + f * Math.PI;
  if (k < 0.2) A.kit('ptree/tree_' + 'ab'[Math.floor(r() * 2)], x, z, { rot, s: 0.9 });
  else if (k < 0.4) A.kit('town/barrels', x, z, { rot, s: 0.75 });
  else if (k < 0.6) A.box(x, z, 5, 1.2, 1.3, '#6f727c', { rot });
  else if (k < 0.68) A.kit('town/cart_hay', x, z, { rot, s: 1.0 });
  else if (k < 0.8) A.kit('hogsmeade/hog_stall_' + [0, 2, 3][Math.floor(r() * 3)], x, z, { rot, s: 1.0 });
  else A.kit('town/barrels', x, z, { rot, s: 1.1 });
};
A.fill(11, 4.5, (x, z) => Math.min(x, z, W - x, H - z) > 6 && !(x > K[0] - 4 && x < K[2] + 4 && z > K[1] - 4 && z < K[3] + 4), PL);
A.fillTops(PL);
for (const [x, z] of [[30, 30], [140, 90]]) A.light(x, z, 5, '#ffcf9a', 0.9, 26);
console.log(A.save());
