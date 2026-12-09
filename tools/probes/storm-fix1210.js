// Storm fixes 2026-12-10: Orb Shot cast while the orb is thrown, aim down from high ground, Aim Mode hold/release
await HL.solo({kit:'2',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),I=WD.INPUT,R={kit:me.kitIds.join(',')};const os=me.kitIds.indexOf('orbshot'),am=me.kitIds.indexOf('aimmode'),zero=()=>{for(const k in me.cd)me.cd[k]=0;};
HL.aim(me.ang,0.05);HL.step(5);zero();
// 1. BA throw, then Orb Shot right away (orb is m 1)
I.fire=1;HL.step(12);I.fire=0;R.mThrow=me.so.m;zero();R.castWhileThrown=WD.castSlot(me,os);HL.step(30);R.mAfter=me.so.m;
// recall + wait home
WD.castSlot(me,os);HL.step(10);R.mRecall=me.so.m;zero();R.castWhileHoming=WD.castSlot(me,os);HL.step(30);R.mAfter2=me.so.m;
WD.castSlot(me,os);HL.step(120);zero();
// 2. high ground: hold the player 6 m up, aim at the floor ahead
HL.aim(me.ang,0.5);let hs=[];zero();WD.castSlot(me,os);
for(let i=0;i<60;i++){me.z=6;me.vz=0;HL.step(1);if(me.so.m===2||me.so.m===3)hs.push(Math.round(me.so.h*10)/10);}
R.ahInput=Math.round((me.inp.ah??-99)*10)/10;R.orbH=hs.slice(0,3).join(',')+' … '+hs.slice(-2).join(',');R.mHigh=me.so.m;
WD.castSlot(me,os);HL.step(150);
// 3. Aim Mode hold & release
HL.aim(me.ang,0.05);zero();const k='qerf'[am];I['h'+k]=1;R.aimCast=WD.castSlot(me,am);HL.step(30);R.heldShot=me.soAim&&me.soAim.shot;
I['h'+k]=0;HL.step(3);R.releasedShot=me.soAim?me.soAim.shot:'gone';
// held to the end
zero();I['h'+k]=1;WD.castSlot(me,am);HL.step(200);R.endAuto=me.soAim?me.soAim.shot:'gone';I['h'+k]=0;
return R;
