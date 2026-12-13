// Freeze hunt (user 2026-12-13: "the game sometimes freezes for a moment, long-standing"): a real TDM match, rendered with HL.step.
// Our player is Frost and plays (moves to the nearest foe, BA, casts every skill when ready); 11 bots Frost/Storm/Earth.
// Every frame over SLOW ms is logged with what changed in that frame: new shader programs, geometries, textures,
// JS heap drop (= garbage collection ran), and the WD.PROF sections that took the time.
//   node tools/headless.js --game --url "index.html?nosw&map=hall-arena&secs=90" --js tools/probes/freeze-hunt.js --w 1280 --h 720 --timeout 900 --quiet
const q=new URLSearchParams(location.search),MAP=q.get('map')||'hall-arena',SECS=+(q.get('secs')||90),SLOW=+(q.get('slow')||40),dt=1/60;
const I=WD.INPUT,ids=['frost','storm','earth'].map(id=>WD.PATHS.findIndex(p=>p.id===id));
await HL.solo({kit:String(ids[0])});
WD.hostToLobby();WD.G.mode='tdm';WD.G.mapPick=MAP;
for(let i=0;i<200&&WD.hostMapNext(true)!==MAP;i++){HL.step(1);await HL.sleep(50);}
for(let i=0;i<11;i++)WD.lobbyBotAdd(ids[i%3],2,1);
WD.broadcastLobby();WD.hostStart();
for(let i=0;i<600;i++){HL.step(1);if(i%30===0)await HL.sleep(0);if(i>90&&WD.MAPID===MAP&&!WD.warm.q.length&&!WD.warm.busy)break;}
for(let i=0;i<120;i++)HL.step(1);
const gl=WD.gl,info=gl.info,mem=()=>performance.memory?performance.memory.usedJSHeapSize:0;
WD.PROF.on=true;
const slow=[],all=[],seen=new Set(WD.gl.info.programs),ck={},diffs=[];for(const pg of WD.gl.info.programs)if(pg.name)ck[pg.name]=String(pg.cacheKey);let me=HL.me(),prog=info.programs.length,geo=info.memory.geometries,tex=info.memory.textures,heap=mem(),gcN=0,gcMs=[];
const N=SECS*60;
for(let f=0;f<N;f++){
  me=HL.me();
  if(me&&me.alive){   // play: walk at the nearest foe, swing, cast whatever is ready
    let best=null,bd=1e9;for(const b of WD.plist())if(b.alive&&b.team!==me.team){const d=Math.hypot(b.x-me.x,b.y-me.y);if(d<bd){bd=d;best=b;}}
    if(best){const a=Math.atan2(best.y-me.y,best.x-me.x);HL.aim(a,-0.02);I.u=bd>120?1:0;I.fire=bd<260&&f%10<3?1:0;
      if(f%45===0)for(let i=0;i<4;i++)if(!(me.cd['qerf'[i]]>0)&&bd<400){WD.castSlot(me,i);break;}}
  }else{I.u=0;I.fire=0;}
  const p0={...WD.PROF.t};
  const t0=performance.now();HL.step(1,dt);const ms=performance.now()-t0;all.push(ms);
  const p2=info.programs.length,g2=info.memory.geometries,t2=info.memory.textures,h2=mem();
  const gc=h2<heap-4e6;if(gc){gcN++;gcMs.push(+ms.toFixed(1));}
  let names;if(p2>prog){names={};for(const pg of info.programs)if(!seen.has(pg)){seen.add(pg);if(pg.name&&ck[pg.name]&&diffs.length<6){const a=ck[pg.name].split(','),b=String(pg.cacheKey).split(','),d=[];for(let i=0;i<Math.max(a.length,b.length);i++)if(a[i]!==b[i])d.push(i+':'+a[i]+'>'+b[i]);diffs.push({t:+(f/60).toFixed(1),name:pg.name,d:d.slice(0,12)});}if(pg.name)ck[pg.name]=String(pg.cacheKey);const n=(pg.name||'?')+'|'+String(pg.cacheKey||'').split(',').slice(0,3).join(',').slice(0,60);names[n]=(names[n]||0)+1;}}
  if(ms>SLOW){const sec={};for(const k in WD.PROF.t){const d=WD.PROF.t[k]-(p0[k]||0);if(d>3)sec[k]=+d.toFixed(1);}
    slow.push({f,t:+(f/60).toFixed(1),ms:+ms.toFixed(1),newProg:p2-prog,geo:g2-geo,tex:t2-tex,gc,heapMB:+((h2-heap)/1e6).toFixed(1),sec,alive:me?me.alive:null,ph:WD.G.ph,scr:WD.screen,names});}
  prog=p2;geo=g2;tex=t2;heap=h2;
  if(f%60===0)await HL.sleep(0);
}
I.u=0;I.fire=0;WD.PROF.on=false;
all.sort((a,b)=>a-b);const pc=k=>+all[Math.min(all.length-1,Math.floor(all.length*k))].toFixed(1);
return {map:WD.MAPID,secs:SECS,frames:all.length,p50:pc(0.5),p95:pc(0.95),p99:pc(0.99),max:+all[all.length-1].toFixed(1),
  slowN:slow.length,slow:slow.filter(r=>r.ms>100||r.newProg>0).sort((a,b)=>b.ms-a.ms).slice(0,25),diffs,gcN,gcMs:gcMs.slice(0,30),programs:info.programs.length,errors:HL.errs.slice(0,5)};
