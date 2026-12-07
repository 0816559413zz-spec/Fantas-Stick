// Film Permafrost flight / Frost Lunge / Frostforge waves (Frost kit). Frames gf_<seg>_NNNN. ?seg via HL arg not needed: all segments.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/frost-film.js --timeout 600 --quiet
await HL.solo({kit:'1',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},slot=id=>me.kitIds.indexOf(id);
const film=(seg,N,cam,fn)=>{HL.cam(cam==='game'?null:cam,cam==='side'?{dist:3.6,h:1.1}:{});for(let i=0;i<N;i++){fn&&fn(i);HL.step(2);images['gf_'+seg+'_'+String(i).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);}};
const cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
HL.aim(me.ang+Math.PI,0.05);HL.step(10);
cdz();HL.aim(me.ang,-0.35);HL.step(10);
film('perma_game',60,'game',i=>{if(i===3)WD.castSlot(me,slot('permafrost'));if(i===30)HL.aim(me.ang,0.25);});
HL.step(400);cdz();
film('perma_side',50,'side',i=>{if(i===3){HL.aim(me.ang,-0.3);WD.castSlot(me,slot('permafrost'));}});
HL.step(400);cdz();
const c=Math.cos(me.ang),s=Math.sin(me.ang),foe=WD.spawnBot(0,0,me.x+c*240,me.y+s*240);if(foe.ai)foe.ai.still=1;foe.inv=0;HL.step(10);foe.hp=foe.maxHp=1000;
HL.aim(Math.atan2(foe.y-me.y,foe.x-me.x),0.05);HL.step(10);
film('lunge_side',34,'side',i=>{if(i===3)WD.castSlot(me,slot('frostlunge'));});
cdz();foe.x=me.x+Math.cos(me.ang)*240;foe.y=me.y+Math.sin(me.ang)*240;HL.aim(Math.atan2(foe.y-me.y,foe.x-me.x),0.05);HL.step(10);
film('lunge_game',34,'game',i=>{if(i===3)WD.castSlot(me,slot('frostlunge'));});
cdz();foe.x=me.x+Math.cos(me.ang)*220;foe.y=me.y+Math.sin(me.ang)*220;HL.aim(Math.atan2(foe.y-me.y,foe.x-me.x),0.05);HL.step(10);
WD.castSlot(me,slot('frostforge'));HL.step(40);
film('forge_game',50,'game',i=>{I.fire=i%8<1?1:0;});I.fire=0;
return {images};
