// Earth rock ring film: empty the ring with BA, reload, throw 3, regen. Camera behind-left to see the back ring.
//   node tools/headless.js --game --url "index.html?nosw&cls=earth" --js tools/probes/earth-ring-gif.js --timeout 600 --quiet
const id='earth',path=WD.PATHS.findIndex(p=>p.id===id);
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const p=HL.me();HL.step(20);HL.aim(0,-0.02);HL.step(10);
const a0=p.ang,c=Math.cos(a0),s=Math.sin(a0);
WD.camHook=(cam)=>{const fx=WD.tx(p.x),fz=WD.tz(p.y),gy=WD.groundH(p.x,p.y,0)+(p.z||0);cam.position.set(fx-c*2.9-s*1.7,gy+1.9,fz-s*2.9+c*1.7);cam.lookAt(fx+c*0.2,gy+1.1,fz+s*0.2);};
const images={},log=[];let n=0;
const shot=()=>{const cv=HL.snap(440);images['motion_ering_'+String(n++).padStart(3,'0')]=cv.toDataURL('image/jpeg',0.8);};
const run=(k,fn)=>{for(let i=0;i<k;i++){if(fn)fn(i);HL.step(2);shot();if(i%10===0)log.push(Math.round(p.erk*10)/10);}};
run(8);
for(let i=0;i<200&&!(p.erRl>0);i++)run(1,()=>HL.input({fire:true}));HL.input({fire:false});const rl=n;   // empty the ring → reload
run(60);
let k=0;run(40,i=>HL.input({fire:i<14}));HL.input({fire:false});   // throw a few
run(50);
return {frames:n,rl,log:log.join(' '),images};
