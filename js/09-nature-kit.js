// =====================================================================
//  Nature — bow kit (user design 2026-12-07, designs/nature.md top part). Old whip/plant kit code stays but is unused.
//  Left click = arrow spam (6 dmg / 0.35 s, falls with gravity). Right click hold = draw (full 1.5 s): full shot = 30, pierces,
//  fast + little drop, pushes 0.8 m, gives 1 Mark. 3 Marks = burst 25 + root 1 s on that target. Draw cooldown 3 s after release.
//  Skills: Verdant Draw (next left click = full shot, 3 s) • Thornrush (6 s: fire rate/speed +50%, draw 0.75 s) •
//  Leafveil (4 s near-invisible to enemies, walk +20%, any attack/skill breaks it, Dash does not) •
//  Timber Lance (tree floats above-right ~1 s while you walk, launch pose roots you, flies straight, bursts r 7 m 40 + stun 1 s) •
//  Rootwall = the old wood wall (`thornburst`, js/09-nature) with 1 charge, 8 s.
//  No ragdoll on anything. Snapshot `nk` (nkSnap). View js/68-nature-kit-view.js. Last spell file in FILES (saved kits keep indices).
// =====================================================================
const NK_ON=true;
const NK=PATHS[NATUREP].nk={hp:160,
  baCd:.35,baDmg:8,baSp:1500,baG:6,baLife:2.1,                                  // arrow: 75 m/s, gravity m/s² (user 2026-12-07: BA reaches farther, CA range capped ~45-77 m)
  caT:1.5,caMin:10,caMax:30,caSp0:1300,caSp:2200,caG0:6,caG:2.2,caLife:.7,caCd:0,caWalk:1,knock:96,   // draw; knock = sim units/s (~0.8 m slide)
  mkN:3,mkT:8,mkDmg:25,mkRoot:1,                                                 // Mark
  trRate:1.5,trSp:1.5,trCaT:.75,                                                 // Thornrush
  lvSpd:1.2,                                                                      // Leafveil walk
  tlFloat:1,tlWind:.42,tlRoot:.62,tlSp:2400,tlRange:900,tlR:140,tlDmg:40,tlStun:1,tlW:26,tlUp:3.8,tlSide:80,   // Timber Lance (tree above-right: up m / side units)
  side:16,nockH:1.62};                                                            // arrow start: units right of the body, metres above the feet
PDEF.nkarr={spd:1500,r:4,dmg:8,life:2.1,col:'#8dff9e'};PDEF.nkcp={spd:1600,r:5,dmg:20,life:.7,col:'#b6ffbf'};PDEF.nkca={spd:2200,r:6,dmg:30,life:.7,col:'#d8ffb0'};   // arrows (view js/68-nature-kit-view)
PATHS[NATUREP].n='สายธรรมชาติ';
PATHS[NATUREP].d='นักธนูยิงรัว ตัวบาง (160 HP) — ดาเมจระยะกลาง–ไกล ต้องเล็งดักทางและเลือกตำแหน่ง ลูกธนูตกตามแรงโน้มถ่วง';
PATHS[NATUREP].combo='คลิกซ้ายยิงรัว • คลิกขวาค้างง้าง เต็ม = ทะลุ + มาร์ค • Verdant Draw = ลูกง้างเต็มทันที • มาร์คครบ 3 = ระเบิด 25 + ตรึง 1 วิ • Thornrush เร่งยิง • Timber Lance ปิดจบเป็นวง';
PATHS[NATUREP].def=['verdantdraw','thornrush','leafveil','timberlance','thornburst'];
const NK_R=x=>Math.round(x),NK_R1=x=>Math.round(x*10)/10;
const nkOn=p=>NK_ON&&p&&p.pathIdx===NATUREP&&!arcMode();
function nkHpFix(p){if(!NK_ON)return;const base=p.pathIdx===NATUREP?NK.hp:PLAY.hp,old=p.hpBase||PLAY.hp;if(base===old)return;
  p.maxHp=Math.max(1,(p.maxHp||PLAY.hp)-old+base);p.hpBase=base;p.hp=Math.min(p.hp??p.maxHp,p.maxHp);}
function nkTR(p){return p.nkTR>0;}
// arrow start (bow nock beside the right side) and aim
function nkStart(p){const a=p.ang,rx=-Math.sin(a),ry=Math.cos(a);return {x:p.x+Math.cos(a)*18+rx*NK.side,y:p.y+Math.sin(a)*18+ry*NK.side,h:(p.z||0)+NK.nockH};}
function nkShoot(p,full,k){
  const s=nkStart(p),tr=nkTR(p),ca=full||k>0;
  const SP=ca?lerp(NK.caSp0,NK.caSp,full?1:k):NK.baSp*(tr?NK.trSp:1),g=ca?lerp(NK.caG0,NK.caG,full?1:k):NK.baG;
  const i=p.inp||{},human=!p.bot&&Number.isFinite(i.ax)&&Number.isFinite(i.ah);
  let ax,ay,ah;
  if(p.nkAimOv){ax=p.nkAimOv.x;ay=p.nkAimOv.y;ah=p.nkAimOv.h;}   // tests (headless): fixed aim point
  else if(human){ax=i.ax;ay=i.ay;ah=i.ah;}
  else{let best=null,bs=1e9;for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed)continue;const dx=t.x-p.x,dy=t.y-p.y,dd=Math.hypot(dx,dy);if(dd>1400||dd<1)continue;const da=Math.abs(angDiff(Math.atan2(dy,dx),p.ang));if(da<.35&&da+dd/5000<bs){bs=da+dd/5000;best=t;}}
    if(best){ax=best.x;ay=best.y;ah=cH(best)+terrT(best.x,best.y)-terrT(s.x,s.y);}else{ax=p.x+Math.cos(p.ang)*600;ay=p.y+Math.sin(p.ang)*600;ah=s.h;}}
  const A=Math.atan2(ay-s.y,ax-s.x),dd=Math.max(40,Math.hypot(ax-s.x,ay-s.y)),T=dd/SP;
  let vh=clamp((ah-s.h)/T,-Math.max(30,SP/5),Math.max(30,SP/5));
  if(!human)vh+=g*T/2;   // bots lead the drop (players aim high themselves)
  const dmg=full?NK.caMax:ca?Math.round(lerp(NK.caMin,NK.caMax,k)):NK.baDmg;
  const pr=shoot(p,full?'nkca':ca?'nkcp':'nkarr',{quiet:1,spd:SP,dmg,life:ca?NK.caLife:NK.baLife,grav:g,sp:'nkarrow',nkF:full?1:0,pierce:full?1:0,hs:full?new Set():undefined});
  if(!pr)return null;
  pr.x=s.x;pr.y=s.y;pr.h=s.h;pr.vx=Math.cos(A)*SP;pr.vy=Math.sin(A)*SP;pr.vh=vh;
  emit({k:'efx',z:'nkshot',x:NK_R(s.x),y:NK_R(s.y),h:NK_R1(s.h),f:full?2:ca?1:0,tr:tr?1:0,id:p.id});
  return pr;}
// projectile hit (js/12 hitProjectileTarget → SPELLS[pr.sp].hit)
SPELLS.nkarrow={hit(pr,t){pr.nkHit=1;damage(t,pr.dmg,pr.owner,'proj');
  if(!pr.nkF)return;
  const a=Math.atan2(pr.vy,pr.vx),f=isBig(t)?NK.knock*.3:NK.knock;if(!t.isM&&!t.natKind){t.vx=(t.vx||0)+Math.cos(a)*f;t.vy=(t.vy||0)+Math.sin(a)*f;}
  const o=G.players[pr.owner];if(o)nkMark(o,t);}};
// ---------- Mark: full draw / Verdant Draw only ----------
function nkMark(p,t){if(t.dead||t.alive===false||t.natKind||t.isM)return;
  let M=t.nkMk;if(!M||M.until<G.time||M.by!==p.id)M=t.nkMk={n:0,by:p.id,until:0};
  M.n++;M.until=G.time+NK.mkT;
  const tg={x:NK_R(t.x),y:NK_R(t.y),h:NK_R1(cH(t)),tid:t.id,te:t.isE?1:0,id:p.id};
  if(M.n<NK.mkN){emit({k:'efx',z:'nkmk',n:M.n,T:NK.mkT,...tg});return;}
  t.nkMk=null;
  emit({k:'efx',z:'nkmkx',...tg});
  if(t.hp>0&&t.alive!==false){damage(t,NK.mkDmg,p.id,'aoe');if(t.hp>0)addRoot(t,NK.mkRoot);}}
// ---------- basic attack + draw ----------
function nkBasic(p,inp,dt,setCd){
  if(!nkOn(p))return;
  const prevSh=p.nkShPrv;p.nkShPrv=!!inp.sh;
  if(p.nkTL)return;   // conjuring / launching the tree: hands busy
  if((inp.fire||inp.sh&&!prevSh)&&p.nkLV>0)nkVeilBreak(p);
  // draw (right click hold)
  if(p.nkCh){
    if(inp.sh&&p.stun<=0){p.nkCh.t+=dt/(nkTR(p)?NK.trCaT:NK.caT);return;}
    const k=Math.min(1,p.nkCh.t);p.nkCh=null;
    if(k>=.08){nkShoot(p,k>=1,k);p.nkCaCd=NK.caCd;setCd('basic',.2);}
    return;}
  if(inp.sh&&!prevSh&&!(p.nkCaCd>0)){p.nkCh={t:0};p.nkVD=0;emit({k:'efx',z:'nkdraw',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:nkTR(p)?NK.trCaT:NK.caT,id:p.id});return;}
  if(!inp.fire||p.cd.basic>0)return;
  if(p.nkVD>0){p.nkVD=0;nkShoot(p,1,1);setCd('basic',NK.baCd);return;}   // Verdant Draw: this click is a full shot
  nkShoot(p,0,0);setCd('basic',NK.baCd/(nkTR(p)?NK.trRate:1));}
// ---------- per tick (js/11 hasPath NATUREP) ----------
function nkTick(p,dt){
  if(!nkOn(p))return;
  if(p.hpBase!==NK.hp||p.maxHp===PLAY.hp){p.hpBase=PLAY.hp;nkHpFix(p);}   // 160 HP (something may reset maxHp to 200 on spawn)
  if(!p.alive||p.downed){nkReset(p);return;}
  if(p.nkCaCd>0)p.nkCaCd-=dt;
  if(p.nkVD>0){p.nkVD-=dt;if(p.nkVD<=0){p.nkVD=0;emit({k:'efx',z:'nkvdx',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),id:p.id});}}
  if(p.nkTR>0){p.nkTR-=dt;if(p.nkTR<=0){p.nkTR=0;emit({k:'efx',z:'nktrx',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),id:p.id});}}
  if(p.nkLV>0){p.nkLV-=dt;if(p.nkLV<=0)nkVeilBreak(p,1);}
  if(p.nkTL)nkTLTick(p,dt);
  if(p.stun>0||p.frz>0){if(p.nkCh)p.nkCh=null;}
}
function nkReset(p){p.nkCh=null;p.nkVD=0;p.nkTR=0;p.nkLV=0;p.nkTL=null;p.nkCaCd=0;}
function nkMove(t){return (t.nkCh?NK.caWalk:1)*(t.nkLV>0?NK.lvSpd:1)*(t.nkTL&&t.nkTL.ph===2?0:1);}   // called from moveMul (js/03)
// ---------- skills ----------
// 1. Verdant Draw: next left click = full draw shot (3 s window, lost if not used)
const NK_VD=defSpell(NATUREP,{id:'verdantdraw',v:{time:3},vn:{time:'เวลาให้ยิง (วิ)'},role:'damage',n:'Verdant Draw',ic:'🏹',cd:3,
  d:'คลิกซ้ายครั้งถัดไป = ลูกง้างเต็มทันที (30 ดาเมจ ทะลุตัว เร็ว ตกน้อย ผลัก 0.8 ม. + มาร์ค) มีเวลา 3 วิ ไม่ยิง = หายไป',fx:'ธนูร่างเสริมพลัง มีลูกพาด สายง้างเต็ม',
  cast(p,S){if(p.nkTL)return false;nkVeilBreak(p);p.nkCh=null;p.nkVD=S.v.time;emit({k:'efx',z:'nkvd',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:S.v.time,id:p.id});}});
// 2. Thornrush: 6 s, fire rate + arrow speed +50%, draw full in 0.75 s
const NK_TRS=defSpell(NATUREP,{id:'thornrush',v:{time:6},vn:{time:'นาน (วิ)'},role:'damage',n:'Thornrush',ic:'🌿',cd:15,
  d:'6 วิ: ยิงปกติถี่ขึ้น 50% ลูกเร็วขึ้น 50% • ง้างเต็มใน 0.75 วิ',fx:'ธนูใหญ่ขึ้น งอกหนาม/ใบ สีเขียวอมทอง ไฟลุก',
  cast(p,S){if(p.nkTL)return false;nkVeilBreak(p);p.nkTR=S.v.time;emit({k:'efx',z:'nktr',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:S.v.time,id:p.id});}});
// 3. Leafveil: 4 s near-invisible to enemies, walk +20%; attacks/skills break it, Dash does not
const NK_LVS=defSpell(NATUREP,{id:'leafveil',v:{time:4},vn:{time:'นาน (วิ)'},role:'support',n:'Leafveil',ic:'🍃',cd:12,
  d:'พรางตัวด้วยใบไม้ 4 วิ ศัตรูเห็นจางเกือบมองไม่เห็น (ไม่มีชื่อ/หลอดเลือด) เดินเร็วขึ้น 20% • ยิงหรือใช้สกิล = หลุดพราง • Dash ไม่หลุด',fx:'ใบไม้ปลิวห่อตัวแล้วจางหาย',
  cast(p,S){if(p.nkTL)return false;p.nkCh=null;p.nkLV=S.v.time;emit({k:'efx',z:'nklv',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:S.v.time,id:p.id});}});
function nkVeilBreak(p,timeout){if(!(p.nkLV>0))return;p.nkLV=0;emit({k:'efx',z:'nklvx',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),o:timeout?1:0,id:p.id});}
function nkVeiled(t){return t&&t.nkLV>0;}
// 4. Timber Lance: tree conjured above-right (walk allowed) → launch pose (rooted) → flies straight → bursts r 7 m: 40 + stun 1 s
const NK_TLS=defSpell(NATUREP,{id:'timberlance',v:{dmg:40,r:140,stun:1},vn:{dmg:'ดาเมจ',r:'รัศมีระเบิด',stun:'สตัน (วิ)'},role:'damage',n:'Timber Lance',ic:'🌳',cd:15,
  d:'เสกต้นไม้ลอยเหนือตัวทางขวา ~1 วิ (เดินได้) แล้วพุ่งตรงไปทางที่เล็ง ชนคน/พื้น/กำแพง = ระเบิดวง 7 ม. 40 ดาเมจ + สตัน 1 วิ (ไม่ปลิว) • ตอนท่าปล่อยเดินไม่ได้',fx:'ต้นไม้มีราก มีใบ พุ่งเอารากนำ',
  cast(p,S){if(p.nkTL)return false;nkVeilBreak(p);p.nkCh=null;p.nkVD=0;p.nkTL={ph:1,t:NK.tlFloat};
    emit({k:'efx',z:'nktl',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:NK.tlFloat,W:NK.tlWind,id:p.id});}});
function nkTreePos(p){const a=p.ang,rx=-Math.sin(a),ry=Math.cos(a);return {x:p.x+rx*NK.tlSide+Math.cos(a)*18,y:p.y+ry*NK.tlSide+Math.sin(a)*18,h:(p.z||0)+NK.tlUp};}
function nkTLTick(p,dt){const T=p.nkTL;T.t-=dt;
  if(p.stun>0||p.frz>0){p.nkTL=null;emit({k:'efx',z:'nktlc',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),id:p.id});return;}
  if(T.ph===1&&T.t<=0){T.ph=2;T.t=NK.tlWind;emit({k:'efx',z:'nktlw',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:NK.tlWind,id:p.id});return;}
  if(T.ph===2&&T.t<=0){T.ph=3;T.t=NK.tlRoot-NK.tlWind;nkTLGo(p);return;}
  if(T.ph===3&&T.t<=0)p.nkTL=null;}
function nkTLGo(p){const s=nkTreePos(p),i=p.inp||{},R=NK.tlRange;
  let ax=Number.isFinite(i.ax)?i.ax:p.x+Math.cos(p.ang)*R,ay=Number.isFinite(i.ay)?i.ay:p.y+Math.sin(p.ang)*R,ah=Number.isFinite(i.ah)?i.ah:(p.z||0)+1;
  if(p.nkAimOv){ax=p.nkAimOv.x;ay=p.nkAimOv.y;ah=p.nkAimOv.h;}
  if(p.bot){let b=null,bd=1e9;for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed)continue;const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<bd&&d<R){bd=d;b=t;}}if(b){ax=b.x;ay=b.y;ah=cH(b)-.3;}}
  const dx=ax-s.x,dy=ay-s.y,dh=(ah-s.h)*20,L=Math.hypot(dx,dy,dh)||1;
  const tr={id:p.id,team:p.team,x:s.x,y:s.y,h:s.h,vx:dx/L*NK.tlSp,vy:dy/L*NK.tlSp,vh:dh/L*NK.tlSp/20,d:R};
  (G.nkTrees||(G.nkTrees=[])).push(tr);
  emit({k:'efx',z:'nktlgo',x:NK_R(s.x),y:NK_R(s.y),h:NK_R1(s.h),x2:NK_R(s.x+tr.vx/NK.tlSp*R),y2:NK_R(s.y+tr.vy/NK.tlSp*R),h2:NK_R1(s.h+tr.vh/NK.tlSp*R),sp:NK.tlSp,id:p.id});}
// flying trees (host, from js/12 updateProjectiles)
function nkTreesTick(dt){const L=G.nkTrees;if(!L||!L.length)return;
  for(const tr of L){if(tr.dead)continue;const sp=NK.tlSp,step=Math.min(sp*dt,tr.d),k=step/sp;
    const nx=tr.x+tr.vx*k,ny=tr.y+tr.vy*k,nh=tr.h+tr.vh*k;let end=step<=0||tr.d-step<=.5;
    const w=bldRay(tr.x,tr.y,tr.h,nx,ny,nh);let ex=nx,ey=ny,eh=nh;
    if(w){ex=tr.x+(nx-tr.x)*w.t;ey=tr.y+(ny-tr.y)*w.t;eh=tr.h+(nh-tr.h)*w.t;end=true;}
    if(nx<25||nx>MW-25||ny<25||ny>MH-25)end=true;
    if(!end&&nh<groundH(nx,ny,nh)+.2){end=true;eh=groundH(nx,ny,nh)+.2;}
    if(!end){const hit=soSegFoes(tr.team,tr.x,tr.y,tr.h,nx,ny,nh,NK.tlW);if(hit.length){end=true;const u=hit[0].u;ex=tr.x+(nx-tr.x)*u;ey=tr.y+(ny-tr.y)*u;eh=tr.h+(nh-tr.h)*u;}}
    if(!end&&G.walls)for(const wl of G.walls)if(wl.hp>0&&wl.team!==tr.team&&natureWallContains(wl,nx,ny,nh,10)){end=true;break;}
    tr.x=ex;tr.y=ey;tr.h=eh;tr.d-=step;
    if(end){tr.dead=true;nkTreeBoom(tr);}}
  G.nkTrees=L.filter(t=>!t.dead);}
function nkTreeBoom(tr){const p=G.players[tr.id],gh=groundH(tr.x,tr.y,tr.h+.5),V=NK_TLS.v;
  if(p){p.baHit=0;for(const t of foesIn(tr.team,tr.x,tr.y,V.r,tr.h+3.5,Math.min(gh,tr.h)-2.5)){if(!t.isE&&t.inv>0)continue;aoeHit(p,t,V.dmg,q=>addStun(q,V.stun));}damagePropsIn(tr.x,tr.y,V.r,V.dmg,p.id);}
  emit({k:'efx',z:'nktlx',x:NK_R(tr.x),y:NK_R(tr.y),h:NK_R1(tr.h),g:NK_R1(gh),r:V.r,id:tr.id});}
// 5. Rootwall = old wood wall, 1 charge, 8 s (js/09-nature NAT_WALLS / natureWallBuild)
if(SPELLS.thornburst)Object.assign(SPELLS.thornburst,{n:'Rootwall',d:'กำแพงไม้ (1 ชาร์จ) เลือกจุดวาง กดซ้ายค้างหมุน คลิกยืนยัน 175 HP อยู่ 8 วิ กว้าง ~10 ม. สูง 3.6 ม. บังทางเดินทั้งสองทีมและกระสุนศัตรู ไฟติดได้ 3 โซน'});
// ---------- basic attack hookup ----------
if(PBASIC[NATUREP]){Object.assign(PBASIC[NATUREP],{tick:nkBasic,dash:null,noShield:()=>true,n:'ธนู: ยิงรัว / ง้าง',
  d:'คลิกซ้าย = ยิงธนูรัว 8 ดาเมจ ทุก 0.35 วิ ลูกตกตามแรงโน้มถ่วง • คลิกขวาค้าง = ง้าง เต็มใน 1.5 วิ: 30 ดาเมจ ทะลุตัว เร็ว ตกน้อย ผลัก 0.8 ม. + มาร์ค (ปล่อยก่อน = 10–30) เดินเร็วปกติระหว่างง้าง ไม่มีคูลดาวน์ • มาร์คครบ 3 = ระเบิด 25 + ตรึง 1 วิ',
  shd:'คลิกขวาค้าง = ง้างธนู (ไม่มีโล่)'});}
// ---------- snapshot p.nk = [draw 0..100 (+1000 = Thornrush draw), Verdant s×10, Thornrush s×10, Leafveil s×10, tree phase (1 conjure, 2 wind-up, 3 release), phase s×100, draw cd s×10]
function nkSnap(p){if(!nkOn(p))return undefined;
  return [p.nkCh?Math.round(Math.min(1,p.nkCh.t)*100):0,Math.ceil((p.nkVD||0)*10),Math.ceil((p.nkTR||0)*10),Math.ceil((p.nkLV||0)*10),p.nkTL?p.nkTL.ph:0,p.nkTL?Math.max(0,Math.round(p.nkTL.t*100)):0,Math.ceil(Math.max(0,p.nkCaCd||0)*10),nkAimPitch(p)];}
// aim pitch ×100 (bow + arms tilt up/down in the view)
function nkAimPitch(p){if(p.nkAimOv){const s=nkStart(p);return Math.round(Math.atan2(p.nkAimOv.h-s.h,Math.max(1,Math.hypot(p.nkAimOv.x-s.x,p.nkAimOv.y-s.y)/20))*100);}
  const i=p.inp||{};if(p.bot||!Number.isFinite(i.ah)||!Number.isFinite(i.ax))return 0;const s=nkStart(p);return Math.round(clamp(Math.atan2(i.ah-s.h,Math.max(1,Math.hypot(i.ax-s.x,i.ay-s.y)/20)),-1.2,1.2)*100);}
// old Nature spells leave the pickers (code kept)
for(const S of SPELL_LIST)if(S.path===NATUREP&&!S.ult&&!PATHS[NATUREP].def.includes(S.id))S.retired=1;
