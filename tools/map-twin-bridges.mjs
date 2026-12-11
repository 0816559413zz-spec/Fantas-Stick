// Twin Bridges (round 3 2026-12-11, plan designs/tdm-maps-v3/twin-bridges.png, user-approved plan).
// One floor, 150×100 m. A river runs north–south through the middle: cross on the north bridge, the south bridge
// (low parapets = shoot over) or the shallow ford in the centre (slow water, big health on a rock island).
// Banks: riverside market (stalls = low cover), quay +1.2, houses with balconies (+3.5) facing the river.
// Point symmetric (rotate 180° about the centre). Plan x → map x, plan y → map z.
// Run: node tools/map-twin-bridges.mjs → export: node tools/headless.js --url "mapbuild.html?export=twin-bridges" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 150, H = 100, CX = 75, CZ = 50, R0 = 67, R1 = 83, RD = -2.2, FD = -0.8;   // river x range, river bed, ford bed
const A = mk({ id: 'twin-bridges', name: 'Twin Bridges (หุบสองสะพาน)', W, H, S: 1.25, KS: 1.15, dress: 1, win: '#2a3040', sky: 'day', surf: 0,
  desc: 'ชั้นเดียว 150×100 ม. • แม่น้ำกลาง ข้ามได้ 3 ทาง: สะพานเหนือ, สะพานใต้ (ราวเตี้ย), ทางน้ำตื้นกลาง (ช้า มีเลือดใหญ่บนเกาะหิน) • ฝั่งเมือง: ตลาดริมน้ำ ท่าน้ำ +1.2 บ้านมีระเบียง 3.5 ม.',
  fog: ['#f0dcc0', 140, 520] });
const M = A.M; M.style = 'stone-tint';   // stone texture in this map's own colours (castle-stone made every map beige)
const nz = (x, z) => Math.sin(x * 0.19 + 1.3) + Math.sin(z * 0.23 + x * 0.07);   // ground patches

const inR = (x, z) => x > R0 && x < R1;
const inFord = (x, z) => inR(x, z) && z > 43 && z < 57;
A.terrain((x, z) => {
  if (inR(x, z)) return inFord(x, z) ? FD : RD;
  const e = Math.min(x, z, W - x, H - z);
  return e < 4 ? (4 - e) * 0.6 : 0;
});
A.paint((x, z) => inR(x, z) ? 13 : Math.min(x, z, W - x, H - z) < 4 ? 1 : Math.abs(x - R0) < 6 || Math.abs(x - R1) < 6 ? 5 : nz(x, z) > 0.8 ? 1 : nz(x, z) < -1.4 ? 3 : 0);   // 13 = shallow water (slow)
A.obj({ t: 'water', x: CX, z: CZ, sx: R1 - R0, sz: H, y: RD + 1.6, k: 'clear' });
const ST = '#8d8880', ST2 = '#8e877e', DK = '#6a5f58', LOWC = '#8a5a3c', WOOD = '#7a4a2a';   // grey river stone + dark autumn wood
sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z);
  const bx = (x, z, sx, sz, sy, c, y = 0) => { const [a, b] = P(x, z); A.box(a, b, sx, sz, sy, c, { y }); };
  const kit = (id, x, z, o = {}) => { const [a, b] = P(x, z); A.kit(id, a, b, Object.assign({}, o, { rot: (o.rot || 0) + k * Math.PI })); };
  // ---- river banks: stone edge on this (west) bank, gaps at the ford
  { const [a, b] = P(R0 - 0.5, 21); A.box(a, b, 1, 42, -RD + 0.3, DK, { y: RD }); }
  { const [a, b] = P(R0 - 0.5, 78.5); A.box(a, b, 1, 43, -RD + 0.3, DK, { y: RD }); }
  // ---- north bridge (rotated copy = south bridge): deck at 0 over the river, low parapets
  { const [a, b] = P(CX, 18); A.floor(a, b, R1 - R0 + 8, 8, 0, 0, '#a08a62', { th: 0.7 }); }
  for (const z of [13.9, 22.1]) { const [a, b] = P(CX, z); A.box(a, b, R1 - R0 + 6, 0.6, 1.1, ST2, { y: -RD }); }
  for (const x of [R0 + 3, CX, R1 - 3]) { const [a, b] = P(x, 18); A.box(a, b, 1.6, 7, -RD - 0.6, DK, { y: 0 }); }   // piers
  { const [a, b] = P(CX, 15); A.obj({ t: 'cone', x: a, z: b, sx: 1.6, sz: 1.6, sy: 6, y: -RD + 1.1, c: k ? '#6d8fc9' : '#c96d6d', col: 1 }); }
  // ---- spawn yard + shield wall
  bx(10, 50, 14, 20, 0.6, ST, 0); bx(21, 50, 1.6, 16, 3.4, DK);
  // ---- houses: north row (house + balcony facing south), mill, riverside shop with an east balcony, south house
  kit('town/timber_' + (k ? 'slate' : 'red'), 34, 12, { rot: 0 });
  bx(34, 21.5, 15, 3, 3.5, WOOD); A.stair(...P(44, 26), ...P(44, 21.2), 3, 0, 3.5, ST2);
  { const [a, b] = P(34, 20.2); A.box(a, b, 15, 0.4, 1.0, LOWC, { y: 3.5 }); }
  kit('town/cottage_' + (k ? 'slate' : 'red'), 51, 12, { rot: 0 });
  kit('town/shop_' + (k ? 'slate' : 'red'), 46, 67, { rot: Math.PI / 2 });
  bx(55, 67, 3, 13, 3.5, WOOD); A.stair(...P(55, 78), ...P(55, 73.7), 3, 0, 3.5, ST2);
  { const [a, b] = P(56.3, 67); A.box(a, b, 0.4, 13, 1.0, LOWC, { y: 3.5 }); }
  kit('town/big_' + (k ? 'slate' : 'red'), 31, 85, { rot: Math.PI });
  // ---- riverside market (stalls + low walls) between spawn and the quay
  bx(33.5, 41, 7, 1.2, 1.2, LOWC); bx(33.5, 59, 7, 1.2, 1.2, LOWC); bx(42, 50, 1.2, 8, 1.2, LOWC);
  kit('town/stall_red', 30, 45, { rot: 0 }); kit('town/stall_blue', 30, 55, { rot: Math.PI }); kit('town/cart_goods', 47, 40, { rot: 0.3 }); kit('town/barrels', 47, 59);
  // ---- quay (+1.2) along the bank with low cover on its water edge
  bx(62.5, 45, 9, 26, 1.2, ST); A.stair(...P(56, 39), ...P(58.2, 39), 4, 0, 1.2, ST2); A.stair(...P(56, 52), ...P(58.2, 52), 4, 0, 1.2, ST2);
  bx(66, 37, 1.2, 6, 1.2, LOWC, 1.2); bx(66, 51, 1.2, 6, 1.2, LOWC, 1.2);
  A.stair(...P(67.2, 46), ...P(67.2 + 3, 46), 3, 1.2, FD + 0.05, ST2, { block: false });   // steps down into the ford
  // ---- side lanes: trees, lamps, barrels
  kit('ptree/tree_a', 18, 28, { s: 1.1 }); kit('ptree/tree_b', 22, 74, { s: 1.1 }); kit('town/lamp_post', 52, 30); kit('town/lamp_post', 40, 76);
  kit('town/barrels', 52, 24); kit('town/well', 24, 33);
  { const [a, b] = P(24, 38); A.pad(a, b, 7.5, 0); }
  // ---- health
  { const [a, b] = P(34, 30); A.hp(a, b, 0); } { const [a, b] = P(54, 88); A.hp(a, b, 0); }
  { const [a, b] = P(40, 50); A.light(a, b, 4, '#ffcf8a', 1.0, 20); }
  A.spawns(k, [[8, 44], [8, 56], [12, 50], [6, 40], [6, 60]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
});
// ford island (rock, +0.4 over the water) with the big health + two stepping rocks
A.box(CX, CZ, 8, 8, -FD + 0.5, '#7a756b', { y: 0 }); A.hp(CX, CZ, -FD + 0.5, 1);
A.cyl(69.5, 48, 2.4, -FD + 0.3, '#7a756b'); A.cyl(80.5, 52, 2.4, -FD + 0.3, '#7a756b');
A.light(CX, CZ, 4, '#bfe6ff', 1.2, 22);
for (const [x, z] of [[30, 50], [120, 50], [75, 30], [75, 70], [40, 90], [110, 10]]) A.obj({ t: 'spawn', x, z, rot: 0 });
for (const [x, z, sx, sz] of [[W / 2, 1, W, 1.4], [W / 2, H - 1, W, 1.4], [1, H / 2, 1.4, H], [W - 1, H / 2, 1.4, H]]) A.box(x, z, sx, sz, 40, '#ff5a5a', { vis: 0 });
A.ceil(0, 0, W, H, 22, 999);
// autumn fill: orange/red trees, hay, carts, stacked logs (every ~13 m, keeps the river and quays clear)
const PL = (x, z, r, f) => {
  const k = r(), rot = r() * 6.28 + f * Math.PI;
  if (k < 0.38) A.kit('gorge/autumn_' + 'ab'[Math.floor(r() * 2)], x, z, { rot, s: 0.9 + r() * 0.3 });
  else if (k < 0.55) A.kit('town/hay_bales', x, z, { rot, s: 1.1 });
  else if (k < 0.68) A.kit('gorge/log_' + 'abc'[Math.floor(r() * 3)], x, z, { rot, s: 1.2 });
  else if (k < 0.82) A.box(x, z, 5, 1.2, 1.3, '#7d6f62', { rot });
  else if (k < 0.9) A.kit('town/cart_hay', x, z, { rot, s: 1.1 });
  else A.kit('hogsmeade/hog_stall_' + [0, 2][Math.floor(r() * 2)], x, z, { rot, s: 1.0 });
};
A.fill(11, 4.5, (x, z) => Math.min(x, z, W - x, H - z) > 6 && !(x > R0 - 7 && x < R1 + 7), PL);
A.fillTops(PL);
for (const [x, z] of [[40, 30], [110, 70]]) A.light(x, z, 5, '#ffd6a0', 0.9, 28);
console.log(A.save());
