// node tools/headless.js --game --url "index.html?nosw&playmap=arena-test&student=B" --js tools/capture-student-b.js --w 560 --h 520 --timeout 600 --quiet
const sample=new URLSearchParams(location.search).get('sample')==='test';
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
if(WD.SHR)WD.SHR.on=false;
await HL.sleep(500);HL.freeze();
for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
const p=HL.me(),T=WD.THREE,I=WD.INPUT;
WD.setKit(p,'3');HL.step(3);
for(let i=0;i<300&&!HL.o()?.splitCoat;i++){HL.step(1);await HL.sleep(25);}
const o=HL.o();
if(!o?.splitCoat)throw Error('B missing');
// Empty flat lane in this disposable solo capture only.
WD.OBS.length=0;
const start=[520,480];
p.x=start[0];p.y=start[1];
WD.CANIM.student_reach={d:1.65,st:0,nc:1,k:[
 [.21,-.74,-.61,-.32,.08,-1.1,.54,.065,-.085,'s'],
 [.32,-.9,-.53,-.16,.11,-.86,.62,.04,-.11,'s'],
 [.49,-1.38,-.25,.285,.24,.42,.55,-.094,-.115,'o'],
 [.64,-1.34,-.29,.26,.21,.34,.6,-.08,-.11,'s'],
 [.82,-1.28,-.41,.19,.1,-.18,.49,-.035,-.06,'s'],
 [1,-.57,-.4,0,.02,-.55,.43,0,0,'s']],j:[
 [.23,.37,.55,1.08,-.34,-.04,-.18,.18],
 [.48,.87,.23,.92,-.82,.24,-.26,.22],
 [.65,.82,.2,.9,-.78,.22,-.24,.21],
 [1,.16,.13,.68,-.1,.1,-.08,.08]]};

HL.aim(Math.PI/2,0);WD.yaw0=Math.PI/2;
HL.step(12);
const log={},r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1.47,1.47,1.47,-1.47,.01,30);
scene.background=new T.Color(0xe0dcd8);
scene.add(new T.HemisphereLight(0xfffafa,0xfbd9d1,1.55));
for(const [x,y,z,c,k] of [[4,6,3,0xfff4e6,2],[-3,4,-4,0xcce3ff,2.4]]){
 const l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l);
}
const base=new T.Group();scene.add(base);base.matrixAutoUpdate=false;
const shade=new T.Mesh(new T.CircleGeometry(.53,48),new T.MeshBasicMaterial({color:0x392937,transparent:true,opacity:.14}));
shade.rotation.x=-Math.PI/2;scene.add(shade);
const w=338; r.setSize(w*3,w);r.setScissorTest(true);

const parent=o.fileModel.parent, model=o.fileModel;
const render=WD.gl.render;
WD.gl.render=()=>{};
const angles=[.52,-Math.PI/2,Math.PI-.22];
function photo(name,i){
 o.g.updateMatrixWorld(true);
 const inv=new T.Matrix4().makeRotationY(-o.g.rotation.y);
 inv.multiply(new T.Matrix4().makeTranslation(-o.g.position.x,-o.g.position.y,-o.g.position.z));
 base.matrix.multiplyMatrices(inv,parent.matrixWorld);
 const h=Math.max(0,p.z-WD.groundH(p.x,p.y,p.z));
 base.matrix.elements[13]+=h*.61;
 shade.position.y=-h*.39;
 if(name==='jump'){cam.zoom=.69;shade.material.opacity=.14/(1+h);}
 else {cam.zoom=1;shade.material.opacity=.14;}
 cam.updateProjectionMatrix();
 base.add(model);
 for(let a=0;a<3;a++){
   const ang=angles[a];cam.position.set(6*Math.sin(ang),a===2?2.7:1.65,6*Math.cos(ang));cam.lookAt(0,name==="jump"?1.31:1.04,0);
   r.setViewport(w*a,0,w,w);r.setScissor(w*a,0,w,w);r.render(scene,cam);
 }
 parent.add(model);
 return r.domElement.toDataURL('image/jpeg',.95);
}
for(const [name,n] of Object.entries({walk:36,run:36,jump:44,twist:38})){
 I.u=0;p.x=start[0];p.y=start[1];p.mvx=p.mvy=0;p.buffs.spd=1;
 HL.step(24);
 const rec=log[name]={clips:{},peak:0,pose:0,travel:0};
 for(let i=0;i<n;i++){
   I.u=+(name==='walk'||name==='run');
   if(name==='walk')p.buffs.spd=.32;
   if(name==='jump'&&i===4)I.c.jp=(I.c.jp||0)+1;
   if(name==='twist'&&i===2){o.caN='student_reach';o.caT=0;o.cpT=0;}
   HL.step(3);
   rec.clips[o.anim.curName]=(rec.clips[o.anim.curName]||0)+1;
   rec.peak=Math.max(rec.peak,p.z);rec.travel=Math.hypot(p.x-start[0],p.y-start[1]);if(o.caN)rec.pose++;
   if(!sample||i%6===0){
     const id='studentFinal_'+name+'_'+String(i).padStart(3,'0');
     const res=await fetch('/api/shot?name='+id,{method:'POST',body:photo(name,i)});
     if(!res.ok)throw Error('frame '+id);
   }
 }
}
WD.gl.render=render;
r.dispose();
if(HL.errs.length)throw Error(HL.errs[0]);
return {log,kit:p.pathIdx};
