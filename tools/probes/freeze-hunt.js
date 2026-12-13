// Freeze hunt (user 2026-12-13: "the game sometimes freezes for a moment, long-standing"): a real TDM match, rendered with HL.step.
// Our player is Frost (cls=storm|earth|nature) and plays (moves to the nearest foe, BA, casts every skill when ready); 11 bots Frost/Storm/Earth.
// Every frame over SLOW ms is logged with what changed in that frame: new shader programs, geometries, textures,
// JS heap drop (= garbage collection ran), and the WD.PROF sections that took the time.
//   node tools/headless.js --game --url "index.html?nosw&map=hall-arena&secs=90" --js tools/probes/freeze-hunt.js --w 1280 --h 720 --timeout 900 --quiet
const q=new URLSearchParams(location.search),KILL=+(q.get('kill')||0),MAP=q.get('map')||'hall-arena',SECS=+(q.get('secs')||90),SLOW=+(q.get('slow')||40),dt=1/60;
const I=WD.INPUT,ids=['frost','storm','earth','nature'].map(id=>WD.PATHS.findIndex(p=>p.id===id));
if(WD.PRE)WD.PRE.max=240000;   // headless GL is slow: let the entry preload finish instead of timing out at 45 s (a timeout spills its rest into the match)
const tPre=performance.now();for(let i=0;i<2400&&WD.PRE&&WD.PRE.on&&WD.PRE.st!==2;i++)await HL.sleep(100);   // real game: CLICK TO BEGIN waits for the entry preload (started at page load)
const preMs=Math.round(performance.now()-tPre),preLog=WD.warm.log.slice(-6);
const MY=['frost','storm','earth','nature'].indexOf(q.get('cls')||'frost');await HL.solo({kit:String(ids[MY])});   // cls=frost|storm|earth = the class I play
for(let i=0;i<400&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}   // real game: CLICK TO BEGIN waits for the entry preload; without this its rehearsals spill into the match (probe artifact)
WD.hostToLobby();WD.G.mode='tdm';WD.G.mapPick=MAP;
for(let i=0;i<200&&WD.hostMapNext(true)!==MAP;i++){HL.step(1);await HL.sleep(50);}
const NKU={tr:0,vd:0,lv:0,tl:0,ca:0,hm:0};const NB=q.get('cls')==='nature'?4:3;for(let i=0;i<11;i++)WD.lobbyBotAdd(ids[i%NB],2,1);   // cls=nature: Nature bots join too
WD.broadcastLobby();WD.hostStart();
for(let i=0;i<600;i++){HL.step(1);if(i%30===0)await HL.sleep(0);if(i>90&&WD.MAPID===MAP&&!WD.warm.q.length&&!WD.warm.busy)break;}
for(let i=0;i<120;i++)HL.step(1);
const gl=WD.gl,info=gl.info,mem=()=>performance.memory?performance.memory.usedJSHeapSize:0;
WD.PROF.on=true;globalThis._fhT=0;globalThis._pm=[];   // who regenerates the environment map mid-match (PMREM = every physical material recompiles)
{const PG=WD.THREE.PMREMGenerator.prototype;for(const k of ['fromScene','fromEquirectangular','fromCubemap'])if(PG[k]){const o=PG[k];PG[k]=function(...a){if(globalThis._pm.length<12)globalThis._pm.push({t:+globalThis._fhT.toFixed(1),k,stack:(new Error().stack||'').split('\n').slice(2,9).map(x=>x.trim().slice(0,90))});return o.apply(this,a);};}
 let env=WD.scene.environment;Object.defineProperty(WD.scene,'environment',{get(){return env;},set(v){if(v!==env&&globalThis._pm.length<12)globalThis._pm.push({t:+globalThis._fhT.toFixed(1),k:'scene.environment=',stack:(new Error().stack||'').split('\n').slice(2,8).map(x=>x.trim().slice(0,90))});env=v;},configurable:true});}
const slow=[],all=[],seen=new Set(WD.gl.info.programs),ck={},diffs=[];for(const pg of WD.gl.info.programs)if(pg.name)ck[pg.name]=String(pg.cacheKey);let me=HL.me(),prog=info.programs.length,geo=info.memory.geometries,tex=info.memory.textures,heap=mem(),gcN=0,gcMs=[];
const N=SECS*60;
const wl=[],dead=new Set();let deaths=0;let wn=WD.warm.log.length;
for(let f=0;f<N;f++){globalThis._fhT=f/60;for(const b of WD.plist()){if(!b.alive&&!dead.has(b.id)){dead.add(b.id);deaths++;}else if(b.alive)dead.delete(b.id);}if(WD.warm.log.length>wn){for(const x of WD.warm.log.slice(wn))if(wl.length<40)wl.push((f/60).toFixed(1)+' '+x);wn=WD.warm.log.length;}if(f%600===0&&wl.length<40)wl.push((f/60).toFixed(1)+' q='+WD.warm.q.slice(0,4).join(',')+'('+WD.warm.q.length+') busy='+WD.warm.busy+' ph='+WD.G.ph);
  me=HL.me();
  if(me&&me.alive){   // play: walk at the nearest foe, swing, cast whatever is ready
    let best=null,bd=1e9;for(const b of WD.plist())if(b.alive&&b.team!==me.team){const d=Math.hypot(b.x-me.x,b.y-me.y);if(d<bd){bd=d;best=b;}}
    if(best){const a=Math.atan2(best.y-me.y,best.x-me.x);HL.aim(a,-0.02);I.u=bd>120?1:0;I.fire=bd<260&&f%10<3?1:0;
      if(f%45===0)for(let i=0;i<4;i++)if(!(me.cd['qerf'[i]]>0)&&bd<400){WD.castSlot(me,i);break;}}
  }else{I.u=0;I.fire=0;}
  if(KILL&&f%KILL===KILL-1){const L=WD.plist().filter(b=>b.alive&&b!==me);const v=L[(f/KILL|0)%Math.max(1,L.length)];if(v)try{WD.damage(v,9999,(me&&me.alive?me:L[0]).id,'test');}catch(e){}}   // kill=N: someone dies every N frames (death dissolve, ragdoll, respawn)
  const p0={...WD.PROF.t};
  const t0=performance.now();HL.step(1,dt);const ms=performance.now()-t0;all.push(ms);
  const p2=info.programs.length,g2=info.memory.geometries,t2=info.memory.textures,h2=mem();
  const gc=h2<heap-4e6;if(gc){gcN++;gcMs.push(+ms.toFixed(1));}
  let names;if(p2>prog){if(!globalThis._cl)globalThis._cl=[];names={};for(const pg of info.programs)if(!seen.has(pg)){seen.add(pg);if(pg.name&&ck[pg.name]&&diffs.length<6){const a=ck[pg.name].split(','),b=String(pg.cacheKey).split(','),d=[];for(let i=0;i<Math.max(a.length,b.length);i++)if(a[i]!==b[i])d.push(i+':'+a[i]+'>'+b[i]);diffs.push({t:+(f/60).toFixed(1),name:pg.name,d:d.slice(0,12)});}if(pg.name)ck[pg.name]=String(pg.cacheKey);const n=(pg.name||'?')+'|'+String(pg.cacheKey||'').split(',').slice(0,3).join(',').slice(0,60);names[n]=(names[n]||0)+1;}}
  if(names){const fresh=new Set(info.programs.slice(-(p2-prog))),who=[],P=WD.gl.properties;   // which meshes use the new programs
    for(const sc of [WD.scene,WD.post.fxScene])sc.traverse(o=>{for(const m of [].concat(o.material||[])){const pr=m&&P.get(m);if(!pr)continue;let hit=false;if(pr.currentProgram&&fresh.has(pr.currentProgram))hit=true;if(!hit&&pr.programs)for(const v of pr.programs.values())if(fresh.has(v))hit=true;
      if(hit&&who.length<8){const path=[];let q=o;for(let k=0;k<4&&q;k++,q=q.parent)path.push(q.name||q.type);who.push(path.join('<')+' :: '+m.type+(m.name?'/'+m.name:'')+(m.transparent?' T':'')+(o.isSkinnedMesh?' skin':'')+(o.isInstancedMesh?' inst':'')+(m.clippingPlanes?' clip':'')+' U['+(m.uniforms?Object.keys(m.uniforms).slice(0,5).join(','):'')+'] G='+(o.geometry&&o.geometry.type)+' ud='+Object.keys(o.userData||{}).slice(0,3).join(',')+' vs='+(m.vertexShader?m.vertexShader.replace(/\s+/g,' ').slice(0,80):''));}}});
    globalThis._cl.push({t:+(f/60).toFixed(1),ms:+ms.toFixed(1),n:p2-prog,ph:WD.G.ph,scr:WD.screen,names,who});}
  if(ms>SLOW){const sec={};for(const k in WD.PROF.t){const d=WD.PROF.t[k]-(p0[k]||0);if(d>3)sec[k]=+d.toFixed(1);}
    slow.push({f,t:+(f/60).toFixed(1),ms:+ms.toFixed(1),newProg:p2-prog,geo:g2-geo,tex:t2-tex,gc,heapMB:+((h2-heap)/1e6).toFixed(1),sec,alive:me?me.alive:null,ph:WD.G.ph,scr:WD.screen,names});}
  prog=p2;geo=g2;tex=t2;heap=h2;
  for(const b of WD.plist())if(b.bot&&b.alive){if(b.nkTR>0&&!b._fhTR){NKU.tr++;}b._fhTR=b.nkTR>0;if(b.nkVD>0&&!b._fhVD)NKU.vd++;b._fhVD=b.nkVD>0;if(b.nkLV>0&&!b._fhLV)NKU.lv++;b._fhLV=b.nkLV>0;if(b.nkTL&&!b._fhTL)NKU.tl++;b._fhTL=!!b.nkTL;}   // Nature bots: skill uses
  for(const pr of WD.G.proj)if(!pr._fh){pr._fh=1;if(pr.type==='nkca'){NKU.ca++;if(pr.nkHm)NKU.hm++;}}
  if(f%60===0)await HL.sleep(0);
}
I.u=0;I.fire=0;WD.PROF.on=false;
all.sort((a,b)=>a-b);const pc=k=>+all[Math.min(all.length-1,Math.floor(all.length*k))].toFixed(1);
return {natureBots:NKU,deaths,preMs,preLog,warmLog:wl,preSt:WD.PRE&&WD.PRE.st,map:WD.MAPID,secs:SECS,frames:all.length,p50:pc(0.5),p95:pc(0.95),p99:pc(0.99),max:+all[all.length-1].toFixed(1),
  slowN:slow.length,pmrem:globalThis._pm,compiles:globalThis._cl||[],slow:slow.filter(r=>r.ms>100||r.newProg>0).sort((a,b)=>b.ms-a.ms).slice(0,25),diffs,gcN,gcMs:gcMs.slice(0,30),programs:info.programs.length,errors:HL.errs.slice(0,5)};
