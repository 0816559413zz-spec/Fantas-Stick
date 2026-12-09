// =====================================================================
//  Storm — Orb kit (user design 2026-12-05, designs/storm-orb-kit.md; Update 2 there overrides older lines)
//  One lightning orb. Every skill has 2 modes: orb WITH you / orb OUTSIDE (parked, comes back after 8 s).
//  Host state p.so: m 0 held | 1 thrown (BA) | 2 flying to a spot (Orb Shot) | 3 parked | 4 flying home
//  No ragdoll on any Storm skill. Only Overload staggers. Shared Dash (js/09-dash2). Old Storm code (js/08) stays but is unused.
//  Last in FILES of the spell files so saved-kit spell indices do not shift.
// =====================================================================
const SORB_ON=true;
const SOV=PATHS[2].sov={
  throwWind:.14,lineWind:.1,shotWind:.35,tpWind:.25,tpRise:2.4,throwHold:.22,throwR:400,throwSp:900,throwW:70,throwDmg:15,throwSlow:1,throwSlowT:0,throwCd:.17,   // BA with the orb (slow = speed factor: .8 = 20% slower)
  lineCd:.7,lineR:600,lineDmg:6,lineSlow:1,lineSlowT:0,lineW:28,                   // BA with the orb outside (hitscan lightning line)
  park:8,homeSp:2200,shotSp:1500,                                                      // parked time, fly-home speed, Orb Shot fly speed
  h0:1.55                                                                               // orb height above the feet (shoulder)
};
PATHS[2].n='สายสายฟ้า';PATHS[2].d='ลูกออร์บสายฟ้าลูกเดียว — ทุกสกิลมี 2 แบบ: ออร์บอยู่กับตัว / ออร์บอยู่ข้างนอก • ดาเมจวงกว้าง ช็อตให้ช้า มีแต่ Overload ที่ทำให้ชะงัก';
PATHS[2].combo='ขว้างออร์บ (BA) • Orb Shot ส่งออร์บไปค้าง แล้ว BA กลายเป็นเส้นสายฟ้า • Overload ที่ออร์บ = วาร์ปไปหาออร์บแล้วระเบิด • Aim Mode ยิงเลเซอร์โดนออร์บ = Relay Shot 40';
PATHS[2].def=['orbshot','overload','stormaura','aimmode'];   // 4 skills, no pick (user 2026-12-09: Lightning Shield folded into Aura)
const SO_R=x=>Math.round(x),SO_R1=x=>Math.round(x*10)/10;
function soState(p){if(!p.so)p.so={m:0,x:p.x,y:p.y,h:(p.z||0)+SOV.h0,vx:0,vy:0,vh:0,d:0,t:0,hit:null};return p.so;}
function soHeld(p){return !p.so||p.so.m===0;}
function soOut(p){return !!p.so&&p.so.m===3;}
function soShoulder(p){const a=p.ang+Math.PI/2;return {x:p.x+Math.cos(a)*9,y:p.y+Math.sin(a)*9,h:(p.z||0)+SOV.h0};}   // right shoulder (sim units)
function soAimH(p,def,lo){const i=p.inp;return i&&Number.isFinite(i.ah)?clamp(i.ah,(p.z||0)-(lo??1),(p.z||0)+8):def;}   // lo = how far below the feet the aim may go (Orb Shot/throw: 40 m, user 2026-12-10: aim down from high ground)
function soAimPt(p,maxR){const i=p.inp||{};let ax=Number.isFinite(i.ax)?i.ax:p.x+Math.cos(p.ang)*maxR,ay=Number.isFinite(i.ay)?i.ay:p.y+Math.sin(p.ang)*maxR;
  const d=Math.hypot(ax-p.x,ay-p.y);if(d>maxR){ax=p.x+(ax-p.x)/d*maxR;ay=p.y+(ay-p.y)/d*maxR;}
  return {x:clamp(ax,30,MW-30),y:clamp(ay,30,MH-30)};}
// enemies near a 3D segment (sim units, h in metres → ×20)
function soSegFoes(team,x0,y0,h0,x1,y1,h1,w){const out=[],dx=x1-x0,dy=y1-y0,dh=(h1-h0)*20,L2=dx*dx+dy*dy+dh*dh||1;
  for(const t of foesOf(team)){if(t.dead||t.alive===false||t.downed)continue;const th=cH(t);
    const u=clamp(((t.x-x0)*dx+(t.y-y0)*dy+(th-h0)*20*dh)/L2,0,1),px=x0+dx*u,py=y0+dy*u,ph=h0+(h1-h0)*u;
    if(Math.hypot(t.x-px,t.y-py)<=w+(t.r||PR)&&Math.abs(th-ph)<w/20+1.3)out.push({t,u});}
  return out.sort((a,b)=>a.u-b.u);}
function soBurst(p,x,y,h,r,dmg,fn){p.baHit=0;for(const t of foesIn(p.team,x,y,r,h+3.5,h-3)){if(!t.isE&&t.inv>0)continue;aoeHit(p,t,dmg,fn);}damagePropsIn(x,y,r,dmg,p.id);}
// move a flying orb; returns 1 when it reached its end / a wall
function soFly(so,dt){const sp=Math.hypot(so.vx,so.vy,so.vh*20)||1,step=Math.min(sp*dt,so.d);if(step<=0)return 1;
  const k=step/sp,nx=so.x+so.vx*k,ny=so.y+so.vy*k,nh=so.h+so.vh*k;
  const w=bldRay(so.x,so.y,so.h,nx,ny,nh);
  if(w||nx<25||nx>MW-25||ny<25||ny>MH-25||nh<groundH(nx,ny,nh)+.15){if(w){so.x+=(nx-so.x)*w.t;so.y+=(ny-so.y)*w.t;so.h+=(nh-so.h)*w.t;}so.d=0;return 1;}
  so.px=so.x;so.py=so.y;so.ph=so.h;so.x=nx;so.y=ny;so.h=nh;so.d-=step;return so.d<=.5?1:0;}
function soAim3(so,x0,y0,h0,x1,y1,h1,sp){const dx=x1-x0,dy=y1-y0,dh=(h1-h0)*20,L=Math.hypot(dx,dy,dh)||1;so.x=x0;so.y=y0;so.h=h0;so.vx=dx/L*sp;so.vy=dy/L*sp;so.vh=dh/L*sp/20;so.d=L;}
function soHome(p,blink){const so=soState(p),s=soShoulder(p);
  if(blink){emit({k:'efx',z:'soblink',x:SO_R(so.x),y:SO_R(so.y),h:SO_R1(so.h),id:p.id});so.m=0;so.x=s.x;so.y=s.y;so.h=s.h;so.hit=null;return;}
  so.m=4;so.t=0;emit({k:'efx',z:'sorecall',x:SO_R(so.x),y:SO_R(so.y),h:SO_R1(so.h),id:p.id});}
// ---------- per tick (from stormTick, js/08) ----------
function stormOrbTick(p,dt){
  if(!p.alive||p.downed){if(p.so&&p.so.m!==0){p.so.m=0;p.so.hit=null;}p.soAim=null;p.soOv=null;p.soAura=null;p.soSh=null;p.soRel=null;p.soThW=null;p.soShW=null;p.soTp=null;p.soLnW=null;return;}
  const so=soState(p);
  const busy=p.stun>0||p.frz>0;
  if(p.soThW){p.soThW.t-=dt;if(busy)p.soThW=null;else if(p.soThW.t<=0){p.soThW=null;soThrow(p);}}   // BA wind-up (orb pulls back) → throw
  if(p.soLnW){p.soLnW.t-=dt;if(busy)p.soLnW=null;else if(p.soLnW.t<=0){p.soLnW=null;soLine(p);}}
  if(p.soShW){p.soShW.t-=dt;if(busy)p.soShW=null;else if(p.soShW.t<=0){p.soShW=null;soShotFire(p);}}   // Orb Shot wind-up (orb circles the body) → fire
  if(p.soTp)soTpTick(p,dt,busy);
  if(so.m===0&&!p.soOv){const s=soShoulder(p);so.x=s.x;so.y=s.y;so.h=s.h;}
  else if(so.m===1&&so.hd>0){so.hd-=dt;if(so.hd<=0){so.hd=0;soHome(p,true);p.cd.basic=Math.max(p.cd.basic||0,SOV.throwCd);}}   // at max range: shock around for a moment, then blink home
  else if(so.m===1){   // BA throw: shock everyone near the path once, blink home at the end
    const x0=so.x,y0=so.y,h0=so.h,end=soFly(so,dt);
    for(const {t} of soSegFoes(p.team,x0,y0,h0,so.x,so.y,so.h,SOV.throwW)){if(so.hit.has(t))continue;so.hit.add(t);p.baHit=1;
      if(aoeHit(p,t,SOV.throwDmg,SOV.throwSlowT>0?t=>addSlow(t,SOV.throwSlow,SOV.throwSlowT):null))emit({k:'efx',z:'sohit',x:SO_R(t.x),y:SO_R(t.y),h:SO_R1(cH(t)),x2:SO_R(so.x),y2:SO_R(so.y),h2:SO_R1(so.h),id:p.id});p.baHit=0;}
    if(end)so.hd=SOV.throwHold;
  }else if(so.m===2){   // Orb Shot flight → burst → park
    if(soFly(so,dt)){so.m=3;so.t=SOV.park;soBurst(p,so.x,so.y,so.h,OSHOT.v.r,OSHOT.v.dmg);
      emit({k:'efx',z:'soboom',x:SO_R(so.x),y:SO_R(so.y),h:SO_R1(so.h),g:SO_R1(groundH(so.x,so.y,so.h)),r:OSHOT.v.r,id:p.id});}
  }else if(so.m===3){so.t-=dt;if(p.soTp)so.t=Math.max(so.t,.5);if(so.t<=0)soHome(p,false);}
  else if(so.m===4){const s=soShoulder(p),dx=s.x-so.x,dy=s.y-so.y,dh=(s.h-so.h)*20,L=Math.hypot(dx,dy,dh),st=SOV.homeSp*dt;
    if(L<=st+4){so.m=0;so.x=s.x;so.y=s.y;so.h=s.h;emit({k:'efx',z:'sohome',x:SO_R(s.x),y:SO_R(s.y),h:SO_R1(s.h),id:p.id});}
    else{so.x+=dx/L*st;so.y+=dy/L*st;so.h+=dh/L*st/20;}}
  if(p.soOv)soOverloadTick(p,dt);
  if(p.soAura)soAuraTick(p,dt);
  if(p.soSh){p.soSh.t-=dt;if(p.soSh.z&&!soOut(p))p.soSh.t=0;if(p.soSh.t<=0)p.soSh=null;}
  if(p.soAim){const A=p.soAim;A.t-=dt;A.age=(A.age||0)+dt;
    if(!A.shot&&!p.bot&&A.k&&p.inp&&!p.inp['h'+A.k]&&A.age>.06&&!(p.stun>0))soLaser(p);   // Aim Mode = hold the key, release = laser (user 2026-12-10)
    else if(!A.shot&&A.t<=0&&!(p.stun>0))soLaser(p);   // held to the end = fires by itself
    if(p.soAim&&(p.soAim.t<=0||p.stun>0))p.soAim=null;}
  if(p.soRel){p.soRel.t-=dt;if(p.soRel.t<=0){const r=p.soRel;p.soRel=null;soBurst(p,r.x,r.y,r.h,AIMM.v.relayR,AIMM.v.relayDmg);
    emit({k:'efx',z:'sorelayb',x:SO_R(r.x),y:SO_R(r.y),h:SO_R1(r.h),g:SO_R1(groundH(r.x,r.y,r.h)),r:AIMM.v.relayR,id:p.id});}}
}
// ---------- basic attack ----------
function soThrow(p){const so=soState(p);if(so.m!==0)return;
    const s=soShoulder(p),a=soAimPt(p,SOV.throwR),d=Math.hypot(a.x-s.x,a.y-s.y)||1,R=SOV.throwR,ex=s.x+(a.x-s.x)/d*R,ey=s.y+(a.y-s.y)/d*R;
    const eh=clamp(s.h+(soAimH(p,s.h,40)-s.h)*R/Math.max(d,60),(p.z||0)-40,(p.z||0)+7);
    so.m=1;so.hd=0;so.hit=new Set();soAim3(so,s.x,s.y,s.h,ex,ey,eh,SOV.throwSp);
    emit({k:'efx',z:'sothrow',x:SO_R(s.x),y:SO_R(s.y),h:SO_R1(s.h),x2:SO_R(ex),y2:SO_R(ey),h2:SO_R1(eh),T:Math.round(so.d/SOV.throwSp*100)/100,id:p.id});}

function stormOrbBasic(p,inp,dt,setCd){
  const so=soState(p),prevF=p.soFPrv;p.soFPrv=inp.fire;
  if(p.soOv||p.soThW||p.soShW||p.soTp||p.soLnW)return;   // wind-ups: hands busy
  if(p.soAim&&!p.soAim.shot){if(inp.fire&&!prevF)soLaser(p);return;}   // Aim Mode: left click = the special laser (user 2026-12-08, was right click; no normal BA until it is fired)
  if(!inp.fire||p.cd.basic>0)return;
  if(so.m===0){   // Orb Throw: short wind-up (orb pulls back behind the shoulder), then soThrow
    p.soThW={t:SOV.throwWind};emit({k:'efx',z:'sothw',x:SO_R(p.x),y:SO_R(p.y),h:SO_R1(p.z||0),T:SOV.throwWind,id:p.id});setCd('basic',SOV.throwWind+SOV.throwCd);
  }else if(so.m===3){   // Lightning Line (orb outside): tiny wind-up (hand pulls back), then soLine
    p.soLnW={t:SOV.lineWind};emit({k:'efx',z:'solnw',x:SO_R(p.x),y:SO_R(p.y),h:SO_R1(p.z||0),T:SOV.lineWind,id:p.id});setCd('basic',SOV.lineCd);
  }
}
function soLine(p){const so=soState(p);if(so.m!==3)return;
    const h=(p.z||0)+1.35,a=p.ang,c=Math.cos(a),sn=Math.sin(a);let len=windBlockLen(p.team,p.x,p.y,a,SOV.lineR,h);
    const ah=soAimH(p,h),dh=(ah-h)/Math.max(60,Math.hypot((p.inp?.ax??p.x)-p.x,(p.inp?.ay??p.y)-p.y));   // metres per sim unit
    const w=bldRay(p.x,p.y,h,p.x+c*len,p.y+sn*len,h+dh*len);if(w)len*=w.t;
    let ex=p.x+c*len,ey=p.y+sn*len,eh=h+dh*len,hitT=null;
    const L=soSegFoes(p.team,p.x,p.y,h,ex,ey,eh,SOV.lineW);
    if(L.length){hitT=L[0].t;ex=hitT.x;ey=hitT.y;eh=cH(hitT);p.baHit=1;aoeHit(p,hitT,SOV.lineDmg,SOV.lineSlowT>0?t=>addSlow(t,SOV.lineSlow,SOV.lineSlowT):null);p.baHit=0;}
    emit({k:'efx',z:'soline',x:SO_R(p.x),y:SO_R(p.y),h:SO_R1(h),x2:SO_R(ex),y2:SO_R(ey),h2:SO_R1(eh),t:hitT?1:0,id:p.id});
}
PBASIC[2].tick=stormOrbBasic;PBASIC[2].dash=null;PBASIC[2].hit=function(pr,t){damage(t,pr.dmg,pr.owner,'proj');};
PBASIC[2].n='ขว้างออร์บ / เส้นสายฟ้า';
PBASIC[2].d='ออร์บอยู่กับตัว: คลิก = ขว้างออร์บไกล 400 ช็อตทุกคนใกล้ทาง 15 (ไม่ช้า) สุดระยะแล้ววาร์ปกลับ (glitch) ขว้างได้ทุก ~1 วิ • ออร์บอยู่ข้างนอก: เส้นสายฟ้า 6 ดาเมจ ทุก 0.7 วิ ไกล 600 (ไม่ช้า)';
PBASIC[2].shd='ไม่มีโล่คลิกขวา — ใน Aim Mode คลิกซ้าย = เลเซอร์พิเศษ (ยิงปกติไม่ได้จนกว่าจะยิงเลเซอร์)';
// ---------- skills ----------
// 1. Orb Shot: with orb = shoot it to the aim spot, burst once (no slow), it parks there 8 s • outside = pull it back (press again, no cooldown)
const OSHOT=defSpell(2,{id:'orbshot',v:{range:600,r:120,dmg:20},vn:{range:'ระยะยิง',r:'รัศมีระเบิด',dmg:'ดาเมจระเบิด'},role:'damage',n:'Orb Shot',ic:'🔵',cd:10,
  d:'ออร์บอยู่กับตัว: ยิงออร์บไปจุดเล็ง (ไกล 600) ระเบิด 1 ครั้ง r120 20 ดาเมจ แล้วค้างอยู่ตรงนั้น 8 วิ (ไม่ช็อต) • ออร์บอยู่ข้างนอก: กดอีกครั้ง = ดึงออร์บกลับ',fx:'ไม่มี slow',
  toggle(p){if(SORB_ON&&soOut(p)){soHome(p,false);return true;}return false;},
  cast(p,S){const so=soState(p);if(p.soOv||p.soShW||p.soTp||so.m===2||so.m===3)return false;
    if(so.m===1||so.m===4)soHome(p,true);p.soThW=null;   // bug fix 2026-12-10: orb mid-throw / flying home blocked the cast with the cooldown ready
    p.soShW={t:SOV.shotWind};emit({k:'efx',z:'soshw',x:SO_R(p.x),y:SO_R(p.y),h:SO_R1(p.z||0),T:SOV.shotWind,id:p.id});}});
function soShotFire(p){const so=soState(p),S=OSHOT;if(so.m!==0)return;const s=soShoulder(p),a=soAimPt(p,S.v.range);const ah=soAimH(p,(p.z||0)+1,40);const eh=Math.max(groundH(a.x,a.y,ah+1)+.9,ah);   // floor under the aim point, not under us
    so.m=2;soAim3(so,s.x,s.y,s.h,a.x,a.y,Math.min(eh,(p.z||0)+8),SOV.shotSp);
    emit({k:'efx',z:'soshot',x:SO_R(s.x),y:SO_R(s.y),h:SO_R1(s.h),x2:SO_R(so.x+so.vx*so.d/SOV.shotSp),y2:SO_R(so.y+so.vy*so.d/SOV.shotSp),h2:SO_R1(so.h+so.vh*so.d/SOV.shotSp),id:p.id});}
// 2. Overload (the only stagger): with orb = orb rises above-front (wind-up) and explodes as a dome • outside = teleport to the orb, same burst there, orb collected, BA ready
const OVLD=defSpell(2,{id:'overload',v:{windup:.35,r:200,dmg:40,stag:.6,up:2.6,fwd:36},vn:{windup:'ท่าเตรียม (วิ)',r:'รัศมีโดม',dmg:'ดาเมจ',stag:'ชะงัก (วิ)',up:'ออร์บลอยสูง (ม.)',fwd:'ออร์บไปข้างหน้า'},role:'control',n:'Overload',ic:'💥',cd:12,
  d:'ออร์บอยู่กับตัว: ออร์บลอยขึ้นเหนือหัวด้านหน้า แล้วระเบิดเป็นโดมสายฟ้า r200 40 ดาเมจ + ชะงัก 0.6 วิ • ออร์บอยู่ข้างนอก: วาร์ปไปหาออร์บ ระเบิดตรงนั้น เก็บออร์บ ขว้างได้ทันที + Orb Shot คูลดาวน์รีเซ็ต',fx:'สกิลเดียวที่ทำให้ชะงัก',
  cast(p,S){const so=soState(p);if(p.soOv||p.soTp||p.soShW||so.m===1||so.m===2||so.m===4)return false;p.soThW=null;
    if(so.m===3){p.soTp={t:SOV.tpWind,gh:groundH(so.x,so.y,so.h)};emit({k:'efx',z:'sotpw',x:SO_R(so.x),y:SO_R(so.y),h:SO_R1(so.h),h2:SO_R1(p.soTp.gh+SOV.tpRise),T:SOV.tpWind,id:p.id});return;}   // TP: prep pose + orb rises, then soTpTick teleports
    const a=p.ang,f=S.v.fwd;p.soOv={t:S.v.windup,x:p.x+Math.cos(a)*f,y:p.y+Math.sin(a)*f,h:(p.z||0)+S.v.up};
    emit({k:'efx',z:'sovwind',x:SO_R(p.soOv.x),y:SO_R(p.soOv.y),h:SO_R1(p.soOv.h),T:S.v.windup,id:p.id});}});
function soTpTick(p,dt,busy){const T=p.soTp,so=soState(p);if(busy||so.m!==3){p.soTp=null;return;}T.t-=dt;so.h+=(T.gh+SOV.tpRise-so.h)*Math.min(1,dt*14);   // rate 9→14 with the shorter charge (user 2026-12-08) so the orb still reaches the top
  if(T.t>0)return;p.soTp=null;const fx=p.x,fy=p.y,fh=p.z||0;
  p.x=clamp(so.x,30,MW-30);p.y=clamp(so.y,30,MH-30);p.z=Math.max(so.h+.15,groundH(p.x,p.y,so.h));p.vx=p.vy=0;p.vz=1.5;p.inv=Math.max(p.inv||0,.2);   // appear on top of the orb, middle
  emit({k:'efx',z:'sotp',x:SO_R(fx),y:SO_R(fy),h:SO_R1(fh),x2:SO_R(p.x),y2:SO_R(p.y),h2:SO_R1(p.z),id:p.id});
  soOverloadBoom(p,so.x,so.y,so.h,1);so.m=0;so.hit=null;p.cd.basic=0;
  {const i=p.kitIds.indexOf('orbshot');if(i>=0)p.cd[SLOTK[i]]=0;}}   // TP also resets Orb Shot's cooldown (user 2026-12-08)
function soOverloadTick(p,dt){const O=p.soOv,so=soState(p);O.t-=dt;so.x+=(O.x-so.x)*Math.min(1,dt*12);so.y+=(O.y-so.y)*Math.min(1,dt*12);so.h+=(O.h-so.h)*Math.min(1,dt*12);
  if(p.stun>0||p.frz>0){p.soOv=null;return;}
  if(O.t<=0){p.soOv=null;soOverloadBoom(p,O.x,O.y,O.h,0);}}
function soOverloadBoom(p,x,y,h,tp){const V=OVLD.v,gh=groundH(x,y,h);
  soBurst(p,x,y,gh,V.r,V.dmg,t=>addStun(t,V.stag));
  emit({k:'efx',z:'sovboom',x:SO_R(x),y:SO_R(y),h:SO_R1(gh),oh:SO_R1(h),r:V.r,tp:tp?1:0,id:p.id});}
// 3. Aura: 5 s, pulse every 1 s (no slow) • orb with you (user 2026-12-09) = powered: 15 per pulse + shield 35% for the aura + 1.5 s,
//    orb spins fast round the body • orb outside = around you AND around the orb, 10 per pulse, no shield
const SAURA=defSpell(2,{id:'stormaura',v:{time:5,r:150,dmg:10,dmgOrb:15,shDr:.35,shPlus:1.5,tick:1,run:1.8},vn:{time:'นาน (วิ)',r:'รัศมี',dmg:'ดาเมจต่อครั้ง',dmgOrb:'ดาเมจต่อครั้ง (ออร์บอยู่กับตัว)',shDr:'โล่ลดดาเมจ (0-1)',shPlus:'โล่อยู่ต่อหลังออร่าหมด (วิ)',tick:'ทุก (วิ)',run:'ความเร็วเดิน (เท่า)'},role:'damage',n:'Storm Aura',ic:'🌀',cd:14,
  d:'ออร่าสายฟ้า 5 วิ รัศมี 150 ช็อตทุก 1 วิ (ไม่ slow) • ระหว่างใช้วิ่งเร็วขึ้น 80% แต่ตีธรรมดาและใช้สกิลอื่นไม่ได้ (Dash ใช้ได้) • ออร์บอยู่กับตัว: ออร์บหมุนรอบตัว ช็อตแรงขึ้น 15 + โล่ลดดาเมจ 35% (อยู่ต่ออีก 1.5 วิหลังออร่าหมด) • ออร์บอยู่ข้างนอก: รอบตัวเราและรอบออร์บ 10 ไม่มีโล่',fx:'สายฟ้าวิ่งตามพื้น มีวงบอกระยะ',
  cast(p,S){p.soThW=null;p.soLnW=null;p.soAim=null;const pw=soHeld(p)?1:0;p.soAura={t:S.v.time,tk:.25,orb:soOut(p)?1:0,pw};
    if(pw)p.soSh={t:S.v.time+S.v.shPlus,z:0,dr:S.v.shDr};
    emit({k:'efx',z:'soaura',x:SO_R(p.x),y:SO_R(p.y),h:SO_R1(p.z||0),r:S.v.r,T:S.v.time,o:p.soAura.orb,pw,id:p.id});}});
function soAuraTick(p,dt){const A=p.soAura,V=SAURA.v;A.t-=dt;A.tk-=dt;if(A.orb&&!soOut(p))A.orb=0;
  if(A.tk<=0&&A.t>0){A.tk=V.tick;const dmg=A.pw?V.dmgOrb:V.dmg,hitN=new Set(),pulse=(x,y,h)=>{for(const t of foesIn(p.team,x,y,V.r,h+3.5,h-3)){if(hitN.has(t)||(!t.isE&&t.inv>0))continue;hitN.add(t);aoeHit(p,t,dmg);}};
    pulse(p.x,p.y,p.z||0);const so=p.so;if(A.orb&&so)pulse(so.x,so.y,groundH(so.x,so.y,so.h));
    emit({k:'efx',z:'sopulse',x:SO_R(p.x),y:SO_R(p.y),h:SO_R1(p.z||0),r:V.r,o:A.orb&&so?[SO_R(so.x),SO_R(so.y),SO_R1(groundH(so.x,so.y,so.h))]:undefined,pw:A.pw,id:p.id});}
  if(A.t<=0)p.soAura=null;}
// 4. Lightning Shield (retired 2026-12-09: its shield now comes from Aura with the orb; p.soSh / stormOrbDR / view reused):
//    40% damage reduction 3 s, self only • outside = zone r 200 around the orb, reduction only while inside
const LSHLD=defSpell(2,{id:'lshield',v:{time:3,dr:.4,r:200},vn:{time:'นาน (วิ)',dr:'ลดดาเมจ (0-1)',r:'รัศมีโซน (ออร์บอยู่ข้างนอก)'},role:'defense',n:'Lightning Shield',ic:'🛡️',cd:12,
  d:'ลดดาเมจที่รับ 40% นาน 3 วิ (เฉพาะตัวเอง) • ออร์บอยู่ข้างนอก: เป็นโซน r200 รอบออร์บ ได้ลดดาเมจเฉพาะตอนอยู่ในโซน',fx:'แผงสายฟ้า 2 แผ่นหมุนรอบตัว',
  cast(p,S){p.soSh={t:S.v.time,z:soOut(p)?1:0};emit({k:'efx',z:'soshon',x:SO_R(p.x),y:SO_R(p.y),h:SO_R1(p.z||0),T:S.v.time,o:p.soSh.z?[SO_R(p.so.x),SO_R(p.so.y),SO_R1(groundH(p.so.x,p.so.y,p.so.h))]:undefined,r:S.v.r,id:p.id});}});
function soShieldIn(p){const S=p.soSh;if(!S||S.t<=0)return false;if(!S.z)return true;const so=p.so;return !!so&&Math.hypot(p.x-so.x,p.y-so.y)<=LSHLD.v.r;}
function stormOrbDR(t){return t.soSh&&soShieldIn(t)?1-(t.soSh.dr??LSHLD.v.dr):1;}   // called from damage() (js/12)
// 5. Aim Mode: 3 s window, zoom, orb behind the right shoulder, walk 30% slower, ONE special laser (right click) — normal BA still works
const AIMM=defSpell(2,{id:'aimmode',v:{time:3,slow:.7,range:1200,dmg:25,w:26,splashR:120,splash:15,relayWait:.3,relayR:200,relayDmg:40,orbHit:46,assist:.16,assistW:60},
  vn:{time:'นาน (วิ)',slow:'ความเร็วเดิน (เท่า)',range:'ระยะเลเซอร์',dmg:'ดาเมจเลเซอร์',w:'ความกว้างเลเซอร์',splashR:'รัศมีกระจาย',splash:'ดาเมจกระจาย',relayWait:'Relay • รอ (วิ)',relayR:'Relay • รัศมี',relayDmg:'Relay • ดาเมจ',orbHit:'Relay • ระยะโดนออร์บ',assist:'ช่วยเล็งออร์บ (เรเดียน)',assistW:'ช่วยเล็งออร์บ (ระยะข้าง)'},
  role:'damage',n:'Aim Mode',ic:'🎯',cd:10,
  d:'กดค้าง = เล็ง (ซูม ออร์บไปอยู่หลังไหล่ขวา เดินช้า 30% นานสุด 3 วิ) • ปล่อยปุ่ม (หรือคลิกซ้าย) = เลเซอร์ยาว 1200 ครั้งเดียว 25 ดาเมจ + กระจายรอบจุดโดน r120 15 • ยิงโดนออร์บที่อยู่ข้างนอก = Relay Shot ระเบิด 40 r200 (ออร์บอยู่ที่เดิม) ',fx:'ค้างครบ 3 วิ = ยิงเอง',
  toggle(p){if(SORB_ON&&p.soAim&&!p.soAim.shot){soLaser(p);return true;}return false;},
  cast(p,S){const i=p.kitIds.indexOf('aimmode');p.soAim={t:S.v.time,shot:0,k:i>=0?'qerf'[i]:null,age:0};emit({k:'efx',z:'soaim',x:SO_R(p.x),y:SO_R(p.y),h:SO_R1(p.z||0),T:S.v.time,id:p.id});}});
function stormOrbMove(t){return t.soAim&&t.soAim.t>0?AIMM.v.slow:1;}   // called from moveMul (js/03)
// Aim Mode assist: the parked orb close to the aim line (angle ≤ assist, or ≤ assistW sideways; height within 3.5 m) = laser locks onto it
function soAimLock(p,h,dh){const so=p.so,V=AIMM.v;if(!so||so.m!==3)return null;const dx=so.x-p.x,dy=so.y-p.y,D=Math.hypot(dx,dy);if(D<20||D>V.range)return null;
  const an=Math.atan2(dy,dx),da=Math.abs(Math.atan2(Math.sin(an-p.ang),Math.cos(an-p.ang)));if(da>Math.max(V.assist,Math.atan2(V.assistW,D)))return null;
  if(Math.abs(h+dh*D-so.h)>3.5)return null;if(bldRay(p.x,p.y,h,so.x,so.y,so.h))return null;return {a:an,dh:(so.h-h)/D};}
function soLaser(p){const V=AIMM.v,A=p.soAim;if(!A||A.shot)return;A.shot=1;A.t=Math.min(A.t,.25);
  const h=(p.z||0)+1.55;let a=p.ang,c=Math.cos(a),sn=Math.sin(a);const ax=p.inp&&Number.isFinite(p.inp.ax)?p.inp.ax:p.x+c*300,ay=p.inp&&Number.isFinite(p.inp.ay)?p.inp.ay:p.y+sn*300;
  let dh=(soAimH(p,h,40)-h)/Math.max(60,Math.hypot(ax-p.x,ay-p.y));
  {const L=soAimLock(p,h,dh);if(L){a=L.a;c=Math.cos(a);sn=Math.sin(a);dh=L.dh;}}   // aim assist onto the parked orb (user 2026-12-10)
  let len=windBlockLen(p.team,p.x,p.y,a,V.range,h);const w=bldRay(p.x,p.y,h,p.x+c*len,p.y+sn*len,h+dh*len);if(w)len*=w.t;
  for(let d=20;d<=len;d+=20){const gh=groundH(p.x+c*d,p.y+sn*d,h+dh*d);if(h+dh*d<gh){len=d;break;}}
  // the parked orb on the line (before anything else) = Relay Shot
  const so=p.so;let relay=null;
  if(so&&so.m===3){const u=(so.x-p.x)*c+(so.y-p.y)*sn;if(u>0&&u<=len&&Math.hypot(p.x+c*u-so.x,p.y+sn*u-so.y)<=V.orbHit&&Math.abs(h+dh*u-so.h)<2.6)relay={u};}
  const L=soSegFoes(p.team,p.x,p.y,h,p.x+c*len,p.y+sn*len,h+dh*len,V.w);
  let hit=null;if(L.length&&(!relay||L[0].u*len<relay.u))hit=L[0];
  let ex,ey,eh;
  if(relay&&!hit){ex=so.x;ey=so.y;eh=so.h;p.soRel={t:V.relayWait,x:so.x,y:so.y,h:so.h};}
  else{const u=hit?hit.u:1;ex=p.x+c*len*u;ey=p.y+sn*len*u;eh=h+dh*len*u;
    if(hit){p.baHit=1;aoeHit(p,hit.t,V.dmg);p.baHit=0;ex=hit.t.x;ey=hit.t.y;eh=cH(hit.t);}
    for(const t of foesIn(p.team,ex,ey,V.splashR,eh+3,eh-3)){if(hit&&t===hit.t)continue;if(!t.isE&&t.inv>0)continue;aoeHit(p,t,V.splash);}
    damagePropsIn(ex,ey,V.splashR,V.splash,p.id);}
  emit({k:'efx',z:'solaser',x:SO_R(p.x),y:SO_R(p.y),h:SO_R1(h),x2:SO_R(ex),y2:SO_R(ey),h2:SO_R1(eh),r:relay&&!hit?0:V.splashR,rl:relay&&!hit?1:0,T:V.relayWait,id:p.id});}
// ---------- snapshot p.so = [mode, x, y, h, parked s×10, aim s×10 (+1000 = laser fired), aura s×10 (+1000 = orb aura, +2000 = powered by the held orb), shield s×10 (+1000 = zone), overload wind-up 0..100]
function stormOrbSnap(p){if(!SORB_ON||p.pathIdx!==2||!p.so)return undefined;const so=p.so;
  return [so.m,SO_R(so.x),SO_R(so.y),SO_R1(so.h),so.m===3?Math.ceil(so.t*10):0,p.soAim?Math.ceil(p.soAim.t*10)+(p.soAim.shot?1000:0):0,
    p.soAura?Math.ceil(p.soAura.t*10)+(p.soAura.pw?2000:p.soAura.orb?1000:0):0,p.soSh?Math.ceil(p.soSh.t*10)+(p.soSh.z?1000:0):0,p.soOv?Math.round((1-p.soOv.t/OVLD.v.windup)*100):0];}
function stormOrbReset(p){p.soThW=null;p.soShW=null;p.soTp=null;p.so=null;p.soAim=null;p.soOv=null;p.soAura=null;p.soSh=null;p.soRel=null;}
// old Storm spells leave the class picker (code kept): keep Thunder Flash as the ult
for(const S of SPELL_LIST)if(S.path===2&&!S.ult&&!['orbshot','overload','stormaura','aimmode'].includes(S.id))S.retired=1;
