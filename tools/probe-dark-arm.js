// Darkness BA: per-frame arm rotation probe (finds sudden arm spins). node tools/headless.js --game --url "index.html?nosw" --js tools/probe-dark-arm.js --timeout 200 --quiet
const q=new URLSearchParams(location.search),sec=+(q.get('seconds')||3.2);
for(let i=0;i<150&&!document.getElementById('btnSolo');i++)await HL.sleep(100);
await HL.solo({mode:'train',kit:String(WD.PATHS.findIndex(p=>p.id==='darkness'))});
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
await HL.sleep(600);HL.aim(0,0.05);HL.step(20);
const T=WD.THREE,ax=new T.Vector3(),pax=new T.Vector3(),rows=[],qa=new T.Quaternion(),ql=new T.Quaternion(),pa=new T.Quaternion(),pl=new T.Quaternion(),fa=new T.Quaternion(),pf=new T.Quaternion();
let first=true;
for(let f=0;f<Math.ceil(sec*60);f++){const t=f/60;HL.input({fire:t>0.2&&t<sec-0.8?1:0});HL.step(1);const o=HL.o();if(!o)continue;
  o.armR.getWorldQuaternion(qa);ax.set(0,-1,0).applyQuaternion(qa);o.armL.getWorldQuaternion(ql);const fb=o.g.getObjectByName(q.get('bone')||'forearm_R');if(fb)fb.getWorldQuaternion(fa);
  if(!first){const dR=2*Math.acos(Math.min(1,Math.abs(qa.dot(pa)))),dL=2*Math.acos(Math.min(1,Math.abs(ql.dot(pl)))),dF=fb?2*Math.acos(Math.min(1,Math.abs(fa.dot(pf)))):0;
    rows.push([+t.toFixed(3),+(dR*57.3).toFixed(1),+(dL*57.3).toFixed(1),+(dF*57.3).toFixed(1),+(f?ax.angleTo(pax)*57.3:0).toFixed(1),[+ax.x.toFixed(2),+ax.y.toFixed(2),+ax.z.toFixed(2)],+o.armR.rotation.x.toFixed(2),+o.armR.rotation.y.toFixed(2),+o.armR.rotation.z.toFixed(2)]);}
  first=false;pax.copy(ax);pa.copy(qa);pl.copy(ql);pf.copy(fa);if(f%20===0)await HL.sleep(0);}
return {rows:JSON.stringify(rows)};
