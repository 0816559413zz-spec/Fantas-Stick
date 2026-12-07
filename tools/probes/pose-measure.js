// Measure + shoot glide / lunge poses in body space (forward = facing): hands, head, feet offsets from the hips.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/pose-measure.js --timeout 600 --quiet   (?kit via HL arg: edit K)
const K=globalThis.PM_KIT||'0';
await HL.solo({kit:K,mode:'train'});for(let k=0;k<5&&WD.screen!=='game';k++){WD.hostStart();HL.step(30);await HL.sleep(500);}for(let i=0;i<600&&WD.G.ph!=='play';i++)HL.step(1);HL.step(30);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(1000);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),slot0=0,slot=id=>me.kitIds.indexOf(id),T=WD.THREE,images={},res={};
let bones={},o=HL.o();for(let i=0;i<120;i++){o=HL.o();bones={};o.g.traverse(n=>{if(n.isBone)bones[n.name]=n;});if(bones.hips&&bones.hand_R&&bones.head)break;HL.step(2);await HL.sleep(1000);}
const W=n=>{const v=new T.Vector3();n.getWorldPosition(v);return v;},r=x=>Math.round(x*100)/100;
const meas=(name,cam)=>{HL.cam(cam,{dist:3.4,h:1.0});const c=HL.snap(480);images['pm_'+name]=c.toDataURL('image/jpeg',0.85);
  const hip=W(bones.hips),a=o.g.rotation.y,f=new T.Vector3(Math.sin(a),0,Math.cos(a)),side=new T.Vector3().crossVectors(f,new T.Vector3(0,1,0)),out={};
  for(const k of ['head','hand_L','hand_R','foot_L','foot_R']){const d=W(bones[k]).sub(hip);out[k]=[r(d.dot(f)),r(d.y),r(d.dot(side))];}res[name]=out;};
HL.aim(me.ang,0.05);HL.step(10);
if(K==='0'){WD.castSlot(me,slot('firedash'));HL.step(2);meas('fire_gather','side');HL.step(6);meas('fire_whip','side');const p0=W(o.g);HL.step(20);const p1=W(o.g).sub(p0);p1.y=0;p1.normalize();const a0=o.g.rotation.y;res.travelVsFacing=[r(p1.x),r(p1.z),r(Math.sin(a0)),r(Math.cos(a0))];meas('fire_hold','side');meas('fire_back',null);
  WD.castSlot(me,slot('firedash'));HL.step(4);meas('fire_brake','side');HL.step(20);meas('fire_after','side');}
else{const c=Math.cos(me.ang),s=Math.sin(me.ang);
  WD.castSlot(me,slot('frostlunge'));HL.step(4);meas('lg_wind','side');HL.step(8);meas('lg_go','side');meas('lg_go_back',null);HL.step(10);meas('lg_end1','side');HL.step(4);meas('lg_end2','side');HL.step(14);meas('lg_after','side');
  for(const k in me.cd)me.cd[k]=0;HL.step(30);WD.castSlot(me,slot('permafrost'));HL.step(16);meas('pf_fly','side');meas('pf_back',null);}
res.errs=HL.errs;return {images,...res};
