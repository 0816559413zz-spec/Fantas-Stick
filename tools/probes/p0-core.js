// P0 core checks (notes/GAME-DIRECTOR-REVIEW-2026-12-13.md §10 P0-1..P0-3, P0-7).
//   python tools/serve.py ; node tools/headless.js --game --url "index.html?nosw" --js tools/probes/p0-core.js --timeout 600 --quiet
// Output R: each check = {ok, ...numbers}. Sim runs with WD.hostStep (no render) except where the map has to build.
const R={},dt=1/60,K=['q','e','r','f'];
const ok=(k,b,extra)=>{R[k]=Object.assign({ok:!!b},extra||{});};
const sim=async(sec,each)=>{for(let f=0;f<sec*60;f++){WD.hostStep(dt);if(each)each(f);if(f%120===0)await HL.sleep(0);}};
const castCounter=()=>{const prev=new Map(),cnt=new Map();return {tick(){for(const p of WD.bots()){const pv=prev.get(p.id)||{};
  for(const k of K){const cd=p.cd[k];if(pv[k]!==undefined&&cd>pv[k]+0.3)cnt.set(p.id,(cnt.get(p.id)||0)+1);pv[k]=cd;}prev.set(p.id,pv);}},cnt};};
const endNow=async()=>{WD.G.timer=0.01;for(let i=0;i<400&&WD.G.ph!=='over';i++)WD.hostStep(dt);await HL.sleep(0);WD.hostToLobby();};
const waitMap=async()=>{for(let i=0;i<120;i++){HL.step(1);await HL.sleep(30);if(WD.G.ph==='play'||WD.G.ph==='count')if(i>20)break;}};

await HL.solo({kit:'1'});
const me=HL.me();
// ---- P0-1: waiting-room bots cast in match 2 like in match 1 (ai timers reset) ----
{WD.hostToLobby();WD.G.mode='tdm';WD.G.mapPick='hall-arena';
  for(const path of [1,2,WD.PATHS.findIndex(p=>p.id==='earth'),1,2])WD.lobbyBotAdd(path,2,1);
  WD.broadcastLobby();
  const perMatch=[];
  for(let m=0;m<3;m++){
    WD.hostStart();await waitMap();
    me.hp=me.maxHp=1e7;
    const C=castCounter();await sim(60,()=>{C.tick();me.hp=me.maxHp;});
    let n=0;for(const v of C.cnt.values())n+=v;perMatch.push(n);
    await endNow();
  }
  ok('botCastsPerMatch',perMatch[1]>=perMatch[0]*0.6&&perMatch[2]>=perMatch[0]*0.6&&perMatch[0]>0,{perMatch});
}
// ---- assists counted in TDM + reset between matches ----
{WD.G.mode='tdm';WD.hostStart();await waitMap();
  const ps=WD.plist(),a=ps.find(p=>p.team===0&&p!==me),b=ps.find(p=>p.team===1),c=ps.find(p=>p.team===0&&p!==a&&p!==me);
  const before=c.assists|0;
  WD.damage(b,20,c.id,'proj');WD.damage(b,999,a.id,'proj');await sim(0.2);
  ok('tdmAssist',(c.assists|0)===before+1,{before,after:c.assists|0});
  await endNow();WD.hostStart();await waitMap();
  ok('assistResetNextMatch',(c.assists|0)===0,{after:c.assists|0});
  await endNow();
}
// ---- P0-2: mid-join into a bot-filled 6v6 replaces a bot (no 7v6) ----
{WD.G.mode='tdm';while(WD.plist().length<12)if(!WD.lobbyBotAdd(1,1,1))break;WD.broadcastLobby();
  WD.hostStart();await waitMap();
  WD.fakeHello('mj-1','Joiner','',String(2));await sim(0.2);
  const n=[0,1].map(t=>WD.plist().filter(p=>p.team===t).length);
  ok('midJoinNo7v6',n[0]===6&&n[1]===6&&!!WD.G.players['mj-1'],{teams:n,total:WD.plist().length});
  await endNow();
}
// ---- Capture: disconnected player doesn't hold the point, bots' wait spot is a number, equal % at the time limit ends ----
{WD.G.mode='cap';WD.G.mapPick='';WD.hostStart();await waitMap();
  const k=WD.capPt(),c=WD.G.cp;
  const bot=WD.bots()[0];WD.capWait(bot,k);const w=bot.ai.cpw;
  ok('capWaitSpot',w&&isFinite(w.x)&&isFinite(w.y),{w,map:WD.MAPID});
  const p=WD.plist().find(q=>q!==me);p.awayT=30;
  ok('awayNotOnPoint',!WD.capIn(Object.assign({},p,{x:k.x,y:k.y,z:k.lo}),k)&&WD.capIn(Object.assign({},p,{awayT:0,x:k.x,y:k.y,z:k.lo}),k));
  p.awayT=0;
  // equal % at the limit: move everyone away, no winner until a team stands alone on the point
  for(const q of WD.plist()){q.x=k.x+3000;q.y=k.y;}
  Object.assign(c,{lk:0,s:[0,0],o:-1,p:0,pt:-1,rt:WD.CAPR.roundMax+1});
  WD.capTick(dt);const sdOn=c.sd===1&&WD.G.ph!=='rend';
  const t0=WD.plist().find(q=>q.team===0);t0.x=k.x;t0.y=k.y;t0.z=k.lo;WD.capTick(dt);
  ok('capTieSuddenDeath',sdOn&&c.w===0,{sdOn,w:c.w,ph:WD.G.ph});
  WD.G.ph='play';await endNow();
}
// ---- P0-3: random pool has several maps • FFA spawn points on Hall Arena ----
{WD.G.mode='tdm';WD.G.mapPick='';const seen={};
  for(let i=0;i<60;i++){WD.G.rndMap=null;WD.G.lastMap=Object.keys(seen)[i%Math.max(1,Object.keys(seen).length)]||'';const id=WD.hostMapNext(true);seen[id]=(seen[id]||0)+1;}
  ok('randomPool',Object.keys(seen).length>=5,{seen});
  WD.G.mode='ffa';WD.G.mapPick='hall-arena';WD.hostStart();await waitMap();
  const sp=WD.spawnPts();ok('ffaSpawns',sp.length>=6,{n:sp.length,map:WD.MAPID});
  await endNow();
}
// ---- P0-7: drain doesn't give Frost an enhance • profile mode stats • overkill ----
{WD.G.mode='tdm';WD.hostStart();await waitMap();
  const f=WD.plist().find(p=>p.pathIdx===1&&p!==me)||me;f.pathIdx=1;f.shieldE=100;f.frEnh=0;f.fgReady=0;WD.frostGuardGain(f);
  f.shieldE=Math.min(f.shieldE,100*(1-0.6));WD.frostGuardSync(f);WD.frostGuardGain(f);
  ok('drainNoEnhance',!f.frEnh,{frEnh:f.frEnh});
  const t=WD.plist().find(p=>p.team!==me.team);t.hp=30;const d0=me.dmgDealt||0;WD.damage(t,100,me.id,'proj');
  ok('noOverkillInDealt',Math.round((me.dmgDealt||0)-d0)===30,{dealt:(me.dmgDealt||0)-d0});
  const m0=(WD.PROG.modes||{}).tdm|0;WD.progAward({mode:'tdm',win:[],rows:[{id:WD.NET.myId,k:1,d:0,as:0,dmg:10}]});
  ok('profileModes',((WD.PROG.modes||{}).tdm|0)===m0+1,{before:m0,after:(WD.PROG.modes||{}).tdm|0});
  await endNow();
}
R.errors=HL.errs.slice(0,5);R.allOk=Object.values(R).every(v=>!v||v.ok!==false);
return R;
