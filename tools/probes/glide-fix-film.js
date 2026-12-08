// Film the 2026-12-08 fixes: Fire Dash (side + behind), Permafrost slide stance, Frost Lunge blink, Frostforge wave. ?seg=fire|frost
//   node tools/headless.js --game --url "index.html?nosw&seg=fire" --js tools/probes/glide-fix-film.js --timeout 480 --quiet
const seg=new URLSearchParams(location.search).get('seg')||'fire';   // fire | frost | forge | dj | srun | ride
const KIT={fire:'0',dj:'0',srun:'2',ride:String(WD.PATHS.findIndex(q=>q.id==='earth'))}[seg]||'1';
await HL.solo({kit:KIT,mode:'train'});   // seg=forge films only the Frostforge wavesHL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},slot=id=>me.kitIds.indexOf(id);
const ONLY=(new URLSearchParams(location.search).get('only')||'').split(',').filter(Boolean);   // only=perma_up,perma_top: film just these
const film=(name,N,cam,fn)=>{if(ONLY.length&&!ONLY.includes(name))return;HL.cam(cam==='game'?null:cam,cam==='side'?{dist:4.2,h:1.1}:{});for(let i=0;i<N;i++){fn&&fn(i);HL.step(2);images['gx_'+name+'_'+String(i).padStart(4,'0')]=HL.snap(560).toDataURL('image/jpeg',0.85);}};
const cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
const X0=me.x,Y0=me.y,A0=me.ang+Math.PI,home=()=>{me.x=X0;me.y=Y0;me.z=0;};
if(seg==='forge'){const fp=new URLSearchParams(location.search).get('part')||'all';home();HL.aim(A0,0.05);HL.step(10);cdz();
  film('forge_buff',30,'q34',i=>{if(i===2)WD.castSlot(me,slot('frostforge'));});
  if(fp!=='far'){film('forge_game',45,'game',i=>{I.fire=i%10<1?1:0;});I.fire=0;HL.step(30);
  film('forge_side',45,'side',i=>{I.fire=i%10<1?1:0;});I.fire=0;}HL.step(30);home();HL.aim(A0,0.05);HL.step(5);
  if(fp!=='near'){const c=Math.cos(A0),s=Math.sin(A0);film('forge_wside',50,null,i=>{if(i===0)WD.camHook=cam=>{const fx=WD.tx(X0+c*200),fz=WD.tz(Y0+s*200);cam.position.set(fx-s*9,2.2,fz+c*9);cam.lookAt(fx,1.2,fz);};I.fire=i%12<1?1:0;});I.fire=0;HL.step(20);home();HL.aim(A0,0.05);HL.step(5);}
  if(fp!=='near'){const c=Math.cos(A0),s=Math.sin(A0);film('forge_far',60,null,i=>{if(i===0)WD.camHook=cam=>{const fx=WD.tx(X0+c*380),fz=WD.tz(Y0+s*380);cam.position.set(fx-s*30,7,fz+c*30);cam.lookAt(fx,1,fz);};I.fire=i%12<1?1:0;});I.fire=0;}}
else if(seg==='fire'){home();HL.aim(A0,0.05);HL.step(20);
  film('fire_side',30,'side',i=>{if(i===2)WD.castSlot(me,slot('firedash'));if(i===29)WD.castSlot(me,slot('firedash'));});
  HL.step(30);home();HL.aim(A0+0.6,0.05);HL.step(20);cdz();
  film('fire_game',30,'game',i=>{if(i===2)WD.castSlot(me,slot('firedash'));if(i===29)WD.castSlot(me,slot('firedash'));});}
else if(seg==='frost'){home();HL.aim(A0,-0.3);HL.step(20);cdz();
  const part=new URLSearchParams(location.search).get('part')||'all';
  if(part!=='lunge'){film('perma_side',36,'side',i=>{if(i===2)WD.castSlot(me,slot('permafrost'));});
  HL.step(300);home();HL.aim(A0,-0.1);HL.step(10);cdz();
  film('perma_up',50,'side',i=>{if(i===2)WD.castSlot(me,slot('permafrost'));if(i===4)HL.aim(A0,0.5);if(i===28)HL.aim(A0,-0.4);});
  HL.step(200);home();HL.aim(A0,-0.1);HL.step(10);cdz();
  film('perma_turn',50,'game',i=>{if(i===2)WD.castSlot(me,slot('permafrost'));if(i>10&&i<40)HL.aim(A0+(i-10)*0.05,i<25?-0.1:0.15);});
  HL.step(200);home();HL.aim(A0,-0.1);HL.step(10);cdz();
  {const c=Math.cos(A0),s=Math.sin(A0);film('perma_top',45,null,i=>{if(i===0)WD.camHook=cam=>{const fx=WD.tx(X0+c*250),fz=WD.tz(Y0+s*250);cam.position.set(fx-s*0.1,22,fz+0.1);cam.lookAt(fx,0,fz);};if(i===2)WD.castSlot(me,slot('permafrost'));if(i>10&&i<40)HL.aim(A0+(i-10)*0.06,0);});}}
  if(part!=='perma'){HL.step(300);home();HL.step(10);cdz();
  const foe=WD.spawnBot(0,0,me.x+Math.cos(A0)*340,me.y+Math.sin(A0)*340);if(foe.ai)foe.ai.still=1;foe.inv=0;HL.step(10);foe.hp=foe.maxHp=1000;
  HL.aim(A0,0.05);HL.step(10);
  film('lunge_side',55,'side',i=>{if(i===2)WD.castSlot(me,slot('frostlunge'));});
  cdz();home();HL.aim(A0,0.05);HL.step(10);
  film('lunge_game',55,'game',i=>{if(i===2)WD.castSlot(me,slot('frostlunge'));});
  cdz();home();HL.aim(A0,0.05);HL.step(10);
  {const c=Math.cos(A0),s=Math.sin(A0);film('lunge_end',55,null,i=>{if(i===0)WD.camHook=cam=>{const fx=WD.tx(X0+c*260),fz=WD.tz(Y0+s*200);cam.position.set(fx-s*16,6,fz+c*16);cam.lookAt(fx,1,fz);};if(i===2)WD.castSlot(me,slot('frostlunge'));});}
  cdz();home();HL.aim(A0,0.05);HL.step(10);
  {const c=Math.cos(A0),s=Math.sin(A0);film('lunge_slash',30,null,i=>{if(i===0)WD.camHook=cam=>{const fx=WD.tx(X0+c*320),fz=WD.tz(Y0+s*320);cam.position.set(fx-s*6+c*1.5,1.8,fz+c*6+s*1.5);cam.lookAt(fx,1.1,fz);};if(i===2)WD.castSlot(me,slot('frostlunge'));});}
  }}
if(seg==='dj'){home();HL.aim(A0,0.05);HL.step(20);
  const jp=()=>{I.c.jp=(I.c.jp|0)+1;};
  for(const cam of ['side','game']){home();HL.step(10);HL.input({u:true});
    film('dj_'+cam,40,cam,i=>{if(i===2)jp();if(i===11){jp();HL.input({u:false,l:true});}});HL.input({l:false,u:false});HL.step(40);}}
if(seg==='srun'){home();HL.aim(A0,0.02);HL.step(20);
  for(const cam of ['side','game']){home();me.soAura=null;cdz();HL.step(20);
    film('srun_'+cam,40,cam,i=>{if(i===2){WD.castSlot(me,slot('stormaura'));I.u=1;}});I.u=0;HL.step(80);}}
if(seg==='ride'){home();HL.aim(A0,-0.02);HL.step(20);
  for(const cam of ['side','game']){home();cdz();HL.step(10);
    film('ride_'+cam,50,cam,i=>{if(i===2)WD.castSlot(me,slot('rockride'));if(i>20&&i<35)HL.aim(me.ang+0.05,-0.02);});HL.step(60);}}
return {images};
