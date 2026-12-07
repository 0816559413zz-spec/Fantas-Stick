// Numbers for Rock Ride + Rock Spikes (Earth). node tools/headless.js --game --url "http://localhost:PORT/index.html?nosw" --js tools/probes/earth2-num.js --timeout 600 --quiet
const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),out={};me.kitIds[3]='rockride';const slot=id=>me.kitIds.indexOf(id);out.kit=me.kitIds.slice();
HL.aim(0,0);HL.step(10);
const x0=me.x,y0=me.y;WD.castSlot(me,slot('rockride'));HL.step(1);out.gl=!!me.gl&&me.gl.k;
const g0=me.rrG;let t=0;for(let i=0;i<60;i++){HL.step(1);t+=1/60;}
out.rideDist=Math.round(Math.hypot(me.x-x0,me.y-y0));out.rideSpd=Math.round(out.rideDist/t);out.gauge=[g0,me.rrG];
WD.castSlot(me,slot('rockride'));HL.step(2);out.afterOff=!!me.gl;
for(let i=0;i<20;i++)HL.step(1);
// gauge empties after 4 s
me.cd.f=0;WD.castSlot(me,slot('rockride'));for(let i=0;i<300;i++)HL.step(1);out.emptyEnds=!me.gl;out.g2=me.rrG;
const bot=WD.spawnBot(0,0,me.x+500,me.y);if(bot.ai)bot.ai.still=1;bot.inv=0;HL.step(10);bot.hp=bot.maxHp=1000;
HL.aim(Math.atan2(bot.y-me.y,bot.x-me.x),0.03);HL.step(10);
me.cd.e=0;WD.castSlot(me,slot('rockspikes'));HL.step(1);
for(let i=0;i<30;i++)HL.step(1);
out.press2=WD.castSlot(me,slot('rockspikes'));
const log=[];for(let i=0;i<40;i++){HL.step(1);log.push(WD.G.proj.length+':'+(1000-bot.hp));}
out.log=log.join(' ');out.hpLoss=1000-bot.hp;out.rspAfter=!!me.rsp;
return out;
