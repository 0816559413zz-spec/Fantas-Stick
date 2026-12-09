// Storm Aura with the orb held (user 2026-12-09): pulses 15 + shield 35% for aura + 1.5 s; orb outside = 10, no shield
//   node tools/headless.js --game --js tools/probes/storm-aura-orb.js --timeout 300 --quiet
await HL.solo({kit:'2',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),G=WD.G,R={kit:me.kitIds.join(',')};
const foe=HL.dummy(60,0);R.foe=foe?(foe.kind||foe.t||'en')+' hp '+foe.hp:'none';
if(!foe)return R;
const put=()=>{foe.x=me.x+60;foe.y=me.y;foe.vx=foe.vy=0;foe.hp=foe.maxHp||foe.mhp||foe.hp;};
let lost=0,last=0;const sec=s=>{for(let i=0;i<Math.round(s*60);i++){foe.x=me.x+60;foe.y=me.y;last=foe.hp;HL.step(1);if(foe.hp<last)lost+=last-foe.hp;}};
const hit=()=>{const mh=me.maxHp||me.mhp||100;me.hp=mh;const h0=me.hp;WD.damage(me,100,foe.id??-1,'proj');return Math.round(h0-me.hp);};
const run=(label)=>{for(const k in me.cd)me.cd[k]=0;put();const h0=foe.hp;
  const ok=WD.castSlot(me,me.kitIds.indexOf('stormaura'));const o={cast:ok,pw:me.soAura&&me.soAura.pw,sh:me.soSh?JSON.stringify(me.soSh):null,snap6:null};
  sec(.5);o.snap6=me.so?null:null;o.dmgTaken_0_5=hit();
  sec(2);o.dmgTaken_2_5=hit();
  sec(3);o.auraOn_5_5=!!me.soAura;o.dmgTaken_5_5=hit();
  sec(.8);o.dmgTaken_6_3=hit();
  sec(.5);o.dmgTaken_6_8=hit();
  o.foeDmg=Math.round(lost);lost=0;R[label]=o;};
me.so&&(me.so.m=0);run('held');
// orb outside: Orb Shot, wait till parked
for(const k in me.cd)me.cd[k]=0;HL.aim(me.ang,0.05);WD.castSlot(me,me.kitIds.indexOf('orbshot'));
for(let i=0;i<120&&!(me.so&&me.so.m===3);i++)HL.step(2);R.parked=me.so&&me.so.m;
run('outside');
return R;
