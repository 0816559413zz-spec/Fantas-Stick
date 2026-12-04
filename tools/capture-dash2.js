// Shared Dash (js/09-dash2.js) capture: ground dash x2 (2nd = roll), then jump + air dash x2 (no falling).
//   python tools/serve.py 8765, then
//   node tools/headless.js --game --url "index.html?nosw&kit=6" --js tools/capture-dash2.js --timeout 300 --quiet
//   python tools/pack-motion-gif.py dash2 --fps 20
const q=new URLSearchParams(location.search),kit=q.get('kit')||'6';
await HL.solo({kit});
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
await HL.sleep(400);HL.aim(0,0.12);HL.step(30);
const p=HL.me(),G=WD.G;
HL.cam('side',{dist:7,h:1.8,look:[0,1.0,0.3]});
const images={},log=[];let n=0;
const shot=lbl=>{const c=HL.snap(560),ctx=c.getContext('2d');ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(0,0,c.width,24);ctx.font='bold 14px sans-serif';ctx.fillStyle='#fff';
  ctx.fillText(lbl+'  z='+(p.z||0).toFixed(2)+'  cd='+(p.cd.dodge||0).toFixed(1),8,17);images['motion_dash2_'+String(n++).padStart(3,'0')]=c.toDataURL('image/jpeg',0.86);};
const press=()=>{WD.INPUT.c.sp=(WD.INPUT.c.sp|0)+1;};
const run=async(lbl,frames,at)=>{for(let f=0;f<frames;f++){if(at[f])at[f]();HL.step(2);shot(lbl);
  log.push([lbl,f,+(p.z||0).toFixed(2),p.dash>0?1:0,p.d2f|0,+(p.cd.dodge||0).toFixed(2)]);if(f%10===0)await HL.sleep(0);}};
HL.input({r:true});
await run('ground dash x2',40,{4:press,14:press,26:press});   // 3rd press should be blocked by the 2 s cooldown
HL.input({r:false});
await run('wait',30,{});
const tJump=()=>{WD.INPUT.c.jp=(WD.INPUT.c.jp|0)+1;};
HL.input({l:true});
await run('air dash x2',46,{2:tJump,10:press,20:press});
HL.input({l:false});
await run('land',16,{});
if(HL.errs.length)throw new Error(HL.errs.join('\n'));
return {frames:n,log:log.filter((r,i)=>i%2===0),images};
