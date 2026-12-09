// Head-turn bug hunt (user 2026-12-09: Pyro head faced the camera while the body faced away).
// Logs frames where the head's facing differs from the root facing by > 1 rad, per action.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/head-turn.js --timeout 500 --quiet
const P=WD.PATHS.findIndex(x=>x.id==='pyro');await HL.solo({kit:String(P),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),I=WD.INPUT,o=HL.o(),G=WD.G;HL.step(20);HL.aim(0,-0.02);HL.step(10);
me.kitIds=['kindle','flamefist','firedash','searinglance'];
const head=o.fileModel.getObjectByName('head'),Q=head.quaternion.constructor,V=o.g.position.constructor;
const fw=(obj)=>{const q=new Q();obj.getWorldQuaternion(q);const v=new V(0,0,1).applyQuaternion(q);return Math.atan2(v.x,v.z);};
const dA=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
if(globalThis.HFLIP)WD.KINDLE_AIM.head=-WD.KINDLE_AIM.head;
document.getElementById('intro')?.classList.add('gone');const images={};
const base=dA(fw(head),fw(o.g));const out=['head-root offset at rest '+base.toFixed(2)];
const watch=(name,n,fn)=>{let mx=0,at=-1,cnt=0;const dbg=[];for(let f=0;f<n;f++){if(fn)fn(f);const pre=o.slHB?o.slHB.map(x=>(x.on?1:0)+(x.b.quaternion.equals(x.ap)?'E':'N')+x.b.quaternion.angleTo(x.ap).toFixed(2)).join(','):'-';HL.step(1);if(globalThis.FILM&&name.startsWith('kindle then')&&f>=12&&f<36&&f%3===0)images['hd_'+(globalThis.HFLIP?'flip':'cur')+'_'+String(f).padStart(3,'0')]=HL.snap(480).toDataURL('image/jpeg',0.8);const d=Math.abs(dA(dA(fw(head),fw(o.g)),base));if(d>1&&dbg.length<20)dbg.push('f'+f+':'+d.toFixed(1)+'/hv'+(me.hover>0?1:0)+'/kd'+(+(me.kindle||0)).toFixed(1)+'/pf'+(+(me.pfist||0)).toFixed(1)+'/kdP'+(o.kdP?o.kdP.k.toFixed(2):'-')+'/sl'+(o.slHead||0).toFixed(2)+'/anim'+(o.caN||o.skA||'')+'/rd'+(o.readyHeadApplied?1:0)+'/pre'+pre);if(d>1)cnt++;if(d>mx){mx=d;at=f;}}
  if(name.startsWith('kindle then'))out.push(dbg.join(' '));
  out.push(name+': max '+mx.toFixed(2)+' rad at f'+at+', frames >1 rad: '+cnt+' | pff '+(me.pfist||0).toFixed?.(1));};
const clr=()=>{for(const k in me.cd)me.cd[k]=0;I.fire=0;I.sh=0;I.mx=0;I.my=0;};
watch('idle',60);
clr();watch('fireball hold',90,f=>{I.fire=1;});clr();watch('after',30);
clr();watch('walk fwd',60,f=>{I.my=-1;});clr();watch('walk back',60,f=>{I.my=1;});clr();watch('strafe',60,f=>{I.mx=1;});clr();
watch('kindle',120,f=>{if(f===0)WD.castSlot(me,0);I.fire=f%20<2?1:0;});clr();watch('after kindle',90);
watch('flamefist summon',60,f=>{if(f===0)WD.castSlot(me,1);});
watch('fist jabs',120,f=>{I.fire=f%12<2?1:0;});clr();
watch('fist walk',60,f=>{I.my=-1;});clr();
watch('fist dash punch',60,f=>{if(f===0)WD.castSlot(me,3);});clr();
watch('fist end (recast)',30,f=>{if(f===0)WD.castSlot(me,1);});
watch('after fist',120);
watch('lance',90,f=>{if(f===0)WD.castSlot(me,3);});
const kd=()=>' hv '+(me.hover>0?1:0)+' kd '+(me.kindle|0)+' kdP '+(o.kdP?o.kdP.k.toFixed(2):'-')+' slHead '+(o.slHead||0).toFixed(2);
clr();watch('kindle + fireballs + aim sweep',200,f=>{if(f===0)WD.castSlot(me,0);I.fire=f%15<2?1:0;HL.aim(Math.sin(f/20)*0.02,-0.02);});out.push(' state'+kd());clr();watch('after kindle 2',120);out.push(' state'+kd());
clr();watch('fist then kindle punches',200,f=>{if(f===0)WD.castSlot(me,1);if(f===40)WD.castSlot(me,0);I.fire=f>40&&f%15<2?1:0;});out.push(' state'+kd());clr();
watch('kindle then fist mid-hover',200,f=>{if(f===0){WD.castSlot(me,1);}if(f===2)WD.castSlot(me,1);if(f===10)WD.castSlot(me,0);if(f===40)WD.castSlot(me,1);I.fire=f%15<2?1:0;});out.push(' state'+kd());clr();watch('after combo',120);out.push(' state'+kd());
watch('fire dash',150,f=>{if(f===0)WD.castSlot(me,2);I.my=-1;});clr();watch('after dash',60);
return globalThis.FILM?{images,out}:out;
