// Storm ult Thunder Flash (user 2026-12-01, designs/storm.md "อัลติใหม่ Thunder Flash"): replaces God Lightning (GODL kept but retired).
// Defined in its own late file so the spell indices of saved kits do not shift.
// Host: the caster does not really move (no wall trouble): walk/cast locked 0.8 s, invulnerable, 4 cone hits; clients draw the zigzag (js/20 tfView).
// user round 5 (2026-12-01): 5 dash blinks (3×10) then up, charge, instant slam at the cone end (40, r160, light ragdoll), hold, back home.
// timeline (s): dash .45 | rise .1 | charge .3 | slam at .85 | explode .25 + hold .2 | back .1 = 1.4
// user round 9: slower, 7 blinks + slam = 8 moves: dash .9 | rise .15 | charge .35 | slam at 1.4 | .25 + .2 | back .15 = 2.0
// round 10: 6 blinks + slam = 7 moves, same blink speed: dash .78 = 1.88 s
const TFLASH=defSpell(2,{id:'thunderflash',v:{dash:.78,rise:.15,charge:.35,boom:.25,hold:.2,back:.15,len:300,arc:.785,slamD:200,hits:3,dmg:10,slamR:160,slamDmg:40,rag:{time:.6,up:1,push:220},chg:20,max:2,per:20},
  vn:{dash:'ช่วงพุ่ง (วิ)',rise:'ลอยขึ้น (วิ)',charge:'ค้างชาร์จ (วิ)',boom:'ระเบิด (วิ)',hold:'ค้างหลังทุบ (วิ)',back:'กลับที่เดิม (วิ)',len:'ระยะกรวย',slamD:'จุดทุบ (ระยะจากตัว: กลางสามเหลี่ยม)',arc:'ครึ่งมุมกรวย (rad)',hits:'จำนวนครั้งที่โดนตอนพุ่ง',dmg:'ดาเมจต่อครั้งตอนพุ่ง',slamR:'รัศมีทุบ',slamDmg:'ดาเมจทุบ',rag:'ตัวปลิวตอนทุบ',chg:'ชาร์จละ (วิ)',max:'เก็บได้ (ชาร์จ)',per:'ดาเมจที่ทำ ต่อ -1 วิ'},
  role:'ult',n:'Thunder Flash',ic:'⚡',cd:0,ult:true,
  d:'พุ่งตัดไปมาเป็นรูปดาว 6 ครั้งในกรวยด้านหน้า (ยาว 300 กว้าง 90°) โดน 3 ครั้ง ครั้งละ 10 • แล้วลอยขึ้นชาร์จ ทุบลงกลางกรวย 40 รัศมี 160 ตัวปลิวเบา • กลับที่เดิม รวม 1.9 วิ • อมตะทั้งท่า • Dash เต็ม 3 • เก็บได้ 2 ชาร์จ ชาร์จละ 20 วิ • ทำดาเมจทุก 20 = ชาร์จเร็วขึ้น 1 วิ',
  cast(p,S){if((p.tfN|0)<1||p.tfU)return false;p.tfN--;tfStart(p);}});
const tfTime=V=>V.dash+V.rise+V.charge+V.boom+V.hold+V.back,tfSlamAt=V=>V.dash+V.rise+V.charge;
// charges: p.tfN stored (0..max), p.tfP seconds toward the next one. p.ult mirrors it (100 = a charge is ready) so HUD/bots/castUlt keep working.
function tfCharge(p,dt){
  const V=TFLASH.v;if(p.ultId!=='thunderflash')return;
  if(p.tfN===undefined){p.tfN=0;p.tfP=0;p._tfL=p.ult||0;}
  const d=(p.ult||0)-p._tfL;   // someone else changed p.ult (training "ult always", cheats, round reset)
  if(d>0.01)p.tfP+=d/100*V.chg;else if(d<-0.01&&p.ult<=0){p.tfN=0;p.tfP=0;}
  if(p.tfN<V.max){p.tfP+=dt;while(p.tfP>=V.chg&&p.tfN<V.max){p.tfP-=V.chg;p.tfN++;}}
  if(p.tfN>=V.max)p.tfP=0;
  p.ult=p._tfL=p.tfN>0?100:100*p.tfP/V.chg;
}
// every 20 damage dealt = 1 s off the next charge (user: 10 was too easy)
function tfDealt(p,amt){if(p.ultId!=='thunderflash'||p.tfN===undefined||p.tfN>=TFLASH.v.max)return;p.tfP+=amt/TFLASH.v.per;}
function tfStart(p){
  const V=TFLASH.v;p.tfU={t:0,a:p.ang,h:0,s:Math.random()<.5?1:-1};p._tfL=0;   // castUlt sets p.ult=0 right after: not a reset
  p.inv=Math.max(p.inv||0,tfTime(V)+.05);p.dch=STORMV.dashN;p.dash=0;p.shieldOn=false;p.vx=p.vy=0;p.mvx=p.mvy=0;
  emit({k:'efx',z:'tflash',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,a:Math.round(p.ang*100)/100,s:p.tfU.s,r:(Math.random()*1e9)|0,id:p.id});
}
function tfTick(p,dt){
  const U=p.tfU,V=TFLASH.v;U.t+=dt;tfCharge(p,dt);
  p.vx=p.vy=0;p.mvx=p.mvy=0;p.inv=Math.max(p.inv||0,.05);
  while(U.h<V.hits&&U.t>=(U.h+1)*V.dash/(V.hits+1)){U.h++;const a0=p.ang;p.ang=U.a;
    for(const t of stormCone(p,V.len,V.arc)){damage(t,V.dmg,p.id,'aoe');emit({k:'efx',z:'tfhit',x:Math.round(t.x),y:Math.round(t.y),h:Math.round(cH(t)*10)/10,id:p.id});}
    p.ang=a0;}
  if(!U.sl&&U.t>=tfSlamAt(V)){U.sl=1;const sx=p.x+Math.cos(U.a)*V.slamD,sy=p.y+Math.sin(U.a)*V.slamD;   // slam: middle of the cone triangle (centroid, user round 6)
    for(const t of foesOf(p.team)){if(t.dead||t.alive===false)continue;if(Math.hypot(t.x-sx,t.y-sy)>V.slamR+(t.r||PR))continue;damage(t,V.slamDmg,p.id,'aoe');launch(t,sx,sy,V.rag,p.id);}}
  if(U.t>=tfTime(V)||!p.alive){p.tfU=null;emit({k:'efx',z:'tflashe',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,id:p.id});}
}
