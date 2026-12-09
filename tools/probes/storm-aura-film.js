// Storm powered Aura film (orb held: fast orbit, fierce arcs, shield panels; 2026-12-09). One view per run (edit V_ or copy):
//   node tools/headless.js --game --js tools/probes/storm-aura-film.js --timeout 600 --quiet
//   ffmpeg -framerate 15 -i shots/motion_saura_behind_%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 22 shots/storm_aura_behind.mp4
const V_='behind';
await HL.solo({kit:'2',mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<300&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const p=HL.me(),I=WD.INPUT;HL.step(30);
const cx=WD.MW?WD.MW/2:300,cy=WD.MH?WD.MH/2:540;p.x=cx;p.y=cy;p.z=0;HL.aim(0,0.02);HL.step(20);
const d1=HL.dummy(90,40),images={};let n=0;
WD.camHook=(cam)=>{const a=p.ang,c=Math.cos(a),s=Math.sin(a),fx=WD.tx(p.x),fz=WD.tz(p.y),gy=WD.groundH(p.x,p.y,0)+(p.z||0);
  if(V_==='behind')cam.position.set(fx-c*4.2,gy+2.4,fz-s*4.2),cam.lookAt(fx+c*1.5,gy+0.8,fz+s*1.5);
  else cam.position.set(fx+s*6+c*1.5,gy+2.2,fz-c*6+s*1.5),cam.lookAt(fx+c*.5,gy+0.9,fz+s*.5);};
const shot=()=>{images['motion_saura_'+V_+'_'+String(n++).padStart(4,'0')]=HL.snap(540).toDataURL('image/jpeg',0.8);};
const stepF=()=>{if(d1){d1.hp=d1.maxHp;}HL.step(4);shot();};
for(const k in p.cd)p.cd[k]=0;if(p.so)p.so.m=0;
for(let i=0;i<5;i++)stepF();
WD.castSlot(p,p.kitIds.indexOf('stormaura'));
for(let i=0;i<102;i++){I.u=i>40&&i<62?1:0;stepF();}   // 6.8 s: stand, short run, stand (shield stays 1.5 s after the aura)
I.u=0;WD.camHook=null;
return {frames:n,images};
