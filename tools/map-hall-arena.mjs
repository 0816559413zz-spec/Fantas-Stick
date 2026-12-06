// Hall Arena v2 (2026-12-07: layered high ground 1.2 / 2.4–3 / 4.5 / 7 m, walls 12 m, plan designs/arena-maps/hall-plan-v2.png)
// Hall Arena (ห้องโถงประลอง) — arena map 1 (user 2026-12-07, from the 3 class-skill arena pictures + approved top view
// designs/arena-maps/hall-plan.png): closed hall 120×80 m, 9 m walls with team banners, crowd stands above the walls,
// plain light grey-blue tile floor, balconies 3 m on the long walls (stairs or booster up, offset between N and S),
// throne stage 1.2 m on the north wall, green circle in the middle with the big health cube (no cover inside),
// 9 cover pieces (wood crates / dark stone), sides NOT the same. Plan coords = metres inside the hall (0..120, 0..80).
// Run: node tools/map-hall-arena.mjs → export: python tools/serve.py (other window) then
//   node tools/headless.js --url "mapbuild.html?export=hall-arena" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=hall-arena
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const PW = 120, PH = 80, MG = 16, WH = 12, BH = 3;            // hall size, stands band, wall height, balcony height
const W = PW + 2 * MG, H = PH + 2 * MG;
const M = MD.newMap({ id: 'hall-arena', name: 'Hall Arena (ห้องโถงประลอง)', W, H, surf: 6 });
M.desc = 'ห้องโถงประลอง 120×80 ม. • ระเบียง 3 ม. บนผนัง (บันได/booster) • เวทีบัลลังก์ • วงกลางกล่องเลือดใหญ่ • cover 9 ชิ้น สองฝั่งไม่เหมือนกัน';
M.nosurf = 1;   // user: no sand/wood texture on blocks — flat clean colours like the reference pictures
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'day'; M.skirt = 0;
M.lt = { hemi: ['#eef2fa', '#6a6458', 0.7], sun: ['#fff1dc', 1.35, [40, 95, 30]], exp: 0.82 };
M.fog = ['#d9e2ec', 220, 900];
const { nx, ny } = M;
for (let k = 0; k < nx * ny; k++) { M.hg[k] = 0; M.sf[k] = 6; }
let id = 1;
const nid = () => id++;
const X = v => v + MG;                                        // plan → map m
const FLOOR = '#7d8ea3', LINE = '#62758c', WALLC = '#6e6a74', BAL = '#8f8676', BALT = '#a39a88', WOOD = '#8b5a2b', WOODD = '#5e3b1b', STONE = '#3d4450', GOLD = '#d6a92c', RAIL = '#e2dccd';
const TEAM = ['#c8343a', '#2d5fc4', '#3b9a4a', '#d6a92c'];
const obj = o => M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o));
const deco = (t, x, z, sx, sz, sy, y, c, o = {}) => obj(Object.assign({ t, x: X(x), z: X(z), sx, sz, sy, y, c, col: 0, nosink: 1 }, o));
const box = (x, z, sx, sz, sy, c, o = {}) => obj(Object.assign({ t: 'box', x: X(x), z: X(z), sx, sz, sy, c, col: 1 }, o));
const wall = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts: pts.map(([x, z]) => [X(x), X(z)]), th: 0.5, h: 1.0, c: RAIL, m: 'stone', closed: 0, curve: 0, brk: 0 }, o));
const floor = (x, z, w, d, y, y2, steps, c, rot = 0) => M.floors.push({ id: nid(), x: X(x), z: X(z), w, d, rot, y, y2, th: 0.6, c, steps });   // rot π/2: low-z end → west
const pad = (x, z, up, y = 0) => obj({ t: 'jpad', x: X(x), z: X(z), y, up });   // booster: straight up `up` m, steer onto the ledge yourself
const cube = (x, z, y = 0, big = 0) => obj({ t: 'hpc', x: X(x), z: X(z), y, big });
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- floor: one plain colour + thin lines every 10 m + centre line ----------
deco('box', PW / 2, PH / 2, PW, PH, 0.02, 0, FLOOR);
for (let x = 10; x < PW; x += 10) deco('box', x, PH / 2, 0.12, PH, 0.01, 0.02, x === 60 ? '#e6edf4' : LINE, x === 60 ? { sx: 0.3 } : {});
for (let z = 10; z < PH; z += 10) deco('box', PW / 2, z, PW, 0.12, 0.01, 0.02, LINE);

// ---------- hall walls 9 m + banners + gates ----------
M.walls.push({ id: nid(), pts: [[MG, MG], [MG + PW, MG], [MG + PW, MG + PH], [MG, MG + PH]], th: 1.4, h: WH, c: WALLC, m: 'stone', closed: 1, curve: 0, brk: 0 });
deco('box', PW / 2, -0.75, PW + 1.4, 0.2, 0.5, WH, '#4f4b55'); deco('box', PW / 2, PH + 0.75, PW + 1.4, 0.2, 0.5, WH, '#4f4b55');   // wall caps (look)
const banner = (x, z, nx, c) => {   // nx: wall normal axis 'z' (N/S walls) or 'x' (E/W walls)
  const along = nx === 'z' ? [3, 0.12] : [0.12, 3], fr = nx === 'z' ? [3.4, 0.1] : [0.1, 3.4];
  deco('box', x, z, fr[0], fr[1], 7.4, 4.3, GOLD); deco('box', x + (nx === 'x' ? Math.sign(PW / 2 - x) * 0.05 : 0), z + (nx === 'z' ? Math.sign(PH / 2 - z) * 0.05 : 0), along[0], along[1], 7, 4.5, c);
};
for (let i = 0, x = 9; x < PW; x += 14, i++) { banner(x, 0.75, 'z', TEAM[i % 4]); banner(PW - x, PH - 0.75, 'z', TEAM[(i + 2) % 4]); }
for (const z of [12, 24, 56, 68]) { banner(0.75, z, 'x', TEAM[0]); banner(PW - 0.75, z, 'x', TEAM[1]); }
for (const [gx, o, c] of [[0, -1, TEAM[0]], [PW, 1, TEAM[1]]]) {   // team gates: dark opening, team frame, lintel (wall stays solid behind)
  deco('box', gx - o * 0.75, 40, 0.3, 14, 6, 0, '#16181d'); deco('box', gx - o * 0.8, 40, 0.35, 16, 0.8, 6, c);
  deco('box', gx - o * 0.8, 32.2, 0.35, 0.8, 6, 0, c); deco('box', gx - o * 0.8, 47.8, 0.35, 0.8, 6, 0, c);
  deco('box', gx - o * 3, 40, 6, 12, 0.015, 0.03, c, { sx: 6 });   // spawn zone tint
}

// ---------- stands above the walls with crowd ----------
const PPL = ['#c0392b', '#2e6da4', '#e8b33a', '#3d8b5a', '#e6e0d4', '#7a4b8f', '#d9773a', '#3a3a44', '#b85c7a'];
const stand = (ax, az, bx, bz, ox, oz) => {
  const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, rot = Math.atan2(-uz, ux), cx = (ax + bx) / 2, cz = (az + bz) / 2;
  for (let k = 0; k < 6; k++) {
    const d = 1.6 + 2 * (k + 0.5), top = WH + 0.3 + 1.3 * (k + 1);
    deco('box', cx + ox * d, cz + oz * d, L, 2, top, 0, k % 2 ? '#5c5866' : '#68646f', { rot });
    deco('box', cx + ox * (d - 0.85), cz + oz * (d - 0.85), L, 0.3, 0.12, top, '#e6e0d4', { rot });
    for (let t = 0.8; t < L - 0.6; t += 1.5 + rnd() * 0.7) {
      if (rnd() < 0.1) continue;
      const px = ax + ux * t + ox * (d + 0.2), pz = az + uz * t + oz * (d + 0.2), hg = 0.9 + rnd() * 0.25;
      deco('cyl', px, pz, 0.66, 0.66, hg, top, PPL[(rnd() * PPL.length) | 0]);
      deco('dc_dome', px, pz, 0.42, 0.42, 0.42, top + hg, '#e0b48c');
    }
  }
  deco('box', cx + ox * 14.4, cz + oz * 14.4, L, 0.8, WH + 11, 0, '#4f4b55', { rot });
  deco('box', cx + ox * 11.5, cz + oz * 11.5, L, 6.5, 0.3, WH + 11.1, '#7a2a35', { rot });
};
stand(0, 0, PW, 0, 0, -1); stand(PW, PH, 0, PH, 0, 1); stand(0, PH, 0, 0, -1, 0); stand(PW, 0, PW, PH, 1, 0);
for (const [x, z] of [[-8, -8], [PW + 8, -8], [-8, PH + 8], [PW + 8, PH + 8]]) { deco('box', x, z, 1.6, 1.6, 32, 0, '#3a3e48'); deco('box', x, z, 4.5, 1.3, 2.4, 31.5, '#fff1cf', { rot: Math.atan2(PH / 2 - z, PW / 2 - x) + Math.PI / 2 }); }

// ---------- spawns ----------
for (const z of [34, 38, 42, 46]) { obj({ t: 'spawnR', x: X(5), z: X(z), rot: Math.PI / 2 }); obj({ t: 'spawnB', x: X(PW - 5), z: X(z), rot: -Math.PI / 2 }); }

// ---------- balconies 3 m on the long walls (N and S offset, rail on the open edge, gaps at stairs / boosters) ----------
const balcony = (x0, x1, north, gaps) => {
  const z = north ? 2.25 : PH - 2.25, edge = north ? 4.5 : PH - 4.5;
  box((x0 + x1) / 2, z, x1 - x0, 4.5, BH, BAL); deco('box', (x0 + x1) / 2, z, x1 - x0 + 0.08, 4.58, 0.12, BH, BALT);
  deco('box', (x0 + x1) / 2, edge + (north ? -0.1 : 0.1), x1 - x0 + 0.1, 0.22, 0.2, BH - 0.2, '#f2c230');   // yellow lip = grab edge
  let s = x0; for (const [g0, g1] of [...gaps, [x1, x1]]) { if (g0 - s > 1) wall([[s, edge + (north ? -0.3 : 0.3)], [g0, edge + (north ? -0.3 : 0.3)]], { base: BH }); s = g1; }
  for (let x = x0 + 4; x < x1 - 2; x += 8) deco('box', x, edge + (north ? -0.15 : 0.15), 0.6, 0.6, BH, 0, '#7a7264');   // pillars under the lip (look)
};
balcony(8, 44, true, [[9, 13.5]]);          // N-west: stairs at its west end
balcony(72, 106, true, [[87.5, 92.5]]);     // N-east: booster only
balcony(16, 52, false, [[31.5, 36.5]]);     // S-west: booster only
balcony(76, 112, false, [[86.5, 93.5], [106.5, 111]]);   // S-east: stairs at its east end, ramp to the blue 4.5 platform
floor(11, 8, 4, 7, BH, 0, 1, RAIL);         // stairs N-west: top at the balcony (north), down south
floor(109, 72, 4, 7, 0, BH, 1, RAIL);       // stairs S-east: top at the balcony (south)
pad(90, 6.3, 5.5);                          // booster N-east (in the rail gap)
pad(34, PH - 6.3, 5.5);                     // booster S-west
cube(80, 10);                               // small health N-east: open floor between the royal box booster and the blue N balcony (red already has one on its 4.5 terrace)
cube(98, 71);                               // small health S-east: blue side, near the stairs

// ---------- throne stage 1.2 m on the north wall (between the balconies) ----------
box(60, 3.5, 18, 7, 1.2, '#7a2a35'); deco('box', 60, 3.5, 18.1, 7.1, 0.1, 1.2, '#8e3442');
deco('box', 60, 6.9, 18.2, 0.3, 0.18, 1.1, GOLD);
deco('box', 60, 1.4, 6, 2.2, 1.0, 1.3, GOLD); deco('box', 60, 0.9, 6, 0.8, 4.2, 1.3, GOLD); deco('box', 60, 1.5, 4.4, 1.6, 0.25, 2.3, '#b5222f');   // throne (look; stage is the cover)
deco('box', 60, 9.5, 6, 5, 0.02, 0.03, '#a8323d');   // carpet in front
// ---------- royal box 7 m over the stage: booster only (on the stage front, shoots up 8 m), sees the whole hall ----------
floor(60, 2.75, 16, 5.5, 7, 7, 0, '#6a3f9a');
deco('box', 60, 2.75, 16.1, 5.6, 0.1, 7, '#7b4fb0');
for (const x of [52.6, 67.4]) box(x, 5, 0.9, 0.9, 7, GOLD);                       // front posts (back rests on the wall)
wall([[52, 5.3], [57.5, 5.3]], { base: 7, c: GOLD, h: 1.0, th: 0.35 }); wall([[62.5, 5.3], [68, 5.3]], { base: 7, c: GOLD, h: 1.0, th: 0.35 });   // rail, gap over the booster
wall([[52.2, 0.8], [52.2, 5.3]], { base: 7, c: GOLD, h: 1.0, th: 0.35 }); wall([[67.8, 0.8], [67.8, 5.3]], { base: 7, c: GOLD, h: 1.0, th: 0.35 });
deco('dc_pyr', 60, 2.75, 17, 6.5, 2.6, 10.6, '#7a2a35'); for (const x of [52.6, 67.4]) deco('box', x, 5, 0.5, 0.5, 3.6, 8, GOLD);   // canopy (look)
pad(60, 6.2, 8, 1.2);

// ---------- red: two-step terrace — 2.4 m (grab the yellow lip) → stairs → 4.5 m (small health on top) ----------
box(33, 22, 18, 12, 2.4, '#b8956a'); deco('box', 33, 22, 18.1, 12.1, 0.1, 2.4, '#c9a46a');
deco('box', 33, 28.05, 18.1, 0.22, 0.2, 2.2, '#f2c230'); deco('box', 42.05, 22, 0.22, 12.1, 0.2, 2.2, '#f2c230');
box(32, 20, 8, 6, 4.5, '#c06a2a'); deco('box', 32, 20, 8.1, 6.1, 0.1, 4.5, '#d9772e');
floor(38, 20, 4, 4, 4.5, 2.4, 1, RAIL, Math.PI / 2);                              // stairs: top at the 4.5 block (west), down east onto the 2.4 terrace
wall([[28, 23.2], [33, 23.2]], { base: 4.5, h: 1.0 });                            // half parapet facing the circle
cube(30.5, 21, 4.5);

// ---------- blue: 4.5 m platform, ramp up from the S-east balcony, parapet facing the middle ----------
box(90, 55, 12, 10, 4.5, '#c06a2a'); deco('box', 90, 55, 12.1, 10.1, 0.1, 4.5, '#d9772e');
wall([[84.3, 50.3], [95.7, 50.3]], { base: 4.5, h: 1.0 });
floor(90, 67.75, 6, 15.5, 4.5, BH, 0, '#b78a55');                                 // ramp: 4.5 at the platform (north) → 3 at the balcony

// ---------- centre: green circle + gold rim + big health (no cover inside) ----------
deco('cyl', 60, 40, 21.2, 21.2, 0.03, 0.025, GOLD); deco('cyl', 60, 40, 20, 20, 0.03, 0.04, '#3fae6a');
cube(60, 40, 0, 1);

// ---------- cover (wood crate 1.8 m = can hop on / dark stone 2.6 m = full cover) ----------
const crate = (x, z, sx, sz) => { box(x, z, sx, sz, 1.8, WOOD); deco('box', x, z, sx + 0.06, sz + 0.06, 0.18, 1.7, WOODD); deco('box', x, z, sx + 0.06, sz + 0.06, 0.18, 0, WOODD); };
const stone = (x, z, sx, sz) => { box(x, z, sx, sz, 2.6, STONE); deco('box', x, z, sx + 0.08, sz + 0.08, 0.1, 2.6, '#525a68'); };
stone(16.5, 40, 3, 8);                       // 1 red: blocks the straight line from the middle into the red spawn
crate(25, 52.5, 6, 3);                       // 2 red: cover on the south flank route
stone(102.5, 34.5, 3, 9); stone(104.5, 40.5, 7, 3);   // 3 blue: L stone, same job as 1 but different shape
crate(44, 60, 4, 4); crate(47.5, 63.5, 3, 3);  // 6 red: crate pair on the south walk to the circle
crate(79, 24, 4, 4);                         // 7 blue: north walk to the circle
crate(72, 53.5, 4, 3);                       // 10 blue: walk from the platform foot to the circle
stone(65.5, 64.5, 3, 3);                     // 9 small stone south of the circle: last cover before stepping in
obj({ t: 'spawn', x: X(60), z: X(20), rot: 0 });
M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/hall-arena.json', JSON.stringify(MD.pack(M)));
console.log('hall-arena written • objs', M.objs.length, 'floors', M.floors.length, 'walls', M.walls.length, '•', W, '×', H);
