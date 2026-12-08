// Iron Keep (ป้อมประตูเหล็ก, 2026-12-09 autonomous run, user: "inside a castle, no audience, rooms split + a middle, hard to see each other"):
// roofed castle interior 84×64 m, fast TDM. Red west / blue east. Point-symmetric for fairness (x,z) → (84-x, 64-z).
// 3×3 grid of rooms between the two spawn halls:
//            x 12–30        x 30–54          x 54–72
//   z 0–20   Library  ──   North Gallery ──  Armory
//   z 20–44  West Hall ─▣─  GREAT HALL  ─▣─  East Hall      (spawns: x 0–12 red, x 72–84 blue)
//   z 44–64  Chapel   ──   South Cellar  ──  Kitchen
// Gimmick: the 4 Great Hall doors are iron portcullis gates on a loop — west/east pair open 7 s while north/south pair is shut, then swap
// (js/09-arena-sys arsGates) → the way into the middle keeps moving; side rooms ring round as the long way.
// Big health in the Great Hall; small ones in the Library and the Kitchen (point mirror).
// Walls 21 m + timber roof (MAP-STANDARD: roofed rooms ≥ 20 m), warm map light, torches/chandeliers.
// Run: node tools/map-ironkeep.mjs → export: python tools/serve.py (other window) then
//   node tools/headless.js --url "mapbuild.html?export=ironkeep" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=ironkeep
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const PW = 84, PH = 64, MG = 8, W = PW + 2 * MG, H = PH + 2 * MG, WH = 21, DW = 3.6, DH = 4.6;
const M = MD.newMap({ id: 'ironkeep', name: 'Iron Keep (ป้อมประตูเหล็ก)', W, H, surf: 6 });
M.desc = 'ในปราสาท 84×64 ม. ห้องแยก 3×3 • ห้องโถงกลางกล่องเลือดใหญ่ • ประตูเหล็กโถงกลาง 4 บาน สลับเปิด-ปิดทุก 7 วิ (ตะวันตก/ออก ↔ เหนือ/ใต้) • ห้องสมุด/ห้องครัวมีกล่องเลือดเล็ก';
M.navC = 30;   // 1.5 m bot path cells: 3.6 m doorways
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'indoor'; M.skirt = 0; M.music = 'greathall';
M.lt = { hemi: ['#ffe6c4', '#5a4634', 0.85], sun: ['#ffe2b8', 0.6, [30, 90, 20]], exp: 0.95 };
M.fog = ['#1c1814', 60, 260];
const { nx, ny } = M, C = MD.C;
let id = 1;
const nid = () => id++;
const X = v => v + MG, Z = v => v + MG;
const STONE = '#8a8478', STONED = '#6f6a62', WOOD = '#6a4428', WOODD = '#4a2e1a', RED = '#9a2226', BLUE = '#24489a', GOLD = '#c9a040';
let seed = 5;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const obj = o => M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o));
const kit = (k, x, z, s = 1, rot = 0, y = 0) => obj({ t: 'kit:' + k, x: X(x), z: Z(z), s, rot, y });
const box = (x, z, sx, sz, sy, c, o = {}) => obj(Object.assign({ t: 'box', x: X(x), z: Z(z), sx, sz, sy, c, col: 1 }, o));
const deco = (t, x, z, sx, sz, sy, y, c, o = {}) => obj(Object.assign({ t, x: X(x), z: Z(z), sx, sz, sy, y, c, col: 0, nosink: 1 }, o));
const rp = (k, x, z, rot = 0, o = {}) => obj(Object.assign({ t: 'rp_' + k, x: X(x), z: Z(z), rot }, o));
const wallP = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts: pts.map(([x, z]) => [X(x), Z(z)]), th: 1.2, h: WH, c: STONE, m: 'stone', closed: 0, curve: 0, brk: 0 }, o));
const mir = (x, z) => [PW - x, PH - z];
const both = (fn, x, z, ...a) => { fn(x, z, ...a, 0); const [mx, mz] = mir(x, z); fn(mx, mz, ...a, 1); };
const gates = [];
// straight wall with doorways (centres along the wall), each = gap DW wide + lintel wall above DH • gate: {at, ph}
function line(x0, z0, x1, z1, doors = []) {
  const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, P = t => [x0 + ux * t, z0 + uz * t];
  const ds = doors.map(d => typeof d === 'number' ? { at: d } : d).map(d => Object.assign(d, { t: Math.abs(ux) > 0.5 ? (d.at - x0) / ux : (d.at - z0) / uz })).sort((a, b) => a.t - b.t);
  let t0 = 0;
  for (const d of ds) {
    if (d.t - DW / 2 > t0 + 0.05) wallP([P(t0), P(d.t - DW / 2)]);
    wallP([P(d.t - DW / 2 - 0.2), P(d.t + DW / 2 + 0.2)], { base: DH, h: WH - DH });                       // lintel
    const [cx, cz] = P(d.t);
    deco('box', cx, cz, Math.abs(ux) > 0.5 ? DW + 0.9 : 1.5, Math.abs(ux) > 0.5 ? 1.5 : DW + 0.9, 0.5, DH - 0.5, STONED);   // door frame head (look)
    if (d.ph != null) gates.push({ x: cx, z: cz, rot: Math.abs(ux) > 0.5 ? 0 : -Math.PI / 2, ph: d.ph });
    t0 = d.t + DW / 2;
  }
  if (L > t0 + 0.05) wallP([P(t0), P(L)]);
}

// ---------- floor surfaces by room ----------
const room = (x, z) => x < 12 || x > 72 ? 'spawn' : z < 20 ? (x < 30 ? 'lib' : x < 54 ? 'ngal' : 'arm') : z < 44 ? (x < 30 ? 'wh' : x < 54 ? 'hall' : 'eh') : (x < 30 ? 'chap' : x < 54 ? 'cel' : 'kit');
const SF = { spawn: 6, lib: 10, ngal: 6, arm: 7, wh: 6, hall: 6, eh: 6, chap: 10, cel: 18, kit: 5 };
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
  const x = i * C - MG, z = j * C - MG, k = j * nx + i;
  M.hg[k] = 0;
  M.sf[k] = x < 0 || x > PW || z < 0 || z > PH || ((x < 12 || x > 72) && (z < 20 || z > 44)) ? 7 : SF[room(x, z)];
}

// ---------- walls ----------
wallP([[12, 0], [72, 0], [72, 20], [84, 20], [84, 44], [72, 44], [72, 64], [12, 64], [12, 44], [0, 44], [0, 20], [12, 20]], { closed: 1 });
const GA = 0, GB = 7;   // gate pairs: west/east open first, north/south 7 s later
line(12, 20, 12, 44, [25.5, 38.5]); line(72, 20, 72, 44, [25.5, 38.5]);
line(12, 20, 30, 20, [21]); line(12, 44, 30, 44, [21]); line(54, 20, 72, 20, [63]); line(54, 44, 72, 44, [63]);
line(30, 0, 30, 20, [10]); line(30, 44, 30, 64, [54]); line(54, 0, 54, 20, [54 - 44]); line(54, 44, 54, 64, [54]);
line(30, 20, 30, 44, [{ at: 32, ph: GA }]); line(54, 20, 54, 44, [{ at: 32, ph: GA }]);
line(30, 20, 54, 20, [{ at: 42, ph: GB }]); line(30, 44, 54, 44, [{ at: 42, ph: GB }]);
for (const g of gates) obj({ t: 'gate', x: X(g.x), z: Z(g.z), rot: g.rot, sx: DW + 0.3, sy: DH, sz: 0.5, on: 7, off: 7, ph: g.ph });
// invisible tall collision over the outer line (no climbing out over the roof)
for (const [x, z, sx, sz] of [[42, -0.6, 62, 1.2], [42, 64.6, 62, 1.2], [-0.6, 32, 1.2, 26], [84.6, 32, 1.2, 26]]) box(x, z, sx, sz, 80, '#ff5a5a', { vis: 0 });

// ---------- roof (timber, look) + ceiling + indoor light ----------
deco('box', 42, 32, PW + 2, PH + 2, 0.6, WH, '#2e2219');
for (let x = 2; x < PW; x += 4) deco('box', x, 32, 0.5, PH, 0.7, WH - 0.7, WOODD);
obj({ t: 'ceil', x: X(42), z: Z(32), sx: PW + 2, sz: PH + 2, y: WH - 0.4 });
// no Indoor Light Zone: its cool blue grade made the stone look navy — warm map light (M.lt) instead
// stone skirting + wall stripes (look: breaks the tall flat walls)
for (const [x, z, sx, sz] of [[42, 0.7, 60, 0.3], [42, 63.3, 60, 0.3]]) { deco('box', x, z, sx, sz, 0.6, 0, STONED); deco('box', x, z, sx, sz, 0.35, 6.5, '#9a937f'); }

// ---------- spawns (team banners, braziers) ----------
for (const z of [26, 30, 34, 38]) { obj({ t: 'spawnR', x: X(4), z: Z(z), rot: Math.PI / 2 }); obj({ t: 'spawnB', x: X(80), z: Z(64 - z), rot: -Math.PI / 2 }); }
for (const [x, z] of [[16.5, 10], [67.5, 54], [34, 16.5], [44, 46.5], [59, 4], [27.5, 47.5]]) obj({ t: 'spawn', x: X(x), z: Z(z), rot: 0 });
both((x, z, s) => { const c = s ? BLUE : RED; deco('dc_cloth', x, z, 3, 0.1, 7, 9, c, { rot: s ? -Math.PI / 2 : Math.PI / 2 }); }, 0.8, 32);
both((x, z, s) => { const c = s ? BLUE : RED; deco('box', x, z, 8, 10, 0.03, 0.02, c); }, 6, 32);
both((x, z) => kit('castle/castle_brazier_0', x, z, 1, 0), 9.5, 22);
both((x, z) => kit('castle/castle_brazier_1', x, z, 1, 0), 9.5, 42);

// ---------- GREAT HALL (x 30–54, z 20–44) ----------
obj({ t: 'hpc', x: X(42), z: Z(32), y: 0, big: 1 });
deco('cyl', 42, 32, 7, 7, 0.25, 0, '#9a937f'); deco('cyl', 42, 32, 7.4, 7.4, 0.12, 0, GOLD);
for (const [x, z] of [[36, 26], [48, 26], [36, 38], [48, 38]]) kit('greathall/hall_pillar_0', x, z, 1, 0);
both((x, z) => rp('table', x, z, 0, { L: 7 }), 42, 25.2);                 // long tables across the N/S door lines (cover)
both((x, z) => rp('bench', x, z, 0, { L: 6 }), 42, 26.5);
deco('dc_chand', 42, 32, 1, 1, 1, 13, '#ffb36a');
for (const [x, z] of [[33, 22.5], [51, 41.5]]) rp('candle', x, z);
both((x, z, s) => deco('dc_cloth', x, z, 2.6, 0.1, 6, 9.5, s ? BLUE : RED), 36, 20.7);
both((x, z, s) => deco('dc_cloth', x, z, 2.6, 0.1, 6, 9.5, s ? RED : BLUE), 48, 20.7);
both((x, z) => kit('castle/castle_statue', x, z, 1, Math.PI / 4), 32.5, 42);

// ---------- LIBRARY (x 12–30, z 0–20) — bookshelf rows ----------
const shelf = (x, z, L, rot) => { box(x, z, rot ? 0.9 : L, rot ? L : 0.9, 3.2, WOODD); for (let k = 0; k < 4; k++) deco('box', x, z, (rot ? 0.95 : L - 0.3), (rot ? L - 0.3 : 0.95), 0.08, 0.7 + k * 0.7, ['#7a2a24', '#2a4a6a', '#5a6a2a', '#8a6a2a'][k]); };
both((x, z) => shelf(x, z, 7, 0), 19, 6);
both((x, z) => shelf(x, z, 7, 0), 23, 13);
both((x, z) => shelf(x, z, 5, 1), 27, 5);
both((x, z) => rp('desk', x, z, 0.3), 15, 15);
obj({ t: 'hpc', x: X(15), z: Z(3), y: 0 }); obj({ t: 'hpc', x: X(84 - 15), z: Z(64 - 3), y: 0 });   // library (NW) / kitchen (SE)
both((x, z) => rp('candle', x, z), 28.5, 18.5);

// ---------- NORTH GALLERY (x 30–54, z 0–20) — trophy gallery: armour stands + red carpet ----------
deco('box', 42, 10, 3, 18, 0.03, 0.02, '#7a1a20');
for (const x of [35, 49]) for (const z of [5, 15]) rp('armor', x, z, x < 42 ? Math.PI / 2 : -Math.PI / 2);
box(42, 10, 2.4, 2.4, 2.4, STONED); kit('castle/castle_statue', 42, 10, 0.9, 0, 2.4);   // plinth + statue (centre cover)
for (const x of [33, 51]) kit('castle/castle_column_0', x, 10, 1, 0);

// ---------- ARMORY (x 54–72, z 0–20) — racks, crate stacks ----------
for (const z of [3, 8, 13]) rp('rack', 70.5, z, -Math.PI / 2);
rp('crate2', 60, 7); rp('crate', 61.6, 8.2, 0.4); rp('barrels', 66, 15.5); rp('crate2', 58, 15);
box(64, 10, 1.2, 5, 1.6, '#55504a'); deco('box', 64, 10, 1.4, 5.2, 0.15, 1.6, '#3a3632');   // weapon bench (low cover)

// ---------- CHAPEL (x 12–30, z 44–64) — pews, altar, candles ----------
for (const z of [49, 53, 57]) for (const x of [17, 24]) kit('castle/castle_bench_0', x, z, 1, 0);
box(21, 62, 6, 1.6, 1.3, '#d8d0bc'); deco('dc_cloth', 21, 63.3, 3, 0.1, 5, 5.5, '#d8c060');
for (const x of [16, 26]) kit('greathall/hall_candle_0', x, 61.5, 1, 0);
kit('castle/castle_gargoyle_0', 13.5, 46, 1, Math.PI / 4);

// ---------- SOUTH CELLAR (x 30–54, z 44–64) — barrels + crates maze ----------
rp('barrels', 36, 50); rp('crate2', 40, 56); rp('crate', 37.5, 58.5, 0.6); rp('barrels', 47, 54); rp('crate2', 50, 49); rp('keg', 44, 60); rp('cart', 34, 61, 0.2);

// ---------- KITCHEN (x 54–72, z 44–64) — tables, hearth ----------
rp('table', 61, 52, 0, { L: 6 }); rp('table', 61, 57.5, 0, { L: 6 });
box(70.6, 54, 1.6, 6, 3, '#5a4e44'); deco('dc_flame', 70, 54, 1, 1, 1, 0.6, '#ffb060'); deco('box', 70.6, 54, 1.8, 6.4, 0.4, 3, '#3a3430');   // hearth
rp('woodpile', 68, 47.5); rp('barrel', 57, 62); rp('sack', 59, 61.5); rp('keg', 56, 47);

// ---------- WEST / EAST HALLS (x 12–30 / 54–72, z 20–44) — column rows + crates ----------
both((x, z) => kit('castle/castle_column_2', x, z, 1, 0), 17, 26);
both((x, z) => kit('castle/castle_column_2', x, z, 1, 0), 17, 38);
both((x, z) => kit('castle/castle_column_3', x, z, 1, 0), 25, 26);
both((x, z) => kit('castle/castle_column_3', x, z, 1, 0), 25, 38);
both((x, z) => rp('crate2', x, z, 0.2), 21, 32);
both((x, z) => rp('barrel', x, z), 27.5, 22);

// ---------- torches + lights (12 max) ----------
for (const [x, z, r] of [[12.8, 32, Math.PI / 2], [29.2, 26, -Math.PI / 2], [42, 0.8, 0], [42, 63.2, Math.PI], [54.8, 38, Math.PI / 2], [71.2, 32, -Math.PI / 2], [21, 0.8, 0], [63, 63.2, Math.PI], [63, 0.8, 0], [21, 63.2, Math.PI]]) deco('dc_torch', x, z, 1, 1, 1, 3.2, '#ffb060', { rot: r });
for (const [x, z, c, i, d] of [[42, 32, '#ffd8a8', 2.2, 20], [6, 32, '#ff9a70', 1.8, 14], [78, 32, '#8ab0ff', 1.8, 14], [21, 10, '#ffc080', 1.8, 14], [63, 54, '#ffc080', 1.8, 14],
  [63, 10, '#ffb070', 1.8, 14], [21, 54, '#ffd8a0', 1.8, 14], [42, 10, '#ffb070', 1.6, 14], [42, 54, '#ffb070', 1.6, 14], [21, 32, '#ffb070', 1.6, 14], [63, 32, '#ffb070', 1.6, 14]]) obj({ t: 'light', x: X(x), z: Z(z), y: 4, c, int: i, dist: d });

M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/ironkeep.json', JSON.stringify(MD.pack(M)));
console.log('ironkeep written • objs', M.objs.length, 'walls', M.walls.length, 'gates', gates.length, '•', W, '×', H);
