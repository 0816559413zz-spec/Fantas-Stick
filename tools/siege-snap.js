// Black-screen check: start a normal siege match (castle map) from the lobby like a player, snap the game camera, report errors.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/siege-snap.js --w 1280 --h 720 --quiet --timeout 300
const sleep = ms => new Promise(r => setTimeout(r, ms));
for (let i = 0; i < 900 && WD.PRE && WD.PRE.st !== 2; i++) await sleep(100);
document.getElementById('intro')?.classList.add('gone'); document.getElementById('btnSolo').click();
for (let i = 0; i < 60 && WD.screen !== 'lobby'; i++) await sleep(100);
const G = WD.G; G.mode = new URLSearchParams(location.search).get('mode') || 'siege'; WD.lobbyBotAdd(0, 1); WD.broadcastLobby(); await sleep(800); WD.hostStart();
for (let i = 0; i < 200 && (WD.screen !== 'game' || G.ph !== 'play'); i++) await sleep(150);
for (let i = 0; i < 120; i++) { await sleep(100); let v = 0; WD.scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position) v += o.geometry.attributes.position.count; }); if (v > 400000 && i > 20) break; }
await sleep(2500);
const snap = HL.snap(960), cv = document.createElement('canvas'); cv.width = snap.width; cv.height = snap.height; const g = cv.getContext('2d'); g.drawImage(snap, 0, 0);
const d = g.getImageData(0, 0, cv.width, cv.height).data; let lum = 0; for (let i = 0; i < d.length; i += 16) lum += d[i] + d[i + 1] + d[i + 2]; lum /= (d.length / 16) * 3;
const passes = WD.composer.passes.map(p => p.constructor.name + (p.enabled ? '' : '(off)'));
return { map: G.map, mode: G.mode, meanLum: +lum.toFixed(1), passes, paintCur: WD.PAINT && WD.PAINT.cur, look: WD.LOOK && WD.LOOK.cur, errs: HL.errs.slice(0, 10), images: { siege_snap: cv.toDataURL('image/jpeg', 0.85) } };
