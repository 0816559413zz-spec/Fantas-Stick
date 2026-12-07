// Stone Mark v2 (stomp + spike line) and Mud Swamp v3 (mud wave) film. One training dummy 25 m ahead for the spike hit.
//   node tools/headless.js --game --url "index.html?nosw&cls=earth" --js tools/probes/earth-mark-mud.js --timeout 900 --quiet
const id='earth',path=WD.PATHS.findIndex(p=>p.id===id);
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const p=HL.me();HL.step(20);HL.aim(0,-0.02);HL.step(10);
const a0=p.ang,c=Math.cos(a0),s=Math.sin(a0);
const E=WD.G.en||[];E.forEach((e,i)=>{if(i===0){e.x=p.x+c*500;e.y=p.y+s*500;}else{e.x=-9999;e.y=-9999;}});
let mode='side';
WD.camHook=(cam)=>{const fx=WD.tx(p.x),fz=WD.tz(p.y),gy=WD.groundH(p.x,p.y,0);
  if(mode==='side'){cam.position.set(fx+s*4.2-c*1.2,gy+2.2,fz-c*4.2-s*1.2);cam.lookAt(fx+c*1.2,gy+0.9,fz+s*1.2);}
  else if(mode==='line'){cam.position.set(fx+s*10+c*5,gy+5,fz-c*10+s*5);cam.lookAt(fx+c*15,gy+0.6,fz+s*15);}
  else if(mode==='hit'){const dx=E[0].x,dy=E[0].y,hx=WD.tx(dx),hz=WD.tz(dy);cam.position.set(hx+s*5-c*3,gy+2.4,hz-c*5-s*3);cam.lookAt(hx-c*2,gy+1,hz-s*2);}
  else{cam.position.set(fx-c*3.5+s*3.5,gy+3.6,fz-s*3.5-c*3.5);cam.lookAt(fx+c*7,gy,fz+s*7);}};
const images={},marks=[],log=[];let n=0;
const shot=()=>{images['motion_emm_'+String(n++).padStart(4,'0')]=HL.snap(600).toDataURL('image/jpeg',0.84);};
let pin=1;const pinD=()=>{if(pin&&E[0]){E[0].x=p.x+c*500;E[0].y=p.y+s*500;E[0].vx=E[0].vy=0;}};
const run=(k,fn)=>{for(let i=0;i<k;i++){if(fn)fn(i);pinD();HL.step(1);pinD();HL.step(1);shot();}};
p.kitIds[0]='stonemark';p.cd.q=0;const hp0=E[0]?E[0].hp:0;
mode='side';marks.push(n+':mark-side');run(36,i=>{if(i===2)WD.castSlot(p,0);});
p.cd.q=0;mode='line';marks.push(n+':mark-line');run(50,i=>{if(i===2)WD.castSlot(p,0);});
p.cd.q=0;HL.step(30);mode='hit';marks.push(n+':mark-hit');run(50,i=>{if(i===2)WD.castSlot(p,0);});
log.push('dummy hp '+hp0+' -> '+(E[0]?E[0].hp:'-')+' stun '+(E[0]?E[0].stun:'-'));
pin=0;E[0].x=-9999;p.kitIds[0]='mudswamp';p.cd.q=0;HL.step(60);mode='side';marks.push(n+':mud-side');run(45,i=>{if(i===2)WD.castSlot(p,0);});
p.cd.q=0;HL.step(300);mode='mud';marks.push(n+':mud-top');run(45,i=>{if(i===2)WD.castSlot(p,0);});
return {frames:n,marks:marks.join(' '),log:log.join(' '),images};
