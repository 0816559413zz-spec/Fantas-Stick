// Shared Dash (js/09-dash2.js) capture: first dash 3 ways (part 1); ground dash x2 = jump flip, jump + air dash x2 = jump flip (part 2).
//   python tools/serve.py 8765, then
//   node tools/headless.js --game --url "index.html?nosw&kit=6&part=1" --js tools/capture-dash2.js --timeout 400 --quiet   (part=2 for the jump flip + air dash)
//   python tools/pack-motion-gif.py dash2a --fps 20   (dash2b)
const q=new URLSearchParams(location.search),kit=q.get('kit')||'6',part=q.get('part')||'1',TAG=part==='1'?'dash2a':'dash2b';   // part 1 = first dash in 3 directions, part 2 = jump flip + air dash
await HL.solo({kit});
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
await HL.sleep(400);HL.aim(0,0.12);HL.step(30);
const p=HL.me(),G=WD.G;
{const a0=p.ang,c=Math.cos(a0),s=Math.sin(a0);let cx=p.x,cy=p.y,cz=p.z||0;   // steady side camera from the sim position (HL.cam follows the model rotation, which spins in the flip)
  WD.camHook=(cam)=>{cx+=(p.x-cx)*0.15;cy+=(p.y-cy)*0.15;cz+=((p.z||0)-cz)*0.1;const fx=WD.tx(cx),fz=WD.tz(cy),gy=WD.groundH(cx,cy,0)+cz*0.5;
    cam.position.set(fx+s*7.5-c*1.2,gy+2.0,fz-c*7.5-s*1.2);cam.lookAt(fx,gy+1.2,fz);};}
const images={},log=[];let n=0;
const shot=lbl=>{const c=HL.snap(560),ctx=c.getContext('2d');ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(0,0,c.width,24);ctx.font='bold 14px sans-serif';ctx.fillStyle='#fff';
  ctx.fillText(lbl+'  z='+(p.z||0).toFixed(2)+'  cd='+(p.cd.dodge||0).toFixed(1),8,17);images['motion_'+TAG+'_'+String(n++).padStart(3,'0')]=c.toDataURL('image/jpeg',0.86);};
const press=()=>{WD.INPUT.c.sp=(WD.INPUT.c.sp|0)+1;};
const fresh=()=>{p.d2n=0;p.d2cd=0;};   // test only: skip the chain window / cooldown between demos (keeps the capture short)
const run=async(lbl,frames,at)=>{for(let f=0;f<frames;f++){if(at[f])at[f]();HL.step(2);shot(lbl);
  log.push([lbl,f,+(p.z||0).toFixed(2),p.dash>0?1:0,p.d2f|0,+(p.cd.dodge||0).toFixed(2)]);if(f%10===0)await HL.sleep(0);}};
const one=async(dir,lbl)=>{fresh();HL.input({[dir]:true});await run(lbl,12,{2:press});HL.input({[dir]:false});await run(lbl,8,{});await run('wait',8,{});};
if(part==='1'){await one('u','dash 1 forward');await one('d','dash 1 back');await one('l','dash 1 left');}else{
fresh();HL.input({u:true});
await run('dash x2 (2nd = jump flip)',48,{2:press,12:press,40:press});   // 3rd press blocked by the 2 s cooldown
HL.input({u:false});
await run('wait',6,{});
const tJump=()=>{WD.INPUT.c.jp=(WD.INPUT.c.jp|0)+1;};
fresh();HL.input({u:true});
await run('air dash x2',44,{2:tJump,10:press,20:press});
HL.input({u:false});
await run('land',8,{});}
if(HL.errs.length)throw new Error(HL.errs.join('\n'));
return {frames:n,log:log.filter((r,i)=>i%2===0),images};
