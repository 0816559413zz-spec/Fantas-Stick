// Lantern Canal (round 3 2026-12-11, plan designs/tdm-maps-v3/lantern-canal.png, user-approved plan).
// One floor, 150×100 m. A canal runs east–west through the middle and splits the town north / south; 3 crossings:
// a small bridge near each team's base + the wide lantern-tower bridge in the centre (big health under the lantern).
// Covered arcade along the canal (safe from balconies, open to the canal), floating market +1.2, shop balconies +3.5.
// Point symmetric (rotate 180° about the centre). Plan x → map x, plan y → map z.
// Run: node tools/map-lantern-canal.mjs → export: node tools/headless.js --url "mapbuild.html?export=lantern-canal" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 150, H = 100, CX = 75, CZ = 50, C0 = 46, C1 = 54, CXA = 24, CXB = 126, CD = -1.6;   // canal z range, x range, bed
const A = mk({ id: 'lantern-canal', name: 'Lantern Canal (คลองโคมไฟ)', W, H, sky: 'sunset', surf: 6,
  desc: 'ชั้นเดียว 150×100 ม. • คลองกลางแบ่งเมืองเหนือ/ใต้ ข้ามได้ 3 สะพาน (สะพานหอโคมกลางมีเลือดใหญ่) • ทางเดินมีหลังคาเลียบคลอง • ตลาดน้ำ +1.2 • ระเบียงร้าน 3.5 ม. • ตกคลอง = เดินช้า',
  fog: ['#e8c9a8', 120, 440] });
const M = A.M; M.style = 'castle-stone';
const inC = (x, z) => z > C0 && z < C1 && x > CXA && x < CXB;
A.terrain((x, z) => inC(x, z) ? CD : 0);
A.paint((x, z) => inC(x, z) ? 13 : 6);
A.obj({ t: 'water', x: CX, z: CZ, sx: CXB - CXA, sz: C1 - C0, y: CD + 1.0, k: 'clear' });
const ST = '#b7aa92', ST2 = '#9d9587', DK = '#6e6472', LOWC = '#8f7a62', WOOD = '#8a6440', ARC = '#a89a86';
sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z);
  const bx = (x, z, sx, sz, sy, c, y = 0) => { const [a, b] = P(x, z); A.box(a, b, sx, sz, sy, c, { y }); };
  const kit = (id, x, z, o = {}) => { const [a, b] = P(x, z); A.kit(id, a, b, Object.assign({}, o, { rot: (o.rot || 0) + k * Math.PI })); };
  const col = k ? 'slate' : 'red';
  // canal edge (north bank on this half; rotated = south bank of the other half) with gaps at the bridges + a ladder stair
  const edge = (x0, x1) => { const [a, b] = P((x0 + x1) / 2, C0 - 0.4); A.box(a, b, x1 - x0, 0.8, -CD + 0.3, DK, { y: CD }); };
  edge(CXA, 38); edge(46, 68); edge(82, CXB);
  { const [a, b] = P(CXA - 0.4, CZ); A.box(a, b, 0.8, C1 - C0 + 1.6, -CD + 0.3, DK, { y: CD }); }
  A.stair(...P(60, C0 - 3.2), ...P(60, C0 + 2.6), 3, 0, CD + 0.05, ST2, { block: false });   // steps out of the canal
  // ---- spawn yard + split shield walls (canal head in front)
  bx(10, 50, 14, 20, 0.6, ST, 0); bx(21, 39, 1.6, 10, 3.4, DK); bx(21, 61, 1.6, 10, 3.4, DK);
  // ---- small bridge near base (x 38..46) + the centre lantern bridge is built once below
  { const [a, b] = P(42, CZ); A.floor(a, b, 8, C1 - C0 + 4, 0, 0, WOOD, { th: 0.6 }); }
  for (const x of [38.3, 45.7]) { const [a, b] = P(x, CZ); A.box(a, b, 0.4, C1 - C0 + 2, 1.0, LOWC, { y: -CD }); }
  // ---- north blocks: lantern shop + house, both with south balconies (+3.5)
  kit('town/shop_' + col, 33, 11, { rot: 0 }); bx(33, 19.5, 18, 3, 3.5, WOOD); A.stair(...P(44, 24), ...P(44, 19.2), 3, 0, 3.5, ST2);
  { const [a, b] = P(33, 20.8); A.box(a, b, 18, 0.4, 1.0, LOWC, { y: 3.5 }); }
  kit('town/wide_' + col, 56, 10, { rot: 0 }); bx(56, 17.5, 16, 3, 3.5, WOOD); A.stair(...P(66.5, 22), ...P(66.5, 17.2), 3, 0, 3.5, ST2);
  { const [a, b] = P(56, 18.8); A.box(a, b, 16, 0.4, 1.0, LOWC, { y: 3.5 }); }
  // ---- covered arcade along the canal (x 28..68, z 27..36): roof slab +4 on two pillar rows
  { const a = P(28, 27), b = P(68, 36); A.slab(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), 4.2, { c: ARC, th: 0.5, ceil: true }); }
  for (let x = 30; x < 68; x += 5) for (const z of [27.6, 35.4]) { const [a, b] = P(x, z); A.cyl(a, b, 0.9, 3.7, '#7d7466'); }
  // ---- south blocks: warehouse with an east balcony, floating market (+1.2)
  kit('town/big_' + col, 33, 78, { rot: Math.PI / 2 }); bx(41.5, 72, 3, 14, 3.5, WOOD); A.stair(...P(41.5, 83), ...P(41.5, 78.8), 3, 0, 3.5, ST2);
  { const [a, b] = P(42.8, 72); A.box(a, b, 0.4, 14, 1.0, LOWC, { y: 3.5 }); }
  bx(57, 80, 18, 12, 1.2, '#a08a62'); A.stair(...P(57, 70.5), ...P(57, 74.2), 5, 0, 1.2, ST2);
  kit('town/stall_green', 53, 78, { y: 1.2 }); kit('town/stall_red', 62, 83, { y: 1.2, rot: Math.PI }); bx(52, 84, 5, 1.2, 1.2, LOWC, 1.2);
  // ---- street cover
  bx(33, 41, 6, 1.2, 1.2, LOWC); bx(56, 41, 8, 1.2, 1.2, LOWC); bx(53, 61, 1.2, 6, 1.2, LOWC); bx(58, 24, 1.2, 4, 2.2, LOWC);
  kit('town/cart_hay', 30, 63, { rot: 0.2 }); kit('town/crates', 64, 65); kit('town/barrels', 47, 25);
  kit('elf/lantern_post', 48, 42); kit('elf/lantern_post', 20, 30); kit('town/lamp_post', 66, 92);
  { const [a, b] = P(22, 24); A.pad(a, b, 7.5, 0); }
  // ---- health
  { const [a, b] = P(34, 24); A.hp(a, b, 0); } { const [a, b] = P(62, 92); A.hp(a, b, 0); }
  { const [a, b] = P(48, 31); A.light(a, b, 3.4, '#ffcf8a', 1.0, 18); }
  A.spawns(k, [[8, 44], [8, 56], [12, 50], [6, 40], [6, 60]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
});
// centre lantern bridge (x 68..82) + lantern tower + big health
A.floor(CX, CZ, 14, C1 - C0 + 8, 0, 0, '#a08a62', { th: 0.7 });
A.cyl(CX, CZ, 5, 0.6, '#6e6472'); A.kit('elf/lantern_post', CX, CZ, { y: 0.6, s: 2.2 });
A.cyl(CX, CZ - 1, 2.2, 9, '#6e6472'); A.obj({ t: 'cone', x: CX, z: CZ - 1, sx: 3.6, sz: 3.6, sy: 3, y: 9, c: '#e0a040', col: 0 });
A.hp(CX, CZ + 4.5, 0, 1); A.light(CX, CZ, 7, '#ffd08a', 1.4, 26);
for (const x of [68.3, 81.7]) for (const z of [C0 - 1, C1 + 1]) A.box(x, z, 0.4, 3, 1.0, '#8f7a62', { y: 0 });
for (const [x, z] of [[30, 50], [120, 50], [75, 25], [75, 75], [40, 90], [110, 10]]) A.obj({ t: 'spawn', x, z, rot: 0 });
for (const [x, z, sx, sz] of [[W / 2, 1, W, 1.4], [W / 2, H - 1, W, 1.4], [1, H / 2, 1.4, H], [W - 1, H / 2, 1.4, H]]) A.box(x, z, sx, sz, 40, '#ff5a5a', { vis: 0 });
A.ceil(0, 0, W, H, 22, 999);
console.log(A.save());
