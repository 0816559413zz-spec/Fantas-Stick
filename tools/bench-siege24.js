// 12v12 Castle Strike host bench: per-step host time (bots, nav, spells, snapshot) — finds host-side freezes
// node tools/headless.js --game --url "index.html?nosw" --js tools/bench-siege24.js --timeout 300 --quiet
document.getElementById('btnSolo').click();
for(let i=0;i<40&&WD.screen!=='lobby';i++)await HL.sleep(100);
const G=WD.G;G.mode='siege';WD.broadcastLobby();WD.lobbyBotFill(-1,1);await HL.sleep(500);
WD.hostStart();for(let i=0;i<80&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();
while(G.ph==='count')WD.hostStep(1/60);
const secs=+(new URLSearchParams(location.search).get('secs')||180),T=[];
// split host time: hostTick only (pf keys) vs whole step
WD.PROF&&(WD.PROF.on=true);
for(let f=0;f<secs*60;f++){const a=performance.now();WD.hostStep(1/60);const d=performance.now()-a;T.push(d);
  if(d>40)(globalThis.__big||(globalThis.__big=[])).push({f,ms:+d.toFixed(1),prof:WD.PROF?JSON.stringify(WD.PROF.t).slice(0,0):''});
  if(f%600===0)await HL.sleep(0);}
const s=[...T].sort((a,b)=>b-a),ps=G.order.map(i=>G.players[i]);
return {frames:T.length,avg:+(T.reduce((a,b)=>a+b,0)/T.length).toFixed(2),p99:+s[Math.floor(T.length/100)].toFixed(1),top:s.slice(0,12).map(v=>+v.toFixed(0)),
  big:(globalThis.__big||[]).slice(0,20),kills:ps.reduce((a,p)=>a+(p.kills|0),0),errs:HL.errs.slice(0,5),ph:G.ph};
