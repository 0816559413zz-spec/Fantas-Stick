// Permafrost + Fire Dash flight frames, game camera + side (robe check)
const K=globalThis.PS_KIT||'1';
await HL.solo({kit:'1',mode:'train'});for(let k=0;k<5&&WD.screen!=='game';k++){WD.hostStart();HL.step(30);await HL.sleep(500);}for(let i=0;i<600&&WD.G.ph!=='play';i++)HL.step(1);HL.step(30);
for(let i=0;i<60&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(1000);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),images={};HL.aim(me.ang+Math.PI,0.05);HL.step(10);HL.aim(me.ang,-0.3);HL.step(10);
WD.castSlot(me,me.kitIds.indexOf('permafrost'));HL.cam(null);
for(let i=0;i<5;i++){HL.step(8);images['ps_g'+i]=HL.snap(400).toDataURL('image/jpeg',0.8);}
for(const k in me.cd)me.cd[k]=0;HL.step(300);for(const k in me.cd)me.cd[k]=0;HL.aim(me.ang,-0.3);HL.step(5);
WD.castSlot(me,me.kitIds.indexOf('permafrost'));HL.cam('side',{dist:3.6,h:1.1});
for(let i=0;i<4;i++){HL.step(10);images['ps_s'+i]=HL.snap(400).toDataURL('image/jpeg',0.8);}
return {images};
