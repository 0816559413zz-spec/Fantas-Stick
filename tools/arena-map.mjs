// TDM arena graybox v3 (user 2026-12-06): much bigger again, less stuff (only cover + high ground, no small crates, no dummies),
// audience stands + entry gates, warmer tone. For 5v5 / 6v6 skill fights → maps/build/arena-test.json
// A test map to try ledge grab / roll / flips on, NOT an approved layout.
// Run: node tools/arena-map.mjs → export: python tools/serve.py (other window) then
//   node tools/headless.js --url "mapbuild.html?export=arena-test" --js tools/mb-export.js --quiet
// Play: index.html?nosw&playmap=arena-test&pm=tdm   (default test play = empty training room, no dummies on playmap)
// Heights: cover 1.35 m, jump-up 1.6 m, ledge grab 2.0–2.6 m (yellow lip), stairs 3 m+.
// Fair without looking mirrored: every piece of the west half has a twin turned 180° around the centre.
import fs from 'fs';
import * as MD from '../mapbuild/model.js';
const W = 168, H = 112, CX = W / 2, CZ = H / 2, IN = 12;   // IN = arena wall inset; stands live outside it
const X0 = IN, X1 = W - IN, Z0 = IN, Z1 = H - IN;           // play area 144 × 88 m
const M = MD.newMap({ id: 'arena-test', name: 'Arena Test (กล่องเทา)', W, H, surf: 0 });
M.desc = 'ลานประลองทดสอบ 144×88 ม. (5v5/6v6) • ที่กำบัง 1.35 ม. • กระโดดขึ้น 1.6 • เกาะขอบ 2.0–2.6 (ขอบเหลือง) • บันได 3 ม.+ • แนวไม้พังได้ • อัฒจันทร์ + ประตูทางเข้า • ยังไม่ใช่ผังจริง';
M.modes = ['tdm', 'ffa', 'duel']; M.random = 0; M.autoProps = 0; M.sky = 'day';
M.lt = { hemi: ['#ffe4c2', '#7a6250', 0.78], sun: ['#ffd6a0', 1.85, [60, 90, 40]], exp: 0.94 };   // warm afternoon light
M.fog = ['#e9d3b6', 180, 760];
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

// ---------- floor: 8 m warm concrete checker + lines ----------
for (let x = X0; x < X1; x += 8) for (let z = Z0; z < Z1; z += 8) deco('box', x + 4, z + 4, 8, 8, 0.02, 0, ((x - X0) / 8 + (z - Z0) / 8) % 2 ? '#a9a194' : '#9d9587');
const line = (x, z, sx, sz, c = LINE) => deco('box', x, z, sx, sz, 0.012, 0.02, c);
line(CX, CZ, 0.3, Z1 - Z0 - 4, GOLD);
deco('cyl', CX, CZ, 24, 24, 0.015, 0.02, GOLD); deco('cyl', CX, CZ, 23.3, 23.3, 0.02, 0.02, '#a39b8e');
for (const x of [X0 + 14, X1 - 14]) line(x, CZ, 0.22, Z1 - Z0 - 4);   // spawn zone lines

// ---------- arena wall (4.5 m, no way out) ----------
wall([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], { closed: 1, th: 1.2, h: 4.5, c: '#7a5e48' });
const trim = (x, z, sx, sz) => deco('box', x, z, sx, sz, 0.3, 4.5, GOLD);
trim(CX, Z0, X1 - X0 + 1.2, 1.3); trim(CX, Z1, X1 - X0 + 1.2, 1.3); trim(X0, CZ, 1.3, Z1 - Z0); trim(X1, CZ, 1.3, Z1 - Z0);

// ---------- stands + audience (outside the wall, decor only) ----------
const PPL = ['#c0392b', '#2e6da4', '#e8b33a', '#3d8b5a', '#e6e0d4', '#7a4b8f', '#d9773a', '#3a3a44', '#b85c7a'];
const tiers = 3, tD = 2.0, tH = 1.3;
// one straight stand along an edge: (ax,az) start, (bx,bz) end on the wall line, (ox,oz) outward unit normal; gaps = [[from,to] along the edge] left empty (gates)
const stand = (ax, az, bx, bz, ox, oz, gaps = []) => {
  const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, rot = Math.atan2(-uz, ux);
  const segs = []; let s = 0;
  for (const [g0, g1] of gaps) { segs.push([s, g0]); s = g1; } segs.push([s, L]);
  for (const [s0, s1] of segs) {
    if (s1 - s0 < 2) continue;
    const mid = (s0 + s1) / 2, len = s1 - s0, cx = ax + ux * mid, cz = az + uz * mid;
    for (let k = 0; k < tiers; k++) {
      const d = 1.2 + tD * (k + 0.5), top = 4.6 + tH * (k + 1);
      deco('box', cx + ox * d, cz + oz * d, len, tD, top, 0, k % 2 ? '#8e7660' : '#9c836b', { rot });   // tier block
      deco('box', cx + ox * (d - tD / 2 + 0.15), cz + oz * (d - tD / 2 + 0.15), len, 0.3, 0.12, top, CREAM, { rot });   // tier edge
      for (let t = s0 + 0.8; t < s1 - 0.6; t += 1.5 + rnd() * 0.6) {   // people, a few empty seats
        if (rnd() < 0.14) continue;
        const px = ax + ux * t + ox * (d + 0.2), pz = az + uz * t + oz * (d + 0.2), c = PPL[(rnd() * PPL.length) | 0], hgt = 0.9 + rnd() * 0.25;
        deco('cyl', px, pz, 0.62, 0.62, hgt, top, c);
        deco('dc_dome', px, pz, 0.42, 0.42, 0.42, top + hgt, '#e0b48c');
      }
    }
    const back = 1.2 + tD * tiers + 0.4;
    deco('box', cx + ox * back, cz + oz * back, len, 0.8, 4.6 + tH * tiers + 2.4, 0, '#6e5644', { rot });   // back wall
    deco('box', cx + ox * (back - 2.2), cz + oz * (back - 2.2), len, 4.8, 0.25, 4.6 + tH * tiers + 2.6, RUST, { rot });   // canopy
  }
};
const GATE = 9;   // gate opening width
stand(X0, Z0, X1, Z0, 0, -1, [[CX - X0 - 6, CX - X0 + 6]]);         // north (VIP box in the middle)
stand(X1, Z1, X0, Z1, 0, 1, [[CX - X0 - 6, CX - X0 + 6]]);          // south
stand(X0, Z1, X0, Z0, -1, 0, [[CZ - Z0 - GATE / 2 - 1, CZ - Z0 + GATE / 2 + 1]]);   // west (team gate)
stand(X1, Z0, X1, Z1, 1, 0, [[CZ - Z0 - GATE / 2 - 1, CZ - Z0 + GATE / 2 + 1]]);    // east (team gate)
// VIP boxes (north / south middle): raised booth with a gold front
for (const [z, s] of [[Z0, -1], [Z1, 1]]) {
  deco('box', CX, z + s * 4, 12, 6, 7.5, 0, '#6e5644');
  deco('box', CX, z + s * 1.4, 12.4, 0.5, 1.1, 7.5, GOLD);
  deco('box', CX, z + s * 4.5, 13, 7, 0.4, 10.6, RUST);
  for (let i = -2; i <= 2; i++) obj({ t: 'dc_cloth', x: CX + i * 2.4, z: z + s * 0.75, y: 4.4, rot: s < 0 ? 0 : Math.PI, sx: 1.8, sy: 3.4, c: i % 2 ? GOLD : RUST });
}
// corner light towers
for (const [x, z] of [[X0 - 5, Z0 - 5], [X1 + 5, Z0 - 5], [X0 - 5, Z1 + 5], [X1 + 5, Z1 + 5]]) {
  deco('box', x, z, 1.4, 1.4, 20, 0, '#4a3e36');
  deco('box', x, z, 4, 1.2, 2.2, 19.5, '#fff1cf', { rot: Math.atan2(CZ - z, CX - x) + Math.PI / 2 });
}

// ---------- entry gates (west / east, behind each spawn) ----------
both((X, Z, r) => {
  const gx = X(X0), gz = CZ, o = r ? 1 : -1;   // o = outward
  for (const s of [-1, 1]) deco('box', gx, gz + s * (GATE / 2 + 0.9), 2.2, 1.8, 8.5, 0, '#6e5644');   // pillars
  deco('box', gx, gz, 2.4, GATE + 3.6, 2.2, 7.2, '#6e5644');                                          // lintel
  deco('box', gx, gz, 2.6, GATE + 4, 0.35, 7.0, GOLD);                                                 // gold band
  deco('box', gx + o * 3.9, gz, 7.8, GATE + 2, 0.6, 6.0, '#2a211c');                                      // tunnel roof
  obj({ t: 'dc_cloth', x: gx - o * 1.3, z: gz, y: 8.8, rot: r ? -Math.PI / 2 : Math.PI / 2, sx: 4.5, sy: 2.4, c: RUST });   // banner over the gate
});
// cut the wall at both gates: rebuild the wall as open segments with a gap at each gate
M.walls.shift();
const gz0 = CZ - GATE / 2, gz1 = CZ + GATE / 2;
wall([[X0, gz0], [X0, Z0], [X1, Z0], [X1, gz0]], { th: 1.2, h: 4.5, c: '#7a5e48' });
wall([[X1, gz1], [X1, Z1], [X0, Z1], [X0, gz1]], { th: 1.2, h: 4.5, c: '#7a5e48' });
both((X, Z) => { box(X(X0 - 7.5), CZ, 1, GATE + 1, 6, '#2a211c'); });   // tunnel end (keeps you in)
both((X, Z) => { for (const s of [-1, 1]) box(X(X0 - 3.8), Z(CZ + s * (GATE / 2 + 0.5)), 7.6, 1, 6, '#2a211c'); });   // tunnel side walls

// ---------- play area: cover + high ground only ----------
both((X, Z, r, t) => {
  // spawn in front of the gate: flat, nothing to stand on
  for (const dz of [-6, -2, 2, 6]) obj({ t: t ? 'spawnB' : 'spawnR', x: X(X0 + 5), z: Z(CZ + dz), rot: t ? -Math.PI / 2 : Math.PI / 2 });
  wall([[X(X0 + 20), Z(CZ - 16)], [X(X0 + 20), Z(CZ - 9)]]); wall([[X(X0 + 20), Z(CZ + 9)], [X(X0 + 20), Z(CZ + 16)]]);   // two low walls to step out behind

  // north lane: tall tower with stairs + parapet, two full-cover pillars
  box(X(X0 + 34), Z(Z0 + 13), 10, 10, 3.6, DARK); stairs(X(X0 + 34), Z(Z0 + 23), 3.4, 10, 3.6, 0, r);
  wall([[X(X0 + 29.3), Z(Z0 + 8.4)], [X(X0 + 38.7), Z(Z0 + 8.4)]], { h: 1.0, base: 3.6 });
  box(X(X0 + 22), Z(Z0 + 28), 2, 2, 4.2, CONC); box(X(X0 + 52), Z(Z0 + 10), 2, 2, 4.2, CONC);
  wall([[X(X0 + 46), Z(Z0 + 24)], [X(X0 + 50), Z(Z0 + 20)], [X(X0 + 56), Z(Z0 + 18.5)]], { curve: 1 });   // curved stone cover

  // mid lane: L wall, breakable wooden line, big stone block, grab bunker
  wall([[X(X0 + 30), Z(CZ - 6)], [X(X0 + 36), Z(CZ - 6)], [X(X0 + 36), Z(CZ - 1)]]);
  barricade([[X(X0 + 44), Z(CZ + 2)], [X(X0 + 44), Z(CZ + 8)]]);
  box(X(X0 + 56), Z(CZ - 9), 3, 7, 3.0, STONE);                                    // big block, full cover
  grab(X(X0 + 50), Z(CZ + 14), 9, 6, 2.4); box(X(X0 + 44.6), Z(CZ + 14), 1.8, 1.8, 1.0, CONC);   // bunker you can climb (step in front)

  // south lane: long balcony you grab (2.6) with stairs at its end, wooden line, stepping ledges
  grab(X(X0 + 26), Z(Z1 - 9), 16, 6, 2.6); stairs(X(X0 + 38), Z(Z1 - 9), 3.4, 8, 2.6, 0, r - Math.PI / 2);
  wall([[X(X0 + 18.3), Z(Z1 - 12.2)], [X(X0 + 25), Z(Z1 - 12.2)]], { h: 1.0, base: 2.6 });   // half parapet on the balcony
  barricade([[X(X0 + 30), Z(Z1 - 22)], [X(X0 + 36), Z(Z1 - 25)]]);
  grab(X(X0 + 52), Z(Z1 - 16), 4, 4, 2.0); grab(X(X0 + 57), Z(Z1 - 12), 3.5, 3.5, 2.6);   // 2.0 → 2.6
  box(X(X0 + 64), Z(Z1 - 24), 7, 2.2, 1.35, CONC, { rot: r + 0.3 });                 // low slab near the centre
});
// centre: one big raised platform 2.4 m (grab it from any side) with stairs north and south + two low walls beside it
grab(CX, CZ, 12, 12, 2.4, Math.PI / 4);
stairs(CX, CZ - 11.5, 3.4, 7, 0, 2.4); stairs(CX, CZ + 11.5, 3.4, 7, 2.4, 0);
obj({ t: 'spawn', x: CX, z: Z0 + 6, rot: 0 });
M.seq = id;
fs.mkdirSync('maps/build', { recursive: true });
fs.writeFileSync('maps/build/arena-test.json', JSON.stringify(MD.pack(M)));
const dim = o => MD.OBJ[o.t] && MD.OBJ[o.t].cat === 'prim' ? { ex: (o.sx || 1) / 2, ez: (o.sz || 1) / 2, h: o.sy || 1, col: 1, brk: 0, cs: 1 } : null;
const G = MD.gameData(M, dim);
console.log('arena-test written • objs', M.objs.length, '•', MD.check(M, G).map(q => q.lv + ' ' + q.t).join(' | '));
