// =====================================================================
//  Body life (user 2026-12-14 "whole body, not just arms + torso", notes/ANIMATION-DIRECTION-RESEARCH.md) — view only, every class
//   Additive layer on the bones the clips / pose code leave dead: hips (side drop), chest (breath, counter-swing, lag),
//   neck + head (lead into turns, steady in the run, tuck in rolls / flips), wrists (drag behind the arm swing), feet (toe push).
//   Each part follows the body through a damped spring with its own stiffness (hips stiff → chest → neck → head → hands softest),
//   so every move gets overlap / follow-through down the chain for free: start, stop, take-off, landing, roll, flip, turn.
//   Class motion profile (BLP) changes tempo and weight per class (Earth heavy + slow springs, Storm snappy, Nature flowing).
//  blBegin: right after poseSmoothBegin (js/35) undoes last frame's add when no clip rewrote the bone • blPose: last, before poseSmoothEnd.
// =====================================================================
const BL={on:true,
  breath:.06,breathNeck:.035,shift:.06,shiftT:6.5,          // idle: chest breath, slow weight shift (hips side roll) period
  runNeck:.24,runHead:-.14,stepRoll:.14,hipDrop:.14,stepYaw:.16, // run: neck forward, eyes level, shoulder dip, hip drop, chest counter
  accPitch:.035,accMax:.4,vyPitch:.03,vyMax:.35,turnYaw:.09,turnMax:.38,turnRoll:.05,
  wrist:.32,wristMax:.7,toe:.45,toeMax:.55,headLevel:.7,
  tuckNeck:.55,tuckHead:.35,tuckHand:.75,tuckToe:.6,
  castKeep:.35,   // share of the layer kept on the upper body while a skill / cast pose plays (feet + hips keep all)
  k:{chest:[120,.5],neck:[90,.45],head:[70,.42],hand:[60,.38],hips:[160,.6],foot:[140,.55]}};   // spring [stiffness, damping ratio]
// class motion profiles: amp = size of the layer, spd = spring stiffness scale (low = heavier / more lag), land = landing compress
const BLP={def:{amp:1,spd:1,land:1,neck:0,run:1},
  earth:{amp:1.15,spd:.65,land:1.6,neck:.08,run:1.1},
  storm:{amp:.9,spd:1.6,land:.8,neck:.02,run:1},
  nature:{amp:1.2,spd:.8,land:.9,neck:-.04,run:1.15},
  pyro:{amp:1.1,spd:1.15,land:1.2,neck:.06,run:1.1},
  frost:{amp:.85,spd:1.25,land:1,neck:-.03,run:.9},
  light:{amp:.7,spd:.9,land:.6,neck:-.06,run:.8},
  darkness:{amp:1.1,spd:.85,land:1.1,neck:.1,run:1}};
function blProf(o){const pa=PATHS[o.posePath]||PATHS[o.blPath];return (pa&&BLP[pa.id])||BLP.def;}
const _blQ=new THREE.Quaternion(),_blP=new THREE.Quaternion(),_blA=new THREE.Vector3(),_blG=new THREE.Quaternion(),_blV=new THREE.Vector3(),_blW=new THREE.Vector3(),
  _blX=new THREE.Vector3(1,0,0),_blY=new THREE.Vector3(0,1,0),_blZ=new THREE.Vector3(0,0,1);
// undo last frame's add on bones nobody rewrote (clip skipped by LOD / pose smoother handed back our own result)
function blBegin(o){const S=o.bl;if(!S||S.m!==o.fileModel)return;for(const n in S.b){const k=S.b[n];if(k&&k.on&&k.b.quaternion.equals(k.ap))k.b.quaternion.copy(k.base);if(k)k.on=false;}}
function blBone(o,n){const S=o.bl;let k=S.b[n];if(k===undefined){const b=o.fileModel.getObjectByName(n);k=S.b[n]=b?{b,base:new THREE.Quaternion(),ap:new THREE.Quaternion(),on:false}:null;}return k;}
// add pitch (about the body's right axis, + = bend forward like o.b.rotation.x), yaw (body up), roll (body forward) to one bone
function blAdd(o,n,px,yw,rl){if(Math.abs(px)+Math.abs(yw)+Math.abs(rl)<1e-4)return;const k=blBone(o,n);if(!k)return;const b=k.b,q=b.quaternion;
  if(!k.on){k.base.copy(q);k.on=true;}
  o.g.getWorldQuaternion(_blG);const pa=b.parent;if(pa)pa.getWorldQuaternion(_blP);else _blP.identity();_blP.invert().multiply(_blG);   // body frame → parent frame
  if(px){_blA.copy(_blX).applyQuaternion(_blP);q.premultiply(_blQ.setFromAxisAngle(_blA,px));}
  if(yw){_blA.copy(_blY).applyQuaternion(_blP);q.premultiply(_blQ.setFromAxisAngle(_blA,yw));}
  if(rl){_blA.copy(_blZ).applyQuaternion(_blP);q.premultiply(_blQ.setFromAxisAngle(_blA,rl));}
  k.ap.copy(q);}
// damped spring channel: x follows target t
function blSpr(S,key,t,K,dt,spd){const c=S.s[key]||(S.s[key]={x:t,v:0});const w=Math.sqrt(K[0]*spd),z=K[1];
  const a=w*w*(t-c.x)-2*z*w*c.v;c.v+=a*dt;c.x+=c.v*dt;if(!Number.isFinite(c.x)){c.x=t;c.v=0;}return c.x;}
// bone position in the body frame (x right, y up, z forward)
function blLocal(o,n,out){const b=stBone(o,n);if(!b)return null;b.getWorldPosition(out);o.g.worldToLocal(out);return out;}
function blPose(o,p,v,dt,now){
  if(!BL.on||!o.fileModel||o.rag||!p.al||p.dn||window.BL_OFF){o.bl=null;return;}
  let S=o.bl;if(!S||S.m!==o.fileModel)S=o.bl={m:o.fileModel,b:{},s:{},vy:0,pz:o.zs||0,yaw:o.g.rotation.y,tr:0,fz:{},fy:{},hz:{}};
  const d=clamp(dt,1e-3,.05),P=blProf(o),A=P.amp,sp=P.spd;
  // ---- signals
  const stride=clamp(v.sp/6,0,1),run=stride*P.run;
  const vy=((o.zs||0)-S.pz)/d;S.pz=o.zs||0;const ay=(vy-S.vy)/d;S.vy+=(vy-S.vy)*Math.min(1,d*25);
  let dy=o.g.rotation.y-S.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));S.yaw=o.g.rotation.y;S.tr+=(clamp(dy/d,-8,8)-S.tr)*Math.min(1,d*8);
  const af=o.lc?o.lc.af||0:0;   // forward acceleration (js/72-loco, smoothed)
  const air=(p.z||0)>groundH(p.x,p.y,p.z)+.35;
  // tuck: rolls (robe wrap) and flips (body tipped over)
  o.g.getWorldQuaternion(_blG);_blV.copy(_blY).applyQuaternion(_blG);const tilt=Math.acos(clamp(_blV.y,-1,1));
  const tuck=Math.max(o.clWrap||0,clamp((tilt-.35)/.6,0,1));
  const busy=o.cpT>0||!!o.caN||o.castPoseWeight>.05||!!o.glP||!!o.kdP||!!o.ldp,up=busy?BL.castKeep:1;
  // breath + slow weight shift (fade out with speed)
  const idle=(1-stride)*(1-tuck)*(air?0:1);
  const bt=(now*.001/3.4+(o.blPh??=Math.random()))%1,breath=Math.sin(bt*Math.PI*2);
  const sh=Math.sin(now*.001*Math.PI*2/BL.shiftT+(o.blPh*6.28));
  // step phase from the real feet (whatever clip / pose moves them): forward offset + height of each foot
  const fl=blLocal(o,'foot_L',_blV),flz=fl?fl.z:0,fly=fl?fl.y:0,fr=blLocal(o,'foot_R',_blW),frz=fr?fr.z:0,fry=fr?fr.y:0;
  const step=clamp((frz-flz)/.6,-1,1)*run*(air?0:1),lift=clamp((fly-fry)/.25,-1,1)*run*(air?0:1);   // step + = right foot ahead • lift + = left foot up
  // foot vertical speed → toe push / heel
  const fvL=(fly-(S.fy.L??fly))/d,fvR=(fry-(S.fy.R??fry))/d;S.fy.L=fly;S.fy.R=fry;
  // ---- targets (body frame angles), then springs
  const kick=clamp(-af*BL.accPitch,-BL.accMax,BL.accMax);            // accelerate → upper body lags back, brake → pitches on
  const vk=clamp(-ay*.004*P.land,-BL.vyMax,BL.vyMax)*(air?0:1)+clamp(vy*BL.vyPitch,-.2,.2)*(air?1:0);   // landing compress / take-off arch
  const tY=clamp(S.tr*BL.turnYaw,-BL.turnMax,BL.turnMax);           // head leads into turns
  const chP=blSpr(S,'chP',(BL.breath*-breath*idle+kick*.6+vk*.9+run*.05)*A,BL.k.chest,d,sp);
  const chR=blSpr(S,'chR',(BL.stepRoll*step*.9+BL.shift*-.6*sh*idle-tY*BL.turnRoll/BL.turnYaw*.3)*A,BL.k.chest,d,sp);
  const chY=blSpr(S,'chY',(-BL.stepYaw*step-tY*.25)*A,BL.k.chest,d,sp);
  const nkP=blSpr(S,'nkP',(BL.runNeck*run+BL.breathNeck*breath*idle+kick*.5+vk*.6+P.neck+BL.tuckNeck*tuck)*A,BL.k.neck,d,sp);
  const hdP=blSpr(S,'hdP',(BL.runHead*run+kick*.35+vk*.4+BL.tuckHead*tuck)*A,BL.k.head,d,sp);
  const hdY=blSpr(S,'hdY',(tY*1.1-chY*.6)*A,BL.k.head,d,sp);
  const hpR=blSpr(S,'hpR',(BL.hipDrop*lift+BL.shift*sh*idle)*A,BL.k.hips,d,sp);
  // wrists drag behind the hand's own speed (forward/back) • curl in the tuck
  const hv=(n,key)=>{const h=blLocal(o,n,_blV);if(!h)return 0;const z0=S.hz[key]??h.z;S.hz[key]=h.z;return (h.z-z0)/d;};
  const wR=blSpr(S,'wR',(clamp(-hv('hand_R','R')*BL.wrist*.35,-BL.wristMax,BL.wristMax)+BL.tuckHand*tuck)*A,BL.k.hand,d,sp);
  const wL=blSpr(S,'wL',(clamp(-hv('hand_L','L')*BL.wrist*.35,-BL.wristMax,BL.wristMax)+BL.tuckHand*tuck)*A,BL.k.hand,d,sp);
  // toes: rising foot pushes off (toe down), falling foot reaches heel first • point the toes in the tuck
  const tL=blSpr(S,'tL',(clamp(fvL*BL.toe*.25,-BL.toeMax,BL.toeMax)*run+BL.tuckToe*tuck)*A,BL.k.foot,d,sp);
  const tR=blSpr(S,'tR',(clamp(fvR*BL.toe*.25,-BL.toeMax,BL.toeMax)*run+BL.tuckToe*tuck)*A,BL.k.foot,d,sp);
  // ---- write (parents first)
  blAdd(o,'hips',0,0,hpR);
  blAdd(o,'chest',chP*up,chY*up,(chR-hpR*.8)*up);   // chest counters the hip drop (opposition)
  blAdd(o,'neck',nkP*up,0,0);
  blAdd(o,'head',hdP*up,hdY*up,0);
  blHeadLevel(o,BL.headLevel*(1-tuck)*(busy?.3:1));   // eyes stay level: undo most of the side tilt the body hands to the head
  blAdd(o,'hand_R',wR*up,0,0);blAdd(o,'hand_L',wL*up,0,0);
  blAdd(o,'foot_L',tL,0,0);blAdd(o,'foot_R',tR,0,0);
}
// keep the head's side tilt near zero in the body frame (the run clip + chest roll would rock it)
function blHeadLevel(o,w){if(w<.01)return;const h=stBone(o,'head');if(!h)return;h.updateWorldMatrix(true,false);
  h.getWorldQuaternion(_blQ);o.g.getWorldQuaternion(_blG);_blQ.premultiply(_blG.invert());_blA.copy(_blY).applyQuaternion(_blQ);
  const side=Math.atan2(_blA.x,Math.hypot(_blA.y,_blA.z));if(Math.abs(side)>.003)blAdd(o,'head',0,0,side*w);}
if(typeof location!=='undefined'&&/[?&]bloff\b/.test(location.search))window.BL_OFF=1;   // ?bloff = layer off (before / after captures)
