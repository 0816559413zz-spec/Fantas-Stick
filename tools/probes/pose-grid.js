// Grid search glide arm angles: hand offset (forward, up, side) from the hips while gliding
await HL.solo({kit:'0',mode:'train'});for(let k=0;k<5&&WD.screen!=='game';k++){WD.hostStart();HL.step(30);await HL.sleep(500);}for(let i=0;i<600&&WD.G.ph!=='play';i++)HL.step(1);HL.step(30);
let o=HL.o(),bones={};for(let i=0;i<120;i++){o=HL.o();bones={};o.g?.traverse(n=>{if(n.isBone)bones[n.name]=n;});if(bones.hips&&bones.hand_R&&bones.upper_arm_R)break;HL.step(2);await HL.sleep(1000);}
const me=HL.me(),T=WD.THREE,r=x=>Math.round(x*100)/100,W=n=>{const v=new T.Vector3();n.getWorldPosition(v);return v;};
if(!bones.upper_arm_R)return {names:Object.keys(bones).join(),fm:!!o?.fileModel,scr:WD.screen,ph:WD.G?.ph,o:!!o,me:!!HL.me(),kit:HL.me()?.kitIds};WD.castSlot(me,me.kitIds.indexOf('firedash'));HL.step(24);const out=[];me.fdG=99;
for(const x of [-1.5,-0.8,0,0.6,1.0,1.4]){for(const z of [0.1,0.4,0.8]){GLP.armX=x;GLP.armZ=z;HL.step(14);HL.snap(64);
  const hip=W(bones.hips),a=o.g.rotation.y,f=new T.Vector3(Math.sin(a),0,Math.cos(a)),sd=new T.Vector3().crossVectors(f,new T.Vector3(0,1,0)),d=W(bones.hand_R).sub(hip),sh=W(bones.upper_arm_R).sub(hip);
  out.push([x,z,r(d.dot(f)),r(d.y),r(d.dot(sd)),'sh',r(sh.dot(f)),r(sh.y),r(sh.dot(sd))]);}}
for(const k in me.cd)me.cd[k]=0;return {names:Object.keys(bones).join(),out:out.map(a=>a.join(' '))};
