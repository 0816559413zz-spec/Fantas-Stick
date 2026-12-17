// ---------- สายไฟ: ร่างปกติ (ระยะกลาง) / ร่างหมัดไฟ (ระยะใกล้, Flame Fist) • ไม่มีโล่ ----------
// ตัวเลขทั้งหมดของสายไฟอยู่ใน PYV (ยิงปกติ/พุ่ง) และ v:{...} ของแต่ละสกิล — ปรับได้ในเครื่องมือ tune.html / F8 (js/73-tune.js)
const PYV=PATHS[0].v={sparkDmg:7,sparkCd:0.7,chargeT:1.6,ballDmg:20,ballCd:0.5,
  dashT:4,dashD0:150,dashD1:950,dashSp:2000,dashCd:3,pathT:3,pathW:15,pathDps:8};
PATHS[0].vn={sparkDmg:'ลูกไฟ • ดาเมจ',sparkCd:'ลูกไฟ • เว้นยิง (วิ)',
  chargeT:'ลูกไฟชาร์จ • เวลาชาร์จ (วิ)',ballDmg:'ลูกไฟชาร์จ • ดาเมจ',ballCd:'ลูกไฟชาร์จ • เว้นยิง (วิ)',
  dashT:'พุ่ง • ชาร์จนานสุด (วิ)',dashD0:'พุ่ง • ระยะต่ำสุด',dashD1:'พุ่ง • ระยะเพิ่มเมื่อชาร์จเต็ม',dashSp:'พุ่ง • ความเร็ว',dashCd:'พุ่ง • คูลดาวน์ (วิ)',pathT:'ทางไฟ • อยู่นาน (วิ)',pathW:'ทางไฟ • ความกว้าง',pathDps:'ทางไฟ • ดาเมจ/วิ'};
SPELLS.pyroball={id:'pyroball',hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');addBurn(t,1,pr.owner);}};
// ลูกไฟใหญ่ (Kindle): ระเบิดวง ~90 ตอนโดนตัวหรือพื้น — ทุกคนในวงโดน 20 +1 Burning
SPELLS.pyrobig={id:'pyrobig',hit(pr,t){}};
function pyroBigBoom(pr){
  const V=KINDLE.v;emit({k:'efx',z:'bigboom',x:pr.x,y:pr.y,h:pr.h,r:V.r});
  damageEnv(pr.x,pr.y,V.r,V.env,pr.owner,'fireblast',pr.h);
  const o=G.players[pr.owner];if(!o)return;
  for(const t of foesIn(pr.team,pr.x,pr.y,V.r,pr.h+3.5,pr.h-3.5)){aoeHit(o,t,V.dmg,t=>addBurn(t,1,pr.owner));}
}
function pyroBall(p){shoot(p,'pfire',{sp:'pyroball',dmg:PYV.ballDmg,hand:1});}   // 2026-11-14: 12→20, charge 1.9→1.6 s
// ---------- Pyro two forms (user 2026-12-09 round 2, notes/pyro-tdm.md "Two forms") ----------
// normal form (mid range): left = one fire shot (8 dmg, every 0.3 s, hold = auto fire, ~20 m, every hit = burning 3 s) with aim help round 2
//  • right click = nothing (fire fan removed) • Burning has no stacks (js/03 addBurn) and only normal-form moves burn
// fist form (close range, Flame Fist below): punches / ground punch / punched Kindle fireballs / dash punch
// Spark aim help (user 2026-12-08: easier but not a cheat; round 2 same day: "less aiming, not hard, not easy"): at the shot, take the
//  foe nearest the crosshair line, only if the line passes within SPKA.cone (capped at SPKA.off units) + its body of it, in range and in
//  sight. The spark then bends toward a spot on the segment [where the foe stands now -> where it will be when the spark arrives]
//  closest to the crosshair: aim at the foe = the spot it stood (walking away still dodges, standing still is hit); aim a bit ahead of a
//  walking foe = the spot it walks into (a rough lead is enough). It never leads for you. Aim away = no help; no U-turns.
const SPKA={cone:0.24,off:50,vcone:0.3,turn:4.5,vturn:12,lose:0.9,vmax:400};
function sparkPick(p,pr){const i=p.inp;if(!pr||!i||p.bot||typeof i.ah!=='number')return null;
  const sp=Math.hypot(pr.vx,pr.vy)||1,A=Math.atan2(pr.vy,pr.vx),ca=Math.cos(A),sa=Math.sin(A),pit=Math.atan2(pr.vh||0,sp/20),R=sp*pr.life;let best=null,bs=1e9,bx=0,by=0;
  for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed||t.gh||(!t.isE&&t.inv>0))continue;
    const d=Math.hypot(t.x-pr.x,t.y-pr.y),r=t.r||PR;if(d<1||d>R+r)continue;
    let vx=t.evx||0,vy=t.evy||0;const vl=Math.hypot(vx,vy);if(vl>SPKA.vmax){vx*=SPKA.vmax/vl;vy*=SPKA.vmax/vl;}
    const T=d/sp,ex=t.x+vx*T,ey=t.y+vy*T;   // segment: stands now -> will be on arrival
    const l0=-(t.x-pr.x)*sa+(t.y-pr.y)*ca,l1=-(ex-pr.x)*sa+(ey-pr.y)*ca;   // signed side distance of both ends from the crosshair line
    const u=l0===l1?0:clamp(l0/(l0-l1),0,1),lat=Math.abs(l0+(l1-l0)*u),hx=t.x+(ex-t.x)*u,hy=t.y+(ey-t.y)*u;
    const al=(hx-pr.x)*ca+(hy-pr.y)*sa;if(al<1)continue;   // behind
    if(lat>Math.min(al*Math.tan(SPKA.cone),SPKA.off)+r)continue;
    const dv=Math.abs(Math.atan2(cH(t)-0.3-pr.h,d/20)-pit);if(dv>SPKA.vcone+Math.atan(1/(d/20)))continue;
    if(aimClip(pr.x,pr.y,pr.h,{x:t.x,y:t.y},0).hit)continue;   // not in sight
    const sc=lat/al+dv*0.7;if(sc<bs){bs=sc;best=t;bx=hx;by=hy;}}
  if(best){pr.shm=1;pr.shx=bx;pr.shy=by;pr.shh=cH(best)-0.3;}return best;}
function sparkHome(pr,dt){const tx=pr.shx,ty=pr.shy;if(Math.hypot(tx-pr.x,ty-pr.y)<20){pr.shm=0;return;}   // reached the spot: fly straight on
  const sp=Math.hypot(pr.vx,pr.vy),a=Math.atan2(pr.vy,pr.vx),df=angDiff(Math.atan2(ty-pr.y,tx-pr.x),a);if(Math.abs(df)>SPKA.lose){pr.shm=0;return;}
  const na=a+clamp(df,-SPKA.turn*dt,SPKA.turn*dt);pr.vx=Math.cos(na)*sp;pr.vy=Math.sin(na)*sp;
  const dist=Math.max(30,Math.hypot(tx-pr.x,ty-pr.y)),want=clamp((pr.shh-pr.h)/(dist/sp),-sp/5,sp/5);pr.vh+=clamp(want-pr.vh,-SPKA.vturn*dt*sp/20,SPKA.vturn*dt*sp/20);}
function pyroSpark(p){const pr=shoot(p,'spark',{sp:'b_pyro',dmg:PYV.sparkDmg,hand:1});sparkPick(p,pr);return pr;}
function pyroTdmReset(p){p.chg=0;p.slW=0;pyroFistReset(p);hotArmReset(p);}
// ---------- Fire v2 (user 2026-12-15, designs/fire-v2.md): right click = Hot Arm ----------
// Left arm punches a big fire fist forward. 1 stack per punch, max 3. Reaching 3 turns the first stack SPECIAL: it stays until it
// is punched out and is always used last (full chain 25 -> 25 -> 40). Special punch: 0.4 s charge standing still (pulled back,
// side-on), then a long wide fist (5 m, 2x wide) that pushes back (no ragdoll). Normal punches: 2.5 m, no ragdoll.
// Stacks will come from a mid-range skill (not designed yet): until then every life starts with 3 (startFull).
const HOTARM={v:{dmg:25,dmg3:40,max:3,gap:0.35,hitT:0.1,hitT2:0.17,reach:60,w:12,reach3:120,w3:24,lunge:24,lungeT:.12,charge:0.55,push3:320,startFull:0}};   // startFull 0 (user 2026-12-16): stacks come from Flame Chakram hits
function hotArmReset(p){const V=HOTARM.v;p.haN=V.startFull?V.max:0;p.haSp=V.startFull?1:0;p.haC=0;p.haHit=0;p.haK=0;p.haNext=0;p.haPrv=false;}
function hotArmGain(p,n){if(p.pathIdx!==0)return;const V=HOTARM.v;p.haN=Math.min(V.max,(p.haN|0)+(n||1));if(p.haN>=V.max)p.haSp=1;}
function hotArmInput(p,inp){const e=inp.sh&&!p.haPrv;p.haPrv=!!inp.sh;const V=HOTARM.v;
  if(!e||p.haC>0||p.haHit>0||G.time<(p.haNext||0)||!(p.haN>0)||!p.alive||p.downed||p.stun>0||p.frz>0||p.pfist>0||p.pfW>0||p.slW>0||p.dfall||p.dchgOn)return;
  if(p.haN===1&&p.haSp){p.haC=V.charge;p.haSp=0;p.haN=0;p.shieldOn=false;emit({k:'sk',id:p.id,s:'ha_ch'});
    emit({k:'efx',z:'hach',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,t:V.charge,id:p.id});return;}
  p.haN--;p.haK=(p.haK|0)%2+1;p.haHit=p.haK===2?V.hitT2:V.hitT;p.haNext=G.time+V.gap;emit({k:'sk',id:p.id,s:'ha_'+p.haK});}
// fist hit: a box along the facing (length reach, half width w) from the chest
function hotArmHit(p,big){const V=HOTARM.v,R=big?V.reach3:V.reach,W=big?V.w3:V.w,ca=Math.cos(p.ang),sa=Math.sin(p.ang),z=p.z||0;
  emit({k:'efx',z:'hafist',x:Math.round(p.x),y:Math.round(p.y),h:Math.round(z*10)/10,a:Math.round(p.ang*1000)/1000,b:big?1:0,id:p.id});
  for(const t of foesOf(p.team)){if(t.dead||t.alive===false||t.downed)continue;const dx=t.x-p.x,dy=t.y-p.y,f=dx*ca+dy*sa,s=Math.abs(-dx*sa+dy*ca),r=t.r||PR;
    if(f<-r||f>R+r||s>W+r)continue;const th=t.isE?(t.h||0):(t.z||0);if(th-z>2.5||z-th>2.5)continue;if(aimClip(p.x,p.y,z+1.2,{x:t.x,y:t.y},0).hit)continue;
    aoeHit(p,t,big?V.dmg3:V.dmg,big?(u=>knock(u,p.x,p.y,V.push3)):null);
    emit({k:'efx',z:'hahit',x:Math.round(t.x),y:Math.round(t.y),h:Math.round(th*10)/10,a:Math.round(p.ang*1000)/1000,b:big?1:0,id:p.id});}}   // impact on each foe hit (js/42 hotArmImpactFX)
function hotArmTick(p,dt){if(p.ckD>0){p.ckD-=dt;if(p.ckD<=0){p.ckD=0;if(p.alive!==false&&!p.downed&&!(p.stun>0)&&!(p.frz>0))chakramThrow(p);else chakramDone(p,0);}}   // Flame Chakram release (Q)
  else if(p.ckK&&p.cd[p.ckK]>90&&!G.proj.some(q=>q.ck&&q.owner===p.id&&!q.dead))chakramDone(p,0);   // ring lost (blocked / owner hit by something odd): never leave the slot stuck
  if(!(p.haC>0||p.haHit>0))return;
  if(!p.alive||p.downed||p.stun>0||p.frz>0){p.haC=0;p.haHit=0;return;}
  if(p.haHit>0){p.haHit-=dt;if(p.haHit<=0){p.haHit=0;hotArmHit(p,0);}}
  if(p.haC>0){p.haC-=dt;if(p.haC<=0){p.haC=0;p.haNext=G.time+HOTARM.v.gap;emit({k:'sk',id:p.id,s:'ha_3'});hotArmHit(p,1);pyroFistStep(p,HOTARM.v.lunge,HOTARM.v.lungeT);}}}   // special punch drives the body ~1.2 m forward (user 2026-12-15: needs follow-through)   // respawn / match start: no lance wind-up or fist form carried over
function pyroBasic(p,inp,dt,setCd){
  const prev=p.bfPrev;p.bfPrev=inp.fire;hotArmInput(p,inp);if(p.haC>0){p.chg=0;return;}
  if(p.dfall){if(p.dfall.ph===2&&inp.fire&&!prev)dragonfallDive(p);p.chg=0;return;}
  if(p.snapT>0||p.stun>0||p.frz>0||p.slW>0||p.pfW>0){p.chg=0;return;}
  if(inp.fire&&!prev){
    // Kindle: คลิก = ลูกไฟชาร์จเต็มทันที • Kindle cast in fist form = one punched fireball per click
    if(p.kindle>0&&p.cd.basic<=0){p.kindle--;const kf=p.kindleF;if(!p.kindle){p.kindleT=0;p.hover=0;p.kindleF=0;}if(kf)pyroKindlePunch(p);else pyroKindleVolley(p);setCd('basic',kf?FISTF.v.gap:PYV.ballCd);p.chg=-1;return;}
    p.chg=0;}
  if(p.pfist>0){if(p.chg>=0)pyroFistBasic(p,inp,setCd);if(!inp.fire)p.chg=0;return;}   // fist form: punches (hold = keeps punching)
  if(inp.fire&&!prev){}   // press edge: handled above
  else if(inp.fire){if(p.chg>=0){p.chg+=dt;if(p.chg>=PYV.sparkCd&&p.cd.basic<=0){pyroSpark(p);setCd('basic',PYV.sparkCd);}}}   // held = auto fire
  else if(prev){
    // released: short tap = fire shot
    if(p.chg>=0&&p.chg<PYV.sparkCd&&p.cd.basic<=0){pyroSpark(p);setCd('basic',PYV.sparkCd);}
    p.chg=0;
  }
}
// Heat (user 2026-11-23, shield removed): every 40 damage Pyro deals (not Burning ticks) = 1 Heat stack (max 4).
// Stack 2: +10% damage, +10% walk speed • 3: +15% / +20% • 4 (full): +20% / +30%, and the next Ignition Snap does 30 damage + heals 20 per Burning stack.
// No heat gained for 4 s = lose 1 stack every 1.5 s. Any Snap empties the bar.
const PHEAT={per:40,max:4,hold:8,decay:3,dmg:[1,1,1.1,1.15,1.2],spd:[1,1,1.1,1.2,1.3],snapDmg:30,snapHeal:20};
const PHEAT_ON=false;   // Heat removed (user 2026-12-08, notes/pyro-tdm.md)
function pyroHeatLv(p){return PHEAT_ON&&p.pathIdx===0?Math.min(PHEAT.max,Math.floor((p.fheat||0)/PHEAT.per)):0;}
function pyroHeatGain(p,amt){if(!PHEAT_ON||p.pathIdx!==0||!(amt>0))return;if(p.blaze>0)amt*=BLAZEF.v.heatMul;p.fheat=Math.min(PHEAT.per*PHEAT.max,(p.fheat||0)+amt);p.fheatT=G.time;}   // Blazeform: attacks give more Heat
function pyroHeatTick(p,dt){if(p.fheat>0&&G.time-(p.fheatT||0)>PHEAT.hold)p.fheat=Math.max(0,p.fheat-PHEAT.per/PHEAT.decay*dt);}
function pyroHeatDmg(p){return PHEAT.dmg[pyroHeatLv(p)];}
function pyroHeatSpd(p){return PHEAT.spd[pyroHeatLv(p)];}
// Pyro has no shield (user 2026-11-30): spirit orbs + shield flick removed
// คืนค่า true = กำลังชาร์จ (ขยับ/ยิง/ร่ายไม่ได้)
function pyroDash(p,inp,pr,dt,setCd){
  if(p.dchgOn){
    p.dchg=Math.min(PYV.dashT,p.dchg+dt);
    if(inp.dh)return true;
    p.dchgOn=false;
    // พุ่งไปตามทิศกล้อง/เป้าเล็งเสมอ (ไม่สน WASD)
    const dx=Math.cos(p.ang),dy=Math.sin(p.ang);
    const dist=PYV.dashD0+PYV.dashD1*p.dchg/PYV.dashT,sp=PYV.dashSp;
    p.dash=dist/sp;p.dashSp=sp;p.dashX=dx;p.dashY=dy;p.inv=p.dash+0.06;p.shieldOn=false;
    setCd('dodge',(PYV.dashCd+p.dash)*p.buffs.cdr);
    emit({k:'efx',z:'pboom',x:p.x-dx*24,y:p.y-dy*24,h:p.z+0.6,a:Math.atan2(dy,dx),n:Math.round(p.dchg/PYV.dashT*50)/10,id:p.id});
    emit({k:'dash',x:p.x,y:p.y});
    p.dchg=0;p.fpath={x:p.x,y:p.y};
    return false;
  }
  if(pr.sp&&p.cd.dodge<=0&&p.z-groundH(p.x,p.y,p.z)<0.5){p.dchgOn=true;p.dchg=0;p.shieldOn=false;return true;}
  return false;
}
// ทางไฟจาก Dash (ผู้ใช้ 2026-10-22): ค้าง 3 วิ • ศัตรูเหยียบเข้า = burn +1 stack (ต่อการเข้า 1 ครั้ง) • ยืนบนทาง = 10 ดาเมจ/วิ
// ⚠ Claude เลือกเอง: กว้าง 1.5 ม. (ครึ่ง 15 px + ตัว) • เข้าซ้ำได้ stack ใหม่หลังออกไปแล้ว ≥1 วิ • ไม่โดนตัวเอง/ทีม • ลอยสูง >1.2 ม. ไม่โดน
function pyroPathEnd(p){
  const f=p.fpath;p.fpath=null;const len=Math.hypot(p.x-f.x,p.y-f.y);if(len<20||len>1300||!p.alive||p.downed)return;
  const ph=groundH(p.x,p.y,p.z);(G.fpaths||(G.fpaths=[])).push({h:ph,x0:f.x,y0:f.y,x1:p.x,y1:p.y,t:PYV.pathT,tt:0.5,owner:p.id,team:p.team,on:new Map()});
  emit({k:'efx',z:'pfpath',x:Math.round(f.x),y:Math.round(f.y),h:ph,a:Math.round(Math.atan2(p.y-f.y,p.x-f.x)*1000)/1000,len:Math.round(len),id:p.id});
}
function updateFirePaths(dt){
  pyroLanceTick(dt);
  if(!G.fpaths||!G.fpaths.length)return;
  for(const f of G.fpaths){
    f.t-=dt;f.tt-=dt;const tick=f.tt<=0;if(tick)f.tt=0.5;
    const dx=f.x1-f.x0,dy=f.y1-f.y0,L2=dx*dx+dy*dy||1;
    for(const t of foesOf(f.team)){
      const u=clamp(((t.x-f.x0)*dx+(t.y-f.y0)*dy)/L2,0,1),d=Math.hypot(t.x-(f.x0+dx*u),t.y-(f.y0+dy*u));
      const inside=d<(f.w||PYV.pathW)+(t.r||PR)*0.6&&(t.isE?(t.h||0):(t.z||0))-(f.h||0)<1.2&&(t.isE?(t.h||0):(t.z||0))-(f.h||0)>-1.5&&!(t.inv>0);
      const last=f.on.get(t);
      if(inside){if(!f.nd&&(last===undefined||(last<0&&G.time+last>=1)))addBurn(t,1,f.owner);f.on.set(t,1);if(tick&&!f.nd)damage(t,PYV.pathDps*0.5,f.owner,'zone');}
      else if(last>0)f.on.set(t,-(G.time+0.001));
    }
  }
  G.fpaths=G.fpaths.filter(f=>f.t>0);
}


// =====================================================================
//  สายไฟ — ความร้อน: สะสมด้วยลูกไฟ/กำแพง/พุ่งเพลิง แล้วจุดระเบิดด้วยระเบิดความร้อน/อุกกาบาต
// =====================================================================
// Kindle volley (user 2026-11-14): one click = 3 fireballs. The big middle one flies straight (20 + explosion);
// the two side ones (10 each) bow out left/right, swing back into the middle line, then keep flying forward. Each ball that hits = +1 Burning.
SPELLS.kindleside={id:'kindleside',hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');addBurn(t,1,pr.owner);}};
// Kindle in fist form (user 2026-12-09): same jump + hover, each click punches one big fireball (same size as the normal Kindle middle ball, no explosion: nb) out of the fist (left / right in turn), no burning
SPELLS.kindlefist={id:'kindlefist',hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');}};
function pyroKindlePunch(p){const V=FISTF.v,n=p.kindleN=(p.kindleN|0)+1,L=n%2===1,pr=shoot(p,'pfireb',{sp:'kindlefist',dmg:V.kDmg,nb:1,hand:1});
  if(!L){const a=p.ang;pr.x+=Math.sin(a)*18;pr.y-=Math.cos(a)*18;}   // other fist: mirror the spawn to the left side
  pyroAimAt(p,pr);
  emit({k:'sk',id:p.id,s:L?'pf_kp1':'pf_kp2'});}
// steer a projectile from where it spawned to the crosshair point (user 2026-12-10: fist-form Kindle balls missed the crosshair:
// the 2nd ball flew along the body facing, not the camera's aim line)
function pyroAimAt(p,pr){const i=p.inp;if(!i||p.bot||!Number.isFinite(i.ax)||!Number.isFinite(i.ah))return;const SP=Math.hypot(pr.vx,pr.vy)||1;
  const A=Math.atan2(i.ay-pr.y,i.ax-pr.x),dd=Math.max(60,Math.hypot(i.ax-pr.x,i.ay-pr.y));pr.vx=Math.cos(A)*SP;pr.vy=Math.sin(A)*SP;
  pr.vh=clamp((i.ah-pr.h)/(dd/SP),-Math.max(30,SP/5),Math.max(30,SP/5));}
function pyroKindleVolley(p){const V=KINDLE.v,m=shoot(p,'pfireb',{sp:'pyrobig',dmg:V.dmg,hand:1}),SP=Math.hypot(m.vx,m.vy)||1,ca=m.vx/SP,sa=m.vy/SP;
  for(const side of [-1,1]){const q=shoot(p,'pfire',{sp:'kindleside',dmg:V.sideDmg,quiet:1});Object.assign(q,{x:m.x,y:m.y,h:m.h,vh:m.vh*V.sideSpd,vx:m.vx*V.sideSpd,vy:m.vy*V.sideSpd,life:m.life/V.sideSpd,
    kc:{x0:m.x,y0:m.y,ca,sa,side,A:V.bow,L:V.meet,s:0,SP:SP*V.sideSpd}});}}
function pyroKindleCurve(pr,dt){const K=pr.kc;K.s+=K.SP*dt;const lat=K.s<K.L?K.side*K.A*Math.sin(Math.PI*K.s/K.L):0,
  x=K.x0+K.ca*K.s-K.sa*lat,y=K.y0+K.sa*K.s+K.ca*lat;pr.vx=(x-pr.x)/dt;pr.vy=(y-pr.y)/dt;if(K.s>=K.L){pr.vx=K.ca*K.SP;pr.vy=K.sa*K.SP;pr.x=x-pr.vx*dt;pr.y=y-pr.vy*dt;pr.kc=null;}}
// ---------- Fire v2 Q: Flame Chakram (user 2026-12-16, replaces Seeker Ember) ----------
// left hand throws a toothed fire ring flat: flies 8 m out, then always flies back to the thrower. Pierces: every foe hit
//  (out and back, each one counts) = 10 dmg and +1 hit. Hot Arm stacks are only given when the ring reaches the thrower.
//  4 s cooldown starts on the catch. No ragdoll, no burn. Walls on the way out turn it back early; the way back goes through.
const CHAKR=defSpell(0,{id:'flamechakram',v:{dmg:10,range:200,wide:0,time:0.85,stop:0.1,back:520,catchR:34,rel:0.33,side:9,cd:4,maxT:4},vn:{dmg:'ดาเมจต่อครั้ง',range:'ระยะไกลสุด (หน่วย, 20 = 1 ม.)',wide:'โค้งออกข้าง (หน่วย, 0 = ไป-กลับเส้นตรง)',stop:'หยุดค้างตอนโดน (วิ)',time:'ไป-กลับ (วิ)',back:'ความเร็วตามตัว (ตอนวงโค้งพลาด)',catchR:'รัศมีรับคืน',rel:'ขว้างออกหลังกด (วิ)',side:'ออกจากมือซ้าย (หน่วย)',cd:'คูลดาวน์หลังรับคืน (วิ)',maxT:'บินนานสุด (วิ)'},
  role:'builder',n:'Flame Chakram',ic:'🔥',cd:4,cdLater:1,d:'ขว้างกงจักรไฟจากมือซ้าย บินตรงออกไป 10 ม. แล้วบินกลับหาตัวเรา ทะลุศัตรู (สะดุดค้างนิดนึงตอนโดน) โดนครั้งละ 10 ทั้งขาไปและขากลับ ได้ stack ให้ Hot Arm ตามจำนวนครั้งที่โดน ตอนกงจักรกลับถึงตัว คูลดาวน์ 4 วิ นับตอนรับคืน',
  skOf:p=>p.pfZ?'pf_whirl':'ck_throw',   // fist form keeps Fire Whirl on this slot
  cast(p,S,i){const k=SLOTK[i];if(p.pfist>0){const r=pyroFistWhirl(p);if(r!==false){p.cd[k]=p.cdMax[k]=FISTF.v.zCd;}return r;}
    p.ckD=CHAKR.v.rel;p.ckK=k;p.cd[k]=p.cdMax[k]=99;emit({k:'efx',z:'ckhold',id:p.id,t:CHAKR.v.rel});}});   // busy until caught; ring shows in the hand during the wind-up
// Flight (r3, user 2026-12-17): straight out along the aim and straight back (wide 0; wide>0 = old boomerang loop), slowing at the tip.
//  Each hit freezes the ring for v.stop (hit-stop). On the way
//  back the loop is pulled along with the thrower (moves with you); if the loop ends away from you it homes straight in.
function chakramThrow(p){const V=CHAKR.v,pr=shoot(p,'fchak',{sp:'flamechakram',dmg:V.dmg,life:V.maxT,quiet:1});if(!pr){chakramDone(p,0);return;}
  const l=p.ang-Math.PI/2;pr.x+=Math.cos(l)*V.side;pr.y+=Math.sin(l)*V.side;const A=Math.atan2(pr.vy,pr.vx);
  pr.pierce=1;pr.hs=new Set();pr.ck={th:0,b:0,n:0,home:0,x0:pr.x,y0:pr.y,h0:pr.h,ca:Math.cos(A),sa:Math.sin(A),px:p.x,py:p.y,pz:p.z};}
function chakramBack(pr){const C=pr.ck;if(!C.b){C.b=1;pr.hs=new Set();}}   // the way back can hit the same foes again
function chakramDone(p,n){if(!p)return;if(n>0&&p.alive!==false)hotArmGain(p,n);const k=p.ckK||'q';p.cd[k]=p.cdMax[k]=CHAKR.v.cd*(p.buffs?p.buffs.cdr:1);}
function chakramStep(pr,dt){const C=pr.ck,V=CHAKR.v,o=G.players[pr.owner];
  if(!o||o.alive===false){pr.dead=true;return true;}
  const oh=o.z+1.2+terrT(o.x,o.y)-terrT(pr.x,pr.y),dx=o.x-pr.x,dy=o.y-pr.y,d=Math.hypot(dx,dy);
  if(C.b&&d<V.catchR&&Math.abs(oh-pr.h)<1.6){pr.dead=true;chakramDone(o,C.n);emit({k:'sk',id:o.id,s:'ck_catch'});
    emit({k:'efx',z:'ckc',x:Math.round(o.x),y:Math.round(o.y),h:Math.round((o.z||0)*10)/10,id:o.id,n:C.n});return true;}
  if(dt<=0)return false;
  if(C.hold>0){C.hold-=dt;pr.vx=pr.vy=pr.vh=0;return false;}   // hit-stop: the ring catches in the foe for a beat
  if(C.home||C.th>=Math.PI*2){C.home=1;chakramBack(pr);const dd=Math.max(d,1);pr.vx=dx/dd*V.back;pr.vy=dy/dd*V.back;pr.vh=clamp((oh-pr.h)*V.back/Math.max(dd,40),-25,25);return false;}
  C.th=Math.min(Math.PI*2,C.th+Math.PI*2/V.time*dt);if(C.th>=Math.PI)chakramBack(pr);
  const f=V.range*(1-Math.cos(C.th))/2,sd=V.wide*Math.sin(C.th)*Math.pow((1-Math.cos(C.th))/2,4),k=C.th>Math.PI?(C.th-Math.PI)/Math.PI:0;   // sd>0 = to the thrower's left
  const tx=C.x0+C.ca*f+C.sa*sd+(o.x-C.px)*k,ty=C.y0+C.sa*f-C.ca*sd+(o.y-C.py)*k,th=C.h0+(o.z-C.pz)*k;
  pr.vx=(tx-pr.x)/dt;pr.vy=(ty-pr.y)/dt;pr.vh=clamp((th-pr.h)/dt,-25,25);return false;}
SPELLS.flamechakram.hit=function(pr,t){damage(t,pr.dmg,pr.owner,'proj');if(pr.ck){if(!t.natKind)pr.ck.n++;pr.ck.hold=CHAKR.v.stop;}emit({k:'efx',z:'ckh',x:Math.round(t.x),y:Math.round(t.y),h:Math.round((cH(t)||1)*10)/10,a:Math.round(Math.atan2(pr.vy,pr.vx)*100)/100});};
const KINDLE=defSpell(0,{id:'kindle',v:{shots:1,sideDmg:10,sideSpd:0.82,bow:70,meet:520,time:3,jump:15,push:1000,dmg:20,r:90,env:40},vn:{shots:'ยิงได้กี่ครั้ง',sideDmg:'ลูกไฟข้าง • ดาเมจ',sideSpd:'ลูกไฟข้าง • ความเร็ว (เท่าของลูกกลาง)',bow:'ลูกไฟข้าง • โค้งออกกว้าง',meet:'ลูกไฟข้าง • ระยะที่โค้งเข้ากลาง',time:'ลอยนาน (วิ)',jump:'แรงกระโดด',push:'แรงพุ่งไปข้าง',dmg:'ลูกไฟใหญ่ • ดาเมจ',r:'ลูกไฟใหญ่ • รัศมีระเบิด',env:'ลูกไฟใหญ่ • ดาเมจใส่บ้าน/ของ'},role:'builder',n:'Kindle',ic:'🔥',cd:8,d:'กระโดดสูงไปทางที่กด WASD (ไม่กด = ถอยหลัง) ขึ้นกลางอากาศ แล้วลอยตกช้าๆ 3 วิ (แบบฟาราห์/เฟรย่า) • คลิก 1 ครั้ง = ลูกไฟ 3 ลูก: ลูกใหญ่ตรงกลาง 20 ดาเมจ ระเบิดวง ~90 • ลูกข้างซ้ายขวา ลูกละ 10 โค้งออกแล้วเข้ากลางแล้วพุ่งต่อ • โดนแล้วติดไฟ (รวม 40 ดาเมจ) • ร่างหมัดไฟ: ช่องนี้ = พายุไฟ (Fire Whirl) ตัวกลายเป็นพายุเพลิง 1.5 วิ โดนตีไม่ได้ พุ่งวนตีศัตรูในระยะ 8 ม. 5 ครั้ง ครั้งละ 10 (มีคนเดียวโดนครบ 5) คูลดาวน์ 12 วิ',fx:'ยิงครบ 2 ลูกหรือครบ 3 วิ = ตกลงพื้นตามปกติ • ไฟพุ่งจากใต้เท้าตอนลอย',
  cdOf:p=>p.pfZ?FISTF.v.zCd:KINDLE.cd,skOf:p=>p.pfZ?'pf_whirl':'kindle',   // fist form: this slot = Fire Whirl (own cooldown)
  cast(p,S){if(p.pfist>0)return pyroFistWhirl(p);const V=S.v,fist=p.pfist>0;p.kindle=fist?FISTF.v.kShots:V.shots;p.kindleF=fist?1:0;p.kindleN=0;p.kindleT=V.time;p.hover=V.time;p.vz=V.jump;{const i=p.inp||{};let dx=i.mx||0,dy=i.my||0;const l=Math.hypot(dx,dy);if(l>0.1){dx/=l;dy/=l;}else{dx=-Math.cos(p.ang);dy=-Math.sin(p.ang);}p.vx+=dx*V.push;p.vy+=dy*V.push;}p.shieldOn=false;emit({k:'efx',z:'kindle',x:p.x,y:p.y,h:p.z,id:p.id});}});
const DRAGONF=defSpell(0,{id:'dragonfall',v:{range:600,rise:6,fly:3,dive:0.65,dive0:0.22,diveSp:32,r:120,dmg:20,slow:0.7,slowT:1.2,burn:2,env:60},vn:{range:'ระยะเล็งจุดลง',dive:'ดิ่งลงนานสุด (วิ, จุดไกล)',dive0:'ดิ่งลงเร็วสุด (วิ, จุดใกล้)',diveSp:'ความเร็วดิ่ง (ม./วิ)',rise:'บินสูง',fly:'บินนาน (วิ)',r:'รัศมีกระแทก',dmg:'ดาเมจกระแทก',slow:'ความเร็วคนโดน (เท่า)',slowT:'ช้านาน (วิ)',burn:'Burning ที่ใส่',env:'ดาเมจใส่บ้าน/ของ'},role:'builder',n:'Dragonfall',ic:'🐉',cd:13,d:'ทะยานขึ้นฟ้าด้วยเปลวไฟ แล้วบินควบคุมได้ 3 วิ (WASD เคลื่อนช้าๆ • Space ขึ้น / C ลง เล็กน้อย) — จุดที่เล็งคือจุดลง มีวงเตือนบนพื้นตามเป้าเล็งให้ทุกคนเห็น • คลิกยิง = ดิ่งกระแทกทันที • ครบ 3 วิ = ดิ่งลงจุดเล็งล่าสุดอัตโนมัติ • กระแทก 20 ดาเมจ วง ~120 +2 Burning ช้าลง 30% 1.2 วิ',fx:'กระแทกวงรัศมี 120: 20 ดาเมจ +2 Burning + ช้าลง 30% 1.2 วิ (โดนครั้งเดียวต่อคน) • ไม่อมตะระหว่างบิน • โดนสตัน/แช่แข็งระหว่างบิน = ร่วงลงเฉยๆ ไม่กระแทก • ระหว่างบิน: ยิงปกติได้ แต่ใช้โล่/พุ่ง/คาถาอื่นไม่ได้',
  cast(p,S){
    if(p.dfall||p.colos>0)return false;
    const g0=groundH(p.x,p.y,p.z),q=aimPoint(p,S.v.range);
    p.dfall={ph:1,t:0.35,g0,H:g0+S.v.rise,tx:q.x,ty:q.y};
    p.shieldOn=false;p.dchgOn=false;p.hover=0;p.vz=0;
    emit({k:'efx',z:'dfrise',x:p.x,y:p.y,h:p.z,id:p.id});
  }});
// Dragonfall: 1 ย่อตัว+ทะยาน (0.35 วิ) → 2 บินควบคุมได้ 3 วิ (วงเตือนตามเป้าเล็ง • คลิกยิง = ดิ่งทันที) → 3 ดิ่งลงจุดเล็งล่าสุด (v.dive = 1 วิ: user 2026-12-08 ให้อีกฝั่งมีเวลาหลบ) → กระแทก
function dragonfallDiveT(p,D){const gh=D.th!=null?D.th:D.lh!=null?D.lh:groundH(D.tx,D.ty,p.z),d=Math.hypot((D.tx-p.x)/20,(D.ty-p.y)/20,p.z-gh);return clamp(d/DRAGONF.v.diveSp,DRAGONF.v.dive0,DRAGONF.v.dive);}   // near = quick, far = slower (user 2026-12-08)
function dragonfallDive(p){const D=p.dfall;D.ph=3;D.T=D.t=dragonfallDiveT(p,D);D.sx=p.x;D.sy=p.y;D.sz=p.z;emit({k:'efx',z:'dfdive',x:p.x,y:p.y,h:p.z,x2:Math.round(D.tx),y2:Math.round(D.ty),t:Math.round(D.T*100)/100,id:p.id});}
function dragonfallTick(p,inp,dt){
  const D=p.dfall;D.t-=dt;
  if(!p.alive||p.downed){p.dfall=null;return;}
  if(D.ph<3&&(p.stun>0||p.frz>0)){p.dfall=null;p.vz=0;emit({k:'efx',z:'dfcancel',x:p.x,y:p.y,h:p.z,id:p.id});return;}
  if(D.ph===1){if(D.t<0.25)p.z+=(D.H-p.z)*Math.min(1,14*dt);p.vz=0;if(D.t<=0){D.ph=2;D.t=DRAGONF.v.fly;}}
  else if(D.ph===2){
    D.H=clamp(D.H+((inp.jh?1:0)-(inp.ch?1:0))*2.5*dt,D.g0+4.5,D.g0+7.5);p.z+=(D.H-p.z)*Math.min(1,6*dt);p.vz=0;
    const q=aimClip(p.x,p.y,p.z,aimPoint(p,DRAGONF.v.range),PR+6);D.tx=q.x;D.ty=q.y;D.th=q.hit?q.h:null;   // ไม่ทะลุบ้าน
    D.lh=D.th!=null?D.th:groundH(q.x,q.y,p.z);   // fix (user 2026-11-27): land on high ground under the flight height, not the floor below it
    if(D.t<=0)dragonfallDive(p);
  }else{
    const k=1-Math.max(0,D.t)/(D.T||DRAGONF.v.dive),gh=D.th!=null?D.th:D.lh!=null?D.lh:groundH(D.tx,D.ty,D.sz);
    p.x=lerp(D.sx,D.tx,k);p.y=lerp(D.sy,D.ty,k);p.z=lerp(D.sz,gh,k*k);p.vz=0;
    if(D.t<=0){p.x=D.tx;p.y=D.ty;p.z=gh;p.dfall=null;dragonfallBoom(p,D.tx,D.ty,gh);}
  }
}
function dragonfallBoom(p,x,y,gh){
  const V=DRAGONF.v;emit({k:'efx',z:'dfboom',x:Math.round(x),y:Math.round(y),h:gh+0.08,r:V.r,id:p.id});
  for(const t of foesIn(p.team,x,y,V.r,gh+4,gh-1.5))aoeHit(p,t,V.dmg,t=>{addBurn(t,V.burn,p.id);});   // ไม่มีช้าแล้ว (ผู้ใช้ 2026-11-18)
  damageEnv(x,y,V.r,V.env,p.id,'fireblast',gh);
}
// Searing Lance (user 2026-12-09, replaces Dragonfall: Pyro is mid range now): wind-up 0.4 s (arm back), then a fire spear flies straight
//  along the crosshair (3D) up to 18 m and goes through every foe on the line: 15 dmg + burning each. In fist form this slot is the dash punch
//  (FISTF below, shared cooldown).
//  Stops at walls / ground. No ragdoll. Host G.plances (ticked in updateFirePaths) • efx plancew (wind-up) / plance (flight) / plancex (hit) / plancee (end)
const LANCE=defSpell(0,{id:'searinglance',v:{wind:0.4,range:360,sp:1500,r:22,dmg:15,env:30,n:3,spread:0.175,cut:4},vn:{n:'จำนวนหอก',spread:'หอกข้าง • มุมกาง (rad)',cut:'หอกโดนครบทุกอัน • ลดคูลดาวน์ (วิ)',wind:'ท่าง้าง (วิ)',range:'ระยะ',sp:'ความเร็วหอก',r:'ความกว้างโดน (ครึ่ง)',dmg:'ดาเมจต่อคน',env:'ดาเมจใส่บ้าน/ของ'},role:'builder',n:'Searing Lance',ic:'🔱',cd:8,cdOf:p=>p.pfD?FISTF.v.dashCd:LANCE.cd,   // fist form: same slot = dash punch, own cooldown
 d:'ง้างแขน 0.4 วิ แล้วขว้างหอกเพลิง 3 อันกางเป็นพัด (±10°) ตามเป้ากลางจอ ไกล ~18 ม. แต่ละอันทะลุทุกคนในแนว คนละ 15 ดาเมจ ติดไฟ • หอกโดนศัตรูครบทั้ง 3 อัน = คูลดาวน์ลด 4 วิ • ชนกำแพง/พื้น = หยุด • ร่างหมัดไฟ: ช่องนี้เป็นพุ่งต่อย (คูลดาวน์ใช้ร่วมกัน)',fx:'ทะลุศัตรูทุกคนในแนว (โดนคนละครั้ง) • ไม่ปลิว',
  cast(p,S){if(p.pfist>0)return pyroFistDash(p);if(p.slW>0||p.dfall||p.colos>0||p.pfW>0)return false;p.slW=S.v.wind;p.shieldOn=false;emit({k:'efx',z:'plancew',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,t:S.v.wind,id:p.id});}});
function pyroLance(p){const V=LANCE.v,a=p.ang,sh=(p.z||0)+1.6,sx=p.x+Math.cos(a)*14,sy=p.y+Math.sin(a)*14;let q=aimRay3(p,sh,V.range);
  if(!q){let best=null,bs=1e9;for(const t of foesOf(p.team)){if(t.dead||t.alive===false)continue;const dx=t.x-p.x,dy=t.y-p.y,dd=Math.hypot(dx,dy);if(dd>V.range||dd<1)continue;const da=Math.abs(angDiff(Math.atan2(dy,dx),a));if(da<0.35&&da+dd/4000<bs){bs=da+dd/4000;best=t;}}
    if(best){const dx=best.x-sx,dy=best.y-sy,dd=Math.hypot(dx,dy)||1,k=V.range/dd;q={x:sx+dx*k,y:sy+dy*k,h:sh+(cH(best)-sh)*k};}   // bots: through the nearest foe in front
    else q={x:sx+Math.cos(a)*V.range,y:sy+Math.sin(a)*V.range,h:sh-0.3};}
  // 3 spears (user 2026-12-09): middle on the aim, the others turned ±spread round the throw point; every spear that hits a foe counts once, all n = cooldown -cut
  const grp={n:0,need:V.n,p:p.id},q0=q;
  for(let i=0;i<V.n;i++){const da=(i-(V.n-1)/2)*V.spread,cs=Math.cos(da),sn=Math.sin(da),ox=q0.x-sx,oy=q0.y-sy;q={x:sx+ox*cs-oy*sn,y:sy+ox*sn+oy*cs,h:q0.h};
  const c=aimClip(sx,sy,sh,{x:q.x,y:q.y},0);if(c.hit){const f=Math.hypot(c.x-sx,c.y-sy)/(Math.hypot(q.x-sx,q.y-sy)||1);q={x:c.x,y:c.y,h:sh+(q.h-sh)*f};}
  const L=Math.hypot(q.x-sx,q.y-sy,(q.h-sh)*20)||1,T=Math.max(0.05,L/V.sp);
  (G.plances||(G.plances=[])).push({owner:p.id,team:p.team,x0:sx,y0:sy,h0:sh,x1:q.x,y1:q.y,h1:q.h,T,t:0,hit:new Set(),grp});
  emit({k:'efx',z:'plance',x:Math.round(sx),y:Math.round(sy),h:Math.round(sh*10)/10,x2:Math.round(q.x),y2:Math.round(q.y),h2:Math.round(q.h*10)/10,t:Math.round(T*100)/100,id:p.id});}}
// a spear hit its first foe: when every spear of the throw has, cut the Searing Lance slot cooldown
function pyroLanceGrp(L,p){const g=L.grp;if(!g||L.cnt)return;L.cnt=1;if(++g.n<g.need)return;
  const i=p.kitIds?p.kitIds.indexOf('searinglance'):-1;if(i<0)return;const k=SLOTK[i];p.cd[k]=Math.max(0,(p.cd[k]||0)-LANCE.v.cut);
  emit({k:'efx',z:'plancecut',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,id:p.id});}
function pyroLanceTick(dt){if(!G.plances||!G.plances.length)return;const V=LANCE.v;
  for(const L of G.plances){const k0=Math.min(1,L.t/L.T);L.t+=dt;const k1=Math.min(1,L.t/L.T),p=G.players[L.owner],a=Math.atan2(L.y1-L.y0,L.x1-L.x0);
    const ax=lerp(L.x0,L.x1,k0),ay=lerp(L.y0,L.y1,k0),ah=lerp(L.h0,L.h1,k0),bx=lerp(L.x0,L.x1,k1),by=lerp(L.y0,L.y1,k1),bh=lerp(L.h0,L.h1,k1);
    if(p)for(const t of foesOf(L.team)){if(L.hit.has(t)||t.dead||t.alive===false||t.downed||t.gh)continue;
      const sx=bx-ax,sy=by-ay,l2=sx*sx+sy*sy||1,u=clamp(((t.x-ax)*sx+(t.y-ay)*sy)/l2,0,1),cx=ax+sx*u,cy=ay+sy*u,hh=lerp(ah,bh,u);
      if(Math.hypot(t.x-cx,t.y-cy)>V.r+(t.r||PR))continue;const tz=t.isE?(t.h||0):(t.z||0);if(hh<tz-0.5||hh>tz+2.7)continue;
      L.hit.add(t);aoeHit(p,t,V.dmg,t=>addBurn(t,1,L.owner));pyroLanceGrp(L,p);
      emit({k:'efx',z:'plancex',x:Math.round(cx),y:Math.round(cy),h:Math.round(hh*10)/10,a:Math.round(a*100)/100});}
    if(k1>=1){L.done=1;emit({k:'efx',z:'plancee',x:Math.round(L.x1),y:Math.round(L.y1),h:Math.round(L.h1*10)/10,a:Math.round(a*100)/100});damageEnv(L.x1,L.y1,40,V.env,L.owner,'fireblast',L.h1);}}
  G.plances=G.plances.filter(L=>!L.done);}
// =====================================================================
//  Flame Fist (user 2026-12-09 round 2, notes/pyro-tdm.md "Two forms"): skill 2 of the normal form
//   cast: raise the wand, an orange fire spirit (a bit bigger than us) rises behind and rushes into the body (wind s, can't be hurt,
//   can't move) -> fist form for `time` s: body glows (seen from far), takes `taken` x damage, nothing burns.
//   Press skill 2 again = back to normal early. Cooldown starts when the form ends: cd - time left - killCut per dash-punch kill.
//   fist form: left = punch p1 / punch p1 / 3rd = ground punch (slamR round the fist, p3) • Kindle = same jump, kShots punched fireballs
//   (kDmg) • skill-4 slot (Searing Lance) = dash punch `dash` units: dashDmg to the first foe met, then fire fans out of the fist
//   behind it (fanR, half-angle fanA, fanDmg) • no ragdoll, no knockdown, no stun
//   state: p.pfW wind-up • p.pfist time left • p.pfN/pfLast combo • p.pfSl ground punch wind-up • p.pfD dash punch • p.pfCut kill cut
// =====================================================================
const FISTF=defSpell(0,{id:'flamefist',v:{time:10,wind:0.5,taken:0.75,killCut:5,spd:1.2,p1:12,p3:25,slowF:0.75,slowT:1,dashCd:5,reach:120,arc:0.75,slamR:100,slamWind:0.6,hopH:2.5,gap:0.36,slamRec:0.4,hitT:0.15,stepD:36,stepT:0.15,slamStep:80,slamOff:10,slamOn:4,reset:1,kDmg:15,kShots:2,dash:200,dashT:0.28,dashDmg:20,zR:160,zHits:5,zDmg:10,zEvery:0.28,zFirst:0.1,zEnd:0.2,zCd:12,fanR:210,fanA:1.4,fanDmg:12,env:20},
  vn:{time:'ร่างหมัด • อยู่ได้ (วิ)',wind:'ท่าเข้าร่าง (วิ, โดนตีไม่ได้)',taken:'ร่างหมัด • รับดาเมจ (เท่า)',killCut:'พุ่งต่อยฆ่าได้ • ลดคูลดาวน์ (วิ)',spd:'ร่างหมัด • เดินเร็ว (เท่า)',slowF:'หมัด 3 • ศัตรูเหลือความเร็ว (เท่า)',slowT:'หมัด 3 • ช้านาน (วิ)',dashCd:'พุ่งต่อย • คูลดาวน์ (วิ)',p1:'ต่อยหมัด 1-2 • ดาเมจ',p3:'หมัด 3 ลงพื้น • ดาเมจ',reach:'ต่อย • ระยะ',arc:'ต่อย • ครึ่งมุม (rad)',slamR:'หมัด 3 • รัศมีวง',slamWind:'หมัด 3 • กระโดดหมุนก่อนต่อยพื้น (วิ)',hopH:'หมัด 3 • กระโดดสูง (ม.)',hitT:'หมัด 1-2 • โดนหลังกด (วิ)',stepD:'หมัด 1-2 • ก้าวไปข้างหน้า',stepT:'หมัด 1-2 • เวลาก้าว (วิ)',slamStep:'หมัด 3 • พุ่งไปข้างหน้าตอนหมุน',slamOff:'หมัด 3 • จุดกลางวงห่างหน้าตัว',slamOn:'หมัด 3 • ลงห่างกลางตัวศัตรู (ทุบใส่ตัว)',gap:'ต่อย • เว้น (วิ)',slamRec:'หมัด 3 • ฟื้นตัว (วิ)',reset:'คอมโบหายถ้าไม่ต่อย (วิ)',
    zR:'พายุไฟ • ระยะหาศัตรู',zHits:'พายุไฟ • จำนวนครั้ง',zDmg:'พายุไฟ • ดาเมจ/ครั้ง',zEvery:'พายุไฟ • ตีทุก (วิ)',zFirst:'พายุไฟ • ครั้งแรก (วิ)',zEnd:'พายุไฟ • ค้างหลังครั้งสุดท้าย (วิ)',zCd:'พายุไฟ • คูลดาวน์ (วิ)',kDmg:'Kindle หมัด • ดาเมจ/ลูก',kShots:'Kindle หมัด • จำนวนลูก',dash:'พุ่งต่อย • ระยะ',dashT:'พุ่งต่อย • เวลาพุ่ง (วิ)',dashDmg:'พุ่งต่อย • ดาเมจ',fanR:'พุ่งต่อย • ไฟพัดไกล',fanA:'พุ่งต่อย • ไฟพัดครึ่งมุม (rad)',fanDmg:'พุ่งต่อย • ไฟพัดดาเมจ',env:'ดาเมจใส่บ้าน/ของ'},
  role:'engage',n:'Flame Fist',ic:'👊',cd:15,cdLater:1,
  d:'ยกไม้คาถาเรียกร่างวิญญาณไฟขึ้นข้างหลังแล้วรวมเข้าตัว (0.5 วิ โดนตีไม่ได้) → ร่างหมัดไฟ 10 วิ: ตัวเรืองไฟ โดนตีเบาลง 25% เดินเร็วขึ้น 20% • คลิกซ้าย = ต่อย 12 / 12 / หมัด 3 พุ่งเข้าไป 4 ม. ต่อยลงพื้น วง 5 ม. 25 + ศัตรูช้าลง 25% 1 วิ • Kindle = พายุไฟ: กลายเป็นพายุเพลิงพุ่งวนตีศัตรูในระยะ 8 ม. 5 × 10 โดนตีไม่ได้ (คูลดาวน์ 12) • สกิล 4 = พุ่งต่อย 10 ม. 20 ดาเมจ (คูลดาวน์ 5 วิ) แล้วไฟพัดกว้างออกจากหมัดใส่คนข้างหลัง 10 ม. 12 ดาเมจ • กดอีกครั้ง = กลับร่างปกติ',
  fx:'คูลดาวน์ 15 วิ เริ่มนับตอนกลับร่าง (กลับก่อนเวลา = เวลาที่เหลือไปลดคูลดาวน์) • พุ่งต่อยฆ่าได้ = คูลดาวน์ลด 5 วิ • ร่างหมัดไม่ทำให้ติดไฟ ไม่ปลิว ไม่ล้ม',
  toggle(p){if(p.pfist>0&&!(p.pfW>0)){pyroFistEnd(p,1);return true;}return false;},
  cast(p,S){if(p.pfist>0||p.pfW>0||p.dfall||p.slW>0||p.colos>0)return false;if(p.gl)glEnd(p,0);
    p.pfW=S.v.wind;p.pfCut=0;p.inv=Math.max(p.inv||0,S.v.wind);p.shieldOn=false;p.chg=0;
    emit({k:'efx',z:'pfon',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,a:Math.round(p.ang*100)/100,t:S.v.wind,id:p.id});}});
function pyroFistReset(p){if(p.pfZ)pyroFistWhirlEnd(p);p.pfist=0;p.pfW=0;p.pfSl=0;p.pfD=null;p.pfN=0;p.pfLast=-9;p.pfCut=0;p.kindleF=0;p.pfHit=0;p.pfHg=0;if(p.pfStp){p.pfStp=0;p.dash=0;p.dashSp=0;}}
function pyroFistEnd(p,early){const left=early?Math.max(0,p.pfist):0,i=p.kitIds?p.kitIds.indexOf('flamefist'):-1;
  if(i>=0){const k=SLOTK[i],full=FISTF.cd*p.buffs.cdr;p.cd[k]=Math.max(0,full-left-(p.pfCut||0));p.cdMax[k]=full;}
  p.pfist=0;p.pfSl=0;p.pfD=null;p.pfCut=0;
  emit({k:'efx',z:'pfoff',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,id:p.id});}
function pyroFistTick(p,dt){if(!(p.pfW>0||p.pfist>0||p.pfSl>0||p.pfD||p.pfHit>0||p.pfStp||p.pfZ))return;
  if(!p.alive||p.downed){pyroFistReset(p);return;}
  const V=FISTF.v;
  if(p.pfW>0){p.pfW-=dt;p.inv=Math.max(p.inv,0.05);if(p.pfW<=0){p.pfW=0;p.pfist=V.time;p.pfN=0;p.pfLast=-9;
    emit({k:'efx',z:'pfin',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,id:p.id});}return;}
  if(p.stun>0||p.frz>0){p.pfSl=0;p.pfHit=0;p.pfHg=0;if(p.pfD||p.pfStp){p.pfD=null;p.pfStp=0;p.dash=0;p.dashSp=0;}}
  if(p.pfStp){if(!(p.dash>0))p.pfStp=0;else if(!(p.pfSl>0))for(const t of foesOf(p.team)){if(!pyroFistFoe(p,t,p.z||0))continue;const dx=t.x-p.x,dy=t.y-p.y;   // stop the step at the foe in front
    if(Math.hypot(dx,dy)<(t.r||PR)+PR+6&&dx*p.dashX+dy*p.dashY>0){p.dash=0;p.dashSp=0;p.pfStp=0;break;}}}
  if(p.pfHit>0){p.pfHit-=dt;if(p.pfHit<=0){p.pfHit=0;pyroFistPunch(p,p.pfHitN||1);}}
  if(p.pfSl>0){p.pfSl-=dt;if(p.pfSl<=0){p.pfSl=0;pyroFistSlam(p);}}
  if(p.pfD)pyroFistDashTick(p,dt);
  if(p.pfZ)pyroFistWhirlTick(p,dt);
  if(p.pfist>0){p.pfist-=dt;if(p.pfist<=0){if(p.pfD||p.pfSl>0||p.pfHit>0||p.pfZ)p.pfist=1e-3;else pyroFistEnd(p,0);}}}   // a dash punch / ground punch in progress finishes first
// fist form left click: held = punches in a row with a rhythm, each one steps forward (user 2026-12-10): 1 = left uppercut,
//  2 = right punch coming down, 3 = spin round once then punch the ground. Stops for 'reset' s = back to punch 1
function pyroFistBasic(p,inp,setCd){const V=FISTF.v;
  if(!inp.fire||p.cd.basic>0||p.pfSl>0||p.pfD||p.pfZ||p.gl)return;
  const n=G.time-(p.pfLast??-9)<V.reset?(p.pfN%3)+1:1;p.pfN=n;p.pfLast=G.time;
  if(n<3){p.pfHit=V.hitT;p.pfHitN=n;pyroFistStep(p,V.stepD,V.stepT);setCd('basic',V.gap);emit({k:'sk',id:p.id,s:n===1?'pf_up':'pf_down'});}
  else{p.pfSl=V.slamWind;const T=V.slamWind*0.9;pyroFistStep(p,pyroFistLand(p,V),T);   // punch 3 (user 2026-12-10, like the reference clip): hop up hopH, spin in the air, land on the slam
    if(!p.gl&&!(p.root>0)&&V.hopH>0){p.pfHg=8*V.hopH/(T*T);p.vz=4*V.hopH/T;}
    setCd('basic',V.slamWind+V.slamRec);emit({k:'sk',id:p.id,s:'pf_spin'});   // hop uses its own gravity (js/11) so it lands at T
    emit({k:'efx',z:'pfspin',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,t:V.slamWind,id:p.id});}}
// Fire Whirl (fist form, Kindle slot; user 2026-12-10: like the ultimate of Zill in RoV, own name/look): the body turns into a
//  whirl of fire, can't be hurt, and blinks from foe to foe within zR, zHits hits of zDmg every zEvery s (one foe = gets all of
//  them, circling round it). Ends early when nobody is left in reach. No foe in reach = can't cast (no cooldown). No ragdoll
function pyroFistFoesNear(p,x,y,R){const z=p.z||0,o=[];for(const t of foesOf(p.team)){if(!pyroFistFoe(p,t,z))continue;const d=Math.hypot(t.x-x,t.y-y);
  if(d<=R+(t.r||PR)&&!aimClip(x,y,z+1.2,{x:t.x,y:t.y},0).hit)o.push([t,d]);}return o;}
function pyroFistWhirl(p){const V=FISTF.v;if(p.pfZ||p.pfD||p.pfSl>0||p.gl||p.pfW>0)return false;if(!pyroFistFoesNear(p,p.x,p.y,V.zR).length)return false;
  p.pfZ={n:V.zHits,next:V.zFirst,end:0,last:null,off:0,cnt:new Map()};p.pfHit=0;p.pfSl=0;if(p.pfStp){p.pfStp=0;p.dash=0;p.dashSp=0;}p.shieldOn=false;p.chg=-1;p.inv=Math.max(p.inv||0,0.1);
  emit({k:'efx',z:'pfzon',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,t:V.zFirst+V.zEvery*(V.zHits-1)+V.zEnd,id:p.id});}
function pyroFistWhirlTick(p,dt){const Z=p.pfZ,V=FISTF.v;p.inv=Math.max(p.inv||0,0.1);p.vz=0;
  if(Z.end>0){Z.end-=dt;if(Z.end<=0)pyroFistWhirlEnd(p);return;}
  Z.next-=dt;if(Z.next>0)return;Z.next+=V.zEvery;
  const C=pyroFistFoesNear(p,p.x,p.y,V.zR);if(!C.length){Z.end=0.12;return;}
  const k=q=>(Z.cnt.get(q)||0)*2+(q===Z.last?1:0);C.sort((a,b)=>k(a[0])-k(b[0])||a[1]-b[1]);const t=C[0][0];Z.cnt.set(t,(Z.cnt.get(t)||0)+1);   // spread over everyone in reach (fewest hits first), then the nearest
  const x0=p.x,y0=p.y;Z.off+=t===Z.last?2.3:0;if(t!==Z.last)Z.off=Math.atan2(p.y-t.y,p.x-t.x);Z.last=t;
  const rr=(t.r||PR)+PR+4;p.x=t.x+Math.cos(Z.off)*rr;p.y=t.y+Math.sin(Z.off)*rr;collideWorld(p,PR,p.z);
  const tz=t.isE?(t.h||0):(t.z||0),gh=groundH(p.x,p.y,tz+1.5);p.z=Math.max(gh,tz);p.vx=p.vy=0;p.ang=Math.atan2(t.y-p.y,t.x-p.x);
  aoeHit(p,t,V.zDmg);
  emit({k:'efx',z:'pfzhit',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,x0:Math.round(x0),y0:Math.round(y0),tx:Math.round(t.x),ty:Math.round(t.y),a:Math.round(p.ang*100)/100,id:p.id});
  if(--Z.n<=0)Z.end=V.zEnd;}
function pyroFistWhirlEnd(p){p.pfZ=null;p.chg=-1;emit({k:'efx',z:'pfzoff',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,id:p.id});}
// short step forward with a punch (host dash movement, walls collide; js/15-modes hides the dash fire tail while p.pfStp)
function pyroFistStep(p,d,t){if(p.gl||p.root>0||p.pfD||!(d>0)||!(t>0))return;const a=p.ang;p.pfStp=1;p.dash=t;p.dashSp=d/t;p.dashX=Math.cos(a);p.dashY=Math.sin(a);}
// punch 3 jump length (user 2026-12-10: jump forward and smash onto the foe): land slamOn short of the nearest foe's centre in front (same pick as the js/33 marker), else the full slamStep
function pyroFistLand(p,V){const a=p.ang,z=p.z||0;let bd=1e9;for(const t of foesOf(p.team)){if(!pyroFistFoe(p,t,z))continue;const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy),r=t.r||PR;
  if(d>V.reach+r||(d>r&&Math.abs(angDiff(Math.atan2(dy,dx),a))>V.arc))continue;if(d<bd)bd=d;}return bd<1e9?Math.max(0,Math.min(V.slamStep,bd-V.slamOn)):V.slamStep;}
function pyroFistFoe(p,t,z){return !(t.dead||t.alive===false||t.downed||t.gh)&&Math.abs((t.isE?(t.h||0):(t.z||0))-z)<2.2;}
function pyroFistPunch(p,n){const V=FISTF.v,a=p.ang,ca=Math.cos(a),sa=Math.sin(a),z=p.z||0;let hit=0;
  for(const t of foesOf(p.team)){if(!pyroFistFoe(p,t,z))continue;const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy),r=t.r||PR;
    if(d>V.reach+r||(d>r&&Math.abs(angDiff(Math.atan2(dy,dx),a))>V.arc))continue;aoeHit(p,t,V.p1);hit=1;}   // reach = Frost sword (6 m); no aim-height check (user 2026-12-10: in the red fan = hit, wherever the camera looks)
  emit({k:'efx',z:'pfpunch',x:Math.round(p.x+ca*28),y:Math.round(p.y+sa*28),h:Math.round((z+(n===1?1.3:1.15))*10)/10,a:Math.round(a*100)/100,n,u:n===1?1:-1,f:hit,id:p.id});   // u: uppercut fire goes up, punch 2 goes down
  damageEnv(p.x+ca*28,p.y+sa*28,26,V.env*0.5,p.id,'fireblast',z+1);}
function pyroFistSlam(p){p.pfHg=0;const V=FISTF.v,a=p.ang,cx=p.x+Math.cos(a)*V.slamOff,cy=p.y+Math.sin(a)*V.slamOff,gh=groundH(cx,cy,(p.z||0)+1);
  for(const t of foesIn(p.team,cx,cy,V.slamR,gh+2.6,gh-1.5))if(!(t.dead||t.alive===false||t.downed||t.gh)){aoeHit(p,t,V.p3);addSlow(t,V.slowF,V.slowT);}   // ground punch slows (user 2026-12-10)
  emit({k:'efx',z:'pfslam',x:Math.round(cx),y:Math.round(cy),h:Math.round(gh*10)/10,r:V.slamR,a:Math.round(a*100)/100,id:p.id});
  damageEnv(cx,cy,V.slamR,V.env,p.id,'fireblast',gh);}
// dash punch: rush forward up to `dash` units in dashT s; the first foe met in front stops it and takes the punch, else it punches at the end
function pyroFistDash(p){const V=FISTF.v;if(p.pfD||p.pfSl>0||p.gl)return false;const a=p.ang;p.pfStp=0;
  p.pfD={a,t:V.dashT,hit:null};p.dash=V.dashT;p.dashSp=V.dash/V.dashT;p.dashX=Math.cos(a);p.dashY=Math.sin(a);p.shieldOn=false;p.chg=0;
  emit({k:'sk',id:p.id,s:'pf_dash'});
  emit({k:'efx',z:'pfdash',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,a:Math.round(a*100)/100,t:V.dashT,id:p.id});}
function pyroFistDashTick(p,dt){const D=p.pfD,V=FISTF.v,ca=Math.cos(D.a),sa=Math.sin(D.a),z=p.z||0,step=V.dash/V.dashT*dt+6;D.t-=dt;
  let best=null,bd=1e9;
  for(const t of foesOf(p.team)){if(!pyroFistFoe(p,t,z))continue;const dx=t.x-p.x,dy=t.y-p.y,al=dx*ca+dy*sa,lat=Math.abs(-dx*sa+dy*ca),r=t.r||PR;
    if(al<-r||al>step+r+PR+8||lat>r+PR*0.9)continue;if(al<bd){bd=al;best=t;}}
  if(best){const r=best.r||PR,k=Math.max(0,bd-r-PR-2);p.x+=ca*k;p.y+=sa*k;if(!p.gh)collideWorld(p,PR,p.z);pyroFistDashHit(p,best);return;}
  if(D.t<=0||!(p.dash>0))pyroFistDashHit(p,null);}
function pyroFistDashHit(p,t){const V=FISTF.v,D=p.pfD,a=D.a,ca=Math.cos(a),sa=Math.sin(a),z=p.z||0;p.pfD=null;p.dash=0;p.dashSp=0;
  let kills=0;const dead=q=>q.dead||q.downed||!(q.hp>0);
  if(!t){let bd=1e9;for(const q of foesOf(p.team)){if(!pyroFistFoe(p,q,z))continue;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy),r=q.r||PR;   // missed on the way: punch whoever is in reach at the end
    if(d>V.reach+r||(d>r&&Math.abs(angDiff(Math.atan2(dy,dx),a))>V.arc))continue;if(d<bd){bd=d;t=q;}}}
  if(t){const was=!dead(t);aoeHit(p,t,V.dashDmg);if(was&&dead(t))kills++;}
  const fx=p.x+ca*28,fy=p.y+sa*28,fh=z+1.35;   // fire fan out of the fist, forward: everyone in it but the punched foe
  for(const q of foesOf(p.team)){if(q===t||!pyroFistFoe(p,q,z))continue;const dx=q.x-fx,dy=q.y-fy,d=Math.hypot(dx,dy),r=q.r||PR;
    if(d>V.fanR+r||(d>r&&Math.abs(angDiff(Math.atan2(dy,dx),a))>V.fanA+Math.atan(r/Math.max(d,1))))continue;
    if(aimClip(fx,fy,fh,{x:q.x,y:q.y},0).hit)continue;const was=!dead(q);aoeHit(p,q,V.fanDmg);if(was&&dead(q))kills++;}
  if(kills)p.pfCut=(p.pfCut||0)+V.killCut;   // a kill (one or more) cuts the cooldown once
  emit({k:'efx',z:'pfdhit',x:Math.round(fx),y:Math.round(fy),h:Math.round(fh*10)/10,a:Math.round(a*100)/100,r:V.fanR,w:V.fanA,f:t?1:0,kl:kills||undefined,id:p.id});
  damageEnv(fx,fy,40,V.env,p.id,'fireblast',z+1);}
const RINGE=defSpell(0,{id:'ringofembers',v:{range:400,r:170,time:4,delay:0.3,fire:3,fireEv:1,slow:0.7,slowT:2,hitCd:1,wallH:3.6},vn:{range:'ระยะวาง',r:'รัศมีวง',time:'อยู่นาน (วิ)',delay:'อุกกาบาตตก (วิ)',fire:'เดินทะลุขอบ • ติดไฟ (วิ)',fireEv:'ติดไฟ • เพิ่ม Burn ทุก (วิ)',slow:'เดินทะลุขอบ • ความเร็ว (เท่า)',slowT:'เดินทะลุขอบ • ช้านาน (วิ)',hitCd:'โดนซ้ำได้ทุก (วิ)',wallH:'ความสูงกำแพง (ม.)'},role:'control',n:'Ring of Embers',ic:'⭕',cd:14,d:'อุกกาบาตไฟตกลงที่จุดเล็ง (ระยะ ~400) ไม่มีดาเมจ แล้วกลายเป็นวงเพลิง (รัศมี ~170) นาน 4 วิ — เดินทะลุกำแพงไฟได้ แต่ศัตรูที่เดินผ่าน (ออกหรือเข้า) ติดไฟ 3 วิ (Burn เพิ่มทุก 1 วิ) และช้าลง 30% 2 วิ • ร่างหมัด: ช่องนี้ = พุ่งต่อย',fx:'เดินผ่านกำแพงไฟ (ออกหรือเข้า) = ติดไฟ 3 วิ + ช้าลง 30% 2 วิ • โดนซ้ำได้ทุก 1 วิ • กำแพงมีความสูง: บินสูงกว่ากำแพงผ่านได้ไม่โดน',
  cdOf:p=>p.pfD?FISTF.v.dashCd:RINGE.cd,skOf:p=>p.pfD?'pf_dash':'ringofembers',   // fist form: same slot = dash punch (own cooldown + pose)
  cast(p,S){if(p.pfist>0)return pyroFistDash(p);if(p.pfW>0)return false;   // back in skill 4 (user 2026-12-10: "เอาสกิลขังมาเหมือนเดิม")
    const V=S.v,q=aimPoint(p,V.range);
    // อุกกาบาตไฟตกลงจุดที่วาง ~0.3 วิ → ตกถึงพื้น = 10 ดาเมจครั้งเดียว (ผู้เล่นสั่ง 2026-10-19) แล้ววงไฟค่อยเริ่ม (กับดักเริ่มช้าลง 0.3 วิ)
    const rz=surfH(p,q.x,q.y);(G.erings||(G.erings=[])).push({x:q.x,y:q.y,z:rz,r:V.r,t:V.time,del:V.delay,owner:p.id,team:p.team,side:new Map(),cd:new Map()});
    emit({k:'efx',z:'ermet',x:q.x,y:q.y,h:rz+0.2,r:V.r,t:V.delay,id:p.id});
  }});
const BLAZEF=defSpell(0,{id:'blazeform',v:{time:8,heatCast:1.5,heatFill:1.5,heatMul:1.5,dmgUp:1.15,spdUp:1.25,taken:1.25,r:200,aura:1.05,burn:1},vn:{time:'อยู่นาน (วิ)',heatCast:'ร่ายแล้วได้ Heat (ขั้น)',heatFill:'Heat ที่ได้ค่อย ๆ ขึ้นใน (วิ)',heatMul:'ระหว่างร่าง ตีโดนได้ Heat (เท่า)',dmgUp:'ดาเมจเรา (เท่า)',spdUp:'เดินเร็ว (เท่า)',taken:'รับดาเมจ (เท่า)',r:'รัศมีออร่า',aura:'ออร่า • ดาเมจทุก 0.5 วิ',burn:'ออร่า • Burning ครั้งแรก'},role:'utility',n:'Blazeform',ic:'🔥',cd:20,d:'กลายร่างเปลวไฟ 8 วิ: ดาเมจทุกสกิล (รวมเผา Burning) +15% • เดินเร็ว +25% • ออร่าไฟรอบตัว (รัศมี ~200) เผา ~2/วิ • ศัตรูที่โดนออร่าครั้งแรก +1 Burning (คนละ 1 ชั้นต่อการใช้ 1 ครั้ง) • ร่ายแล้ว Heat ค่อย ๆ ขึ้น 1.5 ขั้นใน 1.5 วิ • ระหว่างร่าง ตีโดนศัตรูได้ Heat x1.5 (บัฟซ้อนกับ Heat) • แลกกับ: โดนดาเมจเพิ่ม 25% ระหว่างร่าง',fx:'ผลเสีย: เรารับดาเมจ +25% ระหว่างนั้น',
  cast(p,S){p.blaze=S.v.time;p.blzFill=S.v.heatFill;p.blzTk=0;p.blzN=0;p.blzHit=new Set();emit({k:'efx',z:'blaze',x:p.x,y:p.y,h:p.z+1,id:p.id});}});
const SNAP=defSpell(0,{id:'ignitionsnap',v:{range:500,windup:0.6,dmg:12,heal:4},vn:{range:'ระยะ',windup:'ท่าเตรียม (วิ)',dmg:'ดาเมจต่อชั้น Burning',heal:'ฮีลต่อชั้น Burning'},role:'finisher',n:'Ignition Snap',ic:'🫰',cd:15,d:'ท่าเตรียม 0.6 วิ แล้วดีดนิ้ว: ศัตรูทุกคนที่มี Burning ในระยะ 500 ระเบิดพร้อมกัน ชั้นละ 12 ดาเมจ ฮีลเราชั้นละ 4 แล้ว Burning หมด (ไม่ต้องเล็ง)',fx:'15 ดาเมจต่อ 1 ชั้น Burning (5 ชั้น = 75) และฮีลเรา 8 ต่อชั้น แล้วใช้ Burning หมด • ไม่มีใครติดไฟในระยะ = ไม่เสียคูลดาวน์',
  cast(p,S){
    if(!foesOf(p.team).some(t=>t.brn>0&&Math.hypot(t.x-p.x,t.y-p.y)<S.v.range))return false;
    p.snapT=S.v.windup;emit({k:'efx',z:'snapwind',x:p.x,y:p.y,h:p.z+1.4,id:p.id});
  }});
// อัลติใหม่ (ผู้ใช้ 2026-11-14): ระเบิดรอบตัว รัศมี 350 ไม่มีดาเมจ • ศัตรูที่โดนติด On Fire 9 วิ (ดับไม่ได้) = Burning +1 ทุก 1.5 วิ
//   • Heat เต็มทันที + รีคูลดาวน์ Ignition Snap → รอ Burning ขึ้นแล้ว Snap ทีเดียวทั้งทีม  (ร่างยักษ์เดิม colossusTick ไม่ได้ใช้แล้ว)
const COLOS=defSpell(0,{id:'colossus',v:{wind:1.2,r:520,time:9,every:1.5},vn:{wind:'ชูไม้ชาร์จก่อนระเบิด (วิ)',r:'รัศมีระเบิด',time:'On Fire นาน (วิ)',every:'Burning +1 ทุก (วิ)'},role:'ult',n:'Inferno Nova',ic:'👹',cd:0,ult:true,d:'เวทโบราณสายไฟ: ระเบิดไฟรอบตัว (รัศมี ~520) ไม่มีดาเมจ — ศัตรูที่โดนติด On Fire 9 วิ (ดับไม่ได้) Burning +1 ทุก 1.5 วิ • Heat เต็มทันที และ Ignition Snap พร้อมใช้ทันที',fx:'ศัตรูโดน +1 Burning ทันที แล้ว +1 ทุก 1.5 วิ (ถึง 6 ชั้น) • Snap ตอน Heat เต็ม 6 ชั้น = 180 ดาเมจ',
  // ชูไม้ขึ้นฟ้า ปลายไม้ชาร์จไฟสว่าง (wind วิ) แล้วระเบิดออกจากปลายไม้ (ผู้ใช้ 2026-11-14) — ไม่มีพื้นแตก
  cast(p,S){p.novaT=S.v.wind;emit({k:'efx',z:'novawind',x:p.x,y:p.y,h:p.z,t:S.v.wind,id:p.id});}});
function pyroNova(p){const V=COLOS.v;emit({k:'efx',z:'infnova',x:p.x,y:p.y,h:p.z,r:V.r,id:p.id});
  for(const t of foesIn(p.team,p.x,p.y,V.r,p.z+6,p.z-6)){if(!t.isE&&!t.isM&&t.inv>0)continue;addOnFire(t,V.time,V.every,p.id);}
  p.fheat=PHEAT.per*PHEAT.max;p.fheatT=G.time;
  for(let i=0;i<4;i++)if(p.kitIds[i]==='ignitionsnap'){const k=SLOTK[i];p.cd[k]=0;}
}
function pyroSnap(p){const full=pyroHeatLv(p)>=PHEAT.max;p.fheat=0;
  emit({k:'efx',z:'snap',x:p.x,y:p.y,h:p.z+1.6,id:p.id});
  let hits=0,kills=0,stk=0;
  for(const t of foesOf(p.team)){
    if(!(t.brn>0)||Math.hypot(t.x-p.x,t.y-p.y)>SNAP.v.range)continue;
    const n=t.brn|0,D=full?PHEAT.snapDmg:SNAP.v.dmg,H=full?PHEAT.snapHeal:SNAP.v.heal;
    if(aoeHit(p,t,D*n)){t.brn=0;t.brnT=0;healT(p,H*n);hits++;stk+=n;if(t.dead||t.downed||!(t.hp>0))kills++;}   // เนิร์ฟ 2026-10-27 (ผู้ใช้): 25→20→16→15 ดาเมจ, ฮีล 20→10→8 ต่อชั้น
    emit({k:'efx',z:'snapboom',x:t.x,y:t.y,h:cH(t),n,f:full?1:0});
  }
  // จบการดีดนิ้ว: บอกผลรวม (ภาพ/เสียงจังหวะสะใจ + ป้ายบนจอคนดีด)
  if(hits)emit({k:'efx',z:'snapfin',x:p.x,y:p.y,h:p.z,id:p.id,n:hits,kl:kills,s:stk,f:full?1:0});
}
// อัลติ: ลอย/ยิงหน้าไม้ไฟ (คลิกซ้าย) • ใช้แทนการยิงปกติ/โล่/พุ่ง/คาถาระหว่างร่างยักษ์
function colossusTick(p,inp,dt){
  const V=COLOS.v;p.colCd-=dt;
  if(!inp.fire||p.colCd>0||!(p.colN>0))return;
  let q=null,bs=1e9;
  for(const t of foesOf(p.team)){const dx=t.x-p.x,dy=t.y-p.y,dd=Math.hypot(dx,dy);if(dd>V.range||dd<1)continue;const da=Math.abs(angDiff(Math.atan2(dy,dx),p.ang));if(da<0.3&&da+dd/4000<bs){bs=da+dd/4000;q={x:t.x,y:t.y};}}
  if(!q){const r=aimRay3(p,p.z+4.2,V.range);if(r){q=r;q.free=1;}}   // ไม่ล็อกศัตรู = ยิงตามเป้ากลางจอ 3 มิติ (ชนพื้น/บ้าน/สุดระยะกลางอากาศ)
  if(!q){const ap=(inp.ap||0),H=p.z+4;let d=V.range;if(ap<-0.03)d=Math.min(V.range,H*20/Math.tan(-ap));d=Math.max(120,d);q={x:p.x+Math.cos(p.ang)*d,y:p.y+Math.sin(p.ang)*d};}
  q.x=clamp(q.x,40,MW-40);q.y=clamp(q.y,40,MH-40);
  if(!q.free){const c=aimClip(p.x,p.y,p.z+4.2,q,0);q.x=c.x;q.y=c.y;q.h=c.hit?c.h:surfH(p,q.x,q.y,p.z+1);}   // ชนบ้านก่อน = ระเบิดที่ผนัง
  p.colN--;p.colCd=V.gap;
  const fx=p.x+Math.cos(p.ang)*30,fy=p.y+Math.sin(p.ang)*30,tt=Math.hypot(q.x-fx,q.y-fy,(q.h-p.z-4.2)*20)/1800+0.08,qh=Math.round(q.h*10)/10;
  emit({k:'efx',z:'colbolt',x:fx,y:fy,h:p.z+4.2,x2:q.x,y2:q.y,h2:qh,t:tt,id:p.id});
  G.strikes.push({x:q.x,y:q.y,r:V.r,t:tt,fn:s=>{
    emit({k:'efx',z:'colboom',x:s.x,y:s.y,h:qh+0.3,r:V.r});
    for(const t of foesIn(p.team,s.x,s.y,V.r,q.h+6))if((t.isE?(t.h||0):(t.z||0))>q.h-6)aoeHit(p,t,V.dmg,t=>{addBurn(t,V.burn,p.id);addXBurn(t,p.id);});
    damageEnv(s.x,s.y,V.r,V.env,p.id,'fireblast',q.h);   // พังบ้าน/ลัง
  }});
  if(p.colN<=0)p.colos=Math.min(p.colos,0.5);
}
function updateERings(dt){
  if(!G.erings||!G.erings.length)return;
  const V=RINGE.v;for(const R of G.erings){
    if(R.del>0){R.del-=dt;if(R.del>0)continue;
      // meteor has no damage; the wall burns + slows whoever walks through it
      emit({k:'efx',z:'ering',x:R.x,y:R.y,h:R.z+0.2,r:R.r,t:R.t});continue;}
    R.t-=dt;
    for(const t of foesOf(R.team)){
      const d=Math.hypot(t.x-R.x,t.y-R.y);
      {const dz=(t.isE?(t.h||0):(t.z||0))-R.z;if(dz>=V.wallH||dz<-1.5){R.side.delete(t);continue;}}   // above the wall or below the ring floor: no effect
      const ins=d<R.r,was=R.side.get(t);R.side.set(t,ins);
      if(was===undefined||was===ins)continue;   // walked through the fire wall (out or in; user 2026-12-01)
      if(R.cd.get(t)>G.time||(!t.isE&&!t.isM&&t.inv>0))continue;R.cd.set(t,G.time+V.hitCd);
      addBurn(t,1,R.owner);addSlow(t,V.slow,V.slowT);   // burning = the one rule (3 s at 2/s, js/03 BRN)emit({k:'efx',z:'eringhit',x:t.x,y:t.y,h:cH(t)});
    }
  }
  G.erings=G.erings.filter(R=>R.t>0);
}
