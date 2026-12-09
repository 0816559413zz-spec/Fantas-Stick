// Frost fixes 2026-12-09: beat-3 chop (sword / Frostforge) + Lunge -> chop after the spin. Frames fz_<seg>_NNNN every frame
for(let t=0;;t++){try{await HL.solo({kit:'1',mode:'train'});break;}catch(e){if(t>20)throw e;await HL.sleep(1000);}}HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},slot=id=>me.kitIds.indexOf(id),cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
HL.aim(me.ang,0.05);HL.step(10);
const snap=(seg,i)=>{images['fz_'+seg+'_'+String(i).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);};
const combo=seg=>{let f=0;for(let n=0;n<3;n++){I.fire=1;HL.step(1);I.fire=0;for(let k=0;k<(n===2?40:28);k++){HL.step(1);snap(seg,f++);}}HL.step(60);};
HL.cam('side',{dist:8,h:1.8});HL.step(5);combo('sword');
HL.cam(null);HL.step(5);combo('swgame');
cdz();WD.castSlot(me,slot('frostforge'));HL.step(50);HL.cam('side',{dist:8,h:1.8});combo('forge');me.ffT=0;HL.step(60);
const c=Math.cos(me.ang),n=Math.sin(me.ang),foe=WD.spawnBot(0,0,me.x+c*250,me.y+n*250);if(foe.ai)foe.ai.still=1;HL.step(100);
cdz();HL.cam('side',{dist:9,h:2});for(let i=0;i<140;i++){if(i===1)WD.castSlot(me,slot('frostlunge'));I.fire=(i>=60&&i<100)?1:0;foe.inv=0;HL.step(1);snap('lunge',i);}I.fire=0;
return {images,errs:HL.errs};
