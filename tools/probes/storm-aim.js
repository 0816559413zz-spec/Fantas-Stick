// Storm Aim Mode: cast it, right click = laser (2026-12-08 probe)
await HL.solo({kit:'2',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),I=WD.INPUT,R={kit:me.kitIds.join(',')};me.kitIds[3]='aimmode';for(const k in me.cd)me.cd[k]=0;
HL.aim(me.ang,0.05);HL.step(5);
const ok=WD.castSlot(me,3);HL.step(2);R.cast=ok;R.soAim=JSON.stringify(me.soAim);R.so=me.so&&me.so.m;R.cd=me.cd.f;
const errs=[];const oe=console.error;
I.fire=1;HL.step(2);I.fire=0;HL.step(2);R.afterRight=JSON.stringify(me.soAim);
R.inpSh=me.inp&&me.inp.sh;
return R;
