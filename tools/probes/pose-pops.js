const out={};const ids=WD.PATHS.map(p=>p.id);
for(const id of ids){
 const path=WD.PATHS.findIndex(p=>p.id===id);
 await HL.solo({kit:String(path),mode:'train'});
 for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
 for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
 const p=HL.me();HL.step(20);HL.aim(0,-0.02);HL.step(10);const o=HL.o();
 const bones=[];o.fileModel.traverse(n=>{if(n.isBone)bones.push(n);});
 const res={};
 for(const on of [false,true]){window.PSM_OFF=!on;
  let prev=bones.map(b=>b.quaternion.clone()),mx=0,pops=0,sum=0,N=0;
  const tick=()=>{HL.step(1);let m=0;bones.forEach((b,i)=>{const a=prev[i].angleTo(b.quaternion);if(a>m)m=a;prev[i].copy(b.quaternion);});if(m>mx)mx=m;if(m>.3)pops++;sum+=m;N++;};
  const run=(n,fn)=>{for(let i=0;i<n;i++){if(fn)fn(i);tick();}};
  run(30,i=>HL.input({fire:i<20}));HL.input({fire:false});run(30);
  for(let s=0;s<4;s++){p.cd[['q','e','r','f'][s]]=0;try{WD.castSlot(p,s);}catch(e){}run(70);HL.input({fire:true});run(3);HL.input({fire:false});run(50);}
  run(40,i=>HL.input({sh:i<30}));HL.input({sh:false});run(40);
  res[on?'on':'off']={max:+mx.toFixed(2),pops,avg:+(sum/N).toFixed(3)};}
 out[id]=res;}
return {out,ok:1};
