// Nature Leafveil numbers: speed x1.8, immunity, no damage dealt, marks on pass + on end, no skills/shots.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/leafveil-test.js --timeout 600 --quiet
const P=WD.PATHS.findIndex(x=>x.id==='nature');await HL.solo({kit:String(P),mode:'train'});HL.step(30);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),I=WD.INPUT,out={};
HL.aim(0,0);HL.step(20);
for(const e of WD.G.en||[]){e.x=-9999;e.y=-9999;}
const c=Math.cos(me.ang),s=Math.sin(me.ang);
me.x=700;me.y=500;me.ang=0;HL.step(5);
const run=n=>{const x0=me.x,y0=me.y;for(let i=0;i<n;i++){I.u=1;HL.step(1);}I.u=0;return Math.hypot(me.x-x0,me.y-y0)/(n/60);};
HL.aim(0,0);me.x=300;me.y=500;HL.step(10);
out.walkSpeed=run(40);HL.step(30);
const foes=[];for(const [f,sd] of [[200,0],[420,12],[640,-12]]){const e=WD.spawnBot(0,0,me.x+f,me.y+sd);if(e.ai)e.ai.still=1;e.inv=0;e.ai.team=e.team=me.team+1;e.hp=e.maxHp=500;e.fx=e.x;e.fy=e.y;foes.push(e);}
HL.step(10);
const sl=(me.kitIds||[]).indexOf('leafveil');out.slot=sl;me.cd.q=me.cd.e=me.cd.r=me.cd.f=0;
me.x=300;me.y=500;HL.step(5);
out.castOk=WD.castSlot(me,sl)!==false;
out.nkLV0=me.nkLV;
const minD=[];const hp0=me.hp;const trace=[];
const x0=me.x;let t=0;
for(let i=0;i<250&&me.nkLV>0;i++){I.u=1;HL.step(1);t+=1/60;if(i===60){out.skillWhileVeiled=WD.castSlot(me,0);}
  foes.forEach((f,k)=>{f.x=f.fx;f.y=f.fy;minD[k]=Math.min(minD[k]??1e9,Math.hypot(f.x-me.x,f.y-me.y));});
  if(i%20===0)trace.push([+t.toFixed(2),Math.round(me.x),foes.map(f=>f.nkMk?f.nkMk.n:0).join('')]);}
out.speedVeil=(me.x-x0)/t;out.ratio=out.speedVeil/out.walkSpeed;out.dur=t;
out.marksAtEndBefore=foes.map(f=>f.nkMk?f.nkMk.n:0);
I.u=0;HL.step(3);
out.marksAfterEnd=foes.map(f=>f.nkMk?f.nkMk.n:0);
out.foePos=foes.map(f=>[Math.round(f.x),Math.round(f.y),f.r,f.team,f.alive,f.downed,f.gh,f.z]);out.me=[me.team,me.pathIdx];out.hitSize=me.nkLVhit&&me.nkLVhit.size;out.minD=minD;
out.hpSame=me.hp===hp0;out.nkLVafter=me.nkLV;
out.foeHp=foes.map(f=>f.hp);
out.trace=trace;
out.errs=HL.errs.slice(0,5);
return out;
