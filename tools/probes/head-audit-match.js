// Head/neck twist audit on every avatar in a bot match (other players' views use the animation LOD = bones update every 2-3 frames).
// Head vs chest angle, compared with that avatar's own idle value; logs frames > 1.2 rad and who/when.
//   node tools/headless.js --game --url "index.html?nosw&bm=hall-arena" --js tools/probes/head-audit-match.js --timeout 600 --quiet
for(let i=0;i<300&&!(window.WD&&WD.hostStart&&document.getElementById('btnSolo'));i++)await HL.sleep(100);await HL.sleep(1500);
const MAP=new URLSearchParams(location.search).get('bm')||'hall-arena',SEC=+(new URLSearchParams(location.search).get('sec')||60);
document.getElementById('intro')?.classList.add('gone');document.getElementById('btnSolo').click();for(let i=0;i<60&&WD.screen!=='lobby';i++)await HL.sleep(100);
const G=WD.G;G.mode='tdm';G.mapPick=MAP;for(let i=0;i<7;i++)WD.lobbyBotAdd(-1,2,1);WD.broadcastLobby();WD.hostStart();
for(let i=0;i<120&&WD.screen!=='game';i++)await HL.sleep(250);await HL.sleep(300);HL.freeze();for(let i=0;i<600&&G.ph!=='play';i++)HL.step(1);
const me=HL.me(),PM3=WD.PM3;for(let i=0;i<120&&![...PM3.values()].every(o=>o.fileModel);i++){HL.step(2);await HL.sleep(150);}   // wait for the character models
let Q=null;const H={};
const rel=(o,b)=>{const ch=o.fileModel.getObjectByName('chest');if(!ch||!b)return null;const a=new Q(),r=new Q();ch.getWorldQuaternion(r);b.getWorldQuaternion(a);return r.invert().multiply(a);};
const out={map:MAP,ids:{},worst:[]};
for(let f=0;f<SEC*60;f++){me.inv=999;HL.step(1);
  for(const [id,o] of PM3){if(!o.fileModel||!o.g.visible)continue;const p=G.players[id]||Object.values(G.players).find(q=>q.id==id)||{};if(p.alive===false||p.dead)continue;
    const hd=o.fileModel.getObjectByName('head');if(!hd)continue;Q=Q||hd.quaternion.constructor;
    const r=rel(o,hd);if(!r)continue;const h=H[id]||(H[id]={r0:r.clone(),max:0,n:0,kit:p.kit,path:WD.PATHS[p.pathIdx]?.id});
    const d=r.angleTo(h.r0);if(d>h.max)h.max=d;if(d>1.2){h.n++;if(out.worst.length<40&&h.n%20===1)out.worst.push(h.path+' '+id+' f'+f+' d'+d.toFixed(2)+' lod'+(o.anim&&o.anim.skip!==undefined?1:0)+' cast'+(o.caN||'')+' rd'+(o.readyHeadApplied?1:0)+' sl'+(+(o.slHead||0)).toFixed(2));}}}
for(const id in H)out.ids[id]={path:H[id].path,max:+H[id].max.toFixed(2),framesOver:H[id].n};
out.errs=HL.errs;return out;
