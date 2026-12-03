// Phase-1 first choke "elf village gate" blockout from designs/cliffside-p1-elf-bridge.md (concept, not locked), built from the elf kit (tools/elf-assets.mjs).
// Run: node tools/elf-gate-map.mjs → maps/build/test-elfgate.json → export: node tools/headless.js --url "mapbuild.html?export=test-elfgate" --js tools/mb-export.js --quiet
// Layout (north up, attackers from the south, point east):
//   hollow guard tree (west): doors S (attackers) / N (defenders) → short stairs → shared face-off landing (2 m) → one wide main stair → bridge gate (6.5 m)
//   short wide bridge over the road → plateau (east) with retreat slope towards the point; cave in its south face = tunnel that comes out in the slope (flank)
//   point = elf shrine (layer-2 choke: 4 gates) ~46 m past the bridge; spawns: invader camp (south), elf lodge (east); stream + wind rune = elemental markers (no mechanics yet)
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const W = 220, H = 140, M = MD.newMap({ id: 'test-elfgate', name: 'Test (Elf gate • เฟส 1 ด่านแรก)', W, H, surf: 0 });
M.desc = 'ด่านแรกเฟส 1: สะพานเอลฟ์เหนือถนน + ต้นไม้เฝ้าประตู (ลานปะทะ + บันไดหลัก) + เนินถอย + อุโมงค์ถ้ำ + ศาลาจุดยึด (blockout ยังไม่ล็อก)';
M.modes = ['siege']; M.random = 0; M.autoProps = 0; M.sky = 'day'; M.style = ''; M.fog = null;
const cx = 40, cz = 70, TR = 10, RX = 57, DY = 6.5, PX = 95, PZ = 46;   // tree centre, trunk radius, road x, bridge deck height, point
const inR = (x, z, x0, z0, x1, z1) => x >= x0 && x <= x1 && z >= z0 && z <= z1, lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const nz = (x, z) => 0.5 * Math.sin(x * 0.21 + z * 0.13) + 0.35 * Math.sin(x * 0.07 - z * 0.19 + 2) + 0.25 * Math.sin(x * 0.43 + z * 0.37);
const play = (x, z) => (Math.abs(x - RX) < 7 && z >= 44) || inR(x, z, 44, 82, 80, 110) || inR(x, z, 30, 90, 53, 101) || Math.hypot(x - cx, z - cz) < 13 || (Math.abs(x - 37.6) < 4 && inR(x, z, 0, 44, W, 61))
  || inR(x, z, 36, 36, 112, 56) || Math.hypot(x - PX, z - PZ) < 17 || inR(x, z, 100, 38, 200, 54) || Math.hypot(x - 190, z - 46) < 13 || inR(x, z, 46, 116, 68, 140) || inR(x, z, 61, 56, 106, 84);
const slopeH = x => lerp(DY, 0, (x - 82) / 22);
const STREAM = [31, 94, 52, 98];
const dRect = (x, z, r) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3]));
const hAt = (x, z) => {
  if (inR(x, z, 70, 72, 74, 84)) return 0;                                                       // tunnel A (cave → north, under the plateau)
  if (inR(x, z, 70, 70, 96, 74)) return x < 80 ? 0 : lerp(0, slopeH(96), (x - 80) / 16);         // tunnel B (east, rises out into a gully in the slope)
  if (inR(x, z, 63, 58, 82, 82)) return DY;                                                      // plateau (bridge east head)
  if (inR(x, z, 82, 58, 104, 82)) return slopeH(x);                                              // retreat slope → point
  const ds = dRect(x, z, STREAM); if (ds < 1.8) return ds === 0 ? -1.1 : lerp(-1.1, 0, ds / 1.8); // stream channel (elemental route marker)
  let h = 0; if (x < 30) h = Math.max(h, lerp(0, 14, (30 - x) / 16));                            // west forest hill
  if (inR(x, z, 80, 86, W, H)) h = Math.max(h, lerp(0, 12, Math.min(x - 80, z - 86) / 10));      // south-east forest hill
  return h + (play(x, z) ? 0 : 0.6 + nz(x, z)); };
const sfAt = (x, z) => { if (inR(x, z, 70, 70, 96, 84) && hAt(x, z) < slopeH(Math.max(82, x)) - 0.5 && !inR(x, z, 74.01, 74.01, 96, 84)) return 19;
  if (Math.hypot(x - cx, z - cz) < TR - 1) return 19; if (dRect(x, z, STREAM) === 0) return 18; if (dRect(x, z, STREAM) < 1.8) return 16;
  if ((Math.abs(x - RX) < 3.5 && z > 46) || inR(x, z, 36, 43, PX - 8, 49) || inR(x, z, PX + 8, 43, 190, 49) || (Math.abs(x - 37.6) < 2 && inR(x, z, 0, 43, W, 61)) || (Math.abs(x - 98) < 2 && inR(x, z, 0, 54, W, 64))) return 20;
  if (inR(x, z, 63, 58, 104, 82)) return nz(x, z) > 0.3 ? 16 : 1; return play(x, z) ? (nz(x * 1.7, z * 1.7) > 0.2 ? 16 : 1) : (nz(x * 2.3, z * 2.3) > 0 ? 17 : 16); };
for (let j = 0; j < M.ny; j++) for (let i = 0; i < M.nx; i++) { const x = i * MD.C, z = j * MD.C, k = j * M.nx + i; M.hg[k] = hAt(x, z); M.sf[k] = sfAt(x, z); }
let k = 1; const ya = (x, z, y) => y - hAt(x, z), o = x => M.objs.push(Object.assign({ id: k++, y: 0, rot: 0 }, x)), kit = (id, x, z, e = {}) => o(Object.assign({ t: 'kit:elfgate/' + id, x, z }, e));

// ---- 1. hollow guard tree: S door (attackers), N door (defenders), E bridge gate, W wall
const q = (id, dx, dz) => kit(id, cx + dx * (TR - 0.6), cz + dz * (TR - 0.6), { rot: Math.atan2(dx, dz) });
q('trunk_door_s', 0, 1); q('trunk_door_n', 0, -1); q('trunk_gate', 1, 0); q('trunk_wall', -1, 0);
// stair (user sketch): door → short stair → shared landing (face-off) → wide main stair → gate
kit('stair_landing', cx - 2, cz); kit('root_bump', cx - 3.4, cz, { y: 2 });                       // root ridge across the landing = the cover both teams fight over
kit('stair_short', cx - 2, cz + 5.2, { rot: Math.PI }); kit('stair_short', cx - 2, cz - 5.2);
kit('stair_main', cx + 6.1, cz, { rot: Math.PI / 2 });
kit('barrels', cx - 5.6, cz + 6.6); kit('barrels', cx - 5.6, cz - 6.4, { rot: 2 }); kit('glow_mush', cx - 7.4, cz + 0.5);

// ---- 2. bridge: 2 × 3 decks (16 × 12 m) from the tree gate over the road onto the plateau + cover on the deck
for (const x of [cx + 13.5, cx + 21.5]) for (const dz of [-4, 0, 4]) kit('deck', x, cz + dz, { y: ya(x, cz + dz, DY - 0.45) });
for (const s of [-1, 1]) { for (const x of [cx + 11.5, cx + 19.5, cx + 23.5]) kit('rail', x, cz + s * 5.85, { y: ya(x, cz + s * 5.85, DY) }); kit('planter', cx + 15.5, cz + s * 5.5, { y: ya(cx + 15.5, cz, DY) });
  kit('trunk_pillar', RX - 4.8, cz + s * 4.5); kit('trunk_pillar', RX + 3.3, cz + s * 4.5); }               // pillars on both sides of the road under the bridge (cover from the plateau edge)
kit('barrels', cx + 18, cz, { y: DY }); kit('planter', cx + 14, cz - 2.4, { y: DY }); kit('planter', cx + 14, cz + 2.4, { y: DY });   // deck cover
for (const x of [RX - 3, RX + 1]) kit('vine_curtain', x, cz + 6.3, { y: DY - 3.6 });
kit('banner', cx + 25, cz - 5.4); kit('giant_tree_b', cx + 32, cz - 8, { rot: -Math.PI / 2 });

// ---- plateau faces: mossy rock cliffs (base at absolute 0) + parapet roots on the road edge
const cf = (id, x, z, rot) => kit(id, x, z, { rot, y: ya(x, z, 0) });
for (const z of [62, 70, 78]) cf('cliff_face', 63, z, -Math.PI / 2);
cf('cliff_face_s', 65.5, 82, 0); cf('cliff_face_s', 79.5, 82, 0); for (const x of [67, 75]) cf('cliff_face', x, 58, Math.PI); cf('cliff_face_s', 80.5, 58, Math.PI);
for (const [z, r] of [[58, Math.PI], [82, 0]]) { cf('cliff_face_s', 84.5, z, r); cf('cliff_low', 91, z, r); }
kit('root_seg', 64.8, 60.6, { rot: Math.PI / 2 }); kit('root_seg', 64.8, 79.4, { rot: Math.PI / 2 });   // 2. parapet: defenders must lean out to shoot the road
kit('stone_lantern', 76, 64); kit('planter', 70, 61); kit('root_bump', 74, 66, { rot: 0.4 });

// ---- 1. cave tunnel: open cave mouth → roofed passage under the plateau → open gully out into the retreat slope (behind the defenders)
kit('cave_open', 72, 83.3); kit('lantern_post', 66.5, 85);
M.floors.push({ id: k++, x: 72, z: 77.6, w: 4.8, d: 10.8, rot: 0, y: DY, th: 1.4, c: '#6f7f4d' });
M.floors.push({ id: k++, x: 76.2, z: 72, w: 12.8, d: 4.8, rot: 0, y: DY, th: 1.4, c: '#6f7f4d' });
kit('lantern_post', 71, 79); kit('glow_mush', 73, 75.5); kit('glow_mush', 79, 72); kit('glow_mush', 88, 72.5);
for (const x of [84, 89, 94]) for (const zz of [68.6, 75.4]) o({ t: 'kit:' + (x % 2 ? 'gorge/fern_a' : 'ptree/bush_a'), x, z: zz, rot: x * 0.7 });

// ---- approach (attacker side): cover + boundary stone at the root arch
kit('root_arch', RX, cz + 18); kit('rune_stone', RX - 6, cz + 19); kit('leaf_stall', RX - 7.5, cz + 13, { rot: Math.PI / 2 });
kit('giant_mush', RX + 6.5, cz + 31); kit('giant_mush', RX - 8, cz + 34); kit('root_bump', RX + 2.5, cz + 38); kit('crate', RX - 3, cz + 44);
// 6. elemental markers: stream to freeze across (log = normal crossing), wind rune under the plateau cliff (wind-jump spot)
o({ t: 'water', x: (STREAM[0] + STREAM[2]) / 2, z: (STREAM[1] + STREAM[3]) / 2, sx: STREAM[2] - STREAM[0] + 1.2, sz: STREAM[3] - STREAM[1] + 1.2, y: -0.35, k: 'clear' });
kit('root_seg', 44, 96, { rot: Math.PI / 2, y: -0.5 }); kit('glow_mush', 34, 92.5); kit('glow_mush', 49, 99.5);
kit('rune_stone', 60.6, 80.6, { rot: -Math.PI / 2 }); kit('glow_mush', 60.2, 77.5);

// ---- 4. north band (bridge exit → shrine): cover all the way
kit('leaf_stall', 70, 52); kit('root_bump', 78, 49.6, { rot: 0.25 }); kit('giant_mush', 66, 40); kit('barrels', 84, 54); kit('rune_stone', 75, 40.5); kit('crate', 61, 51);
kit('stone_lantern', RX - 5, 50); kit('signpost', RX + 6, 43.5, { rot: -Math.PI / 2 }); kit('giant_tree_a', 36, 40); kit('lantern_post', 50.5, 56);

// ---- 3. point: elf shrine with 4 gates (W bridge side, S slope side, E defenders, N loop path)
kit('shrine', PX, PZ); kit('glow_mush', PX + 12, PZ - 9); kit('stone_lantern', PX - 12, PZ - 8); kit('stone_lantern', PX - 12, PZ + 8);

// ---- 7. spawns: elf lodge (defenders, front door west) / invader camp behind a palisade (attackers, open north)
kit('lodge', 191, PZ); kit('stone_lantern', 181, PZ - 5); kit('stone_lantern', 181, PZ + 5); kit('banner', 182, PZ - 7.5);
for (const x of [50, 58, 66]) kit('palisade', x, 138.6); for (const zz of [126, 134]) { kit('palisade', 46.6, zz, { rot: Math.PI / 2 }); kit('palisade', 67.4, zz, { rot: Math.PI / 2 }); }
o({ t: 'kit:ruins/ruins_tent_0', x: 51, z: 131, rot: 0.3 }); o({ t: 'kit:ruins/ruins_tent_1', x: 63, z: 132, rot: -0.4 });
kit('banner_red', 52.5, 122.5); kit('banner_red', 61.5, 122.5); kit('crate', 49.5, 125); kit('barrels', 64.5, 125.5);

// ---- deep forest round everything: trees where you cannot play, undergrowth along every edge
let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
const dPlay = (x, z) => { for (let r = 2; r <= 30; r += 2) for (let a = 0; a < 6.28; a += 0.8) if (play(x + Math.cos(a) * r, z + Math.sin(a) * r)) return r; return 99; };
function dPlayOut(x, z) { for (let r = 1; r <= 6; r += 1) for (let a = 0; a < 6.28; a += 0.8) if (!play(x + Math.cos(a) * r, z + Math.sin(a) * r)) return r; return 99; }
const NEAR = ['ptree/tree_a', 'ptree/tree_b', 'ptree/tree_c', 'ptree/tree_d', 'forest/forest_tree', 'forest/forest_tree.064', 'forest/forest_tree.127', 'gorge/pine_a', 'gorge/pine_c'], FAR = ['ptree/far_a', 'ptree/far_b', 'gorge/pine_b', 'gorge/pine_d'];
const UNDER = ['gorge/fern_a', 'gorge/fern_b', 'gorge/shrub_a', 'gorge/shrub_b', 'ptree/bush_a', 'ptree/bush_b', 'forest/forest_bush', 'forest/forest_tuft', 'forest/forest_tuft.150'];
let nt = 0, nu = 0; const T = (t, x, z, e = {}) => o(Object.assign({ t: 'kit:' + t, x, z, rot: rnd() * 6.28 }, e));
for (let z = 3; z < H - 2; z += 6) for (let x = 3; x < W - 2; x += 6) { const px = x + (rnd() - 0.5) * 4.5, pz = z + (rnd() - 0.5) * 4.5; if (play(px, pz)) continue; const d = dPlay(px, pz);
  if (d > 22 || (d > 14 && rnd() < 0.45)) continue; const r = rnd();   // perf: only the rows you can actually see from the play space
  if (r < 0.78) { T(d > 16 ? pick(FAR) : pick(NEAR), px, pz, { s: 0.85 + rnd() * 0.5 }); nt++; } else if (r < 0.86) T(pick(['gorge/boulder_a', 'gorge/boulder_b', 'forest/forest_rock', 'forest/forest_rock.011']), px, pz, { s: 0.8 + rnd() * 0.8 });
  else if (r < 0.92) T(pick(['gorge/log_a', 'forest/forest_log', 'gorge/stump_a']), px, pz); else T(pick(['gorge/snag_a', 'gorge/snag_b']), px, pz);
  if (d < 9) for (let i = 0; i < 2; i++) { T(pick(UNDER), px + (rnd() - 0.5) * 5, pz + (rnd() - 0.5) * 5, { s: 0.9 + rnd() * 0.6 }); nu++; }
  if (d < 8 && rnd() < 0.25) T(pick(['forest/forest_web', 'forest/forest_web.004']), px + 1, pz + 1); }
for (let z = 2; z < H; z += 3.5) for (let x = 2; x < W; x += 3.5) { const px = x + (rnd() - 0.5) * 3, pz = z + (rnd() - 0.5) * 3; if (!play(px, pz)) continue;
  const keep = (Math.abs(px - RX) < 4 && pz > 44) || inR(px, pz, RX - 4, 38, 205, 50) || Math.hypot(px - cx, pz - cz) < 11 || inR(px, pz, 61, 56, 106, 84) || Math.hypot(px - PX, pz - PZ) < 12
    || Math.hypot(px - 191, pz - PZ) < 10 || inR(px, pz, 46, 116, 68, 140) || dRect(px, pz, STREAM) < 1.5; if (keep) continue;
  if (dPlayOut(px, pz) < 4 && rnd() < 0.55) { T(pick(UNDER), px, pz, { s: 0.8 + rnd() * 0.5 }); nu++; } else if (rnd() < 0.05) T(pick(['elfgate/glow_mush', 'forest/forest_mush', 'forest/forest_mush.099']), px, pz); }
console.log('forest:', nt, 'trees', nu, 'undergrowth');

// ---- mode
o({ t: 'core', x: PX, z: PZ, n: 1, s: 7 }); o({ t: 'sgA', x: RX, z: 130, ph: 1 }); o({ t: 'sgB', x: 192, z: PZ, ph: 1 }); o({ t: 'phase', ph: 1, x: W / 2, z: H / 2, sx: W, sz: H });
M.seq = k; fs.writeFileSync('maps/build/test-elfgate.json', JSON.stringify(MD.pack(M)));
console.log('test-elfgate written', M.objs.length, 'objs');
