// Sunken Ring (วงแหวนจม) — round TDM arena, 2026-12-10 (design: notes/TDM-MAP-DESIGN.md §Map 1).
// Circle Ø117 m inside a 14 m wall. Three height layers + one underground route, point-symmetric (180°) so red (west) = blue (east):
//   pit −4 m in the middle (big health, rune circle) ← 4 diagonal ramps
//   inner ring 0 m (r 14–30) • raised ring +3.5 m (r 30–40, double-jump / ledge grab or 4 ramps from outside, gaps at N/S)
//   outer ring 0 m (r 40–58, pillars) with the spawns at W/E
//   underground: a trench along the W–E axis from each spawn side down into the pit, roofed where it passes under the raised ring
// Run: node tools/map-sunken-ring.mjs
import { mk, adiff } from './map-tdm-lib.mjs';
const W = 140, H = 140, C = 70;
const A = mk({ id: 'sunken-ring', name: 'Sunken Ring (วงแหวนจม)', W, H, sky: 'sunset',
  desc: 'สนามกลม 3 ชั้น: หลุมกลาง −4 ม. (เลือดใหญ่) • วงยก +3.5 ม. • อุโมงค์ใต้ดินจากฝั่งเกิดตรงเข้าหลุม',
  lt: { hemi: ['#ffe6cc', '#5a4a52', 0.72], sun: ['#ffd2a0', 1.25, [-60, 70, 25]], exp: 0.85 }, fog: ['#e8c9b0', 160, 700] });
const PIT = -4, RAISE = 3.5, TR = -2.5;   // heights
const polar = (x, z) => [Math.hypot(x - C, z - C), Math.atan2(z - C, x - C)];
const P = (r, a) => [C + Math.cos(a) * r, C + Math.sin(a) * r];
const DIAG = [Math.PI / 4, 3 * Math.PI / 4, -Math.PI / 4, -3 * Math.PI / 4];
const nearRay = (r, a, ang, half) => Math.abs(adiff(a, ang)) < Math.PI / 2 && Math.abs(Math.sin(adiff(a, ang)) * r) < half;
const inTrench = (x, z) => Math.abs(z - C) < 3 && Math.abs(x - C) > 11 && Math.abs(x - C) < 48;
A.terrain((x, z) => {
  const [r, a] = polar(x, z);
  if (r > 60) return 0;
  if (inTrench(x, z)) { const d = Math.abs(x - C); return d < 30 ? PIT + (TR - PIT) * (d - 11) / 19 : d < 40 ? TR : TR * (1 - (d - 40) / 8); }
  if (r < 12.9) { let ramp = false; for (const g of DIAG) if (nearRay(r, a, g, 2.6)) ramp = true; if (!ramp || r < 12) return PIT; }
  for (const g of DIAG) if (r < 21 && nearRay(r, a, g, 2.6)) return PIT * (1 - Math.max(0, r - 12) / 9);   // pit ramps
  if (r < 13.4) return PIT * (1 - (r - 12.9) / 0.5);
  if (r >= 30.6 && r < 39.4) {
    const gap = Math.abs(adiff(a, Math.PI / 2)) < 0.17 || Math.abs(adiff(a, -Math.PI / 2)) < 0.17;
    return gap ? 0 : RAISE;
  }
  if (r >= 39.4 && r < 47) for (const g of DIAG) if (nearRay(r, a, g, 2.8)) return RAISE * (1 - (r - 39.4) / 7.6);   // outer ramps
  return 0;
});
// ground colours: pit dark stone, raised ring sandstone, trench darker
A.paint((x, z) => { const [r] = polar(x, z); if (inTrench(x, z) || r < 12.6) return 7; if (r < 30) return 4; if (r < 40) return 8; return 6; });   // pit/trench dark rock • inner path • raised sand • outer paving
// retaining walls on the raised-ring cliffs (clean edge instead of a jagged grid cliff) — skip ramps, N/S gaps and the trench
const skip = (r, a) => [...DIAG.map(g => r > 35 && Math.abs(r * Math.sin(adiff(a, g))) < 3.1 && Math.abs(adiff(a, g)) < 1), Math.abs(adiff(a, Math.PI / 2)) < 0.19, Math.abs(adiff(a, -Math.PI / 2)) < 0.19,
  Math.abs(r * Math.sin(a)) < 3.4 && Math.abs(adiff(a, 0)) < 1, Math.abs(r * Math.sin(a)) < 3.4 && Math.abs(adiff(a, Math.PI)) < 1].some(Boolean);
for (const r of [29.75, 40.25]) { let run = []; const N = 160;
  const flush = () => { if (run.length > 1) A.wall(run, { h: RAISE, th: 0.5, c: '#8a6a4a', base: 0 }); run = []; };
  for (let k = 0; k <= N; k++) { const a = -Math.PI + k / N * 2 * Math.PI; if (skip(r, a)) flush(); else run.push(P(r, a)); } flush(); }
const STONE = '#4a4652', SAND = '#c9a46a', DARK = '#2e2b33', GOLD = '#d6a92c', RUNE = '#7fe3ff';
// outer wall 14 m + cap
A.wall(A.ring(C, C, 58.6, 56), { closed: 1, h: 14, th: 1.4, c: '#5a5562' });
// raised ring edges: thin gold trim (look) + broken parapets on the inner lip (partial cover for the high ground)
// (object y = lift above the ground under it, so nothing here adds RAISE/PIT)
for (const s of [0, Math.PI]) for (const [a0, a1] of [[0.25, 0.55], [0.95, 1.2], [-0.55, -0.3]]) A.wall(A.arc(C, C, 30.8, a0 + s, a1 + s, 6), { h: 1.1, th: 0.6, c: SAND, base: RAISE, curve: 1 });
// trench roof where it passes under the raised ring (walk on top at +3.5, walk under in the tunnel)
for (const sx of [-1, 1]) {
  A.floor(C + sx * 35, C, 10.6, 7.4, RAISE, RAISE, SAND, { th: 0.8 });
  A.floor(C + sx * 22, C, 3.2, 7.4, 0, 0, '#8b6a44', { th: 0.3 });                    // small foot bridge over the open trench (inner ring)
  A.light(C + sx * 35, C, 1.6, RUNE, 1.4, 14); A.light(C + sx * 44, C, 1.2, RUNE, 1, 10);
  for (const dz of [-3.3, 3.3]) A.deco('box', C + sx * 35, C + dz, 10.6, 0.25, 0.35, 1.6, RUNE, { glow: 1 });   // rune strips on the tunnel walls (look)
}
// pit: rune circle + big health
A.deco('cyl', C, C, 20, 20, 0.04, 0.02, GOLD); A.deco('cyl', C, C, 18.6, 18.6, 0.04, 0.05, '#2d2a3a');
A.deco('cyl', C, C, 9, 9, 0.04, 0.08, RUNE, { glow: 1 }); A.deco('cyl', C, C, 8, 8, 0.05, 0.09, '#2d2a3a');
A.hp(C, C, PIT, 1);   // hpc y = absolute height A.light(C, C, 3, RUNE, 1.6, 22);
// pit cover: two low stones (point-symmetric) so the pit is not a pure shooting gallery from the rim
A.box(C - 5.5, C + 4, 3, 1.6, 1.8, STONE, {}); A.box(C + 5.5, C - 4, 3, 1.6, 1.8, STONE, {});
// inner ring cover (0 m, r 14–30): stones on the diagonals off the ramps, crates in front of the N/S gaps
for (const s of [0, Math.PI]) {
  const [x1, z1] = P(24, 0.55 + s), [x2, z2] = P(24, -0.6 + s), [x3, z3] = P(21, Math.PI / 2 + 0.25 + s);
  A.box(x1, z1, 4.5, 2, 2.6, STONE, { rot: 0.55 + s }); A.box(x2, z2, 2, 4, 2.6, STONE, { rot: -0.6 + s });
  A.box(x3, z3, 3.4, 3.4, 2.2, '#8b5a2b');
}
// outer ring (0 m, r 40–58): pillars every 30°, not on the spawn axis; low walls between the ramps
for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + Math.PI / 12; const [x, z] = P(49.5, a); A.cyl(x, z, 2.4, 7, '#6a6470'); A.deco('cyl', x, z, 2.9, 2.9, 0.5, 7, GOLD); }
for (const s of [0, Math.PI]) for (const a of [1.05, -1.05]) { A.wall(A.arc(C, C, 45.5, a + s - 0.09, a + s + 0.09, 3), { h: 2.4, th: 0.9, c: STONE, curve: 1 }); }
// spawns + spawn shields (blocks the straight line from the trench/pit into the spawn)
for (const [team, s, rot] of [[0, Math.PI, Math.PI / 2], [1, 0, -Math.PI / 2]]) {
  const pts = [[54, -0.11], [54, 0.11], [56, -0.04], [56, 0.04]].map(([r, d]) => P(r, s + d));
  A.spawns(team, pts, rot);
  A.wall(A.arc(C, C, 50.5, s - 0.06, s + 0.06, 3), { h: 3.2, th: 1.0, c: STONE, curve: 1 }); { const [x, z] = P(50.5, s); A.deco('box', x, z, 1.1, 6.2, 0.35, 3.2, team ? '#2d5fc4' : '#c8343a', { rot: -s }); }
  const [bx, bz] = P(57, s); A.deco('box', bx, bz, 2, 9, 7, 0, team ? '#2d5fc4' : '#c8343a', { rot: s });   // team banner on the wall
}
// small health on the raised ring (one per side, rotated copies)
for (const a of [Math.PI / 2 + 0.35, -Math.PI / 2 + 0.35]) { const [x, z] = P(35, a); A.hp(x, z, RAISE); }
// lights round the outer ring
for (let i = 0; i < 6; i++) { const [x, z] = P(52, i * Math.PI / 3); A.light(x, z, 6, '#ffd2a0', 1, 22); }
for (let i = 0; i < 8; i++) { const [x, z] = P(i % 2 ? 44 : 53, i * Math.PI / 4 + Math.PI / 8); A.obj({ t: 'spawn', x, z, rot: Math.atan2(C - z, C - x) }); }   // FFA spawns round the outer ring
// pit rim retaining wall (clean −4 m edge), gaps for the 4 ramps
{ let run = []; const N = 96, r = 12.6; const flush = () => { if (run.length > 1) A.wall(run, { h: -PIT, th: 0.5, c: '#3a3644', base: PIT }); run = []; };
  for (let k = 0; k <= N; k++) { const a = -Math.PI + k / N * 2 * Math.PI; if (DIAG.some(g => nearRay(r, a, g, 3)) || (Math.abs(r * Math.sin(a)) < 3.4)) flush(); else run.push(P(r, a)); } flush(); }
A.save();
