// Phase-1 blockout "test" (original layout, concept only): a winding route of connected spaces
// spawn yard → open yard A → 3 ways into plaza B → 3 ways into the hall court → hall (capture) with 4 entrances.
// Run: node tools/test-map.mjs → export: node tools/headless.js --url "mapbuild.html?export=test-1" --js tools/mb-export.js --quiet
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const EMPTY = process.argv.includes('empty');   // `node tools/test-map.mjs empty` = blank spacious canvas for the team to design on
if (EMPTY) {
  const W = 240, H = 240, E = MD.newMap({ id: 'test-1', name: 'Test (เฟส 1 แมพเปล่า)', W, H, surf: 0 });
  E.desc = 'แมพเปล่าสำหรับออกแบบเฟส 1 ใหม่ (240×240 ม.) • ลุคสีน้ำ';
  E.modes = ['siege']; E.random = 0; E.autoProps = 0; E.sky = 'day';
  let k = 1; const o = x => E.objs.push(Object.assign({ id: k++, y: 0, rot: 0 }, x));
  o({ t: 'core', x: 120, z: 60, n: 1, s: 7 }); o({ t: 'sgA', x: 120, z: 215, ph: 1 }); o({ t: 'sgB', x: 120, z: 15, ph: 1 });
  o({ t: 'phase', ph: 1, x: W / 2, z: H / 2, sx: W, sz: H });
  E.seq = k; fs.writeFileSync('maps/build/test-1.json', JSON.stringify(MD.pack(E)));
  console.log('test (empty) written', W + 'x' + H); process.exit(0);
}
const W = 120, H = 130;
const M = MD.newMap({ id: 'test-1', name: 'Test (เฟส 1 blockout)', W, H, surf: 6 });
M.desc = 'ทดลองผังเฟส 1: ทางคดเคี้ยว 3 ชั้นคอขวด ลาน → ลานกลาง → ศาลา (blockout ยังไม่ล็อก)';
M.modes = ['siege']; M.random = 0; M.autoProps = 0; M.sky = 'day'; M.style = '';
const { nx, ny } = M, inR = (x, z, x0, z0, x1, z1) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
// ---- terrain: ledge +3 (west), alley +3, terrace +3 (west of hall), cliff mass +9, ramps
const hAt = (x, z) => {
  if (inR(x, z, 0, 0, 26, 52) || inR(x, z, 26, 44, 34, 52)) return 9;                 // rock mass (out of play)
  if (inR(x, z, 26, 0, 40, 44)) return 3;                                              // terrace
  if (inR(x, z, 40, 0, 46, 8)) return lerp(3, 0, (x - 40) / 6);                        // ramp terrace → back street (defenders)
  if (inR(x, z, 40, 12, 46, 26)) return lerp(3, 0, (x - 40) / 6);                      // ramp terrace → hall west door
  if (inR(x, z, 34, 44, 40, 56)) return 3;                                             // alley (high flank)
  if (inR(x, z, 6, 52, 34, 76)) return 3;                                              // ledge
  if (inR(x, z, 34, 56, 42, 62)) return lerp(3, 0, (x - 34) / 8);                      // ledge/alley → plaza ramp
  if (inR(x, z, 10, 76, 18, 82)) return lerp(3, 0, (z - 76) / 6);                      // yard A → ledge ramp
  return 0;
};
const sfAt = (x, z) => {
  if (inR(x, z, 6, 76, 44, 130)) return 0;                                             // yard A grass
  if (inR(x, z, 6, 52, 34, 76)) return 5;                                              // ledge rock
  if (inR(x, z, 26, 0, 40, 44)) return 1;                                              // terrace garden
  if (inR(x, z, 0, 0, 34, 52)) return 7;
  return inR(x, z, 40, 30, 82, 46) || inR(x, z, 40, 56, 96, 84) ? 4 : 8;   // courts: packed path • streets: sand
};
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * MD.C, z = j * MD.C, k = j * nx + i; M.hg[k] = hAt(x, z); M.sf[k] = sfAt(x, z); }
let id = 1; const nid = () => id++;
const wall = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts, th: 1, h: 7, c: '#d6ccb6', m: 'stone', closed: 0, curve: 0, brk: 0 }, o));
const ROOFS = ['#b8705a', '#7d8ea3', '#a8846a'];let nb = 0;
const block = (x0, z0, x1, z1, o = {}) => { wall([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], Object.assign({ closed: 1 }, o)); const h = o.h || 7;
  if (h >= 5 && !o.noRoof) M.objs.push({ id: id++, t: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, sx: x1 - x0 + 1.2, sz: z1 - z0 + 1.2, sy: 0.8, y: h, c: o.roof || ROOFS[nb++ % 3], col: 1 }); };
const obj = o => M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o));
const box = (x, z, sx, sz, sy, c, y) => obj({ t: 'box', x, z, sx, sz, sy, c: c || '#7a6a55', col: 1, y: y || 0 });
const ROOF = '#7a6a5c', HOUSE = '#e3d6bd', WOOD = '#7a5a3a';
// ---- map border
wall([[0, 0], [W, 0], [W, H], [0, H]], { closed: 1, h: 12, th: 2, c: '#cfc3ab' });
// ---- attacker spawn yard (exits north + east)
wall([[6, 112], [12, 112]], { h: 4 }); wall([[17, 112], [28, 112], [28, 118]], { h: 4 }); wall([[28, 123], [28, 128]], { h: 4 });
// ---- yard A: south-west, open with cover; bounded by ledge cliff (north) and warehouse (east)
block(44, 84, 72, 128, { c: HOUSE, h: 8 });                                            // warehouse
for (const [x, z, sx, sz] of [[34, 100, 4, 2], [22, 94, 3, 3], [38, 116, 2, 5], [30, 88, 5, 1.2]]) box(x, z, sx, sz, 1.6, WOOD);
obj({ t: 'ptree', x: 16, z: 90, brk: 0 }); obj({ t: 'ptree', x: 40, z: 106, brk: 0 });
// ---- inn (interior route A → plaza): doors south (from street start) and east (into plaza)
wall([[32, 60], [44, 60], [44, 65]], { c: HOUSE, h: 6 }); wall([[44, 68.5], [44, 78], [38.5, 78]], { c: HOUSE, h: 6 });
wall([[35, 78], [32, 78], [32, 60]], { c: HOUSE, h: 6 });
box(38, 66, 4, 1.4, 1.1, WOOD); box(36, 72, 1.4, 3, 1.1, WOOD);                        // counter + table
// ---- ledge parapet (cover above yard A + street)
wall([[20, 76], [30, 76]], { th: 0.8, h: 1.2 }); wall([[6, 76], [9, 76]], { th: 0.8, h: 1.2 });
// ---- plaza B (mid clash): fountain + carts + stalls
obj({ t: 'cyl', x: 68, z: 68, sx: 6, sz: 6, sy: 1.2, c: '#9aa7ad', col: 1 });
for (const [x, z, sx, sz] of [[54, 64, 4, 2], [82, 62, 2, 4], [58, 76, 3, 3], [86, 74, 5, 2], [74, 58, 2, 2]]) box(x, z, sx, sz, 1.7, WOOD);
block(72, 82, 96, 128, { c: HOUSE, h: 8 });                                            // south-east houses
block(96, 46, 100, 128, { c: HOUSE, h: 9 });                                           // row between lane/plaza and defender street
// ---- gate row between plaza and hall court: W2 house, arch under bridge, pillar block, E block
block(40, 44, 54, 56, { c: HOUSE, h: 8 });
block(63, 45, 70, 51, { c: '#7d7870', h: 5, noRoof: 1 });                                         // gatehouse pillar under the bridge
block(70, 45, 90, 56, { c: HOUSE, h: 8 });
wall([[54, 45], [55, 45], [55, 51]], { h: 5 });                                        // arch west jamb
M.floors.push({ id: nid(), x: 62, z: 48, w: 16, d: 6, rot: 0, y: 5, th: 0.8, c: '#7d7870' });          // bridge over the arch (defender high ground)
M.floors.push({ id: nid(), x: 68, z: 40.5, w: 4, d: 9, rot: 0, y: 0.3, y2: 5, th: 0.4, c: '#8a8478', steps: 1 });   // stairs court → bridge
wall([[54.5, 51.2], [69.5, 51.2]], { th: 0.5, h: 1.1, base: 5 });                      // bridge parapet (south, faces plaza)
// ---- east lane (right flank): plaza → stable yard
for (const [x, z] of [[93, 50], [93, 40]]) box(x, z, 2, 2, 1.4, WOOD);
// ---- hall (capture): walls x 46–74, z 8–32, 4 entrances
const HALL = '#efe6d2';
wall([[46, 32], [57, 32]], { c: HALL, h: 8 }); wall([[63, 32], [74, 32], [74, 20]], { c: HALL, h: 8 });
wall([[74, 16], [74, 8], [68, 8]], { c: HALL, h: 8 }); wall([[64, 8], [46, 8], [46, 16]], { c: HALL, h: 8 }); wall([[46, 22], [46, 32]], { c: HALL, h: 8 });
for (const [x, z] of [[52, 14], [68, 14], [52, 26], [68, 26]]) obj({ t: 'cyl', x, z, sx: 2.2, sz: 2.2, sy: 8, c: '#a89e8a', col: 1 });   // pillars
box(60, 15.5, 6, 2, 1.3, '#8f7a5a');                                                    // altar (cover)
M.floors.push({ id: nid(), x: 60, z: 10.5, w: 24, d: 4, rot: 0, y: 4, th: 0.5, c: '#7a5a3a' });          // north gallery (defender)
M.floors.push({ id: nid(), x: 49.5, z: 17, w: 3, d: 8, rot: 0, y: 4, y2: 0.3, th: 0.4, c: '#7a5a3a', steps: 1 });   // gallery stairs (west, inside)
wall([[48, 12.6], [72, 12.6]], { th: 0.4, h: 1.0, base: 4, c: WOOD });                 // gallery rail
// ---- stable (east side room): breakable wood front + side door, door into the hall
wall([[74, 12], [90, 12], [90, 34], [89, 34]], { c: WOOD, h: 6, m: 'wood' }); wall([[86, 34], [83, 34]], { c: WOOD, h: 6, m: 'wood' });
wall([[83, 34], [77, 34]], { c: '#c0703c', h: 6, m: 'wood', brk: 1 });                 // breakable front
wall([[77, 34], [74, 34], [74, 32]], { c: WOOD, h: 6, m: 'wood' });
for (const [x, z] of [[80, 18], [84, 26]]) box(x, z, 3, 1.5, 1.4, WOOD);
// ---- hall court (in front of the hall): low cover + terrace parapet
for (const [x, z, sx, sz] of [[52, 38, 3, 1.2], [76, 40, 1.2, 3]]) box(x, z, sx, sz, 1.2, '#8a8478');
wall([[40, 30], [40, 36]], { th: 0.8, h: 1.2, base: 3 }); wall([[40, 39], [40, 44]], { th: 0.8, h: 1.2, base: 3 });
// ---- defender side: spawn yard (east) + street + back street
wall([[100, 30], [120, 30]], { h: 4 }); wall([[100, 46], [120, 46]], { h: 4 });
block(76, 8.5, 96, 11.5, { c: HOUSE, h: 7 });                                          // block north of the stable (keeps back street narrow)
block(100, 8, 104, 30, { c: HOUSE, h: 7 });
// ---- siege markers (one phase)
obj({ t: 'core', x: 60, z: 22, n: 1, s: 7 });
obj({ t: 'sgA', x: 17, z: 121, ph: 1 }); obj({ t: 'sgB', x: 110, z: 38, ph: 1 });
obj({ t: 'phase', ph: 1, x: W / 2, z: H / 2, sx: W, sz: H });
M.seq = id;
fs.writeFileSync('maps/build/test-1.json', JSON.stringify(MD.pack(M)));
const dim = o => MD.OBJ[o.t] && MD.OBJ[o.t].cat === 'prim' ? { ex: (o.sx || 1) / 2, ez: (o.sz || 1) / 2, h: o.sy || 1, col: 1, brk: 0, cs: 1 } : null;
const G = MD.gameData(M, dim);
console.log('test written •', MD.check(M, G).map(q => q.lv + ' ' + q.t).join(' | '));
