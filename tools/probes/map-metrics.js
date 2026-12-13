// Map metrics (review P2-2): per TDM map, 12 bots of the finished classes (Frost / Storm / Earth), host ticks only (no render).
//   time to first contact (first damage between teams), kills per minute, share of kills by class, how far fights spread (m)
//   node tools/headless.js --game --url "index.html?nosw&secs=90" --js tools/probes/map-metrics.js --timeout 900 --quiet
const q=new URLSearchParams(location.search),SECS=+(q.get('secs')||90),dt=1/30;
const PATHS3=['frost','storm','earth'].map(id=>WD.PATHS.findIndex(p=>p.id===id));
await HL.solo({kit:String(PATHS3[0])});
for(let i=0;i<60;i++){HL.step(1);await HL.sleep(30);}
const maps=(q.get('maps')||'hall-arena,frostfang,twin-bridges,hex-keep,lantern-canal,crystal-quarry,clock-spire,crown-hall,sunken-ring').split(',');
const R={};
for(const map of maps){
  WD.hostToLobby();WD.G.mode='tdm';WD.G.mapPick=map;
  if(WD.hostMapNext(true)!==map){R[map]={skip:'not registered'};continue;}
  for(let i=WD.plist().length;i<12;i++)WD.lobbyBotAdd(PATHS3[i%3],2,1);   // lobby bots stay between matches
  WD.broadcastLobby();WD.hostStart();
  for(let i=0;i<300&&(WD.MAPID!==map||!HL.me());i++){HL.step(1);await HL.sleep(20);}
  const me=HL.me();if(!me){R[map]={skip:'no player after start'};continue;}
  me.awayT=1e9;   // our own player sits out
  let first=null,t=0,kills=0;const byCls={},spread=[];
  const dealt0=new Map(WD.plist().map(p=>[p.id,p.dmgDealt|0])),k0=new Map(WD.plist().map(p=>[p.id,p.kills|0]));
  const start=WD.G.time;
  for(let f=0;f<SECS/dt;f++){me.awayT=1e9;me.hp=me.maxHp;WD.hostStep(dt);t+=dt;
    if(first===null&&WD.bots().some(b=>(b.dmgDealt|0)>(dealt0.get(b.id)|0)))first=+(WD.G.time-start).toFixed(1);
    if(f%30===0){const a=WD.bots().filter(b=>b.alive);if(a.length){const cx=a.reduce((s,b)=>s+b.x,0)/a.length,cy=a.reduce((s,b)=>s+b.y,0)/a.length;
      spread.push(a.reduce((s,b)=>s+Math.hypot(b.x-cx,b.y-cy),0)/a.length/20);}}
    if(f%150===0)await HL.sleep(0);}
  for(const b of WD.bots()){const k=(b.kills|0)-(k0.get(b.id)|0);kills+=k;const c=WD.PATHS[b.pathIdx].id;byCls[c]=(byCls[c]||0)+k;}
  spread.sort((a,b)=>a-b);
  WD.G.timer=0.01;for(let i=0;i<600&&WD.G.ph!=='over';i++)WD.hostStep(dt);me.awayT=0;   // end the match properly before the next (stale end timers otherwise)
  R[map]={map:WD.MAPID,firstContact:first,killsPerMin:+(kills/(SECS/60)).toFixed(1),byCls,spreadM:spread.length?+spread[spread.length>>1].toFixed(1):null};
}
R.errors=HL.errs.slice(0,3);return R;
