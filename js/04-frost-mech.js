// ---------- สายน้ำแข็ง: ประชิด/ไกล (V) • ฟันดาบ/ขวาน • ไถลน้ำแข็ง • พื้นน้ำแข็ง/ภูเขาน้ำแข็ง ----------
// ตัวเลขพื้นฐานของสายน้ำแข็งอยู่ใน FROSTV + v:{...} ของแต่ละสกิล (js/07) — ปรับได้ใน tune.html / F8
const FROSTV=PATHS[1].v={push3:130,icicleDmg:7,icicleCd:0.4,icicleSlow:10,c1:10,c2:10,c3:20,meleeR:120,swingCd:0.52,swing2Cd:0.58,swing3Cd:1.32,enhHit:0.1,swingShCd:0.66,heal3:20,slamDmg:30,slamR:130,slamRin:65,slamOut:0.5,slamCd:0.6,slamHang:0.14,slamVz:30,slamFwd:200,
  slideT:5,slideCd:11,slowMax:30,slowT:3,slowPath:10,ripT:1.5};
PATHS[1].vn={icicleDmg:'แท่งน้ำแข็ง (ไกล) • ดาเมจ',icicleCd:'แท่งน้ำแข็ง • เว้นยิง (วิ)',icicleSlow:'แท่งน้ำแข็ง • สลอว์ต่อนัด (%)',c1:'ดาบ • ดาเมจจังหวะ 1',c2:'ดาบ • ดาเมจจังหวะ 2',c3:'ดาบ • ดาเมจจังหวะ 3',meleeR:'ดาบ • ระยะฟัน',
  swingCd:'ดาบ • เว้นฟัน (วิ)',swing2Cd:'ดาบ • เว้นก่อนจังหวะ 3 (วิ)',enhHit:'ดาบ • ท่าเสริมพลัง ฟันลงหลังกด (วิ)',swing3Cd:'ดาบ • เว้นหลังจังหวะ 3 (วิ)',swingShCd:'ดาบ • เว้นฟันตอนยกโล่ (วิ)',heal3:'ดาบ • ฮีลจังหวะ 3',slamDmg:'กระโดดฟาดจากที่สูง • ดาเมจ',slamR:'กระโดดฟาด • รัศมี',slamRin:'กระโดดฟาด • รัศมีวงใน (ดาเมจเต็ม)',slamOut:'กระโดดฟาด • วงนอก ดาเมจคูณ',slamHang:'กระโดดฟาด • ค้างกลางอากาศ (วิ)',slamVz:'กระโดดฟาด • ความเร็วดิ่ง',slamFwd:'กระโดดฟาด • พุ่งไปหน้าตอนดิ่ง',slamCd:'กระโดดฟาด • เว้น (วิ)',
  slideT:'ไถลน้ำแข็ง (พุ่ง) • นาน (วิ)',slideCd:'ไถลน้ำแข็ง • คูลดาวน์ (วิ)',slowMax:'สลอว์สะสมสูงสุด (%)',slowT:'สลอว์อยู่นาน (วิ)',slowPath:'ยืนบนทางน้ำแข็ง • สลอว์ (%)',ripT:'Parry • จังหวะ 3 พร้อมใช้ (วิ)'};
SPELLS.iceboulder={id:'iceboulder',hit(pr,t){}};
const FROST_SWING3_HIT=0.65;   // 2026-12-09 user: long charge, very fast chop, big wave leaves when the blade is half way down (view FW3 len 1.1, chop .629-.689 s) • was 0.53 (2026-12-10: normal beat 3 charge hold ~0.22 s longer than v3 so the charge reads (view FW3 len 1.02) • enhanced swing skips the charge: hit at FROSTV.enhHit
// was 0.31   // v3 2026-12-09: charge hold first, hit inside the very fast chop (view js/34 FW3) • was 0.19:   // beat-3 hit + big wave = blade 60 deg down from overhead (was 0.36: felt delayed, user 2026-12-09)
const frostContactTime=(combo,axe)=>combo===2?FROST_SWING3_HIT:axe?.226:.16;
function frostShieldPitch(p){
  const i=p.inp,dist=Math.hypot(i?.ax-p.x,i?.ay-p.y);
  const pitch=dist>1&&Number.isFinite(i.ah)?Math.atan2((i.ah-p.z-1.2)*20,dist):i?.ap||0;
  return clamp(pitch,-0.55,1.5);
}
function frostBoom(pr){
  const V=FROSTF.v;emit({k:'efx',z:'iceboom',x:pr.x,y:pr.y,h:pr.h,r:V.r});
  const o=G.players[pr.owner];if(!o)return;
  for(const t of foesIn(pr.team,pr.x,pr.y,V.r,pr.h+3,pr.h-3))aoeHit(o,t,V.dmg,t=>{t.fslBigT=V.slowT;});
  damageEnv(pr.x,pr.y,V.r,V.env,pr.owner,'ice',pr.h);
}
// ฟันโดนทุกคนในกรวยหน้า (arc = ครึ่งมุม) จากจุด ox,oy
function meleeHit(p,ox,oy,range,dmg,arc,fn,impact){
  let n=0;const ph=p.z+1;
  for(const t of foesOf(p.team)){
    const dx=t.x-ox,dy=t.y-oy,d=Math.hypot(dx,dy);
    if(d>range+(t.r||PR))continue;
    if(d>14&&Math.abs(angDiff(Math.atan2(dy,dx),p.ang))>arc)continue;
    if(!aimLineH(p,ph,t,2.8))continue;
    if(aoeHit(p,t,dmg,fn,false,impact))n++;
  }
  return n;
}
function mirrorPos(p,s){const c=Math.cos(p.ang),sn=Math.sin(p.ang);return {x:p.x+c*30-sn*55*s,y:p.y+sn*30+c*55*s};}
// Sword Guard phases (user 2026-12-10): the guard gauge (shieldE, only goes down when hit, refills when not guarding) is split in
//  FROST_GUARD.phases parts; each time a hit empties one part the next swing is enhanced (p.frEnh, snapshot flag 64) • checked after
//  every guard hit and every tick (projectile blocks go through js/12 without calling here)
function frostGuardGain(p){if(p.pathIdx!==1)return;const seg=Math.ceil(p.shieldE/(100/FROST_GUARD.phases)-1e-3);
  if(p.fgSeg!==undefined&&seg<p.fgSeg&&!p.frEnh&&!(p.fgReady>G.time)){p.frEnh=1;p.fgReady=G.time+FROST_GUARD.cd;emit({k:'efx',z:'fgenh',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id});}p.fgSeg=seg;}
function frostGuardSync(p){if(p.pathIdx===1)p.fgSeg=Math.ceil(p.shieldE/(100/FROST_GUARD.phases)-1e-3);}   // gauge lowered by an enemy drain (not a blocked hit): no enhance (P0 2026-12-13)
function frostBasic(p,inp,dt,setCd){
  frostGuardGain(p);
  if(p.cryo>0||p.grT>0||p.slam)return;
  const ff=p.ffT>0;
  if(p.fmode===1){
    if(inp.fire&&p.cd.basic<=0){
      if(ff){shoot(p,'iceboulder',{sp:'iceboulder',dmg:FROSTF.v.dmg});setCd('basic',FROSTF.v.cd2);}
      else{shoot(p,'icicle',{sp:'b_frost',dmg:FROSTV.icicleDmg});setCd('basic',FROSTV.icicleCd);}
    }
    return;
  }
  if(p.cmbT>0)p.cmbT-=dt;
  if(!inp.fire||p.cd.basic>0)return;
  // อยู่สูง (เช่นบนภูเขาน้ำแข็ง) = กระโดดฟาดลงพื้น
  if(p.z>4){p.slam=true;p.slamH=FROSTV.slamHang;p.vz=0;p.vx=0;p.vy=0;setCd('basic',FROSTV.slamCd);   // plunge: hang (js/11 gravity), then dive point-down and plant the sword
   emit({k:'efx',z:'slamgo',x:p.x,y:p.y,h:p.z+1,id:p.id});return;}
  let ci=p.cmbT>0?(p.cmbN|0):0;if(p.ripT>0){ci=2;p.ripT=0;}
  const FV=FROSTF.v,D=[FROSTV.c1,FROSTV.c2,FROSTV.c3],R=FROSTV.meleeR;   // Frostforge (user 2026-12-07): own sword, faster swings + slash wave (no axe)
  const enh=!!p.frEnh;if(enh){p.frEnh=0;ci=2;}   // enhanced = jump straight to beat 3 (user 2026-12-08)
    // enhanced next attack (Sword Guard charge / Frost Lunge spin, user 2026-12-08) = big wave on this swing
  if(ci===2){p.slam3={t:enh?FROSTV.enhHit:FROST_SWING3_HIT,R,dm:D[2],ff,enh};}   // enhanced: already charged, chops at once (user 2026-12-10)
  else p.frostCut={t:frostContactTime(ci,ff),range:R,dmg:D[ci],side:ci===1?-1:1,ci,enh};
  p.cmbN=(ci+1)%3;p.cmbT=1;p.swN=((p.swN|0)+1)%250;p.swC=ci+(enh?4:0);   // +4 = enhanced (view skips the charge)
  emit({k:'efx',z:'swing',x:p.x,y:p.y,h:p.z+1.1,a:Math.round(p.ang*100)/100,c:ci,ax:0,r:R,id:p.id,m:p.mirror>0?1:0});
  setCd('basic',(ci===2?FROSTV.swing3Cd-(enh?FROST_SWING3_HIT-FROSTV.enhHit:0):p.shieldOn?FROSTV.swingShCd:ci===1?FROSTV.swing2Cd:FROSTV.swingCd)*(ff?FV.spdK:1));
}
function frostCutTick(p,dt){
  const q=p.frostCut;if(!q)return;
  if(p.pathIdx!==1||p.fmode===1||p.cryo>0||p.stun>0||p.downed||!p.alive){p.frostCut=null;return;}
  if((q.t-=dt)>0)return;
  p.frostCut=null;
  meleeHit(p,p.x,p.y,q.range,q.dmg,1.0,null,{weapon:'frost',angle:p.ang+q.side*.72});
  if(p.ffT>0||q.enh)frostSlashWave(p,q.side,q.enh?2:q.ci);
  if(p.mirror>0)for(const s of [-1,1]){const m=mirrorPos(p,s);meleeHit(p,m.x,m.y,q.range,q.dmg*MIRROR.v.clone,1.0);}
}
// จังหวะ 3: ง้างแล้วฟาดลงพื้นตรงหน้า (ดาเมจออกหลังง้าง 0.32 วิ) + ระเบิดน้ำแข็ง
function frostSlam3(p){
  const q=p.slam3;p.slam3=null;if(!q||!p.alive||p.downed)return;
  const hx=[],n=meleeHit(p,p.x,p.y,q.R,q.dm,1.0,t=>{knock(t,p.x,p.y,FROSTV.push3);hx.push(t);},{weapon:'frost',angle:p.ang});   // beat 3 pushes back a little (~1 m, user 2026-12-09)
  if(n>0)emit({k:'efx',z:'fw3hit',x:Math.round(hx[0].x),y:Math.round(hx[0].y),h:Math.round(((hx[0].z||0)+1.2)*10)/10,n,id:p.id});   // view: hit-stop + shake + flash for the striker (js/72)
  if(q.ff||q.enh)frostSlashWave(p,0,2);
  if(n>0)healT(p,(p.mirror>0?(q.ff?MIRROR.v.healAxe:MIRROR.v.heal):(q.ff?FROSTF.v.heal3:FROSTV.heal3))*n);   // heal per enemy hit (user 2026-12-08: 20 each)
  if(p.mirror>0)for(const s of [-1,1]){const m=mirrorPos(p,s);meleeHit(p,m.x,m.y,q.R,q.dm*MIRROR.v.clone,1.0);}
  // no floor slam efx on beat 3 any more: slash only (user 2026-12-08)
}
function frostSlam(p){
  p.slam=false;const dm=p.ffT>0?FROSTF.v.slamDmg:FROSTV.slamDmg,R=FROSTV.slamR;
  emit({k:'efx',z:'slam',x:p.x,y:p.y,h:p.z+0.2,r:R,ri:FROSTV.slamRin,id:p.id,ax:p.ffT>0?1:0});
  for(const t of foesIn(p.team,p.x,p.y,R,p.z+3,p.z-2))aoeHit(p,t,Math.hypot(t.x-p.x,t.y-p.y)<=FROSTV.slamRin+(t.r||PR)?dm:Math.round(dm*FROSTV.slamOut));   // inner 30 / outer 15
  damageEnv(p.x,p.y,R,dm,p.id,'ice',p.z);
}
function frostDash(p,inp,pr,dt,setCd){
  if(pr.sp&&p.cd.dodge<=0&&!(p.slideT>0)&&!(p.cryo>0)){p.slideT=FROSTV.slideT;p.slX=p.x;p.slY=p.y;setCd('dodge',FROSTV.slideCd*p.buffs.cdr);emit({k:'efx',z:'slide',x:p.x,y:p.y,h:p.z,id:p.id});}
  return false;
}
// พื้นน้ำแข็ง (ทางไถล / ทางคลื่นดาบ / วงน้ำแข็ง)
function addIce(o){const z=Object.assign({t:4},o);if(z.h==null){const ow=G.players[z.owner];z.h=groundH(z.x,z.y,ow?(ow.z||0)+0.5:0.5);}   // high ground: ice lies on the floor under its owner
  (G.ices||(G.ices=[])).push(z);const ev={k:'efx',z:'ice',x:z.x,y:z.y,r:z.r,t:z.t,c:z.kind==='ring'?1:0,h:Math.round(z.h*100)/100};if(o.wv)ev.w=1;if(o.lx!==undefined){ev.lx=Math.round(o.lx);ev.ly=Math.round(o.ly);}if(z.kind==='pf'){ev.pf=1;ev.o=z.owner;}emit(ev);return z;}
// Permafrost ice strip blocks enemy shots that cross it or fly into its slab (user 2026-12-08: no shooting the slider from below;
//  shots that reach the body above the strip still hit) • half-width 0.72 r = the drawn strip (js/19 PFSL.wK), slab 0.5 m thick
function pfIceProj(pr,h0){if(!G.ices||!G.ices.length)return false;
  for(const z of G.ices){if(z.kind!=='pf'||z.t<=0||z.team===pr.team)continue;const R=z.r*0.72+(pr.r||0);if((pr.x-z.x)**2+(pr.y-z.y)**2>R*R)continue;
    const top=(z.h||0)+0.03;if(pr.h<=top&&pr.h>=top-0.5||(h0-top)*(pr.h-top)<0){emit({k:'efx',z:'wallhit',x:pr.x,y:pr.y,h:pr.h});return true;}}
  return false;}
function updateIces(dt){
  for(const q of plist())q.iceB=0;
  if(!G.ices||!G.ices.length)return;
  const all=[...plist().filter(q=>q.alive&&!q.downed),...G.en.filter(e=>!e.dead),...(G.mins||[]).filter(m=>!m.dead)];
  for(const z of G.ices){
    z.t-=dt;
    for(const t of all){
      {const dz=(t.z||t.h||0)-(z.h||0);if(dz>2.5||dz<-1.5)continue;}
      if((t.x-z.x)**2+(t.y-z.y)**2>(z.r+(t.r||PR)*0.5)**2)continue;
      if(t.team===z.team){if(!t.isE&&!t.isM)t.iceB=Math.max(t.iceB||0,z.kind==='ring'||z.kind==='pf'?PERMA.v.selfSpd:0.2);continue;}
      if(z.kind==='ring'||z.kind==='pf')t.fslR=0.3;else{t.fslP=0.3;t.slip=0.3;}
    }
  }
  G.ices=G.ices.filter(z=>z.t>0);
}
// คลื่นดาบ (Glacier Rend โหมดประชิด) วิ่งไปข้างหน้า ทิ้งทางน้ำแข็ง
// มุมเงย/ก้มของคลื่นดาบ = ตามเป้ากลางจอ (ผู้ใช้ 2026-11-11) • บอท/ไม่มีข้อมูลเล็ง = ก้มนิดเดียวให้ลงพื้น
function frostWavePitch(p){const i=p.inp;if(!i||p.bot||typeof i.ah!=='number')return -0.12;
  const d=Math.hypot(i.ax-p.x,i.ay-p.y);return clamp(Math.atan2((i.ah-(p.z+1))*20,Math.max(1,d)),-1.2,1.35);}
// คลื่นกลางอากาศชนของแข็ง (เนิน/หิน/บ้าน/กำแพงเวทศัตรู/ตึก) = แตกตรงนั้น — เงื่อนไขเดียวกับลำน้ำ (waterBeamStop)
function frostWaveSolid(w){const x=w.x,y=w.y,hh=w.h;
  if(TERR&&terrSolid(x,y,hh))return true;
  for(const o of sgNear(sgObs(),x,y,8,_sgPO))if(o.bi===undefined&&!(o.bot!==undefined&&hh<o.bot)&&(o.top!==undefined?terrT(x,y)+hh<o.top:hh<o.hgt)&&obsD2(o,x,y)<(o.r+8)**2)return true;
  if(PNL.length&&pnlSolidAt(x,y,hh))return true;   // breakable panels / houses
  for(const q of G.walls)if(w.team!==q.team&&hh<q.hgt&&(x-q.x)**2+(y-q.y)**2<(q.r+8)**2)return true;
  return citySolidAt(x,y,hh);}
function updateWaves(dt){
  if(!G.waves||!G.waves.length)return;
  for(const w of G.waves){
    const GV=GREND.v,st=Math.min(w.left,GV.waveSpd*dt);w.left-=st;
    // กลางอากาศ: บินตามแนวเล็ง ไม่ทิ้งทางน้ำแข็ง • แตะพื้น = ไถลไปตามพื้น ทิ้งทางน้ำแข็ง (เดิมวิ่งบนพื้นอย่างเดียว)
    if(!w.gnd&&w.pt!==undefined){const cp=Math.cos(w.pt);w.x+=w.dx*cp*st;w.y+=w.dy*cp*st;w.h+=Math.sin(w.pt)*st/20;if(w.h<=0.25){w.gnd=1;w.h=0;w.acc=50;}
      else if(frostWaveSolid(w)){w.left=0;emit({k:'efx',z:'gwend',n:w.n,x:Math.round(w.x),y:Math.round(w.y),h:Math.round(w.h*10)/10});}}
    else{w.x+=w.dx*st;w.y+=w.dy*st;w.acc+=st;}
    const o=G.players[w.owner];
    if(o)for(const t of foesOf(w.team)){if(w.hit.has(t))continue;if(Math.hypot(t.x-w.x,t.y-w.y)<40+(t.r||PR)&&(w.gnd||w.pt===undefined?cH(t)<4:Math.abs(cH(t)-w.h)<2.6)){w.hit.add(t);aoeHit(o,t,GV.waveDmg,t=>addFrostSlow(t,GV.waveSlow));}}
    // No ice trail / ally speed from the wave (user 2026-11-23)
    if(w.x<30||w.x>MW-30||w.y<30||w.y>MH-30)w.left=0;
  }
  G.waves=G.waves.filter(w=>w.left>0);
}
// ภูเขาน้ำแข็ง (Glacier Rend โหมดไกล): แท่งน้ำแข็งแหลมต่อกันเป็นแนว สูงขึ้นเรื่อยๆ เดินขึ้นไปได้
// พื้นที่ยืนได้ตรง (x,y) วัดเป็น "ความสูงจากพื้นหลัก" (0 = พื้นหลัก/เนิน) • z = ความสูงปัจจุบันของตัวที่ถาม (นับพื้นชั้นบน เช่น สะพาน เฉพาะที่ก้าวขึ้นถึง)
// ที่ชนที่ยืนบนหลังได้ของแผนที่นี้ (แคชตาม OBS)
const _stN=[],OBS_STEP=0.35;   // every collider top is a floor (2026-11-28) • block a top with a taller wall collider in Map Builder
function groundH(x,y,z){
  let g=0;
  if(TERR&&TERR.fl.length){const t=terrT(x,y),a=t+(z||0)+TSTEP;const zz=t+(z||0);for(const f of TERR.fl){const v=floorAt(f,x,y,'top');if((v<=a||(v-zz<1.0&&floorAt(f,x,y,'bot')<=zz))&&v-t>g)g=v-t;}}   // inside a thick slab (roof) near its top = stand on it (fast falls/fliers no longer sink through)
  if(G&&G.glac)for(const s of G.glac)if(s.h>0&&(x-s.x)**2+(y-s.y)**2<s.r*s.r&&s.h>g)g=s.h;
  if(G&&G.ices)for(const w of G.ices)if(w.st&&w.t>0&&(z||0)>=w.h-0.45&&(x-w.x)**2+(y-w.y)**2<w.r*w.r&&w.h>g)g=w.h;   // Permafrost flight ice slabs: stand on top (js/09-glide)
  if(G&&G.eso)for(const w of G.eso)if(w.k==='isle'&&!w.dead&&(z||0)>=w.h-0.45&&(x-w.x1)**2+(y-w.y1)**2<w.r*w.r&&w.h>g)g=w.h;   // Terra Isle top (only from above)
  if(G&&G.eso)for(const w of G.eso)if(w.k==='mound'&&!w.dead){const d2=(x-w.x1)**2+(y-w.y1)**2,r2=w.r*w.r;if(d2<r2){const v=w.hgt*(1-d2/r2);if(v>g)g=v;}}   // เนินสายดิน = พื้นโดมเดินขึ้นได้
  {const m=bldMoundH(x,y);if(m>g)g=m;}
  {const c=cityFloorH(x,y,z);if(c>g)g=c;}
  {const pt=pnlTopH(x,y,z);if(pt>g)g=pt;}   // top of breakable panels (js/12-pnl)   // พื้นชั้นบน/ทางลาดในตึกเมือง (js/12-city-dmg)   // เนินซากบ้านที่พังครบทั้งหลัง (js/12)
  if(OBS&&OBS.length){const t=TERR?terrT(x,y):0,a=t+(z||0)+OBS_STEP;for(const o of sgNear(sgObs(),x,y,0,_stN)){if(o.bi!==undefined||o.hgt<=0||obsD2(o,x,y)>=o.r*o.r)continue;const v=o.top!==undefined?o.top:t+o.hgt;if(v<=a&&v-t>g)g=v-t;}}   // โต๊ะ (st): ลงยืนได้เมื่อกระโดดสูงพอ — เดินชนยังกั้นอยู่ (ก้าวขึ้นได้แค่ 0.35 ไม่ใช่ TSTEP)
  return g;
}

// Frostforge slash wave (user 2026-12-07): every sword swing while the buff is on sends a flat ice crescent forward, through enemies
// sd = swing side (1 / -1 sweeps, 0 = beat 3 chop, sent upright)
PDEF.fswave={spd:1150,r:18,dmg:12,life:0.17,col:'#9fe0ff'};
SPELLS.fswave={hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');if(pr.big){addSlow(t,1-FROSTF.v.w3Slow/100,FROSTF.v.w3SlowT);const o=G.players[pr.owner];if(o&&o.alive)healT(o,FROSTF.v.w3Heal);}}};   // big wave: slow + heal owner per enemy hit (user 2026-12-08)   // big wave (3rd hit / enhanced): slow
// ci = combo hit 0/1/2: waves 15/15/30 (user 2026-12-08); hit 3 (or an enhanced swing) = big wave: wider, slows, own look (view j.bg)
function frostSlashWave(p,sd,ci){const V=FROSTF.v,big=ci===2,dm=big?V.w3:V.wDmg,sp=big?V.wSpd:V.wSpd*V.wSpdN;Object.assign(PDEF.fswave,{spd:sp,life:V.wRange/sp,dmg:dm});   // normal waves slower (user 2026-12-08), big wave full speed
  const pr=shoot(p,'fswave',{sp:'fswave',dmg:dm,quiet:1,noImpact:1});if(!pr)return;pr.pierce=1;pr.hs=new Set();pr.h=p.z+(big?2.35:1.7);pr.vh=0;pr.sd=sd;if(big){pr.big=1;pr.r=V.w3R;}
  const i=p.inp;if(!p.bot&&i&&Number.isFinite(i.ax)&&Number.isFinite(i.ah)){const dx=i.ax-pr.x,dy=i.ay-pr.y,dd=Math.hypot(dx,dy);   // fly to the crosshair point, pitch too (user 2026-12-08: was along the body facing, always flat)
    const g=groundH(i.ax,i.ay,i.ah+0.5),th=big?Math.max(i.ah,g+2.35):i.ah-g<0.3?g+1.7:i.ah;   // normal waves leave at blade height (1.7 m, sword slashes chest-high; was 1.0 = near the floor, user 2026-12-09) • floor aim = that height; big wave centre never below 2.35 m so its 4.2 m blade stays above the floor (2026-12-09)
    if(dd>20){pr.vx=dx/dd*sp;pr.vy=dy/dd*sp;pr.vh=clamp((th-pr.h)/(dd/sp),-sp/30,sp/30);}}}
