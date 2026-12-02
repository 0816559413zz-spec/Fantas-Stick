// elf-register.mjs — add the Elf Village kit (assets/mapkit/elf.glb, built by assets/src/elf_build.py) to the Map Builder library.
// Reads assets/mapkit/elf.info.json and rewrites the elf/* rows in assets/mapkit/kit.json (user list). Safe to re-run.
// Rows carry game shapes like the ruin kit: cb = collision boxes [cx,cz,w,d,h,y0], fl = walkable floors {x,z,w,d,y,y2,sol}.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(ROOT, 'assets', 'mapkit');
const info = JSON.parse(fs.readFileSync(path.join(dir, 'elf.info.json'), 'utf8'));
const NS = new Set(['path_boards', 'stepping_stones', 'stream_8', 'lilypads', 'pond', 'flowers', 'grass_tuft']);   // flat ground pieces: no shadow
const r2 = v => Math.round(v * 100) / 100;
const kp = path.join(dir, 'kit.json'), k = JSON.parse(fs.readFileSync(kp, 'utf8'));
k.user = (k.user || []).filter(u => !String(u.id).startsWith('elf/'));
const V = Date.now();
let n = 0, tris = 0;
for (const [id, q] of Object.entries(info)) {
  const r = { id: 'elf/' + id, name: q.name + ' · Elf Village', cat: q.cat, src: 'mapkit/elf.glb', node: 'ev_' + id, col: q.col, brk: 0, ns: NS.has(id) ? 1 : 0, v: V };
  if (q.col && (q.cb.length || q.fl.length)) r.cb = q.cb.map(b => b.map(r2));
  if (q.fl.length) r.fl = q.fl.map(f => { const o = {}; for (const key in f) o[key] = r2(f[key]); return o; });
  k.user.push(r); n++; tris += q.tris;
}
fs.writeFileSync(kp, '{\n "_about": ' + JSON.stringify(k._about) + ',\n "v": ' + (k.v || 1) + ',\n "assets": [\n  ' + k.assets.map(a => JSON.stringify(a)).join(',\n  ') + '\n ],\n "user": [\n  ' + k.user.map(a => JSON.stringify(a)).join(',\n  ') + '\n ]\n}\n');
console.log('OK elf kit:', n, 'rows,', tris, 'tris, glb', (fs.statSync(path.join(dir, 'elf.glb')).size / 1024).toFixed(0), 'KB');
