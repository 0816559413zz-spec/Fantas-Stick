// Sample map for the Elf Village kit (assets/src/elf_build.py + node tools/elf-register.mjs): maps/build/elf-demo.json
// North = catalog of every elf/* piece, south = a small village: stairs -> 3 m deck -> walkway -> rope bridge -> deck -> ramp,
// great tree house, cliff 6 m with stairs, waterfall, hollow log tunnel, root bridge over a stream, houses, props.
// Export: node tools/headless.js --url "mapbuild.html?export=elf-demo" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=elf-demo
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const INF = JSON.parse(fs.readFileSync('assets/mapkit/elf.info.json', 'utf8'));
const W = 200, H = 170;
const M = MD.newMap({ id: 'elf-demo', name: 'Elf Village Kit Demo', W, H, surf: 0 });
M.desc = 'Elf Village kit (elf/*): catalog + sample village';
M.modes = ['ffa', 'tdm', 'coop']; M.random = 0; M.autoProps = 0; M.sky = 'day';
let id = 1; const nid = () => id++;
const put = (k, x, z, rot = 0, o = {}) => M.objs.push(Object.assign({ id: nid(), t: 'kit:elf/' + k, x, z, y: 0, rot }, o));
// catalog rows along the north edge
let rowEnd = 0;
{ let x = 4, z = 4, rowD = 0; for (const k of Object.keys(INF)) { const { w, d } = INF[k]; if (x + w > W - 4) { x = 4; z += rowD + 3; rowD = 0; } put(k, x + w / 2, z + d / 2); x += w + 3; rowD = Math.max(rowD, d); } rowEnd = z + rowD; }
// village centre
const cx = 100, cz = rowEnd + 45, Q = Math.PI / 2, P = (k, dx, dz, rot = 0, o) => put(k, cx + dx, cz + dz, rot, o);
// walkway chain along +z (stairs climb towards +z, rot PI = descend)
P('stairs_3', 0, -4.4); P('deck_4', 0, 0); P('walkway_4', 0, 4); P('bridge_rope', 0, 12); P('deck_4', 0, 20); P('ramp_3', 0, 25.75, Math.PI);
// west: great tree house, giant oak, log tunnel, tower, cottage, pond + willow
P('treehouse', -24, -4); P('tree_giant', -26, 24); P('log_tunnel', -12, 20); P('house_tower', -40, 10); P('house_cottage', -36, 34, Q); P('pond', -18, 38); P('tree_willow', -26, 42);
// east: cliff 6 m + stairs, waterfall, stream + root bridge, trunk house
P('cliff_6', 20, 0); P('stairs_6', 20, -6); P('waterfall', 30, -1); P('stream_8', 22, 24, Q); P('root_bridge', 22, 24); P('house_trunk', 40, 20); P('rock_big', 34, 32); P('mushroom_giant', 14, 34);
// south (front): houses around a square
P('house_spire', -12, -20); P('house_round', 12, -20); P('house_mushroom', -30, -22); P('house_manor', 34, -22); P('house_hall', 0, -34);
P('well', 8, -10); P('market_stall', -8, -10); P('campfire', 10, 6); P('bench', 12, 9, Math.PI); P('table_round', -8, 6); P('fountain', 0, -14);
P('lantern_post', 3, -7); P('lantern_post', -3, -7, Math.PI); P('lantern_string', 0, -26); P('crystal_cluster', 6, 14); P('statue', -6, 14);
P('gate_arch', 0, -44); P('palisade_4', -4.5, -44); P('palisade_4', 4.5, -44); P('palisade_corner', -8, -44); P('palisade_corner', 8, -44);
P('tree_round', -18, -8); P('tree_blossom', 18, -10); P('tree_elder', -44, -8); P('tree_pine', 46, 4); P('tree_autumn', 24, 40); P('tree_slim', -4, 44);
P('bush_round', 5, -24); P('bush_flower', -5, -24); P('flowers', 3, 30); P('bush_fern', -10, 28); P('mushroom_small', -14, 12); P('fence_low', 18, -14); P('fence_woven', -18, -14);
P('barrel', -11, -8); P('crate_stack', -12, -12); P('cart', 14, -6, 0.4); P('banner', 4, -40); P('banner', -4, -40); P('target', 40, -4); P('bow_rack', 40, -8);
// spawns
[[-30, -36], [30, -36], [-44, 24], [44, 34], [0, 40], [-20, 0], [24, 10], [0, -40]].forEach(([x, z]) => M.objs.push({ id: nid(), t: 'spawn', x: cx + x, z: cz + z, y: 0, rot: 0 }));
M.objs.push({ id: nid(), t: 'spawnR', x: cx - 46, z: cz, y: 0, rot: Q }, { id: nid(), t: 'spawnB', x: cx + 46, z: cz, y: 0, rot: -Q });
M.seq = id;
fs.writeFileSync('maps/build/elf-demo.json', JSON.stringify(MD.pack(M)));
console.log('elf-demo written', W + 'x' + H, M.objs.length, 'objs, village centre', cx, cz);
