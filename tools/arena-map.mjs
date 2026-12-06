// TDM arena graybox v4 (user 2026-12-06): a big square pit. Crowd stands all round the top with a walkway (concourse) to look down from,
// the fight is down in the pit. Less cover, taller high ground (stairs where you can't grab), no cover on every high ground, much wider. For 5v5 / 6v6 skill fights → maps/build/arena-test.json
// A test map to try ledge grab / roll / flips on, NOT an approved layout.
// Run: node tools/arena-map.mjs → export: python tools/serve.py (other window) then
//   node tools/headless.js --url "mapbuild.html?export=arena-test" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=arena-test&pm=tdm   (default test play = empty training room, no dummies on playmap)
// Heights: cover 1.35 m, jump-up 1.6 m, ledge grab 2.0–2.6 m (yellow lip), stairs 3 m+.
// Fair without looking mirrored: every piece of the west half has a twin turned 180° around the centre.
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const PW = 200, PH = 128, IN = 30;                           // pit (play area) 200 × 128 m • IN = rim band (concourse + stands)
const W = PW + 2 * IN, H = PH + 2 * IN, CX = W / 2, CZ = H / 2;
const X0 = IN, X1 = W - IN, Z0 = IN, Z1 = H - IN;
const PIT = 9, CON = 6;                                      // pit wall height (= concourse level), concourse width
const M = MD.newMap({ id: 'arena-test', name: 'Arena Test (กล่องเทา)', W, H, surf: 0 });
M.desc = 'หลุมประลองทดสอบ 200×128 ม. (5v5/6v6) • ที่กำบัง 1.35 ม. • กระโดดขึ้น 1.6 • เกาะขอบ 2.0–2.6 (ขอบเหลือง) • ที่สูง 3–5 ม. มีบันได • แนวไม้พังได้ • อัฒจันทร์รอบปากหลุม + ประตูทางเข้า • ยังไม่ใช่ผังจริง';
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'day';
M.lt = { hemi: ['#ffe4c2', '#7a6250', 0.78], sun: ['#ffd6a0', 1.85, [60, 90, 40]], exp: 0.94 };   // warm afternoon light
M.fog = ['#e9d3b6', 220, 950];
const { nx, ny } = M;
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; M.hg[k] = 0; M.sf[k] = 6; }   // flat paving
let id = 1;
const nid = () => id++;
// colours: warm neutral arena (no team colours on cover)
const SAND = '#c9b08a', STONE = '#b39a7c', CONC = '#a89c8c', DARK = '#5b4a3e', WOOD = '#8a5a32', GRAB = '#f2c230', LINE = '#f1e6d2', GOLD = '#d9a440', RUST = '#a5482e', CREAM = '#e8dcc4';
const wall = (pts, o = {}) => M.walls.push(Object.assign({ id: nid(), pts, th: 0.7, h: 1.35, c: STONE, m: 'stone', closed: 0, curve: 0, brk: 0 }, o));
const obj = o => M.objs.push(Object.assign({ id: nid(), y: 0, rot: 0 }, o));
const stairs = (x, z, w, d, y, y2, rot = 0) => M.floors.push({ id: nid(), x, z, w, d, rot, y, y2, th: 0.4, c: '#8c7a66', steps: 1 });
const deco = (t, x, z, sx, sz, sy, y, c, o = {}) => obj(Object.assign({ t, x, z, sx, sz, sy, y, c, col: 0, nosink: 1 }, o));
const both = f => { f(x => x, z => z, 0, 0); f(x => W - x, z => H - z, Math.PI, 1); };
const box = (x, z, sx, sz, sy, c, o = {}) => obj(Object.assign({ t: 'box', x, z, sx, sz, sy, c, col: 1 }, o));
const lip = (x, z, sx, sz, h, rot = 0) => deco('box', x, z, sx + 0.06, sz + 0.06, 0.22, h - 0.25, GRAB, { rot });   // yellow lip = you can grab this edge
const grab = (x, z, sx, sz, h, rot = 0, c = DARK) => { box(x, z, sx, sz, h, c, { rot }); lip(x, z, sx, sz, h, rot); };
const barricade = pts => wall(pts, { c: WOOD, m: 'wood', brk: 1, th: 0.45, h: 1.4 });   // breakable wooden line
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- pit floor: 10 m warm concrete checker + lines ----------
for (let x = X0; x < X1; x += 10) for (let z = Z0; z < Z1; z += 8) deco('box', x + 5, z + 4, 10, 8, 0.02, 0, (Math.round((x - X0) / 10) + Math.round((z - Z0) / 8)) % 2 ? '#a9a194' : '#9d9587');
const line = (x, z, sx, sz, c = LINE) => deco('box', x, z, sx, sz, 0.012, 0.02, c);
line(CX, CZ, 0.35, PH - 4, GOLD);
deco('cyl', CX, CZ, 34, 34, 0.015, 0.02, GOLD); deco('cyl', CX, CZ, 33.2, 33.2, 0.02, 0.02, '#a39b8e');
for (const x of [X0 + 18, X1 - 18]) line(x, CZ, 0.25, PH - 4);   // spawn zone lines

// ---------- pit wall (9 m) with gate gaps W / E ----------
const GATE = 10, gz0 = CZ - GATE / 2, gz1 = CZ + GATE / 2, PWC = '#7a5e48';
wall([[X0, gz0], [X0, Z0], [X1, Z0], [X1, gz0]], { th: 1.6, h: PIT, c: PWC });
wall([[X1, gz1], [X1, Z1], [X0, Z1], [X0, gz1]], { th: 1.6, h: PIT, c: PWC });
const band = (x, z, sx, sz, y, c, hh = 0.35) => deco('box', x, z, sx, sz, hh, y, c);
for (const [y, c] of [[PIT - 0.4, GOLD], [3.2, '#5b4a3e']]) {   // gold top band + dark band low on the pit wall
  band(CX, Z0, PW + 1.6, 1.8, y, c); band(CX, Z1, PW + 1.6, 1.8, y, c);
  band(X0, (Z0 + gz0) / 2, 1.8, gz0 - Z0, y, c); band(X0, (gz1 + Z1) / 2, 1.8, Z1 - gz1, y, c);
  band(X1, (Z0 + gz0) / 2, 1.8, gz0 - Z0, y, c); band(X1, (gz1 + Z1) / 2, 1.8, Z1 - gz1, y, c);
}
for (let x = X0 + 12, k = 0; x < X1 - 6; x += 16, k++) {   // banners hanging down the pit wall
  const c = k % 2 ? GOLD : RUST;
  obj({ t: 'dc_cloth', x, z: Z0 + 0.95, y: PIT - 0.5, rot: 0, sx: 2.6, sy: 4.2, c });
  obj({ t: 'dc_cloth', x: W - x, z: Z1 - 0.95, y: PIT - 0.5, rot: Math.PI, sx: 2.6, sy: 4.2, c });
}

// ---------- rim: concourse walkway + stands + crowd (decor only, out of reach) ----------
const PPL = ['#c0392b', '#2e6da4', '#e8b33a', '#3d8b5a', '#e6e0d4', '#7a4b8f', '#d9773a', '#3a3a44', '#b85c7a'];
const tiers = 8, tD = 2.0, tH = 1.15, S0 = 0.8 + CON;   // stands start behind the concourse
// ground block of the rim (so the top reads as solid ground at concourse level)
const rimBlock = (x, z, sx, sz) => deco('box', x, z, sx, sz, PIT, 0, '#8c7460');
rimBlock(CX, Z0 / 2, W, Z0 - 0.8); rimBlock(CX, H - Z0 / 2, W, Z0 - 0.8);
rimBlock(X0 / 2, CZ, X0 - 0.8, PH + 1.6); rimBlock(W - X0 / 2, CZ, X0 - 0.8, PH + 1.6);
// one straight stand along a pit edge: a→b on the wall line, (ox,oz) outward; gaps along the edge left empty
const stand = (ax, az, bx, bz, ox, oz, gaps = []) => {
  const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, rot = Math.atan2(-uz, ux);
  // concourse: paving strip, rail at the pit edge, a few people walking / leaning on the rail
  const mx = (ax + bx) / 2, mz = (az + bz) / 2;
  deco('box', mx + ox * (0.8 + CON / 2), mz + oz * (0.8 + CON / 2), L + 2 * S0, CON, 0.05, PIT, '#cbbca4', { rot });
  deco('box', mx + ox * 1.0, mz + oz * 1.0, L, 0.25, 1.05, PIT, '#4a3e36', { rot });
  for (let t = 3; t < L - 3; t += 7 + rnd() * 9) {
    const d = 1.5 + rnd() * (CON - 1.2), px = ax + ux * t + ox * d, pz = az + uz * t + oz * d;
    deco('cyl', px, pz, 0.62, 0.62, 1.05, PIT, PPL[(rnd() * PPL.length) | 0]); deco('dc_dome', px, pz, 0.42, 0.42, 0.42, PIT + 1.05, '#e0b48c');
  }
  const segs = []; let s = 0;
  for (const [g0, g1] of gaps) { segs.push([s, g0]); s = g1; } segs.push([s, L]);
  for (const [s0, s1] of segs) {
    if (s1 - s0 < 2) continue;
    const mid = (s0 + s1) / 2, len = s1 - s0, cx = ax + ux * mid, cz = az + uz * mid;
    for (let k = 0; k < tiers; k++) {
      const d = S0 + tD * (k + 0.5), top = PIT + tH * (k + 1);
      deco('box', cx + ox * d, cz + oz * d, len, tD, top, 0, k % 2 ? '#8e7660' : '#9c836b', { rot });
      deco('box', cx + ox * (d - tD / 2 + 0.15), cz + oz * (d - tD / 2 + 0.15), len, 0.3, 0.12, top, CREAM, { rot });
      const full = k < 3;   // front rows: body + head • back rows: body only (far away, keeps the object count down)
      for (let t = s0 + 0.8; t < s1 - 0.6; t += (full ? 1.5 : 1.7) + rnd() * 0.6) {
        if (rnd() < 0.1) continue;
        const px = ax + ux * t + ox * (d + 0.2), pz = az + uz * t + oz * (d + 0.2), c = PPL[(rnd() * PPL.length) | 0], hgt = 0.9 + rnd() * 0.25;
        deco('cyl', px, pz, 0.66, 0.66, hgt + (full ? 0 : 0.35), top, c);
        if (full) deco('dc_dome', px, pz, 0.42, 0.42, 0.42, top + hgt, '#e0b48c');
      }
    }
    const back = S0 + tD * tiers + 0.4, topB = PIT + tH * tiers;
    deco('box', cx + ox * back, cz + oz * back, len, 0.8, topB + 3, 0, '#6e5644', { rot });
    deco('box', cx + ox * (back - 3), cz + oz * (back - 3), len, 6.4, 0.3, topB + 3.2, RUST, { rot });
  }
};
const VIP = [PW / 2 - 8, PW / 2 + 8], GG = [PH / 2 - GATE / 2 - 2, PH / 2 + GATE / 2 + 2];
stand(X0, Z0, X1, Z0, 0, -1, [VIP]); stand(X1, Z1, X0, Z1, 0, 1, [VIP]);
stand(X0, Z1, X0, Z0, -1, 0, [GG]); stand(X1, Z0, X1, Z1, 1, 0, [GG]);
// VIP booths (north / south middle)
for (const [z, s] of [[Z0, -1], [Z1, 1]]) {
  deco('box', CX, z + s * (S0 + 5), 16, 8, PIT + 6, 0, '#6e5644');
  deco('box', CX, z + s * (S0 + 1.2), 16.4, 0.5, 1.2, PIT + 6, GOLD);
  deco('box', CX, z + s * (S0 + 5), 17, 9, 0.4, PIT + 10, RUST);
  for (let i = -2; i <= 2; i++) obj({ t: 'dc_cloth', x: CX + i * 3, z: z + s * (S0 + 0.9), y: PIT + 5.6, rot: s < 0 ? 0 : Math.PI, sx: 2.2, sy: 4, c: i % 2 ? GOLD : RUST });
}
// corner light towers
for (const [x, z] of [[X0 - 14, Z0 - 14], [X1 + 14, Z0 - 14], [X0 - 14, Z1 + 14], [X1 + 14, Z1 + 14]]) {
  deco('box', x, z, 1.8, 1.8, 34, 0, '#4a3e36');
  deco('box', x, z, 5, 1.4, 2.6, 33, '#fff1cf', { rot: Math.atan2(CZ - z, CX - x) + Math.PI / 2 });
}

// ---------- team gates (W / E pit wall, behind each spawn): opening + tunnel under the rim ----------
both((X, Z, r) => {
  const gx = X(X0), o = r ? 1 : -1;
  for (const s of [-1, 1]) deco('box', gx - o * 0.2, CZ + s * (GATE / 2 + 1), 2.4, 2, PIT + 1.5, 0, '#6e5644');   // pillars
  deco('box', gx - o * 0.2, CZ, 2.6, GATE + 4, PIT - 6.5, 6.5, '#6e5644');   // lintel up to the rim
  deco('box', gx - o * 0.3, CZ, 2.8, GATE + 4.4, 0.4, 6.3, GOLD);
  obj({ t: 'dc_cloth', x: gx - o * 1.6, z: CZ, y: PIT - 0.4, rot: r ? -Math.PI / 2 : Math.PI / 2, sx: 5, sy: 2.4, c: RUST });
  box(X(X0 - 10), CZ, 1, GATE + 1, 6.5, '#2a211c');                                                   // tunnel end
  for (const s of [-1, 1]) box(X(X0 - 5), CZ + s * (GATE / 2 + 0.5), 10, 1, 6.5, '#2a211c');         // tunnel walls
  deco('box', X(X0 - 5), CZ, 10, GATE + 2, 0.02, 0.01, '#3a2e26');                                     // tunnel floor
});

// ---------- pit: few cover pieces, tall high ground (stairs where too tall to grab) ----------
both((X, Z, r, t) => {
  for (const dz of [-6, -2, 2, 6]) obj({ t: t ? 'spawnB' : 'spawnR', x: X(X0 + 6), z: Z(CZ + dz), rot: t ? -Math.PI / 2 : Math.PI / 2 });
  wall([[X(X0 + 26), Z(CZ - 20)], [X(X0 + 26), Z(CZ - 12)]]); wall([[X(X0 + 26), Z(CZ + 12)], [X(X0 + 26), Z(CZ + 20)]]);   // step out behind these

  // high ground
  box(X(X0 + 44), Z(Z0 + 20), 14, 12, 5.0, DARK); stairs(X(X0 + 44), Z(Z0 + 32), 4, 12, 5.0, 0, r);      // north tower 5 m (stairs)
  box(X(X0 + 72), Z(CZ - 22), 22, 8, 3.6, STONE); stairs(X(X0 + 57), Z(CZ - 22), 4, 8, 3.6, 0, r - Math.PI / 2); stairs(X(X0 + 87), Z(CZ - 22), 4, 8, 0, 3.6, r - Math.PI / 2);   // long plateau 3.6 m, stairs both ends
  grab(X(X0 + 40), Z(Z1 - 28), 14, 10, 2.4); grab(X(X0 + 42), Z(Z1 - 28), 6, 6, 4.8);                    // two-step climb: grab 2.4, then grab 4.8 from on top

  // cover (few, spread out)
  wall([[X(X0 + 34), Z(CZ - 6)], [X(X0 + 41), Z(CZ - 6)], [X(X0 + 41), Z(CZ)]]);                          // L wall
  box(X(X0 + 60), Z(CZ + 8), 2.2, 2.2, 4.5, CONC); box(X(X0 + 64), Z(CZ + 15), 2.2, 2.2, 4.5, CONC);      // two tall pillars
  barricade([[X(X0 + 80), Z(CZ + 18)], [X(X0 + 80), Z(CZ + 26)]]);                                       // breakable wooden line
  wall([[X(X0 + 78), Z(Z0 + 26)], [X(X0 + 83), Z(Z0 + 21)], [X(X0 + 90), Z(Z0 + 19)]], { curve: 1 });     // curved stone wall
  box(X(X0 + 86), Z(CZ + 2), 3.4, 8, 3.0, STONE);                                                         // stone block near the centre
});
// centre: big plateau 3.2 m (too tall to grab) with stairs on all 4 sides, nothing on top
box(CX, CZ, 18, 18, 3.2, DARK, { rot: Math.PI / 4 });
for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, d = 9 + 4.5; stairs(CX + Math.cos(a) * d * 0.98, CZ + Math.sin(a) * d * 0.98, 4, 9, 3.2, 0, -a + Math.PI / 2); }
obj({ t: 'spawn', x: CX, z: Z0 + 8, rot: 0 });
M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/arena-test.json', JSON.stringify(MD.pack(M)));
const dim = o => MD.OBJ[o.t] && MD.OBJ[o.t].cat === 'prim' ? { ex: (o.sx || 1) / 2, ez: (o.sz || 1) / 2, h: o.sy || 1, col: 1, brk: 0, cs: 1 } : null;
const G = MD.gameData(M, dim);
console.log('arena-test written • objs', M.objs.length, '•', MD.check(M, G).map(q => q.lv + ' ' + q.t).join(' | '));
