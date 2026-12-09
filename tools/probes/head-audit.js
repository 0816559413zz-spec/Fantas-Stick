// Head/neck twist audit, every class (user 2026-12-09: "head turns a weird way when you keep playing").
// Plays a long mixed script (move, jump, aim sweeps, every slot, fire) and logs how far the head drifts from the body.
//   node tools/headless.js --game --url "index.html?nosw&hcls=frost" --js tools/probes/head-audit.js --timeout 500 --quiet
const cls=new URLSearchParams(location.search).get('hcls')||'pyro';
const P=WD.PATHS.findIndex(x=>x.id===cls);await HL.solo({kit:String(P),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<80&&!(HL.o()&&HL.o().fileModel);i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,o=HL.o();HL.step(20);HL.aim(0,-0.02);HL.step(30);
const m=o.fileModel,head=m.getObjectByName('head'),neck=m.getObjectByName('neck');
const Q=head.quaternion.constructor;
const chest=m.getObjectByName('chest')||m.getObjectByName('spine');
const rel=(b)=>{const a=new Q(),r=new Q();chest.getWorldQuaternion(r);b.getWorldQuaternion(a);return r.invert().multiply(a);};   // head vs chest: body spins/leans are not counted
const H0=rel(head),N0=neck?rel(neck):null;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const out={cls,kit:me.kitIds,bad:[],max:0,maxAt:'',idleAfter:[]};
const clr=()=>{for(const k in me.cd)me.cd[k]=0;I.fire=0;I.mx=0;I.my=0;};
let what='';
const check=(f)=>{const d=rel(head).angleTo(H0),dn=N0?rel(neck).angleTo(N0):0;
  if(d>out.max){out.max=+d.toFixed(2);out.maxAt=what+'@'+f;}
  if(d>1.4&&out.bad.length<25)out.bad.push(what+'@'+f+' head '+d.toFixed(2)+' neck '+dn.toFixed(2));};
let f=0;
for(let round=0;round<6;round++){
  for(let s=0;s<4;s++){
    what='slot'+s+'/r'+round;clr();
    for(let k=0;k<90;k++,f++){
      if(k===0){for(const c in me.cd)me.cd[c]=0;try{WD.castSlot(me,s);}catch(e){}}
      I.fire=(k%14<2&&rnd()<.7)?1:0;
      I.mx=rnd()<.02?Math.round(rnd()*2-1):I.mx;I.my=rnd()<.02?Math.round(rnd()*2-1):I.my;
      if(rnd()<.015)I.c.jp=(I.c.jp||0)+1;
      HL.aim(Math.sin(f/23)*0.03,Math.sin(f/41)*0.015-0.01);
      HL.step(1);check(k);}
  }
  what='ba spam/r'+round;clr();
  for(let k=0;k<60;k++,f++){I.fire=k%6<3?1:0;HL.aim(Math.sin(f/9)*0.05,0);HL.step(1);check(k);}
  // idle: the head must come back to rest
  what='idle/r'+round;clr();HL.aim(0,0);
  for(let k=0;k<60;k++,f++){HL.step(1);}
  out.idleAfter.push(+rel(head).angleTo(H0).toFixed(2));
}
return out;
