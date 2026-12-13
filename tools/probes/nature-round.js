// Nature round 2026-12-13: HP 200, BA reach (90 m/s, half gravity), Thornrush self-charge (1 s, keep shooting, charged = next click full),
// charged-arrow homing (near miss bends in, clear miss stays a miss), Leafveil 3 s.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/nature-round.js --timeout 400 --quiet
const R={},I=WD.INPUT,G=()=>WD.G;
const P=WD.PATHS.findIndex(p=>p.id==='nature');
await HL.solo({kit:String(P),mode:'train'});
for(let i=0;i<40&&!(HL.o()&&HL.o().fileModel);i++){HL.step(2);await HL.sleep(150);}
let me=HL.me();const zero=()=>{for(const k in me.cd)me.cd[k]=0;},slot=id=>me.kitIds.indexOf(id);
R.kit=me.kitIds.join(',');R.hp=[me.hp,me.maxHp];
// dummy foe straight ahead
let foe=null;for(const b of WD.plist())if(b.team!==me.team&&b.alive){foe=b;break;}
// open line: my spawn -> the dummy's spawn (train room); everything happens along it
const S0={x:me.x,y:me.y},F0={x:foe.x,y:foe.y},LEN=Math.hypot(F0.x-S0.x,F0.y-S0.y),UX=(F0.x-S0.x)/LEN,UY=(F0.y-S0.y)/LEN;R.lineM=+(LEN/20).toFixed(1);
const place=(d,side=0)=>{me.x=S0.x;me.y=S0.y;me.ang=Math.atan2(UY,UX);me.vx=me.vy=0;if(foe){foe.x=me.x+UX*d-UY*side;foe.y=me.y+UY*d+UX*side;foe.vx=foe.vy=0;foe.hp=foe.maxHp;foe.inv=0;}};
// 1. BA reach: shoot level at nothing, track the farthest point while still above ground
{place(0,3000);me.nkAimOv={x:me.x+UX*2000,y:me.y+UY*2000,h:1.62};zero();HL.step(5);I.fire=1;HL.step(1);I.fire=0;let far=0,t=0;
  for(;t<200;t++){HL.step(1);const p=(G().proj||[]).find(q=>q.type==='nkarr'&&q.owner===me.id);if(!p)break;far=Math.max(far,Math.hypot(p.x-me.x,p.y-me.y));}
  R.baLevelReachM=+(far/20).toFixed(1);R.baFlightS=+(t/60).toFixed(2);}
// 2. Thornrush: hold fire for 6 s, count shot kinds
{place(600);me.nkAimOv={x:foe.x,y:foe.y,h:1.3};zero();HL.step(5);const cnt={nkarr:0,nkca:0,nkcp:0},seen=new Set();
  R.trCast=WD.castSlot(me,slot('thornrush'));I.fire=1;const first=[];
  for(let t=0;t<380;t++){HL.step(1);for(const q of G().proj||[])if(q.owner===me.id&&!seen.has(q)){seen.add(q);cnt[q.type]=(cnt[q.type]||0)+1;if(q.type==='nkca'&&first.length<3)first.push(+(t/60).toFixed(2));}foe.hp=foe.maxHp;}
  I.fire=0;R.thornrush6s=cnt;R.trFullShotsAt=first;R.trSnapIdx0=me.nkTR>0?'on':'off';HL.step(60);}
// 3. Homing: full shots (Verdant Draw) aimed 0°, 1.5°, 2.5°, 5° beside a foe 40 m away; hit or miss
const vdShot=(deg)=>{place(800);const d=800,off=Math.tan(deg/57.3)*d;me.nkAimOv={x:foe.x-UY*off,y:foe.y+UX*off,h:1.3};zero();me.nkVD=3;foe.hp=foe.maxHp;HL.step(3);const hp0=foe.hp;I.fire=1;HL.step(1);I.fire=0;HL.step(40);return hp0-foe.hp;};
R.homing={};for(const d of [0,1.5,2.5,4,6])R.homing[d+'deg']=vdShot(d);
// moving target: foe strafes sideways at walk speed, aim at where it was
{place(800);me.nkAimOv={x:foe.x,y:foe.y,h:1.3};zero();me.nkVD=3;foe.hp=foe.maxHp;HL.step(3);const hp0=foe.hp;I.fire=1;HL.step(1);I.fire=0;for(let t=0;t<40;t++){foe.x-=UY*195/60;foe.y+=UX*195/60;HL.step(1);}R.homingMoving=hp0-foe.hp;}
me.nkAimOv=null;
return R;
