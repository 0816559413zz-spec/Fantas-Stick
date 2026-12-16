// ---------- ไฟแบบใหม่ (2026-10-19): shader ไฟเคลื่อนไหวจริง (noise ไหล) ใช้กับลูกไฟ / หางไฟ / กำแพงไฟ / ปีกไฟ / เกราะ Colossus / ระเบิดลูกไฟ ----------
// หลักการสี: ส่วนร้อน (แกน) = เหลืองขาว ผสมแบบบวกแสง • ส่วนที่เย็นลง = ส้ม → แดงเข้ม ผสมแบบทึบ (บังฉากหลัง) → ไฟดูมีเนื้อ ไม่ขาวโพลน
// fireMat({mode:'ball'|'sheet', ...}) • mode ball = ทรงกลม/ชิ้นเกราะ (noise ในพิกัดวัตถุ ไหลตาม flow) • mode sheet = แผ่น/กรวย/แถบ (uv.y 0 = ฐานร้อน → 1 = ปลายเปลว)
const FIRE_U={time:{value:0},cel:PCEL};
const FIRE_GLSL=`
vec3 m289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}vec4 m289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 perm(vec4 x){return m289(((x*34.0)+1.0)*x);}vec4 tis(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
 vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
 vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=m289(i);
 vec4 p=perm(perm(perm(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
 float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
 vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
 vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
 vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
 vec4 nm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=nm.x;p1*=nm.y;p2*=nm.z;p3*=nm.w;
 vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
 return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
float fbm(vec3 p){float f=0.0,a=0.5;for(int i=0;i<3;i++){f+=a*snoise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=0.5;}return f*0.57+0.5;}
uniform float uFCel;
vec3 fireRamp(float h){vec3 c=mix(vec3(0.28,0.03,0.0),vec3(0.9,0.2,0.02),smoothstep(0.0,0.35,h));
 c=mix(c,vec3(1.0,0.52,0.08),smoothstep(0.3,0.58,h));c=mix(c,vec3(1.0,0.84,0.42),smoothstep(0.58,0.82,h));c=mix(c,vec3(1.0,0.97,0.86),smoothstep(0.82,1.05,h));
 if(uFCel>0.5){c=vec3(0.85,0.1,0.02);c=mix(c,vec3(1.0,0.36,0.03),smoothstep(0.17,0.21,h));c=mix(c,vec3(1.0,0.66,0.1),smoothstep(0.26,0.33,h));c=mix(c,vec3(1.0,0.88,0.42),smoothstep(0.38,0.48,h));c=mix(c,vec3(1.06,0.96,0.5),smoothstep(0.56,0.78,h));}   // cel: 5 แถบสีแบน ขอบแดงส้มบาง → เหลือง → แกนขาวเหลืองกว้าง (ตามภาพอ้างอิงผู้ใช้ 2026-11-11)
 return c;}
`;
// สีเปลี่ยนได้ด้วย tint (คูณ) • int = ความสว่าง (bloom จับเฉพาะส่วนร้อน) • op = ความทึบรวม
function fireMat(o){o=o||{};const sheet=o.mode==='sheet';
  const U={time:FIRE_U.time,uOp:{value:o.op===undefined?1:o.op},uInt:{value:o.int||1.15},uScale:{value:new THREE.Vector3(...(o.scale||(sheet?[6,2.2,1]:[1.6,1.6,1.6])))},
    uFlow:{value:new THREE.Vector3(...(o.flow||[0,1,0]))},uSpeed:{value:o.speed||(sheet?1.4:1.2)},uHeat:{value:o.heat||0},uSeed:{value:o.seed===undefined?Math.random()*50:o.seed},
    uSide:{value:o.side?1:0},uTint:{value:new THREE.Color(o.tint||'#ffffff')},uDis:{value:0},uRim:{value:o.rim===undefined?1:o.rim},uDisp:{value:o.disp||0},uInv:{value:o.shell?1:0},uNz:{value:NOISETEX},uFCel:FIRE_U.cel};
  // ball + disp: ดันผิวออกตาม noise (ขอบเป็นลิ้นไฟ) และยืดไปด้านหลังทิศไหล (-flow) เป็นหางเปลว
  const vs=`uniform float time,uSpeed,uSeed,uDisp;uniform vec3 uScale,uFlow;varying vec3 vP;varying vec3 vN;varying vec3 vV;varying vec2 vUv;${!sheet&&o.disp?FIRE_GLSL:''}
  void main(){vUv=uv;vP=position;vec3 p=position;
  ${!sheet&&o.disp?`vec3 fd=normalize(uFlow+vec3(1e-4));float t=time*uSpeed;float dn=fbm(position*uScale*0.7-uFlow*t*1.1+vec3(uSeed));float bk=max(0.0,dot(normal,-fd));
    p+=normal*((dn-0.42)*uDisp*(1.0+bk*2.2))-fd*bk*bk*uDisp*1.6*dn;`:''}
  vec4 mv=modelViewMatrix*vec4(p,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
  const fs=`uniform sampler2D uNz;uniform float time,uOp,uInt,uSpeed,uHeat,uSeed,uSide,uDis,uRim,uInv;uniform vec3 uScale,uFlow,uTint;varying vec3 vP;varying vec3 vN;varying vec3 vV;varying vec2 vUv;${FIRE_GLSL}
  void main(){float h;
  ${sheet?`vec2 uv=vUv;${o.flip?'uv.y=1.0-uv.y;':''}float t=time*uSpeed;
    // noise จากภาพ (ต่อกันรอบวงพอดี: จำนวนรอบแนวนอนเป็นจำนวนเต็ม) • w = บิดเปลวให้พลิ้ว
    float fx=max(1.0,floor(uScale.x*0.25+0.5)),fy=uScale.y*0.25;
    float w=texture2D(uNz,vec2(uv.x*fx*0.5+uSeed,uv.y*fy*0.5-t*0.15)).r;
    float n=texture2D(uNz,vec2(uv.x*fx+(w-0.5)*0.22+uSeed*0.37,uv.y*fy-t*0.25)).r*0.68+texture2D(uNz,vec2(uv.x*fx*2.0+uSeed*0.71,uv.y*fy*2.0-t*0.5)).r*0.32;
    h=(1.0-uv.y)*0.92+(n-0.5)*2.3-0.06+uHeat;
    h*=mix(1.0,smoothstep(0.0,0.16,uv.x)*smoothstep(1.0,0.84,uv.x),uSide);
    h-=smoothstep(0.75,1.0,uv.y)*0.5;`
   :`float fr=abs(dot(normalize(vN),normalize(vV)));fr=mix(fr,1.0-fr,uInv);float t=time*uSpeed;
    vec3 q=vP*uScale-uFlow*t;float n=fbm(q+vec3(uSeed));float n2=fbm(q*2.1+vec3(uSeed*1.7,0.0,0.0));
    h=mix(0.5,fr*0.78,uRim)+(n-0.5)*1.9+(n2-0.5)*0.55+uHeat;`}
  h-=uDis*1.3;
  if(h<0.06)discard;
  float a=smoothstep(0.06,0.32,h)*uOp;float add=smoothstep(0.5,0.92,h);
  vec3 c=fireRamp(h)*uTint*uInt;
  gl_FragColor=vec4(c*a,a*(1.0-add*0.6));
  if(uFCel>0.5){   // cel: ตัดขอบที่ระดับเดียวกับส่วนที่ 'เห็นชัด' ของไฟเดิม (h≈0.3) → ยังเป็นลิ้นไฟ มีช่องโหว่ ขอบไหว ไม่กลายเป็นแผ่นทึบเต็มชิ้น
    float ca=smoothstep(0.27,0.33,h)*step(0.25,uOp);float hh=(h-0.27)/0.73;
    float al=ca*mix(1.0,0.82*uOp,uInv);   // เปลือกขอบ (shell เช่นเกราะยักษ์ไฟ) = โปร่งนิด ๆ เห็นตัวข้างใน
    gl_FragColor=vec4(fireRamp(hh)*uTint*min(uInt,1.05)*al,al);}}`;
  const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:o.back?THREE.BackSide:o.single?THREE.FrontSide:THREE.DoubleSide,
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});
  m.userData.keep=!!o.keep;return m;}
// ---------- ชิ้นงานสำเร็จรูป ----------
const _fbGeo=new THREE.SphereGeometry(1,40,28),_fbGeo2=new THREE.IcosahedronGeometry(1,4);
// ลูกไฟ: แกนเหลืองขาว + เปลือกเปลวไฟหมุนวน 2 ชั้น (เปลวไหลไปทาง -flow) • คืน Group (userData.mats ใช้ปรับ)
function makeFireBall(o){o=o||{};const g=new THREE.Group(),flow=o.flow||[0,0,-1];
  const m1=fireMat({mode:'ball',flow,scale:[2.2,2.2,2.2],speed:1.6,int:1.0,heat:0.02,disp:0.18,keep:o.keep});
  const m2=fireMat({mode:'ball',flow,scale:[1.5,1.5,1.5],speed:2.1,int:0.95,heat:-0.24,op:0.9,disp:0.45,keep:o.keep});
  const a=new THREE.Mesh(_fbGeo,m1),b=new THREE.Mesh(_fbGeo2,m2);b.scale.setScalar(1.3);a.scale.setScalar(0.85);g.add(a,b);
  const core=new THREE.Sprite(glowMat('#ffd890',0.8));core.scale.setScalar(1.15);if(o.keep)core.material.userData.keep=true;g.add(core);
  g.userData.mats=[m1,m2];g.userData.core=core;g.userData.shell=b;return g;}
// Flame Chakram ring (Fire v2 Q, user 2026-12-16 r2): ring in the XY plane (axis z), radius 1. Bright core + shader fire
//  shell + 7 sharp hooked blade teeth (curved like a saw blade, pointing along the spin = +angle).
const _ckTooth=(()=>{const S=new THREE.Shape();S.moveTo(0.95,-0.22);S.quadraticCurveTo(1.45,-0.14,1.78,0.48);S.quadraticCurveTo(1.32,0.14,0.95,0.2);S.lineTo(0.95,-0.22);return new THREE.ShapeGeometry(S,6);})(),
  _ckToothI=(()=>{const S=new THREE.Shape();S.moveTo(1.0,-0.1);S.quadraticCurveTo(1.36,-0.05,1.58,0.34);S.quadraticCurveTo(1.26,0.1,1.0,0.12);S.lineTo(1.0,-0.1);return new THREE.ShapeGeometry(S,6);})(),
  _ckCore=new THREE.TorusGeometry(1,0.1,8,40),_ckShell=new THREE.TorusGeometry(1,0.17,12,48);
function makeChakram(o){o=o||{};const g=new THREE.Group(),keep=!!o.keep;
  const mc=new THREE.MeshBasicMaterial({color:'#fff0b8'}),mo=new THREE.MeshBasicMaterial({color:'#e8460a',side:THREE.DoubleSide}),mi=new THREE.MeshBasicMaterial({color:'#ffc24a',side:THREE.DoubleSide});
  const mf=fireMat({mode:'ball',flow:[0,0,1],scale:[3.2,3.2,3.2],speed:2.6,int:0.85,heat:-0.08,disp:0.2,keep});
  for(const m of [mc,mo,mi])m.userData.keep=keep;
  g.add(new THREE.Mesh(_ckCore,mc));const sh=new THREE.Mesh(_ckShell,mf);g.add(sh);
  for(let k=0;k<7;k++){const a=k/7*Math.PI*2,t=new THREE.Mesh(_ckTooth,mo),u=new THREE.Mesh(_ckToothI,mi);t.rotation.z=u.rotation.z=a;u.position.z=0.02;t.renderOrder=u.renderOrder=5;g.add(t,u);}
  g.userData.shell=sh;return g;}
// กรวยหางไฟ (ฐานอยู่ที่ z=0 ปลายแหลมไปทาง -z ยาว 1) — ใช้กับลูกไฟ / หางพุ่ง
// uv.y ของ CylinderGeometry: 0 = ฐาน (ติดลูกไฟ) → 1 = ปลายแหลม (ตรงกับที่ shader sheet ต้องการอยู่แล้ว)
const _ftGeo=(()=>{const g=new THREE.CylinderGeometry(0,1,1,20,8,true);g.rotateX(-Math.PI/2);g.translate(0,0,-0.5);return g;})();
function makeFireTail(o){o=o||{};const m=fireMat({mode:'sheet',scale:[5,2.4,1],speed:o.speed||3.2,int:o.int||1.15,heat:o.heat===undefined?0.0:o.heat,op:o.op,keep:o.keep,flip:o.flip});   // flip: hottest at the narrow end (flame breath)
  const t=new THREE.Mesh(_ftGeo,m);t.userData.mat=m;return t;}
// กำแพงไฟวงกลม (Ring of Embers): แถบทรงกระบอกเปิดซ้อนกัน เปลวเลียขึ้นด้านบน — r,h หน่วยโลก • o.thick = 4 ชั้น (หนา แน่น — รอบ Pyro 2026-10-19) • m.userData.h0 = ค่าความร้อนตั้งต้น
function makeFireWall(r,h,o){o=o||{};const g=new THREE.Group(),mats=[];
  const L=o.thick?[[r*0.975,h*0.8,Math.round(r*4.2),1.8,0.08],[r,h,Math.round(r*3.2),1.5,-0.02],[r*1.02,h*1.2,Math.round(r*2.3),1.2,-0.18],[r*1.045,h*1.05,Math.round(r*2.8),1.35,-0.1]]
    :[[r,h,Math.round(r*3.2),1.5,-0.02],[r*1.02,h*1.2,Math.round(r*2.3),1.2,-0.18]];
  for(const [rr,hh,sx,sp,ht] of L){
    const geo=new THREE.CylinderGeometry(rr,rr,hh,96,6,true);geo.translate(0,hh/2,0);
    const m=fireMat({mode:'sheet',scale:[sx,1.6,1],speed:sp,int:0.92,heat:ht});m.userData.h0=ht;mats.push(m);g.add(new THREE.Mesh(geo,m));}
  g.userData.mats=mats;return g;}
// ระเบิดลูกไฟ: ทรงกลมไฟขยายตัวแล้วสลายเป็นเปลวแดงเข้ม (uDis) — R หน่วยโลก
const FIREV=[];
function fireBlast(x,y,h,R,life,o){o=o||{};const g=new THREE.Group(),m1=fireMat({mode:'ball',flow:[0,1,0],scale:[1.4,1.4,1.4],speed:2.4,int:1.05,heat:0.2,disp:0.25}),m2=fireMat({mode:'ball',flow:[0,1,0],scale:[0.9,0.9,0.9],speed:1.6,int:0.95,heat:-0.05,op:0.9,disp:0.4});
  const a=new THREE.Mesh(_fbGeo2,m1),b=new THREE.Mesh(_fbGeo2,m2);b.scale.setScalar(1.25);g.add(a,b);
  g.position.set(tx(x),h+GY(x,y),tz(y));g.scale.setScalar(R*0.25);scene.add(g);
  FIREV.push({g,mats:[m1,m2],age:0,life:life||0.6,R,up:o.up||0.6,kind:'blast'});return g;}
// ของชั่วคราวที่ต้องอัปเดตเอง: {g,mats,age,life,fn(v,k,dt)}
function fireTemp(g,mats,life,fn){scene.add(g);FIREV.push({g,mats,age:0,life,fn,kind:'fn'});return g;}
function updateFireV(dt){FIRE_U.time.value+=dt;
  for(let i=FIREV.length-1;i>=0;i--){const v=FIREV[i];v.age+=dt;const k=Math.min(1,v.age/v.life);
    if(v.kind==='blast'){const e=1-Math.pow(1-k,3);v.g.scale.setScalar(v.R*(0.25+0.85*e));v.g.position.y+=v.up*dt*v.R*0.5;v.mats[0].uniforms.uDis.value=Math.pow(k,1.3)*0.95;v.mats[1].uniforms.uDis.value=Math.pow(k,1.1)*0.85;}
    else if(v.fn)v.fn(v,k,dt);
    if(v.age>=v.life){(v.g.parent||scene).remove(v.g);v.g.traverse(m=>{if(m.geometry&&m.geometry!==_fbGeo&&m.geometry!==_fbGeo2&&m.geometry!==_ftGeo&&!m.geometry.userData.keep)m.geometry.dispose();});v.mats.forEach(m=>m.dispose());FIREV.splice(i,1);}}}
// ---------- ปีกไฟ (Dragonfall) จากไฟล์ Blender mesh_fire_wing (assets/src/fx_meshes_build.py) ----------
// คืน Group ที่มีปีก 2 ข้าง (userData.wings=[{piv,sd}] — sd +1 = ปีกซ้าย −1 = ขวา) หรือ null ถ้าไฟล์ยังไม่โหลด (ระหว่างนั้นใช้ปีกอนุภาคเดิม)
// หมุนปีก: piv.rotation.z = sd×ยก/กระพือ • piv.rotation.y = sd×พับไปหลัง
function makeFireWings(){
  if(!MODELS.ready.get('mesh_fire_wing')){if(!MODELS.fail.has('mesh_fire_wing'))loadModel('mesh_fire_wing');return null;}
  const g=new THREE.Group(),mat=fireMat({mode:'sheet',scale:[1.5,2.6,1],speed:2.3,int:1.0,heat:0.06,side:true}),wings=[];
  for(const sd of [1,-1]){const piv=new THREE.Group(),inst=modelInst('mesh_fire_wing');inst.traverse(m=>{if(m.isMesh){m.material=mat;m.castShadow=m.receiveShadow=false;m.renderOrder=3;}});
    const mir=new THREE.Group();mir.scale.x=sd;mir.add(inst);piv.add(mir);g.add(piv);wings.push({piv,sd});}
  g.userData={wings,mat};return g;}
// ท่าปีก: open 0..1 (กาง) • flap = ยกขึ้นลง (เรเดียน) • fold 0..1 (พับไปหลัง)
function poseFireWings(W,open,flap,fold){for(const {piv,sd} of W.userData.wings){piv.rotation.set(0,sd*(fold*1.45+(1-open)*1.2+0.25),sd*(-0.3+flap)+sd*fold*0.3);piv.scale.setScalar(0.35+0.65*open*(1-fold*0.35));}}
// ---------- ชิ้นงานพื้น/กระแทก (รอบ Pyro 2026-10-19): พื้นแตกเป็นใย (ดำ + ไฟลุกตามรอย) • พื้นไหม้ • วงเวทไฟ • เศษหินกระเด็น • เสาไฟพุ่ง • อุกกาบาต ----------
// ทุกชิ้นผสมแบบทึบ (Normal) → เห็นชัดบนพื้นขาว ไม่ขาวโพลน • สร้างครั้งเดียวต่อเหตุการณ์ (ไม่สร้างใหม่ทุกเฟรม) ลบเองเมื่อหมดอายุผ่าน fireTemp
// x,y,r = พิกเซลระบบเกม • h = ความสูงจากพื้น (หน่วยโลก)
function _crackPaths(R,n){const P=[],main=[];
  for(let i=0;i<n;i++){let an=i/n*6.283+rnd(-0.25,0.25),x=0,z=0;const segs=4+(Math.random()*3|0),len=R*rnd(0.72,1.05)/segs,pts=[[x,z]];main.push(an);
    for(let k=0;k<segs;k++){an+=rnd(-0.45,0.45);x+=Math.cos(an)*len;z+=Math.sin(an)*len;pts.push([x,z]);
      if(k>0&&k<segs-1&&Math.random()<0.55){let ba=an+(Math.random()<0.5?1:-1)*rnd(0.5,1.0),bx=x,bz=z;const bp=[[bx,bz]];for(let j=0;j<2;j++){ba+=rnd(-0.4,0.4);bx+=Math.cos(ba)*len*0.6;bz+=Math.sin(ba)*len*0.6;bp.push([bx,bz]);}P.push({pts:bp,w:0.45});}}
    P.push({pts,w:1});}
  // ใยวงรอบ: เส้นโค้งหยัก ๆ เชื่อมระหว่างรอยแตกหลัก 2 ระยะ
  for(const f of [0.38,0.7])for(let i=0;i<n;i++){if(Math.random()<0.35)continue;const a0=main[i],a1=main[(i+1)%n]+(i===n-1?6.283:0),pts=[];
    for(let k=0;k<=3;k++){const a=lerp(a0,a1,k/3),rr=R*f*rnd(0.9,1.1);pts.push([Math.cos(a)*rr,Math.sin(a)*rr]);}P.push({pts,w:0.35});}
  return P;}
function _crackGeo(P,w,y){const pos=[],idx=[];
  for(const L of P){const n=L.pts.length;for(let k=0;k<n-1;k++){const [ax,az]=L.pts[k],[bx,bz]=L.pts[k+1],dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz)||1,w0=w*L.w*(1-k/n*0.75),w1=w*L.w*(1-(k+1)/n*0.75);
    const nx=-dz/d,nz=dx/d,q=pos.length/3;pos.push(ax+nx*w0,y,az+nz*w0, ax-nx*w0,y,az-nz*w0, bx+nx*w1,y,bz+nz*w1, bx-nx*w1,y,bz-nz*w1);idx.push(q,q+1,q+2,q+1,q+3,q+2);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);return g;}
const _decM=o=>new THREE.MeshBasicMaterial(Object.assign({transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},o));
// ม่านไฟตามรอยแตก: แถบตั้งตามเส้นรอยแตกหลัก (uv.x ตามความยาว, uv.y ฐาน→ปลาย) ใช้ shader sheet เดียวกับกำแพง Ring of Embers → ไฟลุกเลียขึ้นตามรอย
function _crackRibbon(P,H){const pos=[],uv=[],idx=[];let tot=0;const segs=[];
  for(const L of P){if(L.w<0.45)continue;const n=L.pts.length;for(let k=0;k<n-1;k++){const [ax,az]=L.pts[k],[bx,bz]=L.pts[k+1],d=Math.hypot(bx-ax,bz-az);
    segs.push([ax,az,bx,bz,tot,tot+d,H*L.w*(1-k/n*0.7)*rnd(0.6,1.15),H*L.w*(1-(k+1)/n*0.7)*rnd(0.6,1.15)]);tot+=d;}}
  for(const [ax,az,bx,bz,u0,u1,h0,h1] of segs){const q=pos.length/3;pos.push(ax,0,az, bx,0,bz, ax,h0,az, bx,h1,bz);
    uv.push(u0/tot,0, u1/tot,0, u0/tot,1, u1/tot,1);idx.push(q,q+1,q+2,q+1,q+3,q+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return {g,len:tot};}
// พื้นแตกเป็นใย (ผู้เล่น 2026-10-19 รอบ 2: รอยแตกต้องเป็นสีดำ ไม่ใช่สีแดง หรือเป็นไฟลุกแล้วค่อย ๆ ดับ):
// ร่องดำ 2 ชั้น (ขอบเทาดำ + แกนดำสนิท) • o.burn = สูงของไฟที่ลุกตามรอย (หน่วยโลก, 0 = ไม่มีไฟ): พุ่งขึ้นเร็ว → ค้าง → ค่อย ๆ เตี้ยลงและสลายจนดับ (o.burnT = เวลาที่ไฟลุก)
function fireCrackWeb(x,y,h,r,life,o){o=o||{};const R=r*S3,P=_crackPaths(R,o.n||9),w=(o.w||0.14)*Math.max(0.6,Math.min(1.6,R/6));
  const g=new THREE.Group();g.position.set(tx(x),h+GY(x,y),tz(y));g.rotation.y=rnd(0,6.283);
  const dk=_decM({color:'#1c1814',opacity:0}),cr=_decM({color:'#050302',opacity:0}),mats=[dk,cr];
  const m1=new THREE.Mesh(_crackGeo(P,w*1.25,0.012),dk),m2=new THREE.Mesh(_crackGeo(P,w*0.5,0.022),cr);m1.renderOrder=2;m2.renderOrder=3;g.add(m1,m2);
  let fm=null,rb=null,fc=null;const BT=Math.min(life-0.3,o.burnT||life*0.75);
  // ไฟ 3 มิติจริง (volumetric) ลุกตามรอยแตกหลัก: กล่องละ 1 ท่อนรอยแตก ยาวเกินนิดให้ต่อกันเป็นไฟเส้นเดียว → พุ่งขึ้น → ค่อย ๆ เตี้ยลงและดับ เหลือรอยดำ
  if(o.burn>0){const B=[];for(const L of P){if(L.w<0.45)continue;const n=L.pts.length;
      for(let k=0;k<n-1;k++){const [ax,az]=L.pts[k],[bx,bz]=L.pts[k+1],d=Math.hypot(bx-ax,bz-az)||1;
        B.push({c:[(ax+bx)/2,0,(az+bz)/2],ax:[bx-ax,bz-az],hx:d/2+0.35,h:o.burn*L.w*(1-(k+0.5)/n*0.5)*rnd(0.9,1.15),hz:0.32+0.2*L.w});}}
    const vm=fireVol(B,{int:1.0,bias:0.12});vm.position.copy(g.position);vm.rotation.copy(g.rotation);vm.userData.u.uH.value=0.01;fc=vm;
    fireVolTemp(vm,BT,(u,k)=>{const t=k*BT,up=t<0.18?Math.sin(t/0.18*1.7)/Math.sin(1.7):1,kk=Math.max(0,(k-0.3)/0.7);u.uH.value=Math.max(0.01,up*(1-0.55*kk));u.uDis.value=kk;});}
  if(o.burn>0&&!fc){const {g:rg,len}=_crackRibbon(P,1);fm=fireMat({mode:'sheet',scale:[Math.max(12,Math.round(len*2.6)),2.0,1],speed:1.7,int:0.85,heat:-0.16});
    rb=new THREE.Mesh(rg,fm);rb.position.y=0.03;rb.scale.y=0.01;rb.renderOrder=4;g.add(rb);mats.push(fm);
    // กองไฟ 3 มิติ (กำแพงไฟวงเล็ก) ตามรอยแตกหลัก — มองมุมไหนก็เป็นไฟลุก ไม่แบน • ดับไม่พร้อมกัน
    const mains=P.filter(L=>L.w===1);for(let i=0;i<Math.min(o.cols||6,mains.length);i++){const L=mains[(i*Math.ceil(mains.length/(o.cols||6)))%mains.length],q=L.pts[1+(Math.random()*(L.pts.length-2)|0)];
      const c=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y),wx=q[0]*c+q[2-1]*sn,wz=-q[0]*sn+q[1]*c;
      later(rnd(0,0.12),()=>fireBurn(x+wx/S3,y+wz/S3,h,rnd(0.35,0.6),o.burn*rnd(0.9,1.4),BT*rnd(0.7,1.05)));}}
  return fireTemp(g,mats,life,(v)=>{const t=v.age,grow=Math.min(1,t/0.12),out=t>life-0.4?Math.max(0,(life-t)/0.4):1;g.scale.x=g.scale.z=0.55+0.45*grow;
    dk.opacity=0.8*out;cr.opacity=0.95*out;
    if(rb){const up=t<0.18?Math.sin(t/0.18*1.7)/Math.sin(1.7):1,k=Math.max(0,Math.min(1,(t-BT*0.35)/(BT*0.65)));   // k 0→1 = ไฟค่อย ๆ ดับ
      rb.scale.y=Math.max(0.01,o.burn*up*(1-0.85*k)*(1+0.08*Math.sin(t*9)));fm.uniforms.uDis.value=k*0.85;fm.uniforms.uHeat.value=-0.16+(t<0.3?0.22*(1-t/0.3):0)-0.12*k;rb.visible=k<1;}});}
// พื้นไหม้: แผ่นดำเป็นรอยด่าง ๆ + จุดถ่านแดง (ภาพวาดครั้งเดียว)
let _charTex=null;
function charTex(){return _charTex||(_charTex=texCanvas(256,256,(c,w)=>{const m=w/2;const gr=c.createRadialGradient(m,m,0,m,m,m);gr.addColorStop(0,'rgba(18,10,6,0.95)');gr.addColorStop(0.55,'rgba(28,16,10,0.8)');gr.addColorStop(0.85,'rgba(40,24,14,0.35)');gr.addColorStop(1,'rgba(40,24,14,0)');c.fillStyle=gr;c.fillRect(0,0,w,w);
  for(let i=0;i<90;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*m*0.95,s=rnd(6,26);c.fillStyle='rgba('+(Math.random()<0.5?10:48)+','+(Math.random()<0.5?6:28)+',4,'+rnd(0.15,0.45)+')';c.beginPath();c.arc(m+Math.cos(a)*d,m+Math.sin(a)*d,s,0,6.283);c.fill();}
  for(let i=0;i<60;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*m*0.8;c.fillStyle='rgba(255,'+(80+Math.random()*90|0)+',20,'+rnd(0.25,0.7)+')';c.fillRect(m+Math.cos(a)*d,m+Math.sin(a)*d,rnd(1,3),rnd(1,3));}}));}
const _discGeo=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2);_discGeo.userData.keep=true;
function scorch(x,y,h,r,life){const m=_decM({map:charTex(),opacity:0}),d=new THREE.Mesh(_discGeo,m);d.renderOrder=1;d.rotation.y=rnd(0,6.283);
  d.position.set(tx(x),h+0.006+GY(x,y),tz(y));const R=r*S3;
  return fireTemp(d,[m],life,(v)=>{const t=v.age;d.scale.setScalar(R*(0.6+0.4*Math.min(1,t/0.15)));m.opacity=0.85*Math.min(1,t/0.1)*(t>life-0.5?Math.max(0,(life-t)/0.5):1);});}
// วงเวทไฟบนพื้น: วงซ้อน + ตัวอักษรรูนรอบวง + ดาวหกแฉก (วาดครั้งเดียว) หมุนช้า ๆ เต้นเบา ๆ • มีเงาเข้มรองใต้ให้อ่านออกบนพื้นขาว
let _fruneTex=null;
function fruneTex(){return _fruneTex||(_fruneTex=texCanvas(512,512,(c,w)=>{const m=w/2;c.strokeStyle='#fff';c.fillStyle='#fff';c.lineCap='round';
  const circ=(r,lw)=>{c.lineWidth=lw;c.beginPath();c.arc(m,m,r,0,6.283);c.stroke();};
  circ(m*0.97,7);circ(m*0.9,3);circ(m*0.72,4);circ(m*0.66,2);circ(m*0.3,4);
  for(let i=0;i<24;i++){c.save();c.translate(m,m);c.rotate(i/24*6.283);c.translate(0,-m*0.81);c.lineWidth=4;c.beginPath();
    const s=m*0.06;for(let j=0;j<3;j++){c.moveTo(rnd(-1,1)*s,rnd(-1,1)*s);c.lineTo(rnd(-1,1)*s,rnd(-1,1)*s);}c.moveTo(0,-s);c.lineTo(0,s);c.stroke();c.restore();}
  c.lineWidth=4;for(const off of [0,Math.PI]){c.beginPath();for(let i=0;i<=3;i++){const a=off+i/3*6.283-Math.PI/2,px=m+Math.cos(a)*m*0.66,py=m+Math.sin(a)*m*0.66;i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}
  for(let i=0;i<12;i++){const a=i/12*6.283;c.lineWidth=3;c.beginPath();c.moveTo(m+Math.cos(a)*m*0.3,m+Math.sin(a)*m*0.3);c.lineTo(m+Math.cos(a)*m*0.42,m+Math.sin(a)*m*0.42);c.stroke();}
  c.beginPath();c.arc(m,m,m*0.08,0,6.283);c.fill();}));}
function fireRune(x,y,h,r,life){const g=new THREE.Group(),m=_decM({map:fruneTex(),color:hdr('#ff7a1a',1.7),opacity:0}),m2=_decM({map:fruneTex(),color:'#3a0c02',opacity:0});
  const a=new THREE.Mesh(_discGeo,m),b=new THREE.Mesh(_discGeo,m2);b.scale.setScalar(1.015);b.position.y=-0.004;a.renderOrder=4;b.renderOrder=3;g.add(b,a);
  g.position.set(tx(x),h+0.03+GY(x,y),tz(y));const R=r*S3;
  return fireTemp(g,[m,m2],life,(v,k,dt)=>{const t=v.age,inn=Math.min(1,t/0.3),out=t>life-0.4?Math.max(0,(life-t)/0.4):1;g.scale.setScalar(R*(0.85+0.15*inn));g.rotation.y+=dt*0.35;
    m.opacity=inn*out*(0.8+0.2*Math.sin(t*9));m2.opacity=0.45*inn*out;});}
// เศษหินกระเด็น 3 มิติ (หินดำขอบไฟ) — ตกกระดอนบนพื้นแล้วค้างเป็นซาก (สนามรบ ขั้น 2; สตูดิโอ = หดหาย) • มีไฟติดตามช่วงแรก
const _rockGeo=new THREE.DodecahedronGeometry(1,0);_rockGeo.userData.keep=true;
let _rockM=null;
function _rockRestProx(m){if(FXSTUDIO.own||!BF.on)return false;m.updateMatrixWorld(true);bfRestAdd(_rockGeo,_rockM,m.matrixWorld);m.visible=false;return true;}   // ตัวแทนของ instz ไม่ใช่ Mesh: ส่งเข้ากองซากเอง
function rockChunks(x,y,h,n,spd,o){o=o||{};_rockM=_rockM||new THREE.MeshStandardMaterial({color:'#3d3833',roughness:1,flatShading:true});
  const g=new THREE.Group(),gy=GY(x,y),R=[],X=tx(x),Z=tz(y),life=o.life||1.3;
  for(let i=0;i<n;i++){const m=new THREE.Mesh(_rockGeo,_rockM),an=rnd(0,6.283),sp=rnd(0.4,1)*spd,s=rnd(0.12,0.3)*(o.s||1);m.scale.set(s*rnd(0.8,1.3),s*rnd(0.6,1),s*rnd(0.8,1.3));
    const r0=rnd(0,(o.r||20))*S3;m.position.set(X+Math.cos(an)*r0,gy+h+0.2,Z+Math.sin(an)*r0);g.add(m);R.push({m,v:new THREE.Vector3(Math.cos(an)*sp,rnd(6,12)*(o.up||1),Math.sin(an)*sp),w:new THREE.Vector3(rnd(-9,9),rnd(-9,9),rnd(-9,9)),s});}
  {const px=instz(R.map(c=>c.m),g);R.forEach((c,i)=>{c.m=px[i];});}   // เศษหินใช้โมเดล/วัสดุเดียวกัน วาดรวมครั้งเดียว
  return fireTemp(g,[],life,(v,k,dt)=>{const t=v.age;for(const c of R){c.v.y-=26*dt;c.m.position.addScaledVector(c.v,dt);if(c.m.position.y<gy+c.s*0.5){c.m.position.y=gy+c.s*0.5;c.v.y=Math.abs(c.v.y)*0.3;c.v.x*=0.55;c.v.z*=0.55;c.w.multiplyScalar(0.6);}
      c.m.rotation.x+=c.w.x*dt;c.m.rotation.y+=c.w.y*dt;c.m.rotation.z+=c.w.z*dt;if(t>life-0.3&&!c.kept){if(c.v.lengthSq()<9&&(c.m.isMesh?bfRest(c.m):_rockRestProx(c.m)))c.kept=1;else c.m.scale.multiplyScalar(Math.max(0,1-dt*3.5));}   // นิ่งแล้ว = ค้างเป็นซากทั้งแมตช์ (js/44)
      if(t<0.45&&Math.random()<0.5){const q=simOf(c.m.position);flame(q.x,q.y,q.h-0.1,{vh:0.5,life:0.18,size:rnd(3,5),g:0});}}});}
// เสาไฟพุ่งจากพื้น (กรวย shader 2 ชั้น ชี้ขึ้น): พุ่งเร็ว → ค้างแป๊บ → สลาย • H สูง (หน่วยโลก) W รัศมีฐาน • dl หน่วงเวลา
function fireGeyser(x,y,h,H,W,life,dl){if(dl>0){later(dl,()=>fireGeyser(x,y,h,H,W,life,0));return;}
  const g=new THREE.Group(),a=makeFireTail({speed:4.2,heat:0.18,int:1.05}),b=makeFireTail({speed:3.2,heat:-0.1,int:0.95});
  for(const t of [a,b])t.rotation.x=Math.PI/2;b.scale.set(1.5,1.5,0.75);g.add(b,a);g.position.set(tx(x),h+GY(x,y),tz(y));g.rotation.y=rnd(0,6.283);
  const ma=a.userData.mat,mb=b.userData.mat;
  fireTemp(g,[ma,mb],life,(v,k)=>{const e=k<0.2?1-Math.pow(1-k/0.2,3):1,w=W*(k<0.2?0.6+0.4*e:1+0.3*(k-0.2));g.scale.set(w,Math.max(0.01,H*e*(k>0.7?1-0.4*(k-0.7)/0.3:1)),w);
    const dis=k>0.55?(k-0.55)/0.45:0;ma.uniforms.uDis.value=dis*0.9;mb.uniforms.uDis.value=dis*0.8;ma.uniforms.uHeat.value=0.18+(k<0.15?0.3*(1-k/0.15):0);});
  for(let i=0;i<6;i++)flame(x+rnd(-8,8),y+rnd(-8,8),h+0.1,{vh:rnd(H*1.6,H*2.4),life:rnd(0.35,0.5),size:rnd(7,11)*Math.min(1.6,W*2.5),g:-1,drag:1.5});}
// อุกกาบาตไฟ (Ring of Embers): ตกจากฟ้าเฉียง ๆ ลงจุด (x,y) ใน T วิ • ลูกไฟ + หางไฟ + ควัน/ถ่าน • เงาบนพื้นโตขึ้นจนกระแทก (ระเบิดอยู่ที่ efx 'ering')
const _mv1=new THREE.Vector3(),_mv2=new THREE.Vector3();
function fireMeteor(x,y,T,fromX,fromY){const gy=GY(x,y),E=new THREE.Vector3(tx(x),gy+0.4,tz(y));let dx=x-fromX,dy=y-fromY;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
  // ตกเฉียงจากฝั่งผู้ร่าย (ไม่ใช่ตรงลงจากหัว) → กล้องหลังผู้ร่ายเห็นอุกกาบาตพุ่งข้ามหัวลงจุด
  const S=new THREE.Vector3(E.x-dx*13,gy+9.5,E.z-dy*13),g=new THREE.Group(),ball=makeFireBall({flow:[0,1,0]}),tail=makeFireTail({speed:5,heat:0.05,int:1.1});
  ball.userData.core.geometry.userData.keep=true;ball.scale.setScalar(0.75);tail.scale.set(0.7,0.7,4.2);g.add(ball,tail);g.position.copy(S);
  const sm=_decM({color:'#1a0a04',opacity:0}),sh=new THREE.Mesh(_discGeo,sm);sh.position.set(E.x,gy+0.02,E.z);sh.scale.setScalar(0.4);g.userData.sh=sh;scene.add(sh);
  fireTemp(g,[...ball.userData.mats,tail.userData.mat,sm],T,(v,k,dt)=>{const e=k*(0.45+0.55*k);_mv1.copy(g.position);g.position.lerpVectors(S,E,e);_mv2.subVectors(g.position,_mv1);
    if(_mv2.lengthSq()>1e-6)tail.lookAt(_mv2.add(g.position));ball.userData.shell.rotation.y+=dt*6;
    sh.scale.setScalar(0.4+2.2*k);sm.opacity=0.55*k;if(v.age+dt>=T)scene.remove(sh);
    const q=simOf(g.position);for(let i=0;i<3;i++)flame(q.x+rnd(-6,6),q.y+rnd(-6,6),q.h+rnd(-0.3,0.3),{vh:rnd(0.5,2),life:rnd(0.2,0.35),size:rnd(8,12),g:0,drag:3});
    if(Math.random()<0.6)PARTS.push({x:q.x,y:q.y,h:q.h+0.3,vx:rnd(-20,20),vy:rnd(-20,20),vh:rnd(0.5,1.5),life:0.8,max:0.8,col:'#2e2420',size:8,g:-0.3,smoke:true,grow:1.2,drag:2});
    LREQ.push({abs:1,x:g.position.x,y:g.position.y,z:g.position.z,col:'#ff8a3a',int:4,dist:14});});
  later(T+0.1,()=>scene.remove(sh));}
// ---------- Pyro mid-range kit = code-built shader fire, orange (user 2026-12-09: keep the original code fire look, not the painted red files) ----------
// fire fan (right click): the burning left hand sweeps from the right edge to the left edge (sim angle a+W -> a-W = the
// character's right -> left) and 7 fire-tail sheets open one after another like a hand fan, each shooting out to ev.r so the whole
// fan is open by ~ev.t (host wave front), then they lift and burn out • flames along the sweep and out along each blade, smoke, light
function pyroWaveFX(ev){const a=ev.a||0,R=(ev.r||240)*S3,W=(ev.w||0.785)*0.86,T=Math.max(0.1,ev.t||0.3),N=7,SW=0.1,ox=ev.x+Math.cos(a)*8,oy=ev.y+Math.sin(a)*8,oh=(ev.h||0)+1.15,gy=GY(ox,oy);
  const g=new THREE.Group(),mats=[],tails=[];g.position.set(tx(ox),gy+oh,tz(oy));
  for(let i=0;i<N;i++){const u=i/(N-1),ai=a+W-2*W*u,c=i===(N>>1),t=makeFireTail({speed:c?8:6.5,heat:c?0.2:0.04,int:c?1.3:1.15,flip:1});
    t.userData.d=new THREE.Vector3(Math.cos(ai),0,Math.sin(ai));t.userData.ai=ai;t.userData.t0=u*SW;t.userData.k=0.92+0.08*Math.random();t.visible=false;g.add(t);mats.push(t.userData.mat);tails.push(t);}
  const life=T+0.45,gT=T*0.85,v0=new THREE.Vector3();
  fireTemp(g,mats,life,(v,k,dt)=>{const out=Math.max(0,(v.age-T-0.05)/(life-T-0.05)),sw=Math.min(1,v.age/SW),as=a+W-2*W*sw;
    for(const t of tails){const e=(v.age-t.userData.t0)/gT;if(e<=0)continue;t.visible=true;const grow=1-Math.pow(1-Math.min(1,e),2.2),L=Math.max(0.05,R*grow*t.userData.k),d=t.userData.d;
      t.position.copy(d).multiplyScalar(L);t.position.y=out*0.6;v0.copy(g.position).add(t.position).add(d);t.lookAt(v0);t.scale.set((0.25+L*0.15)*(1+0.15*out),0.22+L*0.05+out*0.35,L);
      t.userData.mat.uniforms.uDis.value=out*0.9;t.userData.mat.uniforms.uOp.value=1-out*out;
      if(e<1&&Math.random()<0.7){const sp=R*20/gT*rnd(0.55,0.95),an=t.userData.ai+rnd(-0.08,0.08);flame(ox,oy,oh+rnd(-0.1,0.1),{vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(-0.3,0.8),life:rnd(0.3,0.42),size:rnd(9,13),g:-0.8,drag:2.6});}}
    if(sw<1)for(let i=0;i<3;i++){const rr=rnd(14,40);flame(ox+Math.cos(as)*rr,oy+Math.sin(as)*rr,oh+rnd(-0.1,0.1),{vx:Math.cos(as)*120,vy:Math.sin(as)*120,vh:rnd(0,1),life:0.28,size:rnd(8,11),g:-0.5,drag:3});}   // the sweep itself
    if(v.age>T&&out<0.6&&Math.random()<0.6){const an=a+rnd(-W,W),rr=R*20*rnd(0.5,1);PARTS.push({x:ox+Math.cos(an)*rr,y:oy+Math.sin(an)*rr,h:oh+rnd(-0.3,0.5),vx:Math.cos(an)*40,vy:Math.sin(an)*40,vh:rnd(0.6,1.5),life:1,max:1,col:'#2a2222',size:rnd(10,15),g:-0.5,smoke:true,grow:1.4,drag:1.5});}
    const lr=R*20*Math.min(1,v.age/T)*0.55;LREQ.push({x:tx(ox+Math.cos(a)*lr),y:gy+oh,z:tz(oy+Math.sin(a)*lr),col:'#ff7a2a',int:3.5*(1-out),dist:14});});
  for(let i=0;i<10;i++){const an=a+rnd(-W,W),sp=rnd(300,520);PARTS.push({x:ox,y:oy,h:oh,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0,3),life:rnd(0.3,0.5),max:0.5,col:i%2?'#ffd27a':'#ff8a2a',size:2.2,g:2,drag:1.2});}}
// Searing Lance = a real spear made of fire: glowing shaft + white-hot pointed head, flames wrapped round it streaming back, glow at the tip.
// Points along +z, centre at the middle of the shaft. Used in the hand during the wind-up (js/33) and in flight. mats = own materials (to dispose)
const _spShaft=(()=>{const g=new THREE.CylinderGeometry(1,1,1,8,1,true);g.rotateX(Math.PI/2);g.userData.keep=true;return g;})(),_spHead=(()=>{const g=new THREE.ConeGeometry(1,1,10);g.rotateX(Math.PI/2);g.userData.keep=true;return g;})();
function makeFireSpear(len){len=len||1.9;const g=new THREE.Group(),add=o=>new THREE.MeshBasicMaterial(Object.assign({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending},o));
  const m1=add({color:hdr('#ff6a1a',1.5),opacity:0.9}),m2=add({color:hdr('#ffe0a0',2.2)}),m3=add({color:hdr('#fff0c0',2.4)}),m4=add({color:hdr('#ff8a2a',1.4),opacity:0.8});
  const sh=new THREE.Mesh(_spShaft,m1);sh.scale.set(0.06,0.06,len);const co=new THREE.Mesh(_spShaft,m2);co.scale.set(0.025,0.025,len);
  const hd=new THREE.Mesh(_spHead,m3);hd.scale.set(0.13,0.13,0.6);hd.position.z=len/2+0.3;const hg=new THREE.Mesh(_spHead,m4);hg.scale.set(0.2,0.2,0.75);hg.position.z=len/2+0.26;   // head + glow shell
  const bl=new THREE.Mesh(_spShaft,m4);bl.scale.set(0.2,0.03,0.12);bl.position.z=len/2-0.02;   // small guard below the head
  const fw=makeFireTail({speed:9,heat:0.18,int:1.25});fw.position.z=len/2+0.05;fw.scale.set(0.2,0.2,len*1.15);   // flames wrapped round, streaming back
  const fw2=makeFireTail({speed:12,heat:0.4,int:1.35});fw2.position.z=len/2+0.1;fw2.scale.set(0.1,0.1,len*0.7);
  const gl=new THREE.Sprite(glowMat('#ffb050',0.9));gl.scale.setScalar(0.9);gl.position.z=len/2+0.3;
  g.add(sh,co,hd,hg,bl,fw,fw2,gl);g.userData.mats=[m1,m2,m3,m4,fw.userData.mat,fw2.userData.mat];g.userData.len=len;return g;}
// Searing Lance flight: the fire spear flies point first from (x,y,h) to (x2,y2,h2) over ev.t s, a long fire tail behind it, flames shed along the path
function pyroLanceFX(ev){const T=Math.max(0.05,ev.t||0.2),S=new THREE.Vector3(tx(ev.x),GY(ev.x,ev.y)+(ev.h||0),tz(ev.y)),E=new THREE.Vector3(tx(ev.x2),GY(ev.x2,ev.y2)+(ev.h2||0),tz(ev.y2));
  const g=new THREE.Group(),mg=new THREE.Group(),sp=makeFireSpear(2.1),tail=makeFireTail({speed:7,heat:0.05,int:1.15});
  sp.scale.setScalar(1.15);tail.position.z=-1.1;tail.scale.set(0.22,0.22,3);mg.add(sp,tail);mg.position.copy(S);g.add(mg);mg.lookAt(E);
  fireTemp(g,[...sp.userData.mats,tail.userData.mat],T+0.02,(v,k,dt)=>{const e=Math.min(1,v.age/T);mg.position.lerpVectors(S,E,e);
    const q=simOf(mg.position);for(let i=0;i<2;i++)flame(q.x+rnd(-3,3),q.y+rnd(-3,3),q.h+rnd(-0.1,0.1),{vh:rnd(0.4,1.2),life:rnd(0.16,0.26),size:rnd(5,8),g:0,drag:3});
    LREQ.push({abs:1,x:mg.position.x,y:mg.position.y,z:mg.position.z,col:'#ff8a3a',int:3,dist:10});});}
// lance hit on a foe (big=false) / at the end of the path (big=true)
function pyroLanceHit(ev,big){const x=ev.x,y=ev.y,H=ev.h||0,a=ev.a||0,s=big?1.3:1;fireBlast(x,y,H+(big?0.6:1.1),1.3*s,0.4);
  for(let i=0;i<(big?16:10);i++){const an=a+rnd(-1,1),sp=rnd(150,300)*s;flame(x,y,H+(big?0.6:1.1),{vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0.5,3),life:rnd(0.25,0.38),size:rnd(7,11),drag:4});}
  for(let i=0;i<8;i++){const an=a+rnd(-1.2,1.2),sp=rnd(250,480);PARTS.push({x,y,h:H+1,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(1,4),life:rnd(0.25,0.4),max:0.4,col:i%2?'#ffd27a':'#ff8a2a',size:2,g:3,drag:1.5});}
  if(big){scorch(x,y,(ev.h||0)+0.02,1.2,2);PARTS.push({x,y,h:H+0.8,vx:0,vy:0,vh:1,life:1,max:1,col:'#2a2222',size:12,g:-0.5,smoke:true,grow:1.4,drag:1.5});}
  FX.flashLight(x,y,H+1,'#ff8a3a',2.5,9,0.25);}
// ---------- Flame Fist (user 2026-12-09 round 2): fire spirit summon, punches, ground punch, dash-punch fire fan ----------
// fire spirit: an orange figure made of fire (head, chest, arms with fists, body tapering into a wisp), a bit bigger than a player.
// Faces local +z. mats = own materials (disposed by fireTemp); glow sprites use the shared glowMat (never faded by opacity)
function makeFireSpirit(){const g=new THREE.Group(),mats=[],V=new THREE.Vector3();
  const ball=(s,x,y,z)=>{const b=makeFireBall({flow:[0,1,0]});b.scale.set(...s);b.position.set(x,y,z);g.add(b);mats.push(...b.userData.mats);return b;};
  const tail=(w,l,x,y,z,dx,dy,dz,o)=>{const t=makeFireTail(Object.assign({speed:4.2,heat:0.04},o));t.position.set(x,y,z);t.lookAt(V.set(x-dx,y-dy,z-dz));t.scale.set(w,w,l);g.add(t);mats.push(t.userData.mat);return t;};   // tip toward (dx,dy,dz)
  ball([0.44,0.52,0.32],0,1.55,0);ball([0.21,0.23,0.21],0,2.2,0.02);
  tail(0.38,1.3,0,1.3,0,0,-1,0.12,{heat:-0.04});                      // body tapers down into a wisp
  tail(0.4,0.8,0,1.95,-0.05,0,1,-0.15,{heat:-0.14,speed:5.5});          // flames licking up off the head and shoulders
  for(const sd of [-1,1]){tail(0.14,0.9,sd*0.44,1.92,0.02,sd*0.35,-1,0.2,{heat:0.02});ball([0.15,0.15,0.15],sd*0.66,1.08,0.2);}   // arms + fists
  const gw=new THREE.Sprite(glowMat('#ff7a2a',0.55));gw.scale.set(2.4,3.2,1);gw.position.y=1.5;g.add(gw);
  for(const sd of [-1,1]){const e=new THREE.Sprite(glowMat('#fff2b0',1));e.scale.setScalar(0.11);e.position.set(sd*0.075,2.24,0.19);g.add(e);}
  g.userData.mats=mats;g.userData.gw=gw;return g;}
// summon (efx pfon): the spirit floats up behind the caster (0-60%), then rushes forward into the body and shrinks away (60-100%)
function pyroSpiritFX(ev){const a=ev.a||0,ca=Math.cos(a),sa=Math.sin(a),T=Math.max(0.2,ev.t||0.5),x=ev.x,y=ev.y,base=GY(x,y)+(ev.h||0),bx=x-ca*20,by=y-sa*20;
  const g=makeFireSpirit(),mats=g.userData.mats;g.rotation.y=Math.atan2(ca,sa);g.position.set(tx(bx),base-0.6,tz(by));g.scale.setScalar(0.6);
  fireTemp(g,mats,T+0.04,(v,k,dt)=>{const u=Math.min(1,v.age/T);
    if(u<0.6){const e=1-Math.pow(1-u/0.6,3);g.position.set(tx(bx),base-0.6+0.75*e,tz(by));g.scale.setScalar(0.6+0.55*e);for(const m of mats)m.uniforms.uOp.value=Math.min(1,u/0.25);}
    else{const f=(u-0.6)/0.4,e=f*f;g.position.set(tx(lerp(bx,x,e)),base+0.15+0.1*e,tz(lerp(by,y,e)));g.scale.setScalar(1.15-0.6*e);for(const m of mats){m.uniforms.uOp.value=1-e*0.85;m.uniforms.uDis.value=e*0.6;}g.userData.gw.scale.set(2.4*(1-e),3.2*(1-e),1);}
    const q=simOf(g.position),S=g.scale.x;for(let i=0;i<3;i++)flame(q.x+rnd(-12,12)*S,q.y+rnd(-12,12)*S,q.h+rnd(0.6,2.2)*S,{vh:rnd(2,4),life:rnd(0.2,0.32),size:rnd(6,9)*S,g:-1.5});
    if(Math.random()<0.6)PARTS.push({x:q.x+rnd(-20,20),y:q.y+rnd(-20,20),h:q.h+rnd(0.3,2.4),vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(1,3),life:0.45,max:0.45,col:Math.random()<0.5?'#ffd27a':'#ff7a2a',size:1.6,g:-0.8});
    LREQ.push({x:g.position.x,y:g.position.y+1.6*S,z:g.position.z,col:'#ff7a2a',int:3,dist:10});});
  for(let i=0;i<14;i++){const an=i/14*6.283;flame(bx+Math.cos(an)*14,by+Math.sin(an)*14,(ev.h||0)+0.05,{vx:Math.cos(an)*60,vy:Math.sin(an)*60,vh:rnd(2,4),life:0.35,size:rnd(7,10),g:-1.5,drag:2});}}
// the spirit is in (efx pfin): burst of fire out of the body + ring on the floor
function pyroFistInFX(ev){const x=ev.x,y=ev.y,H=ev.h||0;fireBlast(x,y,H+1.1,1.5,0.4);ring(x,y,'#ffb347',55,0.35,H+0.1);
  for(let i=0;i<16;i++){const an=i/16*6.283;flame(x+Math.cos(an)*10,y+Math.sin(an)*10,H+rnd(0.3,1.8),{vx:Math.cos(an)*rnd(160,240),vy:Math.sin(an)*rnd(160,240),vh:rnd(1,3),life:0.32,size:rnd(8,11),drag:4});}
  for(let i=0;i<10;i++){const an=rnd(0,6.283),sp=rnd(200,380);PARTS.push({x,y,h:H+1.2,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(1,4),life:0.4,max:0.4,col:i%2?'#ffd27a':'#ff8a2a',size:2,g:3,drag:1.5});}
  FX.flashLight(x,y,H+1.2,'#ff8a3a',4,12,0.3);}
// back to normal (efx pfoff): the glow puffs off as smoke and embers
function pyroFistOffFX(ev){const x=ev.x,y=ev.y,H=ev.h||0;
  for(let i=0;i<10;i++){const an=rnd(0,6.283),rr=rnd(4,14);PARTS.push({x:x+Math.cos(an)*rr,y:y+Math.sin(an)*rr,h:H+rnd(0.3,1.8),vx:Math.cos(an)*30,vy:Math.sin(an)*30,vh:rnd(1,2),life:0.9,max:0.9,col:'#2a2222',size:rnd(7,10),g:-0.5,smoke:true,grow:1.3,drag:1.5});}
  for(let i=0;i<10;i++){const an=rnd(0,6.283);PARTS.push({x,y,h:H+rnd(0.4,1.8),vx:Math.cos(an)*rnd(40,120),vy:Math.sin(an)*rnd(40,120),vh:rnd(0.5,2),life:0.5,max:0.5,col:i%2?'#ffd27a':'#ff7a2a',size:1.5,g:-0.5});}}
// ---------- Flame Fist combo look (user 2026-12-10: big effects like a reference clip, our fire colours; then "no slash
//  arcs, make it fists" → option B: nothing flies out, the impact happens at the fist: big fire burst, shock rings, fire trail on the arm) ----------
// shock ring: a thin ring that bursts outward from P, facing N (world), r0 → r1 m in life s. Orange body (normal blend, reads on snow) + hot thin core
const _shkGeo=(()=>{const g=new THREE.RingGeometry(0.86,1,48);g.userData.keep=true;return g;})(),_shkGeo2=(()=>{const g=new THREE.RingGeometry(0.95,1,48);g.userData.keep=true;return g;})();
function shockRing(P,N,r0,r1,life,delay){const g=new THREE.Group(),m1=new THREE.MeshBasicMaterial({color:hdr('#ff6a12',0.95),transparent:true,depthWrite:false,side:THREE.DoubleSide}),
    m2=new THREE.MeshBasicMaterial({color:hdr('#fff0b8',1.7),transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),a=new THREE.Mesh(_shkGeo,m1),b=new THREE.Mesh(_shkGeo2,m2);
  g.add(a,b);g.position.copy(P);g.quaternion.setFromUnitVectors(_wzZ,N);g.visible=false;const D=delay||0;
  fireTemp(g,[m1,m2],D+life,(v)=>{const t=v.age-D;if(t<0)return;g.visible=true;const k=Math.min(1,t/life),e=1-Math.pow(1-k,2.6);g.scale.setScalar(r0+(r1-r0)*e);m1.opacity=0.9*(1-k*k);m2.opacity=1-k;});}
// fire trail on the arm: a short fire tongue from the fist back toward the body, gone in a blink
function armTrail(P,d,L,life){const t=makeFireTail({speed:10,heat:0.25,int:1.4});t.quaternion.setFromUnitVectors(_wzZ,d);t.position.copy(P);t.scale.set(0.42,0.42,L);
  const mats=[t.userData.mat];fireTemp(t,mats,life,(v,k)=>{t.userData.mat.uniforms.uDis.value=k*0.95;t.scale.z=L*(1-0.5*k);});}
// punch (efx pfpunch; x,y = the fist 28 ahead of the body, h = fist height, n 1 uppercut / 2 punch down, f = hit)
function pyroPunchFX(ev){const a=ev.a||0,ca=Math.cos(a),sa=Math.sin(a),x=ev.x,y=ev.y,H=ev.h||1.1,hit=!!ev.f,n=ev.n|0,pt=n===1?0.62:-0.3,
    d=new THREE.Vector3(ca*Math.cos(pt),Math.sin(pt),sa*Math.cos(pt)).normalize(),P=new THREE.Vector3(tx(x),GY(x,y)+H,tz(y));
  fireBlast(x,y,H,hit?1.25:0.95,0.26);   // big burst on the fist
  shockRing(P.clone().addScaledVector(d,0.25),d,0.25,hit?2.1:1.7,0.22);shockRing(P.clone().addScaledVector(d,0.7),d,0.15,hit?1.4:1.1,0.2,0.04);   // two rings burst forward off the fist
  armTrail(P.clone().addScaledVector(d,0.1),d,1.3,0.16);
  for(let i=0;i<5;i++){const o=new THREE.Vector3(rnd(-0.35,0.35),rnd(-0.35,0.35),rnd(-0.35,0.35));o.addScaledVector(d,-o.dot(d));   // speed lines past the arm
    wzLine(P.clone().add(o).addScaledVector(d,-1.4),P.clone().add(o).addScaledVector(d,0.3),rnd(0.01,0.02),i%2?'#ffd27a':'#fff2c0',0,0.12);}
  for(let i=0;i<14;i++){const sp=rnd(160,330),sx=rnd(-0.45,0.45),sy=rnd(-0.45,0.45);flame(x,y,H,{vx:(ca-sa*sx)*sp,vy:(sa+ca*sx)*sp,vh:(Math.sin(pt)+sy)*sp/20*1.6,life:rnd(0.16,0.24),size:rnd(8,12),g:0,drag:5});}   // short fire spray forward
  for(let i=0;i<(hit?14:8);i++){const an=a+rnd(-1.1,1.1),sp=rnd(200,420);PARTS.push({x,y,h:H,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(-0.5,3)+Math.sin(pt)*4,life:rnd(0.22,0.38),max:0.38,col:i%2?'#ffd27a':'#fff0b0',size:2,g:4,drag:1.5});}
  FX.flashLight(x,y,H,'#ff8a3a',hit?3.4:2.6,10,0.16);}
// punch 3 (efx pfspin, ev.t s, follows the player): hop + spin — three fire streaks swirl round the body, an X flash of light at the
//  top of the hop (like the reference), embers; the slam itself is pyroSlamFX
function pyroSpinFX(ev){const o=PM3.get(ev.id),T=Math.max(0.15,ev.t||0.5),g=new THREE.Group(),mats=[],ts=[];let xf=false;
  for(let i=0;i<3;i++){const t=makeFireTail({speed:7,heat:0.12,int:1.3});t.scale.set(0.26,0.26,1.3);g.add(t);mats.push(t.userData.mat);ts.push(t);}
  // take-off: a puff of dust + fire kicked off the floor so the hop reads
  {const x=ev.x,y=ev.y,H=ev.h||0;fireBlast(x,y,H+0.2,0.7,0.25,{up:0.1});for(let i=0;i<10;i++){const an=i/10*6.283+rnd(-0.2,0.2),sp=rnd(90,150);PARTS.push({x:x+Math.cos(an)*8,y:y+Math.sin(an)*8,h:H+0.15,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0.2,0.6),life:rnd(0.5,0.7),max:0.7,col:'#a89684',size:rnd(8,11),g:-0.2,smoke:true,grow:1.8,drag:2.8});}}
  const P=()=>o?o.g.position:new THREE.Vector3(tx(ev.x),GY(ev.x,ev.y)+(ev.h||0),tz(ev.y));g.position.copy(P());
  fireTemp(g,mats,T+0.12,(v,k)=>{g.position.copy(P());const u=Math.min(1,v.age/T),an=-Math.PI*3*(u*u*(3-2*u)),R=1.05;
    ts.forEach((t,i)=>{const q=an+i*2.094,x=Math.sin(q)*R,z=Math.cos(q)*R,yy=1.2+0.35*Math.sin(q*1.5+i);t.position.set(x,yy,z);t.lookAt(g.position.x+x-Math.cos(q),g.position.y+yy,g.position.z+z+Math.sin(q));
      t.userData.mat.uniforms.uDis.value=Math.max(0,(v.age-T)/0.12)*0.9;});
    if(!xf&&v.age>=T*0.5){xf=true;const C=new THREE.Vector3(g.position.x,g.position.y+1.3,g.position.z),Up=new THREE.Vector3(0,1,0),Rt=new THREE.Vector3().subVectors(C,cam.position).cross(Up).normalize();
      for(const sd of [-1,1]){const d=Rt.clone().multiplyScalar(1.1).addScaledVector(Up,sd*1.1);wzLine(C.clone().sub(d),C.clone().add(d),0.05,'#fff2c0',0,0.2);}
      const q=simOf(C);FX.flashLight(q.x,q.y,q.h,'#ffd27a',3.5,10,0.18);
      for(let i=0;i<12;i++){const an2=rnd(0,6.283),sp=rnd(150,320);PARTS.push({x:q.x,y:q.y,h:q.h,vx:Math.cos(an2)*sp,vy:Math.sin(an2)*sp,vh:rnd(-2,2.5),life:rnd(0.2,0.35),max:0.35,col:i%2?'#fff0b0':'#ffd27a',size:1.8,g:0,drag:2.5});}}
    if(Math.random()<0.8){const q=an,s2=simOf(new THREE.Vector3(g.position.x+Math.sin(q)*1.0,g.position.y+1.2,g.position.z+Math.cos(q)*1.0));flame(s2.x,s2.y,s2.h,{vx:rnd(-40,40),vy:rnd(-40,40),vh:rnd(0.5,1.5),life:0.22,size:rnd(6,9),g:-1,drag:3});}});}
// Fire Whirl (efx pfzon, ev.t s; js/06 pyroFistWhirl): the body is hidden (js/35 o.pfZT) and becomes speed (user 2026-12-10: speed
//  lines like Zill's ultimate): only a small hot spark of fire marks where the player is; every hop draws speed lines (pyroWhirlHitFX)
const _wzZ=new THREE.Vector3(0,0,1),_wzD=new THREE.Vector3();
function pyroWhirlFX(ev){const o=PM3.get(ev.id),T=Math.max(0.3,ev.t||1.5),g=new THREE.Group();
  const core=makeFireBall({flow:[0,1,0]});core.scale.setScalar(0.22);core.position.y=1.1;g.add(core);const mats=[...core.userData.mats];
  const gw=new THREE.Sprite(glowMat('#ffb050',0.5));gw.scale.setScalar(1.1);gw.position.y=1.1;g.add(gw);
  const P=()=>o?o.g.position:new THREE.Vector3(tx(ev.x),GY(ev.x,ev.y)+(ev.h||0),tz(ev.y));g.position.copy(P());
  fireTemp(g,mats,T+0.1,(v,k)=>{g.position.copy(P());const f=Math.max(0,(v.age-T)/0.1);for(const m of mats)m.uniforms.uOp.value=1-f;
    if(Math.random()<0.7){const q=simOf(g.position);PARTS.push({x:q.x+rnd(-6,6),y:q.y+rnd(-6,6),h:q.h+rnd(0.6,1.6),vx:rnd(-50,50),vy:rnd(-50,50),vh:rnd(0.5,2),life:0.35,max:0.35,col:Math.random()<0.5?'#ffd27a':'#ff7a2a',size:1.5,g:-0.5});}
    LREQ.push({x:g.position.x,y:g.position.y+1.1,z:g.position.z,col:'#ff9a3a',int:2.2*(1-f),dist:8});});
  fireBlast(ev.x,ev.y,(ev.h||0)+1,0.9,0.3);
  for(let i=0;i<14;i++){const an=i/14*6.283;flame(ev.x,ev.y,(ev.h||0)+rnd(0.3,1.8),{vx:Math.cos(an)*rnd(200,300),vy:Math.sin(an)*rnd(200,300),vh:rnd(0,2),life:0.25,size:rnd(7,10),drag:5});}}
// one speed line: thin bright rod from A to B (world), draws on fast then thins out and fades
function wzLine(A,B,w,col,delay,life){const m=new THREE.MeshBasicMaterial({color:hdr(col,2.2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),r=new THREE.Mesh(_spShaft,m),g=new THREE.Group();
  const D=new THREE.Vector3().subVectors(B,A),L=D.length();if(L<0.05)return;D.normalize();g.position.copy(A);r.quaternion.setFromUnitVectors(_wzZ,D);g.add(r);r.visible=false;
  fireTemp(g,[m],delay+life,(v)=>{const t=v.age-delay;if(t<0)return;r.visible=true;const on=Math.min(1,t/0.05),f=Math.max(0,(t-0.05)/(life-0.05)),len=L*on,ww=w*(1-f*0.7);
    r.scale.set(ww,ww,len);r.position.copy(D).multiplyScalar(len/2+L*(on>=1?f*0.35:0));m.opacity=1-f;});}
// Fire Whirl hit (efx pfzhit): a sheaf of speed lines from where the player was (x0,y0) to where it lands (x,y), past both ends,
//  an X slash of light on the foe (tx,ty), fire burst + sparks
function pyroWhirlHitFX(ev){const x=ev.x,y=ev.y,h=ev.h||0,x0=ev.x0??x,y0=ev.y0??y,bx=ev.tx??x,by=ev.ty??y,A0=new THREE.Vector3(tx(x0),GY(x0,y0)+h,tz(y0)),B0=new THREE.Vector3(tx(x),GY(x,y)+h,tz(y));
  const D=new THREE.Vector3().subVectors(B0,A0);D.y=0;const L=D.length();if(L>0.2){D.normalize();const S=new THREE.Vector3(-D.z,0,D.x);
    for(let i=0;i<13;i++){const o=S.clone().multiplyScalar(rnd(-0.6,0.6)),hh=rnd(0.35,1.9),ext=rnd(0.4,1.4);
      wzLine(A0.clone().addScaledVector(D,-ext*0.6).add(o).setY(A0.y+hh),B0.clone().addScaledVector(D,ext).add(o).setY(B0.y+hh),i<3?0.035:rnd(0.008,0.02),i<3?'#fff2c0':(i%2?'#ffb347':'#ff7a2a'),rnd(0,0.04),rnd(0.22,0.34));}}
  const C=new THREE.Vector3(tx(bx),GY(bx,by)+h+1.15,tz(by)),r=0.9;   // X slash on the foe
  for(const sd of [-1,1]){const a=new THREE.Vector3(r*0.7,sd*r,0).applyAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(D.x||1,D.z||0));wzLine(C.clone().sub(a),C.clone().add(a),0.04,'#fff2c0',0.02,0.22);}
  fireBlast(bx,by,h+1.1,0.8,0.25);
  for(let i=0;i<10;i++){const an=rnd(0,6.283),sp=rnd(220,420);PARTS.push({x:bx,y:by,h:h+1.1,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0.5,3),life:rnd(0.2,0.35),max:0.35,col:i%2?'#ffd27a':'#fff0b0',size:1.8,g:4,drag:1.5});}
  FX.flashLight(bx,by,h+1.1,'#ffb050',3,10,0.18);}
// ground punch (efx pfslam): fire bursts out in a ring on the floor round the fist (r), cracks + scorch, a low fire ring runs out to r
// ground punch blast is bigger (user 2026-12-10: big punch effects)
function pyroSlamFX(ev){const x=ev.x,y=ev.y,H=ev.h||0,R=ev.r||60,gy=GY(x,y);
  fireBlast(x,y,H+0.3,1.7,0.45,{up:0.35});fireCrackWeb(x,y,H+0.02,R*0.9,1.6,{n:10});scorch(x,y,H+0.015,R*0.75,2.4);ring(x,y,'#ffb347',R,0.3,H+0.1);
  const w=makeFireWall(R*S3,0.55,{});w.position.set(tx(x),gy+H,tz(y));
  fireTemp(w,w.userData.mats,0.42,(v,k)=>{const e=1-Math.pow(1-Math.min(1,k/0.55),3);w.scale.set(0.15+0.85*e,1-0.6*k,0.15+0.85*e);for(const m of w.userData.mats){m.uniforms.uDis.value=Math.max(0,(k-0.35)/0.65)*0.95;}});
  for(let i=0;i<22;i++){const an=i/22*6.283+rnd(-0.1,0.1),sp=rnd(R*3.5,R*5);flame(x+Math.cos(an)*8,y+Math.sin(an)*8,H+0.1,{vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(1,3),life:rnd(0.28,0.4),size:rnd(9,13),g:-1,drag:3});}
  for(let i=0;i<10;i++){const an=rnd(0,6.283),sp=rnd(150,320);PARTS.push({x,y,h:H+0.2,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(2,5),life:rnd(0.3,0.5),max:0.5,col:i%2?'#ffd27a':'#ff8a2a',size:2,g:6,drag:1.2});}
  PARTS.push({x,y,h:H+0.6,vx:0,vy:0,vh:1,life:1,max:1,col:'#2a2222',size:14,g:-0.5,smoke:true,grow:1.5,drag:1.5});
  // like the reference clip: a big fire crescent swings down onto the spot, a ring of dust rolls out, debris flies
  const G0=new THREE.Vector3(tx(x),GY(x,y)+H+0.08,tz(y)),Up=new THREE.Vector3(0,1,0);   // the fists hit the floor: shock rings roll out along the ground + one standing up
  shockRing(G0,Up,0.4,R*S3*1.15,0.32);shockRing(G0,Up,0.3,R*S3*0.75,0.28,0.06);shockRing(G0.clone().setY(G0.y+0.9),new THREE.Vector3(Math.cos(ev.a||0),0,Math.sin(ev.a||0)),0.3,2.2,0.24,0.02);
  for(let i=0;i<14;i++){const an=i/14*6.283;flame(x,y,H+0.2,{vx:Math.cos(an)*rnd(60,120),vy:Math.sin(an)*rnd(60,120),vh:rnd(4,7),life:rnd(0.3,0.42),size:rnd(10,14),g:-2,drag:2});}   // fire leaps up off the impact
  for(let i=0;i<18;i++){const an=i/18*6.283+rnd(-0.12,0.12),sp=rnd(110,190);PARTS.push({x:x+Math.cos(an)*14,y:y+Math.sin(an)*14,h:H+rnd(0.1,0.5),vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0.2,0.9),life:rnd(0.8,1.15),max:1.15,col:i%3?'#a89684':'#8a7a6a',size:rnd(10,15),g:-0.25,smoke:true,grow:2.2,drag:2.6});}
  for(let i=0;i<14;i++){const an=rnd(0,6.283),sp=rnd(140,300);PARTS.push({x,y,h:H+0.2,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(3,6.5),life:rnd(0.5,0.8),max:0.8,col:i%2?'#4a3426':'#2e221c',size:rnd(2,3),g:10,drag:0.8});}
  FX.flashLight(x,y,H+0.6,'#ff8a3a',4.5,13,0.28);}
// dash punch hit (efx pfdhit, at the fist): big blast + fire fan out of the fist forward (r, half-angle w), same fan look as before
function pyroFistHitFX(ev){const a=ev.a||0,ca=Math.cos(a),sa=Math.sin(a),x=ev.x,y=ev.y,H=ev.h||0;
  fireBlast(x,y,H,ev.f?1.1:0.8,0.35);pyroWaveFX({x:x-ca*8,y:y-sa*8,h:H-1.15,a,r:ev.r||120,w:ev.w||0.6,t:0.18});
  if(ev.f)for(let i=0;i<12;i++){const an=a+rnd(-1.3,1.3),sp=rnd(250,480);PARTS.push({x,y,h:H,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0.5,3.5),life:rnd(0.25,0.4),max:0.4,col:i%2?'#ffd27a':'#fff0b0',size:2,g:4,drag:1.5});}
  FX.flashLight(x,y,H,'#ff8a3a',3.5,12,0.25);}
// ---------- อากาศร้อนบิดเบี้ยว (heat haze) — Blazeform "ออร่าความร้อน" (ผู้เล่น 2026-10-19 รอบ 2) ----------
// วาดในชั้นเอฟเฟกต์ (fxScene): อ่านภาพฉาก (HAZE_U.uScene ตั้งใน FXPass) แล้วเลื่อนพิกเซลตาม noise ที่ไหลขึ้น → อากาศสั่นไหวเหมือนเหนือเปลวไฟ + อมส้มจาง ๆ
// ring=0 แผ่นหันหากล้อง (uv กลางแผ่น = ตัว) • ring=1 ผนังทรงกระบอก (uv.y 0 ฐาน → 1 ยอด) • ใช้ได้เฉพาะตอนเปิด soft (กราฟิกกลาง/สูง) — ปิดอยู่ = ซ่อน
const HZM={};
function hazeMat(ring){const k=ring?'r':'b';if(HZM[k])return HZM[k];
  const U={uScene:HAZE_U.uScene,uNz:{value:NOISETEX},time:FIRE_U.time,uStr:{value:ring?0.0055:0.016},uTint:{value:new THREE.Color('#ff5a14')},uGlow:{value:ring?0.07:0.15},uMode:{value:ring?1:0}};
  const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'varying vec2 vUv;varying float vVZ;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.0);vVZ=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:SOFT_GLSL+'uniform sampler2D uScene;uniform sampler2D uNz;uniform float time;uniform float uStr;uniform float uGlow;uniform float uMode;uniform vec3 uTint;varying vec2 vUv;'+
      'void main(){float m;if(uMode<0.5){vec2 q=(vUv-vec2(0.5,0.42))*vec2(2.0,1.4);m=smoothstep(1.0,0.25,length(q));}else{m=smoothstep(1.0,0.2,vUv.y)*smoothstep(0.0,0.05,vUv.y);}'+
      'if(m<0.01)discard;m*=softK(0.35);'+
      'vec2 nu=vUv*vec2(uMode<0.5?1.6:30.0,uMode<0.5?2.2:1.6);float a=texture2D(uNz,nu*0.5+vec2(0.0,-time*0.5)).r,b=texture2D(uNz,nu*1.1+vec2(0.37,-time*0.95)).r;'+
      'vec2 off=(vec2(a,b)-0.5)*2.0*uStr*m;vec3 c=texture2D(uScene,gl_FragCoord.xy/uRes+off).rgb;c+=uTint*uGlow*m*(0.5+(a-0.4));gl_FragColor=vec4(c,m);}'});
  fxMat(m);m.renderOrder=-1;return HZM[k]=m;}
const _hzPlane=new THREE.PlaneGeometry(1,1);_hzPlane.userData.keep=true;
const _hzRing=(()=>{const g=new THREE.CylinderGeometry(130*S3,130*S3,2.4,72,1,true);g.translate(0,1.2,0);g.userData.keep=true;return g;})();   // ขอบออร่า Blazeform (รัศมี 130)
// วัตถุอากาศร้อนของผู้เล่น o (สร้างครั้งแรก, อยู่ใน fxScene, ลบตาม o ผ่าน userData.extra) • เรียกทุกเฟรมที่ใช้ — ไม่ได้เรียก 2 เฟรม = ซ่อนเอง
function hazeOf(o,key,make,always){let h=o[key];
  if(!h){h=make();h.renderOrder=-1;fxScene.add(h);(o.g.userData.extra||(o.g.userData.extra=[])).push(h);o[key]=h;
    h.onBeforeRender=function(){if(performance.now()-this.userData.t>120)this.visible=false;};}
  h.userData.t=performance.now();h.visible=(always||!!SOFTU.uSoftOn.value)&&o.g.visible;return h;}   // always = ไม่ต้องพึ่ง soft (ไฟ 3 มิติ)
// ไฟลุกห่อตัว/จุด (แบบกำแพง Ring of Embers ย่อส่วน): พุ่งขึ้นเร็ว → ลุกค้าง → เตี้ยลง + สลายจนดับ • r,H หน่วยโลก • ใช้กับระเบิด Ignition Snap บนตัวศัตรู
function fireBurn(x,y,h,r,H,life){
  // เสาไฟ bake จาก Blender (วิธี 1) ห่อตัวศัตรู • ยังไม่โหลด = ไฟ 3 มิติคำนวณในเกม (วิธี 2)
  if(fireSeqAt('fire_column',x,y,h-0.15,{loop:true,hx:H*0.5,hz:H*0.5,h:H*1.7,life:life*1.3,int:1.2,den:1.3}))return;
  // ไฟ 3 มิติจริง: เสาไฟปริมาตรห่อตัว พุ่งขึ้น → ลุกค้าง → เตี้ยลงและดับ
  {const vm=fireVol([{c:[0,0,0],ax:[1,0],hx:r*1.3,h:H,hz:r*1.3,md:2}],{int:1.05,fq:0.32,spd:0.8});vm.position.set(tx(x),h+GY(x,y)-0.1,tz(y));
    return fireVolTemp(vm,life,(u,k)=>{const up=k<0.15?Math.sin(k/0.15*1.7)/Math.sin(1.7):1,dk=Math.max(0,(k-0.3)/0.7);u.uH.value=Math.max(0.01,up*(1-0.4*dk));u.uDis.value=dk;});}
  const W=makeFireWall(r,H),M=W.userData.mats;W.position.set(tx(x),h+GY(x,y),tz(y));W.scale.y=0.01;W.rotation.y=rnd(0,6.283);
  return fireTemp(W,M,life,(v,k,dt)=>{const up=k<0.15?Math.sin(k/0.15*1.7)/Math.sin(1.7):1,dk=Math.max(0,(k-0.35)/0.65);W.scale.y=Math.max(0.01,up*(1-0.7*dk));W.rotation.y+=dt*0.6;
    M.forEach(m=>{m.uniforms.uDis.value=dk*0.9;m.uniforms.uHeat.value=m.userData.h0+(k<0.2?0.25*(1-k/0.2):0);});});}
// ---------- ไฟ 3 มิติจริง (volumetric) — ผู้เล่น 2026-10-19: "ไฟดูเป็นภาพ 2D เกินไป อยากให้รู้สึกเหมือนไฟ 3D จริง" ----------
// ไม่ใช่แผ่นภาพ: ยิงรังสีจากกล้องเข้าไปในกล่องแล้วไล่เก็บ "ความร้อน" ทีละขั้น (raymarch) จาก noise 3 มิติที่ไหลขึ้น → เปลวมีความลึก ซ้อนหน้า-หลัง
// มองมุมไหนก็เป็นก้อนไฟ ไม่แบน • สีจาก fireRamp เดียวกับไฟ shader (แดงเข้มปลาย → ส้ม → เหลือง → ขาวที่แกน) • ตัดตามความลึกฉาก (ตัวละครบังไฟข้างหลังได้)
// กล่อง 1 ใบ = {c:[x,y,z] ฐานกลางกล่อง (พิกัดในวัตถุ), ax:[dx,dz] ทิศแนวยาว, hx ครึ่งความยาว, h สูง, hz ครึ่งความหนา, md 0 แนวไฟ / 1 เปลือกหุ้มตัว / 2 เสาไฟ}
// หลายกล่องรวมเป็น mesh เดียว (1 draw call) • วาดในชั้นเอฟเฟกต์ (fxScene) • u.uH ความสูง 0..1, u.uDis ไฟดับ 0..1, u.uInt ความสว่าง
const NOISE3D=(()=>{const N=32,d=new Uint8Array(N*N*N);let sd=4711;const rr=()=>((sd=(sd*16807)%2147483647)/2147483647),sm=t=>t*t*(3-2*t);
  const oct=[4,8,16].map(L=>{const g=new Float32Array(L*L*L);for(let i=0;i<g.length;i++)g[i]=rr();return {L,g};});
  for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0,a=0.5,t=0;
    for(const {L,g} of oct){const fx=x/N*L,fy=y/N*L,fz=z/N*L,ix=fx|0,iy=fy|0,iz=fz|0,ux=sm(fx-ix),uy=sm(fy-iy),uz=sm(fz-iz),G=(i,j,k)=>g[((k%L)*L+(j%L))*L+(i%L)];
      const l=(j,k)=>G(ix,j,k)+(G(ix+1,j,k)-G(ix,j,k))*ux,m=k=>l(iy,k)+(l(iy+1,k)-l(iy,k))*uy;v+=a*(m(iz)+(m(iz+1)-m(iz))*uz);t+=a;a*=0.5;}
    d[(z*N+y)*N+x]=Math.round(Math.min(1,Math.max(0,(v/t-0.5)*1.9+0.5))*255);}
  const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RedFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t;})();
// ลายไฟจาก simulation จริงใน Blender (assets/src/fire_noise3d_build.py → tools/pack_noise3d.py → assets/vfx/fire3d.bin, 56³ ต่อกันได้ไม่เห็นรอย)
// โหลดเสร็จ = ไฟ 3 มิติใช้ลายนี้แทนลายสุ่ม 2 ชั้นแรก (เกลียว/เส้นสายเปลวแบบของไหลจริง) • FIRE3D.on.value 0 = กลับไปใช้ลายสุ่ม (ไว้เทียบ)
const FIRE3D={tex:{value:NOISE3D},on:{value:0}};
fetch('assets/vfx/fire3d.bin?v=1').then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(!b)return;const N=Math.round(Math.cbrt(b.byteLength));if(N*N*N!==b.byteLength)return;
  const t=new THREE.Data3DTexture(new Uint8Array(b),N,N,N);t.format=THREE.RedFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;
  FIRE3D.tex.value=t;FIRE3D.on.value=1;}).catch(()=>{});
if(window.WD)window.WD.FIRE3D=FIRE3D;   // ดีบัก/เทียบภาพ (ประกาศในไฟล์นี้ — ห้ามอ้างจาก 41-debug ที่โหลดก่อน)
const _fvIdx=[0,2,1,1,2,3, 4,5,6,5,7,6, 0,1,4,1,5,4, 2,6,3,3,6,7, 0,4,2,2,4,6, 1,3,5,3,7,5];
function fireVol(boxes,o){o=o||{};const n=boxes.length,pos=new Float32Array(n*24),bc=new Float32Array(n*24),bax=new Float32Array(n*24),bsz=new Float32Array(n*24),bmd=new Float32Array(n*16),idx=[];
  boxes.forEach((b,i)=>{const [cx,cy,cz]=b.c,l=Math.hypot(b.ax[0],b.ax[1])||1,X=[b.ax[0]/l,0,b.ax[1]/l],Z=[-X[2],0,X[0]],seed=b.seed===undefined?Math.random()*7:b.seed;
    for(let k=0;k<8;k++){const sx=k&1?1:-1,sy=k&2?1:0,sz=k&4?1:-1,j=i*8+k;
      pos.set([cx+X[0]*sx*b.hx+Z[0]*sz*b.hz,cy+sy*b.h,cz+X[2]*sx*b.hx+Z[2]*sz*b.hz],j*3);bc.set([cx,cy,cz],j*3);bax.set(X,j*3);bsz.set([b.hx,b.h,b.hz],j*3);bmd.set([b.md||0,seed],j*2);}
    for(const q of _fvIdx)idx.push(i*8+q);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('bc',new THREE.BufferAttribute(bc,3));g.setAttribute('bax',new THREE.BufferAttribute(bax,3));
  g.setAttribute('bsz',new THREE.BufferAttribute(bsz,3));g.setAttribute('bmd',new THREE.BufferAttribute(bmd,2));g.setIndex(idx);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
  const U={uN:{value:NOISE3D},uS:FIRE3D.tex,uSim:FIRE3D.on,time:FIRE_U.time,uH:{value:1},uDis:{value:0},uInt:{value:o.int||1.0},uOcc:{value:o.occ===undefined?0.92:o.occ},uSpd:{value:o.spd||0.55},uFq:{value:o.fq||0.42},uB:{value:o.bias||0},uDen:{value:o.den||1},uFCel:FIRE_U.cel};
  const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.BackSide,
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
    vertexShader:'attribute vec3 bc,bax,bsz;attribute vec2 bmd;varying vec3 vW,vC,vX,vSz;varying vec2 vMd;varying float vVZ;'+
      'void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vC=(modelMatrix*vec4(bc,1.0)).xyz;vec3 X=mat3(modelMatrix)*bax;float sx=length(X);vX=X/sx;'+
      'float sy=length(mat3(modelMatrix)*vec3(0.0,1.0,0.0));vSz=bsz*vec3(sx,sy,sx);vMd=bmd;vec4 mv=viewMatrix*w;vVZ=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'precision highp sampler3D;'+SOFT_GLSL+FIRE_GLSL+'uniform sampler3D uN;uniform sampler3D uS;uniform float uSim,time,uH,uDis,uInt,uOcc,uSpd,uFq,uB,uDen;varying vec3 vW,vC,vX,vSz;varying vec2 vMd;'+
      'float n3(vec3 p){return texture(uN,p).r;}float s3(vec3 p){return texture(uS,p.xzy).r;}'+
      'void main(){vec3 ro=cameraPosition,rd=normalize(vW-ro);vec3 X=vX,Y=vec3(0.0,1.0,0.0),Z=normalize(cross(X,Y));'+
      'vec3 o=ro-vC;vec3 lo=vec3(dot(o,X),dot(o,Y),dot(o,Z)),ld=vec3(dot(rd,X),dot(rd,Y),dot(rd,Z));'+
      'float H=max(vSz.y*uH,1e-3);vec3 bmin=vec3(-vSz.x,0.0,-vSz.z),bmax=vec3(vSz.x,H,vSz.z);'+
      'vec3 iv=1.0/(ld+vec3(1e-6));vec3 t0=(bmin-lo)*iv,t1=(bmax-lo)*iv,tn3=min(t0,t1),tf3=max(t0,t1);'+
      'float tn=max(max(tn3.x,tn3.y),max(tn3.z,0.0)),tf=min(min(tf3.x,tf3.y),tf3.z);if(tf<=tn)discard;'+
      'if(uSoftOn>0.5){float dz=texture2D(uDepth,gl_FragCoord.xy/uRes).x;float sz=(uNear*uFar)/(uFar-dz*(uFar-uNear));vec3 fw=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);'+
        'tf=min(tf,sz/max(dot(rd,fw),1e-3));if(tf<=tn)discard;}'+
      'float st=(tf-tn)/24.0,jt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 col=vec3(0.0);float A=0.0,mh=0.0,hs=0.0;float md=vMd.x,sd=vMd.y;'+
      'for(int i=0;i<24;i++){vec3 p=lo+ld*(tn+(float(i)+jt)*st);float v=p.y/H,sh;'+
        // noise ไหลขึ้น 3 ชั้น → บิดความสูง (ลิ้นไฟ) + ridged (เส้นสายเปลว) + บิดขอบหนา (ไม่เป็นกล่อง)
        'vec3 q=vec3(p.x,p.y*0.45,p.z)*uFq-vec3(0.0,time*uSpd,0.0)+vec3(sd);'+
        'vec3 q2=q*2.1+vec3(0.31,-time*uSpd*0.8,0.17);float n1=mix(n3(q),s3(q*0.6),uSim),n2=mix(n3(q2),s3(q2*0.55+vec3(0.5)),uSim),n4=n3(q*4.3+vec3(0.6,-time*uSpd*1.9,0.4));'+
        'float nA=(n1*0.55+n2*0.3+n4*0.15-0.5)*1.6+0.5;'+
        'if(md<0.5){float u=p.x/vSz.x,w=p.z/vSz.z+(n1-0.5)*0.7;sh=(1.0-w*w)*smoothstep(1.0,0.72,abs(u));}'+
        'else if(md<1.5){vec3 q2=vec3(p.x/vSz.x,v*2.0-1.0,p.z/vSz.z);sh=1.0-abs(length(q2)-0.8+(n1-0.5)*0.25)/0.24;}'+
        'else{sh=1.0-length(vec2(p.x/vSz.x,p.z/vSz.z))+(n1-0.5)*0.4;}'+
        'if(sh<=0.0)continue;sh=min(sh,1.0);'+
        // ความสูงเปลวต่างกันตามตำแหน่ง (noise ช้า ๆ ตามแนวนอน) → เปลวสูงต่ำสลับเป็นลิ้นไฟ ไม่ใช่ท่อนเรียบ
        'float hn=n3(vec3(p.x,0.0,p.z)*uFq*0.5+vec3(sd,time*0.06,0.0));float v2=v/(0.35+hn*1.0);'+
        'float vw=v2+(nA-0.5)*0.9,rg=1.0-abs(n2-0.5)*2.0;'+
        'float heat=((1.0-vw)*1.35*mix(0.6,1.2,rg)-0.12+uB-uDis*1.3)*sh*smoothstep(1.0,0.8,v);'+
        'mh=max(mh,heat);if(heat<=0.04)continue;'+
        'float a=1.0-exp(-smoothstep(0.04,0.4,heat)*5.0*uDen*st);vec3 e=fireRamp(min(heat*0.92,1.1))*uInt;'+
        'col+=(1.0-A)*a*e;hs+=(1.0-A)*a*heat;A+=(1.0-A)*a;if(A>0.97)break;}'+
      // ใกล้กล้องมาก ๆ (เช่น ขอบวงที่กล้องอยู่ข้างใน) จางลง ไม่เป็นหมอกบังจอ
      'if(uFCel>0.5){float ca=smoothstep(0.3,0.38,mh)*smoothstep(0.05,0.3,A);col=fireRamp(min(hs/max(A,1e-3)*0.58,1.1))*min(uInt,1.05)*ca;A=ca;}'+   // cel: ขอบจากจุดร้อนสุดบนเส้นมอง • สีจากความร้อนของผิวหน้าเปลว (เฉลี่ยหน้าไปหลัง) → เห็นลิ้นไฟไหลขึ้นบนผิว ไม่เป็นก้อนสีเดียว
      'float nf=smoothstep(0.8,3.0,tn);col*=nf;A*=nf;if(A<0.004)discard;gl_FragColor=vec4(col,A*uOcc);}'});
  fxMat(m);m.userData.keep=false;FXMATS.delete(m);m.depthTest=false;   // ตัดความลึกเองใน shader (uDepth)
  const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=3;mesh.userData.u=U;mesh.userData.mats=[m];return mesh;}
// ไฟ 3 มิติชั่วคราว (ลบเองเมื่อหมดอายุ) วางในชั้นเอฟเฟกต์ • fn(u,k,dt) ปรับ uH/uDis ตามเวลา
function fireVolTemp(mesh,life,fn){fireTemp(mesh,mesh.userData.mats,life,(v,k,dt)=>fn(mesh.userData.u,k,dt));fxScene.add(mesh);return mesh;}
// ---------- ไฟ 3 มิติที่ bake จาก Blender ทั้งก้อน (วิธี 1 — ผู้เล่นเลือก 2026-10-20: ใช้กับไฟก้อนทรงตายตัว) ----------
// assets/src/fire_volseq_build.py (column = เสาไฟวน / burst = ระเบิดไฟพุ่งครั้งเดียว) → tools/pack_volseq.py → assets/vfx/fire_column|fire_burst.bin + .json
// ไฟล์ = เฟรมเรียงตามแกน X • เล่นแบบ raymarch ในกล่อง hx×h×hz (เมตร) ยืดภาพ simulation ให้เต็มกล่อง • u.uFr = เฟรม (ผสมระหว่างเฟรม), u.uDis = ดับ 0..1, u.uH = ตัดความสูง 0..1
// แนวไฟ/วง/โล่ ใช้ fireVol (วิธี 2: คำนวณในเกม + ลายจาก Blender) เพราะรูปทรงต้องยืดหยุ่น
const FSEQ={};
function fireSeqLoad(name){if(FSEQ[name])return FSEQ[name].p;const S=FSEQ[name]={v:null};
  S.p=Promise.all([fetch('assets/vfx/'+name+'.json?v=1').then(r=>r.json()),fetch('assets/vfx/'+name+'.bin?v=1').then(r=>r.arrayBuffer())]).then(([m,b])=>{
    const t=new THREE.Data3DTexture(new Uint8Array(b),m.nx*m.frames,m.ny,m.nz);t.format=THREE.RedFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.ClampToEdgeWrapping;t.unpackAlignment=1;t.needsUpdate=true;
    return S.v={tex:t,m};}).catch(()=>null);return S.p;}
const fireSeqReady=n=>FSEQ[n]&&FSEQ[n].v;
function fireSeqVol(S,o){o=o||{};const g=new THREE.BoxGeometry(2*o.hx,o.h,2*o.hz);g.translate(0,o.h/2,0);
  const U={uT:{value:S.tex},uG:{value:new THREE.Vector2(S.m.nx,S.m.frames)},uFr:{value:0},uDis:{value:0},uH:{value:1},uSz:{value:new THREE.Vector3(o.hx,o.h,o.hz)},uInt:{value:o.int||1},uDen:{value:o.den||1},uOcc:{value:0.92},uFCel:FIRE_U.cel};
  const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.BackSide,
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
    vertexShader:'varying vec3 vW,vL,vCL;varying float vVZ;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vL=position;vCL=(inverse(modelMatrix)*vec4(cameraPosition,1.0)).xyz;vec4 mv=viewMatrix*w;vVZ=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'precision highp sampler3D;'+SOFT_GLSL+FIRE_GLSL+'uniform sampler3D uT;uniform vec2 uG;uniform vec3 uSz;uniform float uFr,uDis,uH,uInt,uDen,uOcc;varying vec3 vW,vL,vCL;'+
      'float sv(vec3 u,float f){float x=(f*uG.x+clamp(u.x*uG.x,0.5,uG.x-0.5))/(uG.x*uG.y);return texture(uT,vec3(x,u.z,u.y)).r;}'+
      'void main(){vec3 ro=vCL,rd=normalize(vL-vCL),rw=normalize(vW-cameraPosition);'+
      'vec3 bmin=vec3(-uSz.x,0.0,-uSz.z),bmax=vec3(uSz.x,uSz.y,uSz.z);vec3 iv=1.0/(rd+vec3(1e-6));vec3 t0=(bmin-ro)*iv,t1=(bmax-ro)*iv,a=min(t0,t1),b=max(t0,t1);'+
      'float tn=max(max(a.x,a.y),max(a.z,0.0)),tf=min(min(b.x,b.y),b.z);if(tf<=tn)discard;'+
      'if(uSoftOn>0.5){float dz=texture2D(uDepth,gl_FragCoord.xy/uRes).x;float sz=(uNear*uFar)/(uFar-dz*(uFar-uNear));vec3 fw=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);tf=min(tf,sz/max(dot(rw,fw),1e-3));if(tf<=tn)discard;}'+
      'float f0=mod(floor(uFr),uG.y),f1=min(f0+1.0,uG.y-1.0),fu=fract(uFr);'+
      'float st=(tf-tn)/32.0,jt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 col=vec3(0.0);float A=0.0,mh=0.0,hs=0.0;'+
      'for(int i=0;i<32;i++){vec3 p=ro+rd*(tn+(float(i)+jt)*st);vec3 u=(p-bmin)/(bmax-bmin);if(u.y>uH)continue;'+
        'float v=mix(sv(u,f0),sv(u,f1),fu);float heat=v*1.15-uDis*1.1;mh=max(mh,heat);if(heat<=0.03)continue;'+
        'float al=1.0-exp(-smoothstep(0.03,0.4,heat)*6.0*uDen*st);col+=(1.0-A)*al*fireRamp(min(heat,1.1))*uInt;hs+=(1.0-A)*al*heat;A+=(1.0-A)*al;if(A>0.97)break;}'+
      'if(uFCel>0.5){float ca=smoothstep(0.3,0.38,mh)*smoothstep(0.05,0.3,A);col=fireRamp(min(hs/max(A,1e-3)*0.62,1.1))*min(uInt,1.05)*ca;A=ca;}'+
      'float nf=smoothstep(0.8,3.0,tn);col*=nf;A*=nf;if(A<0.004)discard;gl_FragColor=vec4(col,A*uOcc);}'});
  fxMat(m);m.userData.keep=false;FXMATS.delete(m);m.depthTest=false;
  const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=3;mesh.userData.u=U;mesh.userData.mats=[m];return mesh;}
// (ray เดินในพิกัดของกล่องเอง → หมุนกล่องได้ทุกแกน • อย่า scale กล่อง ใช้ hx/h/hz แทน)
// เล่นไฟ bake ชั่วคราวที่จุด (x,y px): loop = เสาไฟวน (เริ่มเฟรมสุ่ม) / ไม่ loop = เล่นครั้งเดียวตามอายุ • fps 24 • ดับช่วงท้าย
function fireSeqAt(name,x,y,h,o){const S=!(window.WD&&WD.noSeq)&&fireSeqReady(name);if(!S)return null;   // WD.noSeq = ปิดไว้เทียบภาพ
  const vm=fireSeqVol(S,o),u=vm.userData.u,N=S.m.frames,fps=o.fps||24,f0=o.loop?Math.random()*N:0;
  vm.position.set(tx(x),h+GY(x,y),tz(y));vm.rotation.y=rnd(0,6.283);
  return fireVolTemp(vm,o.life,(uu,k)=>{const t=k*o.life;u.uFr.value=o.loop?(f0+t*fps)%N:Math.min(N-1.001,t*fps*(o.speed||1));
    const up=o.loop?(k<0.15?Math.sin(k/0.15*1.7)/Math.sin(1.7):1):1;u.uH.value=Math.max(0.02,up);u.uDis.value=o.loop?Math.max(0,(k-0.55)/0.45):Math.max(0,(k-0.75)/0.25)*0.6;});}
// ไฟ bake วางตามเส้นจาก A ไป B (ดาวหางไฟตอน Dragonfall ดิ่ง): แกน x ของ sim = ทิศ A→B, แกนสูงของ sim ตั้งฉากเส้นใกล้ทิศขึ้นที่สุด
// o.head = สัดส่วนช่วงที่หัวไฟวิ่งในกล่อง (sim วิ่ง -2.6..2.6 จาก -3..3 = 0.867) → กล่องยาว = ระยะ A-B / head • o.w = หนาของกล่อง (เมตร)
const _sqA=new THREE.Vector3(),_sqB=new THREE.Vector3(),_sqX=new THREE.Vector3(),_sqY=new THREE.Vector3(),_sqZ=new THREE.Vector3(),_sqM=new THREE.Matrix4();
function fireSeqLine(name,x,y,h,x2,y2,h2,o){const S=!(window.WD&&WD.noSeq)&&fireSeqReady(name);if(!S)return null;
  _sqA.set(tx(x),h+GY(x,y),tz(y));_sqB.set(tx(x2),h2+GY(x2,y2),tz(y2));_sqX.subVectors(_sqB,_sqA);const len=_sqX.length();if(len<0.5)return null;_sqX.divideScalar(len);
  _sqY.set(0,1,0).addScaledVector(_sqX,-_sqX.y);if(_sqY.lengthSq()<1e-4)_sqY.set(1,0,0);_sqY.normalize();_sqZ.crossVectors(_sqX,_sqY);
  const L=len/(o.head||0.867),w=o.w||2.4,vm=fireSeqVol(S,{hx:L/2,h:w,hz:w/2,int:o.int,den:o.den}),u=vm.userData.u,N=S.m.frames,fps=o.fps||24;
  vm.quaternion.setFromRotationMatrix(_sqM.makeBasis(_sqX,_sqY,_sqZ));vm.position.copy(_sqA).add(_sqB).multiplyScalar(0.5).addScaledVector(_sqY,-w/2);
  return fireVolTemp(vm,o.life,(uu,k)=>{u.uFr.value=Math.min(N-1.001,k*o.life*fps);u.uDis.value=Math.max(0,(k-0.6)/0.4)*0.7;});}
if(window.WD)Object.assign(window.WD,{fireSeqLoad,fireSeqVol,fireSeqAt,fireSeqLine,fxScene});
// ---------- Fire v2 Hot Arm (user 2026-12-15, designs/fire-v2.md) ----------
// efx hafist: a fire fist shoots from the left hand along the facing (b=0: 2.5 m, b=1 special: 5 m, 2x wide), then breaks apart
function hotArmHand(ev,out){const o=PM3.get(ev.id),h=o&&o.fileModel&&o.fileModel.getObjectByName('hand_L');
  if(h)return h.getWorldPosition(out);return out.set(tx(ev.x),GY(ev.x,ev.y)+(ev.h||0)+1.2,tz(ev.y));}
function hotArmFistFX(ev){const big=!!ev.b,a=ev.a||0,d=new THREE.Vector3(Math.cos(a),0,Math.sin(a)),L=big?6:3,T=big?0.2:0.14;
  const P0=hotArmHand(ev,new THREE.Vector3());P0.addScaledVector(d,0.2);
  if(big){const o=PM3.get(ev.id),B=o?o.g.position:new THREE.Vector3(tx(ev.x),GY(ev.x,ev.y)+(ev.h||0),tz(ev.y));P0.set(B.x,B.y+1.25,B.z).addScaledVector(d,1.6);}   // special: the hand is still drawn back on the release tick and the body lunges ~1.2 m: start ahead of where it lands
  if(big)hotArmConeFX(P0,d,L,a);
  else{const g=new THREE.Group(),fist=makeFireBall({flow:[0,0,-1]}),tail=makeFireTail({speed:9,heat:0.2,int:1.4});   // normal: a big fire fist flies 3 m
    g.add(fist);g.add(tail);tail.quaternion.setFromUnitVectors(_wzZ,d.clone().negate());const mats=[...fist.userData.mats,tail.userData.mat];
    shockRing(P0.clone().addScaledVector(d,0.25),d,0.15,0.75,0.16);
    {const q=simOf(P0);fireBlast(q.x,q.y,q.h,0.7,0.18);for(let i=0;i<12;i++){const sp=rnd(200,360),sx=rnd(-0.4,0.4);flame(q.x,q.y,q.h,{vx:(Math.cos(a)-Math.sin(a)*sx)*sp,vy:(Math.sin(a)+Math.cos(a)*sx)*sp,vh:rnd(-1,1.5),life:rnd(0.14,0.22),size:rnd(8,12),g:0,drag:5});}}   // muzzle burst off the fist
    let burst=false;const end=P0.clone().addScaledVector(d,L);
    fireTemp(g,mats,T+0.16,(v)=>{const u=Math.min(1,v.age/T),e=1-(1-u)*(1-u),sc=1.15*(0.45+0.55*e);
      g.position.copy(P0).addScaledVector(d,L*e);fist.scale.set(sc,sc,sc*1.25);tail.scale.set(sc*0.7,sc*0.7,Math.max(0.2,L*e*0.8));
      const f=Math.max(0,(v.age-T)/0.16);for(const m of mats)if(m.uniforms.uOp)m.uniforms.uOp.value=1-f;
      if(u>=1&&!burst){burst=true;const q=simOf(end);fireBlast(q.x,q.y,q.h,1.35,0.26);
        for(let i=0;i<22;i++){const an=a+rnd(-0.9,0.9),sp=rnd(140,300);flame(q.x,q.y,q.h,{vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(-0.5,2.5),life:rnd(0.18,0.3),size:rnd(8,12),g:0,drag:5});}
        FX.flashLight(q.x,q.y,q.h,'#ff8a3a',3.4,10,0.16);}
      if(Math.random()<0.9){const q=simOf(g.position);flame(q.x,q.y,q.h,{vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(0,1),life:0.18,size:rnd(6,9),g:-1,drag:4});}});
    for(let i=0;i<3;i++){const o=new THREE.Vector3(rnd(-0.35,0.35),rnd(-0.3,0.3),rnd(-0.35,0.35));o.addScaledVector(d,-o.dot(d));
      wzLine(P0.clone().add(o),P0.clone().add(o).addScaledVector(d,L*0.8),rnd(0.01,0.016),i%2?'#ffd27a':'#fff2c0',0,0.12);}}
  {const q=simOf(P0);FX.flashLight(q.x,q.y,q.h,'#ffb050',big?3:2,8,0.12);}}
// special punch (user 2026-12-15: no flat cone sheets): a stream of real 3D fire balls rolls out of the fist one after another,
//  each one bigger the further it gets (spreads a little), fading as it goes; embers along the way, a burst on the far end
function hotArmConeFX(P0,d,L,a){const N=7,T=0.22,g=new THREE.Group(),mats=[],balls=[];
  for(let i=0;i<N;i++){const b=makeFireBall({flow:[0,0,-1]});b.visible=false;g.add(b);mats.push(...b.userData.mats);
    const sd=new THREE.Vector3(rnd(-1,1),rnd(-0.6,0.6),rnd(-1,1));sd.addScaledVector(d,-sd.dot(d));balls.push({b,t0:i*0.03,sd,sp:rnd(0.9,1.1)});}
  shockRing(P0.clone().addScaledVector(d,0.3),d,0.25,1.1,0.22);
  let burst=false;const end=P0.clone().addScaledVector(d,L);
  fireTemp(g,mats,T+0.4,(v)=>{
    for(const B of balls){const t=v.age-B.t0;if(t<0)continue;const u=Math.min(1,t/T*B.sp),e=1-(1-u)*(1-u),f=Math.max(0,(t-T*0.7)/0.3);
      B.b.visible=f<1;const r=(0.35+0.75*e)*(1-0.4*f);B.b.position.copy(P0).addScaledVector(d,L*e).addScaledVector(B.sd,0.35*e);B.b.scale.set(r,r,r*1.3);
      for(const m of B.b.userData.mats)if(m.uniforms.uOp)m.uniforms.uOp.value=1-f;}
    if(!burst&&v.age>=T){burst=true;const q=simOf(end);fireBlast(q.x,q.y,q.h,1.2,0.3);
      for(let i=0;i<22;i++){const an=a+rnd(-0.7,0.7),sp=rnd(160,420);flame(q.x,q.y,q.h,{vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(-0.5,2.5),life:rnd(0.2,0.32),size:rnd(9,14),g:0,drag:5});}
      for(let i=0;i<14;i++){const an=a+rnd(-1.2,1.2),sp=rnd(200,450);PARTS.push({x:q.x,y:q.y,h:q.h,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(-1,3),life:rnd(0.2,0.36),max:0.36,col:i%2?'#ffd27a':'#fff0b0',size:2,g:4,drag:1.5});}
      FX.flashLight(q.x,q.y,q.h,'#ff8a3a',4,12,0.18);}
    if(v.age<T+0.15)for(let i=0;i<3;i++){const k=rnd(0.1,1)*Math.min(1,v.age/T),Q=P0.clone().addScaledVector(d,L*k),q=simOf(Q),sp=rnd(80,220),an=a+rnd(-0.5,0.5);
      flame(q.x,q.y,q.h+rnd(-0.4,0.4)*k,{vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0,1.5),life:0.24,size:rnd(9,14)*(0.6+0.6*k),g:-1,drag:3});}});}
// Hot Arm stacks on the HUD (user 2026-12-15): three slanted bars under the crosshair; the special stack (bar 1) is white-gold and taller,
//  flashes while charging. ha bits: 0-3 count, 4 special, 8 charging (js/15 snapshot)
function drawHotArmHud(x,y,ha){const n=ha&3,sp=!!(ha&4),ch=!!(ha&8),t=performance.now()/1000,y0=y+30;
  for(let i=0;i<3;i++){const spec=i===0&&(sp||ch),lit=ch?i===0:i<n,w=spec?9:7,h=spec?16:12,px=x+(i-1)*14;
    cx.save();cx.translate(px,y0);cx.transform(1,0,-0.3,1,0,0);
    cx.fillStyle='rgba(0,0,0,0.5)';cx.fillRect(-w/2-1.5,-h/2-1.5,w+3,h+3);
    if(lit){const g=cx.createLinearGradient(0,h/2,0,-h/2);if(spec){g.addColorStop(0,'#ffb347');g.addColorStop(1,'#fff6d0');}else{g.addColorStop(0,'#d8401a');g.addColorStop(1,'#ffb347');}
      cx.globalAlpha=ch?0.6+0.4*Math.sin(t*30):1;cx.fillStyle=g;cx.shadowColor=spec?'#ffe9a0':'#ff7a2a';cx.shadowBlur=spec?10:6;cx.fillRect(-w/2,-h/2,w,h);}
    else{cx.fillStyle='rgba(255,140,60,0.15)';cx.fillRect(-w/2,-h/2,w,h);}
    cx.restore();}}
// efx hahit: the fist lands (user 2026-12-15: more impact): a hot flash, a flat shock ring facing the puncher, fire and sparks thrown
//  out the far side of the foe
function hotArmImpactFX(ev){const big=!!ev.b,a=ev.a||0,x=ev.x,y=ev.y,H=(ev.h||0)+1.15,d=new THREE.Vector3(Math.cos(a),0,Math.sin(a)),P=new THREE.Vector3(tx(x),GY(x,y)+H,tz(y));
  fireBlast(x,y,H,big?1.1:0.75,0.2);shockRing(P.clone().addScaledVector(d,-0.15),d,0.1,big?1.3:0.9,0.16);
  for(let i=0;i<(big?24:14);i++){const an=a+rnd(-0.8,0.8),sp=rnd(180,big?460:360);flame(x,y,H,{vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(-1,2),life:rnd(0.14,0.24),size:rnd(7,big?13:10),g:0,drag:5});}
  for(let i=0;i<(big?18:10);i++){const an=a+rnd(-1.3,1.3),sp=rnd(250,520);PARTS.push({x,y,h:H,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(-1,3),life:rnd(0.15,0.3),max:0.3,col:i%2?'#fff0b0':'#ffd27a',size:2.2,g:4,drag:1.5});}
  FX.flashLight(x,y,H,'#ffd08a',big?4.5:3.2,9,0.1);}
// efx hach: special punch charge (ev.t s): fire is pulled into the left hand, the hand ball swells (the ball itself: hotArmGlow)
const _haRing=new THREE.RingGeometry(0.9,1,56);_haRing.userData.keep=true;
function hotArmChargeFX(ev){const T=Math.max(0.1,ev.t||0.55),g=new THREE.Group(),P=new THREE.Vector3();   // user 2026-12-15: particles gathering + circles growing
  const core=makeFireBall({flow:[0,1,0]});core.scale.setScalar(0.05);g.add(core);const mats=[...core.userData.mats];
  const rings=[0,1,2].map(i=>{const m=new THREE.MeshBasicMaterial({color:hdr(i===1?'#fff0b8':'#ff9a3a',1.6),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,opacity:0});
    const r=new THREE.Mesh(_haRing,m);g.add(r);mats.push(m);return r;});
  fireTemp(g,mats,T+0.05,(v)=>{hotArmHand(ev,P);g.position.copy(P);const k=Math.min(1,v.age/T),e=k*k*(3-2*k);
    core.scale.setScalar(0.06+0.26*e);
    rings.forEach((r,i)=>{const ph=(k*(1.6+i*0.5)+i*0.33)%1;   // each circle: born big, closes in on the fist; the set grows with the charge
      r.quaternion.copy(cam.quaternion);if(i===2)r.rotateX(1.2+k*3);r.scale.setScalar((0.12+0.3*e)*(1.5-ph));r.material.opacity=(0.25+0.7*e)*Math.sin(ph*Math.PI);});
    for(let i=0;i<4;i++){const an=rnd(0,6.283),el=rnd(-1.2,1.2),r=rnd(0.7,1.3)*(1-k*0.3),Q=P.clone().add(new THREE.Vector3(Math.cos(an)*Math.cos(el)*r,Math.sin(el)*r,Math.sin(an)*Math.cos(el)*r)),q=simOf(Q),p=simOf(P),t=0.2;
      if(i<2)flame(q.x,q.y,q.h,{vx:(p.x-q.x)/t,vy:(p.y-q.y)/t,vh:(p.h-q.h)/t,life:t,size:rnd(4,7),g:0,drag:0});
      else PARTS.push({x:q.x,y:q.y,h:q.h,vx:(p.x-q.x)/t,vy:(p.y-q.y)/t,vh:(p.h-q.h)/t,life:t,max:t,col:i%2?'#fff0b0':'#ffd27a',size:1.6,g:0,drag:0});}
    LREQ.push({x:P.x,y:P.y,z:P.z,col:'#ff9a3a',int:1+3*e,dist:6});});}
