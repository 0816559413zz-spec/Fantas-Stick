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
  runNeck:.22,runHead:-.16,stepRoll:.05,hipDrop:.06,stepYaw:.1, // run: neck forward, eyes level, shoulder dip, hip drop, chest counter-turn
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
  if(!BL.on||!o.fileModel||o.rag||!p.al||p.dn||window.BL_OFF){o.bl=null;o.gaitW=0;return;}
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
  const busy=o.cpT>0||!!o.caN||o.castPoseWeight>.05||!!o.glP||!!o.kdP||!!o.ldp,up=busy?BL.castKeep:1;
  S.calm=(S.calm??1)+(((dash||air||tuck>.05)?0:1)-(S.calm??1))*Math.min(1,d*((dash||air||tuck>.05)?20:4));const calm=S.calm;
  const idle=(1-stride)*(1-tuck)*(air?0:1);
  const bt=(now*.001/3.4+(o.blPh??=Math.random()))%1,breath=Math.sin(bt*Math.PI*2);
  const sh=Math.sin(now*.001*Math.PI*2/BL.shiftT+(o.blPh*6.28));
  // feet in the body frame: where + how fast each foot moves along the travel direction (whatever clip / pose moves them)
  const mvx=v.lvx||0,mvz=v.lvz||0,mv=Math.hypot(mvx,mvz),ux=mv>.3?mvx/mv:0,uz=mv>.3?mvz/mv:1;
  const ft=(n,key)=>{const f=blLocal(o,n,_blV);if(!f)return {y:0,along:0,vy:0};const q=S.fp[key]||(S.fp[key]={x:f.x,y:f.y,z:f.z});
    const r={y:f.y,along:((f.x-q.x)*ux+(f.z-q.z)*uz)/d,vy:(f.y-q.y)/d,z:f.z};q.x=f.x;q.y=f.y;q.z=f.z;return r;};
  const gw=o.gaitW=gaitPose(o,p,v,dt,S,P),ow=1-gw;   // procedural gait owns the legs while moving on the ground
  const soak=blSoak(o,p,S,vy,d,gw);if(soak>0)o.gaitW=1;   // soak: planted feet must not lag in the pose smoother either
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
  const chP=blSpr(S,'chP',(BL.breath*-breath*idle+kick*.6+vk*.4+run*.06)*A,BL.k.chest,d,sp)+SOAK.chest*soak;
  const chR=blSpr(S,'chR',(BL.stepRoll*step+BL.shift*-.6*sh*idle)*A,BL.k.chest,d,sp);
  const chY=blSpr(S,'chY',(-BL.stepYaw*step-tY*.25)*A,BL.k.chest,d,sp);
  const nkP=blSpr(S,'nkP',(BL.runNeck*run*gnd+BL.breathNeck*breath*idle+kick*.4+P.neck+BL.tuckNeck*tuck)*A,BL.k.neck,d,sp);
  const hdP=blSpr(S,'hdP',(BL.runHead*run*gnd+kick*.25+BL.tuckHead*tuck)*A,BL.k.head,d,sp);   // landing: head counters the chest dip (stays on the target, no floppy neck)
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
  {const spread=Math.min(1,Math.abs(FR.z-FL.z)/.9),add=-(G.drop*run*spread*spread+G.dropRun*run)*A*gnd*ow;
    if(o.b&&Math.abs(add)>1e-4){o.b.position.y+=add;S.byAdd=(S.byAp!=null?S.byAdd:0)+add;S.byAp=o.b.position.y;}}
  // ---- write (parents first)
  blAdd(o,'hips',0,0,hpR);
  blAdd(o,'chest',chP*up,chY*up,(chR-hpR*.8)*up);   // chest counters the hip drop (opposition)
  blAdd(o,'neck',nkP*up,0,0);
  // head: the aim pose (readyHeadPose) already holds it; on the ground it cancels the chest + neck adds so it never nods with
  // landings / steps (user 2026-12-14: head dropping from inertia looked limp) • in flips / tucks it follows the body (tuck)
  const hdHold=-(chP+nkP)+.05*run*gnd*A;
  const hk=dash||tuck>.05?0:1;S.hk=(S.hk??1)+(hk-(S.hk??1))*Math.min(1,d*(hk?6:20));   // hold in the air too, only flips / dashes let it go
  blAdd(o,'head',lerp(hdP,hdHold,S.hk)*up,hdY*up,0);
  blHeadLevel(o,BL.headLevel*calm*(busy?.3:1));   // eyes stay level on the ground (off in the air / flips: the body frame turns over)
  blAdd(o,'hand_R',wR*up,0,0);blAdd(o,'hand_L',wL*up,0,0);
  const strL=-G.stride*run*clamp(FL.z/.4,-1,1)*A*gnd*ow,strR=-G.stride*run*clamp(FR.z/.4,-1,1)*A*gnd*ow;   // longer stride: push the clip's leg swing further out
  blAdd(o,'thigh_L',(-thighA*sL)*ow+strL,0,0);blAdd(o,'thigh_R',(-thighA*sR)*ow+strR,0,0);   // swing thigh drives forward
  blAdd(o,'shin_L',kneeA*sL*ow+ikL,0,0);blAdd(o,'shin_R',kneeA*sR*ow+ikR,0,0);   // swing knee folds
  blAdd(o,'foot_L',tL*ow,0,0);blAdd(o,'foot_R',tR*ow,0,0);
  // arms pump with the gait (opposite leg): free hand full swing with a bent elbow, wand hand a little (keeps the aim)
  if(gw>.01&&S.gt){const ph=S.gt.ph,hL=gtCurve(ph)[0],hR=gtCurve(ph+.5)[0],off=o.wandL?'R':'L',k=GAIT.arm*gw*A*(busy?.3:1);
    for(const [sd,h] of [['L',hL],['R',hR]]){const a=sd===off?1:GAIT.armWand;blAdd(o,'upper_arm_'+sd,h*k*a,0,0);
      blAdd(o,'forearm_'+sd,-(GAIT.elbow+Math.max(0,-h)*GAIT.elbowSw)*gw*a*A*(busy?.3:1),0,0);}}
}
// keep the head's side tilt near zero in the body frame (the run clip + chest roll would rock it)
function blHeadLevel(o,w){if(w<.01)return;const h=stBone(o,'head');if(!h)return;h.updateWorldMatrix(true,false);
  h.getWorldQuaternion(_blQ);o.g.getWorldQuaternion(_blG);_blQ.premultiply(_blG.invert());_blA.copy(_blY).applyQuaternion(_blQ);
  const side=Math.atan2(_blA.x,Math.hypot(_blA.y,_blA.z));if(Math.abs(side)>.003)blAdd(o,'head',0,0,side*w);}
if(typeof location!=='undefined'&&/[?&]bloff\b/.test(location.search))window.BL_OFF=1;if(typeof location!=='undefined'&&/[?&]nocape\b/.test(location.search))window.BL_NOCAPE=1;   // ?bloff = layer off (before / after captures)
// =====================================================================
//  Procedural gait (user 2026-12-14 "make the whole run set new") — replaces the clip's walk / run legs
//   Each foot has a real cycle: stance = planted on the ground (locked in the world, no sliding) → toe-off → swing arc
//   (heel up behind, knee folds, reaches forward) → heel strike ahead of the hip. Cadence and stance share follow speed
//   (walk = long double support, run = short contact + flight). 2-bone IK (thigh, shin) puts each ankle on its target,
//   knees bend toward the facing. Body bobs (walk: high at mid-stance, run: dips on contact, rises in flight).
//   The clip plays idle while the gait owns the legs (o.gaitW, read by animTick in js/35); arms sync through o.walk.
// =====================================================================
// sprint angle curves per leg cycle (u 0 = contact): [hip flexion +forward, knee flexion] in degrees, from running biomechanics
// (contact ~35/15, toe-off ~-20/15 at 25%, heel up ~110 knee at 50%, knee drive ~50 hip at 70%, reach + paw back)
const GAIT_K=[[0,32,14],[.25,-22,14],[.38,-18,65],[.52,8,112],[.68,48,105],[.82,55,45],[.93,40,16],[1,32,14]].map(k=>[k[0],k[1]*Math.PI/180,k[2]*Math.PI/180]);
const _gc=[0,0];
function gtCurve(u){u=((u%1)+1)%1;const K=GAIT_K;let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],t=(u-a[0])/(b[0]-a[0]),e=(1-Math.cos(Math.PI*t))/2;return [lerp(a[1],b[1],e),lerp(a[2],b[2],e)];}
const GAIT={on:true,cadW:[1.8,.1],cadR:[2.6,.07],duty:[.62,.4],toeOff:.25,toePush:.55,ampW:.45,
  bobW:.02,bobR:.018,flyR:.03,heelStrike:.3,swingToe:.35,hipYaw:.07,hipRoll:.025,runAt:[2.6,6.5],wK:7,clipOff:.25,arm:1.1,armWand:.25,elbow:.35,elbowSw:.6};
const _gH=new THREE.Vector3(),_gK=new THREE.Vector3(),_gA=new THREE.Vector3(),_gT=new THREE.Vector3(),_gD=new THREE.Vector3(),_gP=new THREE.Vector3(),
  _gF=new THREE.Vector3(),_gR=new THREE.Vector3(),_gQ=new THREE.Quaternion(),_gQ2=new THREE.Quaternion(),_gU=new THREE.Vector3(),_gV=new THREE.Vector3();
// rotate a bone so its world direction `from` turns onto `to` (guarded like blAdd)
function gtTurn(o,n,from,to){const k=blBone(o,n);if(!k)return;const b=k.b,q=b.quaternion;if(!k.on){k.base.copy(q);k.on=true;}
  _gU.copy(from).normalize();_gV.copy(to).normalize();if(_gU.dot(_gV)>.99999)return;
  _gQ.setFromUnitVectors(_gU,_gV);b.parent.getWorldQuaternion(_gQ2);q.premultiply(_gQ2.clone().invert().multiply(_gQ).multiply(_gQ2));k.ap.copy(q);}
// set a bone's world rotation (guarded)
function gtWorldQ(o,n,wq){const k=blBone(o,n);if(!k)return;const b=k.b,q=b.quaternion;if(!k.on){k.base.copy(q);k.on=true;}
  b.parent.getWorldQuaternion(_gQ2);q.copy(_gQ2.invert().multiply(wq));k.ap.copy(q);}
function gtPos(o,n,out){const b=stBone(o,n);if(!b)return null;b.getWorldPosition(out);return out;}
// returns gait weight (0 = off) • call after the poses wrote the legs, before the body-life upper layer reads the feet
function gaitPose(o,p,v,dt,S,P){
  const G=GAIT,d=clamp(dt,1e-3,.05);let T=S.gt;
  const gp=o.g.position;
  if(!T)T=S.gt={ph:0,w:0,ft:[{st:null,pl:new THREE.Vector3(),lf:new THREE.Vector3()},{st:null,pl:new THREE.Vector3(),lf:new THREE.Vector3()}],
    vx:0,vz:0,px:gp.x,pz:gp.z,ah:null,fr:[null,null],bob:0};
  // world velocity (smoothed) from the drawn position
  const vx=(gp.x-T.px)/d,vz=(gp.z-T.pz)/d;T.px=gp.x;T.pz=gp.z;const kv=Math.min(1,d*14);T.vx+=(clamp(vx,-25,25)-T.vx)*kv;T.vz+=(clamp(vz,-25,25)-T.vz)*kv;
  const sp=Math.hypot(T.vx,T.vz);
  const air=(p.z||0)>groundH(p.x,p.y,p.z)+.2;
  const blocked=!G.on||air||!!(o.d2s||o.djs||p.ds||o.caN||o.glP||o.kdP||o.ldp||p.lgd||p.fl||p.fr||p.st||o.tfl||(p.ea&&(p.ea[1]||p.ea[4]))||p.gl&&p.gl[0]>0||p.flg||p.wn&&p.wn[5]>=1);
  const want=blocked?0:clamp((sp-.25)/.9,0,1);
  T.w+=(want-T.w)*Math.min(1,d*(want>T.w?G.wK:G.wK*1.6));
  // rest references while standing (ankle height, foot rotation in the body frame)
  o.g.getWorldQuaternion(_gQ);
  const names=[['thigh_L','shin_L','foot_L'],['thigh_R','shin_R','foot_R']];
  if(!air&&sp<.2&&T.w<.05){const fA=gtPos(o,'foot_L',_gA);if(fA){const h=fA.y-gp.y;T.ah=T.ah==null?h:lerp(T.ah,h,.1);}
    for(let i=0;i<2;i++){const f=stBone(o,names[i][2]);if(f){f.getWorldQuaternion(_gQ2);const r=_gQ.clone().invert().multiply(_gQ2);T.fr[i]=T.fr[i]?T.fr[i].slerp(r,.1):r;}}
    S.legRest=gtRest(o,names,S.legRest);}
  if(T.w<.01){T.ph=0;T.ft[0].st=T.ft[1].st=null;T.bob=T.hy=T.hr=0;return 0;}
  if(o.b&&T.bob){o.b.position.y+=T.bob;S.byAdd=(S.byAp!=null?S.byAdd:0)+T.bob;S.byAp=o.b.position.y;}
  blAdd(o,'hips',0,T.hy||0,T.hr||0);
  const ah=T.ah??.09,w=T.w*T.w*(3-2*T.w);
  const runK=clamp((sp-G.runAt[0])/(G.runAt[1]-G.runAt[0]),0,1);
  // leg length from the bones
  const th=gtPos(o,'thigh_L',_gH),sh=gtPos(o,'shin_L',_gK),an=gtPos(o,'foot_L',_gA);if(!th||!sh||!an)return 0;
  const la=th.distanceTo(sh),lb=sh.distanceTo(an),L=la+lb;
  // reference: real running ~2.7-3 steps/s, short contact + long flight, stance knee ~40°, swing heel to about knee height (user 2026-12-14: no fast short choppy steps)
  const _h0=gtPos(o,'thigh_L',_gP),hh=Math.max(.1,_h0.y-(gp.y+ah));
  const amp=lerp(G.ampW,1,runK)*P.amp;
  const fk=(u,out)=>{const k=gtCurve(u),h=k[0]*amp,n=k[1]*lerp(.6,1,runK)*P.amp;out[0]=la*Math.sin(h)+lb*Math.sin(h-n);out[1]=-(la*Math.cos(h)+lb*Math.cos(h-n));return out;};
  const c0=fk(0,[0,0]),c1=fk(G.toeOff,[0,0]),cFw=c0[0],cBk=c1[0];   // where the foot lands / leaves, ahead of / behind the hip
  const cad=lerp(G.cadW[0]+G.cadW[1]*sp,G.cadR[0]+G.cadR[1]*sp,runK);let Tc=2/Math.max(.5,cad);
  // stance share = time the hip needs to pass over the planted foot; walk keeps one foot down (floor), run gets flight instead of faster steps
  const dMax=lerp(G.duty[0],G.duty[1],runK),dMin=lerp(.5,.08,runK),span=Math.max(.05,cFw-cBk);let duty=span/(Math.max(.3,sp)*Tc);
  if(duty<dMin){Tc=span/(Math.max(.3,sp)*dMin);duty=dMin;}duty=Math.min(duty,dMax);
  T.ph=(T.ph+d/Tc)%1;
  o.walk=T.ph*Math.PI*2;   // step sounds / old rig follow the same step clock
  // arms: hold the walk / run clip on the gait clock (clip: left foot lands at 25% of the cycle, measured)
  const AN=o.anim;if(AN&&AN.cur&&/walk|run/.test(AN.curName||'')){const du=AN.cur.getClip().duration;AN.cur.time=((T.ph+G.clipOff)%1)*du;}
  
  _gF.set(0,0,1).applyQuaternion(_gQ);_gF.y=0;_gF.normalize();if(o.lc&&o.lc.hy)_gF.applyAxisAngle(_blY,o.lc.hy);   // knee pole = facing (+ loco hip turn toward the move)
  const ux=sp>.05?T.vx/sp:_gF.x,uz=sp>.05?T.vz/sp:_gF.z;
  // body bob per step: walk rises over the planted leg, run dips on contact and floats in the flight
  {const s2=(T.ph%.5)/.5,c=Math.min(.95,2*duty);
    const run=s2<c?-G.bobR*Math.sin(Math.PI*s2/c):G.flyR*Math.sin(Math.PI*(s2-c)/(1-c));
    T.bobT=lerp(G.bobW*Math.cos(Math.PI*2*s2)*-1,run,runK);}
  let bob=T.bobT||0;
  for(let i=0;i<2;i++){const F=T.ft[i],N=names[i],ph=(T.ph+i*.5)%1,st=ph<duty;
    const H=gtPos(o,N[0],_gH);if(!H)continue;
    const hx=H.x,hz=H.z;   // hip over the ground
    if(st){if(F.st!==true){const r=lerp(cFw,cBk,ph/duty);F.pl.set(hx+ux*r,gp.y+ah,hz+uz*r);}   // touchdown: plant ahead of the hip, locked in the world
      _gT.copy(F.pl);_gT.y=gp.y+ah;}
    else{// swing: real sprint hip / knee angle curves (toe-off → heel up → knee drive → reach → paw back)
      const s=(ph-duty)/(1-duty),c=fk(G.toeOff+(1-G.toeOff)*s,_gc);
      _gT.set(hx+ux*c[0],Math.max(gp.y+ah,H.y+c[1]),hz+uz*c[0]);}
    F.st=st;
    // blend with the pose's own foot
    const A0=gtPos(o,N[2],_gA);_gT.lerp(A0,1-w);
    gtIK(o,N,H,_gT,la,lb,_gF);
    // foot: back to its standing rotation in the body frame, then toe-off / swing point / heel strike
    if(T.fr[i]){const s2=st?ph/duty:(ph-duty)/(1-duty);
      const pit=(st?-G.toePush*clamp((s2-.55)/.45,0,1)**2:-G.swingToe*Math.sin(Math.PI*Math.min(1,s2*1.3))+G.heelStrike*clamp((s2-.75)/.25,0,1))*w*(.6+.4*runK);
      o.g.getWorldQuaternion(_gQ);_gQ.multiply(T.fr[i]);const f=stBone(o,N[2]);const cur=f.getWorldQuaternion(new THREE.Quaternion());cur.slerp(_gQ,w);gtWorldQ(o,N[2],cur);
      if(Math.abs(pit)>1e-3)blAdd(o,N[2],-pit,0,0);}
  }
  T.bob=bob*w*P.amp;   // applied next frame before the IK (pelvis first)
  // pelvis: the swinging leg's hip turns forward, the stance side carries the weight (hip drops on the swing side)
  const c=Math.cos(T.ph*Math.PI*2);T.hy=G.hipYaw*c*w*clamp(sp/4,.4,1)*P.amp;T.hr=G.hipRoll*Math.sin(T.ph*Math.PI*4)*w*(1-.5*runK)*P.amp;
  return w;
}

// 2-bone IK on one leg (names [thigh, shin, foot]): ankle onto T (world), knee bends toward pole (world dir)
// rest frame of thigh / shin in the body frame (rotation + bone axis), taken while standing: IK keeps each bone's twist from it
function gtRest(o,names,old){const gi=o.g.getWorldQuaternion(new THREE.Quaternion()).invert(),R=old||{};
  for(const N of names)for(let j=0;j<2;j++){const b=stBone(o,N[j]),c=stBone(o,N[j+1]);if(!b||!c)continue;
    const q=b.getWorldQuaternion(new THREE.Quaternion()).premultiply(gi),a=c.getWorldPosition(new THREE.Vector3()).sub(b.getWorldPosition(new THREE.Vector3())).applyQuaternion(gi).normalize();
    const r=R[N[j]];if(r){r.q.slerp(q,.1);r.a.lerp(a,.1).normalize();}else R[N[j]]={q,a};}
  return R;}
const _gM1=new THREE.Matrix4(),_gM2=new THREE.Matrix4(),_gBx=new THREE.Vector3(),_gBz=new THREE.Vector3();
function gtBasis(a,f,M){_gBz.copy(f).addScaledVector(a,-f.dot(a));if(_gBz.lengthSq()<1e-6)_gBz.set(0,0,1).addScaledVector(a,-a.z);_gBz.normalize();_gBx.crossVectors(a,_gBz);return M.makeBasis(_gBx,a,_gBz);}
// aim one bone (body frame axis a1) with its front facing f1, twist from rest — no drifting roll
function gtAim(o,n,rest,a1,f1){const r=rest&&rest[n];if(!r)return false;const F0=_gP.set(0,0,1);
  gtBasis(r.a,F0,_gM1);gtBasis(a1,f1,_gM2);const R=new THREE.Quaternion().setFromRotationMatrix(_gM2.multiply(_gM1.transpose()));
  const wq=o.g.getWorldQuaternion(new THREE.Quaternion()).multiply(R.multiply(r.q));gtWorldQ(o,n,wq);return true;}
function gtIK(o,N,H,T,la,lb,pole){
  const Tt=T.clone();_gD.copy(Tt).sub(H);let dd=_gD.length();dd=clamp(dd,Math.abs(la-lb)+1e-3,(la+lb)*.999);_gD.normalize();
  const ca=clamp((la*la+dd*dd-lb*lb)/(2*la*dd),-1,1),sa=Math.sqrt(1-ca*ca);
  _gR.copy(pole).addScaledVector(_gD,-pole.dot(_gD));if(_gR.lengthSq()<1e-6)_gR.set(0,0,1);_gR.normalize();
  const Kd=_gK.copy(H).addScaledVector(_gD,la*ca).addScaledVector(_gR,la*sa).clone();
  const rest=o.bl&&o.bl.legRest;
  if(rest&&rest[N[0]]&&rest[N[1]]){const gi=o.g.getWorldQuaternion(new THREE.Quaternion()).invert(),pb=pole.clone().applyQuaternion(gi);
    gtAim(o,N[0],rest,Kd.clone().sub(H).applyQuaternion(gi).normalize(),pb);
    const K1=gtPos(o,N[1],_gP).clone();gtAim(o,N[1],rest,Tt.clone().sub(K1).applyQuaternion(gi).normalize(),pb);return;}
  const K0=gtPos(o,N[1],_gP).clone();gtTurn(o,N[0],K0.sub(H),Kd.sub(H));
  const K1=gtPos(o,N[1],_gP).clone(),A1=gtPos(o,N[2],_gA).clone();gtTurn(o,N[1],A1.sub(K1),Tt.sub(K1));}
// landing soak (user 2026-12-14: a small, quick give from the impact — not a deep squat): body drops, feet stay planted (IK),
// knees take it, chest tips a little • scaled by fall speed • head is held by blPose
const SOAK={drop:.24,min:.55,vRef:11,down:.09,up:.42,chest:.32};   // user 2026-12-14: round 1 (.085) was not visible
function blSoak(o,p,S,vy,d,gw){
  // impact = the drawn body stops falling (the model eases down after the sim lands, so the sim contact is too early)
  if(vy<-1)S.fallV=Math.min(S.fallV??0,vy);else{if((S.fallV??0)<-3)S.sk={t:0,a:clamp(-S.fallV/SOAK.vRef,SOAK.min,1)};S.fallV=0;}
  const K=S.sk;if(!K)return 0;K.t+=d;const T=SOAK.down+SOAK.up;if(K.t>=T){S.sk=null;return 0;}
  const c=K.t<SOAK.down?Math.sin(Math.PI/2*K.t/SOAK.down):.5+.5*Math.cos(Math.PI*(K.t-SOAK.down)/SOAK.up),q=K.a*c;
  if(o.b&&q>1e-3){
    const names=[['thigh_L','shin_L','foot_L'],['thigh_R','shin_R','foot_R']],keep=names.map(N=>{const f=gtPos(o,N[2],new THREE.Vector3());return f&&f.clone();});
    const add=-SOAK.drop*q;o.b.position.y+=add;S.byAdd=(S.byAp!=null?S.byAdd:0)+add;S.byAp=o.b.position.y;
    o.g.getWorldQuaternion(_gQ);_gF.set(0,0,1).applyQuaternion(_gQ);_gF.y=0;_gF.normalize();
    for(let i=0;i<2;i++){const N=names[i],H=gtPos(o,N[0],new THREE.Vector3()),Kn=gtPos(o,N[1],new THREE.Vector3()),A=gtPos(o,N[2],new THREE.Vector3());if(!H||!keep[i])continue;
      const gy=o.g.position.y+(S.gt&&S.gt.ah!=null?S.gt.ah:.09);if(keep[i].y<gy)keep[i].y=gy;   // never push a foot under the floor
      gtIK(o,N,H,keep[i],H.distanceTo(Kn),Kn.distanceTo(A),_gF);}}
  return q;
}
