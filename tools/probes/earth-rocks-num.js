// Earth LMB / RMB / Stone Barrage numbers: speed, range, release timing, spread (aim point 400 px ahead).
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/earth-rocks-num.js --timeout 600 --quiet
const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const p=HL.me(),I=WD.INPUT,G=WD.G,out={};
HL.step(20);HL.aim(0,-0.02);HL.step(10);
const track=new Map(),t0={v:0};let T=0;
const step=()=>{HL.step(1);T+=1/60;for(const q of G.proj){if(q.type!=='erock')continue;let r=track.get(q.id);if(!r){r={id:q.id,born:T,x0:q.x,y0:q.y,spd:Math.hypot(q.vx,q.vy),bar:q.bar?1:0,ang0:Math.atan2(q.vy,q.vx),life0:q.life,vh:q.vh};track.set(q.id,r);}r.x=q.x;r.y=q.y;r.last=T;}};
const run=n=>{for(let i=0;i<n;i++)step();};
const rep=(name,from)=>{const L=[...track.values()].filter(r=>r.id>from);const ds=L.map(r=>Math.hypot(r.x-r.x0,r.y-r.y0));
  const ang=L.map(r=>r.ang0);
  out[name]={n:L.length,spd:L[0]&&Math.round(L[0].spd),range:ds.map(d=>Math.round(d)),rel:L.map(r=>+(r.born-t0.v).toFixed(2)),angDeg:ang.map(a=>+(a*180/Math.PI).toFixed(2)),spreadDeg:+((Math.max(...ang)-Math.min(...ang))*180/Math.PI).toFixed(2),endY:L.map(r=>Math.round(r.y)),endX:L.map(r=>Math.round(r.x))};};
const aimAt=()=>{p.ang=0;I.ax=p.x+400;I.ay=p.y;I.ah=0.2;};
const cdz=()=>{for(const k in p.cd)p.cd[k]=0;p.erk=9;p.erRl=0;p.erRlAt=0;};
aimAt();
cdz();let from=G.pid;t0.v=T;I.fire=1;run(2);I.fire=0;run(60);rep('LMB',from);
cdz();HL.step(30);aimAt();from=G.pid;t0.v=T;I.sh=1;run(2);I.sh=0;run(90);rep('RMB',from);out.RMBcd=+(p.erRc-G.time).toFixed(2);
cdz();HL.step(30);aimAt();const fires=[];from=G.pid;t0.v=T;
for(let i=0;i<150;i++){I.sh=1;step();if(G.pid!==from){fires.push(+(T-t0.v).toFixed(2));from=G.pid;}}I.sh=0;out.RMBheld=fires.join(',');
cdz();HL.step(60);aimAt();from=G.pid;t0.v=T;const slot=p.kitIds.indexOf('stonebarrage');out.slot=slot;WD.castSlot(p,slot);run(90);rep('BARRAGE',from);
out.erkAfter=p.erk;out.errs=HL.errs;
return out;
