// =====================================================================
//  Nature bow kit — view (host js/09-nature-kit.js). Snapshot p.nk = [draw 0..100, Verdant s×10, Thornrush s×10, Leafveil s×10,
//  tree phase, phase s×100, draw cd s×10]. Events nkXXX (nkEfx, routed from efxFX js/25).
//  • Bow (js/68-nature-bow): aim pose = bow held out front-right in the right hand, left hand pulls the string (string middle point
//    follows the left hand), arrow nocked. Draw = aura/orbs grow; full = flash + gold sparks. Verdant Draw = full form held.
//    Thornrush = bigger bow, thorns + leaves, green-gold, flames, more orbs.
//  • Arrows (makeProj/syncProj js/35): neon shaft + head + leaf fletching; full shot = big glowing arrow + leaf spiral.
//  • Marks: leaf pips above the target; 3 = thorn roots burst out of the ground round it.
//  • Leafveil: green low-opacity sprint form, glowing thread trail, Naruto run pose (nkRunPose, called from js/35 before rigSync).
//  • Timber Lance: the old Nature ult tree (fx mesh nature_ult_tree_branches_v1) at 1/6 size + leaves + glowing roots, floats
//    above-right, tilts roots-first to the aim, flies, bursts (wood chips, leaves, ring, root spikes).
// =====================================================================
const NKV={lp:[],leaves:[],fx:[],trails:new Map(),marks:new Map(),trees:new Map(),t:0,tex:null};
const NK_TREE_GLB='nature_tl_tree',NK_TREE_H=6;
const _nkV1=new THREE.Vector3(),_nkV2=new THREE.Vector3(),_nkV3=new THREE.Vector3(),_nkQ=new THREE.Quaternion(),_nkE=new THREE.Euler();
const nkW=(x,y,h,v=new THREE.Vector3())=>v.set(tx(x),h+GY(x,y),tz(y));
const nkSm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);},nkOut=t=>{t=clamp(t,0,1);return 1-(1-t)**3;},nkBack=t=>{t=clamp(t,0,1);const u=t-1;return 1+2.4*u*u*u+1.4*u*u;};
if(typeof PCOL!=='undefined')Object.assign(PCOL,{nkarr:'#8dff9e',nkcp:'#b6ffbf',nkca:'#d8ffb0'});
// ---------- textures + leaf pool ----------
function nkTex(){if(NKV.tex)return NKV.tex;
  const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');
  x.translate(32,64);x.beginPath();x.moveTo(0,-60);x.bezierCurveTo(30,-30,28,30,0,60);x.bezierCurveTo(-28,30,-30,-30,0,-60);x.closePath();
  const g=x.createLinearGradient(-30,0,30,0);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#e8ffe8');g.addColorStop(1,'#b8d8b8');x.fillStyle=g;x.fill();
  x.strokeStyle='rgba(60,110,60,.75)';x.lineWidth=3;x.beginPath();x.moveTo(0,-54);x.lineTo(0,56);x.stroke();
  x.lineWidth=1.6;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(0,i*14);x.lineTo(16,i*14-10);x.moveTo(0,i*14);x.lineTo(-16,i*14-10);x.stroke();}
  const leaf=new THREE.CanvasTexture(c);leaf.colorSpace=THREE.SRGBColorSpace;
  const geo=new THREE.PlaneGeometry(.16,.32);geo.userData.keep=true;
  const mk=(col,k,add)=>{const m=new THREE.MeshBasicMaterial({map:leaf,color:hdr(col,k),transparent:true,alphaTest:.35,side:THREE.DoubleSide,depthWrite:!add,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,toneMapped:false});m.userData.keep=true;return m;};
  NKV.tex={leaf,geo,M:{neon:mk('#7dff8e',1.6,1),green:mk('#5fc046',1),deep:mk('#2f8a32',1),gold:mk('#ffd86a',1.8,1),lime:mk('#c8ff5a',1.6,1)}};
  return NKV.tex;}
// leaf particle: world pos, velocity m/s, life s, size, material key, gravity, drag, spin, optional swirl {c:centre V3, w rad/s, up m/s, pull}
// perf (user 2026-12-09: Timber Lance lagged): leaves were one Mesh each = up to 420 draw calls. Now one InstancedMesh per colour.
const NK_LEAF_CAP=420,_nkLE=new THREE.Euler(),_nkLQ=new THREE.Quaternion(),_nkLS=new THREE.Vector3(),_nkLM=new THREE.Matrix4();
function nkLeafIM(){if(NKV.im)return NKV.im;const T=nkTex();NKV.im={};
  for(const k in T.M){const m=new THREE.InstancedMesh(T.geo,T.M[k],NK_LEAF_CAP);m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);NKV.im[k]=m;}
  return NKV.im;}
function nkLeaf(o){if(NKV.leaves.length>=NK_LEAF_CAP)return null;const T=nkTex();let L=NKV.lp.pop()||{};
  L.k=T.M[o.c]?o.c:'neon';
  L.p=(L.p||new THREE.Vector3()).copy(o.p);L.v=(L.v||new THREE.Vector3()).copy(o.v||_nkV3.set(0,0,0));L.t=0;L.T=o.life||1;L.s=o.s||1;L.g=o.g??-1.2;L.dr=o.dr??1.5;
  L.rx=Math.random()*6;L.ry=Math.random()*6;L.rz=Math.random()*6;L.sp=o.spin??6;L.sw=o.swirl||null;NKV.leaves.push(L);return L;}
function nkLeafTick(dt){const A=NKV.leaves,IM=nkLeafIM();for(const k in IM){const m=IM[k];m.count=0;if(!m.parent)scene.add(m);}
  for(let i=A.length-1;i>=0;i--){const L=A[i];L.t+=dt;
  if(L.t>=L.T){A.splice(i,1);NKV.lp.push(L);continue;}
  if(L.sw){const S=L.sw,dx=L.p.x-S.c.x,dz=L.p.z-S.c.z,r=Math.hypot(dx,dz)||.01,a=Math.atan2(dz,dx)+S.w*dt,R=Math.max(.05,r+(S.pull||0)*dt);
    L.p.x=S.c.x+Math.cos(a)*R;L.p.z=S.c.z+Math.sin(a)*R;L.p.y+=(S.up||0)*dt;if(S.c.follow)S.c.copy(S.c.follow);}
  L.v.y+=L.g*dt;L.v.multiplyScalar(Math.exp(-L.dr*dt));L.p.addScaledVector(L.v,dt);
  L.rx+=L.sp*dt;L.ry+=L.sp*.7*dt;
  const k=L.t/L.T,sc=L.s*Math.min(1,L.t*8)*(k>.7?1-(k-.7)/.3:1),m=IM[L.k];
  _nkLM.compose(L.p,_nkLQ.setFromEuler(_nkLE.set(L.rx,L.ry,L.rz,'XYZ')),_nkLS.setScalar(Math.max(1e-4,sc)));m.setMatrixAt(m.count++,_nkLM);}
  for(const k in IM){const m=IM[k];m.visible=m.count>0;if(m.count)m.instanceMatrix.needsUpdate=true;}}
// timeline effects: {t,T,fn(k,dt),end}
function nkFx(T,fn,end){NKV.fx.push({t:0,T,fn,end});}
function nkFxTick(dt){const A=NKV.fx;for(let i=A.length-1;i>=0;i--){const F=A[i];F.t+=dt;const k=Math.min(1,F.t/F.T);try{F.fn(k,dt,F.t);}catch(e){}if(k>=1){A.splice(i,1);if(F.end)F.end();}}}
// simple additive mesh bits
function nkAddMat(col,k=1.6,op=1){const m=new THREE.MeshBasicMaterial({color:hdr(col,k),transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});return m;}
function nkGlow(col,size,op=1){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:natFx().GLOWG,color:hdr(col,1.6),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op}));s.scale.setScalar(size);s.frustumCulled=false;return s;}
function nkDispose(o){if(!o)return;if(o.parent)o.parent.remove(o);o.traverse(q=>{if(q.geometry&&!q.geometry.userData.keep)q.geometry.dispose();const m=q.material;if(m&&!m.userData?.keep&&m.dispose)m.dispose();});}
function nkPlayerObj(id){return PM3.get(id);}
// ---------- per-frame global tick (from js/20 next to stormOrbGlobalTick) ----------
function nkGlobalTick(dt){NKV.t+=dt;NKV.dtv=dt;
  if(NKV.pre&&!NKV.warm&&nkTreeGeo()){NKV.warm=1;const prev=gl.getRenderTarget();try{const T=nkTreeMake();T.g.position.set(0,-50,0);
    const IM=nkLeafIM();for(const k in IM){const m=IM[k];m.count=1;m.visible=true;T.g.add(m);}   // instanced leaf + burst programs too (bark, additive)
    const W=[new THREE.Mesh(nkG('ico',()=>new THREE.IcosahedronGeometry(1,0)),nkBark()),new THREE.Mesh(nkG('ring64',()=>new THREE.RingGeometry(.86,1,64)),nkAddMat('#5dff7a',1.8,.5))];W.forEach(w=>T.g.add(w));
    scene.add(T.g);gl.setRenderTarget(composer.renderTarget1);gl.compile(T.g,cam,scene);
    for(const k in IM){const m=IM[k];m.count=0;T.g.remove(m);}W[1].material.dispose();W.forEach(w=>T.g.remove(w));nkTreeDispose(T);}catch(e){}finally{gl.setRenderTarget(prev);}}   // compile the tree shaders before the first cast; into the composer target like js/51 SHR (screen target = sRGB key -> recompiled on the first cast, ~0.5 s freeze)
  nkLeafTick(dt);nkFxTick(dt);nkMarksTick(dt);nkTreesView(dt);nkTrailsTick(dt);}
// =====================================================================
//  Bow pose + forms (called from natBowView every frame)
// =====================================================================
const _nkPq=new THREE.Quaternion(),_nkPq2=new THREE.Quaternion(),_nkPe=new THREE.Euler(),_nkPy=new THREE.Vector3(0,1,0);
const NKP={face:.5,cp:{r:[-1.15,-1.0],l0:[-.3,.15],l1:[-.75,1.2],fl:[.25,1.5],tw:.22},pull:.62,cant:-.95,hold:[-.52,1.42,.78],yaw:-.85,roll:-.45,armR:[-1.25,.38],armL0:[-1.42,-.32],armL1:[-1.2,-.92],twist:-.42,lean:.06};
let NK_TUNE=null;
const _nkV7=new THREE.Vector3(),_nkQ5=new THREE.Quaternion(),_nkV4=new THREE.Vector3(),_nkV5=new THREE.Vector3(),_nkV6=new THREE.Vector3(),_nkQ2=new THREE.Quaternion(),_nkQ3=new THREE.Quaternion(),_nkQ4=new THREE.Quaternion();
// glowing bead vines: left hand -> string nock (the caster draws the floating bow with magic)
function nkVines(o,B,V,w,k,ts){const on=w>.3&&k>.08;
  if(!V.vines){V.vines=[];for(let j=0;j<2;j++){const row=[];for(let i=0;i<9;i++){const s=nkGlow(i%3?'#7dff8a':'#d8ff9a',.12,.8);s.visible=false;o.g.add(s);row.push(s);}V.vines.push(row);}}
  if(!on){V.vines.forEach(r=>r.forEach(s=>s.visible=false));return;}
  const a=o.armL;a.updateWorldMatrix(true,false);const Hd=_nkV1.set(0,-.6,0);a.localToWorld(Hd);o.g.worldToLocal(Hd);
  B.g.updateMatrixWorld(true);const Nk=_nkV2.set(NB_NOCK[0][0]-NKP.pull*k*w,0,0);B.g.localToWorld(Nk);o.g.worldToLocal(Nk);
  const strong=(V.cak||0)>.5,op=(strong?.9:.45)*Math.min(1,(k-.08)*4);
  V.vines.forEach((row,j)=>row.forEach((s,i)=>{const u=(i+((ts*2.2+j*.5)%1)/1)/row.length;const P=_nkV3.copy(Hd).lerp(Nk,u);
    const sw=Math.sin(u*Math.PI)*(.18+.06*Math.sin(ts*5+j*3));P.y+=sw*(j?1:-.6);P.x+=Math.sin(u*Math.PI*2+ts*4+j)*.06;
    s.position.copy(P);s.visible=true;s.material.opacity=op*Math.sin(u*Math.PI)**.5;s.scale.setScalar((strong?.16:.1)*(.7+.5*Math.sin(ts*12+i+j*2)));}));}
// wind stroke: tapered crescent brush arc (not a flat ring) + 4-point star for the wink
let _nkWT=null,_nkST=null;
function nkWindTex(){if(_nkWT)return _nkWT;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);x.lineCap='round';
  const N=60,a0=-.2,a1=3.9;for(let i=0;i<N;i++){const u=i/N,a=a0+(a1-a0)*u,b=a0+(a1-a0)*(i+1)/N,wd=2+16*Math.sin(Math.PI*Math.pow(u,.7)),r=96-10*u;
    x.strokeStyle=`rgba(255,255,255,${(.25+.75*Math.sin(Math.PI*u))})`;x.lineWidth=wd;x.beginPath();x.arc(0,0,r,a,b+.02);x.stroke();}
  x.globalCompositeOperation='source-atop';const g=x.createRadialGradient(0,0,70,0,0,110);g.addColorStop(0,'rgba(180,255,200,1)');g.addColorStop(1,'rgba(255,255,255,1)');x.fillStyle=g;x.fillRect(-128,-128,256,256);
  _nkWT=new THREE.CanvasTexture(c);_nkWT.colorSpace=THREE.SRGBColorSpace;return _nkWT;}
function nkStarTex(){if(_nkST)return _nkST;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);
  const g=x.createRadialGradient(0,0,0,0,0,60);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(.25,'rgba(220,255,200,.55)');g.addColorStop(1,'rgba(120,255,140,0)');x.fillStyle=g;x.fillRect(-128,-128,256,256);
  for(const [L,W,r] of [[124,9,0],[70,5,Math.PI/4]]){x.save();x.rotate(r);for(let k=0;k<4;k++){x.rotate(Math.PI/2);x.beginPath();x.moveTo(0,-W);x.quadraticCurveTo(W*.3,-L*.15,0,-L);x.quadraticCurveTo(-W*.3,-L*.15,0,-W);x.fillStyle='rgba(255,255,235,.95)';x.fill();}x.restore();}
  _nkST=new THREE.CanvasTexture(c);_nkST.colorSpace=THREE.SRGBColorSpace;return _nkST;}
function nkArrowWind(V,on,full,ts,dt){const A=V.arrow;if(!A)return;
  if(!V.wind){V.wind=[];const T=nkWindTex();for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:T,color:hdr(i%3===0?'#e8ffb0':'#8dff9e',1.7),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));m.frustumCulled=false;A.add(m);V.wind.push(m);}
    const st=new THREE.Sprite(new THREE.SpriteMaterial({map:nkStarTex(),color:hdr('#d8ffb0',1.6),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));st.frustumCulled=false;A.add(st);V.star=st;}
  const L=A.userData.shaft.scale.y*(A.userData.len||1),k=V.k;
  V.windK=(V.windK||0)+((on?1:0)-(V.windK||0))*Math.min(1,dt*10);
  V.wind.forEach((m,i)=>{const u=((ts*(.9+1.6*k))+i/V.wind.length)%1;   // waves run tip -> nock, spin round the shaft, tighten as they go
    m.position.set(0,0,L*(1.05-1.0*u));m.rotation.set(0,0,ts*(i%2?14:-11)+i*1.7);const r=(.35+.55*k+.2*full)*(1-.5*u);m.scale.set(r,r,1);
    m.material.opacity=V.windK*Math.min(1,k*1.6)*Math.sin(Math.PI*u)*(.85+.15*full);m.visible=m.material.opacity>.01;});
  // wink: big pop when full is reached, then a small twinkle every 0.9 s while held
  const st=V.star,tp=A.userData.glow.position;st.position.copy(tp);let a=0,sz=0;
  if(V.full&&on){const t=ts-(V.winkT||ts);if(t<.42){const e=t/.42;a=1-e;sz=.3+1.6*Math.sin(Math.PI*Math.min(1,e*1.6))*(1-e*.3);}
    else{const t2=(t-.42)%.9;if(t2<.3){const e=t2/.3;a=.8*Math.sin(Math.PI*e);sz=.25+1.1*Math.sin(Math.PI*e);}}}
  st.material.opacity=a*V.windK;st.material.rotation=ts*2.5;st.scale.setScalar(Math.max(.001,sz));st.visible=a>.01;}
function nkBowPose(o,p,B,dt,now){
  if(!NKV.pre){NKV.pre=1;nkTreeLoad();nkTex();}
  const N=p.nk||null,au=N&&N[0]>=1000,auK=au?(N[0]-1000)/100:0,draw=N&&!au?N[0]/100:0,vd=N&&N[1]>0,tr=N&&N[2]>0,tl=N?N[4]:0;   // au = Thornrush self-charge (keeps shooting meanwhile)
  const V=o.nkv||(o.nkv={w:0,k:0,shotT:-9,full:0,trK:0,vdK:0,ext:null,arrow:null,str:0,rel:0,pt:0,shotF:0});
  V.pt+=((N&&N[7]?N[7]/100:0)-V.pt)*Math.min(1,dt*14);const pt=V.pt;
  V.swK=(V.swK||0)+(((performance.now()/1000-V.shotT)<.6?(V.sw||0):0)-(V.swK||0))*Math.min(1,dt*9);   // left/right swing per shot
  const ts=performance.now()/1000,sinceShot=ts-V.shotT;
  // target draw amount: right click draw / Verdant ready = full / BA spam = re-nock between shots
  let want=0,aim=0;
  if(draw>0){want=draw;aim=1;}else if(vd){want=1;aim=1;}
  else if(sinceShot<.6){aim=1;want=sinceShot<.05?0:Math.min(.8,(sinceShot-.05)/.11*.8);}
  if(tl)aim=0;
  V.w+=(aim-V.w)*Math.min(1,dt*(aim?16:7));
  V.k+=(want-V.k)*Math.min(1,dt*(want<V.k?60:draw>0||vd?14:30));
  // forms
  V.trK+=((tr?1:0)-V.trK)*Math.min(1,dt*6);V.vdK+=((vd?1:0)-V.vdK)*Math.min(1,dt*8);
  const full=Math.max(V.k>.985?1:0,V.vdK);
  if(full>.5&&!V.full){V.full=1;V.winkT=performance.now()/1000;V.spinT=V.winkT;nkFullFlash(o,B,tr);}   // full = the bow twirls once (user 2026-12-13: bow more active)else if(full<.5)V.full=0;
  // --- placement: the bow FLOATS (nobody holds it; user 2026-12-07). Idle = hovers by the right shoulder facing the camera;
  // aiming = glides to the front-right and turns so the arrow line lies in the bow, pointing at the aim (pitch too).
  const w=nkSm(V.w),H=NKP,k=V.k,cak=(draw>0||vd)?1:0;V.cak=(V.cak||0)+(cak-(V.cak||0))*Math.min(1,dt*6);
  const s0=B.g.scale.y*(1+.18*V.trK);
  // hover life (always): bob + drift + small wobble
  const bob=_nkV4.set(.09*Math.sin(ts*1.1),.11*Math.sin(ts*1.8),.06*Math.sin(ts*1.5+1));
  // spot (o.g space, -x = character's right)
  const spot=_nkV5.set(lerp(-1.55,lerp(-1.25,-1.05,V.cak),w),lerp(1.55,lerp(1.6,1.9,V.cak),w),lerp(.25,lerp(1.35,1.7,V.cak),w)).add(bob);   // farther from the caster (user 2026-12-07)
  // orientation: always the aim orientation (yaw 90°, cant on the aim axis, aim pitch) + small wobble; never turns its face to the camera (user 2026-12-07)
  _nkE.set(.05*Math.sin(ts*1.9),0,.14+.05*Math.sin(ts*1.4),'YXZ');const qI=_nkQ2.setFromEuler(_nkE);
  _nkE.set(H.cant,-Math.PI/2,0,'YXZ');const qA=_nkQ3.setFromEuler(_nkE);_nkQ.setFromAxisAngle(_nkV3.set(1,0,0),-pt);qA.premultiply(_nkQ);
  const qT=_nkQ4.copy(qA).premultiply(_nkQ2.setFromEuler(_nkE.set(.04*Math.sin(ts*1.9),.05*Math.sin(ts*1.3),.05*Math.sin(ts*1.4),'YXZ')));
  const ad=_nkV6.set(0,Math.sin(pt),Math.cos(pt));
  // skill casts: the bow moves (Thornrush rises + spins once, Verdant surges forward, Leafveil sinks + half roll, Timber Lance floats higher)
  if(o.nkCast){const C=o.nkCast,t=ts-C.t0,D=NK_CP[C.k],T=D?D.T:.6,u=clamp(t/T,0,1),hb=Math.sin(u*Math.PI);
    if(C.k==='tr'){spot.y+=.7*hb;_nkQ.setFromAxisAngle(_nkV3.set(0,1,0),Math.PI*2*nkSm(u));qT.premultiply(_nkQ);}
    else if(C.k==='vd'){spot.addScaledVector(ad,.6*hb);spot.y+=.25*hb;}
    else if(C.k==='lv'){spot.y-=.45*hb;_nkQ.setFromAxisAngle(_nkV3.copy(ad),Math.PI*nkSm(u));qT.premultiply(_nkQ);}}
  if(tl)spot.y+=.5;
  // charging pulls the whole bow back toward the caster (user 2026-12-07), released on the shot
  spot.addScaledVector(ad,-.6*nkSm(clamp(V.cak*k,0,1)));
  if(p.id===NET.myId){NKHUD.on=(draw>0||vd||au)?1:0;NKHUD.k=au?auK:draw>0?draw:k;NKHUD.full=au?(auK>=1?1:0):full;}   // Thornrush self-charge: gauge only, the bow keeps its normal BA motion (user 2026-12-13: bow shook hard)
  // near-full CA: tremble
  if(V.cak>.5&&k>.85){spot.x+=(Math.random()-.5)*.015;spot.y+=(Math.random()-.5)*.015;}
  // the bow trails the body: lags behind walking and turning, bounces with the steps (user 2026-12-07: bow looked stuck)
  {const gp=o.g.position,id=1/Math.max(dt,1e-3);if(!V.gp){V.gp=gp.clone();V.ry=o.g.rotation.y;V.lv=[0,0];V.yr=0;}
    const vx=(gp.x-V.gp.x)*id,vz=(gp.z-V.gp.z)*id;V.gp.copy(gp);const ry=o.g.rotation.y,c=Math.cos(ry),s=Math.sin(ry),kv=1-Math.exp(-dt*6);
    V.lv[0]+=(clamp(vx*c-vz*s,-12,12)-V.lv[0])*kv;V.lv[1]+=(clamp(vx*s+vz*c,-12,12)-V.lv[1])*kv;
    V.yr+=(clamp(angDiff(ry,V.ry)*id,-8,8)-V.yr)*kv;V.ry=ry;
    spot.x-=clamp(V.lv[0]*.06,-.45,.45);spot.z-=clamp(V.lv[1]*.06,-.45,.45);spot.y+=clamp(Math.abs(V.lv[1])*.012,0,.12);
    const ox=spot.x,oz=spot.z,yl=clamp(V.yr*.07,-.35,.35);spot.x-=yl*oz;spot.z+=yl*ox;
    const spd=Math.hypot(V.lv[0],V.lv[1]);spot.y+=.06*Math.sin(ts*10)*Math.min(1,spd/6);}
  // follow smoothly (grip point = spot)
  if(!V.bp){V.bp=spot.clone();V.bq=qT.clone();}
  // spring instead of a plain lerp (user 2026-12-13: bow more active): lags, overshoots a little, settles
  {if(!V.bv){V.bv=new THREE.Vector3();V.ba=new THREE.Vector3();V.bk=0;V.bkv=0;}const om=w>.5?15:8,c2=2*.5*om,n=Math.max(1,Math.ceil(dt/.017)),h=Math.min(dt,.1)/n;
    for(let i=0;i<n;i++){V.ba.copy(spot).sub(V.bp).multiplyScalar(om*om).addScaledVector(V.bv,-c2);V.bv.addScaledVector(V.ba,h);V.bp.addScaledVector(V.bv,h);}
    // bank into turns / strafes (springy roll on the aim axis)
    const bt=clamp(-V.yr*.16-V.lv[0]*.04,-.7,.7);for(let i=0;i<n;i++){V.bkv+=((bt-V.bk)*100-V.bkv*9)*h;V.bk+=V.bkv*h;}}
  V.bq.slerp(qT,1-Math.exp(-dt*(w>.5?14:6)));
  // recoil on the bow itself, on top of the smoothed pose (crisp): snap back in 35 ms along the aim + muzzle kicks up, firm return
  const RC=_nkV7.set(0,0,0),rq=_nkQ5.identity();
  if(sinceShot<.7){const f=V.shotF||0;let r=sinceShot<.035?sinceShot/.035:Math.exp(-(sinceShot-.035)*(f===2?6:f===1?9:13));
    const amp=f===2?.6:f===1?.34:.46,kick=f===2?.3:f===1?.17:.3;   // BA bigger (user 2026-12-13: bow more active)   // BA = snap back; CA = lunges forward a bit, then comes back (user 2026-12-07)
    if(f>=1){const u=sinceShot<.06?nkOut(sinceShot/.06):Math.exp(-(sinceShot-.06)*7);RC.copy(ad).multiplyScalar((f===2?.75:.55)*u);}else{const t2=sinceShot-.035,sp=sinceShot<.035?r:Math.exp(-t2*8)*Math.cos(t2*20);RC.copy(ad).multiplyScalar(-amp*sp);RC.y+=amp*.25*Math.max(0,sp);r=sp;}   // BA: snap back + up, springs through and settles
    if(f===2&&sinceShot<.25){RC.x+=(Math.random()-.5)*.05*(1-sinceShot/.25);RC.y+=(Math.random()-.5)*.05*(1-sinceShot/.25);}
    rq.setFromAxisAngle(_nkV3.set(1,0,0),-kick*r);if(!f&&V.sw)rq.premultiply(_nkQ.setFromAxisAngle(ad,V.sw*.3*r));}   // BA: alternate left/right roll per shot
  if(V.bk)rq.premultiply(_nkQ.setFromAxisAngle(ad,V.bk));
  if(V.spinT){const u=(ts-V.spinT)/.38;if(u>=0&&u<1)rq.premultiply(_nkQ.setFromAxisAngle(ad,-Math.PI*2*nkSm(u)));}   // twirl once on the aim axis (full draw ready / Verdant)
  V.pulse=Math.exp(-Math.max(0,sinceShot)*12);
  // limb flex: string pulled = limbs bend; release = damped spring
  const spring=sinceShot<.5?Math.exp(-sinceShot*9)*Math.cos(sinceShot*42)*(V.shotK||0):0,flex=clamp(k*w,0,1)-spring,fy=1-.2*flex,fx=1+.28*flex;   // limbs bend in toward each other on the draw: the part of the pull you can see from behind (user 2026-12-07)
  B.g.quaternion.copy(V.bq).premultiply(rq);B.g.scale.set(s0*fy*(NB_HOLD.dx||1)*fx,s0*fy,s0*fy);
  B.g.updateMatrix();_nkV2.set(.09,0,0).applyMatrix4(B.g.matrix).sub(B.g.position);B.g.position.copy(V.bp).add(RC).sub(_nkV2);
  // caster pose v1 + facing (user 2026-12-07): right arm POINTS straight at the target, body turns side-on (right shoulder
  // leads), head stays on the target. Left hand rests, pulls to the chest on charge, flings open behind on a CA release.
  // Shot timing: 30 ms snap forward, overshoot, settle (BA small, CA big); body whips back then settles.
  if(w>.001){const P=H.cp,c=V.cak*k;
    let lX=lerp(P.l0[0],P.l1[0],c),lZ=lerp(P.l0[1],P.l1[1],c),yaw=NKP.face+.12*c,ln=.05-.06*c,jab=0,ext=0;
    if(sinceShot<.6){const f=V.shotF||0,t=sinceShot,big=f===2?1:f===1?.7:.4;
      jab=(t<.03?(t/.03)**2:Math.exp(-(t-.03)*9)*Math.cos((t-.03)*14))*big;
      const t2=Math.max(0,t-.03),fol=(t2<.05?t2/.05:Math.exp(-(t2-.05)*(f===2?6:11)))*big;
      if(f>=1){lX=lerp(lX,P.fl[0],fol);lZ=lerp(lZ,P.fl[1],fol);}yaw-=.22*fol;ln+=.07*jab;ext=fol;}
    o.b.rotation.y=lerp(o.b.rotation.y,yaw,w);o.b.rotation.x+=ln*w;
    // point arm: aim direction in o.g space -> body space (undo the body yaw), straight elbow
    _nkPq.setFromEuler(_nkPe.set(-Math.PI/2-pt-.06*jab,0,0));_nkPq2.setFromAxisAngle(_nkPy,-o.b.rotation.y+.05*jab);
    _nkPq.premultiply(_nkPq2);o.armR.quaternion.slerp(_nkPq,w);
    o.armL.rotation.x=lerp(o.armL.rotation.x,lX,w);o.armL.rotation.z=lerp(o.armL.rotation.z,lZ,w);
    o.natFaL=Math.max(o.natFaL||0,(.45*c*(1-ext))*w);   // left elbow folds as it pulls to the chest
    o.b.updateWorldMatrix(true,true);
    if(o.fileModel&&typeof readyHeadPose==='function')readyHeadPose(o,w,o.isMe,null);}   // head on the target
  // energy vines from the left hand to the nock while pulling (CA / Verdant strong, BA faint)
  nkVines(o,B,V,w,k,ts);
  // --- string: nock sits on the bow's own aim line (local y 0), pulled straight back; tiny quick shiver on release only ---
  const S=B.str.geometry.attributes.position,mx=NB_NOCK[0][0]-NKP.pull*V.k*w;
  const wob=sinceShot<.12?Math.sin(sinceShot*120)*.025*(1-sinceShot/.12):0;
  const hum=V.k>.85&&w>.5?(Math.random()-.5)*.016*(V.k-.85)/.15:0;   // string hums near full draw
  S.setXYZ(1,mx+wob,hum,0);S.needsUpdate=true;
  nkStringLook(B,V,mx+wob,hum,w,full,ts);
  // --- arrow on the string: nock -> grip = the aim line ---
  const showArrow=w>.3&&V.k>.18;
  if(!V.arrow){V.arrow=nkArrowModel(1.0,'#9dffb0',true);o.g.add(V.arrow);}
  V.arrow.visible=showArrow;
  if(showArrow){const AS=1.4+1.2*V.k*(draw>0||vd?1:.3);B.g.updateMatrixWorld(true);_nkV1.set(mx,0,0);B.g.localToWorld(_nkV1);o.g.worldToLocal(_nkV1);
    _nkV2.set(.09,0,0);B.g.localToWorld(_nkV2);o.g.worldToLocal(_nkV2);_nkV2.sub(_nkV1);const L=Math.max(.6,_nkV2.length()+.35+.25*full);_nkV2.normalize();
    V.arrow.position.copy(_nkV1);V.arrow.quaternion.setFromUnitVectors(_nkV3.set(0,0,1),_nkV2);nkArrowFit(V.arrow,L,AS);
    const hm=V.arrow.userData.head;hm.material.color.copy(hdr(full>.5?'#fff6c0':'#bfffc8',1.6+2*full));V.arrow.userData.glow.material.opacity=.45+.2*full;V.arrow.userData.glow.scale.setScalar(.25+.5*V.k+.05*Math.sin(ts*30));}
  // full draw = light at the arrow tip only (user 2026-12-07: pulsing ring removed, it covered the crosshair)
  if(showArrow&&full>.5){const P=nkArrowTip(B,V);LREQ.push({abs:1,x:P.x,y:P.y,z:P.z,col:'#b6ff8a',int:2.2,dist:6});}
  nkArrowWind(V,showArrow&&(draw>0||vd)&&full<.5,full,ts,dt);   // charge: wind waves wrap the arrow; at full they fade out (user 2026-12-07: no wave at full, crosshair must stay clear)
  // --- aura (draw charge / Verdant / Thornrush) ---
  const aura=Math.max(V.k*w,V.vdK,.7*auK*auK);   // Thornrush self-charge shows as the bow's glow building up
  B.hull.scale.setScalar(1+.05*aura+.04*V.trK);B.mats[2].opacity=.28+.45*aura+.2*V.trK+.06*Math.sin(ts*14)*aura;
  B.body.material.color.copy(hdr(V.trK>.5?'#5fd01c':'#18a848',1.1+.7*aura));
  B.rim.material.color.copy(V.trK>.5?hdr('#fff07a',2.8+1.5*aura+2.5*(V.pulse||0)+.8*full):hdr('#9dffb6',2.8+2.2*aura+2.5*(V.pulse||0)+.8*full));   // flare on each shot
  B.mats[3].color.copy(hdr(full>.5?'#fff2c0':'#e8ffec',1.7+1.5*aura));
  B.orbN=Math.round(18+12*aura+16*V.trK);B.orbSp=1+1.4*aura+.6*V.trK;
  nkThornForm(B,V.trK,dt,ts);
  // energy streaming into the arrow while drawing + gold sparks at full
  if(showArrow&&Math.random()<dt*(10+30*aura)){const P=nkArrowTip(B,V);const a=Math.random()*6.283,r=.35+.4*Math.random();
    nkLeaf({p:_nkV3.copy(P).add(_nkV2.set(Math.cos(a)*r,(Math.random()-.3)*.5,Math.sin(a)*r)),v:_nkV1.copy(P).sub(_nkV3).multiplyScalar(2.4),life:.4,s:.35+.3*aura,c:full>.5?'gold':'neon',g:0,dr:0,spin:14});}
  if(V.vdK>.3&&Math.random()<dt*14){B.g.updateMatrixWorld(true);const i=(Math.random()*NB_POLY.length/2|0)*2;_nkV3.set(NB_POLY[i],NB_POLY[i+1],0);B.g.localToWorld(_nkV3);
    nkLeaf({p:_nkV3,v:_nkV1.set((Math.random()-.5)*.6,.8+.6*Math.random(),(Math.random()-.5)*.6),life:.7,s:.55,c:Math.random()<.4?'gold':'lime',g:-.4,dr:1,spin:8});}
  nkCastPose(o);
  // pose while conjuring / launching the tree
  if(tl)nkTreePose(o,p,dt);}
// string look (user 2026-12-07: string should feel better when charging): two glowing strands tip -> nock instead of a 1 px line,
//  thicker and brighter as the draw builds, green -> gold at full, glowing nock bead; thin line hidden
const _nkSY=new THREE.Vector3(0,1,0),_nkSA=new THREE.Vector3(),_nkSB=new THREE.Vector3(),_nkSC=new THREE.Color(),_nkSG=new THREE.Color('#b6ffc8'),_nkSO=new THREE.Color('#ffe9a0');
function nkStringLook(B,V,mx,tr,w,full,ts){
  if(!B.sx){const geo=new THREE.CylinderGeometry(1,1,1,6,1,true),mat=new THREE.MeshBasicMaterial({color:hdr('#d8ffe0',1.8),toneMapped:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
    const a=new THREE.Mesh(geo,mat),b=new THREE.Mesh(geo,mat),bead=nkGlow('#d8ffb0',.1,0);[a,b,bead].forEach(m=>{m.frustumCulled=false;B.g.add(m);});B.sx={a,b,bead,mat};B.str.visible=false;}
  const X=B.sx,k=clamp(V.k*w,0,1),r=.006+.012*k+.008*full;
  for(const [m,tip] of [[X.a,NB_NOCK[0]],[X.b,NB_NOCK[1]]]){_nkSA.set(tip[0],tip[1],0);_nkSB.set(mx,tr,0);const L=_nkSA.distanceTo(_nkSB);
    m.position.copy(_nkSA).add(_nkSB).multiplyScalar(.5);m.quaternion.setFromUnitVectors(_nkSY,_nkSB.sub(_nkSA).normalize());m.scale.set(r,L,r);}
  _nkSC.copy(_nkSG).lerp(_nkSO,full);X.mat.color.copy(_nkSC).multiplyScalar(1.5+2.2*k+1.5*full+.4*k*Math.sin(ts*26));X.mat.opacity=.75+.25*k;
  X.bead.position.set(mx,tr,0);X.bead.scale.setScalar(.06+.22*k+.18*full+.03*Math.sin(ts*20));X.bead.material.opacity=Math.min(1,k*1.4);X.bead.material.color.copy(_nkSC).multiplyScalar(1.6+k);}
// short full-body cast poses: keys [t, armR x, armR z, armL x, armL z, twist, lean, crouch, legs]
const NK_CP={
  tr:{T:.62,k:[[0,0,0,0,0,0,0,0,0],[.14,-.5,.15,-.35,.25,.25,-.12,-.14,.5],[.3,-2.95,-.15,-2.5,.3,-.1,-.14,.06,0],[.4,-3.15,-.2,-2.7,.35,-.14,-.18,.09,0],[.5,-2.9,-.15,-2.4,.3,-.1,-.12,.04,0],[.62,0,0,0,0,0,0,0,0]]},
  lv:{T:.58,k:[[0,0,0,0,0,0,0,0,0],[.12,-1.15,.75,-1.15,-.75,0,.28,-.26,.8],[.3,-1.2,.8,-1.2,-.8,0,.3,-.28,.8],[.42,-.7,-.7,-.7,.7,0,-.05,.04,0],[.58,0,0,0,0,0,0,0,0]]},
  vd:{T:.42,k:[[0,0,0,0,0,0,0,0,0],[.12,-1.2,-.1,-2.6,.2,.15,-.05,-.04,.3],[.26,-1.55,-.08,-1.1,-.9,-.35,.08,-.06,.3],[.42,0,0,0,0,0,0,0,0]]}};
function nkCastPose(o){const C=o.nkCast;if(!C)return;const D=NK_CP[C.k],t=performance.now()/1000-C.t0;if(!D||t>D.T){o.nkCast=null;return;}
  let a=D.k[0],b=D.k[D.k.length-1];for(let i=0;i<D.k.length-1;i++)if(t>=D.k[i][0]&&t<=D.k[i+1][0]){a=D.k[i];b=D.k[i+1];break;}
  const e=nkSm((t-a[0])/Math.max(1e-3,b[0]-a[0])),v=j=>lerp(a[j],b[j],e);
  const q=.4;o.armR.rotation.x+=v(1)*q;o.armR.rotation.z+=v(2)*q;o.armL.rotation.x+=v(3)*q;o.armL.rotation.z+=v(4)*q;o.b.rotation.y+=v(5)*q;o.b.rotation.x+=v(6)*q;o.b.position.y+=v(7)*q;   // toned down (user: small casts)
  const lg=v(8)*q;if(lg>0&&o.legs){o.legs[0].rotation.x-=.5*lg;o.legs[1].rotation.x+=.35*lg;}o.b.updateWorldMatrix(true,true);}
function nkCastStart(id,k){const o=PM3.get(id);if(o)o.nkCast={k,t0:performance.now()/1000};}
function nkArrowTip(B,V){V.arrow.updateMatrixWorld(true);return V.arrow.userData.glow.getWorldPosition(new THREE.Vector3());}
// stretch the shaft only; head, fins, glow keep their shape at the tip/tail
function nkArrowFit(a,L,t){const u=a.userData,l0=u.len||1;a.scale.setScalar(1);u.shaft.scale.set(t,L/l0,t);u.shaft.position.z=L/2;u.head.scale.setScalar(t);u.head.position.z=L+.06*t;u.glow.position.z=L+.04*t;u.fins.forEach(f=>f.scale.setScalar(.55*t));}
function nkFullFlash(o,B,tr){B.g.updateMatrixWorld(true);const P=_nkV1.set(.05,0,0).applyMatrix4(B.g.matrixWorld).clone();
  for(let i=0;i<8;i++){const a=i/8*6.283;nkLeaf({p:P,v:_nkV2.set(Math.cos(a)*1.6,Math.sin(a)*1.6,(Math.random()-.5)*1.2),life:.35,s:.35,c:i%3?'neon':'gold',g:0,dr:4,spin:12});}
  if(o.isMe||Math.hypot(o.g.position.x-cam.position.x,o.g.position.z-cam.position.z)<25)snd('buff',{x:0,y:0,vol:.25});}
// Thornrush form: thorns + leaves along the limbs (built once per bow, grown by k)
function nkThornForm(B,k,dt,ts){
  if(!B.thorns){if(k<.01)return;const g=new THREE.Group();B.g.add(g);B.thorns=g;const P=NB_POLY,n=P.length/2,cone=new THREE.ConeGeometry(.03,.17,5);cone.translate(0,.085,0);
    const mT=nkAddMat('#d8ff6a',1.8),mL=nkTex().M.lime;g.userData.parts=[];
    for(let i=2;i<n-2;i+=Math.max(1,Math.round(n/26))){const x=P[i*2],y=P[i*2+1];if(x<.0)continue;   // outer (front) edge only
      const dx=P[i*2+2]-P[i*2-2],dy=P[i*2+3]-P[i*2-1],L=Math.hypot(dx,dy)||1,nx=dy/L,ny=-dx/L,sg=nx*x+ny*y>0?1:-1;
      const t=new THREE.Mesh(cone,mT);t.position.set(x,y,0);t.rotation.z=Math.atan2(ny*sg,nx*sg)-Math.PI/2;g.add(t);g.userData.parts.push(t);
      if(i%3===0){const l=new THREE.Mesh(nkTex().geo,mL);l.position.set(x+nx*sg*.03,y+ny*sg*.03,.02);l.rotation.set(.3,0,Math.atan2(ny*sg,nx*sg)-Math.PI/2+.5);l.scale.setScalar(1);g.add(l);g.userData.parts.push(l);}}
    g.traverse(q=>q.frustumCulled=false);}
  const g=B.thorns;g.visible=k>.01;if(!g.visible)return;
  g.userData.parts.forEach((q,i)=>{const s=nkBack(k*1.15-i*.01);q.scale.setScalar(Math.max(.001,s));});
  // green-gold flames licking up the limbs
  if(Math.random()<dt*55*k){B.g.updateMatrixWorld(true);const P=NB_POLY,i=(Math.random()*P.length/2|0)*2;_nkV3.set(P[i],P[i+1],0);B.g.localToWorld(_nkV3);
    const q=simOf(_nkV3);PARTS.push({x:q.x,y:q.y,h:q.h-GY(q.x,q.y),vx:(Math.random()-.5)*14,vy:(Math.random()-.5)*14,vh:1.6+Math.random()*1.4,life:.42,max:.42,col:Math.random()<.5?'#c8ff5a':'#ffd86a',size:2.2+Math.random()*1.6,g:-1.2,grow:-.6});}}
// =====================================================================
//  Arrows
// =====================================================================
function nkArrowModel(len,col,onBow){const g=new THREE.Group();
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,len,6),new THREE.MeshBasicMaterial({color:hdr(col,1.5),toneMapped:false}));shaft.rotation.x=Math.PI/2;shaft.position.z=len/2;g.add(shaft);
  const head=new THREE.Mesh(new THREE.ConeGeometry(.045,.16,6),new THREE.MeshBasicMaterial({color:hdr('#e8ffe8',2),toneMapped:false}));head.rotation.x=Math.PI/2;head.position.z=len+.06;g.add(head);
  const T=nkTex(),fins=[];for(const s of [-1,1]){const f=new THREE.Mesh(T.geo,T.M.neon);f.scale.set(.55,.55,.55);f.position.set(s*.03,0,.08);f.rotation.set(Math.PI/2,0,s*.9);g.add(f);fins.push(f);}
  const glow=nkGlow('#b6ffbf',.2,.6);glow.position.z=len+.04;g.add(glow);
  g.userData={head,glow,shaft,fins,len};g.traverse(q=>q.frustumCulled=false);return g;}
// Charged-arrow sheath (user 2026-12-14): leaf-wind cocoon flying with stage 1-3 draw arrows; its widest ring = the body hit radius (pr.hw, snapshot j.hw).
//   Built at radius 1 m and scaled by j.hw/20 • head at +z (o.g looks along the flight) • strokes = 4 brush blades in a slow twist, shell = soft fresnel rim, crown = leaf blades on the widest ring
const NKSH={Z0:-4.6,Z1:.1,SM:.72,spin:7,grow:.06,M:null};
function nkShRp(s){const SM=NKSH.SM;return s>SM?Math.pow(Math.max(0,1-(s-SM)/(1-SM)),.55):Math.pow(s/SM,.7);}
function nkShPt(s,a,out){const r=nkShRp(s);return out.set(r*Math.cos(a),r*Math.sin(a),NKSH.Z0+s*(NKSH.Z1-NKSH.Z0));}
function nkShMats(){if(NKSH.M)return NKSH.M;
  const VS=`varying vec2 vU;varying vec3 vN;varying vec3 vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
  const NZ=`float nkh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nkn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nkh(i),nkh(i+vec2(1,0)),f.x),mix(nkh(i+vec2(0,1)),nkh(i+vec2(1,1)),f.x),f.y);}`;
  const uT={value:0};
  const stroke=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT},vertexShader:VS,
    fragmentShader:NZ+`uniform float uT;varying vec2 vU;void main(){float s=vU.x,v=vU.y;
     float n=nkn(vec2(s*10.-uT*9.,v*3.));float edge=smoothstep(0.,.18+.25*n,v)*smoothstep(1.,.6-.2*n,v);
     float ends=smoothstep(0.,.55,s)*smoothstep(1.,.9,s);float streak=smoothstep(.25,.75,nkn(vec2(s*6.-uT*14.,v*9.)))*.6+.4*smoothstep(0.,.6,s);
     vec3 c=mix(vec3(.01,.2,.06),vec3(.16,.7,.14),smoothstep(.15,.8,v));c=mix(c,vec3(.7,1.,.45),smoothstep(.86,1.,v)*.9);
     float a=min(1.,edge*ends*streak*1.25);if(a<.02)discard;gl_FragColor=vec4(c,a);}`});
  const shell=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT},vertexShader:VS,
    fragmentShader:NZ+`uniform float uT;varying vec2 vU;varying vec3 vN;varying vec3 vV;void main(){float f=1.-abs(dot(normalize(vN),normalize(vV)));
     float ends=smoothstep(.15,.75,vU.y)*smoothstep(1.,.9,vU.y);float w=smoothstep(.3,.8,nkn(vec2(vU.x*18.,vU.y*4.-uT*8.)));
     gl_FragColor=vec4(vec3(.35,1.,.45)*pow(f,2.6)*ends*w*.45,1.);}`});
  const basic=(c,o,tm)=>new THREE.MeshBasicMaterial({color:new THREE.Color(...c),side:THREE.DoubleSide,transparent:true,opacity:o,depthWrite:false,toneMapped:tm});
  const crown=[basic([.03,.36,.1],.95,true),basic([.55,1.25,.4],.85,false)],leaf=[basic([.35,1.2,.3],1,false),basic([1.3,1.15,.45],1,false)];
  // geometry (radius 1): 4 twisting blades, lathe shell, crown blade, small leaf
  const v0=new THREE.Vector3(),v1=new THREE.Vector3(),blades=[];
  for(let k=0;k<4;k++){const N=60,P=[],U=[],I=[];for(let i=0;i<=N;i++){const s=i/N,tp=Math.sin(Math.PI*s),a=k*1.571+s*1.5*Math.PI;
      nkShPt(s,a,v0);nkShPt(Math.max(0,s-.13*tp),a+.85*tp,v1);const ox=(v0.x+v1.x)/2,oy=(v0.y+v1.y)/2,ol=Math.hypot(ox,oy)||1;
      for(const [e,v] of [[v1,0],[v0,1]]){P.push(e.x+ox/ol*.04,e.y+oy/ol*.04,e.z);U.push(s,v);}}
    for(let i=0;i<N;i++){const q=i*2;I.push(q,q+2,q+1,q+1,q+2,q+3);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();blades.push(g);}
  const pts=[];for(let i=0;i<=40;i++){const s=i/40;pts.push(new THREE.Vector2(Math.max(.001,nkShRp(s)),NKSH.Z0+s*(NKSH.Z1-NKSH.Z0)));}
  const shellG=new THREE.LatheGeometry(pts,40);shellG.rotateX(Math.PI/2);
  const bS=new THREE.Shape();bS.moveTo(0,0);bS.quadraticCurveTo(.16,.35,0,1);bS.quadraticCurveTo(-.16,.35,0,0);const crownG=new THREE.ShapeGeometry(bS,8);
  const lS=new THREE.Shape();lS.moveTo(0,-.12);lS.quadraticCurveTo(.07,0,0,.12);lS.quadraticCurveTo(-.07,0,0,-.12);const leafG=new THREE.ShapeGeometry(lS,6);
  for(const m of [stroke,shell,...crown,...leaf])m.userData.keep=true;
  for(const g of [...blades,shellG,crownG,leafG])g.userData.keep=true;
  return NKSH.M={uT,stroke,shell,crown,leaf,blades,shellG,crownG,leafG};}
function nkSheathMake(){const M=nkShMats(),g=new THREE.Group(),spin=new THREE.Group();g.add(spin);
  for(const b of M.blades){const m=new THREE.Mesh(b,M.stroke);m.renderOrder=6;spin.add(m);}
  const sh=new THREE.Mesh(M.shellG,M.shell);sh.renderOrder=5;spin.add(sh);
  const zc=NKSH.Z0+NKSH.SM*(NKSH.Z1-NKSH.Z0),_l=new THREE.Vector3();
  for(let i=0;i<10;i++){const a=i/10*6.283,piv=new THREE.Group(),b=new THREE.Mesh(M.crownG,M.crown[i%2]);piv.position.set(Math.cos(a)*.98,Math.sin(a)*.98,zc+.25);
    piv.lookAt(_l.set(Math.cos(a)*1.25,Math.sin(a)*1.25,zc-1.4));b.rotation.x=Math.PI/2;b.scale.set(1.1,1.25,1.1);b.renderOrder=7;piv.add(b);spin.add(piv);}
  const leaves=[];for(let i=0;i<16;i++){const l=new THREE.Mesh(M.leafG,M.leaf[i%4===0?1:0]);l.userData.ph=i/16;spin.add(l);leaves.push(l);}
  g.userData={spin,leaves,t0:performance.now()/1000};g.traverse(q=>q.frustumCulled=false);return g;}
const _nkShV=new THREE.Vector3();
function nkSheathTick(o,j){const S=o.nkSh;if(!S)return;const t=performance.now()/1000,u=S.userData,age=t-u.t0;NKSH.M.uT.value=t%1000;
  const R=(j.hw||(j.t==='nkca'?20:14))/20;S.scale.setScalar(R*(.35+.65*Math.min(1,age/NKSH.grow)));
  u.spin.rotation.z=t*NKSH.spin;
  for(const l of u.leaves){const s=(l.userData.ph+t*1.6)%1,a=l.userData.ph*18.85+s*1.5*Math.PI;nkShPt(s,a,_nkShV).multiplyScalar(1.02);l.position.copy(_nkShV);l.rotation.set(a*2,s*9,a);l.scale.setScalar(.6+Math.sin(Math.PI*s)*.9);}}
preloadReg('nature',()=>nkSheathMake());   // compile the sheath shaders at entry, not on the first draw shot
// makeProj hook (js/35): arrow types
function nkArrowMesh(o,t){const big=t==='nkca',mid=t==='nkcp',L=big?1.5:mid?1.2:.95;
  const a=nkArrowModel(L,big?'#d8ffb0':'#8dff9e');a.position.z=-L*.5;a.scale.setScalar(big?2.3:mid?1.6:1.45);o.g.add(a);o.nkA=a;o.fileModel=a;
  if(big){o.nkSp=[];for(let i=0;i<3;i++){const l=new THREE.Mesh(nkTex().geo,nkTex().M.gold);l.frustumCulled=false;o.g.add(l);o.nkSp.push(l);}
    const g=nkGlow('#fff2b0',1.4,.85);g.position.z=L*.5;o.g.add(g);o.nkG=g;}
  if(big||mid){const sc=big?2.3:1.6;o.nkSh=nkSheathMake();o.nkSh.position.z=-L*.5+(L+.06)*sc;o.g.add(o.nkSh);}}   // sheath head at the arrow head
// syncProj hook: per-frame look of arrows
function nkArrowTick(o,j,x,y,H){o.core.visible=o.inner.visible=o.tail.visible=false;nkSheathTick(o,j);o.halo.visible=true;o.halo.scale.setScalar(j.t==='nkca'?1.6:j.t==='nkcp'?.7:.45);o.lp=[x,y,H];
  if(o.nkSp){const t=performance.now()/1000;o.nkSp.forEach((l,i)=>{const a=t*24+i*2.09;l.position.set(Math.cos(a)*.32,Math.sin(a)*.32,-.6+((t*3+i*.33)%1)*-1.2);l.rotation.set(a,a*.5,0);});
    if(Math.random()<.6)PARTS.push({x:x+rnd(-4,4),y:y+rnd(-4,4),h:H+rnd(-.12,.12),vx:-j.vx*.03+rnd(-20,20),vy:-j.vy*.03+rnd(-20,20),vh:rnd(-.3,.5),life:.35,max:.35,col:Math.random()<.5?'#fff2b0':'#9dff8a',size:1.6,g:.4});}}
function nkImpact(x,y,t,onTarget,H){const big=t==='nkca',mid=t==='nkcp',P=nkW(x,y,H),near=nkNear({x,y});
  burst(x,y,big?'#d8ffb0':'#8dff9e',big?40:mid?18:14,big?520:mid?320:220,.32,big?2.8:1.8,{h:H,g:5});
  burst(x,y,'#fff2b0',big?14:4,big?380:200,.2,1.4,{h:H,g:2});
  FX.flashSprite(x,y,H,big?'#5dff7a':'#9dffb0',big?.45:.3,big?3.6:mid?1.8:1.5,big?.2:.1,1.2);
  if(big){FX.flashSprite(x,y,H,'#fff2b0',.12,1.4,.08,1.6);nkRingWave(_nkV1.copy(P).add(_nkV2.set(0,-.08,0)),2.6,.3,'#7dff8a',.85);setTimeout(()=>nkRingWave(P.clone(),3.6,.4,'#3dff6a',.5),50);}
  else nkRingWave(_nkV1.copy(P).add(_nkV2.set(0,-.08,0)),mid?1.5:.8,.2,'#9dff8a',.7);
  for(let i=0;i<(big?26:mid?10:5);i++){const a=Math.random()*6.283,sp=big?3+Math.random()*5:1.5+Math.random()*2.5;nkLeaf({p:P,v:_nkV1.set(Math.cos(a)*sp,1+Math.random()*(big?5:2.5),Math.sin(a)*sp),life:.6+Math.random()*.5,s:big?.8:.5,c:i%5===0?'gold':Math.random()<.5?'neon':'green',g:-4,dr:2,spin:12});}
  if(big)SHAPES_Q.push({k:'ringv',x,y,h:H,col:'#5dff7a',s1:1.8,life:.3});
  if(onTarget){snd('hit',{x,y,vol:big?1:.7});if(big)snd('impact',{x,y,vol:.6});}
  if(onTarget&&nearMe(x,y,40)){if(big){shake(.22);hitStop(.06);}else if(mid)shake(.08);}}   // Impact Standard (P1-1): only the one hit, not everyone near
// arrow sticking in the floor / a wall for a moment
function nkLand(ev){const big=ev.f===2,P=nkW(ev.x,ev.y,ev.h),a=nkArrowModel(big?1.4:.9,'#8dff9e');a.position.copy(P);
  _nkV1.set(ev.vx||1,(ev.vh||-3)*20,ev.vy||0).normalize();a.lookAt(_nkV2.copy(P).add(_nkV1));a.translateZ(-(big?1.0:.65));scene.add(a);
  burst(ev.x,ev.y,'#6b5a3a',big?8:4,90,.4,1.6,{h:ev.h,g:6,smoke:false});
  nkFx(1.4,k=>{a.scale.setScalar(k>.75?1-(k-.75)/.25:1);},()=>nkDispose(a));}
// =====================================================================
//  Marks — the user's emblem (2026-12-07): left 3 pieces = stack 1, middle (arch + 2 spikes) = stack 2, right 3 pieces = stack 3
// =====================================================================
const NK_MARK_W=1170,NK_MARK_H=990;
function nkMarkPaths(){const L=[],M=[],R=[],P=(f)=>{const p=new Path2D();f(p);return p;};
  const left=[p=>{p.moveTo(222,320);p.quadraticCurveTo(320,322,376,352);p.lineTo(348,478);p.quadraticCurveTo(310,370,222,320);},   // upper claw
    p=>{p.moveTo(0,600);p.quadraticCurveTo(170,580,332,505);p.lineTo(300,556);p.quadraticCurveTo(400,560,472,598);p.quadraticCurveTo(300,600,160,640);p.quadraticCurveTo(60,650,0,600);},   // long low wing
    p=>{p.moveTo(436,624);p.quadraticCurveTo(500,628,548,656);p.quadraticCurveTo(450,680,392,848);p.quadraticCurveTo(360,700,436,624);}];   // bottom curl
  const mid=[p=>{p.moveTo(540,0);p.quadraticCurveTo(420,260,374,532);p.quadraticCurveTo(480,560,562,628);p.quadraticCurveTo(500,560,436,512);p.quadraticCurveTo(470,230,540,0);},
    p=>{p.moveTo(585,265);p.quadraticCurveTo(600,440,646,488);p.quadraticCurveTo(605,510,585,562);p.quadraticCurveTo(565,510,523,488);p.quadraticCurveTo(570,440,585,265);},
    p=>{p.moveTo(585,664);p.quadraticCurveTo(598,770,638,794);p.quadraticCurveTo(600,815,585,990);p.quadraticCurveTo(570,815,530,794);p.quadraticCurveTo(572,770,585,664);}];
  for(const f of left){L.push(P(f));R.push(P(q=>{const m=new DOMMatrix([-1,0,0,1,1170,0]);q.addPath(P(f),m);}));}
  for(const f of mid)M.push(P(f));M.push(P(q=>q.addPath(P(mid[0]),new DOMMatrix([-1,0,0,1,1170,0]))));
  return [L,M,R];}
function nkMarkTex(){if(NKV.mt)return NKV.mt;const parts=nkMarkPaths(),S=256/NK_MARK_W;
  NKV.mt=parts.map(ps=>{const c=document.createElement('canvas');c.width=256;c.height=Math.round(NK_MARK_H*S)+8;const x=c.getContext('2d');x.translate(0,4);x.scale(S,S);
    x.shadowColor='rgba(255,255,255,.9)';x.shadowBlur=24;x.fillStyle='#ffffff';for(const p of ps)x.fill(p);x.shadowBlur=0;for(const p of ps)x.fill(p);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;});return NKV.mt;}
function nkMarkSprites(){const g=new THREE.Group(),T=nkMarkTex(),sp=T.map(t=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:hdr('#1d5a24',1),transparent:true,depthWrite:false,depthTest:false,opacity:.35}));s.scale.set(1.05,1.05*NK_MARK_H/NK_MARK_W,1);s.renderOrder=20;g.add(s);return s;});
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:T[1],color:hdr('#7dff8e',2.2),transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,opacity:0}));glow.scale.copy(sp[0].scale).multiplyScalar(1.12);glow.renderOrder=21;g.add(glow);
  g.traverse(q=>q.frustumCulled=false);return {g,sp,glow};}
// =====================================================================
//  Marks
// =====================================================================
function nkTargetPos(tid,te,v){const o=te?(typeof EM3!=='undefined'&&EM3.get(tid)):PM3.get(tid);if(!o||!o.g)return null;return v.copy(o.g.position);}
function nkMarkSet(ev){const key=(ev.te?'e':'p')+ev.tid;let M=NKV.marks.get(key);
  if(!M){const E=nkMarkSprites(),g=E.g,pips=E.sp;g.userData.glow=E.glow;
    const ring=new THREE.Mesh(new THREE.RingGeometry(.5,.62,40),nkAddMat('#7dff8e',1.6,.55));ring.rotation.x=-Math.PI/2;ring.frustumCulled=false;scene.add(ring);
    g.traverse(q=>q.frustumCulled=false);scene.add(g);M={g,pips,ring,n:0,until:0,tid:ev.tid,te:ev.te,pop:0,last:new THREE.Vector3(),seen:0};NKV.marks.set(key,M);}
  M.n=ev.n;M.until=NKV.t+(ev.T||8);M.pop=1;
  const P=nkTargetPos(ev.tid,ev.te,_nkV1)||nkW(ev.x,ev.y,ev.h-1.2,_nkV1);
  for(let i=0;i<8;i++){const a=i/8*6.283;nkLeaf({p:_nkV2.copy(P).add(_nkV3.set(Math.cos(a)*.9,2.7,Math.sin(a)*.9)),v:_nkV3.set(-Math.cos(a)*2,.4,-Math.sin(a)*2),life:.35,s:.5,c:'neon',g:0,dr:2});}}
function nkMarksTick(dt){for(const [key,M] of NKV.marks){
  const P=nkTargetPos(M.tid,M.te,_nkV1);if(P){M.last.copy(P);M.seen=1;}
  if(NKV.t>M.until||!M.seen){if(M.fade===undefined)M.fade=.25;M.fade-=dt;if(M.fade<=0){nkDispose(M.g);nkDispose(M.ring);NKV.marks.delete(key);continue;}}
  M.pop=Math.max(0,M.pop-dt*3);const t=NKV.t,base=M.last;
  const fd=M.fade!==undefined?Math.max(0,M.fade/.25):1;
  M.g.position.set(base.x,base.y+2.85+.05*Math.sin(t*3),base.z);M.g.scale.setScalar((1+.25*M.pop)*fd);
  M.pips.forEach((l,i)=>{const on=i<M.n,fresh=i===M.n-1;l.material.color.copy(on?hdr(fresh?'#d8ffb0':'#7dff8e',1.6+1.6*M.pop*(fresh?1:0)):hdr('#1d5a24',1));l.material.opacity=(on?1:.35)*fd;l.material.blending=on?THREE.AdditiveBlending:THREE.NormalBlending;});
  const gl=M.g.userData.glow;gl.material.map=nkMarkTex()[Math.max(0,M.n-1)];gl.material.opacity=(.35+.25*Math.sin(t*7))*fd*(M.n?1:0);
  M.ring.position.set(base.x,base.y+.06,base.z);M.ring.scale.setScalar(1+.12*Math.sin(t*6)+.4*M.pop);M.ring.material.opacity=(.25+.2*M.n)*(M.fade!==undefined?Math.max(0,M.fade/.25):1);}}
function nkMarkBurst(ev){const key=(ev.te?'e':'p')+ev.tid,M=NKV.marks.get(key);if(M){nkDispose(M.g);nkDispose(M.ring);NKV.marks.delete(key);}
  const P=nkTargetPos(ev.tid,ev.te,new THREE.Vector3())||nkW(ev.x,ev.y,ev.h-1.2);
  const near=nkNear(ev);
  FX.flashSprite(ev.x,ev.y,ev.h,'#2fff6a',.4,3.4,.2,.9);FX.flashSprite(ev.x,ev.y,ev.h,'#fff2b0',.1,1.2,.08,1.4);
  burst(ev.x,ev.y,'#8dff9e',40,420,.5,2.4,{h:ev.h,vh:[-1,7],g:6});burst(ev.x,ev.y,'#ffe38a',12,300,.35,1.6,{h:ev.h,g:3});
  nkRingWave(_nkV3.copy(P),3.2,.4,'#7dff8e',.8);setTimeout(()=>nkRingWave(P.clone(),4.4,.5,'#3dff6a',.45),70);
  SHAPES_Q.push({k:'ringv',x:ev.x,y:ev.y,h:ev.h,col:'#5dff7a',s1:1.6,life:.3});
  {const R=2.4,dome=new THREE.Mesh(new THREE.SphereGeometry(1,28,10,0,6.283,0,Math.PI/2),nkAddMat('#2fd04a',1.2,.25));dome.position.copy(P);dome.frustumCulled=false;scene.add(dome);   // small shock dome
    nkFx(.35,k=>{const e=nkOut(k);dome.scale.set(R*e+.05,R*.8*e+.05,R*e+.05);dome.material.opacity=.25*(1-k);},()=>nkDispose(dome));
    const crack=new THREE.Mesh(nkG('plane1',()=>new THREE.PlaneGeometry(1,1)),new THREE.MeshBasicMaterial({map:nkCrackTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,color:hdr('#7dff6a',1.5)}));
    crack.rotation.x=-Math.PI/2;crack.rotation.z=Math.random()*6.283;crack.position.copy(P).add(_nkV1.set(0,.05,0));crack.frustumCulled=false;scene.add(crack);
    nkFx(1.4,k=>{crack.scale.setScalar(R*1.6*nkOut(Math.min(1,k*7))+.01);crack.material.opacity=k<.35?1:1-(k-.35)/.65;},()=>nkDispose(crack));}
  {const im=impactMe(ev.id,ev.x,ev.y,20);if(im){shake(.2);hitStop(.05);}}if(near)snd('impact',{...ev,vol:.7});   // Impact Standard: marker owner + the target
  {const E=nkMarkSprites();E.g.position.copy(P).add(_nkV2.set(0,2.85,0));scene.add(E.g);E.sp.forEach(s=>{s.material.color.copy(hdr('#d8ffb0',2.4));s.material.opacity=1;s.material.blending=THREE.AdditiveBlending;});   // full emblem flashes, grows, fades
    nkFx(.45,k=>{E.g.scale.setScalar(1+1.2*nkOut(k));E.sp.forEach(s=>s.material.opacity=1-k);E.glow.material.opacity=0;},()=>nkDispose(E.g));}
  for(let i=0;i<22;i++){const a=Math.random()*6.283,s=2+Math.random()*4;nkLeaf({p:_nkV2.copy(P).add(_nkV3.set(0,1.2,0)),v:_nkV3.set(Math.cos(a)*s,1+Math.random()*4,Math.sin(a)*s),life:.8+Math.random()*.5,s:.8,c:i%4?'neon':'gold',g:-5,dr:1.5});}
  // thorn roots burst up round the target and coil in (root 1 s)
  const g=new THREE.Group();g.position.copy(P);scene.add(g);const spikes=[];
  const cone=new THREE.ConeGeometry(.09,1.6,6);cone.translate(0,.8,0);const mD=new THREE.MeshStandardMaterial({color:'#2c4a18',roughness:.6,emissive:'#1fae3c',emissiveIntensity:.7}),mN=nkAddMat('#8dff9e',1.8,.9);
  for(let i=0;i<7;i++){const a=i/7*6.283+Math.random()*.3,r=.55+Math.random()*.2,s=new THREE.Group();s.position.set(Math.cos(a)*r,0,Math.sin(a)*r);s.rotation.y=-a;
    const m=new THREE.Mesh(cone,mD);m.rotation.z=.55;s.add(m);const e=new THREE.Mesh(cone,mN);e.scale.set(.45,1.02,.45);e.rotation.z=.55;s.add(e);g.add(s);spikes.push({s,d:Math.random()*.06,h:.8+Math.random()*.5});}
  g.traverse(q=>q.frustumCulled=false);
  nkFx(1.35,(k,dt,t)=>{for(const S of spikes){const u=t-S.d,up=u<.12?nkBack(u/.12):u<1.05?1:1-(u-1.05)/.25;S.s.scale.set(1,Math.max(.001,up*S.h),1);S.s.children[0].rotation.z=S.s.children[1].rotation.z=.55+.25*Math.min(1,Math.max(0,u-.1)/.3);}
    mN.opacity=.9*(1-k);},()=>{nkDispose(g);mD.dispose();});
  if(near)snd('break',ev);if(impactMe(ev.id,ev.x,ev.y,20))shake(.12);}
function nkNear(ev){const me=myPos();return !me||Math.hypot(ev.x-me.x,ev.y-me.y)<900;}
// =====================================================================
//  Leafveil (user 2026-12-08): green low-opacity sprint, Naruto-style run (one arm stretched back, the other guards at the chin, torso low),
//  glowing green thread along the path (Yelan-E style). Host js/09-nature-kit.js (immune, no damage, Marks on pass + on end).
// =====================================================================
const NKLV={life:1.1,N:120,col:[['#c8ffd0',1.5,.035,1],['#3dff7a',.8,.1,1],['#12c84a',.4,.3,0]]};   // trail layers: colour, glow, half-width m, sharp texture
const NKTM=new WeakMap(),_nkTc=new THREE.Color();
function nkTintOf(mat){let g=NKTM.get(mat);if(g)return g;
  g=mat.clone();g.transparent=true;g.opacity=.45*(mat.transparent?mat.opacity:1);g.onBeforeCompile=mat.onBeforeCompile;g.customProgramCacheKey=mat.customProgramCacheKey;
  if(g.color)g.color.lerp(_nkTc.set('#46ff7a'),.6);
  if(g.emissive){g.emissive.set('#1fd05a');g.emissiveIntensity=.7;}
  g.userData.keep=true;NKTM.set(mat,g);return g;}
function nkTint(o,on){endFlash(o);   // swap to the cached green clone (restored through the shared SOLIDM of setGhost)
  const one=m=>{if(!m||!m.isMesh||!m.material||Array.isArray(m.material)||m.material.isShaderMaterial)return;
    if(on){if(!SOLIDM.has(m)){SOLIDM.set(m,m.material);m.material=nkTintOf(m.material);}}
    else if(SOLIDM.has(m)){m.material=SOLIDM.get(m);SOLIDM.delete(m);}};
  o.g.traverse(one);if(o.cloth){one(o.cloth.mo);one(o.cloth.mi);}}   // the robe cloth meshes live in the scene (js/49)
function nkLvTex(sharp){const K=sharp?'lts':'ltg';if(NKV[K])return NKV[K];
  const c=document.createElement('canvas');c.width=64;c.height=4;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,64,0);
  const S=sharp?[[0,0],[.3,.5],[.5,1],[.7,.5],[1,0]]:[[0,0],[.2,.1],[.4,.45],[.5,.65],[.6,.45],[.8,.1],[1,0]];
  for(const [u,a] of S)g.addColorStop(u,'rgba(255,255,255,'+a+')');x.fillStyle=g;x.fillRect(0,0,64,4);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return NKV[K]=t;}
// ribbon = 2 strips (flat + upright) so the thread reads from behind and from the side
function nkRibbonMake(L){const N=NKLV.N,V=N*2,geo=new THREE.BufferGeometry(),pos=new Float32Array(V*6),col=new Float32Array(V*6),uv=new Float32Array(V*4),idx=[];
  for(let s=0;s<2;s++){const b=s*V;for(let i=0;i<N-1;i++){const a=b+i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
    for(let i=0;i<N;i++){const a=(b+i*2)*2;uv[a]=0;uv[a+1]=i/(N-1);uv[a+2]=1;uv[a+3]=i/(N-1);}}
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(idx);
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:nkLvTex(L[3]),vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
  m.frustumCulled=false;m.renderOrder=17;scene.add(m);return {m,geo,pos,col,c:hdr(L[0],L[1]),w:L[2]};}
function nkTrailFor(id){let T=NKV.trails.get(id);if(!T){T={id,pts:[],rib:NKLV.col.map(nkRibbonMake),idle:0};NKV.trails.set(id,T);}return T;}
function nkTrailFill(T,t){const N=NKLV.N,n=T.pts.length,P=T.pts;let sx=1,sz=0;if(!n)return;
  for(let i=0;i<N;i++){const j=Math.min(i,n-1),q=P[j],a=P[Math.max(j-1,0)],b=P[Math.min(j+1,n-1)];
    const age=clamp((t-q.t)/NKLV.life,0,1),f=i<n?Math.pow(1-age,1.4):0;
    const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l>1e-4){sx=-dz/l;sz=dx/l;}
    for(let s=0;s<2;s++)for(const R of T.rib){const w=R.w*(.2+.8*f)*(s?1:1.15),e=(s*N*2+i*2)*3,hx=s?0:sx*w,hy=s?w:0,hz=s?0:sz*w;
      R.pos[e]=q.x+hx;R.pos[e+1]=q.y+hy;R.pos[e+2]=q.z+hz;R.pos[e+3]=q.x-hx;R.pos[e+4]=q.y-hy;R.pos[e+5]=q.z-hz;
      const k=f*(.85+.15*Math.sin(t*30+i*.7));for(let u=0;u<2;u++){R.col[e+u*3]=R.c.r*k;R.col[e+u*3+1]=R.c.g*k;R.col[e+u*3+2]=R.c.b*k;}}}
  for(const R of T.rib){R.geo.attributes.position.needsUpdate=true;R.geo.attributes.color.needsUpdate=true;}}
function nkTrailsTick(dt){const t=NKV.t;
  for(const [id,T] of NKV.trails){const o=PM3.get(id),on=!!(o&&o.nkLvOn&&o.g.visible);
    if(on){const ry=o.g.rotation.y,P=o.g.position,x=P.x-Math.sin(ry)*.2,y=P.y+1.0,z=P.z-Math.cos(ry)*.2,L=T.pts[T.pts.length-1];
      if(!L||Math.hypot(x-L.x,y-L.y,z-L.z)>.07)T.pts.push({x,y,z,t});else{L.x=x;L.y=y;L.z=z;}   // head follows the body, older points stay put
      T.idle=0;
      if(Math.random()<dt*34&&T.pts.length>3){const q=T.pts[Math.max(0,T.pts.length-1-(Math.random()*30|0))];   // sparks / leaves shed from the thread
        nkLeaf({p:_nkV1.set(q.x+(Math.random()-.5)*.3,q.y+(Math.random()-.5)*.5,q.z+(Math.random()-.5)*.3),v:_nkV2.set((Math.random()-.5)*.8,.3+Math.random()*.9,(Math.random()-.5)*.8),life:.5+.4*Math.random(),s:.3+.25*Math.random(),c:Math.random()<.5?'neon':'lime',g:0,dr:1.2});}}
    else T.idle+=dt;
    while(T.pts.length&&t-T.pts[0].t>NKLV.life)T.pts.shift();
    nkTrailFill(T,t);
    for(const R of T.rib)R.m.visible=T.pts.length>1;
    if(!on&&!T.pts.length&&T.idle>2){for(const R of T.rib){scene.remove(R.m);R.geo.dispose();R.m.material.dispose();}NKV.trails.delete(id);}}}
function nkVeilView(o,p,viewer){const on=!!(p.nk&&p.nk[3]>0&&p.al&&!p.dn);
  o.nkLvOn=on;
  if(on&&!NKV.trails.has(p.id))nkTrailFor(p.id);
  if(on!==!!o.nkVeil){o.nkVeil=on;if(!o.ghost)nkTint(o,on);}
  else if(on&&o.cloth&&!SOLIDM.has(o.cloth.mo))nkTint(o,true);   // cloth is built after the first frame
  // soft green glow round the body + a small green light
  const gl=o.nkLvG||(o.nkLvG=(()=>{const s=nkGlow('#2fd060',2,0);s.position.y=1;o.g.add(s);return s;})());
  gl.material.opacity+=((on?.22+.06*Math.sin(NKV.t*9):0)-gl.material.opacity)*Math.min(1,(NKV.dtv||.016)*10);gl.visible=gl.material.opacity>.01;
  if(on){const P=o.g.position;LREQ.push({abs:1,x:P.x,y:P.y+1,z:P.z,col:'#58ff8a',int:1.3,dist:5});}}
function nkVeilFx(ev,on){const o=PM3.get(ev.id),P=o?o.g.position.clone():nkW(ev.x,ev.y,ev.h);
  for(let i=0;i<(on?46:34);i++){const a=Math.random()*6.283,r=on?1.6:.5;
    nkLeaf({p:_nkV1.set(P.x+Math.cos(a)*r,P.y+Math.random()*2.2,P.z+Math.sin(a)*r),v:on?_nkV2.set(0,.3,0):_nkV2.set(Math.cos(a)*4,1+Math.random()*2,Math.sin(a)*4),life:on?.9:.8,s:.65,c:i%3?'green':'neon',g:on?0:-3,dr:on?0:1.5,
      swirl:on?{c:P.clone(),w:7,pull:-1.6,up:.4}:null});}
  if(on){burst(ev.x,ev.y,'#7dff8e',12,120,.6,2,{h:ev.h+1,g:-1});nkRingWave(P,2.4,.4,'#7dff8e',.55);}else{FX.flashSprite(ev.x,ev.y,ev.h+1.2,'#9dffb0',.25,2,.12,1.2);nkRingWave(P,2.8,.45,'#9dffb0',.5);}
  if(nkNear(ev))snd(on?'whoosh':'buff',{...ev,vol:.5});}
function nkVeilPass(ev){const P=nkW(ev.x,ev.y,ev.h+.4);   // ran through a foe: Mark flash
  for(let i=0;i<14;i++){const a=Math.random()*6.283;nkLeaf({p:P,v:_nkV2.set(Math.cos(a)*3,1+Math.random()*2.5,Math.sin(a)*3),life:.5,s:.5,c:i%3?'neon':'lime',g:-2,dr:2.2,spin:10});}
  FX.flashSprite(ev.x,ev.y,ev.h+.4,'#9dffb0',.35,2.2,.16,1.4);if(nkNear(ev))snd('whoosh',{...ev,vol:.35});}
// ---- run pose: springs give anticipation (crouch, arm cocked forward), whip + overshoot, then a brake rock-back at the end ----
function nkSpring(S,k,target,w,z,dt){const a=w*w*(target-S[k])-2*z*w*S[k+'v'];S[k+'v']+=a*dt;S[k]+=S[k+'v']*dt;}
const NKRUN={lean:.55,hipH:.8,armB:1.3,armBz:-.6,guardX:-1.2,guardZ:-.3,guardEl:1,stride:1.0,legLean:.62,twist:.16};   // arm angle is body-space: lean + armB ~ 110 deg from hanging = back, a little up
const _nkRq=new THREE.Quaternion(),_nkRe=new THREE.Euler();
function nkRunPose(o,p,v,dt,now){
  const on=!!((p.nk&&p.nk[3]>0||p.so&&p.so[6]>0)&&p.al&&!p.dn&&!p.fl&&!p.st&&!p.ds&&!p.d2);let S=o.nkLv;
  if(!S){if(!on)return;S=o.nkLv={w:0,t:0,off:9,ph:0,f:0,fv:0,a:0,av:0,c:0,cv:0};}
  const d=Math.min(dt,.05);
  if(on){if(S.off>0){S.t=0;S.off=0;}S.t+=d;}else{S.off+=d;}
  const sp=v.sp,amp=clamp(sp/4.5,.15,1),ant=on&&S.t<.15;
  nkSpring(S,'f',on?(ant?-.12:1):(S.off<.14?-.12:0),on?17:15,on?.55:.5,d);   // lean: back a touch, forward + overshoot, brake rock-back
  nkSpring(S,'a',on?(ant?-.3:1):(S.off<.16?-.35:0),on?24:16,on?.42:.5,d);    // arm back: cocked forward, whips back past the mark
  nkSpring(S,'c',on&&ant?1:0,20,.6,d);                                        // crouch
  S.w=on?Math.min(1,S.w+d*9):(S.off<.12?S.w:Math.max(0,S.w-d*3.4));
  if(S.w<.003&&!on){o.nkLv=null;o.nkLvKn=null;return;}
  S.ph+=d*(sp>.8?clamp(sp*1.05,7,17):3);
  const w=S.w,f=S.f,a=S.a,c=S.c,ph=S.ph,R=NKRUN,sn=Math.sin(ph),cs=Math.cos(ph);
  const lean=R.lean*f+.2*c,bx=lerp(o.b.rotation.x,lean+.04*Math.abs(cs)*amp*f,w);
  o.b.rotation.set(bx,lerp(o.b.rotation.y,R.twist*sn*amp*f,w),lerp(o.b.rotation.z,.05*sn*amp*f,w));
  o.b.position.y=lerp(o.b.position.y,-.1*f-.2*c+.05*Math.cos(ph*2)*amp*f,w)+R.hipH*(1-Math.cos(bx))*w;   // pivot the lean round the hips (b origin is at the feet)
  o.b.position.z=-R.hipH*Math.sin(bx)*w;
  // legs: long stride, thighs counter the lean so the feet stay under the hips; back knee kicks up on the recovery
  const lg=o.legs,lc=R.legLean*f;
  lg[0].rotation.x=lerp(lg[0].rotation.x,R.stride*amp*sn*f-lc-.55*c,w);lg[1].rotation.x=lerp(lg[1].rotation.x,-R.stride*amp*sn*f-lc-.55*c,w);
  lg[0].rotation.z=lerp(lg[0].rotation.z,0,w);lg[1].rotation.z=lerp(lg[1].rotation.z,0,w);
  const k0=(.2+1.3*Math.max(0,-cs)*amp)*f+1.1*c,k1=(.2+1.3*Math.max(0,cs)*amp)*f+1.1*c;o.nkLvKn=[k0*w,k1*w];
  // arms: right straight back (with a little flutter), left forearm up guarding the chin
  const rx=R.armB*a+.07*Math.sin(ph*2)*amp*f,rz=R.armBz*a,lx=R.guardX*f+.05*sn*amp*f,lz=R.guardZ*f;
  o.armR.quaternion.slerp(_nkRq.setFromEuler(_nkRe.set(rx,0,rz)),w);
  o.armL.quaternion.slerp(_nkRq.setFromEuler(_nkRe.set(lx,0,lz)),w);
  o.natFaL=Math.max(o.natFaL||0,R.guardEl*f*w);o.natFaR=0;
  o.b.updateWorldMatrix(true,true);}
// =====================================================================
//  Timber Lance: tree model + float + flight + burst
// =====================================================================
let _nkTreeMat=null;const _nkC=new THREE.Color();
// world-space plane cut in the shader (discard), same result as three's clippingPlanes: renderer.compile() ignores clipping state, so the
//  clipped tree / leaf programs could not be warmed by the shader-ready gate (js/51) and linked at the first draw = 0.5–0.7 s freeze on
//  the first Timber Lance of a match (bench 2026-12-08). Same trick as the ragdoll slice (js/48 deathClipMat). The uniform is set from
//  the tree's plane in onBeforeRender (nkCutSet).
function nkPlaneCut(m){const U={value:new THREE.Vector4(0,-1,0,1e6)},ob=m.onBeforeCompile,ck=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);sh.uniforms.uNkCut=U;
    sh.vertexShader='varying vec3 vNkW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\nvNkW=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;\n#else\nvNkW=(modelMatrix*vec4(transformed,1.0)).xyz;\n#endif');
    sh.fragmentShader='varying vec3 vNkW;uniform vec4 uNkCut;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','if(dot(vNkW,uNkCut.xyz)+uNkCut.w<0.0)discard;\n#include <clipping_planes_fragment>');};
  m.customProgramCacheKey=function(){return (ck?ck.call(this):'')+'|nkcut';};m.userData.nkCut=U;return m;}
const nkCutSet=(m,pl)=>{const U=m.userData.nkCut;if(U)U.value.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);};
// Timber Lance tree (user 2026-12-13): the Elf kit's round-leaf tree ("E"), painted as watercolor — was the branchy ult model
//  (looked odd + floating leaf cards). Model: assets/nature/tl_tree.glb (manifest nature_tl_tree, 40 KB, no texture).
//  Watercolor = object-space pigment blotches + fine granulation + darker pooled edges + soft wash light; colours by height.
const NK_WC_TR=['#6a4a32','#8d6a48'],NK_WC_CR=['#4f8f45','#7cbb5c','#b8e08a'];
function nkWcPatch(m){const ob=m.onBeforeCompile;
  m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);
    sh.vertexShader='varying vec3 vWcP;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWcP=transformed;');
    sh.fragmentShader='varying vec3 vWcP;\nfloat wcH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat wcN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(wcH(i),wcH(i+vec3(1,0,0)),f.x),mix(wcH(i+vec3(0,1,0)),wcH(i+vec3(1,1,0)),f.x),f.y),mix(mix(wcH(i+vec3(0,0,1)),wcH(i+vec3(1,0,1)),f.x),mix(wcH(i+vec3(0,1,1)),wcH(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+sh.fragmentShader
      // pigment: big soft blotches + darker wet edges where the wash dried + paper grain
      .replace('#include <color_fragment>','#include <color_fragment>\nfloat wcB=wcN(vWcP*.42)*.65+wcN(vWcP*1.3)*.35;{diffuseColor.rgb*=mix(.74,1.2,wcB);float we=1.-smoothstep(0.,.07,abs(fract(wcB*2.6)-.5));diffuseColor.rgb*=1.-.22*we;diffuseColor.rgb*=mix(.9,1.04,wcN(vWcP*11.));}')
      // wash light: soft 2-tone from the upper left (painted, not lit), mixed over the scene light
      .replace('#include <opaque_fragment>','{vec3 Ld=normalize(vec3(-.45,.75,.5));float t=dot(normal,Ld)+(wcN(vWcP*.9)-.5)*.35;float wash=mix(.58,1.08,smoothstep(-.15,.35,t));vec3 paint=diffuseColor.rgb*wash*1.05;outgoingLight=mix(outgoingLight,paint,.7);\n  float e=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);outgoingLight*=1.-.35*e;outgoingLight=mix(outgoingLight,vec3(1.,.97,.9)*dot(outgoingLight,vec3(.333)),.14);}\n#include <opaque_fragment>');};
  m.customProgramCacheKey=()=>'nkwc2';return m;}
// smooth normals on a flat-faced mesh (weld by position) = soft watercolor washes instead of hard low-poly facets
function nkSmoothN(g){const P=g.getAttribute('position'),acc=new Map(),key=i=>Math.round(P.getX(i)*200)+'_'+Math.round(P.getY(i)*200)+'_'+Math.round(P.getZ(i)*200);
  g.computeVertexNormals();const N=g.getAttribute('normal');
  for(let i=0;i<P.count;i++){const k=key(i);let a=acc.get(k);if(!a)acc.set(k,a=[0,0,0]);a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i);}
  for(let i=0;i<P.count;i++){const a=acc.get(key(i)),l=Math.hypot(a[0],a[1],a[2])||1;N.setXYZ(i,a[0]/l,a[1]/l,a[2]/l);}N.needsUpdate=true;}
function nkTreeMat(){if(_nkTreeMat)return _nkTreeMat;
  const m=nkPlaneCut(nkWcPatch(new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:1,metalness:0})));
  m.userData.keep=true;_nkTreeMat=m;return m;}
let _nkTreeGeo=null;
function nkTreeGeo(){if(_nkTreeGeo)return _nkTreeGeo;const R=MODELS.ready.get(NK_TREE_GLB);if(!R)return null;
  let src=null;R.scene.updateMatrixWorld(true);R.scene.traverse(o=>{if(o.isMesh&&!src)src=o;});if(!src)return null;
  let g=src.geometry.clone().applyMatrix4(src.matrixWorld);if(g.index)g=g.toNonIndexed();g.computeBoundingBox();
  const b=g.boundingBox,H=b.max.y-b.min.y;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);   // base at 0, centred
  const P=g.getAttribute('position'),col=new Float32Array(P.count*3),c=new THREE.Color(),ct=[new THREE.Color(NK_WC_TR[0]),new THREE.Color(NK_WC_TR[1])],cc=NK_WC_CR.map(x=>new THREE.Color(x));
  for(let f=0;f<P.count;f+=3){let y=0;for(let k=0;k<3;k++)y+=P.getY(f+k)/3;const u=y/H;   // per face (flat watercolor washes)
    if(u<.4)c.copy(ct[0]).lerp(ct[1],clamp(u/.4,0,1));else{const v=clamp((u-.4)/.55,0,1);c.copy(cc[0]).lerp(cc[1],Math.min(1,v*1.6));if(v>.6)c.lerp(cc[2],(v-.6)/.4);}
    const j=(Math.random()-.5)*.05;for(let k=0;k<3;k++){col[(f+k)*3]=c.r+j;col[(f+k)*3+1]=c.g+j;col[(f+k)*3+2]=c.b+j;}}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.deleteAttribute('uv');nkSmoothN(g);g.computeBoundingSphere();
  g.userData.keep=true;g.userData.H=H;_nkTreeGeo=g;return g;}
let _nkInk=null;
function nkTreeInk(){if(_nkInk)return _nkInk;const m=new THREE.MeshBasicMaterial({color:'#24331f',side:THREE.BackSide});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*.09;');};   // shell pushed out along the normal, back faces only
  nkPlaneCut(m);const ck=m.customProgramCacheKey;m.customProgramCacheKey=function(){return 'nkink|'+ck.call(this);};m.userData.keep=true;_nkInk=m;return m;}
function nkTreeLoad(){if(!NKV.tlLoad){NKV.tlLoad=1;loadModel(NK_TREE_GLB);}}
function nkTreeMake(){nkTreeLoad();const g=new THREE.Group(),inner=new THREE.Group(),piv=new THREE.Group();g.add(piv);piv.add(inner);piv.position.y=-NK_TREE_H*.45;   // g origin = tree middle
  const geo=nkTreeGeo(),mat=nkTreeMat();
  const plane=new THREE.Plane(new THREE.Vector3(0,-1,0),1e6);let fm=[];
  if(geo){inner.scale.setScalar(NK_TREE_H/geo.userData.H);const m=new THREE.Mesh(geo,mat);m.castShadow=false;m.frustumCulled=false;m.onBeforeRender=()=>{nkCutSet(mat,plane);};inner.add(m);
    const im=nkTreeInk(),o=new THREE.Mesh(geo,im);o.frustumCulled=false;o.onBeforeRender=()=>{nkCutSet(im,plane);};inner.add(o);}   // ink line round the silhouette (watercolor & ink)
  else{inner.scale.setScalar(NK_TREE_H/27);fm=[nkPlaneCut(nkWcPatch(new THREE.MeshStandardMaterial({color:NK_WC_TR[1],roughness:1,flatShading:true}))),nkPlaneCut(nkWcPatch(new THREE.MeshStandardMaterial({color:NK_WC_CR[1],roughness:1,flatShading:true})))];   // model not loaded yet: same look, also grows root -> crown
    const m=new THREE.Mesh(new THREE.CylinderGeometry(.6,1.3,13,8),fm[0]);m.position.y=6.5;inner.add(m);
    const c=new THREE.Mesh(new THREE.IcosahedronGeometry(9,1),fm[1]);c.position.y=18;c.scale.y=.85;inner.add(c);for(const q of [m,c])q.onBeforeRender=(r,sc,ca,gg,mm)=>nkCutSet(mm,plane);}
  const roots=[],glows=[],mR=new THREE.MeshBasicMaterial(),mV=new THREE.MeshBasicMaterial();
  // reveal edge: glowing ring + core that climb the tree while it builds
  const edge=new THREE.Group();const er=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),nkAddMat('#5dff7a',1.3,.5));er.rotation.x=-Math.PI/2;edge.add(er);const ec=nkGlow('#7dff8a',1,.45);edge.add(ec);edge.visible=false;g.add(edge);
  g.traverse(q=>q.frustumCulled=false);
  return {g,inner,roots,glows,mats:[mR,mV,er.material,...fm],plane,edge,er,ec,rev:1};}
// reveal k 0..1: everything above the climbing line is cut away; ring width follows the tree's radius there
const NK_TREE_R=[[0,.3],[.06,.07],[.36,.06],[.42,.3],[.55,.36],[.8,.33],[.95,.18],[1,.05]];   // ring radius / H along the height (round-leaf tree)
function nkTreeReveal(T,k){T.rev=k;const H=NK_TREE_H,y0=-H*.47,y1=H*.56,y=lerp(y0,y1,k);
  T.g.updateMatrixWorld(true);const B=_nkV1.set(0,y,0);T.g.localToWorld(B);const U=_nkV2.set(0,1,0).applyQuaternion(T.g.getWorldQuaternion(_nkQ)).normalize();
  if(k>=1)T.plane.set(U.negate(),1e6);else T.plane.set(_nkV3.copy(U).negate(),U.dot(B));
  const on=k>0&&k<1;T.edge.visible=on;if(on){T.edge.position.set(0,y,0);let r=.1;for(let i=1;i<NK_TREE_R.length;i++){const a=NK_TREE_R[i-1],b=NK_TREE_R[i];if(k<=b[0]){r=lerp(a[1],b[1],(k-a[0])/(b[0]-a[0]));break;}}
    const R=r*H*1.1+.15;T.er.scale.setScalar(R);T.ec.scale.setScalar(.4+R*.45);T.er.material.opacity=.5;}
  T.glows.forEach(G=>{G.s.visible=k>=.75;});}
function nkTreeDispose(T){if(!T)return;if(T.g.parent)T.g.parent.remove(T.g);T.g.traverse(q=>{if(q.geometry&&!q.geometry.userData.keep)q.geometry.dispose();});for(const m of T.mats)m.dispose();
  T.g.traverse(q=>{if(q.isSprite)q.material.dispose();});}
// tree anchor above-right of the caster (matches host nkTreePos)
function nkTreeAnchor(o,v){const g=o.g,ry=g.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry),rx=-Math.cos(ry),rz=Math.sin(ry);
  return v.set(g.position.x+rx*NK.tlSide*S3+fx*.9,g.position.y+NK.tlUp,g.position.z+rz*NK.tlSide*S3+fz*.9);}
function nkTreeStart(ev){const old=NKV.trees.get(ev.id);if(old&&old.st<2){nkTreeDispose(old.T);}
  nkTreeLoad();
  const T=nkTreeMake(),S={T,st:0,t:0,id:ev.id,wind:0,P:new THREE.Vector3(),dir:new THREE.Vector3(0,0,1),vel:null};scene.add(T.g);T.g.scale.setScalar(.001);
  NKV.trees.set(ev.id,S);const o=PM3.get(ev.id);if(o){nkTreeAnchor(o,S.P);T.g.position.copy(S.P);}
  // seed spiral from the hand up to the spot
  if(o){const P0=o.g.position.clone().add(_nkV1.set(0,1.4,0));for(let i=0;i<26;i++)nkLeaf({p:P0,v:_nkV2.set((Math.random()-.5)*2,3+Math.random()*2,(Math.random()-.5)*2),life:.7,s:.55,c:i%3?'neon':'green',g:-2,dr:2,swirl:{c:S.P,w:9,pull:-.4}});o.nkTLc=performance.now()/1000;o.nkTLw=o.nkTLr=0;}   // new cast: drop the last cast's wind/release stamps (else the old release returned early = no arm raise)
  if(nkNear(ev))snd('buff',ev);}
function nkTreeWind(ev){const S=NKV.trees.get(ev.id);if(S){S.wind=1;S.windT=0;}const o=PM3.get(ev.id);if(o){o.nkTLw=performance.now()/1000;o.caN='nk_tl_throw';o.caT=0;o.cpT=0;}}   // overhand throw anim (hit key = launch)
function nkTreeGo(ev){let S=NKV.trees.get(ev.id);if(!S||S.st>=2){const T=nkTreeMake();scene.add(T.g);S={T,st:0,t:0,id:ev.id,P:new THREE.Vector3(),dir:new THREE.Vector3()};}
  NKV.trees.delete(ev.id);const key='f'+ev.id+'_'+Math.round(NKV.t*100);NKV.trees.set(key,S);
  S.st=2;S.t=0;S.P0=nkW(ev.x,ev.y,ev.h);S.P1=nkW(ev.x2,ev.y2,ev.h2);S.dist=S.P0.distanceTo(S.P1);S.sp=(ev.sp||900)*S3;S.dir.copy(S.P1).sub(S.P0).normalize();
  S.from=S.T.g.position.clone();S.trail=trailNew({col:'#9dff8a',col2:'#1f8a3a',w:1.1,life:.35,k:1.5});S.trail2=trailNew({col:'#fff2b0',col2:'#5fd01c',w:.35,life:.22,k:2});
  const o=PM3.get(ev.id);if(o)o.nkTLr=performance.now()/1000;
  burst(ev.x,ev.y,'#b6ff9a',20,260,.4,2.2,{h:ev.h,g:2});FX.flashSprite(ev.x,ev.y,ev.h,'#d8ffb0',.25,4,.14,1.6);
  if(nkNear(ev))snd('whoosh',ev);if(ev.id===NET.myId){shake(.28);hitStop(.08);}if(o)nkRingWave(o.g.position.clone().add(_nkV1.set(0,.08,0)),2.6,.35,'#c8ff8a',.55);   // javelin release = heavy (user 2026-12-14: no impact)
  foeWarn(ev.id,ev.x2,ev.y2,NK.tlR,Math.hypot(ev.x2-ev.x,ev.y2-ev.y)/(ev.sp||900)+.12);}   // enemy tree on its way: red ring where it lands
function nkTreeBoomView(ev){let S=null,key=null;for(const [k,v] of NKV.trees)if(v.id===ev.id&&v.st===2){S=v;key=k;}
  const R=(ev.r||140)*S3,G0=ev.g!==undefined?ev.g:ev.h,P=nkW(ev.x,ev.y,ev.h),PG=nkW(ev.x,ev.y,G0),near=nkNear(ev);
  const dir=S?S.dir.clone():new THREE.Vector3(0,0,1);
  // the tree slams in: squash for a blink, then shatters
  if(S){NKV.trees.delete(key);trailStop(S.trail);trailStop(S.trail2);const T=S.T;T.g.position.copy(P);
    nkFx(.09,k=>{T.g.scale.set(1+.35*k,1-.45*k,1+.35*k);},()=>nkTreeDispose(T));}
  {const im=impactMe(ev.id,ev.x,ev.y,ev.r||NK.tlR);if(im){hitStop(im===2?.09:.07);shake(im===2?.6:.45);}}   // Impact Standard: caster + people in the blast
  if(near){snd('break',ev);snd('impact',ev);setTimeout(()=>snd('impact',{...ev,vol:.7}),60);}
  // flashes (green, not white) + short light pillar
  FX.flashSprite(ev.x,ev.y,ev.h,'#fff0b0',.12,5,.1,1.4);FX.flashSprite(ev.x,ev.y,ev.h,'#3dff6a',.7,14,.32,1.3);FX.flashSprite(ev.x,ev.y,G0+.5,'#3dcf4a',.25,R*1.2,.35,.9);
  // shockwave dome racing out to the full radius
  const dome=new THREE.Mesh(nkG('dome',()=>new THREE.SphereGeometry(1,32,12,0,6.283,0,Math.PI/2)),nkAddMat('#2fd04a',1.2,.22));dome.position.copy(PG);dome.frustumCulled=false;scene.add(dome);
  const domeE=new THREE.Mesh(nkG('dome',()=>null),nkAddMat('#9dff6a',1.2,.12));domeE.scale.setScalar(.97);domeE.frustumCulled=false;dome.add(domeE);
  nkFx(.42,k=>{const e=nkOut(k);dome.scale.set(R*e+.1,R*.55*e+.1,R*e+.1);dome.material.opacity=.22*(1-k);domeE.material.opacity=.12*(1-k)*(1-k);},()=>nkDispose(dome));
  nkRingWave(PG,R*1.1,.5,'#9dff8a',.95);nkRingWave(PG,R*.75,.38,'#fff2b0',.7);setTimeout(()=>nkRingWave(PG,R*1.25,.6,'#3dff6a',.5),90);
  // ground crack decal with neon veins + dark scorch, fade slowly
  const crack=new THREE.Mesh(nkG('plane1',()=>new THREE.PlaneGeometry(1,1)),new THREE.MeshBasicMaterial({map:nkCrackTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,color:hdr('#7dff6a',1.6)}));
  crack.rotation.x=-Math.PI/2;crack.rotation.z=Math.random()*6.283;crack.position.copy(PG).add(_nkV1.set(0,.06,0));crack.frustumCulled=false;scene.add(crack);
  const dark=new THREE.Mesh(nkG('circ32',()=>new THREE.CircleGeometry(.5,32)),new THREE.MeshBasicMaterial({color:'#1a2410',transparent:true,opacity:.55,depthWrite:false}));dark.rotation.x=-Math.PI/2;dark.position.copy(PG).add(_nkV1.set(0,.04,0));dark.frustumCulled=false;scene.add(dark);
  nkFx(2.2,k=>{const e=nkOut(Math.min(1,k*8));crack.scale.setScalar(R*1.5*e+.01);dark.scale.setScalar(R*1.1*e+.01);crack.material.opacity=k<.3?1:1-(k-.3)/.7;dark.material.opacity=.55*(k<.5?1:1-(k-.5)/.5);},()=>{nkDispose(crack);nkDispose(dark);});
  // wood splinters: bark chunks with neon edges, thrown out, spinning, bounce
  const bark=nkBark(),edge=nkAddMat('#5dcf4a',1,.22),chunks=[],gw=new THREE.Group();scene.add(gw);
  for(let i=0;i<26;i++){const L=.6+Math.random()*1.4,t=.12+Math.random()*.16,m=new THREE.Mesh(nkG('ico',()=>new THREE.IcosahedronGeometry(1,0)),bark),r0=t*1.6;m.scale.set(r0,r0*(.5+L*.5),r0*.7);   // chunky wood bits, not spikes
    m.position.copy(P);const a=Math.random()*6.283,sp=6+Math.random()*12,v=new THREE.Vector3(Math.cos(a)*sp,4+Math.random()*9,Math.sin(a)*sp).addScaledVector(dir,4);
    m.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);gw.add(m);chunks.push({m,s0:m.scale.clone(),v,w:new THREE.Vector3((Math.random()-.5)*16,(Math.random()-.5)*16,(Math.random()-.5)*16)});}
  gw.traverse(q=>q.frustumCulled=false);
  nkFx(1.6,(k,dt)=>{for(const c of chunks){c.v.y-=22*dt;c.m.position.addScaledVector(c.v,dt);if(c.m.position.y<PG.y+.1){c.m.position.y=PG.y+.1;c.v.y*=-.3;c.v.x*=.6;c.v.z*=.6;c.w.multiplyScalar(.6);}
      c.m.rotation.x+=c.w.x*dt;c.m.rotation.y+=c.w.y*dt;c.m.rotation.z+=c.w.z*dt;if(k>.7)c.m.scale.copy(c.s0).multiplyScalar(Math.max(.001,1-(k-.7)/.3));}edge.opacity=.22*(1-k);},()=>{nkDispose(gw);edge.dispose();});
  // leaf storm + earth + dust ring
  for(let i=0;i<110;i++){const a=Math.random()*6.283,s=4+Math.random()*12;nkLeaf({p:P,v:_nkV1.set(Math.cos(a)*s,2+Math.random()*10,Math.sin(a)*s),life:1.2+Math.random(),s:.9+Math.random()*.8,c:i%6===0?'gold':i%3===0?'neon':i%2?'green':'deep',g:-7,dr:1.1,spin:12});}
  burst(ev.x,ev.y,'#8dff9e',50,700,.6,3,{h:ev.h,vh:[-2,10],g:7});burst(ev.x,ev.y,'#5a3c1e',40,560,1,3.4,{h:G0+.2,vh:[3,11],g:12});
  for(let i=0;i<10;i++){const a=i/10*6.283,r=(ev.r||140)*.4;smoke(ev.x+Math.cos(a)*r,ev.y+Math.sin(a)*r,G0+.3,3,'#4a5a34',1.6,10,260);}
  smoke(ev.x,ev.y,G0+.3,10,'#3a4a2a',1.6,12,200);}
let _nkCrack=null;
function nkCrackTex(){if(_nkCrack)return _nkCrack;const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.translate(256,256);x.lineCap='round';x.lineJoin='round';
  for(let i=0;i<14;i++){let a=i/14*6.283+Math.random()*.3,r=20,px=Math.cos(a)*r,py=Math.sin(a)*r;x.beginPath();x.moveTo(px,py);
    while(r<240){r+=18+Math.random()*22;a+=(Math.random()-.5)*.35;const nx=Math.cos(a)*r,ny=Math.sin(a)*r;x.lineTo(nx,ny);px=nx;py=ny;
      if(Math.random()<.25){const b=a+(Math.random()<.5?-.6:.6);x.lineTo(px+Math.cos(b)*40,py+Math.sin(b)*40);x.moveTo(px,py);}}
    x.strokeStyle='rgba(120,255,110,.35)';x.lineWidth=18;x.stroke();x.strokeStyle='rgba(220,255,200,.95)';x.lineWidth=4;x.stroke();}
  x.globalCompositeOperation='destination-out';const gr=x.createRadialGradient(0,0,0,0,0,255);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.75,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=gr;x.fillRect(-256,-256,512,512);
  _nkCrack=new THREE.CanvasTexture(c);_nkCrack.colorSpace=THREE.SRGBColorSpace;return _nkCrack;}
const NKG={};const nkG=(k,f)=>NKG[k]||(NKG[k]=(g=>{g.userData.keep=true;return g;})(f()));   // shared geometries for bursts (never disposed)
let _nkBark=null;const nkBark=()=>_nkBark||(_nkBark=Object.assign(new THREE.MeshStandardMaterial({color:'#6a4626',roughness:.9,emissive:'#140c06',emissiveIntensity:.3,flatShading:true}),{userData:{keep:true}}));
function nkRingWave(P,R,T,col,op){const m=new THREE.Mesh(nkG('ring64',()=>new THREE.RingGeometry(.86,1,64)),nkAddMat(col,1.8,op));m.rotation.x=-Math.PI/2;m.position.copy(P).add(_nkV1.set(0,.08,0));m.frustumCulled=false;scene.add(m);
  nkFx(T,k=>{m.scale.setScalar(.2+R*nkOut(k));m.material.opacity=op*(1-k);},()=>nkDispose(m));}
function nkTreeCancel(ev){const S=NKV.trees.get(ev.id);if(!S)return;NKV.trees.delete(ev.id);const T=S.T;
  nkFx(.4,k=>{T.g.scale.setScalar(Math.max(.001,(1-k)));},()=>nkTreeDispose(T));}
// per frame: grow / float / wind-up tilt / flight
function nkTreesView(dt){const now=performance.now()/1000;
  for(const [key,S] of NKV.trees){S.t+=dt;const T=S.T,o=PM3.get(S.id);
    if(S.st<2){if(!o||!o.g.visible&&!o.nkVeil){if(S.t>4){nkTreeDispose(T);NKV.trees.delete(key);}continue;}
      nkTreeAnchor(o,_nkV1);S.P.lerp(_nkV1,Math.min(1,dt*10));
      T.g.scale.setScalar(1);const rk=Math.min(1,S.t/.85),re=1-Math.pow(1-rk,2.2);
      T.g.position.copy(S.P);T.g.position.y+=.12*Math.sin(now*2.3);
      // lies horizontal from the spawn: roots point where the caster faces (user 2026-12-07), slow roll on its own axis
      const ry=o.g.rotation.y;_nkV2.set(Math.sin(ry),0,Math.cos(ry));_nkQ.setFromUnitVectors(_nkV3.set(0,-1,0),_nkV2);
      if(S.t<dt*1.5)T.g.quaternion.copy(_nkQ);else T.g.quaternion.slerp(_nkQ,Math.min(1,dt*10));
      if(T.rev<1||re<1){nkTreeReveal(T,re);   // builds itself root -> crown, sparks fly off the growing edge
        if(re<1)for(let i=0;i<3;i++){T.edge.updateMatrixWorld(true);const a=Math.random()*6.283,r=T.er.scale.x;const P=new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r);T.edge.localToWorld(P);
          nkLeaf({p:P,v:_nkV1.set((Math.random()-.5)*3,(Math.random()-.5)*3,(Math.random()-.5)*3),life:.45,s:.45,c:i?'neon':'gold',g:0,dr:3,spin:14});}}
      if(S.wind){S.windT+=dt;const k=nkSm(S.windT/NK.tlWind);   // pull back a little, shake
        T.g.position.addScaledVector(_nkV2,-.6*k);T.g.position.y+=.2*k;T.g.position.x+=(Math.random()-.5)*.08*k;T.g.position.y+=(Math.random()-.5)*.08*k;}
      if(Math.random()<dt*3){const a=Math.random()*6.283;_nkV1.set(0,1.2+Math.random()*1.2,0).applyQuaternion(T.g.quaternion);nkLeaf({p:_nkV3.copy(T.g.position).add(_nkV1).add(_nkV2.set(Math.cos(a)*1.2,Math.sin(a)*1.2,(Math.random()-.5)*1.2)),v:_nkV2.set(0,-.4,0),life:1.4,s:.55,c:Math.random()<.5?'green':'deep',g:-.6,dr:.8,spin:4});}}
    else{const d=Math.min(S.dist,S.t*S.sp),P=_nkV1.copy(S.P0).addScaledVector(S.dir,d);
      const k=Math.min(1,S.t/.08);T.g.position.lerpVectors(S.from,P,k);if(T.rev<1)nkTreeReveal(T,1);
      _nkQ.setFromUnitVectors(_nkV2.set(0,-1,0),S.dir);T.g.quaternion.slerp(_nkQ,Math.min(1,dt*20));
      trailPoint(S.trail,T.g.position.x,T.g.position.y,T.g.position.z);_nkV3.copy(T.g.position).addScaledVector(S.dir,-1.2);trailPoint(S.trail2,_nkV3.x,_nkV3.y+.6,_nkV3.z);
      for(let i=0;i<3;i++){const a=Math.random()*6.283;nkLeaf({p:_nkV3.copy(T.g.position).addScaledVector(S.dir,-1.5-Math.random()*2).add(_nkV2.set(Math.cos(a),Math.random()-.5,Math.sin(a))),v:_nkV2.copy(S.dir).multiplyScalar(-2).add(_nkV3.set((Math.random()-.5)*2,Math.random(),(Math.random()-.5)*2)),life:.9,s:.6,c:i?'green':'neon',g:-2,dr:1,spin:9});}
      if(S.t>S.dist/S.sp+1.5){trailStop(S.trail);trailStop(S.trail2);nkTreeDispose(T);NKV.trees.delete(key);}}
    // life: roots wiggle, crown sparkles
    T.roots.forEach(R=>{R.g.rotation.set(.04*Math.sin(now*3+R.ph),0,.04*Math.cos(now*2.6+R.ph));});
    T.glows.forEach(G=>{G.s.material.opacity=.35+.35*Math.sin(now*4+G.ph);});}}
// caster pose. Conjure (can walk): right hand reaches up to the tree, left arm points at the target, light breathing bob.
//  Wind-up + release = CANIM 'nk_tl_throw' (js/35 player, started on the wind event): a real overhand throw built on the praised
//  Storm orb throw (user 2026-12-14: javelin pose "doesn't even look like throwing, unnatural"): arm cocks back behind the shoulder,
//  body turned away, weight on the back leg, front leg steps, hang → flat SIDEARM whip round the front ('i' key = launch), overshoot,
//  brake, hold, settle. Lean kept small (no falling lean).
Object.assign(CANIM,{nk_tl_throw:{d:1.2,st:0,nc:1,tr:[.29,.5],tm:[.22,.34],tmA:.035,k:[   // SIDEARM sweep (user 2026-12-14: over-the-top swing going down looked odd -> swing from the side)
  [.15,.1,-2.05,-.6,-.1,-1.5,.6,.12,-.14,'o'],            // cock: arm out to the right side, HIGH above the shoulder (user 2026-12-14: higher), slightly back, turned away, sink
  [.3,.2,-2.12,-.62,-.12,-1.6,.66,.13,-.18,'s'],          // hang (coiled, tremble)
  [.35,-2.15,-.15,.55,.06,-.3,.5,-.05,-.2,'i'],           // high sidearm whip round to the front (hand above the head line) = tree launch (.42 s after the wind event)
  [.42,-1.95,.95,.62,.08,.2,.5,-.1,-.24,'o'],             // overshoot across to the left (still high), deep lunge
  [.54,-2.0,.72,.55,.07,0,.48,-.08,-.2,'s'],              // brake back
  [.72,-1.95,.7,.53,.06,0,.48,-.08,-.19,'s'],             // hold
  [1,-.5,-.2,.08,.02,-.3,.32,0,-.02,'s']],                // settle
  j:[[.15,.45,.3,1.2,-.2,.3,.13,-.18],[.3,.55,.35,1.1,-.28,.36,.14,-.18],[.42,.8,.35,.55,-.6,.38,.18,-.13],[.72,.7,.32,.6,-.52,.32,.15,-.12],[1,.15,.15,.6,-.1,.1,.12,-.12]]}});
function nkTreePose(o,p,dt){const ph=p.nk[4];if(ph!==1||(o.caN==='nk_tl_throw'))return;const now=performance.now()/1000,c=o.nkTLc||now;
  const k=nkOut(clamp((now-c)/.4,0,1)),b=Math.sin(now*3.1);
  o.armR.rotation.x=lerp(o.armR.rotation.x,-2.35+.06*b,k);o.armR.rotation.z=lerp(o.armR.rotation.z,-.45,k);
  o.armL.rotation.x=lerp(o.armL.rotation.x,-1.45-.04*b,k);o.armL.rotation.z=lerp(o.armL.rotation.z,.2,k);
  o.b.rotation.y+=-.12*k;o.b.position.y+=(-.03+.02*b)*k;o.b.updateWorldMatrix(true,true);}
// =====================================================================
//  Skill cast looks
// =====================================================================
function nkVDFx(ev){nkCastStart(ev.id,'vd');const o=PM3.get(ev.id),P=o?o.g.position.clone().add(_nkV1.set(0,1.5,0)):nkW(ev.x,ev.y,ev.h+1.5);
  for(let i=0;i<30;i++){const a=Math.random()*6.283,r=2+Math.random();nkLeaf({p:_nkV2.copy(P).add(_nkV3.set(Math.cos(a)*r,(Math.random()-.5)*1.5,Math.sin(a)*r)),v:_nkV3.set(0,0,0),life:.5,s:.6,c:i%3?'neon':'gold',g:0,dr:0,swirl:{c:P,w:10,pull:-4}});}
  FX.flashSprite(ev.x,ev.y,ev.h+1.5,'#d8ffb0',.3,3,.16,1.4);if(nkNear(ev))snd('buff',ev);}
function nkTRFx(ev,on){const o=PM3.get(ev.id),P=o?o.g.position.clone():nkW(ev.x,ev.y,ev.h);
  if(on){nkCastStart(ev.id,'tr');nkRingWave(P,3.2,.45,'#d8ff6a',.6);burst(ev.x,ev.y,'#ffd86a',18,220,.5,2.4,{h:ev.h+1.3,vh:[1,5],g:2});burst(ev.x,ev.y,'#8dff6a',18,220,.5,2.2,{h:ev.h+1.3,vh:[1,5],g:2});
    for(let i=0;i<24;i++){const a=i/24*6.283;nkLeaf({p:_nkV1.copy(P).add(_nkV2.set(Math.cos(a)*.4,.2,Math.sin(a)*.4)),v:_nkV2.set(Math.cos(a)*1.5,3+Math.random()*2,Math.sin(a)*1.5),life:.9,s:.6,c:i%2?'gold':'lime',g:-1,dr:1,swirl:{c:P,w:6}});}
    if(nkNear(ev))snd('buff',ev);}
  else for(let i=0;i<10;i++){nkLeaf({p:_nkV1.copy(P).add(_nkV2.set((Math.random()-.5),1.5+Math.random(),(Math.random()-.5))),v:_nkV2.set(0,-.5,0),life:1,s:.5,c:'lime',g:-2,dr:1});}}
// shot pose trigger + muzzle
function nkShotFx(ev){const o=PM3.get(ev.id),f=ev.f||0,near=nkNear(ev);
  if(o&&o.nkv){o.nkv.shotK=o.nkv.k;o.nkv.shotT=performance.now()/1000;o.nkv.sn=(o.nkv.sn||0)+1;o.nkv.sw=f?0:(o.nkv.sn%2?1:-1);o.nkv.rel=f===2?.35:.25;o.nkv.k=0;o.nkv.shotF=f;}
  const P=nkW(ev.x,ev.y,ev.h),ry=o?o.g.rotation.y:0,pt=o&&o.nkv?o.nkv.pt:0,D=new THREE.Vector3(Math.sin(ry)*Math.cos(pt),Math.sin(pt),Math.cos(ry)*Math.cos(pt));
  const big=f===2,mid=f===1,cs=big?1:mid?.6:.32;
  // muzzle: green flash + ring(s) facing the shot + spark cone
  FX.flashSprite(ev.x,ev.y,ev.h,big?'#8dff6a':'#9dffb0',big?.45:.3,big?2.2:mid?1.4:1.2,big?.14:.08,1.3);
  const rings=big?3:mid?2:1;
  for(let j=0;j<rings;j++){const m=new THREE.Mesh(new THREE.RingGeometry(.8,1,40),nkAddMat(j===1?'#c8ff6a':'#5dff7a',1.3,big?.55:.45));m.position.copy(P).addScaledVector(D,.7+j*1.1*cs);m.lookAt(_nkV1.copy(m.position).add(D));m.frustumCulled=false;scene.add(m);
    const R0=(big?1.3:mid?.85:.6)*(1-j*.2),T=(big?.3:.18)+j*.05;nkFx(T,k=>{m.scale.setScalar(.1+R0*nkOut(k));m.material.opacity=(big?.55:.45)*(1-k)*(1-k);},()=>nkDispose(m));}
  const n=big?30:mid?14:10;
  for(let i=0;i<n;i++){const v=_nkV1.copy(D).multiplyScalar(4+Math.random()*(big?14:7)).add(_nkV2.set((Math.random()-.5)*4,(Math.random()-.5)*4,(Math.random()-.5)*4).multiplyScalar(cs));
    nkLeaf({p:P,v,life:.3+Math.random()*.3,s:big?.6:.4,c:i%4===0?'gold':'neon',g:0,dr:4,spin:16});}
  if(big){burst(ev.x,ev.y,'#d8ffb0',24,420,.35,2.4,{h:ev.h,g:1});
    if(o){const F=o.g.position;smoke(simOf(F).x,simOf(F).y,simOf(F).h+.1,6,'#8a9a70',.8,5,140);}}
  if(near){snd('whoosh',{...ev,vol:big?1:mid?.6:.5});if(big)snd('impact',{...ev,vol:.5});}if(o&&o.isMe){if(big){shake(.2);hitStop(.05);if(CAMSEQ.cur&&CAMSEQ.name==='verdantdraw')camSeq('vdrel');}else shake(mid?.07:.04);}}   // Impact Standard: release kick only for the shooter
// event router (efxFX js/25)
const NK_EV=new Set(['nkshot','nkdraw','nkvd','nkvdx','nktr','nktrx','nktrf','nklv','nklvx','nklvp','nktl','nktlw','nktlgo','nktlx','nktlc','nkmk','nkmkx','nkland']);
function nkEfx(ev){if(!NK_EV.has(ev.z))return false;
  switch(ev.z){
    case 'nkshot':nkShotFx(ev);break;
    case 'nkdraw':break;
    case 'nkvd':nkVDFx(ev);break;
    case 'nkvdx':{const P=nkW(ev.x,ev.y,ev.h+1.5);for(let i=0;i<8;i++)nkLeaf({p:P,v:_nkV1.set((Math.random()-.5)*2,1,(Math.random()-.5)*2),life:.7,s:.5,c:'deep',g:-3,dr:1});break;}
    case 'nktr':nkTRFx(ev,1);break;
    case 'nktrx':nkTRFx(ev,0);break;
    case 'nktrf':{if(ev.id===NET.myId)snd('ring',{x:ev.x,y:ev.y,vol:.5});break;}   // Thornrush self-charge full: next click is a full shot
    case 'nklv':nkVeilFx(ev,1);break;
    case 'nklvx':nkVeilFx(ev,0);break;
    case 'nklvp':nkVeilPass(ev);break;
    case 'nktl':nkTreeStart(ev);break;
    case 'nktlw':nkTreeWind(ev);break;
    case 'nktlgo':nkTreeGo(ev);break;
    case 'nktlx':nkTreeBoomView(ev);break;
    case 'nktlc':nkTreeCancel(ev);break;
    case 'nkmk':nkMarkSet(ev);break;
    case 'nkmkx':nkMarkBurst(ev);break;
    case 'nkland':nkLand(ev);break;}
  return true;}
if(window.WD)Object.assign(WD,{NKP,NKV,nkTreeMake,nkTreeReady:()=>!!nkTreeGeo(),nkGeo:()=>nkTreeGeo()});

// CA charge gauge at the crosshair (user 2026-12-07: charge must read without covering the crosshair)
// two thin brackets left/right fill bottom -> top while drawing, green -> gold + glow at full; no expanding rings
const NKHUD={on:0,k:0,full:0,a:0,t:0,fl:0,wasF:0};
function drawNkCharge(x,y){const H=NKHUD,n=performance.now(),dt=H.t?Math.min(.1,(n-H.t)/1000):0;H.t=n;
  H.a+=((H.on?1:0)-H.a)*Math.min(1,dt*(H.on?18:8));if(H.a<.02)return;
  const k=clamp(H.k,0,1),st=NK.ease?nkStage(k):(H.full>.5?3:0);   // charge ease: 3 stages, flash on each one reached
  if(st>(H.wasF|0))H.fl=1;H.wasF=st;H.fl=Math.max(0,H.fl-dt*4);
  const R=24,sp=.75,F=H.full>.5||st===3,col=F?'#ffd54a':st===2?'#c8ff6a':st===1?'#7dff8a':'rgba(160,255,170,.55)';
  cx.save();cx.globalAlpha=H.a;cx.lineCap='round';
  for(const sd of [-1,1]){const c=sd>0?0:Math.PI,lo=c+sd*sp,hi=c-sd*sp;   // bottom end -> top end
    cx.strokeStyle='rgba(0,0,0,.45)';cx.lineWidth=4;cx.beginPath();cx.arc(x,y,R,Math.min(lo,hi),Math.max(lo,hi));cx.stroke();
    const e=lo+(hi-lo)*k;cx.strokeStyle=col;cx.lineWidth=F?3+1.5*H.fl:2.5;if(F){cx.shadowColor=col;cx.shadowBlur=8+10*H.fl;}
    cx.beginPath();cx.arc(x,y,R,Math.min(lo,e),Math.max(lo,e));cx.stroke();cx.shadowBlur=0;
    if(NK.ease)for(const q of NK.eSt.slice(0,2)){const t=lo+(hi-lo)*q,on=k>=q;cx.strokeStyle=on?'#fff':'rgba(255,255,255,.45)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(x+Math.cos(t)*(R-4),y+Math.sin(t)*(R-4));cx.lineTo(x+Math.cos(t)*(R+4),y+Math.sin(t)*(R+4));cx.stroke();}}   // stage notches
  cx.restore();}
// Timber Lance tree: load + build the model at entry (first cast used to show the stand-in ball = whole crown popping in, leaves growing after)
preloadReg('nature',()=>loadModel(NK_TREE_GLB).then(()=>{const T=nkTreeMake();nkTreeReveal(T,.5);return T.g;}));
