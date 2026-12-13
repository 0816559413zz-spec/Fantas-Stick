// Nature round film (2026-12-13): every Nature skill + BA through the real game camera, 20 fps, dummy ahead.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/nature-film.js --w 960 --h 540 --timeout 900 --quiet
//   only=<id> = one clip • clips: verdantdraw, thornrush (hold click 4 s: self-charge, full shot every ~1 s), leafveil, timberlance,
//   BA (spam + long shot), homing (full shot aimed ~2.5° beside a dummy 30 m away, seen from above)
//   frames → shots/nkfilm_<clip>_####.jpg, then ffmpeg -framerate 20 -i shots/nkfilm_<clip>_%04d.jpg ... shots/nkfilm_<clip>.mp4
const q=new URLSearchParams(location.search),I=WD.INPUT,images={},ONLY=q.get('only');
const P=WD.PATHS.findIndex(p=>p.id==='nature');
await HL.solo({kit:String(P),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<80&&!(HL.o()&&HL.o().fileModel);i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
for(let i=0;i<120&&!(WD.nkTreeDbg&&(WD.nkTreeDbg()||{}).geo);i++){HL.step(1);await HL.sleep(250);}   // Timber Lance model built (10 MB, slow in headless)
const me=HL.me();let foe=null;for(const b of WD.plist())if(b.team!==me.team&&b.alive){foe=b;break;}
const S0={x:me.x,y:me.y},a0=Math.atan2(foe.y-me.y,foe.x-me.x),UX=Math.cos(a0),UY=Math.sin(a0),F0={x:foe.x,y:foe.y};
const OFF=+(q.get('off')||-240);   // film 12 m to the side of the spawn line (signpost blocked the view)
const slot=id=>me.kitIds.indexOf(id);let n=0,clip='';
const TAG=q.get('tag')||'';const shot=()=>{images['nkfilm_'+clip+TAG+'_'+String(n++).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.8);};
const home=(d)=>{for(const k in me.cd)me.cd[k]=0;me.hp=me.maxHp;me.nkTR=me.nkVD=me.nkLV=0;me.nkTRc=0;I.fire=0;I.u=0;I.sh=0;me.x=F0.x-UX*d+UY*OFF;me.y=F0.y-UY*d-UX*OFF;me.vx=me.vy=0;HL.aim(a0,-0.04);foe.x=F0.x+UY*OFF;foe.y=F0.y-UX*OFF;foe.hp=foe.maxHp;me.nkAimOv=null;};
const C={
  verdantdraw:{d:300,T:50,f(f){if(f===3)WD.castSlot(me,slot('verdantdraw'));if(f===22)I.fire=1;if(f===23)I.fire=0;}},
  thornrush:{d:300,T:96,f(f){if(f===3)WD.castSlot(me,slot('thornrush'));I.fire=f>8&&f<88?1:0;foe.hp=foe.maxHp;}},
  leafveil:{d:300,T:72,f(f){if(f===3)WD.castSlot(me,slot('leafveil'));I.u=f>4&&f<64?1:0;}},
  timberlance:{d:300,T:60,f(f){if(f===3)WD.castSlot(me,slot('timberlance'));}},
  BA:{d:600,T:56,f(f){I.fire=f<40&&f%3<1?1:0;foe.hp=foe.maxHp;}},
  turn:{d:300,T:70,f(f){HL.aim(a0+0.7*Math.sin(f*0.14),-0.04);I.fire=f%3<1?1:0;foe.hp=foe.maxHp;}},   // swing the aim while spamming: bow lag/bank/recoil
  homing:{d:600,T:40,cam:1,f(f){if(f===2){me.nkAimOv={x:foe.x-UY*26,y:foe.y+UX*26,h:1.3};me.nkVD=3;}if(f===6)I.fire=1;if(f===7)I.fire=0;}},
};
const out={};
for(const id in C){if(ONLY&&id!==ONLY)continue;clip=id;n=0;const c=C[id];home(c.d);
  const CAM=q.get('cam');if(c.cam)HL.cam('top',{dist:24,look:[0,0,15]});else if(CAM)HL.cam(CAM,{dist:+(q.get('dist')||9),h:1.6,look:[0,2.2,1]});else HL.cam(null);   // cam=side|q34|front = look from outside
  HL.step(60);const hp0=foe.hp;
  const path=[];const rel=(x,y)=>{const dx=x-me.x,dy=y-me.y;return [+((dx*UX+dy*UY)/20).toFixed(2),+((-dx*UY+dy*UX)/20).toFixed(2)];};   // metres: forward, side
  const SUB=+(q.get('sub')||3),T=Math.round(c.T*3/SUB);   // sub=1 = 60 fps film (slow-motion check of fast poses)
  for(let F=0;F<T;F++){const f=Math.floor(F*SUB/3);if(F*SUB%3<SUB)c.f(f);for(let k=0;k<SUB;k++){HL.step(1);if(id==='homing')for(const pr of WD.G.proj)if(pr.owner===me.id&&pr.type==='nkca')path.push(rel(pr.x,pr.y));}shot();if(f%20===0)await HL.sleep(0);}
  if(id==='homing')out.homingPath={path,foe:rel(foe.x,foe.y),aim:rel(foe.x-UY*26,foe.y+UX*26),hitR:+((foe.r||16)/20).toFixed(2)};
  out[id]={...(out[id]||{}),frames:n,foeDmg:hp0-foe.hp};I.fire=0;I.u=0;me.nkAimOv=null;HL.cam(null);HL.step(60);}
return {out,images};
