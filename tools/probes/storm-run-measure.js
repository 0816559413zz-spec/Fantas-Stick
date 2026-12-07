// Storm Aura run: walk speed x1.8 check + bone positions in body space (forward = travel).
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/storm-run-measure.js --timeout 600 --quiet
await HL.solo({kit:'2',mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<300&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const p=HL.me(),I=WD.INPUT,T=WD.THREE,out={};
HL.step(30);HL.aim(0,0.02);let o;
const reset=()=>{p.x=200;p.y=540;p.z=0;I.u=0;HL.step(30);};
reset();I.u=1;HL.step(40);out.walk=Math.hypot(p.mvx,p.mvy).toFixed(1);out.wx=p.x;I.u=0;HL.step(30);
reset();const k=p.kitIds.indexOf('stormaura');p.cd.q=p.cd.e=p.cd.r=p.cd.f=0;out.slot=k;
WD.castSlot(p,k);out.aura=!!p.soAura;I.u=1;HL.step(40);out.run=Math.hypot(p.mvx,p.mvy).toFixed(1);out.rx=p.x;out.mm=p.soAura&&WD.PLAY?1:0;
// blocked attacks: fire + another skill while aura
const so=p.so;HL.input({fire:true});HL.step(30);HL.input({fire:false});out.baBlocked=p.so.m===0&&!p.soThW;
o=HL.o();const W=n=>{const v=new T.Vector3();n.getWorldPosition(v);return v;};
const bones={};o.fileModel.traverse(n=>{if(n.isBone)bones[n.name]=n;});
HL.step(2);HL.snap(120);
const hip=W(bones.hips||o.g),hp=W(o.g);HL.step(1);const a=W(o.g);HL.step(2);const b=W(o.g);
const f=new T.Vector3().subVectors(b,a);f.y=0;f.normalize();const side=new T.Vector3().crossVectors(f,new T.Vector3(0,1,0));
const r=x=>Math.round(x*100)/100;
for(const nm of ['head','neck','chest','hand_R','hand_L','foot_R','foot_L','shin_R','forearm_R']){if(!bones[nm])continue;const d=W(bones[nm]).sub(W(bones.hips||o.g));out[nm]=[r(d.dot(f)),r(d.y),r(d.dot(side))];}
out.armR=r(o.armR.rotation.x);out.bx=r(o.b.rotation.x);out.legs=[r(o.legs[0].rotation.x),r(o.legs[1].rotation.x)];out.bones=Object.keys(bones).join(',');
const samp=[];for(let i=0;i<8;i++){HL.step(3);const hipW=W(bones.hips),q=nm=>{const d=W(bones[nm]).sub(hipW);return [r(d.dot(f)),r(d.y),r(d.dot(side))].join("/")};samp.push([q("hand_R"),q("hand_L"),q("head"),q("foot_R"),q("foot_L"),r(o.armL.rotation.x)].join(" "));}
out.samp=samp;I.u=0;
return out;
