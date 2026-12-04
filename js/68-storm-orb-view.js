// =====================================================================
//  Storm — Orb kit, client view (host: js/09-storm-orb.js, design: designs/storm-orb-kit.md)
//  Orb: neon cyan core + glow + crackling arcs; held at the right shoulder / behind it in Aim Mode / parked bob / flight with trail.
//  Efx: soXXX events (stormOrbEfx, routed from efxFX js/25). Dome blast = designs/storm-ref-dome.png (cracked blue dome, top core, rim shards, debris).
//  Per-player state o.soV (orb), aura/shield/aim visuals driven by the snapshot p.so (see stormOrbSnap).
// =====================================================================
const SO_C={cyan:new THREE.Color('#2be6ff'),deep:new THREE.Color('#0a46ff'),white:new THREE.Color('#e8fdff')};
const SO_ALL=new Map();let SO_NOW=0,SO_FR=0;   // SO_NOW = render clock (ms) of the last orb view update; event handlers use it so timing matches the frame clock   // player id -> view bundle (so leftovers can be dropped when a player view goes away)
let _soTex=null,_soShardG=null,_soRockG=null,_soRockM=null,_soDomeG=null,_soBeamG=null;
const soEase=t=>t<0?0:t>1?1:t*t*(3-2*t),soEO=t=>{t=clamp(t,0,1);return 1-(1-t)*(1-t);};
const soW=(x,y,h)=>new THREE.Vector3(tx(x),GY(x,y)+h,tz(y));
function soGlowTex(){if(_soTex)return _soTex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(240,255,255,1)');g.addColorStop(.16,'rgba(130,242,255,.95)');g.addColorStop(.42,'rgba(25,170,255,.35)');g.addColorStop(1,'rgba(0,60,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);_soTex=new THREE.CanvasTexture(c);return _soTex;}
function soSprite(size,col,op){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soGlowTex(),color:col||'#ffffff',blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op??1,toneMapped:false}));s.scale.setScalar(size);return s;}
function soAdd(o){if(!o.parent)scene.add(o);return o;}
function soDrop(o){if(!o)return;o.parent&&o.parent.remove(o);o.traverse(m=>{if(m.geometry&&!m.geometry.userData.keep)m.geometry.dispose();if(m.material&&!m.material.userData.keep)m.material.dispose();});}
// cyan bolt along world points (pooled bolt system js/20)
function soBoltP(P,life,w,amp){const was=TBLUE;TBLUE=1;try{return tboltP(P,life,w,amp);}finally{TBLUE=was;}}
function soJag(a,b,n,amp){const P=[],d=b.clone().sub(a);for(let i=0;i<n;i++){const u=i/(n-1),e=Math.sin(Math.PI*u)*amp;P.push(a.clone().addScaledVector(d,u).add(new THREE.Vector3((Math.random()-.5)*e,(Math.random()-.5)*e,(Math.random()-.5)*e)));}return P;}
// ground-hugging zigzag from sim (x,y) along angle an for len sim units
function soGroundPath(x,y,an,len,n,lift){const P=[];let a=an;for(let i=0;i<n;i++){const u=i/(n-1),d=len*u;a+=rnd(-.35,.35);const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;P.push(new THREE.Vector3(tx(px),GY(px,py)+(lift||.07),tz(py)));}return P;}

// ---------------- the orb ----------------
function soOrbMake(){const F=natFx(),g=new THREE.Group();g.name='stormOrb';
  const core=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,2.1,2.2),toneMapped:false}));
  const shell=new THREE.Mesh(new THREE.SphereGeometry(.19,20,14),new THREE.MeshBasicMaterial({color:'#1fe3ff',transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  const glow=soSprite(.62,'#58efff',.85),halo=soSprite(1.15,'#1677ff',.22);g.add(core,shell,glow,halo);
  const am=F.ADD('#ffffff',{vertexColors:true,toneMapped:false}),arcs=[0,1,2,3].map(()=>F.Tube(7,3,am,g));
  const slices=[0,1,2,3,4].map(()=>{const s=soSprite(1,'#7ff4ff',.9);s.visible=false;g.add(s);return s;});
  const root=new THREE.Group();root.add(g);
  const tm=F.ADD('#ffffff',{vertexColors:true,toneMapped:false}),trail=F.Tube(16,5,tm,root);trail.visible=false;trail.castShadow=false;trail.receiveShadow=false;
  for(const a of arcs){a.castShadow=false;a.receiveShadow=false;}
  scene.add(root);return {root,g,core,shell,glow,halo,arcs,slices,trail,hist:[],T:0,pos:new THREE.Vector3(),has:0,gl:0,sc:1,seen:0};}
const _soA=new THREE.Vector3(),_soB=new THREE.Vector3(),_soC=new THREE.Color();
function soShoulderW(o,p,aim){o.g.updateMatrixWorld();return o.g.localToWorld(aim?new THREE.Vector3(-.46,1.98,-.42):new THREE.Vector3(-.64,1.55,.1));}   // character local: -x = right, +z = front
// called per player per frame from js/35-sync.js
function stormOrbView(o,p,dt,now){SO_NOW=now;
  const S=p.so;let V=o.soV;
  if(!S||!p.al||p.dn){if(V){V.root.visible=false;soAuraView(o,null,dt,now);soShieldView(o,p,null,dt,now);}return;}
  if(!V){V=o.soV=soOrbMake();SO_ALL.set(p.id,{o});}
  soAdd(V.root);V.root.visible=o.g.visible!==false||S[0]===3;V.fr=SO_FR;
  const m=S[0],aim=S[5]>0&&S[5]<1000,t=now/1000;
  let want;
  const F=o.soFl;   // predicted flight (throw / shot)
  if(F&&(m===1||m===2||(m===0&&now-F.t0<120)||(m===3&&F.k===2&&now-F.t0<(F.T*1000+60)))){const k=Math.min(1,(now-F.t0)/1000/F.T);want=F.A.clone().lerp(F.B,F.k===2?k:soEO(k)*.25+k*.75);if(k>=1&&m!==1&&m!==2)o.soFl=null;}
  else if(m===0){const sh=soShoulderW(o,p,aim);sh.y+=Math.sin(t*3.1)*.05;
    const W=o.soOvW;if(W&&now-W.t0<W.T*1000+180){const k=soEO((now-W.t0)/1000/W.T);want=sh.lerp(W.P,k);}else want=sh;
    if(V.ret){const d=want.clone().sub(V.pos),L=d.length(),st=110*dt;if(L>st+.05){want=V.pos.clone().addScaledVector(d,st/L);}else V.ret=0;}}
  else if(m===3){want=soW(S[1],S[2],S[3]);want.y+=Math.sin(t*2.4)*.12+.1;}
  else if(m===4){V.ret=1;const sh=soShoulderW(o,p,false),d=sh.clone().sub(V.pos),L=d.length(),st=110*dt;want=L>st?V.pos.clone().addScaledVector(d,st/L):sh;}
  else want=soW(S[1],S[2],S[3]);
  if(!V.has){V.pos.copy(want);V.has=1;}else V.pos.copy(want);
  V.g.position.copy(V.pos);
  // scale: parked a bit bigger, relay shrink -> swell, aim charge pulse
  let sc=m===3?1.18:1;const R=o.soRel;
  if(R){const k=(now-R.t0)/1000/R.T;if(k<1)sc*=k<.55?1-.55*soEase(k/.55):.45+1.6*soEase((k-.55)/.45);else if(k<1.6)sc*=lerp(2.05,1.18,soEase((k-1)/.6));else o.soRel=null;}
  if(aim&&m===0)sc*=1.1+.12*Math.sin(t*22);
  V.sc+=(sc-V.sc)*Math.min(1,dt*(R?40:12));V.g.scale.setScalar(V.sc);
  // flicker: parked last 1 s, glitch window
  let vis=1;if(m===3&&S[4]<=10)vis=Math.random()<.35?.25:1;
  V.gl=Math.max(0,V.gl-dt);const gl=V.gl>0;
  V.core.visible=!gl||Math.random()<.4;V.shell.material.opacity=.55*vis;V.glow.material.opacity=.85*vis;V.halo.material.opacity=(aim?.4:.22)*vis;
  for(const s of V.slices){s.visible=gl;if(gl){s.position.set(rnd(-.4,.4),rnd(-.28,.28),rnd(-.1,.1));s.scale.set(rnd(.5,1.1),rnd(.05,.11),1);s.material.opacity=rnd(.5,1);}}
  // crackling arcs over the surface
  V.T-=dt;if(V.T<=0){V.T=.05;V.arcs.forEach((a,i)=>{if(Math.random()<.25&&i>1){a.visible=false;return;}a.visible=true;
      const A=new THREE.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),B=A.clone().add(new THREE.Vector3(rnd(-1.2,1.2),rnd(-1.2,1.2),rnd(-1.2,1.2))).normalize(),P=[];
      for(let j=0;j<7;j++){const u=j/6,q=A.clone().lerp(B,u).normalize().multiplyScalar(.19+.16*Math.sin(Math.PI*u)+rnd(-.03,.03));P.push(q);}
      a.set(P,u=>.012+.006*Math.sin(Math.PI*u),(u,c)=>c.copy(i%2?SO_C.cyan:SO_C.white).multiplyScalar(1.3*vis));});}
  // trail while flying
  const fly=m===1||m===2||m===4||V.ret||(F&&now-F.t0<F.T*1000);
  const H=V.hist;H.push(V.pos.clone());while(H.length>16)H.shift();if(!fly&&H.length>1)H.splice(0,Math.min(H.length-1,3));
  V.trail.visible=H.length>2&&(fly||H.length>3);
  if(V.trail.visible){const n=H.length,P=[];for(let i=0;i<16;i++)P.push(H[Math.min(n-1,Math.floor(i/15*(n-1)))]);
    V.trail.set(P,u=>.11*Math.pow(u,1.3),(u,c)=>c.copy(SO_C.deep).lerp(SO_C.cyan,u).multiplyScalar(1.4*u));}
  soAuraView(o,S,dt,now,p);soShieldView(o,p,S,dt,now);
}
// drop orb views of players that are gone (runs from updateStormV)
function stormOrbGlobalTick(dt){SO_FR++;const now=SO_NOW;for(const [id,b] of SO_ALL){const o=b.o,V=o.soV;if(!V||SO_FR-V.fr>30||PM3.get(id)!==o){if(V){soDrop(V.root);o.soV=null;}soAuraView(o,null,0,now);soShieldView(o,null,null,0,now);SO_ALL.delete(id);}}}

// ---------------- dome blast (ref: designs/storm-ref-dome.png) ----------------
const SO_DOME_FS=`uniform float uT,uA,uCr,uSeed,uKind;uniform vec3 uC1,uC2;varying vec3 vP,vN,vV;
vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
vec2 vor(vec3 x){vec3 p=floor(x),f=fract(x);float d1=8.,d2=8.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 b=vec3(float(i),float(j),float(k));vec3 r=b-f+h3(p+b);float d=dot(r,r);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return vec2(sqrt(d1),sqrt(d2));}
void main(){vec3 n=normalize(vP);float fr=1.-abs(dot(normalize(vN),vV));fr=pow(fr,2.);
  vec3 q=uKind>.5?vec3(n.x*5.,n.y*1.1,n.z*5.):n*3.1;   // relay: tall streaks
  vec2 w=vor(n*11.+uSeed*1.7);vec2 v=vor(q+uSeed+(w.x-.5)*.18);
  float e=v.y-v.x,crack=smoothstep(.075,0.,e),glowC=smoothstep(.32,0.,e)*.35,fine=smoothstep(.045,0.,w.y-w.x)*.28;
  float rev=smoothstep(1.08-uCr*1.25,1.2-uCr*1.25,n.y+.12)+step(.999,uCr);rev=clamp(rev,0.,1.);   // cracks run from the top down
  float top=pow(max(n.y,0.),uKind>.5?3.:7.);
  float fl=.72+.28*sin(uT*47.+v.x*23.+uSeed);
  float base=smoothstep(.0,.06,n.y)*(1.-smoothstep(.0,.22,n.y))*.55;   // bright band where the dome meets the ground
  // normal blending (additive washed out to white on bright ground): deep blue body + fresnel rim, bright cyan cracks, white-hot top
  float cr=clamp((crack*fl+fine)*rev,0.,1.);
  vec3 c=mix(uC1*(.55+fr*.9),uC2,cr);c=mix(c,uC2*.75,glowC*rev);c=mix(c,vec3(.92,1.,1.),clamp(top*1.3,0.,1.));c+=uC2*base*.6;
  float a=clamp(.27+fr*.55+cr*.85+glowC*rev*.35+top*.8+base*.5,0.,1.)*uA;
  gl_FragColor=vec4(c,a);}`;
const SO_DOME_VS='varying vec3 vP,vN,vV;void main(){vP=position;vec4 wp=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-wp.xyz);gl_Position=projectionMatrix*viewMatrix*wp;}';
function soDomeGeo(){if(!_soDomeG){_soDomeG=new THREE.SphereGeometry(1,56,28,0,Math.PI*2,0,Math.PI/2);_soDomeG.userData.keep=true;}return _soDomeG;}
function soShardGeo(){if(_soShardG)return _soShardG;const s=new THREE.Shape();s.moveTo(-.22,0);s.quadraticCurveTo(-.16,.58,.2,1.02);s.quadraticCurveTo(.04,.6,.24,.0);s.lineTo(.08,.05);s.lineTo(-.22,0);
  const g=new THREE.ShapeGeometry(s,8),P=g.attributes.position,col=new Float32Array(P.count*3),a=new THREE.Color('#2f6dff'),b=new THREE.Color('#f2f8ff'),c=new THREE.Color();
  for(let i=0;i<P.count;i++){c.copy(a).lerp(b,clamp(P.getY(i)*1.25,0,1));col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(col,3));g.userData.keep=true;_soShardG=g;return g;}
function soRocks(){if(!_soRockG){_soRockG=new THREE.IcosahedronGeometry(.16,0);_soRockG.userData.keep=true;_soRockM=new THREE.MeshStandardMaterial({color:'#1f222b',roughness:.95,flatShading:true});_soRockM.userData.keep=true;}return [_soRockG,_soRockM];}
// kind: 'ov' Overload (big bolts inside) | 'shot' Orb Shot (smaller, no big bolts) | 'relay' Relay Shot (tall, white-violet, pillars)
function soDome(x,y,h,R,kind,topH){const F=natFx(),Rw=R*S3,relay=kind==='relay',ov=kind==='ov',hs=relay?1.3:.82,base=soW(x,y,h);
  const u={uT:{value:0},uA:{value:0},uCr:{value:0},uSeed:{value:rnd(0,40)},uKind:{value:relay?1:0},
    uC1:{value:relay?new THREE.Color(.2,.12,.75):new THREE.Color(.015,.1,.72)},uC2:{value:relay?new THREE.Color(.86,.8,1.):new THREE.Color(.45,.93,1.)}};
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:SO_DOME_VS,fragmentShader:SO_DOME_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const dome=new THREE.Mesh(soDomeGeo(),mat);dome.position.copy(base);dome.renderOrder=8;dome.frustumCulled=false;scene.add(dome);
  const topP=base.clone();topP.y+=Rw*hs*(relay?.98:.92);
  const core=soSprite(Rw*(relay?.55:.7),relay?'#c9c8ff':'#9ff4ff',1);core.position.copy(topP);scene.add(core);
  // rim shards: white-blue curved blades bursting out (relay: taller, more upright, fewer)
  const shards=[],N=relay?10:ov?16:12,sg=soShardGeo();
  for(let i=0;i<N;i++){const an=i/N*Math.PI*2+rnd(-.12,.12),g=new THREE.Group(),m=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));
    const r=Rw*rnd(.9,1.04),sx=tx(x)+Math.cos(an)*r,sz=tz(y)+Math.sin(an)*r,sxS=x+Math.cos(an)*r/S3,syS=y+Math.sin(an)*r/S3;
    g.position.set(sx,GY(sxS,syS)+h-.15,sz);g.rotation.y=-an;m.rotation.z=-(relay?rnd(.05,.25):rnd(.35,.8));const L=(relay?rnd(3,4.4):rnd(2,3.6))*(R/180),W=rnd(.9,1.4)*L*.8;
    m.scale.set(W,.001,1);g.add(m);scene.add(g);shards.push({g,m,L,W,d:rnd(0,.06)});}
  // dark debris
  const [rg,rm]=soRocks(),rocks=[];for(let i=0;i<(relay?6:ov?14:9);i++){const m=new THREE.Mesh(rg,rm),an=rnd(0,6.283),sp=rnd(3,8)*(R/180);m.position.copy(base).add(new THREE.Vector3(Math.cos(an)*Rw*rnd(.2,.8),.3,Math.sin(an)*Rw*rnd(.2,.8)));
    m.scale.setScalar(rnd(.6,1.6));m.castShadow=true;scene.add(m);rocks.push({m,v:new THREE.Vector3(Math.cos(an)*sp,rnd(4,8),Math.sin(an)*sp),r:new THREE.Vector3(rnd(-9,9),rnd(-9,9),rnd(-9,9))});}
  const L=relay?.62:ov?.55:.45,G=relay?.2:.12;let bT=0;
  F.clip(L+.4,(t,dt)=>{const g=soEO(t/G),f=1-soEase((t-L*.42)/(L*.58));
    dome.scale.set(Rw*(.15+.85*g),Rw*hs*(.15+.85*g),Rw*(.15+.85*g));u.uT.value=t;u.uCr.value=clamp((t-.03)/.22,0,1);u.uA.value=Math.max(0,f);
    core.material.opacity=Math.max(0,1-t/(L*.7));core.scale.setScalar(Rw*(relay?.55:.7)*(1+t*1.5));
    for(const s of shards){const k=soEO((t-s.d)/.1),out=soEase((t-L*.62)/(L*.5));s.m.scale.set(s.W,s.L*Math.max(.001,k)*(1-out*.6),1);s.m.material.opacity=1-out;s.g.position.y-=dt*out*1.2;}
    for(const r of rocks){r.v.y-=20*dt;r.m.position.addScaledVector(r.v,dt);r.m.rotation.x+=r.r.x*dt;r.m.rotation.y+=r.r.y*dt;const gy=GY(simOf(r.m.position).x,simOf(r.m.position).y);if(r.m.position.y<gy+.08){r.m.position.y=gy+.08;r.v.multiplyScalar(.4);r.v.y=Math.abs(r.v.y)*.3;}if(t>L)r.m.scale.multiplyScalar(1-dt*4);}
    // big bolts inside (Overload), vertical pillars (Relay)
    bT-=dt;if(bT<=0&&t<L*.6){bT=.045;
      if(ov)for(let i=0;i<5;i++){const an=rnd(0,6.283),rr=Rw*rnd(.25,.9),gx=x+Math.cos(an)*rr/S3,gyS=y+Math.sin(an)*rr/S3,P=soJag(topP,soW(gx,gyS,h+.05),10,Rw*.22);soBoltP(P,.07,.2,.25);}
      if(ov&&Math.random()<.6){const an=rnd(0,6.283),el=rnd(.2,1.2),P=soJag(topP,base.clone().add(new THREE.Vector3(Math.cos(an)*Math.cos(el)*Rw,Math.sin(el)*Rw*hs,Math.sin(an)*Math.cos(el)*Rw)),9,Rw*.15);soBoltP(P,.06,.12,.2);}
      if(relay)for(let i=0;i<3;i++){const an=rnd(0,6.283),gx=x+Math.cos(an)*R*rnd(.85,1),gyS=y+Math.sin(an)*R*rnd(.85,1),A=soW(gx,gyS,h),B=A.clone();B.y+=Rw*hs*rnd(1.1,1.5);soBoltP(soJag(A,B,9,1.1),.07,.16,.2);}
      if(!ov&&!relay&&Math.random()<.7){const an=rnd(0,6.283),el=rnd(.1,1),P=soJag(topP,base.clone().add(new THREE.Vector3(Math.cos(an)*Math.cos(el)*Rw,Math.sin(el)*Rw*hs,Math.sin(an)*Math.cos(el)*Rw)),8,Rw*.12);soBoltP(P,.06,.09,.15);}}
  },()=>{scene.remove(dome);mat.dispose();soDrop(core);for(const s of shards)soDrop(s.g);for(const r of rocks)scene.remove(r.m);});
  // ground: ring, scorch, light, sparks
  SHAPES_Q.push({k:'decal',x,y,col:'#000000',s1:R/34,life:4,op:.45});
  FX.flashLight(x,y,h+Rw*.6,relay?'#a9a0ff':'#3fd6ff',ov?7:5,Rw*3.2,.45);FX.flashSprite(x,y,h+Rw*.5,'#ffffff',.4,Rw*.9,.12,2);
  F.sparks(topP,ov?40:26,Rw*1.1,'#e9feff','#2bd6ff',{life:1.2,size:1.6,g:.6});
  if(relay){const pc=soSprite(1,'#b8b4ff',.9);pc.position.copy(base);pc.position.y+=Rw*hs*.6;pc.scale.set(Rw*.35,Rw*hs*1.9,1);scene.add(pc);F.clip(.35,t=>{pc.material.opacity=.9*(1-t/.35);},()=>soDrop(pc));}
}

// ---------------- aura (ground lightning + range ring) ----------------
const SO_RING_FS=`uniform float uT,uA;varying vec2 vUv;
void main(){float r=vUv.y;float line=exp(-pow((r-.5)*14.,2.)),soft=exp(-pow((r-.5)*3.6,2.));
  float seg=.6+.4*sin(vUv.x*6.2832*18.-uT*5.);float fl=.85+.15*sin(uT*31.+vUv.x*90.);
  vec3 c=vec3(.15,.75,1.3)*line*1.6*fl+vec3(.02,.3,1.)*soft*.6;gl_FragColor=vec4(c,(line*(.75+.25*seg)+soft*.25)*uA);}`;
// ring strip that hugs the terrain (a flat ring sinks into hills): (N+1)×2 verts in world space, rewritten each frame
function soRingMesh(){const N=128,g=new THREE.BufferGeometry(),P=new Float32Array((N+1)*2*3),U=new Float32Array((N+1)*2*2),ix=[];
  for(let i=0;i<=N;i++){U[i*4]=i/N;U[i*4+1]=0;U[i*4+2]=i/N;U[i*4+3]=1;if(i<N){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SO_RING_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false}));
  m.renderOrder=6;m.frustumCulled=false;m.N=N;return m;}
function soRingSet(m,cx,cy,ch,R,w){const P=m.geometry.attributes.position.array,N=m.N;
  for(let i=0;i<=N;i++){const a=i/N*6.2832,c=Math.cos(a),s=Math.sin(a);for(let k=0;k<2;k++){const r=R+(k?w:-w),x=cx+c*r,y=cy+s*r,o=(i*2+k)*3;P[o]=tx(x);P[o+1]=GY(x,y)+ch+.12;P[o+2]=tz(y);}}
  m.geometry.attributes.position.needsUpdate=true;}
function soAuraOne(A,key,cx,cy,ch,R,dt,now){let r=A[key];if(!r){r=A[key]={m:soRingMesh(),T:0};scene.add(r.m);}soAdd(r.m);
  soRingSet(r.m,cx,cy,ch,R,R*.1);r.m.material.uniforms.uT.value=now/1000;r.m.material.uniforms.uA.value=A.f*(1+(A.pulse||0)*1.2);
  r.T-=dt;if(r.T<=0&&A.f>.3){r.T=.08;for(let i=0;i<2;i++){const an=rnd(0,6.283),d=rnd(.15,.85)*R;soBoltP(soGroundPath(cx+Math.cos(an)*d,cy+Math.sin(an)*d,an+rnd(-1.4,1.4),R*rnd(.12,.25),7,ch+.08),.09,.06,.08);}}}
function soAuraView(o,S,dt,now){const A=o.soAu||(o.soAu={f:0});const on=S&&S[6]>0,orb=on&&S[6]>=1000;
  A.f+=((on?1:0)-A.f)*Math.min(1,dt*8);A.pulse=Math.max(0,(A.pulse||0)-dt*4);
  if(!on&&A.f<.02){for(const k of ['me','orb'])if(A[k]){soDrop(A[k].m);A[k]=null;}return;}
  const R=SAURA.v.r,b=o.g.position,me=simOf(b);soAuraOne(A,'me',me.x,me.y,0,R,dt,now);
  if(orb&&o.soV){const q=simOf(o.soV.pos);soAuraOne(A,'orb',q.x,q.y,0,R,dt,now);}else if(A.orb){A.orb.m.material.uniforms.uA.value*=.8;if(A.f<.1||!orb){soDrop(A.orb.m);A.orb=null;}}}
// pulse: lightning spreads along the ground from the centre out to the ring
function soAuraPulse(x,y,R){for(let i=0;i<10;i++){const an=i/10*6.283+rnd(-.2,.2),P=soGroundPath(x,y,an,R*rnd(.85,1),11,.1);soBoltP(P,.2,.12,.16);
    if(Math.random()<.6){const k=Math.floor(rnd(3,8)),Q=P[k],sq=simOf(Q);soBoltP(soGroundPath(sq.x,sq.y,an+rnd(-1,1),R*rnd(.15,.3),6,.1),.16,.07,.1);}}
  FX.flashLight(x,y,.6,'#3fd6ff',2.5,R*S3*1.6,.22);}

// ---------------- Lightning Shield (2 spinning panels with lightning lines) + orb zone dome ----------------
const SO_SH_FS=`uniform float uT,uA,uRx,uRy,uDome;uniform vec3 uC;varying vec2 vUv;
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
void main(){vec2 q=vec2(vUv.x*uRx,vUv.y*uRy);float fy=fract(q.y),row=floor(q.y),st=floor(uT*12.);float d=1.;
  for(int i=0;i<3;i++){float fi=float(i),s=row*13.1+fi*7.3+st*3.7;float y=.2+fi*.3+(n1(q.x*7.+s)-.5)*.22+(n1(q.x*23.+s*1.9)-.5)*.07;d=min(d,abs(fy-y));}
  float bx=fract(q.x*2.5+n1(fy*5.+st)*.25);float vb=smoothstep(.015,0.,abs(bx-.5)-.0)*step(.55,h1(floor(q.x*2.5)+row*7.+st));d=min(d,mix(1.,.0,vb*.0));
  float line=exp(-d*d*5200.)+exp(-d*d*260.)*.35+vb*.25;
  float fx=uDome>.5?1.:smoothstep(0.,.22,vUv.x)*smoothstep(1.,.78,vUv.x),fyE=uDome>.5?smoothstep(1.,.75,vUv.y)*smoothstep(0.,.05,vUv.y):smoothstep(0.,.2,vUv.y)*smoothstep(1.,.8,vUv.y);
  float fl=.75+.25*sin(uT*37.+q.x*9.);float a=(line*fl*1.1+.07+(uDome>.5?(1.-vUv.y)*.05:0.))*fx*fyE*uA;
  gl_FragColor=vec4(uC*(1.+line*1.4),a);}`;
function soShMat(rx,ry,dome){return new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:0},uRx:{value:rx},uRy:{value:ry},uDome:{value:dome?1:0},uC:{value:new THREE.Color(.2,.85,1.25)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SO_SH_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});}
function soShieldMake(){const g=new THREE.Group(),mats=[];for(const k of [0,1]){const m=soShMat(1.6,1,0),me=new THREE.Mesh(new THREE.LatheGeometry(LG_SH.prof.map(([r,y])=>new THREE.Vector2(r*.92,y)),LG_SH.facets,k*Math.PI-LG_SH.arc/2,LG_SH.arc),m);me.renderOrder=7;me.frustumCulled=false;g.add(me);mats.push(m);}scene.add(g);return {g,mats};}
function soShieldView(o,p,S,dt,now){const H=o.soShV||(o.soShV={k:0,z:0});const on=!!S&&S[7]>0,zone=on&&S[7]>=1000;
  let inZone=!zone;if(zone&&o.soV){const a=simOf(o.soV.pos),b=simOf(o.g.position);inZone=Math.hypot(a.x-b.x,a.y-b.y)<=LSHLD.v.r;}
  H.k+=(((on&&inZone)?1:0)-H.k)*Math.min(1,dt*(on?10:6));H.z+=((zone?1:0)-H.z)*Math.min(1,dt*8);
  if(!S&&H.k<.02&&H.z<.02){if(H.p){soDrop(H.p.g);H.p=null;}if(H.d){soDrop(H.d);H.d=null;}return;}
  const t=now/1000;
  if(H.k>.02){if(!H.p)H.p=soShieldMake();soAdd(H.p.g);H.p.g.visible=o.g.visible!==false;H.p.g.position.copy(o.g.position);H.p.g.position.y+=LG_SH.y;H.p.g.rotation.y=t*LG_SH.spin;
    const hit=o.soShHit&&now-o.soShHit<160?1.8:1;for(const m of H.p.mats){m.uniforms.uT.value=t%100;m.uniforms.uA.value=.75*H.k*hit;}}
  else if(H.p){soDrop(H.p.g);H.p=null;}
  if(H.z>.02&&o.soV){if(!H.d){H.d=new THREE.Mesh(soDomeGeo(),soShMat(9,3,1));H.d.renderOrder=7;H.d.frustumCulled=false;scene.add(H.d);}soAdd(H.d);
    const q=simOf(o.soV.pos),Rw=LSHLD.v.r*S3;H.d.position.set(tx(q.x),GY(q.x,q.y),tz(q.y));H.d.scale.set(Rw,Rw*.62,Rw);H.d.rotation.y=t*.35;H.d.material.uniforms.uT.value=t%100;H.d.material.uniforms.uA.value=.55*H.z;}
  else if(H.d){soDrop(H.d);H.d=null;}}

// ---------------- Aim laser (soft-edged, mostly blue) ----------------
const SO_BEAM_FS=`uniform float uT,uA;varying vec2 vUv;
void main(){float v=vUv.y*2.-1.;float core=exp(-v*v*38.),body=exp(-v*v*5.5);float flow=.72+.28*sin(vUv.x*70.-uT*55.);
  float endf=smoothstep(0.,.015,vUv.x)*smoothstep(1.,.985,vUv.x);
  vec3 c=vec3(.02,.22,1.)*body*1.25+vec3(.22,.62,1.)*core*.95;gl_FragColor=vec4(c,(body*.6*flow+core*.8)*endf*uA);}`;   // mostly blue, soft gaussian edges (user: core not too white)
function soBeamGeo(){if(_soBeamG)return _soBeamG;const a=new THREE.PlaneGeometry(1,1);a.translate(.5,0,0);a.rotateY(-Math.PI/2);const b=a.clone();b.rotateZ(Math.PI/2);
  const g=new THREE.BufferGeometry(),pa=a.attributes.position.array,pb=b.attributes.position.array,P=new Float32Array(pa.length*2),U=new Float32Array(a.attributes.uv.array.length*2);
  P.set(pa);P.set(pb,pa.length);U.set(a.attributes.uv.array);U.set(b.attributes.uv.array,a.attributes.uv.array.length);const ia=Array.from(a.index.array),n=a.attributes.position.count;
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(ia.concat(ia.map(i=>i+n)));g.userData.keep=true;_soBeamG=g;return g;}
function soLaserFx(A,B,relay){const F=natFx(),u={uT:{value:0},uA:{value:1}},mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SO_BEAM_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});
  const m=new THREE.Mesh(soBeamGeo(),mat),L=A.distanceTo(B);m.position.copy(A);m.lookAt(B);m.frustumCulled=false;m.renderOrder=9;scene.add(m);
  F.clip(.4,t=>{const k=t/.4,w=1.15*(1-soEase(k))+.08;m.scale.set(w,w,L);u.uT.value=t;u.uA.value=1-k*k;},()=>{scene.remove(m);mat.dispose();});
  soBoltP(soJag(A,B,12,.5),.1,.045,.35);const s=soSprite(1.6,'#3f9dff',1);s.position.copy(A);scene.add(s);F.clip(.18,t=>{s.material.opacity=1-t/.18;},()=>soDrop(s));}

// ---------------- events ----------------
const SO_EV=new Set(['sothrow','soblink','sohit','soline','soshot','soboom','sorecall','sohome','sovwind','sovboom','sotp','soaura','sopulse','soshon','soaim','solaser','sorelayb']);
function soGlitchAt(P){const F=natFx(),g=new THREE.Group();g.position.copy(P);for(let i=0;i<6;i++){const s=soSprite(1,'#8ff6ff',.9);g.add(s);}scene.add(g);
  F.clip(.18,t=>{for(const s of g.children){s.visible=Math.random()<.75;s.position.set(rnd(-.5,.5),rnd(-.3,.3),rnd(-.2,.2));s.scale.set(rnd(.5,1.3),rnd(.04,.12),1);s.material.opacity=.9*(1-t/.18);}},()=>soDrop(g));}
function stormOrbEfx(ev){if(!SO_EV.has(ev.z))return false;
  const F=natFx(),x=ev.x,y=ev.y,H=ev.h??1,o=ev.id!=null?PM3.get(ev.id):null,mine=ev.id===NET.myId,me=myPos(),near=!me||Math.hypot(x-me.x,y-me.y)<1100;
  switch(ev.z){
    case 'sothrow':if(o){o.soFl={A:o.soV&&o.soV.has?o.soV.pos.clone():soW(x,y,H),B:soW(ev.x2,ev.y2,ev.h2),t0:SO_NOW,T:ev.T||.44,k:1};skAnim({id:ev.id,s:'so_ba_throw'});}
      if(near)snd('whoosh',{x,y,vol:.45});break;
    case 'soblink':soGlitchAt(soW(x,y,H));if(o&&o.soV){o.soV.gl=.16;o.soV.hist.length=0;o.soFl=null;}if(near)snd('zap',{x,y,vol:.25});break;
    case 'sohit':{const A=soW(ev.x2,ev.y2,ev.h2),B=soW(x,y,H);soBoltP(soJag(A,B,8,.35),.1,.07,.18);F.sparks(B,10,3.5,'#e9feff','#2bd6ff',{life:.6,size:1});FX.flashLight(x,y,H,'#3fd6ff',1.4,5,.12);if(near)snd('zap',{x,y,vol:.3});break;}
    case 'soline':{let A=soW(x,y,H);if(o){o.g.updateMatrixWorld(true);A=o.tip.getWorldPosition(new THREE.Vector3());skAnim({id:ev.id,s:'so_ba_line'});}const B=soW(ev.x2,ev.y2,ev.h2);
      soBoltP(soJag(A,B,12,.6),.13,.11,.32);soBoltP(soJag(A,B,10,.9),.09,.05,.45);FX.flashSprite(ev.x2,ev.y2,ev.h2,'#7fefff',.16,.8,.08,1);if(ev.t)F.sparks(B,12,4,'#e9feff','#2bd6ff',{life:.6});
      if(near)snd('zap',{x,y,vol:.45});break;}
    case 'soshot':if(o){const A=o.soV&&o.soV.has?o.soV.pos.clone():soW(x,y,H),B=soW(ev.x2,ev.y2,ev.h2);o.soFl={A,B,t0:SO_NOW,T:Math.max(.08,A.distanceTo(B)/(SOV.shotSp*S3)),k:2};}
      if(near){snd('whoosh',{x,y,vol:.6});snd('zap',{x,y,vol:.3});}break;
    case 'soboom':soDome(x,y,ev.g??Math.max(0,H-1),ev.r||140,'shot');if(near){snd('boom',{x,y,vol:.45});snd('zap',{x,y,vol:.5});}if(me&&Math.hypot(x-me.x,y-me.y)<400)shake(2.5);break;
    case 'sorecall':if(o){o.soFl=null;if(o.soV)o.soV.ret=1;}FX.flashSprite(x,y,H,'#7fefff',.2,1.2,.1,1);if(near)snd('whoosh',{x,y,vol:.35});break;
    case 'sohome':if(o&&o.soV){o.soV.gl=.1;o.soV.ret=0;}FX.flashSprite(x,y,H,'#bff8ff',.15,.9,.08,1);break;
    case 'sovwind':if(o){o.soOvW={P:soW(x,y,H),t0:SO_NOW,T:ev.T||.35};}{const P=soW(x,y,H);for(let i=0;i<14;i++){const d=new THREE.Vector3(rnd(-1,1),rnd(-.4,1),rnd(-1,1)).normalize().multiplyScalar(rnd(2,3.5));later(i*.018,()=>soBoltP(soJag(P.clone().add(d),P,6,.35),.06,.05,.12));}}
      FX.flashLight(x,y,H,'#3fd6ff',2.5,8,.35);if(near)snd('zap',{x,y,vol:.5});break;
    case 'sovboom':if(o)o.soOvW=null;soDome(x,y,H,ev.r||220,'ov',ev.oh);if(near){snd('boom',{x,y,vol:.7});snd('zap',{x,y,vol:.7});}if(me&&Math.hypot(x-me.x,y-me.y)<500)shake(mine?5:3.5);break;
    case 'sotp':{const A=soW(x,y,H+1),B=soW(ev.x2,ev.y2,ev.h2+1);soGlitchAt(A);soGlitchAt(B);for(let i=0;i<3;i++)soBoltP(soJag(A,B,12,.6+i*.3),.16,i?.06:.16,.3);
      const s=soSprite(1,'#7fefff',.8);s.position.copy(A).lerp(B,.5);s.scale.set(A.distanceTo(B),.5,1);scene.add(s);F.clip(.2,t=>{s.material.opacity=.8*(1-t/.2);},()=>soDrop(s));
      if(o&&o.soV){o.soV.gl=.2;o.soV.hist.length=0;}if(near)snd('whoosh',{x,y,vol:.6});break;}
    case 'soaura':if(o&&o.soAu)o.soAu.pulse=1;soAuraPulse(x,y,ev.r||280);if(ev.o&&o&&o.soV){const q=simOf(o.soV.pos);soAuraPulse(q.x,q.y,ev.r||280);}if(near)snd('zap',{x,y,vol:.5});break;
    case 'sopulse':if(o&&o.soAu)o.soAu.pulse=1;soAuraPulse(x,y,ev.r||280);if(ev.o)soAuraPulse(ev.o[0],ev.o[1],ev.r||280);if(near)snd('zap',{x,y,vol:.3});break;
    case 'soshon':{const P=o?o.g.position.clone():soW(x,y,H);P.y+=1.1;F.sparks(P,24,4,'#e9feff','#2bd6ff',{life:.6});FX.flashLight(x,y,H+1,'#3fd6ff',2.5,8,.3);
      if(ev.o){ring(ev.o[0],ev.o[1],'#5ce9ff',ev.r||200,.45,ev.o[2]+.15);soAuraPulse(ev.o[0],ev.o[1],(ev.r||200)*.9);}if(near)snd('buff',{x,y,vol:.5});break;}
    case 'soaim':if(o&&o.soV)o.soV.gl=.12;FX.flashLight(x,y,H+2,'#3fd6ff',2,6,.25);if(mine)snd('zap',{x,y,vol:.35});break;
    case 'solaser':{let A=soW(x,y,H);if(o&&o.soV&&o.soV.has&&!ev.rl&&(VIEW.cur?.P.find(q=>q.id===ev.id)?.so?.[0]??1)===0)A=o.soV.pos.clone();else if(o){o.g.updateMatrixWorld(true);A=o.tip.getWorldPosition(new THREE.Vector3());}
      const B=soW(ev.x2,ev.y2,ev.h2);soLaserFx(A,B,ev.rl);if(o)skAnim({id:ev.id,s:'so_aimshot'});
      if(ev.rl){if(o)o.soRel={t0:SO_NOW,T:ev.T||.3};F.sparks(B,16,3,'#f1f0ff','#7d8bff',{life:.5});}
      else{const R=ev.r||120;ring(ev.x2,ev.y2,'#4fb8ff',R,.35,Math.max(.15,ev.h2-1));for(let i=0;i<7;i++){const an=i/7*6.283;soBoltP(soJag(B,soW(ev.x2+Math.cos(an)*R*rnd(.6,1),ev.y2+Math.sin(an)*R*rnd(.6,1),Math.max(.1,ev.h2-1)),7,.5),.14,.07,.2);}
        F.sparks(B,22,5,'#dff6ff','#2a7dff',{life:.7});FX.flashLight(ev.x2,ev.y2,ev.h2,'#3f9dff',3.5,12,.3);}
      if(near){snd('zap',{x,y,vol:.8});snd('whoosh',{x,y,vol:.4});}if(mine)shake(2);break;}
    case 'sorelayb':soDome(x,y,ev.g??Math.max(0,H-1.2),ev.r||200,'relay');if(near){snd('boom',{x,y,vol:.75});snd('zap',{x,y,vol:.7});}if(me&&Math.hypot(x-me.x,y-me.y)<500)shake(4);break;
  }
  return true;}
