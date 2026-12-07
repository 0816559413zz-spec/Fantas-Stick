const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),out={};const slot=id=>me.kitIds.indexOf(id);
const bot=WD.spawnBot(0,0,me.x+500,me.y);if(bot.ai)bot.ai.still=1;bot.inv=0;HL.step(10);bot.hp=bot.maxHp=1000;
HL.aim(Math.atan2(bot.y-me.y,bot.x-me.x),0.03);HL.step(10);
out.me=[me.x,me.y,me.ang,me.z];out.bot=[bot.x,bot.y,bot.hp,bot.z,bot.inv,bot.alive];out.inp=[me.inp.ax,me.inp.ay,me.inp.ah];
me.cd.e=0;WD.castSlot(me,slot('rockspikes'));for(let i=0;i<30;i++)HL.step(1);
WD.castSlot(me,slot('rockspikes'));const log=[];
for(let i=0;i<14;i++){HL.step(1);log.push(WD.G.proj.map(q=>[q.type,Math.round(q.x),Math.round(q.y),+q.h.toFixed(2),+q.vh.toFixed(1),q.life.toFixed(2)].join('/')).join(' | '));}
out.log=log;out.botHp=bot.hp;
return out;
