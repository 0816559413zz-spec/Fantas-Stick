// =====================================================================
//  Views for js/09-glide (user 2026-12-07): Fire Dash + Permafrost flight pose and trails, Frost Lunge pose/VFX,
//  Frostforge slash wave projectile, Fire Dash gauge at the crosshair.
//  Glide pose: body leans into the flight, both arms swept back and out, right leg bent forward, left leg straight back (no run cycle).
//  Lunge pose: low lunge, left forearm guard level with the mouth, right arm stretched back, sword trailing behind pointing back;
//  at the end the sword sweeps round to the front.
//  User 2026-12-08: Fire Dash arms point straight back (higher), flames on both hands + feet (3x faster flicker), no foot ring while tilted •
//  Permafrost uses the old Frost slide (surf) stance (js/34 frostFX) • Lunge = blink (0.25 s) + path streak + big end slash •
//  Frostforge wave = flat sweeping wave like Storm's slash wave (sbWaveGeo, js/68-storm-bow) in ice colours.
// =====================================================================
Object.assign(PCOL,{fswave:'#9fe0ff'});
const GLVW={v1:new THREE.Vector3(),fire:['#ffd27a','#ff8a2a','#ff5a1a','#ffb347']};
const FSW_F=SB_WAVE_F.replace('vec3 gold=mix(vec3(1.,.56,.025),vec3(1.26,1.04,.18),wisp);','vec3 gold=mix(vec3(.22,.66,.98),vec3(.5,.9,1.05),wisp);')
  .replace('vec3 blue=mix(vec3(.015,.52,.85),vec3(.12,.99,1.18),wisp);','vec3 blue=mix(vec3(.0,.2,.62),vec3(.08,.5,.95),wisp);')
  .replace('mix(vec3(1.48,1.25,.36),vec3(.20,1.15,1.34),god)','vec3(.75,1.05,1.2)').replace('c*=1.85;','c*=1.25;').replace('float a=clamp((body*1.4','float a=clamp((body*2.2');   // ice blues that stay blue after the x1.85 (white on the snow floor vanished)
function fswaveMesh(o,j){const u={t:{value:Math.random()*40},fade:{value:1},god:{value:0}},m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,uniforms:u,
    vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FSW_F}),w=new THREE.Mesh(sbWaveGeo(),m);w.frustumCulled=false;
  const sd=j?j.sd:1,P=new THREE.Group();P.add(w);w.rotation.x=-.5;P.rotation.z=sd===0?Math.PI/2:sd*.24;o.g.add(P);   // flat sweep (tilted by swing side), upright for the chop
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),F=natFx(),lines=Array.from({length:6},()=>{const q=F.Tube(11,5,mat,w);q.castShadow=false;return q;});
  o.fileModel=P;o.halo.visible=false;o.fsw={w,u,mat,lines,age:0,T:0,last:FIRE_U.time.value*1000};}
// fade in/out over the wave's range, ice streaks along the edge (like stormWaveTick, no lightning)
function fswaveTick(o){const S=o.fsw;if(!S||!S.w)return;const now=FIRE_U.time.value*1000,dt=Math.min(.05,(now-S.last)/1000)||.016,F=natFx(),{V3}=F,R=2.7,V=FROSTF.v;S.last=now;S.age+=dt;S.u.t.value+=dt;
  const L=V.wRange/V.wSpd,f=natEase(natPhase(S.age,0,.04))*(1-natEase(natPhase(S.age,L*.7,L)));S.u.fade.value=f;S.mat.opacity=f;S.w.scale.setScalar(lerp(.9,1.5,natOut(natPhase(S.age,0,.1))));
  S.T-=dt;if(S.T>0)return;S.T=.05;const C=new THREE.Color('#bff0ff'),Wt=new THREE.Color('#ffffff');
  S.lines.forEach((q,n)=>{const a0=-1+Math.random()*1.6,out=n%2?.1+Math.random()*.4:-.2-Math.random()*.5,P=[];for(let i=0;i<11;i++){const t=i/10,a=a0+t*(.32+Math.random()*.08),e=Math.sin(Math.PI*t),r=R+out*e;P.push(V3(Math.sin(a)*r,(Math.random()-.5)*.04,Math.cos(a)*r-R));}
    q.set(P,t=>.07*Math.sin(Math.PI*t)+.012,(u,c)=>c.copy(n%3?C:Wt).multiplyScalar(2));});}
// Glide pose tunables (rig signs measured 2026-12-08: arm/leg rotation.x + = back, b.rotation.x + = lean forward, R.z - / L.z + = arm out)
const GLP={gK:0.75,gS:1,wrap:0.55,lean:0.78,armX:1.55,armZ:0.28,thR:-1.6,knR:1.75,thL:0.3,knL:0.12,ant:0.13,whip:0.2,out:0.5,crouch:0.26};
globalThis.GLP=GLP;
const _eb=u=>{const c=1.9;u=clamp(u,0,1);return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2);},_es=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};   // ease-out-back (overshoot), smoothstep
// per player, after dashPose (js/35)
function glideView(o,p,dt,now){
  earth2View(o,p,dt,now);   // Rock Ride pose + Rock Spikes (js/47-earth2-view)
  const G2=p.gl&&p.gl[0]>0&&p.gl[0]<3?p.gl:null,F=p.flg||null;
  if(G2){if(!o.glOn){o.glOn=1;o.glT=0;o.glFire=G2[0]===1;}o.glT+=dt;o.glOut=0;}
  else if(o.glOn){o.glOn=0;o.glOut=1e-4;}
  else if(o.glOut>0){o.glOut+=dt;if(o.glOut>GLP.out)o.glOut=0;}
  o.glP=null;
  if((G2||o.glOut>0)&&o.glFire)glPose(o,p,G2,dt,now);else if(o.glOut>0)o.glOut=0;   // Permafrost: old Frost slide stance (js/34 frostFX), user 2026-12-08
  if(o.glFire||o.fdLF)fdLimbFire(o,!!G2&&o.glFire,dt,now);
  if(G2||o.glTr)glTrail(o,!!G2,G2?G2[0]===1:o.glFire,dt);
  if(F||o.flgT>0)flgPose(o,p,F,dt,now);else o.flgPh=0;
  o.glB=!!o.glP||!!o.rrB||!!(G2&&!o.glFire);
  if(o.glTilt){o.g.rotation.x=o.glTilt[0];o.g.rotation.z=o.glTilt[1];o.glTilt=null;o.glTiltOn=1;if(o.ring)o.ring.visible=false;}else if(o.glTiltOn){o.g.rotation.x=0;o.g.rotation.z=0;o.clWrap=0;o.glTiltOn=0;}}   // whole body + robe tilt into the flight   // blocks ready stance + jump legs (js/35)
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
  if(fire){for(let i=0;i<3;i++)burst(bx+rnd(-5,5),by+rnd(-5,5),GLVW.fire[(Math.random()*4)|0],1,720,0.2,rnd(2.4,3.6),{h:gh+rnd(0.15,1.1),a:back,spread:0.35,vh:[1.2,5.4],g:-4.5,drag:2});
    burst(bx,by,'#fff0c0',1,480,0.12,3.2,{h:gh+0.5,a:back,spread:0.2,vh:[0,1.5],g:0,drag:2});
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
  if(F&&F[0]===2){o.g.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1),a=F[1]/100,gh=q.h-GY(q.x,q.y);
    for(let i=0;i<3;i++)burst(q.x-Math.cos(a)*10+rnd(-8,8),q.y-Math.sin(a)*10+rnd(-8,8),i?'#bfeaff':'#ffffff',1,180,0.35,rnd(1.6,2.6),{h:gh+rnd(0.2,1.6),a:a+Math.PI,spread:0.3,vh:[-0.3,0.3],g:0,drag:2});}}
const FLEX={wind:0.06};
// Lunge path: thin bright slash line from start to arrival (horizontal + vertical quad so it reads from any camera) • fades with makeSlash (SLV, js/21)
function flgStreak(sx,sy,ex,ey,H){const L=Math.hypot(ex-sx,ey-sy);if(L<20)return;const a=Math.atan2(ey-sy,ex-sx),mx=(sx+ex)/2,my=(sy+ey)/2;
  for(const [w,vert,col,br] of [[0.16,0,'#e8fbff',2.4],[0.1,1,'#ffffff',2.6],[0.5,0,'#5fc8ff',1.1]]){const g=new THREE.PlaneGeometry(L*S3,w);if(!vert)g.rotateX(-Math.PI/2);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:hdr(col,br),transparent:true,opacity:0.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
    m.position.set(tx(mx),H+1.1+GY(mx,my),tz(my));m.rotation.order='YXZ';m.rotation.y=-a;scene.add(m);SLV.push({m,age:0,life:0.32,r:0});}
  for(let i=0;i<14;i++){const k=Math.random();burst(sx+(ex-sx)*k,sy+(ey-sy)*k,i%2?'#ffffff':'#bfeaff',1,60,0.4,rnd(1.4,2.2),{h:H+1.1+rnd(-0.3,0.3),vh:[-0.3,0.6],g:0});}}
// Fire Dash: flames on both hands and both feet (user 2026-12-08: more visible, ~3x faster flicker) • tail cones point away from the travel
const FDLF={n:['hand_R','hand_L','foot_R','foot_L'],speed:9.6,len:[1.0,1.0,1.25,1.25],w:[0.17,0.17,0.21,0.21]};
function fdLimbFire(o,on,dt,now){let S=o.fdLF;
  if(!S){if(!on||!o.fileModel)return;S=o.fdLF={k:0,f:FDLF.n.map((nm,i)=>{const g=new THREE.Group(),t=makeFireTail({speed:FDLF.speed,int:1.5});t.scale.set(FDLF.w[i],FDLF.w[i],FDLF.len[i]);
      const c=new THREE.Sprite(glowMat('#ffcf70',0.95));c.scale.setScalar(0.55);g.add(t,c);g.visible=false;scene.add(g);(o.g.userData.extra||(o.g.userData.extra=[])).push(g);return {g,t,c,nm,b:null};}),m:null,lp:null};}
  if(S.m!==o.fileModel){S.m=o.fileModel;S.f.forEach(f=>f.b=o.fileModel?o.fileModel.getObjectByName(f.nm):null);}
  S.k=clamp(S.k+(on?dt*10:-dt*6),0,1);
  o.g.getWorldPosition(GLVW.v1);const v=S.lp?GLVW.v1.clone().sub(S.lp):null;S.lp=(S.lp||new THREE.Vector3()).copy(GLVW.v1);
  if(v&&v.lengthSq()>1e-6){v.normalize();S.dir=v;}
  const d=S.dir||new THREE.Vector3(0,0,1),fl=now/1000;
  S.f.forEach((f,i)=>{f.g.visible=S.k>0.01&&!!f.b&&o.g.visible!==false;if(!f.g.visible)return;f.b.getWorldPosition(f.g.position);
    f.g.lookAt(_t1.copy(f.g.position).add(d));   // tail cone grows toward -z = behind the travel
    const w=1+0.25*Math.sin(fl*42+i*1.9)+0.12*Math.sin(fl*77+i);f.g.scale.setScalar(S.k*w);f.c.material.opacity=0.9*S.k;
    if(on&&Math.random()<0.8){const q=simOf(f.g.position);burst(q.x,q.y,GLVW.fire[(Math.random()*4)|0],1,90,0.22,rnd(1.6,2.6),{h:q.h-GY(q.x,q.y),vh:[0.6,2.4],g:-3,drag:3});}});
  if(S.k<=0&&!on)S.f.forEach(f=>f.g.visible=false);}
// sword target while lunging (P = FWP in body space: +x left, +y up, +z front) • returns 1 or null
function flgWeapon(o,p,P){const F=p.flg;if(!F&&!(o.flgT>0))return null;
  if(F&&F[0]!==3){P.x=-0.7;P.y=1.25;P.z=-1.3;P.bx=-0.1;P.by=0.08;P.bz=-1;P.nx=0;P.ny=1;P.nz=0;P.rate=F[0]===1?18:30;P.strike=false;return 1;}   // trailing behind, tip pointing back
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
    case 'flgend':burst(x,y,'#bfeaff',16,240,0.4,2.4,{h:H+0.8,vh:[0.5,3],g:4});ring(x,y,'#9fe0ff',ev.r||90,0.3,H+0.12);if(near)snd('swing',{x,y,vol:0.7});
      if(ev.sx!==undefined)flgStreak(ev.sx,ev.sy,x,y,H);makeSlash(x,y,H+1.1,(ev.a||0),(ev.r||90)*1.1,false,0.12,'#d8f4ff',2.2,0.45);makeSlash(x,y,H+1.0,(ev.a||0)+0.25,(ev.r||90)*0.85,false,-0.1,'#7fd0ff',1.6,0.3);break;}
  return true;}
