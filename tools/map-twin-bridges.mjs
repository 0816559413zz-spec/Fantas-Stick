// Twin Bridges (round 2 2026-12-10, notes/TDM-MAP-RESEARCH.md): three stacked layers across a gorge.
// Upper (+6.5): each team's town terrace (a full second floor over its market streets) joins the open top decks of two double-decker bridges.
// Ground (0): market streets under the terraces → enclosed lower bridge decks (close range). Gorge (−8): river floor with the big health,
// stepping rocks and jump pads back up. Point symmetric (rotate 180° about the centre).
// Run: node tools/map-twin-bridges.mjs → export: node tools/headless.js --url "mapbuild.html?export=twin-bridges" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 280, H = 180, CX = 140, CZ = 90, GD = -8, UP = 6.5, G0 = 122, G1 = 158;   // gorge x range
const A = mk({ id: 'twin-bridges', name: 'Twin Bridges (สะพานคู่)', W, H, sky: 'day', surf: 3,
  desc: 'หุบเขา 3 ชั้น: ลานเมืองชั้นบน +6.5 ของแต่ละทีมต่อกับดาดฟ้าสะพาน 2 ชั้น • ชั้นล่าง = ถนนตลาดใต้ลาน + ในตัวสะพาน (ประชิด) • ก้นหุบ −8 มีแม่น้ำ เลือดใหญ่ หินลอย และ jump pad',
  fog: ['#cfe0e8', 150, 560] });
const M = A.M; M.style = 'castle-stone';
const inG = (x, z) => x > G0 && x < G1;
const rel = (x, z, abs) => abs - (inG(x, z) ? GD : 0);   // object y = lift above the terrain under it
A.terrain((x, z) => { if (inG(x, z)) return GD; const e = Math.min(x, z, W - x, H - z); return e < 10 ? (10 - e) * 0.9 : 0; });
A.paint((x, z) => inG(x, z) ? 5 : (Math.min(x, W - x) < 18 ? 3 : 6));
for (const [z0, z1] of [[0, 38], [52, 128], [142, H]]) for (const x of [G0 + 0.5, G1 - 0.5]) A.box(x, (z0 + z1) / 2, 1, z1 - z0, -GD - 0.05, '#6d6a62', { y: 0 });   // gorge walls, cut at the bridge decks
A.obj({ t: 'water', x: CX, z: CZ, sx: 30, sz: H, y: GD + 0.35, k: 'clear' });
const zb = 45;   // this half draws the north bridge, the rotated copy is the south one
sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z), X = x => P(x, 0)[0], bx = (x, z, sx, sz, sy, c, y = 0) => { const [a, b] = P(x, z); A.box(a, b, sx, sz, sy, c, { y: rel(a, b, y) }); };
  // ---- double-decker bridge ----
  { const [a, b] = P(CX, zb); A.floor(a, b, G1 - G0 + 4, 12, 0, 0, '#9a8f80', { th: 0.8 }); }                       // lower deck (flush with the banks)
  for (const zz of [zb - 5.6, zb + 5.6]) for (let x = G0 + 3; x < G1 - 2; x += 8) bx(x + 2, zz, 5, 0.8, 3.2, '#8a7f70', 0);   // side walls, window gaps
  { const [a, b] = P(CX, zb); A.ceil(a - 18, b - 6, a + 18, b + 6, UP - GD - 0.7, -GD + 3.5); }
  { const x0 = Math.min(X(G0 - 2), X(G1 + 2)), x1 = Math.max(X(G0 - 2), X(G1 + 2)), z0 = Math.min(P(0, zb - 6)[1], P(0, zb + 6)[1]), z1 = Math.max(P(0, zb - 6)[1], P(0, zb + 6)[1]);
    const h1 = P(132, zb), h2 = P(148, zb);
    A.slab(x0, z0, x1, z1, UP, { holes: [[h1[0] - 2, h1[1] - 2, h1[0] + 2, h1[1] + 2], [h2[0] - 2, h2[1] - 2, h2[0] + 2, h2[1] + 2]], terr: GD, c: '#b3a58e', ceil: false }); }
  for (let x = G0 + 1; x <= G1 - 1; x += 12) { bx(x, zb - 6.2, 1.2, 1.2, UP - GD, '#857a6a', GD); bx(x, zb + 6.2, 1.2, 1.2, UP - GD, '#857a6a', GD); }   // piers from the river bed
  A.parapet(...P(G0, zb - 6.3), ...P(G1, zb - 6.3), UP, { seg: 7, gap: 2.5, terr: GD }); A.parapet(...P(G0, zb + 6.3), ...P(G1, zb + 6.3), UP, { seg: 7, gap: 2.5, terr: GD });
  { const [a, b] = P(CX, zb + 4); A.obj({ t: 'cone', x: a, z: b, sx: 2, sz: 2, sy: 9, y: UP - GD, c: k ? '#6d8fc9' : '#c96d6d', col: 1 }); }   // coloured spire = which bridge
  // ---- town terrace = full second floor over the market streets (x 34..G0-2), courtyards as holes ----
  const tx0 = 34, tx1 = G0 - 2, holes = [[52, 70, 70, 86], [84, 92, 100, 110], [56, 118, 72, 134], [96, 58, 108, 70], [40, 40, 48, 46]];
  const ra = P(tx0, 18), rb = P(tx1, 162), hh = holes.map(([a, b, c, d]) => { const p = P(a, b), q = P(c, d); return [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]; });
  A.slab(Math.min(ra[0], rb[0]), Math.min(ra[1], rb[1]), Math.max(ra[0], rb[0]), Math.max(ra[1], rb[1]), UP, { holes: hh, c: '#c2b49a', pil: 14, pd: 1.4, pc: '#8d8272',
    noPil: (x, z) => hh.some(h => x > h[0] - 3 && x < h[2] + 3 && z > h[1] - 3 && z < h[3] + 3) });
  A.parapet(...P(tx1, 18), ...P(tx1, zb - 7), UP, { seg: 8, gap: 3 }); A.parapet(...P(tx1, zb + 7), ...P(tx1, 162), UP, { seg: 8, gap: 3 });
  // ground ↔ terrace: back stairs (spawn side), courtyard stairs, one jump pad
  A.stair(...P(17, 30), ...P(34.4, 30), 5, 0, UP); A.stair(...P(17, 150), ...P(34.4, 150), 5, 0, UP);
  A.stair(...P(53.6, 86), ...P(53.6, 69.8), 3, 0, UP); A.stair(...P(70.4, 118), ...P(70.4, 134.2), 3, 0, UP);
  A.stair(...P(85.6, 110), ...P(85.6, 91.8), 3, 0, UP);
  { const [a, b] = P(102, 64); A.pad(a, b, 8.5, 0); }
  // gorge: rock stair down the gorge wall + stepping rocks + pad back up
  { const [a, b] = P(124.5, 68); A.floor(a, b, 6, 4, 0, 0, '#8f8778', { th: 0.6 }); }
  A.stair(...P(125, 70), ...P(125, 92), 4, 0, GD + 0.05, null, { terr: GD, base: GD });
  for (const [x, z, h] of [[131, 84, -5.5], [139, 98, -3.5], [130, 106, -6]]) { const [a, b] = P(x, z); A.obj({ t: 'cyl', x: a, z: b, sx: 6, sz: 6, sy: h - GD, y: 0, c: '#7a756b', col: 1 }); A.floor(a, b, 5.4, 5.4, h, h, '#8a857a', { th: 0.4, rot: 0.6, sol: 1 }); }
  { const [a, b] = P(126, 120); A.pad(a, b, 11, 0); }
  // market streets under the terrace: stalls, crates, low walls (close-range cover)
  for (const [x, z, sx, sz, sy] of [[62, 50, 8, 1.2, 2.2], [88, 74, 1.2, 9, 2.4], [44, 100, 10, 1.2, 1.2], [100, 128, 1.2, 10, 2.4], [78, 150, 10, 1.2, 2.2], [110, 96, 6, 6, 3.0], [48, 66, 1.2, 8, 2.2]]) bx(x, z, sx, sz, sy, '#8f7a62');
  for (const [x, z, id, s] of [[60, 60, 'hogsmeade/hog_stall_0', 1.3], [92, 140, 'hogsmeade/hog_stall_2', 1.3], [76, 98, 'valley/well', 1.4], [44, 128, 'pitch/pitch_crate_5', 1.6], [104, 80, 'pitch/pitch_hay_2', 1.5], [64, 112, 'valley/market_stall', 1.2]]) { const [a, b] = P(x, z); A.kit(id, a, b, { s, rot: k * Math.PI }); }
  // terrace houses (upper-floor cover + silhouette; red town vs slate town)
  for (const [x, z, id, r] of [[46, 27, 'timber', 0], [80, 30, 'wide', 0], [62, 102, 'cottage', 1.57], [44, 132, 'tall', 1.57], [96, 150, 'row', 3.14], [110, 106, 'cottage', 0]]) { const [a, b] = P(x, z); A.kit('town/' + id + (k ? '_slate' : '_red'), a, b, { y: UP, rot: r + k * Math.PI }); }
  // terrace: low planters (cover up top, never tall) + lamps
  for (const [x, z] of [[60, 30], [92, 50], [66, 100], [104, 120], [48, 150]]) bx(x, z, 5, 1.2, 1.2, '#7f8c5a', UP);
  for (const [x, z] of [[80, 26], [110, 140], [42, 88]]) { const [a, b] = P(x, z); A.kit('hogsmeade/hog_lamp_0', a, b, { y: UP, s: 1.3 }); }
  for (const [x, z, id] of [[6, 14, 'ptree/tree_b'], [8, 70, 'ptree/tree_a'], [6, 110, 'ptree/tree_c'], [8, 168, 'ptree/tree_d'], [116, 8, 'ptree/tree_a'], [114, 174, 'ptree/tree_b']]) { const [a, b] = P(x, z); A.kit(id, a, b, { s: 1.1, rot: x }); }
  // health: terrace (exposed corner), market street, lower bridge deck
  { const [a, b] = P(40, 156); A.hp(a, b, UP); } { const [a, b] = P(96, 36); A.hp(a, b, 0); } { const [a, b] = P(CX - 8, zb); A.hp(a, b, -GD); }
  { const [a, b] = P(70, 60); A.light(a, b, 4.5, '#ffcf8a', 1.2, 22); } { const [a, b] = P(80, 130); A.light(a, b, 4.5, '#ffcf8a', 1.2, 22); }
  { const [a, b] = P(CX, zb); A.light(a, b, 3 - GD, '#ffd9a0', 1.1, 24); }
  A.spawns(k, [[14, 44], [18, 90], [14, 136], [26, 64], [26, 116]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
});
A.obj({ t: 'cyl', x: CX, z: CZ, sx: 9, sz: 9, sy: 1.2, y: 0, c: '#6f6a60', col: 1 }); A.hp(CX, CZ, 1.2, 1);
A.light(CX, CZ, 4, '#bfe6ff', 1.2, 24);
A.obj({ t: 'cone', x: CX, z: 6, sx: 8, sz: 8, sy: 36, y: 0, c: '#9a948a', col: 1 });
for (const [x, z] of [[40, 90], [240, 90], [CX, 70], [CX, 110], [80, 20], [200, 160], [70, 140], [210, 40]]) A.obj({ t: 'spawn', x, z, rot: 0 });
for (const [x, z, sx, sz] of [[W / 2, 2, W, 1.4], [W / 2, H - 2, W, 1.4], [2, H / 2, 1.4, H], [W - 2, H / 2, 1.4, H]]) A.box(x, z, sx, sz, 40, '#ff5a5a', { vis: 0 });
A.ceil(0, 0, W, H, 24, 999);
console.log(A.save());
