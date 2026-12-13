// =====================================================================
//  Nature — bow kit (user design 2026-12-07, designs/nature.md top part). Old whip/plant kit code stays but is unused.
//  Left click = arrow spam (6 dmg / 0.35 s, falls with gravity). Right click hold = draw (full 1.5 s): full shot = 30, pierces,
//  fast + little drop, pushes 0.8 m, gives 1 Mark. 3 Marks = burst 25 + root 1 s on that target. Draw cooldown 3 s after release.
//  Skills: Verdant Draw (next left click = full shot, 3 s) • Thornrush (6 s: fire rate/speed +50%, draw 0.75 s) •
//  Leafveil (user 2026-12-08, 2026-12-13: 3 s, cd 8 counted from the END of the form; green low-opacity sprint, speed x1.8, immune but deals no damage, no bow/skills (Dash ok); glowing thread trail; running through a foe = +1 Mark, +1 more when it ends) •
//  Timber Lance (tree floats above-right ~1 s while you walk, launch pose roots you, flies straight, bursts r 7 m 40 + stun 1 s) •
//  Rootwall removed from the kit (user 2026-12-13): 4 skills, code kept (retired). Basic arrow 8 -> 6 dmg (user: weaker basic, the draw is the main attack).
//  No ragdoll on anything. Snapshot `nk` (nkSnap). View js/68-nature-kit-view.js. Last spell file in FILES (saved kits keep indices).
// =====================================================================
const NK_ON=true;
const NK=PATHS[NATUREP].nk={hp:200,   // user 2026-12-13: 200 like everyone (was 160)
 
  baCd:.35,baDmg:6,baSp:1800,baG:4,baLife:2.1,                                  // arrow: 90 m/s, gravity m/s² (user 2026-12-13: ~50% farther, was 1500 / 6: a level shot lands at ~81 m, was ~55 m)
  caT:1.5,caMin:10,caMax:30,caSp0:1300,caSp:2200,caG0:6,caG:2.2,caLife:.7,caCd:0,caWalk:1,knock:96,   // draw; knock = sim units/s (~0.8 m slide)
  mkN:3,mkT:8,mkDmg:25,mkRoot:1,                                                 // Mark
  trAuto:1,                                                                       // Thornrush (user 2026-12-13): the draw charges by itself in 1 s while you keep shooting; charged = the next basic shot is a full draw, then it charges again
  hmCone:.055,hmTurn:.9,                                                          // charged arrows curve a little toward a foe within ~3° of the aim (user 2026-12-13: easier to hit), turn rad/s
  lvSpd:1.8,lvR:22,lvEnd:1,                                                       // Leafveil: speed x, pass-through reach (px beyond both radii), Marks added to each foe passed when it ends
  tlFloat:1,tlWind:.42,tlRoot:.62,tlSp:2400,tlRange:900,tlR:140,tlDmg:40,tlStun:1,tlW:26,tlUp:1.25,tlSide:12,tlFwd:76,   // Timber Lance (user 2026-12-14: wielded OUT FRONT like a lance, crown first: middle 3.8 m ahead at chest height, a little right; was above-right 3.8 m up / 4 m side)
  side:16,nockH:1.62,
  // Charge ease (2026-12-10, notes/NATURE-CHARGE-EASE.md; ease:false = old binary draw): the draw passes 3 stages, each one a real shot —
  //   stage 1 quick shot, stage 2 adds a Mark, stage 3 = the old full shot (pierce + push + Mark) • faster, flatter, wider arrows •
  //   every basic-arrow hit banks draw time for the next draw (spam feeds the charge)
  ease:true,eT:1.2,eSt:[.35,.7,1],eDmg:[15,22,30],eSp:[2300,2800,3300],eG:[4,1.5,0],eHw:[8,11,14],eRange:1540,bankHit:.18,bankMax:.54,bankT:3};                                                            // arrow start: units right of the body, metres above the feet
PDEF.nkarr={spd:1800,r:4,dmg:6,life:2.1,col:'#8dff9e'};PDEF.nkcp={spd:1600,r:5,dmg:20,life:.7,col:'#b6ffbf'};PDEF.nkca={spd:2200,r:6,dmg:30,life:.7,col:'#d8ffb0'};   // arrows (view js/68-nature-kit-view)
PATHS[NATUREP].n='สายธรรมชาติ';
PATHS[NATUREP].d='นักธนูยิงรัว ตัวบาง — ดาเมจระยะกลาง–ไกล ต้องเล็งดักทางและเลือกตำแหน่ง ลูกธนูตกตามแรงโน้มถ่วง';
PATHS[NATUREP].combo='คลิกซ้ายยิงรัว • คลิกขวาค้างง้าง เต็ม = ทะลุ + มาร์ค • Verdant Draw = ลูกง้างเต็มทันที • มาร์คครบ 3 = ระเบิด 25 + ตรึง 1 วิ • Thornrush ธนูง้างเอง ยิงรัวไปด้วย เต็มแล้วลูกถัดไปเป็นลูกง้างเต็ม • Timber Lance ปิดจบเป็นวง';
PATHS[NATUREP].def=['verdantdraw','thornrush','leafveil','timberlance'];
const NK_R=x=>Math.round(x),NK_R1=x=>Math.round(x*10)/10;
const nkOn=p=>NK_ON&&p&&p.pathIdx===NATUREP&&!arcMode();
function nkHpFix(p){if(!NK_ON)return;const base=p.pathIdx===NATUREP?NK.hp:PLAY.hp,old=p.hpBase||PLAY.hp;if(base===old)return;
  p.maxHp=Math.max(1,(p.maxHp||PLAY.hp)-old+base);p.hpBase=base;p.hp=Math.min(p.hp??p.maxHp,p.maxHp);}
function nkTR(p){return p.nkTR>0;}
function nkDrawT(p){return NK.ease?NK.eT:NK.caT;}   // full draw time
// arrow start (bow nock beside the right side) and aim
function nkStart(p){const a=p.ang,rx=-Math.sin(a),ry=Math.cos(a);return {x:p.x+Math.cos(a)*18+rx*NK.side,y:p.y+Math.sin(a)*18+ry*NK.side,h:(p.z||0)+NK.nockH};}
function nkStage(k){let st=0;for(let i=0;i<3;i++)if(k>=NK.eSt[i]-1e-6)st=i+1;return st;}   // 0 = below stage 1
function nkShoot(p,full,k){
  const s=nkStart(p),tr=nkTR(p),ca=full||k>0,st=NK.ease&&ca?(full?3:nkStage(k)):0;
  let SP=ca?lerp(NK.caSp0,NK.caSp,full?1:k):NK.baSp,g=ca?lerp(NK.caG0,NK.caG,full?1:k):NK.baG;
  if(st){SP=NK.eSp[st-1];g=NK.eG[st-1];}
  const i=p.inp||{},human=!p.bot&&Number.isFinite(i.ax)&&Number.isFinite(i.ah);
  let ax,ay,ah;
  if(p.nkAimOv){ax=p.nkAimOv.x;ay=p.nkAimOv.y;ah=p.nkAimOv.h;}   // tests (headless): fixed aim point
  else if(human){ax=i.ax;ay=i.ay;ah=i.ah;}
  else{let best=null,bs=1e9;for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed)continue;const dx=t.x-p.x,dy=t.y-p.y,dd=Math.hypot(dx,dy);if(dd>1400||dd<1)continue;const da=Math.abs(angDiff(Math.atan2(dy,dx),p.ang));if(da<.35&&da+dd/5000<bs){bs=da+dd/5000;best=t;}}
    if(best){ax=best.x;ay=best.y;ah=cH(best)+terrT(best.x,best.y)-terrT(s.x,s.y);}else{ax=p.x+Math.cos(p.ang)*600;ay=p.y+Math.sin(p.ang)*600;ah=s.h;}}
  const A=Math.atan2(ay-s.y,ax-s.x),dd=Math.max(40,Math.hypot(ax-s.x,ay-s.y)),T=dd/SP;
  let vh=clamp((ah-s.h)/T,-Math.max(30,SP/5),Math.max(30,SP/5));
  if(!human)vh+=g*T/2;   // bots lead the drop (players aim high themselves)
  let dmg=full?NK.caMax:ca?Math.round(lerp(NK.caMin,NK.caMax,k)):NK.baDmg;
  if(st){dmg=NK.eDmg[st-1];full=st===3;}
  const pr=shoot(p,full?'nkca':ca?'nkcp':'nkarr',{quiet:1,spd:SP,dmg,life:st?NK.eRange/SP:ca?NK.caLife:NK.baLife,grav:g,sp:'nkarrow',nkF:full?1:0,pierce:full?1:0,hs:full?new Set():undefined});
  if(!pr)return null;
  if(ca)nkHomeLock(p,pr,A,s);   // charged arrows curve a little toward a foe near the aim line
  if(st){pr.hw=NK.eHw[st-1];if(st===2)pr.nkM=1;}   // wider hit vs bodies (walls still use r) • stage 2 = Mark without pierce/push
  pr.x=s.x;pr.y=s.y;pr.h=s.h;pr.vx=Math.cos(A)*SP;pr.vy=Math.sin(A)*SP;pr.vh=vh;
  emit({k:'efx',z:'nkshot',x:NK_R(s.x),y:NK_R(s.y),h:NK_R1(s.h),f:full?2:ca?1:0,tr:tr?1:0,id:p.id});
  return pr;}
// charged-arrow homing (user 2026-12-13: easier to hit): lock the foe closest to the aim line within NK.hmCone at release,
//  then steer a little each step (NK.hmTurn rad/s, horizontal + height) — a near miss bends in, a clear miss stays a miss
function nkHomeLock(p,pr,A,s){let best=null,bs=NK.hmCone;const R=NK.eRange+60;
  for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed||t.natKind)continue;const dx=t.x-s.x,dy=t.y-s.y,d=Math.hypot(dx,dy);if(d>R||d<30)continue;
    const da=Math.abs(angDiff(Math.atan2(dy,dx),A));if(da<bs){bs=da;best=t;}}
  if(best)pr.nkHm=best.id;}
function nkHome(pr,dt){const t=G.players[pr.nkHm];if(!t||t.dead||t.alive===false){pr.nkHm=0;return;}
  const sp=Math.hypot(pr.vx,pr.vy);if(sp<1)return;const a=Math.atan2(pr.vy,pr.vx),want=Math.atan2(t.y-pr.y,t.x-pr.x),da=angDiff(want,a);
  if(Math.abs(da)>.6){pr.nkHm=0;return;}   // passed it / way off: stop steering
  const tu=clamp(da,-NK.hmTurn*dt,NK.hmTurn*dt),na=a+tu;pr.vx=Math.cos(na)*sp;pr.vy=Math.sin(na)*sp;
  const d=Math.max(20,Math.hypot(t.x-pr.x,t.y-pr.y)),wantVh=(cH(t)-0.35+terrT(t.x,t.y)-terrT(pr.x,pr.y)-pr.h)*sp/d;pr.vh+=clamp(wantVh-pr.vh,-NK.hmTurn*sp*dt/20,NK.hmTurn*sp*dt/20);}
// projectile hit (js/12 hitProjectileTarget → SPELLS[pr.sp].hit)
SPELLS.nkarrow={hit(pr,t){pr.nkHit=1;damage(t,pr.dmg,pr.owner,'proj');
  if(NK.ease&&pr.type==='nkarr'&&!t.natKind){const o=G.players[pr.owner];if(o){o.nkBank=Math.min(NK.bankMax,(o.nkBank>0&&o.nkBankT>G.time?o.nkBank:0)+NK.bankHit);o.nkBankT=G.time+NK.bankT;}}   // basic hits bank draw time
  if(pr.nkM){const o=G.players[pr.owner];if(o)nkMark(o,t);return;}
  if(!pr.nkF)return;
  const a=Math.atan2(pr.vy,pr.vx),f=isBig(t)?NK.knock*.3:NK.knock;if(!t.isM&&!t.natKind){t.vx=(t.vx||0)+Math.cos(a)*f;t.vy=(t.vy||0)+Math.sin(a)*f;}
  const o=G.players[pr.owner];if(o)nkMark(o,t);}};
// ---------- Mark: full draw / Verdant Draw only ----------
function nkMark(p,t,cap){if(t.dead||t.alive===false||t.natKind||t.isM)return;   // cap = Leafveil pass: never reach the burst (no damage in that form)
  let M=t.nkMk;if(!M||M.until<G.time||M.by!==p.id)M=t.nkMk={n:0,by:p.id,until:0};
  M.n=cap?Math.min(M.n+1,NK.mkN-1):M.n+1;M.until=G.time+NK.mkT;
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
  if(p.nkLV>0){p.nkCh=null;return;}   // Leafveil: no shooting
  // draw (right click hold)
  if(p.nkCh){
    if(inp.sh&&p.stun<=0){p.nkCh.t+=dt/nkDrawT(p);return;}
    const k=Math.min(1,p.nkCh.t);p.nkCh=null;
    if(NK.ease){if(nkStage(k)>0){nkShoot(p,k>=1,k);p.nkCaCd=NK.caCd;setCd('basic',.2);}else if(!(p.cd.basic>0)){nkShoot(p,0,0);setCd('basic',NK.baCd);}}   // tapped too short = a normal arrow, never nothing
    else if(k>=.08){nkShoot(p,k>=1,k);p.nkCaCd=NK.caCd;setCd('basic',.2);}
    return;}
  if(inp.sh&&!prevSh&&!(p.nkCaCd>0)){const b=NK.ease&&p.nkBank>0&&p.nkBankT>G.time?p.nkBank:0;p.nkBank=0;p.nkCh={t:b};p.nkVD=0;emit({k:'efx',z:'nkdraw',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:+(nkDrawT(p)*(1-b)).toFixed(2),id:p.id});return;}
  if(!inp.fire||p.cd.basic>0)return;
  if(p.nkVD>0){p.nkVD=0;nkShoot(p,1,1);setCd('basic',NK.baCd);return;}   // Verdant Draw: this click is a full shot
  if(nkTR(p)&&p.nkTRc>=1){p.nkTRc=0;nkShoot(p,1,1);setCd('basic',NK.baCd);return;}   // Thornrush: the self-charged draw is full = this click is a full shot
  nkShoot(p,0,0);setCd('basic',NK.baCd);}
// ---------- per tick (js/11 hasPath NATUREP) ----------
function nkTick(p,dt){
  if(!nkOn(p))return;
  if(p.hpBase!==NK.hp||p.maxHp===PLAY.hp){p.hpBase=PLAY.hp;nkHpFix(p);}   // 160 HP (something may reset maxHp to 200 on spawn)
  if(!p.alive||p.downed){nkReset(p);return;}
  if(p.nkCaCd>0)p.nkCaCd-=dt;
  if(p.nkVD>0){p.nkVD-=dt;if(p.nkVD<=0){p.nkVD=0;emit({k:'efx',z:'nkvdx',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),id:p.id});}}
  if(p.nkTR>0){if(!(p.nkTRc>=1)&&!p.nkTL&&!(p.nkLV>0)&&p.stun<=0){p.nkTRc=Math.min(1,(p.nkTRc||0)+dt/NK.trAuto);if(p.nkTRc>=1)emit({k:'efx',z:'nktrf',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),id:p.id});}   // self-charging draw
    p.nkTR-=dt;if(p.nkTR<=0){p.nkTR=0;p.nkTRc=0;emit({k:'efx',z:'nktrx',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),id:p.id});}}
  if(p.nkLV>0){nkLvCd(p);p.nkLV-=dt;p.inv=Math.max(p.inv||0,.1);nkLvPass(p);if(p.nkLV<=0)nkVeilBreak(p,1);}   // immune (inv) while sprinting
  if(p.nkTL)nkTLTick(p,dt);
  if(p.stun>0||p.frz>0){if(p.nkCh)p.nkCh=null;}
}
function nkLvCd(p){const i=p.kitIds?p.kitIds.indexOf('leafveil'):-1;if(i>=0){const k=SLOTK[i];p.cd[k]=p.cdMax[k]=NK_LVS.cd*(p.buffs&&p.buffs.cdr||1);}}   // cooldown stays full during the form, starts when it ends
function nkReset(p){p.nkBank=0;p.nkCh=null;p.nkVD=0;p.nkTR=0;p.nkTRc=0;p.nkLV=0;p.nkLVhit=null;p.nkTL=null;p.nkCaCd=0;}
function nkMove(t){return (t.nkCh?NK.caWalk:1)*(t.nkLV>0?NK.lvSpd:1)*(t.nkTL&&t.nkTL.ph===2?0:1);}   // called from moveMul (js/03)
// ---------- skills ----------
// 1. Verdant Draw: next left click = full draw shot (3 s window, lost if not used)
const NK_VD=defSpell(NATUREP,{id:'verdantdraw',v:{time:3},vn:{time:'เวลาให้ยิง (วิ)'},role:'damage',n:'Verdant Draw',ic:'🏹',cd:3,
  d:'คลิกซ้ายครั้งถัดไป = ลูกง้างเต็มทันที (30 ดาเมจ ทะลุตัว เร็ว ตกน้อย ผลัก 0.8 ม. + มาร์ค) มีเวลา 3 วิ ไม่ยิง = หายไป',fx:'ธนูร่างเสริมพลัง มีลูกพาด สายง้างเต็ม',
  cast(p,S){if(p.nkTL)return false;nkVeilBreak(p);p.nkCh=null;p.nkVD=S.v.time;emit({k:'efx',z:'nkvd',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:S.v.time,id:p.id});}});
// 2. Thornrush: 6 s, fire rate + arrow speed +50%, draw full in 0.75 s
const NK_TRS=defSpell(NATUREP,{id:'thornrush',v:{time:6},vn:{time:'นาน (วิ)'},role:'damage',n:'Thornrush',ic:'🌿',cd:15,
  d:'6 วิ: ธนูง้างเองอัตโนมัติ เต็มใน 1 วิ ระหว่างนั้นยิงคลิกซ้ายได้ตามปกติ • ง้างเต็มแล้ว คลิกซ้ายลูกถัดไป = ลูกง้างเต็ม (30 ทะลุ ดัน มาร์ค) แล้วเริ่มง้างใหม่',fx:'ธนูใหญ่ขึ้น งอกหนาม/ใบ สีเขียวอมทอง ไฟลุก',
  cast(p,S){if(p.nkTL)return false;nkVeilBreak(p);p.nkTR=S.v.time;p.nkTRc=0;emit({k:'efx',z:'nktr',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:S.v.time,id:p.id});}});
// 3. Leafveil (user 2026-12-08, 2026-12-13: 3 s, cd 8 from the end): green sprint x1.8, damage immune but deals none, no bow/skills (Dash ok). Running through a foe = +1 Mark (the CA Mark, nkMark); when it ends every foe passed gets +1 more
const NK_LVS=defSpell(NATUREP,{id:'leafveil',v:{time:3},vn:{time:'นาน (วิ)'},role:'support',n:'Leafveil',ic:'🍃',cd:8,
  d:'แปลงร่างเป็นสายลมใบไม้ 3 วิ (คูลดาวน์เริ่มนับตอนออกจากร่าง): วิ่งเร็วขึ้น 80% ตัวเป็นสีเขียวโปร่ง มีเส้นแสงเขียวลากตามทางที่วิ่ง • อมตะ ไม่โดนดาเมจ แต่ทำดาเมจไม่ได้ ยิงธนู/ใช้สกิลไม่ได้ (Dash ได้) • วิ่งทะลุศัตรู = ติดมาร์ค 1 ชั้น (มาร์คเดียวกับธนูง้างเต็ม) และตอนสกิลจบศัตรูที่วิ่งผ่านติดเพิ่มอีก 1 ชั้น',fx:'ตัวเขียวโปร่ง เส้นแสงเขียวเรืองตามทาง ใบไม้ปลิว',
  cast(p,S){if(p.nkTL)return false;p.nkCh=null;p.nkVD=0;p.nkLV=S.v.time;p.nkLVhit=new Set();emit({k:'efx',z:'nklv',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:S.v.time,id:p.id});}});
function nkVeilBreak(p,timeout){if(!(p.nkLV>0)&&!(timeout&&p.nkLVhit))return;p.nkLV=0;const L=p.nkLVhit;p.nkLVhit=null;
  if(L&&p.alive&&!p.downed)for(const t of L)for(let i=0;i<NK.lvEnd;i++)nkMark(p,t);   // end: +Marks on every foe passed (may burst: no longer in the no-damage form)
  emit({k:'efx',z:'nklvx',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),o:timeout?1:0,id:p.id});}
// running through a foe (overlap in the ground plane, similar height) = +1 Mark once per cast
function nkLvPass(p){const S=p.nkLVhit;if(!S)return;
  for(const t of foesOf(p.team)){if(S.has(t)||t.isM||t.natKind||t.dead||t.alive===false||t.downed||t.gh)continue;
    if(Math.abs((t.isE?(t.h||0):(t.z||0))-(p.z||0))>3)continue;
    if(Math.hypot(t.x-p.x,t.y-p.y)>PR+(t.r||PR)+NK.lvR)continue;
    S.add(t);nkMark(p,t,1);emit({k:'efx',z:'nklvp',x:NK_R(t.x),y:NK_R(t.y),h:NK_R1(cH(t)),id:p.id});}}
function nkVeiled(t){return false;}   // enemies see the Leafveil form now (bots too)
// 4. Timber Lance: tree conjured above-right (walk allowed) → launch pose (rooted) → flies straight → bursts r 7 m: 40 + stun 1 s
const NK_TLS=defSpell(NATUREP,{id:'timberlance',v:{dmg:40,r:140,stun:1},vn:{dmg:'ดาเมจ',r:'รัศมีระเบิด',stun:'สตัน (วิ)'},role:'damage',n:'Timber Lance',ic:'🌳',cd:15,
  d:'เสกต้นไม้ลอยเหนือตัวทางขวา ~1 วิ (เดินได้) แล้วพุ่งตรงไปทางที่เล็ง ชนคน/พื้น/กำแพง = ระเบิดวง 7 ม. 40 ดาเมจ + สตัน 1 วิ (ไม่ปลิว) • ตอนท่าปล่อยเดินไม่ได้',fx:'ต้นไม้มีราก มีใบ พุ่งเอารากนำ',
  cast(p,S){if(p.nkTL)return false;nkVeilBreak(p);p.nkCh=null;p.nkVD=0;p.nkTL={ph:1,t:NK.tlFloat};
    emit({k:'efx',z:'nktl',x:NK_R(p.x),y:NK_R(p.y),h:NK_R1(p.z||0),T:NK.tlFloat,W:NK.tlWind,id:p.id});}});
function nkTreePos(p){const a=p.ang,rx=-Math.sin(a),ry=Math.cos(a);return {x:p.x+rx*NK.tlSide+Math.cos(a)*NK.tlFwd,y:p.y+ry*NK.tlSide+Math.sin(a)*NK.tlFwd,h:(p.z||0)+NK.tlUp};}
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
  d:'คลิกซ้าย = ยิงธนูรัว 6 ดาเมจ ทุก 0.35 วิ ลูกตกตามแรงโน้มถ่วง • คลิกขวาค้าง = ง้าง 3 ขั้น เต็มใน 1.2 วิ: 15 / 22 + มาร์ค / 30 ทะลุตัว ผลัก + มาร์ค เดินเร็วปกติระหว่างง้าง ไม่มีคูลดาวน์ • มาร์คครบ 3 = ระเบิด 25 + ตรึง 1 วิ',
  shd:'คลิกขวาค้าง = ง้างธนู (ไม่มีโล่)'});}
// ---------- snapshot p.nk = [draw 0..100 (1000..1100 = Thornrush self-charge while no hand draw), Verdant s×10, Thornrush s×10, Leafveil s×10, tree phase (1 conjure, 2 wind-up, 3 release), phase s×100, draw cd s×10]
function nkSnap(p){if(!nkOn(p))return undefined;
  return [p.nkCh?Math.round(Math.min(1,p.nkCh.t)*100):p.nkTR>0?1000+Math.round(Math.min(1,p.nkTRc||0)*100):0,Math.ceil((p.nkVD||0)*10),Math.ceil((p.nkTR||0)*10),Math.ceil((p.nkLV||0)*10),p.nkTL?p.nkTL.ph:0,p.nkTL?Math.max(0,Math.round(p.nkTL.t*100)):0,Math.ceil(Math.max(0,p.nkCaCd||0)*10),nkAimPitch(p)];}
// aim pitch ×100 (bow + arms tilt up/down in the view)
function nkAimPitch(p){if(p.nkAimOv){const s=nkStart(p);return Math.round(Math.atan2(p.nkAimOv.h-s.h,Math.max(1,Math.hypot(p.nkAimOv.x-s.x,p.nkAimOv.y-s.y)/20))*100);}
  const i=p.inp||{};if(p.bot||!Number.isFinite(i.ah)||!Number.isFinite(i.ax))return 0;const s=nkStart(p);return Math.round(clamp(Math.atan2(i.ah-s.h,Math.max(1,Math.hypot(i.ax-s.x,i.ay-s.y)/20)),-1.2,1.2)*100);}
// old Nature spells leave the pickers (code kept)
for(const S of SPELL_LIST)if(S.path===NATUREP&&!S.ult&&!PATHS[NATUREP].def.includes(S.id))S.retired=1;
