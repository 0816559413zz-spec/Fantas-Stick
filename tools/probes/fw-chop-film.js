// Beat-3 chop, every frame, close side camera. Frames ch_<seg>_NNNN
for(let t=0;;t++){try{await HL.solo({kit:'1',mode:'train'});break;}catch(e){if(t>20)throw e;await HL.sleep(1000);}}HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),o=HL.o(),I=WD.INPUT,images={},R={},slot=id=>me.kitIds.indexOf(id);
HL.aim(me.ang,0.1);HL.step(10);
const shoot=seg=>{for(let n=0;n<3;n++){I.fire=1;HL.step(1);I.fire=0;for(let k=0;k<(n===2?36:30);k++){HL.step(1);if(n===2)images['ch_'+seg+'_'+String(k).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);}}HL.step(60);};
HL.cam('side',{dist:7,h:1.6});HL.step(5);shoot('sw');
for(const k in me.cd)me.cd[k]=0;WD.castSlot(me,slot('frostforge'));HL.step(40);shoot('ff');
return {images};
