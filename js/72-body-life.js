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
  breath:.06,breathNeck:.035,shift:.06,shiftT:6.5,idleKnee:.16,   // idle: chest breath, slow weight shift (hips side roll + the free knee bends)
  runNeck:.22,runHead:-.16,stepRoll:.12,hipDrop:.14,stepYaw:.24, // run: neck forward, eyes level, shoulder dip, hip drop, chest counter-turn
  accPitch:.035,accMax:.4,vyPitch:.03,vyMax:.35,turnYaw:.08,turnMax:.3,turnRoll:.05,
  wrist:.32,wristMax:.7,toe:.45,toeMax:.55,headLevel:.7,
  tuckNeck:.55,tuckHead:.35,tuckHand:.75,tuckToe:.6,
  // legs (round 2): the swinging leg folds (knee) and drives forward (thigh), more at run speed • stance leg untouched (stays planted)
  gait:{drop:.09,dropRun:.03,stride:.35,knee:1.25,kneeWalk:.55,thigh:.55,thighWalk:.22,toe:.5,run:7},
  castKeep:.35,   // share of the layer kept on the upper body while a skill / cast pose plays (feet + hips keep all)
  k:{chest:[120,.6],neck:[110,.8],head:[95,.85],hand:[60,.45],hips:[160,.65],foot:[140,.6],leg:[260,.75]}};   // spring [stiffness, damping ratio] • head well damped (no wobble)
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
function blBegin(o){const S=o.bl;if(!S||S.m!==o.fileModel)return;if(S.byAp!=null&&o.b&&o.b.position.y===S.byAp)o.b.position.y-=S.byAdd;S.byAp=null;for(const n in S.b){const k=S.b[n];if(k&&k.on&&k.b.quaternion.equals(k.ap))k.b.quaternion.copy(k.base);if(k)k.on=false;}}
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
  if(window.BL_NOCAPE&&o.fileModel)stormCape(o,true);   // ?nocape: robe hidden to check the legs (debug captures)
  if(!BL.on||!o.fileModel||o.rag||!p.al||p.dn||window.BL_OFF){o.bl=null;return;}
  let S=o.bl;if(!S||S.m!==o.fileModel)S=o.bl={m:o.fileModel,b:{},s:{},vy:0,pz:o.zs||0,yaw:null,tr:0,fp:{},hz:{}};
  const d=clamp(dt,1e-3,.05),P=blProf(o),A=P.amp,sp=P.spd;
  // ---- signals
  const stride=clamp(v.sp/6,0,1),run=stride*P.run;
  const dash=!!(o.d2s||o.djs||p.ds);
  o.g.getWorldQuaternion(_blG);_blV.copy(_blY).applyQuaternion(_blG);const tilt=Math.acos(clamp(_blV.y,-1,1));
  const tuck=Math.max(o.clWrap||0,clamp((tilt-.35)/.6,0,1));
  const air=(p.z||0)>groundH(p.x,p.y,p.z)+.35;
  const vy=((o.zs||0)-S.pz)/d;S.pz=o.zs||0;const ay=(vy-S.vy)/d;S.vy+=(vy-S.vy)*Math.min(1,d*25);
  // turn rate from the facing vector (not rotation.y: a flipped body makes the Euler yaw jump = head spun round, user 2026-12-14)
  if(!dash&&tilt<.3){_blV.copy(_blZ).applyQuaternion(_blG);const yw=Math.atan2(_blV.x,_blV.z);
    if(S.yaw!=null){let dy=yw-S.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));S.tr+=(clamp(dy/d,-6,6)-S.tr)*Math.min(1,d*8);}S.yaw=yw;}
  else{S.yaw=null;S.tr*=Math.max(0,1-d*10);}
  const af=o.lc?o.lc.af||0:0;   // forward acceleration (js/72-loco, smoothed)
  const busy=o.cpT>0||!!o.caN||o.castPoseWeight>.05||!!o.glP||!!o.kdP||!!o.ldp,up=busy?BL.castKeep:1,calm=dash||air||tuck>.05?0:1;
  const idle=(1-stride)*(1-tuck)*(air?0:1);
  const bt=(now*.001/3.4+(o.blPh??=Math.random()))%1,breath=Math.sin(bt*Math.PI*2);
  const sh=Math.sin(now*.001*Math.PI*2/BL.shiftT+(o.blPh*6.28));
  // feet in the body frame: where + how fast each foot moves along the travel direction (whatever clip / pose moves them)
  const mvx=v.lvx||0,mvz=v.lvz||0,mv=Math.hypot(mvx,mvz),ux=mv>.3?mvx/mv:0,uz=mv>.3?mvz/mv:1;
  const ft=(n,key)=>{const f=blLocal(o,n,_blV);if(!f)return {y:0,along:0,vy:0};const q=S.fp[key]||(S.fp[key]={x:f.x,y:f.y,z:f.z});
    const r={y:f.y,along:((f.x-q.x)*ux+(f.z-q.z)*uz)/d,vy:(f.y-q.y)/d,z:f.z};q.x=f.x;q.y=f.y;q.z=f.z;return r;};
  const FL=ft('foot_L','L'),FR=ft('foot_R','R');
  const gnd=air||dash?0:1,step=clamp((FR.z-FL.z)/.6,-1,1)*run*gnd,lift=clamp((FL.y-FR.y)/.25,-1,1)*run*gnd;
  // swing weight per leg: the foot travelling forward faster than the body = in the air, folding through
  const V=Math.max(1.5,v.sp),G=BL.gait,runK=clamp(v.sp/G.run,0,1);
  const swing=f=>{const x=clamp(f.along/(V*.3),0,1);return x*x*(3-2*x)*clamp(v.sp/1.2,0,1)*gnd;};
  const sL=blSpr(S,'sL',swing(FL),BL.k.leg,d,sp),sR=blSpr(S,'sR',swing(FR),BL.k.leg,d,sp);
  const kneeA=lerp(G.kneeWalk,G.knee,runK)*A,thighA=lerp(G.thighWalk,G.thigh,runK)*A;
  // ---- upper body targets (body frame angles), then springs
  const kick=clamp(-af*BL.accPitch,-BL.accMax,BL.accMax)*(dash?0:1);
  const vk=clamp(-ay*.004*P.land,-BL.vyMax,BL.vyMax)*(air?0:1)+clamp(vy*BL.vyPitch,-.2,.2)*(air&&!dash?1:0);
  const tY=clamp(S.tr*BL.turnYaw,-BL.turnMax,BL.turnMax)*calm;
  const chP=blSpr(S,'chP',(BL.breath*-breath*idle+kick*.6+vk*.9+run*.06)*A,BL.k.chest,d,sp);
  const chR=blSpr(S,'chR',(BL.stepRoll*step+BL.shift*-.6*sh*idle)*A,BL.k.chest,d,sp);
  const chY=blSpr(S,'chY',(-BL.stepYaw*step-tY*.25)*A,BL.k.chest,d,sp);
  const nkP=blSpr(S,'nkP',(BL.runNeck*run*gnd+BL.breathNeck*breath*idle+kick*.4+vk*.5+P.neck+BL.tuckNeck*tuck)*A,BL.k.neck,d,sp);
  const hdP=blSpr(S,'hdP',(BL.runHead*run*gnd+kick*.25+vk*.3+BL.tuckHead*tuck)*A,BL.k.head,d,sp);
  const hdY=blSpr(S,'hdY',(tY-chY*.8*calm)*A,BL.k.head,d,sp);   // head leads turns and cancels the chest counter-turn (eyes stay on the path)
  const hpR=blSpr(S,'hpR',(BL.hipDrop*lift+BL.shift*sh*idle)*A,BL.k.hips,d,sp);
  const hv=(n,key)=>{const h=blLocal(o,n,_blV);if(!h)return 0;const z0=S.hz[key]??h.z;S.hz[key]=h.z;return (h.z-z0)/d;};
  const wR=blSpr(S,'wR',(clamp(-hv('hand_R','R')*BL.wrist*.35,-BL.wristMax,BL.wristMax)+BL.tuckHand*tuck)*A,BL.k.hand,d,sp);
  const wL=blSpr(S,'wL',(clamp(-hv('hand_L','L')*BL.wrist*.35,-BL.wristMax,BL.wristMax)+BL.tuckHand*tuck)*A,BL.k.hand,d,sp);
  // toes: push off as the foot leaves (rising), point through the swing, heel first as it comes down • point in the tuck
  const toe=(f,s)=>(clamp(f.vy*BL.toe*.25,-BL.toeMax,BL.toeMax)*run*gnd+G.toe*s*runK+BL.tuckToe*tuck)*A;
  const tL=blSpr(S,'tL',toe(FL,sL),BL.k.foot,d,sp),tR=blSpr(S,'tR',toe(FR,sR),BL.k.foot,d,sp);
  // idle contrapposto: weight on one leg, the other knee softens (follows the slow shift)
  const ik=BL.idleKnee*idle*A,ikL=ik*Math.max(0,sh),ikR=ik*Math.max(0,-sh);
  // body drops when the legs open (long stride keeps both feet near the ground instead of floating)
  {const spread=Math.min(1,Math.abs(FR.z-FL.z)/.9),add=-(G.drop*run*spread*spread+G.dropRun*run)*A*gnd;
    if(o.b&&Math.abs(add)>1e-4){o.b.position.y+=add;S.byAdd=add;S.byAp=o.b.position.y;}}
  // ---- write (parents first)
  blAdd(o,'hips',0,0,hpR);
  blAdd(o,'chest',chP*up,chY*up,(chR-hpR*.8)*up);   // chest counters the hip drop (opposition)
  blAdd(o,'neck',nkP*up,0,0);
  blAdd(o,'head',hdP*up,hdY*up,0);
  blHeadLevel(o,BL.headLevel*calm*(busy?.3:1));   // eyes stay level on the ground (off in the air / flips: the body frame turns over)
  blAdd(o,'hand_R',wR*up,0,0);blAdd(o,'hand_L',wL*up,0,0);
  const strL=-G.stride*run*clamp(FL.z/.4,-1,1)*A*gnd,strR=-G.stride*run*clamp(FR.z/.4,-1,1)*A*gnd;   // longer stride: push the clip's leg swing further out
  blAdd(o,'thigh_L',-thighA*sL+strL,0,0);blAdd(o,'thigh_R',-thighA*sR+strR,0,0);   // swing thigh drives forward
  blAdd(o,'shin_L',kneeA*sL+ikL,0,0);blAdd(o,'shin_R',kneeA*sR+ikR,0,0);   // swing knee folds
  blAdd(o,'foot_L',tL,0,0);blAdd(o,'foot_R',tR,0,0);
}
// keep the head's side tilt near zero in the body frame (the run clip + chest roll would rock it)
function blHeadLevel(o,w){if(w<.01)return;const h=stBone(o,'head');if(!h)return;h.updateWorldMatrix(true,false);
  h.getWorldQuaternion(_blQ);o.g.getWorldQuaternion(_blG);_blQ.premultiply(_blG.invert());_blA.copy(_blY).applyQuaternion(_blQ);
  const side=Math.atan2(_blA.x,Math.hypot(_blA.y,_blA.z));if(Math.abs(side)>.003)blAdd(o,'head',0,0,side*w);}
if(typeof location!=='undefined'&&/[?&]bloff\b/.test(location.search))window.BL_OFF=1;if(typeof location!=='undefined'&&/[?&]nocape\b/.test(location.search))window.BL_NOCAPE=1;   // ?bloff = layer off (before / after captures)
