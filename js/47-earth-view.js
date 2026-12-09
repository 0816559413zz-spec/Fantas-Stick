// =====================================================================
//  สายดิน ⛰️ — ภาพฝั่งเครื่องเล่น (Stand / Stand ใหญ่ / กำแพง / เสา / เนิน / ฝุ่น / สว่าน / บึงโคลน / HUD) • v2 ตาม designs/earth.md §0 FINAL SPEC v2
//  ตรรกะอยู่ js/09-earth.js • ไฟล์นี้มีแต่นิยามฟังก์ชัน (โหลดท้ายสุด) — เรียกจาก syncPlayers / render loop / efxFX / makeProj / drawHUD
//  snapshot: p.ea[3] ช่วง Wrath (1 เล็ง, 2 ปา, 3 ชาร์จ, 4 ดันขึ้น); p.ea[13] เวลาและพิกัด
//            v.ES = สิ่งก่อสร้าง [id, ชนิด 0 กำแพง 1 เสา 2 เนิน 3 (เดิม: โดเมน), x1,y1,x2,y2, r, HP%, ทีม, เจ้าของ] • v.ED = ฝุ่น [id,x,y,r,เหลือ,ทีม]
//  หน้าตา Stand (ผู้ใช้): ตัวบล็อกหิน/ทรายแบบ Roblox มีแค่ครึ่งตัวบน ส่วนล่างจางลงเป็นทราย • มีลายผิว ไม่ใช่สีเรียบ • กำปั้นมีรายละเอียด • ตัวใหญ่รายละเอียดเยอะกว่า
// =====================================================================
Object.assign(PCOL,{erock:'#c9a36a',eslab:'#d8b47a',efist:'#b69160',efistc:'#d2a970',efistshard:'#b69160'});
const ECOL={stone:'#8f7a5c',dark:'#5e4d38',dust:'#b39a74',glow:'#ffcf6a',mud:'#5b4128',sand:'#c9a878'};
// โล่ Stand ใหญ่: ค่าเริ่มต้น = ตัวใหญ่เท่า Stand ตอน BA ชาร์จ (ผู้ใช้ 2026-10-21: ตัวเล็กไป) • ใหญ่ขึ้นอีกขั้น: เปิดเกมด้วย ?eshield=big
// ท่ากัน (ผู้ใช้ 2026-10-21): อยู่หลังเรา ก้มตัวลงมาคลุม ไหล่/หัวสูงกว่าเราหน่อย • back = ฐานอยู่หลังเรากี่ px • side = เลื่อนไปขวา px • z = ฐานลอย(+)/จม(-) • lean = ก้ม (rad)
// แขนกัน (R) พับศอกบังหน้า: fist = จุดกำปั้น [หน้า px, ขวา px, สูง] • elbow = ทิศศอก [ซ้าย, หน้า, ลง]
// larm = แขน L (จาง) ง้างหมัดเก็บไว้ข้างเอว แบบนักสู้ [ต้นแขน x (+ = ศอกไปหลัง), กาง z, ศอก x] • lo = ท่อนล่างจางเป็นทราย [สูง (คูณ), ตำแหน่ง y] ให้หายเร็วขึ้น
const EGUARD_BIG=/[?&]eshield=big/.test(location.search),EGUARD=EGUARD_BIG?{sc:1.8,back:80,side:14,z:0.05,lean:0.8,fist:[14,12,1.95],elbow:[0.8,1,0.3],larm:[-0.4,0.1,-1.97],lo:[0.5,1.37]}:{sc:1.55,back:69,side:12,z:0.2,lean:0.8,fist:[14,12,1.85],elbow:[0.8,1,0.3],larm:[-0.4,0.1,-1.97],lo:[0.5,1.37]};
var EV={st:new Map(),es:new Map(),anims:[],fog:null,crush:[],rcall:[],rholo:null,icall:[],rsink:[],rl:new Map()};
const eW=(x,y,h)=>new THREE.Vector3(tx(x),(h||0)+GY(x,y),tz(y));
const EARTH_FIST_SCALE=1.9;
const eYaw=(x1,y1,x2,y2)=>Math.atan2(x2-x1,y2-y1);
// ---------- ลายผิว (วาดเองบน canvas: หิน/ทราย + รอยร้าว + ขอบบล็อกแบบ Roblox) ----------
const ETEX={};
function eTex(kind){if(ETEX[kind])return ETEX[kind];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  const P={stand:['#b8975f','#94754a','#d8bb88','#5e4730'],big:['#a8885a','#82653f','#dcc08a','#47351f'],fist:['#86694a','#634c33','#b39062','#2f2316'],
    pillar:['#4a3422','#2a1b10','#c9a23a','#100a05'],wall:['#8a7254','#6a5640','#a88c66','#3a2c1e'],cliff:['#94795a','#6e573e','#b89a72','#3a2c1e'],mud:['#5b4128','#43301c','#7a5a38','#2a1c10']}[kind];
  x.fillStyle=P[0];x.fillRect(0,0,128,128);
  for(let i=0;i<1100;i++){x.globalAlpha=rnd(0.12,0.4);x.fillStyle=Math.random()<0.5?P[1]:P[2];const s=rnd(1,4);x.fillRect(rnd(0,128),rnd(0,128),s,s);}
  x.globalAlpha=0.3;for(let i=0;i<16;i++){x.fillStyle=Math.random()<0.5?P[1]:P[2];x.beginPath();const cx0=rnd(0,128),cy0=rnd(0,128),r=rnd(6,18);for(let k=0;k<6;k++){const a=k/6*Math.PI*2,rr=r*rnd(0.6,1.2);x.lineTo(cx0+Math.cos(a)*rr,cy0+Math.sin(a)*rr);}x.fill();}
  if(kind==='pillar'){for(let i=0;i<26;i++){x.globalAlpha=rnd(0.25,0.6);x.strokeStyle=Math.random()<0.55?P[2]:P[3];x.lineWidth=rnd(1,3.5);x.beginPath();let px=rnd(0,128);x.moveTo(px,0);for(let y=0;y<=128;y+=16){px+=rnd(-3,3);x.lineTo(px,y);}x.stroke();}}
  if(kind==='cliff'){let y=0;while(y<128){const bh=rnd(10,22);x.globalAlpha=rnd(0.12,0.24);x.fillStyle=Math.random()<0.5?P[1]:P[2];x.fillRect(0,y,128,bh);y+=bh;x.globalAlpha=rnd(0.18,0.32);x.strokeStyle=P[3];x.lineWidth=1;x.beginPath();x.moveTo(0,y);for(let px=0;px<=128;px+=8)x.lineTo(px,y+rnd(-1,1));x.stroke();}
    for(let i=0;i<40;i++){x.globalAlpha=rnd(0.2,0.45);x.fillStyle=Math.random()<0.5?P[3]:P[2];x.beginPath();const cx0=rnd(0,128),cy0=rnd(0,128),r=rnd(1.5,4);for(let k=0;k<5;k++){const an=k/5*Math.PI*2;x.lineTo(cx0+Math.cos(an)*r*rnd(0.6,1.3),cy0+Math.sin(an)*r*rnd(0.6,1.3));}x.fill();}}
  if(kind==='mud'){for(let i=0;i<10;i++){x.globalAlpha=rnd(0.25,0.45);x.fillStyle='#8a6a48';x.beginPath();x.ellipse(rnd(0,128),rnd(0,128),rnd(6,16),rnd(3,8),rnd(0,3),0,Math.PI*2);x.fill();}}
  x.globalAlpha=0.85;x.strokeStyle=P[3];x.lineWidth=1.4;for(let i=0;i<(kind==='mud'?0:4);i++){x.beginPath();let px=rnd(10,118),py=rnd(10,118);x.moveTo(px,py);for(let j=0;j<5;j++){px+=rnd(-18,18);py+=rnd(-18,18);x.lineTo(px,py);}x.stroke();}
  if(kind!=='pillar'&&kind!=='mud'&&kind!=='cliff'){x.globalAlpha=0.55;x.strokeStyle=P[3];x.lineWidth=7;x.strokeRect(0,0,128,128);x.globalAlpha=0.3;x.strokeStyle=P[2];x.lineWidth=2;x.strokeRect(6,6,116,116);}
  x.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.userData.keep=true;ETEX[kind]=t;return t;}
// ไล่ความโปร่ง: บนทึบ → ล่างใส (ส่วนล่างของ Stand จางเป็นทราย) • k = แบบจางแรง (ท่ากันโล่: เริ่มจางทันที หายก่อนถึงล่าง)
function eFadeTex(k){const n=k?'fade2':'fade';if(ETEX[n])return ETEX[n];const c=document.createElement('canvas');c.width=4;c.height=64;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);
  if(k){g.addColorStop(0,'#c8c8c8');g.addColorStop(0.2,'#808080');g.addColorStop(0.65,'#000000');}else{g.addColorStop(0,'#ffffff');g.addColorStop(0.35,'#ffffff');}g.addColorStop(1,'#000000');x.fillStyle=g;x.fillRect(0,0,4,64);const t=new THREE.CanvasTexture(c);t.userData.keep=true;ETEX[n]=t;return t;}
function eMat(col,op){return new THREE.MeshStandardMaterial({color:col||ECOL.stone,roughness:0.95,metalness:0,flatShading:true,emissive:'#24180a',emissiveIntensity:0.45,transparent:op!==undefined,opacity:op===undefined?1:op});}
function eTMat(kind,col){return new THREE.MeshStandardMaterial({map:eTex(kind),color:col||'#ffffff',roughness:0.92,metalness:0,flatShading:true});}
function rockGeo(w,h,d,j,seg){const g=new THREE.BoxGeometry(w,h,d,seg||2,seg||2,seg||2),P=g.attributes.position,k=j===undefined?0.12:j,m=new Map();
  for(let i=0;i<P.count;i++){const key=Math.round(P.getX(i)*1000)+','+Math.round(P.getY(i)*1000)+','+Math.round(P.getZ(i)*1000);let o=m.get(key);   // จุดซ้ำที่มุม/ขอบได้ค่าสุ่มเดียวกัน (คีย์ตัวเลข เร็วกว่า toFixed+join หลายเท่า)
    if(!o){o=[rnd(-k,k)*w,rnd(-k,k)*h,rnd(-k,k)*d];m.set(key,o);}P.setXYZ(i,P.getX(i)+o[0],P.getY(i)+o[1],P.getZ(i)+o[2]);}
  g.computeVertexNormals();return g;}
// ก้อนหินที่จะถูกรวมเป็นก้อนเดียวอยู่แล้ว (กำแพง/เนิน): ใช้ทรงหินขนาด 1 ที่สุ่มไว้ล่วงหน้า 8 แบบ แล้วยืดด้วย scale (ผลสุ่มเหมือนเดิม: ค่าเบี้ยว = สัดส่วนของขนาด)
// เดิมสุ่มทรงใหม่ทุกก้อน ~36 ก้อน/กำแพง → กระตุกตอนร่าย (ผู้ใช้ 2026-11-07 "ไฟต์นัวๆกระตุก") • ?norockpool = แบบเดิม
const ROCKU={on:!/[?&]norockpool\b/.test(location.search),p:new Map(),cone:null};
function rockMesh(w,h,d,j,seg,mat){if(!ROCKU.on)return new THREE.Mesh(rockGeo(w,h,d,j,seg),mat);const k=(j===undefined?0.12:j)+'|'+(seg||2);let L=ROCKU.p.get(k);if(!L)ROCKU.p.set(k,L=[]);
  let g;if(L.length<8){g=rockGeo(1,1,1,j,seg);g.userData.keep=true;L.push(g);}else g=L[(Math.random()*L.length)|0];const m=new THREE.Mesh(g,mat);m.scale.set(w,h,d);return m;}
function coneMesh(r,h,mat){if(!ROCKU.on)return new THREE.Mesh(new THREE.ConeGeometry(r,h,5),mat);if(!ROCKU.cone){ROCKU.cone=new THREE.ConeGeometry(1,1,5);ROCKU.cone.userData.keep=true;}const m=new THREE.Mesh(ROCKU.cone,mat);m.scale.set(r,h,r);return m;}
// เศษหินกระเด็นแบบมีฟิสิกส์ (ใช้ระบบชิ้นของน้ำแข็ง iceBit กับวัสดุหิน)
let _eChunkM=null;const _eChunkG=new THREE.DodecahedronGeometry(1,0);
function eChunks(x,y,h,n,sp,up,sc){if(!_eChunkM){_eChunkM=eTMat('wall');_eChunkM.userData.keep=true;}
  for(let i=0;i<n;i++){const a=rnd(0,6.283),v=rnd(sp*0.35,sp),c=(sc||0.22)*rnd(0.5,1.2);iceBit(_eChunkG,x,y,h,c,c*rnd(0.7,1.2),c,{mat:_eChunkM,life:rnd(0.7,1.2),up:0.02,down:0.25,v:[Math.cos(a)*v,Math.sin(a)*v,rnd(up*0.5,up)],spin:rnd(-9,9)});}}
// ---------- Stand (บล็อกหิน/ทรายครึ่งตัวบน) ----------
// big = Stand ใหญ่ (โล่ / BA ชาร์จ / Crush / อัลติ): เกราะไหล่มีหนาม ผลึก แผ่นอก ลายเรืองที่แขน
function makeStand(sc,big){
  const g=new THREE.Group(),T=eTex(big?'big':'stand'),mat=new THREE.MeshStandardMaterial({map:T,roughness:0.9,flatShading:true}),
    fm=new THREE.MeshStandardMaterial({map:eTex('fist'),roughness:0.85,flatShading:true}),
    fade=new THREE.MeshStandardMaterial({map:T,alphaMap:eFadeTex(),transparent:true,roughness:0.9,depthWrite:false}),
    glow=new THREE.MeshBasicMaterial({color:hdr(ECOL.glow,2.2),transparent:true}),
    cry=new THREE.MeshStandardMaterial({color:'#e8c066',emissive:'#b0701a',emissiveIntensity:0.9,roughness:0.3,metalness:0.2,flatShading:true,transparent:true});
  const Bx=(w,h,d,x,y,z,par,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||mat);o.position.set(x,y,z);o.castShadow=m!==fade&&m!==glow;(par||g).add(o);return o;};
  const body=new THREE.Group();g.add(body);
  Bx(1.5,1.15,0.85,0,2.2,0,body);const lo=Bx(1.32,1.0,0.78,0,1.15,0,body,fade),ab=Bx(1.36,0.7,0.8,0,1.5,0,body);ab.visible=false;   // ab = ท้องทึบ (โชว์แทนส่วนจางตอนมีขา)
  for(const [x,y,r] of [[0.2,2.35,0.6],[-0.3,2.1,-0.4],[0.05,1.75,1.2]]){const c=Bx(0.5,0.04,0.02,x,y,0.44,body,glow);c.rotation.z=r;}
  const head=Bx(0.78,0.78,0.78,0,3.2,0.02,body);Bx(0.84,0.16,0.3,0,3.45,0.3,body,fm);
  for(const s of [-1,1])Bx(0.14,0.08,0.04,s*0.17,3.24,0.41,body,glow);
  const LM={mat:mat.clone(),fm:fm.clone(),glow:glow.clone()};   // แขนซ้ายวัสดุแยก (ท่ากันให้แขนซ้ายจางไป)
  const arm=s=>{const M=s<0?LM:{mat,fm,glow};const B2=(w,h,d,x,y,z,par,m)=>Bx(w,h,d,x,y,z,par,m===fm?M.fm:m===glow?M.glow:m===undefined||m===mat?M.mat:m);
    B2(0.62,0.6,0.7,s*1.02,2.62,0,body,fm);const up=new THREE.Group();up.position.set(s*1.05,2.55,0);body.add(up);
    B2(0.46,0.88,0.46,0,-0.45,0,up);const fo=new THREE.Group();fo.position.set(0,-0.9,0);up.add(fo);
    B2(0.54,0.72,0.54,0,-0.36,0,fo,fm);B2(0.6,0.08,0.6,0,-0.15,0,fo,glow);
    const fist=new THREE.Group();fist.position.set(0,-0.95,0);fo.add(fist);B2(0.8,0.72,0.8,0,0,0,fist,fm);
    for(let i=0;i<4;i++)B2(0.16,0.15,0.17,-0.27+i*0.18,0.12,0.42,fist,mat);   // ข้อนิ้ว
    B2(0.22,0.3,0.22,-s*0.42,0.05,0.2,fist,mat);   // นิ้วโป้ง
    B2(0.82,0.06,0.06,0,-0.12,0.41,fist,glow);
    if(big){const pd=B2(0.95,0.38,0.95,s*1.02,3.0,0,body,fm);for(let i=0;i<3;i++){const sp=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.75,4),cry);sp.position.set(s*(0.8+i*0.18),3.4,-0.25+i*0.25);sp.rotation.z=-s*0.5;body.add(sp);}
      B2(0.7,0.06,0.06,0,-0.55,0.28,fo,glow);}
    return {up,fo,fist};};
  const L=arm(-1),R=arm(1);
  if(big){Bx(1.05,0.6,0.16,0,2.35,0.48,body,fm);for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(0.28,0),cry);c.position.set(rnd(-0.6,0.6),rnd(2.4,3.2),-0.5);c.scale.y=1.8;c.rotation.z=rnd(-0.6,0.6);body.add(c);}
    for(const s of [-1,1])Bx(0.12,0.9,0.05,s*0.45,2.15,0.44,body,glow);}
  // ขา (เฉพาะ Stand เล็ก) — โชว์แค่ตอนวิ่ง Rampage • up = สะโพก, fo = เข่า, fist = ข้อเท้า (โครงเดียวกับแขน ใช้ eArmIK ได้)
  let legs=null,bow=null;if(!big){legs=new THREE.Group();legs.visible=false;g.add(legs);Bx(1.3,0.5,0.78,0,1.42,0,legs);
    const leg=s=>{const up=new THREE.Group();up.position.set(s*0.42,1.4,0);legs.add(up);Bx(0.58,0.84,0.62,0,-0.38,0,up);
      const fo=new THREE.Group();fo.position.set(0,-0.78,0);up.add(fo);Bx(0.64,0.2,0.68,0,0,0.02,fo,fm);Bx(0.52,0.74,0.56,0,-0.36,0,fo,fm);Bx(0.54,0.06,0.06,0,-0.3,0.29,fo,glow);
      const fist=new THREE.Group();fist.position.set(0,-0.72,0);fo.add(fist);Bx(0.68,0.28,0.98,0,-0.1,0.16,fist,fm);for(let i=0;i<3;i++)Bx(0.17,0.15,0.15,-0.21+i*0.21,-0.15,0.68,fist,mat);
      return {up,fo,fist};};
    legs.L=leg(-1);legs.R=leg(1);bow=makeBow();g.add(bow);}
  {const skip=new Set([lo,ab,head]);eMergePartial(body,skip);for(const A of [L,R])for(const G of [A.up,A.fo,A.fist])eMergePartial(G);if(legs){eMergePartial(legs);for(const A of [legs.L,legs.R])for(const G of [A.up,A.fo,A.fist])eMergePartial(G);}}   // ชิ้นที่ไม่ขยับแยกกันรวมตามวัสดุ ลดจำนวนครั้งวาดต่อ Stand
  g.scale.setScalar(sc||1);g.visible=false;scene.add(g);
  return {g,body,head,L,R,lo,ab,legs,bow,mats:[mat,fm,fade,glow,cry],lmats:[LM.mat,LM.fm,LM.glow],op:0,big:!!big};}
// ---------- Rampage: เกราะลมหน้า Stand (ผู้ใช้: เหมือนอุกกาบาตตกโลก ต้านลม — เปลือกแรงดันด้านหน้า + เส้นลมไหลจากปลายออกข้าง ๆ) ----------
// เปลือกพาราโบลา: u รอบตัว, v ปลาย(0) → ขอบ(1) • เส้นลมวิ่งจากปลายไปขอบ • ปลายร้อนส้ม • ขอบเรืองตามมุมมอง (fresnel)
function makeBow(){const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:0},uC:{value:hdr('#fff1d8',1.25)},uH:{value:hdr('#ffb45a',2.4)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    vertexShader:'varying vec2 vU;varying float vF;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.0);vec3 n=normalize(normalMatrix*normal);vF=1.0-abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform float uT,uA;uniform vec3 uC,uH;varying vec2 vU;varying float vF;float h1(float x){return fract(sin(x*127.1)*43758.5453);}'+
      'void main(){float a=vU.x*60.0,id=floor(a),r=h1(id+3.0),w=smoothstep(0.5,0.08,abs(fract(a)-0.5));float s=fract(vU.y*1.2-uT*(2.4+2.6*r)+r*9.0);'+
      'float ln=w*smoothstep(0.0,0.08,s)*smoothstep(0.75,0.3,s)*step(0.28,r);float tip=exp(-vU.y*vU.y*26.0);float fd=smoothstep(1.0,0.5,vU.y)*smoothstep(0.0,0.05,vU.y+0.02);'+
      'float al=(0.03+0.24*vF*vF*vF+0.65*ln*(0.4+0.6*vU.y)+0.6*tip)*fd*uA;gl_FragColor=vec4(mix(uC,uH,tip),al);}'});
  const pts=[];for(let i=0;i<=18;i++){const v=i/18;pts.push(new THREE.Vector2(Math.max(0.002,v),-v*v));}
  const sh=new THREE.Mesh(new THREE.LatheGeometry(pts,44),m);sh.rotation.x=Math.PI/2;sh.renderOrder=6;const g=new THREE.Group();g.add(sh);g.visible=false;g.userData.m=m;return g;}
// ทุกเฟรม (on = กำลังวิ่ง): เปลือกลม + เส้นลมไหลจากขอบออกไปหลัง (trail) + ประกายลมหลุดจากขอบ + วงลมหลุดจากปลายทิ้งไว้ข้างหลัง • หยุดวิ่ง/ทุบ = เปลือกขยายแตกแล้วจาง
const EBOW={w:1.8,h:1.5,d:3.0,y:1.8,z:2.9},_RIM=[0.12,0.7,1.25,Math.PI-1.25,Math.PI-0.7,Math.PI-0.12,-0.45,Math.PI+0.45];
function eRampWind(s,S,p,on,t,dt,fx,fy,rx,ry){const B=S.bow;if(!B)return;const U=B.userData.m.uniforms;
  if(on){s.bowA=clamp(((s.rT||0)-0.12)/0.18,0,1);B.scale.set(EBOW.w,EBOW.h,EBOW.d);}
  else if(s.bowA>0){s.bowA=Math.max(0,s.bowA-dt*6);B.scale.multiplyScalar(1+dt*4);}
  B.visible=s.bowA>0.01&&S.g.visible;B.position.set(0,EBOW.y,EBOW.z);U.uA.value=(s.bowA||0)*(0.85+0.15*Math.sin(t*40));U.uT.value=t;
  if(!on||s.bowA<0.3){if(!on&&s.wl){for(const h of s.wl)trailStop(h);s.wl=null;}return;}
  const P=(th,r,dz)=>S.g.localToWorld(new THREE.Vector3(EBOW.w*r*Math.cos(th),EBOW.y+EBOW.h*r*Math.sin(th),EBOW.z-EBOW.d*r*r+(dz||0)));
  if(!s.wl)s.wl=_RIM.map(()=>trailNew({col:'#fff4de',col2:'#d8b888',w:0.1,life:0.24,k:1.5}));
  _RIM.forEach((th,i)=>{const v=P(th,0.86);trailPoint(s.wl[i],v.x,v.y,v.z);});
  for(let i=0;i<4;i++){const th=rnd(-0.5,Math.PI+0.5),q=simOf(P(th,rnd(0.6,0.95))),c=Math.cos(th),v=rnd(180,320);
    PARTS.push({x:q.x,y:q.y,h:q.h-GY(q.x,q.y),vx:-fx*v+rx*c*70,vy:-fy*v+ry*c*70,vh:Math.sin(th)*1.5,life:rnd(0.14,0.24),max:0.24,col:i%2?'#e8d4a8':'#fff6e4',size:rnd(1.2,2),g:0,sh:2});}
  s.awT=(s.awT||0)-dt;if(s.awT<=0){s.awT=0.16;eAirWave(P(0,0,0.15),new THREE.Vector3(fx,0,fy),0.5,'#fff0d0',0.25);}}
// วงหินแหลมพุ่งขึ้นรอบจุดทุบ (เอียงออกนอก) แล้วจมกลับ — Rampage ตอนทุบ
function eSpikes(x,y,r,n,h){const g=new THREE.Group(),m=eTMat('wall','#c8b08a'),L=[];g.position.copy(eW(x,y,h||0));scene.add(g);
  for(let i=0;i<n;i++){const a=i/n*6.283+rnd(-0.2,0.2),d=r*S3*rnd(0.45,0.75),h=rnd(1.3,2.4),pv=new THREE.Group(),o=new THREE.Mesh(rockGeo(rnd(0.5,0.75),h,rnd(0.5,0.75),0.2),m);
    o.position.y=h/2;o.castShadow=true;pv.add(o);pv.position.set(Math.cos(a)*d,-h,Math.sin(a)*d);pv.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.cos(a)*0.6,1,Math.sin(a)*0.6).normalize());pv.userData.h=h;pv.userData.d=rnd(0,0.06);g.add(pv);L.push(pv);}
  eAnim({g,life:1.5,fn(a){for(const pv of L){const h=pv.userData.h,k=a.t-pv.userData.d;pv.position.y=k<0?-h:k<0.1?-h+h*1.05*(1-Math.pow(1-k/0.1,3)):k<1.0?-0.05*h:lerp(-0.05*h,-h,Math.min(1,(k-1.0)/0.45));}}});}
// lop = ความทึบแขนซ้าย (คูณกับ op) — ท่ากันให้แขนซ้ายจางจนแทบมองไม่เห็น
function standOp(S,op,lop){S.op=op;S.g.visible=op>0.02;for(const m of S.mats){m.transparent=true;m.opacity=op;m.depthWrite=op>0.6&&!m.alphaMap;}
  const lo=op*(lop===undefined?1:lop);for(const m of S.lmats){m.transparent=true;m.opacity=lo;m.depthWrite=lo>0.6;}}
// แขน Stand ยื่นมือไปแตะจุด T (พิกัดโลก) แบบ 2 ท่อน: ต้นแขน → ศอก (งอไปทาง pole) → มือ
const _ikDn=new THREE.Vector3(0,-1,0);
function eArmIK(A,T,pole){A.up.rotation.set(0,0,0);A.fo.rotation.set(0,0,0);A.up.updateMatrixWorld(true);
  const S=A.up.getWorldPosition(new THREE.Vector3()),E0=A.fo.getWorldPosition(new THREE.Vector3()),H0=A.fist.getWorldPosition(new THREE.Vector3()),a=E0.distanceTo(S),b=H0.distanceTo(E0);
  const D=T.clone().sub(S),d=clamp(D.length(),Math.abs(a-b)+0.05,(a+b)*0.995),dir=D.normalize(),al=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
  const n=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize(),E=S.clone().addScaledVector(dir,Math.cos(al)*a).addScaledVector(n,Math.sin(al)*a),H=S.clone().addScaledVector(dir,d);
  A.up.quaternion.setFromUnitVectors(_ikDn,E.clone().sub(S).normalize().applyQuaternion(A.up.parent.getWorldQuaternion(new THREE.Quaternion()).invert()));A.up.updateMatrixWorld(true);
  A.fo.quaternion.setFromUnitVectors(_ikDn,H.sub(E).normalize().applyQuaternion(A.up.getWorldQuaternion(new THREE.Quaternion()).invert()));}
// ปรับท่าต่อยเต็มแรง (Stonebreaker) — tw0/tw1 = บิดเพิ่มตอนง้าง/ตอนต่อย • ln = โน้มตัว • ux/uz/uy = แขนขวา • lu = พุ่งตัวเข้าหาแผ่นหิน • hs = ค้างหมัดตอนโดน (วิ)
const PK={tw0:0.45,tw1:0.5,ln:0.06,ux:0.4,uz:0.1,uy:0.35};
// k: {punch 0-1, pk = ต่อยเต็มแรง 0/1, hold, squeeze, spread 0-1, throwK 0-1, lean, twist, run, t}
function standPose(S,k){const R=S.R,L=S.L;
  R.up.rotation.set(0,0,0);L.up.rotation.set(0,0,0);R.fo.rotation.set(0,0,0);L.fo.rotation.set(0,0,0);S.body.rotation.set(k.lean||0,k.twist||0,0);S.head.rotation.set(0,0,0);let dip=0;
  // ต่อยแบบธรรมชาติ: w = ง้าง (บิดสะโพก/ไหล่ขวาไปหลัง ข้อศอกพับ แขนซ้ายยกกันหน้า) • punch = หมุนตัวส่งหมัดเร็ว ๆ (ไหล่เข้า ตัวโน้ม ย่อตัว) • rec = ผ่อนกลับ
  // G = ต่อยเต็มแรง (Stonebreaker): บิดตัวมากขึ้น แขนเหยียดตรงสุด ไหล่ดันไปหน้า แขนซ้ายดึงกลับเอว
  // mir = ต่อยมือซ้าย: สลับบทแขน + กลับด้านซ้าย-ขวา (หมุนแกน y/z กลับเครื่องหมาย) — BA สลับมือขวา/ซ้ายทุกหมัด
  if(k.punch!==undefined){const w=k.punchW===undefined?1:k.punchW,p=k.punch||0,rc=k.rec||0,keep=1-0.55*rc,G=k.pk||0,M=k.mir?-1:1,R=k.mir?S.L:S.R,L=k.mir?S.R:S.L;
    const tw=lerp((0.6+PK.tw0*G)*w,-0.55-PK.tw1*G,p)*keep*M;S.body.rotation.y=tw;S.body.rotation.z=lerp((0.08+0.06*G)*w,-0.16-0.08*G,p)*keep*M;S.body.rotation.x=(0.04+(0.06-0.1*G)*w+(0.22+PK.ln*G)*p)*keep;dip=(0.06*w+(0.16+0.1*G)*p)*keep;
    S.head.rotation.y=-tw*0.6;   // หัวยังมองเป้า
    R.up.rotation.x=lerp(lerp(-0.45,-0.85+0.5*G,w),-1.42-PK.ux*G,p)*(1-0.35*rc);R.up.rotation.z=lerp((0.4+0.3*G)*w,-0.18+PK.uz*G,p)*keep*M;R.up.rotation.y=PK.uy*G*p*keep*M;R.fo.rotation.x=lerp(lerp(-0.5,-1.55-0.4*G,w),-0.08+0.08*G,p)+(-0.7*rc);
    L.up.rotation.x=lerp(lerp(-0.35,-1.15,w),-0.45+0.7*G,p)*keep;L.up.rotation.z=lerp(-0.2*w,0.35-0.15*G,p)*keep*M;L.fo.rotation.x=lerp(lerp(-0.6,-1.35,w),-1.0-0.7*G,p);}
  if(S.big){const q=k.guard&&EGUARD.lo;S.lo.scale.y=q?q[0]:1;S.lo.position.y=q?q[1]:1.15;S.mats[2].alphaMap=eFadeTex(q?1:0);}   // ท่อนล่างจาง: ท่ากันจางแรงกว่า
  if(k.guard){   // ท่ากัน: Stand ใหญ่ก้มตัวลงคลุมเราจากข้างหลัง • แขน R พับมาบังหน้า (IK ใน earthFX) • แขน L (จางครึ่ง) ง้างหมัดเก็บข้างเอว
    const la=EGUARD.larm;S.body.rotation.x=k.gLean||0.62;L.up.rotation.x=la[0];L.up.rotation.z=la[1];L.fo.rotation.x=la[2];}
  if(k.hold){for(const [A,s] of [[R,1],[L,-1]]){A.up.rotation.x=-1.4;A.up.rotation.z=-s*0.3;A.fo.rotation.x=-0.35;}}
  if(k.squeeze!==undefined){const r=k.squeeze;for(const [A,s] of [[R,1],[L,-1]]){A.up.rotation.x=-1.35;A.up.rotation.z=-s*lerp(0.15,0.55,r);A.fo.rotation.x=-0.5;}}
  if(k.spread!==undefined){const r=k.spread;for(const [A,s] of [[R,1],[L,-1]]){A.up.rotation.x=-1.25;A.up.rotation.z=s*lerp(-0.25,1.05,r);A.fo.rotation.x=-0.25;}}
  if(k.throwK!==undefined){
    const r=k.throwK;
    R.up.rotation.set(lerp(2.5,-1.7,r),0,-.25);
    L.up.rotation.set(-1.7,0,.5);L.fo.rotation.x=-.15;
    S.body.rotation.x=lerp(-.20,.25,r);S.body.rotation.y=lerp(.50,-.30,r);
  }
  if(k.lift!==undefined){const y=k.lift,st=k.strain||0,sh=(k.shake||0)*Math.sin((k.t||0)*55),sh2=(k.shake||0)*Math.sin((k.t||0)*47+1.3);   // Rampart heave: grip low, shake while straining, then yank overhead
    for(const [A,s] of [[R,1],[L,-1]]){A.up.rotation.x=lerp(-0.75-0.15*st,-2.7,y)+sh*0.09;A.up.rotation.z=s*lerp(0.4,0.22,y)+(s>0?sh:sh2)*0.07;A.fo.rotation.x=lerp(-0.55,-0.12,y)+sh2*0.08;}
    S.body.rotation.x=lerp(0.5+0.12*st,-0.28,y)+sh*0.025;S.body.rotation.z=sh2*0.02;S.head.rotation.x=lerp(0.25,-0.3,y);dip+=lerp(0.25+0.1*st,-0.1,y);}
  if(k.one){const ln=k.lean||0,ck=k.cock||0,rc=k.reach||0,sh=(k.shake||0)*Math.sin((k.t||0)*55),sh2=(k.shake||0)*Math.sin((k.t||0)*47+1.3);   // Terra Isle: bend over, plunge ONE hand into the ground, pull it up
    // right arm: cocked back (ck) → straight down into the ground → pulled up to the chest, elbow bending as it pulls (rc)
    R.up.rotation.x=lerp(lerp(-0.3,-1.25,ck),-1.85,rc)+sh*0.08;R.up.rotation.z=lerp(0.12,0.3,rc)+sh2*0.05;R.fo.rotation.x=lerp(lerp(-0.12,-1.5,ck),-1.25,rc);
    // left arm braces on the knee while bent over, swings back for balance on the pull
    L.up.rotation.x=lerp(lerp(-0.2,-0.65,ln),0.35,rc);L.up.rotation.z=lerp(-0.25,-0.55,rc);L.fo.rotation.x=lerp(-0.3,-1.0,ln*(1-rc));
    S.body.rotation.x=lerp(0.05,0.95,ln)*(1-rc)+lerp(0,-0.15,rc)+sh*0.02;S.body.rotation.y=0.22*ln*(1-rc);S.body.rotation.z=sh2*0.015;S.head.rotation.x=lerp(0,0.35,ln)*(1-rc);dip+=0.35*ln*(1-rc);}
  S.body.position.y=Math.sin((k.t||0)*3)*0.08-dip;S.body.position.z=0;
  if(S.legs){const on=!!k.run;S.legs.visible=on;S.ab.visible=on;S.lo.visible=!on;}
  if(k.run)standRun(S,k);}
// ท่า Rampage (ผู้ใช้): ยื่นสองมือไปหน้า → พับเข้ามาไขว้บังหน้า ค้างไว้ตลอด • ตัวก้มพุ่งตรง ๆ แบบ The Thing (Marvel Rivals) • ขาก้าวยาว หนัก ไม่สับถี่
// k: rt = วินาทีตั้งแต่เริ่มวิ่ง • rise 0-1 = ชูสองหมัดขึ้นเหนือหัว (ช่วงท้าย) • sl 0-1 = ทุบลงพื้น (ขาหยุดกางยืนมั่น)
const _eRq=new THREE.Quaternion(),_eRq2=new THREE.Quaternion(),_eRx=new THREE.Vector3(1,0,0);
function standRun(S,k){const ez=x=>{x=clamp(x,0,1);return x*x*(3-2*x);},rt=k.rt||0,ph=rt*10.5,ri=ez(k.rise||0),sl=ez(k.sl||0),mv=!k.sl,HY=1.4,go=ez(rt/0.2);
  const ln=sl>0?lerp(-0.15,0.95,sl):lerp(lerp(0.1,0.8,ez(rt/0.24)),-0.15,ri),bob=mv?-0.14*Math.cos(2*ph)*go:-0.32*sl,tw=mv?0.13*Math.sin(ph)*go*(1-ri):0;
  S.body.rotation.set(ln,tw,tw*0.4);S.body.position.set(0,HY-HY*Math.cos(ln)+bob,-HY*Math.sin(ln));S.legs.position.y=bob;S.head.rotation.x=-0.5*Math.max(0,ln);
  S.g.updateMatrixWorld(true);const bq=S.body.getWorldQuaternion(_eRq),B=v=>S.body.localToWorld(v),Gw=v=>S.g.localToWorld(v);
  const push=ez(rt/0.12),fold=ez((rt-0.13)/0.15);
  for(const [A,s] of [[S.R,1],[S.L,-1]]){
    const T=new THREE.Vector3(s*1.05,0.8,0.3).lerp(new THREE.Vector3(s*0.7,2.7,1.95),push)   // ห้อย → ยื่นตรงไปหน้า
      .lerp(s>0?new THREE.Vector3(-0.05,3.05,1.0):new THREE.Vector3(0.12,2.8,0.78),fold)   // พับไขว้บังหน้า (ขวาหน้า-สูง ซ้ายหลัง-ต่ำ)
      .lerp(new THREE.Vector3(s*0.5,4.5,0.45),ri);B(T);   // ชูขึ้นเหนือหัว
    if(sl>0)T.lerp(Gw(new THREE.Vector3(s*0.42,0.35,2.2)),sl);   // ทุบลงพื้นข้างหน้า
    eArmIK(A,T,new THREE.Vector3(s,-0.55*(1-ri),-0.35*ri).applyQuaternion(bq).normalize());}
  // ขา: ช่วงยืนเท้าแตะพื้นไถลไปหลัง • ช่วงยกเท้าเหวี่ยงไปหน้าสูง ๆ (ก้าวยาว)
  const gq=S.g.getWorldQuaternion(_eRq2),fw=new THREE.Vector3(0,0,1).applyQuaternion(gq);
  for(const [A,s] of [[S.legs.R,1],[S.legs.L,-1]]){let z,y=0.23,pt=0;
    if(mv){const u=((ph/6.2832+(s<0?0.5:0))%1+1)%1;if(u<0.5)z=0.9*(1-4*u);else{const v=(u-0.5)*2;z=-0.9+1.8*ez(v);y+=0.62*Math.sin(Math.PI*v);pt=0.4*Math.sin(Math.PI*v);}z=lerp(s*0.12,z+0.1,go);}
    else{z=s>0?0.8:-0.6;}
    eArmIK(A,Gw(new THREE.Vector3(s*0.5,y,z)),fw.clone().addScaledVector(new THREE.Vector3(s,0,0).applyQuaternion(gq),0.15));
    A.fist.quaternion.copy(A.fo.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(gq).multiply(new THREE.Quaternion().setFromAxisAngle(_eRx,pt)));}}
function eState(id){let s=EV.st.get(id);if(!s){s={stand:null,giant:null,cgiant:null,drill:null,lift:0,spin:0};EV.st.set(id,s);}return s;}
function eStandOf(s){if(!s.stand)s.stand=makeStand(1,false);return s.stand;}
function eGiantOf(s){if(!s.giant)s.giant=makeStand(1,true);return s.giant;}
// ทรายร่วงจากส่วนล่างที่จาง + เศษหินตอนโผล่
function eSandFall(S,x,y,h,n){if(S.op<0.3)return;for(let i=0;i<n;i++)PARTS.push({x:x+rnd(-14,14)*S.g.scale.x,y:y+rnd(-14,14)*S.g.scale.x,h:h+rnd(0.2,0.9)*S.g.scale.x,vx:rnd(-10,10),vy:rnd(-10,10),vh:rnd(-1.5,-0.3),life:rnd(0.5,0.9),max:0.9,col:Math.random()<0.5?ECOL.sand:ECOL.dust,size:rnd(1.4,2.4),g:3});}
function eAppear(x,y,h,sc){burst(x,y,ECOL.sand,10*sc,90*sc,0.6,2.4,{h:h+1.5*sc,vh:[-1,2],g:3});eChunks(x,y,h+1*sc,Math.round(4*sc),120,4,0.14*sc);}
// จุดเล็งบนพื้น (ของเรา = เป้ากลางจอ • คนอื่น = ข้างหน้า 350)
function eAim(p,rg){const R=rg||350;let a=p.a;
  if(p.id===NET.myId){if(INPUT.gx>=0){const dx=INPUT.gx-p.x,dy=INPUT.gy-p.y,d=Math.hypot(dx,dy)||1,k=rg?Math.min(1,rg/d):1;return {x:p.x+dx*k,y:p.y+dy*k};}if(INPUT.ax||INPUT.ay)a=Math.atan2(INPUT.ay-p.y,INPUT.ax-p.x);}
  return {x:p.x+Math.cos(a)*R,y:p.y+Math.sin(a)*R};}
// ---------- วงเตือนบนพื้น (BA ชาร์จ / จุดปาเสา): วงเข้มก่อน แล้วสีอ่อนค่อย ๆ เติมเต็มวง ----------
function makeWarn(fill=1){const g=new THREE.Group(),dk=new THREE.MeshBasicMaterial({color:'#2a1a0c',transparent:true,opacity:0.45*fill,depthWrite:false}),
  lt=new THREE.MeshBasicMaterial({color:hdr('#ffcf6a',1.2),transparent:true,opacity:0.35*fill,depthWrite:false,blending:THREE.AdditiveBlending}),
  rim=new THREE.MeshBasicMaterial({color:hdr('#ffb04a',1.6),transparent:true,opacity:0.9,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  const d=new THREE.Mesh(new THREE.CircleGeometry(1,48),dk),f=new THREE.Mesh(new THREE.CircleGeometry(1,48),lt),r=new THREE.Mesh(new THREE.RingGeometry(0.95,1,64),rim);
  for(const m of [d,f,r])m.rotation.x=-Math.PI/2;d.position.y=0.03;f.position.y=0.05;r.position.y=0.06;g.add(d,f,r);scene.add(g);g.userData={f,r};return g;}
function eWarnAt(g,x,y,r,k){g.visible=true;g.position.copy(eW(x,y,0));g.scale.setScalar(r*S3);g.userData.f.scale.setScalar(Math.max(0.001,k));g.userData.r.material.opacity=0.6+0.4*Math.sin(performance.now()/90);}
function eStoneDir(yaw,pitch){
  const flat=Math.cos(pitch);
  return new THREE.Vector3(Math.cos(yaw)*flat,Math.sin(pitch),Math.sin(yaw)*flat);
}
function eStonePrep(s,aim){
  if(!aim){if(s.sbSlab){disposeObj(s.sbSlab);s.sbSlab=null;}return;}
  if(!s.sbSlab){s.sbSlab=makeSlab(false);scene.add(s.sbSlab);}
  const [x,y,h,yaw,pitch,k]=aim,sl=s.sbSlab;
  const rise=1-Math.pow(1-Math.min(1,k/.49),3);
  sl.position.copy(eW(x,y,lerp(-1.5,h,rise)));
  sl.lookAt(sl.position.clone().add(eStoneDir(yaw,pitch)));
}
function eFistCharge(s,S,aim,dt){
  if(!aim?.[6]||aim[5]<.24){
    if(s.fistCharge)s.fistCharge.visible=false;
    return;
  }
  if(!s.fistCharge){s.fistCharge=makeEarthFist();scene.add(s.fistCharge);}
  const m=s.fistCharge,dir=eStoneDir(aim[3],aim[4]),k=clamp((aim[5]-.24)/.72,0,1);
  m.visible=true;
  (aim[10]?S.L:S.R).fist.getWorldPosition(m.position);m.position.addScaledVector(dir,.38);
  m.lookAt(m.position.clone().add(dir));
  m.scale.setScalar(lerp(.22,EARTH_FIST_SCALE,k*k*(3-2*k)));
  if(aim[10])m.scale.x*=-1;
  if(Math.random()<dt*12){
    const q=simOf(m.position);
    burst(q.x,q.y,ECOL.dust,1,32,0.30,2.1,{h:q.h-GY(q.x,q.y),g:1,sh:4});
  }
}
function eStonePunch(S,aim,recover,t){
  const [x,y,h,yaw,pitch,k]=aim,dir=eStoneDir(yaw,pitch);
  const w=clamp((k-.13)/.49,0,1),pu=1-Math.pow(1-clamp((k-.65)/.35,0,1),3);
  const contact=eW(x,y,h).addScaledVector(dir,-(SLAB.d/2+.40));
  S.g.scale.setScalar(1);
  S.g.rotation.set(-pitch*.52,Math.PI/2-yaw,0,'YXZ');
  S.g.position.copy(contact).addScaledVector(dir,-1.55);
  S.g.position.y-=2.3;
  standPose(S,{t,punchW:w*w*(3-2*w),punch:pu,rec:recover,pk:1});
  const hand=S.R.fist.getWorldPosition(new THREE.Vector3());
  S.g.position.addScaledVector(contact.sub(hand),pu*(1-.75*recover));
}
const eFistEase=k=>{const v=clamp(k,0,1);return v*v*(3-2*v);};
function eFistMotion(aim){
  const k=aim[5],start=aim[6]?.925:.45;
  return {fold:eFistEase(k/start),punch:eFistEase((k-start)/(1-start))};
}
function eFistPose(S,aim,t){
  const [x,y,h,yaw,pitch,,charged,ox,oy,oh,left]=aim,{fold,punch}=eFistMotion(aim);
  const mirror=left?-1:1,arm=left?S.L:S.R;
  const dir=eStoneDir(yaw,pitch),c=Math.cos(yaw),s=Math.sin(yaw),scale=charged?1.7:1;
  const forward=charged?-31:38,side=(charged?-24:8)*mirror;
  S.g.scale.setScalar(scale);
  S.g.rotation.set(-pitch*.36,Math.PI/2-yaw,0,'YXZ');
  S.g.position.copy(eW(ox+c*forward-s*side,oy+s*forward+c*side,oh));
  const contact=eW(x,y,h).addScaledVector(dir,charged?-.45:-.24);
  S.g.position.y=Math.max(S.g.position.y-.10,contact.y-2.55*scale);
  standPose(S,{t,punchW:fold,punch,pk:charged?1:0,mir:!!left});
  const wind=fold*(1-punch);
  S.body.rotation.y+=((charged?.56:.27)*wind-(charged?.29:.42)*punch)*mirror;
  S.body.rotation.x+=(charged?-.22:-.08)*wind+(charged?.14:.30)*punch;
  S.head.rotation.y-=(.23*wind-.16*punch)*mirror;
  arm.up.rotation.x+=(charged?.76:.27)*wind;
  S.g.position.addScaledVector(dir,(charged?-.48:-.10)*wind+(charged?.32:.44)*punch);
  if(punch>0){
    const hand=arm.fist.getWorldPosition(new THREE.Vector3());
    const target=hand.lerp(contact,punch);
    eArmIK(arm,target,new THREE.Vector3(-s*mirror,-.5,c*mirror));
    const correction=contact.sub(arm.fist.getWorldPosition(new THREE.Vector3()));
    S.g.position.addScaledVector(correction,punch*punch);
  }
}
function eFistPlayerPose(o,aim,weight){
  const {fold,punch}=eFistMotion(aim),left=!!aim[10],R=(left?o.armL:o.armR).rotation,mirror=left?-1:1;
  const loaded=fold*(1-punch),twist=aim[6]?.32:.41;
  const raised=lerp(-.40-.47*fold,-1.53-aim[4]*.46,punch);
  R.x=lerp(R.x,raised,weight);
  R.y=lerp(R.y,lerp(-.40,.025,punch)*mirror,weight);
  R.z=lerp(R.z,lerp(-.33,-.035,punch)*mirror,weight);
  o.b.rotation.y+=lerp(twist,-twist,punch)*fold*weight*mirror;
  o.b.rotation.x+=(.24*punch-.09*loaded)*weight;
  o.b.rotation.z+=(.10*loaded-.075*punch)*mirror*weight;
  o.b.position.y-=(.055*loaded+.035*punch)*weight;
  const guard=(left?o.armR:o.armL).rotation;
  guard.x=lerp(guard.x,-.44-.34*loaded+.28*punch,weight);
  guard.z=lerp(guard.z,.21*mirror,weight);
  o.eFistBend=(.10+.90*fold)*(1-punch)*weight;
  o.eFistLeft=left;
}
function eWrathPillarDir(yaw,pitch=-1.45){return eStoneDir(yaw,pitch);}
function eWrathBoostRock(s,p,A,z0){
  const [age,,,,,,,base]=A[13],phase=A[3],V=E_WRS;
  if(phase===2||phase===1&&age>.50){if(s.wrRock)s.wrRock.visible=false;return;}
  if(!s.wrRock){
    const g=new THREE.Group(),mat=eTMat('wall');
    mat.flatShading=true;
    const geo=new THREE.CylinderGeometry(.80,1.19,5.6,6,3),pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),rough=1+.13*Math.sin(8*x+3*y+6*z);
      pos.setXYZ(i,x*rough,y,z*rough);
    }
    geo.computeVertexNormals();
    const stone=new THREE.Mesh(geo,mat);stone.position.y=-2.82;stone.castShadow=true;g.add(stone);
    for(let i=0;i<4;i++){
      const a=i*1.57+.35,chip=rockMesh(.67,2.0+i*.28,.65,.13,2,mat);
      chip.position.set(Math.cos(a)*.88,-2.35-i*.52,Math.sin(a)*.88);
      chip.rotation.set(Math.sin(a)*.22,a,Math.cos(a)*.22);chip.castShadow=true;g.add(chip);
    }
    scene.add(g);s.wrRock=g;
  }
  const rock=s.wrRock,charge=phase===3?eFistEase(age/V.charge):1,fall=phase===1?eFistEase(age/.50):0;
  const h=phase===3?base-lerp(.84,.13,charge):phase===4?z0-.04:base+V.height-.04-8*fall;
  rock.visible=true;rock.position.copy(eW(p.x,p.y,h));rock.scale.setScalar(lerp(.72,1,charge)*(1-.85*fall));
  rock.rotation.set(.35*fall,.23+.34*fall,-.55*fall);
}
// Wrath v3 (user 2026-11-24): no Stand. From the rock boost on, the wand points at the sky and the pillar forms WRATH_HEAD m
// above the head (rubble gathers in, it grows and rises into place) pointing at the target. Click: slow draw back (pillar
// pulls back + up) → accelerating wand swing → pillar launches from above the head onto the spot → hold → settle.
const WRATH_FORM=0.8;
function eWrathPillar(s,p,A,t,z0){
  const [age,x,y,ox,oy,oh,yaw]=A[13],V=E_WRS,phase=A[3],throwing=phase===2;
  if(!s.pil){s.pil=makePillar();scene.add(s.pil);}const P=s.pil;
  const formT=phase===4?age:phase===1?V.lift+age:throwing?9:0,form=phase===3?0:eFistEase(clamp(formT/WRATH_FORM,0,1));
  const drawT=Math.max(.01,V.wind-WRATH_THROW_SWING_T),draw=throwing?eFistEase(clamp(age/drawT,0,1)):0,sw0=throwing?clamp((age-drawT)/WRATH_THROW_SWING_T,0,1):0,sw=sw0*sw0;
  const drop=throwing?clamp((age-V.wind)/V.drop,0,1):0;
  const bx=throwing?ox:p.x,by=throwing?oy:p.y,bh=throwing?oh:z0;
  const dir=eWrathPillarDir(...earthWrathFlightAngles(x,y,bx,by,bh,yaw));
  P.visible=form>0.01&&drop<1;
  if(!throwing)s.wrReleased=false;
  if(!throwing||!s.wrReleased){
    const pos=eW(bx,by,bh+WRATH_HEAD-1.4*(1-form)),back=3.2*clamp(-dir.y,0,1)+1.8*draw*(1-sw);   // aimed steeply down: sits back along its axis so the tip stays over the head
    pos.addScaledVector(dir,-back);pos.y+=0.9*draw*(1-sw)+0.08*Math.sin(t*2.2);
    P.position.copy(pos);P.lookAt(pos.clone().add(dir));P.scale.setScalar(0.2+0.8*form);
    (s.wrFrom||(s.wrFrom=new THREE.Vector3())).copy(pos);
    if(form>0.01&&form<1){const q=simOf(pos),gh=GY(q.x,q.y);for(let k=0;k<3;k++){const a=Math.random()*6.28,r=50+Math.random()*50,dh=(Math.random()-0.3)*2.5,T=0.3;
      PARTS.push({x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r,h:pos.y-gh+dh,vx:-Math.cos(a)*r/T,vy:-Math.sin(a)*r/T,vh:-dh/T,life:T,max:T,col:k?'#c9a36a':'#e8c07a',size:2.2,g:0});}
      if(Math.random()<0.25)eChunks(q.x+rnd(-40,40),q.y+rnd(-40,40),pos.y-gh-1,1,60,3,0.18);}
  }
  if(drop>0){const planted=eW(x,y,0).addScaledVector(dir,-3.45);
    if(!s.wrReleased){s.wrReleased=true;eAirWave(s.wrFrom.clone().addScaledVector(dir,4.5),dir,2.45,'#ffd6a4',.96,.68);const q=simOf(s.wrFrom);if(nearMe(q.x,q.y,1100))snd('whoosh',{x:q.x,y:q.y,vol:.87});if(p.id===NET.myId)shake(2.0);}
    P.position.copy(s.wrFrom).lerp(planted,drop*drop);P.lookAt(P.position.clone().add(dir));P.scale.setScalar(1);}
  if(phase===1&&p.id===NET.myId||throwing&&drop<1){
    if(!s.wrWarn)s.wrWarn=makeWarn(.56);
    const progress=throwing?clamp(age/(V.wind+V.drop),0,1):0;
    eWarnAt(s.wrWarn,x,y,V.r,phase===1?.065:lerp(.16,.96,progress));
    s.wrWarn.userData.r.material.opacity*=throwing?.55:.30;
  }else if(s.wrWarn)s.wrWarn.visible=false;
  return 0;}
function eWrathPlayerPose(o,A){
  const V=E_WRS,age=A[13][0],phase=A[3],throwing=phase===2;
  const load=phase===3?eFistEase(age/V.charge):1;
  const rise=phase===4?eFistEase(age/V.lift):0;
  const cast=throwing?eFistEase((age-Math.max(.01,V.wind-WRATH_THROW_SWING_T))/WRATH_THROW_SWING_T):0,draw=throwing?eFistEase(age/Math.max(.01,V.wind-WRATH_THROW_SWING_T)):0;
  const weight=load*(throwing?1-eFistEase((age-V.wind-V.drop)/V.settle):1);
  const R=o.armR.rotation,L=o.armL.rotation;
  R.x=lerp(R.x,phase===3?-.68:phase===4?lerp(-.68,-2.45,rise):lerp(-2.45-0.45*draw,-1.2,cast),weight);
  R.z=lerp(R.z,-.30+.14*cast,weight);
  L.x=lerp(L.x,phase===3?-.59:lerp(-.82,-.30,cast),weight);L.z=lerp(L.z,.32,weight);
  o.b.rotation.x+=weight*(phase===3?.27:phase===4?lerp(.27,-.18,rise):lerp(-.09-.14*draw,.28,cast));
  o.b.rotation.y+=weight*lerp(.18,-.24,cast);
  o.b.position.y-=(phase===3?.23:phase===4?lerp(.23,0,rise):.045*cast)*weight;
  if(phase===3){o.legs[0].rotation.x-=.25*weight;o.legs[1].rotation.x+=.34*weight;}
  if(phase===1){o.legs[0].rotation.x=-.18;o.legs[1].rotation.x=.26;o.b.rotation.x=-.12;R.x=-2.6+.04*Math.sin(performance.now()/180);}   // ลอยเล็งอยู่: ไม่เดิน ค้างท่าชูไม้รอเหวี่ยงลงพร้อม Stand (ผู้ใช้ 2026-11-15)
  o.eFistBend=(phase===3?.75:phase===4?lerp(.75,.30,rise):.30*(1-cast))*weight;o.eFistLeft=false;
}
const _eForearmAxis=new THREE.Vector3(1,0,0),_eForearmQ=new THREE.Quaternion();
function earthFistForearm(o){
  if(o.eFistBend==null)return;
  const side=o.eFistLeft?'L':'R',rig=o.eFistRig||(o.eFistRig={});
  if(!rig[side]){
    const bone=o.g.getObjectByName('forearm_'+side);if(!bone)return;
    rig[side]={bone,rest:bone.quaternion.clone()};
  }
  const f=rig[side];
  _eForearmQ.setFromAxisAngle(_eForearmAxis,-1.65*o.eFistBend);
  f.bone.quaternion.copy(f.rest).multiply(_eForearmQ);
}
// ---------- ทุกเฟรม: ผู้เล่นสายดิน (เรียกจาก syncPlayers) ----------
function earthFX(o,p,pz,now,dt){
  o.eFistBend=null;
  if(o.caN==='ekick'){o.vsp=0;o.wsl=1;o.ekickL=1;}else if(o.ekickL){o.wsl=0;o.ekickL=0;}earthRockRing(o,p,now,dt);eReloadFx(o,p,dt);
  {const side=o.caN==='islecast'||o.caN==='rampcast',u=o.caN==='erreload'?o.caT/CANIM.erreload.d:-1,hw=u>=0&&u<ERL_PULL+0.01?1.1:0;   // reload: head turns to look at the open left hand (user 2026-12-02)
    o.erHd=(o.erHd||0)+(hw-(o.erHd||0))*Math.min(1,dt*(hw?8:16));const on=side||o.erHd>0.01;
    if(on||o.isleHd){o.slHead=side?-(o.cpb?o.cpb[2]:0)*0.9:on?o.erHd:0;o.isleHd=on;frostSlideHead(o);}}   // side-on cast: head stays on the target
  const A=p.ea;if(!A){if(EV.st.has(p.id)){const s=EV.st.get(p.id);eStonePrep(s,null);eFistCharge(s,null,null,0);s.sbFollow=null;for(const k of ['stand','giant','cgiant'])if(s[k])standOp(s[k],0);for(const k of ['drill','augW','pil','wrWarn','wrRock'])if(s[k])s[k].visible=false;}return;}
  const s=eState(p.id),S=eStandOf(s),G2=eGiantOf(s),t=now/1000,fx=Math.cos(p.a),fy=Math.sin(p.a),rx=-fy,ry=fx,broken=A[0]>0,z0=(pz||0)-GY(p.x,p.y);   // ความสูงที่วาดจริงเหนือพื้น (snapshot ไม่มี p.z)
  if(!ETEX.slabM&&!EV.sw){EV.sw=1;setTimeout(()=>{const M=eSlabMats();if(typeof gl!=='undefined'&&gl.initTexture)for(const t of [M.face.map,M.face.normalMap,M.face.emissiveMap,M.side.map,M.side.normalMap])gl.initTexture(t);},300);}   // สร้างลายแผ่นหินไว้ก่อน (ไม่กระตุกตอนใช้ท่า)
  if(o.shield)o.shield.visible=false;   // โล่ = Stand ใหญ่ เอามือบังหน้า (ไม่ใช้โล่ฟอง)
  // ----- Stand เล็ก: หมัด / ขี่ตอน Rampage -----
  const stone=!broken&&p.al?A[11]:null,fist=!broken&&p.al?A[12]:null;
  eStonePrep(s,stone);
  if(broken||!p.al)s.sbFollow=null;
  if(s.sbFollow&&(s.sbFollow.t+=dt)>(s.sbFollow.fist?.48:.39))s.sbFollow=null;
  const follow=s.sbFollow,ba=fist||(follow?.fist?follow.aim:null),bigBA=!!ba?.[6];
  const baOp=ba?(fist?eFistEase(ba[5]/(bigBA?.14:.32)):1-eFistEase((follow.t-.12)/.36)):0;
  let op=0,pose={t};
  if(ba&&!bigBA){op=baOp;eFistPose(S,ba,t);pose=null;}
  else if(stone||(follow&&!follow.fist)){
    const aim=stone,rec=aim?0:clamp((follow.t-.055)/.28,0,1);
    op=aim?clamp((aim[5]-.05)/.30,0,1):1-clamp((s.sbFollow.t-.17)/.22,0,1);
    eStonePunch(S,aim||follow.aim,rec,t);pose=null;
  }else if(A[1]||s.rs>=0){   // Rampage: วิ่ง (ท่าใน standRun) • จบ = ชูสองหมัดแล้วทุบพื้น (s.rs เริ่มจาก event eslam)
    const sm=s.rs>=0;let rs=0;if(!sm){s.rT=(s.rT||0)+dt;s.ra=p.a;}else{s.rs+=dt;rs=Math.min(0.55,s.rs);if(s.rs>0.55)s.rs=-1;}   // rs = ค่าก่อนรีเซ็ต (เดิมเฟรมสุดท้ายใช้ -1 → op=1 + ท่ายืน = 'ลุกขึ้น 1 เฟรม')
    const a=s.ra===undefined?p.a:s.ra;
    op=sm?clamp((0.55-rs)/0.2,0,1):1;S.g.position.copy(eW(p.x,p.y,z0));S.g.rotation.y=Math.atan2(Math.cos(a),Math.sin(a));
    pose={t,run:1,rt:s.rT||0,rise:sm?1:clamp(((s.rT||0)-1.0)/0.16,0,1),sl:sm?Math.max(0.001,clamp(rs/0.07,0,1)):0};s.rLP=pose;}
  // Rampage จบแต่ event ทุบยังไม่มา (หรือจบแบบเงียบ) → ค้างท่าเดิมแล้วจางไปเลย ไม่ยืดตัวลุกขึ้นยืน
  else if(s.rLP&&S.op>0.02){op=Math.max(0,S.op-dt*5);pose=s.rLP;pose.t=t;S.g.position.copy(eW(p.x,p.y,z0));if(op<=0.02)s.rLP=null;}
  else{op=Math.max(0,S.op-dt*5);s.rT=0;s.rLP=null;}
  standOp(S,op);if(op>0){if(pose){S.g.scale.setScalar(1);S.g.rotation.x=0;standPose(S,pose);}if(!ba){const q=simOf(S.g.position);eSandFall(S,q.x,q.y,q.h-GY(q.x,q.y)+0.6,1);}}
  // ขี่ Stand ตอน Rampage: ยกตัว + ฝุ่นตลบ + หินกระเด็นหลัง + รอยพื้นแตก + เกราะลม/เส้นลม (eRampWind) + เท้ากระแทกพื้น
  s.lift=lerp(s.lift,A[1]||s.rs>=0&&s.rs<0.3||s.rLP&&S.op>0.5?1.9:0,1-Math.exp(-12*dt));if(s.lift>0.01)o.g.position.y+=s.lift;
  eRampWind(s,S,p,A[1]&&!(s.rs>=0)&&op>0,t,dt,fx,fy,rx,ry);
  if(A[1]&&!(s.rs>=0)){for(let i=0;i<2;i++)burst(p.x-fx*rnd(10,40)+rnd(-20,20),p.y-fy*rnd(10,40)+rnd(-20,20),ECOL.dust,1,60,1.1,5,{h:0.3,vh:[0.5,2],g:-0.2,smoke:true,grow:1.8});
    if(Math.random()<0.5)eChunks(p.x-fx*15,p.y-fy*15,0.2,1,160,5,0.16);
    s.crk=(s.crk||0)-dt;if(s.crk<=0){s.crk=0.07;SHAPES_Q.push({k:'decal',x:p.x+rnd(-8,8),y:p.y+rnd(-8,8),col:'#000000',s1:0.9,life:1.6,op:0.55});}
    const si=Math.floor((s.rT||0)*10.5/Math.PI);if(si!==s.stp){s.stp=si;if(si>0){const sd=si%2?-1:1,X=p.x+fx*20+rx*10*sd,Y=p.y+fy*20+ry*10*sd;   // เท้ากระแทกพื้น (หนัก ๆ แบบ The Thing)
      burst(X,Y,ECOL.dust,6,90,0.6,3.4,{h:0.2,vh:[0.3,1.5],g:-0.2,smoke:true,grow:1.6});ring(X,Y,'#e8d4a8',34,0.25,0.1);eChunks(X,Y,0.2,3,140,4,0.14);SHAPES_Q.push({k:'decal',x:X,y:Y,col:'#000000',s1:0.8,life:1.8,op:0.6});
      if(p.id===NET.myId)shake(2.5);}}}
  if(broken&&Math.random()<0.08)burst(p.x+rnd(-15,15),p.y+rnd(-15,15),ECOL.dust,1,15,0.8,1.6,{h:pz+rnd(0.5,2),g:3});
  // ----- Stand ใหญ่: Wrath > BA ชาร์จ > โล่ -----
  let gop=0;const gp={t},wr=p.al&&A[13];
  if(wr){gop=eWrathPillar(s,p,A,t,z0);eWrathBoostRock(s,p,A,z0);}
  else{
    if(s.pil)s.pil.visible=false;
    if(s.wrWarn)s.wrWarn.visible=false;
    if(s.wrRock)s.wrRock.visible=false;
    if(bigBA){gop=baOp;eFistPose(G2,ba,t);}
    else if(p.sh&&!broken){
      G2.g.scale.setScalar(EGUARD.sc);G2.g.position.copy(eW(p.x-fx*EGUARD.back+rx*EGUARD.side,p.y-fy*EGUARD.back+ry*EGUARD.side,z0+EGUARD.z));G2.g.rotation.y=Math.atan2(fx,fy);gp.guard=1;gp.gLean=EGUARD.lean;gop=Math.min(1,(s.gopL||0)+dt*8);
    }else gop=Math.max(0,(s.gopL||0)-dt*4);
  }
  if(!wr&&!bigBA&&gop>0.02&&(s.gopL||0)<=0.02)eAppear(p.x-fx*20,p.y-fy*20,z0,1.6);
  s.gopL=gop;standOp(G2,gop*(p.id===NET.myId&&!gp.guard?(wr?.8:bigBA?.32:.5):1),gp.guard?0.5:1);if(gop>0&&!bigBA&&!wr){G2.g.rotation.x=0;standPose(G2,gp);if(Math.random()<0.6)eSandFall(G2,p.x-fx*20,p.y-fy*20,z0+1.3,1);
    if(gp.guard){const F=EGUARD.fist,E=EGUARD.elbow;G2.g.updateMatrixWorld(true);eArmIK(G2.R,eW(p.x+fx*F[0]+rx*F[1],p.y+fy*F[0]+ry*F[1],z0+F[2]),new THREE.Vector3(-rx*E[0]+fx*E[1],-E[2],-ry*E[0]+fy*E[1]).normalize());}}
  eFistCharge(s,G2,fist,dt);
  if(wr)eWrathPlayerPose(o,A);
  else if(ba)eFistPlayerPose(o,ba,baOp);
  else if(o.wdT>0){o.wdT-=dt;const k=1-Math.max(0,o.wdT)/0.25;o.armR.rotation.x=lerp(-2.9,-0.4,Math.min(1,k*1.6));o.armR.rotation.z=-0.1;}
  // ----- Terra Auger: สว่านเงินเรียวแหลมลอยเฉียงเหนือไหล่ หันตามเป้า หมุนเร็วขึ้น/ร้อนขึ้นตามระดับ -----
  if(A[2]>0){if(!s.drill){s.drill=makeDrill();scene.add(s.drill);}const tier=A[2]>=4.5?3:A[2]>=2?2:1,am=eAim(p,600),D=s.drill;
    if(p.id===NET.myId){if(!s.augW)s.augW=makeWarn();eWarnAt(s.augW,am.x,am.y,[80,110,150][tier-1],Math.min(1,A[2]/4.5));}
    D.visible=true;D.scale.setScalar(EDR.sc);D.position.copy(eW(p.x+fx*EDR.fw+rx*EDR.side,p.y+fy*EDR.fw+ry*EDR.side,z0+EDR.h));D.lookAt(eW(am.x,am.y,0));s.spin+=dt*(10+tier*16);D.rotateZ(s.spin);drillHeat(D,tier,t);
    // ลมดูดเข้า: เส้นลม/ฝุ่นจากรอบ ๆ หมุนวนเข้าหาตัวสว่าน (แรงขึ้นตามระดับ) • ฝุ่นพื้นใต้ตัวถูกดูดขึ้น
    const q=simOf(D.position);for(let i=0;i<1+tier;i++){const a=rnd(0,6.283),rr=rnd(45,80),dh=rnd(-1.2,1.2),lf=rnd(0.22,0.32),sw=40+40*tier;
      PARTS.push({x:q.x+Math.cos(a)*rr,y:q.y+Math.sin(a)*rr,h:q.h+dh,vx:-Math.cos(a)*rr/lf-Math.sin(a)*sw,vy:-Math.sin(a)*rr/lf+Math.cos(a)*sw,vh:-dh/lf,life:lf,max:lf,col:i%2?'#f2f4f6':'#dcd6ca',size:rnd(1.1,1.8),g:0,drag:0,sh:2});}
    if(Math.random()<0.25*tier){const a=rnd(0,6.283),rr=rnd(20,50),gx=q.x+Math.cos(a)*rr,gy=q.y+Math.sin(a)*rr,gh=GY(gx,gy)+0.1,lf=0.5;PARTS.push({x:gx,y:gy,h:gh,vx:(q.x-gx)/lf,vy:(q.y-gy)/lf,vh:(q.h-gh)/lf,life:lf,max:lf,col:ECOL.dust,size:rnd(2.5,4),g:0,smoke:true,grow:-0.5});}
    if(tier>=2&&Math.random()<0.4)burst(q.x,q.y,tier===3?'#ff5a1a':'#ffa040',1,30,0.35,1.6,{h:q.h,g:-1});
    if(s.lastTier&&tier>s.lastTier){burst(q.x,q.y,tier===3?'#ff6a2a':'#ffb04a',16,140,0.5,2.4,{h:q.h,g:0});FX.flashLight(q.x,q.y,q.h,tier===3?'#ff6a2a':'#ffb04a',3,8,0.25);if(p.id===NET.myId)snd('buff',{x:p.x,y:p.y,vol:0.6});}s.lastTier=tier;
    // ท่าตอนชาร์จ: ขาไปหลัง แขนชี้ไปทางเป้า • ระดับสูงสุด = ชูไม้
    if(o.legs){o.legs[1].rotation.x=0.6;o.legs[0].rotation.x=-0.25;}
    if(!(o.wdT>0)){const tr=Math.sin(now/24)*0.025*(1+tier);o.armR.rotation.x=(tier===3?-2.9:-1.5)+tr;o.armR.rotation.z=-0.05+tr;o.armL.rotation.x=-1.0-0.2*tier+tr;o.armL.rotation.z=0.5;o.b.rotation.y+=Math.sin(now/280)*0.06;o.b.position.y-=0.04*tier;}   // ชาร์จ Auger: แขนสั่นแรงขึ้นตามระดับ ตัวโยก
    if(Math.random()<0.4)burst(p.x+rnd(-25,25),p.y+rnd(-25,25),ECOL.dust,1,40,0.6,2,{h:z0+0.1,vh:[0.5,1.5],g:-0.5,smoke:true});}
  else if(s.drill){s.drill.visible=false;s.lastTier=0;}
  if(!(A[2]>0)&&s.augW)s.augW.visible=false;
  eSurfView(o,p,A,s,z0,dt,now);
}
// ---------- สว่าน (ref: designs/earth_ref/drill_ref.png): หินแหลมเรียวเป็นตัวหลัก (เด่นสุด) + เส้นเกลียวลมบาง ๆ รอบ ๆ เป็นเอฟเฟกต์ • ร้อนที่ตัวหิน (เหลือง → แดงตามระดับ) • ปลายชี้ +z ----------
// ภาพสะท้อนปลอมของเหล็ก (equirect): ฟ้าสว่างบน ขอบฟ้าขาวจ้า พื้นเข้ม + แถบไฟสว่าง → เหล็กดูเงาวาวแม้ฉากไม่มี envMap
function eSteelEnv(){if(ETEX.env)return ETEX.env;const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);
  g.addColorStop(0,'#c8d6e6');g.addColorStop(0.42,'#f4f8fc');g.addColorStop(0.5,'#ffffff');g.addColorStop(0.56,'#6c727a');g.addColorStop(1,'#2a2e33');x.fillStyle=g;x.fillRect(0,0,256,128);
  x.fillStyle='#ffffff';for(const [px,w] of [[30,14],[110,6],[170,20],[220,8]]){x.globalAlpha=0.9;x.fillRect(px,18,w,34);}
  const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;t.userData.keep=true;ETEX.env=t;return t;}
// ความร้อน (emissiveMap): ปลายเหลืองขาว → ส้ม → แดง → ค่อย ๆ เฟดหายเกือบถึงกลาง-ค่อนท้าย (uv.y = 1 ที่ปลายกรวย = บนสุดของภาพ)
function eHeatTex(){if(ETEX.heat)return ETEX.heat;const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#fff3c8');g.addColorStop(0.07,'#ffd060');g.addColorStop(0.18,'#ff8a26');g.addColorStop(0.32,'#f0400e');g.addColorStop(0.46,'#a81a04');g.addColorStop(0.6,'#4a0a02');g.addColorStop(0.72,'#140200');g.addColorStop(0.8,'#000000');g.addColorStop(1,'#000000');
  x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.userData.keep=true;ETEX.heat=t;return t;}
// กรวยมีร่องเกลียว 3 ร่อง (บิดตามความยาว) ท้ายตัดเรียบ • uv.y = 0 ท้าย → 1 ปลาย (ใช้กับความร้อน) • ปลายชี้ +y (หมุนทีหลัง)
// ตำแหน่ง/ขนาดสว่านตอนชาร์จ (ผู้ใช้ 2026-10-21: เล็กลง เรียวขึ้น ลอยข้างตัวห่างออกมา เห็นทรงชัด) • side = ไปทางขวา (px) • fw = ไปหน้า (px) • h = สูงจากพื้น (ม.)
const EDR={side:46,fw:4,h:2.8,sc:1};
function eDrillGeo(){if(EV.drGeo)return EV.drGeo;const R=0.19,L=2.5,NS=40,NR=48,pos=[],uv=[],idx=[];
  for(let j=0;j<=NS;j++){const t=j/NS;for(let i=0;i<=NR;i++){const th=i/NR*Math.PI*2,fl=1-0.16*Math.pow(0.5+0.5*Math.cos(3*(th-t*Math.PI*2.2)),3),r=R*(1-t)*fl;pos.push(Math.cos(th)*r,t*L-L/2,Math.sin(th)*r);uv.push(i/NR,t);}}
  for(let j=0;j<NS;j++)for(let i=0;i<NR;i++){const a=j*(NR+1)+i,b=a+NR+1;idx.push(a,a+1,b,b,a+1,b+1);}
  const c0=pos.length/3;pos.push(0,-L/2,0);uv.push(0.5,0);for(let i=0;i<NR;i++)idx.push(c0,i+1,i);   // ฝาท้ายเรียบ
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.userData.keep=true;EV.drGeo=g;return g;}
// สว่าน (ผู้ใช้ 2026-10-21): กรวยเหล็กเงา ร่องเกลียว ท้ายตัดเรียบ • ความร้อนเฟดจากปลายถึงกลาง-ค่อนท้าย • เส้นเกลียวลมบาง ๆ รอบ ๆ • ปลายชี้ +z
function makeDrill(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#c6ccd3',metalness:0.92,roughness:0.2,envMap:eSteelEnv(),envMapIntensity:0.95,emissive:'#ffffff',emissiveMap:eHeatTex(),emissiveIntensity:0});
  const sp=new THREE.Mesh(eDrillGeo(),m);sp.rotation.x=Math.PI/2;sp.position.z=0.35;sp.castShadow=true;g.add(sp);
  const wm=new THREE.MeshBasicMaterial({color:hdr('#f4efe4',1.1),transparent:true,opacity:0.28,blending:THREE.AdditiveBlending,depthWrite:false});
  for(const ph of [0,Math.PI]){const pts=[];for(let i=0;i<=40;i++){const k=i/40,a=ph+k*Math.PI*2*2.5,r=0.27*(1-k)+0.04;pts.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,k*2.5-0.9));}
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,0.012,3,false),wm));}
  g.userData={m,wm};return g;}
// ระดับ 1 = เหล็กเย็น • 2 = ปลายร้อนส้ม • 3 = ร้อนจัด — ไล่เฉดจาก eHeatTex เสมอ
function drillHeat(d,tier,t){const U=d.userData;
  U.m.emissiveIntensity=tier<=1?0:tier===2?0.85+0.1*Math.sin(t*20):1.9+0.25*Math.sin(t*25);U.wm.opacity=tier<=1?0.2:tier===2?0.28:0.35;}
// ---------- เสายักษ์ (ref: designs/earth_ref/pillar_ref.png): เสาเหลี่ยมยาว ปลายหนึ่งแหลม อีกปลายมีก้อนหินเกาะ • น้ำตาลเข้ม เหลือง-ดำ • ปลายแหลมชี้ +z ----------
function ePillarVeins(){
  if(ETEX.pillarVeins)return ETEX.pillarVeins;
  const base=eTex('pillar'),col=document.createElement('canvas'),relief=document.createElement('canvas');
  col.width=relief.width=256;col.height=relief.height=256;
  const c=col.getContext('2d'),r=relief.getContext('2d');
  c.drawImage(base.image,0,0,256,256);r.fillStyle='#555';r.fillRect(0,0,256,256);
  for(let face=0;face<4;face++){
    const x=face*64+25;
    for(const [ctx,color,width,dx] of [[c,'#4c2e17',8,0],[c,'#aa7633',4,0],[c,'#d8ab62',1,-1],[r,'#999',8,0],[r,'#ccc',3,0]]){
      ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
      ctx.moveTo(x+dx-7,24+face*5);ctx.lineTo(x+dx+3,72);ctx.lineTo(x+dx-4,106);
      ctx.lineTo(x+dx+6,151);ctx.lineTo(x+dx+3,211+face*4);ctx.stroke();
    }
  }
  const map=new THREE.CanvasTexture(col),bumpMap=new THREE.CanvasTexture(relief);
  map.colorSpace=THREE.SRGBColorSpace;map.userData.keep=bumpMap.userData.keep=true;
  return ETEX.pillarVeins={map,bumpMap};
}
function makePillar(){const g=new THREE.Group(),m=eTMat('pillar');m.userData.keep=false;
  const veins=ePillarVeins(),shaft=m.clone();shaft.map=veins.map;shaft.bumpMap=veins.bumpMap;shaft.bumpScale=.095;
  const col=new THREE.Mesh(new THREE.CylinderGeometry(0.85,0.95,7,4,1),shaft);col.rotation.x=Math.PI/2;col.rotation.y=Math.PI/4;col.castShadow=true;g.add(col);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(0.85,2.2,4),m);tip.rotation.x=Math.PI/2;tip.rotation.y=Math.PI/4;tip.position.z=4.6;g.add(tip);
  for(let i=0;i<8;i++){const r=new THREE.Mesh(rockGeo(rnd(0.7,1.3),rnd(0.6,1.1),rnd(0.7,1.3),0.15),eTMat('pillar','#8a7458'));r.position.set(rnd(-0.9,0.9),rnd(-0.9,0.9),-3.6+rnd(-0.6,0.5));r.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));r.castShadow=true;g.add(r);}
  return g;}
// ---------- กระสุนหิน ----------
let _eFistM;
function earthFistMat(){
  if(!_eFistM){_eFistM=eTMat('fist');_eFistM.userData.keep=true;}
  return _eFistM;
}
function makeEarthFist(left=false,cracked=false){
  const m=new THREE.Group(),mat=earthFistMat();
  const piece=(w,h,d,x,y,z)=>{
    const r=rockMesh(w,h,d,.07,2,mat);r.position.set(x,y,z);r.castShadow=true;m.add(r);
  };
  if(cracked){
    for(const x of [-.28,.28])for(const y of [-.205,.205])piece(.55,.40,.96,x,y,-.10);
  }else piece(1.12,.82,.96,0,0,-.10);
  for(let i=0;i<4;i++)piece(.27,.42,.56,(i-1.5)*.32,.16,.47-Math.abs(i-1.5)*.065);
  const thumb=left?.61:-.61;
  if(cracked){
    piece(.38,.22,.50,thumb,-.03,.16);
    piece(.38,.22,.50,thumb,-.25,.16);
  }else piece(.38,.45,.50,thumb,-.14,.16);
  return m;
}
function eFistCrumble(x,y,h,yaw,pitch,left){
  const g=makeEarthFist(left,true),mat=earthFistMat().clone();
  mat.userData.keep=false;mat.transparent=true;mat.depthWrite=false;
  g.position.copy(eW(x,y,h));g.scale.setScalar(EARTH_FIST_SCALE);
  g.lookAt(g.position.clone().add(eStoneDir(yaw,pitch)));scene.add(g);
  const down=new THREE.Vector3(0,-1,0).applyQuaternion(g.quaternion.clone().invert()).divideScalar(EARTH_FIST_SCALE);
  const floor=GY(x,y)+groundH(x,y)+.12;
  const chunks=g.children.map(m=>{
    m.material=mat;m.castShadow=false;
    return {m,at:m.position.clone(),size:m.scale.clone(),drop:Math.max(0,g.localToWorld(m.position.clone()).y-floor),
      drift:new THREE.Vector3(m.position.x*3.3+rnd(-.75,.75),m.position.y*1.7+rnd(.35,1.3),rnd(1.1,2.9)),
      spin:new THREE.Vector3(rnd(-4,4),rnd(-4,4),rnd(-4,4))};
  });
  eAnim({g,life:.74,fn({t}){
    const fade=1-eFistEase((t-.24)/.50),spread=t+.075*(1-Math.exp(-19*t));
    mat.opacity=fade;
    for(const C of chunks){
      C.m.position.copy(C.at).addScaledVector(C.drift,spread).addScaledVector(down,Math.min(9*t*t,C.drop+.20*t));
      C.m.rotation.set(C.spin.x*t,C.spin.y*t,C.spin.z*t);
      C.m.scale.copy(C.size).multiplyScalar(.25+.75*fade);
    }
  }});
}
// Earth rock in flight (BA / right click / Barrage): fat gold-white tail (trail strips in js/35-sync) + dust stream, glints and pebbles shed behind, rock tumbles
function earthRockFly(o,j,x,y,H){const sp=Math.hypot(j.vx,j.vy)||1,br=j.br,nx=-j.vx/sp,ny=-j.vy/sp;
  if(o.fileModel){o.fileModel.rotation.x+=0.35;o.fileModel.rotation.z+=0.21;}
  o.halo.scale.setScalar(PDEF.erock.r*S3*(br?9:7.5));
  for(let i=0;i<(br?3:2);i++){const t=i/(br?3:2),px=x+nx*sp*0.012*(i+Math.random()),py=y+ny*sp*0.012*(i+Math.random());
    PARTS.push({x:px,y:py,h:H-0.05+rnd(-0.12,0.12),vx:nx*60+rnd(-35,35),vy:ny*60+rnd(-35,35),vh:rnd(-0.2,0.8),life:rnd(0.35,0.6),max:0.6,col:i?ECOL.dust:'#d9c3a0',size:rnd(2.6,4.2)*(br?1.25:1),g:-0.2,drag:2.6,smoke:true,grow:1.4});}
  PARTS.push({x,y,h:H,vx:nx*40,vy:ny*40,vh:0,life:0.12,max:0.12,col:'#fff0c8',size:br?3:2.2,g:0});
  if(Math.random()<(br?0.7:0.5))PARTS.push({x:x+nx*sp*0.01,y:y+ny*sp*0.01,h:H+rnd(-0.1,0.1),vx:nx*90+rnd(-70,70),vy:ny*90+rnd(-70,70),vh:rnd(0,2.2),life:rnd(0.3,0.5),max:0.5,col:'#7a6446',size:rnd(0.9,1.5),g:9,drag:1,sh:3,rot:rnd(0,6.28),vr:rnd(-9,9)});}
function earthProjMesh(o,t,left=false){let m;
  if(t==='eslab'){m=makeSlab(true);}
  else if(t==='ekr'){m=eIsleMesh(7,1);m.scale.setScalar(1);}   // kick rock (user 2026-11-24): small smooth isle-shaped rock, no points
  else if(t==='efist'||t==='efistc'){
    m=makeEarthFist(left);m.scale.setScalar(t==='efistc'?EARTH_FIST_SCALE:.86);
  }
  else if(t==='efistshard'){m=new THREE.Mesh(_eChunkG,earthFistMat());m.scale.setScalar(.23);}
  else if(t==='esrock'){eSurfBoard({});m=new THREE.Mesh(eSurfRockGeo(),ETEX.surfM);m.castShadow=true;m.rotation.set(0.25,0,0);o.esRock=m;}   // Rock Surf kicked forward: the same board rock, nose first
  else{m=new THREE.Mesh(new THREE.DodecahedronGeometry(0.3,0),eTMat('wall'));}
  o.g.add(m);o.fileModel=m;o.halo.material=glowMat(ECOL.dust,0.4);}
// แผ่นหินเหลี่ยม Stonebreaker (cr = มีรอยร้าวเรืองจากหมัด)
// SLAB = ขนาดแผ่น (กว้าง สูง หนา) — แบนใหญ่ • ชนจริงใช้รัศมีบน host (PDEF.eslab.r) ไม่ได้ขึ้นกับ mesh
const SLAB={w:5.2,h:2.7,d:0.58};   // ความหนา: 0.42 → 0.3 (บางไป) → 0.36 → ผู้ใช้ขอหนาขึ้นอีก = 0.58
function makeSlab(cr){const m=new THREE.Group(),M=eSlabMats(),g=eSlabGeo(),G=g.groups,g2=g.clone();g.clearGroups();g2.clearGroups();   // 2 mesh (หน้า/ขอบ) แทน material array — โค้ดลบ projectile อ่าน material.userData ตรง ๆ
  g.setDrawRange(G[4].start,G[4].count+G[5].count);g2.setDrawRange(0,G[4].start);for(const [q,mt] of [[g,M.face],[g2,M.side]]){const b=new THREE.Mesh(q,mt);b.castShadow=b.receiveShadow=true;m.add(b);}
  if(cr)slabCracks(m);
  return m;}
// ทรงแผ่น: กล่องแบ่งถี่ใกล้ขอบ → ลบมุมขอบ (บิ่นลึกบางจุด) + หน้านูนกลางนิด ๆ + ผิวขรุขระ • uv คิดจากตำแหน่งจริง (ลายไม่ยืด) ขอบข้างใช้ uv หน่วยโลก (ลายซ้ำ)
function eSlabGeo(){const {w,h,d}=SLAB,g=new THREE.BoxGeometry(w,h,d,12,7,4),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,m=new Map(),hw=w/2,hh=h/2,hd=d/2,f=t=>Math.sin(t*Math.PI/2);
  for(let i=0;i<P.count;i++){const X=P.getX(i)/hw,Y=P.getY(i)/hh,Z=P.getZ(i)/hd,key=[X,Y,Z].map(v=>v.toFixed(3)).join();let o=m.get(key);
    if(!o){const ex=Math.abs(X)>0.999,ey=Math.abs(Y)>0.999,ez=Math.abs(Z)>0.999;let x=f(X)*hw,y=f(Y)*hh,z=f(Z)*hd;
      if(ex+ey+ez>=2){const b=rnd(0.035,0.065)*(Math.random()<0.2?1.3:1);if(ex)x-=Math.sign(X)*b;if(ey)y-=Math.sign(Y)*b;if(ez)z-=Math.sign(Z)*b*0.85;}   // ลบมุม/บิ่น
      if(ez)z+=Math.sign(Z)*(0.05*(1-X*X)*(1-Y*Y)+rnd(-0.012,0.012));   // หน้านูน + ขรุขระ
      if(ex)x+=rnd(-0.03,0.03);if(ey)y+=rnd(-0.03,0.03);   // ขอบไม่ตรงเป๊ะ
      o=[x,y,z];m.set(key,o);}
    P.setXYZ(i,o[0],o[1],o[2]);const nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i);
    if(nz)U.setXY(i,0.5+nz*o[0]/w,0.5+o[1]/h);else if(nx)U.setXY(i,-nx*o[2]/1.4,o[1]/1.4);else U.setXY(i,o[0]/1.4,-ny*o[2]/1.4);}
  g.computeVertexNormals();return g;}
// ลายแผ่นหิน (หินแกรนิต ไม่ใช่ไม้) สี 2048×1024 • นูน/เรือง 1024×512 — noise เป็นด่าง ๆ (fbm บิดโดเมน ไม่มีแนวนอน) + ผลึกเหลี่ยม (worley) + เม็ดแร่อ่อน/เข้ม + ร่องสึกเข้ม + รอยร้าวหักมุม (บางเส้นมีแร่ทองเรือง) + รอยบิ่น → normalMap จากความสูง
function eSlabMats(){if(ETEX.slabM)return ETEX.slabM;
  const W=2048,H=1024,w=1024,h=512,cv=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c;},ss=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t);};
  const hs=(i,j)=>{let n=(Math.imul(i,374761393)+Math.imul(j,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
  const md=(i,P)=>P?((i%P)+P)%P:i,vn=(x,y,P)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),i0=md(i,P),i1=md(i+1,P),j0=md(j,P),j1=md(j+1,P),a=hs(i0,j0),b=hs(i1,j0),c=hs(i0,j1),e=hs(i1,j1);return a+(b-a)*u+(c-a)*v+(a-b-c+e)*u*v;};
  const fbm=(x,y,o,P)=>{let s=0,a=0.5,n=0;for(let k=0;k<o;k++){s+=a*vn(x,y,P);n+=a;a*=0.5;x*=2;y*=2;if(P)P*=2;}return s/n;};   // P = คาบ (ลายต่อกันไร้รอยต่อ)
  let F1=0,F2=0,CI=0;const wor=(x,y,P)=>{const i=Math.floor(x),j=Math.floor(y);F1=F2=9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const ci=md(i+a,P),cj=md(j+b,P),dx=i+a+hs(ci,cj+17)-x,dy=j+b+hs(ci+31,cj)-y,d=dx*dx+dy*dy;if(d<F1){F2=F1;F1=d;CI=hs(ci+7,cj+3);}else if(d<F2)F2=d;}F1=Math.sqrt(F1);F2=Math.sqrt(F2);};   // ผลึก/เหลี่ยม
  const D=[[34,31,29],[70,64,58],[108,100,90],[146,136,120],[188,178,160],[214,206,190]];   // เทาอมน้ำตาล (เย็นกว่า ECOL.stone)
  // สีหิน 1 จุด → [r,g,b,สูง] • nx,ny = พิกัด noise (สเกลเท่ากันสองแกน = ไม่ยืดเป็นเส้น) • P = คาบ (ขอบข้าง)
  const lowF=(nx,ny,P,o)=>{const qx=fbm(nx*0.5,ny*0.5,3,P*0.5),qy=fbm(nx*0.5+5.2,ny*0.5+1.3,3,P*0.5),wx=nx+qx*2.4,wy=ny+qy*2.4;   // ส่วนความถี่ต่ำ (บิดโดเมน/ด่างใหญ่/ร่อง/โทนอุ่น) — หน้าแผ่นคิดทุก 4 px แล้วเกลี่ย (เร็วขึ้น)
    o[0]=qx;o[1]=qy;o[2]=fbm(wx*0.75,wy*0.75,5,P*0.75);o[3]=1-Math.abs(2*fbm(wx*1.25+11,wy*1.25,4,P*1.25)-1);o[4]=fbm(nx*0.25+40,ny*0.25,2,P*0.25);return o;};
  const L0=new Float32Array(5);
  const px1=(nx,ny,P,Lq)=>{const Q=Lq||lowF(nx,ny,P,L0),qx=Q[0],qy=Q[1],lo=Q[2],rg=Q[3],tw0=Q[4],mi=fbm(nx*3+qy*2,ny*3+qx*2,3,P*3),cr=ss(0.84,0.97,rg)*ss(0.35,0.6,lo+0.15*mi);   // cr = ร่องสึก
    wor(nx*5,ny*5,P*5);const fa=CI,fe=ss(0.0,0.09,F2-F1);wor(nx*16+3,ny*16,P*16);const gi=CI,ge=F2-F1;   // fa=หน้าเหลี่ยมใหญ่ gi=เม็ดแร่
    let t=0.1+0.62*lo+0.22*(mi-0.5)+0.1*(fa-0.5)+0.08*(gi-0.5)-0.32*cr-0.06*(1-fe);t=clamp(t,0,0.999);const k=t*5,ki=Math.floor(k),kf=k-ki,A=D[ki],B=D[ki+1];
    let r=A[0]+(B[0]-A[0])*kf,g=A[1]+(B[1]-A[1])*kf,b=A[2]+(B[2]-A[2])*kf;const tw=ss(0.45,0.75,tw0)*0.9;r*=1+0.1*tw;b*=1-0.14*tw;   // ด่างอุ่นจาง ๆ
    if(gi>0.93&&ge>0.04){r*=0.42;g*=0.42;b*=0.44;}else if(gi<0.07&&ge>0.04){r=r*0.45+118;g=g*0.45+112;b=b*0.45+100;}else if(gi<0.11){r=r*0.6+60;g=g*0.6+50;b=b*0.6+38;}   // แร่ดำ / แร่ขาว / เฟลด์สปาร์
    return [r,g,b,0.42*lo+0.18*mi+0.22*fa+0.08*gi+0.12*fe-0.5*cr+0.04];};
  // ฐาน a×b ทีละพิกเซล (สเกล sc px/หน่วย noise • P คาบ • eg = ขอบเข้ม) → canvas สี + canvas ความสูง • ส่วนความถี่ต่ำคิดทุก 4 px แล้วเกลี่ย
  const base=(a,b,sc,P,sd,eg)=>{const cb=cv(a,b),ib=cb.getContext('2d').createImageData(a,b),ch=cv(a,b),ih=ch.getContext('2d').createImageData(a,b),gw=a/4+1,LG=new Float32Array(gw*(b/4+1)*5),Lt=new Float32Array(5);
    for(let j=0;j<=b/4;j++)for(let i=0;i<gw;i++)LG.set(lowF(i*4/sc+sd,j*4/sc,P,L0),(j*gw+i)*5);
    for(let py=0;py<b;py++)for(let px=0;px<a;px++){const i=px>>2,j=py>>2,fx=(px&3)/4,fy=(py&3)/4,g0=(j*gw+i)*5,g1=g0+gw*5;for(let k=0;k<5;k++){const t0=LG[g0+k]+(LG[g0+5+k]-LG[g0+k])*fx,t1=LG[g1+k]+(LG[g1+5+k]-LG[g1+k])*fx;Lt[k]=t0+(t1-t0)*fy;}
      const o=px1(px/sc+sd,py/sc,P,Lt),q=(py*a+px)*4;let dk=0.88;if(eg){const ed=Math.min(1,Math.min(px,a-1-px,py,b-1-py)/b/0.05);dk=0.62+0.38*ed*ed*(3-2*ed);}   // ขอบเข้ม
      ib.data[q]=o[0]*dk;ib.data[q+1]=o[1]*dk;ib.data[q+2]=o[2]*dk;ih.data[q]=ih.data[q+1]=ih.data[q+2]=clamp(o[3]*230,0,255);ib.data[q+3]=ih.data[q+3]=255;}
    cb.getContext('2d').putImageData(ib,0,0);ch.getContext('2d').putImageData(ih,0,0);return [cb,ch];};
  // 1) ฐานหน้าแผ่น 1024×512 → ขยายเป็น 2048×1024
  const [cb,cbm]=base(w,h,h/4,0,rnd(0,500),1),cc=cv(W,H),x=cc.getContext('2d'),xh=cbm.getContext('2d'),ce=cv(w,h),xe=ce.getContext('2d');
  x.drawImage(cb,0,0,W,H);xe.fillStyle='#000';xe.fillRect(0,0,w,h);
  // 2) เม็ดแร่เล็ก (สามเหลี่ยม อ่อน/เข้ม — วาดรวมทีละชุดสีเดียวกัน = เร็ว) + หลุม
  const tri=(c,X,Y,s)=>{c.beginPath();c.moveTo(X+rnd(-s,s),Y+rnd(-s,s));c.lineTo(X+rnd(-s,s),Y+rnd(-s,s));c.lineTo(X+rnd(-s,s),Y+rnd(-s,s));c.fill();};
  const spk=(c,n,a,b,s0,s1,cols)=>{for(let k=0;k<40;k++){c.globalAlpha=rnd(0.25,0.7);c.fillStyle=cols[k%cols.length];c.beginPath();for(let i=0;i<n/40;i++){const X=rnd(2,a-2),Y=rnd(2,b-2),s=rnd(s0,s1);c.moveTo(X+rnd(-s,s),Y+rnd(-s,s));c.lineTo(X+rnd(-s,s),Y+rnd(-s,s));c.lineTo(X+rnd(-s,s),Y+rnd(-s,s));c.closePath();}c.fill();}};
  spk(x,34000,W,H,0.8,2.6,['#1a1714','#d8d0c0','#1a1714','#d8d0c0','#9c8e7c','#1a1714','#d8d0c0','#c9b08c']);
  for(let i=0;i<620;i++){const u=rnd(0,1),v=rnd(0,1),r=rnd(1.5,4.5);x.globalAlpha=rnd(0.4,0.65);x.fillStyle='#17130f';tri(x,u*W,v*H,r);
    x.globalAlpha=0.22;x.fillStyle='#e4dccb';tri(x,u*W+r*0.6,v*H+r*0.8,r*0.6);xh.globalAlpha=0.7;xh.fillStyle='#000';xh.beginPath();xh.arc(u*w,v*h,r/2,0,6.283);xh.fill();}
  // 3) รอยบิ่น (เน้นใกล้ขอบ): เนื้อหินใหม่สีอ่อน + ขอบเงาเข้ม • ในแผนที่นูน = บุ๋ม
  for(let i=0;i<85;i++){const nr=Math.random()<0.6,s=Math.floor(rnd(0,4));let u=rnd(0.03,0.97),v=rnd(0.05,0.95);if(nr){if(s===0)u=rnd(0.005,0.05);else if(s===1)u=rnd(0.95,0.995);else if(s===2)v=rnd(0.01,0.08);else v=rnd(0.92,0.99);}
    const r=rnd(0.008,nr?0.032:0.02),n=Math.floor(rnd(4,7)),pt=[];for(let k=0;k<n;k++){const a=k/n*6.283+rnd(-0.4,0.4),rr=r*rnd(0.45,1.3);pt.push([u+Math.cos(a)*rr*0.52,v+Math.sin(a)*rr]);}
    const poly=(c,sx,sy)=>{c.beginPath();pt.forEach((p,k)=>k?c.lineTo(p[0]*sx,p[1]*sy):c.moveTo(p[0]*sx,p[1]*sy));c.closePath();};
    x.globalAlpha=rnd(0.45,0.75);x.fillStyle=Math.random()<0.5?'#b9b0a0':'#8e8474';poly(x,W,H);x.fill();x.globalAlpha=0.75;x.strokeStyle='#1c1814';x.lineWidth=2.5;x.stroke();
    xh.globalAlpha=0.6;xh.fillStyle='#1a1a1a';poly(xh,w,h);xh.fill();}
  // 4) รอยร้าวหักมุม (ร่องสึกกว้างเข้มจาง + ร่องคม + ขอบรับแสง) • ~40% มีแร่ทองเรืองในร่อง
  const crack=(u,v,a,L,wd,dp,gl)=>{const pt=[[u,v]];let cu=u,cv2=v;const n=Math.floor(rnd(4,8));for(let k=0;k<n;k++){a+=Math.random()<0.3?rnd(-1.1,1.1):rnd(-0.35,0.35);const sl=L/n*rnd(0.6,1.4);cu+=Math.cos(a)*sl*0.52;cv2+=Math.sin(a)*sl;pt.push([cu,cv2]);
      if(dp<2&&Math.random()<0.28)crack(cu,cv2,a+rnd(0.7,1.4)*(Math.random()<0.5?-1:1),L*rnd(0.25,0.5),wd*0.6,dp+1,gl);}
    const ln=(c,sx,sy,ox,oy)=>{c.beginPath();pt.forEach((p,k)=>k?c.lineTo(p[0]*sx+ox,p[1]*sy+oy):c.moveTo(p[0]*sx+ox,p[1]*sy+oy));c.stroke();};
    x.lineJoin=xh.lineJoin=xe.lineJoin='miter';x.globalAlpha=0.28;x.strokeStyle='#211c17';x.lineWidth=wd*W*4;ln(x,W,H,0,0);xh.globalAlpha=0.3;xh.strokeStyle='#000';xh.lineWidth=wd*w*4;ln(xh,w,h,0,0);   // ร่องสึก
    x.globalAlpha=0.35;x.strokeStyle='#e2dacb';x.lineWidth=wd*W*0.5;ln(x,W,H,1.5,2);
    x.globalAlpha=0.92;x.strokeStyle='#120f0c';x.lineWidth=wd*W;ln(x,W,H,0,0);xh.globalAlpha=0.95;xh.strokeStyle='#000';xh.lineWidth=wd*w*1.5;ln(xh,w,h,0,0);
    if(gl){x.globalAlpha=0.55;x.strokeStyle='#ffc45a';x.lineWidth=wd*W*0.35;ln(x,W,H,0,0);xe.globalAlpha=0.9;xe.shadowColor=ECOL.glow;xe.shadowBlur=9;xe.strokeStyle=ECOL.glow;xe.lineWidth=Math.max(1,wd*w*0.5);ln(xe,w,h,0,0);xe.shadowBlur=0;}};
  for(let i=0;i<18;i++)crack(rnd(0,1),rnd(0,1),rnd(0,6.283),rnd(0.12,0.4),rnd(0.0015,0.0032),0,Math.random()<0.4);
  // สายแร่ทองบาง ๆ (คดเคี้ยว ทิศสุ่ม — ไม่ขนานกัน)
  for(let i=0;i<4;i++){let u=rnd(0.1,0.9),v=rnd(0.1,0.9),a=rnd(0,6.283);const n=rnd(8,16);x.beginPath();xe.beginPath();x.moveTo(u*W,v*H);xe.moveTo(u*w,v*h);for(let k=0;k<n;k++){a+=rnd(-0.7,0.7);u+=Math.cos(a)*0.02;v+=Math.sin(a)*0.038;x.lineTo(u*W,v*H);xe.lineTo(u*w,v*h);}
    x.globalAlpha=0.25;x.strokeStyle='#ffd27a';x.lineWidth=rnd(1.5,3);x.stroke();xe.globalAlpha=0.5;xe.strokeStyle=ECOL.glow;xe.lineWidth=1;xe.stroke();}
  // ขอบเข้ม (ทั้ง 4 ด้าน)
  x.globalAlpha=1;for(const [x0,y0,x1,y1] of [[0,0,90,0],[W,0,W-90,0],[0,0,0,90],[0,H,0,H-90]]){const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(18,15,12,0.7)');g.addColorStop(1,'rgba(18,15,12,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}
  // 5) normal map จากความสูง (Sobel, ขอบวนรอบ) — แรงขึ้น = ผิวขรุขระเป็นเหลี่ยม
  const nmap=(cHt,a,b,s)=>{const hd=cHt.getContext('2d').getImageData(0,0,a,b).data,cn=cv(a,b),xn=cn.getContext('2d'),inm=xn.createImageData(a,b),gH=(i,j)=>hd[(md(j,b)*a+md(i,a))*4]/255;
    for(let py=0;py<b;py++)for(let px=0;px<a;px++){const dx=(gH(px+1,py-1)+2*gH(px+1,py)+gH(px+1,py+1))-(gH(px-1,py-1)+2*gH(px-1,py)+gH(px-1,py+1)),dy=(gH(px-1,py+1)+2*gH(px,py+1)+gH(px+1,py+1))-(gH(px-1,py-1)+2*gH(px,py-1)+gH(px+1,py-1));
      const nx=-dx*s,ny=dy*s,l=Math.hypot(nx,ny,1),q=(py*a+px)*4;inm.data[q]=(nx/l*0.5+0.5)*255;inm.data[q+1]=(ny/l*0.5+0.5)*255;inm.data[q+2]=(1/l*0.5+0.5)*255;inm.data[q+3]=255;}
    xn.putImageData(inm,0,0);return cn;};
  const cn=nmap(cbm,w,h,3.2);
  // ขอบข้าง: หินเดียวกัน (noise มีคาบ → ซ้ำทุก 1.4 หน่วยไร้รอยต่อ) + เม็ดแร่
  const S=256,[cs,csh]=base(S,S,S/4,4,0,0);spk(cs.getContext('2d'),1600,S,S,0.6,1.6,['#1a1714','#d0c8b8']);
  const mk=(c,srgb)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=typeof gl!=='undefined'&&gl.capabilities?Math.min(8,gl.capabilities.getMaxAnisotropy()):1;t.userData.keep=true;return t;};
  const ts=mk(cs,1),tn=mk(nmap(csh,S,S,2.6));for(const t of [ts,tn])t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const face=new THREE.MeshStandardMaterial({map:mk(cc,1),normalMap:mk(cn),normalScale:new THREE.Vector2(1.7,1.7),emissive:ECOL.glow,emissiveMap:mk(ce,1),emissiveIntensity:1.4,roughness:0.92,metalness:0,flatShading:true});
  const side=new THREE.MeshStandardMaterial({map:ts,normalMap:tn,normalScale:new THREE.Vector2(1.5,1.5),roughness:0.95,metalness:0,flatShading:true});
  face.userData.keep=side.userData.keep=true;ETEX.slabM={face,side};return ETEX.slabM;}
// รอยร้าวเรืองแตกออกจากกลางแผ่น (จุดที่หมัดโดน)
function slabCracks(m){const cm=new THREE.MeshBasicMaterial({color:hdr(ECOL.glow,1.8)});
  for(let i=0;i<7;i++){const a=i/7*6.283+0.3,L=i%2?1.1:1.6,c=new THREE.Mesh(new THREE.BoxGeometry(L,0.07,SLAB.d+0.16),cm);c.position.set(Math.cos(a)*L*0.5,Math.sin(a)*L*0.5,0);c.rotation.z=a;m.add(c);}
  const o=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.5,SLAB.d+0.2),cm);o.rotation.z=0.8;m.add(o);}
// ---------- สิ่งก่อสร้าง + ฝุ่น (เรียกจาก render loop) ----------
function earthClear(){if(!EV)return;   // clearDyn ถูกเรียกตอนโหลด (ก่อนไฟล์นี้) — var จึงยังเป็น undefined
  for(const o of EV.es.values())disposeObj(o.g);EV.es.clear();
  for(const s of EV.st.values()){for(const k of ['stand','giant','cgiant'])if(s[k])disposeObj(s[k].g);for(const k of ['drill','augW','pil','sbSlab','fistCharge','wrWarn','wrRock'])if(s[k])disposeObj(s[k]);}EV.st.clear();
  for(const c of EV.crush)if(c.G)disposeObj(c.G.g);EV.crush.length=0;
  for(const a of EV.anims)if(a.g)disposeObj(a.g);EV.anims.length=0;earthFog(false);}
// ชิ้นนิ่งในกำแพง/เนิน (หิน+กรวย ~40 ชิ้นต่อกำแพง) รวมเป็น mesh เดียวต่อ (วัสดุ, รับเงา) — ภาพเท่าเดิม แต่ draw call (+เงา) จาก ~40 เหลือ ~4 (OPTIMIZE §R)
// ใช้ได้เพราะกำแพงขยับ/ยืดทั้งกลุ่ม (g.position, g.scale.y) ไม่เคยขยับชิ้นลูก
// รวมเฉพาะลูกที่เป็น Mesh ธรรมดา (ข้าม Group และชิ้นใน skip) ต่างจาก eMergeKids ที่ยอมแพ้ทั้งกลุ่มถ้าเจอลูกที่รวมไม่ได้
function eMergePartial(g,skip){const by=new Map();
  for(const c of g.children){if(!c.isMesh||c.children.length||Array.isArray(c.material)||(skip&&skip.has(c))||!c.visible||!c.geometry.index)continue;const k=c.material.uuid+'|'+c.receiveShadow+'|'+c.castShadow;let e=by.get(k);if(!e)by.set(k,e={m:c.material,rs:c.receiveShadow,cs:c.castShadow,L:[]});e.L.push(c);}
  for(const e of by.values()){if(e.L.length<2)continue;const gs=e.L.map(c=>{c.updateMatrix();const q=c.geometry.clone();for(const n of Object.keys(q.attributes))if(!['position','normal','uv'].includes(n))q.deleteAttribute(n);return q.applyMatrix4(c.matrix);});
    const mg=mergeGeometries(gs,false);gs.forEach(q=>q.dispose());if(!mg)continue;for(const c of e.L){g.remove(c);c.geometry.dispose();}
    const M=new THREE.Mesh(mg,e.m);M.castShadow=e.cs;M.receiveShadow=e.rs;g.add(M);}}
function eMergeKids(g){const by=new Map();
  for(const c of g.children){if(!c.isMesh||c.children.length||Array.isArray(c.material))return;const gm=c.geometry;if(!gm.index||gm.morphAttributes.position)return;
    const k=c.material.uuid+'|'+c.receiveShadow+'|'+c.castShadow;let e=by.get(k);if(!e)by.set(k,e={m:c.material,rs:c.receiveShadow,cs:c.castShadow,L:[]});e.L.push(c);}
  for(const e of by.values()){if(e.L.length<2)continue;
    const gs=e.L.map(c=>{c.updateMatrix();const q=c.geometry.clone();for(const n of Object.keys(q.attributes))if(!['position','normal','uv'].includes(n))q.deleteAttribute(n);return q.applyMatrix4(c.matrix);});
    const mg=mergeGeometries(gs,false);gs.forEach(q=>q.dispose());if(!mg)continue;
    for(const c of e.L){g.remove(c);if(!c.geometry.userData.keep)c.geometry.dispose();}
    const M=new THREE.Mesh(mg,e.m);M.castShadow=e.cs;M.receiveShadow=e.rs;g.add(M);}}
function eMakeSO(w){const k=w[1],x1=w[2],y1=w[3],x2=w[4],y2=w[5],r=w[6],g=new THREE.Group();let mat,mats=null,h=1;
  if(k===0){const L=Math.hypot(x2-x1,y2-y1)*S3,W=r*2*S3;h=6;mat=eTMat('cliff');const m2=eTMat('cliff','#d2c2a8'),dk=eTMat('cliff','#8c7c6a');mats=[mat,m2,dk];
    const n=Math.max(4,Math.round(L/1.7)),cw=L/n;
    for(let i=0;i<n;i++){const z=-L/2+cw*(i+0.5),hh=h*(i===0||i===n-1?rnd(0.7,0.85):rnd(0.86,1.1)),b=rockMesh(W*rnd(0.95,1.2),hh,cw*1.3,0.07,3,i%3===1?m2:mat);
      b.position.set(rnd(-0.12,0.12),hh/2-0.15,z);b.rotation.set(rnd(-0.05,0.05),rnd(-0.12,0.12),rnd(-0.06,0.06));b.castShadow=b.receiveShadow=true;g.add(b);
      const t=coneMesh(rnd(0.45,0.75),rnd(0.9,2),i%2?mat:m2);t.position.set(rnd(-0.2,0.2),hh-0.15,z+rnd(-0.3,0.3));t.rotation.set(rnd(-0.25,0.25),rnd(0,3),rnd(-0.25,0.25));t.castShadow=true;g.add(t);}
    for(let i=0;i<n*2;i++){const sd=i%2?1:-1,c=rockMesh(rnd(0.6,1.25),rnd(0.5,1.05),rnd(0.6,1.25),0.18,2,dk);c.position.set(sd*(W/2+rnd(0.05,0.5)),rnd(0.1,0.35),-L/2+rnd(0,L));c.rotation.y=rnd(0,3);c.castShadow=true;g.add(c);}
    g.rotation.y=eYaw(x1,y1,x2,y2);}
  else if(k===1){   // เสาอัลติ: ปักเอียงตามทิศที่ตก (ทิศเก็บใน x1,y1 → x2,y2)
    mat=null;const P=makePillar(),d=eWrathPillarDir(...(w[10]||[Math.atan2(y2-y1,x2-x1)]));
    P.position.copy(d.clone().multiplyScalar(-3.45));P.lookAt(P.position.clone().add(d));g.add(P);P.traverse(q=>{if(q.isMesh)q.castShadow=true;});h=7;}
  else if(k===2){   // เนินดิน Terra Auger: โดมดินเตี้ย ๆ เดินข้ามได้ (สูง = รัศมี × 0.032 ตรงกับ groundH) + ก้อนหินเล็กรอบ ๆ
    mat=eTMat('wall','#9a8262');const R=r*S3;h=r*0.032;const d=new THREE.Mesh(new THREE.SphereGeometry(R,18,6,0,Math.PI*2,0,Math.PI/2),mat);d.scale.y=h/R;d.castShadow=d.receiveShadow=true;g.add(d);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2+rnd(-0.3,0.3),rr=R*rnd(0.55,0.85),s=R*rnd(0.13,0.2),b=rockMesh(s*1.4,s,s*1.3,0.2,2,mat);b.position.set(Math.cos(a)*rr,h*(1-(rr/R)**2)*0.9,Math.sin(a)*rr);b.rotation.y=rnd(0,3);b.castShadow=true;g.add(b);}}
  else if(k===5){g.add(eIsleMesh(w[10]|0));h=0;mat=null;}
  else if(k===4){const m=eRampMesh(w[10]|0,false);g.add(m);g.userData.vein=m.userData.vein;h=RAMPART.v.hgt;mat=null;g.rotation.y=eYaw(x1,y1,x2,y2);}
  else{mat=new THREE.MeshBasicMaterial({color:hdr('#ffd86b',1.2),transparent:true,opacity:0.18,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});const L=Math.hypot(x2-x1,y2-y1)*S3;h=12;const b=new THREE.Mesh(new THREE.PlaneGeometry(L,h),mat);b.position.y=h/2;b.rotation.y=Math.PI/2;g.add(b);g.rotation.y=eYaw(x1,y1,x2,y2);}
  if(k===0||k===2)eMergeKids(g);const vein=g.userData.vein;
  g.position.copy(eW(k===1?x1:(x1+x2)/2,k===1?y1:(y1+y2)/2,k===4||k===1?(w[11]||0)/100:0));scene.add(g);return {g,mat,mats:mats||(mat?[mat]:[]),k,h,born:performance.now(),x:k===1?x1:(x1+x2)/2,y:k===1?y1:(y1+y2)/2,hp:w[7],x1,y1,x2,y2,base:g.position.clone(),vein};}
// ===== Rampart wall (user 2026-11-23 v2): fused rounded boulders, uneven tops of similar height, gold energy seams =====
const ERAMP={vein:new THREE.Color(hdr('#ffc94a',1.6)),mat:null,mat2:null,veinM:null,holoM:null,geo:new Map()};
function eRng(seed){let a=(seed>>>0)||1;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// one chunky stone pillar (user 2026-11-24 v3: bulky, blocky, not rounded): chamfered box, wider base, slanted flat top,
// jittered faces (flat shaded), darker dirt at the bottom + faint strata bands (vertex colour)
// wall palette (user 2026-12-04: more colour theory): each pillar gets its own stone hue, lit warm on top, cool shadow at the base
let _eBlkCol=null;const _eBc=new THREE.Color(),_eBlkCool=new THREE.Color('#4f4a5a'),_eBlkWarm=new THREE.Color('#f3d9a6'),ERAMP_PAL=['#c98d55','#a0685a','#8e8a86','#d6b27a','#7a6656'].map(c=>new THREE.Color(c));
function eBlock(R,w,h,d,px,py,pz,ry,lean,bot,tint){
  const g=new THREE.BoxGeometry(1,1,1,2,4,2),P=g.attributes.position,C=new Float32Array(P.count*3),v=new THREE.Vector3(),c=new THREE.Vector3();
  const tx=(R()-0.5)*0.5,tz=(R()-0.5)*0.35,o1=R()*10,taper=0.86+R()*0.08;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);
    c.copy(v).normalize().multiplyScalar(0.62);v.lerp(c,0.2);   // chamfer the corners
    const k=v.y+0.5;v.x*=lerp(1.12,taper,k);v.z*=lerp(1.08,taper+0.04,k);   // wide footing, slightly narrower top
    if(v.y>0.3)v.y+=(v.x*tx+v.z*tz);   // slanted flat top
    v.x+=Math.sin(v.y*7+o1)*0.025+Math.sin(v.z*9+o1)*0.02;v.z+=Math.sin(v.y*6+o1*1.3)*0.02;
    P.setXYZ(i,v.x,v.y,v.z);
    const foot=bot?0.68+0.32*Math.min(1,k*1.8):0.9+0.1*k,side=1-0.16*Math.pow(Math.min(1,Math.abs(v.z)*2.1),3),top=v.y>0.3?1.05:1,tn=tint||1,t=foot*side*top*tn;
    if(_eBlkCol){const kk=bot?k:0.5+k*0.5;_eBc.copy(_eBlkCol).lerp(_eBlkCool,0.75*Math.pow(1-Math.min(1,kk*1.4),2)).lerp(_eBlkWarm,0.5*Math.pow(kk,2)+(v.y>0.3?0.15:0));_eBc.multiplyScalar(side*tn*(bot?0.82+0.18*Math.min(1,k*2):1));C[i*3]=_eBc.r;C[i*3+1]=_eBc.g;C[i*3+2]=_eBc.b;}
    else{C[i*3]=t;C[i*3+1]=t*0.96;C[i*3+2]=t*0.9;}}
  g.deleteAttribute('normal');g.setAttribute('color',new THREE.BufferAttribute(C,3));
  g.scale(w,h,d);g.translate(0,h/2,0);g.rotateZ(lean);g.rotateY(ry);g.translate(px,py,pz);g.computeVertexNormals();return g;}
// whole wall from a seed (host sends the seed, so the hologram and the real wall are the exact same shape)
// local z = along the wall, local x = thickness. 7 heavy pillars of near-equal height, overlapping, a few nudged
// forward/back and leaning, broken chunks piled at the base, gold Stand-energy seams in the gaps
function eRampGeo(seed){if(ERAMP.geo.has(seed))return ERAMP.geo.get(seed);
  const R=eRng(seed),L=RAMPART.v.len*S3,H=RAMPART.v.hgt,T=RAMPART.v.r*S3*2.2,n=9,rock=[],rock2=[],vein=[],cw=L/n,tops=[];
  for(let i=0;i<n;i++){const z=-L/2+cw*(i+0.5)+(R()-0.5)*cw*0.15,edge=i===0||i===n-1,h=H*(edge?0.8+R()*0.08:0.92+R()*0.14),
      w=T*(0.9+R()*0.25),d=cw*(1.12+R()*0.15),x=(R()-0.5)*T*0.25;
    const tn=0.92+R()*0.14;_eBlkCol=ERAMP_PAL[Math.floor(R()*ERAMP_PAL.length)];(i%2?rock2:rock).push(eBlock(R,w,h,d,x,-0.35,z,(R()-0.5)*0.22,(R()-0.5)*0.1,true,tn));tops.push(h);
    for(let k=0;k<3;k++){const sd=R()<0.5?1:-1,cs=0.35+R()*0.35,cy=h*(0.25+R()*0.55);rock.push(eBlock(R,cs*0.7,cs*1.1,cs*1.2,x+sd*(w*0.5),cy-0.35,z+(R()-0.5)*d*0.6,R()*3,(R()-0.5)*0.5,false,tn*0.97));}   // chips on the faces
    if(R()<0.45){const cw2=w*(0.55+R()*0.2),ch=h*(0.22+R()*0.12);rock2.push(eBlock(R,cw2,ch,d*0.6,x+(R()-0.5)*0.3,h-0.35-ch*0.25,z+(R()-0.5)*cw*0.3,R()*3,(R()-0.5)*0.25,false,tn));}   // broken cap stone
    for(let k=0;k<2;k++){const sd=k?1:-1,rs=0.5+R()*0.55;rock2.push(eBlock(R,rs*1.3,rs*0.9,rs*1.4,sd*(w*0.55+rs*0.45),-0.2,z+(R()-0.5)*cw,R()*3,(R()-0.5)*0.4,true,0.9));}}   // rubble at the foot
  for(let i=1;i<n;i++){const zj=-L/2+cw*i,hj=Math.min(tops[i-1],tops[i])*0.72;for(const sd of [-1,1]){const pts=[];
    for(let k=0;k<=6;k++){const u=k/6;pts.push(new THREE.Vector3(sd*T*0.4,-0.3+u*(hj+0.3),zj+(R()-0.5)*0.25));}
    vein.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.045,5,false));}}
  _eBlkCol=null;
  const out={rock:mergeGeometries(rock,false),rock2:mergeGeometries(rock2,false),vein:mergeGeometries(vein,false),all:null};
  out.all=mergeGeometries([out.rock.clone(),out.rock2.clone()].map(g=>{g.deleteAttribute('color');g.deleteAttribute('uv');return g;}),false);
  rock.concat(rock2,vein).forEach(g=>g.dispose());ERAMP.geo.set(seed,out);
  if(ERAMP.geo.size>12){const k=ERAMP.geo.keys().next().value;const o=ERAMP.geo.get(k);ERAMP.geo.delete(k);for(const q of Object.values(o))q&&q.dispose();}
  return out;}
function eRampMats(){if(ERAMP.mat)return;
  ERAMP.mat=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:0.95,metalness:0,flatShading:true});ERAMP.mat.userData.keep=true;
  ERAMP.mat2=new THREE.MeshStandardMaterial({color:'#f4efe8',vertexColors:true,roughness:0.95,metalness:0,flatShading:true});ERAMP.mat2.userData.keep=true;
  ERAMP.veinM=new THREE.MeshBasicMaterial({color:ERAMP.vein.clone()});ERAMP.veinM.userData.keep=true;
  const gh=m=>{const g=m.clone();g.transparent=true;g.opacity=0.42;g.depthWrite=false;if(g.emissive){g.emissive=new THREE.Color('#ffcf70');g.emissiveIntensity=0.32;}g.userData.keep=true;return g;};
  ERAMP.gMat=gh(ERAMP.mat);ERAMP.gMat2=gh(ERAMP.mat2);ERAMP.gVein=new THREE.MeshBasicMaterial({color:ERAMP.vein.clone(),transparent:true,opacity:0.6,depthWrite:false});ERAMP.gVein.userData.keep=true;
  ERAMP.holoM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:{value:0},a:{value:1},c:{value:new THREE.Color(hdr('#ffd27a',1.2))}},
    // overlay on the ghost: rim + slow scanlines only (kept faint so the real rock shapes read)
    vertexShader:'varying vec3 vN,vV,vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.0);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform float t,a;uniform vec3 c;varying vec3 vN,vV,vW;void main(){float f=1.0-abs(dot(vN,vV));float rim=pow(f,2.2);float scan=0.55+0.45*smoothstep(0.35,0.5,fract(vW.y*3.2-t*1.4));'+
      'float fl=0.88+0.12*sin(t*37.0)*sin(t*13.0);gl_FragColor=vec4(c*(0.04+0.5*rim)*scan*fl*a,1.0);}'});ERAMP.holoM.userData.keep=true;}
function eRampMesh(seed,holo){eRampMats();const G=eRampGeo(seed),g=new THREE.Group();
  if(holo){const a=new THREE.Mesh(G.rock,ERAMP.gMat),b=new THREE.Mesh(G.rock2,ERAMP.gMat2),c=new THREE.Mesh(G.vein,ERAMP.gVein),f=new THREE.Mesh(G.all,ERAMP.holoM);a.renderOrder=b.renderOrder=c.renderOrder=5;f.renderOrder=6;g.add(a,b,c,f);}   // exact model, ghosted
  else{const a=new THREE.Mesh(G.rock,ERAMP.mat),b=new THREE.Mesh(G.rock2,ERAMP.mat2),vm=ERAMP.veinM.clone(),c=new THREE.Mesh(G.vein,vm);a.castShadow=a.receiveShadow=b.castShadow=b.receiveShadow=true;g.add(a,b,c);g.userData.vein=vm;}
  return g;}
function eRampHolo(seed){const g=eRampMesh(seed,true);const warm=eRampMesh(seed,false);warm.scale.setScalar(1e-4);g.add(warm);g.visible=false;scene.add(g);return g;}   // tiny real copy = rock shaders compile while aiming, so the wall never pops in a frame late
function eRampPlace(g,x,y,a){g.position.copy(eW(x,y,0));g.rotation.y=-a;}   // same yaw as eYaw() of the real wall segment
// Stand heave: grabs the ground, arms shake up to the shoulders for ~1 s, then yanks up hard and fades quickly
function eRampTick(v,dt,now){
  const me=(v.P||[]).find(q=>q.id===NET.myId),ra=me&&me.ra;   // own aim preview: hologram identical to the real wall
  if(ra){if(!EV.rholo||EV.rholo.seed!==ra[3]){if(EV.rholo)scene.remove(EV.rholo.g);EV.rholo={seed:ra[3],g:eRampHolo(ra[3])};}
    const g=EV.rholo.g;g.visible=true;eRampPlace(g,ra[0],ra[1],ra[2]);g.position.y+=(ra[4]||0)/100;ERAMP.holoM.uniforms.t.value=now/1000;}
  else if(EV.rholo){scene.remove(EV.rholo.g);EV.rholo=null;}
  for(let i=EV.rcall.length-1;i>=0;i--){const R=EV.rcall[i];R.t+=dt;const c=Math.cos(R.a),sn=Math.sin(R.a),T=RAMPART.v.lift;
    if(R.holo){R.holo.visible=!R.up;eRampPlace(R.holo,R.x,R.y,R.a);ERAMP.holoM.uniforms.t.value=now/1000;}
    if(!R.up&&R.t>T+0.6){R.up=true;R.tu=R.t;}   // safety if the rise event was missed
    const strain=R.up?0:clamp((R.t-0.28)/(T-0.28),0,1);   // no Stand (user 2026-11-24): the ground rumbles along the line, then the wall rises on its own
    {const co=PM3.get(R.id);if(co&&!R.cx){R.cx=simOf(co.g.position);R.ca=Math.atan2(R.y-R.cx.y,R.x-R.cx.x);}}
    if(R.cx){const px=R.cx.x+Math.cos(R.ca)*28,py=R.cy0??(R.cy0=R.cx.y+Math.sin(R.ca)*28);
      if(!R.slam&&R.t>=0.28){R.slam=1;dfCracks(px,py,0.06,45,'#bfa57a',0.9);eChunks(px,py,0.2,5,140,6,0.16);burst(px,py,ECOL.dust,10,160,0.35,2.6,{h:0.2,vh:[1,3],g:6});ring(px,py,'#ffd27a',40,0.25,0.15);if(R.id===NET.myId)shake(0.25);}
      if(R.slam&&!R.up){const u=clamp((R.t-0.3)/(T-0.33),0,1),e=u*u*u,L=Math.hypot(R.x-px,R.y-py),hx=px+(R.x-px)*e,hy=py+(R.y-py)*e;   // ease-in: starts slow, rips to the wall
        for(let k=0;k<3;k++){const q=Math.max(0,e-k*0.02);PARTS.push({x:px+(R.x-px)*q+rnd(-4,4),y:py+(R.y-py)*q+rnd(-4,4),h:0.12,vx:0,vy:0,vh:0.6,life:0.35,max:0.35,col:k?'#ffc94a':'#fff2c0',size:3.2-k*0.6,g:0});}
        if((R.crk=(R.crk||0)+dt)>0.03&&L>1){R.crk=0;dfCracks(hx,hy,0.06,22,'#bfa57a',0.6);}}}
    if(!R.up){if(Math.random()<0.25+0.5*strain){const q=rnd(-1,1)*175;burst(R.x-sn*q,R.y+c*q,ECOL.dust,2,70,0.5,2.2,{h:0.1,vh:[0.5,2],g:5});}
      if(Math.random()<0.15*strain)eChunks(R.x-sn*rnd(-175,175),R.y+c*rnd(-175,175),0.1,1,90,4,0.12);if(R.t>0.2&&Math.random()<0.2)shake(0.06+0.1*strain);}
    if(R.up&&R.t-R.tu>0.2){if(R.holo)scene.remove(R.holo);EV.rcall.splice(i,1);}}}
// ===== Terra Isle (user 2026-11-24, ref: floating island chunk): earthy top split into soft colour zones, same hue
// but darker jagged rock underneath (shadow side), a few boulders on top. Seeded so every client builds the same isle.
// Terra Isle cast (user 2026-11-24): pull the wand back low (wind-up) → thrust it at the spot, accelerating (crack at 0.15 s)
// → hold pointed, left palm pressing low, tremble while the ground rumbles → scoop both hands up with overshoot as the
// isle comes out (0.5 s) → settle. Knees bend on the hold, straighten on the lift (joint keys j).
CANIM.islecast={d:0.9,st:0,tr:[0.12,0.2],tm:[0.2,0.5],k:[[0.11,-0.5,-0.3,0.5,0.08,-0.6,0.5,0,-0.06,'s'],[0.17,-0.25,-1.18,0.8,0.12,-0.7,0.6,0,-0.1,'i'],[0.5,-0.2,-1.15,0.8,0.14,-0.65,0.65,0,-0.12,'s'],[0.6,-2.5,-0.1,0.25,-0.08,-2.4,0.35,0,0.03,'o'],[1,-2.0,-0.1,0.05,-0.03,-1.9,0.3,0,0,'s']],
  j:[[0.11,0.5,0.4,1.0,-0.35,0.18,0.14,-0.14],[0.17,0.75,0.6,0.5,-0.55,0.1,0.22,-0.22],[0.5,0.85,0.7,0.55,-0.6,0.08,0.22,-0.22],[0.6,0.2,0.15,0.4,-0.25,0.15,0.14,-0.14],[1,0.12,0.1,0.45,-0.2,0.12,0.12,-0.12]]};
SKANIM.terraisle='islecast';
// Earth BA throw (user 2026-11-24): quick wand flick toward the aim — tiny wind-up, accelerating snap, short follow-through
CANIM.erockthrow={d:0.42,st:0,tr:[0.25,0.6],k:[[0.16,-2.5,-0.3,0.45,-0.06,-1.25,0.3,0.05,-0.03,'s'],[0.3,-1.5,-0.05,-0.35,0.2,-0.45,0.55,-0.06,-0.08,'i'],[0.55,-0.95,0.1,-0.45,0.15,-0.35,0.5,-0.05,-0.06,'o'],[1,-0.55,-0.35,0.05,0.02,-0.45,0.35,0,-0.02,'s']],
  j:[[0.16,0.45,0.4,0.9,-0.15,0.1,0.2,-0.2],[0.3,0.35,0.5,0.6,0.2,-0.5,0.22,-0.22],[0.55,0.3,0.45,0.5,0.2,-0.4,0.2,-0.2],[1,0.15,0.12,0.5,-0.05,0.05,0.12,-0.12]]};   // v2 (user 2026-12-07): overhand throw — rock pulled into the raised hand (0.12 s), whip + body twist on the release, follow-through, settle
SKANIM.erockthrow='erockthrow';
// Earth right click (user 2026-12-08): 3 rocks ONE BY ONE, alternating overhand throws (right, left, right) matching host EROCK.fan (lead 0.2 s, gap 0.17 s).
// Each throw = cock the arm overhead with the shoulders turned away + knees bent → whip across (twist flips to the other side, 'o' overshoot, front foot steps) → next throw cocks while this one releases.
// The twist swings side to side through all throws; after the last one: follow-through overshoot, then settle. [R.x,R.z,twist,lean,L.x,L.z,tilt,dip] + legs [kneeR,kneeL,elbowL,thighR,thighL,spR,spL]
(function(){const cR=[-2.5,-0.3,0.45,-0.06,-0.45,0.55,0.05,-0.03],rR=[-1.0,-0.1,-0.35,0.12,-0.45,0.55,-0.06,-0.08],cL=[-0.45,-0.35,-0.45,-0.06,-2.5,0.3,-0.05,-0.03],rL=[-0.45,-0.35,0.35,0.12,-1.0,0.1,0.06,-0.08],
    jcR=[0.45,0.4,0.9,-0.15,0.1,0.2,-0.2],jrR=[0.35,0.5,0.6,0.2,-0.5,0.22,-0.22],jcL=[0.4,0.45,0.5,-0.1,0.15,0.2,-0.2],jrL=[0.5,0.35,0.4,-0.5,0.2,0.22,-0.22],jRest=[0.15,0.12,0.5,-0.05,0.05,0.12,-0.12];
  for(const [F,nm] of [[EROCK.fan,'erfan'],[EROCK.bfan,'erfanB']])for(let n=1;n<=F.n;n++){const T=i=>F.lead+i*F.gap,d=T(n-1)+0.5,k=[],j=[],add=(t,P,J,e)=>{k.push([t/d,...P,e]);j.push([t/d,...J]);};   // erfanB = Stone Barrage buff volley (EROCK.bfan)
    for(let i=0;i<n;i++){const L=i%2;add(i?T(i-1)+0.075:0.1,L?cL:cR,L?jcL:jcR,'s');add(T(i),L?rL:rR,L?jrL:jrR,'o');}
    const L=(n-1)%2,ft=L?[-0.45,-0.35,0.5,0.18,-0.75,0.0,0.08,-0.11]:[-0.75,0.0,-0.5,0.18,-0.45,0.55,-0.08,-0.11];
    add(T(n-1)+0.12,ft,L?jrL:jrR,'o');add(d,[-0.55,-0.35,0.05,0.02,-0.45,0.35,0,-0.02],jRest,'s');
    CANIM[nm+n]={d,st:0,tr:[0.1/d,(T(n-1)+0.1)/d],k,j};SKANIM[nm+n]=nm+n;}})();
// Earth right click (user 2026-12-02): the free (left) hand pushes forward — 3 different pushes, used in turn. Each: cock the
// arm back with the elbow bent and the left shoulder turned away → accelerating push, arm straightens, left shoulder leads →
// short hold → settle. Legs: staggered stance, left foot lunges forward on the push (user: not both knees dipping
// into the middle together). Keys are pre-divided by AMP_S (×1.4 arm, ×1.6 twist); nc = no counter-arm/spring so the free arm lands exactly. 0 = straight palm thrust at chest height • 1 = rising push up-forward from a crouch • 2 = wide side sweep
CANIM.erpush0={nc:1,d:0.55,st:0,tr:null,k:[[0.2,-0.45,-0.3,0.19,0,-0.64,0.49,0,-0.03,'s'],[0.42,-0.45,-0.3,-0.13,0.08,-1.21,0.09,0,-0.06,'i'],[0.7,-0.45,-0.3,-0.12,0.07,-1.18,0.1,0,-0.05,'s'],[1,-0.4,-0.25,0,0.02,-0.4,0.25,0,0,'s']],
  j:[[0.2,0.4,0.3,1.4,-0.3,0.15,0.2,-0.2],[0.42,0.45,0.45,0.08,0.25,-0.5,0.22,-0.22],[0.7,0.42,0.42,0.12,0.22,-0.46,0.22,-0.22],[1,0.15,0.12,0.5,-0.05,0.05,0.12,-0.12]]};
CANIM.erpush1={nc:1,d:0.55,st:0,tr:null,k:[[0.2,-0.4,-0.3,0.15,0.08,-0.36,0.69,0,-0.08,'s'],[0.42,-0.4,-0.3,-0.1,-0.08,-1.67,0.16,0,0.02,'i'],[0.7,-0.4,-0.3,-0.09,-0.06,-1.6,0.17,0,0.01,'s'],[1,-0.4,-0.25,0,0,-0.4,0.25,0,0,'s']],
  j:[[0.2,0.6,0.5,1.25,-0.35,0.2,0.2,-0.2],[0.42,0.3,0.35,0.1,0.2,-0.45,0.22,-0.22],[0.7,0.3,0.35,0.14,0.18,-0.42,0.22,-0.22],[1,0.15,0.12,0.5,-0.05,0.05,0.12,-0.12]]};
CANIM.erpush2={nc:1,d:0.6,st:0,tr:null,k:[[0.2,-0.4,-0.3,0.25,0.02,-1.03,1.1,0.05,-0.04,'s'],[0.42,-0.45,-0.3,-0.22,0.08,-1.1,-0.3,-0.05,-0.08,'i'],[0.7,-0.45,-0.3,-0.2,0.07,-1.07,-0.27,-0.04,-0.07,'s'],[1,-0.4,-0.25,0,0.02,-0.4,0.25,0,0,'s']],
  j:[[0.2,0.4,0.3,0.45,-0.3,0.15,0.2,-0.2],[0.42,0.5,0.5,0.15,0.25,-0.5,0.24,-0.24],[0.7,0.47,0.47,0.18,0.22,-0.46,0.24,-0.24],[1,0.15,0.12,0.5,-0.05,0.05,0.12,-0.12]]};
SKANIM.erpush0='erpush0';SKANIM.erpush1='erpush1';SKANIM.erpush2='erpush2';
// Earth reload (user 2026-12-02): ring empty → the free hand opens out to the side and pulls up slowly with a strained
// tremble (rocks rise from the ground into the ring) → when full (1.5 s = u 0.75) it snaps shut into a fist in front of the
// chest (elbow bent hard so the fist stays in front, not inside the body) → hold → settle. Knees bend while pulling.
CANIM.erreload={nc:1,d:2.3,st:0,tr:null,tm:[0.06,0.65],tmA:0.07,tmL:1,k:[[0.08,-0.5,-0.35,0.08,0.04,0.3,0.75,0,-0.05,'s'],[0.65,-0.5,-0.35,0.08,0.05,0.32,0.77,0,-0.05,'s'],[0.7,-0.5,-0.3,-0.1,0.04,-1.14,-0.3,0,-0.02,'o'],[0.8,-0.5,-0.3,-0.09,0.03,-1.12,-0.28,0,-0.02,'s'],[1,-0.4,-0.25,0,0,-0.4,0.25,0,0,'s']],
  j:[[0.08,0.35,0.55,0.25,-0.45,0.25,0.22,-0.22],[0.65,0.35,0.55,0.25,-0.45,0.25,0.22,-0.22],[0.7,0.3,0.45,1.85,-0.4,0.2,0.2,-0.2],[0.8,0.3,0.45,1.85,-0.4,0.2,0.2,-0.2],[1,0.12,0.1,0.5,0,0,0.1,-0.1]]};
SKANIM.erreload='erreload';
// reload 4.5 s (user 2026-12-10): stretch the pull part (u 0..0.65 of the 1.5 s version) to EROCK.reload, keep the snap/settle lengths
const ERL_PULL=(()=>{const A=CANIM.erreload,d0=A.d,p0=0.65,pull=EROCK.reload+0.0,rest=(1-p0)*d0,d=pull/p0*p0+rest,P=pull/d,m=u=>u<=p0?u/p0*P:P+(u-p0)/(1-p0)*(1-P);
  for(const K of [A.k,A.j])for(const q of K)q[0]=m(q[0]);A.tm=A.tm.map(m);A.d=d;return P;})();
// reload VFX: gold magic sparks round the open hand, pebbles + dust rise off the ground and fly into the ring behind the back;
// at full a stone shell snaps round the fist (gold flash) and crumbles away
const _erv=new THREE.Vector3(),_erv2=new THREE.Vector3();
function eReloadFx(o,p,dt){const R=EV.rl.get(p.id);if(!R)return;R.t+=dt;const t=R.t,T=EROCK.reload;
  if(t>T+0.7||!p.al){if(R.fist){scene.remove(R.fist);R.fist.material.dispose();}EV.rl.delete(p.id);return;}
  const hb=stBone(o,'hand_L');if(!hb)return;hb.getWorldPosition(_erv);const H=simOf(_erv),g=simOf(o.g.getWorldPosition(_erv2));
  let C=null;if(o.eRing){o.eRing.g.getWorldPosition(_erv2);C=simOf(_erv2);}
  if(t<T){const k=t/T;
    for(let i=0;i<2;i++)PARTS.push({x:H.x+rnd(-4,4),y:H.y+rnd(-4,4),h:H.h+rnd(-0.08,0.08),vx:rnd(-25,25),vy:rnd(-25,25),vh:rnd(0.4,1.8),life:0.35,max:0.35,col:Math.random()<0.5?'#ffd27a':'#fff2c0',size:rnd(1.5,2.5),g:-1,drag:2});
    if((R.fl=(R.fl||0)-dt)<=0){R.fl=0.12;FX.flashSprite(H.x,H.y,H.h,'#ffcf6a',0.12,0.5,0.14,1.4);}
    }   // (pebble stream into the ring removed 2026-12-07: the real rocks now jump up into their slots)
  else{if(!R.fist){const m=new THREE.Mesh(ERING.geo||new THREE.IcosahedronGeometry(0.17,0),new THREE.MeshStandardMaterial({color:'#9c8466',roughness:1,flatShading:true,transparent:true}));scene.add(m);R.fist=m;
      burst(H.x,H.y,'#ffd27a',10,140,0.3,2.2,{h:H.h,vh:[-1,2],g:0});burst(H.x,H.y,ECOL.dust,6,90,0.4,2.6,{h:H.h,vh:[-0.5,1],g:1});
      FX.flashSprite(H.x,H.y,H.h,'#fff2c0',0.2,1.1,0.18,1.6);if(p.id===NET.myId)shake(0.15);if(typeof snd==='function')snd('boom',{x:H.x,y:H.y,vol:0.25});}
    const u=t-T,s=u<0.08?1.4*u/0.08:u<0.16?1.4-0.4*(u-0.08)/0.08:Math.max(0,1-(u-0.4)/0.3);R.fist.position.copy(_erv.set(0,0,0));hb.getWorldPosition(R.fist.position);
    R.fist.scale.setScalar(0.75*s);R.fist.rotation.set(u*3,u*2,0);R.fist.material.opacity=Math.min(1,s*1.5);
    if(u>0.4&&!R.crum){R.crum=1;eChunks(H.x,H.y,H.h,4,90,3,0.08);}}}
// Stone Barrage cast: v1 (2026-11-24) two-hand thrust + tremble → v2 (2026-12-07) alternating punches, one rock per fist
// v3 (user 2026-12-08, much stronger): deep crouch + both fists drawn back (0.14 s, the host fires the first rock then) → flurry of alternating punches
// every 0.06 s (one rock per punch, body braced wide, shoulders rock side to side, lean into it) → both fists slam forward with overshoot on the last rock → recoil, settle
(function(){const gap=BARRAGE.v.gap,t0=0.14,N=9,d=1.15,k=[],j=[],add=(t,P,J,e)=>{k.push([t/d,...P,e]);j.push([t/d,...J]);};
  add(0.1,[0.4,-0.25,0,-0.2,0.4,0.25,0,-0.16],[0.8,0.8,0.5,0.1,0.15,0.3,-0.3],'s');   // crouch, fists back, lean back
  for(let q=0;q<N;q++){const L=q%2,t=t0+q*gap;   // q even = right fist, odd = left (host: B.left%2 alternate)
    add(t,L?[-0.35,-0.3,0.22,0.2,-1.65,0.05,0.04,-0.12]:[-1.65,-0.05,-0.22,0.2,-0.35,0.5,-0.04,-0.12],L?[0.55,0.6,0.5,-0.4,-0.1,0.28,-0.28]:[0.6,0.55,0.5,-0.1,-0.4,0.28,-0.28],'i');}
  const tl=t0+(N-1)*gap;
  add(tl+0.07,[-1.9,-0.1,0,0.32,-1.9,0.15,0,-0.2],[0.6,0.6,0.4,-0.35,-0.35,0.3,-0.3],'o');   // both fists slam forward, body overshoots
  add(tl+0.2,[-1.4,-0.15,0.05,0.24,-1.3,0.2,0,-0.15],[0.5,0.5,0.45,-0.3,-0.3,0.26,-0.26],'s');
  add(d,[-0.55,-0.35,0,0.02,-0.45,0.35,0,0],[0.15,0.12,0.5,-0.05,0.05,0.12,-0.12],'s');
  CANIM.stonebarrage={d,st:0,tr:null,nc:1,k,j};})();
SKANIM.stonebarrage='stonebarrage';
// Shift kick (user 2026-11-24): tuck in the air, body tilts back, right leg kicks the rock out, flies back still tilted,
// straightens to almost upright as it lands. [u,kR,kL,elbowL,thighR,thighL,spR,spL] joint keys drive the legs.
CANIM.ekick={d:0.7,st:0,tr:null,k:[[0.12,-0.9,-0.6,0.1,0.2,-0.9,0.6,0,0.05,'s'],[0.24,-1.3,-0.4,0,-0.45,-1.25,0.5,0,0.02,'i'],[0.72,-1.2,-0.45,0,-0.4,-1.15,0.55,0,0,'s'],[1,-0.6,-0.3,0,-0.06,-0.6,0.35,0,0,'s']],
  j:[[0.12,1.35,1.35,0.9,-0.95,-0.95,0.1,-0.1],[0.24,0.05,1.1,0.6,-1.4,-0.35,0.08,-0.08],[0.72,0.1,1.0,0.6,-1.25,-0.3,0.08,-0.08],[1,0.2,0.25,0.45,-0.2,0.1,0.1,-0.1]]};
SKANIM.ekick='ekick';
// Stone Mark v2 cast (user 2026-12-07): stomp. Right knee lifts high (arms rise out for balance, body leans back a little,
// slight wind-up twist) → accelerating drop, the foot slams at u 0.42 (= host wind 0.42 s / d 1.0), body drops into a crouch and
// leans in, arms push down → short hold on the impact → settle back up.
CANIM.stonemark={d:1.0,st:0,tr:null,k:[[0.3,-1.2,-0.7,0.15,-0.2,-1.0,0.8,0.05,0.16,'s'],[0.37,-1.35,-0.75,0.18,-0.24,-1.1,0.85,0.05,0.2,'s'],[0.43,-0.5,-0.45,-0.1,0.3,-0.4,0.5,-0.03,-0.3,'i'],[0.62,-0.55,-0.45,-0.08,0.27,-0.45,0.5,-0.02,-0.27,'s'],[1,-0.4,-0.25,0,0.02,-0.4,0.25,0,0,'s']],
  j:[[0.3,1.9,0.35,0.5,-1.55,0.08,0.1,-0.1],[0.37,2.0,0.4,0.5,-1.65,0.1,0.1,-0.1],[0.43,0.5,1.0,0.5,-0.35,-0.35,0.15,-0.15],[0.62,0.55,1.0,0.5,-0.35,-0.35,0.15,-0.15],[1,0.1,0.1,0.4,0,0,0.08,-0.08]]};
SKANIM.stonemark='stonemark';
// Stone Mark target look v3 (user 2026-11-24): no loose rocks — each layer spreads a stone crust over the body (a coat
// copy of every body mesh, shader keeps noise < coverage so patches grow and join; 5 layers / petrified = full coat).
// Mark = gold ring at the feet + gold stone diamond spinning above the head.
const ESTN={body:null,ring:null,sig:null};
function eCoatMat(r){const m=new THREE.MeshStandardMaterial({color:'#8c7f6c',roughness:1,metalness:0,flatShading:true});m.userData.keep=true;
  const U=m.userData.u={uCov:{value:0},uS:{value:1.2/Math.max(0.05,r)},uD:{value:0.012*r}};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCoP;uniform float uS,uD;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvCoP=position*uS;transformed+=normal*uD;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCoP;uniform float uCov;\n'+
      'float cH3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\n'+
      'float cN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(cH3(i),cH3(i+vec3(1,0,0)),f.x),mix(cH3(i+vec3(0,1,0)),cH3(i+vec3(1,1,0)),f.x),f.y),mix(mix(cH3(i+vec3(0,0,1)),cH3(i+vec3(1,0,1)),f.x),mix(cH3(i+vec3(0,1,1)),cH3(i+vec3(1,1,1)),f.x),f.y),f.z);}')
      .replace('#include <color_fragment>','#include <color_fragment>\nfloat cn=cN(vCoP*3.)*0.6+cN(vCoP*9.)*0.4;if(cn>uCov)discard;float ed=smoothstep(uCov-0.06,uCov,cn);\n'+
      'diffuseColor.rgb*=(0.72+0.45*cN(vCoP*24.))*(1.-0.35*ed);');};
  m.customProgramCacheKey=()=>'eCoat';return m;}
function eCoatMake(o){const L=[];o.g.updateMatrixWorld(true);const body=[];
  o.g.traverse(m=>{if(!m.isMesh||m.userData.estn||!m.geometry||!m.geometry.attributes.normal)return;const M=m.material;if(Array.isArray(M)||M.transparent||M.blending===THREE.AdditiveBlending||M===ERING.mat)return;body.push(m);});
  for(const m of body){const gm=m.geometry;if(!gm.boundingSphere)gm.computeBoundingSphere();const mat=eCoatMat(gm.boundingSphere.radius);let c;
    if(m.isSkinnedMesh){c=new THREE.SkinnedMesh(gm,mat);c.bindMode=m.bindMode;c.bind(m.skeleton,m.bindMatrix);c.position.copy(m.position);c.quaternion.copy(m.quaternion);c.scale.copy(m.scale);m.parent.add(c);}
    else{c=new THREE.Mesh(gm,mat);m.add(c);}
    c.userData.estn=1;c.frustumCulled=false;c.castShadow=false;L.push({c,mat});}
  return L;}
function earthStoneVis(v,dt,now){for(const p of v.P||[])eStoneUpd(PM3.get(p.id),p.stn|0,dt,now);for(const e of v.E||[])eStoneUpd(EM3.get(e.id),e.stn|0,dt,now);}
function eStoneUpd(o,n,dt,now){if(!o||!o.g)return;let S=o.estn;if(!n&&(!S||!S.on))return;
  if(!ESTN.ring){ESTN.body=new THREE.MeshStandardMaterial({color:'#8d877c',roughness:1,metalness:0,flatShading:true});ESTN.ring=new THREE.MeshBasicMaterial({color:'#e3a53c',transparent:true,opacity:0.75,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});ESTN.sig=new THREE.MeshStandardMaterial({color:'#e9b44c',emissive:'#a8661a',emissiveIntensity:0.6,roughness:0.5,flatShading:true});
    for(const m of [ESTN.body,ESTN.ring,ESTN.sig])m.userData.keep=true;}
  if(!S){S=o.estn={g:new THREE.Group(),coat:null,cov:0,pet:false,on:false};S.g.userData.estn=1;o.g.add(S.g);
    const rg=new THREE.Mesh(new THREE.RingGeometry(0.42,0.52,32),ESTN.ring);rg.userData.estn=1;rg.rotation.x=-Math.PI/2;rg.position.y=0.05;S.g.add(rg);S.ring=rg;
    const sg=new THREE.Mesh(new THREE.OctahedronGeometry(0.17,0),ESTN.sig);sg.userData.estn=1;sg.scale.set(0.8,1.3,0.8);sg.position.y=2.45;S.g.add(sg);S.sig=sg;}
  S.on=n>0;const mk=n%10,pet=n>=10,lay=Math.max(0,mk-1),want=pet?1.05:lay>0?0.2+0.05*lay:0;   // v4 (user): thin patches per layer, full body only when petrified
  S.cov+=(want-S.cov)*Math.min(1,dt*(want>S.cov?7:3));
  if(S.cov>0.01&&!S.coat)S.coat=eCoatMake(o);
  if(S.coat){for(const C of S.coat){C.mat.userData.u.uCov.value=S.cov;if(C.c.material!==C.mat&&!S.pet)C.c.material=C.mat;}   // other code (hit flash) may swap materials
    if(S.cov<=0.01&&want===0){for(const C of S.coat){C.c.parent&&C.c.parent.remove(C.c);C.mat.dispose();}S.coat=null;}}
  S.ring.visible=mk>0;S.ring.scale.setScalar(1+0.06*Math.sin(now/240));S.sig.visible=mk>0;S.sig.rotation.y=now/400;S.sig.position.y=2.45+0.06*Math.sin(now/300);S.sig.scale.setScalar(1+0.08*lay);
  if(pet!==S.pet){S.pet=pet;o.g.traverse(m=>{if(!m.isMesh||m.userData.estn)return;
    if(pet){const M=m.material;if(Array.isArray(M)||M.transparent||M.blending===THREE.AdditiveBlending)return;m.userData.estnOm=M;m.material=ESTN.body;}
    else if(m.userData.estnOm){m.material=m.userData.estnOm;delete m.userData.estnOm;}});}}
// ground hit: a flat irregular stone crust spreads where the line struck the floor, stays ~3 s then fades
function eStoneCrust(x,y){const n=28,P=[0,0.03,0],I=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=0.75+0.35*Math.random();P.push(Math.cos(a)*r*0.55,0.02+0.03*Math.random(),Math.sin(a)*r*0.55,Math.cos(a)*r,0.005,Math.sin(a)*r);}
  for(let i=0;i<n;i++){const j=(i+1)%n,a=1+i*2,b=1+j*2;I.push(0,b,a,a,b,b+1,a,b+1,a+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#8c7f6c',roughness:1,flatShading:true,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;
  m.position.copy(eW(x,y,0.01));m.rotation.y=Math.random()*6.28;scene.add(m);
  eAnim({g:m,life:3.4,end(){g.dispose();m.material.dispose();scene.remove(m);},fn(a){const t=a.t,u=Math.min(1,t/0.18);m.scale.set(u*(2-u),1,u*(2-u));m.material.opacity=t<2.8?1:Math.max(0,1-(t-2.8)/0.6);}});}
// rock ring behind the back: small faceted rocks on a slowly turning vertical circle; count follows the ammo (ek).
// One shared geometry, per-rock seed for size/tilt.
const ERING={geo:null,mat:null};
const _erk=new THREE.Vector3(),_erk2=new THREE.Vector3();
// queue which hand the next leaving ring rock flies to (efx erockthrow / erockfan) — d = flight time (host EROCK.pull)
function eRockToHand(ev,hand,n,d){const o=PM3.get(ev.id);if(!o)return;const F=o.eRing&&o.eRing.fly||[];
  for(const r of F){if(n<=0)break;if(r.fly&&r.fly.un){r.fly.un=0;r.fly.hand=hand;r.fly.d=d;n--;}}   // rock already left the ring this frame
  const Q=o.eRkQ||(o.eRkQ=[]);for(let i=0;i<n;i++)Q.push({hand,d});if(Q.length>12)Q.splice(0,Q.length-12);}
// v3 (user 2026-12-07: rocks joining the ring read confusing): fixed slots like an ammo dial — rock k always sits in slot k
// (EROCK.max slots evenly round the ring), nothing slides around. A new rock (regen or reload) jumps up off the ground beside
// the feet in a clear arc into the next empty slot (dust where it leaves, gold spark when it lands); a thrown rock leaves from
// the highest slot and flies to the hand. The ring keeps turning at the same speed the whole time.
const ERIN={d:0.34,rad:0.95,spin:1.6};   // rad .85→.95 for 12 rocks (user 2026-12-10)
function eRingSlot(R,k,now){const a=R.rot+k/EROCK.max*Math.PI*2;return [Math.cos(a)*ERIN.rad,Math.sin(a)*ERIN.rad+Math.sin(now/420+k*1.7)*0.03,0];}
function earthRockRing(o,p,now,dt){const ek=p.ek;if(ek===undefined||!p.al||p.ea&&p.ea[13]&&p.ea[3]!==3){if(o.eRing)o.eRing.g.visible=false;return;}
  if(!ERING.geo){ERING.geo=new THREE.IcosahedronGeometry(0.17,0);ERING.mat=new THREE.MeshStandardMaterial({color:'#b89a72',roughness:0.95,flatShading:true});ERING.mat.userData.keep=true;}
  if(!o.eRing){const g=new THREE.Group();g.position.set(0,1.5,-0.45);o.g.add(g);const pool=[];
    for(let i=0;i<EROCK.max;i++){const m=new THREE.Mesh(ERING.geo,ERING.mat);m.castShadow=true;m.visible=false;g.add(m);pool.push({m,s:0.85+0.3*((i*37)%10)/10,ph:i*1.7});}
    o.eRing={g,pool,slot:new Array(EROCK.max).fill(null),rot:0,first:1};}
  const R=o.eRing,S=R.slot,n=Math.min(EROCK.max,Math.floor(ek+0.02));R.g.visible=true;R.rot+=dt*ERIN.spin*(p.eb?3.5:1);   // constant spin • Stone Barrage buff: much faster (user 2026-12-10)
  let c=0;for(const r of S)if(r)c++;
  while(c>n){let k=S.length-1;while(k>0&&!S[k])k--;const r=S[k];S[k]=null;c--;const q=o.eRkQ&&o.eRkQ.shift();   // thrown: the highest-slot rock flies from the ring into the throwing hand (user 2026-12-07)
    if(o.fileModel){const Q=q||{hand:'hand_R',d:EROCK.pull,un:1};r.fly={t:0,d:Q.d,hand:Q.hand,un:Q.un,x:r.m.position.x,y:r.m.position.y,z:r.m.position.z};(R.fly||(R.fly=[])).push(r);}else{r.m.visible=false;R.pool.push(r);}}   // un = event not seen yet (eRockToHand fills it in)
  if(R.fly&&R.fly.length){R.g.updateWorldMatrix(true,false);
    R.fly=R.fly.filter(r=>{const F=r.fly;F.t+=dt;const u=Math.min(1,F.t/F.d),e=u*u*(3-2*u),hb=o.fileModel.getObjectByName(F.hand);
      if(u>=1||!hb){r.m.visible=false;r.fly=null;R.pool.push(r);return false;}
      hb.getWorldPosition(_erk);R.g.worldToLocal(_erk);r.m.position.set(F.x+(_erk.x-F.x)*e,F.y+(_erk.y-F.y)*e+Math.sin(Math.PI*u)*0.55,F.z+(_erk.z-F.z)*e);   // arcs up over the shoulder
      r.m.rotation.x+=dt*14;r.m.scale.setScalar(r.s*(1+0.5*e));
      if(Math.random()<0.6){const W=_erk2;r.m.getWorldPosition(W);burst(W.x/S3+MW/2,W.z/S3+MH/2,ECOL.dust,1,30,0.25,1.6,{h:W.y-GY(W.x/S3+MW/2,W.z/S3+MH/2),g:0});}
      return true;});}
  let stag=0;
  while(c<n&&R.pool.length){let k=0;while(k<S.length-1&&S[k])k++;const r=R.pool.shift();S[k]=r;c++;r.m.visible=true;
    if(R.first){r.in=null;continue;}   // spawn / first sight: already full, no flight
    const sd=(k%2?1:-1);r.in={t:-stag,sx:sd*0.55,sy:-1.42,sz:0.2,dust:0};stag+=0.06;}   // several at once (reload burst): leave one after another
  R.first=0;
  R.g.updateWorldMatrix(true,false);
  for(let k=0;k<S.length;k++){const r=S[k];if(!r)continue;const P=eRingSlot(R,k,now);
    if(r.in){const I=r.in;I.t+=dt;const u=Math.max(0,Math.min(1,I.t/ERIN.d));
      if(I.t>=0&&!I.dust){I.dust=1;_erk.set(I.sx,I.sy,I.sz);R.g.localToWorld(_erk);const X=_erk.x/S3+MW/2,Y=_erk.z/S3+MH/2;
        burst(X,Y,ECOL.dust,4,50,0.35,2.2,{h:0.05,vh:[0.6,1.6],g:1});eChunks(X,Y,0.05,2,50,2,0.06);}
      if(u>=1){r.in=null;_erk.set(P[0],P[1],P[2]);R.g.localToWorld(_erk);const X=_erk.x/S3+MW/2,Y=_erk.z/S3+MH/2;
        burst(X,Y,'#ffd27a',4,40,0.22,1.6,{h:_erk.y-GY(X,Y),vh:[-0.5,0.5],g:0});}
      else{const e=1-(1-u)*(1-u);   // fast up, eases into the slot
        r.m.position.set(I.sx+(P[0]-I.sx)*e+Math.sin(Math.PI*u)*I.sx*0.5,I.sy+(P[1]-I.sy)*e,I.sz+(P[2]-I.sz)*e+Math.sin(Math.PI*u)*0.25);
        r.m.rotation.set(I.t*12,I.t*9,0);r.m.scale.setScalar(r.s*(0.45+0.55*e));r.m.visible=I.t>=0;continue;}}
    r.m.position.set(P[0],P[1],P[2]);r.m.rotation.set(now/900+r.ph,now/1300+r.ph,0);r.m.scale.setScalar(r.s);}}

// Rampart cast v3 (user 2026-11-24): side-on like Terra Isle — body turns so the slapping left side leads, head on target
if(CANIM.rampcast){const T=[-0.25,-0.55,-0.55,-0.55,-0.1,0];CANIM.rampcast.k.forEach((k,i)=>{k[3]=T[Math.min(i,T.length-1)];});CANIM.rampcast.d=1.4;}   // v7: slower — slam 0.28 s, longer hold, lift 0.75 s (user: rose too soon after the slam)
const EISLE={top:['#c99b62','#a66f3c','#8e9850','#d6b781','#a9603d'],mat:null,geo:new Map(),tile:2.0,tex:null};
function eIsleGeo(seed,small){if(small&&EISLE.kg)return EISLE.kg;if(!small&&EISLE.geo.has(seed))return EISLE.geo.get(seed);
  const R=eRng(seed),rad=small?0.42:ISLE.v.r*S3,n=small?24:64,o1=R()*10,o2=R()*10,Z=EISLE.top.map(c=>new THREE.Color(c)),pts=[];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=rad*(0.9+0.12*Math.sin(a*3+o1)+0.07*Math.sin(a*5+o2));pts.push([Math.cos(a)*r,Math.sin(a)*r]);}
  const zone=(x,z)=>{const u=Math.sin(x*1.6+o1)*Math.cos(z*1.4+o2)+0.5*Math.sin((x+z)*2.6+o2);const k=(u+1.5)/3*(Z.length-1),i0=Math.max(0,Math.min(Z.length-2,Math.floor(k))),f=k-i0;return Z[i0].clone().lerp(Z[i0+1],Math.min(1,Math.max(0,f)));};
  const P=[],C=[],I=[],vtx=(x,z,y,c)=>{P.push(x,y,z);C.push(c.r,c.g,c.b);return P.length/3-1;},under=Z[1];
  const bump=(x,z)=>small?0:0.05*Math.sin(x*2.3+o1)*Math.cos(z*2.1+o2)+0.025*Math.sin(x*5.7+z*4.9+o2);   // gentle top relief
  const c0=vtx(0,0,0.1,zone(0,0)),FR=small?[0.55,1]:[0.25,0.5,0.72,0.88,1],TR=FR.map(f=>pts.map(q=>{const x=q[0]*f,z=q[1]*f;return vtx(x,z,f>=1?0:0.1*(1-f*f)+bump(x,z),f>=1?zone(x,z).multiplyScalar(0.94):zone(x,z));}));
  for(let i=0;i<n;i++){const j=(i+1)%n;I.push(c0,TR[0][j],TR[0][i]);for(let r=1;r<TR.length;r++){const A=TR[r-1],B=TR[r];I.push(A[i],A[j],B[j],A[i],B[j],B[i]);}}
  const e=TR[TR.length-1];
  // underside (user 2026-11-24 v3): one smooth body with 2-3 hanging points. Polar grid from the rim inward; depth =
  // shallow bowl + 2-3 cone-like lobes (soft falloff) so it stays continuous, darker the deeper it goes
  const NL=small?0:2+(R()<0.55?1:0),lobes=[];for(let k=0;k<NL;k++){const a=k/NL*Math.PI*2+R()*0.7,d=rad*(0.4+0.15*R());lobes.push([Math.cos(a)*d,Math.sin(a)*d,(k?1.2:1.7)+R()*0.5,rad*(0.36+0.08*R())]);}
  const depth=(x,z,t)=>{let y=small?0.08+0.3*Math.pow(t,0.6):0.25+0.9*Math.pow(t,0.8)+0.14*t*(Math.sin(x*3.1+o1)*Math.cos(z*2.7+o2)+0.5*Math.sin(x*7.3-z*6.1));for(const L of lobes){const q=Math.hypot(x-L[0],z-L[1])/L[3];if(q<1)y+=L[2]*Math.pow(1-q,1.7);}return y;};
  const RG=small?10:22;let prev=e,maxD=0.01;const rings=[];
  for(let r=1;r<=RG;r++){const t=r/RG,sc=1-t;rings.push(pts.map((q,i)=>{const L=0.93+0.1*Math.sin(i*1.7+r*2.1+o1);return [q[0]*sc*L,q[1]*sc*L,t];}));}
  for(const ring of rings)for(const q of ring)maxD=Math.max(maxD,depth(q[0],q[1],q[2]));
  for(const ring of rings){const idx=ring.map(q=>{const d=depth(q[0],q[1],q[2]);return vtx(q[0],q[1],-d,under.clone().multiplyScalar(0.62-0.42*Math.min(1,d/maxD)));});
    for(let i=0;i<n;i++){const j=(i+1)%n;I.push(prev[i],prev[j],idx[j],prev[i],idx[j],idx[i]);}prev=idx;}
  {const d=depth(0,0,1),cc=vtx(0,0,-d,under.clone().multiplyScalar(0.62-0.42*Math.min(1,d/maxD)));for(let i=0;i<n;i++){const j=(i+1)%n;I.push(prev[i],prev[j],cc);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  {const UV=[];for(let i=0;i<P.length;i+=3)UV.push((P[i]+P[i+1]*0.35)/EISLE.tile,(P[i+2]-P[i+1]*0.35)/EISLE.tile);g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));}   // planar uv (metres / tile), underside skewed by depth so the sides are not one smeared stripe
  if(small){g.translate(0,0.12,0);EISLE.kg=g;return g;}EISLE.geo.set(seed,g);if(EISLE.geo.size>8){const k=EISLE.geo.keys().next().value;EISLE.geo.get(k).dispose();EISLE.geo.delete(k);}
  return g;}
function eIsleTint(g,c,mul,keep){const P=g.attributes.position,old=g.attributes.color,C=new Float32Array(P.count*3);
  for(let i=0;i<P.count;i++){const s=keep&&old?old.getX(i):1;C[i*3]=c.r*mul*s;C[i*3+1]=c.g*mul*s;C[i*3+2]=c.b*mul*s;}g.setAttribute('color',new THREE.BufferAttribute(C,3));}
// detail texture (user 2026-12-10: isle looked '144p'): 1024 tileable grey dirt/rock detail, multiplied over the zone vertex colours + same map as bump
function eIsleTex(){if(EISLE.tex)return EISLE.tex;const N=1024,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),R=eRng(911);
  x.fillStyle='#cfcfcf';x.fillRect(0,0,N,N);
  const wrap=(fn)=>{for(const ox of [-N,0,N])for(const oy of [-N,0,N]){x.save();x.translate(ox,oy);fn();x.restore();}};
  for(const [n,r0,r1,a] of [[90,60,150,.16],[420,18,60,.2],[1600,4,16,.24]])for(let i=0;i<n;i++){const px=R()*N,py=R()*N,r=r0+R()*(r1-r0),v=Math.round(115+R()*140),al=a*(.5+R());
    wrap(()=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${v},${v},${v},${al})`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);});}
  for(let i=0;i<260;i++){const px=R()*N,py=R()*N,rx=3+R()*9,ry=rx*(.55+R()*.4),rot=R()*3.14,v=Math.round(200+R()*55);   // pebbles: light top, dark shadow under
    wrap(()=>{x.fillStyle='rgba(60,60,60,.35)';x.beginPath();x.ellipse(px+1.5,py+2,rx,ry,rot,0,6.283);x.fill();x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.ellipse(px,py,rx,ry,rot,0,6.283);x.fill();});}
  x.lineCap='round';for(let i=0;i<46;i++){let px=R()*N,py=R()*N,a=R()*6.283;const n=5+(R()*8|0),w=.8+R()*1.6;   // hairline cracks
    const pts=[[px,py]];for(let k=0;k<n;k++){a+=(R()-.5)*1.1;px+=Math.cos(a)*(10+R()*18);py+=Math.sin(a)*(10+R()*18);pts.push([px,py]);}
    wrap(()=>{x.strokeStyle='rgba(70,70,70,.5)';x.lineWidth=w;x.beginPath();x.moveTo(...pts[0]);for(const q of pts)x.lineTo(...q);x.stroke();});}
  const im=x.getImageData(0,0,N,N),d=im.data;for(let i=0;i<d.length;i+=4){const s=(R()-.5)*26;d[i]+=s;d[i+1]+=s;d[i+2]+=s;}x.putImageData(im,0,0);   // fine grain
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.userData.keep=true;
  const b=new THREE.CanvasTexture(c);b.wrapS=b.wrapT=THREE.RepeatWrapping;b.anisotropy=8;b.userData.keep=true;return EISLE.tex={t,b};}
function eIsleMesh(seed,small){if(!EISLE.mat){const T=eIsleTex();EISLE.mat=new THREE.MeshStandardMaterial({vertexColors:true,color:new THREE.Color(1.55,1.55,1.55),map:T.t,bumpMap:T.b,bumpScale:2.2,roughness:0.95,metalness:0,side:THREE.DoubleSide});EISLE.mat.userData.keep=true;}
  const m=new THREE.Mesh(eIsleGeo(seed,small),EISLE.mat);m.castShadow=m.receiveShadow=true;return m;}
// Stand punch: big Stand rises, cocks a fist high, slams it into the ground (accelerating), holds/strains, then yanks up
// no Stand (user 2026-11-24): ground cracks at the spot, rumbles with dust, then the isle comes up on its own
function eIsleTick(dt,now){for(let i=EV.icall.length-1;i>=0;i--){const R=EV.icall[i];R.t+=dt;const t=R.t,P=ISLE.v.punch,L=ISLE.v.lift;
    {const co=PM3.get(R.id);if(co&&!R.cx)R.cx=simOf(co.g.position);}
    if(R.cx&&t>=0.08&&t<P+0.02){const u=clamp((t-0.08)/(P-0.08),0,1),e=u*u*u,q=Math.max(0,e-0.08);   // gold streak rips from the wand to the spot
      for(let k=0;k<3;k++){const f=Math.max(0,e-k*0.03);PARTS.push({x:R.cx.x+(R.x-R.cx.x)*f+rnd(-3,3),y:R.cx.y+(R.y-R.cx.y)*f+rnd(-3,3),h:0.15+0.9*(1-f),vx:0,vy:0,vh:0.4,life:0.3,max:0.3,col:k?'#ffc94a':'#fff2c0',size:3-k*0.6,g:0});}
      if((R.ck=(R.ck||0)+dt)>0.025&&q>0){R.ck=0;dfCracks(R.cx.x+(R.x-R.cx.x)*q,R.cx.y+(R.y-R.cx.y)*q,0.06,18,'#bfa57a',0.5);}}
    if(!R.hit&&t>=P){R.hit=1;dfCracks(R.x,R.y,0.06,90,'#a98a62',1);eChunks(R.x,R.y,0.2,8,180,7,0.18);ring(R.x,R.y,'#ffd27a',60,0.3,0.15);shake(0.3);}
    if(R.hit&&t<L){const k=(t-P)/Math.max(0.01,L-P);if(Math.random()<0.4+0.5*k)burst(R.x+rnd(-60,60),R.y+rnd(-60,60),ECOL.dust,2,90,0.4,2,{h:0.1,vh:[0.5,2],g:5});if(Math.random()<0.25)shake(0.05+0.1*k);}
    if(t>L+0.2)EV.icall.splice(i,1);}}
function syncEarth(v,dt,now){
  earthStoneVis(v,dt,now);
  for(const [id,s] of EV.st)if((s.sbSlab||s.fistCharge?.visible)&&!PM3.has(id)){eStonePrep(s,null);eFistCharge(s,null,null,0);}
  const seen=new Set();
  for(const w of (v.ES||[])){seen.add(w[0]);let o=EV.es.get(w[0]);
    if(!o){o=eMakeSO(w);o.born=now;EV.es.set(w[0],o);
      if(o.k===0){const L=Math.hypot(o.x2-o.x1,o.y2-o.y1);for(let i=0;i<=5;i++){const px=lerp(o.x1,o.x2,i/5),py=lerp(o.y1,o.y2,i/5);burst(px,py,ECOL.dust,6,140,0.9,3.6,{h:0.3,vh:[2,6],g:6});eChunks(px,py,0.3,2,150,7,0.22);}
        for(let i=0;i<3;i++)smoke(lerp(o.x1,o.x2,rnd(0,1)),lerp(o.y1,o.y2,rnd(0,1)),0.2,3,ECOL.dust,1.6,9,L*0.15);shake(0.15);}
      else if(o.k===2){eChunks(o.x,o.y,0.3,5,120,5,0.14);smoke(o.x,o.y,0.3,4,ECOL.dust,1.1,7,40);}
      else if(o.k!==3){burst(o.x,o.y,ECOL.dust,14,140,0.9,4,{h:0.3,vh:[1,4],g:3,smoke:true,grow:1.5});}}
    const age=(now-o.born)/1000;
    if(o.k===0||o.k===2)o.g.scale.y=Math.min(1,0.05+age/(o.k===0?0.22:0.3));
    if(o.k===5){o.ihp=w[7];const th=(w[11]||0)/100;o.ih=o.ih===undefined?th:o.ih+(th-o.ih)*Math.min(1,dt*10);const em=Math.min(1,age/0.3),ee=em*em*(3-2*em);o.g.position.copy(eW(o.x,o.y,o.ih-4.5*(1-ee)));}   // rises out of the ground as the Stand pulls
    if(o.k===4){const u=Math.min(1,age/0.32),e=u*u*(3-2*u);o.g.position.copy(o.base);o.g.position.y-=RAMPART.v.hgt*1.05*(1-e);if(o.vein)o.vein.color.copy(ERAMP.vein).multiplyScalar(0.35+1.6*Math.max(0,1-age/0.9));}
    if(o.k===3)o.mat.opacity=0.14+0.08*Math.sin(now/300);
    else if(w[7]!==o.hp&&o.mat){o.hp=w[7];for(const m of o.mats){if(!m.userData.c0)m.userData.c0=m.color.clone();m.color.copy(m.userData.c0).lerp(new THREE.Color('#5a4632'),1-w[7]/100);}burst(o.x,o.y,ECOL.dust,4,60,0.5,2,{h:rnd(0.5,o.h),g:4});}}
  for(const [id,o] of EV.es)if(!seen.has(id)){EV.es.delete(id);
    if(o.k===4){EV.rsink.push({o,t:0});continue;}   // Rampart sinks instead of popping
    disposeObj(o.g);for(const m of o.mats)m.dispose();}
  for(let i=EV.rsink.length-1;i>=0;i--){const S=EV.rsink[i],o=S.o;S.t+=dt;const u=Math.min(1,S.t/0.45);o.g.position.copy(o.base);o.g.position.y-=RAMPART.v.hgt*1.1*u*u;
    if(Math.random()<0.7){const a=o.g.rotation.y,q=rnd(-1,1)*RAMPART.v.len/2;burst(o.x+Math.sin(a)*q,o.y+Math.cos(a)*q,ECOL.dust,3,140,0.5,2.6,{h:0.2,vh:[1,3],g:5});}
    if(u>=1){disposeObj(o.g);for(const m of o.mats)m.dispose();EV.rsink.splice(i,1);}}
  // Tectonic Crush: Stand ใหญ่หลังกำแพง ออกแรงช้า ๆ (หินสั่น ฝุ่นออก) แล้วหนีบปังทีเดียว
  for(let i=EV.crush.length-1;i>=0;i--){const C=EV.crush[i];C.t+=dt;const c=Math.cos(C.a),sn=Math.sin(C.a),nx=-sn,ny=c;
    const G=C.G;G.g.position.copy(eW(C.x+c*178,C.y+sn*178,-0.6));G.g.rotation.y=Math.atan2(-c,-sn);
    standOp(G,C.boom?Math.max(0,1-(C.t-C.boom)/0.5):Math.min(1,C.t/0.15));
    const TV=TECT.v,strain=Math.min(1,C.t/TV.push),close=C.t<TV.push?0:Math.min(1,(C.t-TV.push)/TV.slide);
    standPose(G,{t:now/1000,lean:0.22*strain+0.12*close});if(!C.boom)G.g.position.y+=Math.sin(now/22)*0.03*strain;
    // มือแปะด้านนอกกำแพงแต่ละข้าง (ใกล้ปลายฝั่ง Stand) แล้วดันตามกำแพงที่เลื่อนเข้าหากัน • หลังปัง = ค้างมือที่จุดสุดท้าย
    if(!C.tg)C.tg={};if(!C.boom)for(const o of EV.es.values()){if(o.k!==0||Math.hypot(o.x-C.x,o.y-C.y)>260)continue;const sd=Math.sign((o.x-C.x)*nx+(o.y-C.y)*ny)||1;
      C.tg[sd]=o.g.position.clone().add(new THREE.Vector3(c*112*S3+sd*nx*24*S3,3.3,sn*112*S3+sd*ny*24*S3));}
    G.g.updateMatrixWorld(true);for(const A of [G.R,G.L]){const sh=A.up.getWorldPosition(new THREE.Vector3()),sd=Math.sign((sh.x-G.g.position.x)*nx+(sh.z-G.g.position.z)*ny)||1,T=C.tg[sd];
      if(T)eArmIK(A,T,new THREE.Vector3(sd*nx,-0.7,sd*ny).normalize());}
    if(!C.boom){for(const o of EV.es.values()){if(o.k!==0||Math.hypot(o.x-C.x,o.y-C.y)>260)continue;const sd=Math.sign((o.x-C.x)*nx+(o.y-C.y)*ny)||1,cr=14*strain+3*Math.max(0,Math.sin(C.t*17))*strain,off=lerp(cr,100,close*close);   // ช่วงดัน: กำแพงฝืนขยับเข้ามาทีละนิด (กระตุก ๆ) • ล็อคแล้วปิดปัง
        o.g.position.copy(o.base).add(new THREE.Vector3(-sd*nx*off*S3+rnd(-1,1)*0.06*strain,0,-sd*ny*off*S3+rnd(-1,1)*0.06*strain));
        if(Math.random()<0.35*strain){const q=lerp(-1,1,Math.random());burst(o.x+c*q*130,o.y+sn*q*130,ECOL.dust,2,60,0.7,3,{h:rnd(0.5,5),vh:[0,1],g:2,smoke:true,grow:1.4});}}
      if(Math.random()<0.4*strain)eChunks(C.x+rnd(-80,80),C.y+rnd(-80,80),0.2,1,80,3,0.12);}
    if(C.t>(C.boom||9)+0.6){disposeObj(G.g);EV.crush.splice(i,1);}}
  eRampTick(v,dt,now);eIsleTick(dt,now);
  // ฝุ่น Dust Burst
  const me=myPos();let inEnemy=false;
  for(const d of (v.ED||[])){const [,x,y,r,t,team,boom,ids]=d;
    if(boom){if(me&&me.al&&team!==me.tm&&ids&&ids.includes(NET.myId))inEnemy=true;continue;}   // ระเบิดแล้ว: ไม่มีควัน • บังตาเฉพาะคนที่อยู่ข้างในตอนระเบิด
    for(let i=0,n=Math.ceil(r/240);i<n;i++){const a=rnd(0,Math.PI*2),rr=r*Math.sqrt(Math.random());smoke(x+Math.cos(a)*rr,y+Math.sin(a)*rr,rnd(0.3,4),1,Math.random()<0.5?ECOL.dust:'#c9b38c',1.3,rnd(10,16),20);}   // ควันน้อยลงและอายุสั้น ระเบิดแล้วหายไว (ผู้ใช้ 2026-11-18)
    if(me&&me.al&&Math.hypot(me.x-x,me.y-y)<r){if(team!==me.tm)inEnemy=true;}}
  earthFog(inEnemy);
  // เส้นขอบขาว: ติดฝุ่นศัตรู = เห็นทุกคน • คนที่ใช้ฝุ่น (ทีมเดียวกับฝุ่น) = เห็นศัตรูที่อยู่ในฝุ่นของเรา (ผู้ใช้ 2026-11-01)
  {const ids=[];if(me&&me.al){for(const p of (v.P||[])){if(p.id===NET.myId||!p.al)continue;
      if(inEnemy||(v.ED||[]).some(d=>d[5]===me.tm&&p.tm!==me.tm&&(d[6]?d[7]&&d[7].includes(p.id):Math.hypot(p.x-d[1],p.y-d[2])<d[3])))ids.push(p.id);}}
    eOutlines(ids);}
  eSpikeLines(dt);   // Stone Mark v2 spike lines
  for(let i=EV.anims.length-1;i>=0;i--){const a=EV.anims[i];a.t+=dt;if(a.fn(a)===false||a.t>=a.life){if(a.g)disposeObj(a.g);if(a.end)a.end(a);EV.anims.splice(i,1);}}
}
// ศัตรูอยู่ในฝุ่น: มองชัดแค่ ~150 รอบตัว ไกลกว่านั้นจางเป็นสีฝุ่น (ใช้ fog ของฉาก)
// + (ผู้ใช้ 2026-11-01) จอเปื้อนดิน: คราบโคลนกระเซ็นติดจอ (ขอบหนา กลางพอมองเห็น ไม่มืดทั้งจอ) • ผู้เล่นคนอื่นมีเส้นขอบขาวเรือง มองเห็นทะลุฝุ่น
function earthFog(on){const F=scene.fog;eMudScreen(on);if(!F)return;
  if(on){if(!EV.fog)EV.fog={c:F.color.clone(),n:F.near,f:F.far};const cd=cam.position.distanceTo(_eCamT())||6;F.color.set('#9c8664');F.near=cd+7.5;F.far=cd+30;}
  else if(EV.fog){F.color.copy(EV.fog.c);F.near=EV.fog.n;F.far=EV.fog.f;EV.fog=null;}}
function eMudScreen(on){let el=EV.mud;if(!el){if(!on)return;el=EV.mud=document.createElement('div');el.id='eMud';
    let h='<i class="tint"></i>';for(let i=0;i<22;i++){const ang=i/22*6.283+Math.sin(i*7.1)*0.3,edge=0.58+((i*37)%10)/30,x=50+Math.cos(ang)*50*edge,y=50+Math.sin(ang)*50*edge,sz=16+((i*53)%9)*3.5;
      h+=`<i class="sp" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--sz:${sz}vmin;--r:${(i*47)%360}deg"></i>`;}
    for(let i=0;i<10;i++){const x=6+i*9.5+((i*29)%7);h+=`<i class="sm" style="left:${x}%;top:${8+((i*41)%30)}%;--sz:${5+(i%3)*2}vmin"></i>`;}
    for(let i=0;i<7;i++)h+=`<i class="dr" style="left:${6+i*14}%;--du:${(5+(i%3)*2.5).toFixed(1)}s;--de:${(-i*1.3).toFixed(1)}s"></i>`;
    el.innerHTML=h;document.body.appendChild(el);}
  el.classList.toggle('on',!!on);}
const _eOlMat=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.BackSide,fog:false,transparent:true,opacity:0.95,depthWrite:false});
_eOlMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+String.fromCharCode(10)+'  transformed += normalize(normal) * 0.07;');};
function eOutlines(ids){const L=EV.ols||(EV.ols=[]),key=ids.join(',');if(EV.olFor===key)return;
  for(const m of L)if(m.parent)m.parent.remove(m);L.length=0;EV.olFor=key;
  for(const id of ids){const o=PM3.get(id);if(!o||!o.g)continue;(o.fileModel||o.b||o.g).traverse(m=>{if(!m.isMesh||m.userData.eOl||!m.parent)return;
    const c=m.isSkinnedMesh?new THREE.SkinnedMesh(m.geometry,_eOlMat):new THREE.Mesh(m.geometry,_eOlMat);if(m.isSkinnedMesh)c.bind(m.skeleton,m.bindMatrix);
    c.position.copy(m.position);c.quaternion.copy(m.quaternion);c.scale.copy(m.scale);c.userData.eOl=1;c.renderOrder=999;c.frustumCulled=false;m.parent.add(c);L.push(c);});}}
function _eCamT(){const me=myPos();return me?eW(me.x,me.y,(me.z||0)+1.2):new THREE.Vector3();}
function eAnim(o){EV.anims.push(Object.assign({t:0},o));}
function eDebris(x,y,h,n,sp){burst(x,y,'#7a6446',n,sp||200,0.9,3.2,{h:h||0.3,vh:[2,7],g:14,sh:4,vr:6,c2:'#3a2e22'});smoke(x,y,h||0.3,Math.ceil(n/2),ECOL.dust,1.4,8,sp?sp*0.4:70);eChunks(x,y,h||0.3,Math.ceil(n/5),(sp||200)*0.8,6,0.2);}
// คลื่นกระแทก (วงสว่างขยายเร็ว + วงฝุ่น) — ใช้ตอนต่อย/ทุบ/ปา
function eWave(x,y,h,r,col){ring(x,y,col||'#ffe0a0',r,0.35,h||0.2);later(0.06,()=>ring(x,y,ECOL.dust,r*1.25,0.5,(h||0.2)+0.05));SHAPES_Q.push({k:'ringv',x,y,h:(h||0.2)+1.2,col:col||'#fff0c8',s1:r*S3*0.5,life:0.25,op:0.6});}
// คลื่นกระแทกกลางอากาศ (แผ่นวงหันตามทิศปา)
function eAirWave(pos,dir,sc,col,op,inner=.6){const O=op||0.6,m=new THREE.Mesh(new THREE.RingGeometry(inner,1,48),new THREE.MeshBasicMaterial({color:hdr(col||'#ffe2a0',1.1),transparent:true,opacity:O,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  m.position.copy(pos);m.lookAt(pos.clone().add(dir));scene.add(m);eAnim({g:m,life:0.3,fn(a){const k=a.t/0.3;m.scale.setScalar((0.5+k*3.5)*(sc||1));m.material.opacity=O*(1-k);}});}
// ระเบิดตอนหมัดโดนกลางแผ่นหิน: แฟลชขาว + ลูกไฟส้ม + คลื่นกระแทกวงใหญ่ (หน้า/หลังแผ่น) + ประกายพุ่งรอบ + เศษหินกระเด็นจากขอบแผ่น + จอสั่น
function esbImpact(x,y,h,a,pt,mine){const P=eW(x,y,h),q={x,y},d=eStoneDir(a,pt);
  FX.flashSprite(q.x,q.y,h,'#ffffff',0.5,3,0.09,2.4);FX.flashSprite(q.x,q.y,h,'#ffb04a',0.8,4.2,0.24,1.8);FX.flashLight(q.x,q.y,h,'#ffcf6a',4.5,16,0.22);
  eAirWave(P.clone().addScaledVector(d,0.3),d,0.9,'#fff0c8',0.85);later(0.05,()=>eAirWave(P.clone().addScaledVector(d,0.9),d,1.25,'#ffd890',0.5));eAirWave(P.clone().addScaledVector(d,-0.3),d.clone().negate(),0.55,'#ffe2a0',0.45);
  burst(q.x,q.y,'#fff4d0',34,420,0.3,2.4,{h,vh:[-3,3],g:2,sh:2,c2:'#ffb060'});burst(q.x,q.y,ECOL.glow,18,240,0.45,2.8,{h,vh:[-2,4],g:3,c2:'#ff8a3a'});
  burst(q.x,q.y,ECOL.dust,20,300,0.6,3.4,{h,a,spread:1.2,g:4});smoke(q.x,q.y,h-0.5,8,ECOL.dust,1.1,9,140);
  eChunks(q.x,q.y,h,16,360,7,0.26);
  const me=myPos(),D=me?Math.hypot(me.x-x,me.y-y):1e9;shake(mine?1.6:D<400?1:D<800?0.4:0);if(mine)hitStop(0.06);}
// ---------- event "efx" ของสายดิน (เรียกจากต้น efxFX) — คืน true = จัดการแล้ว ----------
function earthEfx(ev){
  const z=ev.z,x=ev.x,y=ev.y,H=ev.h!==undefined?ev.h:0,me=myPos(),near=!me||Math.hypot(x-me.x,y-me.y)<1100,mine=ev.id===NET.myId;
  switch(z){
    case 'emudcone':{earthMudCone(ev);if(near)snd('thud',{x,y,vol:0.7});if(mine)shake(0.8);return true;}
    case 'esurfon':{burst(x,y,ECOL.dust,14,180,0.5,3,{h:H+0.2,vh:[2,5],g:7});eChunks(x,y,H+0.2,6,160,6,0.16);ring(x,y,'#e3c690',30,0.25,H+0.1);if(near)snd('whoosh',{x,y,vol:0.6});return true;}
    case 'esurfhit':{shake(mine?2.2:0.5);if(near)snd('boom',ev);FX.flashSprite(x,y,H,'#ffe6b0',.18,2,.08,1.6);burst(x,y,ECOL.dust,18,260,0.5,3.2,{h:H,vh:[1,5],g:6});eChunks(x,y,H,10,260,7,0.22);return true;}
    case 'eflipland':{burst(x,y,ECOL.dust,12,150,0.5,3,{h:H+0.1,vh:[0.5,2],g:4});ring(x,y,'#e3c690',28,0.25,H+0.08);if(mine)shake(0.6);if(near)snd('thud',{x,y,vol:0.5});return true;}
    case 'esurfoff':{eChunks(x,y,H+0.1,ev.n?12:7,ev.n?240:150,6,0.2);burst(x,y,ECOL.dust,ev.n?16:8,180,0.5,3,{h:H+0.1,vh:[1,4],g:6});if(near&&ev.n)snd('thud',{x,y,vol:0.6});return true;}
    case 'epunch':{if(near)snd('whoosh',{x,y,vol:0.45});const a2=ev.a??(VIEW.cur?.P?.find(q=>q.id===ev.id)?.a)??0,fx2=x+Math.cos(a2)*45,fy2=y+Math.sin(a2)*45;   // ต่อยออก: แรงอัดอากาศ + ฝุ่นพุ่ง (impact)
      FX.flashSprite(fx2,fy2,H+1.4,'#ffe6b0',.16,1.3,.07,1.4);for(let i=0;i<8;i++){const s2=rnd(-.5,.5);PARTS.push({x:fx2,y:fy2,h:H+1.3+rnd(-.3,.3),vx:Math.cos(a2+s2)*rnd(250,420),vy:Math.sin(a2+s2)*rnd(250,420),vh:rnd(-.5,.8),life:.22,max:.22,col:'#e8d2a6',size:rnd(1.6,2.6),g:0,drag:4});}
      if(ev.id===NET.myId)shake(1.2);return true;}
    case 'efistfire':{
      const s=eState(ev.id),P=eW(x,y,H),D=eStoneDir(ev.a,ev.pt);
      s.sbFollow={aim:[x,y,H,ev.a,ev.pt,1,ev.n,ev.ox,ev.oy,ev.oh,ev.left],t:0,fist:true};
      eAirWave(P,D,ev.n?1.02:.33,'#d9bd91',ev.n?.75:.42);
      if(ev.n){later(.035,()=>eAirWave(P.clone().addScaledVector(D,.62),D,.69,'#eed5ad',.40));if(near)shake(mine?1.8:.55);}
      if(near)snd(ev.n?'boom':'whoosh',{x,y,vol:ev.n?.60:.35});
      return true;}
    case 'efistbreak':{
      if(ev.n)eFistCrumble(x,y,H,ev.a,ev.pt,ev.left);
      burst(x,y,'#927756',ev.n?7:5,ev.n?125:85,.32,2.5,{h:H,a:ev.a,spread:1.35,vh:[-1.5,2.2],g:5,sh:4,c2:'#c7a67f'});
      if(near)snd('break',{x,y,vol:ev.n?.68:.32});
      return true;}
    case 'estdbreak':eDebris(x,y,H,30,260);shake(0.3);if(near)snd('break',ev);return true;
    case 'estdon':burst(x,y,ECOL.glow,20,140,0.8,2.6,{h:H+1.5,g:-0.5});ring(x,y,ECOL.glow,80,0.5,H+0.2);if(near)snd('buff',{x,y,vol:0.5});return true;
    case 'erampon':{const s=eState(ev.id);s.rT=0;s.rs=-1;s.stp=0;}smoke(x,y,0.3,10,ECOL.dust,1.2,9,100);eChunks(x,y,0.3,6,180,5,0.2);if(near)snd('whoosh',ev);return true;
    case 'erampoff':smoke(x,y,0.3,6,ECOL.dust,1,7,60);return true;
    // จบ Rampage: Stand ทุบสองหมัดลงพื้น (ท่าใน standRun) → หมัดถึงพื้น 0.06 วิ: ฝุ่น/เศษหินใหญ่ คลื่น 2 ชั้น หินแหลมพุ่งรอบวง รอยร้าวเรือง แสงวาบ จอสั่นตามระยะ
    case 'eslam':{const s=eState(ev.id);s.rs=0;
      later(0.06,()=>{eDebris(x,y,0.3,64,ev.r*2.2);ring(x,y,'#ffe0a0',ev.r*1.25,0.35,0.2);ring(x,y,ECOL.glow,ev.r*0.7,0.25,0.25);SHAPES_Q.push({k:'ringv',x,y,h:1.2,col:'#ffe6b8',s1:ev.r*S3*0.4,life:0.22,op:0.35});later(0.07,()=>{ring(x,y,ECOL.dust,ev.r*2,0.6,0.3);smoke(x,y,0.4,16,ECOL.dust,2.6,15,ev.r*1.4);});
        fxPlay('start/stone_eruption',{x,y,h:0,s:1.45});dfCracks(x,y,0.06,ev.r*1.6,ECOL.glow,1.2);eSpikes(x,y,ev.r,11);
        SHAPES_Q.push({k:'decal',x,y,col:'#000000',s1:ev.r/18,life:4,op:0.7});smoke(x,y,0.4,18,ECOL.dust,2.2,13,ev.r*0.9);eChunks(x,y,0.4,16,340,10,0.3);
        burst(x,y,'#ffe6b0',14,ev.r*3.2,0.3,2,{h:0.8,vh:[0.5,3],g:1,sh:2,c2:'#b39a74'});FX.flashLight(x,y,1.5,'#ffcf6a',3.5,20,0.3);
        const d=me?Math.hypot(me.x-x,me.y-y):1e9;shake(mine?9:d<300?7:d<700?3.5:d<1100?1.2:0);if(near){snd('boom',ev);snd('break',ev);}});return true;}
    case 'erhit':eDebris(x,y,H,12,170);ring(x,y,'#ffe0a0',60,0.25,H+0.8);shake(0.25);if(near)snd('hit',ev);return true;
    case 'eboost':{const r=new THREE.Mesh(rockGeo(1.6,1.4,1.6,0.15),eTMat('wall'));r.position.copy(eW(x,y,-1));r.castShadow=true;scene.add(r);eAnim({g:r,life:0.6,fn(a){const k=a.t/0.6;r.position.y=GY(x,y)-1+Math.sin(Math.min(1,k*2)*Math.PI/2)*1.6;r.rotation.y+=0.1;if(k>0.6)r.scale.setScalar(1-(k-0.6)/0.4);}});
      eDebris(x,y,0.3,18,150);if(near)snd('boom',{x,y,vol:0.5});return true;}
    // ----- BA ชาร์จ -----
    case 'ecbon':smoke(x,y,0.3,6,ECOL.dust,1,7,50);if(near)snd('buff',{x,y,vol:0.35});return true;
    case 'ecboff':return true;
    // ----- Stonebreaker: งัดแผ่นหิน → Stand ต่อย (รอยร้าว + คลื่นกระแทก) → แผ่นพุ่ง -----
    case 'esbcast':eDebris(x,y,0.2,14,120);return true;
    case 'esbfire':{
      const s=eState(ev.id);s.sbFollow={aim:[x,y,H,ev.a,ev.pt,1],t:0};
      esbImpact(x,y,H,ev.a,ev.pt,mine);
      if(near){snd('boom',{x,y,vol:0.9});snd('break',{x,y,vol:0.7});}
      return true;}
    case 'esbhit':{
      eDebris(x,y,H,34,260);
      if(H>groundH(x,y)+2.5)eAirWave(eW(x,y,H),eStoneDir(ev.a,ev.pt||0),0.85,'#ffe0a0',0.7);
      else{eWave(x,y,H,90);playFx('earth_impact',x,y,H,{s:1.3});}
      eChunks(x,y,H+1,12,320,6,0.32);FX.flashLight(x,y,H+1,'#ffcf6a',3,12,0.2);
      shake(0.4);if(near)snd('break',ev);return true;}
    case 'esbwall':eDebris(x,y,H,26,240);ring(x,y,'#ffd86b',70,0.4,H);burst(x,y,'#ffe7a0',12,120,0.6,2.2,{h:H+0.8,g:0});shake(0.4);if(near)snd('boom',ev);return true;
    // ----- Tectonic Crush -----
    case 'ewallup':shake(0.35);if(near)snd('boom',ev);return true;
    case 'esmc':{if(near)snd('whoosh',{x,y,vol:0.22});return true;}   // Stone Mark v2: foot lifts (the stomp lands with esmgo)
    case 'esmgo':{eSpikeLineStart(ev);dfCracks(x,y,0.06,40,'#9c8466',0.9);eChunks(x,y,H+0.1,6,160,6,0.12);burst(x,y,ECOL.dust,14,180,0.4,2.6,{h:H+0.1,vh:[0.5,2.5],g:4});ring(x,y,'#d9bf8a',36,0.25,H+0.05);
      if(mine)shake(0.22);if(near)snd('boom',{x,y,vol:0.4});return true;}
    case 'esmend':{eSpikeLineEnd(ev);return true;}
    case 'esmf':{const V3=(a=0,b=0,c=0)=>new THREE.Vector3(a,b,c),o=ev.id!=null?PM3.get(ev.id):null;if(o&&o.g)o.g.updateMatrixWorld(true);
      const st=o&&o.tip?o.tip.getWorldPosition(V3()):eW(ev.x,ev.y,ev.h),end=eW(ev.x2,ev.y2,ev.h2);
      // instant spell line with a few sharp kinks (not straight, "breaks itself a little"); solid gold-brown body + bright core, fades in 0.3 s
      const d=end.clone().sub(st),Lm=d.length(),side=V3(-d.z,0,d.x).normalize(),K=5,kink=[];
      for(let i=0;i<=K;i++){const u=i/K,e=i===0||i===K?0:Math.min(0.45,Lm*0.03)*(0.6+0.4*Math.random());kink.push(st.clone().addScaledVector(d,u).addScaledVector(side,(Math.random()-0.5)*2*e).add(V3(0,(Math.random()-0.5)*e,0)));}
      const path=new THREE.CurvePath();for(let i=0;i<K;i++)path.add(new THREE.LineCurve3(kink[i],kink[i+1]));
      // v4 (user): no white core; a gold-brown body line inside a soft aura that fades out toward its edge (view-facing falloff shader)
      const g=new THREE.Group(),mo=new THREE.MeshBasicMaterial({color:'#c48a34',transparent:true,opacity:1,depthWrite:false,toneMapped:false});
      const auraMat=(col,op,pw)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uC:{value:new THREE.Color(col)},uO:{value:op},uP:{value:pw}},
        vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
        fragmentShader:'uniform vec3 uC;uniform float uO,uP;varying vec3 vN;varying vec3 vV;void main(){float k=pow(abs(dot(normalize(vN),normalize(vV))),uP);gl_FragColor=vec4(uC,k*uO);}'});
      const ma=auraMat('#e2a94a',0.55,2.2),mb=auraMat('#f0c070',0.28,3.0);
      const body=new THREE.Mesh(new THREE.TubeGeometry(path,K*8,0.045,6,false),mo),au1=new THREE.Mesh(new THREE.TubeGeometry(path,K*8,0.17,10,false),ma),au2=new THREE.Mesh(new THREE.TubeGeometry(path,K*8,0.34,10,false),mb);
      for(const m of [au2,au1,body]){m.frustumCulled=false;g.add(m);}au2.renderOrder=1;au1.renderOrder=2;body.renderOrder=3;scene.add(g);
      eAnim({g,life:0.95,end(){g.traverse(m=>{if(m.geometry)m.geometry.dispose();});mo.dispose();ma.dispose();mb.dispose();scene.remove(g);},fn(a){const t=a.t,f=t<0.55?1:Math.max(0,1-(t-0.55)/0.4),pu=1+0.1*Math.sin(t*24);
        mo.opacity=f;ma.uniforms.uO.value=0.55*f*pu;mb.uniforms.uO.value=0.28*f*pu;
        if(f>0.2)for(let k=0;k<2;k++){const w=path.getPoint(Math.random()),q=simOf(w);PARTS.push({x:q.x+rnd(-4,4),y:q.y+rnd(-4,4),h:w.y-GY(q.x,q.y)+rnd(-0.1,0.1),vx:rnd(-20,20),vy:rnd(-20,20),vh:rnd(0.2,0.9),life:0.5,max:0.5,col:Math.random()<0.5?'#e8b45a':'#c9a36a',size:1.4,g:-0.5});}}});
      if(!ev.hit&&ev.h2<0.5)eStoneCrust(ev.x2,ev.y2);
      for(let i=1;i<K;i++){const q=simOf(kink[i]);burst(q.x,q.y,ECOL.dust,3,60,0.35,1.8,{h:kink[i].y-GY(q.x,q.y),vh:[-0.5,1],g:2});}
      const H2=ev.h2-0;burst(ev.x2,ev.y2,'#ffd27a',ev.hit?14:6,160,0.4,2.2,{h:H2,vh:[0,2],g:3});if(ev.hit){eChunks(ev.x2,ev.y2,H2,5,140,6,0.14);ring(ev.x2,ev.y2,'#ffcf6a',34,0.3,Math.max(0.1,H2-1));}
      if(near)snd('zap',{x,y,vol:0.35});if(mine)shake(0.12);return true;}
    case 'epetrify':{eChunks(x,y,H,10,180,8,0.2);burst(x,y,'#9c958a',18,170,0.6,3,{h:H,vh:[0,3],g:4,smoke:true});ring(x,y,'#d9c9a6',50,0.3,0.1);if(near)snd('boom',{x,y,vol:0.45});shake(0.2);return true;}
    case 'ekick':{const c=Math.cos(ev.a),sn=Math.sin(ev.a);eChunks(x+c*30,y+sn*30,H+0.4,8,220,8,0.2);burst(x+c*24,y+sn*24,ECOL.dust,12,200,0.35,2.4,{h:H+0.5,vh:[0,3],g:4});if(mine)shake(0.25);if(near)snd('boom',{x,y,vol:0.4});return true;}
    case 'elaunch':{dfCracks(x,y,0.06,50,'#a98a62',1);eChunks(x,y,0.2,12,220,10,0.24);burst(x,y,ECOL.dust,20,240,0.5,3.2,{h:0.2,vh:[3,9],g:7});ring(x,y,'#e3c690',50,0.3,0.15);
      {const g=rockMesh(0.9,2.2,0.9,0.12,3,eTMat('cliff','#c9b394'));g.position.copy(eW(x,y,-2.2));scene.add(g);eAnim({g,life:0.9,fn(a){const t=a.t;const u=Math.min(1,t/0.18);g.position.y=GY(x,y)+(t<0.18?-2.2+2.6*u*u:t<0.5?0.4:0.4-2.8*((t-0.5)/0.4));}});}
      if(near)snd('boom',{x,y,vol:0.5});shake(0.3);return true;}
    case 'erockthrow':{eRockToHand(ev,ev.lh?'hand_L':'hand_R',1,ev.b?0.06:ev.d||EROCK.pull);if(near)snd('whoosh',{x,y,vol:ev.b?0.5:0.35});
      if(ev.b){const a=ev.a||0,c=Math.cos(a),sn=Math.sin(a),sd=ev.lh?-9:9,mx=x+c*24-sn*sd,my=y+sn*24+c*sd;   // barrage: muzzle flash + dust jet at the fist
        FX.flashSprite(mx,my,H+1.45,'#ffe6b0',0.22,0.9,0.06,1.4);FX.flashSprite(mx,my,H+1.45,'#ffa040',0.28,1.4,0.1,1.2);
        burst(mx,my,ECOL.dust,4,150,0.35,2.2,{h:H+1.4,a,spread:0.7,vh:[-0.5,1],g:1});burst(mx,my,ECOL.glow,2,190,0.16,1.3,{h:H+1.45,a,spread:0.4,vh:[-0.3,0.5],g:0});if(mine)shake(0.1);}
      return true;}   // b = barrage (fast, no pull delay)
    case 'erockfan':{if(near)snd('whoosh',{x,y,vol:0.4});const c=Math.cos(ev.a||0),sn=Math.sin(ev.a||0);burst(x-c*8,y-sn*8,ECOL.dust,5,110,0.35,2.4,{h:H+0.2,vh:[0,1.5],g:2});return true;}   // right click start: little dust at the feet, the rocks follow one by one (erockthrow)
    case 'erreload':{EV.rl.set(ev.id,{t:0});ring(x,y,'#e3c690',60,0.45,Math.max(0.1,H));dfCracks(x,y,0.06,40,'#a98a62',0.5);if(near)snd('buff',{x,y,vol:0.4});return true;}
    case 'erockbar':{if(near){snd('boom',{x,y,vol:0.55});snd('buff',{x,y,vol:0.4});}   // Stone Barrage cast: stomp — ring, cracks, dust + chunks at the feet
      later(0.1,()=>{ring(x,y,'#a8844c',52,0.4,Math.max(0.12,H+0.1));dfCracks(x,y,0.06,62,'#80643a',1.0);
        burst(x,y,ECOL.dust,16,240,0.5,3,{h:Math.max(0.2,H+0.1),vh:[1,4.5],g:6});eChunks(x,y,Math.max(0.2,H+0.1),7,230,7,0.2);if(mine)shake(0.5);});return true;}
    case 'erockboom':{const hh=Math.max(0.2,H),B=ev.b;
      if(B){   // Stone Barrage hit: much bigger — small flash, shock rings, dust, chunks, cracks, small shake (kept soft: 9 of these overlap)
        FX.flashSprite(x,y,hh+0.2,'#ffc870',0.2,1.5,0.1,1.2);
        burst(x,y,ECOL.dust,14,280,0.55,3.4,{h:hh,vh:[1.5,5],g:6});burst(x,y,ECOL.glow,5,300,0.2,1.5,{h:hh,vh:[0,3],g:3,c2:'#ff8a3a'});eChunks(x,y,hh,9,300,7,0.24);
        if(Math.random()<0.4)ring(x,y,'#a8844c',46,0.3,hh);if(H<0.8&&Math.random()<0.4)dfCracks(x,y,0.06,52,'#80643a',1.2);
        const D=me?Math.hypot(x-me.x,y-me.y):1e9;shake(D<260?0.28:D<600?0.14:0);if(near)snd('boom',{x,y,vol:0.6});return true;}
      burst(x,y,ECOL.dust,12,190,0.45,2.8,{h:hh,vh:[1,3.5],g:6});burst(x,y,ECOL.glow,3,200,0.16,1.3,{h:hh,vh:[0,2],g:3});eChunks(x,y,hh,6,190,6,0.17);ring(x,y,'#e3c690',38,0.25,hh);if(H<0.6)dfCracks(x,y,0.06,30,'#a98a62',0.7);if(near)snd('boom',{x,y,vol:0.4});return true;}
    case 'eislecall':EV.icall.push({t:0,x,y,a:ev.a,id:ev.id});if(near)snd('buff',{x,y,vol:0.5});return true;   // Terra Isle: Stand punch
    case 'eisleup':{shake(0.4);if(near)snd('boom',ev);burst(x,y,ECOL.dust,24,260,0.5,3.4,{h:0.3,vh:[2,7],g:7});eChunks(x,y,0.3,10,240,9,0.24);for(let i=0;i<5;i++)smoke(x+rnd(-60,60),y+rnd(-60,60),0.3,2,ECOL.dust,0.7,8,50);return true;}
    case 'erampcall':EV.rcall.push({t:0,x,y,a:ev.a,seed:ev.n,id:ev.id,holo:eRampHolo(ev.n),up:false});if(near)snd('buff',{x,y,vol:0.5});return true;   // Rampart: Stand rises and starts heaving the ground
    case 'erampup':{shake(0.55);if(near)snd('boom',ev);const c=Math.cos(ev.a),sn=Math.sin(ev.a);   // wall yanked up: one heavy burst of dust that clears fast
      for(let i=-4;i<=4;i++){const px=x-sn*i*44,py=y+c*i*44;burst(px,py,ECOL.dust,5,220,0.45,3.4,{h:0.4,vh:[2,7],g:7});eChunks(px,py,0.3,2,220,8,0.22);}
      for(let i=0;i<6;i++)smoke(x-sn*rnd(-100,100),y+c*rnd(-100,100),0.3,2,ECOL.dust,0.7,8,60);
      const R=EV.rcall.find(q=>Math.hypot(q.x-x,q.y-y)<8&&!q.up);if(R){R.up=true;R.tu=R.t;}return true;}
    case 'ecrushw':{const G=makeStand(3.2,true);EV.crush.push({t:0,x,y,a:ev.a,id:ev.id,G});eAppear(x+Math.cos(ev.a)*190,y+Math.sin(ev.a)*190,0,2.4);if(near)snd('buff',{x,y,vol:0.5});return true;}
    case 'ecrush':{const C=EV.crush.find(q=>!q.boom&&Math.hypot(q.x-x,q.y-y)<80);if(C)C.boom=C.t;
      const c=Math.cos(ev.a),s=Math.sin(ev.a);for(let i=-3;i<=3;i++)eDebris(x+c*i*45,y+s*i*45,1+rnd(0,3),10,200);eWave(x,y,0.3,240);eChunks(x,y,2,22,360,8,0.35);
      smoke(x,y,0.5,32,ECOL.dust,2.6,15,220);fxPlay('start/stone_eruption',{x,y,h:0,s:1.4});FX.flashLight(x,y,2,'#ffcf6a',6,22,0.3);ring(x,y,'#ffe7a0',260,0.35,0.3);eWave(x,y,1.5,180);shake(ev.n>=2?1.2:0.8);if(ev.id===NET.myId)hitStop(0.06);if(near){snd('boom',ev);snd('break',ev);}return true;}
    case 'ecrushno':case 'enostand':floatText(x,y,z==='enostand'?'Stand แตกอยู่!':'กำแพงพังหมดแล้ว','#ffcf6a',15,H);return true;
    case 'ehitw':burst(x,y,ECOL.dust,4,80,0.4,2,{h:H,g:5});return true;
    case 'ebreakw':{const n=ev.n===1?30:ev.n===2?20:30;if(ev.n===0){for(let i=0;i<=4;i++)eDebris(lerp(ev.x1,ev.x2,i/4),lerp(ev.y1,ev.y2,i/4),rnd(1,4),8,160);}else eDebris(x,y,ev.n===1?3:0.8,n,220);if(near)snd('break',ev);return true;}
    // ----- Dust Burst: ก้อนหินเหลี่ยม ๆ รวมตัวขึ้นมาสูงระดับหัว → Stand บีบ (หินเล็กลง มีแสง) → ฟุ้งเป็นฝุ่น -----
    case 'edustup':{const st=ev.n,rk=new THREE.Group(),m=eTMat('wall');m.emissive=new THREE.Color('#ff9a3a');m.emissiveIntensity=0;
      for(let i=0;i<8;i++){const b=new THREE.Mesh(rockGeo(rnd(0.5,0.9),rnd(0.5,0.9),rnd(0.5,0.9),0.18),m);b.position.set(rnd(-0.45,0.45),rnd(-0.45,0.45),rnd(-0.45,0.45));b.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));b.castShadow=true;rk.add(b);}
      rk.position.copy(eW(x,y,-1));scene.add(rk);eDebris(x,y,0.2,12,110);
      const dx=ev.x2-x,dy=ev.y2-y,dl=Math.hypot(dx,dy)||1,G=st?makeStand(1.1,false):null;
      // 0–0.3 หินลอยขึ้นระดับหัว • 0.3–0.4 Stand โผล่ • 0.4–0.65 บีบแรง (หินหดเร็ว สั่น ฝุ่นพ่น) • 0.65–1.1 บีบค้าง หินเรืองขึ้นเรื่อย ๆ • 1.1 ฟุ้งเป็นฝุ่น (host)
      eAnim({g:rk,life:DUSTB.v.delay+0.02,end(){if(G)disposeObj(G.g);},fn(a){const t=a.t*(1.1/DUSTB.v.delay),   /* ท่าเดิมยาว 1.1 วิ → บีบตามดีเลย์จริง (ผู้ใช้ 2026-11-15: ปาไวขึ้น) */up=Math.min(1,t/0.28);rk.position.copy(eW(x,y,lerp(-1,1.9,1-Math.pow(1-up,3))));rk.rotation.y+=0.03;
        const hard=t<0.4?0:Math.min(1,(t-0.4)/0.25),hold=t<0.65?0:Math.min(1,(t-0.65)/0.45);rk.scale.setScalar(1-0.25*(1-Math.pow(1-hard,2))-0.06*hold);m.emissiveIntensity=hard*0.5+hold*1.4;
        if(hard>0){const j=(hard<1?0.09:0.035)*(st?1:0.6);rk.position.x+=rnd(-1,1)*j;rk.position.y+=rnd(-1,1)*j;if(hard<1&&Math.random()<0.6)burst(x,y,ECOL.dust,2,90,0.5,2.2,{h:1.9,g:1,smoke:true,grow:1.3});if(Math.random()<0.3)burst(x,y,ECOL.glow,1,40,0.3,1.6,{h:1.9,g:0});}
        if(G){const k=t<0.3?0:Math.min(1,(t-0.3)/0.1);standOp(G,t>1.06?Math.max(0,1-(t-1.06)/0.06):k);G.g.position.copy(eW(x+dx/dl*42,y+dy/dl*42,0.1));G.g.rotation.y=eYaw(x+dx/dl*42,y+dy/dl*42,x,y);standPose(G,{t,squeeze:Math.min(1,hard*1.2),lean:0.15*hard});if(k>0&&!a.ap){a.ap=1;eAppear(x+dx/dl*42,y+dy/dl*42,0,1);}
          if(hard>0&&hard<1&&!a.sq){a.sq=1;shake(mine?0.15:0.05);if(near)snd('hit',{x,y,vol:0.4});}}}});
      if(!st){const o=PM3.get(ev.id);if(o)o.wdT=0.25;}
      return true;}
    case 'edustboom':{const R=ev.r;burst(x,y,'#d8c098',14,R*2.4,0.5,5,{h:1.2,vh:[0.5,2.5],g:-0.3,smoke:true,grow:1.6});burst(x,y,ECOL.dust,14,R*2.2,0.6,2.4,{h:1,vh:[1,3],g:2});eWave(x,y,1.2,R*1.15,'#f0dcb0');if(myPos()&&Math.hypot(myPos().x-x,myPos().y-y)<1100)snd('break',ev);return true;}   // เมฆฝุ่นระเบิดกระจายออกแล้วหาย (ผู้ใช้ 2026-11-18)
    case 'edust':{const w=ev.n?1:0.6;smoke(x,y,1.5,Math.round(32*w),ECOL.dust,2.4,15,ev.r*0.9);burst(x,y,'#d8c098',Math.round(22*w),ev.r,1.2,4,{h:2,g:1,smoke:true,grow:2});eWave(x,y,1.5,ev.r*0.9,'#e8d4a8');
      FX.flashLight(x,y,1.9,'#ffcf6a',2.5*w,10,0.2);eChunks(x,y,1.9,Math.round(10*w),220,3,0.12);shake(0.25);if(near)snd('boom',ev);return true;}
    // ----- Terra Auger -----
    case 'eaugon':smoke(x,y,0.3,6,ECOL.dust,1,6,40);return true;
    case 'eaugoff':{const s=EV.st.get(ev.id);if(s&&s.drill&&s.drill.visible){const q=simOf(s.drill.position);eChunks(q.x,q.y,q.h-GY(q.x,q.y),6,100,2,0.08);}return true;}
    case 'eaugfire':{const s=EV.st.get(ev.id),o=PM3.get(ev.id);if(o)o.wdT=0.25;const from=s&&s.drill&&s.drill.visible?s.drill.position.clone():eW(ev.x2,ev.y2,4);eDrillFly(from,x,y,ev.n,undefined,ev.h);eWindOut(from,eW(x,y,ev.h||0),ev.n);
      ring(x,y,'#ff9a4a',ev.r,0.4,0.15);if(near)snd('whoosh',ev);return true;}
    case 'eaugboom':{const n=ev.n;eDebris(x,y,0.3,16+n*14,ev.r*2);playFx(n===3?'earth_big':'earth_impact',x,y,0.4,{s:ev.r/100});eWave(x,y,0.2,ev.r);
      SHAPES_Q.push({k:'decal',x,y,col:'#000000',s1:ev.r/26,life:5,op:0.75});eChunks(x,y,0.3,6+n*4,240,7,0.24);if(n>=2)FX.flashLight(x,y,0.8,'#ff7a2a',2+n,12,0.3);
      if(n===2){const m=new THREE.Mesh(new THREE.SphereGeometry(ev.r*S3*0.7,8,5,0,Math.PI*2,0,Math.PI/2),eTMat('wall'));m.scale.y=0.25;m.position.copy(eW(x,y,0));scene.add(m);eAnim({g:m,life:4,fn(a){if(a.t>3)m.scale.y=0.25*(1-(a.t-3));}});}
      shake(0.2+n*0.15);if(near)snd('boom',ev);return true;}
    // ----- Wrath -----
    case 'ewrath':{
      dfCracks(x,y,H+.04,62,'#be8b55',1.1);
      burst(x,y,ECOL.dust,8,48,.62,2.1,{h:H+.1,vh:[.5,2.4],g:1});
      if(near)snd('buff',ev);return true;}
    case 'ewlift':{
      ring(x,y,'#c9a16d',132,.34,H+.13);dfCracks(x,y,H+.07,108,'#b48256',1.5);
      eChunks(x,y,H+.25,17,235,8,.29);
      burst(x,y,ECOL.dust,18,210,.52,3.1,{h:H+.12,vh:[.25,2.1],g:3});
      smoke(x,y,H+.15,11,ECOL.dust,.84,7,145);
      if(near){snd('break',ev);snd('whoosh',{x,y,vol:.66});}
      if(mine)shake(1.8);return true;}
    case 'epilthrow':return true;
    case 'epilland':{
      dfCracks(x,y,H+.05,300,'#d8a060',1.4);
      ring(x,y,'#d6a476',380,.39,H+.18);
      shake(near?2:.3);if(near)snd('break',ev);return true;}
    // หินแหลมในบึง Wrath (ผู้ใช้ 2026-11-01): วงเตือนที่พื้น 0.5 วิ → หินแหลมพุ่งขึ้น 3 แท่ง + เศษหิน
    case 'espkw':ring(x,y,'#e0b070',55,0.5,H+0.08);ring(x,y,'#7a5a38',38,0.5,H+0.06);return true;
    case 'espk':eSpikes(x,y,22,4,H);eDebris(x,y,H+0.2,14,120);eWave(x,y,H+0.15,70);if(near)snd('boom',ev);return true;
    case 'ewend':{const s=EV.st.get(ev.id);if(s)s.gopL=0;return true;}
  }
  return false;}
// สว่านพุ่งเฉียงลงจากจุดลอยไปที่เป้า (หมุน + ความร้อนตามระดับ + ลมตามทาง)
// ลมออกตอนปล่อย: วงคลื่นลม 2 ชั้นตามทิศยิง + ลมพุ่งออกรอบตัวสว่าน + ฝุ่นเบา ๆ (แรงขึ้นตามระดับ)
// แหวกอากาศ: วงคลื่นจาง ๆ ตามทิศยิง + เส้นลมแตกออกด้านข้างตลอดแนวทางสั้น ๆ หน้าสว่าน
function eWindOut(from,to,tier){const dir=to.clone().sub(from).normalize(),w=simOf(from),n=tier||1,f2=simOf(from.clone().addScaledVector(dir,1)),dx=f2.x-w.x,dy=f2.y-w.y,dl=Math.hypot(dx,dy)||1,ux=dx/dl,uy=dy/dl;
  for(let i=0;i<12+n*6;i++){const k=rnd(0.3,4),px=w.x+ux*k*20,py=w.y+uy*k*20,sd=Math.random()<0.5?-1:1,sp=rnd(120,220);
    PARTS.push({x:px,y:py,h:w.h+rnd(-0.4,0.4)-(w.h-0.5)*k/6,vx:-uy*sd*sp+ux*60,vy:ux*sd*sp+uy*60,vh:rnd(-0.3,1.2),life:0.28,max:0.28,col:i%3?'#eef2f6':'#ffffff',size:rnd(1.3,2),g:0,drag:3,sh:2});}
  eAirWave(from.clone().addScaledVector(dir,1.6),dir,0.22+0.08*n,'#dfe6ee',0.35);later(0.05,()=>eAirWave(from.clone().addScaledVector(dir,3.4),dir,0.16+0.06*n,'#eef2f6',0.3));
  smoke(w.x,w.y,w.h,1+n,'#ece6da',0.7,4,40);}
// กรวยคลื่นอากาศครอบหัวสว่าน (แหวกอากาศตอนพุ่ง): กรวยเปิดโปร่งแสงชี้ไปข้างหน้า ปลายติดหัวสว่าน บานออกด้านหลัง
function eAirCone(){const m=new THREE.MeshBasicMaterial({color:hdr('#eef4fa',1.2),transparent:true,opacity:0.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),
  c=new THREE.Mesh(new THREE.ConeGeometry(0.75,2,24,1,true),m);c.rotation.x=-Math.PI/2;c.position.z=0.9;c.userData.m=m;return c;}
function eDrillFly(from,x,y,tier,sc,h){const d=makeDrill(),to=eW(x,y,h||0),ac=eAirCone();d.scale.setScalar(sc||1);d.position.copy(from);d.add(ac);scene.add(d);
  eAnim({g:d,life:0.33,fn(a){const k=Math.min(1,a.t/0.32);d.position.copy(from).lerp(to,k*k);d.lookAt(to);ac.rotation.z=0;ac.userData.m.opacity=0.22*Math.min(1,a.t/0.06)*(1-k*0.5);ac.scale.set(1,1+k*0.6,1);d.children[0].rotation.y=a.t*80;drillHeat(d,tier,a.t);const w=simOf(d.position);
    burst(w.x,w.y,tier===3?'#ff6a2a':'#e8e4dc',1,30,0.25,tier===3?2.2:1.6,{h:w.h,g:0});
    for(let i=0;i<3;i++){const an=rnd(0,6.283);PARTS.push({x:w.x+Math.cos(an)*12,y:w.y+Math.sin(an)*12,h:w.h+rnd(-0.3,0.3),vx:Math.cos(an)*140,vy:Math.sin(an)*140,vh:rnd(-0.3,0.8),life:0.2,max:0.2,col:'#f4f6f8',size:1.5,g:0,drag:2,sh:2});}}});}   // อากาศแตกออกรอบตัวตามทาง
// ---------- บึงโคลน (Mud Swamp + บึงจากเสาอัลติ): คลื่นกระเพื่อมจากกลางไปขอบ แล้วพื้นกลายเป็นโคลน (ไม่ใช่วงเวท) ----------
function earthMudZone(ev){const x=ev.x,y=ev.y,r=ev.r,life=ev.t,R=r*S3,zh=ev.h||0;
  for(let i=0;i<3;i++)later(i*0.12,()=>ring(x,y,i?'#6b4c2c':'#a07a50',r*(0.6+i*0.25),0.55,zh+0.08));
  const mt=new THREE.MeshStandardMaterial({map:eTex('mud'),color:'#ffffff',roughness:0.25,metalness:0.1,transparent:true,opacity:0,depthWrite:false});
  const m=new THREE.Mesh(new THREE.CircleGeometry(1,48),mt);m.rotation.x=-Math.PI/2;m.position.copy(eW(x,y,zh+0.04));m.scale.setScalar(0.01);m.receiveShadow=true;scene.add(m);
  eAnim({g:m,life,fn(a){const k=Math.min(1,a.t/0.55);m.scale.setScalar(Math.max(0.01,R*(1-Math.pow(1-k,2))));mt.opacity=0.92*Math.min(1,a.t/0.3)*(a.t>life-0.6?Math.max(0,(life-a.t)/0.6):1);
    if(a.t>0.4&&Math.random()<r/500){const q=rnd(0,6.283),rr=r*Math.sqrt(Math.random())*0.9;ring(x+Math.cos(q)*rr,y+Math.sin(q)*rr,'#7a5a38',rnd(14,30),0.6,0.07);burst(x+Math.cos(q)*rr,y+Math.sin(q)*rr,'#6b4c2c',2,25,0.5,2,{h:0.1,vh:[1,2],g:6});}}});}
// ขาจมโคลน (สถานะ bit 524288)
function earthMudSink(o,fm,x,y){if(!(fm&524288))return;o.g.position.y-=0.45;if(Math.random()<0.15)burst(x+rnd(-12,12),y+rnd(-12,12),'#6b4c2c',1,25,0.5,2,{h:0.15,vh:[0.5,1.5],g:5});}
// ---------- HUD ใต้เป้าเล็ง ----------
// ค่าเวลาใน snapshot ปัดขึ้นเป็นวินาที → นับถอยเองบนเครื่องให้แถบลื่น (อยู่ในช่วง v-1..v เสมอ)
const ESM={};
function eSmooth(k,v){const n=performance.now()/1000;let o=ESM[k];if(!o||v!==o.v||n-o.n>0.3)o=ESM[k]={v,t:v,n};else{o.t=Math.max(v-1,o.t-(n-o.n));o.n=n;}return v>0?Math.max(0,o.t):0;}
// เอฟเฟกต์แถบโล่ (ใช้ร่วมทั้งแถบล่าง + โค้งกลาง): HP ลด = ช่องที่หายแฟลชขาว + เศษหินกระเด็น + สั่น • ต่ำ ≤30% = รอยร้าว + สั่นยิบ ๆ + ฝุ่นร่วง
// เศษหินเก็บตำแหน่งเป็น "สัดส่วน HP" q (+ ฝั่ง sd ของโค้ง) → แต่ละแถบแปลงเป็นพิกัดเอง
const ESF={v:-1,t:-9,a:0,b:0,ch:[],tk:0};
function eShieldFx(v){const n=performance.now()/1000;
  if(ESF.v>=0&&v<ESF.v){ESF.t=n;ESF.a=v/300;ESF.b=ESF.v/300;}
  ESF.v=v;
  for(let i=ESF.ch.length-1;i>=0;i--)if(n-ESF.ch[i].t0>ESF.ch[i].l)ESF.ch.splice(i,1);
  const ag=n-ESF.t;return {n,sh:0,fl:ag<0.35?1-ag/0.35:0,a:ESF.a,b:ESF.b};}
function eChips(F,pos,sc){for(const c of ESF.ch){const t=F.n-c.t0,[px,py]=pos(c.q,c.sd);cx.globalAlpha=clamp(1-t/c.l,0,1);
  diaPath(px+c.vx*t*sc,py+(c.vy*t+(c.dk?0:320)*t*t)*sc,c.z*sc);cx.fillStyle=c.dk?'#5a4630':'#d2a46a';cx.fill();}cx.globalAlpha=1;}
// แถบโล่ Stand มุมซ้ายล่าง แบบ Reinhardt: ช่องหินเอียงติดกัน 15 ช่อง (ช่องละ 20 HP) บนกรอบหินมืด • แตก = ช่องว่าง + แดงจาง ๆ ไล่เติมตามเวลาที่ Stand กลับมา
function eShieldSegs(x,y,w,A){const n=15,g=2,sk=3,h=10,sw=(w-sk-g*(n-1))/n,brk=A[0]>0,k=brk?0:clamp(A[7]/300,0,1)*n,rc=brk?clamp(1-eSmooth('stb',A[0])/Math.max(1,ERV.standOff),0,1)*n:0,
    lo=k/n<=0.3,F=eShieldFx(brk?0:A[7]|0);
  cx.save();cx.translate(F.sh,0);
  cx.beginPath();cx.moveTo(x+sk-3,y-3);cx.lineTo(x+w+3,y-3);cx.lineTo(x+w-sk+3,y+h+3);cx.lineTo(x-3,y+h+3);cx.closePath();   // กรอบหิน
  cx.fillStyle='rgba(0,0,0,0.35)';cx.fill();
  for(let i=0;i<n;i++){const f=clamp((brk?rc:k)-i,0,1),fw=(sw+sk)*f,jt=false,jx=jt?Math.sin(F.n*31+i*7.3)*0.8:0,jy=jt?Math.cos(F.n*27+i*3.1)*0.6:0,sx=x+i*(sw+g)+jx,yy=y+jy,
      pg=()=>{cx.beginPath();cx.moveTo(sx+sk,yy);cx.lineTo(sx+sw+sk,yy);cx.lineTo(sx+sw,yy+h);cx.lineTo(sx,yy+h);cx.closePath();};
    pg();cx.fillStyle='rgba(0,0,0,0.45)';cx.fill();
    if(f>0){cx.save();pg();cx.clip();cx.fillStyle=brk?'rgba(255,110,80,0.4)':lo?'#ff8a5a':'#f4f1ea';cx.fillRect(sx,yy,fw,h);
      cx.restore();}
    if(F.fl>0&&!brk&&i/n<F.b&&(i+1)/n>F.a){pg();cx.fillStyle='rgba(255,246,220,'+(0.85*F.fl)+')';cx.fill();}   // ช่องที่เพิ่งหายแฟลช
    if(f<=0||brk){pg();cx.strokeStyle=brk?'rgba(255,110,80,0.5)':'rgba(255,255,255,0.18)';cx.lineWidth=1;cx.stroke();}}
  eChips(F,q=>[x+q*w,y+h/2],1);cx.restore();}
// ตัวเลข HP โล่เหนือแถบ: ตัวใหญ่ = ที่เหลือ • ตัวเล็ก = /300 (แตก = 0 สีแดง)
function eShieldNum(x,y,A){const v=A[0]>0?0:A[7]|0,col=A[0]>0?'#ff8a6a':v/300>0.3?'#ffffff':'#ff8a5a';cx.textAlign='left';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,0.75)';
  cx.font='600 17px Kanit,sans-serif';cx.strokeText(String(v),x,y);cx.fillStyle=col;cx.fillText(String(v),x,y);const w=cx.measureText(String(v)).width;
  cx.font='500 11px Kanit,sans-serif';cx.strokeText('/300',x+w+3,y);cx.fillStyle='rgba(246,230,176,0.75)';cx.fillText('/300',x+w+3,y);}
// โค้งโล่กลางจอ แบบ Reinhardt: ช่องหินเอียง 15 ช่องบนแถบหินมืด เรียงเป็นโค้งเหนือเป้าเล็ง (หดจากสองปลายเข้ากลาง) + ตัวเลข HP ใต้ยอดโค้ง • ขนาดตามความสูงจอ
function eShieldArc(x,y,v){const s=Math.max(0.72,SH/1080),R=250*s,cy=y-205*s+R,sp=0.62,n=15,ga=0.012,th=Math.max(8,12*s),sk=0.012,k=clamp(v/300,0,1),half=k*n/2,
    lo=k<=0.3,col=lo?'#ff8a5a':'#f4f1ea',da=(2*sp-ga*(n-1))/n,F=eShieldFx(v);
  cx.save();cx.translate(F.sh*1.4,0);
    for(let i=0;i<n;i++){const a0=-Math.PI/2-sp+i*(da+ga),a1=a0+da,d=Math.abs(i-(n-1)/2),f=d?clamp(half-(d-0.5),0,1):clamp(half*2,0,1),jt=false,
      ox=x+(jt?Math.sin(F.n*31+i*7.3)*0.9:0),oy=cy+(jt?Math.cos(F.n*27+i*3.1)*0.7:0),r0=R-th/2,r1=R+th/2,pg=()=>{cx.beginPath();cx.arc(ox,oy,r1,a0+sk,a1+sk);cx.arc(ox,oy,r0,a1,a0,true);cx.closePath();};
    pg();cx.fillStyle='rgba(0,0,0,0.35)';cx.fill();
    if(f>0){cx.globalAlpha=0.35+0.65*f;cx.fillStyle=col;cx.fill();cx.globalAlpha=1;}
    else{cx.strokeStyle='rgba(255,255,255,0.18)';cx.lineWidth=1;cx.stroke();}
    if(F.fl>0&&F.b>Math.max(0,(2*d-1)/n)&&F.a<(2*d+1)/n){pg();cx.fillStyle='rgba(255,246,220,'+(0.85*F.fl)+')';cx.fill();}}   // ช่องที่เพิ่งหายแฟลช
  eChips(F,(q,sd)=>{const a=-Math.PI/2+sd*q*sp;return [x+Math.cos(a)*R,cy+Math.sin(a)*R];},s*1.4);cx.restore();
  const fz=Math.round(Math.max(20,28*s)),ty=y-205*s+th/2+fz+4;cx.textAlign="center";cx.font="600 "+fz+'px Kanit,sans-serif';cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,0.7)';
  cx.strokeText(String(v),x,ty);cx.fillStyle=k>0.3?'#ffffff':'#ff8a5a';cx.fillText(String(v),x,ty);
  cx.fillStyle='rgba(255,255,255,0.85)';cx.fillRect(x-1.5,y-1.5,3,3);}   // จุดกลางเล็ก ๆ แทนเป้าเล็งที่ซ่อน
function drawEarthHud(x,y,A,me){
  {const o=PM3.get(me.id),ride=(A[4]|0)===2;if(o){if(ride&&!o.eSurfT0)o.eSurfT0=performance.now();else if(!ride)o.eSurfT0=0;}   // Rock Surf ride time left: ring round the reticle (user 2026-12-07), timed on this client from the ride start
    if(ride&&o&&o.eSurfT0)drawReticleTimer(cx,x,y,Math.min(58,SH*.12),1-(performance.now()-o.eSurfT0)/(ESURF.v.t*1000));}
  const y0=y+70;cx.textAlign='center';cx.font='600 15px Kanit,sans-serif';let row=0;
  const txt=()=>{};const _txtOld=(s,col)=>{const yy=y0+row*22;row++;cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,0.75)';cx.strokeText(s,x,yy);cx.fillStyle=col;cx.fillText(s,x,yy);};
  const arc=(k,col,r)=>{cx.lineWidth=6;cx.strokeStyle='rgba(0,0,0,0.6)';cx.beginPath();cx.arc(x,y,r,-Math.PI/2,Math.PI*1.5);cx.stroke();cx.strokeStyle=col;cx.beginPath();cx.arc(x,y,r,-Math.PI/2,-Math.PI/2+k*Math.PI*2);cx.stroke();};
  // แถบเวลาไหลลด (แทนตัวเลขวินาที)
  const bar=(k,col)=>{const w=190,h=8,yy=y0+row*22-12;row++;cx.fillStyle='rgba(0,0,0,0.6)';cx.fillRect(x-w/2-2,yy-2,w+4,h+4);
    const g=cx.createLinearGradient(0,yy,0,yy+h);g.addColorStop(0,'#fff0b0');g.addColorStop(1,col);cx.fillStyle=g;cx.fillRect(x-w/2,yy,w*clamp(k,0,1),h);
    cx.strokeStyle='rgba(217,180,90,0.7)';cx.lineWidth=1;cx.strokeRect(x-w/2-0.5,yy-0.5,w+1,h+1);};
  if(A[0]>0)txt('🪨 Stand แตก — กลับมาใน '+A[0]+' วิ','#ffb07a');
  if(me&&me.sh&&!A[0])eShieldArc(x,y,A[7]|0);   // ถือโล่: เป้าเล็งซ่อน → โค้ง HP โล่ + ตัวเลข
  // (เอาแถบชาร์จ BA ออกแล้ว — ผู้ใช้ 2026-11-15)
  if(A[2]>0){const t=A[2],tier=t>=4.5?3:t>=2?2:1;arc(Math.min(1,t/4.5),['#c9ccd2','#ffb24a','#ff5a2a'][tier-1],40);
    for(const m of [2/4.5,1]){const a=-Math.PI/2+m*Math.PI*2;cx.fillStyle='#fff';cx.fillRect(x+Math.cos(a)*40-2,y+Math.sin(a)*40-2,4,4);}
    txt('Terra Auger ระดับ '+tier,'#ffd86b');}
  // อัลติ Wrath: เวลาเหลือเป็นแถบ (บนฟ้า 5 วิ / สว่าน 10 วิ) • สว่านเหลือ = เม็ดเพชร 5 เม็ด
  if(A[3]===1&&A[13]?.[0]>=WRATH_READY_T){txt('🗿 คลิกซ้ายยืนยันจุดทุ่มเสา','#ffd86b');bar(eSmooth('wsky',A[5])/E_WRS.aimT,'#e8a040');}
  if(A[8])txt('กดซ้ำ = Crush','#ffc27a');   // ช่องคาถามีเส้นเวลารอบขอบอยู่แล้ว → เหลือคำใบ้สั้น ๆ
}

// ---------- TDM rework (user 2026-12-04): Mud Cone + Rock Surf visuals ----------
// Mud Swamp: slap the ground with both hands (slap lands at 0.38 s = host warn)
CANIM.mudslap={two:1,d:1.0,st:0,tr:null,k:[[0.26,-2.6,-0.3,0,-0.15,-2.6,0.3,0,0.08,'s'],[0.38,-0.7,-0.25,0,0.35,-0.7,0.25,0,-0.4,'i'],[0.48,-0.75,-0.25,0,0.33,-0.75,0.25,0,-0.38,'s'],[0.62,-1.35,-0.2,0,0.22,-1.35,0.2,0,-0.25,'o'],[1,-0.4,-0.25,0,0.02,-0.4,0.25,0,0,'s']],
  j:[[0.26,0.1,0.1,0.2,0,0,0.08,-0.08],[0.38,1.6,1.6,0.3,-0.9,-0.9,0.22,-0.22],[0.48,1.6,1.6,0.3,-0.9,-0.9,0.22,-0.22],[0.62,1.1,1.1,0.2,-0.6,-0.6,0.18,-0.18],[1,0.1,0.1,0.4,0,0,0.08,-0.08]]};   // v3 (user 2026-12-07): both arms up over the head, rise on the toes → slam both palms down into a deep knee crouch (0.38 s = host warn) → hold → push both hands forward along the ground (sends the wave) → settle
SKANIM.mudswamp='mudslap';
const ESURF_MUDB=40;   // mud half-width right at the hands (wider start)
// long mud triangle: apex at the hands, widens forward, rounded wobbly edges (Chaikin-smoothed outline), glossy wet surface
// Mud Swamp v3 wave crest (user 2026-12-07): one curling mud wave across the cone, local +x = forward, z = side (-1..1),
// unit size (scaled by the spread width / height each frame). Profile = steep front face with a curled lip, long back slope.
let _eMudCG=null,_eMudCM=null;
function eMudCrest(){if(!_eMudCG){const PR=[[-0.95,0],[-0.65,0.3],[-0.35,0.66],[-0.1,0.92],[0.15,1.0],[0.32,0.82],[0.36,0.55],[0.24,0.42],[0.3,0.2],[0.38,0]],NS=24,pos=[],uv=[],idx=[];
    for(let j=0;j<=NS;j++){const z=-1+2*j/NS,tp=1-Math.pow(Math.abs(z),4),wob=1+0.08*Math.sin(z*9);
      for(let i=0;i<PR.length;i++){const [u,h]=PR[i];pos.push(u*(0.6+0.4*tp),h*tp*wob,z);uv.push(i/(PR.length-1),j/NS*3);}}
    const n=PR.length;for(let j=0;j<NS;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+n;idx.push(a,b,a+1,a+1,b,b+1);}
    _eMudCG=new THREE.BufferGeometry();_eMudCG.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));_eMudCG.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));_eMudCG.setIndex(idx);_eMudCG.computeVertexNormals();_eMudCG.userData.keep=true;
    const tx=eTex('mud').clone();tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.needsUpdate=true;
    _eMudCM=new THREE.MeshStandardMaterial({map:tx,color:'#b08a5e',roughness:0.25,metalness:0.1,side:THREE.DoubleSide});_eMudCM.userData.keep=true;}
  const m=new THREE.Mesh(_eMudCG,_eMudCM);m.castShadow=true;return m;}
function earthMudCone(ev){const x=ev.x,y=ev.y,a=ev.a||0,len=ev.r||280,ang=ev.n||0.3,life=ev.t||5,H=ev.h||0,R=eRng((Math.random()*1e9)|0),tn=Math.tan(ang),W=len*tn;
  // coarse outline in (forward u, side w): rounded back at the hands, left edge, bulging far edge, right edge
  const b0=ESURF_MUDB,side=[];for(let k=0;k<=8;k++){const u=len*k/8,lobe=(k%2?1:-1)*(10+R()*8)*Math.min(1,k/2);side.push([u+(R()-0.5)*10,b0+u*tn+lobe]);}   // alternate out/in = water-like scallops
  const far=[];for(let k=1;k<6;k++){const t=k/6,w=lerp(W+b0,-(W+b0),t);far.push([len+18+Math.sin(t*Math.PI)*14+(k%2?10:-6),w*0.92]);}
  let pts=[[-16,0],[-8,-b0*0.8],...side.map(([u,w])=>[u,-w]),...far.slice().reverse().map(([u,w])=>[u,-w]).reverse(),...side.slice().reverse(),[-8,b0*0.8]];
  for(let it=0;it<3;it++){const q=[];for(let k=0;k<pts.length;k++){const A=pts[k],B=pts[(k+1)%pts.length];q.push([A[0]*0.75+B[0]*0.25,A[1]*0.75+B[1]*0.25],[A[0]*0.25+B[0]*0.75,A[1]*0.25+B[1]*0.75]);}pts=q;}
  const c=Math.cos(a),s=Math.sin(a),o=eW(x,y,H+0.05),cu=len*0.45,toW=(u,w)=>eW(x+c*u-s*w,y+s*u+c*w,H+0.05),pos=[],uv=[],idx=[];
  const push=(u,w)=>{const p=toW(u,w);pos.push(p.x-o.x,p.y-o.y,p.z-o.z);uv.push(u/160,w/160);};
  // rings from the middle out to the border: interior vertices let the surface ripple (wave rolls from the hands to the tip)
  const NR=7,n=pts.length,U=[];push(cu,0);U.push(cu);
  for(let r=1;r<=NR;r++){const f=r/NR;for(const [u,w] of pts){const uu=cu+(u-cu)*f,ww=w*f;push(uu,ww);U.push(uu);}}
  for(let k=0;k<n;k++)idx.push(0,1+k,1+(k+1)%n);
  for(let r=1;r<NR;r++){const a0=1+(r-1)*n,a1=1+r*n;for(let k=0;k<n;k++){const k2=(k+1)%n;idx.push(a0+k,a1+k,a1+k2,a0+k,a1+k2,a0+k2);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const P0=Float32Array.from(pos),PA=g.attributes.position,edge=i=>i>=1+(NR-1)*n;
  const tex=eTex('mud').clone();tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.needsUpdate=true;
  const mt=new THREE.MeshStandardMaterial({map:tex,color:'#ffffff',roughness:0.22,metalness:0.12,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
  // v3: the swamp appears behind the rolling wave: vertices past the wave front are folded back onto it (no clip plane: it hid the first cast)
  if(ev.warm)mt.dispose=()=>{};   // warm-up copy: keep its shader program alive for the first real cast
  const m=new THREE.Mesh(g,mt);m.position.copy(o);m.receiveShadow=true;m.renderOrder=2;scene.add(m);const y0=o.y;
  const crest=eMudCrest(),WD=0.45;crest.rotation.y=-a;scene.add(crest);   // the wave of mud (crest) that rolls from the hands to the far edge in WD s
  const frontAt=t=>{const k=Math.min(1,t/WD);return -20+(len+46)*(1-Math.pow(1-k,2.2));};
  // slap splash at the hands, then a wave of mud rolls out to the tip
  burst(x,y,ECOL.mud,16,200,0.5,3,{h:H+0.2,vh:[2,5],g:9});ring(x,y,'#a07a50',40,0.35,H+0.08);
  eAnim({g:crest,life:WD+0.25,fn(A){const t=A.t,fu=frontAt(t),half=Math.max(ESURF_MUDB,ESURF_MUDB+fu*tn)*1.05,P=toW(Math.min(fu,len+20),0),dn=t<WD?1:Math.max(0,1-(t-WD)/0.25);
      crest.position.copy(P);crest.scale.set(0.9+0.4*Math.min(1,t/0.15),(0.35+0.75*Math.min(1,t/0.1))*dn+0.001,half*S3);
      if(t<WD)for(let i=0;i<3;i++){const w=rnd(-1,1)*half,px=x+c*fu-s*w,py=y+s*fu+c*w;burst(px,py,Math.random()<0.6?ECOL.mud:'#3f2c1c',1,60,0.5,2.6,{h:H+0.5,vh:[1.5,4],g:10});}
      if(t>=WD&&!A.sp){A.sp=1;for(let i=0;i<8;i++){const w=rnd(-1,1)*half,px=x+c*(len+10)-s*w,py=y+s*(len+10)+c*w;burst(px,py,ECOL.mud,4,90,0.55,2.8,{h:H+0.3,vh:[2,5],g:10});}}}});
  eAnim({g:m,life,fn(A){const e=Math.min(1,A.t/WD);
    // no sinking under the floor (it z-fought with the ground and popped in patches): the mud stays on top and 'comes up' through the bulge + fade-in
    // wave: a swell rolls from the hands to the tip during the rise, then small slow ripples stay on the surface
    // wave = a soft bulge riding the spreading edge (same clock as the spread, so it never runs ahead of the mud), fading out;
    // afterwards only very gentle slow ripples. Normals every frame (cheap) so the shading does not pop.
    if(A.t<life-0.6){const front=frontAt(A.t),fade=1-_sm((A.t-0.7)/0.6),rip=0.02*Math.min(1,A.t/1.2);
      for(let i=0;i<PA.count;i++){const du=U[i]-front,bulge=du<0?Math.exp(-du*du/2600):Math.exp(-du*du/500),sw=bulge*0.15*fade+Math.sin(U[i]*0.05-A.t*2.2)*rip;
        const sh=(Math.min(U[i],front)-U[i])*S3;PA.setXYZ(i,P0[i*3]+c*sh,P0[i*3+1]+(edge(i)?sw*0.5:sw),P0[i*3+2]+s*sh);}PA.needsUpdate=true;g.computeVertexNormals();}
    mt.opacity=0.93*_sm(A.t/0.12)*(A.t>life-0.6?Math.max(0,(life-A.t)/0.6):1);
    if(A.t>0.45&&Math.random()<0.35){const u=rnd(0.1,0.95)*len,w=rnd(-0.85,0.85)*(u*tn+ESURF_MUDB),bx=x+c*u-s*w,by=y+s*u+c*w;ring(bx,by,'#7a5a38',rnd(10,22),0.6,H+0.07);if(Math.random()<0.4)burst(bx,by,ECOL.mud,2,25,0.5,2,{h:H+0.1,vh:[1,2],g:6});}},end(){tex.dispose();}});}
// Backflip after kicking the rock away (round 6, user: smoother + legs apart + crouch on landing).
// Lasts the real air time (host sends it in ea[6]). Turn uses smootherstep over 8%..90% so it is upright before touching down.
// Rotates the whole body around its waist (YXZ so the flip axis is the body's own side axis). Legs never together:
// right knee tucked to the chest, left leg trailing lower and straighter.
const _sm=x=>{x=clamp(x,0,1);return x*x*x*(x*(6*x-15)+10);};
function eSurfFlip(o,p,A,s,z0,now){const t=now/1000,dur=Math.max(0.5,A[6]||0.9);if(s.flip0==null)s.flip0=t;const u=clamp((t-s.flip0)/dur,0,1);
  // spin starts at full speed and slows gently (user 2026-12-04), still ~25 deg short when the feet touch (finished in eSurfLand) (user 2026-12-04, spinEase js/72)
  const sx=clamp((u-0.01)/0.84,0,1),turn=0.94*spinEase(sx,SPINB),ang=-Math.PI*2*turn,tuck=Math.sin(Math.PI*Math.pow(clamp(u/0.86,0,1),0.7)),c=0.95,open=_sm((u-0.75)/0.2);
  s.fAng=ang;o.clFlip=1;const g=o.g;   // cloth: same flip mode as Dash 2 (js/49 CLF, user 2026-12-07)
  g.rotation.order='YXZ';g.rotation.x=ang;const yaw=g.rotation.y,dy=c-c*Math.cos(ang),dz=-c*Math.sin(ang);g.position.x+=Math.sin(yaw)*dz;g.position.z+=Math.cos(yaw)*dz;g.position.y+=dy;
  const R=o.armR.rotation,L=o.armL.rotation,up=1-_sm(u/0.25);   // arms swing up to throw the flip, hug the shins in the turn, open for the landing
  R.x=lerp(lerp(-1.0,-2.7,up),-0.9,tuck*(1-up))*(1-open)+(-0.5)*open;R.z=lerp(-0.25,-0.9,open);L.x=lerp(lerp(-0.9,-2.5,up),-1.2,tuck*(1-up))*(1-open)+(-0.4)*open;L.z=lerp(0.3,0.85,open);
  o.b.rotation.x=0.4*tuck;o.b.position.y-=0.08*tuck;
  if(o.legs){o.legs[0].rotation.x=-1.75*tuck;o.legs[1].rotation.x=-0.55*tuck+0.25*(1-tuck)*(u<0.5?1:0);o.legs[0].rotation.z=-0.1*tuck;o.legs[1].rotation.z=0.16*tuck;}
  if(typeof dpKnees==='function')dpKnees(o,1.95*tuck,0.6*tuck);o.slHead=0;frostSlideHead(o);if(o.ring)o.ring.visible=false;
  if(u<0.12&&Math.random()<0.6)burst(p.x,p.y,ECOL.dust,1,60,0.5,2.4,{h:z0+0.2,vh:[0.5,2],g:3});}
// landing: the knees soak up the fall (fast down, slow back up), body tips forward, arms out for balance (0.45 s)
function eSurfLand(o,s,now){const t=now/1000;if(s.land0==null)s.land0=t;const u=clamp((t-s.land0)/0.45,0,1),c=u<0.22?_sm(u/0.22):1-_sm((u-0.22)/0.78);
  if(s.fAng!=null){const k=_sm(Math.min(1,(t-s.land0)/0.16)),a=s.fAng+(-Math.PI*2-s.fAng)*k,g=o.g,cc=0.95;   // land still tilted, finish the turn while the knees soak
    if(k<1){g.rotation.order='YXZ';g.rotation.x=a;const yaw=g.rotation.y,dz=-cc*Math.sin(a);g.position.x+=Math.sin(yaw)*dz;g.position.z+=Math.cos(yaw)*dz;g.position.y+=cc-cc*Math.cos(a);}
    else{g.rotation.x=0;g.rotation.order='XYZ';s.fAng=null;}}
  o.b.position.y-=0.34*c;o.b.rotation.x+=0.32*c;
  if(o.legs){o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,-0.55,c);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,0.3,c);o.legs[0].rotation.z=lerp(o.legs[0].rotation.z,-0.12,c);o.legs[1].rotation.z=lerp(o.legs[1].rotation.z,0.12,c);}
  if(typeof dpKnees==='function')dpKnees(o,1.45*c,1.1*c);
  const R=o.armR.rotation,L=o.armL.rotation;R.x=lerp(R.x,-0.7,c);R.z=lerp(R.z,-0.8,c);L.x=lerp(L.x,-0.6,c);L.z=lerp(L.z,0.8,c);}
// Rock Surf: stone slab under the feet, rider in a sideways surf stance (knees bent, arms out), nose follows the pitch
const ESURFV={len:1.5,wid:0.9,dep:0.75,yaw:1.3,lift:0.1};
// rock board (user 2026-12-04): bigger, lumpy rounded rock (not a long slab), flat top to stand on, plain colours (light warm top, darker cool bottom)
function eSurfRockGeo(){if(ETEX.surfG)return ETEX.surfG;const g=new THREE.IcosahedronGeometry(1,4),P=g.attributes.position,C=new Float32Array(P.count*3),v=new THREE.Vector3(),S=ESURFV;
  const top=new THREE.Color('#c9ad84'),side=new THREE.Color('#9b7f5b'),bot=new THREE.Color('#5d4a38'),tmp=new THREE.Color();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);
    const lump=1+0.1*Math.sin(v.x*3.1+1.3)*Math.sin(v.z*2.6+0.4)+0.07*Math.sin(v.y*4.3+v.x*2.2)+0.05*Math.sin(v.z*6.1-v.y*3.7);   // bumps
    v.multiplyScalar(lump);v.x*=S.wid;v.z*=S.len*(1-0.12*Math.max(0,v.x*v.x));v.y*=S.dep;
    if(v.y>0)v.y*=0.12;   // flat standing top with a soft rim
    P.setXYZ(i,v.x,v.y,v.z);
    const k=clamp(v.y/(S.dep*0.12),-1,1);if(k>0.25)tmp.copy(side).lerp(top,Math.min(1,(k-0.25)/0.5));else tmp.copy(bot).lerp(side,clamp((k+1)/1.25,0,1));
    const n=0.94+0.06*Math.sin(v.x*9+v.z*7);C[i*3]=tmp.r*n;C[i*3+1]=tmp.g*n;C[i*3+2]=tmp.b*n;}
  g.translate(0,-S.dep*0.1,0);g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();ETEX.surfG=g;return g;}
function eSurfBoard(s){if(s.surf)return s.surf;if(!ETEX.surfM){ETEX.surfM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.9,metalness:0});ETEX.surfM.userData.keep=true;}
  const outer=new THREE.Group(),m=new THREE.Mesh(eSurfRockGeo(),ETEX.surfM);m.castShadow=m.receiveShadow=true;outer.add(m);outer.rotation.order='YXZ';scene.add(outer);s.surf=outer;return outer;}
function eSurfView(o,p,A,s,z0,dt,now){if(p.al&&A[4]===3){if(s.surf)s.surf.visible=false;eSurfFlip(o,p,A,s,z0,now);return;}s.flip0=null;if(o.g.rotation.x){o.g.rotation.x=0;o.g.rotation.order='XYZ';}
  if(p.al&&A[4]===4){if(s.surf)s.surf.visible=false;eSurfLand(o,s,now);return;}s.land0=null;s.fAng=null;const on=p.al&&A[4]>0;
  s.sfK=(s.sfK||0)+((on?1:0)-(s.sfK||0))*Math.min(1,dt*(on?14:20));
  if(!on&&!s.surf)return;
  const B=eSurfBoard(s);B.visible=on;if(!on)return;
  const a=p.a,riding=A[4]===2,pitch=A[6]||0,k=s.sfK,t=now/1000;
  // board: pops out of the ground while mounting, then glides under the feet
  const rise=riding?1:Math.min(1,k);B.position.copy(eW(p.x,p.y,z0+ESURFV.lift-0.02-0.9*(1-rise)));B.rotation.y=Math.atan2(Math.cos(a),Math.sin(a));B.rotation.x=-pitch*0.8;B.rotation.z=Math.sin(t*9)*0.04*(riding?1:0);
  // rider: whole body turned sideways, knees bent, arms out for balance, head looks where we go
  o.g.position.y+=ESURFV.lift*k;o.g.rotation.y+=ESURFV.yaw*k;
  const R=o.armR.rotation,L=o.armL.rotation,bob=Math.sin(t*8)*0.04;
  const sw=Math.sin(t*2.3),sw2=Math.sin(t*2.3+0.7);   // v2 (user 2026-12-07 'Earth looks odd': stiff T-pose arms for the 4 s ride): lower, relaxed arms that keep balancing
  R.x=lerp(R.x,-0.6+0.12*sw2,k);R.z=lerp(R.z,-0.8+0.22*sw+bob,k);L.x=lerp(L.x,-0.15-0.1*sw,k);L.z=lerp(L.z,0.6-0.2*sw2-bob,k);   // arms out along the ride for balance (right = front side)
  o.b.rotation.x=lerp(o.b.rotation.x,0.38,k);o.b.rotation.z=lerp(o.b.rotation.z,-0.12+bob+0.06*sw,k);o.b.position.y-=(0.24+bob)*k;   // sideways stance, crouched, upper body bent down
  if(o.legs){o.legs[0].rotation.x=-0.45*k;o.legs[1].rotation.x=0.1*k;o.legs[0].rotation.z=-0.38*k;o.legs[1].rotation.z=0.32*k;}   // body turned sideways: right leg = front (toward the ride) out + deep bend, left leg = back, braced
  if(typeof dpKnees==='function')dpKnees(o,1.1*k,0.35*k);
  o.slHead=-ESURFV.yaw*0.8*k;frostSlideHead(o);
  // spray of grit and dust off the tail + a dust wake
  if(riding){const fx=Math.cos(a),fy=Math.sin(a),bx=p.x-fx*22,by=p.y-fy*22,bh=z0;
    for(let i=0;i<2;i++)PARTS.push({x:bx+rnd(-8,8),y:by+rnd(-8,8),h:bh+rnd(0,0.2),vx:-fx*rnd(80,200)+rnd(-60,60),vy:-fy*rnd(80,200)+rnd(-60,60),vh:rnd(1,3),life:0.45,max:0.45,col:i?'#c9a878':'#8f7a5c',size:rnd(1.2,2.2),g:7});
    if(Math.random()<0.5)burst(bx,by,ECOL.dust,1,40,0.9,4,{h:bh,vh:[0.2,1],g:-0.2,smoke:true,grow:1.6});
    if(z0<0.4&&Math.random()<0.4)SHAPES_Q.push({k:'decal',x:p.x,y:p.y,col:'#000000',s1:0.7,life:1.2,op:0.4});}}

// ---------- Stone Mark v2 VFX (user 2026-12-07): spike line along the ground + big sharp spike on the hit ----------
// small sharp spikes pop up one after another behind the moving head (tilted, ragged, dark rugged stone), crumble back down after
// ~0.5 s = the tail; dust + chunks fly off the head. Hit = one big jagged spike (2.6 m) + 4 smaller around it erupt in 0.08 s,
// hold, then sink. Miss / wall = a medium spike. Head runs on the client at the host speed and stops where the host says.
const ESPK={gap:13,life:0.55,geo:[],mat:null,lines:new Map()};
function eSpikeGeo(i){if(ESPK.geo[i])return ESPK.geo[i];const g=new THREE.ConeGeometry(1,1,6,4,false);const P=g.attributes.position,R=eRng(91+i*13);
  for(let k=0;k<P.count;k++){const y=P.getY(k);if(y>0.49)continue;const j=0.22*(0.6-y);P.setX(k,P.getX(k)*(1+(R()-0.5)*j*2));P.setZ(k,P.getZ(k)*(1+(R()-0.5)*j*2));P.setY(k,y+(R()-0.5)*0.06);}
  g.translate(0,0.5,0);g.computeVertexNormals();g.userData.keep=true;return ESPK.geo[i]=g;}
function eSpikeMat(){if(!ESPK.mat){ESPK.mat=eTMat('pillar','#c2a984');ESPK.mat.userData.keep=true;}return ESPK.mat;}
function eSpike(x,y,h,ht,r,tilt,a,rise,hold,sink){const m=new THREE.Mesh(eSpikeGeo((Math.random()*6)|0),eSpikeMat());m.castShadow=true;
  m.position.copy(eW(x,y,h-0.05));m.rotation.set(tilt*Math.cos(a+1.57),Math.random()*6.28,tilt*Math.sin(a+1.57));scene.add(m);
  eAnim({g:m,life:rise+hold+sink,fn(A){const t=A.t;let k;if(t<rise){const u=t/rise;k=1-(1-u)*(1-u)*(1-u);}else if(t<rise+hold)k=1;else k=Math.max(0,1-(t-rise-hold)/sink);
    m.scale.set(r*(0.6+0.4*k),ht*k+0.001,r*(0.6+0.4*k));}});return m;}
function eSpikeLineStart(ev){const key=ev.id+'|'+ev.n;ESPK.lines.set(key,{x:ev.x,y:ev.y,a:ev.a,s:ev.s,l:ev.l,d:0,last:-ESPK.gap,stop:null,end:null,id:ev.id});}
function eSpikeLineEnd(ev){const L=ESPK.lines.get(ev.id+'|'+ev.n);const stop=L?Math.hypot(ev.x-L.x,ev.y-L.y):0;if(L){L.stop=stop;L.end=ev;}else eSpikeBig(ev);}
function eSpikeBig(ev){const x=ev.x,y=ev.y,H=ev.h||0,hit=!!ev.hit;
  if(hit){eSpike(x,y,H,3.0,0.6,0.08,0,0.07,0.9,0.35);for(let i=0;i<6;i++){const a=i*1.05+Math.random()*0.5,r=rnd(14,24);eSpike(x+Math.cos(a)*r,y+Math.sin(a)*r,H,rnd(0.9,1.7),0.28,0.5,a,0.09+i*0.015,0.7,0.3);}
    dfCracks(x,y,0.06,60,'#7f6a50',1.2);eChunks(x,y,H+1,12,280,8,0.22);burst(x,y,ECOL.dust,22,260,0.5,3,{h:H+0.2,vh:[1,5],g:6,smoke:true});ring(x,y,'#d9bf8a',60,0.3,H+0.08);
    if(typeof snd==='function')snd('break',{x,y,vol:0.6});shake(0.3);}
  else{eSpike(x,y,H,1.2,0.32,0.2,0,0.08,0.45,0.3);eChunks(x,y,H+0.4,5,160,6,0.14);burst(x,y,ECOL.dust,10,160,0.4,2.4,{h:H+0.1,vh:[0.5,2],g:5});}}
// warm-up once on the first view frame (training has no countdown warm-up): real swamp + spike far off the map, so shReady
// does not hide the first real cast while its shader links. The countdown warm-up (js/51 WARM.reg.earth) covers matches.
let _eWarmed=0;
function eSpikeLines(dt){if(!_eWarmed){_eWarmed=1;try{earthMudCone({x:WARM_X,y:WARM_Y,a:0,r:120,n:0.3,t:0.4,h:0,warm:1});eSpike(WARM_X,WARM_Y,0,1,0.2,0.2,0,0.05,0.3,0.05);}catch(e){console.warn('earth warm',e);}}
  for(const [k,L] of ESPK.lines){const c=Math.cos(L.a),s=Math.sin(L.a),lim=L.stop!=null?L.stop:L.l;
    const nd=Math.min(lim,L.d+L.s*dt);
    for(let d=L.last+ESPK.gap;d<=nd;d+=ESPK.gap){L.last=d;const j=rnd(-6,6),px=L.x+c*d-s*j,py=L.y+s*d+c*j,gh=0;
      eSpike(px,py,gh,rnd(0.55,0.9),rnd(0.13,0.18),rnd(0.3,0.55),L.a+Math.PI,0.05,ESPK.life,0.25);   // main spike leaning back along the run
      const sd=Math.random()<0.5?-1:1;eSpike(px-s*sd*9,py+c*sd*9,gh,rnd(0.25,0.42),rnd(0.08,0.11),rnd(0.5,0.8),L.a+sd*1.57,0.06,ESPK.life*0.8,0.2);   // small side shard tilted outward
      if(Math.random()<0.6)burst(px,py,ECOL.dust,2,60,0.35,2,{h:0.1,vh:[0.5,1.8],g:4});if(Math.random()<0.35)eChunks(px,py,0.2,1,90,4,0.07);}
    L.d=nd;
    if(L.stop!=null&&L.d>=L.stop-0.01){ESPK.lines.delete(k);if(L.end)eSpikeBig(L.end);}
    else if(L.stop==null&&L.d>=L.l+200)ESPK.lines.delete(k);}}   // lost end event: give up
// Terra Isle HP bar (user 2026-12-10: minimal, no outline): thin bar just above the top, fades with distance. Called from drawHUD (js/38)
function eIsleHud(me){if(!EV||!EV.es)return;for(const o of EV.es.values()){if(o.k!==5||o.ih===undefined)continue;
  const d=me?Math.hypot(o.x-me.x,o.y-me.y)/20:0;if(d>70)continue;const s=toScreen(o.x,o.ih+0.45,o.y);if(!s||s[0]<0||s[0]>SW||s[1]<0||s[1]>SH)continue;
  const a=d<45?1:1-(d-45)/25,W=Math.round(clamp(140-d*1.6,48,110)),H=4,x=s[0]-W/2,y=s[1],f=clamp((o.ihp??100)/100,0,1);
  cx.fillStyle=`rgba(20,14,8,${0.45*a})`;cx.fillRect(x,y,W,H);cx.fillStyle=`rgba(232,200,140,${0.95*a})`;cx.fillRect(x,y,W*f,H);}}
