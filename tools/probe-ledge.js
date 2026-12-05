// Ledge grab probe on arena-test: walk at the 2.3 m box, jump, catch, hold W / jump to pull up → JSON trace
//  node tools/headless.js --game --url "index.html?nosw&playmap=arena-test" --js tools/probe-ledge.js --timeout 300 --quiet
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
const p=HL.me(),I=WD.INPUT,out={};HL.aim(-Math.PI/2,0.02);
const key=(u,d,l,r)=>{I.u=u;I.d=d;I.l=l;I.r=r;};
const run=(name,bx,by,mode)=>{p.x=bx;p.y=by+PRX+30;p.z=0;p.vz=0;p.ldg=null;p.ldgCd=0;key(0,0,0,0);HL.step(20);
  const tr=[];key(1,0,0,0);
  for(let i=0;i<150;i++){if(i===6)I.c.jp=(I.c.jp|0)+1;
    if(p.ldg&&p.ldg.ph===0&&mode==='jump'&&p.ldg.t>0.3)I.c.jp=(I.c.jp|0)+1;
    if(mode==='let'&&p.ldg)key(0,p.ldg.t>0.4?1:0,0,0);
    if(mode==='side'&&p.ldg)key(0,0,0,p.ldg.t>0.2?1:0);if(mode==='jump'&&p.ldg)key(0,0,0,0);
    HL.step(1);if(i%3===0)tr.push([i,Math.round(p.x),Math.round(p.y),Math.round(p.z*100)/100,p.ldg?p.ldg.ph:-1]);}
  key(0,0,0,0);out[name]={end:[Math.round(p.x),Math.round(p.y),Math.round(p.z*100)/100],tr:tr.filter((t,i)=>i%2===0).map(t=>t.join(',')).join(' ')};};
const PRX=8;
if(!location.search.includes('quick')){run('b23_W',640,100,'W');
run('b23_jump',640,100,'jump');
run('b26_W',700,100,'W');
run('b20_W',580,100,'W');}
run('b23_let',640,100,'let');
run('plat24_side',380,220,'side');
return {out,errs:HL.errs.slice(0,5)};
