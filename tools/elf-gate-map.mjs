// Phase-1 first choke "elf village gate" blockout from designs/cliffside-p1-elf-bridge.md (concept, not locked), built from the elf kit (tools/elf-assets.mjs).
// Run: node tools/elf-gate-map.mjs → maps/build/test-elfgate.json → export: node tools/headless.js --url "mapbuild.html?export=test-elfgate" --js tools/mb-export.js --quiet
// Round 3 "Mossrun Gate" (user 2026-12-03: rebuild it logical + beautiful with OW / Valorant / BF level principles, bridge longer AND wider):
//   world logic: the trade road climbs north up the Mossrun ravine. Where it pinches, the elves bridged it: a 56 × 28 m living-wood bridge (deck 7.5 m)
//   from the hollow Gate Tree (west) to Lantern Terrace (east rock shelf). Traders were kept outside → Gate Market under the bridge (roofed cover);
//   a storm-felled giant trunk + stake barricades = the defenders' outer line; Split Rock (fallen boulder) hides the invader camp from the bridge.
//   The cave is the stream's old dry channel through the terrace (9 m wide, 6.5 m high, nothing standing in it) → east lane → shrine.
//   Lanes: WEST tree (SW door → plaza → stairs → bridge) • ROAD under the bridge • EAST cave / exposed cliff stair onto the terrace. Defenders: NW door, retreat ramp.
// Layout sketch: notes/../designs/cliffside-p1-elf-bridge.md §round 3 (explanation, not an approved layout).
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const W = 240, H = 252, M = MD.newMap({ id: 'test-elfgate', name: 'Test (Elf gate • เฟส 1 ด่านแรก)', W, H, surf: 0 });
M.desc = 'ด่านแรกเฟส 1 (รอบ 3 "ประตูธารมอส"): หุบเขามีลำธาร สะพานไม้มีชีวิตยาว 56 กว้าง 28 ม. จากต้นไม้เฝ้าประตูถึงลานหินโคมไฟ + ตลาดใต้สะพาน + ซุงล้ม/รั้วเสี้ยม + หินแยก + ถ้ำธารเก่ากว้าง 9 สูง 6.5 + บันไดหน้าผา + เนินถอย + ศาลาจุดยึด (blockout ยังไม่ล็อก)';
M.modes = ['siege']; M.random = 0; M.autoProps = 0; M.sky = 'day'; M.style = ''; M.fog = null;
const DY = 7.5, cx = 74, cz = 110, TR = 15;                      // deck / terrace height, gate tree centre + radius
const BX0 = 85, BX1 = 141, BZ0 = 96, BZ1 = 124;                   // bridge deck (56 × 28)
const PLX = 155, PLZ = 114, TX0 = 141, TX1 = 169, TZ0 = 88, TZ1 = 136;   // Lantern Terrace (plateau 28 × 48)
const CA = [150, 160], CB = [96, 106];                             // cave: tunnel A x (south mouth z 136), tunnel B z (east mouth x 169)
const PX = 118, PZ = 50, LX = 196, LZ = 30, CAMP = [100, 216, 140, 246];   // point (shrine), defender lodge, attacker camp
const inR = (x, z, x0, z0, x1, z1) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
const nz = (x, z) => 0.5 * Math.sin(x * 0.21 + z * 0.13) + 0.35 * Math.sin(x * 0.07 - z * 0.19 + 2) + 0.25 * Math.sin(x * 0.43 + z * 0.37);
const dSeg = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz))); return Math.hypot(x - ax - vx * t, z - az - vz * t); };
const lineD = (L, x, z) => Math.min(...L.slice(1).map((p, i) => dSeg(x, z, L[i][0], L[i][1], p[0], p[1])));
const ROAD = [[120, 246], [120, 214], [112, 198], [108, 174], [110, 152], [110, 88], [113, 66], [116, 59]], ROAD2 = [[126, 52], [150, 42], [LX - 8, LZ]];
const roadD = (x, z) => Math.min(lineD(ROAD, x, z), lineD(ROAD2, x, z));
const STR = [[125, 84, 131, 150], [131, 146, 137, 216]], POOL = [122, 80, 134, 88];   // stream (old Mossrun, shallow, visual water) + spring pool
const dRect = (x, z, r) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3]));
const strD = (x, z) => Math.min(dRect(x, z, STR[0]), dRect(x, z, STR[1]), dRect(x, z, POOL));
const DOOR = 28 * Math.PI / 180, DSX = cx - TR * Math.sin(DOOR), DSZ = cz + TR * Math.cos(DOOR), DNZ = cz - TR * Math.cos(DOOR);   // tree doors (SW attackers / NW defenders)
const RECTS = [[64, 124, 168, 216], [56, 116, 90, 142], [85, 88, TX0, BZ1], [56, 78, 90, 104], [56, 14, 200, TZ0], [TX0, TZ0, TX1, TZ1], [TX1, 60, 185, 108], CAMP];
const play = (x, z) => RECTS.some(r => inR(x, z, ...r)) || Math.hypot(x - cx, z - cz) < TR - 0.6;
const tunnel = (x, z) => inR(x, z, CA[0], CB[0], CA[1], TZ1) || inR(x, z, CA[0], CB[0], TX1, CB[1]);
const sfAt = (x, z) => { if (tunnel(x, z)) return 19; if (Math.hypot(x - cx, z - cz) < TR - 1) return 19;
  const sd = strD(x, z); if (sd === 0) return 18; if (sd < 1.8) return 16;
  if (roadD(x, z) < 3.6 || (Math.abs(x - DSX) < 2.4 && ((z > DSZ && z < 140) || (z < DNZ && z > 80)))) return 20;
  if (inR(x, z, TX0, TZ0, TX1, TZ1)) return nz(x, z) > 0.3 ? 16 : 1; return play(x, z) ? (nz(x * 1.7, z * 1.7) > 0.2 ? 16 : 1) : (nz(x * 2.3, z * 2.3) > 0 ? 17 : 16); };
for (let j = 0; j < M.ny; j++) for (let i = 0; i < M.nx; i++) { const x = i * MD.C, z = j * MD.C, k = j * M.nx + i; M.hg[k] = 0; M.sf[k] = sfAt(x, z); }
let k = 1; const o = x => M.objs.push(Object.assign({ id: k++, y: 0, rot: 0 }, x)), kit = (id, x, z, e = {}) => o(Object.assign({ t: 'kit:elfgate/' + id, x, z }, e)), elf = (id, x, z, e = {}) => o(Object.assign({ t: 'kit:elf/' + id, x, z }, e));
const R90 = Math.PI / 2;

// ---- 1. Gate Tree r15: 4 arcs tile the circle; inside: doors → ground plaza (west) → short stairs S/N → face-off landing (2 m) → main stair (10 wide) → bridge gate (7.5 m)
const q = (id, dx, dz) => kit(id, cx + dx * (TR - 0.6), cz + dz * (TR - 0.6), { rot: Math.atan2(dx, dz) });
q('trunk_door_s', 0, 1); q('trunk_door_n', 0, -1); q('trunk_gate', 1, 0); q('trunk_wall', -1, 0);
kit('stair_landing', cx - 0.5, cz); kit('root_bump', cx - 2.5, cz, { y: 2, rot: R90 });
kit('stair_short', cx - 0.5, cz + 7.7, { rot: Math.PI }); kit('stair_short', cx - 0.5, cz - 7.7);
kit('stair_main', cx + 9.4, cz, { rot: R90 });
kit('root_knot', cx - 9.5, cz); kit('barrels', cx - 9, cz + 8.5); kit('barrels', cx - 9, cz - 8.5, { rot: 2 }); kit('glow_mush', cx - 12, cz + 3); kit('glow_mush', cx - 12, cz - 4);
// door yards: a plaza in front of each door (lanterns, banner), the SW one faces the attackers
kit('lantern_post', DSX - 5, DSZ + 5); kit('banner', DSX + 5, DSZ + 4); kit('lantern_post', DSX - 5, DNZ - 5); kit('banner', DSX + 5, DNZ - 4, { rot: Math.PI });

// ---- 2. THE BRIDGE 56 × 28 m (deck 7.5): 4 spans tree gate → terrace; pavilion in the middle splits the deck into two 9 m strips
for (let i = 0; i < 4; i++) kit('span', BX0 + 7 + i * 14, (BZ0 + BZ1) / 2, { y: DY - 0.9 });
const railX = [89, 93, 97, 101, 105, 115, 119, 123, 131, 135, 139];      // 4 m rails, drop gaps x 107..113 and x 125..129 on both edges
for (const x of railX) { kit('rail', x, BZ0 + 0.3, { y: DY }); kit('rail', x, BZ1 - 0.3, { y: DY }); }
for (const z of [BZ0 + 2.3, BZ1 - 2.3]) kit('rail', BX0 + 0.3, z, { y: DY, rot: R90 });   // west deck corners hang beside the trunk
kit('pavilion', 113, 110, { y: DY });
for (const [x, z] of [[100, 103.5], [100, 116.5], [127, 103.5], [127, 116.5]]) kit('hedge_box', x, z, { y: DY, rot: R90 });
kit('barrels', 137, 100, { y: DY }); kit('crate', 137, 120, { y: DY }); kit('crate', 135.6, 121, { y: DY }); kit('banner', 139.5, BZ0 + 0.9, { y: DY });
kit('planter', 92, 100, { y: DY }); kit('planter', 92, 120, { y: DY });
for (const [x, z] of [[98, 99], [98, 121], [122, 99], [122, 121]]) kit('trunk_pillar', x, z);   // living pillars = side cover under the deck
for (const x of [98, 113, 128]) kit('vine_curtain', x, BZ1 + 0.4, { y: 3.6 });                // sight-only vines under the south edge
// under the bridge (road + stream): tipped cart across the west half, crates, the defenders' inner barricades north of it
kit('cart_tipped', 105, 104, { rot: 0.3 }); elf('crate_stack', 116, 117, { rot: 0.4 });
kit('barricade', 100, 85); kit('barricade', 121, 85); kit('barricade', 110, 79, { rot: 0.4 });
o({ t: 'water', x: (POOL[0] + POOL[2]) / 2, z: (POOL[1] + POOL[3]) / 2, sx: POOL[2] - POOL[0], sz: POOL[3] - POOL[1], y: 0.06, k: 'clear' });   // spring pool at the terrace foot
elf('rock_cluster', 135, 84, { rot: 1.2 }); elf('rock_cluster', 121, 80, { rot: 0.2 });
for (const [x0, z0, x1, z1] of STR) o({ t: 'water', x: (x0 + x1) / 2, z: (z0 + z1) / 2, sx: x1 - x0, sz: z1 - z0, y: 0.06, k: 'clear' });
for (const z of [99, 121, 141]) kit('stream_bank6', 128, z, { rot: R90 }); for (const z of [161, 183, 205]) kit('stream_bank6', 134, z, { rot: R90 });

// ---- 3. Lantern Terrace (7.5) + cave + retreat ramp + cliff stair
kit('terrace', PLX, PLZ);
kit('cave_big', (CA[0] + CA[1]) / 2, TZ1 + 1.3); kit('cave_big', TX1 + 1.3, (CB[0] + CB[1]) / 2, { rot: R90 });
kit('slope_ramp24', 157, 76, { rot: Math.PI });                                                 // terrace → basin (defenders' retreat / way up)
kit('cliff_stair', 145.5, TZ1 + 8.5);                                                            // exposed attacker way up from the valley
for (const z of [TZ1 - 6, TZ1 - 16, TZ1 - 26, CB[0] + 4]) kit('glow_mush', CA[0] + 0.9, z); kit('glow_mush', CA[1] - 0.9, TZ1 - 10); kit('glow_mush', TX1 - 6, CB[1] - 0.9);
kit('giant_tree_b', 164, 93, { y: DY }); elf('house_round', 162, 121, { y: DY }); elf('house_round', 162, 130, { y: DY, rot: 1.2 });
kit('hedge_box', 147, 128, { y: DY }); kit('hedge_box', 151, 121, { y: DY, rot: 0.5 }); kit('stone_lantern', 143, 132, { y: DY }); kit('stone_lantern', 143, 92, { y: DY });
kit('planter', 156, 104, { y: DY }); kit('crate', 150, 98, { y: DY }); kit('barrels', 148, 112, { y: DY });
kit('rune_stone', 147, 152, { rot: -0.4 }); kit('lantern_post', 162, 140);                         // old waterway marker at the cave fork
// east lane (cave exit → shrine), watched from the terrace's east edge
kit('barrels', 178, 88); kit('hedge_box', 176, 74, { rot: R90 }); kit('stone_lantern', 182, 64);

// ---- 4. attack valley (from the bridge outward): Gate Market → outer line (fallen trunk + barricades) → Split Rock → camp
kit('market_stall', 98, 132, { rot: R90 }); kit('market_stall', 98, 146, { rot: R90 }); kit('market_stall', 121, 138, { rot: -R90 }); kit('market_stall', 121, 151, { rot: -R90 });
elf('crate_stack', 94, 139, { rot: 0.2 }); elf('barrel', 101, 139); elf('crate_stack', 124, 144.5, { rot: 1.3 });
kit('shed', 81, 147, { rot: R90 }); elf('cart', 80, 147, { rot: 0.1 });
elf('well', 102, 158); elf('cart', 118, 160, { rot: 0.35 }); elf('wood_pile', 89, 159, { rot: 0.2 }); elf('wood_pile', 91.5, 161.5, { rot: -0.3 });
kit('fallen_trunk', 76, 172, { rot: 0.05 }); kit('fallen_trunk', 90, 172.6, { rot: -0.06 }); kit('root_plate', 69.5, 171.5);
kit('barricade', 104, 170); kit('barricade', 121, 166.5); kit('barricade', 147, 170, { rot: -0.15 });
kit('split_rock', 120, 190, { rot: 0.15 }); elf('tree_pine', 118, 189, { y: 5.4, col: 0 });
elf('cart', 139, 181, { rot: 0.8 }); elf('stepping_stones', 134, 170, { rot: R90 }); elf('stepping_stones', 134, 196, { rot: R90 });
elf('rock_big', 153, 204, { rot: 0.4 }); elf('rock_big', 143, 196, { rot: 2.0 }); elf('rock_big', 157, 186, { rot: 1.1 }); elf('rock_cluster', 80, 196, { rot: 0.7 }); elf('rock_cluster', 96, 188);
kit('pavise', 105, 208, { rot: 0.25 }); kit('pavise', 120, 206); kit('pavise', 135, 208, { rot: -0.25 });
// valley walls (ravine sides) + the far ridge behind the camp
for (const z of [148, 160, 172, 184, 196, 208]) kit(z % 24 ? 'ridge_a' : 'ridge_b', 61.6, z, { rot: R90 });
for (const z of [142, 154, 166, 178, 190, 202, 212]) kit(z % 24 ? 'ridge_b' : 'ridge_a', 169.9, z, { rot: -R90 });
for (const x of [70, 82, 94, 146, 158]) kit(x % 24 ? 'ridge_a' : 'ridge_b', x, 217.9, { rot: Math.PI });
kit('ridge_b', 52.6, 112, { rot: R90 });   // behind the tree (no pocket between the trunk and the cliff)

// ---- 5. defenders' basin: shrine (point), storehouse, village market, lodge (spawn)
kit('shrine', PX, PZ); kit('glow_mush', PX + 12, PZ - 9); kit('stone_lantern', PX - 12, PZ - 8); kit('stone_lantern', PX - 12, PZ + 8);
for (const z of [64, 76]) { kit('stone_lantern', 104, z); kit('stone_lantern', 120, z); }
elf('well', 100, 66); kit('lodge', 78, 42, { rot: R90 }); for (const z of [36, 39, 45]) kit('crate', 88, z); kit('barrels', 88, 49);
elf('market_stall', 66, 60, { rot: R90 }); elf('market_stall', 66, 72, { rot: R90 }); kit('leaf_stall', 92, 62, { rot: -R90 });
kit('hedge_box', 140, 62, { rot: 0.3 }); kit('crate', 160, 54); kit('crate', 161.3, 55.2); kit('signpost', 128, 60, { rot: -R90 });
kit('lodge', LX, LZ, { rot: -R90 }); kit('stone_lantern', LX - 9, LZ - 6); kit('stone_lantern', LX - 9, LZ + 6); kit('banner', LX - 9, LZ - 9);
// village houses round the basin, just outside the play edge (backdrop; no collision, the invisible wall is in front)
for (const [id, x, z, r] of [['house_spire', 66, 6, 0.3], ['house_manor', 92, 5, 0], ['house_hall', 128, 4, 0], ['house_mushroom', 160, 6, 0.4], ['house_tower', 182, 5, 0.1], ['house_cottage', 210, 8, 0.6],
  ['house_trunk', 46, 34, 1.2], ['house_cottage', 47, 56, 1.6], ['house_round', 47, 72, 0.4], ['house_manor', 210, 52, -1.2], ['house_spire', 208, 74, -1.4], ['house_trunk', 46, 94, 1.0]]) elf(id, x, z, { rot: r, col: 0 });

// ---- 6. spawns: invader camp behind a palisade (3 exits W / N / E), far south
for (const x of [113, 127]) kit('palisade', x, CAMP[1] + 0.4); for (const z of [222, 230, 238]) { kit('palisade', CAMP[0] - 0.4, z, { rot: R90 }); kit('palisade', CAMP[2] + 0.4, z, { rot: R90 }); }
o({ t: 'kit:ruins/ruins_tent_0', x: 106, z: 236, rot: 0.3 }); o({ t: 'kit:ruins/ruins_tent_1', x: 134, z: 236, rot: -0.4 });
kit('banner_red', 104, 219); kit('banner_red', 120, 219); kit('banner_red', 136, 219); kit('crate', 104, 228); kit('barrels', 136, 228);

// ---- deep forest round everything: trees where you cannot play, undergrowth along every edge (no collision past the invisible walls)
let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
const dPlay = (x, z) => { for (let r = 2; r <= 30; r += 2) for (let a = 0; a < 6.28; a += 0.8) if (play(x + Math.cos(a) * r, z + Math.sin(a) * r)) return r; return 99; };
function dPlayOut(x, z) { for (let r = 1; r <= 6; r += 1) for (let a = 0; a < 6.28; a += 0.8) if (!play(x + Math.cos(a) * r, z + Math.sin(a) * r)) return r; return 99; }
const NEAR = ['ptree/tree_a', 'ptree/tree_b', 'ptree/tree_c', 'ptree/tree_d', 'forest/forest_tree', 'forest/forest_tree.064', 'forest/forest_tree.127', 'gorge/pine_a', 'gorge/pine_c'], FAR = ['ptree/far_a', 'ptree/far_b', 'gorge/pine_b', 'gorge/pine_d'];
const UNDER = ['gorge/fern_a', 'gorge/fern_b', 'gorge/shrub_a', 'gorge/shrub_b', 'ptree/bush_a', 'ptree/bush_b', 'forest/forest_bush', 'forest/forest_tuft', 'forest/forest_tuft.150'];
const busy = (x, z) => M.objs.some(b => b.t.startsWith('kit:elf') && Math.hypot(b.x - x, b.z - z) < 7);
let nt = 0, nu = 0; const T = (t, x, z, e = {}) => o(Object.assign({ t: 'kit:' + t, x, z, rot: rnd() * 6.28, col: 0 }, e));
for (let z = 3; z < H - 2; z += 6) for (let x = 3; x < W - 2; x += 6) { const px = x + (rnd() - 0.5) * 4.5, pz = z + (rnd() - 0.5) * 4.5; if (play(px, pz) || busy(px, pz)) continue; const d = dPlay(px, pz);
  if (d < 3 || d > 20 || (d > 12 && rnd() < 0.6)) continue; const r = rnd();
  if (r < 0.8) { T(d > 16 ? pick(FAR) : pick(NEAR), px, pz, { s: 0.85 + rnd() * 0.5 }); nt++; } else if (r < 0.88) T(pick(['gorge/boulder_a', 'gorge/boulder_b', 'forest/forest_rock', 'forest/forest_rock.011']), px, pz, { s: 0.8 + rnd() * 0.8 });
  else if (r < 0.94) T(pick(['gorge/log_a', 'forest/forest_log', 'gorge/stump_a']), px, pz); else T(pick(['gorge/snag_a', 'gorge/snag_b']), px, pz);
  if (d < 8) { T(pick(UNDER), px + (rnd() - 0.5) * 5, pz + (rnd() - 0.5) * 5, { s: 0.9 + rnd() * 0.6 }); nu++; } }
const keep = (px, pz) => roadD(px, pz) < 5 || strD(px, pz) < 2.5 || Math.hypot(px - cx, pz - cz) < TR + 3 || inR(px, pz, BX0 - 2, BZ0 - 4, TX1 + 2, TZ1 + 20) || Math.hypot(px - PX, pz - PZ) < 13
  || Math.hypot(px - LX, pz - LZ) < 10 || inR(px, pz, ...CAMP) || inR(px, pz, DSX - 7, DSZ, DSX + 7, 140) || inR(px, pz, DSX - 7, 80, DSX + 7, DNZ) || busy(px, pz) || inR(px, pz, 140, 60, 186, 92);
for (let z = 2; z < H; z += 3.5) for (let x = 2; x < W; x += 3.5) { const px = x + (rnd() - 0.5) * 3, pz = z + (rnd() - 0.5) * 3; if (!play(px, pz) || keep(px, pz)) continue;
  if (dPlayOut(px, pz) < 3 && rnd() < 0.3) { T(pick(UNDER), px, pz, { s: 0.8 + rnd() * 0.5 }); nu++; } else if (rnd() < 0.03) T(pick(['forest/forest_mush', 'forest/forest_mush.099']), px, pz); }
console.log('forest:', nt, 'trees', nu, 'undergrowth');
{ const CS = 2, nx = Math.ceil(W / CS), nz = Math.ceil(H / CS), P = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && play((i + 0.5) * CS, (j + 0.5) * CS);
  const wall = (x, z, sx, sz) => o({ t: 'box', vis: 0, col: 1, c: '#ff5a5a', x, z, sx, sz, sy: 26, y: -1 }); let nw = 0;
  for (let j = 0; j <= nz; j++) { let a = -1; for (let i = 0; i <= nx; i++) { const e = i < nx && P(i, j) !== P(i, j - 1); if (e && a < 0) a = i; if (!e && a >= 0) { wall((a + i) / 2 * CS, j * CS, (i - a) * CS + 0.6, 0.8); nw++; a = -1; } } }
  for (let i = 0; i <= nx; i++) { let a = -1; for (let j = 0; j <= nz; j++) { const e = j < nz && P(i, j) !== P(i - 1, j); if (e && a < 0) a = j; if (!e && a >= 0) { wall(i * CS, (a + j) / 2 * CS, 0.8, (j - a) * CS + 0.6); nw++; a = -1; } } }
  console.log('boundary walls:', nw); }

// ---- mode
o({ t: 'core', x: PX, z: PZ, n: 1, s: 7 }); o({ t: 'sgA', x: 120, z: 236, ph: 1 }); o({ t: 'sgB', x: LX - 4, z: LZ, ph: 1 }); o({ t: 'phase', ph: 1, x: W / 2, z: H / 2, sx: W, sz: H });
M.seq = k; fs.writeFileSync('maps/build/test-elfgate.json', JSON.stringify(MD.pack(M)));
console.log('test-elfgate written', M.objs.length, 'objs');
