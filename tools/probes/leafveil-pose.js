// Leafveil pose close-ups (side / back / front at mid-run) + bone positions in body space (g local: +z forward, -x right).
//   node tools/headless.js --game --url "http://127.0.0.1:PORT/index.html?nosw" --js tools/probes/leafveil-pose.js --timeout 600 --quiet
const P=WD.PATHS.findIndex(x=>x.id==='nature');await HL.solo({kit:String(P),mode:'train'});HL.step(30);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
for(let i=0;i<60&&!(HL.o().fileModel&&HL.o().fileModel.getObjectByName('hips')&&HL.o().fileModel.getObjectByName('hand_R'));i++){HL.step(2);await HL.sleep(1000);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,o=HL.o(),images={},cells=[];
for(const e of WD.G.en||[]){e.x=-9999;e.y=-9999;}
me.x=300;me.y=500;me.ang=0;HL.aim(0,0);HL.step(20);
const sl=(me.kitIds||[]).indexOf('leafveil');me.cd.q=me.cd.e=me.cd.r=me.cd.f=0;
const names=['head','hand_R','hand_L','forearm_L','upper_arm_R','upper_arm_L','hips','foot_R','foot_L','knee_R','shin_R','chest'];
const rep=()=>{const q=o.g.quaternion.clone().invert(),r={};const base=o.g.position.clone();
  for(const n of names){const b=o.fileModel.getObjectByName(n);if(!b)continue;const v=b.getWorldPosition(o.g.position.clone()).sub(base).applyQuaternion(q);r[n]=[+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2)];}return r;};
WD.castSlot(me,sl);I.u=1;
const bones={};
for(let i=0;i<150;i++){HL.step(1);if(i===90)bones.run=rep();}
for(const v of ['side','back','front','q34']){HL.cam(v,{dist:4.2,h:1.1,look:[0,.9,0]});for(let k=0;k<3;k++)HL.step(2);
  cells.push({c:HL.snap(520),label:v});}
HL.cam(null);
images.lv_pose=HL.sheet(cells,2);
const mats=[];o.g.traverse(m=>{if(m.isMesh&&m.visible)mats.push((m.name||'?')+':'+(m.material.type||'')+':'+(m.material.opacity)+':'+(m.material.color?m.material.color.getHexString():''));});
return {bones:Object.fromEntries(Object.entries(bones.run).map(([k,v])=>[k,v.join(',')])),mats:mats.slice(0,40),lv:o.nkLv&&{f:o.nkLv.f,a:o.nkLv.a,w:o.nkLv.w},images};
