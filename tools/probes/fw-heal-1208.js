// Frost 1208: kit = 4 skills, beat-3 heal 20 per enemy (melee + big wave), film beat 3 (no floor stomp). Frames h3_<seg>_NNNN
for(let t=0;;t++){try{await HL.solo({kit:'1',mode:'train'});break;}catch(e){if(t>20)throw e;await HL.sleep(1000);}}HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},R={kit:me.kitIds.slice()},slot=id=>me.kitIds.indexOf(id),cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
R.frostPick=WD.SPELL_LIST?WD.SPELL_LIST.filter(s=>s.path===1&&!s.ult&&!s.retired).map(s=>s.id):'n/a';
HL.aim(me.ang,0.1);HL.step(10);
const foes=[];for(const s of [-1,1]){const f=WD.spawnBot(0,0,me.x+Math.cos(me.ang)*80-Math.sin(me.ang)*25*s,me.y+Math.sin(me.ang)*80+Math.cos(me.ang)*25*s);if(f.ai)f.ai.still=1;foes.push(f);}
HL.step(2);const pin=()=>{for(const f of foes){f.maxHp=f.hp=9999;f.inp&&(f.inp.mx=0,f.inp.my=0);}};
const combo=(seg)=>{const hp=[];for(let n=0;n<3;n++){pin();me.hp=50;const h0=me.hp;I.fire=1;HL.step(2);I.fire=0;
  for(let k=0;k<45;k++){HL.step(1);pin();if(seg&&n===2&&k%2===0)images['h3_'+seg+'_'+String(k/2).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);}hp.push(+(me.hp-h0).toFixed(1));}return hp;};
cdz();R.swordHeal=combo('sword');HL.step(60);
cdz();WD.castSlot(me,slot('frostforge'));HL.step(30);R.ffHeal=combo('ff');
HL.cam('side',{dist:9,h:1.5});HL.step(60);cdz();WD.castSlot(me,slot('frostforge'));HL.step(30);combo('ffside');
return {images,...R};
