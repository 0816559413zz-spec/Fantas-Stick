// 5v5 TDM gameplay film (default map hall-arena, window.__o={map,secs,every,w,stage}): 10 bots (5 per team, mixed classes) fight with their real AI
// (lanes split / regroup on their own: tdmLanes js/15-bot); you are parked off the arena. stage:1 = old start spread over 3 lanes.
// Camera: high side view that follows the fight and widens when players spread. Also a top-down "spread" still every 5 s.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/capture-tdm5v5.js --timeout 900 --quiet
//   ffmpeg -framerate 30 -i shots/motion_tdm5v5_%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 23 shots/tdm5v5.mp4   (every 2 steps = 30 fps)
const O=window.__o||{},SECS=O.secs||40,MAP=O.map||'hall-arena',EVERY=O.every||2,SW=O.w||720;
for(let i=0;i<900&&WD.PRE&&WD.PRE.st!==2;i++)await HL.sleep(100);
document.getElementById('intro')?.classList.add('gone');
document.getElementById('btnSolo').click();
for(let i=0;i<60&&WD.screen!=='lobby';i++)await HL.sleep(100);
const G=WD.G;G.mode='tdm';G.mapPick=MAP;
const ids=['pyro','frost','storm','earth','water','wind','darkness','light','nature','pyro'];
for(let i=0;i<10;i++)WD.lobbyBotAdd(WD.PATHS.findIndex(p=>p.id===ids[i]),2,1);
const me0=G.players[WD.NET.myId];let a=0;for(const p of Object.values(G.players)){if(p===me0){p.lteam=0;continue;}p.lteam=a<5?0:1;a++;}
WD.broadcastLobby();await HL.sleep(1500);
WD.hostStart();
for(let i=0;i<200&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();
for(let i=0;i<600&&G.ph!=='play';i++)HL.step(1);
for(let i=0;i<40;i++){HL.step(1);await HL.sleep(120);}   // map .glb + models load
const me=HL.me(),L=()=>Object.values(G.players).filter(p=>p!==me&&p.alive&&!p.downed);
const park=()=>{me.x=60;me.y=60;me.hp=me.maxHp;me.inv=9;me.downed=true;   // downed = bots don't target the parked camera player
  const o=HL.o();if(o)o.g.visible=false;};
let cx=0,cy=0,cr=300,init=0;
const camFight=(cam)=>{const P=L();if(!P.length)return;let x=0,y=0;for(const p of P){x+=p.x;y+=p.y;}x/=P.length;y/=P.length;
  let r=0;for(const p of P)r=Math.max(r,Math.hypot(p.x-x,p.y-y));
  if(!init){cx=x;cy=y;cr=r;init=1;}cx+=(x-cx)*.06;cy+=(y-cy)*.06;cr+=(Math.min(900,Math.max(220,r))-cr)*.04;
  const fx=WD.tx(cx),fz=WD.tz(cy),D=cr*WD.S3||cr/20,gy=WD.groundH(cx,cy,0);
  cam.position.set(fx,gy+D*.85+5,fz+D*.8+6);cam.lookAt(fx,gy,fz);};
WD.camHook=camFight;const images={},spread=[];let n=0;
const shot=()=>{const cv=HL.snap(SW);images['motion_tdm5v5_'+String(n++).padStart(4,'0')]=cv.toDataURL('image/jpeg',.74);};
const steps=SECS*60;
// optional staging (O.stage, capture only): bots start spread over 3 lanes (2-1-2 vs 1-2-2)
const B0=[0,1].map(t=>L().filter(p=>p.team===t)),ctr=t=>{const A=B0[t];return [A.reduce((a,p)=>a+p.x,0)/A.length,A.reduce((a,p)=>a+p.y,0)/A.length];};
const S0=ctr(0),S1=ctr(1),MX=(S0[0]+S1[0])/2,MY=(S0[1]+S1[1])/2,DD=Math.hypot(S0[0]-S1[0],S0[1]-S1[1]),ux=(S0[0]-S1[0])/DD,uy=(S0[1]-S1[1])/DD,vx=-uy,vy=ux;
const LANE=[[-1,-1,0,1,1],[-1,0,0,1,1]];
if(O.stage)B0.forEach((A,t)=>A.forEach((p,i)=>{const along=(t?-1:1)*DD*(.14+.03*(i%2)),side=LANE[t][i]*DD*.24;p.x=MX+ux*along+vx*side+(Math.random()-.5)*60;p.y=MY+uy*along+vy*side+(Math.random()-.5)*60;}));
// map stills (before the fight): top-down + 2 obliques around the middle
{const shotS=(nm,f)=>{WD.camHook=f;HL.step(1);images['tdm5v5_map_'+nm]=HL.snap(960).toDataURL('image/jpeg',.88);};const fx=WD.tx(MX),fz=WD.tz(MY),R=DD/20,gy=WD.groundH(MX,MY,0);
  shotS('top',c=>{c.position.set(fx+.01,gy+R*1.15+20,fz+.01);c.lookAt(fx,gy,fz);});
  shotS('side',c=>{c.position.set(fx+vx/20*R*.05+uy*0,gy+R*.45+8,fz);c.position.set(fx+vx*R*.85/1,gy+R*.4+6,fz+vy*R*.85);c.lookAt(fx,gy+1,fz);});
  shotS('end',c=>{c.position.set(fx+ux*R*.75,gy+R*.3+5,fz+uy*R*.75);c.lookAt(fx-ux*R*.2,gy+1,fz-uy*R*.2);});
  WD.camHook=camFight;}
for(let i=0;i<60;i++){park();HL.step(1);}
for(let i=0;i<steps;i++){park();HL.step(1);if(i%EVERY===0)shot();
  if(i%300===150){const P=L();const T=[0,1].map(t=>P.filter(p=>p.team===t));
    const LN=WD.tdmLanes?WD.tdmLanes():null;spread.push({t:+(i/60).toFixed(1),split:LN?!!LN.split:null,alive:P.length,score:G.teamScore,teams:T.map(A=>A.map(p=>[Math.round(p.x),Math.round(p.y)]))});}
  if(i%60===0)await HL.sleep(0);}
return {frames:n,spread,map:G.map,images};
