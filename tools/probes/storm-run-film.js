// Storm Aura "Naruto run" film: game camera (behind) + side view, 15 fps frames -> shots/motion_srun_<view>_NNNN.jpg
//   HL_BASE=http://localhost:8811/ node tools/_hl-wt.js --game --url "index.html?nosw" --js tools/probes/storm-run-film.js --timeout 900 --quiet
//   ffmpeg -framerate 15 -i shots/motion_srun_behind_%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 22 shots/storm_run_behind.mp4
await HL.solo({kit:'2',mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<300&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const p=HL.me(),I=WD.INPUT;HL.step(30);
const images={};let n=0,view='behind';
const cx=WD.MW?WD.MW/2:300,cy=WD.MH?WD.MH/2:540;
WD.camHook=(cam)=>{const a=p.ang,c=Math.cos(a),s=Math.sin(a),fx=WD.tx(p.x),fz=WD.tz(p.y),gy=WD.groundH(p.x,p.y,0)+(p.z||0);
  if(view==='behind')cam.position.set(fx-c*3.3,gy+1.9,fz-s*3.3),cam.lookAt(fx+c*1.2,gy+0.9,fz+s*1.2);
  else cam.position.set(fx+s*3.6+c*0.4,gy+1.2,fz-c*3.6+s*0.4),cam.lookAt(fx,gy+0.85,fz);};
const shot=()=>{images['motion_srun_'+view+'_'+String(n++).padStart(4,'0')]=HL.snap(540).toDataURL('image/jpeg',0.8);};
let yaw=0;const stepF=()=>{HL.aim(yaw,0.02);HL.step(4);shot();};
const info=[];
for(const v of ['behind','side']){view=v;n=0;
  I.u=0;p.x=cx-250;p.y=cy;p.z=0;p.cd.q=p.cd.e=p.cd.r=p.cd.f=0;p.soAura=null;yaw=-Math.PI/2*0+0;HL.aim(yaw,0.02);HL.step(60);
  for(let i=0;i<6;i++)stepF();   // stand
  WD.castSlot(p,p.kitIds.indexOf('stormaura'));I.u=1;
  for(let i=0;i<3*15+2;i++){yaw+=0.075;if(i===999)I.u=0;stepF();if(v==='behind'&&i%15===0)info.push(Math.round(p.x)+','+Math.round(p.y));}
  I.u=0;for(let i=0;i<30;i++)stepF();
  info.push(v+' frames '+n);}
WD.camHook=null;
return {info:info.join(' '),images};
