// =====================================================================
//  Earth kit v2 (user 2026-12-08), host side. View: js/47-earth2-view.js
//   • Rock Ride (replaces Rampart): Fire Dash on the floor (js/09-glide). press = on, press again = off, gauge 4 s, drains while on,
//     refills `regen`/s after `delay` s unused, 1.6x walk, steers with the camera, no basic attacks. Uses p.gl kind 3
//     (so camera / loco / Dash-pose blocks of js/09-glide keep working); gauge p.rrG (own, not the Fire Dash p.fdG).
//     Snapshot gl = [3 riding / -1 gauge only, 0, gauge*10]. No damage.
//   • Rock Spikes (replaces Mud Swamp): 3 spikes rise in front pointing up (ph 0). Press again (or `auto` s) = ph 1: they float up and
//     turn to the aim point (`turn` s), then fly as 3 projectiles (30 dmg each, no ragdoll / knockback).
//     Snapshot rs = [ph, t*100, aimX, aimY, aimH*10]. Hooks: glTick/glSnap (js/09-glide), snapshot (js/15-modes), killProj (js/12).
//  Appended after the other 09-* files so SPELL_LIST indexes of saved kits stay valid.
// =====================================================================
const RIDE=defSpell(EARTH,{id:'rockride',v:{g:4,regen:0.3,delay:3,spd:1.6,turn:10,min:0.3,start:0.1,ramp:0.3},
  vn:{g:'เกจรวม (วิ)',regen:'เกจคืน /วิ',delay:'เริ่มคืนหลังไม่ใช้ (วิ)',spd:'ความเร็ว (เท่าของเดิน)',turn:'เลี้ยวไว',min:'เกจขั้นต่ำที่เปิดได้ (วิ)',start:'ท่าเตรียมก่อนออกตัว (วิ)',ramp:'เร่งจนสุดความเร็ว (วิ)'},
  role:'mobility',n:'Rock Ride',ic:'🏄',cd:0.4,
  d:'กดเปิด/กดอีกทีปิด: ขี่คลื่นหินไปบนพื้นเร็ว 1.6 เท่า หนามหินโผล่ใต้เท้าและข้างหลังตลอดทาง เลี้ยวตามกล้องได้ • เกจรวม 4 วิ คืน 0.3/วิ หลังไม่ได้ใช้ 3 วิ',fx:'ระหว่างขี่ตีธรรมดาไม่ได้ • ไม่มีดาเมจ',
  toggle(p){if(p.gl&&p.gl.k===3){rrEnd(p,1);return true;}return false;},
  cast(p,S){if(p.gl||p.flg||p.esurf||p.dfall||p.rgT>0)return false;if(p.rrG===undefined)p.rrG=S.v.g;if(p.rrG<S.v.min)return false;
    const d=glDir(p,0);p.d2on=0;p.d2f=0;p.gl={k:3,dx:d.x,dy:d.y,dz:0,t:0,it:0,age:0};p.shieldOn=false;p.slideT=0;p.d2h=0;
    emit({k:'efx',z:'rron',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(p.ang*100)/100,id:p.id});}});
function rrEnd(p,why){const S=p.gl;if(!S||S.k!==3)return;p.gl=null;p.dash=0;p.dashSp=0;p.d2h=0;p.rrLast=G.time;
  emit({k:'efx',z:'rroff',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(p.ang*100)/100,n:why|0,id:p.id});}
function rrTick(p,dt){const S=p.gl,V=RIDE.v;
  if(!p.alive||p.downed||p.stun>0||p.rgT>0||p.frz>0||p.root>0||p.cryo>0||p.esurf){rrEnd(p,0);return;}
  p.rrG-=dt;if(p.rrG<=0){p.rrG=0;rrEnd(p,0);return;}
  S.age+=dt;const d=glDir(p,0),k=1-Math.exp(-V.turn*dt);
  let nx=S.dx+(d.x-S.dx)*k,ny=S.dy+(d.y-S.dy)*k;const L=Math.hypot(nx,ny)||1;S.dx=nx/L;S.dy=ny/L;
  const r=clamp((S.age-V.start)/V.ramp,0,1),spd=PLAY.walk*V.spd*r*r*(3-2*r);   // brief crouch first, then eased acceleration
  p.ang=Math.atan2(S.dy,S.dx);p.dash=0.05;p.dashSp=Math.max(1e-6,spd);p.dashX=S.dx;p.dashY=S.dy;p.d2on=0;p.shieldOn=false;p.d2h=0;
  p.cd.basic=Math.max(p.cd.basic||0,0.1);}   // no basic attacks while riding
function rrRegen(p,dt){if(p.rrG!==undefined&&!(p.gl&&p.gl.k===3)&&G.time-(p.rrLast||0)>RIDE.v.delay)p.rrG=Math.min(RIDE.v.g,p.rrG+RIDE.v.regen*dt);}
function rrSnap(p){if(p.gl&&p.gl.k===3)return [3,0,Math.round(p.rrG*10)];if(p.rrG!==undefined&&p.rrG<RIDE.v.g-0.01)return [-1,0,Math.round(p.rrG*10)];return undefined;}

// ---------- Rock Spikes ----------
const RSP=defSpell(EARTH,{id:'rockspikes',v:{n:3,gap:1.2,fwd:3,len:1.5,lift:0.9,turn:0.32,auto:4,spd:2200,r:12,dmg:30,life:0.55},
  vn:{n:'จำนวนหนาม',gap:'ห่างกัน (ม.)',fwd:'โผล่ห่างตัว (ม.)',len:'ความสูงหนาม (ม.)',lift:'ลอยขึ้นก่อนยิง (ม.)',turn:'หมุนเข้าหาเป้า (วิ)',auto:'ไม่กดซ้ำ ยิงเอง (วิ)',spd:'ความเร็วหนามพุ่ง',r:'ขนาดชน',dmg:'ดาเมจต่อดอก',life:'บินนาน (วิ)'},
  role:'damage',n:'Rock Spikes',ic:'🔺',cd:8,
  d:'กระทืบพื้น หนามหิน 3 ดอกโผล่ตรงหน้า ชี้ขึ้นฟ้า เรียงข้างกัน ตามทิศที่เล็ง • กดซ้ำ = หนามลอยขึ้น หมุนชี้ไปที่เป้าแล้วพุ่งเร็วมาก ดอกละ 30 ไม่ทำให้ปลิว/กระเด็น • ไม่กดซ้ำใน 4 วิ ยิงออกไปเอง',fx:'ดาเมจ 30 ต่อดอก • ไม่มี ragdoll',
  toggle(p){if(!p.rsp||p.rsp.ph!==0)return false;p.rsp.ph=1;p.rsp.t=0;rspAimUpd(p);return true;},
  cast(p,S){if(p.rsp||p.esurf)return false;p.rsp={ph:0,t:0,ax:p.x,ay:p.y,ah:p.z+1};rspAimUpd(p);
    emit({k:'efx',z:'rsup',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(p.ang*100)/100,id:p.id});}});
Object.assign(PDEF,{erspike:{spd:RSP.v.spd,r:RSP.v.r,dmg:RSP.v.dmg,life:RSP.v.life,col:'#c9a36a'}});
SPELLS.erspike={hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');}};   // plain damage: no launch() / knock()
// base of spike i (sim px) in front of the player
function rspBase(x,y,a,i,n){const o=(i-(n-1)/2)*RSP.v.gap*20,f=RSP.v.fwd*20;return {x:x+Math.cos(a)*f-Math.sin(a)*o,y:y+Math.sin(a)*f+Math.cos(a)*o};}
// where the crosshair points (bots: nearest foe in front)
function rspAimUpd(p){const R=p.rsp;if(!R)return;const i=p.inp||{};let ax=i.ax,ay=i.ay,ah=i.ah;
  if(p.bot){let b=null,bd=1500;for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed)continue;const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<bd){bd=d;b=t;}}
    if(b){ax=b.x;ay=b.y;ah=cH(b)-0.2;}else ax=undefined;}
  if(!Number.isFinite(ax)||!Number.isFinite(ay)||Math.hypot(ax-p.x,ay-p.y)<80){ax=p.x+Math.cos(p.ang)*900;ay=p.y+Math.sin(p.ang)*900;ah=p.z+1.2;}
  if(!Number.isFinite(ah))ah=p.z+1.2;R.ax=ax;R.ay=ay;R.ah=ah;}
function rspTick(p,dt){const R=p.rsp;if(!R)return;
  if(!p.alive||p.downed||p.stun>0||p.rgT>0||p.frz>0){p.rsp=null;emit({k:'efx',z:'rsend',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(p.ang*100)/100,id:p.id});return;}   // hurt = the spikes crumble
  R.t+=dt;rspAimUpd(p);
  if(R.ph===0&&R.t>=RSP.v.auto){R.ph=1;R.t=0;emit({k:'sk',id:p.id,s:'rockspikes_2'});}
  else if(R.ph===1&&R.t>=RSP.v.turn)rspFire(p);}
function rspFire(p){const R=p.rsp,V=RSP.v;p.rsp=null;const a=p.ang,N=V.n;
  emit({k:'efx',z:'rsgo',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(a*100)/100,id:p.id});
  for(let i=0;i<N;i++){const b=rspBase(p.x,p.y,a,i,N),gh=groundH(b.x,b.y,p.z),ch=gh+V.len/2+V.lift;   // spike centre = projectile start
    const dx=R.ax-b.x,dy=R.ay-b.y,dh=(R.ah-ch)*20,L=Math.hypot(dx,dy,dh)||1,ux=dx/L,uy=dy/L,uh=dh/L;
    const pr=shoot(p,'erspike',{sp:'erspike',quiet:1,noImpact:1,life:V.life});if(!pr)continue;
    pr.x=b.x;pr.y=b.y;pr.h=ch;pr.vx=ux*V.spd;pr.vy=uy*V.spd;pr.vh=uh*V.spd/20;}}
// projectile ended (hit / wall / ground): dust + chunks (js/12 killProj)
function rspBoom(pr){if(pr.life>0){damageEnv(pr.x,pr.y,50,6*ERV.env,pr.owner,'rock',Math.max(0.3,pr.h));
  emit({k:'efx',z:'rshit',x:Math.round(pr.x),y:Math.round(pr.y),h:Math.round(pr.h*10)/10,a:Math.round(Math.atan2(pr.vy,pr.vx)*100)/100});}}
function rspSnap(p){const R=p.rsp;return R?[R.ph,Math.round(R.t*100),Math.round(R.ax),Math.round(R.ay),Math.round(R.ah*10)]:undefined;}
// every tick (js/09-glide glTick)
function earth2Tick(p,dt){rrRegen(p,dt);if(p.rsp)rspTick(p,dt);}

// ---------- kit: Stone Mark • Rock Spikes • Stone Barrage • Rock Surf • Rock Ride ----------
SPELLS.mudswamp.retired=1;SPELLS.rampart.retired=1;
PATHS[EARTH].def=['stonemark','rockspikes','stonebarrage','rocksurf','rockride'];
