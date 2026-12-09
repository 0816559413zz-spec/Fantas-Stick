// Rock Spikes 5-spike check: 5 clicks (0.45 s apart) at a bot 20 m ahead, then auto-throw with no clicks. Reports per-press damage, walls, errors.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/earth-rsp5.js --timeout 600 --quiet
const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),out={},slot=id=>me.kitIds.indexOf(id);out.kit=me.kitIds.slice();
HL.aim(0,0);HL.step(10);
const bot=WD.spawnBot(0,0,me.x+400,me.y);if(bot.ai)bot.ai.still=1;bot.inv=0;HL.step(10);bot.hp=bot.maxHp=1000;
const aimB=()=>HL.aim(Math.atan2(bot.y-me.y,bot.x-me.x),0.0);
const run=(label,clicks)=>{bot.hp=1000;bot.x=me.x+400;bot.y=me.y;for(const k in me.cd)me.cd[k]=0;aimB();HL.step(10);
  const r={cast:WD.castSlot(me,slot('rockspikes'))};HL.step(1);
  const W=(WD.G.eso||[]).filter(w=>w.k==='rspk'&&!w.dead&&w.owner===me.id);r.walls=W.length;
  r.wallPos=W.map(w=>[Math.round(w.x1-me.x),Math.round(w.y1-me.y)]);
  const seq=[];let hp=1000,f=0;
  let tail=60;for(let i=0;i<60*8&&(me.rsp||tail-->0);i++){aimB();if(clicks&&i>=30&&i%27===3&&i<30+27*5)WD.castSlot(me,slot('rockspikes'));HL.step(1);f++;
    if(bot.hp<hp){seq.push(Math.round((f)/60*100)/100+'s:-'+Math.round(hp-bot.hp));hp=bot.hp;} if(bot.hp<300)bot.hp=hp=1000;}
  r.hits=seq;r.total=seq.reduce((a,s)=>a+ +s.split('-')[1],0);r.endT=Math.round(f/60*100)/100;r.left=!!me.rsp;r.hp=Math.round(bot.hp);r.cd=Math.round((me.cd.e||0)*10)/10;
  out[label]=r;};
run('clicks',true);HL.step(60);run('auto',false);
out.errs=(window.__errs||[]).slice(0,5);
return out;
