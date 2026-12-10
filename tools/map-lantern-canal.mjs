// Lantern Canal (new, round 2 2026-12-10, notes/TDM-MAP-RESEARCH.md): rooftop city, two full floors + a canal.
// Ground (0): streets 12 m wide + arcade market halls (close range). Roofs (+6.5): every block is walkable, linked by plank bridges over
// the streets and one long canal bridge per half (long range). Canal (−3): shallow water lane under the bridges. Centre plaza spans the
// canal with the lantern tower (balcony +11 = exposed big health). Point symmetric.
// Run: node tools/map-lantern-canal.mjs → export: node tools/headless.js --url "mapbuild.html?export=lantern-canal" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 280, H = 190, CX = 140, CZ = 95, UP = 6.5, CD = -4, C0 = 132, C1 = 148;
const A = mk({ id: 'lantern-canal', name: 'Lantern Canal (คลองโคมไฟ)', W, H, sky: 'sunset', surf: 6,
  desc: 'เมืองหลังคา 2 ชั้น + คลอง: ถนนล่างกว้าง 12 ม. + ตลาดในอาคาร (ระยะใกล้) • หลังคาทุกตึกเดินได้ ต่อกันด้วยสะพานไม้ (ระยะไกล) • คลอง −3 เป็นทางต่ำ • กลางแผนที่ = ลานข้ามคลอง + หอโคมไฟ (ระเบียง +11 เลือดใหญ่)',
  fog: ['#e0b08a', 140, 520] });
const M = A.M; M.style = 'castle-stone';
const inC = (x, z) => x > C0 && x < C1;
const rel = (x, z, abs) => abs - (inC(x, z) ? CD : 0);
A.terrain((x, z) => { if (inC(x, z)) return CD; const e = Math.min(x, z, W - x, H - z); return e < 6 ? (6 - e) * 1.2 : 0; });
A.paint((x, z) => inC(x, z) ? 7 : 6);
A.obj({ t: 'water', x: CX, z: CZ, sx: C1 - C0, sz: H, y: CD + 0.35, k: 'clear' });
for (const [z0, z1] of [[0, 54], [62, 80], [110, 128], [136, H]]) for (const x of [C0 + 0.4, C1 - 0.4]) A.box(x, (z0 + z1) / 2, 0.8, z1 - z0, -CD - 0.05, '#4d4a52', { y: 0 });   // canal walls (gaps under the street bridges + plaza)
// centre plaza over the canal + lantern tower
A.floor(CX, CZ, 40, 30, 0, 0, '#7d7684', { th: 0.6 });
A.floor(CX, 58, 24, 8, 0, 0, '#7d7684', { th: 0.6 }); A.floor(CX, 132, 24, 8, 0, 0, '#7d7684', { th: 0.6 });   // street bridges
A.cyl(CX, CZ, 6, 11 - 0.5, '#5d5866'); A.floor(CX, CZ, 13, 13, 11, 11, '#8a7a5a', { th: 0.5 });
A.obj({ t: 'cyl', x: CX, z: CZ, sx: 4, sz: 4, sy: 14, y: 11, c: '#5d5866', col: 1 });
A.obj({ t: 'cone', x: CX, z: CZ, sx: 7, sz: 7, sy: 6, y: 25, c: '#c9873c', col: 0 });
A.light(CX, CZ, 22, '#ffb35a', 2.2, 60); A.hp(CX + 4.5, CZ, 11, 1);
sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z), RR = (x0, z0, x1, z1) => { const a = P(x0, z0), b = P(x1, z1); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; };
  const bx = (x, z, sx, sz, sy, c, y = 0) => { const [a, b] = P(x, z); A.box(a, b, sx, sz, sy, c, { y: rel(a, b, y) }); };
  const wallC = k ? '#6f7f9a' : '#9a7468', roofC = k ? '#7f8aa0' : '#a07a62';
  // solid building: walkable roof (+6.5), awning ledges
  const solid = (x0, z0, x1, z1) => { const r = RR(x0, z0, x1, z1); A.box((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, r[2] - r[0], r[3] - r[1], UP - 0.5, wallC);
    A.slab(r[0], r[1], r[2], r[3], UP, { c: roofC, ceil: false }); };
  // arcade hall: roof on pillars, holes = courtyards
  const arcade = (x0, z0, x1, z1, holes = []) => { const r = RR(x0, z0, x1, z1), hh = holes.map(h => RR(...h));
    A.slab(r[0], r[1], r[2], r[3], UP, { holes: hh, c: roofC, pil: 11, pd: 1.4, pc: '#5d5866', noPil: (x, z) => hh.some(h => x > h[0] - 3 && x < h[2] + 3 && z > h[1] - 3 && z < h[3] + 3) }); };
  solid(28, 14, 60, 52); arcade(72, 14, 124, 52, [[90, 26, 104, 40]]);
  arcade(28, 64, 60, 116, [[38, 82, 50, 98]]); solid(72, 64, 100, 116);
  solid(28, 128, 60, 176); arcade(72, 128, 124, 176, [[92, 146, 108, 160]]);
  // parapets on roof edges facing the plaza / canal (peek but not free)
  A.parapet(...P(100.2, 66), ...P(100.2, 114), UP, { seg: 6, gap: 4 });
  A.parapet(...P(124.2, 16), ...P(124.2, 50), UP, { seg: 6, gap: 4 }); A.parapet(...P(124.2, 130), ...P(124.2, 174), UP, { seg: 6, gap: 4 });
  // plank bridges between roofs (+6.5) over the streets
  const plank = (x0, z0, x1, z1) => { const r = RR(x0, z0, x1, z1); A.slab(r[0], r[1], r[2], r[3], UP, { c: '#7a5a3a', th: 0.35 }); };
  plank(59.5, 31, 72.5, 35); plank(59.5, 88, 72.5, 92); plank(59.5, 150, 72.5, 154);
  plank(42, 51.5, 46, 64.5); plank(42, 115.5, 46, 128.5); plank(84, 51.5, 88, 64.5); plank(84, 115.5, 88, 128.5);
  // long canal bridge at roof height (north half: z 30, to the opposite block) with a mid pier
  plank(123.5, 28, 156.5, 33); { const [a, b] = P(CX, 30.5); A.obj({ t: 'cyl', x: a, z: b, sx: 2.4, sz: 2.4, sy: UP - CD - 0.4, y: 0, c: '#5d5866', col: 1 }); }
  A.parapet(...P(126, 27.8), ...P(154, 27.8), UP, { seg: 5, gap: 2.5, h: 1.0, terr: CD });
  // ways up: spawn-side stairs, street stairs onto solid roofs, courtyard stairs in arcades, pads
  A.stair(...P(12, 30), ...P(27.8, 30), 4, 0, UP); A.stair(...P(12, 150), ...P(27.8, 150), 4, 0, UP); A.stair(...P(12, 104), ...P(27.8, 104), 4, 0, UP);
  A.stair(...P(66, 96), ...P(66, 115.8), 3.5, 0, UP);          // street x60..72 onto B-row? ends at z116 → C1/C2 street edge: lands on plank-free roof edge
  A.stair(...P(91, 39.5), ...P(91, 26.2), 3, 0, UP);            // A2 courtyard
  A.stair(...P(49, 97), ...P(49, 82.2), 3, 0, UP);              // B1 courtyard
  A.stair(...P(107, 147), ...P(107, 159.8), 3, 0, UP);          // C2 courtyard (rises south)
  A.stair(...P(110, 117), ...P(110, 127.8), 3, 0, UP, null, { block: false });   // steep street stair onto C2 north edge
  { const [a, b] = P(66, 74); A.pad(a, b, 8.5, 0); } { const [a, b] = P(104, 60); A.pad(a, b, 8.5, 0); }
  // canal: steps down from the quay + pad back up
  A.stair(...P(133.5, 66), ...P(133.5, 78), 2.6, 0, CD + 0.05, null, { terr: CD, base: CD });
  { const [a, b] = P(136, 150); A.pad(a, b, 7.5, 0); }
  for (const [x, z] of [[140, 40], [140, 160]]) { const [a, b] = P(x, z); A.obj({ t: 'box', x: a, z: b, sx: 3, sz: 6, sy: 1.4, y: 0, c: '#5a4636', col: 1 }); }   // moored boats (cover)
  // ground cover in the streets + rooftop huts
  for (const [x, z, sx, sz, sy] of [[66, 44, 1.2, 6, 1.2], [66, 136, 4, 4, 2.2], [44, 58, 6, 1.2, 1.2], [86, 122, 6, 1.2, 2.2], [128, 90, 1.2, 8, 1.2], [20, 70, 4, 4, 2.2], [114, 60, 1.2, 5, 1.2]]) bx(x, z, sx, sz, sy, '#5a4a3e');
  for (const [x, z, id] of [[64, 24, 'town/cart_hay'], [80, 58, 'hogsmeade/hog_stall_0'], [52, 122, 'town/crates'], [120, 100, 'town/well'], [100, 34, 'valley/market_stall'], [44, 92, 'hogsmeade/hog_stall_2']]) { const [a, b] = P(x, z); A.kit(id, a, b, { rot: k * Math.PI, s: 1.2 }); }
  for (const [x, z, id, r] of [[40, 22, 'cottage', 0], [86, 96, 'cottage', 1.57], [44, 166, 'cottage', 3.14]]) { const [a, b] = P(x, z); A.kit('town/' + id + (k ? '_slate' : '_red'), a, b, { y: UP, rot: r + k * Math.PI, s: 0.8 }); }
  // lanterns: strings over the streets + posts on roofs (night map → main light source)
  for (const [x, z, y] of [[66, 30, 5], [66, 150, 5], [86, 58, 5], [128, 40, 5], [128, 140, 5]]) { const [a, b] = P(x, z); A.light(a, b, y, '#ffb35a', 1.1, 20); }
  for (const [x, z] of [[34, 20], [110, 20], [34, 70], [94, 110], [34, 170], [118, 170]]) { const [a, b] = P(x, z); A.kit('elf/lantern_post', a, b, { y: UP, s: 1.2 }); }
  for (const [x, z] of [[60, 70], [100, 140], [20, 120]]) { const [a, b] = P(x, z); A.kit('elf/lantern_post', a, b, { s: 1.2 }); }
  // health: arcade halls (ground), canal bed, roof corner (exposed)
  { const [a, b] = P(110, 44); A.hp(a, b, 0); } { const [a, b] = P(40, 104); A.hp(a, b, 0); } { const [a, b] = P(140, 120); A.hp(a, b, 0); } { const [a, b] = P(32, 48); A.hp(a, b, UP); }
  A.spawns(k, [[10, 50], [10, 90], [10, 130], [18, 66], [18, 116]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
});
for (const [x, z] of [[20, 20], [260, 170], [CX, 20], [CX, 170], [66, 95], [214, 95], [110, 120], [170, 70]]) A.obj({ t: 'spawn', x, z, rot: 0 });
for (const [x, z, sx, sz] of [[W / 2, 2, W, 1.4], [W / 2, H - 2, W, 1.4], [2, H / 2, 1.4, H], [W - 2, H / 2, 1.4, H]]) A.box(x, z, sx, sz, 40, '#ff5a5a', { vis: 0 });
A.ceil(0, 0, W, H, 26, 999);
console.log(A.save());
