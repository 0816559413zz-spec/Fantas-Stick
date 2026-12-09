// Storm Aim Mode assist onto the parked orb (2026-12-10). Also films the HUD lock (frames sas_NNNN incl. #cv)
await HL.solo({kit:'2',mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,R={},os=me.kitIds.indexOf('orbshot'),am=me.kitIds.indexOf('aimmode'),k='qerf'[am],a0=me.ang,hud=document.getElementById('cv'),images={};
const zero=()=>{for(const q in me.cd)me.cd[q]=0;};
const snap=()=>{const c=HL.snap(800),g=c.getContext('2d');if(hud&&hud.width)g.drawImage(hud,0,0,c.width,c.height);return c.toDataURL('image/jpeg',0.85);};
const test=(off,film)=>{zero();HL.aim(a0,0.12);HL.step(20);WD.castSlot(me,os);HL.step(70);   // orb parked ahead
  zero();HL.aim(a0+off,0.12);HL.step(4);I['h'+k]=1;WD.castSlot(me,am);
  for(let i=0;i<24;i++){HL.step(2);if(film)images['sas_'+String(i).padStart(4,'0')]=snap();}
  I['h'+k]=0;HL.step(2);const rel=!!me.soRel;for(let i=24;i<40;i++){HL.step(2);if(film)images['sas_'+String(i).padStart(4,'0')]=snap();}
  WD.castSlot(me,os);HL.step(80);return rel;};
R.off0=test(0);R.off4deg=test(0.07,1);R.off15deg=test(0.26);
return {images,R};
