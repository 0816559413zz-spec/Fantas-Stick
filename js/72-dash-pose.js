// =====================================================================
//  ท่าพุ่ง 3D (ผู้ใช้ 2026-11-05: "บางท่า เช่น Windrift เป็นแบบพุ่งตัว … ตอนนี้ไม่เป็น Animation แค่ยืนร่าย แล้วก็ท่าอื่นที่พุ่ง")
//  ทุกอย่างที่ host ตั้ง p.dash (snapshot ds): Dash ทุกสาย, Windrift, Rock Boost, ดาบเปิดอัลติ Mirror Legion ฯลฯ
//   • ออกตัว: หันตัวไปทางที่พุ่ง โน้มตัว แขนเหวี่ยงไปหลัง ขาก้าวยาว งอเข่า (กลางอากาศ = หดขา)
//   • จบ: เบรกด้วยขาหน้าแล้วคืนท่า • พุ่งถอยหลัง = ท่าถอยหลบ (ไม่หันหลัง) • Mirror Legion = ง้างดาบแล้วฟันตามแรง
//   • Windrift = แบบ Jett ตัวเกือบนอน แขนลู่หลัง → (ถ้ายังลอย = ท่าร่วง) → ลงท่าฮีโร่ เข่าแตะพื้น แล้วลุก
//  ภาพล้วน ไม่แตะ host/snapshot • เรียกจาก syncPlayers (js/35) หลังท่าสกิลทั้งหมด ก่อน rigSync
//  เข่า = หมุนกระดูก shin_R/shin_L ของโมเดลไฟล์เพิ่มจากแอนิเมชัน (แขนขาโค้ดมีแค่ต้นขา)
// =====================================================================
//  ช่อง: 0 โน้มตัว(+หน้า) 1 ยกตัว y 2 แขนขวา x(+หลัง) 3 แขนขวา z 4 แขนซ้าย x 5 แขนซ้าย z
//        6 ต้นขาขวา x(+หลัง) 7 ต้นขาซ้าย x 8 งอเข่าขวา 9 งอเข่าซ้าย 10 เอียงข้าง (b.rotation.z)
const DPOSE={
  run:  [0.42,-0.06, 0.85,-0.35, 0.75, 0.4,  0.55,-0.95, 0.45,1.05, 0],      // พุ่งไปหน้า: ก้าวยาว ขาหลังเตะขึ้น แขนลู่หลัง
  brake:[-0.1,-0.12,-0.55,-0.3,-0.35, 0.55,  0.3,-0.65,  0.75,0.55, 0],      // เบรก: ขาหน้าปักพื้น ตัวตั้ง แขนเหวี่ยงมาหน้ากันล้ม
  back: [-0.3,-0.08,-1.0,-0.4, -0.75, 0.6, -0.45, 0.35,  0.7,0.35, 0],       // ถอยหลบ: ตัวเอนหลัง แขนยื่นหน้า
  tuck: [0.25, 0.05, 0.7,-0.5,  0.6, 0.55, -0.55,-0.95, 1.4,1.5, 0],         // พุ่งกลางอากาศ (Rock Boost กระโดด): หดขา
  wind: [0.7, 0.3, 0.4,-0.45, 0.35, 0.5,  0.15,-0.55,  0.35,1.0, 0],         // Windrift แบบ Jett: ตัวเกือบนอน ขาลากหลัง แขนลู่ตามตัว
  fall: [0.3, 0.02, 0.2,-1.0,   0.1, 1.0,  0.2,-0.7,    0.5,1.15, 0],        // Windrift จบกลางอากาศ: กางแขนทรงตัวรอลง
  hero: [0.55,-0.3,-1.15,-0.25, 0.8, 1.0, -0.4,-1.95,  1.45,1.5, 0.06],      // ลงท่าฮีโร่: เข่าขวาแตะพื้น เท้าซ้ายวางหน้า มือไม้ยันพื้น แขนซ้ายกางหลัง
  slash:[0.38,-0.08, 0.7,-1.05, 0.55, 0.45, 0.5,-0.9,   0.45,1.0, -0.05],    // Mirror Legion: ง้างดาบต่ำไปหลังขวา
  slashF:[0.2,-0.14,-1.35, 0.7,  0.3, 0.6,  0.35,-0.7,  0.6,0.7, 0.08],      // ฟันตามแรงข้ามตัว
  stand:[0.05,-0.04,-0.35,-0.12, 0, 0.15,  0,0,         0.15,0.15, 0],       // ยืนปกติ (ปลายทางคืนท่าหลังถอยหลบ)
  // Storm (user 2026-11-25): dive hand-first - left palm open pointing forward, body low, legs spread wide, right arm back (gold-coated) • [11],[12] = leg spread R/L
  zap:  [0.62,-0.2, 0.95,-0.5, -2.15,0.05, 0.3, 0.2,   0.35,0.3, 0, -0.55,0.55],   // (old hand-first dive, kept for reference)
  // Storm round 2 (user 2026-11-28: no hand forward, backward/side/ult dashes looked wrong): body keeps facing the aim, pose by travel direction
  zapF: [0.55,-0.12, 0.95,-0.35, 0.9, 0.35,  0.55,-0.7,  0.5,1.1, 0, -0.08,0.08],   // forward: lean in, both arms trail back-down, lead knee up
  zapB: [-0.22,-0.18,-0.45,-0.75,-0.45,0.75, -0.35,0.45, 0.9,0.4, 0, -0.2,0.2],    // backward: sit back low, arms out in front for balance, rear leg reaches back
  zapS: [0.28,-0.16, 0.55,-0.95, 0.55,0.95,  0.15,-0.15, 0.6,0.6, 0.28, -0.55,0.55],// sideways: wide legs, arms spread low, lean into the move (roll sign = side)
  bolt: [0.95, 0.55, 1.0,-0.15, 1.0, 0.15,   0.45,0.32,  0.2,0.3, 0, -0.04,0.04],  // God Lightning dash: stretched like a bolt, floating (y up), arms and legs swept back
  // Storm ult Thunder Flash (user 2026-12-02): lightning copy at the start, ready to dash: big forward lean, crouched, legs staggered
  tfReady:[0.6,-0.2, 0.95,-0.3, 0.8,0.3,  0.45,-0.95,  0.5,1.35, 0, -0.1,0.1],
  // shared Dash 1st press (user 2026-12-04): lean toward the move, body keeps facing the aim; mixed by travel angle like zap
  d2F: [0.55,-0.14, 0.95,-0.3, 0.85,0.3,  0.6,-0.8,   0.55,1.15, 0, -0.06,0.06],   // forward: chest in, arms trail back, lead knee up, back leg pushes
  d2B: [-0.4,-0.16,-0.75,-0.55,-0.65,0.6, -0.5,0.5,   1.05,0.35, 0, -0.18,0.18],   // backward: lean back, arms forward for balance, rear leg reaches back
  d2S: [0.18,-0.16, 0.35,-1.0, 0.35,1.0,  0.2,-0.3,   0.8,0.35, 0.38, -0.5,0.5],   // sideways: roll into the move, arms spread, wide legs
  boltB:[-0.55,0.5,-1.2,-0.35,-1.2,0.35,  -0.5,-0.3,  0.5,0.6, 0, -0.15,0.15],  // God Lightning backward: lean back, arms thrust forward, legs tucked forward
};
const DPT={rec:0.32,land:0.62,fallMax:0.9,zapHold:0.12,zapUp:0.3};   // Storm dash: hold the dive pose, then rise back   // เวลา: คืนท่าหลังพุ่ง • ลงท่าฮีโร่ • รอลงพื้นนานสุด
const _dpQ=new THREE.Quaternion(),_dpX=new THREE.Vector3(1,0,0),_dpP=new Array(11).fill(0);
let STANCE_STORM_ZAP=true;   // Storm uses the zap dive dash
function dpMix(A,B,f){const n=Math.max(A.length,B.length);_dpP.length=n;for(let i=0;i<n;i++)_dpP[i]=(A[i]??0)+((B[i]??0)-(A[i]??0))*f;return _dpP;}
// งอเข่าที่กระดูกโมเดล (บวกเพิ่มจากแอนิเมชัน) • ถ้าแอนิเมชันไม่ได้เขียนทับ (ค่าเท่าที่เราตั้งเฟรมก่อน) คืนค่าเดิมก่อน กันหมุนสะสม
function dpKnees(o,kr,kl){
  const m=o.fileModel;if(!m)return;
  let K=o.dpKB;if(!K||K.m!==m){K=o.dpKB=['shin_R','shin_L'].map(n=>{const b=m.getObjectByName(n);return b?{b,base:new THREE.Quaternion(),ap:new THREE.Quaternion(),on:false}:null;});K.m=m;}
  for(let i=0;i<2;i++){const k=K[i];if(!k)continue;const q=k.b.quaternion,a=(i?kl:kr)+(o.lkAdd?o.lkAdd[i]:0);   // + locomotion knees (js/72-loco: landing soak, foot shuffle)
    if(k.on&&q.equals(k.ap))q.copy(k.base);
    if(Math.abs(a)<0.003){k.on=false;continue;}
    k.base.copy(q);q.multiply(_dpQ.setFromAxisAngle(_dpX,a));k.ap.copy(q);k.on=true;}
}
function dpStyle(p){
  if(p.d2&&p.d2[1]===1)return 'd2';
  if(p.wn&&p.wn[6]===2)return 'wind';
  if(p.fr&&(p.fr[3]&16))return 'slash';
  if(getKit(p.id).path===2&&STANCE_STORM_ZAP)return p.sm&&(p.sm[3]&4)?'bolt':'zap';   // สายน้ำแข็งไม่มี Dash แบบพุ่ง (Shift = ไถล) → ds ระหว่าง Mirror Legion = ดาบเปิดอัลติ
  return 'run';
}
const DPDBG={pose:null};   // ดีบัก: WD.DPDBG.pose='hero' = ค้างท่านั้นทุกตัว (ตรวจท่านิ่ง ๆ)
// spin profile for flips (user 2026-12-04): speed ramps up fast (0.3 -> 1 in the first 22%), full speed, then slows a little (to 0.6) at the end
// profile: speed v0 -> 1 over [0,up], full until `down`, then down to v1 at the end. SPINB = Earth backflip: full speed at once, then slows gently; ROLLV = Dash ground roll
const SPINV={v0:0.3,up:0.22,down:0.62,v1:0.6},SPINB={v0:1,up:0.001,down:0.04,v1:0.85},ROLLV={v0:0.7,up:0.12,down:0.7,v1:0.75};
function spinEase(x,V=SPINV){let T=V._t;if(!T){const N=64;T=[0];let a=0;const sm=t=>t*t*(3-2*t);
    for(let i=1;i<=N;i++){const m=(i-0.5)/N,v=m<V.up?V.v0+(1-V.v0)*sm(m/V.up):m<V.down?1:1+(V.v1-1)*sm((m-V.down)/(1-V.down));a+=v;T.push(a);}
    T=V._t=T.map(t=>t/a);}
  x=Math.min(1,Math.max(0,x))*64;const i=Math.min(63,Math.floor(x));return T[i]+(T[i+1]-T[i])*(x-i);}
// shared Dash 2nd press (js/09-dash2, snapshot d2=[angle,2,air time]): jump up and flip toward the dash, legs staggered,
// spin speeds up, full speed, eases a little on the way down; short knee soak on landing (user 2026-12-04)
const D2V={c:0.95,spinStart:0.08,spinEnd:0.6,open:0.58,land:0.32,out:0.3,kAir:30,kLand:14,redirT:0.14},D2SP={v0:1,up:0.001,down:0.18,v1:0.22};   // smooth round (user 2026-12-06): longer, higher flip = same fast spin early (one turn over ~0.27 s), then the body opens and reaches for the floor
const D2R={c:0.95,drop:0.08,sq:0.48,land:0.2,landRun:0.1,tuck:-0.8};   // Dash 1 roll: pivot = tucked ball centre, sunk so the ball rides on the floor • stand-up time (shorter when running out of it)   // flip (user 2026-12-05): jump first, then a hard fast spin that slows as it finishes; heavy arc (DASH2.grav), every limb eased in/out
const _d2Q=new THREE.Quaternion(),_d2K=new THREE.Vector3(),_d2V=new THREE.Vector3();
function d2Limbs(o){return [o.armR.rotation,o.armL.rotation,o.legs[0].rotation,o.legs[1].rotation];}
function d2Ease(o,S,dt,k){   // damp every limb from last frame's pose toward this frame's target: no snaps going in, landing or going out
  const A=d2Limbs(o),f=1-Math.exp(-dt*k),cur=[];for(const r of A)cur.push(r.x,r.y,r.z);cur.push(o.b.rotation.x,o.b.position.y,S.kr||0,S.kl||0);
  if(S.pv)for(let i=0;i<cur.length;i++)cur[i]=S.pv[i]+(cur[i]-S.pv[i])*f;
  S.pv=cur;let j=0;for(const r of A){r.x=cur[j++];r.y=cur[j++];r.z=cur[j++];}o.b.rotation.x=cur[j++];o.b.position.y=cur[j++];dpKnees(o,cur[j++],cur[j++]);}
function dash2Flip(o,p,dt){
  const on=p.d2&&p.d2[1]>=2;let S=o.d2s;if(on&&p.al&&(!S||S.k!==p.d2[3]))S=o.d2s={t:0,a:p.d2[0],k:p.d2[3],roll:p.d2[1]===3,dur:p.d2[1]===3?Math.max(0.3,p.d2[2]||0.42):Math.max(0.2,p.d2[2]||0.35)};   // k = event id: a new dash restarts even if the last one is still settling
  if(S&&on&&p.d2[4]!==undefined&&S.a2===undefined){S.a2=p.d2[4];S.a0=S.a;S.rt=0;}   // flip redirect (host js/09-dash2): turn the spin axis toward the new direction
  if(S&&S.a2!==undefined&&S.rt<1){S.rt=Math.min(1,S.rt+dt/D2V.redirT);S.a=S.a0+angDiff(S.a2,S.a0)*_cs(S.rt);}
  if(S&&S.roll)return dash2Roll(o,p,dt,S,on);
  if(!S)return false;
  const g=o.g;
  if(!S.pv){const A=d2Limbs(o),b=[];for(const r of A)b.push(r.x,r.y,r.z);b.push(o.b.rotation.x,o.b.position.y,0,0);S.pv=b;}   // start from the pose we were in
  if(!p.al||S.t>S.dur+D2V.land+D2V.out){g.rotation.x=0;g.rotation.z=0;if(!on)o.d2s=null;else S.t=1e9;return false;}
  S.t+=dt;const u=Math.min(1,S.t/S.dur);
  if(S.t>=S.dur+D2V.land){   // back to the normal pose: leave the base pose as it is and ease the limbs into it
    g.rotation.x=0;g.rotation.z=0;o.dp=null;S.kr=0;S.kl=0;d2Ease(o,S,dt,D2V.kLand);return true;}
  if(S.t>=S.dur){   // landed: knees soak up the drop, arms out for balance, then stand
    g.rotation.x=0;g.rotation.z=0;const k=(S.t-S.dur)/D2V.land,c=k<0.25?_cs(k/0.25):1-_cs((k-0.25)/0.75);
    o.dp=null;o.b.position.y-=0.3*c;o.b.rotation.x+=0.3*c;o.legs[0].rotation.x=-0.55*c;o.legs[1].rotation.x=0.3*c;o.legs[0].rotation.z=-0.12*c;o.legs[1].rotation.z=0.12*c;S.kr=1.45*c;S.kl=1.1*c;
    const R=o.armR.rotation,L=o.armL.rotation;R.x=-0.7*c;R.z=-0.3-0.5*c;L.x=-0.6*c;L.z=0.3+0.5*c;
    d2Ease(o,S,dt,D2V.kLand);return true;}
  const c01=x=>Math.min(1,Math.max(0,x)),jump=1-_cs(c01(u/D2V.spinStart)),open=_cs(c01((u-D2V.open)/0.22)),tw=_cs(c01((u-D2V.spinStart*0.6)/0.1))*(1-open);
  const turn=spinEase((u-D2V.spinStart)/(D2V.spinEnd-D2V.spinStart),D2SP),ang=Math.PI*2*turn;
  g.rotation.set(0,g.rotation.y,0);
  const dx=Math.cos(S.a),dz=Math.sin(S.a);_d2K.set(dz,0,-dx);_d2Q.setFromAxisAngle(_d2K,ang);g.quaternion.premultiply(_d2Q);   // axis = up x dir: the head rolls toward the dash
  _d2V.set(0,D2V.c,0).applyQuaternion(_d2Q);g.position.x-=_d2V.x;g.position.y+=D2V.c-_d2V.y;g.position.z-=_d2V.z;   // spin around the waist
  o.dp=null;o.clRigid=2;o.bz=1;
  // take-off: arms swing up, body long; then a tight tuck (knees up, arms in, back curled); opens into the landing pose at the end
  const R=o.armR.rotation,L=o.armL.rotation;
  R.x=-2.1*jump-0.9*tw-0.7*open;R.z=-0.25*jump+0.05*tw-0.8*open;L.x=-1.9*jump-0.8*tw-0.6*open;L.z=0.25*jump-0.05*tw+0.8*open;
  o.b.rotation.x=-0.12*jump+0.42*tw;
  o.legs[0].rotation.x=-1.5*tw-0.35*open;o.legs[1].rotation.x=-1.2*tw+0.2*open;o.legs[0].rotation.z=-0.06*tw;o.legs[1].rotation.z=0.06*tw;
  S.kr=1.7*tw+0.5*open;S.kl=1.5*tw+0.3*open;if(o.ring)o.ring.visible=false;
  d2Ease(o,S,dt,D2V.kAir);
  return true;
}
function dash2Roll(o,p,dt,S,on){
  const g=o.g;if(!p.al||S.t>S.dur+D2R.land){g.rotation.x=0;g.rotation.z=0;if(!on)o.d2s=null;else S.t=1e9;return false;}
  S.t+=dt;const u=Math.min(1,S.t/S.dur);
  if(S.t>=S.dur){g.rotation.x=0;g.rotation.z=0;if(S.run===undefined)S.run=(p.wv||0)>0&&Math.hypot(o.svx||0,o.svz||0)>2;const LT=S.run?D2R.landRun:D2R.land;if(S.t>S.dur+LT){if(!on)o.d2s=null;else S.t=1e9;return false;}const c=1-_cs((S.t-S.dur)/LT);   // stand up from the crouch (running = straight into the run)
    o.dp=null;o.b.position.y-=0.34*c;o.b.rotation.x+=0.32*c;o.legs[0].rotation.x=-0.55*c;o.legs[1].rotation.x=0.3*c;o.legs[0].rotation.z=-0.12*c;o.legs[1].rotation.z=0.12*c;dpKnees(o,1.45*c,1.1*c);
    const R=o.armR.rotation,L=o.armL.rotation;R.x=lerp(R.x,-0.7,c);R.z=lerp(R.z,-0.8,c);L.x=lerp(L.x,-0.6,c);L.z=lerp(L.z,0.8,c);return true;}
  const turn=spinEase((u-0.02)/0.8,ROLLV),ang=Math.PI*2*turn,ball=u<0.12?_cs(u/0.12):u<0.85?1:1-_cs((u-0.85)/0.15);
  g.rotation.set(0,g.rotation.y,0);
  const dx=Math.cos(S.a),dz=Math.sin(S.a);_d2K.set(dz,0,-dx);_d2Q.setFromAxisAngle(_d2K,ang);g.quaternion.premultiply(_d2Q);
  const sq=1-D2R.sq*ball,c=D2R.c*sq;g.scale.set(1+0.12*ball,sq,1+0.12*ball);o.rlSc=1;   // squash along the body = tight ball (the long robe cannot fold)
  _d2V.set(0,c,0).applyQuaternion(_d2Q);g.position.x-=_d2V.x;g.position.y+=c-_d2V.y-D2R.drop*ball;g.position.z-=_d2V.z;   // roll around the tucked ball centre, sunk so the ball rides on the floor
  o.clRigid=2;o.dp=null;o.bz=1;o.clTuck=D2R.tuck*ball;o.b.rotation.x=1.25*ball;o.b.position.y-=0.12*ball;   // chest folded down onto the knees = small ball
  const cr=1-ball;o.b.position.y-=0.34*cr*(u>0.5?1:0);o.legs[0].rotation.x=-1.9*ball-0.55*cr*(u>0.5?1:0);o.legs[1].rotation.x=-1.5*ball+0.3*cr*(u>0.5?1:0);o.legs[0].rotation.z=-0.05*ball;o.legs[1].rotation.z=0.1*ball;
  dpKnees(o,2.2*ball+(u>0.5?1.45*cr:0),1.9*ball+(u>0.5?1.1*cr:0));   // knees to chest (one a bit ahead), opening into the crouch at the end
  const R=o.armR.rotation,L=o.armL.rotation;R.x=lerp(R.x,-1.3,ball);R.z=lerp(R.z,-0.35,ball);L.x=lerp(L.x,-1.1,ball);L.z=lerp(L.z,0.35,ball);
  if(o.ring)o.ring.visible=false;return true;
}
function dashPose(o,p,dt,now){
  if(o.rlSc){o.g.scale.set(1,1,1);o.rlSc=0;}   // undo last frame's roll squash
  if(ledgePose(o,p,dt,now))return;   // hanging / pulling up (js/72-loco)
  if(dash2Flip(o,p,dt))return;
  if(o.tfl){o.dp=null;dpApply(o,DPOSE.tfReady,1,1,1,0);return;}   // Thunder Flash lightning copy pose (js/20)
  if(o.wkn){if(o.dp)o.dp=null;dpKnees(o,o.wkn[0],o.wkn[1]);o.wkn=null;return;}if(o.wsl){if(o.dp)o.dp=null;dpKnees(o,o.wsl.kn||0,o.wsl.kl||0);return;}   // Slipstream มีท่า 4 ทิศของตัวเอง (windLatePose)
  if(DPDBG.pose&&DPOSE[DPDBG.pose]){o.dp=null;dpApply(o,DPOSE[DPDBG.pose],1,1,1,0);return;}
  let S=o.dp;
  if(!p.al||p.dn||p.fl||p.st||o.rag||p.gh||(p.ea&&(p.ea[1]||p.ea[4]))||p.df){if(S)o.dp=null;dpKnees(o,0,0);return;}   // ขี่ Stand (Rampage) / Dragonfall / บิน มีท่าของตัวเอง
  const gp=o.g.position;
  if(p.ds&&(!S||S.ph!=='go'))S=o.dp={ph:'go',t:0,w:S?S.w*0.5:0,px:gp.x,pz:gp.z,py:gp.y,rel:S?S.rel:0,back:-1,st:dpStyle(p),air:0,sp:0,caN:o.caN,aw:1};
  if(!S){dpKnees(o,0,0);return;}
  if(S.st==='bolt'&&o.clSw){o.dp=null;dpKnees(o,0,0);return;}   // God Lightning claw lunges keep their own swipe pose (the bolt pose laid the body flat mid-attack)
  S.t+=dt;
  // ทิศที่พุ่งจริง (จากการเคลื่อนของตัว) เทียบทิศที่หัน → หันตัวตามทาง • ถอยหลัง (>115°) ล็อกเป็นท่าถอยหลบตั้งแต่เริ่ม
  const dx=gp.x-S.px,dz=gp.z-S.pz,d=Math.hypot(dx,dz);S.px=gp.x;S.pz=gp.z;S.sp+=(d/Math.max(dt,1e-3)-S.sp)*Math.min(1,dt*12);
  const vy=(gp.y-S.py)/Math.max(dt,1e-3);S.py=gp.y;
  if(S.ph==='go'&&d>0.02){const ry=o.g.rotation.y,c=Math.cos(ry),s=Math.sin(ry),rel=Math.atan2(dx*c-dz*s,dx*s+dz*c);
    if(S.back<0)S.back=S.st==='run'&&Math.abs(rel)>2.0?1:0;
    const want=S.back?angDiff(rel,Math.PI):rel;S.rel+=angDiff(want,S.rel)*Math.min(1,dt*25);}
  const air=(p.z||0)-groundH(p.x,p.y,p.z)>0.35;S.air+=((air?1:0)-S.air)*Math.min(1,dt*14);
  if(S.ph==='go'&&!p.ds){S.ph=S.st==='wind'?(air?'fall':'land'):'rec';S.t=0;}
  if(S.ph==='fall'&&(!air&&vy>-0.5||S.t>DPT.fallMax)){S.ph='land';S.t=0;}
  // ท่าตามช่วง
  const zapLike=S.st==='zap'||S.st==='bolt'||S.st==='d2';
  const base=zapLike?zapMix(S):S.back>0?DPOSE.back:DPOSE[S.st]||DPOSE.run;let P,w,legW=1;
  if(S.ph==='go'){S.w=Math.min(1,S.w+dt/0.05);w=S.w;P=S.st==='run'&&S.air>0.01&&!S.back?dpMix(base,DPOSE.tuck,S.air):base;}
  else if(S.ph==='rec'&&zapLike){const H=DPT.zapHold,U=DPT.zapUp;P=base;w=S.w*(S.t<H?1:1-_cs(Math.min(1,(S.t-H)/U)));if(S.t>=H+U){o.dp=null;dpKnees(o,0,0);return;}}
  else if(S.ph==='rec'){const f=Math.min(1,S.t/DPT.rec),end=S.back>0?DPOSE.stand:S.st==='slash'?DPOSE.slashF:DPOSE.brake;
    P=dpMix(base,end,_cs(Math.min(1,f/(S.st==='slash'?0.3:0.4))));w=S.w*(f<0.4?1:1-_cs((f-0.4)/0.6));if(f>=1){o.dp=null;dpKnees(o,0,0);return;}}
  else if(S.ph==='fall'){P=dpMix(DPOSE.wind,DPOSE.fall,_cs(Math.min(1,S.t/0.22)));w=1;}
  else{   // land: ลงท่าฮีโร่ (กระแทกเร็ว ค้าง แล้วลุก) • เดินต่อทันที = ขาไปท่าเดิน ตัวบนยังค้างท่านิดหน่อย
    if(S.sp>3&&S.t>0.1)S.t+=dt*1.5;
    const f=Math.min(1,S.t/DPT.land);if(f>=1){o.dp=null;dpKnees(o,0,0);return;}
    P=dpMix(S.t<0.02?DPOSE.wind:DPOSE.fall,DPOSE.hero,_ce(Math.min(1,S.t/0.09)));
    w=f<0.55?1:1-_cs((f-0.55)/0.45);legW=S.sp>3?Math.max(0,1-S.t/0.18):1;}
  // สกิล/ยิงใหม่หลังพุ่งจบ → คืนแขนให้ท่าร่าย
  const newCast=S.ph!=='go'&&(o.cpT>0||o.caN&&o.caN!==S.caN);S.aw+=((newCast?0:1)-S.aw)*Math.min(1,dt*18);
  dpApply(o,P,w,S.aw,legW,zapLike?0:S.rel);   // Storm: no body turn to the travel direction (the pose shows the direction)
}
const _zpP=[];
function zapMix(S){   // blend forward / backward / side poses by the travel angle (rel 0 = forward, + = to the left)
  if(S.st==='bolt'){const rel=S.rel||0,c=Math.cos(rel),f=Math.max(0,c),b=Math.max(0,-c),sd=Math.abs(Math.sin(rel)),n=f+b+sd||1;   // god form: stretched bolt forward, leaning back with arms forward going backward; floats (y up)
    for(let i=0;i<13;i++)_zpP[i]=(DPOSE.bolt[i]*f+DPOSE.boltB[i]*b+DPOSE.zapS[i]*sd)/n;_zpP[10]=.3*Math.sin(rel)/n;return _zpP;}
  const d2=S.st==='d2',PF=d2?DPOSE.d2F:DPOSE.zapF,PB=d2?DPOSE.d2B:DPOSE.zapB,PS=d2?DPOSE.d2S:DPOSE.zapS;
  const rel=S.rel||0,c=Math.cos(rel),sn=Math.sin(rel),f=Math.max(0,c),b=Math.max(0,-c),sd=Math.abs(sn),n=f+b+sd||1;
  for(let i=0;i<13;i++){let v=(PF[i]*f+PB[i]*b+PS[i]*sd)/n;_zpP[i]=v;}
  _zpP[10]=PS[10]*sn/n;   // roll toward the side we move
  return _zpP;
}
function dpApply(o,P,w,armW,legW,yaw){
  const R=o.armR.rotation,L=o.armL.rotation,b=o.b,aw=w*armW,lw=w*legW;
  b.rotation.x=lerp(b.rotation.x,P[0],w);b.position.y+=P[1]*w;
  b.rotation.y+=yaw*w;
  b.rotation.z=lerp(b.rotation.z,P[10],w);o.bz=1;
  R.x=lerp(R.x,P[2],aw);R.z=lerp(R.z,P[3],aw);L.x=lerp(L.x,P[4],aw);L.z=lerp(L.z,P[5],aw);
  o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,P[6],lw);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,P[7],lw);
  if(P.length>11){o.legs[0].rotation.z=lerp(o.legs[0].rotation.z,P[11],lw);o.legs[1].rotation.z=lerp(o.legs[1].rotation.z,P[12],lw);}else{o.legs[0].rotation.z*=1-lw;o.legs[1].rotation.z*=1-lw;}
  dpKnees(o,P[8]*lw,P[9]*lw);
}
if(window.WD)Object.assign(window.WD,{DPOSE,DPT,DPDBG,D2R,D2V});
