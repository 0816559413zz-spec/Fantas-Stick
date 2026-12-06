// Grand Arena (ลานประลองใหญ่) — tournament arena, user plan v2 (2026-12-06, designs/arena-maps/tournament-plan.png) scaled ×1.3:
// play area 286×182 m, the two halves are NOT the same (A: big terrace + hills • B: colonnade + grab terrace + statue),
// centre: bell tower (jump pad only), sunken bowl (big health), arched aqueduct (pad west end, stairs east end, walk under it).
// Hills and the bowl are real terrain slopes; terrace / tower / aqueduct are blocks with ramps, stairs or jump pads.
// Cover count kept from the plan (user: larger, no more cover). Every piece's job is in the comment next to it.
// Run: node tools/map-grand-arena.mjs → export: python tools/serve.py (other window) then
//   node tools/headless.js --url "mapbuild.html?export=grand-arena" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=grand-arena
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const K = 1.3, PW = 220 * K, PH = 140 * K, MG = 16;          // plan coords × K • MG = stands band outside the arena wall
const W = PW + 2 * MG, H = PH + 2 * MG;
const M = MD.newMap({ id: 'grand-arena', name: 'Grand Arena (ลานประลองใหญ่)', W, H, surf: 6 });
M.desc = 'ลานประลองใหญ่ 286×182 ม. • สองฝั่งไม่เหมือนกัน • ระเบียงสูง/หอระฆัง(แท่นกระโดด)/สะพานโค้ง • แอ่งกลางมีกล่องเลือดใหญ่ • เนินหญ้า • ยังไม่ใช่ผังจริง';
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'day'; M.skirt = 0;
M.lt = { hemi: ['#e6eefc', '#5d6455', 0.62], sun: ['#fff4e2', 1.45, [50, 90, 35]], exp: 0.88 };
M.fog = ['#d6e3ee', 260, 1100];
const { nx, ny } = M;
let id = 1;
const nid = () => id++;
const P = v => v * K + MG;                                    // plan x/z → map m
const STONE = '#d6cdb8', HIGH = '#9c7f52', HIGHS = '#8d6a2c', DARK = '#3c3f4a', GRAB = '#f2c230', JUMP = '#5e6e8a', MARBLE = '#e2dccd';
const obj = o => M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o));
const deco = (t, x, z, sx, sz, sy, y, c, o = {}) => obj(Object.assign({ t, x, z, sx, sz, sy, y, c, col: 0, nosink: 1 }, o));
const box = (x, z, sx, sz, sy, c, o = {}) => obj(Object.assign({ t: 'box', x, z, sx, sz, sy, c, col: 1 }, o));
const wall = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts: pts.map(([x, z]) => [P(x), P(z)]), th: 0.8, h: 1.35, c: STONE, m: 'stone', closed: 0, curve: 0, brk: 0 }, o));
const floor = (x, z, w, d, y, y2, rot, steps, c) => M.floors.push({ id: nid(), x, z, w, d, rot, y, y2, th: 0.6, c, steps });
const lip = (x, z, sx, sz, h) => deco('box', x, z, sx + 0.06, sz + 0.06, 0.22, h - 0.25, GRAB);
const pad = (x, z, up, y = 0) => obj({ t: 'jpad', x, z, y, up });   // booster: straight up `up` m, steer onto the ledge yourself
const cube = (x, z, y = 0, big = 0) => obj({ t: 'hpc', x, z, y, big });
// plan rectangle (plan coords) → centre + size in map m
const R = (x0, z0, x1, z1) => ({ x: P((x0 + x1) / 2), z: P((z0 + z1) / 2), sx: (x1 - x0) * K, sz: (z1 - z0) * K });
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- terrain: two grass hills (A side) + the sunken bowl ----------
const HILLS = [[44, 116, 13, 3.6], [74, 124, 10, 3.0]], BOWL = [110, 76, 22, 14, -3];   // plan x, z, radius, height • bowl: outer r, floor r, depth
const sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
  const x = i * MD.C, z = j * MD.C, k = j * nx + i; let h = 0, s = 5;
  for (const [hx, hz, hr, hh] of HILLS) { const d = Math.hypot(x - P(hx), z - P(hz)) / (hr * K); if (d < 1) { const v = hh * (0.5 + 0.5 * Math.cos(Math.PI * d)); if (v > h) h = v; if (d < 0.92) s = 0; } }
  { const d = Math.hypot(x - P(BOWL[0]), z - P(BOWL[1])), r0 = BOWL[3] * K, r1 = BOWL[2] * K; if (d < r1) { h = BOWL[4] * (1 - sm((d - r0) / (r1 - r0))); s = 5; } }
  M.hg[k] = h; M.sf[k] = s;
}

// ---------- floor tiles (flat parts only) + lines ----------
const onFlat = (x, z) => HILLS.every(([hx, hz, hr]) => Math.hypot(x - P(hx), z - P(hz)) > hr * K + 6) && Math.hypot(x - P(BOWL[0]), z - P(BOWL[1])) > BOWL[2] * K + 6;
for (let x = MG; x < MG + PW - 0.1; x += 13) for (let z = MG; z < MG + PH - 0.1; z += 13) if (onFlat(x + 6.5, z + 6.5)) deco('box', x + 6.5, z + 6.5, 13, 13, 0.02, 0, (Math.round((x - MG) / 13) + Math.round((z - MG) / 13)) % 2 ? '#7f8993' : '#747e88');
deco('box', P(110), MG + 10, 0.3, 14, 0.012, 0.02, '#f2c230'); deco('box', P(110), MG + PH - 10, 0.3, 14, 0.012, 0.02, '#f2c230');   // centre line stubs (bowl in the way)

// ---------- arena wall + stands with crowd ----------
M.walls.push({ id: nid(), pts: [[MG, MG], [MG + PW, MG], [MG + PW, MG + PH], [MG, MG + PH]], th: 1.4, h: 5, c: '#4a4f5c', m: 'stone', closed: 1, curve: 0, brk: 0 });
const PPL = ['#c0392b', '#2e6da4', '#e8b33a', '#3d8b5a', '#e6e0d4', '#7a4b8f', '#d9773a', '#3a3a44', '#b85c7a'];
const stand = (ax, az, bx, bz, ox, oz, gaps = []) => {
  const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, rot = Math.atan2(-uz, ux), segs = []; let s = 0;
  for (const [g0, g1] of gaps) { segs.push([s, g0]); s = g1; } segs.push([s, L]);
  for (const [s0, s1] of segs) {
    if (s1 - s0 < 2) continue;
    const mid = (s0 + s1) / 2, len = s1 - s0, cx = ax + ux * mid, cz = az + uz * mid;
    for (let k = 0; k < 4; k++) {
      const d = 1.6 + 2 * (k + 0.5), top = 5.1 + 1.3 * (k + 1);
      deco('box', cx + ox * d, cz + oz * d, len, 2, top, 0, k % 2 ? '#5c6170' : '#686d7c', { rot });
      deco('box', cx + ox * (d - 0.85), cz + oz * (d - 0.85), len, 0.3, 0.12, top, '#e6e0d4', { rot });
      for (let t = s0 + 0.8; t < s1 - 0.6; t += 1.6 + rnd() * 0.7) {
        if (rnd() < 0.12) continue;
        const px = ax + ux * t + ox * (d + 0.2), pz = az + uz * t + oz * (d + 0.2), hg = 0.9 + rnd() * 0.25;
        deco('cyl', px, pz, 0.66, 0.66, hg + (k < 2 ? 0 : 0.35), top, PPL[(rnd() * PPL.length) | 0]);
        if (k < 2) deco('dc_dome', px, pz, 0.42, 0.42, 0.42, top + hg, '#e0b48c');
      }
    }
    deco('box', cx + ox * 10.2, cz + oz * 10.2, len, 0.8, 13.5, 0, '#4a4f5c', { rot });
    deco('box', cx + ox * 8, cz + oz * 8, len, 5, 0.3, 13.6, '#2f6f8f', { rot });
  }
};
const GZ = [70 * K - 8, 70 * K + 8];
stand(MG, MG, MG + PW, MG, 0, -1); stand(MG + PW, MG + PH, MG, MG + PH, 0, 1);
stand(MG, MG + PH, MG, MG, -1, 0, [GZ]); stand(MG + PW, MG, MG + PW, MG + PH, 1, 0, [GZ]);
for (const [x, z] of [[MG - 8, MG - 8], [MG + PW + 8, MG - 8], [MG - 8, MG + PH + 8], [MG + PW + 8, MG + PH + 8]]) { deco('box', x, z, 1.6, 1.6, 26, 0, '#3a3e48'); deco('box', x, z, 4.5, 1.3, 2.4, 25.5, '#fff1cf', { rot: Math.atan2(H / 2 - z, W / 2 - x) + Math.PI / 2 }); }
// team gates (dark openings under a lintel; the wall stays closed behind)
for (const [gx, o] of [[MG, -1], [MG + PW, 1]]) { deco('box', gx + o * 0.3, P(70), 1.6, 12, 4.4, 0, '#1e2026'); deco('box', gx, P(70), 2.4, 15, 1.4, 4.6, '#4a4f5c'); deco('box', gx - o * 0.9, P(70), 0.3, 15.4, 0.4, 4.3, GRAB); }

// ---------- spawns ----------
for (const dz of [-9, -3, 3, 9]) obj({ t: 'spawnR', x: P(8), z: P(70) + dz, rot: Math.PI / 2 });
for (const dz of [-9, -3, 3, 9]) obj({ t: 'spawnB', x: P(212), z: P(70) + dz, rot: -Math.PI / 2 });
deco('box', P(12), P(70), 24 * K, 50 * K, 0.015, 0.025, '#7d8f9e'); deco('box', P(208), P(70), 24 * K, 60 * K, 0.015, 0.025, '#9e8a7d');   // spawn zones (floor tint only)
wall([[28, 56], [28, 63]]); wall([[28, 77], [28, 84]]);                    // A: two walls = no straight shot from the middle into the spawn
for (const z of [58, 82]) { const r = R(188, z - 3, 192, z + 3); box(r.x, r.z, r.sx, r.sz, 1.35, '#a9b48e'); }   // B: planters, same job
obj({ t: 'cyl', x: P(186), z: P(70), sx: 3.2, sz: 3.2, sy: 4.5, c: MARBLE, col: 1 }); deco('dc_dome', P(186), P(70), 2.2, 2.2, 2, 4.5, '#d9b44a');   // B: statue = full cover in the spawn mouth

// ---------- [1] A: big terrace 3.5 m — ramp from the A side, stairs down toward the bowl, jump pad up from the bowl rim ----------
{ const r = R(36, 4, 96, 24); box(r.x, r.z, r.sx, r.sz, 3.5, HIGH); deco('box', r.x, r.z, r.sx + 0.1, r.sz + 0.1, 0.1, 3.5, '#a98c5c');
  floor(P(31), P(14), 10 * K, 12 * K, 0, 3.5, Math.PI / 2, 0, HIGHS);           // ramp: low end west
  floor(P(93), P(28), 6 * K, 8 * K, 3.5, 0, 0, 1, MARBLE);                      // stairs: top at the terrace edge, down south
  wall([[48, 24], [58, 24]], { h: 1.0, base: 3.5, c: MARBLE }); wall([[68, 24], [78, 24]], { h: 1.0, base: 3.5, c: MARBLE });   // parapet facing the bowl only (back stays open)
}
// ---------- [2] bell tower 6 m — jump pad only; small health on top (the risky one) ----------
{ const r = R(126, 10, 136, 20); box(r.x, r.z, r.sx, r.sz, 6, '#a8763a'); deco('box', r.x, r.z, r.sx + 0.4, r.sz + 0.4, 0.5, 6, '#7a5226');
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) deco('box', r.x + dx * (r.sx / 2 - 0.4), r.z + dz * (r.sz / 2 - 0.4), 0.8, 0.8, 3, 6.5, '#7a5226');
  deco('dc_pyr', r.x, r.z, r.sx + 1, r.sz + 1, 3, 9.6, '#2f6f8f');
  cube(r.x, r.z, 6);
  pad(r.x, r.z + r.sz / 2 + 1.8, 8.5);                                         // booster at the south foot
}
// ---------- [3] B: colonnade — cover for the walk from B to the bell tower; small health at its far end (a detour) ----------
for (let x = 150; x <= 190; x += 8) obj({ t: 'cyl', x: P(x), z: P(30), sx: 3.4, sz: 3.4, sy: 4.5, c: MARBLE, col: 1 });
deco('box', P(170), P(30), 42 * K, 3.8, 0.6, 4.5, '#cfc7b4');
cube(P(194), P(22));
// ---------- [4] sunken bowl −2 m — big health in the middle, 4 tall pillars (only cover inside) ----------
cube(P(110), P(76), 0, 1);
for (let a = 0; a < 4; a++) { const an = Math.PI / 4 + a * Math.PI / 2; obj({ t: 'cyl', x: P(110 + 12 * Math.cos(an)), z: P(76 + 12 * Math.sin(an)), sx: 2.6, sz: 2.6, sy: 4.5, c: DARK, col: 1 }); }
pad(P(63), P(24) + 1.8, 5.5);   // A terrace: booster at its foot, in the parapet gap facing the bowl
// ---------- [5] A: grass hills — the hills are the cover; small health hidden in the valley between them ----------
cube(P(59), P(121));
// ---------- [6] arched aqueduct 3 m — jump pad at the west end, stairs at the east end, walk under it ----------
{ const r = R(100, 110, 176, 118);
  floor(r.x, r.z, r.sz, r.sx, 3, 3, Math.PI / 2, 0, HIGH);                      // deck (floor slab: walk on top and under)
  for (let x = 100; x <= 176; x += 12) { const q = R(x, 110, x + 4, 118); box(q.x, q.z, q.sx, q.sz, 2.4, HIGHS); }   // piers
  deco('box', r.x, r.z - r.sz / 2 + 0.2, r.sx, 0.4, 0.9, 3.6, MARBLE); deco('box', r.x, r.z + r.sz / 2 - 0.2, r.sx, 0.4, 0.9, 3.6, MARBLE);   // low side rails (look only)
  floor(P(180), r.z, r.sz, 8 * K, 3, 0, Math.PI / 2, 1, MARBLE);               // stairs east end
  pad(P(100) - 1.8, r.z, 5);                                                    // booster at the west end of the deck
  cube(P(144), P(114));                                                          // under the deck: roofed from shooters above
}
// ---------- [7] B: grab terrace 2.4 m — climb by grabbing the yellow lip ----------
{ const r = R(150, 50, 170, 64); box(r.x, r.z, r.sx, r.sz, 2.4, DARK); lip(r.x, r.z, r.sx, r.sz, 2.4); }
// ---------- field cover (same pieces as the plan) ----------
wall([[44, 52], [50, 52], [50, 58]]);                                           // A: L wall, cover on the push from A to the bowl
wall([[62, 68], [62, 78]]);                                                     // A: low wall breaking the line spawn A ↔ bowl
{ const r = R(70, 86, 75, 91); box(r.x, r.z, r.sx, r.sz, 1.6, JUMP); }          // A: jump-up block (look over the low wall)
wall([[170, 78], [178, 78], [178, 86]]);                                        // B: L wall, cover on the push from B
wall([[138, 92], [146, 96]]);                                                   // B side of the bowl: stop at the rim before dropping in
{ const r = R(126, 42, 130, 46); box(r.x, r.z, r.sx, r.sz, 4.5, DARK); const q = R(140, 46, 144, 50); box(q.x, q.z, q.sx, q.sz, 4.5, DARK); }   // two pillars between the tower and the bowl
obj({ t: 'spawn', x: P(110), z: P(40), rot: 0 });
M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/grand-arena.json', JSON.stringify(MD.pack(M)));
console.log('grand-arena written • objs', M.objs.length, 'floors', M.floors.length, 'walls', M.walls.length, '•', W, '×', H);
