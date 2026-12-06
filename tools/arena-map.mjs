// TDM arena graybox (smooth-movement round, designs/tdm-arena.md): maps/build/arena-test.json
// A test map to try ledge grab / roll / flips on, NOT an approved layout.
// Run: node tools/arena-map.mjs → export: python tools/serve.py (other window) then
//   node tools/headless.js --url "mapbuild.html?export=arena-test" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=arena-test&pm=tdm
// Heights follow the arena rules: cover 1.35 m, jump-up 1.6 m, ledge grab 2.0–2.6 m, stairs 3 m+.
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const W = 64, H = 44, MX = x => W - x;   // mirrored halves: red west, blue east
const M = MD.newMap({ id: 'arena-test', name: 'Arena Test (กล่องเทา)', W, H, surf: 0 });
M.desc = 'ลานประลองทดสอบ (กล่องเทา): ลองเกาะขอบ กลิ้ง ตีลังกา • ที่กำบัง 1.35 ม. • กระโดดขึ้น 1.6 • เกาะขอบ 2.0–2.6 • บันได 3 ม.+ • ยังไม่ใช่ผังจริง';
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'day';   // tournament graybox
const { nx, ny } = M;
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; M.hg[k] = 0; M.sf[k] = 6; }   // flat paving
let id = 1;
const nid = () => id++;
const wall = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts, th: 0.6, h: 1.35, c: '#8a8478', m: 'stone', closed: 0, curve: 0, brk: 0 }, o));
const obj = o => M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o));
const box = (x, z, sx, sz, sy, c) => obj({ t: 'box', x, z, sx, sz, sy, c: c || '#9a958c', col: 1 });
const stairs = (x, z, w, d, y, y2, rot = 0) => M.floors.push({ id: nid(), x, z, w, d, rot, y, y2, th: 0.4, c: '#7d7870', steps: 1 });
// ---- tournament look (user 2026-12-06): patterned concrete floor, team colours (red west / blue east), gold centre,
//  dark high ground with a team-colour trim, yellow trim on every ledge you can grab, banners on the arena wall
const RED = '#c8463c', BLUE = '#3a74c8', GOLD = '#e0a83a', GRAB = '#f2c230', LINE = '#ece8df';
const deco = (t, x, z, sx, sz, sy, y, c, o = {}) => obj(Object.assign({ t, x, z, sx, sz, sy, y, c, col: 0, nosink: 1 }, o));
const band = (x, z, sx, sz, y0, y1, c) => deco('box', x, z, sx + 0.06, sz + 0.06, y1 - y0 - 0.03, y0, c);   // trim around a block, stops just under the top (top keeps the block colour)
// floor: 4 m concrete checker + white lane lines
for (let i = 0; i < 16; i++) for (let j = 0; j < 11; j++) deco('box', 2 + 4 * i + 2 - 2, 2 + 4 * j, 4, 4, 0.02, 0, (i + j) % 2 ? '#a3a19c' : '#93918c');
const line = (x, z, sx, sz, c = LINE) => deco('box', x, z, sx, sz, 0.012, 0.02, c);
line(32, 22, 0.25, 40, GOLD);   // centre line
for (const side of [0, 1]) { const X = x => side ? MX(x) : x, T = side ? BLUE : RED;
  line(X(9), 22, 0.18, 40, T); line(X(17), 22, 0.12, 40); line(X(26), 22, 0.12, 40);   // base line + lane lines
  line(X(5), 22, 6, 0.12, T); deco('cyl', X(4), 22, 6.5, 6.5, 0.015, 0.02, T); deco('cyl', X(4), 22, 6.0, 6.0, 0.02, 0.02, '#a3a19c'); }   // spawn pad ring
line(32, 3, 60, 0.15); line(32, 41, 60, 0.15);
deco('cyl', 32, 22, 13, 13, 0.015, 0.02, GOLD); deco('cyl', 32, 22, 12.4, 12.4, 0.02, 0.02, '#93918c');   // centre circle ring
// closed arena wall (no way out)
wall([[1, 1], [W - 1, 1], [W - 1, H - 1], [1, H - 1]], { closed: 1, th: 2, h: 7, c: '#30333c' });
for (const side of [0, 1]) {
  const X = x => side ? MX(x) : x, T = side ? BLUE : RED;
  // base balconies 3.6 m (stairs only) north + south of the spawn: dark base, team trim
  for (const z of [6, 38]) { box(X(5), z, 6, 6, 3.6, '#454852'); band(X(5), z, 6, 6, 3.15, 3.6, T); }
  stairs(X(5), 12.5, 3, 7, 3.6, 0); stairs(X(5), 31.5, 3, 7, 0, 3.6);
  M.floors[M.floors.length - 1].c = M.floors[M.floors.length - 2].c = T;
  // ledge-grab platforms 2.4 m (yellow lip = you can grab it), one has a 1.0 m step in front
  for (const z of [9, 35]) { box(X(19), z, 6, 4, 2.4, '#5b6070'); band(X(19), z, 6, 4, 2.15, 2.4, GRAB); }
  box(X(15), 35, 1.6, 1.6, 1.0, '#a4aab4');
  // jump-up block 1.6 m
  box(X(22), 22, 3, 3, 1.6, '#a4aab4'); band(X(22), 22, 3, 3, 1.35, 1.6, T);
  // tall pillars (full cover)
  for (const z of [12, 32]) { box(X(10), z, 1.5, 1.5, 4, '#3a3d46'); band(X(10), z, 1.5, 1.5, 2.7, 3.1, T); }
  // half cover 1.35 m in team colour
  const cw = { c: side ? '#4a7fc4' : '#c4554a' };
  wall([[X(13), 19], [X(13), 25]], cw);
  wall([[X(24), 6], [X(28), 6]], cw); wall([[X(24), 38], [X(28), 38]], cw);
  wall([[X(27), 13], [X(27), 16]], cw); wall([[X(27), 28], [X(27), 31]], cw);
  // banners on the north / south arena wall + the back wall behind the spawn
  for (const x of [7, 13, 19]) { obj({ t: 'dc_cloth', x: X(x), z: 2.05, y: 6.6, rot: 0, sx: 2.2, sy: 3.4, c: T }); obj({ t: 'dc_cloth', x: X(x), z: H - 2.05, y: 6.6, rot: Math.PI, sx: 2.2, sy: 3.4, c: T }); }
  obj({ t: 'dc_cloth', x: side ? W - 2.05 : 2.05, z: 22, y: 6.8, rot: side ? -Math.PI / 2 : Math.PI / 2, sx: 5, sy: 4.2, c: T });
  // spawns
  for (const z of [17, 22, 27]) obj({ t: side ? 'spawnB' : 'spawnR', x: X(4), z, rot: side ? -Math.PI / 2 : Math.PI / 2 });
}
// centre tower 3.4 m with stairs north and south: dark base, gold trim
box(32, 22, 8, 6, 3.4, '#454852'); band(32, 22, 8, 6, 2.95, 3.4, GOLD);
stairs(32, 15.5, 3, 7, 0, 3.4); stairs(32, 28.5, 3, 7, 3.4, 0); M.floors[M.floors.length - 1].c = M.floors[M.floors.length - 2].c = '#b8954a';
for (const x of [29, 35]) { obj({ t: 'dc_cloth', x, z: 2.05, y: 6.6, rot: 0, sx: 2.2, sy: 3.4, c: GOLD }); obj({ t: 'dc_cloth', x, z: H - 2.05, y: 6.6, rot: Math.PI, sx: 2.2, sy: 3.4, c: GOLD }); }
// ledge practice row in the middle north/south: 2.0, 2.3, 2.6 m (yellow lips)
for (const [x, z, h] of [[29, 4, 2.0], [32, 4, 2.3], [35, 4, 2.6], [29, 40, 2.6], [32, 40, 2.3], [35, 40, 2.0]]) { box(x, z, 2, 2, h, '#5b6070'); band(x, z, 2, 2, h - 0.25, h, GRAB); }
obj({ t: 'spawn', x: 32, z: 10, rot: 0 });
M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/arena-test.json', JSON.stringify(MD.pack(M)));
const dim = o => MD.OBJ[o.t] && MD.OBJ[o.t].cat === 'prim' ? { ex: (o.sx || 1) / 2, ez: (o.sz || 1) / 2, h: o.sy || 1, col: 1, brk: 0, cs: 1 } : null;
const G = MD.gameData(M, dim);
console.log('arena-test written •', MD.check(M, G).map(q => q.lv + ' ' + q.t).join(' | '));
