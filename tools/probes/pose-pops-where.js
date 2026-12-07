// Which bones still pop with the smoother ON (js/35 PSM). ?cls=pyro
const q=new URLSearchParams(location.search),id=q.get('cls')||'pyro',path=WD.PATHS.findIndex(p=>p.id===id);
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const p=HL.me();HL.step(20);HL.aim(0,-0.02);HL.step(10);const o=HL.o();window.PSM_OFF=false;
const bones=[];o.fileModel.traverse(n=>{if(n.isBone)bones.push(n);});
let prev=bones.map(b=>b.quaternion.clone()),f=0,ph='ba';const hits=[];
const tick=()=>{HL.step(1);f++;bones.forEach((b,i)=>{const a=prev[i].angleTo(b.quaternion);if(a>.3)hits.push([f,ph,b.name,+a.toFixed(2),o.psm?1:0]);prev[i].copy(b.quaternion);});};
const run=(n,fn)=>{for(let i=0;i<n;i++){if(fn)fn(i);tick();}};
run(30,i=>HL.input({fire:i<20}));HL.input({fire:false});run(30);
for(let s=0;s<4;s++){ph=p.kitIds[s];p.cd[['q','e','r','f'][s]]=0;try{WD.castSlot(p,s);}catch(e){}run(70);ph=p.kitIds[s]+'+ba';HL.input({fire:true});run(3);HL.input({fire:false});run(50);}
ph='dash';run(40,i=>HL.input({sh:i<30}));HL.input({sh:false});run(40);
return {id,n:hits.length,hits:hits.slice(0,40).map(h=>h.join(' '))};
