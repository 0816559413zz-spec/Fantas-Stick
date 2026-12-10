// Highkeep (id hex-keep, round 2 2026-12-10, notes/TDM-MAP-RESEARCH.md): castle town around an enterable keep, two full floors.
// Ground (0): town streets + keep great hall (big health under the open atrium). Upper (+6.5): keep gallery ring around the atrium,
// joined by stone bridges to the north / south rampart wall-walks, which join each team's gatehouse roof. Point symmetric.
// Run: node tools/map-hex-keep.mjs → export: node tools/headless.js --url "mapbuild.html?export=hex-keep" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 270, H = 180, CX = 135, CZ = 90, UP = 6.5;
const A = mk({ id: 'hex-keep', name: 'Highkeep (ป้อมเมืองสูง)', W, H, sky: 'sunset', surf: 6,
  desc: 'เมืองปราสาท 2 ชั้น: ป้อมกลางเข้าได้ (ห้องโถงล่าง + ระเบียงชั้น 2 รอบลานโล่ง) • สะพานหินต่อระเบียงไปกำแพงเหนือ/ใต้ แล้วต่อหลังคาประตูเมืองของแต่ละทีม • ชั้นล่าง = ตรอกบ้านแคบ ระยะใกล้',
  fog: ['#e8c9a8', 150, 540] });
const M = A.M; M.style = 'castle-stone';
A.terrain((x, z) => { const e = Math.min(x, z, W - x, H - z); return e < 8 ? (8 - e) * 0.8 : 0; });
A.paint((x, z) => (Math.abs(z - CZ) < 5 || Math.abs(x - 85) < 4 || Math.abs(x - 185) < 4) ? 4 : 6);
const ST = '#9d9587', ST2 = '#8a8275';
// keep shell: x 110..160, z 70..110; 2 storeys. Gallery (+6.5) around an atrium x 122..148, z 80..100
const K = [110, 70, 160, 110];
A.slab(K[0] + 0.8, K[1] + 0.8, K[2] - 0.8, K[3] - 0.8, UP, { holes: [[122, 80, 148, 100]], c: '#b4a890', pil: 0 });
for (const [x, z] of [[116, 76], [154, 76], [116, 104], [154, 104], [135, 76], [135, 104]]) A.cyl(x, z, 1.4, UP - 0.5, ST2);   // hall columns
A.hp(CX, CZ, 0, 1); A.light(CX, CZ, 5, '#ffcf90', 1.5, 30);
sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z), bx = (x, z, sx, sz, sy, c, y = 0) => { const [a, b] = P(x, z); A.box(a, b, sx, sz, sy, c, { y }); };
  // wall pieces along x (z fixed) / along z (x fixed), with gaps [a,b]
  const wx = (z, x0, x1, gaps, h, y, th = 1.6) => { let s = x0; for (const [g0, g1] of [...gaps, [x1, x1]]) { if (g0 - s > 0.5) bx((s + g0) / 2, z, g0 - s, th, h, ST, y); s = g1; } };
  const wz = (x, z0, z1, gaps, h, y, th = 1.6) => { let s = z0; for (const [g0, g1] of [...gaps, [z1, z1]]) { if (g0 - s > 0.5) bx(x, (s + g0) / 2, th, g0 - s, h, ST, y); s = g1; } };
  // keep north + west walls (rotated copy = south + east). Ground doors / upper bridge + windows
  wx(K[1], K[0], K[2], [[140, 150]], UP, 0); wx(K[1], K[0], K[2], [[116, 124], [134, 138], [146, 150]], 3.4, UP);
  wz(K[0], K[1], K[3], [[84, 96]], UP, 0); wz(K[0], K[1], K[3], [[76, 80], [100, 104]], 3.4, UP);
  // keep corner towers (landmark silhouette)
  { const [a, b] = P(K[0], K[1]); A.cyl(a, b, 7, 16, ST2); A.obj({ t: 'cone', x: a, z: b, sx: 8, sz: 8, sy: 6, y: 16, c: k ? '#4c6a9a' : '#9a4c4c', col: 0 }); }
  // atrium stair (ground → gallery) along the atrium's north edge, rising west
  A.stair(...P(147, 81.3), ...P(121.8, 81.3), 2.5, 0, UP);
  A.parapet(...P(122, 100), ...P(148, 100), UP, { seg: 6, gap: 3, h: 1.0 });
  // north rampart: wall with archways (ground) + wall-walk on top (+6.5), z 19..25, x 40..200
  wx(22, 40, 200, [[58, 66], [96, 104], [140, 148], [178, 186]], UP - 0.5, 0, 6);
  { const a = P(40, 19), b = P(200, 25); A.slab(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), UP, { c: '#b9ad95' }); }
  A.parapet(...P(40, 18.8), ...P(200, 18.8), UP, { seg: 6, gap: 2, h: 1.3 });
  for (const x of [40, 120, 200]) { const [a, b] = P(x, 22); A.cyl(a, b, 9, 11, ST2); A.floor(a, b, 8, 8, 11, 11, '#b9ad95', { th: 0.5 }); }   // towers (+11 perches)
  // stairs up to the rampart: two from the town side, one from outside
  A.stair(...P(72, 42), ...P(72, 24.8), 4, 0, UP); A.stair(...P(168, 42), ...P(168, 24.8), 4, 0, UP); A.stair(...P(110, 3.5), ...P(110, 19.2), 4, 0, UP);
  // stone bridge rampart → keep gallery (+6.5), over the north street
  { const a = P(117.5, 25), b = P(122.5, 70.8); A.slab(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), UP, { c: '#b2a68e', th: 0.7 }); }
  A.parapet(...P(117.3, 26), ...P(117.3, 69), UP, { seg: 8, gap: 3 }); A.parapet(...P(122.7, 26), ...P(122.7, 69), UP, { seg: 8, gap: 3 });
  // gatehouse (team side): arcade x 30..46, z 60..120, roof +6.5; walk from its roof to the rampart
  { const a = P(30, 60), b = P(46, 120); A.slab(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), UP, { c: '#b7aa92', pil: 10, pd: 1.6, pc: ST2 }); }
  { const a = P(35, 25), b = P(41, 60); A.slab(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), UP, { c: '#b2a68e' }); }
  A.parapet(...P(46.2, 62), ...P(46.2, 118), UP, { seg: 7, gap: 3, h: 1.2 });
  A.stair(...P(14, 64), ...P(29.8, 64), 4, 0, UP); A.stair(...P(14, 116), ...P(29.8, 116), 4, 0, UP);
  bx(38, 58.5, 16, 3, 9, ST2); bx(38, 121.5, 16, 3, 9, ST2);   // gate towers
  // town: houses form the streets between gatehouse and keep (lower floor = close range)
  for (const [x, z, id, r] of [[60, 46, 'timber', 0], [94, 44, 'wide', 0], [62, 72, 'cottage', 1.57], [98, 70, 'shop', 3.14], [60, 136, 'row', 3.14], [96, 138, 'tall', 0], [70, 110, 'cottage', 0], [100, 112, 'big', 1.57], [150, 40, 'tall', 0], [180, 52, 'timber', 1.57]])
    { const [a, b] = P(x, z); A.kit('town/' + id + (k ? '_slate' : '_red'), a, b, { rot: r + k * Math.PI }); }
  // street cover (market): low walls, carts, crates
  for (const [x, z, sx, sz, sy] of [[80, 86, 6, 1.2, 1.2], [104, 94, 1.2, 6, 2.2], [52, 96, 1.2, 5, 1.2], [128, 54, 8, 1.2, 2.2], [150, 30, 6, 1.2, 1.2], [176, 30, 1.2, 6, 2.2]]) bx(x, z, sx, sz, sy, '#8f7a62');
  for (const [x, z, id] of [[84, 100, 'town/cart_hay'], [74, 58, 'town/crates'], [112, 60, 'town/well'], [140, 44, 'town/hay_bales']]) { const [a, b] = P(x, z); A.kit(id, a, b, { rot: k * Math.PI }); }
  // health: rampart middle (exposed, +6.5), town street
  { const [a, b] = P(84, 22); A.hp(a, b, UP); } { const [a, b] = P(78, 124); A.hp(a, b, 0); }
  { const [a, b] = P(96, 26); A.pad(a, b, 8.5, 0); }
  { const [a, b] = P(80, 60); A.light(a, b, 5, '#ffcf8a', 1.0, 22); } { const [a, b] = P(38, 90); A.light(a, b, 4.5, '#ffcf8a', 1.0, 20); }
  A.spawns(k, [[12, 76], [12, 104], [20, 90], [24, 72], [24, 108]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
});
for (const [x, z] of [[40, 30], [230, 150], [CX, 40], [CX, 140], [80, 90], [190, 90], [200, 30], [70, 150]]) A.obj({ t: 'spawn', x, z, rot: 0 });
for (const [x, z, sx, sz] of [[W / 2, 2, W, 1.4], [W / 2, H - 2, W, 1.4], [2, H / 2, 1.4, H], [W - 2, H / 2, 1.4, H]]) A.box(x, z, sx, sz, 40, '#ff5a5a', { vis: 0 });
A.ceil(0, 0, W, H, 24, 999);
console.log(A.save());
