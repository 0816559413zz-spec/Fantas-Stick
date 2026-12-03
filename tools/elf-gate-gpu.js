// GPU cost per post-process pass on a map (real GPU timer queries, like tools/bench-6v6.js), from a few viewpoints.
//   node tools/headless.js --game --url "index.html?nosw&playmap=test-elfgate" --js tools/elf-gate-gpu.js --w 1920 --h 1080 --quiet --timeout 400
for (let i = 0; i < 100 && WD.screen !== 'game'; i++) await HL.sleep(100);
await HL.sleep(1500); HL.freeze(); for (let i = 0; i < 600 && WD.G.ph !== 'play'; i++) HL.step(1);
for (let i = 0; i < 200; i++) { HL.step(2); await HL.sleep(50); let v = 0; WD.scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position) v += o.geometry.attributes.position.count; }); if (v > 600000 && i > 30) break; }
WD.QUAL.mode = 'high'; WD.applyQuality && WD.applyQuality(); HL.step(10);
const hold = () => { WD.QUAL.lvl = 0; WD.QUAL.scale = 1; };   // keep the dynamic quality from stepping down while measuring
for (let i = 0; i < 120; i++) { hold(); HL.step(1); if (i % 20 === 0) await HL.sleep(0); }   // GPU clock warm-up
const g2 = WD.gl.getContext(), ext = g2.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext) return { err: 'no timer query (software GL?)' };
const pend = [], acc = {}; let tag = '';
for (const pass of WD.composer.passes) { const nm = pass.constructor.name, orig = pass.render.bind(pass); pass.render = function (...a) { const q = g2.createQuery(); g2.beginQuery(ext.TIME_ELAPSED_EXT, q); try { return orig(...a); } finally { g2.endQuery(ext.TIME_ELAPSED_EXT); pend.push({ q, nm, tag }); } }; }
const drain = () => { for (let i = 0; i < pend.length;) { const e = pend[i]; if (g2.getQueryParameter(e.q, g2.QUERY_RESULT_AVAILABLE)) { if (!g2.getParameter(ext.GPU_DISJOINT_EXT)) { const k = e.tag + '|' + e.nm; (acc[k] || (acc[k] = [])).push(g2.getQueryParameter(e.q, g2.QUERY_RESULT) / 1e6); } g2.deleteQuery(e.q); pend.splice(i, 1); } else i++; } };
const map = WD.G.map, MW = WD.MAPS[map].W, MH = WD.MAPS[map].H, tx = x => x - MW / 40, tz = z => z - MH / 40;
const views = [['approach', 57, 118, 57, 70, 1.7], ['under_bridge', 56, 79, 57, 60, 1.7], ['tree', 37, 77, 38, 70, 1.7], ['plateau', 70, 72, 95, 50, 8.2], ['shrine', 74, 46, 95, 46, 1.7]];
const tri = {};
for (const [n, x, z, lx, lz, h] of views) { tag = n; WD.camHook = cam => { cam.fov = 70; cam.near = 0.1; cam.updateProjectionMatrix(); cam.position.set(tx(x), h, tz(z)); cam.lookAt(tx(lx), h * 0.8, tz(lz)); };
  for (let f = 0; f < 40; f++) { hold(); WD.gl.info.autoReset = false; WD.gl.info.reset(); WD.gl.shadowMap.needsUpdate = true; HL.step(1); if (f === 39) tri[n] = [WD.gl.info.render.calls, WD.gl.info.render.triangles]; drain(); if (f % 10 === 0) await HL.sleep(0); } }
for (let i = 0; i < 200 && pend.length; i++) { await HL.sleep(10); drain(); }
const med = a => { const s = a.slice().sort((p, q) => p - q); return +s[Math.floor(s.length / 2)].toFixed(2); };
const out = {}; for (const k in acc) { const [v, p] = k.split('|'); (out[v] || (out[v] = {}))[p] = med(acc[k]); }
for (const v in out) { out[v].TOTAL = +Object.values(out[v]).reduce((a, b) => a + b, 0).toFixed(2); out[v].calls_tris = tri[v]; }
return { map, quality: WD.QUAL.mode, ao: WD.post && WD.post.AOU && WD.post.AOU.uAO.value, gpu: out };
