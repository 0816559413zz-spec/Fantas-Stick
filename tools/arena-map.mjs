// TDM arena graybox v2 (user 2026-12-06: much bigger, for 5v5 / 6v6 skill fights; breakable cover; no high ground at the spawn;
// cover in normal colours, not team colours; not a perfect grid) → maps/build/arena-test.json
// A test map to try ledge grab / roll / flips on, NOT an approved layout.
// Run: node tools/arena-map.mjs → export: python tools/serve.py (other window) then
//   node tools/headless.js --url "mapbuild.html?export=arena-test" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=arena-test&pm=tdm
// Heights: cover 1.35 m, jump-up 1.6 m, ledge grab 2.0–2.6 m (yellow lip), stairs 3 m+.
// Fair without looking mirrored: every piece of the west half has a twin turned 180° around the centre.
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const W = 104, H = 68, CX = W / 2, CZ = H / 2;
const M = MD.newMap({ id: 'arena-test', name: 'Arena Test (กล่องเทา)', W, H, surf: 0 });
M.desc = 'ลานประลองทดสอบ 104×68 ม. (5v5/6v6) • ที่กำบัง 1.35 ม. • กระโดดขึ้น 1.6 • เกาะขอบ 2.0–2.6 (ขอบเหลือง) • บันได 3 ม.+ • ไม้/ลังพังได้ • ยังไม่ใช่ผังจริง';
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'day';
const { nx, ny } = M;
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; M.hg[k] = 0; M.sf[k] = 6; }   // flat paving
let id = 1;
const nid = () => id++;
// colours: neutral arena (no team colours on cover)
const STONE = '#b3aa98', CONC = '#9ea3aa', DARK = '#4a4d57', WOOD = '#8a5a32', CRATE = '#9c6c3a', GRAB = '#f2c230', LINE = '#ece8df', GOLD = '#d9a440', TEAL = '#2f7f86';
const wall = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts, th: 0.6, h: 1.35, c: STONE, m: 'stone', closed: 0, curve: 0, brk: 0 }, o));
const obj = o => M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o));
const stairs = (x, z, w, d, y, y2, rot = 0) => M.floors.push({ id: nid(), x, z, w, d, rot, y, y2, th: 0.4, c: '#7d7870', steps: 1 });
const deco = (t, x, z, sx, sz, sy, y, c, o = {}) => obj(Object.assign({ t, x, z, sx, sz, sy, y, c, col: 0, nosink: 1 }, o));
// both halves: f(X, Z, rot, twin) runs for the west piece and again for its twin turned 180° around the centre
const both = f => { f(x => x, z => z, 0, 0); f(x => W - x, z => H - z, Math.PI, 1); };
const box = (x, z, sx, sz, sy, c, o = {}) => obj(Object.assign({ t: 'box', x, z, sx, sz, sy, c, col: 1 }, o));
const lip = (x, z, sx, sz, h, rot = 0) => deco('box', x, z, sx + 0.06, sz + 0.06, 0.22, h - 0.25, GRAB, { rot });   // yellow lip = you can grab this edge
const grab = (x, z, sx, sz, h, rot = 0) => { box(x, z, sx, sz, h, DARK, { rot }); lip(x, z, sx, sz, h, rot); };
const crate = (x, z, s, h, rot = 0) => box(x, z, s, s, h, CRATE, { rot, brk: 1 });
const barricade = pts => wall(pts, { c: WOOD, m: 'wood', brk: 1, th: 0.35 });

// floor: 4 m concrete checker + a few lines (centre circle in gold)
for (let i = 0; i < W / 4; i++) for (let j = 0; j < H / 4; j++) deco('box', 2 + 4 * i, 2 + 4 * j, 4, 4, 0.02, 0, (i + j) % 2 ? '#a3a19c' : '#95938e');
const line = (x, z, sx, sz, c = LINE) => deco('box', x, z, sx, sz, 0.012, 0.02, c);
line(CX, CZ, 0.25, H - 4, GOLD);
deco('cyl', CX, CZ, 17, 17, 0.015, 0.02, GOLD); deco('cyl', CX, CZ, 16.4, 16.4, 0.02, 0.02, '#a3a19c');
for (const x of [12, W - 12]) line(x, CZ, 0.18, H - 4);   // spawn zone lines

// closed arena wall (no way out) + neutral banners
wall([[1, 1], [W - 1, 1], [W - 1, H - 1], [1, H - 1]], { closed: 1, th: 2, h: 8, c: '#30333c' });
for (let x = 10, k = 0; x < W - 5; x += 14, k++) { const c = k % 2 ? TEAL : GOLD; obj({ t: 'dc_cloth', x, z: 2.05, y: 7.6, rot: 0, sx: 2.4, sy: 3.6, c }); obj({ t: 'dc_cloth', x: W - x, z: H - 2.05, y: 7.6, rot: Math.PI, sx: 2.4, sy: 3.6, c }); }

both((X, Z, r, t) => {
  // spawn: flat, only a few crates to step out behind (no high ground)
  for (const z of [CZ - 6, CZ, CZ + 6]) obj({ t: t ? 'spawnB' : 'spawnR', x: X(5), z: Z(z), rot: t ? -Math.PI / 2 : Math.PI / 2 });
  crate(X(14), Z(22), 1.4, 1.35); crate(X(15.6), Z(23.2), 1.4, 1.35, 0.3); crate(X(14.6), Z(24.6), 1.2, 2.5);
  crate(X(15), Z(47), 1.4, 1.35, 0.2); barricade([[X(13), Z(38)], [X(13), Z(42)]]);

  // near-base field (x 16–34)
  wall([[X(20), Z(14)], [X(27), Z(14)], [X(27), Z(19)]]);                       // L stone wall
  barricade([[X(21), Z(30)], [X(21), Z(34.5)]]); barricade([[X(22.5), Z(39)], [X(25), Z(43)]]);   // broken wooden line
  grab(X(27), Z(54), 8, 5, 2.4); box(X(22), Z(55), 1.6, 1.6, 1.0, CONC);       // bunker you can climb (step in front)
  box(X(31), Z(9), 1.6, 1.6, 4.2, DARK); box(X(19), Z(61), 1.6, 1.6, 4.2, DARK);   // tall pillars = full cover
  crate(X(33), Z(36), 1.5, 1.35); crate(X(34.4), Z(37.2), 1.5, 2.6, 0.4); crate(X(32.6), Z(38.4), 1.3, 1.35, 0.8);
  box(X(30), Z(26), 3, 3, 1.6, CONC, { rot: r + 0.35 });                          // jump-up block

  // mid field (x 34–52)
  box(X(42), Z(9), 7, 7, 3.6, DARK); stairs(X(42), Z(16.5), 3, 8, 3.6, 0, r);   // side tower (stairs only)
  wall([[X(39), Z(5.8)], [X(45), Z(5.8)]], { h: 1.0, base: 3.6 });              // parapet on the tower
  grab(X(37), Z(44), 4, 4, 2.0); grab(X(41), Z(47), 3, 3, 2.6);                 // stepping ledges 2.0 → 2.6
  box(X(36), Z(60), 6, 3, 3.0, STONE);                                          // big stone block, full cover
  wall([[X(44), Z(25)], [X(46.5), Z(21.5)], [X(50), Z(20)]], { curve: 1 });    // curved stone cover by the centre
  barricade([[X(46), Z(52)], [X(50.5), Z(54)]]);
  box(X(45), Z(37), 1.4, 3.2, 1.35, CONC); crate(X(39), Z(30), 1.4, 1.35, 0.6);
});
// centre: one raised platform 2.2 m (grab it from any side) with stairs north and south
grab(CX, CZ, 9, 9, 2.2, Math.PI / 4);
stairs(CX, CZ - 8.8, 3, 6, 0, 2.2); stairs(CX, CZ + 8.8, 3, 6, 2.2, 0);
obj({ t: 'spawn', x: CX, z: 14, rot: 0 });
M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/arena-test.json', JSON.stringify(MD.pack(M)));
const dim = o => MD.OBJ[o.t] && MD.OBJ[o.t].cat === 'prim' ? { ex: (o.sx || 1) / 2, ez: (o.sz || 1) / 2, h: o.sy || 1, col: 1, brk: 0, cs: 1 } : null;
const G = MD.gameData(M, dim);
console.log('arena-test written •', MD.check(M, G).map(q => q.lv + ' ' + q.t).join(' | '));
