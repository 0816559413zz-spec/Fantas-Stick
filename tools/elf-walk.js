// Elf Village kit test (headless): walk the stairs/deck/rope bridge chain, cliff stairs, tree house stairs, log tunnel, root bridge; then shots
//   node tools/headless.js --game --url "index.html?nosw&playmap=elf-demo" --js tools/elf-walk.js --w 1280 --h 720 --quiet --timeout 300
// Map from tools/elf-demo.mjs (village centre 100,116.48). Results: per-test trace [x, z, height] + shots/elf_game_*.jpg + shots/elf_game_sheet.jpg
for (let i = 0; i < 100 && WD.screen !== 'game'; i++) await HL.sleep(100);
await HL.sleep(1500); HL.freeze();
for (let i = 0; i < 600 && WD.G.ph !== 'play'; i++) HL.step(1);
if (WD.G.tr) WD.G.tr.datk = 0;
HL.step(30);
let elfOk = 0;   // wait for the map .glb (elf_vc material) to be in the scene
for (let i = 0; i < 300; i++) { HL.step(2); await HL.sleep(100); let n = 0; WD.scene.traverse(o => { if (o.isMesh && o.material && o.material.name === 'elf_vc') n++; }); if (n > 0) { elfOk = n; break; } }
for (let i = 0; i < 20; i++) { HL.step(2); await HL.sleep(100); }
const CX = 100, CZ = 116.48;
const me = HL.me(), out = [];
const place = (x, z, yawDeg) => { me.x = x * 20; me.y = z * 20; me.vx = me.vy = 0; me.z = 0; me.vz = 0; me.inv = 99; HL.aim(yawDeg * Math.PI / 180); HL.step(20); };
const walk = (frames, key = 'u') => { HL.input({ [key]: 1 }); const tr = []; for (let i = 0; i < frames; i++) { HL.step(1); if (i % 30 === 29) tr.push([+(me.x / 20).toFixed(1), +(me.y / 20).toFixed(1), +(me.z || 0).toFixed(2)]); } HL.input({ [key]: 0 }); return tr; };
place(CX, CZ - 9, 90); out.push({ test: 'chain +z: stairs 3m -> deck -> walkway -> rope bridge -> deck -> ramp down', trace: walk(620) });
place(CX + 20, CZ - 12, 90); out.push({ test: 'stairs 6m up onto cliff top (6m)', trace: walk(320) });
place(CX - 23, CZ - 4 + 4.0, 90); const a = walk(52); HL.aim(Math.PI); const b = walk(14); HL.aim(-Math.PI / 2); const c = walk(110);
out.push({ test: 'tree house: flight B up to landing (3m), turn, flight A up to deck (6.3m)', trace: [...a, ...b, ...c] });
place(CX - 12, CZ + 13, 90); out.push({ test: 'walk through hollow log tunnel (floor 0.5m)', trace: walk(260) });
place(CX + 22, CZ + 15, 90); out.push({ test: 'root bridge over the stream', trace: walk(300) });
place(CX - 26, CZ + 10, 90); out.push({ test: 'bump into giant oak trunk (14 m north)', trace: walk(200) });
// shots [name, eye x,z,h, target x,z,h, fov]
const gy = (x, z) => WD.terrT(x * 20, z * 20), MW = WD.MAPS[WD.G.map].W, MH = WD.MAPS[WD.G.map].H, tx = x => x - MW / 40, tz = z => z - MH / 40;
const SHOTS = [['overview', CX, CZ - 70, 55, CX, CZ, 0, 55], ['square', CX, CZ - 40, 6, CX, CZ - 10, 3, 60], ['chain', CX + 14, CZ - 2, 7, CX, CZ + 12, 3, 60],
  ['treehouse', CX - 8, CZ + 14, 8, CX - 24, CZ - 2, 6, 60], ['cliff_falls', CX + 10, CZ - 18, 5, CX + 28, CZ, 3, 60], ['rope_bridge', CX, CZ + 4, 4.7, CX, CZ + 20, 3.5, 70],
  ['log_root', CX, CZ + 34, 6, CX, CZ + 20, 1, 70], ['catalog_a', 50, 50, 22, 50, 20, 0, 60], ['catalog_b', 150, 50, 22, 150, 20, 0, 60]];
const images = {}, cells = [];
me.x = -999 * 20;   // hide the player
for (const [name, ex, ez, h, gx, gz, th, fov] of SHOTS) {
  WD.camHook = cam => { cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(tx(ex), gy(ex, ez) + h, tz(ez)); cam.lookAt(tx(gx), gy(gx, gz) + th, tz(gz)); };
  const fg = WD.scene.fog, f0 = fg && fg.far; if (fg) fg.far = 600; HL.step(8);
  images['elf_game_' + name] = HL.snap(1280).toDataURL('image/jpeg', 0.9); cells.push({ c: HL.snap(640), label: name }); if (fg) fg.far = f0;
}
images['elf_game_sheet'] = HL.sheet(cells, 3, 'elf village kit (elf-demo)');
return { elfOk, out, errs: HL.errs, images };
