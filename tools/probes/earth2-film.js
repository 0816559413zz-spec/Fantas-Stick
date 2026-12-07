// Film Rock Ride + Rock Spikes (Earth). Frames e2_<seg>_NNNN (2 sim ticks each; encode at 15 fps = half speed).
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/earth2-film.js --timeout 900 --quiet
const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),images={},slot=id=>me.kitIds.indexOf(id);
const film=(seg,N,cam,fn)=>{HL.cam(cam==='game'?null:cam,cam==='side'?{dist:4.2,h:1.2,look:[0,1,0.4]}:cam==='back'?{dist:5,h:1.8,look:[0,1,1]}:{});for(let i=0;i<N;i++){fn&&fn(i);HL.step(2);images['e2_'+seg+'_'+String(i).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);}};
const cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
HL.aim(0,-0.02);HL.step(10);
const SEG=(window.__seg||'all');
const foe=WD.spawnBot(0,0,me.x+Math.cos(me.ang)*420,me.y+Math.sin(me.ang)*420);if(foe.ai)foe.ai.still=1;foe.inv=0;HL.step(10);foe.hp=foe.maxHp=1000;
const aimFoe=()=>HL.aim(Math.atan2(foe.y-me.y,foe.x-me.x),-0.02);
for(const cam of ['game','side']){
  foe.x=me.x;foe.y=me.y+1100;cdz();HL.aim(0,-0.02);HL.step(10);
  film('ride_'+cam,70,cam,i=>{if(i===4)WD.castSlot(me,slot('rockride'));if(i>26&&i<42)HL.aim(me.ang+0.05,-0.02);if(i>=42&&i<56)HL.aim(me.ang-0.05,-0.02);if(i===56)WD.castSlot(me,slot('rockride'));});
  cdz();me.rrG=4;HL.step(30);
}
for(const cam of ['game','side']){
  foe.x=me.x+Math.cos(me.ang)*420;foe.y=me.y+Math.sin(me.ang)*420;cdz();foe.hp=1000;aimFoe();HL.step(10);
  film('spk_'+cam,70,cam,i=>{if(i===3)WD.castSlot(me,slot('rockspikes'));if(i>3)aimFoe();if(i===30)WD.castSlot(me,slot('rockspikes'));});
  images['hp_'+cam]=null;delete images['hp_'+cam];
  me.cd.e=0;HL.step(30);
}
return {images,foeHp:foe.hp};
