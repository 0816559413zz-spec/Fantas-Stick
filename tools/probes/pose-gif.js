// Pose smoother A/B film (js/35 PSM): one class, BA burst + every skill, smoother OFF then ON, same camera.
//   node tools/headless.js --game --url "index.html?nosw&cls=storm" --js tools/probes/pose-gif.js --timeout 600 --quiet
//   python tools/pack-motion-gif.py psm_storm_off --fps 30 ; python tools/pack-motion-gif.py psm_storm_on --fps 30
const q=new URLSearchParams(location.search),id=q.get('cls')||'pyro',path=WD.PATHS.findIndex(p=>p.id===id);
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const p=HL.me();HL.step(20);HL.aim(0,-0.02);HL.step(10);
const a0=p.ang,c=Math.cos(a0),s=Math.sin(a0);
WD.camHook=(cam)=>{const fx=WD.tx(p.x),fz=WD.tz(p.y),gy=WD.groundH(p.x,p.y,0)+(p.z||0);cam.position.set(fx+s*5+c*1.6,gy+2.0,fz-c*5+s*1.6);cam.lookAt(fx+c*0.6,gy+1.15,fz+s*0.6);};
const images={};let n=0,tag='';
const shot=()=>{const cv=HL.snap(420);images['motion_psm_'+id+'_'+tag+'_'+String(n++).padStart(3,'0')]=cv.toDataURL('image/jpeg',0.8);};
const run=(k,fn)=>{for(let i=0;i<k;i++){if(fn)fn(i);HL.step(1);shot();}};
for(const on of [false,true]){window.PSM_OFF=!on;tag=on?'on':'off';n=0;
  run(24,i=>HL.input({fire:i<16}));HL.input({fire:false});run(12);
  for(let sl=0;sl<4;sl++){p.cd[['q','e','r','f'][sl]]=0;try{WD.castSlot(p,sl);}catch(e){}run(45);}
  p.x+=0;}
window.PSM_OFF=false;
return {id,frames:n,images};
