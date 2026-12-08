// 2026-12-08 frost fixes: Frostforge wave direction vs aim, Permafrost toggle stop, ice strip blocks enemy shots from below
await HL.solo({kit:'1',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),I=WD.INPUT,slot=id=>me.kitIds.indexOf(id),A0=me.ang+Math.PI,R={};
const cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
// 1) wave vs aim
cdz();HL.aim(A0+0.4,0.25);HL.step(10);WD.castSlot(me,slot('frostforge'));HL.step(30);
const w=[];for(let n=0;n<3;n++){I.fire=1;HL.step(2);I.fire=0;for(let k=0;k<20;k++){HL.step(1);const p=WD.G.proj.find(q=>q.type==='fswave'&&!w.some(x=>x.id===q.id));if(p){const i=me.inp;w.push({id:p.id,vel:+Math.atan2(p.vy,p.vx).toFixed(2),aim:+Math.atan2(i.ay-p.y,i.ax-p.x).toFixed(2),vh:+p.vh.toFixed(1),need:+((i.ah-p.h)/(Math.hypot(i.ax-p.x,i.ay-p.y)/1800)).toFixed(1)});break;}}HL.step(20);}
R.wave=w;
// 2) permafrost toggle
HL.step(60);cdz();HL.aim(A0,-0.1);HL.step(5);WD.castSlot(me,slot('permafrost'));HL.step(20);const on1=!!me.gl;WD.castSlot(me,slot('permafrost'));HL.step(2);R.toggle={onAfterCast:on1,offAfter2nd:!me.gl,cd:+me.cd[['q','e','r','f'][slot('permafrost')]].toFixed(1)};
// 3) enemy shot from below the strip
HL.step(10);me.x+=0;cdz();HL.aim(A0,-0.5);WD.castSlot(me,slot('permafrost'));HL.step(40);
const z=WD.G.ices.filter(q=>q.kind==='pf').slice(-8)[0];R.slab={h:+z.h.toFixed(2)};
const foe=WD.spawnBot(0,0,z.x+30,z.y+30);HL.step(2);foe.team=me.team===1?2:1;
const mk=(h0,vh)=>{const pr={id:++WD.G.pid,type:'bolt',x:z.x,y:z.y,h:h0,vx:1,vy:0,vh,r:8,dmg:5,life:1,owner:foe.id,team:foe.team,src:'p'};WD.G.proj.push(pr);return pr;};
const a=mk(Math.max(0.2,z.h-1.2),40),b=mk(z.h+1.2,0.01);HL.step(3);
R.block={fromBelowDead:!!a.dead,aboveAlive:!b.dead||b.life<1};
return R;
