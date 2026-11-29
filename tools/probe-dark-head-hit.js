// Darkness BA: right hand / forearm / wand-tip distance to the head per 0.033 s (finds the hand passing through the head).
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probe-dark-head-hit.js --quiet
for(let i=0;i<150&&!document.getElementById('btnSolo');i++)await HL.sleep(100);
await HL.solo({mode:'train',kit:String(WD.PATHS.findIndex(p=>p.id==='darkness'))});
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
await HL.sleep(600);HL.aim(0,0.05);HL.step(20);
const T=WD.THREE,o=HL.o(),m=o.fileModel,B=n=>m.getObjectByName(n),hd=B('head'),hr=B('hand_R'),fr=B('forearm_R'),ua=B('upper_arm_R');
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),e=new T.Vector3(),rows=[];
const seg=(p,q,x)=>{const d=q.clone().sub(p),t=Math.max(0,Math.min(1,x.clone().sub(p).dot(d)/d.lengthSq()));return p.clone().addScaledVector(d,t).distanceTo(x);};
for(let i=0;i<270;i++){const t=i/60;HL.input({fire:(t>0.1&&t<0.2)||(t>1.45&&t<1.55)?1:0});HL.step(1);
  if(i%2===0){hd.getWorldPosition(a);a.y+=.12;hr.getWorldPosition(b);fr.getWorldPosition(c);ua.getWorldPosition(e);
    rows.push([+t.toFixed(2),o.darkBaSide,+b.distanceTo(a).toFixed(2),+Math.min(seg(c,b,a),seg(e,c,a)).toFixed(2)]);}}
return {rows:JSON.stringify(rows)};
