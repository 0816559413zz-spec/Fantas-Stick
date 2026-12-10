// TDM HUD screenshot: node tools/headless.js --game --js tools/probes/hud-shot.js --w 1891 --h 942 --shot hud_x.jpg --quiet
// window.__h = {hud:1, kit:'0', bots:5, secs:6, map:'meadow'}  (set with --eval first is not possible; edit defaults)
const O=Object.assign({hud:1,kit:'2',bots:5,secs:7,map:'meadow',dead:1},window.__h||{});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{localStorage.setItem('wd_kit2',O.kit);}catch(e){}
for(let i=0;i<900&&WD.PRE&&WD.PRE.st!==2;i++)await sleep(100);
document.getElementById('intro')?.classList.add('gone');
document.getElementById('btnSolo').click();
for(let i=0;i<60&&WD.screen!=='lobby';i++)await sleep(100);
const G=WD.G;G.mode='tdm';G.mapPick=O.map;
{const me0=G.players[WD.NET.myId];WD.setKit(me0,String(O.kit));me0.kt=me0.kit;me0.kitN=me0.kit;}
const ids=['pyro','frost','storm','earth','water','wind','darkness','light','nature'];
for(let i=0;i<O.bots;i++){const k=WD.PATHS.findIndex(p=>p.id===ids[(i*2)%9]);WD.lobbyBotAdd(k,2,1);}
const pl=Object.values(G.players);let a=0;for(const p of pl){p.lteam=a<Math.ceil(pl.length/2)?0:1;a++;}
WD.broadcastLobby();await sleep(1500);
WD.SET.hud=O.hud;
WD.hostStart();
for(let i=0;i<120&&(WD.screen!=='game'||G.ph!=='play');i++)await sleep(250);
Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>document.getElementById('cv')});document.dispatchEvent(new Event('pointerlockchange'));
await sleep(O.secs*1000);
if(O.dead){const foe=Object.values(G.players).find(p=>p.id!==WD.NET.myId&&p.team!==G.players[WD.NET.myId].team);if(foe){foe.hp=0;foe.alive=false;foe.respawn=6;}}
if(O.cast!=null){const me=G.players[WD.NET.myId];WD.castSlot(me,O.cast);await sleep(O.castWait||900);}
await sleep(1500);
return {mode:G.mode,ph:G.ph,score:G.teamScore,timer:G.timer};
