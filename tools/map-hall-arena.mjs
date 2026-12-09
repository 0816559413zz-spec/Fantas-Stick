// Hall Arena v3 (ห้องโถงประลอง, user 2026-12-07, approved top view designs/arena-maps/hall-plan-v3.png + "two towers, booster behind"):
// closed hall 140×92 m, 12 m walls with team banners, 6-tier crowd on top, plain grey-blue floor, no balconies.
// High ground: red two-step terrace 2.4 (grab) → stairs → 4.5 • blue 4.5 platform with a ramp from the floor •
// two watch towers 7 m (north + south-west, open top, no roof), booster only, booster on the back side (away from the middle).
// Health: big in the green centre circle; small ones only on the highest spots (both tower tops, both 4.5 tops).
// More cover round the middle (C pieces). Sides NOT the same. Plan coords = metres inside the hall (0..140, 0..92).
// Run: node tools/map-hall-arena.mjs → export: python tools/serve.py (other window) then
//   node tools/headless.js --url "mapbuild.html?export=hall-arena" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=hall-arena
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const K = 1, S0 = 0.8 * K, PW = 112 * K, PH = 74 * K, MG = 16,   // round 3 (user 2026-12-09: much bigger for fast pace) round 8 (user tried it: too big, half) K 1 = 112×74 m •   // fast pace (2026-12-09): play area ×0.8 (112×74 m), every group keeps its own shape (grp)
  WH = 14, CX = PW / 2, CZ = PH / 2;   // hall size, stands band, wall height, centre
const W = PW + 2 * MG, H = PH + 2 * MG;
const M = MD.newMap({ id: 'hall-arena', name: 'Hall Arena (ห้องโถงประลอง)', W, H, surf: 6 });
M.desc = 'ห้องโถงประลอง 112×74 ม. (ใหญ่ขึ้นมาก) • หอ 10 ม. 2 หอ (booster ด้านหลัง) • แท่นแดง 2 ชั้น / แท่นน้ำเงิน+ทางลาด • วงกลางกล่องเลือดใหญ่ • กล่องเล็กบนที่สูงสุด';
M.nosurf = 1;   // user: no sand/wood texture on blocks — flat clean colours like the reference pictures
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'day'; M.skirt = 0;
M.lt = { hemi: ['#eef2fa', '#6a6458', 0.7], sun: ['#fff1dc', 1.35, [40, 95, 30]], exp: 0.82 };
M.fog = ['#d9e2ec', 220, 900];
const { nx, ny } = M;
for (let k = 0; k < nx * ny; k++) { M.hg[k] = 0; M.sf[k] = 6; }
let id = 1;
const nid = () => id++;
let GX = 0, GZ = 0;                                           // group shift: old 140×92 plan anchor → anchor × S0
const X = v => v + MG + GX, Z = v => v + MG + GZ;            // plan → map m
const grp = (ax, az, fn) => { GX = ax * S0 - ax; GZ = az * S0 - az; fn(); GX = GZ = 0; };
const FLOOR = '#7d8ea3', LINE = '#62758c', WALLC = '#6e6a74', WOOD = '#8b5a2b', WOODD = '#5e3b1b', STONE = '#3d4450', GOLD = '#d6a92c', RAIL = '#e2dccd';
const TEAM = ['#c8343a', '#2d5fc4', '#3b9a4a', '#d6a92c'];
const obj = o => M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o));
const deco = (t, x, z, sx, sz, sy, y, c, o = {}) => obj(Object.assign({ t, x: X(x), z: Z(z), sx, sz, sy, y, c, col: 0, nosink: 1 }, o));
const box = (x, z, sx, sz, sy, c, o = {}) => obj(Object.assign({ t: 'box', x: X(x), z: Z(z), sx, sz, sy, c, col: 1 }, o));
const wall = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts: pts.map(([x, z]) => [X(x), Z(z)]), th: 0.5, h: 1.0, c: RAIL, m: 'stone', closed: 0, curve: 0, brk: 0 }, o));
const floor = (x, z, w, d, y, y2, steps, c, rot = 0) => M.floors.push({ id: nid(), x: X(x), z: Z(z), w, d, rot, y, y2, th: 0.6, c, steps });   // rot π/2: low-z end → west
const pad = (x, z, up, y = 0) => obj({ t: 'jpad', x: X(x), z: Z(z), y, up });   // booster: straight up `up` m, steer onto the ledge yourself
const cube = (x, z, y = 0, big = 0) => obj({ t: 'hpc', x: X(x), z: Z(z), y, big });
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- floor: one plain colour + thin lines every 10 m + centre line ----------
deco('box', PW / 2, PH / 2, PW, PH, 0.02, 0, FLOOR);
for (let x = 10; x < PW; x += 10) deco('box', x, PH / 2, 0.12, PH, 0.01, 0.02, x === CX ? '#e6edf4' : LINE, x === CX ? { sx: 0.3 } : {});
for (let z = 10; z < PH; z += 10) deco('box', PW / 2, z, PW, 0.12, 0.01, 0.02, LINE);

// ---------- hall walls 12 m + banners + gates ----------
M.walls.push({ id: nid(), pts: [[MG, MG], [MG + PW, MG], [MG + PW, MG + PH], [MG, MG + PH]], th: 1.4, h: WH, c: WALLC, m: 'stone', closed: 1, curve: 0, brk: 0 });
deco('box', PW / 2, -0.75, PW + 1.4, 0.2, 0.5, WH, '#4f4b55'); deco('box', PW / 2, PH + 0.75, PW + 1.4, 0.2, 0.5, WH, '#4f4b55');   // wall caps (look)
// invisible 80 m collision on the outer wall line (user 2026-12-07: players got out over the 12 m wall at the back)
for (const [x, z, sx, sz] of [[PW / 2, 0, PW + 1.4, 1.4], [PW / 2, PH, PW + 1.4, 1.4], [0, PH / 2, 1.4, PH + 1.4], [PW, PH / 2, 1.4, PH + 1.4]]) box(x, z, sx, sz, 80, '#ff5a5a', { vis: 0 });
const banner = (x, z, nx, c) => {   // nx: wall normal axis 'z' (N/S walls) or 'x' (E/W walls)
  const along = nx === 'z' ? [3, 0.12] : [0.12, 3], fr = nx === 'z' ? [3.4, 0.1] : [0.1, 3.4];
  deco('box', x, z, fr[0], fr[1], 7.4, 4.3, GOLD); deco('box', x + (nx === 'x' ? Math.sign(PW / 2 - x) * 0.05 : 0), z + (nx === 'z' ? Math.sign(PH / 2 - z) * 0.05 : 0), along[0], along[1], 7, 4.5, c);
};
for (let i = 0, x = 9; x < PW; x += 14, i++) { banner(x, 0.75, 'z', TEAM[i % 4]); banner(PW - x, PH - 0.75, 'z', TEAM[(i + 2) % 4]); }
for (const z of [12, 26, 66, 80]) { banner(0.75, z, 'x', TEAM[0]); banner(PW - 0.75, z, 'x', TEAM[1]); }
for (const [gx, o, c] of [[0, -1, TEAM[0]], [PW, 1, TEAM[1]]]) {   // team gates: dark opening, team frame, lintel (wall stays solid behind)
  deco('box', gx - o * 0.75, CZ, 0.3, 14, 6, 0, '#16181d'); deco('box', gx - o * 0.8, CZ, 0.35, 16, 0.8, 6, c);
  deco('box', gx - o * 0.8, CZ - 7.8, 0.35, 0.8, 6, 0, c); deco('box', gx - o * 0.8, CZ + 7.8, 0.35, 0.8, 6, 0, c);
  deco('box', gx - o * 3, CZ, 6, 12, 0.015, 0.03, c);   // spawn zone tint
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
for (const z of [CZ - 6, CZ - 2, CZ + 2, CZ + 6]) { obj({ t: 'spawnR', x: X(5), z: Z(z), rot: Math.PI / 2 }); obj({ t: 'spawnB', x: X(PW - 5), z: Z(z), rot: -Math.PI / 2 }); }

// ---------- watch towers 7 m: booster only, booster on the back side (away from the middle), small health on top ----------
const TH = 14, TWB = '#5d5470', TWT = '#7b4fb0';
const tower = (x, z, back) => {   // back: [dx, dz] unit toward the booster side
  box(x, z, 7, 7, TH, TWB); deco('box', x, z, 7.1, 7.1, 0.1, TH, TWT);
  deco('box', x, z, 7.3, 7.3, 0.35, TH / 2, GOLD);                                    // gold band (look)
  const h = 3.5, e = 3.3, sides = [[[-h, -e], [h, -e], [0, -1]], [[-h, e], [h, e], [0, 1]], [[-e, -h], [-e, h], [-1, 0]], [[e, -h], [e, h], [1, 0]]];
  for (const [a, b, n] of sides) {
    if (n[0] === back[0] && n[1] === back[1]) {   // back rail: gap in the middle for the booster landing
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, ux = (b[0] - a[0]) / 7, uz = (b[1] - a[1]) / 7;
      wall([[x + a[0], z + a[1]], [x + mx - ux * 1.6, z + mz - uz * 1.6]], { base: TH, c: GOLD, th: 0.35 });
      wall([[x + mx + ux * 1.6, z + mz + uz * 1.6], [x + b[0], z + b[1]]], { base: TH, c: GOLD, th: 0.35 });
    } else wall([[x + a[0], z + a[1]], [x + b[0], z + b[1]]], { base: TH, c: GOLD, th: 0.35 });
  }
  cube(x, z, TH);
  pad(x + back[0] * 5.3, z + back[1] * 5.3, TH + 1.5);
};
grp(79.5, 15.5, () => tower(79.5, 15.5, [0, -1]));    // north tower: booster on its north side (wall side)
grp(60, 76, () => tower(60, 76, [0, 1]));         // south-west tower: booster on its south side

const HG = 9;   // high ground tops (user round 5: higher again; 4.5 → 6.5 → 9)
const LO = 3.5;   // red lower terrace = double-jump height (single jump ~2.0 m, double jump peak ~4.3 m)
// ---------- red: two-step terrace — 2.4 m (grab the yellow lip) → stairs → 4.5 m (small health on top) ----------
grp(38, 25, () => {
box(38, 25, 20, 14, LO, '#b8956a'); deco('box', 38, 25, 20.1, 14.1, 0.1, LO, '#c9a46a');
deco('box', 38, 32.05, 20.1, 0.22, 0.2, LO - 0.2, '#f2c230'); deco('box', 48.05, 25, 0.22, 14.1, 0.2, LO - 0.2, '#f2c230');
box(35.5, 22.5, 9, 7, HG, '#c06a2a'); deco('box', 35.5, 22.5, 9.1, 7.1, 0.1, HG, '#d9772e');
floor(44, 22.5, 4, 8, HG, LO, 1, RAIL, Math.PI / 2);                            // stairs: top at the 4.5 block (west), down east onto the 2.4 terrace
cube(34, 23.5, HG);

});
// ---------- blue: 4.5 m platform, ramp up from the floor (south), open top (user: no parapet), small health on top ----------
grp(103, 64, () => {
box(103, 64, 14, 12, HG, '#c06a2a'); deco('box', 103, 64, 14.1, 12.1, 0.1, HG, '#d9772e');
floor(103, 77, 6, 14, HG, 0, 0, '#b78a55');                                      // ramp: 4.5 at the platform (north) → floor at z 80 (user: shorter)
cube(106.5, 66.5, HG);

});
// ---------- centre: green circle + gold rim + big health ----------
deco('cyl', CX, CZ, 23.2 * K, 23.2 * K, 0.03, 0.025, GOLD); deco('cyl', CX, CZ, 22 * K, 22 * K, 0.03, 0.04, '#3fae6a');
cube(CX, CZ, 0, 1);

// ---------- cover (wood crate 1.8 m = can hop on / dark stone 2.6 m = full cover) ----------
// round 3: cover spread ×K with the hall, pieces ×1.4 bigger, crates 2.4 m (grab height), stone 3.6 m
const CB = 1.2, CH = 3.5, SH = 3.5;   // round 5: cover 3.5 m = climb with a double jump (peak ~4.3 m)
const crate = (x, z, sx, sz) => { x *= K; z *= K; sx *= CB; sz *= CB; box(x, z, sx, sz, CH, WOOD); deco('box', x, z, sx + 0.06, sz + 0.06, 0.18, CH - 0.1, WOODD); deco('box', x, z, sx + 0.06, sz + 0.06, 0.18, 0, WOODD); };
const stone = (x, z, sx, sz, h = SH) => { x *= K; z *= K; sx *= CB; sz *= CB; box(x, z, sx, sz, h, STONE); deco('box', x, z, sx + 0.08, sz + 0.08, 0.1, h, '#525a68'); };
stone(15.2, 36.8, 3, 8);                               // 1 red: blocks the straight line from the middle into the red spawn
crate(22.4, 49.2, 6, 3);                             // 2 red: south flank route
stone(95.6, 33.2, 3, 9); stone(97.2, 38.0, 7, 3);   // 3 blue: L stone, same job as 1, different shape
crate(40.8, 55.2, 4, 4);       // 6 red: crate pair on the south walk to the circle
crate(73.6, 22.4, 4, 4);                               // 7 blue: north walk to the circle
// stone(62.0, 58.8, 3, 3); // round 10: middle cleared                           // 9 south of the circle: last cover before stepping in
crate(71.2, 52.4, 4, 3);                             // 10 blue: from the platform foot to the circle
// C: round the middle — fight for the big cube from behind these
stone(43.8, 34.8, 2.5, 7);   // round 11 (user: middle keeps some cover, just less): back                        // west of the circle
stone(68.2, 39.6, 2.5, 7);   // round 11: back                        // east of the circle (offset south: not a mirror)
// crate(52.0, 50.0, 4, 3); // round 10: removed                             // south walk in
// crate(61.2, 25.2, 3, 3);   // round 9: removed                           // north walk in
// stone(56.0, 21.6, 2, 2, 7);   // round 10: removed
// round 3: the bigger hall left empty corners — a few more pieces there (not mirrored)
// round 10 (user: less in the middle, more on the sides): corner pieces back + extra side pieces
stone(20, 14, 6, 2.5); crate(26, 17, 3, 3);              // north-west corner
crate(96, 12, 4, 3); stone(88, 26, 2.5, 6);              // north-east, near the tower walk
stone(14, 62, 2.5, 6); crate(30, 66, 4, 3);              // south-west corner
stone(92, 52, 6, 2.5); crate(72, 66, 3, 3);
stone(80, 9, 6, 2.5); crate(100, 24, 3, 3);              // north side + blue flank
stone(56, 68, 6, 2.5); crate(12, 50, 3, 3);              // south side + red flank              // south-east, left of the platform ramp                            // tall post on the north side (blocks the tower ↔ circle line a bit)
obj({ t: 'spawn', x: X(CX), z: Z(16 * K), rot: 0 });
M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/hall-arena.json', JSON.stringify(MD.pack(M)));
console.log('hall-arena written • objs', M.objs.length, 'floors', M.floors.length, 'walls', M.walls.length, '•', W, '×', H);
