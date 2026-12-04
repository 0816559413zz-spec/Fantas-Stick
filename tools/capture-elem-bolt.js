// Castle Strike: Dark/Nature element basic attack = ranged bolt (js/09-weapons arcElemBA) recorded as GIF frames
// node tools/headless.js --game --url "index.html?nosw&path=10" --js tools/capture-elem-bolt.js --timeout 240 --quiet
// then: python tools/pack-motion-gif.py ebolt_10
const q=new URLSearchParams(location.search),path=+(q.get('path')||0),kit=WD.arcKit(String(path))+'.0';
try{localStorage.setItem('wd_kit2',kit);}catch(e){}
document.getElementById('btnSolo').click();
for(let i=0;i<40&&WD.screen!=='lobby';i++)await HL.sleep(100);
const G=WD.G;G.mode='siege';const me0=HL.me();WD.setKit(me0,kit);me0.kt=me0.kit;WD.broadcastLobby();WD.lobbyBotFill(-1,1);await HL.sleep(500);
WD.hostStart();for(let i=0;i<80&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();while(G.ph==='count')HL.step(1);
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(20);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
const p=HL.me();WD.setKit(p,kit);HL.aim(0,0.08);HL.step(5);
const ps=Object.values(G.players),foe=ps.find(t=>t.team!==p.team);
for(const t of ps)if(t!==p){t.ai=null;t.bot=0;t.inp={...WD.INPUT,c:{}};const k=t===foe?420:3000;t.x=p.x+Math.cos(p.ang)*k;t.y=p.y+Math.sin(p.ang)*k+(t===foe?0:(Math.random()-0.5)*2000);t.z=p.z;}
foe.hp=foe.maxHp=99999;
const I=p.inp={...WD.INPUT,c:{...WD.INPUT.c},ax:foe.x,ay:foe.y,ah:p.z+1.3,gx:foe.x,gy:foe.y,fire:0,sh:0};
HL.cam('side',{dist:7.5,h:2.2,look:[0,1.2,1.5]});
const images={},hp0=foe.hp;let shots=0;const L0=G.proj.length;
for(let frame=0;frame<60;frame++){const time=frame/20;I.fire=time>0.3?1:0;
  const n0=G.proj.filter(r=>r.type==='abolt'&&r.owner===p.id).length;HL.step(3);
  foe.x=p.x+Math.cos(p.ang)*420;foe.y=p.y+Math.sin(p.ang)*420;
  const c=HL.snap(640),ctx=c.getContext('2d');ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillRect(0,0,c.width,29);ctx.font='bold 16px sans-serif';ctx.fillStyle='#fff';
  ctx.fillText('Castle Strike — '+WD.PATHS[path].n+' • โจมตีพื้นฐาน = ลูกเวท',10,20);
  images['motion_ebolt_'+path+'_'+String(frame).padStart(3,'0')]=c.toDataURL('image/jpeg',0.88);if(frame%12===0)await HL.sleep(0);}
return {path,kit:p.kit,arc:WD.arcElemBA?WD.arcElemBA(p):'n/a',dmg:Math.round(hp0-foe.hp),whip:!!p.natureWhip,errors:HL.errs,images};
