// Glacier Wall: test (hits, push in/out, posts) + film (?film=1: game cam, then top-down, then low view)
const FILM=new URLSearchParams(location.search).get('film');
await HL.solo({kit:'1',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),slot=id=>me.kitIds.indexOf(id),A0=me.ang+Math.PI,R={kit:me.kitIds.join(',')},images={};
for(const k in me.cd)me.cd[k]=0;HL.aim(A0,0.05);HL.step(10);
const c=Math.cos(me.ang),s=Math.sin(me.ang),V=WD.SPELLS.glacierwall.v;
const L=(fw,rt)=>[me.x+c*fw-s*rt,me.y+s*fw+c*rt];   // local forward/right -> world
const CF=V.fwd,RR=Math.hypot(V.side,V.fwd-10),at=(deg,d)=>L(CF+Math.cos(deg*Math.PI/180)*d,Math.sin(deg*Math.PI/180)*d);
const fin=WD.spawnBot(0,0,...at(60,RR-40)),fout=WD.spawnBot(0,0,...at(20,RR+40));
for(const f of [fin,fout]){if(f.ai)f.ai.still=1;f.inv=0;f.hp=f.maxHp=500;}HL.step(4);
[fin.x,fin.y]=at(60,RR-40);[fout.x,fout.y]=at(20,RR+40);
const C=L(CF,0),d0=[fin,fout].map(f=>Math.hypot(f.x-C[0],f.y-C[1]));
const X0=me.x,Y0=me.y;
if(FILM)HL.cam(null,{});
const shot=n=>{images['gx_wall_'+n]=HL.snap(560).toDataURL('image/jpeg',0.85);};
WD.castSlot(me,slot('glacierwall'));
for(let i=0;i<(FILM?90:20);i++){HL.step(2);if(FILM){
  if(i===35)WD.camHook=cam=>{cam.position.set(WD.tx(C[0])-c*4,34,WD.tz(C[1])-s*4);cam.lookAt(WD.tx(C[0]),0,WD.tz(C[1]));};
  if(i===60){const P=L(-120,-140);WD.camHook=cam=>{cam.position.set(WD.tx(P[0]),3,WD.tz(P[1]));cam.lookAt(WD.tx(C[0]),3,WD.tz(C[1]));};}
  shot(String(i).padStart(4,'0'));}}
R.posts=WD.G.walls.filter(w=>w.fw).length;R.maxH=Math.max(...WD.G.walls.filter(w=>w.fw).map(w=>w.fh)).toFixed(1);R.hp=[fin.hp,fout.hp];R.distC0=d0.map(Math.round);R.distC1=[fin,fout].map(f=>Math.round(Math.hypot(f.x-C[0],f.y-C[1])));R.R=Math.round(RR);
return FILM?{images}:R;
