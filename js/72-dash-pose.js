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
const D2V={c:0.95,spinStart:0.08,spinEnd:0.9,open:0.72,openT:0.2,land:0.32,out:0.3,kAir:30,kLand:14,redirT:0.14},D2SP={v0:0.45,up:0.2,down:0.55,v1:0.3};   // approved 2026-12-05 flip (back from the longer 12-06 try, user) • redirT = spin axis turn on a redirect
// Dash 1 roll look (user 2026-12-06): roll from r0 to r1 of the host roll time, pivot c above the feet, `shoulder` = side tilt, stand-up time rise / riseRun (walking out),
//  rolling back when the roll is more than backAt from the aim • pose keys [b.rot.x, b.pos.y, legR x, legL x, legR z, legL z, kneeR, kneeL, armR x, armR z, armL x, armL z]
const D2R={r0:0.2,r1:0.88,lin:0.5,cpK:20,rigid:0,shoulder:0.35,rise:0.2,riseRun:0.12,backAt:1.95,ease:24,
  stand:[0,0,0,0,0,0,0,0,0,-0.08,0,0.08],
  dip:[0.6,-0.3,-0.65,0.35,-0.08,0.08,1.55,1.05,-1.05,-0.2,-1.15,0.2],
  dipBack:[0.25,-0.36,-0.8,-0.2,-0.12,0.12,1.7,1.5,-0.9,-0.35,-0.9,0.35],
  tuck:[1.15,-0.1,-2.1,-1.85,-0.05,0.1,2.4,2.2,-1.6,-0.45,-1.4,0.45],
  crouch:[0.24,-0.34,-0.6,0.32,-0.12,0.12,1.5,1.1,-0.7,-0.75,-0.6,0.75]};
const _d2Q=new THREE.Quaternion(),_d2K=new THREE.Vector3(),_d2V=new THREE.Vector3(),_d2W=new THREE.Vector3(),_d2C=new THREE.Vector3(),D2CB=['hips','chest','head','foot_L','foot_R'];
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
  const c01=x=>Math.min(1,Math.max(0,x)),jump=1-_cs(c01(u/D2V.spinStart)),open=_cs(c01((u-D2V.open)/D2V.openT)),tw=_cs(c01((u-D2V.spinStart*0.6)/0.1))*(1-open);
  const turn=spinEase((u-D2V.spinStart)/(D2V.spinEnd-D2V.spinStart),D2SP),ang=Math.PI*2*turn;
  // pivot = the body's own centre (bones, last frame, in the model frame), smoothed: the body turns round its middle, no wobble (user 2026-12-07)
  if(o.fileModel){let n=0;_d2C.set(0,0,0);for(const b of D2CB){const B=stBone(o,b);if(B){B.getWorldPosition(_d2W);g.worldToLocal(_d2W);_d2C.add(_d2W);n++;}}
    if(n){_d2C.multiplyScalar(1/n);if(!S.cv)S.cv=_d2C.clone();else S.cv.lerp(_d2C,1-Math.exp(-dt*12));}}
  if(!S.cv)S.cv=new THREE.Vector3(0,D2V.c,0);
  g.rotation.set(0,g.rotation.y,0);
  const dx=Math.cos(S.a),dz=Math.sin(S.a);_d2K.set(dz,0,-dx);_d2Q.setFromAxisAngle(_d2K,ang);
  _d2W.copy(S.cv).applyQuaternion(g.quaternion);_d2V.copy(_d2W).applyQuaternion(_d2Q);g.quaternion.premultiply(_d2Q);   // axis = up x dir: the head rolls toward the dash
  g.position.x+=_d2W.x-_d2V.x;g.position.y+=_d2W.y-_d2V.y;g.position.z+=_d2W.z-_d2V.z;   // spin around the body centre
  o.dp=null;o.clFlip=1;o.bz=1;   // cloth: flip mode (lags the spin, flares, js/49 CLF) instead of glued (clRigid)
  // take-off: arms swing up, body long; then a tight tuck (knees up, arms in, back curled); opens into the landing pose at the end
  const R=o.armR.rotation,L=o.armL.rotation;
  R.x=-2.1*jump-0.9*tw-0.7*open;R.z=-0.25*jump+0.05*tw-0.8*open;L.x=-1.9*jump-0.8*tw-0.6*open;L.z=0.25*jump-0.05*tw+0.8*open;
  o.b.rotation.x=-0.12*jump+0.42*tw;
  o.legs[0].rotation.x=-1.5*tw-0.35*open;o.legs[1].rotation.x=-1.2*tw+0.2*open;o.legs[0].rotation.z=-0.06*tw;o.legs[1].rotation.z=0.06*tw;
  S.kr=1.7*tw+0.5*open;S.kl=1.5*tw+0.3*open;if(o.ring)o.ring.visible=false;
  d2Ease(o,S,dt,D2V.kAir);
  return true;
}
// Dash 1 roll (user 2026-12-06, like action-game dodge rolls): crouch down first, then a shoulder roll over ~0.35 s (eases in and out, not a snap),
//  land in a crouch, stand up into the walk / run • body turns toward the roll (rolling back = faces the aim, rolls backward) • no squash:
//  the lowest bone (head / hands / feet) is kept on the floor while rolling • phases match js/09-dash2 rollProf (host speed)
function _rlS(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);}
const _rlB=['head','hand_L','hand_R','foot_L','foot_R','shin_L','shin_R','hips','chest'],_rlR={head:0.24,foot_L:0.02,foot_R:0.02},_rlW=new THREE.Vector3(),_rlT=new THREE.Quaternion();
function _rlPose(A,B,f){const r=[];for(let i=0;i<A.length;i++)r.push(A[i]+(B[i]-A[i])*f);return r;}
function dash2Roll(o,p,dt,S,on){
  const g=o.g,R=D2R;
  if(S.run===undefined&&S.t>=S.dur)S.run=Math.hypot(o.svx||0,o.svz||0)>2||(p.wv||0)>0;
  const LT=S.run?R.riseRun:R.rise;
  if(!p.al||S.t>S.dur+LT){o.clWrap=0;g.rotation.x=0;g.rotation.z=0;if(!on)o.d2s=null;else S.t=1e9;return false;}
  if(S.yo===undefined){const gy=g.rotation.y,yd=Math.atan2(Math.cos(S.a),Math.sin(S.a));let d=angDiff(yd,gy);S.bk=Math.abs(d)>R.backAt;if(S.bk)d=angDiff(yd+Math.PI,gy);S.yo=d;}
  if(!S.pv){const A=d2Limbs(o),b=[];for(const r of A)b.push(r.x,r.y,r.z);b.push(o.b.rotation.x,o.b.position.y,0,0);S.pv=b;}   // start from the pose we were in
  S.t+=dt;const u=Math.min(1,S.t/S.dur),y0=g.position.y;
  // body pose keys: [b.rot.x, b.pos.y, legR x, legL x, legR z, legL z, kneeR, kneeL, armR x, armR z, armL x, armL z]
  const P=S.bk?R.dipBack:R.dip,K=u<0.2?_rlPose(R.stand,P,_rlS(u/0.18)):u<0.36?_rlPose(P,R.tuck,_rlS((u-0.2)/0.14)):u<0.74?R.tuck:u<0.92?_rlPose(R.tuck,R.crouch,_rlS((u-0.74)/0.17)):R.crouch;
  let T=K;if(S.t>S.dur)T=_rlPose(R.crouch,R.stand,_rlS((S.t-S.dur)/LT));
  // turn toward the roll (in during the dip, out while standing up)
  const yw=S.t<=S.dur?_rlS(u/0.2):1-_rlS((S.t-S.dur)/LT);
  g.rotation.set(0,g.rotation.y+S.yo*yw,0);
  // the roll: head over toward the roll direction around a horizontal axis, a little over the shoulder
  const x=(u-R.r0)/(R.r1-R.r0),turn=x<=0?0:x>=1?1:R.lin*x+(1-R.lin)*(1-Math.cos(Math.PI*x))/2,ang=Math.PI*2*turn,roll=x>0&&x<1;
  o.clWrap=u<0.2?0:u<0.36?_rlS((u-0.2)/0.14):u<0.74?1:u<0.92?1-_rlS((u-0.74)/0.18):0;if(S.t>S.dur)o.clWrap=0;   // robe pulled in around the tucked legs (js/49 draw)
  o.dp=null;o.bz=1;if(R.rigid&&x>0.05&&x<0.9)o.clRigid=2;if(o.ring)o.ring.visible=false;
  if(MOCAP.dir&&o.anim?.acts.mx_roll){o.dp=null;return true;}   // Mixamo roll clip drives the body (js/72-loco mocapRollClip)
  const Ar=o.armR.rotation,Al=o.armL.rotation;
  Ar.x=T[8];Ar.y=0;Ar.z=T[9];Al.x=T[10];Al.y=0;Al.z=T[11];o.legs[0].rotation.set(T[2],0,T[4]);o.legs[1].rotation.set(T[3],0,T[5]);
  o.b.rotation.x=T[0];o.b.position.y+=T[1];S.kr=T[6];S.kl=T[7];
  d2Ease(o,S,dt,R.ease);
  // spin around the middle of the curled body (centroid of head / hips / hands / feet, smoothed), not a fixed point: the long robe body still rolls round
  if(o.fileModel&&roll){g.updateMatrixWorld(true);let n=0;_d2V.set(0,0,0);
    for(const nm of _rlB){let b=o.rlBn&&o.rlBn[nm];if(b===undefined){(o.rlBn||(o.rlBn={}))[nm]=b=o.fileModel.getObjectByName(nm)||null;}if(!b)continue;b.getWorldPosition(_rlW);_d2V.add(_rlW);n++;}
    if(n){_d2V.multiplyScalar(1/n);g.worldToLocal(_d2V);if(!S.cp)S.cp=_d2V.clone();else S.cp.lerp(_d2V,Math.min(1,dt*R.cpK));}}
  if(ang>0&&ang<Math.PI*2&&S.cp){const dx=Math.cos(S.a),dz=Math.sin(S.a);
    _d2K.set(dx,0,dz);_rlT.setFromAxisAngle(_d2K,R.shoulder*Math.sin(ang/2));   // over the shoulder: side tilt, most at the bottom of the roll
    _d2K.set(dz,0,-dx);_d2Q.setFromAxisAngle(_d2K,ang).multiply(_rlT);
    _rlW.copy(S.cp);g.localToWorld(_rlW);g.quaternion.premultiply(_d2Q);g.position.sub(_rlW).applyQuaternion(_d2Q).add(_rlW);}
  // keep the lowest point on the floor while rolling (no squash, no sinking, no floating)
  const w=roll?1:0;   // lowest point = floor the whole roll (it rolls over hands → back → feet)
  if(w>0.01&&o.fileModel){g.updateMatrixWorld(true);let lo=1e9;
    for(const n of _rlB){let b=o.rlBn&&o.rlBn[n];if(b===undefined){(o.rlBn||(o.rlBn={}))[n]=b=o.fileModel.getObjectByName(n)||null;}if(!b)continue;b.getWorldPosition(_rlW);lo=Math.min(lo,_rlW.y-(_rlR[n]||0.11));}
    if(lo<1e8)g.position.y+=(y0-lo)*w;}
  return true;
}
// Double jump backflip (user 2026-12-08, every class): quick gather (knees dip, arms back), arms swing up as the body leaves, one full backward turn
//  round the waist (same turn code as the Earth backflip, js/47 eSurfFlip) with a tight tuck, opens out for the landing, knees soak the landing, slow stand-up
//  • snapshot dj=[event id] (js/15-modes) • o.djs = flip state, checked by jumpLegPose / readyAllowed / loco so nothing fights the pose
const DJF={gat:0.075,gatOut:0.16,s0:0.05,s1:0.5,s2:0.74,c:0.95,land:0.34,out:0.3,kAir:30,kLand:13,sp:{v0:0.8,up:0.1,down:0.62,v1:0.5}};
function djFlip(o,p,dt){
  const k=p.dj?p.dj[0]:0;let S=o.djs;
  if(k&&p.al&&k!==o.djk&&!(p.rg||p.dn||p.fl||o.rag)){o.djk=k;S=o.djs={t:0,land:-1,pv:null,kr:0,kl:0,dir:p.dj[1]|0};}   // new double jump (o.djk = last handled id)
  if(!k&&!S)o.djk=0;
  if(!S)return false;
  const g=o.g;
  if(!p.al||p.dn||p.fl||p.ds||o.rag||p.lgd){djUnspin(g,S);o.djs=null;return false;}
  if(!S.pv){const b=[];for(const r of d2Limbs(o))b.push(r.x,r.y,r.z);b.push(o.b.rotation.x,o.b.position.y,0,0);S.pv=b;}
  const air=(p.z||0)-groundH(p.x,p.y,p.z)>0.14,D=DJF;
  const st=DJS.st||[9,6,10,7,8][S.dir]||0,sE=st>=6?D.s2:D.s1;   // ?djs=N forces a style; else by move direction (user 2026-12-08): still = corkscrew, fwd = front flip, back = back flip, sides = side flip
  if(S.land<0){S.t+=dt*(!air&&S.t>0.12&&S.t<sE?2.6:1);if(!air&&S.t>=sE)S.land=0;}   // touched down early: finish the turn quickly
  else S.land+=dt;
  if(S.land>=D.land+D.out){djUnspin(g,S);o.djs=null;return false;}
  o.dp=null;o.clFlip=1;o.bz=1;if(o.ring)o.ring.visible=false;
  const t=S.t,c01=x=>Math.min(1,Math.max(0,x));
  if(S.land>=D.land){   // standing up: ease every limb back to the normal pose
    djUnspin(g,S);S.kr=S.kl=0;d2Ease(o,S,dt,D.kLand);return true;}
  if(S.land>=0){   // landing: knees soak, body tips forward, arms out for balance, hold, then up
    djUnspin(g,S);const f=S.land/D.land,l=f<0.22?_cs(f/0.22):1-_cs((f-0.22)/0.78);
    o.b.position.y-=0.36*l;o.b.rotation.x+=0.34*l;o.legs[0].rotation.x=-0.6*l;o.legs[1].rotation.x=0.32*l;o.legs[0].rotation.z=-0.12*l;o.legs[1].rotation.z=0.12*l;S.kr=1.5*l;S.kl=1.15*l;
    const R=o.armR.rotation,L=o.armL.rotation;R.x=-0.7*l;R.z=-0.3-0.55*l;L.x=-0.6*l;L.z=0.3+0.55*l;
    d2Ease(o,S,dt,D.kLand);return true;}
  if(st){djStyle(o,S,t,dt,c01,st);d2Ease(o,S,dt,D.kAir);return true;}   // alternative styles (preview, user 2026-12-08: head should not go down)
  const x=c01((t-D.s0)/(D.s1-D.s0)),turn=spinEase(x,D.sp),ang=-Math.PI*2*turn;   // negative = backward (measured with eSurfFlip)
  const gat=t<D.gat?_cs(t/D.gat):1-_cs(c01((t-D.gat)/(D.gatOut-D.gat))),swing=_cs(c01((t-0.04)/0.13)),tw=_cs(c01((x-0.1)/0.22))*(1-_cs(c01((x-0.72)/0.26))),open=t>=D.s1?1:_cs(c01((x-0.72)/0.28));
  g.rotation.order='YXZ';g.rotation.x=ang;const yaw=g.rotation.y,dy=D.c-D.c*Math.cos(ang),dz=-D.c*Math.sin(ang);g.position.x+=Math.sin(yaw)*dz;g.position.z+=Math.cos(yaw)*dz;g.position.y+=dy;   // turn round the waist
  const R=o.armR.rotation,L=o.armL.rotation;
  R.x=lerp(lerp(lerp(0.2,0.75,gat),-2.45,swing),-1.0,tw)*(1-open)-0.55*open;R.z=lerp(-0.25-0.15*gat,-0.85,open);   // back with the gather, up on take-off, hugging the shins in the tuck, out to balance
  L.x=lerp(lerp(lerp(0.2,0.65,gat),-2.3,swing),-1.15,tw)*(1-open)-0.45*open;L.z=lerp(0.25+0.15*gat,0.85,open);
  o.b.rotation.x=0.32*gat-0.12*swing*(1-tw)+0.4*tw+0.1*open;o.b.position.y-=0.2*gat+0.08*tw;
  o.legs[0].rotation.x=-0.5*gat*(1-tw)-1.75*tw-0.4*open;o.legs[1].rotation.x=0.22*gat*(1-tw)-0.55*tw+0.28*open;o.legs[0].rotation.z=-0.06-0.06*tw;o.legs[1].rotation.z=0.06+0.1*tw;
  S.kr=1.3*gat*(1-tw)+1.95*tw+0.5*open;S.kl=1.0*gat*(1-tw)+0.6*tw+0.3*open;
  d2Ease(o,S,dt,D.kAir);
  return true;
}
// Double jump style preview (user 2026-12-08: the backflip puts the head down, not pretty). ?djs=N picks one; 0 = backflip above.
//  1 magic burst: palms push down, body shoots up straight, legs hang • 2 air step: one knee high, the other leg kicks down off thin air
//  3 spin: one turn round the body's own up axis, arms out, robe flares • 4 tuck + spring: knees to chest, then burst open in a star
//  5 half flip: leans back ~40 deg and comes back upright • 6 front flip (arms overhead, legs split) • 7/8 side flip left/right
//  Live (user 2026-12-08): by move direction at the jump (snapshot dj[1]): still/back = backflip, forward = 6, left = 7, right = 8. No VFX in the air.
const DJS={st:+(new URLSearchParams(location.search).get('djs')||0)};   // ?djs=N forces one style (preview); 0 = by move direction
// Flip orientation as one quaternion: facing yaw, then the flip axis (x = front/back, z = side), then a twist round the body's long axis;
//  turns round the waist (DJF.c). S.yaw0 = facing (sync's value this frame, or ours from last frame); djUnspin puts the plain yaw back.
const _djQ=new THREE.Quaternion(),_djQ2=new THREE.Quaternion(),_djV=new THREE.Vector3(),_djAx={x:new THREE.Vector3(1,0,0),y:new THREE.Vector3(0,1,0),z:new THREE.Vector3(0,0,1)};
function djTurn(x){x=Math.min(1,Math.max(0,x));return 0.45*x+0.55*(1-(1-x)*(1-x));}   // quick off the jump, steady, slows at the end (never speeds up)
function djOrient(o,S,ax,a,tw){const g=o.g;if(S.wy===undefined||g.rotation.y!==S.wy)S.yaw0=g.rotation.y;
  _djQ.setFromAxisAngle(_djAx.y,S.yaw0);_djQ2.setFromAxisAngle(_djAx[ax],a);_djQ.multiply(_djQ2);if(tw){_djQ2.setFromAxisAngle(_djAx.y,tw);_djQ.multiply(_djQ2);}
  g.rotation.order='YXZ';g.quaternion.copy(_djQ);_djV.set(0,DJF.c,0).applyQuaternion(_djQ);g.position.x-=_djV.x;g.position.y+=DJF.c-_djV.y;g.position.z-=_djV.z;S.wy=g.rotation.y;}
function djUnspin(g,S){if(S&&S.wy!==undefined){if(g.rotation.y===S.wy)g.rotation.y=S.yaw0;S.wy=undefined;}g.rotation.x=g.rotation.z=0;g.rotation.order='XYZ';}
function djStyle(o,S,t,dt,c01,st){
  const D=DJF,g=o.g,x=c01((t-D.s0)/(D.s1-D.s0));let gat=t<D.gat?_cs(t/D.gat):1-_cs(c01((t-D.gat)/(D.gatOut-D.gat))),go=_cs(c01((t-0.04)/0.12)),open=t>=D.s1?1:_cs(c01((x-0.7)/0.3));
  const R=o.armR.rotation,L=o.armL.rotation,lr=o.legs[0].rotation,ll=o.legs[1].rotation;
  if(st<5){g.rotation.x=g.rotation.z=0;g.rotation.order='XYZ';}
  let rx,rz,lx,lz,bx,by,l0,l1,z0,z1,kr,kl;
  if(st===1){const h=go*(1-open);   // arms down/out, palms to the floor; legs dangle
    rx=lerp(lerp(0.2,-0.5,gat),0.25,h);rz=lerp(-0.25,-1.05,h);lx=lerp(lerp(0.2,-0.45,gat),0.25,h);lz=lerp(0.25,1.05,h);
    bx=0.3*gat-0.12*h;by=-0.22*gat;l0=-0.45*gat-0.3*h;l1=0.2*gat+0.18*h;z0=-0.06-0.05*h;z1=0.06+0.05*h;kr=1.2*gat+0.7*h;kl=0.9*gat+0.45*h;}
  else if(st===2){const h=go*(1-open),ph=c01((x-0.05)/0.5),k2=Math.sin(Math.PI*ph);   // knee drive + kick down, arms swing like a sprint
    rx=lerp(lerp(0.2,0.7,gat),0.85,h);rz=-0.3;lx=lerp(lerp(0.2,0.6,gat),-1.35,h);lz=0.3;
    bx=0.3*gat+0.22*h;by=-0.2*gat;l0=-0.5*gat-1.65*h;l1=0.2*gat+(0.55*k2+0.15)*h;z0=-0.06;z1=0.06;kr=1.2*gat+2.1*h;kl=0.9*gat+(0.15+0.6*(1-k2))*h;}
  else if(st===3){const h=go*(1-open),sp=Math.PI*2*spinEase(c01((t-0.06)/(D.s1-0.06)),D.sp);   // spin round the up axis (relative to the facing this frame)
    const base=S.wy!==undefined&&g.rotation.y===S.wy?S.by:g.rotation.y;S.by=base;g.rotation.y=base+sp;S.wy=g.rotation.y;
    rx=lerp(0.2,-0.25,h);rz=lerp(-0.25,-1.35,h);lx=lerp(0.2,-0.25,h);lz=lerp(0.25,1.35,h);
    bx=0.3*gat-0.05*h;by=-0.2*gat;l0=-0.4*gat-0.15*h;l1=0.2*gat+0.05*h;z0=-0.06+0.08*h;z1=0.06-0.08*h;kr=1.1*gat+0.35*h;kl=0.9*gat+0.25*h;}
  else if(st===4){const tu=go*(1-_cs(c01((x-0.28)/0.12))),sg=_cs(c01((x-0.3)/0.12))*(1-open);   // tuck, then star
    rx=lerp(lerp(lerp(0.2,0.7,gat),-1.1,tu),-2.2,sg);rz=lerp(-0.25,-1.15,sg);lx=lerp(lerp(lerp(0.2,0.6,gat),-1.2,tu),-2.2,sg);lz=lerp(0.25,1.15,sg);
    bx=0.3*gat+0.45*tu-0.1*sg;by=-0.2*gat-0.12*tu;l0=-0.5*gat-1.7*tu+0.05*sg;l1=0.2*gat-1.5*tu+0.12*sg;z0=-0.06-0.38*sg;z1=0.06+0.38*sg;kr=1.2*gat+2.2*tu+0.1*sg;kl=0.9*gat+2.1*tu+0.1*sg;}
  else if(st>=6){const xr=c01((t-D.s0)/(D.s2-D.s0)),turn=djTurn(xr),sp=Math.sin(Math.PI*c01((xr-0.06)/0.8));   // whole-body flips: steady turn that slows into the landing (user 2026-12-08: no speed-up on the way down)
    open=t>=D.s2?1:_cs(c01((xr-0.72)/0.28));const h=go*(1-open);
    if(st===6){djOrient(o,S,'x',Math.PI*2*turn,0);   // front flip: arms overhead, legs split (user liked this one)
      const reach=_cs(c01((t-0.03)/0.1));rx=lerp(lerp(0.2,0.8,gat),-2.95,reach);rz=lerp(-0.25,-0.18,reach);lx=lerp(lerp(0.2,0.7,gat),-2.95,reach);lz=lerp(0.25,0.18,reach);
      bx=0.3*gat-0.25*sp;by=-0.2*gat;l0=-0.5*gat-1.25*sp;l1=0.2*gat+0.85*sp;z0=-0.06;z1=0.06;kr=1.2*gat+0.25*sp;kl=0.9*gat+0.45*sp;}
    else if(st===9||st===10){const tw=st===9?Math.PI*2*_cs(c01((xr-0.12)/0.62)):0,ti=st===9?Math.sin(Math.PI*c01((xr-0.1)/0.7)):0;djOrient(o,S,'x',-Math.PI*2*turn,tw);   // 9 corkscrew (back flip + one twist, still) • 10 back flip (moving back)
      rx=lerp(lerp(lerp(0.2,0.75,gat),-2.3,h),-1.1,ti);rz=lerp(lerp(-0.25,-0.9,h),0.55,ti);lx=lerp(lerp(lerp(0.2,0.65,gat),-2.2,h),-1.0,ti);lz=lerp(lerp(0.25,0.9,h),-0.55,ti);   // arms up on take-off, pulled in across the chest for the twist
      bx=0.3*gat-0.18*sp;by=-0.2*gat;l0=-0.5*gat-0.85*sp;l1=0.2*gat+0.55*sp;z0=-0.06-0.18*sp;z1=0.06+0.18*sp;kr=1.2*gat+0.55*sp;kl=0.9*gat+0.35*sp;}   // legs open, knees soft
    else{const sd=st===8?1:-1,tu=Math.sin(Math.PI*c01((xr-0.04)/0.78));djOrient(o,S,'z',sd*Math.PI*2*turn,0);   // 7/8 side flip: tucked, no hands, turns toward the side you hold
      rx=lerp(lerp(0.2,0.7,gat),-2.2,h*(1-tu))-1.0*tu;rz=lerp(-0.25,-0.5,h)+0.25*tu;lx=lerp(lerp(0.2,0.6,gat),-2.1,h*(1-tu))-1.05*tu;lz=lerp(0.25,0.5,h)-0.25*tu;
      bx=0.3*gat+0.35*tu;by=-0.2*gat-0.08*tu;l0=-0.5*gat-1.45*tu;l1=0.2*gat-1.15*tu;z0=-0.06-0.22*tu;z1=0.06+0.22*tu;kr=1.2*gat+1.9*tu;kl=0.9*gat+1.7*tu;}}
  else{const h=go*(1-open),a=-0.7*Math.sin(Math.PI*c01((t-0.04)/(D.s1-0.04)));   // half flip: lean back and return, round the waist like the full flip
    g.rotation.order='YXZ';g.rotation.x=a;const yaw=g.rotation.y,dy=D.c-D.c*Math.cos(a),dz=-D.c*Math.sin(a);g.position.x+=Math.sin(yaw)*dz;g.position.z+=Math.cos(yaw)*dz;g.position.y+=dy;
    rx=lerp(lerp(0.2,0.75,gat),-2.3,h);rz=lerp(-0.25,-0.6,h);lx=lerp(lerp(0.2,0.65,gat),-2.2,h);lz=lerp(0.25,0.6,h);
    bx=0.3*gat-0.1*h;by=-0.2*gat;l0=-0.5*gat-0.9*h;l1=0.2*gat-0.2*h;z0=-0.06;z1=0.06;kr=1.2*gat+1.4*h;kl=0.9*gat+0.7*h;}
  // last part of the air time: open out for the landing (same as the backflip)
  R.x=lerp(rx,-0.55,open);R.z=lerp(rz,-0.85,open);L.x=lerp(lx,-0.45,open);L.z=lerp(lz,0.85,open);
  o.b.rotation.x=lerp(bx,0.1,open);o.b.position.y+=by;lr.x=lerp(l0,-0.4,open);ll.x=lerp(l1,0.28,open);lr.z=z0;ll.z=z1;S.kr=lerp(kr,0.5,open);S.kl=lerp(kl,0.3,open);
}
function dashPose(o,p,dt,now){
  o.clWrap=0;   // set again by dash2Roll while rolling
  if(ledgePose(o,p,dt,now))return;   // hanging / pulling up (js/72-loco)
  if(dash2Flip(o,p,dt))return;
  if(djFlip(o,p,dt))return;   // double jump backflip
  if(o.tfl){o.dp=null;dpApply(o,DPOSE.tfReady,1,1,1,0);return;}   // Thunder Flash lightning copy pose (js/20)
  if(o.wkn){if(o.dp)o.dp=null;dpKnees(o,o.wkn[0],o.wkn[1]);o.wkn=null;return;}if(o.wsl){if(o.dp)o.dp=null;dpKnees(o,o.wsl.kn||0,o.wsl.kl||0);return;}   // Slipstream มีท่า 4 ทิศของตัวเอง (windLatePose)
  if(DPDBG.pose&&DPOSE[DPDBG.pose]){o.dp=null;dpApply(o,DPOSE[DPDBG.pose],1,1,1,0);return;}
  let S=o.dp;
  if(!p.al||p.dn||p.fl||p.st||o.rag||p.gh||(p.ea&&(p.ea[1]||p.ea[4]))||p.df||p.gl&&p.gl[0]>0||p.flg){if(S)o.dp=null;dpKnees(o,0,0);return;}   // ขี่ Stand (Rampage) / Dragonfall / บิน มีท่าของตัวเอง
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
