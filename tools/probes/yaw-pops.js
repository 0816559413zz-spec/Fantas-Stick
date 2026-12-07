// Facing pops: per class, frames where the model root yaw (o.g) jumps > .35 rad in one frame during BA/skills/dash.
const out={};
for(const id of ['pyro','frost','storm','nature','earth','wind','water','light','darkness']){
 const path=WD.PATHS.findIndex(p=>p.id===id);await HL.solo({kit:String(path),mode:'train'});
 for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
 for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
 const p=HL.me();HL.step(20);HL.aim(0,-0.02);HL.step(10);const o=HL.o();
 let prev=o.g.rotation.y,ph='ba';const hits=[];
 const d=(a,b)=>{let x=a-b;while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;return Math.abs(x);};
 const tick=()=>{HL.step(1);const y=o.g.rotation.y,a=d(y,prev);if(a>.35)hits.push(ph+':'+a.toFixed(2));prev=y;};
 const run=(n,fn)=>{for(let i=0;i<n;i++){if(fn)fn(i);tick();}};
 run(30,i=>HL.input({fire:i<20}));HL.input({fire:false});run(30);
 for(let s=0;s<4;s++){ph=p.kitIds[s];p.cd[['q','e','r','f'][s]]=0;try{WD.castSlot(p,s);}catch(e){}run(70);}
 ph='dash';run(40,i=>HL.input({sh:i<30,l:i<30}));HL.input({sh:false,l:false});run(40);
 out[id]=hits.slice(0,12);}
return out;
