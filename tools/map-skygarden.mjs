// Sky Garden (สวนลอยฟ้า) — arena map 1 of 5 (user 2026-12-06): floating garden islands over the sea, clear zones joined by
// bridges, 3 heights (sunken bowl 20.5 m, islands 24 m, tower top 31 m), void = fall off = thrown back (js/09-arena-sys),
// jump pads across gaps, health cubes (small on the side islands, big in the bowl). Every cover piece has a job (see comments).
// Run: node tools/map-skygarden.mjs → export: python tools/serve.py (other window) then
//   node tools/headless.js --url "mapbuild.html?export=sky-garden" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=sky-garden
// Halves: every west piece has a twin turned 180° around the centre (fair, not mirrored).
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const W = 240, H = 160, MG = 110, CX = W / 2, CZ = H / 2,   // play layout 240×160 in local coords, MG m of open sea round it (far edge lost in the fog)
      T = 24, B = 20.5, TW = 31;   // island top, bowl floor, tower top (m)
const M = MD.newMap({ id: 'sky-garden', name: 'Sky Garden (สวนลอยฟ้า)', W: W + 2 * MG, H: H + 2 * MG, surf: 0 });
M.skirt = 0;
M.desc = 'สวนลอยฟ้า • เกาะลอยเชื่อมสะพาน • ตกขอบ = ดีดกลับ เสียเลือด 15% • แท่นกระโดดข้ามเหว • กล่องเลือดเล็กเกาะข้าง / ใหญ่กลางแอ่ง • หอสูงยิงไกล';
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'day';
M.vd = B;   // lowest floor you can stand on: fall 6 m under it = thrown back
M.lt = { hemi: ['#fff1dc', '#5b7a58', 0.8], sun: ['#fff0d2', 1.8, [50, 90, 30]], exp: 1.0 };
M.fog = ['#cfe2ef', 220, 950];
const { nx, ny } = M;
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; M.hg[k] = 0; M.sf[k] = 0; }
let id = 1;
const nid = () => id++;
const ROCK = '#8e8a7e', ROCK2 = '#7b786d', GRASS = '#6fae4a', GRASS2 = '#63a043', PATH = '#c4bba6', MARBLE = '#d4cdbd', HEDGE = '#3f7d34', GRAB = '#f2c230', BRIDGE = '#b9a283', ROOF = '#3f7f8f';
const obj = o => { o = Object.assign({ id: nid(), y: 0, rot: 0 }, o); o.x += MG; o.z += MG; M.objs.push(o); };   // local → map coords
const deco = (t, x, z, sx, sz, sy, y, c, o = {}) => obj(Object.assign({ t, x, z, sx, sz, sy, y, c, col: 0, nosink: 1 }, o));
const box = (x, z, sx, sz, sy, c, o = {}) => obj(Object.assign({ t: 'box', x, z, sx, sz, sy, c, col: 1 }, o));
const wall = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts: pts.map(([x, z]) => [x + MG, z + MG]), th: 0.8, h: 1.35, c: HEDGE, m: 'stone', closed: 0, curve: 0, brk: 0, base: T }, o));
const both = f => { f(x => x, z => z, 0, 0); f(x => W - x, z => H - z, Math.PI, 1); };
// island = rock column from the sea up to `top`, grass on top (+ optional path strip)
const island = (x, z, sx, sz, top = T, grass = GRASS) => { obj({ t: 'dc_box', x, z, sx, sz, sy: top, y: top / 2, k: 'rock', c: ROCK, col: 1 }); deco('box', x, z, sx + 0.1, sz + 0.1, 0.12, top + 0.02, grass); deco('box', x, z, sx + 0.3, sz + 0.3, 1.2, top - 2.2, ROCK2); };
// flat bridge between two points at height h (floor slab: walkable)
const bridge = (x1, z1, x2, z2, w = 6, h = T) => { const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz); M.floors.push({ id: nid(), x: (x1 + x2) / 2 + MG, z: (z1 + z2) / 2 + MG, w, d: L, rot: Math.atan2(dx, dz), y: h, y2: h, th: 0.7, c: BRIDGE, steps: 0 }); };
const stairs = (x, z, w, d, y, y2, rot = 0) => M.floors.push({ id: nid(), x: x + MG, z: z + MG, w, d, rot, y, y2, th: 0.5, c: MARBLE, steps: 1 });
const pad = (x, z, rot, dist, up, dh = 0, y = T) => obj({ t: 'jpad', x, z, y, rot, dist, up, dh });   // rot: 0 = +z (south), PI/2 = +x (east)
const cube = (x, z, y = T, big = 0) => obj({ t: 'hpc', x, z, y, big });
const tree = (x, z, y = T, s = 1) => { obj({ t: 'cyl', x, z, sx: 0.9 * s, sz: 0.9 * s, sy: 3.4 * s, y, c: '#6b4a2e', col: 1 }); deco('ball', x, z, 4.2 * s, 4.2 * s, 3.6 * s, y + 2.4 * s, '#4e9a3c'); deco('ball', x + 0.6, z - 0.4, 3 * s, 3 * s, 2.6 * s, y + 4.3 * s, '#5fb04a'); };
const pillar = (x, z, y = T, h = 4.5) => obj({ t: 'cyl', x, z, sx: 0.9, sz: 0.9, sy: h, y, c: MARBLE, col: 1 });

// sea far below
obj({ t: 'water', x: CX, z: CZ, sx: W + 2 * MG, sz: H + 2 * MG, y: 6, k: 'lake' });

both((X, Z, r, t) => {
  // ---- spawn garden (x 7–37): flat, hedges at the exit break the line of sight from the forecourt into the spawn ----
  island(X(22), Z(80), 30, 40);
  deco('box', X(26), Z(80), 22, 4, 0.03, T + 0.12, PATH, { rot: r });
  for (const dz of [-8, -3, 3, 8]) obj({ t: t ? 'spawnB' : 'spawnR', x: X(13), z: Z(80 + dz), rot: t ? -Math.PI / 2 : Math.PI / 2 });
  wall([[X(32), Z(68)], [X(32), Z(75)]]); wall([[X(32), Z(85)], [X(32), Z(92)]]);
  for (const dz of [-14, 14]) deco('box', X(14), Z(80 + dz), 6, 2, 0.5, T + 0.1, '#d86a8a', { rot: r });   // flower beds

  // ---- main bridge → forecourt (x 52–76): the staging area before the bowl ----
  bridge(X(37), Z(80), X(52), Z(80), 8);
  island(X(64), Z(80), 24, 30);
  deco('box', X(64), Z(80), 24, 4, 0.03, T + 0.12, PATH, { rot: r });
  box(X(70), Z(72), 3, 3, 1.35, MARBLE); box(X(70), Z(88), 3, 3, 1.35, MARBLE);         // planters: cover from bowl-ring shooters while you wait to push
  pillar(X(58), Z(80), T, 5);                                                          // statue: blocks the straight line spawn ↔ bowl
  deco('dc_dome', X(58), Z(80), 1.6, 1.6, 1.4, T + 5, '#d9b44a');
  pad(X(62), Z(67), r + Math.PI, 26, 6);   // jump over the gap to the orchard (north)
  pad(X(66), Z(93), r, 28, 6);             // jump over the gap to the tower island (south)
  bridge(X(76), Z(80), X(90), Z(80), 7);   // forecourt → bowl west ring

  // ---- orchard (north, x 45–75): rows of trees = cover against the tower across the void ----
  island(X(60), Z(34), 30, 24, T, GRASS2);
  bridge(X(30), Z(60), X(50), Z(45), 6);
  for (const [tx, tz] of [[50, 28], [57, 26], [64, 28], [71, 26], [53, 38], [61, 40], [68, 37]]) tree(X(tx), Z(tz));
  cube(X(47), Z(24));                                                                  // small health in the far corner: worth the detour, exposed to the north-mid island
  bridge(X(75), Z(32), X(108), Z(27), 6);                                              // long bridge to the mid island

  // ---- tower island (south, x 47–73): tall tower = long-range high ground, open on top; broken walls at its foot ----
  island(X(60), Z(126), 26, 22);
  bridge(X(30), Z(100), X(50), Z(116), 6);
  box(X(62), Z(128), 8, 8, TW, ROCK2); deco('box', X(62), Z(128), 8.2, 8.2, 0.15, TW, MARBLE);
  stairs(X(62), Z(119.5), 3.4, 9, T, TW, r);                                           // stairs up the north face
  wall([[X(52), Z(120)], [X(52), Z(126)]], { c: MARBLE, h: 1.6 }); wall([[X(55), Z(134)], [X(60), Z(136)]], { c: MARBLE, h: 1.6 });   // broken walls: cover for whoever climbs the tower
  cube(X(71), Z(136));
  bridge(X(73), Z(128), X(108), Z(133), 6);                                            // exposed long bridge (the tower watches it)

  // ---- mid island (north centre, x 108–132): flank route; pavilion = only cover, stairs-free ----
  island(X(120), Z(26), 24, 16);
  for (const [px, pz] of [[114, 22], [126, 22], [114, 30], [126, 30]]) pillar(X(px), Z(pz), T, 4.5);
  deco('dc_pyr', X(120), Z(26), 14, 10, 2.4, T + 4.5, ROOF);
  wall([[X(117), Z(26)], [X(123), Z(26)]], { c: HEDGE });                              // hedge inside: cover from both bridges
  bridge(X(120), Z(34), X(120), Z(56), 6);                                             // → bowl north ring

  // ---- bowl ring (west + north pieces; twins make east + south) ----
  obj({ t: 'dc_box', x: X(94), z: Z(80), sx: 8, sz: 48, sy: T, y: T / 2, k: 'rock', c: ROCK, col: 1 }); deco('box', X(94), Z(80), 8.1, 48.1, 0.12, T, PATH);
  obj({ t: 'dc_box', x: X(120), z: Z(59), sx: 44, sz: 6, sy: T, y: T / 2, k: 'rock', c: ROCK, col: 1 }); deco('box', X(120), Z(59), 44.1, 6.1, 0.12, T, PATH);
  wall([[X(91.5), Z(64)], [X(91.5), Z(71)]], { c: MARBLE, h: 1.2 });                   // ring parapet: cover for ring defenders facing the forecourt
  stairs(X(101), Z(80), 4, 6, T, B, r + Math.PI / 2);                                  // west ring → bowl
  stairs(X(110), Z(65), 4, 6, T, B, r);                                                // north ring → bowl
  pad(X(108), Z(96), r, 6, 5, T - B, B);                                               // bowl → south ring (way out under fire)
  // bowl cover: two of four curved walls round the big cube (twins = the other two): approach it from the side, not straight on
  wall([[X(112), Z(76)], [X(113.5), Z(73)], [X(116), Z(71.5)]], { curve: 1, c: MARBLE, base: B });
  wall([[X(124), Z(71.5)], [X(126.5), Z(73)], [X(128), Z(76)]], { curve: 1, c: MARBLE, base: B });
});
// bowl floor (sunken centre) + big health cube in the middle
obj({ t: 'dc_box', x: CX, z: CZ, sx: 44, sz: 36, sy: B, y: B / 2, k: 'rock', c: ROCK, col: 1 }); deco('box', CX, CZ, 44.1, 36.1, 0.12, B, GRASS2);
deco('cyl', CX, CZ, 10, 10, 0.05, B + 0.12, PATH);
cube(CX, CZ, B, 1);
obj({ t: 'spawn', x: CX, z: CZ + 12, rot: 0 });
M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/sky-garden.json', JSON.stringify(MD.pack(M)));
console.log('sky-garden written • objs', M.objs.length, 'floors', M.floors.length, 'walls', M.walls.length);
