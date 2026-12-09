// Film Rock Spikes (5 spikes): game camera + wide side camera. Frames rsp5_<cam>_NNNN, 2 sim ticks each (encode at 30 fps = real speed).
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/earth-rsp5-film.js --timeout 900 --quiet
const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),images={},slot=id=>me.kitIds.indexOf(id);
HL.aim(0,-0.02);HL.step(10);
const foe=WD.spawnBot(0,0,me.x+400,me.y);if(foe.ai)foe.ai.still=1;foe.inv=0;HL.step(10);
const aimFoe=()=>HL.aim(Math.atan2(foe.y-me.y,foe.x-me.x),-0.02);
const CAMS={game:null,wide:{dist:18,h:5,look:[0,1.5,9]}};
for(const cam in CAMS){
  foe.x=me.x+400;foe.y=me.y;foe.hp=foe.maxHp=1000;for(const k in me.cd)me.cd[k]=0;aimFoe();HL.step(20);
  HL.cam(CAMS[cam]?'side':null,CAMS[cam]||{});
  for(let i=0;i<125;i++){if(i===3)WD.castSlot(me,slot('rockspikes'));aimFoe();
    if(i>3&&(i-18)%14===0&&i<18+14*5)WD.castSlot(me,slot('rockspikes'));
    HL.step(2);if(foe.hp<500)foe.hp=1000;images['rsp5_'+cam+'_'+String(i).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);}
  HL.step(60);
}
return {images};
