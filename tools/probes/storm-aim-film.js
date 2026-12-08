// film Storm Aim Mode (cast, right click laser)
await HL.solo({kit:'2',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={};me.kitIds[3]='aimmode';for(const k in me.cd)me.cd[k]=0;
HL.aim(me.ang+Math.PI,0.05);HL.step(10);HL.cam(null,{});
for(let i=0;i<40;i++){if(i===3)WD.castSlot(me,3);if(i===18)I.fire=1;if(i===20)I.fire=0;HL.step(2);images['gx_saim_'+String(i).padStart(4,'0')]=HL.snap(560).toDataURL('image/jpeg',0.85);}
return {images};
