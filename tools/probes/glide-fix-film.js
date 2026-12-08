// Film the 2026-12-08 fixes: Fire Dash (side + behind), Permafrost slide stance, Frost Lunge blink, Frostforge wave. ?seg=fire|frost
//   node tools/headless.js --game --url "index.html?nosw&seg=fire" --js tools/probes/glide-fix-film.js --timeout 480 --quiet
const seg=new URLSearchParams(location.search).get('seg')||'fire';
await HL.solo({kit:seg==='fire'?'0':'1',mode:'train'});   // seg=forge films only the Frostforge wavesHL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},slot=id=>me.kitIds.indexOf(id);
const film=(name,N,cam,fn)=>{HL.cam(cam==='game'?null:cam,cam==='side'?{dist:4.2,h:1.1}:{});for(let i=0;i<N;i++){fn&&fn(i);HL.step(2);images['gx_'+name+'_'+String(i).padStart(4,'0')]=HL.snap(560).toDataURL('image/jpeg',0.85);}};
const cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
const X0=me.x,Y0=me.y,A0=me.ang+Math.PI,home=()=>{me.x=X0;me.y=Y0;me.z=0;};
if(seg==='forge'){home();HL.aim(A0,0.05);HL.step(10);cdz();WD.castSlot(me,slot('frostforge'));HL.step(40);film('forge_game',40,'game',i=>{I.fire=i%10<1?1:0;});I.fire=0;}
else if(seg==='fire'){home();HL.aim(A0,0.05);HL.step(20);
  film('fire_side',30,'side',i=>{if(i===2)WD.castSlot(me,slot('firedash'));if(i===29)WD.castSlot(me,slot('firedash'));});
  HL.step(30);home();HL.aim(A0+0.6,0.05);HL.step(20);cdz();
  film('fire_game',30,'game',i=>{if(i===2)WD.castSlot(me,slot('firedash'));if(i===29)WD.castSlot(me,slot('firedash'));});}
else{home();HL.aim(A0,-0.3);HL.step(20);cdz();
  film('perma_side',36,'side',i=>{if(i===2)WD.castSlot(me,slot('permafrost'));});
  HL.step(300);home();HL.step(10);cdz();
  const foe=WD.spawnBot(0,0,me.x+Math.cos(A0)*500,me.y+Math.sin(A0)*500);if(foe.ai)foe.ai.still=1;foe.inv=0;HL.step(10);foe.hp=foe.maxHp=1000;
  HL.aim(A0,0.05);HL.step(10);
  film('lunge_side',26,'side',i=>{if(i===2)WD.castSlot(me,slot('frostlunge'));});
  cdz();home();HL.aim(A0,0.05);HL.step(10);
  film('lunge_game',26,'game',i=>{if(i===2)WD.castSlot(me,slot('frostlunge'));});
  cdz();home();HL.aim(A0,0.05);HL.step(10);WD.castSlot(me,slot('frostforge'));HL.step(40);
  film('forge_game',40,'game',i=>{I.fire=i%10<1?1:0;});I.fire=0;}
return {images};
