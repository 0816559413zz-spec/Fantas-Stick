// =====================================================================
//  Locomotion feel (smooth-movement round, user 2026-12-06, designs/movement-smooth.md "Locomotion answers") — view only
//   • Legs walk the real move direction while the upper body keeps aiming: hips turn toward the move (clamped), spine turns back;
//     backpedal = walk clip played backwards with the hips facing back-ish • diagonals blend.
//   • Lean with acceleration (start / brake / bank into turns) + upper body leans into the run direction (camera rolls a little with it).
//   • Turn in place: feet stay planted until the aim turns past `turnStep`, then a quick foot shuffle catches up.
//   • Landing soak: knees + body drop scaled by the fall speed (hard landings deeper; the host also slows you, PLAY.hardV).
//   • Ledge grab poses (snapshot lgd, host js/09-ledge): hang, shimmy, slow pull-up (knee onto the lip), jump pull-up (yank + tuck).
//  locoPose: called from syncPlayers (js/35) right after rigStd • ledgePose: from dashPose (js/72-dash-pose) • LOCO.cam: read by the camera (js/31).
// =====================================================================
const LOCO={on:true,upright:0.85,hipMax:1.0,hipK:9,backIn:2.05,backOut:1.8,leanAcc:0.02,leanMax:0.2,runLean:0.07,runRoll:0.07,leanK:7,turnStep:1.05,stepK:13,
  landMin:5.5,landMax:14,landT:0.42,airHip:0.35,armLag:0.012,camRoll:0.35,kick:9,kickBias:0.25,kickF:0.68,
  cam:{roll:0,dip:0,pull:0,kick:0}};
const _lcQ=new THREE.Quaternion(),_lcY=new THREE.Vector3(0,1,0),_lcP=new THREE.Quaternion(),_lcA=new THREE.Vector3();
function _lcW(a){return Math.atan2(Math.sin(a),Math.cos(a));}
// additive yaw on a model bone (guarded like dpKnees: undo last frame's add when the clip did not overwrite it)
function lcBoneYaw(o,name,a){
  const m=o.fileModel;if(!m)return;let B=o.lcB;if(!B||B.m!==m)B=o.lcB={m};
  let k=B[name];if(k===undefined){const b=m.getObjectByName(name);k=B[name]=b?{b,base:new THREE.Quaternion(),ap:new THREE.Quaternion(),on:false}:null;}
  if(!k)return;const q=k.b.quaternion;
  if(k.on&&q.equals(k.ap))q.copy(k.base);
  if(Math.abs(a)<0.002){k.on=false;return;}
  // turn about the true vertical (world up seen from the parent bone), not the bone's own Y: the hips/spine are bent forward,
  // so a local-Y twist tipped the chest sideways ~20° when strafing (user: upper body leans while walking)
  k.base.copy(q);const pa=k.b.parent;
  if(pa){pa.getWorldQuaternion(_lcP);_lcA.copy(_lcY).applyQuaternion(_lcP.invert());q.premultiply(_lcQ.setFromAxisAngle(_lcA,a));}
  else q.multiply(_lcQ.setFromAxisAngle(_lcY,a));
  k.ap.copy(q);k.on=true;
}
function locoOff(o){o.clKick=null;o.lcSpY=0;o.lcUpW=0;if(o.lc){lcBoneYaw(o,'hips',0);lcBoneYaw(o,'spine',0);o.lc.hy=0;}o.lkAdd=null;o.lkW=0;}
// spine counter-turn after stanceSpine (js/35): before, the stance reset the spine to rest + bend, so the chest turned with the hips
// toward the walk direction and the stance's forward bend showed as a sideways lean when strafing (user 2026-12-07)
// keep the chest upright sideways while walking (user 2026-12-07 recheck: diagonal / side walks still tipped the upper body 5-9°,
//  from the walk clip + hip/spine twist): measure the chest's side tilt in the body (facing) frame and turn the chest back
//  about the facing axis by LOCO.upright of it. Forward lean is kept. The chest is re-posed by the clip every frame, so nothing builds up.
const _lcU=new THREE.Vector3(),_lcF=new THREE.Vector3(),_lcQ2=new THREE.Quaternion(),_lcQ3=new THREE.Quaternion(),_lcQ4=new THREE.Quaternion();
function lcUpright(o){const w=o.lcUpW||0;if(w<0.01||!o.fileModel)return;const ch=stBone(o,'chest');if(!ch||!ch.parent)return;
  const F=o.b||o.g;F.updateWorldMatrix(true,false);ch.updateWorldMatrix(true,false);
  F.getWorldQuaternion(_lcQ3);ch.getWorldQuaternion(_lcQ2);_lcQ4.copy(_lcQ3).invert().multiply(_lcQ2);   // chest in the facing frame
  _lcU.set(0,1,0).applyQuaternion(_lcQ4);const side=Math.atan2(_lcU.x,Math.hypot(_lcU.y,_lcU.z));if(Math.abs(side)<0.003)return;
  _lcF.set(0,0,1).applyQuaternion(_lcQ3);   // facing forward axis (world)
  ch.parent.getWorldQuaternion(_lcP);_lcA.copy(_lcF).applyQuaternion(_lcP.invert());   // into the chest parent frame
  ch.quaternion.premultiply(_lcQ.setFromAxisAngle(_lcA,side*LOCO.upright*w));}
function lcSpineLate(o){if(o.lc){lcBoneYaw(o,'spine',o.lcSpY||0);lcUpright(o);}}
// returns true while the walk clip should play backwards (read next frame by animTick st.rev)
function locoPose(o,p,v,dt,now,isMe){
  if(!LOCO.on||!p.al||p.dn||p.fl||o.rag||p.gh||p.df||o.tfl){locoOff(o);if(isMe){LOCO.cam.roll=0;LOCO.cam.dip=0;}return;}
  const S=o.lc||(o.lc={fy:o.g.rotation.y,hy:0,pf:0,ps:0,af:0,as:0,lean:0,roll:0,back:0,step:0,stepL:0,air:0,pz:o.zs||0,vy:0,fallV:0,land:null,lsh:0});
  const gy=o.g.rotation.y,busy=!!(o.d2s||o.djs||p.ds||p.lgd||p.ea&&(p.ea[1]||p.ea[4])||p.gl&&p.gl[0]>0||p.flg||o.caN==='pf_spin');   // Pyro punch 3: the pose owns the hop + landing (no landing soak, fist meets the floor)
  const air=(p.z||0)>groundH(p.x,p.y,p.z)+0.35;
  // vertical speed from the drawn height (smooth, works on clients)
  const vy=(o.zs-S.pz)/Math.max(dt,1e-3);S.pz=o.zs;S.vy+=(vy-S.vy)*Math.min(1,dt*30);
  if(air){S.fallV=Math.min(S.fallV,S.vy);}
  else if(S.air>0.5&&S.fallV<-LOCO.landMin&&!o.d2s&&!p.lgd){const k=clamp((-S.fallV-LOCO.landMin)/(LOCO.landMax-LOCO.landMin),0.12,1);S.land={t:0,k,dur:LOCO.landT*(0.55+0.65*k)};}
  if(!air)S.fallV=0;
  S.air=air?1:0;
  // acceleration in the local frame (smoothed) → lean
  const f=v.lvz,s=v.lvx,k=Math.min(1,dt*10);
  S.af+=((f-S.pf)/Math.max(dt,1e-3)-S.af)*k;S.as+=((s-S.ps)/Math.max(dt,1e-3)-S.as)*k;S.pf=f;S.ps=s;
  const run=Math.min(1,v.sp/5.5);
  let lt=busy||air?0:clamp(S.af*LOCO.leanAcc,-LOCO.leanMax,LOCO.leanMax)+LOCO.runLean*clamp(f/5.5,-0.6,1);
  let rt=busy||air?0:clamp(S.as*LOCO.leanAcc,-LOCO.leanMax,LOCO.leanMax)+LOCO.runRoll*clamp(s/5.5,-1,1);
  const lk=1-Math.exp(-dt*LOCO.leanK);S.lean+=(lt-S.lean)*lk;S.roll+=(rt-S.roll)*lk;
  // feet direction: walk toward the move, backpedal facing back-ish, planted when idle
  const moving=v.sp>0.8&&!air;
  let want=null;
  if(moving){const rel=Math.atan2(s,f);   // + = to the left (local +x = left)
    S.back=S.back?(Math.abs(rel)>LOCO.backOut?1:0):(Math.abs(rel)>LOCO.backIn?1:0);
    S.side=Math.sin(rel)*(S.back?.6:1);const hm=o.mcW>.5?MOCAP.hipMax:LOCO.hipMax;   // mocap: hips turn further toward a side run
    const legRel=S.back?_lcW(rel-Math.PI):rel;want=gy+clamp(legRel,-hm,hm);
    S.fy+=_lcW(want-S.fy)*Math.min(1,dt*LOCO.hipK*(0.5+run));S.step=0;}
  else{S.back=0;S.side=0;const d=_lcW(S.fy-gy);
    if(busy||air){S.fy+=_lcW(gy-S.fy)*Math.min(1,dt*8);}
    else if(S.step>0||Math.abs(d)>LOCO.turnStep){if(S.step<=0){S.step=1e-3;S.stepL=d>0?1:0;}S.step+=dt;S.fy+=_lcW(gy-S.fy)*Math.min(1,dt*LOCO.stepK);if(Math.abs(_lcW(S.fy-gy))<0.06||S.step>0.4)S.step=0;}}
  let hip=clamp(_lcW(S.fy-gy),-LOCO.turnStep-0.2,LOCO.turnStep+0.2);if(air)hip*=LOCO.airHip;if(busy)hip=0;
  S.hy+=(hip-S.hy)*Math.min(1,dt*18);
  o.lcUpW=(o.lcUpW||0)+((moving&&!busy?1:0)-(o.lcUpW||0))*Math.min(1,dt*8);   // upright fix fades in while walking (lcUpright)
  lcBoneYaw(o,'hips',S.hy);o.lcSpY=-S.hy*0.92;   // spine counter-turn is applied later (lcSpineLate): the class stance rewrites the spine after this
  // body lean / roll
  o.b.rotation.x+=S.lean;o.b.rotation.z+=S.roll;
  // free arm lags with the acceleration
  if(!busy&&!o.caN&&!(o.castT>0))o.armL.rotation.x+=clamp(-S.af*LOCO.armLag,-0.3,0.3);
  // turn-in-place foot shuffle: lift one leg then the other while the feet catch up
  let kr=0,kl=0;
  if(S.step>0){const u=Math.min(1,S.step/0.32),a=Math.sin(Math.PI*Math.min(1,u*1.6)),b=Math.sin(Math.PI*clamp(u*1.6-0.6,0,1)),L0=S.stepL?a:b,L1=S.stepL?b:a;
    o.legs[0].rotation.x-=0.32*L0;o.legs[1].rotation.x-=0.32*L1;kr+=0.55*L0;kl+=0.55*L1;o.b.position.y+=0.02*(a+b);}
  // landing soak
  let lw=0,dip=0;
  if(S.land){const L=S.land;L.t+=dt;const u=L.t/L.dur;
    if(u>=1||busy)S.land=null;else{const c=u<0.18?_ce(u/0.18):1-_cs((u-0.18)/0.82),q=L.k*c;
      if(v.sp>3)L.t+=dt*0.8;   // running out of it: shorter soak
      o.b.position.y-=0.34*q;o.b.rotation.x+=0.28*q;o.legs[0].rotation.x-=0.62*q;o.legs[1].rotation.x-=0.3*q;o.legs[0].rotation.z-=0.1*q;o.legs[1].rotation.z+=0.1*q;
      kr+=1.25*q;kl+=0.95*q;o.armL.rotation.z+=0.45*q;lw=Math.min(1,q*4);dip=q;}}
  o.lkAdd=kr||kl?[kr,kl]:null;o.lkW=Math.max(lw,S.step>0?0.8:0);
  if(isMe){LOCO.cam.roll=S.roll*LOCO.camRoll;LOCO.cam.dip=dip;}
  // robe hem kicks toward the walk direction with each step (cloth sim js/49 reads o.clKick, world accel) so the move direction reads through the long robe
  if(moving&&!busy&&LOCO.kick){const sp=Math.max(0.1,Math.hypot(o.svx||0,o.svz||0)),a=LOCO.kick*run*(LOCO.kickBias+(1-LOCO.kickBias)*Math.abs(Math.sin(S.kph=(S.kph||0)+dt*v.sp*LOCO.kickF)));o.clKick=[(o.svx||0)/sp*a,(o.svz||0)/sp*a];}else o.clKick=null;
  return S.back;
}
// ---------- ledge grab poses (snapshot lgd = [phase, progress, wall normal angle, shimmy]) ----------
const LDGP={elHang:-0.6,elPull:1.3,armUp:-3.0,armIn:0.16,lean:0.12,legSw:0.12,pullLean:0.55,yankLean:0.25};
function ledgePose(o,p,dt,now){
  const L=p.lgd;let S=o.ldp;
  if(!L||!p.al){if(S){o.ldp=null;if(S.ph===0)o.lc&&(o.lc.fallV=0);}return false;}
  if(!S||S.ph!==L[0])S=o.ldp={ph:L[0],t:0,sh:0};
  S.t+=dt;
  // face the wall (normal points from the wall toward us)
  const A=L[2]+Math.PI;o.g.rotation.y=Math.atan2(Math.cos(A),Math.sin(A));
  o.dp=null;if(o.ring)o.ring.visible=false;   // cloth swings free while hanging / climbing (user 2026-12-07; was clRigid = glued)
  o.clWall=L[0]===0?L[2]:null;   // hanging: cloth collides with the flat wall face (js/49), not the round obstacle pieces that pushed it out sideways
  const R=o.armR.rotation,Lr=o.armL.rotation,b=o.b,lg=o.legs;
  let kr=0,kl=0;
  if(L[0]===0){   // hang, a soft swing • shimmy = hand over hand
    if(L[3])S.sh+=dt*7*L[3];const sw=Math.sin(now/520),sh=Math.sin(S.sh),catchK=1-_cs(Math.min(1,S.t/0.18));
    R.set(LDGP.armUp-0.1*sh,0,LDGP.armIn+0.12*sh);Lr.set(LDGP.armUp+0.1*sh,0,-LDGP.armIn+0.12*sh);
    b.rotation.x=LDGP.lean+0.06*catchK;b.rotation.z=0.06*sh;b.position.y=-0.06*catchK;
    lg[0].rotation.set(-0.12+LDGP.legSw*sw-0.15*Math.max(0,sh),0,0.05+0.12*Math.abs(sh));lg[1].rotation.set(0.06-LDGP.legSw*sw-0.15*Math.max(0,-sh),0,-0.05-0.12*Math.abs(sh));
    kr=0.35+0.2*catchK+0.25*Math.max(0,sh);kl=0.25+0.2*catchK+0.25*Math.max(0,-sh);S.el=LDGP.elHang+0.25*catchK;
  }else if(L[0]===1){   // slow pull: arms press down, right knee onto the lip, stand
    const u=L[1],pr=_cs(clamp(u/0.55,0,1)),kn=_cs(clamp((u-0.35)/0.3,0,1))*(1-_cs(clamp((u-0.8)/0.2,0,1))),st=_cs(clamp((u-0.78)/0.22,0,1));
    const ax=lerp(LDGP.armUp,-0.35,pr)*(1-st)+(-0.3)*st;R.set(ax,0,lerp(LDGP.armIn,-0.25,pr)*(1-st));Lr.set(ax,0,lerp(-LDGP.armIn,0.25,pr)*(1-st));
    b.rotation.x=(LDGP.lean+(LDGP.pullLean-LDGP.lean)*pr)*(1-st);b.position.y=-0.15*kn;
    lg[0].rotation.set(-1.45*kn,0,0.05*kn);lg[1].rotation.set(0.25*pr*(1-st),0,0);
    kr=2.0*kn+0.3*(1-pr);kl=0.5*pr*(1-st)+0.25*(1-pr);S.el=lerp(LDGP.elHang,LDGP.elPull,Math.sin(Math.PI*Math.min(1,pr*1.1)))*(1-st);
  }else{   // jump pull: yank, tuck, open for the landing
    const u=L[1],yk=_ce(clamp(u/0.3,0,1)),tk=_cs(clamp((u-0.2)/0.35,0,1))*(1-_cs(clamp((u-0.75)/0.25,0,1)));
    R.set(lerp(LDGP.armUp,-0.15,yk),0,lerp(LDGP.armIn,-0.45,yk));Lr.set(lerp(LDGP.armUp,-0.15,yk),0,lerp(-LDGP.armIn,0.45,yk));
    b.rotation.x=-0.1*yk*(1-tk)+LDGP.yankLean*tk;
    lg[0].rotation.set(-1.35*tk,0,0.04);lg[1].rotation.set(-1.15*tk,0,-0.04);kr=1.9*tk;kl=1.7*tk;S.el=lerp(LDGP.elHang,LDGP.elPull,Math.sin(Math.PI*yk))*(1-tk*0.5);
  }
  o.lkAdd=null;o.lkW=1;dpKnees(o,kr,kl);
  return true;
}

// ---------- weapon on the back while hanging / pulling up (user 2026-12-06) ----------
// Runs after syncPlayers (js/37), after every class view placed its weapon: moves the weapon root so the weapon (pivot) sits on the back.
// LGEAR.<kind> = [pos x,y,z in the body frame (+z front, -x right, +y up), rot x,y,z of the weapon in that frame] • in/out = blend speed
const LGEAR={inK:12,outK:8,frost:[-0.2,1.62,-0.36,0,0,0.6],dark:[0.1,1.5,-0.38,0,0,0.6]};
const _lgrM=new THREE.Matrix4(),_lgrM2=new THREE.Matrix4(),_lgrP=new THREE.Vector3(),_lgrQa=new THREE.Quaternion(),_lgrS=new THREE.Vector3(),_lgrP2=new THREE.Vector3(),_lgrQ2=new THREE.Quaternion(),_lgrE=new THREE.Euler(),_lgrQ3=new THREE.Quaternion();
function lgPlace(o,root,pivot,c,w){
  if(!root||!pivot||!root.parent||!root.visible)return;
  o.g.updateMatrixWorld(true);
  const rel=_lgrM.copy(root.matrixWorld).invert().multiply(pivot.matrixWorld);   // pivot in root space
  pivot.matrixWorld.decompose(_lgrP,_lgrQa,_lgrS);
  _lgrP2.set(c[0],c[1],c[2]).applyMatrix4(o.g.matrixWorld);o.g.getWorldQuaternion(_lgrQ2);_lgrE.set(c[3],c[4],c[5]);_lgrQ2.multiply(_lgrQ3.setFromEuler(_lgrE));
  _lgrP.lerp(_lgrP2,w);_lgrQa.slerp(_lgrQ2,w);
  _lgrM2.compose(_lgrP,_lgrQa,_lgrS).multiply(rel.invert());   // wanted root world
  _lgrM.copy(root.parent.matrixWorld).invert().multiply(_lgrM2);_lgrM.decompose(root.position,root.quaternion,_lgrS);root.scale.copy(_lgrS);root.updateMatrixWorld(true);
}
function ledgeGearAll(dt){
  for(const [,o] of PM3){if(!o.g)continue;const want=o.ldp?1:0;let w=o.lgW||0;
    w+=(want-w)*Math.min(1,dt*(want?LGEAR.inK:LGEAR.outK));if(w<0.002&&!want){o.lgW=0;continue;}o.lgW=w;
    if(o.fw&&o.fw.g.visible)lgPlace(o,o.fw.g,o.sword&&o.sword.visible?o.sword:o.axe,LGEAR.frost,w);
    if(o.darkSwordRoot&&o.darkWeapon)lgPlace(o,o.darkSwordRoot,o.darkWeapon,LGEAR.dark,w);}
}
if(window.WD)Object.assign(window.WD,{LOCO,LDGP,CAMFX,LGEAR});

// ---------- Gait (user 2026-12-14 "walk very bad, redo, don't follow the old pose") ----------
// One procedural walk → run for player models (rig): replaces the GLB walk/run clips (idle clip plays under it, js/35 animTick)
// and the class stances while moving. Steps follow the ground speed (no skating): cadence rises with speed, long strides +
// a flight phase at full run. Wand hand trails behind (wand pointing back-down), free hand swings against its leg.
// Phase = o.walk (2π per stride, right foot strikes at 0, left at π: footstep sounds js/37 keep working).
// Leg keys [u, thigh pitch (- = forward), knee bend, foot pitch (+ = toes down)], u 0 = this foot strikes the ground.
const GAIT={on:false,top:9.75,hz:[.95,2.05],
  run:[[0,-.6,.2,-.15],[.12,-.1,.48,0],[.27,.66,.3,.5],[.4,.5,1.5,.35],[.58,-.5,1.95,.05],[.76,-.98,1.1,-.12],[.9,-.76,.36,-.2],[1,-.6,.2,-.15]],
  walk:[[0,-.36,.06,-.18],[.3,0,.14,0],[.56,.3,.2,.32],[.68,.22,.64,.28],[.84,-.22,.5,0],[.94,-.36,.12,-.16],[1,-.36,.06,-.18]],
  lean:[.05,.2],bob:[.016,.05],sink:.035,spread:.05,armF:[.32,.85],armBase:[.06,-.05],elF:[.32,1.45],
  wandX:[.3,1.05],wandSw:.08,wandZ:-.22,wandEl:[.1,.05],wandHand:[.45,.95],spine:[.04,.1],chest:[.03,.08],twist:[.06,.14],head:.06,blendK:10};
function _gKey(K,u,c){u=((u%1)+1)%1;let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const A=K[i],B=K[i+1],f=(u-A[0])/Math.max(1e-4,B[0]-A[0]);
  const s=f*f*(3-2*f);return A[c]+(B[c]-A[c])*s;}
function gaitRate(v){const r=clamp(v.sp/GAIT.top,0,1);return 6.2832*lerp(GAIT.hz[0],GAIT.hz[1],Math.pow(r,.8));}
// foot pitch on the model (additive like dpKnees: the clip rewrites the bone each frame, guard undoes our last add if it did not)
const _gfQ=new THREE.Quaternion(),_gfX=new THREE.Vector3(1,0,0);
function gaitFeet(o,fr,fl){const m=o.fileModel;if(!m)return;let K=o.gfB;if(!K||K.m!==m){K=o.gfB=['foot_R','foot_L'].map(n=>{const b=m.getObjectByName(n);return b?{b,base:new THREE.Quaternion(),ap:new THREE.Quaternion(),on:false}:null;});K.m=m;}
  for(let i=0;i<2;i++){const k=K[i];if(!k)continue;const q=k.b.quaternion,a=i?fl:fr;if(k.on&&q.equals(k.ap))q.copy(k.base);
    if(Math.abs(a)<.003){k.on=false;continue;}k.base.copy(q);q.multiply(_gfQ.setFromAxisAngle(_gfX,a));k.ap.copy(q);k.on=true;}}
// called from syncPlayers (js/35) right after readyStance: legs/body always, arms only with the ready weight (casts own the arms)
function gaitPose(o,p,v,dt,ready){
  const air=(p.z||0)>groundH(p.x,p.y,p.z)+.35,busy=!!(o.d2s||o.djs||p.ds||p.lgd||o.glP||o.ldp||o.dp||o.rag||o.nkLv&&o.nkLv.w>.02||p.ea&&(p.ea[1]||p.ea[4])||p.gl&&p.gl[0]>0||p.flg||o.caN==='pf_spin');
  const on=GAIT.on&&o.rig&&o.fileModel&&p.al&&!p.fl&&!p.dn&&!p.st&&!air&&!busy&&!o.jumpLegs?.phase;   // landing (phase 0) blends into the run instead of freezing the legs
  const want=on?clamp((v.sp-.5)/2.2,0,1):0;o.gW=(o.gW||0)+(want-(o.gW||0))*Math.min(1,dt*GAIT.blendK);
  gaitFeet(o,0,0);
  if(o.gW<.004||!on&&o.gW<.5){if(!on)o.gW=Math.max(0,o.gW-dt*6);o.gaitK=null;if(o.gW<.004)o.gW=0;return;}
  const w=o.gW,r=clamp(v.sp/GAIT.top,0,1),u=o.walk/6.2832,L=(k,c)=>lerp(_gKey(GAIT.walk,k,c),_gKey(GAIT.run,k,c),r),M=a=>lerp(a[0],a[1],r);
  const lean=M(GAIT.lean)*clamp(.35+v.lvz/GAIT.top,0,1)+.5*(o.lc?.lean||0)*0;   // lean only into forward running
  const tR=L(u,1),tL=L(u+.5,1),kR=L(u,2),kL=L(u+.5,2);
  const B=o.b;B.rotation.x=lerp(B.rotation.x,lean,w);B.rotation.y=lerp(B.rotation.y,0,w);
  const sw=Math.sin(u*6.2832);B.rotation.z=lerp(B.rotation.z,.025*sw*(1-r),w);B.position.x=lerp(B.position.x,0,w);
  // body is lowest at mid stance of each foot, highest in the flight between
  const bob=-M(GAIT.bob)*Math.cos(12.566*(u-.12));B.position.y=lerp(B.position.y,-GAIT.sink*r+bob,w);
  o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,tR-lean,w);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,tL-lean,w);
  o.legs[0].rotation.z=lerp(o.legs[0].rotation.z,-GAIT.spread*(1-r*.6),w);o.legs[1].rotation.z=lerp(o.legs[1].rotation.z,GAIT.spread*(1-r*.6),w);
  o.gaitK=[kR,kL];o.gaitF=[L(u,3),L(u+.5,3)];
  o.stSpine=[lerp(o.stSpine?.[0]||0,M(GAIT.spine),w),lerp(o.stSpine?.[1]||0,M(GAIT.chest),w)];
  o.stRoll=lerp(o.stRoll||0,0,w);o.stHead=lerp(o.stHead||0,GAIT.head*r,w);o.stHroll=lerp(o.stHroll||0,0,w);
  o.stK=null;
  const aw=w*ready;if(aw<.004)return;
  // free hand swings against its own leg (forward when that leg is back), bends more as it runs
  const armSw=-Math.sin((u+.5)*6.2832-.35);   // left leg forward at u+.5 ≈ .75 → left arm back
  const A=o.armL.rotation;A.x=lerp(A.x,M(GAIT.armBase)-M(GAIT.armF)*armSw,aw);A.y=lerp(A.y,0,aw);A.z=lerp(A.z,.1+.06*r,aw);
  o.readyElbowL=lerp(o.readyElbowL||0,M(GAIT.elF)+.18*r*Math.max(0,-armSw),aw);
  // wand hand trails behind: arm back and a little out, wand points back-down, small counter swing
  const W=o.armR.rotation;W.x=lerp(W.x,M(GAIT.wandX)+GAIT.wandSw*armSw,aw);W.y=lerp(W.y,0,aw);W.z=lerp(W.z,GAIT.wandZ,aw);
  o.readyElbowR=lerp(o.readyElbowR||0,M(GAIT.wandEl),aw);
  o.gaitHand=M(GAIT.wandHand)*aw;   // wrist cocks back so the wand points behind (applied after rigSync, gaitHandLate)
}
// wand wrist (user 2026-12-14: wand points back and higher while running) — additive on hand_R, same guard as gaitFeet
function gaitHandLate(o){const m=o.fileModel;if(!m)return;let k=o.ghB;if(!k||k.m!==m){const b=m.getObjectByName('hand_R');k=o.ghB=b?{m,b,base:new THREE.Quaternion(),ap:new THREE.Quaternion(),on:false}:{m};}
  if(!k.b)return;const q=k.b.quaternion,a=o.gW&&!o.caN&&!(o.castT>0)?(o.gaitHand||0):0;if(k.on&&q.equals(k.ap))q.copy(k.base);
  if(Math.abs(a)<.003){k.on=false;if(o.tip&&o.ghTip){o.tip.position.copy(o.ghTip);o.ghTip=null;}return;}k.base.copy(q);q.multiply(_gfQ.setFromAxisAngle(_gfX,a));k.ap.copy(q);k.on=true;
  // the glowing tip lives on the code arm (no wrist): put it on the real wand tip while the wrist is cocked
  const w=o.tip&&!o.wandL&&k.b.children.find(c=>/^wand_/.test(c.name)&&c.visible),g=w&&(w.geometry||(w.getObjectByProperty('isMesh',true)||{}).geometry);if(!g)return;
  if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;k.b.updateWorldMatrix(true,true);
  if(!o.ghTip)o.ghTip=o.tip.position.clone();const tp=_ghV.set((bb.min.x+bb.max.x)/2,bb.min.y,(bb.min.z+bb.max.z)/2).applyMatrix4(w.matrixWorld);
  o.tip.parent.updateWorldMatrix(true,false);o.tip.position.copy(o.tip.parent.worldToLocal(tp));}
const _ghV=new THREE.Vector3();
if(window.WD)Object.assign(window.WD,{GAIT});

// ---------- Mocap locomotion (user 2026-12-14: hand-made gait 'so bad' → real mocap, picked Sprint) ----------
// Student B carries Quaternius Universal Animation Library clips (CC0, tools/retarget-ual.py): idle / walk / run (Sprint) / jump_*.
// The clip owns the body (standing, moving, airborne): its pose is saved right after locoPose (hip turn toward the move
// direction included) and put back after every stance / knee / elbow / head layer. Upper body only with the ready weight,
// so casts keep their arms; standing casts keep their legs too. Then (user round 2): back kept straight (no hunch), head level,
// wand hand trails behind with the wand pointing straight back while moving, scarf tail flutters. Code limbs re-synced from bones.
const MOCAP={on:true,lower:['hips','thigh_L','shin_L','foot_L','thigh_R','shin_R','foot_R'],upper:['spine','chest','neck','head','upper_arm_L','forearm_L','hand_L','upper_arm_R','forearm_R','hand_R'],k:12,
  nat:{run:5.9,jog:4.4,walk:1.0},maxRate:{run:2,jog:2.1},runAt:2.5,straight:.85,
  // direction looks (user 2026-12-14: 'back and sideways use the same pose'): side + back = jog clip, hips turned, body leans into the side / back
  sideAt:.62,hipMax:1.3,sideRoll:.2,backLean:.45,sideLean:.06,
  jumpSet:'mx_jump',dir:true,   // dir: Mixamo Magic Locomotion 4-direction blend (mocapLocoTick); false = old single-clip path
  loco:{k:10,walkTo:[2.6,5.2],maxRate:2.4,   // nat = ground speed where the clip plays at 1x (root speed × ~1.8: game runs ~5 body heights/s, full foot match would look frantic)
    walk:[{c:'mx_walk_f',d:'f',nat:1.8},{c:'mx_walk_b',d:'b',nat:1.9},{c:'mx_walk_l',d:'l',nat:1.9},{c:'mx_walk_r',d:'r',nat:1.9}],
    run:[{c:'mx_sprint',d:'f',nat:7.4},{c:'mx_run_b',d:'b',nat:6.6},{c:'mx_run_l',d:'l',nat:7.2},{c:'mx_run_r',d:'r',nat:7.2}]},   // user 2026-12-15: running looked shaky = cadence too high (1.8x clip speed); now ~1.3x
  headFree:.6,shotTwistSign:1,
  // skill poses (CANIM name → Mixamo clip), user 2026-12-15 "every Storm / Earth / Nature / Frost skill this good".
  // shot:1 = a random wand shot that aims (as the basic attack); else c = clip, at = its strike second, rate, hold = s after the strike,
  // legs:1 = the clip's legs too while standing. rel = when the skill releases (s after the pose starts; default from CANIM tr / first 'o' key)
  sk:{
    so_ba_throw:{shot:1},so_ba_line:{shot:1},erockthrow:{shot:1,rate:1.7},
    so_shot:{c:'mx_atk2h1',at:1.13,rate:1.25,hold:.45,legs:1},
    so_aimon:{c:'mx_cast1',at:.6,rate:1.2,hold:.15},
    forge:{c:'mx_cast2h',at:.65,rate:1.1,hold:.35,legs:1},
    ebuff:{c:'mx_area1',at:1.27,rate:1.3,hold:.4,legs:1},
    islecast:{c:'mx_area2',at:1.82,rate:1.5,hold:.4,legs:1},
    bouldershove:{c:'mx_atk2h1',at:1.13,rate:1.1,hold:.5,legs:1},
    nk_tl_throw:{c:'mx_area1',at:1.27,rate:1.15,hold:.5,legs:1},   // Timber Lance sidearm sweep = the clip's sideways sweep
  },
  // Frost melee: the wand steers the floating sword, one clip per combo beat (o.swC 0/1/2), strike on the beat's contact time
  // Nature short casts (o.nkCast.k, js/68-nature-kit-view NK_CP): Thornrush = both arms up, Leaf Veil = gather then open
  nkSk:{tr:{c:'mx_area2',at:1.82,rate:1.6,hold:.3,legs:1,rel:.3},lv:{c:'mx_area1',at:1.27,rate:1.5,hold:.3,legs:1,rel:.38}},
  fwall:{c:'mx_area1',at:1.27,rate:1.1,hold:.4,legs:1},
  frostSw:[{c:'mx_atk1',at:.81,rate:1.6,hold:.25},{c:'mx_atk3',at:.81,rate:1.6,hold:.25},{c:'mx_atk2h1',at:1.13,rate:1.05,hold:.45,legs:1}],
  mxJump:{startAt:.25,landAt:.35,landHold:.4,landRun:.18},
  // layers over the main mix (user 2026-12-14: Mixamo casts, hits, turns, idles, roll). atk: [clip, release time]; play from release-lead
  // basic shots (user 2026-12-14: many shot poses, ball from the wand tip, low one lower, arm further forward, left hand varies — up to the face with a twist)
  // c clip, rel = release time in the clip, sw = aim-line swing in body frame [up,right] start->end (still ends toward the aim)
  atk:[{c:'mx_atk2',rel:.52,sw:[[.06,0],[0,0]]},{c:'mx_atk1',rel:.81,sw:[[.42,.08],[-.75,-.1]]},{c:'mx_atk3',rel:.81,sw:[[.36,.38],[-.45,-.34]]},
    {c:'mx_atk2h5',rel:.64,sw:[[-.1,.2],[-.62,-.05]]},{c:'mx_atk2h1',rel:1.13,sw:[[.3,-.3],[-.2,.15]]},{c:'mx_atk2h2',rel:1.27,sw:[[.15,.25],[-.1,-.1]]},
    {c:'mx_atk2h4',rel:.92,sw:[[.1,-.2],[0,.1]]},{c:'mx_cast2h',rel:.65,sw:[[-.2,0],[-.55,0]]}],atkLead:.16,atkHold:.42,atkRate:1.35,
  aimShot:{pre:.24,rise:.26,k:1,hand:.75,swingT:.26,swU:.3,swF:.7,twist:.32,lk:.85},
  // free (left) hand per shot, body frame [forward, up, right] for upper arm / forearm; null = keep the clip's own left hand
  // user 2026-12-15: the left hand should not end in the same place every time; it counters the reaching right arm
  leftHand:[{u:[-.55,-.55,-.65],f:[-.7,-.2,-.7]},{u:[.1,-.25,-.95],f:[.2,.55,-.8]},{u:[.55,-.5,-.45],f:[.2,.85,.45]},{u:[-.2,-.85,-.5],f:[.35,-.6,-.2]},null],
  hit:{f:'mx_hit_big',from:.03,to:.7,rate:1.25},turn:{from:.3,to:1.35,rate:2.6},roll:{from:.12,to:1.15,rate:2.4},idleVar:['mx_idle2','mx_idle3','mx_idle4'],idleEvery:9,   // roll rate: user 2026-12-14 'roll too long'
  // wand arm while moving, directions in the body frame [forward, up, right] (upper arm, forearm, wand)
  wArm:[-.42,-.5,.62],wFore:[-.72,-.12,.5],wWand:null,wSwing:.12,   // wWand null = wand continues the forearm line
  scarf:{lift:1.1,side:.5,flut:.45,hz:9},
  jump:{startAt:.12,toLoop:.55,landAt:0,landHold:.42,landRun:.16}};
const _mcQ=new THREE.Quaternion(),_mcQ2=new THREE.Quaternion(),_mcQ3=new THREE.Quaternion(),_mcI=new THREE.Quaternion(),_mcV=new THREE.Vector3(),_mcA=new THREE.Vector3(),_mcB=new THREE.Vector3(),_mcC=new THREE.Vector3(),
  _mcF=new THREE.Vector3(),_mcR=new THREE.Vector3(),_mcU=new THREE.Vector3(0,1,0),_mcW=new THREE.Vector3();
function mocapBones(o){let S=o.mcS;if(S&&S.m===o.fileModel)return S;const m=o.fileModel;
  S=o.mcS={m,b:[...MOCAP.lower,...MOCAP.upper].map(n=>({b:m.getObjectByName(n),q:new THREE.Quaternion(),up:MOCAP.upper.includes(n)})).filter(x=>x.b)};
  // scarf tail: its hanging direction in scarf_1's own frame (bind pose = world down)
  const sb=m.getObjectByName('scarf_1');let sk=null;m.traverse(x=>{if(!sk&&x.isSkinnedMesh)sk=x.skeleton;});
  if(sb&&sk){const k=sk.bones.indexOf(sb);if(k>=0){sk.boneInverses[k].decompose(_mcA,_mcQ,_mcB);S.scarf={b:sb,d:new THREE.Vector3(0,-1,0).applyQuaternion(_mcQ)};}}
  return S;}
function mocapAir(p){return (p.z||0)>groundH(p.x,p.y,p.z)+.35;}
const MC_FREE_LEGS={};   // arm-only skill poses: the clip keeps the legs (idle / walk), the code pose owns the arms. Flame Chakram left it in r3 (user 2026-12-17: legs looked odd, now braced by the pose)
function mocapCasting(o){return !!(!MC_FREE_LEGS[o.caN]&&(o.caN||o.caJ||o.castT>0||o.cpT>0||o.castPoseWeight>.01));}
// weight + snapshot; called right after locoPose (js/35)
function mocapSnap(o,p,v,dt){
  if(!MOCAP.on||!o.rig||!o.fileModel||!o.anim||!o.anim.acts.jump_loop){o.mcW=0;return;}
  const air=mocapAir(p),busy=!!(o.d2s&&!(MOCAP.dir&&o.d2s.roll&&o.anim?.acts.mx_roll)||o.djs||p.ds||p.lgd||o.glP&&!(MOCAP.dir&&o.fwsT!==undefined&&o.anim?.acts.mx_area1)||o.ldp||o.dp||o.rag||o.nkLv&&o.nkLv.w>.02||p.ea&&(p.ea[1]||p.ea[4])||p.gl&&p.gl[0]>0||p.flg||o.caN==='pf_spin'||p.wn&&p.wn[5]>=1||p.fr&&(p.fr[3]&1));
  const on=p.al&&!p.fl&&!p.dn&&!p.st&&!p.gh&&!busy&&o.posePath!==LIGHTP&&!(p.lt?.[0]&&p.lt[4]);
  const mv=clamp((v.sp-.5)/2,0,1);o.mcMv=mv;
  const sk=!!(o.caN||o.caJ)&&!mocapSkillOn(o)&&!MC_FREE_LEGS[o.caN],want=on?(air?1:MOCAP.dir?(sk?mv:1):Math.max(mv,mocapCasting(o)?0:1)):0;   // standing skill poses keep their own legs; basic shots use the clip layer
  o.mcW=(o.mcW||0)+(want-(o.mcW||0))*Math.min(1,dt*MOCAP.k);if(o.mcW<.004)o.mcW=0;
  const S=mocapBones(o);if(o.mcW)for(const x of S.b)x.q.copy(x.b.quaternion);
}
// turn bone b so world direction `from` (from its pivot) becomes `to`, by k
const _mcM=new THREE.Matrix4();
function mcAim(b,from,to,k){if(k<.002||from.lengthSq()<1e-8)return;
  // in the parent's space (the model is mirrored: world-quaternion math tipped bones the wrong way)
  b.parent.updateWorldMatrix(true,false);_mcM.copy(b.parent.matrixWorld).invert();from.transformDirection(_mcM);to.transformDirection(_mcM);
  _mcQ.setFromUnitVectors(from,to);if(k<1)_mcQ.slerp(_mcI,1-k);b.quaternion.premultiply(_mcQ);b.updateWorldMatrix(false,true);}
function mcPos(o,n,out){return stBone(o,n).getWorldPosition(out);}
function mcBody(out,v){return out.set(0,0,0).addScaledVector(_mcF,v[0]).addScaledVector(_mcU,v[1]).addScaledVector(_mcR,v[2]);}
// put the clip pose back over every code layer (after readyHeadPose, js/35)
function mocapApply(o,ready,isMe,now){
  const m=o.mcW||0;if(!m){mocapTip(o,false);return;}
  const S=mocapBones(o),bow=o.nb&&o.nb.g.visible&&o.nkv?clamp(o.nkv.w*1.4,0,1):0,   // Nature bow aim: the bow draw pose (js/68) owns the arms
    mu=m*clamp(Math.max(ready,MOCAP.dir?(o.anim?.up?.w||0):0),0,1)*(1-bow);   // the cast/hit layer owns the arms while it plays
  for(const x of S.b){const w=x.up?mu:m;if(w>.001)x.b.quaternion.slerp(x.q,w);}
  const B=o.b;B.rotation.x*=1-mu;B.rotation.y*=1-mu;B.rotation.z*=1-mu;B.position.multiplyScalar(1-mu);
  B.updateWorldMatrix(true,true);
  o.fileModel.getWorldQuaternion(_mcQ2);_mcF.set(0,0,1).applyQuaternion(_mcQ2);_mcR.set(-1,0,0).applyQuaternion(_mcQ2);_mcF.y=0;_mcF.normalize();_mcR.y=0;_mcR.normalize();   // model space: face +z, right -x
  if(mu>.01&&!MOCAP.dir){   // old single-clip fixes; the 4-direction clips keep their own body
    // straight back: spine, chest and neck line up with the pelvis (the sprint clip curls the back)
    const up=mcPos(o,'spine',_mcW).sub(mcPos(o,'hips',_mcV)).normalize().clone();
    for(const [a,b] of [['spine','chest'],['chest','neck'],['neck','head']])mcAim(stBone(o,a),mcPos(o,b,_mcA).sub(mcPos(o,a,_mcB)),_mcC.copy(up),MOCAP.straight*mu);
    // wand hand trails behind while moving: upper arm back, forearm back, wand straight back
    const wk=mu*(o.mcMv||0);
    if(wk>.01&&!o.wandL){const sw=MOCAP.wSwing*Math.sin(o.walk||0);
      mcAim(stBone(o,'upper_arm_R'),mcPos(o,'forearm_R',_mcA).sub(mcPos(o,'upper_arm_R',_mcB)),mcBody(_mcC,MOCAP.wArm).addScaledVector(_mcF,sw),wk);
      mcAim(stBone(o,'forearm_R'),mcPos(o,'hand_R',_mcA).sub(mcPos(o,'forearm_R',_mcB)),mcBody(_mcC,MOCAP.wFore),wk);
      const E=mcWandEnds(o);if(E)mcAim(stBone(o,'hand_R'),E.tip.sub(E.grip),MOCAP.wWand?mcBody(_mcC,MOCAP.wWand):mcPos(o,'hand_R',_mcC).sub(mcPos(o,'forearm_R',_mcB)),wk);}
  }
  {const L=o.lc,mv=(o.mcMv||0)*mu;if(L&&mv>.01){const sd=L.side||0;   // lean into a side run, lean back on a backpedal
    B.rotation.z+=-MOCAP.sideRoll*sd*mv;B.rotation.x+=(L.back?-MOCAP.backLean:MOCAP.sideLean*Math.abs(sd))*mv;B.updateWorldMatrix(true,true);}}
  if(MOCAP.dir)mocapAimShot(o,isMe);
  if(!MOCAP.dir)lcBoneYaw(o,'spine',o.lcSpY||0);   // chest keeps aiming while the hips turn to the move
  // scarf tail flutters with speed
  if(S.scarf){const sc=MOCAP.scarf,r=o.mcMv||0,t=now/1000;S.scarf.b.updateWorldMatrix(true,false);
    _mcA.copy(S.scarf.d).applyQuaternion(S.scarf.b.getWorldQuaternion(_mcQ2));
    _mcC.set(0,-1,0).addScaledVector(_mcF,sc.lift*r*.6).addScaledVector(_mcR,-sc.side*r).addScaledVector(_mcU,sc.lift*r*.5).addScaledVector(_mcR,sc.flut*r*Math.sin(t*sc.hz*6.283/6));
    mcAim(S.scarf.b,_mcA,_mcC,m);}
  B.updateWorldMatrix(true,true);
  const qbi=B.getWorldQuaternion(_mcQ).invert();
  for(const k of o.rig)if(k.leg||mu>.001)k.c.quaternion.copy(_mcQ2.copy(qbi).multiply(k.bone.getWorldQuaternion(_rq3))).multiply(k.irel);
  if(mu>.01){o.stHead=0;o.stHroll=0;readyHeadPose(o,mu*(1-MOCAP.headFree*(o.mcMv||0)),isMe,null);}   // head looks where we aim; while moving it keeps part of the clip's bob and sway (user 2026-12-15: a fully locked head looked fixed and odd)
  mocapTip(o,mu>.05);
}
function mcWandEnds(o){const h=stBone(o,'hand_R'),w=h&&h.children.find(c=>/^wand_/.test(c.name)&&c.visible),g=w&&(w.geometry||(w.getObjectByProperty('isMesh',true)||{}).geometry);if(!g)return null;
  if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox,cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2;w.updateWorldMatrix(true,false);
  return {w,grip:new THREE.Vector3(cx,bb.max.y,cz).applyMatrix4(w.matrixWorld),tip:new THREE.Vector3(cx,bb.min.y,cz).applyMatrix4(w.matrixWorld)};}
// glow tip lives on the code arm (straight, no elbow/wrist): move it onto the real wand tip while the clip bends the arm
// last word on the orb: after every pose layer, put it on the wand tip as shown (else it sat on the code arm's old spot whenever the clip layer was off)
function mocapTipLate(o){if(!o.tip||o.wandL||!o.fileModel||!o.anim?.acts.mx_run_f)return;const h=stBone(o,'hand_R');if(!h)return;h.updateWorldMatrix(true,true);const E=mcWandEnds(o);if(!E)return;
  o.tip.parent.updateWorldMatrix(true,false);o.tip.position.copy(o.tip.parent.worldToLocal(E.tip));o.tip.updateWorldMatrix(false,false);}
function mocapTip(o,on){
  if(!o.tip||o.wandL)return;
  if(!on){if(o.mcTip){o.tip.position.copy(o.mcTip);o.mcTip=null;}return;}
  stBone(o,'hand_R')?.updateWorldMatrix(true,true);const E=mcWandEnds(o);if(!E)return;
  if(!o.mcTip)o.mcTip=o.tip.position.clone();
  o.tip.parent.updateWorldMatrix(true,false);o.tip.position.copy(o.tip.parent.worldToLocal(E.tip));
}
// jump clips: take-off (crouch skipped, the game jumps at once) → air loop → landing (short when running)
// 4-direction locomotion: f/b/l/r walk + run clips play together, weights from the local move direction, one shared step phase
function mocapLocoTick(A,st,dt,on){
  const M=MOCAP.loco,L=A.lo||(A.lo={w:0,ph:0,acts:{}});
  for(const k of [...M.walk,...M.run])if(!L.acts[k.c]&&A.acts[k.c]){const a=A.acts[k.c];a.reset();a.setLoop(THREE.LoopRepeat,Infinity);a.enabled=true;a.timeScale=0;a.setEffectiveWeight(0);a.play();L.acts[k.c]=a;}
  L.w+=((on?1:0)-L.w)*Math.min(1,dt*M.k);
  const x=st.lx||0,z=st.lz||0,n=Math.abs(x)+Math.abs(z);
  if(n>.05)L.d={f:Math.max(0,z)/n,b:Math.max(0,-z)/n,l:Math.max(0,x)/n,r:Math.max(0,-x)/n};
  const d=L.d||{f:1,b:0,l:0,r:0},rw=clamp((st.sp-M.walkTo[0])/(M.walkTo[1]-M.walkTo[0]),0,1);
  let rate=0;
  for(const [set,sw] of [[M.walk,1-rw],[M.run,rw]])for(const k of set){const a=L.acts[k.c];k.w=a?sw*d[k.d]:0;if(a)rate+=k.w*Math.min(M.maxRate,st.sp/k.nat)/a.getClip().duration;}
  if(on)L.ph=(L.ph+dt*rate)%1;
  for(const set of [M.walk,M.run])for(const k of set){const a=L.acts[k.c];if(!a)continue;a.time=L.ph*a.getClip().duration;a.setEffectiveWeight(L.w*k.w);}
  if(A.cur&&A.curName==='mx_idle')A.cur.setEffectiveWeight(1-L.w);
}
// ---- Mixamo layers: upper body (cast / hit) and legs only (turn in place), each its own mixer on the same rig ----
const MX_UP=['spine','chest','neck','head','upper_arm_L','forearm_L','hand_L','upper_arm_R','forearm_R','hand_R'],MX_LEG=['thigh_L','shin_L','foot_L','thigh_R','shin_R','foot_R'];
function mxLayer(A,key,bones,names){let L=A[key];if(L)return L;const root=A.mixer.getRoot(),mixer=new THREE.AnimationMixer(root),acts={};
  for(const n of names){const a0=A.acts[n];if(!a0)continue;const c=a0.getClip(),tr=c.tracks.filter(t=>bones.includes(t.name.split('.')[0])&&/quaternion$/.test(t.name));acts[n]=mixer.clipAction(new THREE.AnimationClip(n+'_'+key,c.duration,tr));}
  return A[key]={mixer,acts,w:0,cur:null,end:0,b:bones.map(n=>root.getObjectByName(n)).filter(Boolean),q:bones.map(()=>new THREE.Quaternion())};}
// stop() makes three.js put the bones back to their bind pose (restoreOriginalState) = one-frame pop: keep the pose across it
function mxStop(L,a){for(let i=0;i<L.b.length;i++)L.q[i].copy(L.b[i].quaternion);a.stop();for(let i=0;i<L.b.length;i++)L.b[i].quaternion.copy(L.q[i]);}
function mxLayerPlay(L,n,from,to,rate){const a=L.acts[n];if(!a)return;if(L.cur&&L.cur!==a)mxStop(L,L.cur);a.reset();a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=rate;a.play();a.time=from;L.cur=a;L.end=to;}
function mxLayerStep(L,dt,kIn,kOut,sc=1){if(!L||!L.cur&&L.w<.002)return;
  const live=L.cur&&L.cur.time<L.end;L.w+=((live?1:0)-L.w)*Math.min(1,dt*(live?kIn:kOut));
  if(L.w<.004&&!live){L.w=0;if(L.cur){mxStop(L,L.cur);L.cur=null;}return;}
  for(let i=0;i<L.b.length;i++)L.q[i].copy(L.b[i].quaternion);L.mixer.update(dt);
  const w=L.w*sc;for(let i=0;i<L.b.length;i++)L.b[i].quaternion.copy(L.q[i].slerp(L.b[i].quaternion,w));}
// triggers (before the main mixer update)
const MX_SKC=()=>[...new Set([...Object.values(MOCAP.sk),...Object.values(MOCAP.nkSk),...MOCAP.frostSw,MOCAP.fwall].map(e=>e.c).filter(Boolean))];
function mxClip(A,U,SL,E,rel){const r=E.rate||1;if(U.w>.05)mxEase(A,.1);const from=Math.max(0,E.at-rel*r),to=E.at+(E.hold||.3)*r;mxLayerPlay(U,E.c,from,to,r);U.shot=false;U.rel=0;if(E.legs)mxLayerPlay(SL,E.c,from,to,r);}
// random wand shot, never one of the last two; lead = clip seconds before the release
function mxShot(A,U,rate,lead){const N=MOCAP.atk.length,h=A.mxAtkH||(A.mxAtkH=[]);let k;do k=Math.floor(Math.random()*N);while(h.includes(k)&&N>2);h.push(k);if(h.length>2)h.shift();
  const E=MOCAP.atk[k];if(U.w>.05)mxEase(A,.1);mxLayerPlay(U,E.c,Math.max(0,E.rel-lead),E.rel+MOCAP.atkHold*rate/MOCAP.atkRate,rate);U.rel=E.rel;U.sw=E.sw;U.shot=true;
  const LH=MOCAP.leftHand;U.lh=LH[Math.floor(Math.random()*LH.length)];U.tw=.7+.6*Math.random();}
// skill pose start: clip strike lands when the CANIM pose releases
function mxSkillRel(n){const C=CANIM[n];if(!C)return .2;if(C.tr)return C.tr[0]*C.d;const k=C.k.find(r=>r[9]==='o')||C.k[0];return k[0]*C.d;}
function mocapSkillOn(o){const E=o.caN&&MOCAP.dir&&MOCAP.sk[o.caN];return !!(E&&o.anim&&(E.shot||o.anim.acts[E.c]));}
function mocapLayers(o,A,st,dt){
  const U=mxLayer(A,'up',MX_UP,[...MOCAP.atk.map(a=>a.c),MOCAP.hit.f,...MX_SKC()]);
  const SL=mxLayer(A,'skl',['hips',...MX_LEG],MX_SKC());
  if(st.castN!==A.mxCastN){if(A.mxCastN!==undefined&&st.castT>0)mxShot(A,U,MOCAP.atkRate,MOCAP.atkLead);A.mxCastN=st.castN;}
  {const E=mocapSkillOn(o)&&MOCAP.sk[o.caN],fresh=E&&(o.caN!==A.mxSkN||(o.caT||0)<(A.mxSkT||0));A.mxSkN=E?o.caN:null;A.mxSkT=o.caT||0;
    if(fresh){const rel=E.rel??mxSkillRel(o.caN),r=E.rate||1;
      if(E.shot)mxShot(A,U,MOCAP.atkRate*(E.rate||1),Math.min(MOCAP.atkLead*1.6,rel*MOCAP.atkRate*r));
      else mxClip(A,U,SL,E,rel);}}
  // Glacier Wall slash (js/72-glide-view fwsPose): the clip's wide sweep lands on the slash moment
  {const on=MOCAP.dir&&o.fwsT!==undefined;if(on&&!A.mxFws)mxClip(A,U,SL,MOCAP.fwall,FWSL.wind-(o.fwsT||0));A.mxFws=on;}
  if(MOCAP.dir&&o.nkCast&&o.nkCast!==A.mxNk){A.mxNk=o.nkCast;const E=MOCAP.nkSk[o.nkCast.k];if(E&&A.acts[E.c])mxClip(A,U,SL,E,E.rel);}
  if(MOCAP.dir&&o.fw&&o.swN!==A.mxSwN){if(A.mxSwN!==undefined&&o.swT>0&&o.fMel){const E=MOCAP.frostSw[o.swC&3];if(E&&A.acts[E.c])mxClip(A,U,SL,E,frostContactTime(o.swC&3,!!(o.swC&4)));}A.mxSwN=o.swN;}
  if(st.hitT>0&&!A.mxHit&&!(U.cur&&U.w>.5&&U.shot)){const H=MOCAP.hit;if(U.w>.05)mxEase(A,.1);mxLayerPlay(U,H.f,H.from,H.to,H.rate);U.shot=false;}A.mxHit=st.hitT>0;
  const T=mxLayer(A,'leg',MX_LEG,['mx_turn_l','mx_turn_r']);
  if(st.turn&&!A.mxTurn){const t=MOCAP.turn;mxLayerPlay(T,st.turn>0?'mx_turn_l':'mx_turn_r',t.from,t.to,t.rate);}A.mxTurn=st.turn;
}
function mocapLayersAfter(A,dt,o){mxLayerStep(A.up,dt,14,7);mxLayerStep(A.skl,dt,12,7,1-(o?.mcMv||0));mxLayerStep(A.leg,dt,16,8);mxEaseStep(A,dt);}
// ease out of a hard switch (roll in/out, shot to shot): bones start at last frame's shown pose and blend into the new one
const MX_ALL=['hips','spine','chest','neck','head',...MX_UP.slice(4),...MX_LEG];
function mxEase(A,T){const root=A.mixer.getRoot(),E=A.ez||(A.ez={b:MX_ALL.map(n=>root.getObjectByName(n)).filter(Boolean),t:0,T:1});E.q=E.b.map(b=>b.quaternion.clone());E.p=E.b[0].position.clone();E.t=T;E.T=T;}
function mxEaseStep(A,dt){const E=A.ez;if(!E||E.t<=0)return;const k=_cs(E.t/E.T);E.t-=dt;
  for(let i=0;i<E.b.length;i++)E.b[i].quaternion.slerp(E.q[i],k);E.b[0].position.lerp(E.p,k);}
// projectile view: hold the ball on the wand tip until the shot clip reaches its release (js/35 syncProj)
function mocapShotHold(so){const U=so.anim?.up,a=U&&U.cur;return !!(a&&U.shot&&U.rel&&a.time<U.rel&&U.w>.3);}
// roll state before the loco blend runs: 1 = clip playing, 2 = clip done (back to the run blend at once, eased)
function mocapRollOn(A,st){const a=A.acts.mx_roll;if(!a)return false;
  if(!st.roll){if(A.mxRoll===1)mocapRollOut(A,st);A.mxRoll=0;return false;}
  if(!A.mxRoll){A.mxRoll=1;mxEase(A,.07);animPlay(A,'mx_roll',{once:true,restart:true,fade:0,speed:MOCAP.roll.rate});a.time=MOCAP.roll.from;}
  else if(A.mxRoll===1&&a.time>=a.getClip().duration-.03){A.mxRoll=2;mocapRollOut(A,st);}
  return A.mxRoll===1;}
function mocapRollOut(A,st){mxEase(A,.2);if(A.lo&&st.sp>.6)A.lo.w=1;}
function mocapIdle(A,dt){const V=MOCAP.idleVar;A.idT=(A.idT||0)+dt;
  if(V.includes(A.curName)){const a=A.cur;if(a.time>=a.getClip().duration-.6){animPlay(A,'mx_idle',{fade:.6});A.idT=0;}return;}
  if(A.curName!=='mx_idle'){animPlay(A,'mx_idle',{fade:.3});A.idT=0;return;}
  if(A.idT>MOCAP.idleEvery){A.idT=0;const n=V[(A.idI=((A.idI|0)+1)%V.length)];if(A.acts[n])animPlay(A,n,{once:true,fade:.6});}}
// basic shot: from just before the clip's release, upper arm / forearm / wand turn onto the aim line (camera ray for me, body forward for others)
function mocapAimShot(o,isMe){const U=o.anim?.up,a=U&&U.cur;if(!a||!U.rel||!U.shot||U.w<.02){mcAimReset(o);return;}
  const S=MOCAP.aimShot,k=U.w*S.k*clamp((a.time-(U.rel-S.pre))/S.rise,0,1);if(k<.01){mcAimReset(o);return;}
  const me=isMe&&!WD.camHook,D=_mcW;if(me){cam.getWorldDirection(D);}else D.copy(_mcF);   // capture tools move the camera (WD.camHook): use the body forward there
  if(me){D.y+=.06;}D.normalize();
  let up=0,rt=0;const sw=U.sw;if(sw){const u=_cs(clamp((a.time-(U.rel-S.pre))/S.swingT,0,1));up=sw[0][0]+(sw[1][0]-sw[0][0])*u;rt=sw[0][1]+(sw[1][1]-sw[0][1])*u;}
  // the swing bends mostly at the elbow and wrist: the upper arm stays reaching toward the aim (user 2026-12-14: arm further forward)
  const aimT=(f,out)=>out.copy(D).addScaledVector(_mcU,up*f).addScaledVector(_mcR,rt*f).normalize();
  // chest turns so the wand shoulder leads the reach (sign measured: + = right shoulder forward)
  {const c=stBone(o,'chest');if(c){c.parent.updateWorldMatrix(true,false);_mcM.copy(c.parent.matrixWorld).invert();_mcV.copy(_mcU).transformDirection(_mcM);
    _mcQ.setFromAxisAngle(_mcV,MOCAP.shotTwistSign*S.twist*(U.tw||1)*k);c.quaternion.premultiply(_mcQ);c.updateWorldMatrix(false,true);}}
  // free hand counters the reach
  if(U.lh&&!o.wandL){const lk=k*S.lk,L=U.lh;
    mcAimSafeL(stBone(o,'upper_arm_L'),mcPos(o,'forearm_L',_mcA).sub(mcPos(o,'upper_arm_L',_mcB)),mcBody3(_mcC,L.u),lk);
    mcAimSafeL(stBone(o,'forearm_L'),mcPos(o,'hand_L',_mcA).sub(mcPos(o,'forearm_L',_mcB)),mcBody3(_mcC,L.f),lk);}
  mcAimSafe(stBone(o,'upper_arm_R'),mcPos(o,'forearm_R',_mcA).sub(mcPos(o,'upper_arm_R',_mcB)),aimT(S.swU,_mcC).addScaledVector(_mcU,-.06),k);
  mcAimSafe(stBone(o,'forearm_R'),mcPos(o,'hand_R',_mcA).sub(mcPos(o,'forearm_R',_mcB)),aimT(S.swF,_mcC),k);
  const E=mcWandEnds(o);if(E){const f=E.tip.sub(E.grip).normalize(),t=aimT(1,_mcC);mcAimSafe(stBone(o,'hand_R'),f,t,k*S.hand*_cs(clamp((f.dot(t)+.5)/.7,0,1)));}   // wrist only part way, and not at all while the wand points back (a near-180 turn flipped the hand)
  B_upd(o);}
function B_upd(o){o.b.updateWorldMatrix(true,true);}
function mcBody3(out,v){return out.set(0,0,0).addScaledVector(_mcF,v[0]).addScaledVector(_mcU,v[1]).addScaledVector(_mcR,v[2]).normalize();}
// left arm version: near-opposite turns go round the left side
function mcAimSafeL(b,from,to,k){from.normalize();to.normalize();const s=_cs(clamp((.1-from.dot(to))/.7,0,1));if(s>0)to.addScaledVector(_mcR,-.9*s).normalize();
  if(from.lengthSq()<1e-8)return;b.parent.updateWorldMatrix(true,false);_mcM.copy(b.parent.matrixWorld).invert();from.transformDirection(_mcM);to.transformDirection(_mcM);
  _mcQ.setFromUnitVectors(from,to);if(k<1)_mcQ.slerp(_mcI,1-k);const P=b.userData.aimQ||(b.userData.aimQ=new THREE.Quaternion());P.rotateTowards(_mcQ,AIM_STEP);
  b.quaternion.premultiply(P);b.updateWorldMatrix(false,true);}
// aim that never flips: a near-opposite turn goes round the outside (body right)
// + the correction itself turns at most AIM_STEP per frame (a near-180 shortest turn can swap sides between frames = arm flip)
const AIM_STEP=.45;
function mcAimSafe(b,from,to,k){from.normalize();to.normalize();const s=_cs(clamp((.1-from.dot(to))/.7,0,1));if(s>0)to.addScaledVector(_mcR,.9*s).normalize();
  if(from.lengthSq()<1e-8)return;b.parent.updateWorldMatrix(true,false);_mcM.copy(b.parent.matrixWorld).invert();from.transformDirection(_mcM);to.transformDirection(_mcM);
  _mcQ.setFromUnitVectors(from,to);if(k<1)_mcQ.slerp(_mcI,1-k);const P=b.userData.aimQ||(b.userData.aimQ=new THREE.Quaternion());P.rotateTowards(_mcQ,AIM_STEP);
  b.quaternion.premultiply(P);b.updateWorldMatrix(false,true);}
// Fire Hot Arm stances (user 2026-12-15: legs + body placement like a one-hand kamehameha, reference picture): the code leg pose
//  barely moves the file model's feet, so the feet are placed directly. Per pose: feet [toward the foe, sideways] m from the hips
//  (R, L), knee push toward the foe, hips drop (m). Two-bone IK: thigh aims at the knee, shin at the foot.
// round 6 (user 2026-12-15: legs look weak / wobbly): ONE stance held through the punch chain (no stepping back to idle between
//  punches), stances blend at a fixed fast rate instead of following each pose's fade in/out
const HA_LEGS={
  ha_1:{R:[-.55,.16],L:[.55,-.1],drop:.1,lean:-.1},   // punches: wide strong stagger, left foot in front, hips low
  ha_ch:{R:[.6,.04],L:[-.45,-.04],drop:.22,lean:0,up:.15,toF:.35,bp:-.6},   // round 10 (user: too wide, knees wrong): narrower, front shin upright under the knee, back knee bent and turned out, upper body leans ~20 deg toward the fist   // round 9: torso held upright, tipped 0.15 rad back (it folded 30-40 deg and the neck looked broken)   // charge (ref): very low, front shin upright with the knee over the foot, back leg long and straight
  ha_3:{R:[-.78,.07],L:[.8,-.04],drop:.17,lean:-.38}};   // release: long lunge, body stretched forward into the punch   // release: long lunge
HA_LEGS.ha_2=HA_LEGS.ha_1;
const HA_HOLD=.45;   // s the stance stays after the last Hot Arm pose (next punch / charge keeps it)
const _hlH=new THREE.Vector3(),_hlF=new THREE.Vector3(),_hlK=new THREE.Vector3(),_hlD=new THREE.Vector3(),_hlP=new THREE.Vector3(),_hlT=new THREE.Vector3(),_hlS=new THREE.Vector3(),_hlI=new THREE.Matrix4();
const HALEGS_Q=new Set();
function hotArmLegsLate(){for(const o of HALEGS_Q){if(o.haP&&o.fileModel)hotArmLegs(o,o.haP,o.haNow);if(o.haSFX){const f=o.haSFX;o.haSFX=null;stanceFX(o,o.haP,f[0],f[1],f[2]);}}HALEGS_Q.clear();}   // stance FX (fire arm) placed on the final bones
function hotArmLegs(o,p,nowMs){const hips=o.fileModel&&stBone(o,'hips'),hd=hips&&stBone(o,'head');if(!hips||!hd)return;
  const a=p.ang||0;_hlT.set(Math.cos(a),0,Math.sin(a));_hlS.set(-_hlT.z,0,_hlT.x);
  const E=o.caN&&HA_LEGS[o.caN],now=(nowMs??performance.now())/1000,dt=Math.min(.05,Math.max(0,now-(o.haLT||now)));o.haLT=now;
  // head facing calibration: while standing normally, remember which head-local direction is the face
  if(!o.caN&&(o.mcMv||0)<.05&&!o.haHF){o.fileModel.updateMatrixWorld(true);_hlI.copy(hd.matrixWorld).invert();o.haHF=_hlT.clone().transformDirection(_hlI);}
  if(E){o.haLegT=now;o.haLegE=E;}
  const on=o.haLegE&&now-(o.haLegT||0)<HA_HOLD&&!p.dn&&p.al!==false;
  o.haLegW=clamp((o.haLegW||0)+(on?dt/.06:-dt/.2),0,1);const w=_cs(o.haLegW);
  if(w<.01){o.haLegE=on?o.haLegE:null;o.haS=null;o.fileModel.updateMatrixWorld(true);return;}
  const T=o.haLegE,S=o.haS||(o.haS={R:[...T.R],L:[...T.L],drop:T.drop,lean:T.lean,up:T.up??null,toF:T.toF||0}),r=1-Math.exp(-dt*22);   // stance blends to the new one, firm and fast
  for(const k of ['R','L'])for(let i=0;i<2;i++)S[k][i]+=(T[k][i]-S[k][i])*r;S.drop+=(T.drop-S.drop)*r;S.lean+=(T.lean-S.lean)*r;S.up=T.up??null;S.toF+=((T.toF||0)-S.toF)*r;
  {hips.parent.updateWorldMatrix(true,false);const W=hips.getWorldPosition(_hlD);W.y-=S.drop*w;const Lp=hips.parent.worldToLocal(W);   // world-down drop in the parent's space (armature rotated / scaled); hips are rewritten every frame, no undo
    hips.position.copy(Lp);}o.fileModel.updateMatrixWorld(true);
  const gy=o.g.position.y+.07;
  for(const [sd,F] of [['R',S.R],['L',S.L]]){const th=stBone(o,'thigh_'+sd),sh=stBone(o,'shin_'+sd),ft=stBone(o,'foot_'+sd);if(!th||!sh||!ft)continue;
    mcPos(o,'thigh_'+sd,_hlH);const A=mcPos(o,'shin_'+sd,_hlK).distanceTo(_hlH),B=mcPos(o,'foot_'+sd,_hlF).distanceTo(_hlK);
    const hp=mcPos(o,'hips',_hlP);_hlF.copy(hp).addScaledVector(_hlT,F[0]).addScaledVector(_hlS,F[1]);_hlF.y=gy;   // foot target on the floor
    _hlD.subVectors(_hlF,_hlH);let d=_hlD.length();const dm=(A+B)*.995;if(d>dm){_hlD.multiplyScalar(dm/d);d=dm;_hlF.copy(_hlH).add(_hlD);}
    _hlD.normalize();const x=(A*A-B*B+d*d)/(2*d),h=Math.sqrt(Math.max(0,A*A-x*x));
    const pole=_hlP.copy(_hlT).multiplyScalar(F[0]>0?1:.4);if(F[0]<0&&T.bp)pole.addScaledVector(_hlS,T.bp);pole.addScaledVector(_hlD,-pole.dot(_hlD));if(pole.lengthSq()<1e-6)pole.copy(_hlT);pole.normalize();   // knees bend toward the foe
    _hlK.copy(_hlH).addScaledVector(_hlD,x).addScaledVector(pole,h);
    mcAim(th,mcPos(o,'shin_'+sd,_mcA).sub(mcPos(o,'thigh_'+sd,_mcB)),_mcC.subVectors(_hlK,_hlH),w);
    {const ax=_mcC.subVectors(_hlK,_hlH).normalize(),n=_mcA.subVectors(_hlK,_hlH).cross(_mcB.subVectors(_hlF,_hlK)).normalize();   // the knee is a hinge (shin local X, measured: X = (knee-hip)x(foot-knee)):
      const hx=new THREE.Vector3().setFromMatrixColumn(sh.matrixWorld,0).normalize();hx.addScaledVector(ax,-hx.dot(ax));n.addScaledVector(ax,-n.dot(ax));   // twist the thigh so the hinge lies across the leg plane = knee bends straight, not sideways
      if(hx.lengthSq()>1e-6&&n.lengthSq()>1e-6)mcAim(th,hx,n,w);}
    mcAim(sh,mcPos(o,'foot_'+sd,_mcA).sub(mcPos(o,'shin_'+sd,_mcB)),_mcC.subVectors(_hlF,_hlK),w);}
  // lean the spine toward the back (+) or into the punch (-): rotate it about the sideways axis
  if(Math.abs(S.lean)>.01){const v=mcPos(o,'chest',_mcA).sub(mcPos(o,'spine',_mcB)),t=v.clone().applyAxisAngle(_hlS,S.lean);mcAim(stBone(o,'spine'),v,t,w);}
  // upright torso (charge): spine and chest point straight up, tipped back by S.up about the sideways axis
  if(S.up!==null){const U=_hlD.set(0,1,0).applyAxisAngle(_hlS,S.up);
    if(S.toF>.01){const hf=mcPos(o,'hand_L',_hlF).sub(mcPos(o,'hips',_hlK));hf.y=0;if(hf.lengthSq()>1e-6){hf.normalize();U.set(0,1,0).multiplyScalar(Math.cos(S.toF)).addScaledVector(hf,Math.sin(S.toF));}}   // round 10: upper body leans down toward the charging fist
    for(const [n0,n1,k] of [['spine','chest',.6],['chest','neck',1]]){const b=stBone(o,n0);if(!b)continue;mcAim(b,mcPos(o,n1,_mcA).sub(mcPos(o,n0,_mcB)),U.clone(),w*k);}}
  // head (user: look ahead at the foe; the charge looks down at the fist, then up at the foe just before the punch)
  if(o.haHF){const nk=stBone(o,'neck'),eye=mcPos(o,'head',_hlP),tgt=_hlK.copy(_hlT);
    if(o.caN==='ha_ch'&&(o.caT||0)<.33){const hd2=mcPos(o,'hand_L',_hlH).sub(eye).normalize();hd2.y=Math.max(hd2.y,-.35);tgt.lerp(hd2,.35).normalize();}
    for(const [b,k] of [[nk,.6],[hd,1]]){if(!b)continue;const f=o.haHF.clone().transformDirection(hd.matrixWorld),g=tgt.clone();if(b===nk){f.y=0;g.y=0;if(f.lengthSq()<1e-6||g.lengthSq()<1e-6)continue;f.normalize();g.normalize();}mcAim(b,f,g,w*k);}}   // neck only turns (no bend: it looked broken), the head does the rest
  B_upd(o);}
function mcAimReset(o){for(const n of ['upper_arm_R','forearm_R','hand_R','upper_arm_L','forearm_L']){const b=stBone(o,n);if(b&&b.userData.aimQ)b.userData.aimQ.identity();}}
function mocapRunClip(st){return st.rev||st.side>MOCAP.sideAt?'jog':'run';}
function mocapJumpClip(A,st,dt){const J=MOCAP.jumpSet==='mx_jump'?MOCAP.mxJump:MOCAP.jump,n=MOCAP.jumpSet&&A.acts[MOCAP.jumpSet+'_loop']?MOCAP.jumpSet:'jump',S=n+'_start',Lp=n+'_loop',Ld=n+'_land';
  if(st.air&&!A.wasAir){animPlay(A,S,{once:true,restart:true,fade:.06});A.acts[S].time=J.startAt;A.jT=0;}
  if(!st.air&&A.wasAir&&A.acts[Ld]){animPlay(A,Ld,{once:true,restart:true,fade:.06});A.acts[Ld].time=J.landAt;A.landT=st.sp>MOCAP.runAt?J.landRun:J.landHold;}
  A.wasAir=!!st.air;A.landT=Math.max(0,(A.landT||0)-dt);
  if(st.air){A.jT=(A.jT||0)+dt;if(A.acts[Lp]&&(A.curName!==S||A.jT>J.toLoop))animPlay(A,Lp,{fade:.25});else if(!A.acts[Lp]&&A.curName!==S)animPlay(A,S,{once:true,fade:.1});return true;}
  return A.landT>0;}
if(window.WD)Object.assign(window.WD,{MOCAP});
