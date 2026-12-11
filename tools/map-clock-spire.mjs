// Clockwork Spire (id clock-spire, 2026-12-11) — capture-point map 3, ENCLOSED (user: next capture map closed, different playstyle
// from Crystal Quarry / Crown Hall, which both have a flat point in an open room).
// NEW PLAYSTYLE = king of the hill: the point is a raised octagon platform (+4.5) in the middle of a tall clock hall. You cannot just walk
// on: take your stair, a jump pad, or drop from your balcony (+9). Knock-backs push people OFF the point (fall to the machine floor below,
// no death). Under the platform = the machine room: a low (4 m) maze of gear pillars where flankers cross to the enemy side unseen.
// 110×80 m, point symmetric (red west, blue east). Routes per team (red; blue = rotated 180°):
//   STAIR   spawn → gear antechamber → hall west door → own stair up onto the platform (~6 s, predictable)
//   UNDER   hall floor → under the platform → enemy-side stair / pads (flank inside the hall)
//   HIGH    antechamber long stair → own balcony (+9) along the north wall → drop onto the point (6 m gap, 4.5 m down)
//   FLANK   antechamber south door → corridor along the hall → hall south door on the ENEMY half; far end door → enemy armory
// Point: CAP = { x: 55, z: 40, r: 8, y: 4.5 }. Ceilings: hall + antechamber 20, corridors/armory/spawn 9, machine room 3.9.
// Run: node tools/map-clock-spire.mjs → export: node tools/headless.js --url "mapbuild.html?export=clock-spire" --js tools/mb-export.js --quiet
import { mk, sym2 } from './map-tdm-lib.mjs';
const W = 110, H = 80, CX = 55, CZ = 40, CR = 8, PY = 4.5, BY = 9, HH = 20;
const A = mk({ id: 'clock-spire', name: 'Clockwork Spire (หอนาฬิกา)', W, H, S: 1, KS: 1, dress: 1, win: '#e0a85a', sky: 'day', surf: 6,
  desc: 'แผนที่ยึดจุดในหอนาฬิกา ปิดหลังคาทั้งแผนที่ 110×80 ม. • จุดอยู่บนแท่นแปดเหลี่ยมสูง 4.5 ม. กลางโถง (ขึ้นได้ทางบันได แท่นกระโดด หรือโดดลงจากระเบียง +9) • ใต้แท่นเป็นห้องเครื่องเตี้ย ลอดไปฝั่งศัตรูได้ • ผลักตกแท่น = หลุดจุด',
  fog: ['#d8ccc0', 220, 800] });
const M = A.M; M.style = 'stone-tint';
const BR = '#7d5446', BR2 = '#5e4036', BRZ = '#b5813f', COP = '#a0603a', WOOD = '#6b4630', IRON = '#3e3a3a', CREAM = '#d8cbb4';
A.paint((x, z) => { const inHall = x > 34 && x < 76 && z > 19 && z < 61; if (!inHall) return 6;
  if (Math.abs(x - CX) < 9 && Math.abs(z - CZ) < 9) return 7; return (Math.floor(x / 3) + Math.floor(z / 3)) % 2 ? 10 : 7; });
const ceil = (x0, z0, x1, z1, h, zmax = 99) => A.ceil(x0, z0, x1, z1, h, zmax);
const roof = (x0, z0, x1, z1, h, c = BR2) => A.deco('box', (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0.8, h, c, {});
// flat gear on a wall: face = 'x' (on a wall running along z) or 'z' (wall along x); teeth around the rim
const gear = (x, z, y, r, face, c = BRZ) => {
  const t = face === 'x' ? { rz: Math.PI / 2 } : { rx: Math.PI / 2 };
  A.obj(Object.assign({ t: 'cyl', x, z, sx: r * 2, sz: r * 2, sy: 0.35, y, c, col: 0 }, t));
  A.obj(Object.assign({ t: 'cyl', x, z, sx: r * 0.5, sz: r * 0.5, sy: 0.6, y, c: IRON, col: 0 }, t));
  const n = Math.max(8, Math.round(r * 3));
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, dy = Math.sin(a) * (r + 0.25), dh = Math.cos(a) * (r + 0.25);
    face === 'x' ? A.deco('box', x, z + dh, 0.35, 0.5, 0.5, y + dy - 0.25, c, { rot: 0 }) : A.deco('box', x + dh, z, 0.5, 0.35, 0.5, y + dy - 0.25, c, {}); }
};

// wall dressing for tall room walls (both long faces): brick pilasters with bronze caps, iron wainscot band, round amber windows up high
const AMB = '#f2b45c';
const panel = (cx, cz, sx, sz, sy) => { const alongX = sx >= sz, L = alongX ? sx : sz, T = alongX ? sz : sx, n = Math.floor(L / 6); if (L < 3) return;
  for (const sg of [-1, 1]) { const off = sg * (T / 2 + 0.12);
    const at = (t, w, d, h, y, c, o = {}) => alongX ? A.deco('box', cx + t, cz + off, w, d, h, y, c, o) : A.deco('box', cx + off, cz + t, d, w, h, y, c, o);
    at(0, L, 0.26, 1.2, 0, IRON); at(0, L, 0.3, 0.25, 1.2, BRZ); at(0, L, 0.34, 0.6, sy - 1.8, BR2); at(0, L, 0.4, 0.2, sy - 1.2, BRZ);
    for (let i = 0; i <= n; i++) { const t = -L / 2 + 0.5 + i * (L - 1) / Math.max(1, n); at(t, 1.0, 0.4, sy - 1.8, 0, BR2); at(t, 1.3, 0.5, 0.5, sy - 2.3, BRZ); }
    if (sy >= 14) for (let i = 0; i < n; i++) { const t = -L / 2 + 0.5 + (i + 0.5) * (L - 1) / Math.max(1, n), px = alongX ? cx + t : cx + off * 1.01, pz = alongX ? cz + off * 1.01 : cz + t;
      A.obj(Object.assign({ t: 'cyl', x: px, z: pz, sx: 2.4, sz: 2.4, sy: 0.12, y: 13, c: AMB, col: 0 }, alongX ? { rx: Math.PI / 2 } : { rz: Math.PI / 2 }));
      A.obj(Object.assign({ t: 'cyl', x: px, z: pz, sx: 2.9, sz: 2.9, sy: 0.08, y: 13, c: BRZ, col: 0 }, alongX ? { rx: Math.PI / 2 } : { rz: Math.PI / 2 })); } } };
// hanging chandelier: bronze ring + chains + candle posts
const chand = (x, z, y, r) => { A.deco('cyl', x, z, r * 2, r * 2, 0.3, y, BRZ, {}); A.deco('cyl', x, z, r * 2 - 0.6, r * 2 - 0.6, 0.32, y - 0.01, IRON, {});
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; A.deco('box', x + Math.cos(a) * r * 0.5, z + Math.sin(a) * r * 0.5, 0.1, 0.1, HH - y, y, IRON, {}); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; A.deco('box', x + Math.cos(a) * r, z + Math.sin(a) * r, 0.2, 0.2, 0.5, y + 0.3, AMB, {}); } };

// ---- clock hall (x 34..76, z 19..61): roof 20, skylight over the platform
ceil(33, 18, 77, 62, HH - 0.5);
roof(33, 18, 77, 32, HH); roof(33, 48, 77, 62, HH); roof(33, 32, 48, 48, HH); roof(62, 32, 77, 48, HH);
for (const [x, z, sx, sz] of [[48, 40, 0.8, 16], [62, 40, 0.8, 16], [55, 32, 14, 0.8], [55, 48, 14, 0.8]]) A.deco('box', x, z, sx, sz, 1.6, HH - 0.6, BRZ, {});
// ---- the point: octagon platform (+4.5) = two 16×16 squares (one turned 45°), machine room under it
A.floor(CX, CZ, 16, 16, PY, PY, '#8a6a4c', { th: 0.5 });
A.floor(CX, CZ, 16, 16, PY, PY, '#8a6a4c', { th: 0.5, rot: Math.PI / 4 });
ceil(CX - 8, CZ - 8, CX + 8, CZ + 8, PY - 0.6, PY - 1);
A.cyl(CX, CZ, 3, PY - 0.5, IRON);                                              // main shaft under the platform
for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; A.cyl(CX + Math.cos(a) * 5.5, CZ + Math.sin(a) * 5.5, 1.0, PY - 0.5, BR2); }
A.cyl(CX, CZ, 2.6, 1.2, BRZ, { y: PY });                                       // clock pedestal on top (circle it)
A.obj({ t: 'cyl', x: CX, z: CZ, sx: 3.6, sz: 3.6, sy: 0.3, y: PY + 1.2, c: CREAM, col: 0 });   // clock dial (flat, on the pedestal)
for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; A.deco('box', CX + Math.cos(a) * (CR - 0.3), CZ + Math.sin(a) * (CR - 0.3), 1.25, 0.35, 0.06, PY + 0.01, i % 2 ? BRZ : CREAM, { rot: Math.PI / 2 - a }); }   // point edge ring (tangential)
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; A.deco('box', CX + Math.cos(a) * 8.6, CZ + Math.sin(a) * 8.6, 0.4, 0.4, 0.5, PY, BRZ, {}); }   // edge posts (no rail: fall off)
A.light(CX, CZ, 14, '#ffe2b0', 1.8, 34);
A.light(CX, CZ, 2.2, '#ffb060', 0.9, 12);                                       // machine room glow
// clock hands on the dial, brass inlay lines on the hall floor radiating from the platform, roof beams, hanging weights
A.deco('box', CX + 0.6, CZ, 1.4, 0.18, 0.1, PY + 1.52, IRON, {}); A.deco('box', CX, CZ - 0.9, 0.14, 1.9, 0.1, PY + 1.53, IRON, {});
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; for (let d = 13; d < 21; d += 2.5) A.deco('box', CX + Math.cos(a) * d, CZ + Math.sin(a) * d, 1.6, 0.25, 0.04, 0.01, BRZ, { rot: -a }); }
for (const x of [38, 44, 66, 72]) A.deco('box', x, 40, 0.8, 42, 1.0, HH - 1.0, WOOD, {});
for (const z of [24, 56]) A.deco('box', 55, z, 42, 0.8, 1.0, HH - 1.0, WOOD, {});
for (const [x, z, h] of [[41, 47, 7], [69, 33, 7], [45, 33, 10], [65, 47, 10]]) { A.deco('box', x, z, 0.12, 0.12, HH - 1 - h, h, IRON, {}); A.deco('cyl', x, z, 1.2, 1.2, 1.6, h - 1.6, IRON, {}); }   // chains + counterweights
// machine room: gear wheels lying on the floor (half cover), pipes along the shaft
for (const [x, z, r] of [[50.5, 44, 1.4], [59.5, 36, 1.4]]) { A.cyl(x, z, r * 2, 1.0, BRZ); A.cyl(x, z, r * 0.6, 1.25, IRON); }
A.deco('cyl', CX, CZ, 3.6, 3.6, 0.4, 1.5, BRZ, {}); A.deco('cyl', CX, CZ, 3.6, 3.6, 0.4, 3.2, BRZ, {});

sym2(W, H, (T, k) => {
  const P = (x, z) => T(x, z), rr = r => r + k * Math.PI;
  const B = (x0, z0, x1, z1, sy, c, o = {}) => { const a = P(x0, z0), b = P(x1, z1); A.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), sy, c, o); };
  const kit = (id, x, z, o = {}) => { const [a, b] = P(x, z); A.kit(id, a, b, Object.assign({}, o, { rot: rr(o.rot || 0) })); };
  const C = (x0, z0, x1, z1, h, zmax) => { const a = P(x0, z0), b = P(x1, z1); ceil(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), h, zmax); };
  const R = (x0, z0, x1, z1, h, c) => { const a = P(x0, z0), b = P(x1, z1); roof(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), h, c); };
  const L = (x, z, y, c, i, d) => { const [a, b] = P(x, z); A.light(a, b, y, c, i, d); };
  const G = (x, z, y, r, face) => { const [a, b] = P(x, z); gear(a, b, y, r, face); };
  const team = k ? '#3d5fa8' : '#a83d3d';
  const _B = B;
  const BB = (x0, z0, x1, z1, sy, c, o = {}) => { _B(x0, z0, x1, z1, sy, c, o); if (sy >= 9 && !o.nowin && !o.y && !o.plain) { const [a, b] = P((x0 + x1) / 2, (z0 + z1) / 2); panel(a, b, Math.abs(x1 - x0), Math.abs(z1 - z0), sy); } };
  // ---- outer shell + solid masses
  B(0, 0, 110, 8, 22, BR2, { nowin: 1 }); B(0, 8, 3, 72, 22, BR2, { nowin: 1 });
  B(3, 8, 14, 30, 22, BR2, { nowin: 1 }); B(3, 50, 14, 63, 22, BR2, { nowin: 1 });
  // ---- spawn (x 3..12, z 30..50), roof 9, exits z 33..37 / 43..47
  B(12, 30, 14, 33, 9, BR); B(12, 37, 14, 43, 9, BR); B(12, 47, 14, 50, 9, BR); B(12, 30, 14, 50, 13, BR2, { y: 9, nowin: 1, plain: 1 });
  B(3, 29, 12, 31, 22, BR2, { nowin: 1 }); B(3, 49, 12, 51, 22, BR2, { nowin: 1 });
  C(3, 31, 12, 49, 8.6); R(3, 31, 12, 49, 9);
  A.spawns(k, [[6, 35], [6, 40], [6, 45], [9.5, 37.5], [9.5, 42.5], [5, 40]].map(([x, z]) => P(x, z)), k ? Math.PI / 2 : -Math.PI / 2);
  kit(k ? 'town/banner_blue' : 'town/banner_red', 14.6, 40, { rot: -Math.PI / 2 });
  // ---- gear antechamber (x 14..32, z 19..61), roof 20
  BB(18, 17, 34, 19, HH, BR); BB(14, 61, 18, 63, HH, BR); BB(24, 61, 34, 63, HH, BR);   // north wall (door x 14..18 → armory), south wall (door x 18..24 → corridor)
  C(14, 19, 32, 61, HH - 0.5); R(14, 19, 32, 61, HH);
  A.stair(...P(18.5, 22), ...P(32, 22), 4, 0, BY, BR2, { bc: BR2 });                         // long stair to the balcony (+9)
  for (const [x, z] of [[20, 32], [27, 50]]) { const [a, b] = P(x, z); A.cyl(a, b, 2, HH, CREAM); }
  B(22, 39, 26, 41.2, 1.2, WOOD); kit('town/barrels', 29, 31); B(17, 53, 19.2, 57, 1.2, WOOD);
  G(14.3, 45, 7, 3.2, 'x'); G(14.3, 37, 12, 2.2, 'x');
  L(24, 40, 12, '#ffd59a', 1.0, 22);
  // ---- hall west wall (x 32..34): main door z 36..44, balcony opening z 19..25 at +9..12.5
  BB(32, 17, 34, 19, HH, BR); B(32, 19, 34, 25, BY, BR); B(32, 19, 34, 25, HH - 12.5, BR, { y: 12.5, plain: 1 });
  BB(32, 25, 34, 36, HH, BR); BB(32, 44, 34, 63, HH, BR); B(32, 36, 34, 44, HH - 8, BR, { y: 8, plain: 1 });
  { const [a, b] = P(34.2, 40); A.deco('box', a, b, 0.4, 8.6, 0.8, 8, BRZ, {}); }
  // ---- hall south wall (z 61..63, x 34..78): flank door x 62..68
  BB(34, 61, 62, 63, HH, BR); BB(68, 61, 78, 63, HH, BR); B(62, 61, 68, 63, HH - 4.5, BR, { y: 4.5, plain: 1 });
  G(45, 60.8, 12, 4, 'z'); G(52, 60.8, 7.5, 2.2, 'z');
  // ---- own balcony (+9) along the north wall west half x 34..55, z 19..25; rail with gaps
  A.floor(...P(44.5, 22), 21, 6, BY, BY, '#7a5a40', { th: 0.6 });
  A.parapet(...P(35, 24.8), ...P(55, 24.8), BY, { seg: 3.5, gap: 3, h: 1.0, c: BRZ });
  for (const x of [38, 46, 54]) { const [a, b] = P(x, 24.6); A.deco('box', a, b, 0.5, 0.5, BY, 0, IRON, {}); }
  kit('town/banner_' + (k ? 'blue' : 'red'), 44, 19.2, { rot: 0, y: BY });
  // ---- own stair onto the platform (west side) + jump pad (north side)
  A.stair(...P(37, 40), ...P(47.2, 40), 4, 0, PY, BR2, { bc: BR2 });
  { const [a, b] = P(55, 29.5); A.pad(a, b, 6.5, 0); }
  // hall floor cover (around the machine room)
  B(40, 28, 44, 29.2, 1.2, WOOD); kit('town/barrels', 66, 26); B(43, 52, 44.2, 56, 1.2, WOOD);
  // ---- flank corridor (z 63..72, x 14..70), roof 9; door x 62..68 north into the hall (enemy half); far end door → enemy armory
  B(14, 72, 110, 80, 22, BR2, { nowin: 1 }); B(3, 63, 14, 72, 22, BR2, { nowin: 1 });
  B(68, 63, 70, 64.5, 9, BR); B(68, 69.5, 70, 72, 9, BR);    // door x 68..70 z 64.5..69.5 → enemy armory
  B(68, 63, 70, 72, 13, BR2, { y: 9, nowin: 1, plain: 1 });
  C(14, 63, 68, 72, 8.6); R(14, 63, 68, 72, 9, BR2);
  for (let x = 20; x < 66; x += 8) { const [a, b] = P(x, 67.5); A.deco('box', a, b, 0.6, 9, 0.6, 8.2, WOOD, {}); }
  kit('town/barrels', 30, 70.5); B(44, 64, 47, 65.4, 1.2, WOOD); { const [a, b] = P(38, 67.5); A.hp(a, b, 0); }
  L(50, 67.5, 6.5, '#ffc98a', 0.9, 14);
  // ---- armory (x 14..40, z 8..17), roof 9: door from the antechamber (x 14..18), east end opens into the enemy flank corridor
  C(14, 8, 40, 17, 8.6); R(14, 8, 40, 17, 9, BR2); B(14, 17, 40, 19, 13, BR2, { y: 9, nowin: 1, plain: 1 });
  B(22, 10, 25, 11.4, 1.2, WOOD); kit('town/barrels', 33, 15); G(27, 8.2, 5, 2.4, 'z');
  // ---- more content (round 2, user: more detail + content)
  // hall: scaffold perch (+2.4, ledge tier) by the pad — double jump from it reaches the platform; gear crates; workbench
  BB(42, 30, 46, 34, 2.4, WOOD, { nowin: 1 }); for (const [x, z] of [[42.2, 30.2], [45.8, 30.2], [42.2, 33.8], [45.8, 33.8]]) { const [a, b] = P(x, z); A.deco('box', a, b, 0.3, 0.3, 2.4, 0, IRON, {}); }
  B(60, 54, 63, 55.4, 1.3, WOOD); { const [a, b] = P(61.5, 54.7); A.deco('box', a, b, 2.6, 0.9, 0.2, 1.3, IRON, {}); }
  { const [a, b] = P(48, 56); A.cyl(a, b, 2.8, 1.1, BRZ); A.cyl(a, b, 0.9, 1.3, IRON); }   // spare gear wheel lying flat (half cover)
  kit('town/crates', 37, 54, { s: 0.8 }); kit('town/barrels', 71, 57, { s: 0.9 });
  // balcony: crate cover + small health at the far end
  kit('town/crates', 40, 21, { y: BY, s: 0.75 }); { const [a, b] = P(53, 21.5); A.hp(a, b, BY); }
  // antechamber: big clock face on the south wall, chandelier, workbenches, gear racks
  { const [a, b] = P(23, 60.7); A.obj({ t: 'cyl', x: a, z: b, sx: 7, sz: 7, sy: 0.3, y: 10, c: CREAM, col: 0, rx: Math.PI / 2 }); A.obj({ t: 'cyl', x: a, z: b, sx: 7.8, sz: 7.8, sy: 0.2, y: 10, c: BRZ, col: 0, rx: Math.PI / 2 });
    A.deco('box', a, b + (k ? 0.3 : -0.3), 0.3, 0.15, 2.8, 10, IRON, {}); A.deco('box', a + 1, b + (k ? 0.3 : -0.3), 2.2, 0.15, 0.3, 10, IRON, {}); }
  { const [a, b] = P(23, 40); chand(a, b, 13, 3); }
  B(28, 56, 31, 57.2, 1.1, WOOD); B(15, 26, 16.2, 30, 1.1, WOOD);
  for (const z of [44, 48]) { const [a, b] = P(31.6, z); A.deco('box', a, b, 0.6, 3, 4, 0, WOOD, {}); for (const y of [1.2, 2.6]) G(31.4, z, y + 0.6, 0.6, 'x'); }
  // corridor: copper pipes along the wall, steam valves, lamps
  for (const y of [5.5, 6.3]) { const [a, b] = P(41, 71.4); A.obj({ t: 'cyl', x: a, z: b, sx: 0.5, sz: 0.5, sy: 54, y, c: COP, col: 0, rz: Math.PI / 2 }); }
  for (const x of [24, 40, 56]) { const [a, b] = P(x, 71.2); A.deco('cyl', a, b, 0.9, 0.9, 0.9, 5.4, BRZ, {}); A.deco('box', a, b, 0.2, 0.2, 5.4, 0, COP, {}); }
  for (const x of [28, 52]) kit('town/lamp_wall', x, 63.4, { rot: Math.PI, y: 4 });
  // armory: weapon racks, crates, small health, lamp
  for (const x of [17, 21]) { B(x, 8.3, x + 3, 9.2, 2.2, WOOD); for (let i = 0; i < 4; i++) { const [a, b] = P(x + 0.5 + i * 0.7, 9.4); A.deco('box', a, b, 0.08, 0.08, 1.8, 0.3, IRON, {}); } }
  kit('town/crates', 30, 12, { s: 0.8 }); { const [a, b] = P(36, 12.5); A.hp(a, b, 0); }
  L(27, 12.5, 6.5, '#ffc98a', 0.8, 14);
});
console.log(A.save());
