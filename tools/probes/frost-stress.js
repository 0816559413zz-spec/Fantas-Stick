// Frost stress: random spots/aims on a real TDM map, every skill + swings/guard. Reports NaN, under-floor, stuck-in-solid, errors
for(let i=0;i<300&&!(window.WD&&WD.hostStart&&document.getElementById('btnSolo'));i++)await HL.sleep(100);await HL.sleep(1500);
const MAP=(typeof HLARG!=='undefined'&&HLARG)||'arena-test';try{localStorage.setItem('wd_kit2','1');}catch(e){}
document.getElementById('intro')?.classList.add('gone');document.getElementById('btnSolo').click();for(let i=0;i<60&&WD.screen!=='lobby';i++)await HL.sleep(100);
{const G=WD.G;G.mode='tdm';G.mapPick=MAP;const m0=G.players[WD.NET.myId];WD.setKit(m0,'1');WD.lobbyBotAdd(0,0,1);WD.broadcastLobby();WD.hostStart();for(let i=0;i<120&&WD.screen!=='game';i++)await HL.sleep(250);await HL.sleep(300);HL.freeze();for(let i=0;i<600&&G.ph!=='play';i++)HL.step(1);}HL.step(60);
const me=HL.me(),I=WD.INPUT,R={bad:[],casts:{},map:WD.MAPID},slot=id=>me.kitIds.indexOf(id),cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const ids=['frostforge','frostlunge','permafrost','glacierwall'];
for(const p of Object.values(WD.G.players))if(p!==me){p.inv=0;}
for(let it=0;it<60;it++){
  const x=200+rnd()*((WD.MAPS[WD.MAPID].W-400)),y=200+rnd()*((WD.MAPS[WD.MAPID].H-400));me.x=x;me.y=y;me.z=WD.groundH(x,y,30);me.vz=0;me.hp=me.maxHp;me.alive=true;me.downed=false;
  const yaw=rnd()*6.283;HL.aim(yaw,(rnd()-0.4)*1.2);HL.step(2);cdz();
  const id=ids[it%4];WD.castSlot(me,slot(id));R.casts[id]=(R.casts[id]||0)+1;
  for(let f=0;f<120;f++){I.fire=rnd()<0.3?1:0;I.sh=(f>60&&f<80)?1:0;if(id==='permafrost'&&f===50)WD.castSlot(me,slot(id));HL.step(1);
    const g=WD.groundH(me.x,me.y,me.z+0.5);
    if(!isFinite(me.x+me.y+me.z)){R.bad.push(it+' '+id+' NaN f'+f);break;}
    if(me.z<g-0.6&&f%10===0)R.bad.push(it+' '+id+' under f'+f+' z'+me.z.toFixed(2)+' g'+g.toFixed(2)+' @'+me.x.toFixed(0)+','+me.y.toFixed(0));
    if(!me.alive){R.bad.push(it+' '+id+' died');break;}}
  I.fire=0;I.sh=0;HL.step(30);
  if(me.flg||me.gl||me.fwl)R.bad.push(it+' '+id+' still active after 150f');}
R.errs=HL.errs;R.bad=R.bad.slice(0,40);return R;
