// =====================================================================
//  Glide + lunge skills (user 2026-12-07)
//   • Fire Dash (Pyro, replaces Ring of Embers): press = on, press again = off. Gauge FDASH.v.g s, drains while on,
//     refills `regen`/s after `delay` s unused. Hovers `lift` m over the floor, flat, always forward, steers with the camera.
//   • Permafrost (Frost, js/07): 3 s flight along the camera (pitch too), lays standable ice slabs (G.ices st:1, groundH js/04).
//     On the ground it can only go up; going down only while in the air.
//   • Frost Lunge (Frost): throw the sword along the aim (mid-air stick), pull yourself to it, spin slash round you; next swing = big wave (user 2026-12-08).
//
//  Moves through p.dash (like Rock Surf, js/09-earth) with gravity off (p.d2h). Snapshots: gl = [kind 1 fire / 2 frost / 0 gauge only,
//  pitch*100, gauge*10] • flg = [1 throw / 2 pull / 3 spin slash, angle*100, sword x, y, h*10]
// =====================================================================
const FDASH=defSpell(0,{id:'firedash',v:{g:3,regen:0.2,delay:3,spd:1.8,lift:0.3,turn:10,min:0.3},vn:{g:'เกจรวม (วิ)',regen:'เกจคืน /วิ',delay:'เริ่มคืนหลังไม่ใช้ (วิ)',spd:'ความเร็ว (เท่าของเดิน)',lift:'ลอยจากพื้น (ม.)',turn:'เลี้ยวไว',min:'เกจขั้นต่ำที่เปิดได้ (วิ)'},role:'mobility',n:'Fire Dash',ic:'🔥',cd:0.4,
  d:'กดเปิด/กดอีกทีปิด: ลอยจากพื้นเล็กน้อยแล้วพุ่งไปข้างหน้าเร็ว 1.8 เท่า เลี้ยวตามกล้องได้ตลอด • เกจรวม 3 วิ คืน 0.2/วิ หลังไม่ได้ใช้ 3 วิ',fx:'ระหว่างพุ่งตีธรรมดาไม่ได้',
  toggle(p){if(p.gl&&p.gl.k===1){glEnd(p,0);return true;}return false;},
  cast(p,S){if(p.gl||p.esurf||p.dfall)return false;if(p.fdG===undefined)p.fdG=S.v.g;if(p.fdG<S.v.min)return false;glStart(p,1);}});
const FLUNGE=defSpell(1,{id:'frostlunge',v:{dist:550,throwSp:1600,reach:0.3,slide:650,slideT:0.35,spinDelay:0.15,t:0.32,dmg:15,throwDmg:20,endR:200,endT:1.15},vn:{spinDelay:'ถึงดาบแล้วหน่วงก่อนหมุน (วิ)',slide:'ไหลต่อหลังพุ่งถึงดาบ • ความเร็วเริ่ม',slideT:'ไหลต่อ • เวลา (วิ)',throwDmg:'ดาบที่ขว้าง • ดาเมจ (ปักศัตรูตัวแรก)',dist:'ขว้างดาบ • ระยะ',throwSp:'ขว้างดาบ • ความเร็ว',reach:'ยื่นมือก่อนพุ่ง (วิ)',t:'พุ่งตามดาบ (วิ)',dmg:'หมุนฟัน • ดาเมจต่อรอบ (2 รอบ)',endR:'หมุนฟัน • รัศมี',endT:'ท่าหมุนฟัน (วิ)'},role:'engage',n:'Frost Lunge',ic:'🗡️',cd:12,
  d:'ขว้างดาบไปตามจุดเล็ง (ไกลสุด ~22 ม. ขึ้นลงได้ ชนกำแพงก็ปักตรงนั้น) ดาบปักค้างกลางอากาศ แล้วยื่นมือพุ่งตัวตามไปหาดาบ ดาบโดนศัตรูตัวแรก = 20 ดาเมจ แล้วปักที่ตัวนั้น • ถึงแล้วหมุนฟันรอบตัว 2 รอบ r200 (10 ม.) รอบละ 15 • ตีครั้งถัดไป = จังหวะ 3 ทันที (คลื่นดาบใหญ่ + ฮีล)',fx:'ไม่ทำให้ตัวปลิว • ระหว่างพุ่งไม่ตก',
  cast(p,S){if(p.gl||p.flg||p.esurf)return false;const V=S.v,i=p.inp||{},h0=(p.z||0)+1.3;   // user 2026-12-08: sword throw + pull (like a dash-to-sword), was a straight lunge
    let dx=Math.cos(p.ang),dy=Math.sin(p.ang),dz=0;
    if(!p.bot&&Number.isFinite(i.ax)&&Math.hypot(i.ax-p.x,i.ay-p.y)>1){dx=i.ax-p.x;dy=i.ay-p.y;dz=Number.isFinite(i.ah)?(i.ah-h0)*20:0;}
    const L=Math.hypot(dx,dy,dz)||1;let x=clamp(p.x+dx/L*V.dist,30,MW-30),y=clamp(p.y+dy/L*V.dist,30,MH-30),h=h0+dz/L*V.dist/20;
    const hit=natureTrace({x:p.x,y:p.y},{x,y},h0,h,p.team,true);if(hit&&hit.t!==undefined){const k=Math.max(0,hit.t-12/V.dist);x=lerp(p.x,x,k);y=lerp(p.y,y,k);h=lerp(h0,h,k);}   // stuck in the wall it hits
    let vic=null;{const sx=x-p.x,sy=y-p.y,ss=sx*sx+sy*sy||1;let bk=2;   // first enemy on the throw line: sword sticks in it (user 2026-12-08)
      for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed)continue;const k=clamp(((t.x-p.x)*sx+(t.y-p.y)*sy)/ss,0,1);
        if(k>=bk||Math.hypot(t.x-p.x-sx*k,t.y-p.y-sy*k)>(t.r||PR)+22)continue;const lh=lerp(h0,h,k),tz=t.z||t.h||0;if(lh<tz-0.3||lh>tz+2.8)continue;bk=k;vic=t;}
      if(vic){const k=Math.max(0,bk-14/Math.sqrt(ss));x=lerp(p.x,x,k);y=lerp(p.y,y,k);h=lerp(h0,h,k);}}
    h=Math.max(h,groundH(x,y,h)+0.35);const a=Math.atan2(y-p.y,x-p.x),d3=Math.hypot(x-p.x,y-p.y,(h-h0)*20);
    p.flg={ph:1,t:d3/V.throwSp+V.reach,a,tx:x,ty:y,th:h,hit:new Set(),vic,vT:d3/V.throwSp,el:0};p.d2on=0;p.d2f=0;p.ang=a;p.shieldOn=false;p.slideT=0;
    emit({k:'efx',z:'flgwind',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(a*100)/100,id:p.id});}});
PATHS[0].def=['flamechakram','flamefist','firedash','ringofembers'];   // Fire v2: Q = Flame Chakram (Kindle off the default kit, user 2026-12-16)
for(const id of ['blazeform','dragonfall','ignitionsnap','searinglance'])if(SPELLS[id])SPELLS[id].retired=1;   // Blazeform out (user 2026-12-08) • Dragonfall out, Searing Lance in (2026-12-09) • Snap out, Flame Fist in (2026-12-09 round 2: mid + close range)
PATHS[1].def=['frostforge','frostlunge','permafrost','glacierwall'];if(SPELLS.glacierrend)SPELLS.glacierrend.retired=1;if(SPELLS.cryoshell)SPELLS.cryoshell.retired=1;   // Cryo Shell out: Frost = 4 skills (user 2026-12-08)   // Glacier Wall replaces Glacier Rend (user 2026-12-08)
function glDir(p,maxP){const i=p.inp||{},dx=(i.ax??p.x)-p.x,dy=(i.ay??p.y)-p.y,dist=Math.hypot(dx,dy);
  const a=!p.bot&&dist>0.01?Math.atan2(dy,dx):p.ang,pt=maxP&&!p.bot&&dist>0.01&&Number.isFinite(i.ah)?clamp(Math.atan2((i.ah-(p.z+1.2))*20,dist),-maxP,maxP):0;
  return {x:Math.cos(a)*Math.cos(pt),y:Math.sin(a)*Math.cos(pt),z:Math.sin(pt)};}
function glStart(p,k){const d=glDir(p,k===2?PERMA.v.pitch:0);
  p.d2on=0;p.d2f=0;p.gl={k,dx:d.x,dy:d.y,dz:k===2?d.z:0,t:k===2?PERMA.v.time:0,it:0};p.shieldOn=false;p.slideT=0;p.d2h=1;
  emit({k:'efx',z:'glon',x:Math.round(p.x),y:Math.round(p.y),h:p.z,n:k,id:p.id});}
function glEnd(p,why){const S=p.gl;if(!S)return;p.gl=null;p.dash=0;p.dashSp=0;p.d2h=0;if(S.k===1)p.fdLast=G.time;
  emit({k:'efx',z:'gloff',x:Math.round(p.x),y:Math.round(p.y),h:p.z,n:S.k,id:p.id});}
// Fire Dash fire trail (user 2026-12-08, notes/pyro-tdm.md): short segments on the floor for FDTR.t s • look only since 2026-12-09
//  (no damage, no burning: user round 2) • view efx fdtr (js/36 PFTR)
const FDTR={every:0.12,t:2,w:30,cd:1};
function fdTrail(p,dt){const S=p.gl;S.tr=(S.tr||0)-dt;if(S.tr>0&&S.tx!=null)return;S.tr=FDTR.every;
  if(S.tx!=null&&Math.hypot(p.x-S.tx,p.y-S.ty)>4){const ph=groundH(p.x,p.y,p.z);
    emit({k:'efx',z:'fdtr',x:Math.round(S.tx),y:Math.round(S.ty),x2:Math.round(p.x),y2:Math.round(p.y),h:Math.round(ph*10)/10,t:FDTR.t});}
  S.tx=p.x;S.ty=p.y;}
// every tick, before the move (js/11 hostStep)
function glTick(p,dt){
  earth2Tick(p,dt);if(p.gl&&p.gl.k===3){rrTick(p,dt);return;}   // Earth: Rock Ride / Rock Spikes (js/09-earth2)
  if(p.fdG!==undefined&&!(p.gl&&p.gl.k===1)&&G.time-(p.fdLast||0)>FDASH.v.delay)p.fdG=Math.min(FDASH.v.g,p.fdG+FDASH.v.regen*dt);
  if(p.flg)flgTick(p,dt);if(p.fwl)fwallTick(p,dt);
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
// Frost Lunge: 1 throw (sword flies to F.tx/ty/th, then the hand reaches out) -> 2 pull (fly to the sword, height too) -> 3 spin slash round us, next swing = big wave
function flgTick(p,dt){const F=p.flg,V=FLUNGE.v;
  if(!p.alive||p.downed||p.stun>0||p.rgT>0||p.frz>0){flgEnd(p);return;}
  p.cd.basic=Math.max(p.cd.basic||0,0.05);   // no swing until the spin ends (the chop was hidden under the spin pose)
  F.t-=dt;F.el+=dt;
  if(F.ph===1){if(F.vic!=null&&F.el>=F.vT){const t=F.vic;F.vic=null;   // thrown sword reaches its enemy: 20
      if(t&&!t.dead&&t.alive!==false&&!t.downed&&Math.hypot(t.x-F.tx,t.y-F.ty)<(t.r||PR)+60){aoeHit(p,t,V.throwDmg);emit({k:'efx',z:'flghit',x:Math.round(t.x),y:Math.round(t.y),h:cH(t),id:p.id});}}
   p.dash=0.05;p.dashSp=1e-6;p.dashX=Math.cos(F.a);p.dashY=Math.sin(F.a);p.vz=0;p.d2h=1;p.ang=F.a;
    if(F.t<=0){F.ph=2;F.t=V.t;F.z0=p.z||0;F.tz=Math.max(F.th-1.2,groundH(F.tx,F.ty,F.th));const d=Math.hypot(F.tx-p.x,F.ty-p.y);
      p.dash=V.t;p.dashSp=d/V.t;if(d>1){p.dashX=(F.tx-p.x)/d;p.dashY=(F.ty-p.y)/d;}
      emit({k:'efx',z:'flggo',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(F.a*100)/100,id:p.id});}return;}
  if(F.ph===2){p.vz=0;p.d2h=1;p.ang=F.a;const u=clamp(1-F.t/V.t,0,1);p.z=lerp(F.z0,F.tz,u);
    if(F.t<=0||!(p.dash>0)){F.ph=3;F.t=V.endT;F.sl=V.slideT;p.dash=0;p.dashSp=0;F.s1=V.endT-V.spinDelay;F.s2=V.endT-V.spinDelay-(V.endT-V.spinDelay)*0.45;p.frEnh=1;   // catch the sword, pause spinDelay, then spin (user 2026-12-09)
      }return;}
  p.vz=0;p.d2h=1;if(F.sl>0){F.sl-=dt;const u=Math.max(0,F.sl/V.slideT);p.dash=0.05;p.dashSp=V.slide*u*u;p.dashX=Math.cos(F.a);p.dashY=Math.sin(F.a);}else if(F.sl!=null){F.sl=null;p.dash=0;p.dashSp=0;}   // momentum: keep sliding forward after the pull, easing out (user 2026-12-09)
  if(F.s1!=null&&F.t<=F.s1){F.s1=null;flgHit(p,V.endR);emit({k:'efx',z:'flgend',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(F.a*100)/100,r:V.endR,id:p.id});}   // spin starts: 1st hit + whoosh
  if(F.s2!=null&&F.t<=F.s2){F.s2=null;F.hit.clear();flgHit(p,V.endR);}   // 2nd spin slash (15 + 15)
  if(F.t<=0)flgEnd(p);}
function flgHit(p,R,ax,ay){const F=p.flg,V=FLUNGE.v;ax??=p.x;ay??=p.y;const ux=p.x-ax,uy=p.y-ay,uu=ux*ux+uy*uy;   // distance to the segment moved this tick (fast lunge skips no one)
  for(const t of foesOf(p.team)){if(F.hit.has(t)||t.dead||t.alive===false||t.downed)continue;
    {const k=uu>0?clamp(((t.x-ax)*ux+(t.y-ay)*uy)/uu,0,1):1;if(Math.hypot(t.x-ax-ux*k,t.y-ay-uy*k)>R+(t.r||PR))continue;}if(Math.abs((t.z||t.h||0)-(p.z||0))>2.2)continue;
    F.hit.add(t);aoeHit(p,t,V.dmg);emit({k:'efx',z:'flghit',x:Math.round(t.x),y:Math.round(t.y),h:cH(t),id:p.id});}
  damageEnv(p.x,p.y,R,V.dmg*0.5,p.id,'ice',p.z);}
function flgEnd(p){if(!p.flg)return;p.flg=null;p.d2h=0;if(!p.gl){p.dash=0;p.dashSp=0;}}
function glSnap(p){{const r=rrSnap(p);if(r)return r;}if(p.gl)return [p.gl.k,Math.round(Math.asin(clamp(p.gl.dz,-1,1))*100),Math.round((p.fdG??0)*10)];
  if(p.fdG!==undefined&&p.fdG<FDASH.v.g-0.01)return [0,0,Math.round(p.fdG*10)];return undefined;}
function flgSnap(p){const F=p.flg;return F?[F.ph,Math.round(F.a*100),Math.round(F.tx),Math.round(F.ty),Math.round(F.th*10)]:undefined;}   // + sword target (view: flying / stuck sword)
function glReset(p){p.gl=null;p.flg=null;p.fdG=undefined;p.fdLast=0;p.rrG=undefined;p.rrLast=0;p.rsp=null;p.djN=0;p.djT=0;p.djU=false;p.d2h=0;}   // match start / respawn (js/03 pathReset, js/11 resetBody): G.time restarts each match
