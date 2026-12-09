// Film Earth kit v3: Boulder Shove (side / 3-4 front / game), Stone Barrage buff, reload, Terra Isle. Frames ek3_<seg>_NNNN, 2 ticks each (30 fps = real speed).
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/earth-kit3-film.js --timeout 900 --quiet   (window.__seg='shove_side' etc. for one)
const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},slot=id=>me.kitIds.indexOf(id),SEG=window.__seg;
const foe=WD.spawnBot(0,0,me.x+400,me.y);if(foe.ai)foe.ai.still=1;foe.inv=0;HL.step(10);
const aimFoe=()=>HL.aim(Math.atan2(foe.y-me.y,foe.x-me.x),-0.035);
const reset=()=>{for(const k in me.cd)me.cd[k]=0;me.erk=9;me.erRl=0;me.erRlAt=0;me.erRlEnd=0;foe.hp=foe.maxHp=5000;foe.x=me.x+400;foe.y=me.y;foe.vx=foe.vy=0;I.fire=0;aimFoe();HL.step(40);};
const CAM={side:['side',{dist:4.6,h:1.3,look:[0,1.2,0.6]}],q34:['q34',{dist:4.2,h:0.9,look:[0,1.3,0.3]}],game:[null,{}],wide:['side',{dist:14,h:3.5,look:[0,1.2,7]}]};
const film=(seg,N,cam,fn)=>{if(SEG&&SEG!==seg)return;reset();HL.cam(...CAM[cam]);for(let i=0;i<N;i++){aimFoe();fn&&fn(i);HL.step(2);images['ek3_'+seg+'_'+String(i).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);}HL.cam(null);I.fire=0;HL.step(30);};
for(const c of ['side','q34','game','wide'])film('shove_'+c,c==='wide'?55:42,c,i=>{if(i===3)WD.castSlot(me,slot('bouldershove'));});
film('buff_game',110,'game',i=>{if(i===3)WD.castSlot(me,slot('stonebarrage'));I.fire=i>=14?1:0;});
film('buff_side',60,'side',i=>{if(i===3)WD.castSlot(me,slot('stonebarrage'));I.fire=i>=24?1:0;});
film('reload_side',175,'side',i=>{if(i===2){me.erk=1;}I.fire=i>=2&&i<6?1:0;});
film('isle_game',75,'game',i=>{if(i===3)WD.castSlot(me,slot('terraisle'));});
return {images};
