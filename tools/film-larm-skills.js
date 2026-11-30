// Contact sheets of skill casts seen from the front-left, to judge the free (left) arm. One sheet per class -> shots/larm_<cls>.jpg
//  node tools/headless.js --game --url "index.html?nosw" --js tools/film-larm-skills.js --timeout 600 --quiet
//  URL params override: &cls=earth,frost &keys=e,q &w=480 &tag=larm2 &times=0.1,0.25,0.4 &cols=3
for(let i=0;i<150&&!document.getElementById('btnSolo');i++)await HL.sleep(100);
const Q=new URLSearchParams(location.search),L=(k,d)=>Q.get(k)?Q.get(k).split(','):d;
const CLS=L('cls',['frost','earth','storm','water']),KEYS=L('keys',['q','e','r','f','x']),TAG=Q.get('tag')||'larm';
const TIMES=L('times',[0.08,0.2,0.32,0.45,0.6,0.8]).map(Number),W=+(Q.get('w')||260),COLS=+(Q.get('cols')||TIMES.length);
const images={};let first=true;
for(const cls of CLS){
  const path=WD.PATHS.findIndex(p=>p.id===cls);if(path<0)continue;
  if(first){await HL.solo({mode:'train',kit:String(path)});first=false;
    for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}}
  const me=HL.me();WD.setKit(me,String(path));me.kt=me.kit;HL.step(30);
  for(let i=0;i<60;i++){HL.step(1);if(HL.o()?.fileModel)break;await HL.sleep(30);}
  HL.aim(0,0.05);HL.step(40);
  {const off=L('off',[3.4,1.2,3.4]).map(Number);   // character faces +x: +z is its left side -> front-left view
   WD.camHook=cam=>{const P=HL.o().g.position;cam.position.set(P.x+off[0],P.y+off[1],P.z+off[2]);cam.lookAt(P.x,P.y+1,P.z);};}
  const cells=[];
  for(const key of KEYS){
    for(const k in me.cd)me.cd[k]=0;me.ult=100;me.ug=100;HL.step(25);
    WD.INPUT.c[key]++;me.inp.c[key]=WD.INPUT.c[key];
    let t=0;const o=HL.o();
    for(const at of TIMES){while(t<at-1e-6){HL.step(1);t+=1/60;}cells.push({c:HL.snap(W),label:key+' '+(o.caN||'-')+' '+at.toFixed(2)});}
    HL.step(50);
  }
  const S=HL.sheet(cells,COLS,cls);images[TAG+'_'+cls]=S;
}
WD.camHook=null;
return {images,errs:HL.errs.slice(0,5)};
