// Double jump film: jump, press jump again near the apex. view=behind (game camera) or side. Frames motion_dj_<view>_NNN.
//   node tools/headless.js --game --url "index.html?nosw&cls=earth&view=side" --js tools/probes/djump-film.js --timeout 600 --quiet
//   ffmpeg -framerate 15 -i shots/motion_dj_side_%03d.jpg -c:v libx264 -pix_fmt yuv420p -crf 20 shots/djump_side.mp4
const q=new URLSearchParams(location.search),id=q.get('cls')||'earth',view=q.get('view')||'side',path=WD.PATHS.findIndex(p=>p.id===id);
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const p=HL.me(),I=WD.INPUT;HL.step(20);HL.aim(0,0.02);HL.step(30);
const yaw0=HL.o().g.rotation.y,fwx=Math.sin(yaw0),fwz=Math.cos(yaw0),x0=p.x,y0=p.y;   // model forward in scene = (sin yaw, cos yaw)
WD.camHook=cam=>{const fx=WD.tx(x0),fz=WD.tz(y0),gy=WD.groundH(x0,y0,0)+0.6+(p.z||0)*0.5;
  if(view==='side')cam.position.set(fx+fwz*5.0,gy+0.9,fz-fwx*5.0);   // beside the character
  else cam.position.set(fx-fwx*3.8,gy+1.9,fz-fwz*3.8);   // behind and above, like the game camera
  cam.lookAt(fx,gy+0.3,fz);};
const images={},log=[];let n=0;const shot=()=>{images['motion_dj_'+view+'_'+String(n++).padStart(3,'0')]=HL.snap(640).toDataURL('image/jpeg',0.88);};
const meas=[];const o=HL.o();
for(let i=0;i<150;i++){
  if(i===6)I.c.jp=(I.c.jp|0)+1;
  if(i===+(q.get('t2')||24))I.c.jp=(I.c.jp|0)+1;
  HL.step(1);
  if(i%4===0)shot();
  if(i%4===0)log.push(i+':z'+(p.z||0).toFixed(2)+(p.djU?'D':'')+(o.djs?'F'+o.djs.t.toFixed(2):''));
  if(n>=20)break;
}
return {log:log.join(' '),images};
