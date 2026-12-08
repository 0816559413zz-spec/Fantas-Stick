// Glacier Wall: test (hits, push in/out, posts) + film (?film=1)
const FILM=new URLSearchParams(location.search).get('film');
await HL.solo({kit:'1',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),slot=id=>me.kitIds.indexOf(id),A0=me.ang+Math.PI,R={kit:me.kitIds.join(',')},images={};
for(const k in me.cd)me.cd[k]=0;HL.aim(A0,0.05);HL.step(10);
const c=Math.cos(me.ang),s=Math.sin(me.ang);
const fin=WD.spawnBot(0,0,me.x+c*165,me.y+s*165),fout=WD.spawnBot(0,0,me.x+c*225+(-s)*60,me.y+s*225+c*60);
for(const f of [fin,fout]){if(f.ai)f.ai.still=1;f.inv=0;f.hp=f.maxHp=500;}HL.step(4);
fin.x=me.x+c*185;fin.y=me.y+s*185;fout.x=me.x+c*215-s*50;fout.y=me.y+s*215+c*50;
const d0=[fin,fout].map(f=>Math.hypot(f.x-me.x,f.y-me.y));
const X0=me.x,Y0=me.y;
if(FILM)HL.cam(null,{});
const shot=(n,cam)=>{images['gx_wall_'+n]=HL.snap(560).toDataURL('image/jpeg',0.85);};
WD.castSlot(me,slot('glacierwall'));
for(let i=0;i<(FILM?70:20);i++){HL.step(2);if(FILM){if(i===40)WD.camHook=cam=>{const fx=WD.tx(X0+c*120),fz=WD.tz(Y0+s*120);cam.position.set(fx-s*14,7,fz+c*14);cam.lookAt(WD.tx(X0+c*200),1,WD.tz(Y0+s*200));};shot(String(i).padStart(4,'0'));}}
R.posts=WD.G.walls.filter(w=>w.fw).length;R.hp=[fin.hp,fout.hp];R.dist0=d0.map(Math.round);R.dist1=[fin,fout].map(f=>Math.round(Math.hypot(f.x-me.x,f.y-me.y)));
return FILM?{images}:R;
