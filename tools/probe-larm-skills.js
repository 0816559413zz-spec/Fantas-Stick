// Free (left) hand travel per skill: casts Q/E/R/F/X for each class and measures how far each hand moves in body space
// during the cast, relative to the chest bone so torso twist does not count (bounding-box diagonal of the hand path). Low L/R ratio = stiff free arm.
//  node tools/headless.js --game --url "index.html?nosw" --js tools/probe-larm-skills.js --timeout 600 --quiet
//  optional: window.PROBE_CLS = ['water','storm'] before running (or edit CLS below)
for(let i=0;i<150&&!document.getElementById('btnSolo');i++)await HL.sleep(100);
const CLS=window.PROBE_CLS||['pyro','frost','storm','earth','wind','water','light','darkness','nature'];
const T=WD.THREE,out={};let first=true;
for(const cls of CLS){
  const path=WD.PATHS.findIndex(p=>p.id===cls);if(path<0)continue;
  if(first){await HL.solo({mode:'train',kit:String(path)});first=false;
    for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}}
  const me=HL.me();WD.setKit(me,String(path));me.kt=me.kit;HL.step(30);
  for(let i=0;i<60;i++){HL.step(1);if(HL.o()?.fileModel)break;await HL.sleep(30);}
  const o=HL.o(),m=o.fileModel;if(!m){out[cls]='no model';continue;}
  const hL=m.getObjectByName('hand_L'),hR=m.getObjectByName('hand_R'),ch=m.getObjectByName('chest')||m.getObjectByName('spine')||o.g,V=new T.Vector3();
  HL.aim(0,0.05);HL.step(40);
  const res={};
  for(const key of ['q','e','r','f','x']){
    for(const k in me.cd)me.cd[k]=0;me.ult=100;me.ug=100;me.mana=999;HL.step(20);
    const id=WD.parseKit?null:null;
    WD.INPUT.c[key]++;me.inp.c[key]=WD.INPUT.c[key];
    const bl=[1e9,1e9,1e9,-1e9,-1e9,-1e9],br=[...bl];let anim='';
    for(let i=0;i<96;i++){HL.step(1);if(o.caN)anim=o.caN;
      for(const [h,b] of [[hL,bl],[hR,br]]){h.getWorldPosition(V);ch.worldToLocal(V);b[0]=Math.min(b[0],V.x);b[1]=Math.min(b[1],V.y);b[2]=Math.min(b[2],V.z);b[3]=Math.max(b[3],V.x);b[4]=Math.max(b[4],V.y);b[5]=Math.max(b[5],V.z);}}
    const d=b=>Math.hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2]);
    res[key]={anim,L:+d(bl).toFixed(2),R:+d(br).toFixed(2)};
    HL.step(40);
  }
  out[cls]=res;
}
return {out:JSON.stringify(out),errs:HL.errs.slice(0,5)};
