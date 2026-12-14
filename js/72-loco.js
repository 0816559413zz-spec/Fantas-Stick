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
    const legRel=S.back?_lcW(rel-Math.PI):rel;want=gy+clamp(legRel,-LOCO.hipMax,LOCO.hipMax);
    S.fy+=_lcW(want-S.fy)*Math.min(1,dt*LOCO.hipK*(0.5+run));S.step=0;}
  else{S.back=0;const d=_lcW(S.fy-gy);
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
      if(!o.bl){o.b.position.y-=0.34*q;o.b.rotation.x+=0.28*q;}   // body-life (js/72-body-life blSoak) does the drop with planted feet
      o.legs[0].rotation.x-=0.62*q;o.legs[1].rotation.x-=0.3*q;o.legs[0].rotation.z-=0.1*q;o.legs[1].rotation.z+=0.1*q;
      kr+=1.25*q;kl+=0.95*q;o.armL.rotation.z+=0.45*q;lw=Math.min(1,q*4);dip=q;}}
  o.lcDip=dip;   // landing soak amount (js/72-body-life keeps the head from nodding with it)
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
