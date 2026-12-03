// Showcase map for the elf kit (tools/elf-assets.mjs): every piece laid out apart in rows + one assembled bridge scene.
// Run: node tools/elf-kit-map.mjs → maps/build/test-elfkit.json → export: node tools/headless.js --url "mapbuild.html?export=test-elfkit" --js tools/mb-export.js --quiet
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const inf = JSON.parse(fs.readFileSync('assets/mapkit/elfgate.info.json', 'utf8'));
const W = 200, H = 140, M = MD.newMap({ id: 'test-elfkit', name: 'Test (Elf kit showcase)', W, H, surf: 0 });
M.desc = 'ชุดชิ้นส่วนหมู่บ้านเอลฟ์ วางแยกชิ้นให้ดู + สะพานประกอบ 1 ชุด'; M.modes = ['siege']; M.random = 0; M.autoProps = 0; M.sky = 'day'; M.style = '';
let k = 1; const o = x => M.objs.push(Object.assign({ id: k++, y: 0, rot: 0, s: 1 }, x)); const lay = [];
for (const g of [1, 2, 3, 4]) { let x = 8; const z = [0, 22, 52, 82, 108][g];
  for (const [id, q] of Object.entries(inf)) { if (q.grp !== g) continue; x += q.w / 2; o({ t: 'kit:elfgate/' + id, x, z }); lay.push([id, x, z, q.h]); x += q.w / 2 + 4; } }
// assembled: tree A — deck ×2 — tree B, rails, planters, vines, living pillars
const ax = 150, az = 60, DY = 6.5; o({ t: 'kit:elfgate/giant_tree_a', x: ax, z: az }); o({ t: 'kit:elfgate/giant_tree_b', x: ax + 6.6 * 2 + 8, z: az });
const dx = ax + 6.6 + 4; o({ t: 'kit:elfgate/deck', x: dx, z: az, y: DY - 0.45 }); o({ t: 'kit:elfgate/deck', x: dx, z: az + 4, y: DY - 0.45 }); o({ t: 'kit:elfgate/deck', x: dx, z: az - 4, y: DY - 0.45 });
for (const s of [-1, 1]) { o({ t: 'kit:elfgate/rail', x: dx - 2, z: az + s * 5.8, y: DY }); o({ t: 'kit:elfgate/planter', x: dx + 2.2, z: az + s * 5.5, y: DY });
  o({ t: 'kit:elfgate/vine_curtain', x: dx, z: az + s * 6.1, y: DY - 3.4 }); o({ t: 'kit:elfgate/trunk_pillar', x: dx + s * 3.2, z: az + s * 7.5 }); }
o({ t: 'kit:elfgate/banner', x: dx + 3.6, z: az - 5.6, y: DY }); o({ t: 'kit:elfgate/root_arch', x: dx, z: az + 18 }); o({ t: 'kit:elfgate/giant_mush', x: dx - 6, z: az + 12 }); o({ t: 'kit:elfgate/stone_lantern', x: dx + 5, z: az + 10 });
M.seq = k; fs.writeFileSync('maps/build/test-elfkit.json', JSON.stringify(MD.pack(M)));
fs.writeFileSync('shots/elfkit_layout.json', JSON.stringify({ lay, ax, az, dx }));
console.log('test-elfkit written', M.objs.length, 'objs');
