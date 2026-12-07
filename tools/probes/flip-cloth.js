// Dash 2 flip cloth check: roll then flip, close side camera, 1 sim step per frame. Frames motion_fcl_NNN.
//   node tools/headless.js --game --url "index.html?nosw&cls=pyro" --js tools/probes/flip-cloth.js --timeout 400 --quiet
const q=new URLSearchParams(location.search),id=q.get('cls')||'pyro',path=WD.PATHS.findIndex(p=>p.id===id);
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const p=HL.me(),I=WD.INPUT;HL.step(20);HL.aim(0,0.02);HL.step(30);
const x0=p.x,y0=p.y;
let cx=x0+40;WD.camHook=c=>{cx+=(p.x+20-cx)*0.1;const fx=WD.tx(cx),fz=WD.tz(y0),gy=WD.groundH(x0,y0,0);c.position.set(fx,gy+1.6,fz+4.2);c.lookAt(fx,gy+1.2,fz);};
const images={},log=[];let n=0;
for(let i=0;i<110;i++){I.u=i<60?1:0;if(i===4)I.c.sp=(I.c.sp|0)+1;if(i===30)I.c.sp=(I.c.sp|0)+1;HL.step(1);
  log.push(i+(p.d2f?'f':'')+(p.dash>0?'d':''));images['motion_fcl_'+String(n++).padStart(3,'0')]=HL.snap(640).toDataURL('image/jpeg',0.88);}
I.u=0;return {log:log.join(' '),images};
