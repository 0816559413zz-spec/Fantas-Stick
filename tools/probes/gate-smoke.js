// Gate smoke match (review P0-5): 11 bots of the finished classes (Frost / Storm / Earth) play TDM, rendered with HL.step.
//   node tools/headless.js --game --url "index.html?nosw&map=hall-arena&secs=60" --js tools/probes/gate-smoke.js --w 1280 --h 720 --timeout 600 --quiet
// Our own player is parked as "away" (bots ignore it, invulnerable) and moved to the fight every 0.5 s so the camera sees it.
// Output: cpu ms per frame (host + render submit, headless) p50/p95/max, errors, stuck bots, casts per skill per class, kills.
const q=new URLSearchParams(location.search),MAP=q.get('map')||'hall-arena',SECS=+(q.get('secs')||60),dt=1/60;
const PATHS3=['frost','storm','earth'].map(id=>WD.PATHS.findIndex(p=>p.id===id));
await HL.solo({kit:String(PATHS3[0])});
WD.hostToLobby();WD.G.mode='tdm';WD.G.mapPick=MAP;
for(let i=0;i<200&&WD.hostMapNext(true)!==MAP;i++){HL.step(1);await HL.sleep(50);}   // file maps register a moment after load
for(let i=0;i<11;i++)WD.lobbyBotAdd(PATHS3[i%3],2,1);
WD.broadcastLobby();WD.hostStart();
const me=HL.me();
for(let i=0;i<600;i++){HL.step(1);if(i%30===0)await HL.sleep(0);if(i>90&&WD.MAPID===MAP&&!WD.warm.q.length&&!WD.warm.busy)break;}
const park=()=>{me.awayT=1e9;me.hp=me.maxHp;};park();
for(let i=0;i<120;i++)HL.step(1);   // first frames after warm-up (shader/texture uploads) are not part of the match numbers
const errs0=HL.errs.length,ms=[],casts={},prevCd=new Map(),pos=new Map(),stuck=new Set();let kills0=0;
for(const p of WD.plist())kills0+=p.kills|0;
const N=SECS*60;
for(let f=0;f<N;f++){
  park();
  if(f%30===0){let cx=0,cy=0,n=0;for(const b of WD.bots())if(b.alive){cx+=b.x;cy+=b.y;n++;}if(n){me.x=cx/n;me.y=cy/n;}}
  const t0=performance.now();HL.step(1,dt);ms.push(performance.now()-t0);
  for(const b of WD.bots()){const pv=prevCd.get(b.id)||{};
    b.kitIds.forEach((id,j)=>{const k='qerf'[j],cd=b.cd[k];if(pv[k]!==undefined&&cd>pv[k]+0.3){const c=casts[WD.PATHS[b.pathIdx].id]||(casts[WD.PATHS[b.pathIdx].id]={});c[id]=(c[id]||0)+1;}pv[k]=cd;});prevCd.set(b.id,pv);
    if(f%30===0){let o=pos.get(b.id);   // stuck = alive the whole 10 s window and never got 40 px (2 m) away from where the window started
      if(!o||!b.alive){o={x:b.x,y:b.y,f,m:0};pos.set(b.id,o);}else{o.m=Math.max(o.m,Math.hypot(b.x-o.x,b.y-o.y));
        if(f-o.f>=600){if(o.m<40)stuck.add(b.id);pos.set(b.id,{x:b.x,y:b.y,f,m:0});}}}}
  if(f%60===0)await HL.sleep(0);
}
ms.sort((a,b)=>a-b);const pc=k=>+ms[Math.min(ms.length-1,Math.floor(ms.length*k))].toFixed(1);
let kills=0;for(const p of WD.plist())kills+=p.kills|0;
const info=WD.renderer&&WD.renderer.info?WD.renderer.info.render:null;
const stuckInfo=[...stuck].map(id=>{const b=WD.G.players[id];return b?{p:WD.PATHS[b.pathIdx].id,x:Math.round(b.x),y:Math.round(b.y),z:+(b.z||0).toFixed(1)}:id;});
return {map:WD.MAPID,stuckInfo,secs:SECS,frames:ms.length,cpu:{p50:pc(0.5),p95:pc(0.95),max:pc(0.999)},kills:kills-kills0,stuck:[...stuck].length,
  casts,errors:HL.errs.slice(errs0).slice(0,5),errorCount:HL.errs.length-errs0};
