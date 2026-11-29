// Darkness BA: chest vs head yaw relative to the body (deg) per 0.05 s, holding fire (both swings). node tools/headless.js --game --url "index.html?nosw" --js tools/probe-dark-head.js --quiet
for(let i=0;i<150&&!document.getElementById('btnSolo');i++)await HL.sleep(100);
await HL.solo({mode:'train',kit:String(WD.PATHS.findIndex(p=>p.id==='darkness'))});
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
await HL.sleep(600);HL.aim(0,0.05);HL.step(20);
const T=WD.THREE,o=HL.o(),m=o.fileModel,ch=m.getObjectByName('chest')||m.getObjectByName('spine'),hd=m.getObjectByName('head'),q=new T.Quaternion(),g=new T.Quaternion(),f=new T.Vector3(),rows=[];
const yaw=b=>{b.getWorldQuaternion(q);o.g.getWorldQuaternion(g);q.premultiply(g.invert());f.set(0,0,1).applyQuaternion(q);return Math.atan2(f.x,f.z)*57.3;};
const y0c=yaw(ch),y0h=yaw(hd);
for(let i=0;i<180;i++){const t=i/60;HL.input({fire:t>0.1&&t<2.2?1:0});HL.step(1);if(i%3===0)rows.push([+t.toFixed(2),o.darkBaSide??0,Math.round(yaw(ch)-y0c),Math.round(yaw(hd)-y0h)]);}
return {rows:JSON.stringify(rows)};
