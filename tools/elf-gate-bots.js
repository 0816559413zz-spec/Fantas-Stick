// Bot siege playtest on the elf gate blockout (headless): 5 attacker bots vs 5 defender bots with their real siege AI,
// fixed-step host sim (no render), stats every 0.5 s → who wins, where they die, which routes they use, where they get stuck.
//   node tools/headless.js --game --url "index.html?nosw&playmap=test-elfgate&pm=siege&mix=0&seed=1" --js tools/elf-gate-bots.js --w 960 --h 540 --quiet --timeout 600
// url: mix = class set (0..2, both teams get the same 5 classes), seed = Math.random seed, secs = sim cap (default 420), map = map id
// out: shots/elfgate_bots_<mix>.jpg (deaths + positions on the cutaway top view) + JSON summary on stdout
const Q = new URLSearchParams(location.search), MIX = +(Q.get('mix') || 0), SEED = +(Q.get('seed') || 1), SECS = +(Q.get('secs') || 420), MAP = Q.get('map') || 'test-elfgate';
{ let s = SEED >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
try { localStorage.setItem('wd_kit2', '0'); } catch (e) {}
// ?playmap=<map>&pm=siege locks siege onto this test map (the normal lobby forces the castle map fcs-file); it auto-starts with 1 bot → back to the lobby, refill
for (let i = 0; i < 600 && !(WD.screen === 'game' && WD.G && WD.G.ph === 'play'); i++) await sleep(150);
const G = WD.G; WD.hostToLobby(); for (let i = 0; i < 60 && G.ph !== 'lobby'; i++) await sleep(100);
for (const id of Object.keys(G.players)) if (id !== WD.NET.myId) delete G.players[id];
G.mode = 'siege'; G.mapPick = MAP;
const MIXES = [['pyro', 'frost', 'storm', 'earth', 'water'], ['wind', 'darkness', 'light', 'nature', 'pyro'], ['frost', 'storm', 'earth', 'wind', 'light']];
const ids = MIXES[MIX % MIXES.length], PI = ids.map(id => WD.PATHS.findIndex(p => p.id === id)), LV = WD.BOT_LV ? WD.BOT_LV.length - 1 : 2;
for (let t = 0; t < 2; t++) for (let i = 0; i < 5; i++) WD.lobbyBotAdd(PI[i], LV);
const me0 = G.players[WD.NET.myId]; let bi = 0; for (const p of Object.values(G.players)) { if (p === me0) { p.lteam = 0; continue; } p.lteam = bi < 5 ? 0 : 1; bi++; }
WD.broadcastLobby(); await sleep(1500);
WD.hostStart();
for (let i = 0; i < 200 && (WD.screen !== 'game' || G.ph !== 'play'); i++) await sleep(150);
await sleep(1500); HL.freeze();
const me = G.players[WD.NET.myId], PARK = { x: 4 * 20, y: 4 * 20 };   // the human slot is parked in the far forest corner (out of every zone)
const park = () => { if (!me) return; me.x = PARK.x; me.y = PARK.y; me.hp = me.maxHp; me.alive = true; };
const bots = () => Object.values(G.players).filter(p => p !== me);
const M = v => v / 20, cls = p => (WD.PATHS[p.pathIdx] || {}).id || '?';
const inR = (x, z, x0, z0, x1, z1) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
// zones of the layout (map metres, see tools/elf-gate-map.mjs)
const ZONE = (x, z, h) => {
  if (Math.hypot(x - 40, z - 70) < 9) return h > 1.5 ? (x > 41.5 ? 'tree_mainstair' : 'tree_landing') : 'tree_floor';
  if (inR(x, z, 49, 63, 66, 77) && h > 4.5) return 'bridge';
  if ((inR(x, z, 70, 66, 74, 84) || inR(x, z, 63, 66, 74, 70)) && h < 3) return 'tunnel';
  if (inR(x, z, 63, 58, 82, 82) && h > 4.5) return 'plateau';
  if (inR(x, z, 82, 58, 104, 82)) return 'slope';
  if (Math.abs(x - 57) < 5 && inR(x, z, 0, 60, 999, 80)) return 'road_under_bridge';
  if (Math.hypot(x - 95, z - 46) < 10) return 'shrine';
  if (inR(x, z, 36, 34, 112, 58)) return 'north_band';
  if (inR(x, z, 30, 80, 82, 116)) return 'approach';
  if (inR(x, z, 44, 116, 70, 140)) return 'atk_camp';
  if (Math.hypot(x - 178, z - 42) < 12 || inR(x, z, 104, 24, 184, 36) || (x > 104 && z < 46 && x < 120)) return 'def_side';
  return 'other'; };
const zoneT = [{}, {}], deaths = [], pos = [], stuck = [], oob = [], cap = [], errs0 = HL.errs.length;
const last = new Map(), still = new Map();
const S0 = () => G.sg || {};
let t = 0, endT = null; const dt = 1 / 60;
for (let f = 0; f < SECS * 60; f++) {
  park(); WD.hostStep(dt); t += dt;
  if (f % 30 === 0) {
    const S = S0();
    cap.push([+t.toFixed(1), S.ph, Math.round((S.cp && S.cp[S.ph - 1] || 0) * 100), S.cs | 0, Math.ceil(S.prep || 0)]);
    for (const p of bots()) {
      const x = M(p.x), z = M(p.y), h = +(p.z || 0), alive = p.alive && !p.downed, k = p.id;
      const pr = last.get(k);
      if (pr && pr.alive && !alive) deaths.push({ t: +t.toFixed(1), team: p.team, cls: cls(p), x: +x.toFixed(1), z: +z.toFixed(1), zone: ZONE(x, z, h) });
      last.set(k, { alive, x, z });
      if (!alive) continue;
      const zn = ZONE(x, z, h); zoneT[p.team][zn] = (zoneT[p.team][zn] || 0) + 0.5;
      if (f % 60 === 0) pos.push([p.team, +x.toFixed(1), +z.toFixed(1)]);
      if (x < 0 || z < 0 || x > WD.MAPS[G.map].W / 20 || z > WD.MAPS[G.map].H / 20 || h < -2) oob.push({ t: +t.toFixed(1), cls: cls(p), x, z, h });
      const st = still.get(k) || { x, z, t0: t };   // stuck: alive, moved < 1.5 m in 12 s, not in prep and not inside its own spawn
      if (Math.hypot(x - st.x, z - st.z) > 1.5) still.set(k, { x, z, t0: t }); else { still.set(k, st);
        const inSpawn = (p.team === 0 && ZONE(x, z, h) === 'atk_camp') || (p.team === 1 && Math.hypot(x - 178, z - 42) < 9);
        if (t - st.t0 > 12 && !(S.prep > 0) && !inSpawn) { stuck.push({ t: +t.toFixed(1), team: p.team, cls: cls(p), x: +x.toFixed(1), z: +z.toFixed(1), h: +h.toFixed(1), zone: zn }); still.set(k, { x, z, t0: t }); } }
    }
    if (G.map !== MAP) throw new Error('wrong map ' + G.map);
    if (S.win >= 0 && endT === null) { endT = t; break; }
  }
  if (f % 600 === 0) await sleep(0);
}
const S = S0();
// picture: deaths (red X attackers, blue X defenders) + position samples (small dots) + stuck spots (yellow rings) on the cutaway top view
const img = new Image(); img.src = 'designs/img/elfgate_top_inside_full.jpg?' + Date.now(); await new Promise(r => { img.onload = r; img.onerror = r; });
const cv = document.createElement('canvas'); cv.width = img.width || 1920; cv.height = img.height || 1080; const g = cv.getContext('2d'); if (img.width) g.drawImage(img, 0, 0);
g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 0, cv.width, cv.height);
const MWm = WD.MAPS[G.map].W / 20, MHm = WD.MAPS[G.map].H / 20, span = MHm * 1.04, spanX = span * cv.width / cv.height;
const P = (x, z) => [((x - MWm / 2) / spanX + 0.5) * cv.width, ((z - MHm / 2) / span + 0.5) * cv.height];
for (const [tm, x, z] of pos) { const [a, b] = P(x, z); g.fillStyle = tm ? 'rgba(30,90,230,0.35)' : 'rgba(220,40,40,0.35)'; g.beginPath(); g.arc(a, b, 3, 0, 7); g.fill(); }
for (const s of stuck) { const [a, b] = P(s.x, s.z); g.strokeStyle = '#ffd400'; g.lineWidth = 3; g.beginPath(); g.arc(a, b, 11, 0, 7); g.stroke(); }
for (const d of deaths) { const [a, b] = P(d.x, d.z); g.strokeStyle = d.team ? '#0a3cc8' : '#c80a0a'; g.lineWidth = 4; g.beginPath(); g.moveTo(a - 7, b - 7); g.lineTo(a + 7, b + 7); g.moveTo(a + 7, b - 7); g.lineTo(a - 7, b + 7); g.stroke(); }
g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(8, cv.height - 36, 860, 28); g.fillStyle = '#111'; g.font = 'bold 16px Tahoma, sans-serif';
g.fillText(`mix ${MIX} [${ids.join(', ')}] • X แดง = บุกตาย  X น้ำเงิน = รับตาย • จุด = ตำแหน่ง • วงเหลือง = ติด • ${endT ? 'จบ ' + endT.toFixed(0) + ' วิ' : 'ครบเวลาทดสอบ'} • ผู้ชนะ ${S.win === 0 ? 'บุก' : S.win === 1 ? 'รับ' : '-'}`, 16, cv.height - 16);
const cnt = (arr, f) => arr.reduce((o, d) => (o[f(d)] = (o[f(d)] || 0) + 1, o), {});
return { mix: MIX, classes: ids, simSecs: +t.toFixed(0), end: endT && +endT.toFixed(0), win: S.win, ph: S.ph, cpLast: cap[cap.length - 1],
  capCurve: cap.filter((_, i) => i % 20 === 0).map(c => c.join('/')).join(' '),
  deathsBy: { atk: deaths.filter(d => d.team === 0).length, def: deaths.filter(d => d.team === 1).length }, deathZones: { atk: cnt(deaths.filter(d => d.team === 0), d => d.zone), def: cnt(deaths.filter(d => d.team === 1), d => d.zone) },
  zoneSecs: zoneT, stuck: stuck.slice(0, 25), stuckN: stuck.length, oob: oob.slice(0, 10), oobN: oob.length, errs: HL.errs.slice(errs0, errs0 + 8),
  images: { ['elfgate_bots_' + MIX]: cv.toDataURL('image/jpeg', 0.9) } };
