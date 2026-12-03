// Walk test for the elf gate blockout (headless): door → short stair → landing → main stair → bridge, other door, cave tunnel (south cave → west mouth under the bridge), plateau top → slope.
//   node tools/headless.js --game --url "index.html?nosw&playmap=test-elfgate" --js tools/elf-gate-walk.js --quiet --timeout 300
for (let i = 0; i < 100 && WD.screen !== 'game'; i++) await HL.sleep(100);
await HL.sleep(1500); HL.freeze();
for (let i = 0; i < 600 && WD.G.ph !== 'play'; i++) HL.step(1);
if (WD.G.tr) WD.G.tr.datk = 0;
HL.step(30); for (let i = 0; i < 60; i++) { HL.step(2); await HL.sleep(50); }
const me = HL.me(), out = [];
const place = (x, z, yawDeg, h = 0) => { me.x = x * 20; me.y = z * 20; me.vx = me.vy = 0; me.z = h; me.vz = 0; me.inv = 99; HL.aim(yawDeg * Math.PI / 180); HL.step(20); };
const walk = (frames, yawDeg) => { if (yawDeg != null) HL.aim(yawDeg * Math.PI / 180); HL.input({ u: 1 }); const tr = []; for (let i = 0; i < frames; i++) { HL.step(1); if (i % 20 === 19) tr.push([+(me.x / 20).toFixed(1), +(me.y / 20).toFixed(1), +(me.z || 0).toFixed(2)]); } HL.input({ u: 0 }); return tr; };
place(38, 78.6, -90); out.push({ test: 'S door → short stair → landing (north)', trace: walk(90) });
out.push({ test: 'landing → main stair → bridge (east)', trace: walk(260, 0) });
place(38, 61.4, 90); out.push({ test: 'N door → short stair → landing (south)', trace: walk(90) });
place(72, 90, -90); out.push({ test: 'cave → tunnel north', trace: walk(130) });
place(72, 68, 180); out.push({ test: 'tunnel west → out under the bridge', trace: walk(240) });
place(66, 74.5, 0, 6.5); out.push({ test: 'plateau top (past the root bump) → slope → (east)', trace: walk(240) });
return { out, errs: HL.errs };
