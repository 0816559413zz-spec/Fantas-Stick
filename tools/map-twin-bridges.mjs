// Twin Bridges (หุบสองสะพาน) — canyon TDM map, 2026-12-10 (design: notes/TDM-MAP-DESIGN.md §Map 2).
// Lens-shaped canyon 140×96 m, a winding gorge (−5 m) splits red (west) from blue (east). Point-symmetric (180° about the centre).
//   two stone bridges (north z 30, south z 80) cross the gorge — the gorge passes UNDER them (covered low route)
//   middle of the gorge = big health, reached by one long shelf ramp per side (low ground, exposed from both banks)
//   each team owns one high plateau (+4.5, ramp) that overlooks ONE bridge: red = north-west, blue = south-east
//   each team also has a small rock ledge (+2.4, jump/grab only) on its other flank
// Run: node tools/map-twin-bridges.mjs
import { mk } from './map-tdm-lib.mjs';
const W = 160, H = 120, CX = 80, CZ = 60;
const A = mk({ id: 'twin-bridges', name: 'Twin Bridges (หุบสองสะพาน)', W, H, sky: 'day',
  desc: 'หุบเขามีลำธารลึก −5 ม. คั่นกลาง • สะพาน 2 ทาง ลอดใต้สะพานได้ • เลือดใหญ่ก้นหุบ • ที่สูงฝั่งละ 1 จุด',
  lt: { hemi: ['#eef4ff', '#6b5d4a', 0.74], sun: ['#fff0d8', 1.3, [50, 90, -30]], exp: 0.84 }, fog: ['#dfe7ee', 200, 800] });
const GW = 6, GD = -5, HI = 4.5, LEDGE = 2.4;
const sym = ([x, z]) => [W - x, H - z];
const gx = z => CX + 7 * Math.sin((z - CZ) / 16);                     // gorge centre line (x) — odd around the centre, so 180° symmetric
const inLens = (x, z) => ((x - CX) / 70) ** 2 + ((z - CZ) / 48) ** 2 < 1;
const rect = (x, z, r) => x > r[0] && x < r[2] && z > r[1] && z < r[3];
const PLAT = [42, 22, 60, 38], PRAMP = [46, 38, 53, 48], SMALL = [32, 76, 44, 88];   // red side (blue = sym)
const SHELF = { z0: 36, z1: 56 };                                        // red shelf: west bank, descends toward the middle
const symR = r => [W - r[2], H - r[3], W - r[0], H - r[1]];
A.terrain((x, z) => {
  if (!inLens(x, z)) return 0;
  const dx = x - gx(z);
  if (Math.abs(dx) < GW + 1.3) return GD;   // reaches behind the bank walls (no grid spikes in front of them)
  // shelf ramps into the gorge (red: west bank z 36→56, blue: east bank z 84→64)
  if (dx > -GW - 4.5 && dx < -GW - 1.3 && z > SHELF.z0 && z < SHELF.z1) return GD * (z - SHELF.z0) / (SHELF.z1 - SHELF.z0);
  if (dx < GW + 4.5 && dx > GW + 1.3 && z < H - SHELF.z0 && z > H - SHELF.z1) return GD * (H - SHELF.z0 - z) / (SHELF.z1 - SHELF.z0);
  for (const [P, R, S] of [[PLAT, PRAMP, SMALL], [symR(PLAT), symR(PRAMP), symR(SMALL)]]) {
    if (rect(x, z, P)) return HI;
    if (rect(x, z, R)) { const red = P === PLAT; const t = red ? (z - R[1]) / (R[3] - R[1]) : (R[3] - z) / (R[3] - R[1]); return HI * (1 - t); }
    if (rect(x, z, S)) return LEDGE;
  }
  return 0;
});
A.paint((x, z) => { if (!inLens(x, z)) return 5; const dx = x - gx(z); if (Math.abs(dx) < GW + 1.3) return 5; for (const P of [PLAT, symR(PLAT), SMALL, symR(SMALL)]) if (rect(x, z, P)) return 3; return 4; });
const ROCK = '#6f6558', DARK = '#4b443c', CLIFF = '#7a6a56', WOOD = '#8b5a2b', STONEB = '#a39a8a', GOLD = '#d6a92c';
// canyon wall round the lens (16 m, tilted look from two layers)
A.wall(A.ring(CX, CZ, a => 1 / Math.sqrt((Math.cos(a) / 70.6) ** 2 + (Math.sin(a) / 48.6) ** 2), 64), { closed: 1, h: 16, th: 1.6, c: CLIFF });
// gorge retaining walls (both banks, following the curve) — gaps where the shelves come down
const bank = (side) => { let run = []; const flush = () => { if (run.length > 1) A.wall(run, { h: -GD, th: 1.2, c: DARK, base: GD }); run = []; };
  for (let z = 0; z <= H; z += 1) { const x = gx(z) + side * (GW + 0.6); if (!inLens(x, z) || (side < 0 && z > SHELF.z0 + 1 && z < SHELF.z1 + 1) || (side > 0 && z < H - SHELF.z0 - 1 && z > H - SHELF.z1 - 1)) { flush(); continue; } run.push([x, z]); } flush(); };
bank(-1); bank(1);
// plateau + ledge retaining walls (gap for the plateau ramp)
const box4 = (r, h, gap) => { const [x0, z0, x1, z1] = r, o = { h, th: 0.5, c: CLIFF, base: 0 };
  const sides = [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]];
  for (const [a, b] of sides) {
    if (gap && Math.abs(a[1] - b[1]) < 0.01 && Math.abs(a[1] - gap.z) < 0.01) { const lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); A.wall([[lo, a[1]], [gap.x0, a[1]]], o); A.wall([[gap.x1, a[1]], [hi, a[1]]], o); }
    else A.wall([a, b], o);
  } };
box4([PLAT[0] - 0.25, PLAT[1] - 0.25, PLAT[2] + 0.25, PLAT[3] + 0.25], HI, { z: PLAT[3] + 0.25, x0: PRAMP[0], x1: PRAMP[2] });
{ const R = symR(PLAT); box4([R[0] - 0.25, R[1] - 0.25, R[2] + 0.25, R[3] + 0.25], HI, { z: R[1] - 0.25, x0: W - PRAMP[2], x1: W - PRAMP[0] }); }
for (const S of [SMALL, symR(SMALL)]) box4([S[0] - 0.25, S[1] - 0.25, S[2] + 0.25, S[3] + 0.25], LEDGE);
// plateau parapets (partial cover on the edge facing the gorge)
A.wall([[PLAT[2] - 0.3, PLAT[1] + 3], [PLAT[2] - 0.3, PLAT[1] + 9]], { h: 1.1, th: 0.6, c: STONEB, base: HI });
A.wall([[PLAT[2] - 0.3, PLAT[1] + 13], [PLAT[2] - 0.3, PLAT[1] + 17]], { h: 1.1, th: 0.6, c: STONEB, base: HI });
A.wall([sym([PLAT[2] - 0.3, PLAT[1] + 3]), sym([PLAT[2] - 0.3, PLAT[1] + 9])], { h: 1.1, th: 0.6, c: STONEB, base: HI });
A.wall([sym([PLAT[2] - 0.3, PLAT[1] + 13]), sym([PLAT[2] - 0.3, PLAT[1] + 17])], { h: 1.1, th: 0.6, c: STONEB, base: HI });
// bridges: deck over the gorge (walk under it in the gorge) + side rails + end pillars
for (const bz of [32, H - 32]) {
  const x = gx(bz), rot = Math.atan(7 / 16 * Math.cos((bz - CZ) / 16));   // follow the gorge direction a little
  A.floor(x, bz, 18, 6.5, 0, 0, STONEB, { th: 0.7, rot: 0 });
  for (const s of [-1, 1]) A.wall([[x - 9, bz + s * 3.1], [x + 9, bz + s * 3.1]], { h: 1.0, th: 0.35, c: '#8c8274', base: 0 });
  for (const [px, pz] of [[x - 8.6, bz - 3.6], [x + 8.6, bz - 3.6], [x - 8.6, bz + 3.6], [x + 8.6, bz + 3.6]]) { A.cyl(px, pz, 1.2, 4, STONEB); A.deco('cyl', px, pz, 1.5, 1.5, 0.4, 4, GOLD); }
  A.hp(x, bz, GD);   // small health under the bridge (gorge floor)
  void rot;
}
// gorge bottom: stream strip + big health in the middle + a few boulders for cover
for (let z = 2; z < H - 2; z += 2) { const x = gx(z); if (inLens(x, z)) A.deco('box', x, z, 2.2, 2.3, 0.03, 0.02, '#5fb4d8', { rot: Math.atan(7 / 16 * Math.cos((z - CZ) / 16)), glow: 0 }); }
A.hp(gx(CZ), CZ, GD, 1);   // hpc y = absolute height
for (const [x, z] of [[gx(46) + 2.5, 46], [gx(H - 46) - 2.5, H - 46], [gx(20) - 2.5, 20], [gx(H - 20) + 2.5, H - 20]]) A.box(x, z, 2.4, 3.2, 2.2, DARK, { rot: 0.3 });
// banks: rocks + crates (cover 2.4–3.5 m), mirrored
const cover = [[58, 46, 2.6, 6, 3.4, 'r'], [62, 74, 5, 2.4, 2.4, 'c'], [46, 60, 3, 3, 3.4, 'r'], [22, 40, 5, 2.4, 3.4, 'r'], [24, 70, 2.6, 5, 2.4, 'c'], [60, 18, 4, 2.4, 3.4, 'r'], [64, 100, 2.6, 4.5, 3.4, 'r'], [48, 98, 3, 3, 2.4, 'c']];
for (const [x, z, sx, sz, h, k] of cover) for (const p of [[x, z], sym([x, z])]) {
  if (k === 'r') A.box(p[0], p[1], sx, sz, h, ROCK, { rot: 0.15 }); else { A.box(p[0], p[1], sx, sz, h, WOOD); A.deco('box', p[0], p[1], sx + 0.06, sz + 0.06, 0.16, h - 0.1, '#5e3b1b'); }
}
// plateau health + lights
A.hp(PLAT[0] + 5, PLAT[1] + 5, HI); { const [x, z] = sym([PLAT[0] + 5, PLAT[1] + 5]); A.hp(x, z, HI); }
for (const z of [20, 60, 100]) { A.light(gx(z), z, 3, '#9fd8ff', 1, 16); }
// spawns (red west, blue east) + shields + banners
const red = [[19, 54], [19, 66], [17, 58], [17, 62]];
A.spawns(0, red, Math.PI / 2); A.spawns(1, red.map(sym), -Math.PI / 2);
for (const [p, c] of [[[28, 60], '#c8343a'], [sym([28, 60]), '#2d5fc4']]) { A.wall([[p[0], p[1] - 4], [p[0], p[1] + 4]], { h: 3.2, th: 1, c: STONEB }); A.deco('box', p[0], p[1], 1.1, 8.1, 0.35, 3.2, c); }
A.deco('box', 10.2, 60, 0.3, 10, 8, 0, '#c8343a'); A.deco('box', W - 10.2, 60, 0.3, 10, 8, 0, '#2d5fc4');
// FFA spawns
for (const p of [[30, 50], [52, 18], [56, 50], [40, 93], [60, 66]]) for (const q of [p, sym(p)]) A.obj({ t: 'spawn', x: q[0], z: q[1], rot: Math.atan2(CZ - q[1], CX - q[0]) });
A.save();
