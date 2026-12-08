// =====================================================================
//  Views for js/09-glide (user 2026-12-07): Fire Dash + Permafrost flight pose and trails, Frost Lunge pose/VFX,
//  Frostforge slash wave projectile, Fire Dash gauge at the crosshair.
//  Glide pose: body leans into the flight, both arms swept back and out, right leg bent forward, left leg straight back (no run cycle).
//  Lunge pose: low lunge, left forearm guard level with the mouth, right arm stretched back, sword trailing behind pointing back;
//  at the end the sword sweeps round to the front.
//  User 2026-12-08: Fire Dash arms point straight back (higher), flames on both hands + feet (3x faster flicker), no foot ring while tilted •
//  Permafrost uses the old Frost slide (surf) stance (js/34 frostFX) • Lunge = blink (0.25 s) + sword ribbon along the way + big end slash •
//  Frostforge wave = Glacier Rend's wave (js/21 frostSlashGet), smaller.
// =====================================================================
Object.assign(PCOL,{fswave:'#9fe0ff'});
const GLVW={v1:new THREE.Vector3(),fire:['#ffd27a','#ff8a2a','#ff5a1a','#ffb347']};
// Frostforge slash wave (user 2026-12-08): the Glacier Rend wave (js/21 frostSlashGet: thin crescent edge + streaky tail), smaller • sd 0 = chop (upright), +-1 = side sweeps (laid flat-ish)
// Frostforge wave crescent (user 2026-12-08): own shape = deeper bow, short tail, so it reads curved (the shared slash squashed in z looked straight)
let FSW_GEO=null;
function fswGeo(){if(FSW_GEO)return FSW_GEO;const N=44,M=8,R=2.6,TL=0.45,P=[],U=[],I=[];
  for(let a=0;a<=N;a++){const u=a/N*2-1,th=u*1.35,r=R*Math.sin(th),fz=R*(Math.cos(th)-1)*1.05,tl=1.2*(0.25+0.75*(1-u*u));
    for(let b=0;b<=M;b++){const v=b/M;P.push(Math.sin(TL)*r,Math.cos(TL)*r,fz-tl*v);U.push(u,v);}}
  for(let a=0;a<N;a++)for(let b=0;b<M;b++){const q=a*(M+1)+b,r=q+M+1;I.push(q,r,q+1,r,r+1,q+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.userData.keep=true;return FSW_GEO=g;}
function fswaveMesh(o,j){const m=frostSlashGet();scene.remove(m);m.geometry=fswGeo();m.material.uniforms.uSeed.value=Math.random()*20;m.material.uniforms.uW.value=2.1;m.material.uniforms.uFade.value=0;
  const m2=frostSlashGet();scene.remove(m2);m2.geometry=fswGeo();m2.material.uniforms.uSeed.value=Math.random()*20;m2.material.uniforms.uW.value=1.2;m2.material.uniforms.uFade.value=0;m2.position.z=-0.12;m2.rotation.z=0.1;   // 2nd thin crescent, slightly rolled = a bit of depth (user 2026-12-08: thin, tapered, not flat 2D)
  const sd=j?j.sd:1,P=new THREE.Group();P.add(m,m2);P.rotation.z=fswRoll(j)??(sd===0?0:sd*1.15);o.g.add(P);o.fileModel=P;o.halo.visible=false;o.fsw={m,m2,P,age:0,last:FIRE_U.time.value*1000};}
function fswaveTick(o){const S=o.fsw;if(!S||!S.m)return;const now=FIRE_U.time.value*1000,dt=Math.min(.05,(now-S.last)/1000)||.016,V=FROSTF.v;S.last=now;S.age+=dt;
  const L=V.wRange/V.wSpd,k=S.age/L;S.m.material.uniforms.uFade.value=Math.min(1,S.age/.03)*(k>0.75?Math.max(0,(1-k)/0.25):1);const sc=(0.45+0.55*Math.min(1,S.age/.06))*(1.55+0.25*Math.min(1,k));S.m.scale.set(sc,sc,sc);S.m2.scale.set(sc*0.9,sc*0.9,sc*0.85);   /* user 2026-12-08: shorter, more curved, a bit bigger (short tail is in fswGeo) */
  S.m2.material.uniforms.uFade.value=S.m.material.uniforms.uFade.value*0.9;
  if(Math.random()<0.9){S.m.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1);for(let i=0;i<2;i++)burst(q.x+rnd(-14,14),q.y+rnd(-14,14),i?'#9fdcff':'#ffffff',1,40,0.45,rnd(1.6,2.6),{h:q.h-GY(q.x,q.y)+rnd(-1,1),vh:[-0.3,0.4],g:0.4,drag:2});}}   // frost sparkles left along the way   // projectile group is scaled ~0.42 -> ~1.3 world (Glacier Rend: 1.75)
// Wave roll = the owner's sword-tip motion at the strike (so the crescent lies on the swing line, user 2026-12-08). Projectile group: +z = travel
//  (lookAt), x = up x z, y = z x x. Crescent chord (js/21 frostSlashGeo, tilt TL .45) is rotated onto the tip motion. null = no owner data.
const _fwV=new THREE.Vector3();
function fswRoll(j){if(!j)return null;const X=tx(j.x),Z=tz(j.y);let best=null,bd=4;
  for(const q of PM3.values()){if(!q.swTipD||performance.now()-q.swTipT>120)continue;const d=Math.hypot(q.g.position.x-X,q.g.position.z-Z);if(d<bd){bd=d;best=q;}}
  if(!best)return null;const L=Math.hypot(j.vx,j.vy)||1,dx=j.vx/L,dz=j.vy/L,c=best.swTipD;
  const cx=c.x*dz-c.z*dx,cy=c.y;   // x axis (dz,0,-dx) • y axis = z x x = (0,1,0) for a level shot
  if(Math.hypot(cx,cy)<1e-4)return null;return Math.atan2(cy,cx)-Math.atan2(Math.cos(0.45),Math.sin(0.45));}
// sword tip motion per frame (fswRoll) + Frostforge buffed-sword look (user 2026-12-08): ice crystals grow hilt -> tip on activation,
//  glowing core along the blade, frost sparkles, pulsing tip glow • flags bit 8 of p.fr = buff on
const FWB={n:7,grow:0.4};
function fwBuffView(o,p,dt,now){const W=o.sword;if(!W)return;
  if(W.parent&&W.parent.visible!==false){W.updateWorldMatrix(true,false);_fwV.set(0,-2.0,0).applyMatrix4(W.matrixWorld);
    if(o.swTipL){const d=_fwV.clone().sub(o.swTipL);if(d.lengthSq()>4e-4){o.swTipD=d;o.swTipT=performance.now();}}(o.swTipL||(o.swTipL=new THREE.Vector3())).copy(_fwV);}
  const on=!!(p.fr&&(p.fr[3]&8));let B=o.fwBuf;
  if(!B){if(!on)return;const g=new THREE.Group(),add=new THREE.MeshBasicMaterial({color:hdr('#9fe6ff',1.6),transparent:true,opacity:0.7,blending:THREE.AdditiveBlending,depthWrite:false}),
      cm=new THREE.MeshStandardMaterial({color:'#a8dcff',emissive:'#2a8cf0',emissiveIntensity:0.45,roughness:0.2,flatShading:true,transparent:true,opacity:0.95});
    const core=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.012,1.9,6),add);core.position.y=-1.05;g.add(core);
    const cr=[];for(let i=0;i<FWB.n;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(0.11,0),cm),u=(i+0.5)/FWB.n,sd=i%2?1:-1;m.position.set(sd*0.14,-0.25-u*1.6,0);m.rotation.set(0,0,sd*0.7);m.userData={u,sy:1.6-u*0.8};g.add(m);cr.push(m);}
    const tip=new THREE.Sprite(glowMat('#bfeeff',0.9));tip.position.y=-2.0;tip.scale.setScalar(0.7);g.add(tip);
    W.add(g);B=o.fwBuf={g,core,cr,tip,k:0,t:0,mats:[add,cm]};}
  B.t=on?B.t+dt:0;B.k=clamp(B.k+(on?dt/FWB.grow:-dt*3),0,1);B.g.visible=B.k>0.005;if(!B.g.visible)return;
  const pl=0.75+0.25*Math.sin(now/140);
  B.core.scale.set(1,Math.max(0.01,B.k),1);B.core.position.y=-0.1-0.95*B.k;B.core.material.opacity=0.65*pl;
  B.cr.forEach(m=>{const e=clamp((B.k-m.userData.u*0.7)/0.3,0,1),ov=e<1?1+0.35*Math.sin(Math.PI*e):1;m.scale.set(0.6*e*ov,m.userData.sy*e*ov,0.6*e*ov);});
  B.tip.material.opacity=B.k*pl;B.tip.scale.setScalar(0.5+0.3*pl);
  if(on&&B.t<FWB.grow+0.1&&Math.random()<0.9){W.updateWorldMatrix(true,false);_fwV.set(rnd(-0.1,0.1),-0.2-B.k*1.8,0).applyMatrix4(W.matrixWorld);const q=simOf(_fwV);burst(q.x,q.y,'#ffffff',3,90,0.35,1.8,{h:q.h-GY(q.x,q.y),vh:[0.5,2],g:1});}   // activation: frost bursts up the blade
  else if(on&&Math.random()<0.6){W.updateWorldMatrix(true,false);_fwV.set(rnd(-0.1,0.1),rnd(-0.2,-2),0).applyMatrix4(W.matrixWorld);const q=simOf(_fwV);burst(q.x,q.y,Math.random()<0.5?'#ffffff':'#9fe0ff',1,20,0.4,1.4,{h:q.h-GY(q.x,q.y),vh:[0.2,0.8],g:-0.3});}}
// Glide pose tunables (rig signs measured 2026-12-08: arm/leg rotation.x + = back, b.rotation.x + = lean forward, R.z - / L.z + = arm out)
const PF_PITCH=1;   // Permafrost body pitch per radian of flight pitch
const GLP={gK:0.75,gS:1,wrap:0.55,lean:0.78,armX:1.55,armZ:0.28,thR:-1.6,knR:1.75,thL:0.3,knL:0.12,ant:0.13,whip:0.2,out:0.5,crouch:0.26};
globalThis.GLP=GLP;
const _eb=u=>{const c=1.9;u=clamp(u,0,1);return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2);},_es=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};   // ease-out-back (overshoot), smoothstep
// per player, after dashPose (js/35)
function glideView(o,p,dt,now){
  flgRibbonTick(o,dt);fwBuffView(o,p,dt,now);   // Lunge sword ribbon • Frostforge buffed sword + sword-tip motion (js/72)
  earth2View(o,p,dt,now);   // Rock Ride pose + Rock Spikes (js/47-earth2-view)
  const G2=p.gl&&p.gl[0]>0&&p.gl[0]<3?p.gl:null,F=p.flg||null;
  if(G2){if(!o.glOn){o.glOn=1;o.glT=0;o.glFire=G2[0]===1;}o.glT+=dt;o.glOut=0;}
  else if(o.glOn){o.glOn=0;o.glOut=1e-4;}
  else if(o.glOut>0){o.glOut+=dt;if(o.glOut>GLP.out)o.glOut=0;}
  o.glP=null;
  if((G2||o.glOut>0)&&o.glFire)glPose(o,p,G2,dt,now);else if(o.glOut>0)o.glOut=0;   // Permafrost: old Frost slide stance (js/34 frostFX), user 2026-12-08
  fdLimbFx(o,p,!!G2&&o.glFire,dt);
  if(G2||o.glTr)glTrail(o,!!G2,G2?G2[0]===1:o.glFire,dt);
  if(F||o.flgT>0)flgPose(o,p,F,dt,now);else o.flgPh=0;
  o.glB=!!o.glP||!!o.rrB||!!(G2&&!o.glFire);
  if(G2&&G2[0]===2&&!o.glFire){   // Permafrost: the whole body pitches with the flight (camera up = body up, user 2026-12-08) + banks into turns
    const yaw=o.g.rotation.y,dy=Math.atan2(Math.sin(yaw-(o.glYaw??yaw)),Math.cos(yaw-(o.glYaw??yaw)));o.glYaw=yaw;
    o.glBank=lerp(o.glBank||0,clamp(-dy/Math.max(dt,1e-3)*0.09,-0.38,0.38),Math.min(1,dt*8));
    const gp=o.g.position,lp=o.pfLP;if(lp&&dt>0){const dh=Math.hypot(gp.x-lp.x,gp.z-lp.z);if(dh>0.004){o.pfSlope=lerp(o.pfSlope||0,Math.atan2(gp.y-lp.y,dh),Math.min(1,dt*12));o.pfDir=[(gp.x-lp.x)/dh,(gp.z-lp.z)/dh];}}
    o.pfLP=(o.pfLP||gp.clone()).copy(gp);
    o.pfPitch=-(o.pfSlope||0)*PF_PITCH;o.glTilt=[o.pfPitch,o.glBank];}   // feet on the ice like a surfboard: tilt = the real climb/dive angle of the body (= the slab slope)
  else{o.pfPitch=0;o.pfSlope=0;o.pfLP=null;o.pfDir=null;}
  if(o.glTilt){o.g.rotation.order='YXZ';o.g.rotation.x=o.glTilt[0];   // YXZ: pitch/bank about the body's own axes (XYZ tilted it sideways when facing along world x, user 2026-12-08)
    o.g.rotation.z=o.glTilt[1];o.glTilt=null;o.glTiltOn=1;if(o.ring)o.ring.visible=false;}else if(o.glTiltOn){o.g.rotation.x=0;o.g.rotation.z=0;o.clWrap=0;o.glTiltOn=0;}
  fdLimbFx(o,p,!!G2&&o.glFire,dt);   // after the body tilt, so the hand/foot positions match what is drawn
}   // whole body + robe tilt into the flight   // blocks ready stance + jump legs (js/35)
// target pose for one moment: anticipation crouch -> launch whip (overshoot) -> hold flight -> brake on exit -> settle
function glPose(o,p,A,dt,now){const t=now/1000,fire=o.glFire,pt=A?A[1]/100:0,P=GLP;
  // bank into turns
  const yaw=o.g.rotation.y,dy=Math.atan2(Math.sin(yaw-(o.glYaw??yaw)),Math.cos(yaw-(o.glYaw??yaw)));o.glYaw=yaw;
  o.glBank=lerp(o.glBank||0,clamp(-dy/Math.max(dt,1e-3)*0.09,-0.38,0.38),Math.min(1,dt*8));
  const lean=P.lean-pt*0.35,fl=Math.sin(t*13)*0.06,fl2=Math.sin(t*13+1.3)*0.06;
  let lx,ax,az,thR,thL,kr,kl,cy,w;
  if(A){const T=o.glT;w=Math.min(1,T/0.05);
    if(T<P.ant){const e=_es(T/P.ant);lx=0.3*e;ax=-0.45*e;az=0.15*e;thR=-0.35*e;thL=-0.2*e;kr=1.2*e;kl=1.0*e;cy=P.crouch*e;}   // gather: crouch, arms forward
    else{const u=(T-P.ant)/P.whip,e=_eb(u);   // launch: arms whip back past the hold and snap back, body drops into the lean
      lx=lerp(0.3,lean,e);ax=lerp(-0.45,P.armX,e)+fl;az=lerp(0.15,P.armZ,e);thR=lerp(-0.35,P.thR,e);thL=lerp(-0.2,P.thL,e);kr=lerp(1.2,P.knR,e);kl=lerp(1.0,P.knL,_es(u));cy=P.crouch*(1-_es(u))+0.06;}}
  else{const u=o.glOut/P.out,b1=_es(u/0.3),b2=_es((u-0.3)/0.7);w=1-_es((u-0.45)/0.55);   // brake: torso swings up past upright, arms swing forward, knees soak
    lx=lerp(lerp(lean,-0.16,b1),0,b2);ax=lerp(lerp(P.armX,-0.55,b1),0,b2);az=lerp(P.armZ,0.2,b1);thR=lerp(P.thR,-0.3,b1);thL=lerp(P.thL,-0.25,b1);kr=lerp(P.knR,0.9,b1);kl=lerp(P.knL,0.8,b1);cy=0.22*Math.sin(Math.PI*clamp(u/0.7,0,1));}
  const R=o.armR.rotation,L=o.armL.rotation;
  R.x=lerp(R.x,ax,w);R.z=lerp(R.z,-az-fl2*0.5,w);L.x=lerp(L.x,ax+fl2-fl,w);L.z=lerp(L.z,az+fl*0.5,w);R.y=lerp(R.y,0,w);L.y=lerp(L.y,0,w);
  o.b.rotation.x=lerp(o.b.rotation.x,lx*(1-P.gK),w);o.b.rotation.z=lerp(o.b.rotation.z,Math.sin(t*3)*0.03,w);o.glTilt=[lx*P.gK*w*P.gS,(o.glBank||0)*w];o.clWrap=Math.max(o.clWrap||0,P.wrap*w);if(w>0.3)o.clRigid=2;else o.clFlip=1;o.b.rotation.y=lerp(o.b.rotation.y,0,w);o.b.position.y-=cy*w;
  if(o.legs){o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,thR+fl*0.5,w);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,thL-fl*0.5,w);o.legs[0].rotation.z*=1-w;o.legs[1].rotation.z*=1-w;}
  o.glP={kr:kr*w,kl:kl*w,el:0.25*w,er:0.25*w};
  if(A)o.g.position.y+=Math.sin(t*7)*0.025;
  if(!A)return;
  // trail from the feet
  o.g.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1),a=p.a||0,fx=Math.cos(a),fy=Math.sin(a),bx=q.x-fx*14,by=q.y-fy*14;
  const back=Math.atan2(-fy,-fx),gh=q.h-GY(q.x,q.y);
  if(fire){if(Math.random()<0.5)burst(bx+rnd(-5,5),by+rnd(-5,5),GLVW.fire[(Math.random()*4)|0],1,260,0.18,rnd(2,3),{h:gh+rnd(0.15,1.1),a:back,spread:0.6,vh:[-0.4,0.8],g:0,drag:2});   // fewer, no slanted streaks (user 2026-12-08)
    if(Math.random()<0.3)burst(bx,by,'#3a2a22',1,40,0.8,3,{h:gh+0.3,vh:[0.3,1],g:-0.3,smoke:true,grow:1.5});
    LREQ.push({x:GLVW.v1.x,y:GLVW.v1.y+0.6,z:GLVW.v1.z,col:'#ff9a3a',int:2.4,dist:7});}
  else{for(let i=0;i<2;i++)burst(bx+rnd(-6,6),by+rnd(-6,6),Math.random()<0.5?'#ffffff':'#bfeaff',1,160,0.45,rnd(1.8,2.8),{h:gh+rnd(0,1.2),a:back,spread:0.4,vh:[-0.4,0.4],g:0,drag:2});
    LREQ.push({x:GLVW.v1.x,y:GLVW.v1.y+0.6,z:GLVW.v1.z,col:'#9fdcff',int:1.8,dist:6});}}
// comet trail: glow sprites on the feet's recent path (does not depend on the particle budget)
const GLTR_N=12;
function glTrail(o,on,fire,dt){let T=o.glTr;
  if(!T){if(!on)return;T=o.glTr={s:[],h:[],fire:-1};for(let i=0;i<GLTR_N;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));s.visible=false;scene.add(s);T.s.push(s);}}
  if(T.fire!==fire){T.fire=fire;T.s.forEach((s,i)=>{const u=i/(GLTR_N-1);s.material.color=fire?hdr(u<0.25?'#ffb04a':u<0.6?'#ff7420':'#e83a08',1.5):hdr(u<0.3?'#d8f4ff':'#7fcfff',1.2);});}
  T.k=Math.max(0,Math.min(1,(T.k||0)+(on?dt*8:-dt*5)));
  if(on){o.g.getWorldPosition(GLVW.v1);GLVW.v1.y+=fire?0.35:0.7;T.h.unshift(GLVW.v1.clone());if(T.h.length>GLTR_N*2)T.h.length=GLTR_N*2;}
  else if(T.h.length&&T.k<=0)T.h.length=0;
  for(let i=0;i<GLTR_N;i++){const s=T.s[i],q=T.h[i*2];s.visible=!!q&&T.k>0;if(!s.visible)continue;const u=i/(GLTR_N-1),fl=fire?1+Math.sin(performance.now()/40+i*1.7)*0.18:1;
    s.position.copy(q);s.scale.setScalar((fire?1.0:0.8)*(1-u*0.7)*fl);s.material.opacity=T.k*(1-u)*(fire?0.6:0.5);}}
// Frost Lunge body pose (sword: flgWeapon from frostFX js/34) • timeline per phase: wind-up gather -> lunge hold -> end slash whip, hit-stop, settle
const FLP={tw:0.45,lean:0.6,crouch:0.32,endT:0.45,whip:0.11,stop:0.06};
globalThis.FLP=FLP;
function flgPose(o,p,F,dt,now){const P=FLP,t=now/1000;
  const ph=F?F[0]:3;if(ph!==o.flgPh){o.flgPh=ph;o.flgPT=0;}else o.flgPT=(o.flgPT||0)+dt;
  if(ph===3&&!(o.flgT>0)&&o.flgPT<0.01)o.flgT=P.endT;
  if(ph===3){o.flgT=Math.max(0,P.endT-o.flgPT);if(!F&&o.flgPT>=P.endT){o.flgT=0;return;}}else o.flgT=P.endT;
  const T=o.flgPT,tr=Math.sin(t*41)*0.025;
  let lx,cy,tw,ax,az,lx2,lz,thL,knL,thR,knR,el,w=1;
  if(ph===1){const e=_es(T/FLEX.wind);w=Math.min(1,T/0.04);   // gather: sink, twist the sword side back, guard up
    lx=0.35*e;cy=P.crouch*e;tw=P.tw*e;ax=1.15*e;az=0.3;lx2=-1.4*e;lz=-0.35*e;thL=-0.75*e;knL=1.15*e;thR=0.45*e;knR=0.4*e;el=1.8*e;}
  else if(ph===2){const e=_eb(T/0.04);   // lunge: drop further forward, back leg straight, hold with tremble
    lx=lerp(0.35,P.lean,e)+tr;cy=P.crouch+0.04;tw=P.tw;ax=1.2+tr;az=0.3;lx2=-1.4;lz=-0.35;thL=-1.0;knL=1.05;thR=0.85;knR=0.08;el=1.8;}
  else{const u1=clamp(T/P.whip,0,1),e=_eb(u1),hold=T<P.whip+P.stop,s=_es((T-P.whip-P.stop)/(P.endT-P.whip-P.stop));   // whip round, hit-stop, settle
    w=1-_es((T-P.whip-P.stop)/(P.endT-P.whip-P.stop)*1.1-0.1);
    tw=lerp(P.tw,-0.6,e);ax=lerp(1.2,-1.45,e);az=lerp(0.3,-0.15,e);lx=lerp(P.lean,0.3,e);cy=lerp(P.crouch,0.2,e);lx2=lerp(-1.4,0.75,e);lz=lerp(-0.35,0.55,e);
    thL=-0.65;knL=0.95;thR=0.5;knR=0.25;el=lerp(1.8,0.3,e);
    if(!hold){tw=lerp(tw,0,s);ax=lerp(ax,0,s);lx=lerp(lx,0,s);cy=lerp(cy,0,s);lx2=lerp(lx2,0,s);thL=lerp(thL,0,s);knL=lerp(knL,0.2,s);thR=lerp(thR,0,s);}}
  const R=o.armR.rotation,L=o.armL.rotation;
  R.x=lerp(R.x,ax,w);R.z=lerp(R.z,-az,w);L.x=lerp(L.x,lx2,w);L.z=lerp(L.z,lz,w);
  o.b.rotation.x=lerp(o.b.rotation.x,lx,w);o.b.rotation.y=lerp(o.b.rotation.y,tw,w);o.b.position.y-=cy*w;
  if(o.legs){o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,thR,w);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,thL,w);o.legs[0].rotation.z*=1-w;o.legs[1].rotation.z*=1-w;}
  o.glP={kr:knR*w,kl:knL*w,el:el*w,er:0.2*w};
  flgSwordLine(o,!!F&&(F[0]===2||F[0]===3));   // the end slash = the blade's own sweep (exactly where the sword swings, user 2026-12-08)
  if(F&&F[0]===2){o.g.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1),a=F[1]/100,gh=q.h-GY(q.x,q.y);
    for(let i=0;i<3;i++)burst(q.x-Math.cos(a)*10+rnd(-8,8),q.y-Math.sin(a)*10+rnd(-8,8),i?'#bfeaff':'#ffffff',1,180,0.35,rnd(1.6,2.6),{h:gh+rnd(0.2,1.6),a:a+Math.PI,spread:0.3,vh:[-0.3,0.3],g:0,drag:2});}}
const FLEX={wind:0.06};
// Lunge end slash (user 2026-12-08: the end slash was not visible): the same crescent as the Glacier Rend / Frostforge wave (normal-blend
//  blue + white edge, reads on the white floor), lying flat around the arrival point, sweeping and fading in ~0.45 s • tick: js/21 updateZV
const FLGS=[],FLGS_K={life:0.42,R:3.2,draw:0.11};
function flgEndSlash(x,y,H,a,tilt){const m=frostSlashGet();const u=m.material.uniforms;u.uSeed.value=Math.random()*20;u.uW.value=1.9;u.uFade.value=1;u.uRev.value=0;
  m.position.set(tx(x),GY(x,y)+(H||0)+1.0,tz(y));m.rotation.order='YXZ';m.rotation.set(tilt||0,Math.atan2(Math.cos(a),Math.sin(a)),0.45-Math.PI/2);FLGS.push({m,age:0,y0:m.rotation.y});}
function flgSlashTick(dt){for(let i=FLGS.length-1;i>=0;i--){const S=FLGS[i];S.age+=dt;const k=S.age/FLGS_K.life;
  if(k>=1){S.m.rotation.set(0,0,0);S.m.scale.setScalar(1);frostSlashPut(S.m);FLGS.splice(i,1);continue;}
  const e=1-Math.pow(1-Math.min(1,S.age/FLGS_K.draw),3);S.m.scale.set(FLGS_K.R,FLGS_K.R,FLGS_K.R*0.6);S.m.rotation.y=S.y0+0.35*(e-0.5);
  const U=S.m.material.uniforms;U.uRev.value=e;U.uFade.value=k>0.55?(1-k)/0.45:1;}}   // the arc is drawn from one end like a sword swing, then fades
// Lunge: glowing lines left by the sword tip + mid-blade while lunging (user 2026-12-08: glow line following the sword along the way)
//  2026-12-08 round 3: the additive trails vanished on the white floor -> own ribbon (normal blending, deep blue edge + white core) swept by the blade
const FLGR={n:30,life:0.45,mat:null};
function flgSwordLine(o,on){const W=o.sword;if(!on||!W)return;const R=o.flgRb||flgRibbon(o);
  W.updateWorldMatrix(true,false);const a=new THREE.Vector3(0,-2.05,0).applyMatrix4(W.matrixWorld),b=new THREE.Vector3(0,-0.55,0).applyMatrix4(W.matrixWorld);
  R.pts.push({a,b,t:0});if(R.pts.length>FLGR.n)R.pts.shift();}
function flgRibbon(o){const N=FLGR.n,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*2*3),3));g.setAttribute('fa',new THREE.BufferAttribute(new Float32Array(N*2*2),2));
  const I=[];for(let i=0;i<N-1;i++){const q=i*2;I.push(q,q+1,q+2,q+1,q+3,q+2);}g.setIndex(I);
  FLGR.mat||=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,
    vertexShader:'attribute vec2 fa;varying vec2 vA;void main(){vA=fa;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec2 vA;void main(){float e=vA.y,k=vA.x;float core=1.0-smoothstep(0.0,0.22,e);float a=k*(core+0.75*(1.0-smoothstep(0.2,1.0,e)));if(a<0.01)discard;'+
      'vec3 c=mix(vec3(0.05,0.32,0.9),vec3(0.35,0.75,1.0),1.0-e);c=mix(c,vec3(1.0),core);gl_FragColor=vec4(c,clamp(a,0.0,0.95));}'});
  const m=new THREE.Mesh(g,FLGR.mat);m.frustumCulled=false;m.renderOrder=6;scene.add(m);return o.flgRb={m,g,pts:[]};}
function flgRibbonTick(o,dt){const R=o.flgRb;if(!R)return;R.pts.forEach(q=>q.t+=dt);while(R.pts.length&&R.pts[0].t>FLGR.life)R.pts.shift();
  const P=R.g.attributes.position.array,A=R.g.attributes.fa.array,n=R.pts.length;R.m.visible=n>1;if(n<2)return;
  for(let i=0;i<FLGR.n;i++){const q=R.pts[Math.min(i,n-1)],k=i<n?Math.max(0,1-q.t/FLGR.life)*Math.min(1,(i+1)/3):0;   // fade with age + soft tail start
    P.set([q.a.x,q.a.y,q.a.z,q.b.x,q.b.y,q.b.z],i*6);A.set([k,0,k,1],i*4);}
  R.g.attributes.position.needsUpdate=true;R.g.attributes.fa.needsUpdate=true;}
// Fire Dash: fire tail lines from both hands and both feet = VFX file fire/firedash_limbs (user 2026-12-08: made as a file, not code) •
//  this only hands the posed bone positions to the fx runtime (att handR/handL/footR/footL, js/45 fxAnchor) and starts/stops the loop
const FDLF={n:{handR:'hand_R',handL:'hand_L',footR:'foot_R',footL:'foot_L'},fx:'fire/firedash_limbs',path:'fire/firedash_path',seg:70};
function fdLimbFx(o,p,on,dt){
  if(on&&o.fileModel){if(o.fdBm!==o.fileModel){o.fdBm=o.fileModel;o.fdB={};for(const k in FDLF.n)o.fdB[k]=o.fileModel.getObjectByName(FDLF.n[k]);}   // bones; positions are read by the fx runtime (js/45 fxAnchor) after all pose passes
    if(!o.fdFx)o.fdFx=fxPlay(FDLF.fx,{x:p.x,y:p.y,h:p.z||0,follow:p.id});
    const L=o.fdPL;if(!L)o.fdPL={x:p.x,y:p.y};else{const d=Math.hypot(p.x-L.x,p.y-L.y);if(d>=FDLF.seg){const g=groundH(L.x,L.y,p.z||0);fxPlay(FDLF.path,{x:L.x,y:L.y,h:g,gh:g,a:Math.atan2(p.y-L.y,p.x-L.x),p:{len:d/20}});o.fdPL={x:p.x,y:p.y};}}}   // small fire path on the floor, one piece per ~FDLF.seg px
  else{o.fdPL=null;if(o.fdFx){fxStop(o.fdFx);o.fdFx=null;}}}
// sword target while lunging (P = FWP in body space: +x left, +y up, +z front) • returns 1 or null
function flgWeapon(o,p,P){const F=p.flg;if(!F&&!(o.flgT>0))return null;
  if(F&&F[0]!==3){P.x=-0.7;P.y=1.25;P.z=-1.3;P.bx=-0.1;P.by=0.08;P.bz=-1;P.nx=0;P.ny=1;P.nz=0;P.rate=F[0]===1?18:30;P.strike=F[0]===2;return 1;}   // trailing behind, tip pointing back • lunge: the sword ribbon (js/34 o.wtr) = glowing line following the sword (user 2026-12-08)
  const T=o.flgPT||0,e=_eb(clamp(T/FLP.whip,0,1));
  fwSweep(P,lerp(-2.6,1.5,e),1.25,0);P.rate=40;P.strike=T<FLP.whip+0.04;return 1;}
// Fire Dash gauge: thin arc right of the crosshair (only while not full)
function drawGlHud(x,y,A){if(A&&(A[0]===3||A[0]===-1))return drawRrHud(x,y,A);if(!A||A[0]===2)return;const k=clamp((A[2]||0)/10/FDASH.v.g,0,1),on=A[0]===1;
  cx.save();cx.globalAlpha=on?1:0.75;hudArc(x,y,k,k<FDASH.v.min/FDASH.v.g?'#ff5a4a':on?'#ffb347':'#ffd8a0');cx.restore();}
// events (js/25 efxFX)
const GL_EV=new Set(['glon','gloff','flgwind','flggo','flghit','flgend']);
function glEfx(ev){if(!GL_EV.has(ev.z))return false;const x=ev.x,y=ev.y,H=ev.h||0,me=myPos(),near=!me||Math.hypot(x-me.x,y-me.y)<1000,mine=ev.id===NET.myId;
  switch(ev.z){
    case 'glon':if(ev.n===1){burst(x,y,'#ff8a2a',14,220,0.4,2.6,{h:H+0.3,vh:[1,4],g:3});if(near)snd('whoosh',{x,y,vol:0.7});}
      else{burst(x,y,'#bfeaff',14,200,0.45,2.2,{h:H+0.2,vh:[1,4],g:3});ring(x,y,'#9fe0ff',40,0.3,H+0.1);if(near)snd('whoosh',{x,y,vol:0.7});}break;
    case 'gloff':burst(x,y,ev.n===1?'#ffb347':'#dff4ff',8,140,0.35,2,{h:H+0.4,vh:[0.5,2],g:3});break;
    case 'flgwind':burst(x,y,'#bfeaff',6,60,0.3,1.6,{h:H+1,vh:[0,1],g:0});if(near)snd('parry',{x,y,vol:0.35});break;
    case 'flggo':burst(x,y,'#ffffff',10,180,0.3,2,{h:H+0.6,vh:[0.5,2],g:2});ring(x,y,'#9fe0ff',30,0.25,H+0.1);if(near)snd('whoosh',{x,y,vol:0.8});if(mine)shake(0.25);break;
    case 'flghit':burst(x,y,'#dff4ff',12,220,0.35,2.4,{h:H,vh:[-1,3],g:4,hit:1});FX.flashSprite(x,y,H,'#cfefff',.16,1.6,.07,1.4);if(near)snd('impact',{x,y,vol:0.55});if(mine)shake(0.35);break;
    case 'flgend':burst(x,y,'#bfeaff',10,200,0.35,2.2,{h:H+0.8,vh:[0.5,3],g:4});if(near)snd('swing',{x,y,vol:0.7});
      break;}
  return true;}
