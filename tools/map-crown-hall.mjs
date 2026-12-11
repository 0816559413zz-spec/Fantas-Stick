// Crown Hall (id crown-hall, 2026-12-11) — capture-point map 2, ENCLOSED palace (user: closed map, castle/palace inside, not open-top).
// 120×90 m, point symmetric (red west, blue east). Every area has a roof; skylight over the point lets light in.
// Hourglass flow: rooms ("combat bowls") joined by doors/corridors (chokes). Routes per team (red; blue = rotated 180°):
//   MAIN  spawn → antechamber (pillars, statue) → 12 m main doors → throne hall point (~6 s)
//   HIGH  antechamber stair → own gallery (+4.5) along the hall's north wall, open rail = jump down onto the point
//   FLANK antechamber north door → long corridor → door in the hall's north wall ON THE ENEMY HALF (~13 s)
//   SIDE  antechamber south door → chapel → crossover door into the ENEMY flank corridor
// Point: CAP = { x: 60, z: 45, r: 8 } (throne hall centre, statue in the middle to circle around).
// Ceilings: halls 20 m (MAP-ROOMS rule 6), chapel 14 m, corridor + spawn 9 m (narrow, camera stays clear; flyers capped there).
// Run: node tools/map-crown-hall.mjs → export: node tools/headless.js --url "mapbuild.html?export=crown-hall" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 120, H = 90, CX = 60, CZ = 45, CR = 8, GY = 4.5, HH = 20;
const A = mk({ id: 'crown-hall', name: 'Crown Hall (วังมงกุฎ)', W, H, S: 1, KS: 1, dress: 1, win: '#6f86d6', sky: 'day', surf: 6,
  desc: 'แผนที่ยึดจุดในวัง ปิดหลังคาทั้งแผนที่ 120×90 ม. • จุดกลางท้องพระโรง มีช่องแสงบนหลังคา • ทางหลักประตูใหญ่ • ทางสูงระเบียงในโถง • ทางอ้อมทางเดินยาว เข้าฝั่งศัตรู • ทางข้างโบสถ์ทะลุทางอ้อมศัตรู',
  fog: ['#cfc8bc', 260, 900] });
const M = A.M; M.style = 'stone-tint';
const WL = '#5f7470', WL2 = '#4c5c59', TRIM = '#c9a45a', DARK = '#3b4442', WOOD = '#6b4630', MARB = '#d6d0c2', WAIN = '#3e4a47', GLASS = '#7f8ce0';
// marble checker floor (4 m tiles) in the halls, plain pave in corridors
A.paint((x, z) => { if (Math.hypot(x - CX, z - CZ) < CR + 0.4) return 7; const big = (x > 15 && x < 105 && z > 27 && z < 63);
  return big && (Math.floor(x / 4) + Math.floor(z / 4)) % 2 ? 7 : 6; });
// wall dressing for tall room walls (both long faces): pilasters every 6 m, dark wainscot, stained-glass windows high up
const panel = (cx, cz, sx, sz, sy) => { const alongX = sx >= sz, L = alongX ? sx : sz, T = alongX ? sz : sx, n = Math.floor(L / 6);
  if (L < 3) return;
  for (const sg of [-1, 1]) { const off = sg * (T / 2 + 0.12);
    const at = (t, w, d, h, y, c) => alongX ? A.deco('box', cx + t, cz + off, w, d, h, y, c, {}) : A.deco('box', cx + off, cz + t, d, w, h, y, c, {});
    at(0, L, 0.24, 1.3, 0, WAIN); at(0, L, 0.3, 0.3, 1.3, TRIM); at(0, L, 0.3, 0.5, sy - 2.2, TRIM);
    for (let i = 0; i <= n; i++) { const t = -L / 2 + 0.5 + i * (L - 1) / Math.max(1, n); at(t, 0.9, 0.36, sy - 0.2, 0, MARB); }
    if (sy >= 14) for (let i = 0; i < n; i++) { const t = -L / 2 + 0.5 + (i + 0.5) * (L - 1) / Math.max(1, n); at(t, 2.2, 0.1, 5, 10.5, GLASS); at(t, 2.8, 0.2, 0.4, 15.5, TRIM); } } };
const ceil = (x0, z0, x1, z1, h, zmax = 99) => A.ceil(x0, z0, x1, z1, h, zmax);
const roof = (x0, z0, x1, z1, h, c = DARK) => A.deco('box', (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0.8, h, c, {});

// ---- throne hall (x 42..78, z 31..59): roof 20 with a skylight over the point, statue, point ring, 4 big columns
ceil(42, 31, 78, 59, HH - 0.5);
roof(42, 31, 78, 40, HH); roof(42, 50, 78, 59, HH); roof(42, 40, 53, 50, HH); roof(67, 40, 78, 50, HH);
for (const x of [53, 67]) A.deco('box', x, 45, 0.8, 10, 1.6, HH - 0.6, TRIM, {});   // skylight frame
for (const z of [40, 50]) A.deco('box', 60, z, 14, 0.8, 1.6, HH - 0.6, TRIM, {});
A.cyl(CX, CZ, 6, 0.6, MARB);                                     // basin step
A.cyl(CX, CZ, 2.2, 5.5, MARB, { y: 0.6 });                       // statue column (circle it)
A.obj({ t: 'cone', x: CX, z: CZ, sx: 3.2, sz: 3.2, sy: 2.2, y: 6.0, c: TRIM, col: 0 });   // crown
for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; A.deco('box', CX + Math.cos(a) * CR, CZ + Math.sin(a) * CR, 1.1, 0.45, 0.06, 0.01, i % 2 ? TRIM : '#7d6a9c', { rot: -a }); }
A.light(CX, CZ, 12, '#fff0d0', 1.8, 34);

sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z), rr = r => r + k * Math.PI;
  const bx = (x, z, sx, sz, sy, c, o = {}) => { const [a, b] = P(x, z); A.box(a, b, sx, sz, sy, c, o); };
  const B = (x0, z0, x1, z1, sy, c, o = {}) => { bx((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, sy, c, o);   // box by corners (+ wall dressing for tall room walls)
    if (sy >= 9 && !o.nowin && !o.y && !o.plain) { const [a, b] = P((x0 + x1) / 2, (z0 + z1) / 2); panel(a, b, x1 - x0, z1 - z0, sy); } };
  const kit = (id, x, z, o = {}) => { const [a, b] = P(x, z); A.kit(id, a, b, Object.assign({}, o, { rot: rr(o.rot || 0) })); };
  const C = (x0, z0, x1, z1, h) => { const a = P(x0, z0), b = P(x1, z1); ceil(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), h); };
  const R = (x0, z0, x1, z1, h, c) => { const a = P(x0, z0), b = P(x1, z1); roof(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), h, c); };
  const L = (x, z, y, c, i, d) => { const [a, b] = P(x, z); A.light(a, b, y, c, i, d); };
  const team = k ? '#3d5fa8' : '#a83d3d';
  // ---- outer shell + solid masses (22 m, no windows)
  B(0, 0, 120, 4, 22, WL2, { nowin: 1 }); B(0, 4, 4, 86, 22, WL2, { nowin: 1 });
  B(4, 4, 16, 26, 22, WL2, { nowin: 1 }); B(16, 4, 72, 14, 22, WL2, { nowin: 1 });   // NW mass + strip north of the corridor
  B(4, 26, 14, 33, 22, WL2, { nowin: 1 }); B(4, 57, 16, 86, 22, WL2, { nowin: 1 });   // beside spawn
  B(42, 22, 66, 30, 22, WL2, { nowin: 1 });                                          // behind the gallery wall
  // ---- spawn room (x 4..14, z 33..57), roof 9, two exits east
  B(13, 33, 15, 37, 9, WL); B(13, 41, 15, 49, 9, WL); B(13, 53, 15, 57, 9, WL);
  B(13, 26, 15, 33, 22, WL2, { nowin: 1 }); B(13, 57, 15, 64, 22, WL2, { nowin: 1 }); B(4, 32, 14, 34, 22, WL2, { nowin: 1 }); B(4, 56, 14, 58, 22, WL2, { nowin: 1 });
  B(13, 33, 15, 57, 13, WL2, { y: 9, nowin: 1, plain: 1 });   // wall above the spawn doors up to the hall roof
  C(4, 34, 13, 56, 8.6); R(4, 34, 13, 56, 9);
  A.spawns(k, [[7, 40], [7, 45], [7, 50], [10.5, 42.5], [10.5, 47.5], [6, 45]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
  kit(k ? 'town/banner_blue' : 'town/banner_red', 15.6, 45, { rot: -Math.PI / 2 });
  // ---- antechamber (x 15..41, z 27..63), roof 20: pillars, statue plinth, benches, stair to the gallery
  B(14, 22, 18, 27, 20, WL); B(24, 22, 42, 27, 20, WL);          // north wall, door x 18..24 → corridor
  B(14, 63, 26, 65, 20, WL); B(32, 63, 42, 65, 20, WL);          // south wall, door x 26..32 → chapel
  C(15, 27, 41, 63, HH - 0.5); R(15, 27, 41, 63, HH);
  for (const [x, z] of [[21, 35], [34, 39], [21, 56], [34, 51]]) { const [a, b] = P(x, z); A.cyl(a, b, 2, HH, MARB); }
  B(26, 43, 30, 47, 1.4, MARB); { const [a, b] = P(28, 45); A.cyl(a, b, 1.2, 3.2, TRIM, { y: 1.4 }); }   // statue plinth (half cover)
  B(35, 58, 40, 59.2, 1.0, WOOD); B(18, 47, 19.2, 52, 1.0, WOOD);                                       // benches
  A.stair(...P(27, 33.5), ...P(40, 33.5), 4, 0, GY, WL2);
  { const [a, b] = P(28, 45); A.deco('cyl', a, b, 7, 7, 0.4, 13, TRIM, {}); A.light(a, b, 11, '#ffd9a0', 1.1, 24); }   // chandelier ring
  // ---- hall west wall (x 41..43, z 30..60): main doors z 39..51, gallery opening z 31.5..35.5 at +4.5..8.5
  B(41, 30, 43, 31.5, HH, WL); B(41, 31.5, 43, 35.5, GY, WL); B(41, 31.5, 43, 35.5, HH - 8.5, WL, { y: 8.5, plain: 1 });
  B(41, 35.5, 43, 39, HH, WL); B(41, 51, 43, 60, HH, WL); B(41, 39, 43, 51, HH - 9, WL, { y: 9, plain: 1 });
  for (const z of [38.4, 51.6]) { const [a, b] = P(43.2, z); A.cyl(a, b, 1.4, 9, TRIM); }
  { const [a, b] = P(41.8, 45); A.deco('box', a, b, 2.6, 13.4, 1.0, 9, TRIM, {}); }
  // ---- hall north wall (z 30..32, x 43..78): flank door x 66..72 (under the gallery)
  B(43, 30, 66, 32, HH, WL); B(72, 30, 78, 32, HH, WL); B(66, 30, 72, 32, HH - 4, WL, { y: 4, plain: 1 });
  // ---- own gallery (+4.5) along the north wall, x 40..77, z 32..37; open rail with gaps; columns under it
  A.floor(...P(58.5, 34.5), 37, 5, GY, GY, '#8b8798', { th: 0.5 });
  C(43, 32, 77, 37, GY - 0.6, 3.5);
  A.parapet(...P(44, 36.8), ...P(77, 36.8), GY, { seg: 4, gap: 3, h: 1.0, c: TRIM });
  for (const x of [48, 56, 64, 73]) { const [a, b] = P(x, 37.4); A.cyl(a, b, 1.0, GY - 0.3, MARB); }
  kit('town/banner_' + (k ? 'blue' : 'red'), 52, 31.2, { rot: 0 }); kit('town/banner_' + (k ? 'blue' : 'red'), 70, 31.2, { rot: 0 });
  // throne-hall columns (one pair per side; with the mirror = 4) + low cover
  { const [a, b] = P(51, 38); A.cyl(a, b, 2.6, HH, MARB); } { const [a, b] = P(51, 52); A.cyl(a, b, 2.6, HH, MARB); }
  B(57, 54.5, 62, 55.7, 1.1, WOOD);
  // carpet from the main doors to the point
  { const [a, b] = P(47.5, 45); A.deco('box', a, b, 9, 5, 0.04, 0.02, team, {}); }
  // ---- flank corridor (z 14..22, x 16..72), roof 9, beams, small health; exit x 66..72 south to the hall door
  C(16, 14, 72, 22, 8.6); R(16, 14, 72, 22, 9, WL2); C(66, 22, 72, 30, 8.6); R(66, 22, 72, 30, 9, WL2);
  B(14, 14, 16, 22, 22, WL2, { nowin: 1 });
  for (let x = 22; x < 70; x += 8) { const [a, b] = P(x, 18); A.deco('box', a, b, 0.6, 8, 0.6, 8.2, WOOD, {}); }
  kit('town/barrels', 33, 15.5); B(45, 20, 48, 21.4, 1.2, WOOD); kit('town/crates', 58, 15.6, { s: 0.8 });
  { const [a, b] = P(40, 18); A.hp(a, b, 0); }
  L(52, 18, 6.5, '#ffc98a', 0.9, 14);
  // ---- chapel (x 16..48, z 65..86), roof 14; door east (z 70..74) into the ENEMY flank corridor
  B(46, 65, 48, 70, 20, WL); B(46, 74, 48, 86, 20, WL); B(42, 59, 48, 65, 20, WL2, { nowin: 1 });
  B(46, 70, 48, 74, 16, WL, { y: 4, plain: 1 });
  C(16, 65, 46, 86, 13.6); R(16, 65, 46, 86, 14);
  for (const x of [22, 30, 38]) { B(x - 1.5, 72, x + 1.5, 73.2, 1.0, WOOD); B(x - 1.5, 78, x + 1.5, 79.2, 1.0, WOOD); }   // pews
  B(18, 74, 21, 80, 1.6, MARB);                                                                                   // altar
  L(30, 76, 9, '#c8b8ff', 1.0, 20);
});
console.log(A.save());
