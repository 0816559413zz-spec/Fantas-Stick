// Hex Keep (ป้อมหกเหลี่ยม) — hexagon TDM map with a two-floor keep and a cellar, 2026-12-10 (design: notes/TDM-MAP-DESIGN.md §Map 3).
// Hexagon (flat sides west/east, 104 m across) inside a 12 m wall. Point-symmetric (180°): red = west, blue = east.
//   keep 26×26 m in the middle: walls 6 m, 6 doors • upper gallery ring +4.5 (2 ramps in the open atrium) sees over the walls
//   cellar −4 m under the keep (big health) — reached by a covered tunnel from each courtyard, or by dropping through the hatch in the atrium
//   courtyard: one watch platform per team (+4, ramp) on its own side, stones/crates
// Run: node tools/map-hex-keep.mjs
import { mk } from './map-tdm-lib.mjs';
const W = 136, H = 136, C = 68;   // > 70k grid points = 1 m ground mesh (lighter .glb)
const A = mk({ id: 'hex-keep', name: 'Hex Keep (ป้อมหกเหลี่ยม)', W, H, sky: 'day',
  desc: 'ลานหกเหลี่ยม ป้อมกลาง 2 ชั้น (ระเบียงบนมองข้ามกำแพง) • ห้องใต้ดินใต้ป้อม (เลือดใหญ่) เข้าทางอุโมงค์หรือกระโดดลงช่องกลาง',
  lt: { hemi: ['#f0f3ff', '#5d6050', 0.72], sun: ['#fff3e0', 1.3, [-40, 95, -50]], exp: 0.84 }, fog: ['#dde6ee', 180, 700] });
const R = 60, KH = 6, GAL = 4.5, CEL = -4;
const sym = ([x, z]) => [W - x, H - z];
const inHex = (x, z, r = R) => { const dx = Math.abs(x - C), dz = Math.abs(z - C); return dx < r * 0.866 && dz < r - dx * 0.577; };   // flat sides at x = C ± r·0.866
const inCellar = (x, z) => (Math.abs(x - C) < 12.6 && Math.abs(z - C) < 6.6) || (Math.abs(z - C) < 3.6 && Math.abs(x - C) < 34);
A.terrain((x, z) => {
  if (!inHex(x, z)) return 0;
  if (inCellar(x, z)) { const d = Math.abs(x - C); return d < 20 ? CEL : CEL * (1 - (d - 20) / 14); }   // tunnel ramps up from x ±20 to ±34
  return 0;
});
A.paint((x, z) => { if (!inHex(x, z)) return 5; if (inCellar(x, z)) return 7; if (Math.abs(x - C) < 13 && Math.abs(z - C) < 13) return 6; return 4; });
const STONE = '#8f8a80', KEEP = '#7b7468', DARK = '#47423c', WOOD = '#8b5a2b', ROOF = '#5d6470', GOLD = '#d6a92c', RED = '#c8343a', BLUE = '#2d5fc4';
// outer hex wall
A.wall(A.ring(C, C, R + 0.8, 6, Math.PI / 6), { closed: 1, h: 12, th: 1.4, c: '#6d675e' });
// cellar retaining walls (clean edges), tunnel roof near the keep (covered entrance), lights
const rw = (pts, h = -CEL) => A.wall(pts, { h, th: 0.6, c: DARK, base: CEL });
for (const s of [-1, 1]) {
  rw([[C + s * 13, C - 7], [C + s * 13, C - 4]]); rw([[C + s * 13, C + 4], [C + s * 13, C + 7]]);   // cellar room end walls beside the tunnel mouth
  for (const zz of [-1, 1]) rw([[C + s * 13, C + zz * 3.9], [C + s * 20, C + zz * 3.9]]);            // tunnel sides while it is at full depth
  A.floor(C + s * 17, C, 7.6, 8.2, 0, 0, STONE, { th: 0.5 });                                         // covered tunnel stretch next to the keep
  A.light(C + s * 18, C, 1.4, '#ffb46a', 1.2, 12);
}
rw([[C - 13, C - 6.9], [C + 13, C - 6.9]]); rw([[C - 13, C + 6.9], [C + 13, C + 6.9]]);
// keep ground floor = deck over the cellar, with a 3×3 hatch in the middle
A.floor(C - 7.25, C, 11.5, 14, 0, 0, STONE, { th: 0.5 }); A.floor(C + 7.25, C, 11.5, 14, 0, 0, STONE, { th: 0.5 });
A.floor(C, C - 4.25, 3, 5.5, 0, 0, STONE, { th: 0.5 }); A.floor(C, C + 4.25, 3, 5.5, 0, 0, STONE, { th: 0.5 });
A.deco('box', C, C, 3.6, 3.6, 0.05, 0.02, GOLD);   // landing mark on the cellar floor under the hatch
// cellar: big health + pillars + torch light
A.hp(C, C, CEL, 1);   // hpc y = absolute height A.light(C, C, 2.2, '#ffb46a', 1.6, 16);
for (const [x, z] of [[C - 7, C - 3.5], [C + 7, C + 3.5]]) A.cyl(x, z, 1.4, 3.9, DARK);
// keep walls 6 m with doors: W/E walls have two side doors (the tunnel passes under the middle part), N/S one middle door
const kw = (a, b) => A.wall([a, b], { h: KH, th: 1, c: KEEP, base: 0 });
for (const s of [-1, 1]) {
  const x = C + s * 13; kw([x, C - 13], [x, C - 10]); kw([x, C - 6], [x, C + 6]); kw([x, C + 10], [x, C + 13]);
  const z = C + s * 13; kw([C - 13, z], [C - 2, z]); kw([C + 2, z], [C + 13, z]);
}
for (const [x, z] of [[C - 13, C - 13], [C + 13, C - 13], [C - 13, C + 13], [C + 13, C + 13]]) { A.cyl(x, z, 2.6, KH + 2.5, KEEP); A.deco('cone', x, z, 3.4, 3.4, 2.4, KH + 2.5, ROOF); }
// upper gallery ring (+4.5, 4.5 m wide) + inner rail; ramps up from the atrium (NW goes north, SE goes south)
A.floor(C, C - 10.25, 25, 4.5, GAL, GAL, '#a89a82'); A.floor(C, C + 10.25, 25, 4.5, GAL, GAL, '#a89a82');
A.floor(C - 10.25, C, 4.5, 16, GAL, GAL, '#a89a82'); A.floor(C + 10.25, C, 4.5, 16, GAL, GAL, '#a89a82');
const rail = (a, b) => A.wall([a, b], { h: 1.0, th: 0.3, c: GOLD, base: GAL });
rail([C - 1, C - 8], [C + 8, C - 8]); rail([C + 8, C - 8], [C + 8, C - 3]); rail([C + 8, C + 3], [C + 8, C + 8]);
rail([C + 1, C + 8], [C - 8, C + 8]); rail([C - 8, C + 8], [C - 8, C + 3]); rail([C - 8, C - 3], [C - 8, C - 8]);
A.floor(C - 6, C - 2.5, 3.6, 11, GAL, 0.1, '#b9a98c', { steps: 1 });       // NW ramp: top at the north gallery (z C−8), foot at z C+3
A.floor(C + 6, C + 2.5, 3.6, 11, 0.1, GAL, '#b9a98c', { steps: 1 });       // SE ramp (point copy)
A.hp(C - 10.25, C + 6, GAL); { const [x, z] = sym([C - 10.25, C + 6]); A.hp(x, z, GAL); }   // small health on the gallery
// courtyard: team watch platforms (+4, ramp) on the own side, stones + crates (mirrored), spawn shields
const platform = (x, z, rampDir) => {
  A.box(x, z, 10, 9, 4, '#9a8c74'); A.deco('box', x, z, 10.1, 9.1, 0.15, 4, GOLD);
  A.wall([[x - 5, z - 4.5], [x + 5, z - 4.5]], { h: 1.1, th: 0.4, c: STONE, base: 4 });
  A.floor(x, z + rampDir * 10, 4, 11, rampDir > 0 ? 4 : 0, rampDir > 0 ? 0 : 4, '#b9a98c', { steps: 1 });
};
platform(C - 30, C - 30, 1);                                   // red: north-west, ramp runs south
{ const [x, z] = sym([C - 30, C - 30]); A.box(x, z, 10, 9, 4, '#9a8c74'); A.deco('box', x, z, 10.1, 9.1, 0.15, 4, GOLD);
  A.wall([[x - 5, z + 4.5], [x + 5, z + 4.5]], { h: 1.1, th: 0.4, c: STONE, base: 4 }); A.floor(x, z - 10, 4, 11, 0, 4, '#b9a98c', { steps: 1 }); }
A.hp(C - 32, C - 31, 4); { const [x, z] = sym([C - 32, C - 31]); A.hp(x, z, 4); }
const cover = [[C - 24, C - 12, 5, 2.4, 3.4, 'r'], [C - 22, C + 16, 2.4, 6, 3.4, 'r'], [C - 36, C + 2 + 12, 4, 4, 2.4, 'c'], [C - 8, C - 26, 6, 2.4, 3.4, 'r'], [C + 6, C - 24, 3, 3, 2.4, 'c'], [C - 14, C + 30, 2.4, 5, 3.4, 'r'], [C - 40, C - 14, 3, 3, 2.4, 'c']];
for (const [x, z, sx, sz, h, k] of cover) for (const p of [[x, z], sym([x, z])]) {
  if (k === 'r') A.box(p[0], p[1], sx, sz, h, '#6f6a62', { rot: 0.1 }); else { A.box(p[0], p[1], sx, sz, h, WOOD); A.deco('box', p[0], p[1], sx + 0.06, sz + 0.06, 0.16, h - 0.1, '#5e3b1b'); }
}
// spawns (flat sides), shields, banners
const red = [[C - 46, C - 8], [C - 46, C + 8], [C - 48, C - 3], [C - 48, C + 3]];
A.spawns(0, red, Math.PI / 2); A.spawns(1, red.map(sym), -Math.PI / 2);
for (const [p, q, c] of [[[C - 40, C - 5], [C - 40, C + 5], RED], [sym([C - 40, C - 5]), sym([C - 40, C + 5]), BLUE]]) { A.wall([p, q], { h: 3.2, th: 1, c: STONE }); A.deco('box', p[0], (p[1] + q[1]) / 2, 1.1, 10.1, 0.35, 3.2, c); }   // spawn shield: stone + team stripe
A.deco('box', C - R * 0.866 + 0.2, C, 0.3, 12, 8, 0, RED); A.deco('box', C + R * 0.866 - 0.2, C, 0.3, 12, 8, 0, BLUE);
for (const p of [[C - 30, C + 20], [C - 10, C - 40], [C + 4, C - 34], [C - 22, C - 9], [C - 34, C + 36]]) for (const q of [p, sym(p)]) A.obj({ t: 'spawn', x: q[0], z: q[1], rot: Math.atan2(C - q[1], C - q[0]) });
for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3, x = C + Math.cos(a) * 46, z = C + Math.sin(a) * 46; A.light(x, z, 6, '#fff0d0', 1, 24); }
A.save();
