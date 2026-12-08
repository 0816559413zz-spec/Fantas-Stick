// A/B GPU cost of FXPass shader variants in ONE run (interleaved rounds → GPU clock / heat noise cancels out).
//   node tools/headless.js --game --url "index.html?nosw&playmap=fcs-file" --js tools/fx-ab.js --w 1920 --h 1080 --quiet --timeout 600
// Variants = string replacements on the live AO (ao) / copy (cp) fragment shaders; edit VARIANTS below.
const VARIANTS = {
  base: [],
  noAO: { sh: [['ao', 'void main(){', 'void main(){gl_FragColor=vec4(1.0);return;'], ['cp', 'if(uAO>0.001)', 'if(false)']] },
  noRim: [['cp', 'if(uRim>0.001', 'if(false']],
  noHaze: [['cp', 'if(uHaze>0.001)', 'if(false)']],
  noRay: [['cp', 'if(uRay>0.001', 'if(false']],
  noTAA: { on: () => { WD.TAA && (WD.TAA.on = false); }, off: () => { WD.TAA && (WD.TAA.on = true); } },
  noFxScene: { on: () => { WD.post.fxScene.visible = false; }, off: () => { WD.post.fxScene.visible = true; } },
  base2: [],
};
for (let i = 0; i < 100 && WD.screen !== 'game'; i++) await HL.sleep(100);
await HL.sleep(1500); HL.freeze(); for (let i = 0; i < 600 && WD.G.ph !== 'play'; i++) HL.step(1);
for (let i = 0; i < 60; i++) { HL.step(2); await HL.sleep(30); }
WD.QUAL.mode = 'high'; WD.applyQuality && WD.applyQuality(); HL.step(10);
const hold = () => { WD.QUAL.lvl = 0; WD.QUAL.scale = 1; };
const g2 = WD.gl.getContext(), ext = g2.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext) return { err: 'no timer query' };
const fx = WD.composer.passes.find(p => p.constructor.name === 'FXPass'); if (!fx) return { err: 'no FXPass' };
const src = { ao: fx.ao.material.fragmentShader, cp: fx.cp.material.fragmentShader };
const pend = [], acc = {}; let tag = '';
const orig = fx.render.bind(fx); fx.render = function (...a) { const q = g2.createQuery(); g2.beginQuery(ext.TIME_ELAPSED_EXT, q); try { return orig(...a); } finally { g2.endQuery(ext.TIME_ELAPSED_EXT); pend.push({ q, tag }); } };
const drain = () => { for (let i = 0; i < pend.length;) { const e = pend[i]; if (g2.getQueryParameter(e.q, g2.QUERY_RESULT_AVAILABLE)) { if (!g2.getParameter(ext.GPU_DISJOINT_EXT)) (acc[e.tag] || (acc[e.tag] = [])).push(g2.getQueryParameter(e.q, g2.QUERY_RESULT) / 1e6); g2.deleteQuery(e.q); pend.splice(i, 1); } else i++; } };
const bad = [];
let cur = null; const use = v => { if (cur && cur.off) cur.off(); cur = Array.isArray(VARIANTS[v]) ? null : VARIANTS[v]; if (cur && cur.on) cur.on(); for (const k of ['ao', 'cp']) { let s = src[k]; const V = Array.isArray(VARIANTS[v]) ? { sh: VARIANTS[v] } : VARIANTS[v]; for (const [w, a, b] of V.sh || []) if (w === k) { if (!s.includes(a)) bad.push(v + ':' + a); s = s.split(a).join(b); } fx[k].material.fragmentShader = s; fx[k].material.needsUpdate = true; } };
for (let i = 0; i < 60; i++) { hold(); HL.step(1); if (i % 20 === 0) await HL.sleep(0); }
for (let r = 0; r < 4; r++) for (const v in VARIANTS) { use(v); tag = ''; for (let f = 0; f < 8; f++) { hold(); HL.step(1); drain(); } tag = v; for (let f = 0; f < 30; f++) { hold(); HL.step(1); drain(); if (f % 10 === 0) await HL.sleep(0); } tag = ''; }
for (let i = 0; i < 200 && pend.length; i++) { await HL.sleep(10); drain(); }
use('base');
const med = a => { const s = a.slice().sort((p, q) => p - q); return +s[Math.floor(s.length / 2)].toFixed(2); };
const out = {}; for (const v in acc) if (v) out[v] = med(acc[v]);
return { fxpass_ms_median: out, missing: bad };
