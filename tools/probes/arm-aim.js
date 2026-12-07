// Arm-vs-aim audit: per class, BA burst + every kit skill. For each cast, over the cast window find the frame where the
// pointing arm (upper_arm → hand, more horizontal arm wins) is closest to the aim yaw. Reports best + at projectile spawn.
//   node tools/headless.js --game --url "index.html?nosw&cls=pyro" --js tools/probes/arm-aim.js --timeout 600 --quiet
const q=new URLSearchParams(location.search),id=q.get('cls')||'pyro',path=WD.PATHS.findIndex(p=>p.id===id);
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const p=HL.me(),T=WD.THREE,a=new T.Vector3(),b=new T.Vector3();HL.step(20);HL.aim(0.3,-0.02);HL.step(20);
const W=(x)=>x;const wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
const arm=s=>{const m=HL.o().fileModel,u=m.getObjectByName('upper_arm_'+s),h=m.getObjectByName('hand_'+s);u.getWorldPosition(a);h.getWorldPosition(b);
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dy,dz)||1,hz=Math.hypot(dx,dz)/L;return {yaw:Math.round(Math.abs(wrap(Math.atan2(dz,dx)-p.ang))*57.3),hz:+hz.toFixed(2),pitch:Math.round(Math.atan2(dy,Math.hypot(dx,dz))*57.3)};};
const pjN=()=>(WD.G.proj||[]).length;
const res={};
const watch=(name,frames,fn)=>{let best=null,atSpawn=null,n0=pjN();const tl=[];
  for(let i=0;i<frames;i++){if(fn)fn(i);HL.step(1);
    const R=arm('R'),L=arm('L');for(const [s,A] of [['R',R],['L',L]]){if(A.hz>0.55&&(!best||A.yaw<best.yaw))best={s,i,...A};}
    if(i%6===0)tl.push(R.hz>0.55?R.yaw:'-');
    const n=pjN();if(n>n0&&!atSpawn){const A=R.hz>=L.hz?R:L;atSpawn={i,s:R.hz>=L.hz?'R':'L',...A};}n0=n;}
  res[name]={best,atSpawn,tlR:tl.join(' ')};};
watch('BA',50,i=>HL.input({fire:i<20}));HL.input({fire:false});HL.step(30);
const SL=WD.SPELL_LIST?WD.SPELL_LIST.filter(x=>x.path===p.pathIdx&&!x.ult&&!x.retired).map(x=>x.id):p.kitIds.slice();
const k0=p.kitIds[0];
for(const sid of SL){p.kitIds[0]=sid;p.cd.q=0;if(p.mana!==undefined)p.mana=999;
  watch(sid,70,i=>{if(i===0){try{WD.castSlot(p,0);}catch(e){}}});HL.step(70);}
p.kitIds[0]=k0;
return {id,res:JSON.stringify(res)};
