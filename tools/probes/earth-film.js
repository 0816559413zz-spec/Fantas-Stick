// Earth moves film (game-ish camera, front-side): BA taps, right-click volley, every Earth skill, reload.
//   node tools/headless.js --game --url "index.html?nosw&cls=earth" --js tools/probes/earth-film.js --timeout 900 --quiet
//   ffmpeg -framerate 30 -i shots/motion_efilm_%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 22 shots/earth_film.mp4
const id='earth',path=WD.PATHS.findIndex(p=>p.id===id);
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const p=HL.me();HL.step(20);HL.aim(0,-0.02);HL.step(10);
const a0=p.ang,c=Math.cos(a0),s=Math.sin(a0),side=window.__side??1;
WD.camHook=(cam)=>{const fx=WD.tx(p.x),fz=WD.tz(p.y),gy=WD.groundH(p.x,p.y,0)+(p.z||0);cam.position.set(fx+s*3.0*side+c*1.6,gy+1.6,fz-c*3.0*side+s*1.6);cam.lookAt(fx+c*0.3,gy+0.95,fz+s*0.3);};
const images={},marks=[];let n=0;
const shot=()=>{images['motion_efilm_'+String(n++).padStart(4,'0')]=HL.snap(560).toDataURL('image/jpeg',0.82);};
const run=(k,fn)=>{for(let i=0;i<k;i++){if(fn)fn(i);HL.step(2);shot();}};
const mark=t=>marks.push(n+':'+t);
run(6);mark('BA');run(45,i=>HL.input({fire:i<30}));HL.input({fire:false});run(8);
mark('fan');run(30,i=>{WD.INPUT.sh=i<2?1:0;});WD.INPUT.sh=0;run(6);
const SL=WD.SPELL_LIST.filter(x=>x.path===p.pathIdx&&!x.ult&&!x.retired).map(x=>x.id);const k0=p.kitIds[0];
for(const sid of SL){if(sid==='rampart')continue;p.kitIds[0]=sid;p.cd.q=0;p.erk=9;mark(sid);run(sid==='rocksurf'?70:50,i=>{if(i===0){try{WD.castSlot(p,0);}catch(e){}}});p.x=p.x;run(6);}
p.kitIds[0]=k0;p.erk=0.6;mark('reload');run(70,i=>HL.input({fire:i<3}));HL.input({fire:false});
return {frames:n,marks:marks.join(' '),images};
