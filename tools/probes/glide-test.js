// Fire Dash / Permafrost flight / Frost Lunge / Frostforge wave: numbers check (train map).
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/glide-test.js --timeout 300 --quiet
await HL.solo({kit:'0',mode:'train'});HL.step(60);
const me=HL.me(),I=WD.INPUT,out=[],slot=id=>me.kitIds.indexOf(id),G=WD.G,r1=v=>Math.round(v*10)/10;
HL.aim(me.ang+Math.PI,0);HL.step(10);
out.push('pyro kit '+me.kitIds.join(','));
// Fire Dash
let x0=me.x,y0=me.y;WD.castSlot(me,slot('firedash'));HL.step(30);out.push('fire on gl='+!!me.gl+' z='+r1(me.z)+' gauge='+r1(me.fdG));
x0=me.x;y0=me.y;HL.step(60);out.push('fire speed m/s='+r1(Math.hypot(me.x-x0,me.y-y0)/20)+' walk m/s='+r1(WD.PLAY?WD.PLAY.walk/20:0));
WD.castSlot(me,slot('firedash'));HL.step(5);out.push('toggle off gl='+!!me.gl+' gauge='+r1(me.fdG));
HL.step(60);out.push('after 1 s gauge='+r1(me.fdG));HL.step(150);out.push('after 3.5 s gauge='+r1(me.fdG));
me.cd.e=me.cd.r=me.cd.f=me.cd.q=0;WD.castSlot(me,slot('firedash'));let n=0;while(me.gl&&n<400){HL.step(1);n++;}out.push('ran out after s='+r1(n/60));
// Frost
WD.setKit(me,'1');me.kt=me.kit;me.kitN=me.kit;HL.step(30);out.push('frost kit '+me.kitIds.join(','));
for(const k in me.cd)me.cd[k]=0;
HL.aim(me.ang,-0.6);HL.step(5);WD.castSlot(me,slot('permafrost'));HL.step(30);out.push('perma aim down on ground z='+r1(me.z));
WD.G.players[me.id]&&0;let mz=0;HL.aim(me.ang,0.55);n=0;while(me.gl&&n<300){HL.step(1);n++;mz=Math.max(mz,me.z);}
out.push('perma flew s='+r1(n/60)+' maxZ='+r1(mz)+' ices st='+(G.ices||[]).filter(z=>z.st).length);
HL.step(30);out.push('0.5 s after flight z='+r1(me.z)+' (stands on ice?)');HL.step(330);out.push('after ice melts z='+r1(me.z));
// Lunge vs dummy
for(const k in me.cd)me.cd[k]=0;HL.step(30);
const c=Math.cos(me.ang),s=Math.sin(me.ang),foe=WD.spawnBot(0,0,me.x+c*200,me.y+s*200);if(foe.ai)foe.ai.still=1;foe.inv=0;HL.step(10);foe.hp=foe.maxHp=1000;
HL.aim(Math.atan2(foe.y-me.y,foe.x-me.x),0);HL.step(5);x0=me.x;y0=me.y;const h0=foe.hp;WD.castSlot(me,slot('frostlunge'));HL.step(60);
out.push('lunge dist m='+r1(Math.hypot(me.x-x0,me.y-y0)/20)+' foe dmg='+(h0-foe.hp));
// Frostforge waves
for(const k in me.cd)me.cd[k]=0;foe.x=me.x+Math.cos(me.ang)*170;foe.y=me.y+Math.sin(me.ang)*170;foe.hp=1000;HL.aim(Math.atan2(foe.y-me.y,foe.x-me.x),0);HL.step(5);
WD.castSlot(me,slot('frostforge'));HL.step(30);let waves=0;const h1=foe.hp;for(let i=0;i<120;i++){I.fire=1;HL.step(1);waves+=G.proj.filter(q=>q.type==='fswave').length?1:0;}I.fire=0;HL.step(30);
out.push('forge: frames with waves='+waves+' foe dmg 2 s='+(h1-foe.hp));
return out;
