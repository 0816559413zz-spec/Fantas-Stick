// Film Earth LMB / RMB / Stone Barrage: game camera, body (front 3/4) camera, impact camera. Frames er_<seg>_NNNN (30 fps, play at 15 fps = slow motion).
//   node tools/headless.js --game --url "http://localhost:8801/index.html?nosw" --js tools/probes/earth-rocks-film.js --timeout 900 --quiet
//   ffmpeg -y -framerate 15 -i shots/er_<seg>_%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 22 shots/er_<seg>.mp4
const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const p=HL.me(),I=WD.INPUT,G=WD.G,images={};
HL.step(20);HL.aim(0,-0.02);HL.step(10);
const only=location.hash.slice(1),want=n=>!only||only.split(',').includes(n);   // e.g. index.html?nosw#bar_impact,rmb_body
const white={};
const foe=WD.spawnBot(0,0,p.x+Math.cos(p.ang)*430,p.y+Math.sin(p.ang)*430);if(foe.ai)foe.ai.still=1;foe.inv=0;foe.hp=foe.maxHp=1e6;HL.step(10);
const cdz=()=>{for(const k in p.cd)p.cd[k]=0;p.erk=9;p.erRl=0;p.erRlAt=0;p.erSeq=null;foe.hp=foe.maxHp=1e6;foe.x=p.x+Math.cos(p.ang)*430;foe.y=p.y+Math.sin(p.ang)*430;if(foe.ai)foe.ai.still=1;};
const aimFoe=()=>{I.ax=foe.x;I.ay=foe.y;I.ah=1.1;};
const impactCam=cam=>{const fx=WD.tx(foe.x),fz=WD.tz(foe.y),gy=WD.groundH(foe.x,foe.y,0),c=Math.cos(p.ang),s=Math.sin(p.ang);cam.position.set(fx-c*3.2+s*3.2,gy+2.6,fz-s*3.2-c*3.2);cam.lookAt(fx,gy+0.8,fz);};
const bodyCam=cam=>{const c=Math.cos(p.ang),s=Math.sin(p.ang),fx=WD.tx(p.x),fz=WD.tz(p.y),gy=WD.groundH(p.x,p.y,0)+(p.z||0);cam.position.set(fx+s*3.0+c*1.8,gy+1.6,fz-c*3.0+s*1.8);cam.lookAt(fx+c*0.3,gy+0.95,fz+s*0.3);};
const film=(seg,N,cam,fn,stepN=2)=>{WD.camHook=cam==='game'?null:cam==='body'?bodyCam:impactCam;for(let i=0;i<N;i++){aimFoe();fn&&fn(i);HL.step(stepN);{const cv=HL.snap(560);images['er_'+seg+'_'+String(i).padStart(4,'0')]=cv.toDataURL('image/jpeg',0.82);const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let w=0;for(let q=0;q<d.length;q+=4)if(d[q]>250&&d[q+1]>250&&d[q+2]>248)w++;white[seg]=Math.max(white[seg]||0,+(w/(d.length/4)).toFixed(3));}}I.fire=0;I.sh=0;};
for(const cam of ['game','body','impact']){
  if(want('lmb_'+cam)){cdz();HL.step(40);film('lmb_'+cam,60,cam,i=>{I.fire=i>=3&&i<34?1:0;});HL.step(120);}
  if(want('rmb_'+cam)){cdz();HL.step(40);film('rmb_'+cam,60,cam,i=>{I.sh=i===3?1:0;});HL.step(120);}
  if(want('bar_'+cam)){cdz();HL.step(40);film('bar_'+cam,80,cam,i=>{if(i===3){const s=p.kitIds.indexOf('stonebarrage');WD.castSlot(p,s);}});HL.step(120);}
}
WD.camHook=null;
return {frames:Object.keys(images).length,peakWhite:white,errs:HL.errs,images};
