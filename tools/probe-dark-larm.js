// Darkness BA: left arm geometry in body space (+x left, +z front) while holding fire. upper = shoulder->elbow dir, fore = elbow->hand dir, bend deg.
//  node tools/headless.js --game --url "index.html?nosw" --js tools/probe-dark-larm.js --timeout 300 --quiet
for(let i=0;i<150&&!document.getElementById('btnSolo');i++)await HL.sleep(100);
await HL.solo({mode:'train',kit:String(WD.PATHS.findIndex(p=>p.id==='darkness'))});
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
await HL.sleep(600);HL.aim(0,0.05);HL.step(20);
const T=WD.THREE,o=HL.o(),m=o.fileModel,fa=m.getObjectByName('forearm_L'),ua=fa.parent,hd=m.getObjectByName('hand_L');
const S=new T.Vector3(),E=new T.Vector3(),H=new T.Vector3(),rows=[],r=v=>[+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2)];
for(let i=0;i<180;i++){const t=i/60;HL.input({fire:t>0.1&&t<2.2?1:0});HL.step(1);
  if(i%4===0){ua.getWorldPosition(S);fa.getWorldPosition(E);hd.getWorldPosition(H);o.g.worldToLocal(S);o.g.worldToLocal(E);o.g.worldToLocal(H);
    const u=E.clone().sub(S).normalize(),f=H.clone().sub(E).normalize();rows.push([+t.toFixed(2),o.darkBaSide??0,r(u),r(f),Math.round(u.angleTo(f)*57.3),r(H)]);}}
return {names:ua.name+'>'+fa.name+'>'+hd.name,rows:JSON.stringify(rows)};
