// Crystal Quarry (id crystal-quarry, 2026-12-11) — first capture-point map. ONE point in the middle, 5v5/6v6, face-to-face casters.
// Design notes: notes/CAPTURE-MAP-DESIGN.md. Point symmetric (red west, blue east). 140×100 m.
// Each team: MAIN lane (wide gate, straight, ~8 s from spawn), FLANK (narrow mine alley along the map edge that enters the
// point courtyard on the ENEMY half, ~12 s), HIGH (stair to a +3.8 gantry over the point, open edge = no hiding, climbable
// from below by double jump), SIDE DOOR (crusher house → courtyard corner, also crosses into the enemy flank exit).
// Point: dais r 9 (+0.4) around a big crystal (landmark + something to circle in melee). Mode data (for the capture mode):
// CAP = { x: 70, z: 50, r: 9 } in metres.
// Run: node tools/map-crystal-quarry.mjs → export: node tools/headless.js --url "mapbuild.html?export=crystal-quarry" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 140, H = 100, CX = 70, CZ = 50, CR = 9, GY = 3.8;
const A = mk({ id: 'crystal-quarry', name: 'Crystal Quarry (เหมืองคริสตัล)', W, H, S: 1, KS: 1, dress: 1, win: '#2a2438', sky: 'day', surf: 5,
  desc: 'แผนที่ยึดจุด 140×100 ม. จุดเดียวกลางลานเหมืองรอบคริสตัลยักษ์ • ทางหลักประตูกว้าง • ทางอ้อมตรอกเหมืองริมแผนที่ เข้าลานฝั่งศัตรู • ทางสูงนั่งร้าน +3.8 เหนือจุด • บ้านโม่หินทางข้าง',
  fog: ['#c9c2d8', 120, 420] });
const M = A.M; M.style = 'stone-tint';
const ROCK = '#7b7f8c', ROCK2 = '#646875', WOOD = '#7a5434', WOOD2 = '#5e4029', CRY = '#9a6fe0', CRY2 = '#c7a6ff', STONE = '#8b8580';
const nz = (x, z) => Math.sin(x * 0.21 + 0.7) + Math.sin(z * 0.17 + x * 0.05);
// dais: soft 0.4 rise inside the point circle
A.terrain((x, z) => { const d = Math.hypot(x - CX, z - CZ); return d < CR - 1 ? 0.4 : d < CR + 0.5 ? 0.4 * (CR + 0.5 - d) / 1.5 : 0; });
A.paint((x, z) => { const d = Math.hypot(x - CX, z - CZ); if (d < CR + 0.5) return 6;
  if (x > 48 && x < 92 && z > 32 && z < 68) return nz(x, z) > 0.9 ? 7 : 5;
  if (z < 14 || z > 86) return 18;   // alleys: pebbles
  return nz(x, z) > 1.3 ? 1 : nz(x, z) > 0.3 ? 18 : 5; });   // quarry floor: gravel + pebbles, few moss patches

// crystal cluster: hidden round collider + tilted cones (look only)
const crystal = (x, z, s, rot = 0, col = 1, y = -0.2) => {
  if (col) A.cyl(x, z, 1.6 * s, 3.2 * s, CRY, { vis: 0 });
  const parts = [[0, 0, 1.3, 4.2, 0, 0], [0.9, 0.3, 0.8, 2.6, 0.35, 0.2], [-0.7, 0.6, 0.7, 2.2, -0.3, 0.35], [0.2, -0.9, 0.6, 1.8, 0.1, -0.4]];
  const c = Math.cos(rot), sn = Math.sin(rot);
  for (const [dx, dz, d, h, rx, rz] of parts) A.obj({ t: 'cone', x: x + (dx * c + dz * sn) * s, z: z + (-dx * sn + dz * c) * s, sx: d * s, sz: d * s, sy: h * s, y, c: h > 3 ? CRY : CRY2, col: 0, rx, rz, rot });
};

// ---- the point: big crystal in the middle (landmark ~16 m), ring of marker stones on the edge, light
A.cyl(CX, CZ, 3.2, 10, CRY, { vis: 0 });
A.obj({ t: 'cone', x: CX, z: CZ, sx: 5, sz: 5, sy: 19, y: 0.2, c: CRY, col: 0 });
for (const [a, h, tz] of [[0.4, 6, 0.3], [2.3, 5, -0.35], [4.2, 7, 0.25]]) A.obj({ t: 'cone', x: CX + Math.cos(a) * 1.9, z: CZ + Math.sin(a) * 1.9, sx: 1.6, sz: 1.6, sy: h, y: 0.2, c: CRY2, col: 0, rx: Math.sin(a) * tz, rz: -Math.cos(a) * tz });
A.cyl(CX, CZ, 5.2, 0.5, STONE, { y: 0.3 });   // crystal plinth (step)
for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; A.deco('box', CX + Math.cos(a) * CR, CZ + Math.sin(a) * CR, 1.2, 0.5, 0.25, 0.3, i % 2 ? CRY2 : '#5d5470', { rot: -a }); }
A.light(CX, CZ, 6, '#c9a6ff', 1.6, 30);

sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z), rr = r => r + k * Math.PI;
  const bx = (x, z, sx, sz, sy, c, o = {}) => { const [a, b] = P(x, z); A.box(a, b, sx, sz, sy, c, o); };
  const kit = (id, x, z, o = {}) => { const [a, b] = P(x, z); A.kit(id, a, b, Object.assign({}, o, { rot: rr(o.rot || 0) })); };
  const cry = (x, z, s, rot, col, y) => { const [a, b] = P(x, z); crystal(a, b, s, rr(rot || 0), col, y); };
  const team = k ? '#4d6fae' : '#ae4d4d';
  // ---- outer quarry cliffs (north + west for red; mirrored = south + east)
  bx(70, 3, 140, 6, 12, ROCK2, { nowin: 1 }); bx(2, 50, 4, 88, 12, ROCK2, { nowin: 1 });
  // rocky faces on the cliffs (half sunk into the wall): outer north face, outer west face, rock block north face (alley side)
  for (let x = 10, i = 0; x < 132; x += 8.5, i++) kit('gorge/cliff_' + 'ab'[i % 2], x, 5.4, { rot: i * 1.7, s: i % 2 ? 1.5 : 1.7 });
  for (const z of [12, 20, 28, 70, 78, 86]) kit('gorge/cliff_' + 'ab'[z % 2], 4.6, z, { rot: z, s: 1.6 });
  for (let x = 29, i = 0; x < 80; x += 10, i++) kit('gorge/cliff_' + 'ba'[i % 2], x + (i % 2) * 2, 15.2, { rot: i * 2.1, s: 1.3 });
  for (const [x, s] of [[32, 1.3], [50, 1.6], [70, 1.2]]) cry(x, 19, s, x, 0, 8);   // crystals growing on the rock block top
  for (const [x, z] of [[8, 10], [10, 30], [8, 70], [12, 92]]) kit('gorge/pine_' + 'abcd'[(x + z) % 4], x, z, { s: 1.0 });
  // ---- spawn room (x 4..16, z 40..60): front wall with two exits, side walls
  bx(16, 41.5, 1.6, 3, 5, ROCK); bx(16, 50, 1.6, 6, 5, ROCK); bx(16, 58.5, 1.6, 3, 5, ROCK);
  bx(10, 40, 12, 1.6, 5, ROCK); bx(10, 60, 12, 1.6, 5, ROCK);
  A.spawns(k, [[8, 44], [8, 50], [8, 56], [12, 47], [12, 53], [6, 50]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
  kit(k ? 'town/banner_blue' : 'town/banner_red', 17, 50, { rot: -Math.PI / 2 });
  // ---- courtyard west wall (x 48, z 32..68): MAIN gate z 43..57, SIDE door z 61..66
  bx(48, 37.5, 2, 11, 7, ROCK, { nowin: 1 }); bx(48, 59, 2, 4, 7, ROCK, { nowin: 1 }); bx(48, 67, 2, 2, 7, ROCK, { nowin: 1 });
  bx(51, 68, 6, 2, 7, ROCK, { nowin: 1 });   // courtyard south wall west of the enemy flank exit
  for (const z of [42.3, 57.7]) { const [a, b] = P(48, z); A.cyl(a, b, 2.2, 8.5, STONE); }
  { const [a, b] = P(48, 50); A.deco('box', a, b, 2.6, 17, 1.0, 7.2, WOOD2, {}); }   // gate beam
  { const [a, b] = P(48.6, 50); A.deco('box', a, b, 0.2, 5, 3, 3.6, team, {}); }
  // ---- MAIN lane approach (x 18..46): cover pieces, open pockets between
  kit('town/cart_goods', 30, 45, { rot: 0.4 }); bx(39, 44, 1.2, 5, 1.2, STONE); kit('gorge/boulder_b', 37, 57, { s: 1.2 });
  kit('town/barrels', 24, 57); bx(27, 52, 4, 1.2, 1.2, WOOD);
  // lookout scaffold (+2.4 ledge tier, stair from the back) at x 22..30, z 32..38
  bx(26, 35, 8, 6, 2.4, WOOD, { nowin: 1 }); A.stair(...P(16.5, 35), ...P(22, 35), 2.6, 0, 2.4, WOOD2);
  // ---- HIGH route: stair (x 36..48, z 29) up to the gantry (+3.8) along the north courtyard edge x 48..80
  A.stair(...P(35, 29), ...P(48, 29), 5, 0, GY, WOOD2);
  bx(64, 29, 32, 6, GY, WOOD, { nowin: 1 });
  A.parapet(...P(49, 31.8), ...P(79, 31.8), GY, { seg: 4, gap: 3.5, h: 0.9, c: WOOD2 });
  for (const x of [52, 60, 68, 76]) { const [a, b] = P(x, 32.6); A.deco('box', a, b, 0.6, 0.6, GY, 0, WOOD2, {}); }   // gantry legs
  kit('town/barrels', 56, 27.5); { const [a, b] = P(72, 28); A.light(a, b, GY + 2.5, '#ffd9a0', 0.9, 16); }
  // rock block behind the gantry (unclimbable) z 14..26
  bx(52, 20, 56, 12, 8, ROCK, { nowin: 1 });
  // ---- FLANK: mine alley z 6..14 from x 24 to x 86, turns south (x 80..86) into the courtyard on the enemy half
  for (let x = 30; x < 84; x += 9) { const [a, b] = P(x, 10); A.deco('box', a, b, 0.7, 8.4, 0.7, 5.2, WOOD2, {}); for (const z of [6.4, 13.6]) { const [c, d] = P(x, z); A.deco('box', c, d, 0.6, 0.6, 5.2, 0, WOOD2, {}); } }
  kit('town/barrels', 36, 7.5); kit('town/cart_goods', 62, 12, { rot: 1.4 }); bx(46, 12.2, 3, 1.4, 1.2, WOOD);
  { const [a, b] = P(50, 9); A.hp(a, b, 0); }
  { const [a, b] = P(44, 10); A.light(a, b, 4, '#ffc27a', 0.9, 14); }
  // east side of the alley exit = the enemy crusher-yard wall (mirrored below): door z 18..22 into their crusher yard
  cry(83, 24, 0.8, 0.5, 1);
  // ---- crusher house (x 22..42, z 76..90): open-roof stone house, doors N (x 29..34) and E (z 80..85), crusher block inside
  bx(25.5, 76, 7, 1.4, 6, STONE); bx(38, 76, 8, 1.4, 6, STONE); bx(32, 90, 20, 1.4, 6, STONE); bx(22, 83, 1.4, 14, 6, STONE);
  bx(42, 78, 1.4, 4, 6, STONE); bx(42, 87.5, 1.4, 5, 6, STONE);
  for (const x of [27, 32, 37]) { const [a, b] = P(x, 83); A.deco('box', a, b, 0.7, 14, 0.6, 6.0, WOOD2, {}); }
  bx(31, 84, 6, 4, 2.4, WOOD2, { nowin: 1 }); kit('town/barrels', 39, 88);
  { const [a, b] = P(32, 83); A.light(a, b, 4.5, '#ffc27a', 0.8, 14); }
  // crusher yard (x 42..54, z 70..94) → wall x 54 with a door z 78..82 into the ENEMY flank exit corridor
  bx(54, 73, 2, 6, 7, ROCK, { nowin: 1 }); bx(54, 88, 2, 12, 7, ROCK, { nowin: 1 });
  kit('gorge/boulder_a', 47, 90, { s: 1.1 }); bx(48, 80, 1.2, 4, 1.2, STONE);
  // ---- courtyard cover (point symmetric pairs)
  cry(57, 39, 1, 0.3); bx(61, 61, 6, 1.2, 1.2, STONE); kit('town/cart_goods', 64, 36, { rot: 1.57 });
  kit('ruin/column_fallen', 82, 45, { rot: 0.5, s: 0.9 });
  // landmarks: banners on the cliff + lamps
  kit('town/lamp_post', 46, 40); kit('town/lamp_post', 20, 62);
});
console.log(A.save());
