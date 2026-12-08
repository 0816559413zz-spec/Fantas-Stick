// Glacier Wall: test (hits, push in/out, posts) + film (?film=1: game cam, then top-down, then low view • ?film=2: side view of the slash -> gx_wall_s*)
const FILM=new URLSearchParams(location.search).get('film');
await HL.solo({kit:'1',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),slot=id=>me.kitIds.indexOf(id),A0=me.ang+Math.PI,R={kit:me.kitIds.join(',')},images={};
for(const k in me.cd)me.cd[k]=0;HL.aim(A0,0.05);HL.step(10);
const a=me.ang,V=WD.SPELLS.glacierwall.v,X0=me.x,Y0=me.y,rw=ph=>V.rF-(V.rF-V.r0)*ph/V.a0,at=(ph,d)=>[X0+Math.cos(a+ph)*d,Y0+Math.sin(a+ph)*d];
const fin=WD.spawnBot(0,0,...at(0.3,rw(0.3)-35)),fout=WD.spawnBot(0,0,...at(-0.3,rw(-0.3)+35));
for(const f of [fin,fout]){if(f.ai)f.ai.still=1;f.inv=0;f.hp=f.maxHp=500;}HL.step(4);
[fin.x,fin.y]=at(0.3,rw(0.3)-35);[fout.x,fout.y]=at(-0.3,rw(-0.3)+35);
const d0=[fin,fout].map(f=>Math.hypot(f.x-X0,f.y-Y0));
if(FILM==='1')HL.cam(null,{});
const shot=n=>{images['gx_wall_'+n]=HL.snap(560).toDataURL('image/jpeg',0.85);};
const c=Math.cos(a),s=Math.sin(a),C=[X0+c*100,Y0+s*100];
if(FILM!=='2')WD.castSlot(me,slot('glacierwall'));
for(let i=0;i<(FILM==='1'?95:FILM?0:20);i++){HL.step(FILM&&i<40?1:2);if(FILM){
  if(i===55)WD.camHook=cam=>{cam.position.set(WD.tx(C[0])-c*3,26,WD.tz(C[1])-s*3);cam.lookAt(WD.tx(C[0]),0,WD.tz(C[1]));};
  if(i===72){const P=[X0-c*60+s*120,Y0-s*60-c*120];WD.camHook=cam=>{cam.position.set(WD.tx(P[0]),2.2,WD.tz(P[1]));cam.lookAt(WD.tx(C[0]+c*60),2.5,WD.tz(C[1]+s*60));};}
  shot(String(i).padStart(4,'0'));}}
if(FILM==='2'){WD.camHook=null;for(const k in me.cd)me.cd[k]=0;me.x=X0;me.y=Y0;HL.aim(A0,0.05);HL.step(6);HL.cam('side',{dist:5.5,h:1.2});WD.castSlot(me,slot('glacierwall'));
  for(let i=0;i<45;i++){HL.step(1);shot('s'+String(i).padStart(4,'0'));}}
if(FILM)return {images};
const W=WD.G.walls.filter(w=>w.fw);R.posts=W.length;R.maxH=Math.max(...W.map(w=>w.fh)).toFixed(1);R.hp=[fin.hp,fout.hp];R.dist0=d0.map(Math.round);R.dist1=[fin,fout].map(f=>Math.round(Math.hypot(f.x-X0,f.y-Y0)));
R.first=Math.round(Math.hypot(W[0].x-X0,W[0].y-Y0));R.last=Math.round(Math.hypot(W[W.length-1].x-X0,W[W.length-1].y-Y0));
return FILM?{images}:R;
