// =====================================================================
//  Earth kit v2 (user 2026-12-08), host side. View: js/47-earth2-view.js
//   • Rock Ride (replaces Rampart): Fire Dash on the floor (js/09-glide). press = on, press again = off, gauge 4 s, drains while on,
//     refills `regen`/s after `delay` s unused, 1.6x walk, steers with the camera, no basic attacks. Uses p.gl kind 3
//     (so camera / loco / Dash-pose blocks of js/09-glide keep working); gauge p.rrG (own, not the Fire Dash p.fdG).
//     Snapshot gl = [3 riding / -1 gauge only, 0, gauge*10]. No damage.
//   • Rock Spikes (replaces Mud Swamp): 3 spikes rise in front pointing up (ph 0). Press again (or `auto` s) = ph 1: they float up and
//     turn to the aim point (`turn` s), then fly as 3 projectiles (30 dmg each, no ragdoll / knockback).
//     Snapshot rk = [ph, t*100, aimX, aimY, aimH*10, baseX, baseY, angle*100, standing mask, baseZ*10, pressed count, per spike [-1 standing | t*100 since its click | -2 thrown]]. 1 click = 1 spike (RSP_ORD). v2 (2026-12-10): 3 m spikes fixed
//     where they rose, solid G.eso 'rspk' (block enemy shots + walking, 80 HP each, a broken one is not thrown); a crack races out first. Hooks: glTick/glSnap (js/09-glide), snapshot (js/15-modes), killProj (js/12).
//  Appended after the other 09-* files so SPELL_LIST indexes of saved kits stay valid.
// =====================================================================
const RIDE=defSpell(EARTH,{id:'rockride',v:{t:3,spd:1.6,turn:10,start:0.1,ramp:0.3},
  vn:{t:'ขี่นาน (วิ)',spd:'ความเร็ว (เท่าของเดิน)',turn:'เลี้ยวไว',start:'ท่าเตรียมก่อนออกตัว (วิ)',ramp:'เร่งจนสุดความเร็ว (วิ)'},
  role:'mobility',n:'Rock Ride',ic:'🏄',cd:8,
  d:'กดขี่คลื่นหินไปบนพื้น 3 วิ (กดอีกทีลงก่อนได้) เร็ว 1.6 เท่า หนามหินโผล่ใต้เท้าและข้างหลังตลอดทาง เลี้ยวตามกล้องได้ • คูลดาวน์ 8 วิ (นับจากตอนกด)',fx:'ระหว่างขี่ตีธรรมดาไม่ได้ • ไม่มีดาเมจ',
  toggle(p){if(p.gl&&p.gl.k===3){rrEnd(p,1);return true;}return false;},
  cast(p,S){if(p.gl||p.flg||p.esurf||p.dfall||p.rgT>0)return false;
    const d=glDir(p,0);p.d2on=0;p.d2f=0;p.gl={k:3,dx:d.x,dy:d.y,dz:0,t:S.v.t,it:0,age:0};p.shieldOn=false;p.slideT=0;p.d2h=0;
    emit({k:'efx',z:'rron',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(p.ang*100)/100,id:p.id});}});
function rrEnd(p,why){const S=p.gl;if(!S||S.k!==3)return;p.gl=null;p.dash=0;p.dashSp=0;p.d2h=0;p.rrLast=G.time;
  emit({k:'efx',z:'rroff',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(p.ang*100)/100,n:why|0,id:p.id});}
function rrTick(p,dt){const S=p.gl,V=RIDE.v;
  if(!p.alive||p.downed||p.stun>0||p.rgT>0||p.frz>0||p.root>0||p.cryo>0||p.esurf){rrEnd(p,0);return;}
  S.t-=dt;if(S.t<=0){rrEnd(p,0);return;}   // 3 s ride (user 2026-12-08: no gauge)
  S.age+=dt;const d=glDir(p,0),k=1-Math.exp(-V.turn*dt);
  let nx=S.dx+(d.x-S.dx)*k,ny=S.dy+(d.y-S.dy)*k;const L=Math.hypot(nx,ny)||1;S.dx=nx/L;S.dy=ny/L;
  const r=clamp((S.age-V.start)/V.ramp,0,1),spd=PLAY.walk*V.spd*r*r*(3-2*r);   // brief crouch first, then eased acceleration
  p.ang=Math.atan2(S.dy,S.dx);p.dash=0.05;p.dashSp=Math.max(1e-6,spd);p.dashX=S.dx;p.dashY=S.dy;p.d2on=0;p.shieldOn=false;p.d2h=0;
  p.cd.basic=Math.max(p.cd.basic||0,0.1);}   // no basic attacks while riding
function rrRegen(p,dt){}   // (gauge removed 2026-12-08)
function rrSnap(p){if(p.gl&&p.gl.k===3)return [3,0,Math.round(p.gl.t*10)];return undefined;}

// ---------- Rock Spikes ----------
const RSP=defSpell(EARTH,{id:'rockspikes',v:{n:5,gap:2.6,arc:0.5,fwd:6,len:6.5,lift:0.9,turn:0.5,auto:4,spd:2200,r:18,dmg:20,life:0.55,hp:80,wr:29,race:0.2,seq:0.16},
  vn:{n:'จำนวนหนาม',gap:'ห่างกัน (ม.)',fwd:'โผล่ห่างตัว (ม.)',len:'ความสูงหนาม (ม.)',lift:'ลอยขึ้นก่อนยิง (ม.)',turn:'หมุนเข้าหาเป้า (วิ)',auto:'ไม่กดซ้ำ ยิงเอง (วิ)',spd:'ความเร็วหนามพุ่ง',r:'ขนาดชน',dmg:'ดาเมจต่อดอก',life:'บินนาน (วิ)'},
  role:'damage',n:'Rock Spikes',ic:'🔺',cd:8,
  d:'กระทืบพื้น หนามหิน 3 ดอกโผล่ตรงหน้า ชี้ขึ้นฟ้า เรียงข้างกัน ตามทิศที่เล็ง • กดซ้ำ = หนามลอยขึ้น หมุนชี้ไปที่เป้าแล้วพุ่งเร็วมาก ดอกละ 30 ไม่ทำให้ปลิว/กระเด็น • ไม่กดซ้ำใน 4 วิ ยิงออกไปเอง',fx:'ดาเมจ 30 ต่อดอก • ไม่มี ragdoll',
  toggle(p){const R=p.rsp;if(!R||!rspPress(p,R))return false;rspAimUpd(p);return true;},
  cast(p,S){if(p.rsp||p.esurf)return false;const R=p.rsp={ph:0,t:0,ax:p.x,ay:p.y,ah:p.z+1,ox:p.x,oy:p.y,a:p.ang,oz:p.z,w:[],pq:Array(RSP.v.n).fill(-1),fi:0};rspAimUpd(p);
    const id=p.id;G.strikes.push({x:p.x,y:p.y,t:RSP_UP,fn(){if(p.rsp===R)rspWall(p,R);}});   // solid once the spikes are up (after the crack races out)
    emit({k:'efx',z:'rsup',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(p.ang*100)/100,id:p.id});}});
Object.assign(PDEF,{erspike:{spd:RSP.v.spd,r:RSP.v.r,dmg:RSP.v.dmg,life:RSP.v.life,col:'#c9a36a'}});
SPELLS.erspike={hit(pr,t){pr.hitP=1;damage(t,pr.dmg,pr.owner,'proj');}};   // hitP: the impact view goes big on a body hit   // plain damage: no launch() / knock()
// base of spike i (sim px) in front of the player
const RSP_UP=0.24+0.2;
const RSP_HK=[0.72,0.88,1,0.82,0.7];   // per-spike height (x len): uneven tops (user 2026-12-10) • view E2S uses the same   // stomp contact (view E2S.delay) + crack race to the spot (RSP.v.race)
// spikes stand fixed where they rose (user 2026-12-10: 3 m tall wall, blocks enemy shots + walking, 80 HP each)
function rspWall(p,R){const V=RSP.v;for(let i=0;i<V.n;i++){const b=rspBase(R.ox,R.oy,R.a,i,V.n),gh=groundH(b.x,b.y,R.oz);
    R.w[i]=eAdd({k:'rspk',x1:b.x,y1:b.y,x2:b.x,y2:b.y,r:V.wr,hgt:gh+V.len*RSP_HK[i],bz:gh,hp:V.hp,maxHp:V.hp,team:p.team,owner:p.id,life:V.auto+V.n*V.seq*2+V.turn+20});}}
function rspWallOff(R){for(const w of R.w||[])if(w&&!w.dead)eKill(w,1);}
function rspMask(R){let m=0;for(let i=0;i<RSP.v.n;i++){const w=R.w&&R.w[i];if(!w||!w.dead)m|=1<<i;}return m;}   // spike i still standing (not shot down)
// 5 spikes on a front arc round the caster (user 2026-12-10), RSP.v.arc rad apart, fwd m out
function rspBase(x,y,a,i,n){const q=a+(i-(n-1)/2)*RSP.v.arc,f=RSP.v.fwd*20;return {x:x+Math.cos(q)*f,y:y+Math.sin(q)*f,q};}
// where the crosshair points (bots: nearest foe in front)
function rspAimUpd(p){const R=p.rsp;if(!R)return;const i=p.inp||{};let ax=i.ax,ay=i.ay,ah=i.ah;
  if(p.bot){let b=null,bd=1500;for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed)continue;const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<bd){bd=d;b=t;}}
    if(b){ax=b.x;ay=b.y;ah=cH(b)-0.2;}else ax=undefined;}
  if(!Number.isFinite(ax)||!Number.isFinite(ay)||Math.hypot(ax-p.x,ay-p.y)<80){ax=p.x+Math.cos(p.ang)*900;ay=p.y+Math.sin(p.ang)*900;ah=p.z+1.2;}
  if(!Number.isFinite(ah))ah=p.z+1.2;R.ax=ax;R.ay=ay;R.ah=ah;}
function rspTick(p,dt){const R=p.rsp;if(!R)return;
  if(!p.alive||p.downed||p.stun>0||p.rgT>0||p.frz>0){rspWallOff(R);p.rsp=null;emit({k:'efx',z:'rsend',x:Math.round(R.ox),y:Math.round(R.oy),h:R.oz,a:Math.round(R.a*100)/100,id:p.id});return;}   // hurt = the spikes crumble
  R.t+=dt;rspAimUpd(p);const V=RSP.v;
  if(R.t>=V.auto&&rspPress(p,R))R.t=V.auto-V.seq*2;   // no click for `auto` s: the rest go one by one on their own
  for(let i=0;i<V.n;i++)if(R.pq[i]>=0&&(R.pq[i]+=dt)>=V.turn&&p.rsp===R)rspFireOne(p,R,i);
  if(p.rsp===R&&R.pq.every(q=>q===-2))p.rsp=null;}
// 1 click = 1 spike (user 2026-12-10): each press picks the next standing spike (RSP_ORD, skips shot-down ones), it lifts + turns to the
//  aim for `turn` s, then flies; the others keep standing as a wall. Returns false when none is left to throw.
const RSP_ORD=[2,1,3,0,4],RSP_ANIM=['rockspikes_2','rockspikes_3','rockspikes_4'];   // a different throw each click (user 2026-12-10)
function rspPress(p,R){for(const i of RSP_ORD){if(R.pq[i]!==-1)continue;const w=R.w&&R.w[i];if(w&&w.dead){R.pq[i]=-2;continue;}
    R.pq[i]=0;R.fi++;R.ph=1;R.t=0;emit({k:'sk',id:p.id,s:RSP_ANIM[(R.fi-1)%3]});return true;}
  return false;}
function rspFireOne(p,R,i){const V=RSP.v,N=V.n,w=R.w&&R.w[i],up=!w||!w.dead,a=R.a;R.pq[i]=-2;if(w&&!w.dead)eKill(w,1);
  if(!up)return;
  const b=rspBase(R.ox,R.oy,a,i,N),gh=groundH(b.x,b.y,R.oz),ch=gh+V.len*RSP_HK[i]/2+V.lift;   // spike centre = projectile start
  emit({k:'efx',z:'rsgo',x:Math.round(R.ox),y:Math.round(R.oy),h:R.oz,a:Math.round(a*100)/100,n:i,id:p.id});
  const dx=R.ax-b.x,dy=R.ay-b.y,dh=(R.ah-ch)*20,L=Math.hypot(dx,dy,dh)||1,ux=dx/L,uy=dy/L,uh=dh/L;
  const pr=shoot(p,'erspike',{sp:'erspike',quiet:1,noImpact:1,life:V.life});if(!pr)return;
  pr.x=b.x;pr.y=b.y;pr.h=ch;pr.vx=ux*V.spd;pr.vy=uy*V.spd;pr.vh=uh*V.spd/20;pr.ri=i;}
// projectile ended (hit / wall / ground): dust + chunks (js/12 killProj)
function rspBoom(pr){if(pr.life>0){damageEnv(pr.x,pr.y,50,6*ERV.env,pr.owner,'rock',Math.max(0.3,pr.h));
  emit({k:'efx',z:'rshit',x:Math.round(pr.x),y:Math.round(pr.y),h:Math.round(pr.h*10)/10,a:Math.round(Math.atan2(pr.vy,pr.vx)*100)/100,n:pr.hitP?1:0,id:pr.owner});}}
function rspSnap(p){const R=p.rsp;return R?[R.ph,Math.round(R.t*100),Math.round(R.ax),Math.round(R.ay),Math.round(R.ah*10),Math.round(R.ox),Math.round(R.oy),Math.round(R.a*100),rspMask(R),Math.round(R.oz*10),R.fi|0,R.pq.map(q=>q<0?q:Math.round(q*100))]:undefined;}
// every tick (js/09-glide glTick)
function earth2Tick(p,dt){rrRegen(p,dt);if(p.rsp)rspTick(p,dt);if(p.ebs)ebsTick(p,dt);}

// ---------- kit (user 2026-12-10): Stone Barrage (BA buff) • Terra Isle • Rock Ride • Boulder Shove ----------
// Earth = steady BA damage, no burst. Stone Mark + Rock Spikes + Rock Surf out (code kept dormant).
SPELLS.mudswamp.retired=1;SPELLS.rampart.retired=1;SPELLS.stonemark.retired=1;SPELLS.rockspikes.retired=1;SPELLS.rocksurf.retired=1;
// old placeholder slot (kept so SPELL_LIST indexes stay; new spells are appended after it)
defSpell(EARTH,{id:'eslot',v:{},role:'utility',n:'(ว่าง)',ic:'·',cd:1,d:'ช่องว่าง',cast(){return false;},retired:1});
// Terra Isle back as it was (js/09-earth.js ISLE, dormant since 2026-12-04): floating stone isle, rises while stood on
defSpell(EARTH,ISLE);
// Boulder Shove (user 2026-12-10): 3 rocks leave the ring, fly into the right hand and fuse into one big rock (`gather` s), then a
// one-hand push throws it (`rel` s). First enemy hit: `dmg` + push back (no ragdoll). Needs `need` rocks (not during reload);
// costs them during the Stone Barrage buff too. Range `range` px (40 m).
const EBS=defSpell(EARTH,{id:'bouldershove',v:{need:3,gather:0.42,rel:0.62,end:1.05,spd:1500,range:800,r:30,dmg:20,push:450},
  vn:{need:'ใช้หิน (ก้อน)',gather:'หินรวมเป็นก้อน (วิ)',rel:'ปล่อยหิน (วิ)',spd:'ความเร็วหิน',range:'ระยะ',r:'ขนาดชน',dmg:'ดาเมจ',push:'แรงผลัก'},
  role:'control',n:'Boulder Shove',ic:'🪨',cd:10,d:'ใช้หิน 3 ก้อนจากวง รวมเป็นก้อนใหญ่ในมือ แล้วผลักออกไปด้วยมือเดียว ระยะ 40 ม. • โดนคนแรก 20 ดาเมจ + ผลักถอย (ไม่ปลิว) • หินไม่ถึง 3 ก้อน = ใช้ไม่ได้',
  cast(p,S){if(p.ebs||p.esurf||p.erRl>0||p.erRlAt||p.erSeq||(p.erk||0)<S.v.need)return false;
    p.erk-=S.v.need;p.erkShot=G.time;p.ebs={t:0,fired:0};
    emit({k:'efx',z:'ebgather',x:Math.round(p.x),y:Math.round(p.y),h:p.z,n:S.v.need,d:S.v.gather,id:p.id});}});
Object.assign(PDEF,{eboulder:{spd:EBS.v.spd,r:EBS.v.r,dmg:EBS.v.dmg,life:EBS.v.range/EBS.v.spd,col:'#c9a36a'}});
function ebsTick(p,dt){const B=p.ebs,V=EBS.v;if(!p.alive||p.downed||p.stun>0||p.frz>0||p.rgT>0){p.ebs=null;if(p.erk<1)earthRockUsed(p,0);return;}
  B.t+=dt;
  if(!B.fired&&B.t>=V.rel){B.fired=1;const pr=shoot(p,'eboulder',{sp:'eboulderb',hand:1,quiet:1,noImpact:1});
    if(pr)emit({k:'efx',z:'ebthrow',x:Math.round(pr.x),y:Math.round(pr.y),h:Math.round(pr.h*10)/10,a:Math.round(Math.atan2(pr.vy,pr.vx)*100)/100,id:p.id});}
  if(B.t>=V.end){p.ebs=null;if(p.erk<1)earthRockUsed(p,0);}}
SPELLS.eboulderb={hit(pr,t){if(pr.ebHit)return;pr.ebHit=1;damage(t,pr.dmg,pr.owner,'proj',true);const sp=Math.hypot(pr.vx,pr.vy)||1;
  knock(t,t.x-pr.vx/sp*40,t.y-pr.vy/sp*40,EBS.v.push);}};   // push along the flight line
// projectile ended (hit / wall / ground / range): rock bursts
function ebsBoom(pr){emit({k:'efx',z:'ebhit',x:Math.round(pr.x),y:Math.round(pr.y),h:Math.round(pr.h*10)/10,a:Math.round(Math.atan2(pr.vy,pr.vx)*100)/100,n:pr.ebHit?1:0,id:pr.owner});
  if(pr.life>0)damageEnv(pr.x,pr.y,40,4*ERV.env,pr.owner,'rock',Math.max(0.3,pr.h));}
PATHS[EARTH].def=['stonebarrage','terraisle','rockride','bouldershove'];
