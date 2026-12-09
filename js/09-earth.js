// =====================================================================
//  สายดิน ⛰️ (ผู้ใช้ออกแบบทั้งหมด — designs/earth.md §0 FINAL SPEC) • ฝั่งโฮสต์
//  Stand หิน = ตัวต่อย/ถือโล่ • โล่ 300 HP (p.ehp) แตก = Stand หาย 10 วิ (p.stdB) → ยิงหินเล็ก / Rock Boost / สกิลที่ใช้ Stand ใช้ไม่ได้
//  สิ่งก่อสร้างของสายดิน G.eso: {k:'tec' กำแพง Tectonic | 'pil' เสา Wrath | 'mound' เนิน Terra Auger | 'dom' กำแพงโดเมน} เป็นเส้น (x1,y1)-(x2,y2) หนา r
//  v2 (designs/earth.md §0 FINAL SPEC v2): BA ชาร์จ = Stand ใหญ่ทุบ (คลิกซ้ายค้าง) • Terra Auger เดินช้า 85% เนินสูงเท่าตัว (นับเป็นกำแพง) • Wrath = ปาเสาใหญ่ 1 ต้นจากฟ้า → บึงโคลน r400 → สว่าน 5 อัน 10 วิ
//  ฝุ่น Dust Burst G.edust: ศัตรูข้างในมองเห็นชัดแค่ ~150 รอบตัว (ฝั่งภาพทำใน js/47-earth-view.js)
// =====================================================================
// Tectonic Crush: Stand ดันช้า (TECT.v.push) แล้วกำแพงปิดเร็ว (TECT.v.slide) • ERV.env = ตัวคูณความแรงพังบ้าน/ของของทุกสกิลสายดิน (ผู้ใช้ 2026-10-21)
const EARTH=6;   // ตัวเลขของสายดิน: ERV (ท่าพื้นฐาน/โล่/Dash) + v:{...} ของแต่ละสกิล — ปรับได้ใน tune.html / F8
PATHS.push({id:'earth',n:'สายดิน',ic:'⛰️',col:'#c9a36a',d:'สถาปนิกสนามรบ (playmaker) — ปาหินจากวงหิน 12 ก้อน ปาหิน ขี่หินพุ่งชน โคลนกรวย และกำแพงบังกระสุน',
  combo:'Stone Mark มาร์คศัตรู → ปาหิน (BA / Stone Barrage) ใส่จนครบ 5 ชั้น = กลายเป็นหิน 1 วิ • Mud Swamp โคลนกรวยช้า 40% ห้าม Dash • Rock Surf ขี่หินพุ่งชนให้ปลิว • Rampart กำแพงบังกระสุน • Wrath ปาเสา 100 + บึงโคลน'});
const ERV=PATHS[EARTH].v={sh:300,shDelay:3,shRegen:4.5,standOff:10,punch:10,punchR:500,punchCd:0.8,punchDelay:0.34,rockCd:0.35,cbHold:0.25,cbCharge:2,cbDmg:50,cbR:180,cbShardDmg:20,cbStun:0,cbKnock:300,cbCd:6,cbSlow:0.6,
  rampT:1.2,rampSp:500,rampDmg:15,rampStun:0,rampKnock:350,rampCd:8,slamR:150,slamDmg:20,slamStun:0,slamKnock:300,boostDist:400,boostR:120,boostKnock:900,boostCd:6,env:2.5};
PATHS[EARTH].vn={sh:'โล่ Stand • HP',shDelay:'โล่ • เริ่มฟื้นหลังไม่ใช้ (วิ)',shRegen:'โล่ • ฟื้นต่อวิ',standOff:'โล่แตก • Stand หาย (วิ)',punch:'หมัด Stand • ดาเมจ',punchR:'หมัด Stand • ระยะล็อก',punchCd:'หมัด Stand • เว้น (วิ)',punchDelay:'หมัด Stand • หน่วงก่อนโดน (วิ)',rockCd:'หินเล็ก (Stand แตก) • เว้นยิง (วิ)',
  cbHold:'หมัดชาร์จ • กดค้างกี่วิเริ่มชาร์จ',cbCharge:'หมัดชาร์จ • ชาร์จ (วิ)',cbDmg:'หมัดชาร์จ • ดาเมจตรง',cbR:'เศษหมัดชาร์จ • ระยะ',cbShardDmg:'เศษหมัดชาร์จ • ดาเมจต่อเป้า',cbStun:'หมัดชาร์จ • สตัน (วิ)',cbCd:'หมัดชาร์จ • คูลดาวน์ (วิ)',cbSlow:'หมัดชาร์จ • ความเร็วเดินตอนชาร์จ (เท่า)',
  rampT:'Rampage • วิ่งนาน (วิ)',rampSp:'Rampage • ความเร็ว',rampDmg:'Rampage • ชนดาเมจ',rampStun:'Rampage • ชนสตัน (วิ)',rampKnock:'Rampage • ชนกระเด็น',rampCd:'Rampage • คูลดาวน์ (วิ)',slamR:'Rampage จบ • รัศมีทุบ',slamDmg:'Rampage จบ • ดาเมจ',slamStun:'Rampage จบ • สตัน (วิ)',
  boostDist:'Rock Boost • ระยะ',boostR:'Rock Boost • รัศมีผลัก',boostKnock:'Rock Boost • แรงผลัก',boostCd:'Rock Boost • คูลดาวน์ (วิ)',env:'ทุกสกิล • ตัวคูณพังบ้าน/ของ'};
Object.assign(PDEF,{esrock:{spd:1100,r:30,dmg:30,life:0.6,col:'#c9a36a'},erock:{spd:3640,r:9,dmg:15,life:0.16,col:'#c9a36a'},ekr:{spd:1800,r:20,dmg:20,life:0.3,col:'#c9a36a'},eslab:{spd:1800,r:24,dmg:25,life:0.39,col:'#d8b47a'}});
Object.assign(PDEF,{
  efist:{spd:1150,r:13,col:'#b69160'},
  efistc:{spd:1380,r:27,col:'#d2a970'},
  efistshard:{spd:1100,r:7,col:'#b69160'},
});
// ---------- ตัวช่วย ----------
const eOn=p=>p&&p.pathIdx===EARTH;
const eStand=p=>!(p.stdB>0);
function eNoStand(p){emit({k:'efx',z:'enostand',x:p.x,y:p.y,h:p.z+2.2,id:p.id});return false;}
// ระยะจากจุดถึงเส้น (x1,y1)-(x2,y2) → {d, qx, qy}
function eSegD(x,y,w){const dx=w.x2-w.x1,dy=w.y2-w.y1,L=dx*dx+dy*dy;let t=L?((x-w.x1)*dx+(y-w.y1)*dy)/L:0;t=Math.max(0,Math.min(1,t));const qx=w.x1+dx*t,qy=w.y1+dy*t;return {d:Math.hypot(x-qx,y-qy),qx,qy};}
function eAdd(o){const w=Object.assign({id:++G.zid,hgt:7,hp:1e9,maxHp:1e9},o);(G.eso||(G.eso=[])).push(w);return w;}
// ชนสิ่งก่อสร้างสายดิน (เรียกจาก collideWorld) • คืนจำนวนครั้งที่ชนของแข็ง (รวมเนิน v2) ไว้ทำคอมโบ Stonebreaker
function eCollide(o,r,z,prev){let n=0;if(!G||!G.eso)return 0;
  for(const w of G.eso){if(w.hgt<=z||w.dead||w.k==='mound'||w.k==='isle'&&z<w.h-1.8||w.bz&&w.k!=='isle'&&z<w.bz-1.9)continue;   // bz = built on high ground: walk under   // isle: solid only around its rock body (can walk under once it floats high)
  if(o.eRamp&&w.owner===o.eRamp&&w.k!=='dom')continue;   // เนินเดินข้ามได้ (เป็นพื้นสูงใน groundH)
    const m=w.r+r;
    if(o.sbk>0&&prev&&eSegD(prev.x,prev.y,w).d>=m-1e-5){
      const dx=o.x-prev.x,dy=o.y-prev.y,steps=Math.min(96,Math.ceil(Math.hypot(dx,dy)/Math.max(2,m*.2)));
      let hit=false;
      for(let i=1;i<=steps;i++){
        const f=i/steps;
        if(eSegD(prev.x+f*dx,prev.y+f*dy,w).d>=m)continue;
        let lo=(i-1)/steps,hi=f;
        for(let j=0;j<10;j++){const t=(lo+hi)/2;if(eSegD(prev.x+t*dx,prev.y+t*dy,w).d<m)hi=t;else lo=t;}
        o.x=prev.x+lo*dx;o.y=prev.y+lo*dy;n++;hit=true;break;
      }
      if(hit)continue;
    }
    const s=eSegD(o.x,o.y,w);if(s.d>=m)continue;
    if(s.d>0.001){o.x=s.qx+(o.x-s.qx)/s.d*m;o.y=s.qy+(o.y-s.qy)/s.d*m;}else{const a=Math.atan2(w.y2-w.y1,w.x2-w.x1)+Math.PI/2;o.x=s.qx+Math.cos(a)*m;o.y=s.qy+Math.sin(a)*m;}
    n++;}
  return n;}
// กระสุนชนสิ่งก่อสร้าง (กระสุนฝ่ายเดียวกันทะลุของตัวเอง • กำแพงโดเมนกระสุนผ่านได้)
function eProjHit(pr){if(!G.eso)return false;
  for(const w of G.eso){if(w.dead||w.k==='dom'||w.k==='mound'||pr.team===w.team||pr.h>=w.hgt||w.k==='isle'&&pr.h<w.h-1.8||w.bz&&w.k!=='isle'&&pr.h<w.bz-0.3)continue;if(eSegD(pr.x,pr.y,w).d<w.r+pr.r){w.hp-=pr.dmg||5;emit({k:'efx',z:'ehitw',x:Math.round(pr.x),y:Math.round(pr.y),h:pr.h});return true;}}
  return false;}
function eKill(w,quiet){if(w.dead)return;w.dead=1;if(!quiet)emit({k:'efx',z:'ebreakw',x:Math.round((w.x1+w.x2)/2),y:Math.round((w.y1+w.y2)/2),x2:Math.round(w.x2),y2:Math.round(w.y2),x1:Math.round(w.x1),y1:Math.round(w.y1),r:w.r,n:w.k==='pil'?1:w.k==='mound'?2:0});}

// ---------- ทุกเฟรมของผู้เล่นสายดิน (เรียกจาก updatePlayer หลังส่วนโล่) ----------
function earthTick(p,dt){
  earthRampAimTick(p,dt);earthSpikeLineTick(p,dt);
  if(p.ehp===undefined)p.ehp=ERV.sh;
  if(p.stdB>0){p.stdB-=dt;if(p.stdB<=0){p.stdB=0;p.ehp=ERV.sh;emit({k:'efx',z:'estdon',x:p.x,y:p.y,h:p.z,id:p.id});}}
  if(p.shieldOn)p.eShT=0;else{p.eShT=(p.eShT||0)+dt;if(p.eShT>=ERV.shDelay&&!(p.stdB>0))p.ehp=Math.min(ERV.sh,p.ehp+ERV.shRegen*dt);}
  p.shieldE=p.stdB>0?0:p.ehp/ERV.sh*100;p.shieldBroken=p.stdB>0?p.stdB:0;
  const inp=p.inp||{};
  if(p.epn){p.epn.t+=dt;if(p.epn.t>=ERV.punchDelay){const {left}=p.epn;p.epn=null;if(p.alive&&!p.downed&&eStand(p))earthFistFire(p,false,left);}}
  // Terra Auger: ชาร์จ
  if(p.aug){const A=p.aug,k=A.k;A.t+=dt;
    const shP=inp.sh&&!p.eShPrv;
    if(p.stun>0||!p.alive){p.aug=null;p.cd[k]=AUGER.v.cdCancel*p.buffs.cdr;p.cdMax[k]=p.cd[k];emit({k:'efx',z:'eaugoff',x:p.x,y:p.y,h:p.z,id:p.id});}
    else if(shP){p.aug=null;p.cd[k]=0.5;p.cdMax[k]=0.5;emit({k:'efx',z:'eaugoff',x:p.x,y:p.y,h:p.z,id:p.id});}
    else if(!inp['h'+k])earthAugFire(p);}
  p.eShPrv=inp.sh;
  // Tectonic Crush: หมดสิทธิ์ Crush เมื่อคูลดาวน์ครบ / Stand แตก • ง้าง TECT.v.push+slide
  if(p.tec){if(p.tec.ok&&(p.cd[p.tec.k]<=0||p.stdB>0))p.tec.ok=false;}
  if(p.crush){if(p.stdB>0||!p.alive){p.crush=null;}else{p.crush.t-=dt;if(p.crush.t<=0)earthCrush(p);}}
  if(p.ramp&&(p.stun>0||!p.alive))earthRampEnd(p,true);
  // BA ชาร์จ: Stand ใหญ่ยกสองมือ 2 วิ แล้วทุบ (สตัน/แช่แข็งไม่ยกเลิก • Stand แตก = ยกเลิก)
  if(p.ecbCd>0)p.ecbCd-=dt;
  if(p.ecb){if(p.stdB>0||!p.alive||p.downed){p.ecb=null;emit({k:'efx',z:'ecboff',x:p.x,y:p.y,h:p.z,id:p.id});}else{p.ecb.t+=dt;if(p.ecb.t>=ERV.cbCharge){const {left}=p.ecb;p.ecb=null;p.ecbCd=ERV.cbCd;earthFistFire(p,true,left);}}}
  if(p.wr)earthWrathTick(p,dt);
  if(p.esurf)earthSurfTick(p,dt);
  if(p.eFlip)earthFlipTick(p);
}
// ความเร็วเดินพิเศษของสายดิน
function earthSpd(p){return p.aug?AUGER.v.slow:p.ecb?ERV.cbSlow:p.wr?(p.wr.ph==='aim'?E_WRS.side/PLAY.walk:0):1;}
// โดนตีที่โล่ Stand (ลด HP โล่ตรงๆ)
function earthShHit(p,amt){p.ehp=(p.ehp===undefined?ERV.sh:p.ehp)-amt;p.shBlk=(p.shBlk|0)+1;if(p.ehp<=0)earthBreak(p);else p.shieldE=p.ehp/ERV.sh*100;}
function earthBreak(p){p.ehp=0;p.stdB=ERV.standOff;p.shieldOn=false;p.shieldE=0;p.crush=null;if(p.ecb){p.ecb=null;emit({k:'efx',z:'ecboff',x:p.x,y:p.y,h:p.z,id:p.id});}if(p.tec)p.tec.ok=false;if(p.ramp)earthRampEnd(p,true);
  emit({k:'efx',z:'estdbreak',x:p.x,y:p.y,h:p.z+1.3,id:p.id});}
function earthReset(p){p.ebuf=0;p.ebs=null;p.esl=null;p.esm=null;p.erRl=0;p.erk=EROCK.max;p.erBar=null;p.erSeq=null;p.erRlAt=0;p.ehp=ERV.sh;p.stdB=0;p.eShT=0;p.epn=null;p.esb=null;p.aug=null;p.ramp=null;p.crush=null;p.ecb=null;p.ecbCd=0;p.eHold=0;p.mudT=0;p.eRamp=null;p.esurf=null;p.eFlip=0;p.eLand=0;if(p.wr)earthWrathEnd(p);}

// ---------- ท่าพื้นฐาน (คลิกซ้าย) ----------
// BA (user 2026-11-24): no Stand. A ring of rocks floats behind the back; each shot throws one (splash), the ring refills
// one rock at a time. Hold = keep throwing every `rate` s while rocks last. No charged attack any more.
// user 2026-12-02: 9 rocks • not shooting = +1 rock every `regen` s • ring empty = reload (open-hand pull-up) refills all in `reload` s,
// can walk/Dash/cast meanwhile but not throw • right click = 3 rocks thrown ONE BY ONE (alternate hands, small random spread), 15 each, cd 1.125 s (user 2026-12-08) • rock speed 3640 / life 0.16 s = range ~580 px (was 2600 / 0.3 s = 780)
const EROCK={max:12,rate:0.5,regen:0.5,reload:3,splash:34,dmg:15,pull:0.12,fan:{n:3,cd:1.125,gap:0.17,lead:0.2,spread:0.045,vjit:1.0,side:18},
  bfan:{n:3,cd:1.2,gap:0.09,lead:0.12,spread:0.05,vjit:1.2,side:18}};   // 12 rocks, reload 3 s (user 2026-12-10, was 9 / 4.5) • bfan = BA during the Stone Barrage buff: 3 rocks one by one, fast, a little spread, every 1.2 s (hold ok)   // pull: rock flies from the ring into the hand first, then leaves the hand (user 2026-12-07: rocks out of the back read confusing) • fan = tight straight volley (user: right click much more accurate)
function earthRockTick(p,dt){if(p.erk===undefined)p.erk=EROCK.max;
  if(p.erRlAt){if(G.time<p.erRlAt)return;p.erRlAt=0;p.erRl=EROCK.reload;emit({k:'efx',z:'erreload',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id});emit({k:'sk',id:p.id,s:'erreload'});}   // reload starts after the last throw animation
  if(p.erRl>0){p.erRl-=dt;p.erk=p.erRl<=0?EROCK.max:EROCK.max*(1-p.erRl/EROCK.reload);if(p.erRl<=0){p.erRl=0;p.erRlEnd=G.time+0.3;}return;}   // reload fills the ring gradually • then 0.3 s for the fist-to-chest pull
  if(p.erk>=EROCK.max||p.erBar)return;const fast=p.erkFast>G.time||p.ebuf>G.time;   // buff: ring refills at once (unlimited rocks)
  if(fast||G.time-(p.erkShot??-9)>=EROCK.regen)p.erk=Math.min(EROCK.max,p.erk+dt/(fast?BARRAGE.v.refill/EROCK.max:EROCK.regen));}
function earthRockUsed(p,delay){p.erkShot=G.time;if(p.erk<1){p.erk=0;p.erRlAt=G.time+(delay||0);}}   // delay = let the throw animation finish before the reload pose
// aim a rock from its spawn point at the crosshair point (+ jitter angle / vertical)
function earthRockAim(p,pr,jit,vj){const I=p.inp,SP=Math.hypot(pr.vx,pr.vy);let A=Math.atan2(pr.vy,pr.vx);
  if(I&&typeof I.ah==='number'&&!p.bot){A=Math.atan2(I.ay-pr.y,I.ax-pr.x);const dd=Math.max(60,Math.hypot(I.ax-pr.x,I.ay-pr.y)),m=Math.max(30,SP/5);pr.vh=clamp((I.ah-pr.h)/(dd/SP),-m,m);}
  A+=jit||0;pr.vx=Math.cos(A)*SP;pr.vy=Math.sin(A)*SP;pr.vh+=vj||0;}
// right click: 3 rocks leave the ring one after another (alternating hands, whole-body throw each), small random spread
function earthRockFan(p,setCd,buf){const F=buf?EROCK.bfan:EROCK.fan,n=buf?F.n:Math.min(F.n,Math.floor(p.erk)),a=p.ang;   // buf = Stone Barrage buff volley
  p.erSeq={n,s:0,pu:0,re:0,h:0,buf:buf?1:0};if(!buf)p.erRc=G.time+F.cd;setCd('basic',buf?F.cd:F.lead+(n-1)*F.gap+0.2);
  emit({k:'efx',z:'erockfan',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(a*100)/100,c:n,id:p.id});emit({k:'sk',id:p.id,s:buf?'erfanB'+n:'erfan'+n});}
function earthRockSeq(p,dt){const Q=p.erSeq;if(!Q)return;if(!p.alive||p.downed){p.erSeq=null;return;}
  const F=Q.buf?EROCK.bfan:EROCK.fan;Q.s+=dt;
  while(Q.pu<Q.n&&Q.s>=F.lead+Q.pu*F.gap-F.pull){const lh=Q.pu%2;Q.pu++;p.erk=Math.max(0,p.erk-1);p.erkShot=G.time;
    emit({k:'efx',z:'erockthrow',x:Math.round(p.x),y:Math.round(p.y),h:p.z,n:Math.floor(p.erk),lh,d:F.pull,id:p.id});}
  while(Q.re<Q.n&&Q.s>=F.lead+Q.re*F.gap){const lh=Q.re%2,rx=-Math.sin(p.ang),ry=Math.cos(p.ang);Q.re++;
    const pr=shoot(p,'erock',{sp:'erockb',hand:1,quiet:1});
    if(pr){if(lh){pr.x-=rx*F.side;pr.y-=ry*F.side;}earthRockAim(p,pr,(Math.random()*2-1)*F.spread,(Math.random()*2-1)*F.vjit);}}
  if(Q.re>=Q.n){p.erSeq=null;if(!Q.buf)earthRockUsed(p,0.55);}}
// pending throw (after the ring → hand pull): BA = 1 rock from the right hand
function earthRockRelease(p){const P=p.erPend;if(!P||G.time<P.t)return;p.erPend=null;if(!p.alive||p.downed)return;
  for(let i=0;i<P.n;i++)shoot(p,'erock',{sp:'erockb',hand:1,quiet:i?1:0});}
function earthRockSplash(pr){if(pr.splashed)return;pr.splashed=1;const o=G.players[pr.owner];if(!o)return;
  for(const t of foesIn(o.team,pr.x,pr.y,EROCK.splash,pr.h+3,pr.h-3)){const z=t.isE?(t.h||0):(t.z||0);if(Math.abs(z+1-pr.h)<2.6&&aoeHit(o,t,EROCK.dmg))earthStoneHit(t);}
  damageEnv(pr.x,pr.y,EROCK.splash,6*ERV.env,pr.owner,'rock',Math.max(0.3,pr.h));
  emit({k:'efx',z:'erockboom',x:Math.round(pr.x),y:Math.round(pr.y),h:Math.round(pr.h*10)/10,b:pr.bar?1:0,a:Math.round(Math.atan2(pr.vy,pr.vx)*100)/100});}
SPELLS.erockb={hit(pr){earthRockSplash(pr);}};
function earthBasic(p,inp,dt,setCd){
  const prev=p.eFirePrv;p.eFirePrv=inp.fire;earthRockTick(p,dt);earthBarrageTick(p,dt);earthRockRelease(p);earthRockSeq(p,dt);if(p.esurf||p.erBar||p.esm||p.esmPost>G.time||p.ebs)return;   // ebs = Boulder Shove (js/09-earth2)
  if(p.rmpAim){p.eRcLock=1;return;}if(p.rmpNoFire){if(inp.fire)return;p.rmpNoFire=0;}   // Rampart placing click must not punch
  if(p.eRcLock&&!inp.sh)p.eRcLock=0;   // right click that cancelled Rampart must be released first
  if(p.aug||p.ramp||p.ecb)return;
  if(p.wr){if(p.wr.ph==='aim'&&p.wr.t>=WRATH_READY_T&&inp.fire&&!prev)earthPillarThrow(p);return;}
  if(p.erRl>0||p.erRlEnd>G.time||p.erRlAt||p.erSeq)return;   // reloading (and the fist pull right after): no throwing
  // right click removed (user 2026-12-10) • Stone Barrage buff: each click / hold = 3-rock volley, rocks not used up
  if(p.ebuf>G.time){if(inp.fire&&p.cd.basic<=0&&!p.erSeq)earthRockFan(p,setCd,1);return;}
  if(inp.fire&&p.cd.basic<=0&&p.erk>=1){p.erk-=1;const slot=Math.floor(p.erk);p.erPend={t:G.time+EROCK.pull,n:1};setCd('basic',EROCK.rate);
    emit({k:'efx',z:'erockthrow',x:Math.round(p.x),y:Math.round(p.y),h:p.z,n:slot,id:p.id});emit({k:'sk',id:p.id,s:'erockthrow'});earthRockUsed(p,0.45);}
  return;
  // (old Stand punch / charged slam below kept dormant)
  // มี Stand: แตะ (ปล่อยก่อน 0.25 วิ) = หมัด Stand • ค้าง 0.25 วิ = เริ่มชาร์จทุบ (ถ้าคูลดาวน์ 6 วิ ยังไม่ครบ ปล่อยแลวเป็นหมัดปกติ)
  if(inp.fire){if(p.eHold>=0)p.eHold=(p.eHold||0)+dt;if(p.eHold>=ERV.cbHold&&!(p.ecbCd>0)){p.eHold=-1;earthCBStart(p);}return;}
  const h=p.eHold||0;p.eHold=0;if(h>0&&p.cd.basic<=0){p.epn=earthFistStart(p);emit({k:'efx',z:'epunch',x:p.x,y:p.y,h:p.z,id:p.id});setCd('basic',ERV.punchCd);}
}
function earthFistStart(p){const left=!!p.eFistLeft;p.eFistLeft=!left;return {t:0,left};}
function earthCBStart(p){p.ecb=earthFistStart(p);p.shieldOn=false;emit({k:'efx',z:'ecbon',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id});}
function earthFistAim(p,charged){return earthStoneAim(p,charged?47:74,charged?3:1.9);}
function earthFistFire(p,charged,left){
  const {x,y,h,a,pt}=earthFistAim(p,charged),type=charged?'efistc':'efist',spd=PDEF[type].spd,flat=spd*Math.cos(pt);
  shoot(p,type,{x,y,h,vx:flat*Math.cos(a),vy:flat*Math.sin(a),vh:spd*Math.sin(pt)/20,life:ERV.punchR/spd,dmg:charged?ERV.cbDmg:ERV.punch,sp:type,noImpact:1,quiet:1,fistLeft:left});
  emit({k:'efx',z:'efistfire',x,y,h,a,pt,id:p.id,n:charged?1:0,ox:p.x,oy:p.y,oh:p.z,left});
}
SPELLS.efist={hit(pr,t){pr.fistHit=t;damage(t,pr.dmg,pr.owner,'proj',true);}};
SPELLS.efistc={hit(pr,t){SPELLS.efist.hit(pr,t);const o=G.players[pr.owner];knock(t,o?o.x:pr.x-pr.vx,o?o.y:pr.y-pr.vy,ERV.cbKnock);}};   // หมัดชาร์จ: ผลักถอยนิดหน่อย ไม่สตัน (ผู้ใช้ 2026-11-18)
function earthFistBreak(pr){
  const a=Math.atan2(pr.vy,pr.vx),pt=Math.atan2(pr.vh*20,Math.hypot(pr.vx,pr.vy)),charged=pr.type==='efistc',split=charged&&!!pr.fistHit;
  emit({k:'efx',z:'efistbreak',x:pr.x,y:pr.y,h:pr.h,a,pt,n:charged?1:0,left:pr.fistLeft});
  const p=G.players[pr.owner];if(!split||!p)return;
  const hit=new Set([pr.fistHit]),spd=PDEF.efistshard.spd;
  for(const [yaw,pitch] of [[0,0],[-.26,0],[.26,0],[-.48,.12],[.48,.12],[-.13,-.2],[.13,.2]]){
    const b=a+yaw,q=clamp(pt+pitch,-1.55,1.55),flat=spd*Math.cos(q);
    shoot(p,'efistshard',{x:pr.x,y:pr.y,h:pr.h,vx:flat*Math.cos(b),vy:flat*Math.sin(b),vh:spd*Math.sin(q)/20,life:ERV.cbR/spd,
      dmg:ERV.cbShardDmg,hs:hit,pierce:1,noImpact:1,quiet:1});
  }
}

// ---------- Dash: Stand Rampage / Rock Boost Escape ----------
const EKICK={cd:5,back:950,up:6,dmg:20,range:520,hold:0.22,cdUp:8,launch:23,v0:7,boost:0.16,upR:60,upKnock:350};   // launch v2: column pushes with rising speed (ease-in) for `boost` s, then flies fast
SPELLS.ekickrock={hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');earthStoneHit(t);const o=G.players[pr.owner];knock(t,o?o.x:pr.x-pr.vx,o?o.y:pr.y-pr.vy,300);}};
function earthDash(p,inp,pr,dt,setCd){
  if(p.ramp){const R=p.ramp;R.t-=dt;
    p.dashX=Math.cos(p.ang);p.dashY=Math.sin(p.ang);p.dash=0.05;p.dashSp=ERV.rampSp;p.eRamp=p.id;p.shieldOn=false;
    for(const t of foesOf(p.team)){if(R.hit.has(t))continue;if(Math.hypot(t.x-p.x,t.y-p.y)>PR+(t.r||PR)+28||Math.abs(cH(t)-(p.z+1.1))>3)continue;
      R.hit.add(t);if(aoeHit(p,t,ERV.rampDmg,t=>{knock(t,p.x,p.y,ERV.rampKnock);}))emit({k:'efx',z:'erhit',x:Math.round(t.x),y:Math.round(t.y),h:cH(t)});}
    for(const w of G.eso||[])if(!w.dead&&w.team!==p.team&&w.k!=='dom'&&eSegD(p.x,p.y,w).d<w.r+PR+20)w.hp=0;   // พังสิ่งก่อสร้างศัตรู
    for(const w of G.walls||[])if(w.team!==p.team&&Math.hypot(w.x-p.x,w.y-p.y)<w.r+PR+20)w.hp=0;
    R.env=(R.env||0)-dt;if(R.env<=0){R.env=0.1;damageEnv(p.x+Math.cos(p.ang)*30,p.y+Math.sin(p.ang)*30,60,12*ERV.env,p.id,'rock',p.z+0.5);}   // วิ่งชนบ้าน/ของพังตามทาง
    if(pr.sp||R.t<=0||p.stun>0)earthRampEnd(p,p.stun>0);
    return true;}
  if(p.aug||p.wr||p.esurf)return false;
  // Shift v2 (user 2026-11-24): no Stand Rampage. In the air: tap Shift = conjure a rock, kick it forward (20 dmg) and
  // push yourself backward. On the ground: hold Shift = a rock column launches you high (reaches a Terra Isle).
  {const air=p.z>groundH(p.x,p.y,p.z)+0.3,K=EKICK;
    if(pr.sp&&air&&!(p.eKickCd>G.time)&&!(p.mudT>0)&&!(p.stun>0)){const a=p.ang,dx=Math.cos(a),dy=Math.sin(a);
      p.eKickCd=G.time+K.cd;p.vx=-dx*K.back;p.vy=-dy*K.back;p.vz=Math.max(p.vz||0,K.up);
      shoot(p,'ekr',{sp:'ekickrock',dmg:K.dmg,quiet:1,h:p.z+0.6,life:K.range/PDEF.ekr.spd});
      emit({k:'efx',z:'ekick',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(a*100)/100,id:p.id});emit({k:'sk',id:p.id,s:'ekick'});}
    if(!air&&inp.dh&&!(p.eLaunchCd>G.time)&&!(p.mudT>0)&&!(p.stun>0)){p.eLH=(p.eLH||0)+dt;
      if(p.eLH>=K.hold){p.eLH=0;p.eLaunchCd=G.time+K.cdUp;p.vz=K.v0*Math.sqrt(PLAY.gk);p.eLB=K.boost;p.jumpAir=true;p.z+=0.05;
        for(const t of foesIn(p.team,p.x,p.y,K.upR,p.z+3,p.z-1.5))knock(t,p.x,p.y,K.upKnock);
        emit({k:'efx',z:'elaunch',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id});}}
    else p.eLH=0;
    if(p.eLB>0){p.eLB=Math.max(0,p.eLB-dt);const k=1-p.eLB/K.boost;p.vz=(K.v0+(K.launch-K.v0)*k*k)*Math.sqrt(PLAY.gk);p.jumpAir=true;}
    const r=Math.max(0,(p.eKickCd||0)-G.time);p.cd.dodge=r;p.cdMax.dodge=K.cd;}
  return false;
  // (old Stand Rampage / Rock Boost below kept dormant)
  if(!pr.sp||p.cd.dodge>0||p.mudT>0||p.z>groundH(p.x,p.y,p.z)+0.3)return false;
  if(p.stdB>0){   // Rock Boost Escape: หินดันตัวพุ่งไปข้างหน้า ~400 + ศัตรูรอบจุดเริ่ม (120) กระเด็น ไม่มีดาเมจ
    let dx,dy;if(typeof inp.mx==='number'&&Math.hypot(inp.mx,inp.my)>0.1){dx=inp.mx;dy=inp.my;const l=Math.hypot(dx,dy);dx/=l;dy/=l;}else{dx=Math.cos(p.ang);dy=Math.sin(p.ang);}
    for(const t of foesIn(p.team,p.x,p.y,ERV.boostR,p.z+3,p.z-1.5))knock(t,p.x,p.y,ERV.boostKnock);
    p.dash=0.35;p.dashSp=ERV.boostDist/0.35;p.dashX=dx;p.dashY=dy;p.vz=7;p.shieldOn=false;setCd('dodge',ERV.boostCd*p.buffs.cdr);
    emit({k:'efx',z:'eboost',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(Math.atan2(dy,dx)*100)/100,id:p.id});return true;}
  p.ramp={t:ERV.rampT,hit:new Set()};p.shieldOn=false;emit({k:'efx',z:'erampon',x:p.x,y:p.y,h:p.z,id:p.id});return true;
}
function earthRampEnd(p,quiet){p.ramp=null;p.dash=0;p.dashSp=0;p.eRamp=null;p.cd.dodge=ERV.rampCd*p.buffs.cdr;p.cdMax.dodge=p.cd.dodge;
  if(quiet){emit({k:'efx',z:'erampoff',x:p.x,y:p.y,h:p.z,id:p.id});return;}
  emit({k:'efx',z:'eslam',x:Math.round(p.x),y:Math.round(p.y),h:p.z,r:ERV.slamR,id:p.id});damageEnv(p.x,p.y,ERV.slamR,30*ERV.env,p.id,'rock',p.z+0.3);
  for(const t of foesIn(p.team,p.x,p.y,ERV.slamR,p.z+3,p.z-1.5))aoeHit(p,t,ERV.slamDmg,t=>knock(t,p.x,p.y,ERV.slamKnock));}   // แดชจบ: ผลักนิดหน่อย ไม่สตัน (ผู้ใช้ 2026-11-18)

// ---------- สกิล 1: Stonebreaker ----------
function earthStoneAim(p,range=60,origin=2){
  const i=p.inp,dx=i?.ax-p.x,dy=i?.ay-p.y,dist=Math.hypot(dx,dy);
  const aimed=!p.bot&&dist>0.01&&Number.isFinite(i?.ah);
  const a=aimed?Math.atan2(dy,dx):p.ang,h0=p.z+origin;
  const pt=aimed?Math.atan2((i.ah-h0)*20,dist):0;
  const reach=pt<0?Math.min(range,Math.max(4,(h0-1.35)*20/-Math.sin(pt))):range;
  const d=reach*Math.cos(pt),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;
  return {x,y,h:h0+reach*Math.sin(pt)/20+terrT(p.x,p.y)-terrT(x,y),a,pt};
}
// Stonebreaker replaced by Stone Mark (user 2026-11-24) — same SPELL_LIST slot; STONEB stub keeps the old slab code parsing
const STONEB={v:{delay:0.45,knock:1800,wallDmg:20,wallStun:1,env:40}};
// ---------- สกิล 1: Stone Mark — ชาร์จไม้สั้น ๆ แล้วยิงเส้นสเปลหัก ๆ ถึงทันที (ไม่ใช่กระสุน) มาร์คศัตรูคนแรก ไม่มีดาเมจ
// ศัตรูที่โดนมาร์ค: หินทุกก้อนที่โดน (BA วงหิน / Stone Barrage / หินถีบ) เกาะตัว 1 ชั้น (ชั้นละ 4 วิ) • ครบ 5 = กลายเป็นหินทั้งตัว 1 วิ แล้วมาร์คหาย
// v2 (user 2026-12-07): Stone Spike Line — stomp one foot, a line of small sharp rock spikes runs forward along the ground
// (spd px/s, up to len) until it reaches the first enemy, then a big sharp spike erupts under them: dmg + stun. No mark any more
// (earthStoneHit / petrify below stay for old snapshots but nothing marks now). Stops at walls / big steps. No ragdoll (user).
const SMARK=defSpell(EARTH,{id:'stonemark',v:{wind:0.42,spd:1200,len:900,w:22,dmg:30,stun:0.5,post:0.3,step:1.6},
  vn:{wind:'ยกเท้า → กระทืบ (วิ)',spd:'เส้นหินวิ่ง (px/วิ)',len:'ระยะ',w:'กว้างเส้น (ชนคน)',dmg:'ดาเมจ',stun:'มึน (วิ)',post:'ค้างหลังกระทืบ (วิ)',step:'พื้นสูงขึ้นเกินนี้ (ม.) = ชนกำแพงหยุด'},
  role:'control',n:'Stone Mark',ic:'🪨',cd:8,d:'กระทืบเท้า แล้วหนามหินวิ่งไปตามพื้นข้างหน้า 45 ม. เจอศัตรูคนแรก = หนามหินใหญ่แทงขึ้น ดาเมจ 30 มึน 0.5 วิ',fx:'หนามหินเล็ก ๆ ขึ้นตามทาง • ชนกำแพงหยุด',
  cast(p,S){if(p.aug||p.ramp||p.wr||p.esm||p.esurf||p.esl)return false;const c=p.esm={at:G.time};
    emit({k:'efx',z:'esmc',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id});
    G.strikes.push({x:p.x,y:p.y,t:S.v.wind,fn(){if(p.esm!==c)return;p.esm=null;if(p.alive&&!p.downed)earthMarkFire(p);}});}});
function earthMarkFire(p){const V=SMARK.v,a=p.ang,c=Math.cos(a),s=Math.sin(a),x=p.x+c*14,y=p.y+s*14,h=groundH(x,y,p.z);
  p.esmK=((p.esmK|0)+1)%100;p.esl={x,y,a,d:0,h0:h,k:p.esmK};p.esmPost=G.time+V.post;
  emit({k:'efx',z:'esmgo',x:Math.round(x),y:Math.round(y),h:Math.round(h*10)/10,a:Math.round(a*1000)/1000,s:V.spd,l:V.len,n:p.esmK,id:p.id});}
// host: move the spike head along the ground in small steps; first foe near the head (on / near the floor) gets the big spike
function earthSpikeLineTick(p,dt){const L=p.esl;if(!L)return;const V=SMARK.v,c=Math.cos(L.a),s=Math.sin(L.a);let go=V.spd*dt;
  const end=(hx,hy,hh,hit)=>{p.esl=null;emit({k:'efx',z:'esmend',x:Math.round(hx),y:Math.round(hy),h:Math.round(hh*10)/10,hit:hit?1:0,n:L.k,id:p.id});};
  while(go>0){const st=Math.min(16,go);go-=st;const nd=L.d+st,hx=L.x+c*nd,hy=L.y+s*nd,hh=groundH(hx,hy,L.h0+2);
    if(hh-L.h0>V.step||hx<0||hy<0||hx>MW||hy>MH){end(L.x+c*L.d,L.y+s*L.d,L.h0,0);return;}   // wall / map edge
    L.d=nd;L.h0=hh;
    for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed)continue;if((t.z||0)-groundH(t.x,t.y,t.z)>3)continue;
      if(Math.hypot(t.x-hx,t.y-hy)<=(t.r||PR)+V.w){damage(t,V.dmg,p.id,'proj',false,{angle:L.a});addStun(t,V.stun);end(t.x,t.y,groundH(t.x,t.y,t.z),1);return;}}
    if(L.d>=V.len){end(hx,hy,hh,0);return;}}}
// a stone hit on a marked foe adds one layer; `need` layers inside `win` s = petrified (stun) and the mark is used up
function earthStoneHit(t){if(!(t.stMk>G.time)||!t.alive&&t.alive!==undefined)return;const V=SMARK.v;
  t.stnS=(t.stnS||[]).filter(x=>G.time-x<V.win);t.stnS.push(G.time);
  if(t.stnS.length>=V.need){t.stnS=[];t.stMk=0;addStun(t,V.stone);t.stoneT=G.time+Math.max(0.3,t.stun||V.stone);
    emit({k:'efx',z:'epetrify',x:Math.round(t.x),y:Math.round(t.y),h:cH(t)});}}
// snapshot: 0 none • 1+layers while marked • +10 while petrified
function earthStoneSnap(t){const m=t.stMk>G.time,s=t.stoneT>G.time;if(!m&&!s)return 0;return (m?1+(t.stnS||[]).filter(x=>G.time-x<(SMARK.v.win||4)).length:0)+(s?10:0);}

// ---------- สกิล 2: Mud Swamp ----------
// TDM rework (user 2026-12-04): crouch, slap the ground, mud spreads forward as a soft cone (no aim point) • no damage • 2026-12-07: 20 m long, slow 25%, Dash 40% shorter, no jump
const MUDS=defSpell(EARTH,{id:'mudswamp',v:{len:400,ang:0.3,warn:0.38,time:5,slow:0.75,dash:0.6},vn:{len:'สามเหลี่ยม • ยาว',ang:'สามเหลี่ยม • ครึ่งมุม (เรเดียน)',warn:'ก้มตบพื้น (วิ)',time:'อยู่นาน (วิ)',slow:'ศัตรู • ความเร็ว (เท่า)'},role:'control',n:'Mud Swamp',ic:'🟤',cd:12,d:'ตบพื้น คลื่นโคลนแผ่ไปข้างหน้า ยาว ~20 ม. ปลายกว้าง ~12 ม. อยู่ 5 วิ • ศัตรูในโคลน ช้าลง 25% กระโดดไม่ได้ Dash ได้แต่ระยะสั้นลง 40%',fx:'ศัตรูในโคลน: ช้าลง 40% ใช้ Dash/กระโดดไม่ได้ ขาจมโคลน • ไม่มีดาเมจ',
  cast(p,S){if(p.aug||p.ramp||p.esurf||p.wr)return false;const V=S.v,a=p.ang,x=p.x,y=p.y,mh=groundH(x,y,p.z);

    G.strikes.push({x,y,t:V.warn,fn(){emit({k:'efx',z:'emudcone',x:Math.round(x),y:Math.round(y),h:mh,a:Math.round(a*100)/100,r:V.len,n:V.ang,t:V.time,id:p.id});
      addZone({x,y,h:mh,r:V.len+PR,t:V.time,tick:0.15,owner:p.id,team:p.team,kind:'mudc',hit(t){if(!earthInCone(t,x,y,a,V.len,V.ang))return;addSlow(t,V.slow,0.3);t.mudD=Math.max(t.mudD||0,0.3);}});}});}});   // user 2026-12-07: Dash allowed but 40% shorter (mudD, js/09-dash2) • still no jump
// target inside the triangle (apex at the hands, straight-ish far edge • edge counts the body radius)
function earthInCone(t,x,y,a,len,ang){const dx=t.x-x,dy=t.y-y,c=Math.cos(a),s=Math.sin(a),u=dx*c+dy*s,w=-dx*s+dy*c,r=t.r||PR;
  if(u<-r||u>len+r)return false;return Math.abs(w)<=Math.max(0,u)*Math.tan(ang)+40+r;}

// ---------- สกิล 3: Tectonic Crush ----------
// กำแพงหินคู่ขนานหน้าตัวเรา (ยาว 300 ห่างกัน 240 HP 200) • กดซ้ำก่อนคูลดาวน์ครบ = Crush (ง้าง 0.5 วิ) • ไม่กดทัน = กำแพงอยู่ต่อเป็นที่กำบังจนพัง/ร่ายคู่ใหม่
// Tectonic Crush replaced by Stone Barrage (user 2026-11-24) — same SPELL_LIST slot; TECT stub keeps old crush code parsing
const TECT={v:{len:300,gap:240,hp:200,crush2:80,crush1:40,push:1.0,slide:0.06,knock1:900,envUp:20,envCrush:40}};
// ---------- สกิล 3: Stone Barrage — ปาหินทั้งวงหลังตัวออกไปรัว ๆ รวมเข้าจุดเล็ง (กระจายนิดเดียว) แล้ววงเติมเต็มเร็วในไม่กี่วิ
// user 2026-12-08: much more accurate (spread 0.09 → 0.03, sway 1.6 → 0.5, rocks aimed from each hand at the crosshair point), rocks faster/shorter like BA, launch + impact far stronger (view: erockbar / erockthrow b / erockboom b)
// v3 (user 2026-12-10): BA buff. Cast = ring full at once; for `t` s rocks never run out, the ring spins harder, and each BA click /
//  hold throws 3 rocks one by one, fast, a little spread (EROCK.bfan, every 1.2 s). Old volley code (earthBarrageTick) kept dormant.
const BARRAGE=defSpell(EARTH,{id:'stonebarrage',v:{t:6,refill:1.0,gap:0.06,spread:0.03,wob:0.5},
  vn:{t:'บัฟนาน (วิ)',refill:'หินเติมเต็มวงระหว่างบัฟ (วิ)'},
  role:'finisher',n:'Stone Barrage',ic:'🪨',cd:12,d:'บัฟ BA 6 วิ: กดแล้วหินเต็มวงทันที ระหว่างบัฟหินไม่หมด วงหินหมุนแรงขึ้น • คลิก/ค้าง = ปาหิน 3 ก้อนทีละก้อนรัวเร็ว กระจายนิดหน่อย (ก้อนละ 15) ทุก 1.2 วิ',
  cast(p,S){if(p.aug||p.ramp||p.ecb||p.wr||p.esurf||p.ebs)return false;p.erBar=null;p.erSeq=null;p.erRl=0;p.erRlAt=0;p.erRlEnd=0;p.erk=EROCK.max;p.ebuf=G.time+S.v.t;
    emit({k:'efx',z:'ebufon',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id});}});
function earthBarrageTick(p,dt){const B=p.erBar;if(!B)return;B.t-=dt;
  if(B.left>0&&B.t<=0){B.t=BARRAGE.v.gap;B.left--;p.erk=Math.max(0,(p.erk||0)-1);const V=BARRAGE.v;
    const pr=shoot(p,'erock',{sp:'erockb',hand:1,quiet:1,bar:1}),lh=B.left%2;   // alternate hands (CANIM.stonebarrage punches right/left in turn)
    if(pr){if(lh){const rx=-Math.sin(p.ang),ry=Math.cos(p.ang);pr.x-=rx*18;pr.y-=ry*18;}
      earthRockAim(p,pr,(Math.random()*2-1)*V.spread,(Math.random()-0.5)*1.0);pr.wob=V.wob*(0.6+0.8*Math.random());pr.wf=9+Math.random()*6;pr.wp=Math.random()*6.28;}
    emit({k:'efx',z:'erockthrow',x:Math.round(p.x),y:Math.round(p.y),h:p.z,n:Math.floor(p.erk),b:1,lh,a:Math.round(p.ang*100)/100,id:p.id});}
  if(B.left<=0){p.erBar=null;p.erkFast=G.time+BARRAGE.v.refill;}}
function earthCrush(p){const T=p.tec;p.crush=null;if(!T)return;
  const W=T.ids.map(id=>(G.eso||[]).find(q=>q.id===id&&!q.dead)).filter(Boolean);if(!W.length){emit({k:'efx',z:'ecrushno',x:p.x,y:p.y,h:p.z+2,id:p.id});return;}
  const V=TECT.v,c=Math.cos(T.a),s=Math.sin(T.a),bx=T.cx-c*V.len/2,by=T.cy-s*V.len/2;
  const inside=t=>{const dx=t.x-bx,dy=t.y-by,u=dx*c+dy*s,l=-dx*s+dy*c;return u>-(t.r||PR)&&u<V.len+(t.r||PR)&&Math.abs(l)<V.gap/2;};
  for(const t of foesOf(p.team)){if(!inside(t)||!aimLineH(p,p.z+1.1,t,4))continue;
    if(W.length>=2)aoeHit(p,t,V.crush2);
    else{const sd=W[0].side;aoeHit(p,t,V.crush1,t=>{t.vx+=s*sd*V.knock1;t.vy+=-c*sd*V.knock1;});}}
  damageEnv(T.cx,T.cy,170,V.envCrush*ERV.env,p.id,'rock',0.5);
  emit({k:'efx',z:'ecrush',x:Math.round(T.cx),y:Math.round(T.cy),h:p.z,a:Math.round(T.a*100)/100,n:W.length,s:W.length===1?W[0].side:0,id:p.id});
  for(const w of W)eKill(w,true);p.tec=null;}

// ---------- สกิล 4: Dust Burst ----------
// Dust Burst replaced by Terra Isle (user 2026-11-24) — same SPELL_LIST slot; DUSTB stub keeps the old dust code parsing
const DUSTB={v:{range:500,r:350,time:5,rWeak:200,timeWeak:3,delay:0.6,cloud:3}};
// (dormant since 2026-12-04, replaced by Rock Surf) Terra Isle — Stand ต่อยจุ่มลงพื้นตรงจุดเล็งแล้วยกเกาะหินลอยขึ้นมา (ลอยต่ำ กระโดดขึ้นได้)
// มีคนยืนบน = เกาะค่อย ๆ ลอยสูงขึ้น • ทุกคนยืนได้ • มี HP • อยู่ 12 วิ
const ISLE=({id:'terraisle',v:{range:600,r:72,h0:1.25,hMax:14,acc:34,vMax:15,sink:4,sinkWait:0.6,hp:150,life:12,punch:0.15,lift:0.5,env:20},
  vn:{range:'ระยะเล็ง',r:'เกาะ • รัศมี',h0:'เกาะ • ลอยตอนเกิด (ม.)',hMax:'เกาะ • สูงสุด (ม.)',sink:'ไม่มีคนยืน • ลงช้า ๆ (ม./วิ)',sinkWait:'ไม่มีคนยืน • รอก่อนลง (วิ)',acc:'มีคนยืน • เร่ง/เบรก (ม./วิ²)',vMax:'มีคนยืน • ความเร็วสูงสุด (ม./วิ)',hp:'เกาะ • HP',life:'อยู่นาน (วิ)'},
  role:'utility',n:'Terra Isle',ic:'🏝',cd:14,d:'ชี้จุด: พื้นแตกสั่นแป๊บนึงแล้วเกาะหินลอยขึ้นมาเอง (ลอยต่ำ กระโดดขึ้นได้) • มีคนยืนบนเกาะ = ค่อย ๆ ลอยสูงขึ้น (สูงสุด ~14 ม.) ไม่มีคนยืน = ค่อย ๆ ลงกลับ • ทุกคนยืนได้ บังกระสุนด้านล่าง • HP 150 อยู่ 12 วิ',
  cast(p,S){if(p.aug||p.ramp||p.ecb||p.wr)return false;const V=S.v,o=aimPoint(p,V.range),x=o.x,y=o.y,seed=(Math.random()*1e6)|0,team=p.team,id=p.id,bz=surfH(p,x,y);
    if(p.isle){const old=(G.eso||[]).find(q=>q.id===p.isle);if(old)eKill(old);}
    emit({k:'efx',z:'eislecall',x:Math.round(x),y:Math.round(y),h:bz,a:Math.round(Math.atan2(y-p.y,x-p.x)*100)/100,n:seed,id});
    G.strikes.push({x,y,t:V.lift,fn(){const w=eAdd({k:'isle',x1:x-0.01,y1:y,x2:x+0.01,y2:y,r:V.r,hgt:bz+0.2,h:bz+0.2,bz,hp:V.hp,maxHp:V.hp,team,owner:id,life:V.life,seed,born:G.time});
      const o2=G.players[id];if(o2)o2.isle=w.id;damageEnv(x,y,V.r+20,V.env*ERV.env,id,'rock',0.5);
      emit({k:'efx',z:'eisleup',x:Math.round(x),y:Math.round(y),h:bz,id});}});}});
// ---------- สกิล 4: Rock Surf (TDM rework, user 2026-12-04) — replaces Terra Isle in the same slot ----------
// A stone slab pops under the feet, we ride it like a surfboard and charge where we aim (free 3D steering, up/down too).
// Hits the first enemy: damage + medium ragdoll, slab breaks, we hop off. Wall / time out = slab breaks.
const ESURF=defSpell(EARTH,{id:'rocksurf',v:{throwSpd:1100,throwRange:650,throwDmg:30,flipUp:6.5,flipBack:380,up:0.25,t:4,spd:300,turn:6,pitch:0.7,hMax:8,dmg:30,hitR:26,rag:{time:1,up:1.5,push:350},hop:7,env:20},
  vn:{throwSpd:'กดซ้ำ • หินพุ่ง ความเร็ว',throwRange:'กดซ้ำ • หินพุ่ง ระยะ',throwDmg:'กดซ้ำ • หินพุ่ง ดาเมจ',flipUp:'กดซ้ำ • ตีลังกา แรงขึ้น',flipBack:'กดซ้ำ • ตีลังกา แรงถอย',up:'แผ่นหินโผล่ (วิ)',t:'ขี่นาน (วิ)',spd:'ความเร็ว',turn:'เลี้ยวไว',pitch:'เงย/ก้มสุด (เรเดียน)',hMax:'สูงสุดจากพื้น (ม.)',dmg:'ชน • ดาเมจ',hitR:'ชน • ระยะ',hop:'กระโดดลงหลังชน'},
  role:'mobility',n:'Rock Surf',ic:'🏄',cd:12,d:'แผ่นหินโผล่ใต้เท้า ขี่แบบโต้คลื่นพุ่งไปทางที่เล็ง 1 วิ (~15 ม.) เลี้ยวได้อิสระ ขึ้นลงได้ • ชนศัตรูคนแรก = 30 ดาเมจ ตัวปลิว 1 วิ แผ่นหินแตก เรากระโดดลง • กดซ้ำระหว่างขี่ = เตะหินพุ่งออกไป (30 ดาเมจ ตัวปลิว) แล้วเราตีลังกาหลังลงมา',fx:'Ragdoll: 1 วิ • ลอย 1.5 ม. • ผลัก 350 (ทั้งชนและหินพุ่ง) • ชนกำแพง/หมดเวลา = แผ่นหินแตก • โดนสตันระหว่างขี่ = ตกลง',
  toggle(p){if(!p.esurf||p.esurf.ph!==1)return false;earthSurfThrow(p);return true;},   // press again while riding = launch the rock, backflip off
  cast(p,S){if(p.aug||p.ramp||p.ecb||p.wr||p.esurf||p.rgT>0)return false;const d=earthSurfDir(p);
    p.esurf={ph:0,t:ESURF.v.up,dx:d.x,dy:d.y,dz:d.z,hit:false};p.shieldOn=false;p.rmpAim=null;
    if(p.d2on){dash2End(p);p.d2f=0;}   // a Dash still running kept easing the surf speed down (js/09-dash2 dash2Sp) → wall check broke the slab after 0.33 s (user 2026-12-07: 'sometimes it vanishes')
    emit({k:'efx',z:'esurfon',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(p.ang*100)/100,id:p.id});}});
// aim direction in 3D (unit vector, z = up) • bots: flat toward where they face
function earthSurfDir(p){const i=p.inp||{},V=ESURF.v,dx=(i.ax??p.x)-p.x,dy=(i.ay??p.y)-p.y,dist=Math.hypot(dx,dy);
  const a=!p.bot&&dist>0.01?Math.atan2(dy,dx):p.ang,pt=!p.bot&&dist>0.01&&Number.isFinite(i.ah)?clamp(Math.atan2((i.ah-(p.z+1.2))*20,dist),-V.pitch,V.pitch):0;
  return {x:Math.cos(a)*Math.cos(pt),y:Math.sin(a)*Math.cos(pt),z:Math.sin(pt)};}
// every tick (from earthTick, after gravity, before the move): steer, move vertically, hit test
function earthSurfTick(p,dt){const S=p.esurf,V=ESURF.v;if(!S)return;
  if(!p.alive||p.downed||p.stun>0||p.rgT>0||p.frz>0){earthSurfEnd(p,0);return;}
  S.t-=dt;p.vz=0;p.shieldOn=false;
  const gz=groundH(p.x,p.y,p.z);
  if(S.ph===0){p.dash=0.05;p.dashSp=1e-6;p.dashX=S.dx;p.dashY=S.dy;p.z=Math.max(p.z,gz)+0.6*dt/V.up;if(S.t<=0){S.ph=1;S.t=V.t;S.lx=p.x;S.ly=p.y;}return;}
  // blocked by a wall last tick = slab breaks
  if(S.lx!==undefined&&S.t<V.t-0.08){const want=V.spd*Math.hypot(S.dx,S.dy)*dt;if(want>2&&Math.hypot(p.x-S.lx,p.y-S.ly)<want*0.3){earthSurfEnd(p,2);return;}}
  const d=earthSurfDir(p),k=1-Math.exp(-V.turn*dt);let nx=S.dx+(d.x-S.dx)*k,ny=S.dy+(d.y-S.dy)*k,nz=S.dz+(d.z-S.dz)*k;const L=Math.hypot(nx,ny,nz)||1;S.dx=nx/L;S.dy=ny/L;S.dz=nz/L;
  p.ang=Math.atan2(S.dy,S.dx);
  const hz=Math.hypot(S.dx,S.dy);p.dash=0.05;p.dashSp=V.spd*hz;p.dashX=hz>1e-3?S.dx/hz:0;p.dashY=hz>1e-3?S.dy/hz:0;
  p.z=clamp(p.z+S.dz*V.spd/20*dt,gz,gz+V.hMax);if(p.z<=gz+0.01&&S.dz<0)S.dz*=0.5;
  S.lx=p.x;S.ly=p.y;
  // first enemy in front
  for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed)continue;if(Math.hypot(t.x-p.x,t.y-p.y)>PR+(t.r||PR)+V.hitR)continue;if(Math.abs(cH(t)-(p.z+1.1))>1.8)continue;
    S.hit=true;aoeHit(p,t,V.dmg,t=>launch(t,p.x,p.y,V.rag,p.id));damageEnv(t.x,t.y,60,V.env*ERV.env,p.id,'rock',p.z+0.5);
    emit({k:'efx',z:'esurfhit',x:Math.round(t.x),y:Math.round(t.y),h:cH(t),id:p.id});earthSurfEnd(p,1);return;}
  if(S.t<=0)earthSurfEnd(p,0);}
SPELLS.esurfrock={hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');earthStoneHit(t);launch(t,pr.x-pr.vx*0.05,pr.y-pr.vy*0.05,ESURF.v.rag,pr.owner);emit({k:'efx',z:'esurfhit',x:Math.round(t.x),y:Math.round(t.y),h:cH(t),id:pr.owner});}};
function earthSurfThrow(p){const S=p.esurf,V=ESURF.v,pr=shoot(p,'esrock',{sp:'esurfrock',dmg:V.throwDmg,quiet:1,life:V.throwRange/V.throwSpd,noImpact:1});
  if(pr){const d=earthSurfDir(p),hz=Math.hypot(d.x,d.y)||1,i=p.inp||{};pr.x=p.x;pr.y=p.y;pr.h=p.z+0.7;pr.vx=d.x/hz*V.throwSpd;pr.vy=d.y/hz*V.throwSpd;
    const dd=Math.hypot((i.ax??p.x)-p.x,(i.ay??p.y)-p.y);pr.vh=!p.bot&&dd>60&&Number.isFinite(i.ah)?clamp((i.ah-pr.h)/(dd/V.throwSpd),-V.throwSpd/40,V.throwSpd/40):0;}   // flies to the crosshair point now (same rule as normal shots), not along the ride
  const fx=S.dx,fy=S.dy;earthSurfEnd(p,3);p.vz=V.flipUp*Math.sqrt(PLAY.gk);p.vx=-fx*V.flipBack;p.vy=-fy*V.flipBack;p.jumpAir=true;
  const h=Math.max(0,p.z-groundH(p.x,p.y,p.z)),U=V.flipUp*Math.sqrt(PLAY.gk),gk=PLAY.gk;p.eFlip=G.time;p.eFlipDur=U/(31*gk)+Math.sqrt(2*(U*U/(62*gk)+h)/(19.5*gk));}   // flip lasts the whole air time (jump gravity: 31 up, 19.5 down, js/11)
// backflip ends when we touch the ground → short landing crouch (visual only)
function earthFlipTick(p){if(!p.eFlip)return;const el=G.time-p.eFlip,air=p.z>groundH(p.x,p.y,p.z)+0.05;
  if((!air&&el>0.2)||el>2.5||!p.alive){p.eFlip=0;p.eLand=G.time+0.45;emit({k:'efx',z:'eflipland',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id});}}
// why: 0 time / cancel • 1 hit someone (hop off) • 2 hit a wall • 3 launched the rock (backflip)
function earthSurfEnd(p,why){if(!p.esurf)return;p.esurf=null;p.esurfWhy=why;p.dash=0;p.dashSp=0;
  if(why===1){p.vz=ESURF.v.hop*Math.sqrt(PLAY.gk);p.vx=-Math.cos(p.ang)*120;p.vy=-Math.sin(p.ang)*120;p.jumpAir=true;}
  emit({k:'efx',z:'esurfoff',x:Math.round(p.x),y:Math.round(p.y),h:p.z,a:Math.round(p.ang*100)/100,n:why,id:p.id});}
// isle tick: grow out of the ground to h0, then rise while anyone stands on top; top = walkable (groundH), body = solid
function earthIsleTick(dt){if(!G.eso)return;const V=ISLE.v;
  for(const w of G.eso){if(w.k!=='isle'||w.dead)continue;const age=G.time-w.born;
    const bz=w.bz||0;if(age<0.35){w.h=bz+V.h0*Math.min(1,age/0.3);}
    else{let on=false;for(const t of plist().concat(G.en)){if(t.dead||t.alive===false)continue;const z=t.isE?(t.h||0):(t.z||0);
        if((t.x-w.x1)**2+(t.y-w.y1)**2<w.r*w.r&&Math.abs(z-w.h)<0.2){on=true;break;}}
      // smooth: accelerates from rest, cruises, then brakes into the top (user 2026-11-24) • nobody on = drifts to a stop
      const room=bz+V.hMax-w.h,vBrake=Math.sqrt(2*V.acc*Math.max(0,room));w.v=w.v||0;
      w.v=on&&room>0.01?Math.min(w.v+V.acc*dt,V.vMax,vBrake):Math.max(0,w.v-V.acc*1.5*dt);w.h=Math.min(bz+V.hMax,w.h+w.v*dt);
      // nobody on (user 2026-12-10): after a moment it sinks back to its low start height, so people below can jump on again
      w.off=on?0:(w.off||0)+dt;if(w.off>V.sinkWait&&w.v<=0&&w.h>bz+V.h0)w.h=Math.max(bz+V.h0,w.h-V.sink*Math.min(1,(w.off-V.sinkWait)/0.5)*dt);}
    w.hgt=w.h;}}

// ---------- สกิล 5: Terra Auger ----------
// กดค้างชาร์จ: แตะ = ระดับ 1 • 2 วิ = 2 • 4.5 วิ = 3 • ปล่อยแล้วสว่านพุ่งลงจุดเล็ง (600) • คูลดาวน์เริ่มตอนปล่อย
// Terra Auger replaced by Rampart (user 2026-11-23) — same SPELL_LIST slot; old auger code kept dormant (AUGER stub)
const AUGER={cd:14,v:{range:600,t2:2,t3:4.5,d1:20,d2:50,d3:120,r1:80,r2:110,r3:150,slow:0.15,cdCancel:7}};
// ---------- สกิล 5: Rampart (ผู้ใช้ 2026-11-23 v2) — เลือกจุด (โฮโลแกรม) แล้วคลิกวาง: Stand ใหญ่โผล่ยื้อยกพื้น ~1 วิ
// แล้วดึงกำแพงหินก้อนกลมเรียงต่อกันขึ้นมาทีเดียว (กว้าง ~10 ม. สูง ~4 ม.) บังกระสุน • ไม่มีดันแล้ว
const RAMPART=defSpell(EARTH,{id:'rampart',v:{range:520,len:200,r:18,hgt:5.6,hp:150,life:6,lift:0.75,env:30},
  vn:{range:'เลือกจุด • ไกลสุด',len:'กำแพง • กว้าง',hp:'กำแพง • HP',life:'กำแพง • อยู่นาน (วิ)',lift:'หน่วงก่อนกำแพงขึ้น (วิ)'},
  role:'control',n:'Rampart',ic:'🧱',cd:15,d:'เลือกจุดวางกำแพง (เห็นโฮโลแกรม) คลิกซ้าย = วาง • คลิกขวา/กดซ้ำ = ยกเลิก • พื้นสั่นแป๊บนึงแล้วกำแพงหินยาว ~10 ม. บาง ดันขึ้นเอง สูง ~5.5 ม. ขึ้นมา บังกระสุน (HP 150, 6 วิ)',
  cast(p,S,i){if(p.aug||p.ramp||p.ecb||p.wr||p.esurf)return false;if(p.rmpAim){p.rmpAim=null;return false;}
    p.rmpAim={k:SLOTK[i],t:G.time,armed:!p.inp?.fire,s0:!!p.inp?.sh,seed:(Math.random()*1e6)|0};earthRampAimUpd(p);return false;}});
function earthRampAimUpd(p){const A=p.rmpAim,o=aimPoint(p,RAMPART.v.range);let x=o.x,y=o.y;const d=Math.hypot(x-p.x,y-p.y);
  if(d<80){x=p.x+Math.cos(p.ang)*80;y=p.y+Math.sin(p.ang)*80;}A.x=x;A.y=y;A.a=p.ang;A.bz=surfH(p,x,y);}
function earthRampAimTick(p,dt){const A=p.rmpAim;if(!A)return false;const inp=p.inp||{};
  if(!p.alive||p.downed||p.stun>0||G.time-A.t>10||(inp.sh&&!A.s0)){p.rmpAim=null;return true;}
  A.s0=!!inp.sh;earthRampAimUpd(p);
  if(!A.armed){if(!inp.fire)A.armed=true;return true;}
  if(inp.fire){earthRampPlace(p,A);p.rmpAim=null;p.rmpNoFire=1;}
  return true;}
function earthRampPlace(p,A){const V=RAMPART.v,c=Math.cos(A.a),s=Math.sin(A.a),hx=-s*V.len/2,hy=c*V.len/2,x=A.x,y=A.y,seed=A.seed,team=p.team,id=p.id;
  p.cd[A.k]=RAMPART.cd*p.buffs.cdr;p.cdMax[A.k]=p.cd[A.k];
  const bz=A.bz!=null?A.bz:surfH(p,x,y);emit({k:'sk',id,s:'rampart'});emit({k:'efx',z:'erampcall',x:Math.round(x),y:Math.round(y),h:bz,a:Math.round(A.a*100)/100,n:seed,id});
  G.strikes.push({x,y,t:V.lift,fn(){
    const w=eAdd({k:'ramp',x1:x-hx,y1:y-hy,x2:x+hx,y2:y+hy,r:V.r,hgt:bz+V.hgt,bz,hp:V.hp,maxHp:V.hp,team,owner:id,life:V.life,seed});
    for(const t of plist().concat(G.en)){if(t.dead||t.alive===false)continue;const q=eSegD(t.x,t.y,w);if(q.d>=w.r+(t.r||PR)+4||Math.abs((t.isE?(t.h||0):(t.z||0))-bz)>2)continue;   // standing on the line = pushed off to the nearer side
      const sd=Math.sign((t.x-x)*c+(t.y-y)*s)||1,f=isBig(t)?150:650;t.vx=(t.vx||0)+c*sd*f;t.vy=(t.vy||0)+s*sd*f;}
    damageEnv(x,y,160,V.env*ERV.env,id,'rock',bz+0.5);
    emit({k:'efx',z:'erampup',x:Math.round(x),y:Math.round(y),h:bz,a:Math.round(A.a*100)/100,id});}});}
// (dormant Terra Auger helpers)
// จุดลงของสว่าน: ตามเป้าเมาส์เสมอ • เล็งเหนือขอบฟ้า (ไม่โดนพื้น) = ไกลสุด 600 ตามทิศที่หัน (ไม่ดูดเข้าศัตรูใกล้ ๆ)
// เล็งอิสระ 3 มิติ (ผู้ใช้ 2026-10-27): ตามเส้นเป้ากลางจอจากสว่านเหนือหัว ชนพื้น/บ้าน/สุดระยะ (กลางอากาศ) • บอท = จุดเล็งบนพื้นแบบเดิม
function eAugAim(p,range){const r=aimRay3(p,p.z+3,range);if(r)return Object.assign(r,{hit:r.hit==='bld'||r.hit==='air'||r.hit==='edge'});return aimClip(p.x,p.y,p.z+3,aimPoint(p,range),0);}
function earthAugFire(p){const A=p.aug,V=AUGER.v;p.aug=null;const tier=A.t>=V.t3?3:A.t>=V.t2?2:1,o=eAugAim(p,V.range),oh=Math.round(o.h*10)/10,dm=[V.d1,V.d2,V.d3][tier-1],r=[V.r1,V.r2,V.r3][tier-1];
  p.cd[A.k]=AUGER.cd*p.buffs.cdr;p.cdMax[A.k]=p.cd[A.k];
  emit({k:'efx',z:'eaugfire',x:Math.round(o.x),y:Math.round(o.y),h:oh,x2:Math.round(p.x),y2:Math.round(p.y),n:tier,r,id:p.id});
  G.strikes.push({x:o.x,y:o.y,t:0.35,fn(){
    for(const t of foesIn(p.team,o.x,o.y,r,o.h+5,o.h-2))if((t.isE?(t.h||0):(t.z||0))>o.h-5)aoeHit(p,t,dm);
    damageEnv(o.x,o.y,r,dm*ERV.env,p.id,'rock',o.hit?o.h:0.5);
    if(tier===3&&!o.hit)earthMound(p,o.x,o.y,false);
    emit({k:'efx',z:'eaugboom',x:Math.round(o.x),y:Math.round(o.y),h:oh,n:tier,r});}});}

// เนินดินระดับ 3 (ผู้ใช้ 2026-10-21: เล็กลงครึ่งนึง เดินผ่านได้เหมือนเนินเล็ก ๆ): โดมรัศมี 37 สูง 1.2 • ไม่ใช่ของแข็ง ไม่บังกระสุน เดินขึ้นไปยืนได้ (groundH)
// ของท่าปกติมีได้ทีละอัน • ของอัลติ (u) เล็กกว่า (รัศมี 28 สูง 0.9) ไม่ลบกันเอง หายเองใน 15 วิ ⚠ การตีความ
function earthMound(p,x,y,ult){if(!ult)for(const w of G.eso||[])if(w.k==='mound'&&w.owner===p.id&&!w.u)eKill(w);
  eAdd({k:'mound',x1:x-0.01,y1:y,x2:x+0.01,y2:y,r:ult?28:37,hgt:ult?0.9:1.2,team:p.team,owner:p.id,u:ult?1:0,life:ult?15:undefined});}

// ---------- อัลติ: Wrath — ชาร์จบนพื้น หินดันผู้เล่นขึ้นฟ้า Stand ปาเสาลงจุดเล็ง ----------
const WRATH_READY_T=.24;
const WRATH_THROW_SWING_T=.16;
const WRATH_DRAW_T=1.6;
const WRATH_HEAD=5;   // pillar height above the caster (m)
const WRATH=defSpell(EARTH,{id:'wrath',v:{charge:.65,lift:.58,aimT:5,height:12,side:240,wind:WRATH_DRAW_T+WRATH_THROW_SWING_T,drop:.14,settle:.30,range:700,maxRange:900,r:400,hit:100,knock:900,pilHp:300,mud:8,mudSlow:0.5,every:2,spk:30,warn:0.5,sr:55,env:50},vn:{charge:'ชาร์จบนพื้น (วิ)',lift:'หินดันขึ้น (วิ)',aimT:'เวลาเลือกจุด (วิ)',height:'ความสูงจากจุดเริ่ม',side:'ขยับด้านข้าง • ความเร็ว',wind:'ง้าง (วิ)',drop:'เสาบิน (วิ)',settle:'คืนท่า (วิ)',range:'ระยะปาเสา (บอท)',maxRange:'ระยะปาเสาไกลสุด',r:'รัศมีบึงโคลน/แรงกระแทก',hit:'แรงกระแทก • ดาเมจ',knock:'แรงกระแทก • กระเด็น',pilHp:'เสา • HP',mud:'บึงโคลน • นาน (วิ)',mudSlow:'บึงโคลน • ความเร็วศัตรู (เท่า)',every:'หินแหลม • ทุก (วิ)',spk:'หินแหลม • ดาเมจ',warn:'หินแหลม • เตือน (วิ)',sr:'หินแหลม • รัศมี',env:'เสาตก • พังบ้าน/ของ (×ตัวคูณ)'},role:'ult',ult:true,n:'Wrath',ic:'🗿',cd:0,d:'ชาร์จบนพื้น แล้วหินดันขึ้นฟ้า • เสาหินเกิดเหนือตัว เล็งพื้นแล้วคลิก = เหวี่ยงไม้ปาเสาลงจุดที่เลือก • เสาปักพื้น (HP 300) กระแทก 100 ดาเมจในรัศมี 400 แล้วเกิดบึงโคลน 8 วิ พร้อมหนามตามศัตรู',fx:'แรงกระแทก 100 + กระเด็น • บึงโคลนทำให้ศัตรูช้า 50% และใช้ Dash ไม่ได้ • หนามมีวงเตือน 0.5 วิ',
  cast(p){if(p.fly||p.z>groundH(p.x,p.y,p.z)+.10)return false;
    if(p.aug)p.aug=null;if(p.ramp)earthRampEnd(p,true);p.crush=null;p.ecb=null;p.epn=null;p.esb=null;p.eHold=0;
    if(p.stdB>0){p.stdB=0;p.ehp=ERV.sh;emit({k:'efx',z:'estdon',x:p.x,y:p.y,h:p.z,id:p.id});}
    p.wr={ph:'charge',t:0,baseZ:p.z,a0:p.ang,target:earthWrathAim(p)};p.eFirePrv=!!p.inp?.fire;p.shieldOn=false;p.dash=0;
    emit({k:'efx',z:'ewrath',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id});}});
function earthWrathAim(p){return aimPoint(p,p.bot?E_WRS.range:E_WRS.maxRange,false);}
function earthWrathFlightAngles(x,y,ox,oy,oh,yaw){
  // Wrath v3 (user 2026-11-24, no Stand): the pillar forms WRATH_HEAD m above the caster's head and flies from there
  const dx=x-ox,dy=y-oy;
  const dh=oh+WRATH_HEAD+terrT(ox,oy)-terrT(x,y);
  return [Math.atan2(dy,dx),Math.atan2(-dh*20,Math.hypot(dx,dy))];
}
function earthPillarThrow(p){const W=p.wr;if(!W||W.ph!=='aim')return;
  W.target=earthWrathAim(p);
  W.ph='throw';W.t=0;W.ox=p.x;W.oy=p.y;W.oh=p.z;
  W.a=Math.atan2(W.target.y-p.y,W.target.x-p.x);
  emit({k:'efx',z:'epilthrow',x:p.x,y:p.y,h:p.z,x2:W.target.x,y2:W.target.y,id:p.id});
}
function earthPillarImpact(p,W){
    const {x,y}=W.target,a=W.a,wh=groundH(x,y,W.oh);W.wh=wh;
    for(const t of foesIn(p.team,x,y,E_WRS.r,wh+30,wh-1.5))aoeHit(p,t,E_WRS.hit,t=>knock(t,x,y,E_WRS.knock));damageEnv(x,y,90,E_WRS.env*ERV.env,p.id,'rock',0.6);   // แรงกระแทกทั้งบึง (aoeHit = โล่กันได้)
    const flight=earthWrathFlightAngles(x,y,W.ox,W.oy,W.oh,a);
    eAdd({k:'pil',x1:x,y1:y,x2:x+Math.cos(a)*0.5,y2:y+Math.sin(a)*0.5,r:35,hgt:wh+9,bz:wh,hp:E_WRS.pilHp,maxHp:E_WRS.pilHp,team:p.team,owner:p.id,flight,life:12});
    addZone({x,y,h:wh,r:E_WRS.r,t:E_WRS.mud,tick:0.15,owner:p.id,team:p.team,kind:'mud',hit(t){addSlow(t,E_WRS.mudSlow,0.3);t.mudT=Math.max(t.mudT||0,0.3);}});
    (G.espk||(G.espk=[])).push({x,y,h:wh,t:E_WRS.mud,nx:E_WRS.every,owner:p.id,team:p.team});
    emit({k:'efx',z:'epilland',x:Math.round(x),y:Math.round(y),h:wh,a:Math.round(a*100)/100});}
function earthWrathTick(p,dt){const W=p.wr;W.t+=dt;
  if(W.ph==='charge'){
    if(W.t>=E_WRS.charge){
      W.ph='lift';W.t=0;W.baseZ=p.z;W.a0=p.ang;p.vz=0;
      emit({k:'efx',z:'ewlift',x:p.x,y:p.y,h:p.z,id:p.id});
    }
    return;
  }
  if(W.ph==='lift'){
    const k=Math.min(1,W.t/E_WRS.lift);
    p.z=W.baseZ+E_WRS.height*k*k*(3-2*k);p.vz=0;
    if(k>=1){W.ph='aim';W.t=0;W.target=earthWrathAim(p);}
    return;
  }
  if(W.ph==='aim'){
    if(W.sx===undefined){W.sx=p.x;W.sy=p.y;}{const dx=p.x-W.sx,dy=p.y-W.sy,d=Math.hypot(dx,dy),R=140;if(d>R){p.x=W.sx+dx/d*R;p.y=W.sy+dy/d*R;}}   // ลอยขยับได้ในวง 140
    W.target=earthWrathAim(p);
    if(W.t>=WRATH_READY_T+E_WRS.aimT){p.ult=100;earthWrathEnd(p);}
    return;
  }
  const impact=E_WRS.wind+E_WRS.drop;
  if(!W.hit&&W.t>=impact){W.hit=true;earthPillarImpact(p,W);}
  if(W.t>=impact+E_WRS.settle)earthWrathEnd(p);
}
function earthWrathEnd(p){const W=p.wr;p.wr=null;if(!W)return;
  emit({k:'efx',z:'ewend',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id});}

// หินแหลมในบึง Wrath: ทุก 2 วิ พุ่งขึ้นใต้ศัตรูทุกคนในบึง (เตือนวงที่พื้น 0.5 วิ หลบได้) + จุดสุ่มอีก 3 จุด • โดน = 30 (โล่กันได้) + เด้งขึ้นนิดหน่อย
const E_WRS=WRATH.v;
function earthSpikeTick(S,dt){S.t-=dt;S.nx-=dt;if(S.nx>0)return;S.nx=E_WRS.every;const o=G.players[S.owner];if(!o)return;
  const pts=foesIn(S.team,S.x,S.y,E_WRS.r,(S.h||0)+30,(S.h||0)-1.5).map(t=>({x:t.x+(Math.random()-0.5)*20,y:t.y+(Math.random()-0.5)*20}));
  for(let i=0;i<3;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*E_WRS.r*0.9;pts.push({x:S.x+Math.cos(a)*d,y:S.y+Math.sin(a)*d});}
  for(const q of pts){const x=clamp(q.x,40,MW-40),y=clamp(q.y,40,MH-40);emit({k:'efx',z:'espkw',x:Math.round(x),y:Math.round(y),h:S.h||0});
    G.strikes.push({x,y,t:E_WRS.warn,fn(){for(const t of foesIn(S.team,x,y,E_WRS.sr,(S.h||0)+30,(S.h||0)-1.5))aoeHit(o,t,E_WRS.spk,t=>{t.vz=Math.max(t.vz||0,6);});emit({k:'efx',z:'espk',x:Math.round(x),y:Math.round(y),h:S.h||0});}});}}

// ---------- ทั้งสนาม: สิ่งก่อสร้างพัง / ฝุ่นหมดเวลา / Stonebreaker ชนกำแพง ----------
function updateEarth(dt){
  if(G.espk){for(const S of G.espk)earthSpikeTick(S,dt);G.espk=G.espk.filter(S=>S.t>0);}
  earthIsleTick(dt);
  if(G.eso){for(const w of G.eso)if(!w.dead&&(w.hp<=0||w.life!==undefined&&(w.life-=dt)<=0))eKill(w,w.k==='mound');G.eso=G.eso.filter(w=>!w.dead);}
  if(G.edust){for(const d of G.edust){d.t-=dt;   // ผู้ใช้ 2026-11-18: เมฆอยู่ 3 วิแล้วระเบิดหาย • ศัตรูที่อยู่ข้างในตอนระเบิดยังโดนบังตาจนครบเวลาเดิม คนเดินเข้าทีหลังไม่โดน
      if(!d.boom&&d.max-d.t>=DUSTB.v.cloud){d.boom=1;d.ids=plist().filter(t=>t.alive&&!t.downed&&t.team!==d.team&&Math.hypot(t.x-d.x,t.y-d.y)<d.r).map(t=>t.id);emit({k:'efx',z:'edustboom',x:Math.round(d.x),y:Math.round(d.y),h:0,r:d.r});}}
    G.edust=G.edust.filter(d=>d.t>0);}
  for(const t of foesOf(-99)){if(t.mudT>0)t.mudT-=dt;if(t.mudD>0)t.mudD-=dt;
    if(t.sbk>0){t.sbk-=dt;if((t.solN|0)>(t.sbkN|0)&&Math.hypot(t.vx||0,t.vy||0)>120){t.sbk=0;const o=G.players[t.sbkSrc];
      const angle=Math.atan2(t.vy,t.vx);t.vx=t.vy=0;
      if(o){o.baHit=0;damage(t,STONEB.v.wallDmg,o.id,'proj',false,{angle});}addStun(t,STONEB.v.wallStun);emit({k:'efx',z:'esbwall',x:Math.round(t.x),y:Math.round(t.y),h:cH(t)});}}}
}
// สำหรับ snapshot
// Wrath: ea[3] = 1 เลือกจุด, 2 ปาเสา, 3 ชาร์จ, 4 ดันขึ้น; ea[13] เวลาและพิกัดสำหรับท่า Stand
function earthSnapP(p){if(!eOn(p))return undefined;const W=p.wr;
  const ea=[p.stdB>0?Math.ceil(p.stdB):0,p.ramp?1:0,p.aug?Math.round(p.aug.t*10)/10+0.01:0,W?{aim:1,throw:2,charge:3,lift:4}[W.ph]:0,p.esurf?p.esurf.ph+1:p.eFlip?3:p.eLand>G.time?4:0,W?.ph==='aim'?clamp(E_WRS.aimT+WRATH_READY_T-W.t,0,E_WRS.aimT):0,p.esurf?Math.round(Math.asin(clamp(p.esurf.dz,-1,1))*100)/100:p.eFlip?Math.round(p.eFlipDur*100)/100:0,Math.round(p.ehp||0),p.tec&&p.tec.ok?1:0,p.ecb?Math.round(p.ecb.t*10)/10+0.01:0,p.ecbCd>0?Math.ceil(p.ecbCd):0];
  const fist=p.ecb||p.epn;
  if((p.esb||fist)&&p.alive&&!p.downed&&eStand(p)){
    ea.push(null);
  }
  if(ea.length>11&&p.esb){
    const {x,y,h,a,pt}=earthStoneAim(p);
    ea[11]=[x,y,h,a,pt,clamp((G.time-p.esb.at)/STONEB.v.delay,0,1)];
  }
  if(ea.length>11&&fist){
    const charged=!!p.ecb,{x,y,h,a,pt}=earthFistAim(p,charged);
    ea[12]=[x,y,h,a,pt,clamp(fist.t/(charged?ERV.cbCharge:ERV.punchDelay),0,1),charged?1:0,p.x,p.y,p.z,fist.left?1:0];
  }
  if(W)ea[13]=[W.t,W.target.x,W.target.y,W.ox??p.x,W.oy??p.y,W.oh??p.z,W.a??p.ang,W.baseZ];
  return ea;}
function earthSnapW(){return {ES:(G.eso||[]).filter(w=>w.k!=='rspk').map(w=>[w.id,{tec:0,pil:1,mound:2,dom:3,ramp:4,isle:5}[w.k],w.k==='pil'?w.x1:Math.round(w.x1),w.k==='pil'?w.y1:Math.round(w.y1),Math.round(w.x2),Math.round(w.y2),w.r,w.maxHp>1e8?100:Math.max(1,Math.round(w.hp/w.maxHp*100)),w.team,w.owner,...(w.flight?[w.flight,Math.round((w.bz||0)*100)]:w.k==='ramp'?[w.seed,Math.round((w.bz||0)*100)]:w.k==='isle'?[w.seed,Math.round(w.h*100)]:[])]),
  ED:(G.edust||[]).map(d=>[d.id,Math.round(d.x),Math.round(d.y),d.r,Math.round(d.t*10)/10,d.team,d.boom?1:0,d.boom?d.ids:0])};}

// ท่าพื้นฐาน + โล่ + Dash ของสาย (PBASIC ต้องอยู่ช่องที่ 6 = ลำดับใน PATHS)
PBASIC.push({id:'วงหิน 12 ก้อนลอยหลังตัว • คลิก/ค้าง = ปาหิน 3 ก้อนทีละก้อน ก้อนละ 15 ดาเมจ ระเบิดกระจาย • หินหมดวง = รีโหลด 3 วิ (เดินและใช้สกิลได้) • ไม่มีคลิกขวา',type:'erock',n:'วงหินปา',d:'วงหิน 9 ก้อนลอยหลังตัว • คลิกซ้าย/ค้าง = ปาหินทีละก้อนทุก 0.5 วิ ระเบิดกระจาย 15 ดาเมจ (รัศมี ~1.7 ม.) หินพุ่งเร็ว 3640 หางหินชัด ระยะ ~580 (เดิม 2600 / 780) • คลิกขวา = ปาหิน 3 ก้อน "ทีละก้อน" สลับมือขวา-ซ้าย ห่างก้อนละ 0.17 วิ กระจายนิด ๆ (ไม่แม่น 100%) ก้อนละ 15 คูลดาวน์ 1.125 วิ (เดิม 0.75) • ไม่ยิง = หินเติมก้อนละ 0.5 วิ • หินหมด = กางมือดึงหินขึ้นมาใหม่เต็มวงใน 1.5 วิ (เดิน/Dash/ใช้สกิลได้ แต่ปาหินไม่ได้)',
  shd:'ไม่มีโล่',
  dsd:'Shift บนพื้น (กดค้าง) = เสาหินดันตัวพุ่งขึ้นสูง ศัตรูรอบตัวกระเด็น คูลดาวน์ 8 วิ • Shift กลางอากาศ = เตะหินไปข้างหน้า 20 ดาเมจ ตัวเราถอยหลัง คูลดาวน์ 5 วิ',
  hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');},tick:earthBasic,dash:earthDash});
SPELLS.b_earth=PBASIC[EARTH];
