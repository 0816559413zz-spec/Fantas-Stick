// 12v12 Castle Strike bots: how often each basic card (js/09-cards) is cast in 2 min + host time + errors
// node tools/headless.js --game --url "index.html?nosw" --js tools/test-card-bots.js --timeout 360 --quiet
document.getElementById('btnSolo').click();
for(let i=0;i<40&&WD.screen!=='lobby';i++)await HL.sleep(100);
const G=WD.G;G.mode='siege';WD.broadcastLobby();WD.lobbyBotFill(-1,1);await HL.sleep(500);
WD.hostStart();for(let i=0;i<80&&WD.screen!=='game';i++)await HL.sleep(100);
const C={},T=[];
await HL.sleep(300);HL.freeze();while(G.ph==='count')WD.hostStep(1/60);
for(let f=0;f<120*60;f++){const a=performance.now();WD.hostStep(1/60);T.push(performance.now()-a);
  for(const p of Object.values(G.players))if(p.kitIds)for(let i=0;i<4;i++){const k=WD.SLOTK?WD.SLOTK[i]:['q','e','r','f'][i],v=p.cd[k]||0,o=(p._lc||(p._lc={}))[k]||0;if(v>o+0.2){const id=p.kitIds[i];C[id]=(C[id]||0)+1;}p._lc[k]=v;}
  if(f%600===0)await HL.sleep(0);}
const s=[...T].sort((a,b)=>b-a);
const ps=Object.values(G.players);
return {casts:C,n:ps.length,kits:ps.slice(0,4).map(p=>p.kitIds.join(',')),avg:+(T.reduce((a,b)=>a+b,0)/T.length).toFixed(2),p99:+s[Math.floor(T.length/100)].toFixed(1),kills:ps.reduce((a,p)=>a+(p.kills|0),0),errs:HL.errs.slice(0,5),ph:G.ph};
