// Earth kit v3 numbers (user 2026-12-10): BA reload 4.5 s, no right click, Stone Barrage buff, Terra Isle, Boulder Shove.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/earth-kit3.js --timeout 600 --quiet
const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),G=WD.G,out={kit:me.kitIds.slice()},slot=id=>me.kitIds.indexOf(id),I=WD.INPUT;
const cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
const bot=WD.spawnBot(0,0,me.x+400,me.y);if(bot.ai)bot.ai.still=1;HL.step(10);bot.hp=bot.maxHp=5000;
const aimB=()=>HL.aim(Math.atan2(bot.y-me.y,bot.x-me.x),0);
const runFire=(sec,on)=>{let hits=0,hp=bot.hp,n=0;for(let i=0;i<sec*60;i++){aimB();I.fire=on?1:0;HL.step(1);if(bot.hp<hp){hits++;n+=hp-bot.hp;}hp=bot.hp;}I.fire=0;return {hits,dmg:Math.round(n)};};
// 1) empty the ring, time the reload
aimB();HL.step(5);let t0=null;const r1=runFire(6,true);out.baEmpty=r1;
let i=0;for(;i<60*8;i++){HL.step(1);if(me.erRl>0&&t0===null)t0=i;if(t0!==null&&me.erRl<=0&&me.erk>=9)break;}
out.reloadSec=t0===null?null:Math.round((i-t0)/60*100)/100;out.erkAfter=me.erk;
// 2) right click does nothing
me.erk=9;me.erRl=0;me.erRlAt=0;me.erRlEnd=0;HL.step(5);for(let k=0;k<40;k++){I.sh=1;HL.step(1);}I.sh=0;out.rightClickRocksLeft=me.erk;
// 3) buff
cdz();me.erk=2;out.buffCast=WD.castSlot(me,slot('stonebarrage'));out.erkOnCast=me.erk;
const pr0=G.pid;const b=runFire(6,true);out.buff6s=b;out.buffRocks=G.pid-pr0;out.erkEndBuff=Math.round(me.erk*10)/10;HL.step(60);
// 4) Boulder Shove
cdz();me.erk=9;HL.step(30);bot.hp=5000;bot.x=me.x+400;bot.y=me.y;bot.vx=bot.vy=0;HL.step(10);aimB();HL.step(3);
const bx=bot.x;out.shoveCast=WD.castSlot(me,slot('bouldershove'));out.erkAfterShove=me.erk;let hpS=bot.hp,ht=null;
for(let k=0;k<120;k++){aimB();HL.step(1);if(bot.hp<hpS&&ht===null)ht=k;}
out.shoveDmg=Math.round(5000-bot.hp);out.shoveHitSec=ht===null?null:Math.round(ht/60*100)/100;out.pushM=Math.round((bot.x-bx)/20*10)/10;
// 35 m
cdz();me.erk=9;bot.hp=5000;bot.x=me.x+700;bot.y=me.y;bot.vx=bot.vy=0;HL.step(10);aimB();HL.step(3);const bx2=bot.x;WD.castSlot(me,slot('bouldershove'));for(let k=0;k<120;k++){aimB();HL.step(1);}
out.shove35m={dmg:Math.round(5000-bot.hp),pushM:Math.round((bot.x-bx2)/20*10)/10};
// not enough rocks
cdz();me.erk=2;out.shoveWith2=WD.castSlot(me,slot('bouldershove'));
// 5) Terra Isle
cdz();out.isleCast=WD.castSlot(me,slot('terraisle'));HL.step(60);out.isle=(G.eso||[]).filter(w=>w.k==='isle'&&!w.dead).map(w=>({h:Math.round(w.h*10)/10,hp:w.hp}));
out.errs=(window.__errs||[]).slice(0,5);
return out;
