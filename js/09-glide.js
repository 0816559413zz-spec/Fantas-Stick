// =====================================================================
//  Glide + lunge skills (user 2026-12-07)
//   • Fire Dash (Pyro, replaces Ring of Embers): press = on, press again = off. Gauge FDASH.v.g s, drains while on,
//     refills `regen`/s after `delay` s unused. Hovers `lift` m over the floor, flat, always forward, steers with the camera.
//   • Permafrost (Frost, js/07): 3 s flight along the camera (pitch too), lays standable ice slabs (G.ices st:1, groundH js/04).
//     On the ground it can only go up; going down only while in the air.
//   • Frost Lunge (Frost, replaces Frostbite Aura): short wind-up, long straight lunge, 30 dmg to each enemy on the way or at the end.
//     User 2026-12-08: much further (28 m) and a blink (wind-up + lunge = 0.25 s); hits are checked along the whole path moved each tick.
//  Moves through p.dash (like Rock Surf, js/09-earth) with gravity off (p.d2h). Snapshots: gl = [kind 1 fire / 2 frost / 0 gauge only,
//  pitch*100, gauge*10] • flg = [1 wind-up / 2 lunge / 3 end slash, angle*100]
// =====================================================================
const FDASH=defSpell(0,{id:'firedash',v:{g:4,regen:0.3,delay:3,spd:2.25,lift:0.3,turn:10,min:0.3},vn:{g:'เกจรวม (วิ)',regen:'เกจคืน /วิ',delay:'เริ่มคืนหลังไม่ใช้ (วิ)',spd:'ความเร็ว (เท่าของเดิน)',lift:'ลอยจากพื้น (ม.)',turn:'เลี้ยวไว',min:'เกจขั้นต่ำที่เปิดได้ (วิ)'},role:'mobility',n:'Fire Dash',ic:'🔥',cd:0.4,
  d:'กดเปิด/กดอีกทีปิด: ลอยจากพื้นเล็กน้อยแล้วพุ่งไปข้างหน้าเร็ว 2.25 เท่า เลี้ยวตามกล้องได้ตลอด • เกจรวม 4 วิ คืน 0.3/วิ หลังไม่ได้ใช้ 3 วิ',fx:'ระหว่างพุ่งตีธรรมดาไม่ได้',
  toggle(p){if(p.gl&&p.gl.k===1){glEnd(p,0);return true;}return false;},
  cast(p,S){if(p.gl||p.esurf||p.dfall)return false;if(p.fdG===undefined)p.fdG=S.v.g;if(p.fdG<S.v.min)return false;glStart(p,1);}});
const FLUNGE=defSpell(1,{id:'frostlunge',v:{dist:320,t:0.25,wind:0.06,dmg:30,w:34,endR:100,endT:0.22},vn:{dist:'ระยะพุ่ง',t:'เวลาพุ่ง (วิ)',wind:'ท่าเตรียม (วิ)',dmg:'ดาเมจ (ครั้งเดียวต่อศัตรู)',w:'ความกว้างที่โดนระหว่างทาง',endR:'ฟันตอนถึง • รัศมี',endT:'ท่าฟันตอนถึง (วิ)'},role:'engage',n:'Frost Lunge',ic:'🗡️',cd:8,
  d:'ตั้งการ์ด ดาบชี้ไปข้างหลัง แล้วพุ่งตรงไปข้างหน้า ~16 ม. เร็วมาก (ทั้งท่า ~0.3 วิ) ฟันศัตรูระหว่างทางและตรงจุดที่ถึง 30 ดาเมจ (โดนครั้งเดียวต่อตัว)',fx:'ไม่ทำให้ตัวปลิว • พุ่งกลางอากาศได้ (ไม่ตกระหว่างพุ่ง)',
  cast(p,S){if(p.gl||p.flg||p.esurf)return false;const i=p.inp||{},dx=(i.ax??p.x)-p.x,dy=(i.ay??p.y)-p.y,a=!p.bot&&Math.hypot(dx,dy)>1?Math.atan2(dy,dx):p.ang;
    p.flg={ph:1,t:S.v.wind,a,hit:new Set()};p.d2on=0;p.d2f=0;p.ang=a;p.shieldOn=false;p.slideT=0;emit({k:'efx',z:'flgwind',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(a*100)/100,id:p.id});}});
PATHS[0].def=['kindle','dragonfall','firedash','ignitionsnap'];if(SPELLS.blazeform)SPELLS.blazeform.retired=1;   // Blazeform out (user 2026-12-08, notes/pyro-tdm.md)
PATHS[1].def=['frostforge','frostlunge','permafrost','glacierrend'];
function glDir(p,maxP){const i=p.inp||{},dx=(i.ax??p.x)-p.x,dy=(i.ay??p.y)-p.y,dist=Math.hypot(dx,dy);
  const a=!p.bot&&dist>0.01?Math.atan2(dy,dx):p.ang,pt=maxP&&!p.bot&&dist>0.01&&Number.isFinite(i.ah)?clamp(Math.atan2((i.ah-(p.z+1.2))*20,dist),-maxP,maxP):0;
  return {x:Math.cos(a)*Math.cos(pt),y:Math.sin(a)*Math.cos(pt),z:Math.sin(pt)};}
function glStart(p,k){const d=glDir(p,k===2?PERMA.v.pitch:0);
  p.d2on=0;p.d2f=0;p.gl={k,dx:d.x,dy:d.y,dz:k===2?d.z:0,t:k===2?PERMA.v.time:0,it:0};p.shieldOn=false;p.slideT=0;p.d2h=1;
  emit({k:'efx',z:'glon',x:Math.round(p.x),y:Math.round(p.y),h:p.z,n:k,id:p.id});}
function glEnd(p,why){const S=p.gl;if(!S)return;p.gl=null;p.dash=0;p.dashSp=0;p.d2h=0;if(S.k===1)p.fdLast=G.time;
  emit({k:'efx',z:'gloff',x:Math.round(p.x),y:Math.round(p.y),h:p.z,n:S.k,id:p.id});}
// Fire Dash fire trail (user 2026-12-08, notes/pyro-tdm.md): short segments on the floor for FDTR.t s; enemies crossing get +1 Burning
//  (no damage, max once per FDTR.cd s per enemy across all segments) • host G.fpaths (js/06 updateFirePaths) • view efx fdtr (js/36 PFTR)
const FDTR={every:0.12,t:2,w:30,cd:1};
function fdTrail(p,dt){const S=p.gl;S.tr=(S.tr||0)-dt;if(S.tr>0&&S.tx!=null)return;S.tr=FDTR.every;
  if(S.tx!=null&&Math.hypot(p.x-S.tx,p.y-S.ty)>4){const ph=groundH(p.x,p.y,p.z);(G.fpaths||(G.fpaths=[])).push({h:ph,x0:S.tx,y0:S.ty,x1:p.x,y1:p.y,t:FDTR.t,tt:0.5,owner:p.id,team:p.team,on:new Map(),w:FDTR.w,nd:1});
    emit({k:'efx',z:'fdtr',x:Math.round(S.tx),y:Math.round(S.ty),x2:Math.round(p.x),y2:Math.round(p.y),h:Math.round(ph*10)/10,t:FDTR.t});}
  S.tx=p.x;S.ty=p.y;}
// every tick, before the move (js/11 hostStep)
function glTick(p,dt){
  earth2Tick(p,dt);if(p.gl&&p.gl.k===3){rrTick(p,dt);return;}   // Earth: Rock Ride / Rock Spikes (js/09-earth2)
  if(p.fdG!==undefined&&!(p.gl&&p.gl.k===1)&&G.time-(p.fdLast||0)>FDASH.v.delay)p.fdG=Math.min(FDASH.v.g,p.fdG+FDASH.v.regen*dt);
  if(p.flg)flgTick(p,dt);
  const S=p.gl;if(!S)return;
  if(!p.alive||p.downed||p.stun>0||p.rgT>0||p.frz>0||p.root>0||p.cryo>0){glEnd(p,0);return;}
  const fire=S.k===1,V=fire?FDASH.v:PERMA.v,gz=groundH(p.x,p.y,p.z);
  if(fire){p.fdG-=dt;if(p.fdG<=0){p.fdG=0;glEnd(p,0);return;}fdTrail(p,dt);}else{S.t-=dt;if(S.t<=0){glEnd(p,0);return;}}
  const d=glDir(p,fire?0:V.pitch),k=1-Math.exp(-V.turn*dt);
  let nx=S.dx+(d.x-S.dx)*k,ny=S.dy+(d.y-S.dy)*k,nz=fire?0:S.dz+(d.z-S.dz)*k;const L=Math.hypot(nx,ny,nz)||1;S.dx=nx/L;S.dy=ny/L;S.dz=nz/L;
  const spd=PLAY.walk*V.spd,hz=Math.hypot(S.dx,S.dy);
  p.ang=Math.atan2(S.dy,S.dx);p.dash=0.05;p.dashSp=spd*hz;p.dashX=hz>1e-3?S.dx/hz:0;p.dashY=hz>1e-3?S.dy/hz:0;p.vz=0;p.d2h=1;p.d2on=0;p.shieldOn=false;
  p.cd.basic=Math.max(p.cd.basic||0,0.1);   // no basic attacks while gliding
  if(fire){p.z+=(gz+V.lift-p.z)*Math.min(1,dt*10);}   // hover over the floor (steps, ramps)
  else{let vz=S.dz*spd/20;if(p.z<=gz+0.05&&vz<0)vz=0;p.z=Math.max(gz,p.z+vz*dt);   // on the ground: only up
    S.it-=dt;if(S.it<=0){S.it=V.iceGap;addIce({x:p.x,y:p.y,r:V.iceR,t:V.ice,h:p.z,owner:p.id,team:p.team,kind:'pf',st:1});}}}   // view joins the drops into one smooth ice strip (js/19 pfPathAdd)
// Frost Lunge: wind-up (still) -> lunge (hits along the way) -> end slash (hits around the arrival point)
function flgTick(p,dt){const F=p.flg,V=FLUNGE.v;
  if(!p.alive||p.downed||p.stun>0||p.rgT>0||p.frz>0){flgEnd(p);return;}
  F.t-=dt;
  if(F.ph===1){p.dash=0.05;p.dashSp=1e-6;p.dashX=Math.cos(F.a);p.dashY=Math.sin(F.a);p.vz=0;p.d2h=1;p.ang=F.a;
    if(F.t<=0){F.ph=2;F.t=V.t;p.dash=V.t;p.dashSp=V.dist/V.t;F.sx=F.lx=p.x;F.sy=F.ly=p.y;emit({k:'efx',z:'flggo',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(F.a*100)/100,id:p.id});}return;}
  if(F.ph===2){p.vz=0;p.d2h=1;p.ang=F.a;flgHit(p,PR+V.w,F.lx,F.ly);F.lx=p.x;F.ly=p.y;
    if(F.t<=0||!(p.dash>0)){F.ph=3;F.t=V.endT;p.dash=0;p.dashSp=0;flgHit(p,V.endR);
      emit({k:'efx',z:'flgend',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(F.a*100)/100,r:V.endR,sx:Math.round(F.sx??p.x),sy:Math.round(F.sy??p.y),id:p.id});}return;}
  if(F.t<=0)flgEnd(p);}
function flgHit(p,R,ax,ay){const F=p.flg,V=FLUNGE.v;ax??=p.x;ay??=p.y;const ux=p.x-ax,uy=p.y-ay,uu=ux*ux+uy*uy;   // distance to the segment moved this tick (fast lunge skips no one)
  for(const t of foesOf(p.team)){if(F.hit.has(t)||t.dead||t.alive===false||t.downed)continue;
    {const k=uu>0?clamp(((t.x-ax)*ux+(t.y-ay)*uy)/uu,0,1):1;if(Math.hypot(t.x-ax-ux*k,t.y-ay-uy*k)>R+(t.r||PR))continue;}if(Math.abs((t.z||t.h||0)-(p.z||0))>2.2)continue;
    F.hit.add(t);aoeHit(p,t,V.dmg);emit({k:'efx',z:'flghit',x:Math.round(t.x),y:Math.round(t.y),h:cH(t),id:p.id});}
  damageEnv(p.x,p.y,R,V.dmg*0.5,p.id,'ice',p.z);}
function flgEnd(p){if(!p.flg)return;p.flg=null;p.d2h=0;if(!p.gl){p.dash=0;p.dashSp=0;}}
function glSnap(p){{const r=rrSnap(p);if(r)return r;}if(p.gl)return [p.gl.k,Math.round(Math.asin(clamp(p.gl.dz,-1,1))*100),Math.round((p.fdG??0)*10)];
  if(p.fdG!==undefined&&p.fdG<FDASH.v.g-0.01)return [0,0,Math.round(p.fdG*10)];return undefined;}
function flgSnap(p){const F=p.flg;return F?[F.ph,Math.round(F.a*100)]:undefined;}
function glReset(p){p.gl=null;p.flg=null;p.fdG=undefined;p.fdLast=0;p.rrG=undefined;p.rrLast=0;p.rsp=null;p.djN=0;p.djT=0;p.djU=false;p.d2h=0;}   // match start / respawn (js/03 pathReset, js/11 resetBody): G.time restarts each match
