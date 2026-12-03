// Collision / ground-check test on the elf gate (headless): walk into each model from outside and onto low ones.
//   node tools/headless.js --game --url "index.html?nosw&playmap=test-elfgate" --js tools/elf-gate-collide.js --quiet --timeout 300
// per case: start, heading, where the walker ended, its height; "stop" = the model blocked it before the limit line, "over" = stepped up onto it.
for (let i = 0; i < 100 && WD.screen !== 'game'; i++) await HL.sleep(100);
await HL.sleep(1500); HL.freeze(); for (let i = 0; i < 600 && WD.G.ph !== 'play'; i++) HL.step(1);
if (WD.G.tr) WD.G.tr.datk = 0; HL.step(30); for (let i = 0; i < 80; i++) { HL.step(2); await HL.sleep(50); }
const me = HL.me(), out = [];
const go = (name, x, z, yaw, frames, lim) => { me.x = x * 20; me.y = z * 20; me.vx = me.vy = 0; me.z = 0; me.vz = 0; me.inv = 99; HL.aim(yaw * Math.PI / 180); HL.step(15);
  HL.input({ u: 1 }); let maxH = 0; for (let i = 0; i < frames; i++) { HL.step(1); maxH = Math.max(maxH, me.z || 0); } HL.input({ u: 0 });
  const ex = me.x / 20, ez = me.y / 20, a = yaw * Math.PI / 180, prog = (ex - x) * Math.cos(a) + (ez - z) * Math.sin(a);
  out.push({ name, end: [+ex.toFixed(1), +ez.toFixed(1)], moved: +prog.toFixed(1), limit: lim, ok: prog < lim ? 'blocked' : 'PASSED THROUGH', maxH: +maxH.toFixed(2) }); };
go('tree inner wall (west)', 33, 77.5, 180, 90, 4);
go('tree inner wall (north-west, from inside)', 35.5, 64.5, -135, 90, 5);
go('root arch west leg', 52.5, 94, -90, 60, 5.5);
go('root arch east leg', 61.5, 94, -90, 60, 5.5);
go('under the root arch (should pass)', 57, 94, -90, 60, 99);
go('giant mushroom stem', 63.5, 106, -90, 60, 4.5);
go('leaf stall', 45, 83, 0, 60, 4.1);
go('crate (climb or block)', 54, 117, -90, 50, 99);
go('root bump (step onto)', 59.5, 112, -90, 70, 99);
go('east ridge (pocket)', 75, 98.5, 0, 90, 5.2);
go('shrine wall (SE diagonal from inside)', 97.5, 48.5, 45, 90, 7.5);
go('shrine gate W (should pass)', 90.5, 46, 180, 120, 99);
go('palisade (south of camp)', 58, 131, 90, 80, 7);
go('cave mouth frame (left stone)', 68.5, 92, -90, 80, 7.5);
go('giant tree A trunk', 36, 47, -90, 70, 5.5);
go('plateau west face (road)', 56, 60, 0, 80, 7.2);
return out;
