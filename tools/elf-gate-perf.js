// Render cost probe for a map (headless): draw calls, triangles, mesh count, frame ms from a few viewpoints.
//   node tools/headless.js --game --url "index.html?nosw&playmap=test-elfgate" --js tools/elf-gate-perf.js --w 1280 --h 720 --quiet --timeout 300
for (let i = 0; i < 100 && WD.screen !== 'game'; i++) await HL.sleep(100);
await HL.sleep(1500); HL.freeze(); for (let i = 0; i < 600 && WD.G.ph !== 'play'; i++) HL.step(1);
for (let i = 0; i < 80; i++) { HL.step(2); await HL.sleep(50); }
const gl = WD.gl, ctx = gl.getContext(), px = new Uint8Array(4), map = WD.G.map, MW = WD.MAPS[map].W, MH = WD.MAPS[map].H;
const tx = x => x - MW / 40, tz = z => z - MH / 40, gy = (x, z) => WD.terrT(x * 20, z * 20);
let meshes = 0, inst = 0, skinned = 0, mats = new Set(); WD.scene.traverse(o => { if (o.isMesh) { meshes++; if (o.isInstancedMesh) inst++; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => mats.add(m.uuid)); } });
const views = [['approach', 57, 118, 57, 70], ['tree', 37, 77, 38, 70], ['bridge', 66, 74, 44, 70], ['shrine', 74, 46, 95, 46], ['forest', 120, 46, 190, 46]], out = [];
for (const [n, x, z, lx, lz] of views) {
  WD.camHook = cam => { cam.fov = 70; cam.near = 0.1; cam.updateProjectionMatrix(); cam.position.set(tx(x), gy(x, z) + 1.7, tz(z)); cam.lookAt(tx(lx), gy(x, z) + 1.5, tz(lz)); };
  HL.step(4); const ts = []; let calls = 0, tris = 0;
  for (let i = 0; i < 12; i++) { gl.info.autoReset = false; gl.info.reset(); const t0 = performance.now(); HL.step(1); ctx.readPixels(0, 0, 1, 1, ctx.RGBA, ctx.UNSIGNED_BYTE, px); ts.push(performance.now() - t0); calls = gl.info.render.calls; tris = gl.info.render.triangles; }
  ts.sort((a, b) => a - b); out.push({ n, calls, tris, ms: +ts[6].toFixed(1) }); }
return { map, meshes, inst, mats: mats.size, geoms: gl.info.memory.geometries, views: out };
