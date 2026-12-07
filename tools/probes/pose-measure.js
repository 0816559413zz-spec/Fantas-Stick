// measure glide pose in body space: forward = local direction of travel; hand/head offsets from the hips
await HL.solo({kit:'0',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),o=HL.o(),slot=id=>me.kitIds.indexOf(id),T=WD.THREE||THREE;
const bones={};o.g.traverse(n=>{if(n.isBone)bones[n.name]=n;});
const W=n=>{const v=new T.Vector3();n.getWorldPosition(v);return v;};
const meas=()=>{HL.snap(160);const hip=W(o.g),out={};const p0=W(o.g);
  for(const k of Object.keys(bones).filter(k=>/hand|head|foot|spine|chest|neck/i.test(k)))out[k]=W(bones[k]);return {hip,out};};
HL.step(10);WD.castSlot(me,slot('firedash'));HL.step(4);
const a=W(o.g).clone();HL.step(16);const m=meas();const b=W(o.g);
const f=new T.Vector3().subVectors(b,a);f.y=0;f.normalize();const up=new T.Vector3(0,1,0),side=new T.Vector3().crossVectors(f,up);
const r=x=>Math.round(x*100)/100,res={names:Object.keys(bones).slice(0,60).join(',')};
for(const k in m.out){const d=m.out[k].clone().sub(m.hip);res[k]=[r(d.dot(f)),r(d.y),r(d.dot(side))];}
res.arm=[r(o.armR.rotation.x),r(o.b.rotation.x)];return res;
