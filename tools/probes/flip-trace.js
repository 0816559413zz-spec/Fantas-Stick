// Dash 2 flip per-frame trace (sim height, model height, spin angle, step size) to find jerks.
//   node tools/headless.js --game --url "index.html?nosw&playmap=arena-test" --js tools/probes/flip-trace.js --timeout 300 --quiet
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
for(let i=0;i<300&&!(HL.o()&&HL.o().fileModel);i++){HL.step(1);await HL.sleep(20);}
const p=HL.me(),I=WD.INPUT,T=WD.THREE;
p.x=260;p.y=540;p.z=0;HL.aim(0,0.02);HL.step(40);
const up=new T.Vector3(),rows=[];let prev=null;
for(let i=0;i<130;i++){I.u=i<80?1:0;if(i===6)I.c.sp=(I.c.sp|0)+1;if(i===(window.__f2||46))I.c.sp=(I.c.sp|0)+1;HL.step(1);
  const o=HL.o(),g=o.g;up.set(0,1,0).applyQuaternion(g.quaternion);const ang=Math.atan2(up.x*Math.cos(0)+up.z*Math.sin(0),up.y);
  const hp=new T.Vector3(),w=new T.Vector3();const BN=['hips','chest','head','foot_L','foot_R','hand_L','hand_R'];for(const n of BN){const b=o.fileModel.getObjectByName(n);if(b){b.getWorldPosition(w);hp.add(w);}}hp.multiplyScalar(1/BN.length);   // rough body centre
  const r={i,z:+p.z.toFixed(2),gy:+g.position.y.toFixed(2),hipY:+hp.y.toFixed(2),ang:Math.round(Math.atan2(Math.hypot(up.x,up.z)*Math.sign(up.x||1),up.y)*57),d2:p.d2?p.d2[1]:0};
  if(prev){r.dHip=+(hp.y-prev.hy).toFixed(3);r.dx=+(hp.x-prev.hx).toFixed(3);r.sx=+((p.x-prev.px)/20).toFixed(3);}prev={hy:hp.y,hx:hp.x,px:p.x};rows.push(r);}
return {rows:rows.map(r=>JSON.stringify(r)).join('\n')};
