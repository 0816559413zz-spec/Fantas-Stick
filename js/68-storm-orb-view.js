// =====================================================================
//  Storm — Orb kit, client view (host: js/09-storm-orb.js, design: designs/storm-orb-kit.md)
//  Orb (round 2, user 2026-12-05, ref 1): deep-blue sphere with bright angular white-cyan lightning crawling on it and
//  shocking out of it all the time; small constant wobble (not when parked); own move for every skill.
//  Efx: soXXX events (stormOrbEfx, routed from efxFX js/25). Only Overload makes a dome (crisp lines). Orb Shot = sky strike
//  + ground branches (ref 2). Relay = very bright branches. Aura = soft light-blue disc, bright rim, lightning inside/on rim.
//  Per-player state o.soV (orb); aura/shield/aim visuals driven by the snapshot p.so (see stormOrbSnap).
//  Procedural poses here (written after castPose): aim stance, laser recoil, teleport prep + spread-eagle arrival.
// =====================================================================
const SO_C={cyan:new THREE.Color('#2be6ff'),deep:new THREE.Color('#0a46ff'),white:new THREE.Color('#e8fdff')};
const SO_ALL=new Map();let SO_NOW=0,SO_FR=0,SO_AIMW=0;   // SO_NOW = render clock (ms) of the last orb view update (event handlers use it); SO_AIMW = my aim camera weight 0..1
let _soTex=null,_soShardG=null,_soRockG=null,_soRockM=null,_soDomeG=null,_soBeamG=null,_soOrbG=null;
const soEase=t=>t<0?0:t>1?1:t*t*(3-2*t),soEO=t=>{t=clamp(t,0,1);return 1-(1-t)*(1-t);},soEO3=t=>{t=clamp(t,0,1);return 1-(1-t)**3;};
const soW=(x,y,h)=>new THREE.Vector3(tx(x),GY(x,y)+h,tz(y));
function soGlowTex(){if(_soTex)return _soTex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(240,255,255,1)');g.addColorStop(.16,'rgba(130,242,255,.95)');g.addColorStop(.42,'rgba(25,170,255,.35)');g.addColorStop(1,'rgba(0,60,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);_soTex=new THREE.CanvasTexture(c);return _soTex;}
function soSprite(size,col,op){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soGlowTex(),color:col||'#ffffff',blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op??1,toneMapped:false}));s.scale.setScalar(size);return s;}
function soAdd(o){if(!o.parent)scene.add(o);return o;}
function soDrop(o){if(!o)return;o.parent&&o.parent.remove(o);o.traverse(m=>{if(m.geometry&&!m.geometry.userData.keep)m.geometry.dispose();if(m.material&&!m.material.userData.keep)m.material.dispose();});}
function soFlash(P,size,col,life,op){const s=soSprite(size,col,op??1);s.position.copy(P);scene.add(s);natFx().clip(life,t=>{const k=t/life;s.material.opacity=(op??1)*(1-k)*(1-k);s.scale.setScalar(size*(1+k*.6));},()=>soDrop(s));return s;}
function soLight(P,col,amt,dist,life){const q=simOf(P);FX.flashLight(q.x,q.y,P.y-GY(q.x,q.y),col,amt,dist,life);}
// bolts (pooled bolt system js/20): cyan (TBLUE) or white-hot main line with a cyan companion
function soBoltP(P,life,w,amp,white){const was=TBLUE;TBLUE=white?0:1;try{return tboltP(P,life,w,amp);}finally{TBLUE=was;}}
// angular zigzag a→b: every point kicked sideways (no smoothing = sharp corners like the ref)
function soJag(a,b,n,amp){const P=[],d=b.clone().sub(a);for(let i=0;i<n;i++){const u=i/(n-1),e=(i===0||i===n-1)?0:amp*(.45+.55*Math.sin(Math.PI*u));P.push(a.clone().addScaledVector(d,u).add(new THREE.Vector3((Math.random()-.5)*e,(Math.random()-.5)*e,(Math.random()-.5)*e)));}return P;}
// branching bolt: main a→b plus forks off the middle part (each fork = shorter, thinner)
function soBranch(a,b,n,amp,life,w,forks,white){const P=soJag(a,b,n,amp);soBoltP(P,life,w,amp*.35,white);const L=a.distanceTo(b),dir=b.clone().sub(a).normalize();
  for(let i=0;i<forks;i++){const k=Math.floor(rnd(n*.3,n*.8)),S=P[k],side=new THREE.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();
    const E=S.clone().addScaledVector(dir.clone().multiplyScalar(.6).add(side).normalize(),L*rnd(.18,.34));soBoltP(soJag(S,E,6,amp*.6),life*.85,w*.5,amp*.3,white);}return P;}
// ground-hugging zigzag from sim (x,y) along angle an for len sim units (lift = metres above the terrain)
function soGroundPath(x,y,an,len,n,lift){const P=[];let a=an;for(let i=0;i<n;i++){const u=i/(n-1),d=len*u;a+=rnd(-.4,.4);const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;P.push(new THREE.Vector3(tx(px),GY(px,py)+(lift||.07),tz(py)));}return P;}
// ground branches: n main zigzags out from (x,y) to R, each with 1-2 side forks
function soGroundBranches(x,y,R,n,life,w,lift,white){for(let i=0;i<n;i++){const an=i/n*6.283+rnd(-.25,.25),P=soGroundPath(x,y,an,R*rnd(.7,1),11,lift);soBoltP(P,life,w,.08,white);
    for(let f=0;f<(Math.random()<.5?2:1);f++){const Q=simOf(P[Math.floor(rnd(3,8))]);soBoltP(soGroundPath(Q.x,Q.y,an+rnd(-1.2,1.2),R*rnd(.18,.34),6,lift),life*.8,w*.55,.06,white);}}}
const _soQ=new THREE.Vector3();
function soNear(x,y,r){const me=myPos();return !me||Math.hypot(x-me.x,y-me.y)<(r||1100);}
function soBig(x,y,mine,amt){const me=myPos(),d=me?Math.hypot(x-me.x,y-me.y):0;if(d<600)shake((mine?1:.65)*amt);}

// ---------------- the orb (ref 1: deep blue ball, bright angular lightning on and out of it) ----------------
const SO_ORB_FS=`uniform float uT,uA,uSeed,uHot;varying vec3 vP,vN,vV;
vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
vec2 vor(vec3 x){vec3 p=floor(x),f=fract(x);float d1=8.,d2=8.;vec3 c1=vec3(0),c2=vec3(0),r1=vec3(0),r2=vec3(0);
  for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 b=vec3(float(i),float(j),float(k)),r=b-f+h3(p+b);float d=dot(r,r);
    if(d<d1){d2=d1;c2=c1;r2=r1;d1=d;c1=p+b;r1=r;}else if(d<d2){d2=d;c2=p+b;r2=r;}}
  return vec2(dot(.5*(r1+r2),normalize(r2-r1)),hs(c1+c2));}
void main(){vec3 n=normalize(vP);float fr=1.-abs(dot(normalize(vN),vV));
  float st=floor(uT*13.);vec3 q=n*1.9+vec3(st*1.7,st*2.3,st*.9)+uSeed;q+=.08*sin(q.yzx*13.+st);   // few angular cracks that jump every frame-step
  vec2 v=vor(q);float keep=step(.5-uHot*.12,hs(vec3(v.y,st,1.)));float e=v.x,aa=fwidth(e);
  float core=(1.-smoothstep(.012,.012+aa*1.5,e))*keep,glow=exp(-e*22.)*keep;
  vec3 c=mix(vec3(.12,.4,1.1),vec3(.015,.08,.55),pow(fr,.8))+vec3(.3,.85,1.4)*pow(fr,5.)*.9;
  c=mix(c,vec3(.35,.85,1.4),glow*.7);c=mix(c,vec3(1.6,1.95,2.),core);
  gl_FragColor=vec4(c,clamp(.93+core,0.,1.)*uA);}`;
const SO_ORB_VS='varying vec3 vP,vN,vV;void main(){vP=position;vec4 wp=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-wp.xyz);gl_Position=projectionMatrix*viewMatrix*wp;}';
function soOrbMake(){const F=natFx(),g=new THREE.Group();g.name='stormOrb';
  if(!_soOrbG){_soOrbG=new THREE.SphereGeometry(.2,32,24);_soOrbG.userData.keep=true;}
  const u={uT:{value:0},uA:{value:1},uSeed:{value:rnd(0,30)},uHot:{value:0}};
  const body=new THREE.Mesh(_soOrbG,new THREE.ShaderMaterial({uniforms:u,vertexShader:SO_ORB_VS,fragmentShader:SO_ORB_FS,transparent:true,depthWrite:false,toneMapped:false}));body.renderOrder=9;
  const glow=soSprite(.8,'#2fb8ff',.32),halo=soSprite(1.5,'#1250ff',.16),core=soSprite(.22,'#cfffff',.25);g.add(halo,glow,body,core);
  const am=F.ADD('#ffffff',{vertexColors:true,toneMapped:false}),arcs=[0,1,2,3,4].map(()=>F.Tube(6,3,am,g));
  for(const a of arcs){a.castShadow=false;a.receiveShadow=false;}
  const slices=[0,1,2,3,4].map(()=>{const s=soSprite(1,'#7ff4ff',.9);s.visible=false;g.add(s);return s;});
  const root=new THREE.Group();root.add(g);
  const tm=F.ADD('#ffffff',{vertexColors:true,toneMapped:false}),trail=F.Tube(16,5,tm,root);trail.visible=false;trail.castShadow=false;trail.receiveShadow=false;
  scene.add(root);return {root,g,body,u,glow,halo,core,arcs,slices,trail,hist:[],T:0,sT:0,bT:0,pos:new THREE.Vector3(),has:0,gl:0,sc:1,aw:0,m:0,wb:1};}
// self-shock: angular arcs hugging the surface + bolts snapping out of it (hot = more / longer, 0..3)
function soOrbShock(V,dt,hot,vis){const P0=V.pos,sc=V.sc;
  V.T-=dt;if(V.T<=0){V.T=.045;V.arcs.forEach((a,i)=>{if(Math.random()<.3&&i>1){a.visible=false;return;}a.visible=true;
      const A=new THREE.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),B=A.clone().add(new THREE.Vector3(rnd(-1.3,1.3),rnd(-1.3,1.3),rnd(-1.3,1.3))).normalize(),P=[];
      for(let j=0;j<6;j++){const q=A.clone().lerp(B,j/5).normalize().multiplyScalar(.205+(j%2?rnd(.03,.09):rnd(0,.02))*(1+hot*.3));P.push(q);}
      a.set(P,u=>.016+.008*Math.sin(Math.PI*u),(u,c)=>c.copy(i%2?SO_C.cyan:SO_C.white).multiplyScalar(1.6*vis));});}
  V.sT-=dt;if(V.sT<=0&&vis>.5){V.sT=hot>1?.025:.05;for(let i=0;i<(hot>1?2:1);i++){const d=new THREE.Vector3(rnd(-1,1),rnd(-.7,1),rnd(-1,1)).normalize(),A=P0.clone().addScaledVector(d,.2*sc),L=rnd(.22,.5)*(1+hot*.45)*sc,P=[A];
      let q=A.clone();const dir=d.clone();for(let j=1;j<5;j++){dir.add(new THREE.Vector3(rnd(-.9,.9),rnd(-.9,.9),rnd(-.9,.9))).normalize();q=q.clone().addScaledVector(dir,L/4);P.push(q);}
      soBoltP(P,rnd(.05,.09),rnd(.035,.06)*(1+hot*.25),.03,Math.random()<.45);}}}
// powered Aura (orb held, user 2026-12-09): orb orbits fast, snaps bolts down to the ground and back into the body
const SO_AUO={w:7,rk:.5,y:1.2,bob:.15,gT:.085,bT:.13,gR:2.6,hist:30,tw:.34};   // orbit radius = rk × aura radius (user: half way out), w rad/s
function soOrbAuraShock(o,V,dt){const O=SO_AUO,P=V.pos;
  V.agT=(V.agT||0)-dt;if(V.agT<=0){V.agT=O.gT*rnd(.7,1.3);const q=simOf(P),an=rnd(0,6.283),d=rnd(.8,O.gR)/S3,gx=q.x+Math.cos(an)*d,gy=q.y+Math.sin(an)*d;
    const E=new THREE.Vector3(tx(gx),GY(gx,gy)+.05,tz(gy));soBranch(P.clone(),E,8,.45,.08,.06,1,Math.random()<.25);if(Math.random()<.3)soFlash(E,.4,'#bff6ff',.07,.8);}
  V.abT=(V.abT||0)-dt;if(V.abT<=0){V.abT=O.bT*rnd(.7,1.3);const B=o.g.position.clone();B.y+=rnd(.7,1.5);B.x+=rnd(-.15,.15);B.z+=rnd(-.15,.15);soBoltP(soJag(P.clone(),B,6,.28),.07,.06,.08,true);}}
// burst of branches all round the orb (BA at max range, parked pulse)
function soOrbBurstFx(P,R,n,life,w){for(let i=0;i<n;i++){const d=new THREE.Vector3(rnd(-1,1),rnd(-.6,1),rnd(-1,1)).normalize();soBranch(P.clone().addScaledVector(d,.15),P.clone().addScaledVector(d,R*rnd(.6,1.1)),7,R*.35,life,w,1,Math.random()<.5);}}
// orb anchor points in character local space (-x = right, +z = front)
const SO_HELD=new THREE.Vector3(-.64,1.55,.1),SO_AIMP=new THREE.Vector3(-.5,2.4,.18);   // aim: orb rises above the right shoulder, the laser fires from there (user round 4)
function soLocal(o,L){o.g.updateMatrixWorld();return o.g.localToWorld(L.clone());}
// per-skill orb move (orb with you): local point at time now
function soActLocal(A,now,L){const u=clamp((now-A.t0)/1000/A.T,0,1),out=L.clone();
  if(A.k==='thw'){const k=soEO3(u/.7);out.add(new THREE.Vector3(-.12*k,.18*k,-.5*k));}   // BA wind-up: pull back behind the shoulder
  else if(A.k==='shw'){if(u<.78){const a=-Math.PI/2+6.283*soEase(u/.78),r=.85;out.set(Math.sin(a)*r,1.25+.25*Math.sin(u/.78*Math.PI),Math.cos(a)*r);}   // Orb Shot: one lap round the body
    else out.copy(new THREE.Vector3(-.85,1.25,0).lerp(new THREE.Vector3(-.35,2.45,-.4),soEO((u-.78)/.22)));}   // …then up high behind (the arm is up there)
  else if(A.k==='aura'){const aE=-Math.PI/2+6.283*1.25,top=new THREE.Vector3(Math.sin(aE)*.9,2,Math.cos(aE)*.9),low=new THREE.Vector3(0,.35,.75);
    if(u<.36){const a=-Math.PI/2+6.283*1.25*soEO(u/.36);out.set(Math.sin(a)*.9,1.2+.8*soEase(u/.36),Math.cos(a)*.9);}   // circles up over the head
    else if(u<.46)out.copy(top.lerp(low,soEase((u-.36)/.1)));   // slams down in front with the palms
    else out.copy(low.lerp(L,soEase((u-.46)/.54)));}
  else if(A.k==='shield'){if(u<.42){const a=-Math.PI/2+6.283*2*soEO(u/.42);out.set(Math.sin(a)*.78,1.2,Math.cos(a)*.78);}else out.copy(new THREE.Vector3(-.78,1.2,0).lerp(L,soEase((u-.42)/.58)));}   // two fast laps (draws the ring)
  return out;}
// called per player per frame from js/35-sync.js
function stormOrbView(o,p,dt,now){SO_NOW=now;
  const S=p.so;let V=o.soV;
  if(!S||!p.al||p.dn){if(V){V.root.visible=false;soAuraView(o,null,dt,now);soShieldView(o,p,null,dt,now);}o.soTpP=o.soTpA=null;return;}
  if(!V){const old=SO_ALL.get(p.id);   // model rebuilt (new o): drop the old object's orb, else it stays frozen in the scene (user saw 2 orbs)
    if(old&&old.o!==o){if(old.o.soV){soDrop(old.o.soV.root);old.o.soV=null;}soAuraView(old.o,null,0,now);soShieldView(old.o,null,null,0,now);}
    V=o.soV=soOrbMake();SO_ALL.set(p.id,{o});}
  soAdd(V.root);V.root.visible=o.g.visible!==false||S[0]===3;V.fr=SO_FR;
  const m=S[0],aim=S[5]>0,t=now/1000;V.m=m;
  const pw=m===0&&S[6]>=2000;V.pwk=clamp((V.pwk||0)+(pw?dt/.25:-dt/.3),0,1);V.oa=(V.oa||0)+dt*SO_AUO.w;
  V.au=clamp((V.au||0)+(aim?dt/.36:-dt/.3),0,1);V.aw=V.au*V.au*(3-2*V.au);   // linear ramp + smoothstep (user: enter/exit popped)
  if(p.id===NET.myId)SO_AIMF=SO_FR;
  let want,hot=0,wob=1;
  const F=o.soFl;   // predicted flight (throw k1 / shot k2): owns the orb until blink / burst
  if(F&&now-F.t0>(F.T+(F.k===1?.6:.25))*1000)o.soFl=null;
  if(o.soFl){const k=Math.min(1,(now-F.t0)/1000/F.T);wob=0;
    if(k<1){want=F.A.clone().lerp(F.B,F.k===2?k:soEO(k)*.3+k*.7);hot=1;
      V.bT-=dt;if(V.bT<=0){V.bT=.03;const d=F.B.clone().sub(F.A).normalize();soBoltP(soJag(want,want.clone().addScaledVector(d,-rnd(.7,1.3)).add(new THREE.Vector3(rnd(-.2,.2),rnd(-.2,.2),rnd(-.2,.2))),6,.25),.08,.07,.05);}}
    else{want=F.B.clone();hot=3;if(F.k===1){V.bT-=dt;if(V.bT<=0){V.bT=.04;soOrbBurstFx(want,1.3,2,.07,.08);}if(!F.hit){F.hit=1;soOrbBurstFx(want,1.5,6,.09,.1);soLight(want,'#3fd6ff',2,5,.2);}}}}   // BA at max range: shock all round, then blink home
  else if(m===0){const L=SO_HELD.clone().lerp(SO_AIMP,V.aw);
    let Lp=L;
    const A=o.soAct;if(A){if(now-A.t0>A.T*1000+50)o.soAct=null;else{Lp=soActLocal(A,now,L);hot=Math.max(hot,1);}}
    want=soLocal(o,Lp);
    if(V.pwk>.001){const a=V.oa,O=SO_AUO,c=simOf(o.g.position),R=SAURA.v.r*O.rk,px=c.x+Math.cos(a)*R,py=c.y+Math.sin(a)*R;   // powered Aura (user round 3): orbit in the world, half way out inside the aura ring
      want.lerp(_soQ.set(tx(px),o.g.position.y+O.y+O.bob*Math.sin(a*2.3),tz(py)),soEase(V.pwk));hot=3*V.pwk;}
    const W=o.soOvW;if(W&&now-W.t0<W.T*1000+200){const k=soEO((now-W.t0)/1000/W.T),r=.7*(1-k),a=k*12.6;want.lerp(W.P,k);want.x+=Math.cos(a)*r;want.z+=Math.sin(a)*r;hot=2;}   // Overload: spiral up in front
    if(V.ret){const d=want.clone().sub(V.pos),Ld=d.length(),st=110*dt;if(Ld>st+.05){want=V.pos.clone().addScaledVector(d,st/Ld);}else V.ret=0;}}
  else if(m===3){want=soW(S[1],S[2],S[3]);want.y+=.1;wob=0;   // parked: no wobble, still shocking
    const T=o.soTpW;if(T&&now-T.t0<T.T*1000+300){want=T.P0.clone().lerp(T.P1,soEase((now-T.t0)/1000/T.T));hot=3;}   // teleport prep: orb rises
    const B=o.soPB;if(B){const u=(now-B)/450;if(u>=1)o.soPB=null;else{want.y+=.4*Math.sin(Math.PI*u);hot=2;}}}
  else if(m===4){V.ret=1;const sh=soLocal(o,SO_HELD),d=sh.clone().sub(V.pos),Ld=d.length(),st=110*dt;want=Ld>st?V.pos.clone().addScaledVector(d,st/Ld):sh;hot=1;wob=0;}
  else{want=soW(S[1],S[2],S[3]);wob=0;hot=1;}
  // small constant wobble (user: up/down/left/right, not much, all the time — except parked)
  V.wb+=((wob?1:0)-V.wb)*Math.min(1,dt*6);
  if(V.wb>.01){const s=V.wb;want.x+=(Math.sin(t*1.9)*.05+Math.sin(t*4.7+1)*.018)*s;want.y+=(Math.sin(t*2.6+.5)*.055+Math.sin(t*6.1)*.015)*s;want.z+=(Math.cos(t*1.5+2)*.05+Math.sin(t*5.3+3)*.016)*s;}
  if(!V.has){V.pos.copy(want);V.has=1;}else V.pos.copy(want);
  V.g.position.copy(V.pos);
  // scale: parked a bit bigger, relay shrink → swell, aim charge pulse
  let sc=m===3?1.2:1;const R=o.soRel;
  if(R){const k=(now-R.t0)/1000/R.T;if(k<1)sc*=k<.55?1-.55*soEase(k/.55):.45+1.6*soEase((k-.55)/.45);else if(k<1.6)sc*=lerp(2.05,1.2,soEase((k-1)/.6));else o.soRel=null;}
  if(aim&&m===0)sc*=1.12+.1*Math.sin(t*22);
  if(V.kick>0){V.kick=Math.max(0,V.kick-dt/.28);sc*=1+.9*V.kick*V.kick;V.gl=Math.max(V.gl,.06*V.kick);}   // laser fire: orb pops big then settles
  if(o.soPB)sc*=1.25;
  if(V.pwk>0)sc*=1+.7*V.pwk;   // powered Aura: bigger orb so the orbit reads
  V.sc+=(sc-V.sc)*Math.min(1,dt*(R||V.kick>0?40:12));V.g.scale.setScalar(V.sc);
  // flicker: parked last 1 s, glitch window
  let vis=1;if(m===3&&S[4]<=10)vis=Math.random()<.35?.25:1;
  V.gl=Math.max(0,V.gl-dt);const gl=V.gl>0;
  V.u.uT.value=t%100;V.u.uA.value=vis*(gl&&Math.random()<.5?.2:1);V.u.uHot.value=hot*.5;
  V.glow.material.opacity=(.32+hot*.06)*vis;V.halo.material.opacity=(aim?.28:.16)*vis;V.core.material.opacity=(.22+.12*Math.sin(t*31))*vis;
  for(const s of V.slices){s.visible=gl;if(gl){s.position.set(rnd(-.4,.4),rnd(-.28,.28),rnd(-.1,.1));s.scale.set(rnd(.5,1.1),rnd(.05,.11),1);s.material.opacity=rnd(.5,1);}}
  if(V.root.visible)soOrbShock(V,dt,hot+(aim?1:0),vis);
  if(V.root.visible&&V.pwk>.5)soOrbAuraShock(o,V,dt);
  // trail while flying (and while orbiting in the powered Aura)
  const fly=m===1||m===2||m===4||V.ret||V.pwk>.3||(o.soFl&&now-o.soFl.t0<o.soFl.T*1000);
  const H=V.hist;H.push(V.pos.clone());const HN=V.pwk>.3?SO_AUO.hist:16;while(H.length>HN)H.shift();if(!fly&&H.length>1)H.splice(0,Math.min(H.length-1,3));
  V.trail.visible=H.length>2&&(fly||H.length>3);
  if(V.trail.visible){const n=H.length,P=[];for(let i=0;i<16;i++)P.push(H[Math.min(n-1,Math.floor(i/15*(n-1)))]);
    const tw=lerp(.12,SO_AUO.tw,V.pwk);V.trail.set(P,u=>tw*Math.pow(u,V.pwk>.3?.7:1.3),(u,c)=>c.copy(SO_C.deep).lerp(SO_C.cyan,u).multiplyScalar((1.5-.3*V.pwk)*u));}   // powered Aura: long thick swirl ring
  soBeaconView(V,S,p.id===NET.myId,dt,t);
  soAuraView(o,S,dt,now);soShieldView(o,p,S,dt,now);
  soPose(o,p,S,dt,now);soRunPose(o,p,S,dt,now);
}
// procedural poses (after castPose / lateSkillPose so they win): teleport prep + arrival, aim stance + laser recoil
function soPose(o,p,S,dt,now){const V=o.soV,t=now/1000;
  const P=o.soTpP,A=o.soTpA;
  if(P){const u=(now-P.t0)/1000;if(u>P.T+.4){o.soTpP=null;}else{o.caN=null;
    // prep (user): ready-to-run, body twisted to the left, one leg lifted out to the side; quick coil with a small overshoot, then hold (tremble)
    const k=u<.12?soEase(u/.12)*.35:u<.26?.35+.75*soEO3((u-.12)/.14):1.1-.1*soEase((u-.26)/.1),tr=Math.sin(now/21)*.015*(u>.3?1:0);
    o.b.rotation.y=lerp(o.b.rotation.y,.85,clamp(k,0,1.1))+tr;o.b.rotation.x+=.28*k;o.b.rotation.z=-.12*k;o.b.position.y-=.14*k;
    o.armR.rotation.x=lerp(o.armR.rotation.x,.75,k);o.armR.rotation.z=lerp(o.armR.rotation.z,-.35,k);
    o.armL.rotation.x=lerp(o.armL.rotation.x,-1.35,k);o.armL.rotation.z=lerp(o.armL.rotation.z,.25,k);
    o.legs[1].rotation.z=lerp(o.legs[1].rotation.z,-.95,k);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,-.35,k);
    o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,.25,k);o.legs[0].rotation.z=lerp(o.legs[0].rotation.z,.12,k);
    o.caJ=[.75*k,1.05*k,1.3*k];return;}}
  if(A){const u=(now-A)/1000;if(u>.85){o.soTpA=null;}else{o.caN=null;
    // arrival (user): arms and legs flung out sideways, fully stretched; snap open with overshoot, hold, ease back
    const k=u<.07?soEO3(u/.07)*1.12:u<.16?1.12-.12*soEase((u-.07)/.09):u<.5?1:1-soEase((u-.5)/.35);
    o.armR.rotation.x=lerp(o.armR.rotation.x,-.15,k);o.armR.rotation.z=lerp(o.armR.rotation.z,-1.55,k);
    o.armL.rotation.x=lerp(o.armL.rotation.x,-.15,k);o.armL.rotation.z=lerp(o.armL.rotation.z,1.55,k);
    o.legs[0].rotation.z=lerp(o.legs[0].rotation.z,.62,k);o.legs[1].rotation.z=lerp(o.legs[1].rotation.z,-.62,k);o.legs[0].rotation.x*=1-Math.min(1,k);o.legs[1].rotation.x*=1-Math.min(1,k);
    o.b.rotation.x-=.12*k;o.b.position.y+=.05*k;o.caJ=[0,0,0];return;}}
  if(!V||V.aw<.01)return;
  // aim stance (user round 3: staff held straight out forward): right arm + staff level at the target, right shoulder leads,
  // left hand braced back at the hip, legs staggered wide; laser kicks the staff up and rocks the body back, then it settles
  const w=V.aw,R=o.soRec?clamp(1-(now-o.soRec)/420,0,1):0,rk=R*R,br=.015*Math.sin(t*2.6);
  o.caN=null;
  o.b.rotation.y=lerp(o.b.rotation.y,SO_AIMBY+.3*rk,w);o.b.rotation.x+=(.08-.3*rk)*w;o.b.position.y-=.05*w;
  o.armR.rotation.x=lerp(o.armR.rotation.x,-1.5-.8*rk+br,w);o.armR.rotation.z=lerp(o.armR.rotation.z,SO_AIMRZ,w);
  o.armL.rotation.x=lerp(o.armL.rotation.x,.35+.15*rk,w);o.armL.rotation.z=lerp(o.armL.rotation.z,.45,w);
  if((o.vsp||0)<.6){o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,-.34,w*.8);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,.3,w*.8);o.legs[0].rotation.z=lerp(o.legs[0].rotation.z,.16,w*.8);o.legs[1].rotation.z=lerp(o.legs[1].rotation.z,-.14,w*.8);}
  o.caJ=[.3*w,.2*w,.25*w];}
// Storm Aura "Naruto run" (user 2026-12-08): crouch + arms whip back, then far-forward lean, straight arms trailing back, fast long strides, brake on the end
const SO_RUN={pose:false,lean:.95,spine:.7,wrap:.4,arm:1.0,armZ:.22,leg:1.0,hz:3.3,head:.62,t1:.16,t2:.36,t3:.62,out:.5};
const _soRq=new THREE.Quaternion(),_soRx=new THREE.Vector3(1,0,0),_soRv=new THREE.Vector3(),_soRb=new THREE.Vector3();
function soRunPose(o,p,S,dt,now){
  const on=!!S&&p.al&&!p.dn&&S[6]>0;let R=o.soRn;
  if(!R){if(!on)return;R=o.soRn={t:0,off:0,W:0,ph:0,mv:0,pp:new THREE.Vector3(),has:0,sp:0};}
  if(on){R.t+=dt;R.off=0;}else R.off+=dt;
  if(!on&&R.off>SO_RUN.out){o.soRn=null;return;}
  const C=SO_RUN,t=R.t,off=R.off,e=soEase,eo=soEO;
  const wOut=on?1:1-e(off/C.out),Win=e(t/.07),W=Win*wOut;R.W=W;
  // anticipation: sit back and low, arms swing forward (coil) -> whip back with overshoot -> settle into the run
  let lean,arm,y,amp;
  if(t<C.t1){const k=e(t/C.t1);lean=-.2*k;arm=-.75*k;y=-.2*k;amp=0;}
  else if(t<C.t2){const k=eo((t-C.t1)/(C.t2-C.t1));lean=lerp(-.2,C.lean*1.18,k);arm=lerp(-.75,C.arm*1.55,k);y=lerp(-.2,-.1,k);amp=e((t-C.t1)/(C.t2-C.t1)*.8);}
  else{const k=e((t-C.t2)/(C.t3-C.t2));lean=lerp(C.lean*1.18,C.lean,k);arm=lerp(C.arm*1.55,C.arm,k);y=lerp(-.1,-.08,k);amp=lerp(.8,1,k);}
  if(!on){const b=Math.sin(Math.PI*clamp(off/(C.out*.7),0,1));lean=lean*wOut-.28*b;arm=arm*wOut-.55*b;y=y*wOut-.08*b;amp*=wOut;}   // brake: rock back, arms swing forward, settle
  // moving factor + stride phase (speed from the drawn position)
  const gp=o.g.position;if(R.has){const d=Math.hypot(gp.x-R.pp.x,gp.z-R.pp.z)/Math.max(dt,1e-3);R.sp+=(d-R.sp)*Math.min(1,dt*10);}R.pp.copy(gp);R.has=1;
  const mv=clamp((R.sp-.8)/3,0,1);R.mv+=(mv-R.mv)*Math.min(1,dt*12);const m=R.mv;
  R.ph+=dt*Math.PI*2*C.hz*(.55+.45*m)*(m>.05?1:0);
  const s=Math.sin(R.ph),c=Math.cos(R.ph);
  const A=C.leg*amp,thR=lerp(.32,A*s,m),thL=lerp(-.28,-A*s,m);
  const kR=lerp(.5,.3+1.0*Math.max(0,-c),m)*Math.min(1,.4+amp),kL=lerp(.45,.3+1.0*Math.max(0,c),m)*Math.min(1,.4+amp);
  const bob=(-.045*Math.cos(2*R.ph))*m*amp,fl=.045*s*m;
  if(SO_RUN.pose){   // own Naruto-run body pose (off: user 2026-12-08 wants the Leafveil run pose, js/68-nature-kit-view nkRunPose)
  const Rr=o.armR.rotation,Ll=o.armL.rotation,lg=o.legs;
  o.b.rotation.x=lerp(o.b.rotation.x,lean*(1-C.spine)+.04*Math.sin(R.ph*2)*m,W);
  o.b.rotation.y+=.1*s*m*W;o.b.rotation.z=lerp(o.b.rotation.z,.05*s*m,W);o.bz=1;
  o.b.position.y+=(y+bob)*W;
  Rr.x=lerp(Rr.x,arm,W);Ll.x=lerp(Ll.x,arm,W);
  Rr.z=lerp(Rr.z,-C.armZ-fl*.5,W);Ll.z=lerp(Ll.z,C.armZ-fl*.5,W);
  lg[0].rotation.x=lerp(lg[0].rotation.x,thR,W);lg[1].rotation.x=lerp(lg[1].rotation.x,thL,W);
  lg[0].rotation.z=lerp(lg[0].rotation.z,-.06,W);lg[1].rotation.z=lerp(lg[1].rotation.z,.06,W);
  o.caJ=[kR*W,kL*W,0];o.caN=null;
  // late (after dashPose / rigSync): bend the waist (spine + chest) so the hips and robe stay natural, head up; hem pulled in a bit
  {const pf=o.lateFxPose,cw=C.wrap*W,sp=lean*C.spine*W,hp=-C.head*Math.max(0,lean/C.lean)*W;
    let B=o.soB;if(!B||B.m!==o.fileModel){B=o.soB={m:o.fileModel,l:o.fileModel?['spine','chest','head'].map(n=>{const b=o.fileModel.getObjectByName(n);return b?{b,rest:b.quaternion.clone()}:null;}):[]};}
    o.lateFxPose=()=>{if(pf)pf();o.clWrap=Math.max(o.clWrap||0,cw);
      B.l.forEach((k,i)=>{if(!k)return;const a=i===2?hp:sp*(i?.5:.5);k.b.quaternion.copy(k.rest).multiply(_soRq.setFromAxisAngle(_soRx,a));});};}
  }
  // crackling sparks + thin bolts trailing from hands and feet
  if(W>.5&&m>.3&&o.fileModel&&o.g.visible!==false){
    const dx=gp.x-(R.lx??gp.x),dz=gp.z-(R.lz??gp.z);R.lx=gp.x;R.lz=gp.z;const dl=Math.hypot(dx,dz);
    if(dl>.002){_soRv.set(-dx/dl,0,-dz/dl);   // trail = opposite to the travel
      R.bt=(R.bt||0)-dt;
      for(const nm of ['hand_R','hand_L','foot_R','foot_L']){const B=o.soRb&&o.soRb.m===o.fileModel?o.soRb.b:(o.soRb={m:o.fileModel,b:{}}).b;
        const bn=B[nm]||(B[nm]=o.fileModel.getObjectByName(nm));if(!bn)continue;bn.getWorldPosition(_soRb);
        const hand=nm[0]==='h',q=simOf(_soRb);
        if(Math.random()<(hand?.55:.35)*Math.min(1,dt*60)){burst(q.x,q.y,Math.random()<.5?'#bff6ff':'#2be6ff',1,hand?26:20,.28,hand?2.4:2,{h:_soRb.y,vh:[-.3,.9],g:0,a:Math.atan2(_soRv.z,_soRv.x),spread:.9});}
        if(hand&&R.bt<=0){const a=_soRb.clone(),b=_soRb.clone().addScaledVector(_soRv,rnd(.7,1.15));b.y+=rnd(-.12,.12);soBoltP(soJag(a,b,6,.14),.07,.035,.04);}}
      if(R.bt<=0)R.bt=.045;}}
}
let SO_AIMBY=.5,SO_AIMRZ=-.35;   // body turn (right shoulder forward) + right arm in toward the centre line
// aim camera (js/31 cameraFrame): eased in/out zoom over the right shoulder, character far left, focus up at the orb
let SO_AIMF=-9,SO_AIMU=0;const SO_AIMFR={dist:4.7,h:2.05,side:.25,k:80};
function stormAimFrame(){if(SO_AIMW<.001)return null;const b=CAM_FRAMES.base,w=SO_AIMW;
  SO_AIMFR.dist=lerp(b.dist,3.3,w);SO_AIMFR.h=lerp(b.h,2.75,w);SO_AIMFR.side=lerp(b.side,.74,w);return SO_AIMFR;}
// drop orb views of players that are gone + my aim camera ease (runs from updateStormV every frame)
function stormOrbGlobalTick(dt){SO_FR++;const now=SO_NOW;
  {const me=VIEW.cur&&VIEW.cur.P.find(q=>q.id===NET.myId),on=!!(me&&me.al&&me.so&&me.so[5]>0&&SO_FR-SO_AIMF<4);
    SO_AIMU=clamp(SO_AIMU+(on?dt/.38:-dt/.32),0,1);SO_AIMW=SO_AIMU*SO_AIMU*(3-2*SO_AIMU);GRADEU.uAimV.value=SO_AIMW*.9;}   // dark screen edges while aiming (user)   // smoothstep in/out (user: smooth keyframe ease)
  for(const [id,b] of SO_ALL){const o=b.o,V=o.soV;if(!V||SO_FR-V.fr>30||PM3.get(id)!==o){if(V){soDrop(V.root);o.soV=null;}soAuraView(o,null,0,now);soShieldView(o,null,null,0,now);SO_ALL.delete(id);}}}

// ---------------- terrain-hugging disc (aura / shield rings / strike cracks) ----------------
const SO_DISC_VS='varying vec2 vUv;varying vec2 vQ;attribute vec2 q;void main(){vUv=uv;vQ=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
function soDiscMesh(fs,NR,NS,uni){const g=new THREE.BufferGeometry(),n=(NR+1)*(NS+1),P=new Float32Array(n*3),U=new Float32Array(n*2),Q=new Float32Array(n*2),ix=[];
  for(let i=0;i<=NR;i++)for(let s=0;s<=NS;s++){const v=i*(NS+1)+s,a=s/NS*6.2832,r=i/NR;U[v*2]=s/NS;U[v*2+1]=r;Q[v*2]=Math.cos(a)*r;Q[v*2+1]=Math.sin(a)*r;if(i<NR&&s<NS){const b=v+NS+1;ix.push(v,b,v+1,v+1,b,b+1);}}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('q',new THREE.BufferAttribute(Q,2));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign({uT:{value:0},uA:{value:0},uP:{value:0},uK:{value:0}},uni||{}),vertexShader:SO_DISC_VS,fragmentShader:fs,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false}));
  m.renderOrder=6;m.frustumCulled=false;m.NR=NR;m.NS=NS;return m;}
function soDiscSet(m,cx,cy,R,lift){if(m.cx!==undefined&&Math.abs(m.cx-cx)<.6&&Math.abs(m.cy-cy)<.6&&m.R===R)return;m.cx=cx;m.cy=cy;m.R=R;
  const P=m.geometry.attributes.position.array,NR=m.NR,NS=m.NS;
  for(let i=0;i<=NR;i++){const r=R*i/NR;for(let s=0;s<=NS;s++){const a=s/NS*6.2832,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r,v=(i*(NS+1)+s)*3;P[v]=tx(x);P[v+1]=GY(x,y)+(lift||.07)+.03*i/NR;P[v+2]=tz(y);}}
  m.geometry.attributes.position.needsUpdate=true;}

// ground shock (user round 3: real lightning, not a flat sticker): angular zigzag lying just above the ground, drawn with the
// bolt system (glow layers + flicker); random length (some long, mostly short), thick
function soShape(len){const n=Math.min(12,4+Math.round(len/18)),T=[],St=[];let sg=Math.random()<.5?1:-1;for(let i=0;i<n;i++){T.push(sg*rnd(.35,.85));sg=-sg;St.push(rnd(.65,1.35));}return {n,T,St,wh:Math.random()<.55};}
// draw one shape; grow 0..1 = how much of it is out (arc crawls out from its start), jit = flicker wobble on the corners
function soStrokeS(x,y,an,len,W,life,lift,S,grow,jit){const n=S.n,m=Math.max(2,Math.ceil(n*(grow==null?1:grow))),P=[];let px=x,py=y;
  for(let i=0;i<m;i++){P.push(new THREE.Vector3(tx(px),GY(px,py)+(lift||.3)+rnd(-.03,.06),tz(py)));const a=an+S.T[i]+(jit?rnd(-jit,jit):0),st=len/(n-1)*S.St[i]*(jit?rnd(.85,1.15):1);px+=Math.cos(a)*st;py+=Math.sin(a)*st;}
  const c=Math.max(2,Math.ceil(m/3));   // thin start -> thick end: 3 pieces, each wider
  for(let k=0;k<3;k++){const s0=Math.min(m-2,k*(c-1)),s1=k===2?m:Math.min(m,s0+c);if(s1-s0<2)continue;const o=soBoltP(P.slice(s0,s1),life,W*(.4+.3*k),.02,S.wh);
    o.gk=.26;const cmp=TBA[TBA.length-2];if(cmp&&cmp.path!==o.path)cmp.gk=.26;}   // small halo: a line, not a white blob
  return [px,py];}
function soStroke(x,y,an,len,W,life,lift){const q=Math.random();len*=q<.3?rnd(.3,.55):q<.75?rnd(.8,1.2):rnd(1.5,2);return soStrokeS(x,y,an,len,W,life,lift,soShape(len),1,0);}
// aura arcs (user round 5: not sliding lines, not random pops): electric arcs anchored between two ground points, arching up a
// little, re-jagging every few frames between the SAME two points (that is how real arcs flicker); glowing contact spots at
// both ends; when one dies the next often hops on from its end. Some arcs run along the rim.
function soArcNew(R,rim,from){let A,B;
  if(rim){const a0=rnd(0,6.283),da=rnd(.18,.4)*(Math.random()<.5?1:-1),rr=R*rnd(.94,.99);A=[Math.cos(a0)*rr,Math.sin(a0)*rr];B=[Math.cos(a0+da)*rr,Math.sin(a0+da)*rr];}
  else{if(from&&Math.hypot(from[0],from[1])<R*.85)A=from;else{const a=rnd(0,6.283),d=Math.sqrt(Math.random())*.85*R;A=[Math.cos(a)*d,Math.sin(a)*d];}
    const q=Math.random(),len=R*(q<.35?rnd(.16,.26):q<.8?rnd(.28,.42):rnd(.46,.62));
    for(let k=0;k<8;k++){const an=rnd(0,6.283);B=[A[0]+Math.cos(an)*len,A[1]+Math.sin(an)*len];if(Math.hypot(B[0],B[1])<R*.92)break;}}
  const L=Math.hypot(B[0]-A[0],B[1]-A[1])*S3;
  return {A,B,rim,h:rim?rnd(.05,.15):Math.min(.7,L*rnd(.12,.25)),n:Math.min(11,5+Math.round(L/.8)),W:rim?rnd(.07,.1):rnd(.09,.14),t:0,L:rnd(.22,.5),fT:0,k:0,thick:Math.random()<.5};}
function soArcDraw(cx,cy,a,fade){const x1=cx+a.A[0],y1=cy+a.A[1],x2=cx+a.B[0],y2=cy+a.B[1],n=a.n,P=[];let sg=Math.random()<.5?1:-1;
  const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
  let w=0;for(let i=0;i<n;i++){const u=i/(n-1);w=w*.35+l*rnd(.04,.1)*(Math.random()<.5?1:-1);const e=(i===0||i===n-1)?0:w*(.5+.5*Math.sin(Math.PI*u)),px=x1+dx*u+nx*e,py=y1+dy*u+ny*e;   // random-walk kinks, not a sawtooth
    P.push(new THREE.Vector3(tx(px),GY(px,py)+.3+Math.sin(Math.PI*u)*a.h*rnd(.7,1.2),tz(py)));}
  const c=Math.max(2,Math.ceil(n/3));for(let k=0;k<3;k++){const s0=Math.min(n-2,k*(c-1)),s1=k===2?n:Math.min(n,s0+c);if(s1-s0<2)continue;
    const kk=a.thick?k:2-k,o=soBoltP(P.slice(s0,s1),.06,a.W*(.45+.3*kk)*(.6+.4*fade),.02,a.k%3!==0);   // thin end -> thick end
    o.gk=.22;const cmp=TBA[TBA.length-2];if(cmp&&cmp.path!==o.path)cmp.gk=.22;}
  if(n>=7&&Math.random()<.5){const m=Math.floor(rnd(2,n-2)),S=simOf(P[m]),fa=Math.atan2(dy,dx)+(Math.random()<.5?1:-1)*rnd(.5,1.1),fl=l*rnd(.15,.3),Q=[P[m]];let fx=S.x,fy=S.y;   // small side fork
    for(let j=1;j<4;j++){const aa=fa+rnd(-.5,.5);fx+=Math.cos(aa)*fl/3;fy+=Math.sin(aa)*fl/3;Q.push(new THREE.Vector3(tx(fx),P[m].y+(GY(fx,fy)-GY(S.x,S.y))-.05*j,tz(fy)));}
    const o=soBoltP(Q,.05,a.W*.4*fade,.02,true);o.gk=.2;}
  if(a.k%3===1){soFlash(P[0],.22*fade,'#bff4ff',.07,1);soFlash(P[n-1],.22*fade,'#bff4ff',.07,1);}}   // contact spots
function soArcPw(a){a.W*=1.3;a.h*=1.5;a.L*=.75;a.pw=1;return a;}   // powered Aura arc: thicker, taller, flickers faster
function soArcs(r,cx,cy,R,dt,N,NR,pw){const A=r.arcs||(r.arcs=[]);if(A.length>N+NR)A.length=N+NR;
  while(A.length<N+NR){const rim=A.length>=N,x=soArcNew(R,rim);x.t=-rnd(0,pw?.15:.4);A.push(pw?soArcPw(x):x);}
  for(let i=0;i<A.length;i++){const a=A[i];a.t+=dt;if(a.t<0)continue;
    a.fT-=dt;if(a.fT<=0){a.fT=rnd(.03,.045);a.k++;const fade=Math.min(1,a.t/.05,(a.L-a.t)/.08);if(fade>0&&Math.random()<.92)soArcDraw(cx,cy,a,fade);}
    if(a.t>=a.L){const nx=soArcNew(R,a.rim,!a.rim&&Math.random()<.45?a.B:null);nx.t=-rnd(0,a.rim?.25:.12)*(pw?.4:1);A[i]=pw?soArcPw(nx):nx;}}}
// ---------------- aura (ref 1: soft light-blue disc, bright rim, lightning inside + along the rim) ----------------
// uK = powered (orb held): brighter fill/rim, faster rim flicker, waves racing out from the centre all the time
const SO_AURA_FS=`uniform float uT,uA,uP,uK;varying vec2 vUv;varying vec2 vQ;
void main(){float r=vUv.y;float fill=(.24+.22*pow(r,2.))*(1.-uK*.25);   // powered: darker fill so the racing rings + rim read
  float rim=(exp(-pow((r-.975)*60.,2.))*1.6+exp(-pow((r-.97)*11.,2.))*.42)*(1.+uK*.4);
  float wave=uP*exp(-pow((r-(1.-uP*.95))*9.,2.))*.45;
  float run=uK*(exp(-pow((r-fract(uT*1.8))*30.,2.))+exp(-pow((r-fract(uT*1.8+.5))*30.,2.)))*.22*(1.-r*.5);
  float seg=.82+.18*sin(vUv.x*6.2832*26.-uT*(3.+uK*16.))*sin(vUv.x*6.2832*7.+uT*(1.3+uK*6.));
  float edge=1.-smoothstep(.985,1.,r);
  vec3 c=mix(vec3(.04,.4,1.3),vec3(.03,.32,1.4),uK)*(fill*(1.+uP*.3)+wave+run)*edge+vec3(.55,.92,1.35)*rim*seg;
  gl_FragColor=vec4(c,clamp((fill*(1.+uP*.3)+wave+run)*edge*.9+rim*seg,0.,1.)*uA);}`;
function soAuraOne(A,key,cx,cy,R,dt,now,pw){let r=A[key];if(!r){r=A[key]={m:soDiscMesh(SO_AURA_FS,12,96),T:0,T2:0};scene.add(r.m);}soAdd(r.m);
  soDiscSet(r.m,cx,cy,R,.08);const u=r.m.material.uniforms;u.uT.value=now/1000%100;u.uA.value=A.f;u.uP.value=A.pulse||0;u.uK.value=pw?A.f:0;
  if(A.f<.3)return;
  soArcs(r,cx,cy,R,dt,Math.max(10,Math.round(11*R/280))+(pw?2:0),pw?4:3,pw);   // living arcs inside (powered: more, thicker)
}
function soAuraView(o,S,dt,now){const A=o.soAu||(o.soAu={f:0});const on=S&&S[6]>0,pw=on&&S[6]>=2000,orb=on&&!pw&&S[6]>=1000;
  A.f+=((on&&(!A.t0||now>A.t0)?1:0)-A.f)*Math.min(1,dt*8);A.pulse=Math.max(0,(A.pulse||0)-dt*2.2);
  if(!on&&A.f<.02){for(const k of ['me','orb'])if(A[k]){soDrop(A[k].m);A[k]=null;}return;}
  const R=SAURA.v.r,me=simOf(o.g.position);soAuraOne(A,'me',me.x,me.y,R,dt,now,pw);
  if(orb&&o.soV){const q=simOf(o.soV.pos);soAuraOne(A,'orb',q.x,q.y,R,dt,now);}else if(A.orb){soDrop(A.orb.m);A.orb=null;}}
// pulse: bright branches race from the centre out to the rim
function soAuraPulse(x,y,R){for(let i=0;i<10;i++){const a=soArcNew(R,false);a.W*=1.5;a.h*=1.3;later(rnd(0,.06),()=>{for(let f=0;f<4;f++)later(f*.04,()=>{a.k++;soArcDraw(x,y,a,f<3?1:.5);});});}FX.flashLight(x,y,.6,'#3fd6ff',3,R*S3*1.6,.25);}   // burst of strong arcs
// powered pulse (orb held): 2 waves of thick arcs, the orb slams bolts into the ground all round, ground branches race to the rim, sparks, jolt
function soAuraPulsePw(x,y,R,P,mine){const F=natFx(),g=GY(x,y);
  for(let w=0;w<2;w++)later(w*.09,()=>{for(let i=0;i<(w?5:9);i++){const a=soArcNew(R,false);a.W*=w?1.3:1.7;a.h*=1.8;later(rnd(0,.05),()=>{for(let f=0;f<5;f++)later(f*.035,()=>{a.k++;soArcDraw(x,y,a,f<4?1:.5);});});}});   // few + thick, not a white sheet
  if(P)for(let i=0;i<4;i++){const an=i/4*6.283+rnd(-.4,.4),d=R*rnd(.45,.9),E=soW(x+Math.cos(an)*d,y+Math.sin(an)*d,.05);later(i*.015,()=>soBranch(P.clone(),E,10,.6,.12,.09,1,i===0));}
  soGroundBranches(x,y,R,5,.14,.07,.12,false);ring(x,y,'#4fd8ff',R,.3,.15);
  const C=new THREE.Vector3(tx(x),g+1,tz(y));if(P)soFlash(P,1.1,'#bff6ff',.09,.9);F.sparks(C,14,R*S3*.8,'#dff8ff','#2bd6ff',{life:.45,size:1,g:.3});
  FX.flashLight(x,y,1,'#3fc8ff',2.2,R*S3*1.6,.25);if(mine){screenKick(.3);shake(2.5);}else if(soNear(x,y,500))shake(1.2);}

// ---------------- Overload dome (crisp: few distinct jagged lines, brighter than the dome) ----------------
const SO_DOME_FS=`uniform float uT,uA,uCr,uSeed,uHot;uniform vec3 uC1,uC2;varying vec3 vP,vN,vV;
vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
vec2 vor(vec3 x){vec3 p=floor(x),f=fract(x);float d1=8.,d2=8.;vec3 c1=vec3(0),c2=vec3(0),r1=vec3(0),r2=vec3(0);
  for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 b=vec3(float(i),float(j),float(k)),r=b-f+h3(p+b);float d=dot(r,r);
    if(d<d1){d2=d1;c2=c1;r2=r1;d1=d;c1=p+b;r1=r;}else if(d<d2){d2=d;c2=p+b;r2=r;}}
  return vec2(dot(.5*(r1+r2),normalize(r2-r1)),hs(c1+c2));}
void main(){vec3 n=normalize(vP);float fr=1.-abs(dot(normalize(vN),vV));
  vec3 q=n*2.4+uSeed;q+=.06*sin(q.yzx*19.+uSeed)+.03*sin(q.zxy*41.);   // small kinks = jagged lightning, not smooth cells
  vec2 v=vor(q);float keep=step(.45,v.y);float e=v.x,aa=fwidth(e);
  float core=(1.-smoothstep(.016,.016+aa*1.5,e))*keep,glow=exp(-e*14.)*keep;
  float rev=clamp(smoothstep(1.08-uCr*1.25,1.16-uCr*1.25,n.y+.1)+step(.999,uCr),0.,1.);   // lines run from the top down
  float fl=.9+.1*sin(uT*53.+hs(floor(q*3.))*40.);
  float top=pow(max(n.y,0.),8.),base=smoothstep(.0,.04,n.y)*(1.-smoothstep(.0,.16,n.y));
  vec3 c=uC1*(.3+fr*1.1)+uC2*base*.5;c=mix(c,vec3(.55,1.2,1.6),glow*rev);c=mix(c,vec3(2.,2.,2.),core*rev*fl);c=mix(c,vec3(1.4,1.8,2.),clamp(top*1.2,0.,1.));
  float a=clamp(.14+fr*.5+base*.45+glow*rev*.9+core*rev+top*.7,0.,1.)*uA;
  gl_FragColor=vec4(c,a);}`;
function soDomeGeo(){if(!_soDomeG){_soDomeG=new THREE.SphereGeometry(1,96,48,0,Math.PI*2,0,Math.PI/2);_soDomeG.userData.keep=true;}return _soDomeG;}
function soShardGeo(){if(_soShardG)return _soShardG;const s=new THREE.Shape();s.moveTo(-.22,0);s.quadraticCurveTo(-.16,.58,.2,1.02);s.quadraticCurveTo(.04,.6,.24,.0);s.lineTo(.08,.05);s.lineTo(-.22,0);
  const g=new THREE.ShapeGeometry(s,8),P=g.attributes.position,col=new Float32Array(P.count*3),a=new THREE.Color('#2f6dff'),b=new THREE.Color('#f2f8ff'),c=new THREE.Color();
  for(let i=0;i<P.count;i++){c.copy(a).lerp(b,clamp(P.getY(i)*1.25,0,1));col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(col,3));g.userData.keep=true;_soShardG=g;return g;}
function soRocks(){if(!_soRockG){_soRockG=new THREE.IcosahedronGeometry(.16,0);_soRockG.userData.keep=true;_soRockM=new THREE.MeshStandardMaterial({color:'#1f222b',roughness:.95,flatShading:true});_soRockM.userData.keep=true;}return [_soRockG,_soRockM];}
function soDebris(base,Rw,n,sp){const F=natFx(),[rg,rm]=soRocks(),rocks=[];for(let i=0;i<n;i++){const m=new THREE.Mesh(rg,rm),an=rnd(0,6.283),v=rnd(.6,1)*sp;m.position.copy(base).add(new THREE.Vector3(Math.cos(an)*Rw*rnd(.1,.6),.3,Math.sin(an)*Rw*rnd(.1,.6)));
    m.scale.setScalar(rnd(.6,1.7));m.castShadow=true;scene.add(m);rocks.push({m,v:new THREE.Vector3(Math.cos(an)*v,rnd(4,9),Math.sin(an)*v),r:new THREE.Vector3(rnd(-9,9),rnd(-9,9),rnd(-9,9))});}
  F.clip(1.3,(t,dt)=>{for(const r of rocks){r.v.y-=20*dt;r.m.position.addScaledVector(r.v,dt);r.m.rotation.x+=r.r.x*dt;r.m.rotation.y+=r.r.y*dt;const q=simOf(r.m.position),gy=GY(q.x,q.y);if(r.m.position.y<gy+.08){r.m.position.y=gy+.08;r.v.multiplyScalar(.4);r.v.y=Math.abs(r.v.y)*.3;}if(t>.9)r.m.scale.multiplyScalar(1-dt*5);}},()=>{for(const r of rocks)scene.remove(r.m);});}
// blades around a ring: white-blue curved (or dark navy petals) bursting out
function soShards(x,y,h,Rw,N,Lk,tilt,dark){const shards=[],sg=soShardGeo();
  for(let i=0;i<N;i++){const an=i/N*Math.PI*2+rnd(-.12,.12),g=new THREE.Group(),m=new THREE.Mesh(sg,dark?new THREE.MeshBasicMaterial({color:'#0b1640',transparent:true,side:THREE.DoubleSide,depthWrite:false}):new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));
    const r=Rw*rnd(.9,1.04),xs=x+Math.cos(an)*r/S3,ys=y+Math.sin(an)*r/S3;g.position.set(tx(xs),GY(xs,ys)+h-.15,tz(ys));g.rotation.y=-an;m.rotation.z=-rnd(tilt[0],tilt[1]);
    const L=rnd(Lk[0],Lk[1]),W=rnd(.9,1.4)*L*.8;m.scale.set(W,.001,1);m.renderOrder=dark?5:7;g.add(m);scene.add(g);shards.push({g,m,L,W,d:rnd(0,.06)});}
  return shards;}
function soShardsTick(shards,t,dt,L){for(const s of shards){const k=soEO((t-s.d)/.09),out=soEase((t-L*.6)/(L*.5));s.m.scale.set(s.W,s.L*Math.max(.001,k)*(1-out*.6),1);s.m.material.opacity=1-out;s.g.position.y-=dt*out*1.2;}}
function soDome(x,y,h,R,tp){const F=natFx(),Rw=R*S3,hs=.82,base=soW(x,y,h);
  const u={uT:{value:0},uA:{value:0},uCr:{value:0},uSeed:{value:rnd(0,40)},uHot:{value:tp?1:0},uC1:{value:new THREE.Color(.015,.09,.6)},uC2:{value:new THREE.Color(.4,.9,1.)}};
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:SO_ORB_VS,fragmentShader:SO_DOME_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const dome=new THREE.Mesh(soDomeGeo(),mat);dome.position.copy(base);dome.renderOrder=8;dome.frustumCulled=false;scene.add(dome);
  const topP=base.clone();topP.y+=Rw*hs*.92;
  const core=soSprite(Rw*.7,'#9ff4ff',1);core.position.copy(topP);scene.add(core);
  const shards=soShards(x,y,h,Rw,tp?20:16,[2.2*(R/180),3.8*(R/180)],[.35,.8]);
  soDebris(base,Rw,tp?18:12,7*(R/180));
  const L=tp?.62:.55,G=.11;let bT=0;
  F.clip(L+.4,(t,dt)=>{const g=soEO(t/G),f=1-soEase((t-L*.45)/(L*.55));
    dome.scale.set(Rw*(.15+.85*g),Rw*hs*(.15+.85*g),Rw*(.15+.85*g));u.uT.value=t;u.uCr.value=clamp((t-.02)/.2,0,1);u.uA.value=Math.max(0,f);
    core.material.opacity=Math.max(0,1-t/(L*.7));core.scale.setScalar(Rw*.7*(1+t*1.5));soShardsTick(shards,t,dt,L);
    bT-=dt;if(bT<=0&&t<L*.6){bT=.055;for(let i=0;i<3;i++){const an=rnd(0,6.283),rr=Rw*rnd(.3,.9);soBranch(topP,soW(x+Math.cos(an)*rr/S3,y+Math.sin(an)*rr/S3,h+.05),10,Rw*.18,.1,.42,1,true);}}
  },()=>{scene.remove(dome);mat.dispose();soDrop(core);for(const s of shards)soDrop(s.g);});
  SHAPES_Q.push({k:'decal',x,y,col:'#000000',s1:R/34,life:4,op:.45});
  soGroundBranches(x,y,R*1.05,10,.2,.1,.1,false);ring(x,y,'#5ce9ff',R*1.1,.4,h+.12);
  FX.flashLight(x,y,h+Rw*.6,'#3fd6ff',tp?7:5,Rw*3.4,.45);FX.flashSprite(x,y,h+Rw*.5,'#bfefff',.18,Rw*.7,.1,2);
  F.sparks(topP,tp?60:40,Rw*1.2,'#e9feff','#2bd6ff',{life:1.2,size:1.7,g:.6});
}

// ---------------- Orb Shot impact (ref 2): sky strike + crown + dark petals + side claws + ground cracks + branches ----------------
const SO_CRACK_FS=`uniform float uT,uA,uP;varying vec2 vUv;varying vec2 vQ;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 vor(vec2 x){vec2 p=floor(x),f=fract(x);float d1=8.,d2=8.;vec2 c1=vec2(0),c2=vec2(0),r1=vec2(0),r2=vec2(0);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=vec2(float(i),float(j)),r=b-f+h2(p+b);float d=dot(r,r);if(d<d1){d2=d1;c2=c1;r2=r1;d1=d;c1=p+b;r1=r;}else if(d<d2){d2=d;c2=p+b;r2=r;}}
  return vec2(dot(.5*(r1+r2),normalize(r2-r1)),hs(c1+c2));}
void main(){float r=length(vQ);vec2 q=vQ*5.+uP;q+=.05*sin(q.yx*23.);
  vec2 v=vor(q);float keep=step(.35,v.y);float aa=fwidth(v.x),core=(1.-smoothstep(.01,.01+aa*1.5,v.x))*keep,glow=exp(-v.x*14.)*keep;
  float rev=1.-smoothstep(uT,uT+.08,r),fade=(1.-smoothstep(.65,1.,r))*uA;
  float disc=exp(-r*r*7.)*.55;
  vec3 c=vec3(.15,.6,1.3)*(glow*.6+disc)+vec3(1.,1.4,1.6)*core;
  gl_FragColor=vec4(c,clamp(glow*.5+core+disc,0.,1.)*rev*fade);}`;
function soStrike(x,y,g,R,mine){const F=natFx(),Rw=R*S3,G=soW(x,y,g+.05);
  // sky bolt: thick white main + 2 re-strikes, flash column
  const top=G.clone().add(new THREE.Vector3(rnd(-1.5,1.5),18,rnd(-1.5,1.5)));
  soBranch(top,G,16,2,.24,.6,3,true);later(.06,()=>soBranch(top.clone().add(new THREE.Vector3(rnd(-1,1),0,rnd(-1,1))),G,14,1.8,.15,.42,2,true));later(.13,()=>soBoltP(soJag(top,G,14,1.6),.12,.34,.5,true));
  const col=soSprite(1,'#bff6ff',1);col.position.copy(G);col.position.y+=8;col.scale.set(1.3,17,1);scene.add(col);F.clip(.22,t=>{const k=t/.22;col.material.opacity=1-k;col.scale.x=1.3*(1-k*.7);},()=>soDrop(col));
  soFlash(G.clone().add(new THREE.Vector3(0,.6,0)),Rw*1.1,'#ffffff',.16,1);
  // crown (cyan blades) + dark petals behind it
  const crown=soShards(x,y,g+.1,Rw*.32,9,[1.5*(R/140),2.3*(R/140)],[.05,.3]),dark=soShards(x,y,g+.05,Rw*.42,11,[1.8*(R/140),2.7*(R/140)],[.5,.9],true);
  F.clip(.75,(t,dt)=>{soShardsTick(crown,t,dt,.45);soShardsTick(dark,t,dt,.55);},()=>{for(const s of crown)soDrop(s.g);for(const s of dark)soDrop(s.g);});
  // side claws: thick zigzags snapping out sideways
  const C=G.clone();C.y+=1.1;for(let i=0;i<5;i++){const an=i/5*6.283+rnd(-.3,.3),E=C.clone().add(new THREE.Vector3(Math.cos(an)*Rw*rnd(.55,.85),rnd(-.4,1.4),Math.sin(an)*Rw*rnd(.55,.85)));soBoltP(soJag(C,E,7,.9),.18,.22,.15,true);}
  // ground: crack disc + branches in 2 waves
  const cd=soDiscMesh(SO_CRACK_FS,10,72);soDiscSet(cd,x,y,R*1.05,.06);cd.material.uniforms.uP.value=rnd(0,50);scene.add(cd);
  F.clip(1.1,t=>{const u=cd.material.uniforms;u.uT.value=Math.min(1.1,t*3.5+.12);u.uA.value=1-soEase((t-.45)/.65);},()=>soDrop(cd));
  soGroundBranches(x,y,R,9,.24,.15,.1,true);later(.12,()=>soGroundBranches(x,y,R*.9,7,.2,.1,.1,false));
  ring(x,y,'#5ce9ff',R,.35,g+.12);SHAPES_Q.push({k:'decal',x,y,col:'#000000',s1:R/34,life:4,op:.5});
  soDebris(G,Rw,8,5);F.sparks(G,34,Rw*1.4,'#e9feff','#2bd6ff',{life:.9,size:1.4,g:.8});
  FX.flashLight(x,y,g+2,'#7fe8ff',7,Rw*3.6,.4);
  soBig(x,y,mine,3.5);if(mine||nearMe(x,y,(R||120)+30))screenRadial(x,y,g+1,.3,.3);if(mine)hitStop(.03);}

// ---------------- Relay Shot (no dome): very bright branches shocking out all round the orb ----------------
function soRelayFx(x,y,h,g,R,mine){const F=natFx(),Rw=R*S3,P=soW(x,y,h);
  const wave=(n,len,w,life)=>{for(let i=0;i<n;i++){const d=new THREE.Vector3(rnd(-1,1),rnd(-.8,.9),rnd(-1,1)).normalize();soBranch(P.clone().addScaledVector(d,.25),P.clone().addScaledVector(d,Rw*len*rnd(.7,1.1)),12,Rw*.14,life,w,1,i%3===0);}};
  wave(11,1,.15,.42);later(.1,()=>wave(8,.85,.11,.38));later(.22,()=>wave(7,.75,.09,.36));later(.36,()=>wave(5,.6,.07,.34));later(.5,()=>wave(4,.5,.06,.3));   // user: last a bit longer, fade out slower
  soGroundBranches(x,y,R,10,.42,.08,.1,false);later(.25,()=>soGroundBranches(x,y,R*.85,7,.36,.06,.1,false));
  for(let i=0;i<6;i++){const an=rnd(0,6.283),rr=R*rnd(.3,.9),E=soW(x+Math.cos(an)*rr,y+Math.sin(an)*rr,g+.05);soBranch(P,E,10,Rw*.12,.34,.13,1,true);}
  soFlash(P,Rw*.45,'#9fdcff',.45,.7);soFlash(P,Rw*.18,'#ffffff',.18,1);
  FX.flashLight(x,y,h,'#bfe8ff',6,Rw*3.8,.8);F.sparks(P,40,Rw*1.3,'#ffffff','#7fd8ff',{life:.9,size:1.5,g:.4});
  if(mine||nearMe(x,y,(R||120)+30)){screenFlash('#cfefff',.12,.12);screenRadial(x,y,h,.45,.35);}soBig(x,y,mine,4.5);if(mine)hitStop(.05);}

// ---------------- Lightning Shield: 2 spinning deep-blue panels with crisp lightning + crawling arcs; orb zone dome ----------------
const SO_SH_FS=`uniform float uT,uA,uRx,uRy,uDome,uHit,uSeed;uniform vec3 uC;varying vec2 vUv;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 vor(vec2 x){vec2 p=floor(x),f=fract(x);float d1=8.,d2=8.;vec2 c1=vec2(0),c2=vec2(0),r1=vec2(0),r2=vec2(0);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=vec2(float(i),float(j)),r=b-f+h2(p+b);float d=dot(r,r);if(d<d1){d2=d1;c2=c1;r2=r1;d1=d;c1=p+b;r1=r;}else if(d<d2){d2=d;c2=p+b;r2=r;}}
  return vec2(dot(.5*(r1+r2),normalize(r2-r1)),hs(c1+c2));}
varying vec3 vN,vV;
void main(){float st=floor(uT*11.);vec2 q=vec2(vUv.x*uRx,vUv.y*uRy)*2.+uSeed;q+=.07*sin(q.yx*17.+st);
  vec2 v=vor(q+vec2(st*.37,st*.21)*.15);float keep=0.;   // flat lines removed: real bolts are drawn on the glass instead
  float aa=fwidth(v.x),core=(1.-smoothstep(.022,.022+aa*1.5,v.x))*keep,glow=exp(-v.x*16.)*keep;
  float ex=min(vUv.x,1.-vUv.x),ey=min(vUv.y,1.-vUv.y);
  float fr=uDome>.5?0.:pow(1.-abs(dot(normalize(vN),normalize(vV))),2.5);   // glass: clear in the middle, bright at grazing angles
  float side=uDome>.5?0.:(1.-smoothstep(0.,.02+fwidth(ex)*1.5,ex))*smoothstep(0.,.12,ey);   // crisp leading edges
  float sideG=uDome>.5?0.:exp(-ex*22.)*smoothstep(0.,.12,ey);
  float band=uDome>.5?0.:exp(-pow((vUv.y-fract(uT*.7))*14.,2.))*.5;   // energy sweep going up
  float fx=uDome>.5?1.:smoothstep(0.,.015,vUv.x)*smoothstep(1.,.985,vUv.x),fy=uDome>.5?smoothstep(1.,.8,vUv.y)*smoothstep(0.,.04,vUv.y):smoothstep(0.,.14,vUv.y)*smoothstep(1.,.86,vUv.y);
  float fl=.85+.15*sin(uT*41.+v.y*30.);
  vec3 c=vec3(.25,.75,1.4)*(fr*1.2+band+sideG*.8+glow*.9)*(1.+uHit)+vec3(1.6,2.,2.2)*(core*fl+side);
  float a=(.05+fr*.5+band*.35+sideG*.6+glow*.45+core*fl+side+uHit*.15)*fx*fy*uA;
  gl_FragColor=vec4(c,clamp(a,0.,1.));}`;
function soShMat(rx,ry,dome){return new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:0},uRx:{value:rx},uRy:{value:ry},uDome:{value:dome?1:0},uHit:{value:0},uSeed:{value:rnd(0,40)},uC:{value:new THREE.Color(.25,.8,1.3)}},
  vertexShader:'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}',fragmentShader:SO_SH_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});}
const SO_SHARC=1.5,SO_SHP=LG_SH.prof.map(([r,y])=>[r*1.18,y]);   // user: a bit further from the body
function soShR(y){const P=SO_SHP;for(let i=1;i<P.length;i++)if(y<=P[i][1]){const k=(y-P[i-1][1])/(P[i][1]-P[i-1][1]);return lerp(P[i-1][0],P[i][0],clamp(k,0,1));}return P[P.length-1][0];}
function soShieldMake(){const g=new THREE.Group(),mats=[];for(const k of [0,1]){const m=soShMat(1.6,1.1,0),me=new THREE.Mesh(new THREE.LatheGeometry(SO_SHP.map(([r,y])=>new THREE.Vector2(r,y)),24,k*Math.PI-SO_SHARC/2,SO_SHARC),m);me.renderOrder=7;me.frustumCulled=false;g.add(me);mats.push(m);}
  const zr=soDiscMesh(SO_AURA_FS,6,72);scene.add(g);return {g,mats,zr};}
// world point on panel k at (u across, y) — LatheGeometry: x = r·sinφ, z = r·cosφ, then the group's spin
function soShPt(H,k,u,y,off){const g=H.p.g,phi=k*Math.PI-SO_SHARC/2+SO_SHARC*u,r=soShR(y)+(off||.03);_soQ.set(r*Math.sin(phi),y,r*Math.cos(phi));return g.localToWorld(_soQ.clone());}
function soShieldView(o,p,S,dt,now){const H=o.soShV||(o.soShV={k:0,z:0,hit:0,T:0});const on=!!S&&S[7]>0&&(!o.soShT0||now>o.soShT0),zone=on&&S[7]>=1000;
  let inZone=!zone;if(zone&&o.soV){const a=simOf(o.soV.pos),b=simOf(o.g.position);inZone=Math.hypot(a.x-b.x,a.y-b.y)<=LSHLD.v.r;}
  H.k+=(((on&&inZone)?1:0)-H.k)*Math.min(1,dt*(on?12:6));H.z+=((zone?1:0)-H.z)*Math.min(1,dt*8);H.hit=Math.max(0,H.hit-dt*5);
  if(!S&&H.k<.02&&H.z<.02){if(H.p){soDrop(H.p.g);soDrop(H.p.zr);H.p=null;}if(H.d){soDrop(H.d.zr);H.d=null;}return;}
  const t=now/1000;
  if(H.k>.02){if(!H.p)H.p=soShieldMake();soAdd(H.p.g);H.p.g.visible=o.g.visible!==false;H.p.g.position.copy(o.g.position);H.p.g.position.y+=LG_SH.y;H.p.g.rotation.y=t*LG_SH.spin;
    const pop=1+.1*Math.max(0,1-H.k*1.15);H.p.g.scale.set(pop,1,pop);H.p.g.updateMatrixWorld();
    const fl=on&&S[7]%1000<=5&&Math.random()<.35?.3:1;   // last 0.5 s: flicker (about to drop)
    for(const m of H.p.mats){m.uniforms.uT.value=t%100;m.uniforms.uA.value=H.k*fl;m.uniforms.uHit.value=H.hit;}
    // arcs crawling on the panels
    // real 3D bolts on the glass (user: the flat shader lines looked like a png): angular walk over the curved panel, some
    // points poking out off the surface, each one flickers twice on the same anchors; plus bolts racing up the leading edges
    H.T-=dt;if(H.T<=0&&H.k>.5){H.T=H.hit>.2?.016:.026;const k=Math.random()<.5?0:1,hor=Math.random()<.25,n=Math.floor(rnd(6,9)),U=[],Y=[],O=[];let u=rnd(.1,.9),y=hor?rnd(-.7,.8):rnd(-.95,-.3);
      for(let i=0;i<n;i++){U.push(clamp(u,0,1));Y.push(clamp(y,-1,1.05));O.push(Math.random()<.3?rnd(.08,.18):.03);if(hor){u+=rnd(.1,.18)*(u<.5?1:1);y+=rnd(-.22,.22);}else{y+=rnd(.18,.34);u+=rnd(.06,.16)*(Math.random()<.5?1:-1);}}
      const W=rnd(.07,.11)*(1+H.hit*.5),wh=Math.random()<.5,draw=(j)=>{if(!H.p)return;const P=U.map((uu,i)=>soShPt(H,k,clamp(uu+(j?rnd(-.03,.03):0),0,1),Y[i]+(j?rnd(-.05,.05):0),O[i]));soBoltP(P,.06,W,.02,wh);};
      draw(0);later(.04,()=>draw(1));}
    H.T3=(H.T3||0)-dt;if(H.T3<=0&&H.k>.5){H.T3=rnd(.08,.14);const k=Math.random()<.5?0:1,ue=Math.random()<.5?.01:.99,P=[];for(let i=0;i<7;i++)P.push(soShPt(H,k,clamp(ue+rnd(-.03,.03),0,1),-1+2.05*i/6,.05));soBoltP(P,rnd(.06,.1),.08,.03,true);}
    // ring at the feet
    const me=simOf(o.g.position);soDiscSet(H.p.zr,me.x,me.y,LG_SH.r*1.3/S3,.06);soAdd(H.p.zr);const zu=H.p.zr.material.uniforms;zu.uT.value=t%100;zu.uA.value=.55*H.k;zu.uP.value=H.hit*.6;}
  else if(H.p){soDrop(H.p.g);soDrop(H.p.zr);H.p=null;}
  if(H.z>.02&&o.soV){if(!H.d){H.d={zr:soDiscMesh(SO_AURA_FS,10,96),T:0};scene.add(H.d.zr);}soAdd(H.d.zr);   // user: just show the range, no dome
    const q=simOf(o.soV.pos);soDiscSet(H.d.zr,q.x,q.y,LSHLD.v.r,.07);const zu=H.d.zr.material.uniforms;zu.uT.value=t%100;zu.uA.value=.85*H.z;
    H.d.T-=dt;if(H.d.T<=0&&H.z>.5){H.d.T=.09;const a0=rnd(0,6.283),R=LSHLD.v.r*rnd(.94,1);soStroke(q.x+Math.cos(a0)*R,q.y+Math.sin(a0)*R,a0+Math.PI/2*(Math.random()<.5?1:-1),LSHLD.v.r*rnd(.14,.24),rnd(.1,.18),rnd(.09,.13),.34);}}
  else if(H.d){soDrop(H.d.zr);H.d=null;}}
// hit on a shielded player: flicker brighter + faster arcs (called from the 'hit' event, js/26)
function soShieldHit(ev){const o=PM3.get(ev.id),H=o&&o.soShV;if(!H||H.k<.3)return;H.hit=1;const P=o.g.position.clone();P.y+=1.1;natFx().sparks(P,10,3,'#e9feff','#2bd6ff',{life:.4,size:1});}

// ---------------- Aim laser (soft-edged, mostly blue) ----------------
const SO_BEAM_FS=`uniform float uT,uA;varying vec2 vUv;
void main(){float v=vUv.y*2.-1.;float core=exp(-v*v*38.),body=exp(-v*v*5.5);float flow=.72+.28*sin(vUv.x*70.-uT*55.);
  float endf=smoothstep(0.,.015,vUv.x)*smoothstep(1.,.985,vUv.x);
  vec3 c=vec3(.03,.28,1.1)*body*1.7+vec3(.45,.85,1.3)*core*1.4;gl_FragColor=vec4(c,(body*.75*flow+core)*endf*uA);}`;   // mostly blue, soft gaussian edges (user: core not too white)
function soBeamGeo(){if(_soBeamG)return _soBeamG;const a=new THREE.PlaneGeometry(1,1);a.translate(.5,0,0);a.rotateY(-Math.PI/2);const b=a.clone();b.rotateZ(Math.PI/2);
  const g=new THREE.BufferGeometry(),pa=a.attributes.position.array,pb=b.attributes.position.array,P=new Float32Array(pa.length*2),U=new Float32Array(a.attributes.uv.array.length*2);
  P.set(pa);P.set(pb,pa.length);U.set(a.attributes.uv.array);U.set(b.attributes.uv.array,a.attributes.uv.array.length);const ia=Array.from(a.index.array),n=a.attributes.position.count;
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(ia.concat(ia.map(i=>i+n)));g.userData.keep=true;_soBeamG=g;return g;}
function soLaserFx(A,B){const F=natFx(),u={uT:{value:0},uA:{value:1}},mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SO_BEAM_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});
  const m=new THREE.Mesh(soBeamGeo(),mat),L=A.distanceTo(B);m.position.copy(A);m.lookAt(B);m.frustumCulled=false;m.renderOrder=9;scene.add(m);
  F.clip(.6,t=>{const k=t/.6,w=1.5*(1-soEase(k))+.1+1.4*Math.max(0,1-t/.09);m.scale.set(w,w,L);u.uT.value=t;u.uA.value=1-k*k;},()=>{scene.remove(m);mat.dispose();});
  soBranch(A,B,14,.5,.14,.08,3);later(.07,()=>soBranch(A,B,14,.6,.12,.06,2));later(.15,()=>soBoltP(soJag(A,B,12,.45),.12,.05,.2));soFlash(A,1.8,'#3f9dff',.18,1);}

// laser muzzle blast at the orb (user: a LOT more impact when it shoots): white-hot core pop, crown of bolts round the beam axis,
// bolts kicked back past the caster, forward spark cone, strong light, camera shake
function soMuzzleFx(A,B,x,y,mine){const F=natFx(),d=B.clone().sub(A).normalize(),u=Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0),s1=new THREE.Vector3().crossVectors(d,u).normalize(),s2=new THREE.Vector3().crossVectors(d,s1);
  soFlash(A,.9,'#ffffff',.1,1);soFlash(A,2.4,'#3fb8ff',.2,.85);later(.05,()=>soFlash(A.clone().addScaledVector(d,.5),1.2,'#9fe8ff',.12,.6));
  for(let i=0;i<9;i++){const an=i/9*6.283+rnd(-.2,.2),r=rnd(.9,1.5),E=A.clone().addScaledVector(s1,Math.cos(an)*r).addScaledVector(s2,Math.sin(an)*r).addScaledVector(d,rnd(-.25,.35));soBranch(A.clone(),E,6,.28,.13,.07,1,i%3===0);}   // crown
  for(let i=0;i<4;i++){const e=d.clone().multiplyScalar(-1).addScaledVector(s1,rnd(-.7,.7)).addScaledVector(s2,rnd(-.5,.7)).normalize();soBoltP(soJag(A,A.clone().addScaledVector(e,rnd(1.2,2)),7,.3),.12,.06,.15);}   // kicked back
  later(.06,()=>{for(let i=0;i<6;i++){const an=rnd(0,6.283),E=A.clone().addScaledVector(s1,Math.cos(an)*rnd(.6,1.1)).addScaledVector(s2,Math.sin(an)*rnd(.6,1.1)).addScaledVector(d,rnd(.2,.6));soBoltP(soJag(A,E,5,.22),.09,.05,.1,true);}});   // second crackle
  F.sparks(A.clone().addScaledVector(d,.3),34,7,'#ffffff','#2bb8ff',{life:.45,size:1});F.sparks(A,14,3,'#dff6ff','#3f7dff',{life:.35,size:.8});
  soLight(A,'#5fd8ff',4.5,10,.22);
  if(mine){shake(7.5);screenKick(.85);}}

// ---------------- Lightning Line (BA, orb outside): forked line, muzzle flash at the hand, impact at the end ----------------
function soLineFx(A,B,hit,mine){const F=natFx(),L=A.distanceTo(B),d=B.clone().sub(A).normalize();
  const P=soJag(A,B,14,Math.min(.7,L*.06));soBoltP(P,.14,.13,.25,true);soBoltP(soJag(A,B,10,Math.min(1,L*.09)),.1,.05,.4);
  for(let i=0;i<3;i++){const S=P[Math.floor(rnd(6,12))],side=new THREE.Vector3(rnd(-1,1),rnd(-.5,.8),rnd(-1,1)).normalize();soBoltP(soJag(S,S.clone().addScaledVector(d.clone().multiplyScalar(.7).add(side).normalize(),L*rnd(.1,.2)),6,.3),.1,.05,.15,Math.random()<.5);}
  soFlash(A,1.1,'#bff6ff',.12,1);F.sparks(A,8,2.5,'#e9feff','#2bd6ff',{life:.3,size:.8});
  soFlash(B,1.6,'#ffffff',.14,1);for(let i=0;i<4;i++){const e=new THREE.Vector3(rnd(-1,1),rnd(-.3,1),rnd(-1,1)).normalize();soBoltP(soJag(B,B.clone().addScaledVector(e,rnd(.6,1.2)),5,.25),.09,.05,.1,true);}
  F.sparks(B,hit?18:10,4,'#e9feff','#2bd6ff',{life:.55,size:1.1});soLight(B,'#3fd6ff',2,6,.15);
  if(mine)screenKick(.25);}

// ---------------- events ----------------
const SO_EV=new Set(['sothw','solnw','soshw','sotpw','sothrow','soblink','sohit','soline','soshot','soboom','sorecall','sohome','sovwind','sovboom','sotp','soaura','sopulse','soshon','soaim','solaser','sorelayb']);
function soGlitchAt(P,big){const F=natFx(),g=new THREE.Group();g.position.copy(P);for(let i=0;i<(big?10:6);i++){const s=soSprite(1,'#8ff6ff',.9);g.add(s);}scene.add(g);const L=big?.26:.18;
  F.clip(L,t=>{for(const s of g.children){s.visible=Math.random()<.75;s.position.set(rnd(-.5,.5)*(big?2:1),rnd(-.3,.3)*(big?3:1),rnd(-.2,.2));s.scale.set(rnd(.5,1.3)*(big?1.6:1),rnd(.04,.12),1);s.material.opacity=.9*(1-t/L);}},()=>soDrop(g));}
// parked orb answers a skill press with a bob + burst
function soParkPulse(o){if(!o||!o.soV||o.soV.m!==3)return false;o.soPB=SO_NOW;soOrbBurstFx(o.soV.pos.clone(),1.1,5,.08,.08);return true;}
function soAct(o,k,T){if(o&&o.soV&&o.soV.m===0)o.soAct={k,t0:SO_NOW,T};}
function stormOrbEfx(ev){if(!SO_EV.has(ev.z))return false;
  const F=natFx(),x=ev.x,y=ev.y,H=ev.h??1,o=ev.id!=null?PM3.get(ev.id):null,mine=ev.id===NET.myId,near=soNear(x,y);
  switch(ev.z){
    case 'sothw':soAct(o,'thw',ev.T||.14);skAnim({id:ev.id,s:'so_ba_throw'});break;
    case 'solnw':skAnim({id:ev.id,s:'so_ba_line'});soParkPulse(o);break;
    case 'soshw':soAct(o,'shw',ev.T||.35);if(near)snd('whoosh',{x,y,vol:.35});break;
    case 'sotpw':foeWarn(ev.id,x,y,OVLD.v.r,ev.T||.25);if(o){const P1=soW(x,y,ev.h2??H+2.4);o.soTpP={t0:SO_NOW,T:ev.T||.5};o.caN=null;o.soTpW={P0:o.soV&&o.soV.has?o.soV.pos.clone():soW(x,y,H),P1,t0:SO_NOW,T:ev.T||.5};
        for(let i=0;i<16;i++){const d=new THREE.Vector3(rnd(-1,1),rnd(-.5,1),rnd(-1,1)).normalize().multiplyScalar(rnd(2,3.5));later(i*.025,()=>soBoltP(soJag(P1.clone().add(d),P1,6,.4),.07,.06,.12,i%2===0));}}
      FX.flashLight(x,y,H+1,'#3fd6ff',3,8,.5);if(near)snd('zap',{x,y,vol:.55});break;
    case 'sothrow':if(o){o.soFl={A:o.soV&&o.soV.has?o.soV.pos.clone():soW(x,y,H),B:soW(ev.x2,ev.y2,ev.h2),t0:SO_NOW,T:ev.T||.44,k:1};o.soAct=null;
        const P=o.soFl.A;soFlash(P,1.2,'#bff6ff',.12,1);soOrbBurstFx(P,.9,3,.07,.07);}
      if(near){snd('whoosh',{x,y,vol:.5});snd('zap',{x,y,vol:.25});}if(mine)screenKick(.15);break;
    case 'soblink':soGlitchAt(soW(x,y,H));if(o&&o.soV){o.soV.gl=.16;o.soV.hist.length=0;o.soFl=null;const P=soLocal(o,SO_HELD);soGlitchAt(P);soFlash(P,.9,'#bff6ff',.12,1);}if(near)snd('zap',{x,y,vol:.3});break;
    case 'sohit':{const A=soW(ev.x2,ev.y2,ev.h2),B=soW(x,y,H);soBranch(A,B,8,.35,.1,.08,1,true);F.sparks(B,12,3.5,'#e9feff','#2bd6ff',{life:.6,size:1});FX.flashLight(x,y,H,'#3fd6ff',1.6,5,.12);if(mine)screenKick(.18);if(near)snd('zap',{x,y,vol:.3});break;}
    case 'soline':{let A=soW(x,y,H);if(o){o.g.updateMatrixWorld(true);A=o.tip.getWorldPosition(new THREE.Vector3());}soLineFx(A,soW(ev.x2,ev.y2,ev.h2),ev.t,mine);
      if(near)snd('zap',{x,y,vol:.5});break;}
    case 'soshot':if(o){const A=o.soV&&o.soV.has?o.soV.pos.clone():soW(x,y,H),B=soW(ev.x2,ev.y2,ev.h2);o.soAct=null;o.soFl={A,B,t0:SO_NOW,T:Math.max(.08,A.distanceTo(B)/(SOV.shotSp*S3)),k:2};soFlash(A,1.4,'#bff6ff',.14,1);soOrbBurstFx(A,1,4,.08,.08);}
      if(near){snd('whoosh',{x,y,vol:.6});snd('zap',{x,y,vol:.3});}if(mine)screenKick(.2);break;
    case 'soboom':if(o)o.soFl=null;soStrike(x,y,ev.g??Math.max(0,H-1),ev.r||140,mine);if(near){snd('boom',{x,y,vol:.55});snd('zap',{x,y,vol:.7});}break;
    case 'sorecall':if(o){o.soFl=null;if(o.soV)o.soV.ret=1;}soFlash(soW(x,y,H),1.2,'#7fefff',.15,1);soOrbBurstFx(soW(x,y,H),1,4,.08,.07);if(near)snd('whoosh',{x,y,vol:.35});break;
    case 'sohome':if(o&&o.soV){o.soV.gl=.1;o.soV.ret=0;}soFlash(soW(x,y,H),.9,'#bff8ff',.12,1);break;
    case 'sovwind':foeWarn(ev.id,x,y,OVLD.v.r,ev.T||.35);if(o){o.soOvW={P:soW(x,y,H),t0:SO_NOW,T:ev.T||.35};}{const P=soW(x,y,H);for(let i=0;i<14;i++){const d=new THREE.Vector3(rnd(-1,1),rnd(-.4,1),rnd(-1,1)).normalize().multiplyScalar(rnd(2,3.5));later(i*.018,()=>soBoltP(soJag(P.clone().add(d),P,6,.35),.06,.05,.12,i%2===0));}}
      FX.flashLight(x,y,H,'#3fd6ff',2.5,8,.35);if(near)snd('zap',{x,y,vol:.5});break;
    case 'sovboom':if(o)o.soOvW=null;soDome(x,y,H,ev.r||220,ev.tp);if(near){snd('boom',{x,y,vol:ev.tp?.95:.7});snd('zap',{x,y,vol:.7});}
      if(ev.tp){   // teleport arrival: very hard impact (impact frame, flash, radial blur, big shake, hit-stop) + sky bolts into the centre
        if(impactMe(ev.id,x,y,ev.r||220)){impactFrame(.85,x,y,H+1.2,.2);screenFlash('#e4fbff',.28,.12);screenRadial(x,y,H+1,.7,.45);}soBig(x,y,mine,9);if(mine)hitStop(.08);
        const G=soW(x,y,H+.05);for(let i=0;i<3;i++)later(i*.05,()=>soBranch(G.clone().add(new THREE.Vector3(rnd(-2,2),16,rnd(-2,2))),G,14,1.6,.16,.45,2,true));
        later(.06,()=>ring(x,y,'#bff6ff',(ev.r||220)*1.35,.45,H+.15));}
      else{soBig(x,y,mine,5);if(mine)hitStop(.04);if(impactMe(ev.id,x,y,ev.r||220))screenRadial(x,y,H+1,.35,.3);}break;
    case 'sotp':{const A=soW(x,y,H+1),B=soW(ev.x2,ev.y2,ev.h2+1);soGlitchAt(A,1);soGlitchAt(B,1);for(let i=0;i<3;i++)soBoltP(soJag(A,B,12,.6+i*.3),.16,i?.06:.18,.3,i===0);
      const s=soSprite(1,'#7fefff',.8);s.position.copy(A).lerp(B,.5);s.scale.set(A.distanceTo(B),.5,1);scene.add(s);F.clip(.2,t=>{s.material.opacity=.8*(1-t/.2);},()=>soDrop(s));
      if(o){o.soTpP=null;o.soTpW=null;o.soTpA=SO_NOW;if(o.soV){o.soV.gl=.2;o.soV.hist.length=0;}}if(near)snd('whoosh',{x,y,vol:.6});break;}
    case 'soaura':if(o){if(o.soAu)o.soAu.t0=SO_NOW+180;soAct(o,'aura',.9);if(ev.pw)o.soShT0=SO_NOW+200;}{const P=ev.o&&o&&o.soV?simOf(o.soV.pos):null;soParkPulse(o);
        later(.2,()=>{if(o&&o.soAu)o.soAu.pulse=1;
          if(ev.pw){soAuraPulsePw(x,y,ev.r||280,o&&o.soV?o.soV.pos.clone():null,mine);const B=o?o.g.position.clone():soW(x,y,H);B.y+=1.1;soFlash(B,2.6,'#7fe8ff',.2,.9);if(near)snd('buff',{x,y,vol:.5});}   // shield comes up with the slam
          else soAuraPulse(x,y,ev.r||280);
          if(P)soAuraPulse(P.x,P.y,ev.r||280);if(mine)screenKick(.2);if(near)snd('zap',{x,y,vol:.55});});}break;
    case 'sopulse':if(o&&o.soAu)o.soAu.pulse=1;if(ev.pw)soAuraPulsePw(x,y,ev.r||280,o&&o.soV?o.soV.pos.clone():null,mine);else soAuraPulse(x,y,ev.r||280);
      if(ev.o)soAuraPulse(ev.o[0],ev.o[1],ev.r||280);if(near)snd('zap',{x,y,vol:ev.pw?.5:.3});break;
    case 'soshon':if(o){o.soShT0=SO_NOW+360;soAct(o,'shield',.55);soParkPulse(o);}
      later(.36,()=>{const P=o?o.g.position.clone():soW(x,y,H);P.y+=1.1;F.sparks(P,26,4,'#e9feff','#2bd6ff',{life:.6});soFlash(P,2.6,'#7fe8ff',.2,.9);FX.flashLight(x,y,H+1,'#3fd6ff',3,8,.3);
        if(ev.o){ring(ev.o[0],ev.o[1],'#5ce9ff',ev.r||200,.45,ev.o[2]+.15);soAuraPulse(ev.o[0],ev.o[1],(ev.r||200)*.9);}if(near)snd('buff',{x,y,vol:.5});});break;
    case 'soaim':if(o&&o.soV){o.soV.gl=.12;soParkPulse(o);}FX.flashLight(x,y,H+2,'#3fd6ff',2,6,.25);if(mine)snd('zap',{x,y,vol:.35});break;
    case 'solaser':{let A=soW(x,y,H);if(o&&o.soV&&o.soV.has&&!ev.rl&&o.soV.m===0)A=o.soV.pos.clone();else if(o){o.g.updateMatrixWorld(true);A=o.tip.getWorldPosition(new THREE.Vector3());}
      const B=soW(ev.x2,ev.y2,ev.h2);soLaserFx(A,B);if(o)o.soRec=SO_NOW;if(!ev.rl){soMuzzleFx(A,B,x,y,mine);if(o&&o.soV)o.soV.kick=1;}
      if(ev.rl){if(o)o.soRel={t0:SO_NOW,T:ev.T||.3};F.sparks(B,16,3,'#f1f0ff','#7d8bff',{life:.5});}
      else{const R=ev.r||120;ring(ev.x2,ev.y2,'#4fb8ff',R,.35,Math.max(.15,ev.h2-1));for(let i=0;i<7;i++){const an=i/7*6.283;soBranch(B,soW(ev.x2+Math.cos(an)*R*rnd(.6,1),ev.y2+Math.sin(an)*R*rnd(.6,1),Math.max(.1,ev.h2-1)),7,.5,.14,.08,1,true);}
        F.sparks(B,22,5,'#dff6ff','#2a7dff',{life:.7});FX.flashLight(ev.x2,ev.y2,ev.h2,'#3f9dff',3.5,12,.3);}
      if(near){snd('zap',{x,y,vol:.8});snd('whoosh',{x,y,vol:.4});}if(mine&&ev.rl){shake(2);screenKick(.3);}break;}
    case 'sorelayb':soRelayFx(x,y,H,ev.g??Math.max(0,H-1.2),ev.r||200,mine);if(near){snd('boom',{x,y,vol:.75});snd('zap',{x,y,vol:.8});}break;
  }
  return true;}

// ---------- orb out (shot / parked): easy to find (user 2026-12-10) ----------
// light beam ground → orb, soft ground ring, and for the owner a see-through glow; HUD marker = soHudMarker (drawHUD, js/38)
let _soBmTex=null,_soRgTex=null;
function soBeamTex(){if(_soBmTex)return _soBmTex;const c=document.createElement('canvas');c.width=32;c.height=128;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,32,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,32,128);
  x.globalCompositeOperation='destination-in';const v=x.createLinearGradient(0,0,0,128);v.addColorStop(0,'rgba(0,0,0,1)');v.addColorStop(.7,'rgba(0,0,0,.55)');v.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=v;x.fillRect(0,0,32,128);
  return _soBmTex=new THREE.CanvasTexture(c);}
function soRingTex(){if(_soRgTex)return _soRgTex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(255,255,255,0)');g.addColorStop(.8,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  return _soRgTex=new THREE.CanvasTexture(c);}
function soBeaconMake(V){const mat=(tex,op)=>new THREE.MeshBasicMaterial({map:tex,color:'#38d8ff',transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const B=new THREE.Group(),beam=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.34,1),mat(soBeamTex(),.5));m.rotation.y=i*Math.PI/2;B.add(m);return m;});
  const ring=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat(soRingTex(),.7));ring.rotation.x=-Math.PI/2;
  const xr=soSprite(.75,'#7feaff',.0);xr.material.depthTest=false;xr.renderOrder=30;
  V.root.add(B,ring,xr);V.bc={B,beam,ring,xr,k:0};}   // root sits at the world origin: children use world coords, dropped/hidden with the orb
function soBeaconView(V,S,mine,dt,t){const out=S[0]===2||S[0]===3;if(!V.bc){if(!out)return;soBeaconMake(V);}const C=V.bc;
  C.k=clamp(C.k+(out&&V.root.visible?dt/.2:-dt/.25),0,1);const on=C.k>.01;C.B.visible=C.ring.visible=on;C.xr.visible=on&&mine;if(!on)return;
  const q=simOf(V.pos),gy=GY(q.x,q.y)+groundH(q.x,q.y,V.pos.y-GY(q.x,q.y))+.04,hgt=Math.max(.05,V.pos.y-gy),fl=S[0]===3&&S[4]<=10?(Math.random()<.35?.3:1):1,k=C.k*fl*(mine?1:.55);
  C.B.position.set(V.pos.x,gy+hgt/2,V.pos.z);for(const b of C.beam){b.scale.y=hgt;b.material.opacity=.42*k;}
  const r=1.3+.12*Math.sin(t*5);C.ring.position.set(V.pos.x,gy,V.pos.z);C.ring.scale.set(r,r,1);C.ring.material.opacity=.75*k;
  C.xr.position.copy(V.pos);C.xr.material.opacity=.38*k;}
// HUD: where my orb is, minimal (user 2026-12-10: no emoji, little text). On screen = 4 thin corner ticks + "8  22m"; off screen = small edge chevron + distance.
// While aiming (Aim Mode) and the assist would lock onto the orb, the ticks close in and turn bright.
const _soHv=new THREE.Vector3();
function soHudMarker(me){const S=me&&me.al&&!me.dn&&me.so;if(!S||(S[0]!==2&&S[0]!==3))return;
  const V=SO_ALL.get(me.id)?.o?.soV,P=V&&V.has?V.pos:soW(S[1],S[2],S[3]);_soHv.copy(P).project(cam);
  let sx=_soHv.x,sy=_soHv.y;const behind=_soHv.z>1;if(behind){sx=-sx;sy=-sy;}
  const X=(sx+1)/2*SW,Y=(1-sy)/2*SH,M=40,inside=!behind&&X>M&&X<SW-M&&Y>M&&Y<SH-M,D=Math.hypot(S[1]-me.x,S[2]-me.y),d=Math.round(D/20),sec=S[0]===3?Math.ceil(S[4]/10):0;
  let lock=0;if(S[0]===3&&S[5]>0&&S[5]<1000&&Number.isFinite(INPUT.ax)){const ai=Math.atan2(INPUT.ay-me.y,INPUT.ax-me.x),an=Math.atan2(S[2]-me.y,S[1]-me.x),da=Math.abs(Math.atan2(Math.sin(an-ai),Math.cos(an-ai)));
    lock=D<=AIMM.v.range&&da<=Math.max(AIMM.v.assist,Math.atan2(AIMM.v.assistW,D))?1:0;}
  const txt=(sec?sec+'   ':'')+d+'m';
  cx.save();cx.lineCap='round';cx.shadowColor='rgba(0,0,0,.6)';cx.shadowBlur=3;cx.font='500 12px Kanit,sans-serif';cx.textAlign='center';
  if(inside){const r=lock?11:16,k=5;cx.strokeStyle=lock?'#ffffff':'rgba(150,235,255,.85)';cx.lineWidth=lock?2:1.5;cx.beginPath();
    for(const [ux,uy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){cx.moveTo(X+ux*r,Y+uy*(r-k));cx.lineTo(X+ux*r,Y+uy*r);cx.lineTo(X+ux*(r-k),Y+uy*r);}cx.stroke();
    cx.fillStyle='rgba(225,245,255,.9)';cx.fillText(txt,X,Y+r+15);}
  else{const c0=SW/2,c1=SH/2,dx=X-c0,dy=Y-c1,k=Math.min((SW/2-M)/Math.abs(dx||1e-6),(SH/2-M)/Math.abs(dy||1e-6)),ex=c0+dx*k,ey=c1+dy*k,a=Math.atan2(dy,dx);
    cx.strokeStyle='rgba(150,235,255,.9)';cx.lineWidth=2;cx.beginPath();cx.moveTo(ex-Math.cos(a-.6)*9,ey-Math.sin(a-.6)*9);cx.lineTo(ex,ey);cx.lineTo(ex-Math.cos(a+.6)*9,ey-Math.sin(a+.6)*9);cx.stroke();
    cx.fillStyle='rgba(225,245,255,.9)';cx.fillText(d+'m',ex-Math.cos(a)*24,ey-Math.sin(a)*24+4);}
  cx.restore();}
