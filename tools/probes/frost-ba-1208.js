// Frost BA rework: combo 15/15/20, waves 15/15/30 (big on 3rd), Sword Guard charge -> enhanced big wave
await HL.solo({kit:'1',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),I=WD.INPUT,slot=id=>me.kitIds.indexOf(id),A0=me.ang+Math.PI,R={};
for(const k in me.cd)me.cd[k]=0;HL.aim(A0,0.05);HL.step(5);
const seen=new Map();const grab=()=>{for(const q of WD.G.proj)if(q.type==='fswave'&&!seen.has(q.id))seen.set(q.id,{dmg:q.dmg,big:!!q.big,r:q.r});};
WD.castSlot(me,slot('frostforge'));HL.step(30);
for(let n=0;n<3;n++){I.fire=1;HL.step(2);I.fire=0;for(let k=0;k<40;k++){HL.step(1);grab();}}
R.buffWaves=[...seen.values()];seen.clear();
me.ffT=0;HL.step(120);
// guard: take damage from the front
const foe=WD.spawnBot(0,0,me.x+Math.cos(me.ang)*100,me.y+Math.sin(me.ang)*100);foe.ai&&(foe.ai.still=1);HL.step(2);
I.sh=1;HL.step(6);R.shieldOn=me.shieldOn;
for(let i=0;i<4;i++){WD.damage(me,15,foe.id,'melee');HL.step(1);}
R.frEnh=me.frEnh;I.sh=0;HL.step(10);
I.fire=1;HL.step(2);I.fire=0;for(let k=0;k<40;k++){HL.step(1);grab();}
R.enhWave=[...seen.values()];R.frEnhAfter=me.frEnh;
return R;
