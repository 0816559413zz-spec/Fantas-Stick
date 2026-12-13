// Skill camera film (P2-3, 2026-12-13): every skill + BA of one class through the real game camera, 20 fps, dummy ahead.
//   node tools/headless.js --game --url "index.html?nosw&cls=frost&keys=1" --js tools/probes/cam-film.js --w 960 --h 540 --timeout 900 --quiet
//   only=<skill id> = just that skill • keys=0 = skill camera keyframes off (before) • frames → shots/camfilm_<cls>_<on|off>_####.jpg, then e.g.
//   ffmpeg -framerate 20 -i shots/camfilm_frost_on_%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 22 shots/camfilm_frost_on.mp4
const q=new URLSearchParams(location.search),CLS=q.get('cls')||'frost',ON=q.get('keys')!=='0',I=WD.INPUT,images={};let n=0;
const P=WD.PATHS.findIndex(p=>p.id===CLS);
await HL.solo({kit:String(P),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<80&&!(HL.o()&&HL.o().fileModel);i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me();let foe=null;for(const b of WD.plist())if(b.team!==me.team&&b.alive){foe=b;break;}
const a0=foe?Math.atan2(foe.y-me.y,foe.x-me.x):me.ang,o0=foe?{x:foe.x-Math.cos(a0)*150,y:foe.y-Math.sin(a0)*150}:{x:me.x,y:me.y};
const keys0=WD.CAMKEYS,empty={};if(!ON)for(const k in keys0){empty[k]=keys0[k];delete keys0[k];}
const home=()=>{for(const k in me.cd)me.cd[k]=0;me.erk=12;me.hp=me.maxHp;I.fire=0;I.u=0;me.x=o0.x;me.y=o0.y;me.vx=me.vy=0;HL.aim(a0,-0.04);if(foe)foe.hp=foe.maxHp;};
const shot=()=>{images['camfilm_'+CLS+(ONLY?'_'+ONLY:'')+'_'+(ON?'on':'off')+'_'+String(n++).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.78);};
const seq0={},LEN={glacierwall:2.6,permafrost:3.4,stormaura:3.2,rockride:3.4};
const skills=[...me.kitIds.map((id,i)=>({id,go:()=>WD.castSlot(me,i)})),{id:'BA',go:null}];
const ONLY=q.get('only');if(ONLY)skills.splice(0,skills.length,...skills.filter(S=>S.id===ONLY));
for(const S of skills){home();HL.step(60);
  const T=(LEN[S.id]||2.2)*20;
  for(let f=0;f<T;f++){if(f===3&&S.go)S.go();if(!S.go)I.fire=f<30&&f%4<1?1:0;if(S.id==='rockride'||S.id==='permafrost')I.u=f>3?1:0;HL.step(3);if(WD.CAMSEQ.cur&&seq0[S.id]===undefined)seq0[S.id]=+((f-3)*0.05).toFixed(2);shot();if(f%20===0)await HL.sleep(0);}
  I.fire=0;I.u=0;HL.step(60);}
if(!ON)Object.assign(keys0,empty);
return {cls:CLS,on:ON,frames:n,seqStart:seq0,images};
