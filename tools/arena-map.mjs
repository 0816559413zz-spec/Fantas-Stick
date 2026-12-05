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
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'day';
const { nx, ny } = M;
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; M.hg[k] = 0; M.sf[k] = 6; }   // flat paving
let id = 1;
const nid = () => id++;
const wall = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts, th: 0.6, h: 1.35, c: '#8a8478', m: 'stone', closed: 0, curve: 0, brk: 0 }, o));
const obj = o => M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o));
const box = (x, z, sx, sz, sy, c) => obj({ t: 'box', x, z, sx, sz, sy, c: c || '#9a958c', col: 1 });
const stairs = (x, z, w, d, y, y2, rot = 0) => M.floors.push({ id: nid(), x, z, w, d, rot, y, y2, th: 0.4, c: '#7d7870', steps: 1 });
// closed arena wall (no way out)
wall([[1, 1], [W - 1, 1], [W - 1, H - 1], [1, H - 1]], { closed: 1, th: 2, h: 7, c: '#6e6a63' });
for (const side of [0, 1]) {
  const X = x => side ? MX(x) : x;
  // base balconies 3.6 m (stairs only) north + south of the spawn
  box(X(5), 6, 6, 6, 3.6, '#857f76'); stairs(X(5), 12.5, 3, 7, 3.6, 0);
  box(X(5), 38, 6, 6, 3.6, '#857f76'); stairs(X(5), 31.5, 3, 7, 0, 3.6);
  // ledge-grab platforms 2.4 m (one has a 1.0 m step in front)
  box(X(19), 9, 6, 4, 2.4, '#a29a8c'); box(X(19), 35, 6, 4, 2.4, '#a29a8c');
  box(X(15), 35, 1.6, 1.6, 1.0, '#b0a898');
  // jump-up block 1.6 m
  box(X(22), 22, 3, 3, 1.6, '#b4ad9f');
  // tall pillars (full cover)
  box(X(10), 12, 1.5, 1.5, 4, '#77726a'); box(X(10), 32, 1.5, 1.5, 4, '#77726a');
  // half cover 1.35 m
  wall([[X(13), 19], [X(13), 25]]);
  wall([[X(24), 6], [X(28), 6]]); wall([[X(24), 38], [X(28), 38]]);
  wall([[X(27), 13], [X(27), 16]]); wall([[X(27), 28], [X(27), 31]]);
  // spawns
  for (const z of [17, 22, 27]) obj({ t: side ? 'spawnB' : 'spawnR', x: X(4), z, rot: side ? -Math.PI / 2 : Math.PI / 2 });
}
// centre tower 3.4 m with stairs north and south
box(32, 22, 8, 6, 3.4, '#8f8a80'); stairs(32, 15.5, 3, 7, 0, 3.4); stairs(32, 28.5, 3, 7, 3.4, 0);
// ledge practice row in the middle north/south: 2.0, 2.3, 2.6 m
box(29, 4, 2, 2, 2.0, '#a8a090'); box(32, 4, 2, 2, 2.3, '#a29a8c'); box(35, 4, 2, 2, 2.6, '#9a9284');
box(29, 40, 2, 2, 2.6, '#9a9284'); box(32, 40, 2, 2, 2.3, '#a29a8c'); box(35, 40, 2, 2, 2.0, '#a8a090');
obj({ t: 'spawn', x: 32, z: 10, rot: 0 });
M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/arena-test.json', JSON.stringify(MD.pack(M)));
const dim = o => MD.OBJ[o.t] && MD.OBJ[o.t].cat === 'prim' ? { ex: (o.sx || 1) / 2, ez: (o.sz || 1) / 2, h: o.sy || 1, col: 1, brk: 0, cs: 1 } : null;
const G = MD.gameData(M, dim);
console.log('arena-test written •', MD.check(M, G).map(q => q.lv + ' ' + q.t).join(' | '));
