// Bot match on a map: 5 bots + me (idle, invulnerable, parked) in TDM, 90 s game time. Reports bots that never move far, kills, NaN, errors.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/map-botrun.js   (url index.html?nosw&bm=<map>) --timeout 600 --quiet
for(let i=0;i<300&&!(window.WD&&WD.hostStart&&document.getElementById('btnSolo'));i++)await HL.sleep(100);await HL.sleep(1500);
const MAP=new URLSearchParams(location.search).get('bm')||'frostfang';
document.getElementById('intro')?.classList.add('gone');document.getElementById('btnSolo').click();for(let i=0;i<60&&WD.screen!=='lobby';i++)await HL.sleep(100);
await WD.loadMapData(MAP);   // file maps load lazily (the lobby picker does this); without it the start falls back to another map
const G=WD.G;G.mode='tdm';G.mapPick=MAP;for(let i=0;i<5;i++)WD.lobbyBotAdd(-1,2,1);WD.broadcastLobby();WD.hostStart();
for(let i=0;i<120&&WD.screen!=='game';i++)await HL.sleep(250);await HL.sleep(300);HL.freeze();for(let i=0;i<600&&G.ph!=='play';i++)HL.step(1);
const me=HL.me(),R={map:WD.MAPID,bad:[],bots:{}},bots=Object.values(G.players).filter(p=>p!==me);
const st={};for(const b of bots)st[b.id]={x0:b.x,y0:b.y,max:0,path:0,lx:b.x,ly:b.y,deaths:0,al:true,cells:new Set()};
let kills0=G.feed.length;
for(let f=0;f<90*60;f++){me.inv=999;me.x=200;me.y=200;HL.step(1);
  if(f%30===0)for(const b of bots){const s=st[b.id];if(!isFinite(b.x+b.y+b.z))R.bad.push('NaN '+b.id);
    if(b.alive){s.path+=Math.hypot(b.x-s.lx,b.y-s.ly);s.cells.add(Math.floor(b.x/200)+','+Math.floor(b.y/200));}s.lx=b.x;s.ly=b.y;if(s.al&&!b.alive)s.deaths++;s.al=b.alive;}}
for(const b of bots){const s=st[b.id];R.bots[b.id]={team:b.team,path_m:Math.round(s.path/20),cells:s.cells.size,deaths:s.deaths,kit:b.kit};}
R.score=G.teamScore;R.feed=G.feed.length;R.errs=HL.errs;
return R;
