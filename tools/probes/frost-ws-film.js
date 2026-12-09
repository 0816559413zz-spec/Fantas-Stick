// Frost now (2026-12-09 user: "BA wave and spin not OK yet"): game camera, 30 fps. SEG = 'wave' (Frostforge 3-beat combo) or 'spin' (Frost Lunge into a bot)
//   node tools/headless.js --game --js tools/probes/frost-ws-film.js --timeout 600 --quiet   (copy with SEG='spin' for the other part)
const SEG='wave';
await HL.solo({kit:'1',mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<300&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
if(WD.SHR)WD.SHR.on=false;
const me=HL.me(),I=WD.INPUT,images={},slot=id=>me.kitIds.indexOf(id),cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
HL.step(30);
const c=Math.cos(me.ang),s=Math.sin(me.ang),foe=WD.spawnBot(0,0,me.x+c*(SEG==='spin'?300:260),me.y+s*(SEG==='spin'?300:260));if(foe.ai)foe.ai.still=1;foe.inv=0;HL.step(10);foe.hp=foe.maxHp=5000;
HL.aim(Math.atan2(foe.y-me.y,foe.x-me.x),0.05);HL.step(10);
let n=0;const shot=()=>{images['fws_'+SEG+'_'+String(n++).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.82);};
HL.cam(null,{});cdz();
if(SEG==='wave'){WD.castSlot(me,slot('frostforge'));for(let i=0;i<20;i++){HL.step(2);shot();}
  for(let i=0;i<100;i++){foe.hp=5000;I.fire=1;HL.step(2);shot();}I.fire=0;for(let i=0;i<15;i++){HL.step(2);shot();}}
else{for(let i=0;i<4;i++){HL.step(2);shot();}WD.castSlot(me,slot('frostlunge'));for(let i=0;i<80;i++){foe.hp=5000;HL.step(2);shot();}}
return {frames:n,kit:me.kitIds.join(','),images};
