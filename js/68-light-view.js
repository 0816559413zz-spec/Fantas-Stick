// =====================================================================
//  สายแสง ✨ ภาพฝั่งเครื่องผู้เล่น (รอบแรก 2026-11-16 — ภาพชั่วคราวตามสเปก designs/light.md รอผู้ใช้ดู/สั่งแก้)
//  snapshot p.lt = [คริสตัลกับตัว, คู่หู id|'P'(ปริซึม)|0, จุดลิงก์ [x,y]|0, คริสตัลที่ได้จากคนอื่น, ลำแสง (-1 ชาร์จ / 1+n ยิง / 0),
//                   Empower, Dash พร้อม, วงฮีล [x,y,n]|0, กับดัก [x,y,arm]|0, ความยาวลำ, มุมลำ, กางโล่,
//                   ชาร์จ BA, มุมก้มเงย, อัลติ [phase,time,ally,homeX,homeY,homeH,shot,finish]|0, โล่คู่หู]
// =====================================================================
const LGV={st:new Map(),fx:[],empA:{}};
// โล่รังผึ้ง: กระเบื้องหกเหลี่ยม (ขนาด s) วงชั้น k = คริสตัล 1/2/3 → 7/19/37 แผ่น • โค้งรอบตัวรัศมี R
const LGSH={stepOut:0.13,stepHide:0.095,s:0.42,gap:0.035,R:1.25,bend:0,open:0.05,hitT:0.45,brkT:0.6};
// ระดับโล่ (ผู้ใช้ 2026-11-16): 1 ชิ้น = รังผึ้งวง 2 (19 แผ่น) • 2 ชิ้น = วง 4 ตัดแถวบนให้สูงเท่าระดับ 3 • 3 ชิ้น = กำแพงยาว 13×6 แถว (เดินถือไปได้)
const LGSH_L=[null,...[q=>Math.max(Math.abs(q[0]),Math.abs(q[1]),Math.abs(q[0]+q[1]))<=2,q=>Math.max(Math.abs(q[0]),Math.abs(q[1]),Math.abs(q[0]+q[1]))<=4&&q[1]<=3,q=>Math.abs(q[0]+q[1]/2)<=6.1&&q[1]>=-2&&q[1]<=3].map(f=>{
  const out=[],sz=LGSH.s+LGSH.gap;for(let q=-9;q<=9;q++)for(let r=-4;r<=4;r++){if(!f([q,r]))continue;out.push({x:sz*Math.sqrt(3)*(q+r/2),y:sz*1.5*r,d:Math.hypot(q+r/2,r*0.866)});}
  const m=Math.max(...out.map(t=>t.d));for(const t of out)t.u=t.d/m;return out.sort((a,b)=>a.d-b.d);})];
const _lgM4=new THREE.Matrix4(),_lgQ=new THREE.Quaternion(),_lgSV=new THREE.Vector3(),_lgS=new THREE.Vector3(),_lgC=new THREE.Color(),_lgC2=new THREE.Color();
function lgGlowTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,240,190,1)');g.addColorStop(.35,'rgba(255,170,40,0.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);}
// ร่างแสงนีออน: ซ้อนเมชเรืองแสงทับตัวละคร (ใช้ geometry/skeleton เดิม ไม่แตะวัสดุที่แชร์กัน)
function lgNeon(o,k){
  if(!(k>0.01)){if(o.lgNeon)for(const m of o.lgNeon)m.visible=false;return;}
  if(!o.lgNeon){o.lgNeon=[];o.lgNeonM=new THREE.MeshBasicMaterial({color:hdr('#ffd77a',0.7),transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false});
    const src=[];o.g.traverse(m=>{if(m.isMesh&&!m.userData.lgNeon&&!m.userData.lgEo&&m.visible)src.push(m);});
    for(const m of src){const n=m.isSkinnedMesh?new THREE.SkinnedMesh(m.geometry,o.lgNeonM):new THREE.Mesh(m.geometry,o.lgNeonM);if(m.isSkinnedMesh)n.bind(m.skeleton,m.bindMatrix);
      n.userData.lgNeon=1;n.position.copy(m.position);n.quaternion.copy(m.quaternion);n.scale.copy(m.scale).multiplyScalar(1.03);n.renderOrder=5;n.frustumCulled=false;m.parent.add(n);o.lgNeon.push(n);}}
  o.lgNeonM.opacity=k;for(const m of o.lgNeon)m.visible=true;}
// ระหว่างบัฟ Empower (ผู้ใช้ 2026-11-17 ขอให้รู้ชัดว่ากำลังบัฟ): ตัวเรืองนีออนทองจาง ๆ เป็นจังหวะ • ห่วงแสงหมุนเหนือหัว • แสงแฟลร์ปลายไม้ • คริสตัลมีหางแสง
// Empower Light on = gold outline round our body (user 2026-12-07), same hull trick as Blazeform (js/33 blzOutline)
const lgEmpOlMat=new THREE.MeshBasicMaterial({color:'#ffd35a',side:THREE.BackSide,depthWrite:false,toneMapped:false});lgEmpOlMat.userData.keep=true;
lgEmpOlMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+String.fromCharCode(10)+'transformed+=normalize(normal)*.06;');};
function lgEmpOutline(o,on){
  if(on&&!o.lgEo){const hulls=[];o.g.traverse(m=>{const u=m.userData;if(m.isMesh&&m.visible&&m.material&&!m.material.transparent&&!u.lgNeon&&!u.lgOl&&!u.lgEo&&!u.natOutline&&!u.blzOut&&!u.wtOl&&!u.eOl&&!u.smkOut&&!u.whlOut)hulls.push(m);});   // whole avatar incl. the cloth robe (the robe covers the body hull)
    o.lgEo=hulls.map(m=>{const c=m.isSkinnedMesh?new THREE.SkinnedMesh(m.geometry,lgEmpOlMat):new THREE.Mesh(m.geometry,lgEmpOlMat);if(m.isSkinnedMesh)c.bind(m.skeleton,m.bindMatrix);c.userData.lgEo=true;c.renderOrder=997;c.frustumCulled=false;m.parent.add(c);return {m,c};});}
  for(const {m,c} of o.lgEo||[]){c.visible=on&&m.visible;if(on){c.position.copy(m.position);c.quaternion.copy(m.quaternion);c.scale.copy(m.scale);}}
  if(on)lgEmpOlMat.color.setRGB(1,.8+.08*Math.sin(performance.now()/110),.32);}
const LG_EMP_YAW=40*Math.PI/180;   // = readyStance default yaw (js/35)
function lgEmpFx(S,o,on,now,dt){   // ผู้ใช้ 2026-11-17: ไม่มีมงกุฎ ไม่เปลี่ยนสีตัว/ผ้าคลุม → ประกายทองหมุนวนลอยขึ้นรอบตัว + แฟลร์ปลายไม้ + หางคริสตัล
  S.empK=clamp((S.empK||0)+(on?dt/0.3:-dt/0.4),0,1);const k=S.empK;
  if(!S.eMo&&k>0){const T=LGV.glowT||(LGV.glowT=lgGlowTex());S.eMo=[];
    for(let i=0;i<22;i++){const g=new THREE.Sprite(new THREE.SpriteMaterial({map:T,color:hdr(i%3?'#ffd36a':'#fff4c8',1.5),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
      g.userData={ph:Math.random(),a:Math.random()*6.283,sp:0.5+Math.random()*0.5,r:0.45+Math.random()*0.3,s:0.07+Math.random()*0.07};scene.add(g);S.eMo.push(g);}
    S.eTip=new THREE.Sprite(new THREE.SpriteMaterial({map:T,color:hdr('#ffe08a',1.6),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
    S.eTr=[];for(let i=0;i<3*6;i++){const g=new THREE.Sprite(new THREE.SpriteMaterial({map:T,color:hdr('#ffc04a',1.2),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(g);S.eTr.push(g);}
    S.eH=[[],[],[]];scene.add(S.eTip);}
  if(!S.eMo)return;const vis=k>0.01&&o.g.visible;S.eTip.visible=vis;
  const P0=o.g.position;
  for(const g of S.eMo){const d=g.userData;g.visible=vis;if(!vis)continue;
    const u=(d.ph+now/1000*d.sp*0.55)%1,a=d.a+u*4.2,r=d.r*(1-0.35*u);   // ขึ้นจากเท้าถึงเหนือหัว หมุนเกลียว วงแคบลงตอนบน
    g.position.set(P0.x+Math.cos(a)*r,P0.y+0.1+u*2.3,P0.z+Math.sin(a)*r);
    g.scale.setScalar(d.s*(1+0.4*Math.sin(now/90+d.a))*k);g.material.opacity=k*Math.sin(u*Math.PI)*0.95;}
  if(vis){if(o.tipW){S.eTip.position.copy(o.tipW);S.eTip.scale.setScalar((0.45+0.12*Math.sin(now/70))*k);S.eTip.material.opacity=0.9*k;}else S.eTip.visible=false;}
  for(let c=0;c<3;c++){const cr=S.cr&&S.cr[c],H=S.eH[c];if(cr&&cr.visible&&vis){H.unshift(cr.position.clone());if(H.length>6)H.pop();}else H.length=0;
    for(let j=0;j<6;j++){const g=S.eTr[c*6+j],P=H[j+1];g.visible=!!P&&vis;if(g.visible){g.position.copy(P);g.scale.setScalar(0.32*(1-j/6));g.material.opacity=0.7*k*(1-j/6);}}}}
// แกนลำแสง BA (ผู้ใช้ 2026-11-17 "ลำดูจาง"): แกนขาวร้อนตรงกลาง + ประกายวิ่งไปตามลำ + แฟลร์ตรงปลาย → อ่านออกบนแมพสว่าง
// รอยไหม้บนผนัง: q = จุดชน (null = ไม่ได้ชนแล้ว → ค้างจางใน 1 วิ) • โตตามเวลาที่ยิงค้างจุดเดิม
function lgWallBurn(S,q,nrm,w,now,dt){
  if(!S.bHot){const T=LGV.glowT||(LGV.glowT=lgGlowTex());S.bHot=new THREE.Mesh(new THREE.CircleGeometry(1,32),new THREE.MeshBasicMaterial({map:T,color:hdr('#ffa830',1.8),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
    S.bHotR=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({map:T,color:hdr('#fff4d0',1.6),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));scene.add(S.bHot,S.bHotR);
    const sm=new THREE.MeshBasicMaterial({color:hdr('#ffe2a0',1.4),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),pg=new THREE.PlaneGeometry(1,1).translate(0.5,0,0);
    S.wSp=[];for(let i=0;i<10;i++){const G=new THREE.Group(),m=new THREE.Mesh(pg,sm.clone());G.add(m);G.userData={m,a:i/10*Math.PI*2+Math.random()*0.4,ph:Math.random()};scene.add(G);S.wSp.push(G);}}
  if(q){if(!S.wQ||S.wQ.distanceTo(q)>0.6)S.wT=0;S.wQ=(S.wQ||new THREE.Vector3()).copy(q);S.wN=(S.wN||new THREE.Vector3()).copy(nrm);S.wW=w;S.wT=(S.wT||0)+dt;S.wOff=0;}
  else if(S.wQ&&!S.wOff)S.wOff=now;
  const fade=!S.wQ?0:S.wOff?Math.max(0,1-(now-S.wOff)/1000):1;
  if(fade<=0){S.bHot.visible=S.bHotR.visible=false;for(const G of S.wSp)G.visible=false;S.wQ=null;S.wT=0;return;}
  const P=S.wQ,N=S.wN,gw=0.6+0.9*Math.min(1,(S.wT||0)/2),W=S.wW||0.1,live=!S.wOff;
  for(const m of [S.bHot,S.bHotR]){m.visible=true;m.position.copy(P);m.lookAt(P.clone().add(N));}
  S.bHot.scale.setScalar((0.4+W*1.8)*gw*(live?0.92+0.12*Math.sin(now/45):1));S.bHot.material.opacity=fade;
  S.bHotR.scale.setScalar((0.15+W*0.8)*gw);S.bHotR.material.opacity=fade*(live?1:0.6);
  for(let i=0;i<S.wSp.length;i++){const G=S.wSp[i],d=G.userData;G.visible=live;if(!live)continue;if(i%2){G.visible=false;continue;}const u=(d.ph+now/320)%1,L=(0.22+W*1.6)*(0.4+u)*gw;   // แสงสาดเป็นพัดไปตามผนัง
    G.position.copy(P).addScaledVector(N,0.02);G.lookAt(P.clone().add(N));G.rotateZ(d.a+0.3*Math.sin(now/500+i));d.m.position.x=u*L*0.5;d.m.scale.set(L*(1-u*0.5),0.03+W*0.15*(1-u),1);d.m.material.opacity=0.55*(1-u)*fade;}}
// เศษคริสตัลทองแตกจากตัวศัตรู (พูลเล็ก ๆ ต่อผู้ยิง)
function lgShardSpawn(S,b,fwd,side,up){
  if(!S.shd){S.shd=[];const g=new THREE.OctahedronGeometry(0.09,0);g.scale(0.6,1.7,0.6);const m=new THREE.MeshBasicMaterial({color:'#ffcf4a',transparent:true,depthWrite:false});for(let i=0;i<18;i++){const c=new THREE.Mesh(g,m.clone());c.visible=false;c.userData={t:1};scene.add(c);S.shd.push(c);}}
  const c=S.shd.find(x=>x.userData.t>=1)||S.shd[0],d=c.userData;d.t=0;d.v=fwd.clone().multiplyScalar(-(1+Math.random()*2.5)).addScaledVector(side,(Math.random()-0.5)*8).addScaledVector(up,1.5+Math.random()*3.5);d.r=new THREE.Vector3(Math.random()*12,Math.random()*12,0);
  c.position.copy(b).addScaledVector(fwd,-0.1);c.visible=true;c.scale.setScalar(0.8+Math.random()*0.7);}
function lgShardTick(S,dt){if(!S.shd)return;for(const c of S.shd){const d=c.userData;if(d.t>=1){c.visible=false;continue;}d.t+=dt/0.55;d.v.y-=9*dt;c.position.addScaledVector(d.v,dt);c.rotation.x+=d.r.x*dt;c.rotation.z+=d.r.y*dt;c.material.opacity=1-d.t*d.t;}}
function lgBaCore(S,on,a,b,fwd,w,now){
  if(!S.bC){S.bC=lgTube(new THREE.MeshBasicMaterial({color:hdr('#fffbe8',1.7),transparent:true,opacity:0.8,blending:THREE.AdditiveBlending,depthWrite:false}),1);S.bC.renderOrder=6;
    const T=LGV.glowT||(LGV.glowT=lgGlowTex());S.bSp=[];for(let i=0;i<10;i++){const g=new THREE.Sprite(new THREE.SpriteMaterial({map:T,color:hdr(i%2?'#ffe9a8':'#ffc24a',1.8),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));g.userData={ph:i/10,o:Math.random()*6.283};scene.add(g);S.bSp.push(g);}
    S.bEnd=new THREE.Sprite(new THREE.SpriteMaterial({map:T,color:hdr('#fff0c0',2.2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(S.bEnd);
    const rm=c=>new THREE.MeshBasicMaterial({color:hdr(c,1.8),transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    S.bR=[new THREE.Mesh(new THREE.TorusGeometry(1,0.06,6,48,Math.PI*1.55),rm('#ffd36a')),new THREE.Mesh(new THREE.TorusGeometry(0.72,0.045,6,40,Math.PI*1.2),rm('#fff1c0'))];for(const r of S.bR)scene.add(r);}
  if(!on){for(const r of S.bLR||[])r.visible=false;for(const r of S.mR||[])r.visible=false;}
  S.bC.visible=S.bEnd.visible=on;for(const g of S.bSp)g.visible=on;const hitK=on?(S.bHitK|0):0,wall=hitK>0;for(const r of S.bR)r.visible=false;   // TDM 2026-12-04: no rings on the laser, only on the final burst
  const bdt=Math.min(0.05,Math.max(0,(now-(S.bNow||now))/1000));S.bNow=now;lgShardTick(S,bdt);if(hitK!==1)lgWallBurn(S,null,null,0,now,bdt);if(hitK!==2&&S.hitO){lgNeon(S.hitO,0);S.hitO=null;}if(!on)return;
  const len=a.distanceTo(b),side=new THREE.Vector3().crossVectors(fwd,new THREE.Vector3(0,1,0)).normalize(),up=new THREE.Vector3().crossVectors(side,fwd).normalize();
  // ลำเต้นเป็นจังหวะ + ร้อนแล้วลำเปลี่ยน (ผู้ใช้ 2026-11-17): ใกล้เต็ม = แกนออกส้มขาว ลำสั่น ประกายร้อนแตกจากปากลำ
  const hk=clamp(((S.bHeat||0)-0.6)/0.4,0,1),pl=1+0.05*Math.sin(now/150)+0.02*Math.sin(now/53);   // calmer beam (user 2026-11-23)S.bPulse=pl;
  if(hk>0){const j=w*0.35*hk;const o=side.clone().multiplyScalar((Math.random()-0.5)*j).addScaledVector(up,(Math.random()-0.5)*j);a=a.clone().add(o.clone().multiplyScalar(0.3));b=b.clone().add(o);
    if(Math.random()<hk*0.5){const x=a.x/S3+MW/2,y=a.z/S3+MH/2;burst(x,y,Math.random()<0.5?'#ffb070':'#ff8a3a',2,120,0.25,1.8,{h:a.y,vh:[0,3],g:4});}}
  lgAim(S.bC,a,b);S.bC.scale.x=S.bC.scale.y=w*0.32*pl*(1+0.25*hk)*(1+0.04*Math.sin(now/35));S.bC.material.color.copy(hdr('#fffbe8',1.15)).lerp(hdr('#ff8a30',1.0),hk);S.bC.material.opacity=0.6;

  // ขั้นตามจำนวนคริสตัล (ผู้ใช้ 2026-11-17): 1 = แกน+แสงฟุ้ง • 2 = + วงแสงวิ่งรอบลำ • 3 = + ประกายวิ่งตามลำ + ปลายลำใหญ่ขึ้น • วงที่ปากลำโตและเพิ่มชั้นตามขั้น
  const st=S.bSt||0;
  for(const g of S.bSp){g.visible=st>=3;if(!g.visible)continue;const d=g.userData,u=(d.ph+now/450)%1,ang=d.o+u*9,r=w*1.3;
    g.position.copy(a).addScaledVector(fwd,u*len).addScaledVector(side,Math.cos(ang)*r).addScaledVector(up,Math.sin(ang)*r);g.scale.setScalar(0.12+w*0.6);g.material.opacity=Math.min(1,(1-u)*3)*0.9;}
  if(!S.bLR){const m=new THREE.MeshBasicMaterial({color:hdr('#ffe2a0',1.0),transparent:true,opacity:0.6,blending:THREE.AdditiveBlending,depthWrite:false});S.bLR=[];for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(1,0.05,6,32),m);scene.add(r);S.bLR.push(r);}
    const mm=c=>new THREE.MeshBasicMaterial({color:hdr(c,1.15),transparent:true,opacity:0.7,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    S.mR=[new THREE.Mesh(new THREE.TorusGeometry(1,0.045,6,40,Math.PI*1.5),mm('#ffd36a')),new THREE.Mesh(new THREE.TorusGeometry(1,0.035,6,40,Math.PI*1.2),mm('#fff1c0'))];for(const r of S.mR)scene.add(r);}
  for(let k=0;k<S.bLR.length;k++){const r=S.bLR[k];r.visible=false;if(!r.visible)continue;const u=((now/900)+k/S.bLR.length)%1;r.position.copy(a).addScaledVector(fwd,u*len);r.lookAt(r.position.clone().add(fwd));r.scale.setScalar(w*(2.2+0.6*Math.sin(u*Math.PI)));r.material.opacity=0.55*Math.sin(u*Math.PI);}
  for(let k=0;k<2;k++){const r=S.mR[k];r.visible=false;if(!r.visible)continue;r.position.copy(a);r.lookAt(a.clone().add(fwd));r.rotateZ((k?-1:1)*now/(k?140:200));r.scale.setScalar((0.32+0.1*k)*(0.8+0.25*st)*(1+0.06*Math.sin(now/60+k)));}
  S.bEnd.position.copy(b);const eK=(S.bSt||0)>=3?1.4:1;
  if(hitK===1){   // ชนกำแพง/พื้น (ผู้ใช้ 2026-11-17): รอยไหม้เรืองทองโตขึ้นยิ่งยิงนาน ค้าง ~1 วิหลังหยุด + แสงสาดออกเป็นพัดไปตามผนัง + ประกาย + ควันจาง
    S.bEnd.material.color.copy(hdr('#fff0c0',1.4));S.bEnd.scale.setScalar((0.5+w*1.8)*(0.85+0.25*Math.sin(now/40)));
    const ex=b.x/S3+MW/2,ey=b.z/S3+MH/2,gnd=b.y-GY(ex,ey)<0.35,nrm=gnd?new THREE.Vector3(0,1,0):new THREE.Vector3(-fwd.x,0,-fwd.z).normalize();
    const q=gnd?b.clone():b.clone().addScaledVector(fwd,-0.4);if(gnd)q.y=GY(ex,ey)+0.03;else S.bEnd.position.copy(q);lgWallBurn(S,q,nrm,w*eK,now,bdt);   // จุดชนจริงจมในกล่องผนังนิดหน่อย → ดึงรอยไหม้/แสงออกมาหน้าผนัง
    if(!S.bSpkT||now-S.bSpkT>55){S.bSpkT=now;const qq=b.clone().addScaledVector(fwd,-0.15),x=qq.x/S3+MW/2,y=qq.z/S3+MH/2,ba=Math.atan2(fwd.z,fwd.x)+Math.PI;
      burst(x,y,Math.random()<0.5?'#ffe08a':'#ffb347',4,220,0.4,3,{h:qq.y+0.05,vh:[1.5,5],g:9,a:ba,spread:1.5});if(Math.random()<0.35)burst(x,y,'#a89a88',1,30,0.9,5,{h:qq.y,vh:[0.6,1.4],g:-0.6});}
    LREQ.push({x:b.x,y:b.y,z:b.z,col:'#ffb847',int:1.0,dist:4});}
  else if(hitK===2){   // ชนศัตรู (ผู้ใช้ 2026-11-17): จุดแสงบนตัว + เศษคริสตัลทองแตกกระเด็นกลับ ไม่มีวง
    S.bEnd.material.color.copy(hdr('#ffe7a8',1.2));S.bEnd.scale.setScalar((0.55+w*1.6)*eK*(0.8+0.3*Math.sin(now/30)));
    {let hit=null,bd=1.3;for(const [,po] of PM3){if(!po||!po.g||po===S.me)continue;const d=Math.hypot(po.g.position.x-b.x,po.g.position.z-b.z);if(d<bd){bd=d;hit=po;}}   // ตัวที่โดนเรืองทองตอนลำแตะ (เห็นชัดจากมุมคนยิง)
      if(S.hitO&&S.hitO!==hit)lgNeon(S.hitO,0);S.hitO=hit;if(hit)lgNeon(hit,0.3+0.12*Math.sin(now/45));}
    if(!S.shdT||now-S.shdT>65){S.shdT=now;for(let k=0;k<(st>=3?3:2);k++)lgShardSpawn(S,b,fwd,side,up);const x=b.x/S3+MW/2,y=b.z/S3+MH/2;burst(x,y,'#ffe08a',2,160,0.3,2.2,{h:b.y,vh:[0.5,3],g:6,a:Math.atan2(fwd.z,fwd.x)+Math.PI,spread:1.2});}
    LREQ.push({x:b.x,y:b.y,z:b.z,col:'#ffd36a',int:0.8,dist:3});}
  else{   // สุดระยะ (ผู้ใช้ 2026-11-17 แบบลำน้ำ): ลูกแสงขาว + วงนีออนทอง 2 วงหมุนสวนกัน ลำไม่บานที่ปลาย
    S.bEnd.material.color.copy(hdr('#fffbe8',1.5));S.bEnd.scale.setScalar((0.45+w*1.8)*eK*(0.9+0.15*Math.sin(now/50)));
    const R=0.22+w*1.9;for(let k=0;k<2;k++){const r=S.bR[k];r.position.copy(b);r.lookAt(b.clone().add(fwd));r.rotateZ((k?-1:1)*now/(k?160:220));r.scale.setScalar(R*(k?1:1)*(1+0.06*Math.sin(now/70+k)));}}}
// คริสตัลหรี่ตอนร้อนเกิน (วัสดุแชร์ทุกคน → โคลนเป็นของคริสตัลชุดนี้ครั้งแรกที่ต้องใช้) • sp = แวบสว่างตอนชาร์จเสร็จ
function lgCrDim(S,k,sp){if(!S.crOwn&&k<=0&&sp<=0)return;S.crOwn=1;
  for(const c of S.cr)c.traverse(m=>{if(!m.material)return;if(!m.userData.lgB){m.material=m.material.clone();m.userData.lgB={op:m.material.opacity,ei:m.material.emissiveIntensity};}
    const B=m.userData.lgB;m.material.opacity=B.op*(1-0.75*k);if(B.ei!==undefined)m.material.emissiveIntensity=B.ei*(1-0.85*k)*(1+2*sp);});}
// ลำแสงตอนบัฟ Empower (ผู้ใช้ 2026-11-17): คลื่นวงแหวนวิ่งไปตามลำ + เส้นพลังพุ่งออกจากลำแล้วโค้งกลับเข้าลำ (เหมือนพลังล้นจนแตกออก)
function lgEmpBeam(S,on,a,b,fwd,w,now){
  if(!on&&!S.ew)return;
  if(!S.ew){S.ew=[];S.ea=[];const tm=new THREE.MeshBasicMaterial({color:hdr('#ffe2a0',1.2),transparent:true,opacity:0.6,blending:THREE.AdditiveBlending,depthWrite:false});
    for(let k=0;k<4;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(1,0.06,6,28),tm);r.visible=false;scene.add(r);S.ew.push(r);}
    S.eaM=new THREE.MeshBasicMaterial({color:hdr('#ffd77a',1.5),transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false});}
  if(!on){for(const r of S.ew)r.visible=false;for(const m of S.ea)m.visible=false;return;}
  const len=a.distanceTo(b),side=new THREE.Vector3().crossVectors(fwd,new THREE.Vector3(0,1,0)).normalize(),up=new THREE.Vector3().crossVectors(side,fwd).normalize();
  for(let k=0;k<S.ew.length;k++){const r=S.ew[k],u=((now/700)+k/S.ew.length)%1;r.visible=true;r.position.copy(a).addScaledVector(fwd,u*len);r.lookAt(r.position.clone().add(fwd));r.scale.setScalar(w*(1.7+0.8*Math.sin(u*Math.PI)));r.material.opacity=0.6*Math.sin(u*Math.PI);}
  if(!S.eaT||now-S.eaT>90||len<S.eaLen-0.05){S.eaT=now;S.eaLen=len;for(const m of S.ea){m.geometry.dispose();scene.remove(m);}S.ea.length=0;
    for(let k=0;k<5;k++){const u0=Math.random()*0.8,du=0.05+Math.random()*0.12,ang=Math.random()*Math.PI*2,h=w*2.5+0.25+Math.random()*0.45,dir=side.clone().multiplyScalar(Math.cos(ang)).addScaledVector(up,Math.sin(ang));
      const p0=a.clone().addScaledVector(fwd,u0*len),p1=a.clone().addScaledVector(fwd,(u0+du*0.5)*len).addScaledVector(dir,h),p2=a.clone().addScaledVector(fwd,(u0+du)*len);
      const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0,p1,p2),12,0.03,5,false),S.eaM);m.frustumCulled=false;scene.add(m);S.ea.push(m);}}
  for(const m of S.ea)m.visible=true;S.eaM.opacity=0.6+0.4*Math.random();}
// คริสตัลนีออนล้วน (ไม่ใช่แก้ว) สำหรับ Sanctum: แกนเรืองทอง + ขอบเส้นขาวทอง
function lgNeonCrystal(scale){   // ผู้ใช้ 2026-11-17 รอบ 2: ทรงคริสตัลหกเหลี่ยม (แท่ง + ยอดแหลมบน/ล่าง) เหลี่ยมเห็นแสง + แกนเรือง + ขอบทอง + แสงฟุ้ง + ห่วงแสงรอบเอว
  if(!LGV.ncGeo){LGV.ncGeo=new THREE.LatheGeometry([new THREE.Vector2(0,-1),new THREE.Vector2(0.36,-0.42),new THREE.Vector2(0.36,0.42),new THREE.Vector2(0,1.15)],6);LGV.ncGeo.computeVertexNormals();LGV.ncEdge=new THREE.EdgesGeometry(LGV.ncGeo,20);}
  const g=new THREE.Group(),k=new THREE.Group();g.add(k);k.scale.setScalar(0.33);
  const shell=new THREE.Mesh(LGV.ncGeo,new THREE.MeshStandardMaterial({color:'#ffcf6a',emissive:'#d86a08',emissiveIntensity:0.35,metalness:0.4,roughness:0.2,flatShading:true,transparent:true,opacity:0.9,depthWrite:false}));
  const core=new THREE.Mesh(LGV.ncGeo,new THREE.MeshBasicMaterial({color:'#ffc04a',transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false}));core.scale.set(0.45,0.7,0.45);
  const edge=new THREE.LineSegments(LGV.ncEdge,new THREE.LineBasicMaterial({color:'#ffe4a0',transparent:true,opacity:0.9}));
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:LGV.glowT||(LGV.glowT=lgGlowTex()),color:'#ffb040',transparent:true,opacity:0.3,blending:THREE.AdditiveBlending,depthWrite:false}));glow.scale.set(2.2,3.4,1);
  const hm=new THREE.MeshBasicMaterial({color:'#ffd36a',transparent:true,opacity:0.48,depthWrite:false}),h1=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.012,6,64),hm),h2=new THREE.Mesh(new THREE.TorusGeometry(0.78,0.008,6,64),hm);
  const heart=new THREE.Mesh(LGV.ncGeo,new THREE.MeshBasicMaterial({color:hdr('#ffe08c',1.25),transparent:true,opacity:0.35,blending:THREE.AdditiveBlending,depthWrite:false}));heart.scale.set(0.2,0.34,0.2);
  h1.rotation.x=Math.PI/2+0.25;h2.rotation.x=Math.PI/2-0.3;k.add(glow,shell,core,heart,edge,h1,h2);g.userData.halo=[h1,h2];g.userData.core=core;g.userData.heart=heart;g.userData.glow=glow;g.scale.setScalar(scale);return g;}
function lgSanctumFloorTex(){
  if(LGV.sanFloorTex)return LGV.sanFloorTex;
  const c=document.createElement('canvas');c.width=c.height=128;
  const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');
  g.addColorStop(0.76,'rgba(255,255,255,0.8)');
  g.addColorStop(0.96,'rgba(255,255,255,0.35)');
  g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);
  return LGV.sanFloorTex=new THREE.CanvasTexture(c);
}
function lgSanctumMoteTex(){
  if(LGV.sanMoteTex)return LGV.sanMoteTex;
  const c=document.createElement('canvas');c.width=32;c.height=96;
  const x=c.getContext('2d'),width=x.createLinearGradient(0,0,32,0);
  width.addColorStop(0,'rgba(255,185,55,0)');width.addColorStop(0.26,'rgba(255,195,66,0.2)');
  width.addColorStop(0.5,'#ffe9a0');width.addColorStop(0.74,'rgba(255,195,66,0.2)');
  width.addColorStop(1,'rgba(255,185,55,0)');x.fillStyle=width;x.fillRect(0,0,32,96);
  const length=x.createLinearGradient(0,0,0,96);
  length.addColorStop(0,'transparent');length.addColorStop(0.19,'white');
  length.addColorStop(0.49,'rgba(255,255,255,0.58)');length.addColorStop(1,'transparent');
  x.globalCompositeOperation='destination-in';x.fillStyle=length;x.fillRect(0,0,32,96);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  return LGV.sanMoteTex=tex;
}
// ลายรังผึ้งบนพื้น Shard Storm
function lgHoneyTex(){if(LGV.honey)return LGV.honey;const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),s=29,h=s*Math.sqrt(3);x.strokeStyle='rgba(255,220,140,1)';x.lineWidth=3.9;
  for(let row=-1;row<N/h+1;row++)for(let col=-1;col<N/(s*1.5)+1;col++){const cx=col*s*1.5,cy=row*h+(col%2?h/2:0);x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;x[k?'lineTo':'moveTo'](cx+Math.cos(a)*s*0.94,cy+Math.sin(a)*s*0.94);}x.closePath();x.stroke();}
  x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);g.addColorStop(0,'rgba(0,0,0,0.54)');g.addColorStop(0.75,'rgba(0,0,0,0.91)');g.addColorStop(0.97,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,N,N);
  LGV.honey=new THREE.CanvasTexture(c);return LGV.honey;}
function lgShield(S,o,p,n,on,now,dt){
  if(!S.shF&&!on)return;
  if(!S.shF){const N=Math.max(LGSH_L[2].length,LGSH_L[3].length)+8,mk=(g,op,add)=>{const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:op,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}),N);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);m.frustumCulled=false;m.visible=false;scene.add(m);return m;};
    S.shF=mk(new THREE.CircleGeometry(LGSH.s*0.9,6).rotateZ(Math.PI/6),0.3,true);S.shE=mk(new THREE.RingGeometry(LGSH.s*0.84,LGSH.s*0.93,6).rotateZ(Math.PI/6),1,true);S.shG=mk(new THREE.CircleGeometry(LGSH.s*0.84,6).rotateZ(Math.PI/6),0.35,true);
    S.shGl=[];for(let k=0;k<3;k++){const g=new THREE.Sprite(new THREE.SpriteMaterial({map:LGV.glowT||(LGV.glowT=lgGlowTex()),color:hdr('#ff9a1a',2.4),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}));g.renderOrder=11;g.visible=false;scene.add(g);S.shGl.push(g);}}
  for(let k=0;k<3;k++)if(!on||k>=n)S.shGl[k].visible=false;
  if(on){if(!S.shOn0){S.shOn0=now;S.shN=n;}S.shN=n;S.shA=p.a||0;S.shPitch=p.lt?.[19]||0;(S.shP??=new THREE.Vector3()).copy(o.g.position);S.brk=0;}
  else if(S.shOn0){S.shOn0=0;if(S.brkReq&&now-S.brkReq<400)S.brk=now;}
  const brk=S.brk&&now-S.brk<LGSH.brkT*1000?(now-S.brk)/(LGSH.brkT*1000):-1;
  if(!on&&brk<0){S.shF.visible=S.shE.visible=S.shG.visible=false;for(const g of S.shGl)g.visible=false;if(S.mote)for(const M of S.mote)M.g.visible=false;return;}
  const K=Math.max(1,Math.min(3,S.shN||n)),a=S.shA,P=on?o.g.position:S.shP,cx=P.x,cz=P.z,y0=P.y+1.25,t=on?(now-S.shOn0)/1000:0;
  const pitch=S.shPitch||0,cp=Math.cos(pitch),sp=Math.sin(pitch),ca=Math.cos(a),sa=Math.sin(a);
  const hit=S.hitT&&now-S.hitT<LGSH.hitT*1000?(now-S.hitT)/(LGSH.hitT*1000):-1;let i=0;
  const TL=LGSH_L[K],dm=TL[TL.length-1].d;
  for(const T of TL){
    let sc=1,b=(1-0.5*T.u)*(1+0.35*Math.sin(now/260+T.x*1.6-T.y*0.9));   // แสงไหลวิบวับข้ามแผ่น   // กลางสว่าง ขอบจาง
    if(on){const u=clamp((t-T.d*LGSH.open)/0.12,0,1);sc=u<1?u*(1.25-0.25*u):1;}   // เปิด: แผ่นเด้งออกจากกลางทีละวง
    if(hit>=0){const w=hit*(dm+1.2),dd=Math.abs(T.d-w);b+=1.6*Math.exp(-dd*dd*6)*(1-hit);}   // โดนตี: ระลอกแสงจากกลาง
    const reach=LGSH.R*cp-T.y*sp,yy=y0+LGSH.R*sp+T.y*cp;
    if(yy<P.y+0.05)continue;
    const ang=a;let px=cx+ca*reach-sa*T.x,pz=cz+sa*reach+ca*T.x,py=yy;
    if(brk>=0){const f=brk;px+=Math.cos(ang)*f*1.4;pz+=Math.sin(ang)*f*1.4;py+=f*0.6-f*f*2.2;sc=1-f*0.6;b*=1-f;}   // แตก: แผ่นกระเด็นออก ตก จาง
    _lgSV.set(px,py,pz);_lgQ.setFromEuler(_lgShieldEuler.set(-pitch,Math.PI/2-a,0,'YXZ'));
    if(brk>=0)_lgQ.multiply(new THREE.Quaternion().setFromAxisAngle(_lgS.set(1,0.3,0).normalize(),brk*4*(T.d%1.7)));
    _lgM4.compose(_lgSV,_lgQ,_lgS.set(sc,sc,sc));S.shF.setMatrixAt(i,_lgM4);S.shE.setMatrixAt(i,_lgM4);
    S.shF.setColorAt(i,_lgC.set('#ff9a2a').lerp(_lgC2.set('#ffe2a0'),clamp(1-T.u,0,1)*0.45).multiplyScalar(0.45+0.45*clamp(b,0,1.8)));S.shE.setColorAt(i,_lgC.set('#ffcf5a').multiplyScalar(Math.max(0,b)*1.9));S.shG.setColorAt(i,_lgC.set('#ffb030').multiplyScalar(Math.max(0,b)*(0.45+0.55*(1-T.u))));S.shG.setMatrixAt(i,_lgM4);i++;}
  // ละอองแสงลอยขึ้นจากกำแพง
  if(!S.mote){S.mote=[];for(let k=0;k<26;k++){const g=new THREE.Sprite(new THREE.SpriteMaterial({map:LGV.glowT||(LGV.glowT=lgGlowTex()),color:hdr('#fff0c0',2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));g.visible=false;scene.add(g);S.mote.push({g,t:Math.random(),x:0,y:0});}}
  {const W=TL[TL.length-1].x>0?Math.max(...TL.map(t=>Math.abs(t.x))):1;for(const M of S.mote){M.t+=dt/1.6;if(M.t>=1){M.t-=1;M.x=(Math.random()*2-1)*W;M.y=(Math.random()*2-1)*0.9;}
    const u=M.t,f=on?1:Math.max(0,1-brk*2);M.g.visible=f>0&&(on||brk>=0);if(!M.g.visible)continue;
    const reach=(LGSH.R+.08)*cp-M.y*sp;
    M.g.position.set(cx+ca*reach-sa*M.x,y0+(LGSH.R+.08)*sp+M.y*cp+u*1.1,cz+sa*reach+ca*M.x);M.g.scale.setScalar(0.12*Math.sin(u*Math.PI)+0.02);M.g.material.opacity=Math.sin(u*Math.PI)*f;}}
  for(const m of [S.shF,S.shE,S.shG]){m.count=i;m.visible=true;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}
  if(on){LREQ.push({x:cx+Math.cos(a)*LGSH.R,y:y0-0.6,z:cz+Math.sin(a)*LGSH.R,col:'#ffb84a',int:0.6+0.2*K,dist:4});
    if(o.armL){const k=clamp(t/0.15,0,1);o.armL.rotation.x=lerp(o.armL.rotation.x,-1.45-pitch,k);o.armL.rotation.z=lerp(o.armL.rotation.z,0.15,k);}}}   // ท่า: ยื่นมือซ้ายไปหน้า
// โดนตีโล่ / โล่แตก (เหตุการณ์ block / sbreak จาก host มี id) — คืน true = ไม่ต้องเล่นเอฟเฟกต์โล่ฟ้าปกติ
const _lgShieldEuler=new THREE.Euler();
function lightShieldEv(ev,kind){const S=ev.id!=null&&LGV.st.get(ev.id);if(!S||!(S.shOn0||kind==='brk'&&S.shF&&S.shF.visible))return false;
  const now=LGV.now||performance.now();if(kind==='hit'){S.hitT=now;fxPlay('light/shield_hit',{x:ev.x,y:ev.y,h:ev.h||1.2,a:S.shA,aimPitch:S.shPitch,aim:false});}
  else{S.brkReq=now;S.brk=now;S.shOn0=0;fxPlay('light/shield_break',{x:ev.x,y:ev.y,h:ev.h||1.2,a:S.shA,aimPitch:S.shPitch,aim:false});}return true;}
const LGPOSE={body:0.9,head:-1.3,ax:-0.1,az:-1.5,aim:1};   // aim: 0..1 how much the arm is turned so the hand sits on the beam line (lgArmAim)
const _lgAimQ=new THREE.Quaternion(),_lgAimP=new THREE.Quaternion(),_lgAimE=new THREE.Euler(),_lgAimS=new THREE.Vector3(),_lgAimH=new THREE.Vector3(),_lgAimF=new THREE.Vector3(),_lgAimD=new THREE.Quaternion();
// turn the right arm (world space) so the upper arm points along the beam (ba yaw, bp pitch); w = blend
function lgArmAim(o,ba,bp,w){
  if(w<=0.001||!o.armR)return;
  o.b.updateWorldMatrix(true,true);o.armR.getWorldQuaternion(_lgAimP);_lgAimH.set(0,-.973,.23).normalize().applyQuaternion(_lgAimP);   // arm axis (same as the Nature caster arm); the elbow bend comes later in rigSync
  _lgAimF.set(Math.cos(ba)*Math.cos(bp),Math.sin(bp),Math.sin(ba)*Math.cos(bp)).normalize();
  _lgAimD.setFromUnitVectors(_lgAimH,_lgAimF);_lgAimQ.identity().slerp(_lgAimD,Math.min(1,w));
  o.armR.parent.getWorldQuaternion(_lgAimP);   // local = P⁻¹ · turn · P · local
  o.armR.quaternion.premultiply(_lgAimD.copy(_lgAimP).invert().multiply(_lgAimQ).multiply(_lgAimP));
}   // ท่า BA: หมุนตัว / หัวกลับ / แขนขวา (x,z) — ปรับได้
const _lgLeanBase=new THREE.Quaternion(),_lgLeanUndo=new THREE.Quaternion();
let _lgGlass=null,_lgCore=null,_lgGeo=null,_lgEdge=null,_lgEdgeM=null;
// คริสตัล (ผู้ใช้ 2026-11-16 ออกแบบใหม่): แก้วทองทึบขึ้นเห็นชัด + ขอบเส้นสว่าง + แกนนีออนเหลืองกลางชิ้น
function lgCrystalMesh(scale=1){
  if(!_lgGeo){_lgGeo=new THREE.OctahedronGeometry(0.22,0);_lgGeo.scale(0.7,1.6,0.7);_lgGeo.userData.keep=true;
    _lgEdge=new THREE.EdgesGeometry(_lgGeo);_lgEdge.userData.keep=true;
    _lgGlass=new THREE.MeshPhysicalMaterial({color:'#ffe9a6',roughness:0.18,metalness:0.15,transparent:true,opacity:0.86,emissive:'#e8a21a',emissiveIntensity:0.7,flatShading:true,depthWrite:false});_lgGlass.userData.keep=true;
    _lgCore=new THREE.MeshBasicMaterial({color:hdr('#ffd21a',2.4),transparent:true,opacity:1});_lgCore.userData.keep=true;
    _lgEdgeM=new THREE.LineBasicMaterial({color:hdr('#fff3c4',2.2),transparent:true,opacity:0.95});_lgEdgeM.userData.keep=true;}
  const g=new THREE.Group(),o=new THREE.Mesh(_lgGeo,_lgGlass),c=new THREE.Mesh(_lgGeo,_lgCore),e=new THREE.LineSegments(_lgEdge,_lgEdgeM);
  c.scale.set(0.42,0.6,0.42);c.renderOrder=3;o.renderOrder=2;e.renderOrder=4;g.add(o,c,e);g.scale.setScalar(scale);return g;}
function lgState(id){let s=LGV.st.get(id);if(!s){s={cr:[],ally:[],t:0};LGV.st.set(id,s);}return s;}
const _lgV=new THREE.Vector3(),_lgW=new THREE.Vector3();
function lgWorld(x,y,h){return new THREE.Vector3(tx(x),GY(x,y)+(h||0),tz(y));}

// glTF geometry stays shared. Uniforms animate the materials without per-actor shader copies.
const LG_ULT_ASSET='radiant_sovereign',LG_CRYSTAL_ASSET='radiant_sovereign_crystal';
const LG_ULT_INTRO=.56,LG_ULT_ARRIVAL_FX=.49;
const LG_ULT_TIME={value:0};
let lgUltMaterials=null;
const lgSovereignFinishes=new Map();
function lgSovereignMaterials(){
  if(lgUltMaterials)return lgUltMaterials;
  const basic=(col,intensity)=>new THREE.MeshBasicMaterial({color:hdr(col,intensity),toneMapped:false});
  const body=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.48,transparent:true,alphaTest:.02});
  body.onBeforeCompile=function(s){
    s.uniforms.uDissolve=this.userData.dissolve;
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute float _palm_light, _palm_crease, _waist_fade, _body_height, _arm_sculpt;
      varying vec4 vRadianceBody;varying float vArmSculpt;varying vec3 vLightStone;`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vRadianceBody=vec4(_palm_light,_palm_crease,_waist_fade,_body_height);vArmSculpt=_arm_sculpt;vLightStone=position;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      uniform float uDissolve;varying vec4 vRadianceBody;varying float vArmSculpt;varying vec3 vLightStone;`).replace('#include <color_fragment>',`#include <color_fragment>
      float fracture=fract(sin(dot(floor(vLightStone*21.),vec3(71.91,19.32,31.73)))*18732.37);
      float threshold=.16+.62*fracture+.16*clamp(vLightStone.y-2.,0.,1.);
      float scatter=1.-smoothstep(threshold-.054,threshold+.035,uDissolve);
      vec3 marble=mix(vec3(.65,.52,.34),vec3(.16,.097,.036),smoothstep(3.24,3.43,vRadianceBody.w));
      marble=mix(marble,vec3(.46,.33,.20),.40*vArmSculpt);
      diffuseColor.rgb*=mix(marble,vec3(.82,.59,.20),vRadianceBody.x);
      diffuseColor.a*=max(smoothstep(0.,1.,vRadianceBody.z),vRadianceBody.x)*(1.+.13*vArmSculpt)*scatter;`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float edge=(1.-smoothstep(.01,.11,abs(uDissolve-threshold)))*step(.055,uDissolve);
      totalEmissiveRadiance+=vec3(1.,.70,.16)*((.075-.037*vArmSculpt+.52*vRadianceBody.x)*(1.-.3*vRadianceBody.y)+edge*.66);`);
  };
  const current=(base,peak,bodyLine=false)=>{
    const m=basic('#fff5d9',1);m.transparent=true;m.depthWrite=false;
    m.blending=bodyLine?THREE.NormalBlending:THREE.AdditiveBlending;
    m.customProgramCacheKey=()=>`radiance-line-${base}-${peak}-${bodyLine}`;
    m.onBeforeCompile=function(s){
      s.uniforms.uRadianceTime=LG_ULT_TIME;
      s.uniforms.uCrossClock=this.userData.crossClock;
      s.uniforms.uCrossCharge=this.userData.crossCharge;
      s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
        attribute float _flow_distance;uniform float uCrossCharge;varying float vRadianceFlow;`).replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvRadianceFlow=_flow_distance;transformed+=normal*(.044*uCrossCharge);');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
        uniform float uRadianceTime,uCrossClock,uCrossCharge;varying float vRadianceFlow;`).replace('#include <color_fragment>',`#include <color_fragment>
        float t=fract(vRadianceFlow-uCrossClock);
        float wave=smoothstep(0.,.05,t)*(1.-smoothstep(.05,.23,t));
        float filament=.13*pow(.5+.5*sin(vRadianceFlow*58.-uRadianceTime*14.),6.);
        diffuseColor.rgb*=mix(vec3(1.,.37,.028),vec3(1.,.95,.68),wave)*(${base}+${peak}*wave+filament+uCrossCharge*1.33);
        diffuseColor.a*=mix(${bodyLine?'0.88':'0.58'},1.,wave);`);
    };
    return m;
  };
  const shell=new THREE.MeshStandardMaterial({color:'#edf5ff',roughness:.15,metalness:.28,transparent:true,opacity:.32,depthWrite:false,
    emissive:'#a9c5ff',emissiveIntensity:.22});
  const core=basic('#ffce45',1);
  core.onBeforeCompile=s=>{
    s.uniforms.uRadianceTime=LG_ULT_TIME;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vCrystalHeight;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvCrystalHeight=position.y;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uRadianceTime;varying float vCrystalHeight;')
      .replace('#include <color_fragment>',`#include <color_fragment>
      float phase=fract(uRadianceTime*.56);
      float wave=(1.-smoothstep(.035,.21,abs(abs(vCrystalHeight)-phase*.94)))*sin(3.14159*phase);
      diffuseColor.rgb*=mix(vec3(1.,.72,.18),vec3(2.0,1.55,.82),wave);`);
  };
  lgUltMaterials={body,flow:current(.91,2.8,true),wake:current(.52,1.45),shell,core};
  for(const m of Object.values(lgUltMaterials))m.userData.keep=true;
  return lgUltMaterials;
}
function lgSovereignFinish(source){
  if(!source.emissive)return source;
  if(lgSovereignFinishes.has(source))return lgSovereignFinishes.get(source);
  const m=source.clone(),name=m.name;
  m.userData.keep=true;
  if(name.startsWith('Solar blade')){
    if(name.includes('amber'))m.color.lerp(new THREE.Color('#bc681f'),.27);
    else if(name.includes('pale gold')||name.includes('white gold'))m.color.lerp(new THREE.Color('#ffebaf'),.53);
    m.color.multiplyScalar(.76);m.emissiveIntensity*=.25;
  }else if(name.includes('face planes')){
    m.color.lerp(new THREE.Color(name.startsWith('Ivory')?'#fff0cf':'#af947c'),.61);
    m.emissiveIntensity*=.42;
  }else if(name.startsWith('Wrist sigil')){
    m.color.multiplyScalar(.8);m.emissiveIntensity*=.44;
  }else{
    if(m.color.r*.2126+m.color.g*.7152+m.color.b*.0722>.08)m.color.lerp(new THREE.Color('#ffd36b'),.64);
    m.emissive.lerp(new THREE.Color('#ffbf31'),.32);
    m.color.multiplyScalar(.72);m.emissiveIntensity*=.50;
  }
  lgSovereignFinishes.set(source,m);return m;
}
function lgSovereignCrystal(){
  const inst=modelInst(LG_CRYSTAL_ASSET);
  if(!inst)return null;
  const {shell,core}=lgSovereignMaterials();
  inst.getObjectByName('SovereignCrystalShell').traverse(o=>{if(o.isMesh){o.material=shell;o.renderOrder=6;}});
  inst.getObjectByName('SovereignCrystalCore').traverse(o=>{if(o.isMesh)o.material=core;});
  inst.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=false;});
  return inst;
}
function lgSkinSovereign(g){
  const old=g.getObjectByName('SovereignBody'),geo=old.geometry;
  // Skin attributes are immutable and shared by every clone of this GLB.
  if(!geo.hasAttribute('skinIndex')){
    const pos=geo.attributes.position,ids=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4);
    const curls=LIGHT_FORM_ARMS.map(()=>new Float32Array(pos.count*3));
    const axis=LIGHT_FORM_ARMS.map(a=>a.upper.clone().add(a.lower).normalize());
    const palmFront=LIGHT_FORM_ARMS.map(a=>new THREE.Vector3(0,0,1).addScaledVector(a.hand,-a.hand.z).normalize());
    const v=new THREE.Vector3(),delta=new THREE.Vector3();
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i);
      const side=v.x>=0?0:1,a=LIGHT_FORM_ARMS[side],offset=i*4,first=side*3+1;
      const active=THREE.MathUtils.smoothstep(Math.abs(v.x),.60,1.04);
      const elbow=delta.copy(v).sub(a.elbow).dot(axis[side]),wrist=delta.copy(v).sub(a.wrist).dot(a.lower);
      const lower=THREE.MathUtils.smoothstep(elbow,-.17,.19),hand=THREE.MathUtils.smoothstep(wrist,-.10,.12);
      ids.set([0,first,first+1,first+2],offset);
      weights.set([1-active,active*(1-lower),active*lower*(1-hand),active*lower*hand],offset);
      if(hand>.98){
        const along=delta.copy(v).sub(a.wrist).dot(a.hand);
        const curl=THREE.MathUtils.smoothstep(along,.19,.54);
        if(curl>0)delta.copy(palmFront[side]).multiplyScalar(.23*curl).addScaledVector(a.hand,-.16*curl).toArray(curls[side],i*3);
      }
    }
    geo.setAttribute('skinIndex',new THREE.BufferAttribute(ids,4));
    geo.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));
    geo.morphTargetsRelative=true;
    geo.morphAttributes.position=curls.map((d,i)=>{const attr=new THREE.BufferAttribute(d,3);attr.name='RelaxedPalm'+i;return attr;});
  }
  const mesh=new THREE.SkinnedMesh(geo,old.material);
  mesh.name=old.name;mesh.position.copy(old.position);mesh.quaternion.copy(old.quaternion);mesh.scale.copy(old.scale);
  mesh.frustumCulled=false;
  const parent=old.parent;parent.remove(old);parent.add(mesh);
  const root=new THREE.Bone(),bones=[root];mesh.add(root);
  const arms=[1,-1].map(sign=>{
    const A=lightArmRest(sign),tag=sign>0?'Positive':'Negative';
    const upper=new THREE.Bone(),lower=new THREE.Bone(),hand=new THREE.Bone();
    upper.name='SovereignShoulder'+tag;lower.name='SovereignElbow'+tag;hand.name='SovereignPalm'+tag;
    upper.position.copy(A.shoulder);lower.position.copy(A.elbow).sub(A.shoulder);hand.position.copy(A.wrist).sub(A.elbow);
    root.add(upper);upper.add(lower);lower.add(hand);bones.push(upper,lower,hand);
    return {sign,upper,lower,hand,mark:g.getObjectByName('Wrist'+tag),amount:0,guard:0,
      restingUpper:new THREE.Vector3(sign*.52,-.84,.14).normalize(),
      restingLower:new THREE.Vector3(-sign*.33,.24,.91).normalize(),
      restingHand:new THREE.Vector3(-sign*.41,.15,.87).normalize(),
      releaseUpper:new THREE.Vector3(sign*.74,-.57,-.36).normalize(),
      releaseLower:new THREE.Vector3(sign*.63,-.48,-.61).normalize(),
      palmNormal:new THREE.Vector3(0,0,1).addScaledVector(A.hand,-A.hand.z).normalize(),
      target:new THREE.Vector3(sign*.35,2.3,5),q1:new THREE.Quaternion(),q2:new THREE.Quaternion(),q3:new THREE.Quaternion()};
  });
  g.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones));
  for(const a of arms)a.lower.attach(a.mark);
  return {arms,curls:mesh.morphTargetInfluences};
}
// X guard (user 2026-11-25): both forearms cross in an X in front of the chest • xs = seconds since the hex shield broke (-1 = no)
const _lgX={u:new THREE.Vector3(),l:new THREE.Vector3(),h:new THREE.Vector3()};
function lgPoseSovereign(V,shot,gesture,opening,bob,finish,lean,release,fireAge,dt,cross=0,xs=-1){
  const blend=1-Math.exp(-20*dt),speed=1-Math.exp(-76*dt);
  const amount=gesture?gesture[1]:0;
  const recoil=gesture?lightFormRecoil(gesture[6]??-1):0;
  // ult BA round 5 (user 2026-12-03): fx 1..2 = struggling before the big ball, 3..3.6 = gun-like kick after it (arm flips up, elbow bends back, body rocks back, eases home)
  const bfx=gesture?gesture[7]||0:0,kt=bfx>=3?bfx-3:-1,bkick=kt>=0?Math.exp(-kt*7)*(1-Math.exp(-kt*70)):0,strug=bfx>=1&&bfx<3?bfx-1:0,tnow=performance.now();
  const kick=fireAge>=0 ? .24*THREE.MathUtils.smoothstep(fireAge,0,.035)*(1-THREE.MathUtils.smoothstep(fireAge,.045,.26)) : 0;
  if(gesture){
    V.cursor.set(gesture[2],gesture[3]+2.4*bkick,gesture[4]);   // round 6: harder kick
    lightFormAngles(gesture[0],amount,V.cursor,V.turn,recoil);
    const sd=gesture[0],tr=(.006+.05*strug)*amount;   // lean into the reaching arm + hand tremble while shooting
    V.turn.z+=-sd*.16*amount+tr*Math.sin(tnow*.09)+.6*tr*Math.sin(tnow*.157);V.turn.y+=sd*.12*amount-sd*.55*bkick;V.turn.z+=sd*.18*bkick;V.turn.x+=tr*Math.sin(tnow*.121)-.62*bkick;   // kick twists the body away from the shooting arm
  }else{
    const jolt=fireAge>=0 ? .027*Math.sin(fireAge*62)+.013*Math.sin(fireAge*104) : 0;
    V.turn.set(lightFinishPitch(finish,lean)*(1-.24*release)+jolt-kick,0,jolt*.66,'YXZ');
  }
  if(cross>0)V.turn.x+=.12*Math.min(1,cross);
  if(xs>=0){const d=Math.exp(-xs*3.2),sh=Math.exp(-xs*5);   // hard jolt back, then a shaky daze until the stun ends
    V.turn.x+=-.55*Math.exp(-xs*7)+.07*Math.sin(xs*46)*sh+.05*Math.sin(xs*3.1)*(1-sh)*Math.min(1,(2-xs)*2);V.turn.z+=.18*Math.sin(xs*29)*sh+.04*Math.sin(xs*2.3)*d;}
  V.hover.quaternion.slerp(V.turnQ.setFromEuler(V.turn),shot||finish>=.89||xs>=0&&xs<.3?speed:blend);
  V.inverse.copy(V.hover.quaternion).invert();
  V.hover.position.copy(LIGHT_FORM_PIVOT).applyQuaternion(V.hover.quaternion).negate().add(LIGHT_FORM_PIVOT);
  V.hover.position.y+=bob-LIGHT_FORM_BASE;
  V.hover.position.z+=lightFinishPush(finish)*(1-.35*release)-kick*1.35-recoil*.23-.85*bkick;   // big shot knocks the body back (visual only)
  if(shot){
    V.beamEnd.copy(lgWorld(shot[4],shot[5],shot[6]));
    V.hover.worldToLocal(V.beamEnd);
    V.palmUp.set(0,1,0).applyQuaternion(V.inverse);
  }
  const resting=1-THREE.MathUtils.smoothstep(opening,.20,.84);
  const drive=lightFinishDrive(finish),cup=THREE.MathUtils.smoothstep(finish,.02,.43)*(1-drive);
  for(const [index,arm] of V.arms.entries()){
    const A=lightArmRest(arm.sign),leading=gesture&&gesture[0]===arm.sign,firing=shot&&shot[0]===arm.sign;
    if(leading)arm.target.lerp(lightFormHand(arm.sign,V.cursor,V.inverse,V.aim),speed);
    arm.amount=lerp(arm.amount,leading?amount:0,leading?speed:blend);
    arm.pull=lerp(arm.pull||0,leading?(gesture[5]||0)+1.5*bkick:0,leading?speed:blend);   // elbow bends back on the big kick
    const guard=leading?0:Math.max(.83*resting,THREE.MathUtils.smoothstep(amount,.02,.53));
    arm.guard=lerp(arm.guard,guard,blend);
    V.curls[index]=Math.max(arm.guard*.48,.62*cup);
    const target=cup>0?V.aim.set(arm.sign*.31,2.81,1.16):arm.target;
    const pose=lightArmPose(arm.sign,target,Math.max(arm.amount,cup),arm.pull,leading?recoil:0);
    pose.upper.lerp(arm.restingUpper,arm.guard).normalize();
    pose.lower.lerp(arm.restingLower,arm.guard).normalize();
    pose.hand.lerp(arm.restingHand,arm.guard).normalize();
    if(cup>0){
      pose.hand.lerp(V.aim.set(-arm.sign*.48,.82,-.21).normalize(),cup).normalize();
      pose.palm.set(-arm.sign*.78,-.18,-.58).normalize();
    }
    pose.upper.lerp(arm.releaseUpper,drive).normalize();
    pose.lower.lerp(arm.releaseLower,drive).normalize();
    pose.hand.lerp(arm.releaseLower,drive).normalize();
    if(cross>0){const s=arm.sign,X=_lgX;   // elbow forward-down, forearm up across to the other shoulder, one arm a little in front
      X.u.set(s*.32,-.42,.85).normalize();X.l.set(-s*.82,.5,.22+s*.07).normalize();X.h.set(-s*.55,.8,.12).normalize();
      pose.upper.lerp(X.u,cross).normalize();pose.lower.lerp(X.l,cross).normalize();pose.hand.lerp(X.h,cross).normalize();V.curls[index]=Math.max(V.curls[index],.7*cross);}
    if(xs>=0&&xs<2){const k=Math.min(1,xs/.12)*Math.min(1,(2-xs)*2);pose.upper.lerp(arm.restingUpper,.5*k).normalize();pose.lower.lerp(arm.restingLower,.6*k).normalize();}   // arms go slack in the daze
    if(!leading&&shot){
      pose.upper.z+=.016*recoil*arm.guard;
      pose.lower.y-=.024*recoil*arm.guard;
      pose.hand.z+=.024*recoil*arm.guard;
      pose.upper.normalize();pose.lower.normalize();pose.hand.normalize();
    }
    if(firing){
      V.muzzle.copy(pose.shoulder).addScaledVector(pose.upper,A.a).addScaledVector(pose.lower,A.b);
      lightFormOpenPalm(V.muzzle,V.beamEnd,V.palmUp,pose.hand,pose.palm);
      V.muzzle.addScaledVector(pose.hand,LIGHT_FORM_PALM).addScaledVector(pose.palm,LIGHT_FORM_PALM_DEPTH);
      V.fireDir.copy(pose.palm);
      const gap=lgPalmGateOffset(V.muzzle.distanceTo(V.beamEnd)*LIGHT_FORM_SCALE)/LIGHT_FORM_SCALE;
      V.gatePoint.copy(V.muzzle).addScaledVector(V.fireDir,gap);
    }
    arm.q1.setFromUnitVectors(A.upper,pose.upper);
    arm.q2.setFromUnitVectors(A.lower,pose.lower);
    V.handDir.copy(A.hand).applyQuaternion(arm.q2);
    arm.q3.setFromUnitVectors(V.handDir,pose.hand).multiply(arm.q2);
    if(leading||cup>0){
      V.palmFacing.copy(arm.palmNormal).applyQuaternion(arm.q3);
      V.palmTarget.copy(pose.palm).addScaledVector(pose.hand,-pose.palm.dot(pose.hand)).normalize();
      const cosine=V.palmFacing.dot(V.palmTarget);
      const sine=V.palmFacing.cross(V.palmTarget).dot(pose.hand);
      arm.q3.premultiply(V.palmTwist.setFromAxisAngle(pose.hand,Math.atan2(sine,cosine)*(firing?1:Math.max(arm.amount,cup))));
    }
    arm.upper.quaternion.copy(arm.q1);
    arm.upper.position.copy(pose.shoulder);
    arm.lower.quaternion.copy(arm.q1).invert().multiply(arm.q2);
    arm.hand.quaternion.copy(arm.q2).invert().multiply(arm.q3);
  }
}

function lgSovereignHeart(heart){
  const uniforms={time:LG_ULT_TIME,alpha:{value:0},charge:{value:0}};
  heart.material=new THREE.ShaderMaterial({uniforms,transparent:true,toneMapped:false,
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;uniform float time,alpha,charge;
      void main(){
        vec3 f=p/vec3(.128,.213,.074);
        float edge=1.-smoothstep(.025,.078,min(abs(f.x),abs(f.z)));
        float glint=1.-smoothstep(.025,.34,abs(f.y-(fract(time*.72)*2.6-1.3)));
        float core=pow(max(0.,f.z),1.8)*(1.-smoothstep(.13,.76,abs(f.y)));
        vec3 amber=mix(vec3(.45,.12,.014),vec3(.96,.48,.064),.38+.44*step(0.,f.x*f.y));
        vec3 light=vec3(1.49,1.08,.51);
        gl_FragColor=vec4(mix(amber,light,clamp(.69*core+.56*glint+charge*.55,0.,1.))
          +vec3(.52,.31,.064)*edge,alpha);
      }`});
  heart.renderOrder=6;
  const collar=new THREE.Mesh(new THREE.RingGeometry(.89,1.13,4),new THREE.MeshBasicMaterial({
    color:'#925220',side:THREE.DoubleSide,transparent:true,toneMapped:false}));
  collar.name='SovereignHeartCollar';collar.scale.set(.134,.22,1);collar.position.z=.006;collar.renderOrder=5;
  heart.add(collar);
  const rim=new THREE.Mesh(new THREE.RingGeometry(1.065,1.135,4),new THREE.MeshBasicMaterial({
    color:hdr('#ffdf90',1.18),side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false}));
  rim.name='SovereignHeartRim';rim.scale.copy(collar.scale);rim.position.z=.011;rim.renderOrder=6;heart.add(rim);
  return {collar,rim,uniforms};
}

const LG_SASH_X=1.97,LG_SASH_Z=1.44;
function lgSovereignRibbon(){
  const positions=[],uvs=[],indices=[],steps=88;
  for(let lane=0;lane<2;lane++){
    for(let i=0;i<=steps;i++){
      const f=i/steps,a=f*Math.PI*2,x=Math.cos(a),z=Math.sin(a);
      const shoulder=Math.max(0,x)**3;
      for(const edge of [-1,1]){
        const r=lane?1.13+edge*.024:1+edge*(.119+.035*Math.sin(a-.36));
        const y=(lane?-.205+edge*.018:edge*.145)-.32*Math.max(0,z)-.20*Math.max(0,-z)-.17*shoulder;
        positions.push((LG_SASH_X*x+.32*shoulder)*r,y,LG_SASH_Z*z*r-.61*shoulder);uvs.push(f,2*lane+(edge+1)/2);
      }
      if(i<steps){const k=(lane*(steps+1)+i)*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);
  const mat=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,toneMapped:false,
    uniforms:{time:LG_ULT_TIME,alpha:{value:0},surge:{value:0}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float time,alpha,surge;
      void main(){
        float lane=step(1.5,v.y),y=v.y-2.*lane;
        float t=fract(v.x*2.-time*.46);
        float edges=smoothstep(.74,.95,abs(y*2.-1.));
        float streak=smoothstep(.17,.32,t)*(1.-smoothstep(.36,.76,t));
        float thread=(1.-smoothstep(.027,.10,abs(y-.57)))*streak;
        float cell=abs(fract(v.x*22.-time*.76)-.5);
        float rune=1.-smoothstep(.09,.16,abs(cell*2.5+abs(y-.48)*2.6-.42));
        float cut=smoothstep(.05,.15,t)*(1.-smoothstep(.78,.95,t));
        vec3 gold=mix(vec3(.89,.33,.037),vec3(1.34,1.01,.47),max(max(edges,thread),rune*.70));
        gl_FragColor=vec4(gold*(1.+.31*surge),alpha*mix(.73+.23*edges,.94*cut,lane));
      }`});
  const mesh=new THREE.Mesh(geo,mat);mesh.name='SovereignSash';mesh.renderOrder=3;mesh.position.y=2.01;
  const motesGeo=new THREE.BufferGeometry(),seeds=[];
  for(let i=0;i<19;i++)seeds.push(i/19,(i*13%19)/19,(i*7%19)/19);
  motesGeo.setAttribute('position',new THREE.Float32BufferAttribute(seeds,3));
  const moteMat=new THREE.ShaderMaterial({uniforms:mat.uniforms,transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`uniform float time,surge;varying float glow;
      void main(){
        float a=position.x*6.283-time*(1.05+.38*position.y);
        float r=1.04+.17*position.y+.058*sin(a*4.+time*4.);
        float x=cos(a),z=sin(a),shoulder=pow(max(0.,x),3.);
        vec3 p=vec3((${LG_SASH_X}*x+.32*shoulder)*r,-.25+.37*position.z+sin(a*3.+time*3.)*.09-.30*abs(z)-.17*shoulder,z*${LG_SASH_Z}*r-.61*shoulder);
        vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;
        gl_PointSize=clamp((22.+36.*position.z+12.*surge)/(-q.z),2.,10.);
        glow=.52+.44*pow(abs(sin(a*3.5+time*1.7)),5.);
      }`,
    fragmentShader:`uniform float alpha;varying float glow;
      void main(){
        vec2 q=abs(gl_PointCoord-.5);float d=q.x*.79+q.y;
        vec3 c=mix(vec3(.93,.39,.025),vec3(1.49,1.13,.58),1.-smoothstep(.04,.29,d));
        gl_FragColor=vec4(c,alpha*glow*(1.-smoothstep(.30,.49,d)));
      }`});
  const motes=new THREE.Points(motesGeo,moteMat);motes.name='SovereignSashMotes';motes.frustumCulled=false;motes.renderOrder=4;
  mesh.add(motes);
  return mesh;
}

function lgSovereignFlare(){
  const pos=[];
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,dx=Math.cos(a),dy=Math.sin(a),length=i%3===0?1:.58;
    pos.push(-dy*.087,dx*.087,0,dy*.087,-dx*.087,0,dx*length,dy*length,0);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  const mat=new THREE.MeshBasicMaterial({color:hdr('#ffda78',2.6),toneMapped:false,side:THREE.DoubleSide,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  const mesh=new THREE.Mesh(geo,mat);mesh.visible=false;mesh.renderOrder=8;
  return mesh;
}

const LG_PALM_TRAVEL=.085;
const LG_PALM_SCORCH_LIFE=1.8,LG_PALM_SCORCH_SLOTS=88;
function lgPalmGateOffset(length){return Math.min(.61,length*.33);}

function lgSovereignPalmWaves(){
  const group=new THREE.Group();group.name='SovereignPalmWaves';group.visible=false;
  for(const [i,tint] of ['#ffdc8a','#ffab42','#ffc16a'].entries()){
    const material=new THREE.MeshBasicMaterial({color:hdr(tint,i===0?2.35:1.58),transparent:true,depthWrite:false,toneMapped:false});
    const mesh=new THREE.Mesh(new THREE.TorusGeometry(.92,i===0?.082:.045,6,42),material);
    mesh.renderOrder=7;group.add(mesh);
  }
  return group;
}
function lgPosePalmWaves(V,age){
  const group=V.palmWaves;group.visible=age>=0;
  if(age<0)return;
  group.position.copy(V.muzzle);group.quaternion.setFromUnitVectors(V.front,V.fireDir);
  lgPoseBeamWaves(group,age,1,V.muzzle.distanceTo(V.beamEnd));
}
function lgPoseBeamWaves(group,age,size,length){
  for(const [i,mesh] of group.children.entries()){
    const elapsed=age-[0,.065,.139][i],duration=.26+i*.025;
    mesh.visible=elapsed>=0&&elapsed<duration;
    if(!mesh.visible)continue;
    const k=elapsed/duration;
    mesh.position.z=Math.min(length*.94,elapsed*(28+i*5)/size);
    mesh.scale.setScalar((.51+1.26*(1-(1-k)**3))*size);
    mesh.material.opacity=(1-k)**.85*(i===0?1:.86);
  }
}

function lgSovereignPalmGate(){
  const root=new THREE.Group();root.name='SovereignPalmGate';root.visible=false;
  const edge=new THREE.Mesh(new THREE.TorusGeometry(.89,.082,8,48),new THREE.MeshBasicMaterial({
    color:hdr('#ffc36a',1.27),transparent:true,depthWrite:false,toneMapped:false}));
  edge.renderOrder=7;root.add(edge);
  const trim=lgSovereignChargeSeal();trim.name='SovereignPalmGateTrim';trim.position.z=-.048;
  trim.position.y=0;trim.scale.setScalar(1.30);trim.visible=true;trim.renderOrder=7;root.add(trim);
  return {root,edge,trim};
}

function lgSovereignScorchTrail(){
  const n=LG_PALM_SCORCH_SLOTS,geometry=new THREE.BufferGeometry(),indices=[];
  const position=new THREE.BufferAttribute(new Float32Array(n*12),3).setUsage(THREE.DynamicDrawUsage);
  const mark=new THREE.BufferAttribute(new Float32Array(n*16),4).setUsage(THREE.DynamicDrawUsage);
  for(let i=0;i<n;i++){
    const k=i*4;indices.push(k,k+2,k+1,k+1,k+2,k+3);
    for(let v=0;v<4;v++)mark.setW(k+v,-10000);
  }
  geometry.setAttribute('position',position);geometry.setAttribute('mark',mark);geometry.setIndex(indices);
  const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false,
    uniforms:{time:LG_ULT_TIME,life:{value:LG_PALM_SCORCH_LIFE}},
    vertexShader:`attribute vec4 mark;varying vec4 stroke;
      void main(){stroke=mark;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float time,life;varying vec4 stroke;
      void main(){
        float age=time-stroke.w;
        if(age<0.||age>=life)discard;
        float cap=max(0.,max(-stroke.x,stroke.x-stroke.z));
        float d=length(vec2(cap,stroke.y));
        float edge=1.-smoothstep(.61,.99,d),fade=1.-smoothstep(life-.52,life,age);
        gl_FragColor=vec4(vec3(.037,.037,.041),.74*edge*fade);
      }`});
  const mesh=new THREE.Mesh(geometry,material);mesh.name='SovereignScorchTrail';mesh.renderOrder=1;
  mesh.frustumCulled=false;scene.add(mesh);
  return {mesh,position,mark,next:0,index:0,last:null,seen:0};
}

function lgPalmScorch(S,shot,age,now){
  if(!shot||age<LG_PALM_TRAVEL||shot[11]!==1){
    if(S.palmTrail){
      S.palmTrail.last=null;
      if(now-S.palmTrail.seen>LG_PALM_SCORCH_LIFE*1000)S.palmTrail.mesh.visible=false;
    }
    return;
  }
  const trail=S.palmTrail||(S.palmTrail=lgSovereignScorchTrail());
  if(now<trail.seen)return;
  const x=shot[4],y=shot[5],h=shot[6],last=trail.last,nowSec=now/1000;
  const distance=last?Math.hypot(x-last.x,y-last.y):0;
  const connects=!!last&&now-trail.seen<150&&distance<205&&Math.abs(last.h-h)<1.1;
  trail.seen=now;
  trail.mesh.visible=true;
  if(connects&&distance<8){
    if(now-last.time>640){
      for(let v=0;v<4;v++)trail.mark.setW(trail.index+v,nowSec);
      trail.mark.needsUpdate=true;last.time=now;
    }
    return;
  }
  const start=connects?last:{x,y,h},length=connects?distance*S3:0;
  const dx=length>.001?(x-start.x)*S3/length:1,dz=length>.001?(y-start.y)*S3/length:0;
  const width=.57,index=trail.next*4;
  for(let v=0;v<4;v++){
    const atEnd=v>=2,side=v%2?1:-1,point=atEnd?{x,y,h}:start,cap=atEnd?1:-1;
    const sx=width*(cap*dx-side*dz),sz=width*(cap*dz+side*dx);
    trail.position.setXYZ(index+v,tx(point.x)+sx,GY(point.x+sx/S3,point.y+sz/S3)+point.h+.029,tz(point.y)+sz);
    trail.mark.setXYZW(index+v,atEnd?length/width+1:-1,side,length/width,nowSec);
  }
  trail.position.needsUpdate=trail.mark.needsUpdate=true;
  trail.index=index;trail.next=(trail.next+1)%LG_PALM_SCORCH_SLOTS;
  trail.last={x,y,h,time:now};
}

function lgSovereignCrossSparks(){
  const geo=new THREE.BufferGeometry(),seeds=[];
  for(let i=0;i<36;i++)seeds.push(i/36,(i*19%37)/37,i%4);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(seeds,3));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{time:LG_ULT_TIME,alpha:{value:0},surge:{value:0}},
    vertexShader:`uniform float time,surge;varying float glow;
      void main(){
        float t=fract(position.x+time*(.64+position.y*.34)),s=mod(position.z,2.)*2.-1.;
        float high=step(1.5,position.z),drift=t*t;
        vec3 p=vec3(s*t*mix(.64,1.10,high),2.75+t*mix(-.88,.53,high),.57-t*t*.20);
        p.xy+=vec2(s,position.y-.5)*drift*(.15+surge*.47);
        p.z+=sin(t*7.+position.y*10.)*.082+drift*.23;
        vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;
        gl_PointSize=clamp((18.+position.y*28.+surge*23.)/(-q.z),1.,9.);
        glow=smoothstep(0.,.08,t)*(1.-t)*(.55+.45*position.y);
      }`,
    fragmentShader:`uniform float alpha,surge;varying float glow;
      void main(){vec2 p=abs(gl_PointCoord-.5);float a=1.-smoothstep(.19,.48,p.x+p.y);
        gl_FragColor=vec4(vec3(1.55,1.03,.26)*(1.+surge),a*glow*alpha);}`});
  const sparks=new THREE.Points(geo,mat);sparks.frustumCulled=false;sparks.renderOrder=4;
  return sparks;
}
function lgSovereignGather(){
  const geo=new THREE.BufferGeometry(),seeds=[];
  for(let i=0;i<116;i++)seeds.push(i/116,(i*43%127)/127,(i*71%127)/127);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(seeds,3));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{clock:{value:0},power:{value:0},dissolve:{value:0},casting:{value:0}},
    vertexShader:`uniform float clock,power,dissolve,casting;varying float glow;varying vec2 direction;
      void main(){
        float t=fract(position.x+clock*(.70+.41*position.z)),outward=step(.01,casting);
        float a=position.y*6.283+t*1.87,r=mix(4.4+position.z*2.45,.063,pow(t,.74));
        r=mix(r,.25+t*(2.9+position.z*2.1),outward);
        vec3 p=vec3(cos(a)*r,sin(a)*r*.73,(position.z-.32)*r);
        float shed=clamp((dissolve-position.x*.54)*1.93,0.,1.);
        float scatterRadius=.38+position.z*2.42+shed*1.7;
        vec3 scatter=vec3(cos(position.y*6.283)*scatterRadius,(position.z-.49)*2.86+shed*2.1,
          sin(position.y*6.283)*scatterRadius*.57-shed*.36);
        p=mix(p,scatter,step(.0001,dissolve));
        vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;
        vec4 center=projectionMatrix*modelViewMatrix*vec4(0.,0.,0.,1.);
        direction=normalize(gl_Position.xy/max(.01,gl_Position.w)-center.xy/max(.01,center.w)+vec2(.0001));
        gl_PointSize=clamp((34.+67.*position.z+28.*power)/(-q.z),1.,15.);
        glow=smoothstep(0.,.16,t)*(1.-smoothstep(mix(.81,.55,outward),1.,t));
        if(dissolve>0.)glow=smoothstep(0.,.12,shed)*(1.-smoothstep(.51,1.,shed));
      }`,
    fragmentShader:`uniform float power;varying float glow;varying vec2 direction;
      void main(){
        vec2 p=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y);
        float along=dot(p,direction),across=dot(p,vec2(-direction.y,direction.x));
        float a=(1.-smoothstep(.08,.24,abs(across)))*(1.-smoothstep(.19,.49,abs(along)));
        gl_FragColor=vec4(vec3(1.82,1.24,.48),a*glow*power);}`});
  const points=new THREE.Points(geo,mat);points.frustumCulled=false;points.renderOrder=6;points.visible=false;
  points.name='SovereignGather';return points;
}
function lgSovereignWingCurrent(wing){
  const vertices=[],uvs=[],indices=[],steps=23,lower=wing.phase<0;
  for(const [lane,[endX,endY]] of (lower?[[2.1,-1.63],[1.66,-1.80]]:[[2.25,2.52],[2.35,1.76],[1.77,1.10]]).entries()){
    for(let i=0;i<=steps;i++){
      const t=i/steps,curve=Math.sin(Math.PI*t),width=.17*curve+.08*Math.sin(t*4)**2;
      for(const side of [-1,1]){
        vertices.push(wing.side*(endX*t+side*width),endY*t+.28*curve-side*width*.81,.13+lane*.09+.17*t);
        uvs.push(t,(side+1)/2);
      }
      if(i<steps){const k=(lane*(steps+1)+i)*2;indices.push(k,k+1,k+2,k+2,k+1,k+3);}
    }
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);
  const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,
    uniforms:{time:LG_ULT_TIME,power:{value:0},launch:{value:-1}},
    vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float time,power,launch;
      void main(){
        float wave=1.-smoothstep(.03,.23,abs(fract(p.x*2.4-time*2.9)-.53));
        float edge=smoothstep(.50,.95,abs(p.y*2.-1.));
        float taper=smoothstep(0.,.12,p.x)*(1.-smoothstep(.84,1.,p.x));
        float shock=(1.-smoothstep(.06,.28,abs(p.x-(launch-.035)*4.1)))*step(0.,launch);
        vec3 gold=mix(vec3(.93,.37,.023),vec3(1.73,1.22,.59),clamp(wave*.75+edge*.25+shock*.59,0.,1.));
        gl_FragColor=vec4(gold,taper*clamp(power*(.33+.49*wave+.16*edge)+shock*.8,0.,1.));
      }`});
  const mesh=new THREE.Mesh(geometry,material);mesh.name='SovereignWingCurrent';mesh.visible=false;mesh.renderOrder=4;
  wing.node.add(mesh);return mesh;
}
function lgSovereignChargeSeal(){
  const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,
    uniforms:{power:{value:0}},
    vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float power;
      void main(){
        float r=length(p),a=atan(p.y,p.x),cell=fract(a*1.90986+.5);
        float broken=smoothstep(.065,.13,cell)*(1.-smoothstep(.86,.95,cell));
        float edge=(1.-smoothstep(.011,.04,abs(r-.98)))+(1.-smoothstep(.009,.025,abs(r-.79)));
        float rune=(1.-smoothstep(.046,.083,abs(abs(cell-.51)*.82+abs(r-.887)*2.2-.159)));
        vec3 color=mix(vec3(.94,.38,.035),vec3(1.6,1.12,.48),clamp(edge*.64+rune*.58,0.,1.));
        gl_FragColor=vec4(color,power*(.21+.56*clamp(edge+rune*.73,0.,1.))*broken);
      }`});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.76,1,72),material);
  ring.name='SovereignChargeSeal';ring.position.set(0,LIGHT_FORM_HEART_Y,.90);ring.visible=false;ring.renderOrder=5;
  return ring;
}
function lgSovereignChestRecoil(){
  const group=new THREE.Group();group.name='SovereignChestRecoil';group.visible=false;
  group.position.set(0,LIGHT_FORM_HEART_Y,LIGHT_FORM_HEART_Z+.12);
  for(const [i,color] of ['#ffce76','#ff9c35'].entries()){
    const mesh=new THREE.Mesh(new THREE.TorusGeometry(.94,i===0?.056:.028,6,56),new THREE.MeshBasicMaterial({
      color:hdr(color,1.30),toneMapped:false,transparent:true,depthWrite:false}));
    mesh.renderOrder=8;group.add(mesh);
  }
  return group;
}
function lgSovereignSeal(){
  const mesh=new THREE.Mesh(new THREE.RingGeometry(.68,.715,6),new THREE.MeshBasicMaterial({
    color:hdr('#ffcb54',1.36),side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false}));
  mesh.name='SovereignHaloSeal';mesh.position.z=.035;
  const pos=[];
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a),tip=i%3===0?1.37:1.21;
    pos.push(x*.96-y*.044,y*.96+x*.044,0,x*.96+y*.044,y*.96-x*.044,0,x*tip,y*tip,0);
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  const rays=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
    color:hdr('#ffc24d',1.55),side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false}));
  rays.name='SovereignHaloRays';
  return {mesh,rays};
}

function lgSovereignArmSigils(arm){
  const A=lightArmRest(arm.sign),root=new THREE.Group();
  root.name='SovereignArmSigils';root.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),A.lower);
  const uniforms={time:LG_ULT_TIME,alpha:{value:0},power:{value:0}};
  const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float time,alpha,power;
      void main(){
        float t=fract(v.x-time*1.34),pulse=1.-smoothstep(.04,.23,abs(t-.5));
        vec3 gold=mix(vec3(.79,.25,.032),vec3(1.45,1.12,.54),.36+pulse*.64);
        gl_FragColor=vec4(gold*(1.+.46*power),alpha*(.55+.45*pulse));
      }`});
  for(const phase of [0,Math.PI]){
    const points=[];
    for(let i=0;i<=16;i++){
      const t=i/16,a=phase+t*Math.PI*2.15,r=lerp(.249,.128,t)+.045*Math.sin(t*Math.PI);
      points.push(new THREE.Vector3(r*Math.cos(a),r*Math.sin(a),A.b*lerp(.14,.97,t)));
    }
    const trace=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),28,.018,5,false),material);
    trace.renderOrder=4;root.add(trace);
  }
  const loops=new THREE.Group(),ringMat=new THREE.MeshBasicMaterial({color:hdr('#ffce57',1.2),
    side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false});
  for(const [along,r] of [[.24,.269],[.58,.232],[.84,.165]]){
    const loop=new THREE.Mesh(new THREE.RingGeometry(r-.024,r,6),ringMat);
    loop.position.z=A.b*along;loop.rotation.z=along*7;loop.renderOrder=4;loops.add(loop);
  }
  root.add(loops);arm.lower.add(root);
  return {uniforms,ringMat,loops};
}

function lgBuildSovereign(){
  const g=modelInst(LG_ULT_ASSET);
  if(!g)return null;
  const {body,flow,wake}=lgSovereignMaterials();
  const skin=lgSkinSovereign(g);
  const fades=new Map(),arrivalLight={value:0};
  const instance=(source,alpha,start=.08,end=.66)=>{
    if(fades.has(source))return fades.get(source).material;
    const material=source.clone();
    material.onBeforeCompile=function(s,renderer){
      source.onBeforeCompile.call(this,s,renderer);
      s.uniforms.uSovereignArrival=arrivalLight;
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSovereignArrival;')
        .replace('#include <opaque_fragment>',`
          outgoingLight=mix(outgoingLight,vec3(3.65,2.72,1.37),uSovereignArrival);
          diffuseColor.a=mix(diffuseColor.a,1.,uSovereignArrival*.97);
          #include <opaque_fragment>`);
    };
    material.customProgramCacheKey=()=>source.customProgramCacheKey()+'|sovereign-arrival';
    material.transparent=true;material.opacity=alpha;material.userData.keep=false;
    fades.set(source,{material,alpha,start,end});
    return material;
  };
  const set=(name,mat,alpha,start,end)=>g.getObjectByName(name).traverse(o=>{if(o.isMesh)o.material=instance(mat,alpha,start,end);});
  g.traverse(o=>{if(o.isMesh){
    o.castShadow=o.receiveShadow=false;
    if(/^(SovereignBody|SovereignCross|SovereignHeart)/.test(o.name))return;
    const finish=source=>{
      const name=source.name,mat=lgSovereignFinish(source);
      if(name.startsWith('Solar blade'))return instance(mat,.65,.29,.90);
      if(name.startsWith('Wrist sigil'))return instance(mat,.94,.45,.93);
      if(name.startsWith('Eclipse'))return instance(mat,.94,.51,1);
      if(name.startsWith('Warm light'))return instance(mat,.94,0,.32);
      return instance(mat,.65);
    };
    o.material=Array.isArray(o.material)?o.material.map(finish):finish(o.material);
  }});
  const crossClock={value:0},crossCharge={value:0},dissolve={value:0};
  set('SovereignBody',body,.65,.10,.63);set('SovereignCross',flow,.94,.22,.68);set('SovereignCrossWake',wake,.86,.30,.78);
  fades.get(body).material.userData.dissolve=dissolve;
  for(const source of [flow,wake])Object.assign(fades.get(source).material.userData,{crossClock,crossCharge});
  g.getObjectByName('SovereignCross').traverse(o=>{if(o.isMesh)o.renderOrder=2;});
  const hover=g.getObjectByName('SovereignHover'),halo=g.getObjectByName('SolarHalo');
  const head=g.getObjectByName('SovereignHead');
  const wings=[['SovereignWingLeft',-1,0],['SovereignWingRight',1,.42],['SovereignWingLower',-1,-.78]]
    .map(([name,side,phase])=>({node:g.getObjectByName(name),side,phase})).filter(w=>w.node);
  for(const wing of wings)wing.current=lgSovereignWingCurrent(wing);
  const seal=lgSovereignSeal();halo.add(seal.mesh,seal.rays);
  const haloHome=halo.position.clone();haloHome.y+=.88;haloHome.z-=.11;
  const heart=g.getObjectByName('SovereignHeart'),heartFx=lgSovereignHeart(heart);
  heart.position.set(0,LIGHT_FORM_HEART_Y,LIGHT_FORM_HEART_Z);
  const gather=lgSovereignGather();gather.position.copy(heart.position);hover.add(gather);
  const chargeSeal=lgSovereignChargeSeal(),chestFlare=lgSovereignFlare();
  const chestRecoil=lgSovereignChestRecoil();
  chestFlare.position.copy(heart.position);chestFlare.position.z+=.18;hover.add(chargeSeal,chestFlare,chestRecoil);
  const sash=lgSovereignRibbon(),sparks=lgSovereignCrossSparks();hover.add(sash,sparks);
  const blink=lgSovereignFlare(),blast=lgSovereignFlare();
  blink.position.set(0,2.59,.34);hover.add(blink,blast);
  const palmWaves=lgSovereignPalmWaves();hover.add(palmWaves);
  const flash=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial({
    color:hdr('#ffe4a1',2.2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
  flash.visible=false;hover.add(flash);
  const wrists=[1,-1].map(sign=>{
    const name=sign>0?'Positive':'Negative';
    return {sign,marks:g.getObjectByName('WristMarks'+name),pulse:g.getObjectByName('WristPulse'+name),
      sigils:lgSovereignArmSigils(skin.arms.find(a=>a.sign===sign))};
  });
  scene.add(g);
  return {g,hover,head,halo,haloHome,seal,haloSpin:0,haloCore:null,haloLight:[],heart,heartFx,gather,chargeSeal,chestFlare,chestRecoil,
    channeling:false,crossClock,crossCharge,dissolve,arrivalLight,wrists,crystals:[],
    ...skin,wings,sash,sparks,flash,blink,blast,palmWaves,aim:new THREE.Vector3(),cursor:new THREE.Vector3(),
    muzzle:new THREE.Vector3(),gatePoint:new THREE.Vector3(),
    handDir:new THREE.Vector3(),palmFacing:new THREE.Vector3(),palmTarget:new THREE.Vector3(),palmTwist:new THREE.Quaternion(),
    palmUp:new THREE.Vector3(),beamEnd:new THREE.Vector3(),
    fireDir:new THREE.Vector3(0,0,1),front:new THREE.Vector3(0,0,1),
    turn:new THREE.Euler(),turnQ:new THREE.Quaternion(),inverse:new THREE.Quaternion(),fades:[...fades.values()]};
}
function lgReturnMark(){
  const root=new THREE.Group();root.name='SovereignCastMark';
  const base=new THREE.Mesh(new THREE.RingGeometry(.93,1,64),new THREE.MeshBasicMaterial({
    color:hdr('#ffc663',1.5),transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
  base.rotation.x=-Math.PI/2;root.add(base);scene.add(root);
  const glints=new THREE.Group(),material=new THREE.MeshBasicMaterial({color:hdr('#ffc362',1.32),transparent:true,
    depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const arc=new THREE.RingGeometry(1.19,1.227,24,1,0,Math.PI*.36);
  for(let i=0;i<3;i++){
    const streak=new THREE.Mesh(arc,material);streak.rotation.z=i*Math.PI*2/3;glints.add(streak);
  }
  glints.rotation.x=-Math.PI/2;glints.position.y=.012;root.add(glints);
  return {root,base,glints,crystal:null};
}
// hex shield on the linked duo while the X guard is held: winks in fast, fades out, bursts when it breaks
let _lgHexTex=null;
function lgHexTex(){if(_lgHexTex)return _lgHexTex;const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),s=N/8,h=s*Math.sqrt(3)/2;
  x.fillStyle='rgba(255,214,140,0.13)';x.fillRect(0,0,N,N);x.strokeStyle='rgba(255,236,190,1)';x.lineWidth=3;
  for(let r=-1;r<N/h+1;r++)for(let q=-1;q<N/(s*1.5)+1;q++){const cx=q*s*1.5,cy=r*h*2+(q%2?h:0);x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;x[k?'lineTo':'moveTo'](cx+Math.cos(a)*s*.98,cy+Math.sin(a)*s*.98);}x.closePath();x.stroke();}
  _lgHexTex=new THREE.CanvasTexture(c);_lgHexTex.wrapS=_lgHexTex.wrapT=THREE.RepeatWrapping;_lgHexTex.repeat.set(4,2);return _lgHexTex;}
const LG_XG={in:.35,out:.25,head:.36,patches:9};
const lgXIn=t=>{t=clamp(t,0,1);const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};   // ease-out with a small settle past 1
// thin hexagon patches popping at a few spots around the god form while the X guard is up (like the old fire-shield patches)
const _lgHP=new THREE.Vector3(),_lgHN=new THREE.Vector3(),_lgHZ=new THREE.Vector3(0,0,1);
function lgSelfHex(S,V,k,now,dt){
  if(!S.selfHex){const g=new THREE.Group();g.name='Radiance X guard patches';const geo=new THREE.CircleGeometry(1,6);
    for(let i=0;i<LG_XG.patches;i++){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:lgHexTex(),color:'#ffe3a6',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
      m.renderOrder=5;m.userData={t:-Math.random()*.9,dir:new THREE.Vector3()};g.add(m);}scene.add(g);S.selfHex=g;}
  const g=S.selfHex;g.visible=k>.02;if(S.xGlow&&!g.visible)S.xGlow.visible=false;if(!g.visible)return;V.heart.getWorldPosition(_lgHP);
  for(const m of g.children){const d=m.userData;d.t+=dt;const L=.9;
    if(d.t>=L||d.t<0&&d.t+dt>=0){d.t=Math.max(0,d.t-L);const a=Math.random()*6.283,y=Math.random()*1.6-.6;d.dir.set(Math.cos(a),y,Math.sin(a)).normalize();d.s=.3+Math.random()*.22;}
    if(d.t<0){m.visible=false;continue;}m.visible=true;const u=d.t/L,f=Math.sin(u*Math.PI);
    m.position.copy(_lgHP).addScaledVector(d.dir,1.75);m.quaternion.setFromUnitVectors(_lgHZ,d.dir);m.scale.setScalar(d.s*(.85+.15*u));
    m.material.opacity=.75*f*k;}
  // chest crystal glow while guarding
  if(!S.xGlow){S.xGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:lgGlowTex(),color:'#ffe7a8',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));S.xGlow.renderOrder=7;scene.add(S.xGlow);}
  S.xGlow.visible=true;S.xGlow.position.copy(_lgHP);S.xGlow.scale.setScalar(1.1+.25*Math.sin(now*.012));S.xGlow.material.opacity=Math.min(1,k)*(.75+.2*Math.sin(now*.012));}
function lgHexShield(S,U,xm,now,dt){const a=PM3.get(U[2]);
  if(!S.hex){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,3),new THREE.MeshBasicMaterial({map:lgHexTex(),color:'#ffd98a',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
    m.name='Radiance hex shield';m.renderOrder=4;m.visible=false;m.userData.k=0;m.userData.brk=-1;scene.add(m);S.hex=m;}
  const m=S.hex,D=m.userData;if(!a){m.visible=false;return;}
  if(xm===1&&D.k<=0)D.in=0;if(xm===1)D.in=(D.in||0)+dt;
  if(xm===2&&D.brk<0&&D.k>.05)D.brk=0;if(D.brk>=0){D.brk+=dt;if(D.brk>.3){D.brk=-1;D.k=0;}}
  if(xm!==2&&D.brk<0)D.k=xm===1?Math.min(1,D.k+dt/.08):Math.max(0,D.k-dt/.35);   // wink in 0.08 s, fade out 0.35 s
  m.visible=D.k>.01||D.brk>=0;if(!m.visible)return;
  a.g.getWorldPosition(m.position);m.position.y+=1.05;
  const pop=xm===1?1+.28*Math.exp(-(D.in||0)*18):1,b=D.brk>=0?1+D.brk*1.6:1;m.scale.set(.85*pop*b,1.3*pop*b,.85*pop*b);
  m.rotation.y=now*.0004;m.material.map.offset.y=now*.00005;
  const hp=(U[11]|0)/100;m.material.opacity=D.brk>=0?.9*(1-D.brk/.3):D.k*(.55+.25*hp+.1*Math.sin(now*.006))*(xm===1&&D.in<.12?1.6:1);}
// Light lean (user 2026-11-25): floating Light tilts toward where it moves (WASD: forward / back / sideways, up to ~12°);
// while firing (beam or a cast) the arms take the tilt back off so the aim stays on the target
const LG_LEAN={fwd:.21,back:.12,side:.16,rate:7,leg:1.3,legSide:.7,sway:.05,cloak:.35};   // cloak = cloth wind while floating (1 = walking)
function lightLeanPose(o,p,v,dt,ready){
  if(o.posePath!==LIGHTP||p.lt?.[14]||p.dn||!p.al){o.lgLean=null;if(o.clAir!=null&&o.posePath!==LIGHTP)o.clAir=null;return;}
  o.clAir=LG_LEAN.cloak;
  const L=o.lgLean||(o.lgLean={x:0,z:0}),st=clamp(v.sp/6,0,1),f=clamp(v.lvz/4,-1,1),sd=clamp(v.lvx/4,-1,1);
  const tx=(f>=0?LG_LEAN.fwd*f:LG_LEAN.back*f)*st,tz=-LG_LEAN.side*sd*st,r=Math.min(1,dt*LG_LEAN.rate);
  L.x+=(tx-L.x)*r;L.z+=(tz-L.z)*r;
  const rl=ready*(.06+.15*clamp(v.lvz/4,0,1))*st;   // forward lean readyStance already put on
  o.b.rotation.x+=L.x-rl;o.b.rotation.z+=L.z;
  {const t=performance.now()/1000,sw=LG_LEAN.sway*(.4+.6*st);   // floating legs: together, trail back with the lean, drift sideways, slow sway (no steps)
   o.legs.forEach((l,i)=>{l.rotation.x=lerp(l.rotation.x,LG_LEAN.leg*L.x+.06+sw*Math.sin(t*1.7+i*.9),.85);l.rotation.z=lerp(l.rotation.z,-LG_LEAN.legSide*L.z+(i?-.04:.04),.85);});}
  const fire=(p.lt?.[4]|0)!==0||(p.lt?.[24]||0)<0||o.caN||o.cpT>0||o.castT>0;o.lgLeanFire=(o.lgLeanFire||0)+((fire?1:0)-(o.lgLeanFire||0))*Math.min(1,dt*14);
  const k=o.lgLeanFire;if(k>.001){o.armR.rotation.x-=L.x*k;o.armL.rotation.x-=L.x*k;o.armR.rotation.z-=L.z*k;o.armL.rotation.z-=L.z*k;}}
function lgUltVisual(o,p,S,U,alive,now,dt){
  const form=!!(U&&U[0]>1&&alive);
  const shot=form&&U[6];
  const rigShot=shot&&Number.isFinite(shot[10])?shot:null;
  const gesture=form&&(U[8]||(rigShot&&[shot[0],shot[10],shot[7],shot[8],shot[9],0,-1]));
  const firingAge=gesture?.[6]??-1;
  let shotAge=firingAge>=0?firingAge:LG_PALM_TRAVEL;
  if(shot){
    if(S.palmSample?.age!==shotAge||S.palmSample?.side!==shot[0])S.palmSample={age:shotAge,side:shot[0],time:now};
    shotAge+=clamp((now-S.palmSample.time)*.001,0,.065);
  }else S.palmSample=null;
  const surge=shot ? .16+.84*Math.exp(-shotAge*16)+.045*Math.sin(shotAge*43) : 0;
  const pulseAge=shotAge>=.32?(shotAge-.32)%.37:1;
  const pulse=shot ? 1-THREE.MathUtils.smoothstep(pulseAge,0,.13) : 0;
  if(U&&alive){
    const mark=S.returnMark||(S.returnMark=lgReturnMark());
    mark.root.visible=true;
    mark.root.position.copy(lgWorld(U[3],U[4],U[5]+.06));
    mark.base.material.opacity=.59+.11*Math.sin(now*.004);
    mark.glints.rotation.z=-now*.00094;
    mark.glints.scale.setScalar(1+.07*Math.sin(now*.0028));
    mark.glints.children[0].material.opacity=.29+.11*Math.sin(now*.0036);
    if(!mark.crystal){
      const crystal=lgSovereignCrystal();
      if(crystal){
        crystal.name='SovereignCastCrystal';crystal.scale.setScalar(1.12);
        const glass=lgSovereignMaterials().shell.clone();
        glass.userData.keep=false;glass.color.set('#ffce73');glass.emissive.set('#ffc15c');glass.opacity=.53;
        crystal.getObjectByName('SovereignCrystalShell').traverse(o=>{if(o.isMesh)o.material=glass;});
        mark.root.add(crystal);mark.crystal=crystal;
      }
    }
    if(mark.crystal){
      mark.crystal.position.y=1.43+.12*Math.sin(now*.003);
      mark.crystal.rotation.set(.12,now*.0026,-.18);
    }
  }else if(S.returnMark)S.returnMark.root.visible=false;
  if(!(U&&alive)&&S.hex)S.hex.visible=false;
  if(!(U&&alive)&&S.selfHex){S.selfHex.visible=false;if(S.xGlow)S.xGlow.visible=false;}
  if(form&&!S.sovereign)S.sovereign=lgBuildSovereign();
  const V=S.sovereign;
  if(V){
    V.g.visible=form;
    if(form){
      V.g.position.copy(o.g.position);V.g.rotation.copy(o.g.rotation);o.g.visible=false;
      V.g.scale.setScalar(LIGHT_FORM_SCALE);
      const elapsed=Math.max(0,LT_UL.t-U[1]);
      V.age=clamp(Math.max(elapsed,(V.age??elapsed)+dt),0,LG_ULT_INTRO);
      const opening=V.age/LG_ULT_INTRO,open=THREE.MathUtils.smoothstep(opening,.06,.31);
      const spread=THREE.MathUtils.smoothstep(opening,.18,.70);
      const bloom=THREE.MathUtils.smoothstep(V.age,.01,.07)*(1-THREE.MathUtils.smoothstep(opening,.26,.85));
      const settle=THREE.MathUtils.smoothstep(opening,.2,.48)*(1-THREE.MathUtils.smoothstep(opening,.48,.88));
      V.arrivalLight.value=bloom;
      const charging=U[0]===3,afterCharge=U[0]===4,dissolving=U[0]===5;
      const firingLeft=U[7]-LT_UL.finishDelay;
      const releasing=afterCharge&&firingLeft>0;
      V.channeling=releasing;
      const finish=charging?clamp(1-U[7]/LT_UL.finishCast,0,1):afterCharge||dissolving?1:0;
      const release=dissolving?clamp(1-U[7]/LT_UL.finishDissolve,0,1):0;
      const fireAge=releasing?Math.max(0,LT_UL.finishRelease-firingLeft):-1;
      const impact=releasing?Math.exp(-fireAge*13):0;
      const channel=releasing ? .83+.16*Math.sin(fireAge*20)**2 : 0;
      const fade=1-THREE.MathUtils.smoothstep(release,.06,1);
      const load=THREE.MathUtils.smoothstep(finish,.02,.69),drive=lightFinishDrive(finish);
      const lift=.75*opening+.25*(1-(1-opening)**3);
      V.g.position.y+=-1.4*(1-lift)+.23*settle;
      V.dissolve.value=release;
      for(const f of V.fades){
        const detail=THREE.MathUtils.smoothstep(opening,f.start*.52,f.end*.69);
        f.material.opacity=f.alpha*Math.max(detail,bloom*.68)*fade;
      }
      // X guard timing (user 2026-11-25 round 2): arms travel in ~0.35 s with a small settle, head bows; release uncrosses in 0.25 s
      {const xm=U[10]|0;if(xm===1){S.xT=(S.xT||0)+dt;S.xR=0;}else if(S.xT>0){S.xR=(S.xR||0)+dt;if(S.xR>=LG_XG.out){S.xT=0;S.xR=0;}}
        const ein=S.xT>0?lgXIn(S.xT/LG_XG.in):0,eout=S.xR>0?1-_cs(Math.min(1,S.xR/LG_XG.out)):1;S.xc=S.xT>0?ein*eout:0;}
      if(V.head)V.head.rotation.x=.67*load*(1-drive)-.11*drive*(1-release)+.095*surge+LG_XG.head*Math.min(1,S.xc);
      for(const w of V.wings){
        const flap=now*.0032+w.phase;
        const knock=releasing?THREE.MathUtils.smoothstep(fireAge,.048,.14)*(1-THREE.MathUtils.smoothstep(fireAge,.14,.35)):0;
        w.node.rotation.set(.045*Math.sin(flap-.4)-.12*load,
          w.side*(.12*Math.sin(flap-.9)+.45*load+.20*drive*(1-release)+.27*knock+.22*surge),
          w.side*(.36*(1-spread)-.17*settle+.107*Math.sin(flap)*(1-load*.74)-.13*impact-.17*surge));
        w.node.scale.setScalar(.53+.47*spread+.11*settle);
        const wingLight=(.34*load+.61*channel+.32*impact)*fade;
        w.current.visible=wingLight>.04;w.current.material.uniforms.power.value=wingLight;
        w.current.material.uniforms.launch.value=fireAge;
      }
      const bob=.135*open*Math.sin(now*.003)*(1-load);
      const xm=U[10]|0;
      if(xm===2){if(S.xBrkAt==null)S.xBrkAt=now;}else S.xBrkAt=null;
      lgPoseSovereign(V,rigShot,gesture,opening,bob,finish,U[9]||.26,release,fireAge,dt,S.xc||0,S.xBrkAt==null?-1:(now-S.xBrkAt)/1000);
      lgHexShield(S,U,xm,now,dt);lgSelfHex(S,V,S.xc||0,now,dt);
      V.crossClock.value+=dt*(charging?-lerp(.92,4.2,finish):releasing?4.65:.58);
      V.crossCharge.value=(load+.46*channel+.34*impact)*fade;
      V.gather.visible=(charging&&finish>.02)||releasing||dissolving;
      V.gather.material.uniforms.clock.value+=dt*(.46+1.93*finish+1.42*channel);
      V.gather.material.uniforms.power.value=(1.25*load+.26*channel+.25*impact)*fade;
      V.gather.material.uniforms.dissolve.value=release;
      V.gather.material.uniforms.casting.value=channel;
      const sealPower=(.52*load+.52*channel+.45*impact)*fade;
      V.chargeSeal.visible=sealPower>.035;
      V.chargeSeal.rotation.z-=dt*(1.8+2.7*load+4.8*channel);
      V.chargeSeal.rotation.y=.29*Math.sin(V.chargeSeal.rotation.z*.27);
      V.chargeSeal.scale.setScalar(1+.56*load+.38*impact);
      V.chargeSeal.material.uniforms.power.value=sealPower;
      V.chestFlare.visible=impact>.12;
      V.chestFlare.rotation.z=now*.004;
      V.chestFlare.scale.setScalar(.64+2.1*(1-impact));
      V.chestFlare.material.opacity=impact*.91;
      V.chestRecoil.visible=releasing&&fireAge<.31;
      if(V.chestRecoil.visible)for(const [i,ring] of V.chestRecoil.children.entries()){
        const t=clamp((fireAge-i*.043)/.25,0,1),k=1-(1-t)**2;
        ring.visible=fireAge>=i*.043&&t<1;
        ring.scale.setScalar(.34+(i===0?1.72:2.11)*k);
        ring.position.z=k*(i===0?1.02:.59);
        ring.material.opacity=(1-t)**1.43*(i===0 ? .94 : .66);
      }
      V.sash.rotation.set(.24+.04*Math.sin(now*.003-.6),-.12+.08*Math.sin(now*.00065),.69+.035*Math.sin(now*.004-.45));
      V.sash.scale.setScalar(.79+.23*spread+.041*surge);
      V.sash.material.uniforms.alpha.value=spread*fade;
      V.sash.material.uniforms.surge.value=surge;
      V.sparks.material.uniforms.alpha.value=open*(1-.88*load)*fade;
      V.sparks.material.uniforms.surge.value=surge;
      const palmFlare=shot?1-THREE.MathUtils.smoothstep(shotAge,.024,.13):0;
      V.flash.visible=palmFlare>.02;
      if(V.flash.visible){
        V.flash.position.copy(V.muzzle);
        V.hover.getWorldQuaternion(V.turnQ).invert();
        V.flash.quaternion.copy(V.turnQ).multiply(cam.quaternion);
        V.flash.scale.setScalar(.54+.56*THREE.MathUtils.smoothstep(shotAge,0,.073));
        V.flash.material.opacity=palmFlare;
      }
      const flicker=bloom*(1-THREE.MathUtils.smoothstep(opening,.24,.62));
      V.blink.visible=flicker>.01;V.blink.material.opacity=flicker;
      V.blink.scale.set(.70+1.0*open,2.4+1.6*open,1);
      const launch=shotAge<.23,wave=clamp(launch?shotAge/.23:pulseAge/.13,0,1);
      V.blast.visible=!!shot&&wave<1;
      V.blast.position.copy(V.gatePoint).addScaledVector(V.fireDir,.10);
      V.blast.quaternion.setFromUnitVectors(V.front,V.fireDir);V.blast.rotateZ(now*.012);
      V.blast.scale.setScalar((launch?1.27:.63)+1.28*wave);
      V.blast.material.opacity=(launch ? .98 : .73)*(1-wave)**1.65;
      lgPosePalmWaves(V,shot?shotAge:-1);
      V.heart.visible=open*fade>.02;
      const xg=Math.min(1,S.xc||0);
      V.heart.scale.setScalar(1.66+.06*Math.sin(now*.005)+.13*surge+.42*load+.22*drive*(1-release)+xg*(.38+.06*Math.sin(now*.012)));
      V.heart.rotation.y=.16+.19*Math.sin(now*.003+.5);
      V.heartFx.collar.material.opacity=.94*open*fade;
      V.heartFx.rim.material.opacity=(.67+.29*load)*open*fade;
      V.heartFx.uniforms.alpha.value=open*fade;
      V.heartFx.uniforms.charge.value=.32*surge+finish*(1-.68*release)+xg*(.85+.15*Math.sin(now*.012));
      V.halo.position.copy(V.haloHome).lerp(V.heart.position,.70*drive);
      const haloOpen=THREE.MathUtils.smoothstep(opening,.48,1);
      V.halo.scale.setScalar((.36+.64*haloOpen)*(1-.74*drive)*fade);
      V.haloSpin+=dt*(.69+2.65*load+2.1*channel);
      V.halo.rotation.set(.10*Math.sin(now*.0017),.19*Math.sin(now*.0013)+(1-haloOpen)*.96+drive*Math.PI,V.haloSpin);
      V.seal.mesh.rotation.z=-V.haloSpin*2;V.seal.mesh.material.opacity=.79*haloOpen;
      V.seal.rays.rotation.z=V.haloSpin*.35;V.seal.rays.material.opacity=.95*haloOpen;
      if(!V.haloCore){
        V.haloCore=lgSovereignCrystal();
        if(V.haloCore){
          V.haloCore.name='SovereignHaloCore';V.haloCore.position.z=.14;V.halo.add(V.haloCore);
          V.haloCore.getObjectByName('SovereignCrystalCore').traverse(o=>{if(o.isMesh){
            const source=o.material;o.material=source.clone();o.material.onBeforeCompile=source.onBeforeCompile;
            o.material.userData.keep=false;V.haloLight.push({material:o.material,color:source.color.clone()});
          }});
        }
      }
      if(V.haloCore){
        V.haloCore.rotation.set(.14,now*.0015,-V.halo.rotation.z+.08*Math.sin(now*.003),'ZXY');
        V.haloCore.scale.setScalar(haloOpen*(.39+.055*Math.sin(now*.004)+.15*finish));
        const haloCharge=THREE.MathUtils.smoothstep(finish,0,.42)*(1-.79*drive);
        for(const o of V.haloLight)o.material.color.copy(o.color).multiplyScalar(1+1.7*haloCharge);
      }
      for(const w of V.wrists){
        w.marks.rotation.y=w.sign*now*.001;w.pulse.rotation.y=w.sign*now*.0029;
        const power=gesture?.[0]===w.sign?gesture[1]:0;
        w.sigils.uniforms.alpha.value=spread*fade*(.69+.28*power);
        w.sigils.uniforms.power.value=power*(.48+.52*surge);
        w.sigils.ringMat.opacity=spread*fade*(.48+.42*power);
        w.sigils.loops.rotation.z=now*.00078*w.sign;
      }
      while(V.crystals.length<4){const c=lgSovereignCrystal();if(!c)break;V.halo.add(c);V.crystals.push(c);}
      V.crystals.forEach((c,i)=>{
        const a=now*.00092+i*Math.PI/2;
        c.position.set(Math.cos(a)*1.12,Math.sin(a)*1.12,0);
        c.rotation.set(0,now*.0018,a-Math.PI/2);c.scale.setScalar(.115*haloOpen);
      });
      LREQ.push({x:o.g.position.x,y:o.g.position.y+.9,z:o.g.position.z,col:'#ffdb83',int:(.47+.43*load+.62*impact)*fade,dist:3.7});
    }else{
      V.age=null;
      V.channeling=false;
      V.hover.rotation.y=0;
      for(const a of V.arms){a.amount=0;a.guard=0;}
    }
  }
  if(!shot&&gesture?.[1]>.55&&V?.arms?.length){
    if(!S.palmReady){
      S.palmReady=true;
      const arm=V.arms.find(part=>part.sign===gesture[0]);
      if(arm){
        const a=arm.hand.getWorldPosition(new THREE.Vector3()),x=a.x/S3+MW/2,y=a.z/S3+MH/2;
        FX.flashSprite(x,y,a.y-GY(x,y),'#ffe5a3',.12,.52,.09,1.55);
      }
    }
  }else S.palmReady=false;
  if(shot){
    if(!S.ultBeam)S.ultBeam=lgSovereignPalmBeam();
    const gate=S.palmGate||(S.palmGate=lgSovereignPalmGate());
    if(!gate.root.parent)scene.add(gate.root);
    const b=lgWorld(shot[4],shot[5],shot[6]);
    const a=V&&rigShot?V.hover.localToWorld(V.muzzle.clone()):lgWorld(shot[1],shot[2],shot[3]);
    lgAim(S.ultBeam,a,b);S.ultBeam.visible=S.ultBeam.scale.z>.05;
    if(!S.palmFiring||shotAge<(S.lastPalmAge||0)-.14){
      const h=a.y-GY(a.x/S3+MW/2,a.z/S3+MH/2);
      FX.flashSprite(a.x/S3+MW/2,a.z/S3+MH/2,h,'#fff7dc',.20,1.12,.105,1.98);
      if(p.id===NET.myId){shake(.7);screenKick(.24);}
    }
    if(shotAge>=LG_PALM_TRAVEL&&(!S.palmImpact||now-S.palmImpact>200)){
      S.palmImpact=now;
      const x=shot[4],y=shot[5],h=shot[6];
      FX.flashSprite(x,y,h+.12,'#ffe9a3',.17,1.32,.1,1.8);
      burst(x,y,'#ffd067',16,206,.30,1.8,{h:h+.12,vh:[.55,4],g:7});
    }
    S.palmFiring=true;S.lastPalmAge=shotAge;
    const cutoff=THREE.MathUtils.smoothstep(shotAge,LT_UL.baHold-.13,LT_UL.baHold);
    gate.root.visible=S.ultBeam.visible;gate.root.position.copy(a);gate.root.quaternion.copy(S.ultBeam.quaternion);
    gate.root.scale.setScalar((.43+.17*surge+.098*pulse)*(1-.64*cutoff));
    gate.edge.material.opacity=(.88+.10*surge)*(1-.91*cutoff);
    gate.trim.rotation.z=now*.0095;
    gate.trim.material.uniforms.power.value=(.91+.26*surge+.14*pulse)*(1-.91*cutoff);
    const reach=clamp(shotAge/LG_PALM_TRAVEL,0,1);
    S.ultBeam.scale.z*=.016+.984*(1-(1-reach)**1.42);
    S.ultBeam.scale.x=S.ultBeam.scale.y=(.33+.39*surge+.032*pulse)*(1-.925*cutoff);
    const uniforms=S.ultBeam.material.uniforms;
    uniforms.lengthM.value=Math.max(.06,S.ultBeam.scale.z);
    uniforms.ignite.value=1-THREE.MathUtils.smoothstep(shotAge,0,.19);
    uniforms.age.value=shotAge;
    LREQ.push({x:a.x,y:a.y,z:a.z,col:'#ffe399',int:.30+.26*surge,dist:2.8});
  }else{
    S.palmFiring=false;
    S.palmImpact=0;
    if(S.ultBeam)S.ultBeam.visible=false;
    if(S.palmGate)S.palmGate.root.visible=false;
  }
  lgPalmScorch(S,shot,shotAge,now);
  return form;
}
function lgWardVisual(o,S,active,now){
  const parts=S.wardCrystals||(S.wardCrystals=[]);
  while(active&&parts.length<3){
    const c=lgSovereignCrystal();if(!c)break;
    c.scale.setScalar(.23);scene.add(c);parts.push(c);
  }
  parts.forEach((c,i)=>{
    c.visible=active;if(!active)return;
    const a=-now*.00085+i*Math.PI*2/3;
    c.position.copy(o.g.position);c.position.x+=Math.cos(a)*.84;c.position.z+=Math.sin(a)*.84;
    c.position.y+=1.16+.10*Math.sin(now*.002+i);
    c.rotation.y=now*.0013;
  });
  return active&&parts.length===3;
}
// ลำแสง: ท่อเรืองแสงทอง-ขาว แกนสว่าง ขอบจาง + วงแหวนแสงตรงจุดเริ่ม
let _lgBeamM=null;
function lgBeamMat(){if(_lgBeamM)return _lgBeamM;_lgBeamM=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uK:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float uT,uK;varying vec2 vU;varying vec3 vN,vV;void main(){float f=abs(dot(normalize(vN),normalize(vV)));float core=smoothstep(0.35,0.95,f);float s=0.92+0.08*sin(vU.y*40.-uT*30.);float fade=smoothstep(1.,0.85,vU.y);vec3 col=mix(vec3(1.,0.7,0.15),vec3(1.,0.9,0.55),core);float a=(0.06+0.6*core)*s*fade*uK;gl_FragColor=vec4(col*a,a);}'});_lgBeamM.userData.keep=true;return _lgBeamM;}
function lgSovereignChestBeam(){
  const shared={time:LG_ULT_TIME,span:{value:1},age:{value:0},fade:{value:1}};
  const material=outer=>new THREE.ShaderMaterial({uniforms:{...shared,shell:{value:outer?1:0}},
    transparent:true,depthWrite:false,side:outer?THREE.DoubleSide:THREE.FrontSide,toneMapped:false,
    vertexShader:`uniform float span,age,shell;varying vec2 path;varying vec3 n,v;
      void main(){
        path=vec2(uv.x,position.z*span);
        float mouth=mix(.39,1.,smoothstep(0.,min(1.67,span*.32),path.y));
        float taper=mix(.27,1.,smoothstep(0.,min(1.22,span*.35),span-path.y));
        float recoil=exp(-age*10.)*exp(-path.y*.28);
        float ripple=1.+.19*recoil+shell*.16*sin(path.x*18.8496+path.y*2.3-age*31.);
        vec4 q=modelViewMatrix*vec4(position.xy*mouth*taper*ripple,position.z,1.);
        n=normalize(normalMatrix*normal);v=-q.xyz;gl_Position=projectionMatrix*q;
      }`,
    fragmentShader:`uniform float time,span,age,fade,shell;varying vec2 path;varying vec3 n,v;
      void main(){
        float d=path.y,a=path.x*6.283185;
        float facing=abs(dot(normalize(n),normalize(v)));
        float fire=exp(-age*10.),flow=fract(d*.57-time*9.4+.12*sin(a*5.));
        float dash=smoothstep(.053,.14,flow)*(1.-smoothstep(.48,.86,flow));
        float strand=.5+.5*sin(a*5.+.34*sin(d*.75-time*5.4)+.19*sin(d*2.8-time*13.));
        float stream=pow(strand,9.)*(.42+.58*dash);
        float tip=smoothstep(0.,min(.58,span*.28),span-d);
        float pulse=pow(max(0.,1.-abs(d-age*78.)*.69),3.);
        vec3 core=mix(vec3(2.01,.60,.075),vec3(4.,3.36,2.21),smoothstep(.02,.78,facing));
        vec3 fold=mix(vec3(1.25,.28,.025),vec3(2.28,1.51,.42),dash);
        float face=gl_FrontFacing?1.:.39;
        float vein=pow(.5+.5*cos(a*3.-d*.81+age*16.),15.);
        float veil=.037+.72*stream+.18*vein+.21*pulse;
        vec3 gold=mix(core,fold,shell)*(1.+.29*fire+.26*pulse);
        gl_FragColor=vec4(gold,fade*tip*mix(.86+.14*facing,veil*face,shell));
      }`});
  const beam=lgTube(material(false),.68,42);beam.name='SovereignChestBeam';beam.renderOrder=6;
  const mantle=lgTube(material(true),1.24,46);mantle.name='SovereignChestBeamMantle';mantle.renderOrder=7;
  beam.add(mantle);
  return beam;
}
function lgSovereignPalmBeam(){
  const uniforms={time:LG_ULT_TIME,lengthM:{value:1},ignite:{value:0},age:{value:0}};
  const vertexShader=`uniform float lengthM;varying vec2 path;varying vec3 n,v;
    void main(){
      path=vec2(uv.x,position.z);
      float remaining=(1.-path.y)*lengthM;
      float taper=mix(.20,1.,smoothstep(0.,min(.78,lengthM*.41),remaining));
      vec3 p=vec3(position.xy*taper,position.z);
      vec4 q=modelViewMatrix*vec4(p,1.);v=-q.xyz;n=normalize(normalMatrix*normal);
      gl_Position=projectionMatrix*q;
    }`;
  const coreMat=new THREE.ShaderMaterial({uniforms,vertexShader,transparent:true,depthWrite:false,toneMapped:false,
    fragmentShader:`uniform float time,lengthM,ignite;varying vec2 path;varying vec3 n,v;
      void main(){
        float d=path.y*lengthM,remaining=lengthM-d;
        float facing=smoothstep(.04,.94,abs(dot(normalize(n),normalize(v))));
        float seam=.5+.5*sin(d*6.1-time*30.+path.x*18.8496);
        float moving=pow(seam,7.);
        float tip=smoothstep(.014,min(.34,lengthM*.27),remaining);
        vec3 edge=vec3(1.48,.44,.036),hot=vec3(3.4,2.83,1.89);
        vec3 color=mix(edge,hot,clamp(.16+.83*facing+.15*moving,0.,1.));
        gl_FragColor=vec4(color*(1.+.26*ignite),tip*(.78+.21*facing));
      }`});
  const beam=lgTube(coreMat,1.3,30);beam.name='SovereignPalmBeam';   // thicker to match the 30-wide hitbox (user 2026-11-25, was .70 / 1.43)
 beam.renderOrder=6;
  const sheathMat=new THREE.ShaderMaterial({uniforms,vertexShader,transparent:true,depthWrite:false,
    side:THREE.DoubleSide,toneMapped:false,
    fragmentShader:`uniform float time,lengthM,ignite;varying vec2 path;varying vec3 n,v;
      void main(){
        float d=path.y*lengthM,remaining=lengthM-d,a=path.x*6.283185;
        float rim=pow(1.-abs(dot(normalize(n),normalize(v))),1.5);
        float offset=a*2.-d*1.9+time*3.8;
        float weave=pow(.5+.5*cos(offset+.26*sin(d*1.8-time*9.)),9.);
        float run=fract(d*.59-time*6.4),packet=smoothstep(.09,.28,run)*(1.-smoothstep(.56,.92,run));
        float tip=smoothstep(0.,min(.61,lengthM*.32),remaining);
        vec3 gold=mix(vec3(1.06,.22,.021),vec3(2.09,1.30,.32),packet);
        float face=gl_FrontFacing ? 1. : .52;
        gl_FragColor=vec4(gold,tip*face*(.065*rim+.69*weave*(.19+.81*packet))*(1.+.20*ignite));
      }`});
  const sheath=lgTube(sheathMat,2.5,36);sheath.name='SovereignPalmCurrent';sheath.renderOrder=7;beam.add(sheath);
  const seeds=[];
  for(let i=0;i<26;i++)seeds.push(i/26,(i*17%29)/29,(i*11%31)/31);
  for(let i=0;i<22;i++)seeds.push(i/22,(i*13%23)/23,1+(i*7%23)/23);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(seeds,3));
  const moteMat=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,
    vertexShader:`uniform float time,lengthM,ignite,age;varying float fade;
      void main(){
        float seed=fract(position.z),flash=step(1.,position.z);
        float t=fract(position.x+time*(15.+seed*8.)/max(2.,lengthM));
        float a=position.y*6.283+t*lengthM*.79+time*1.64,r=.90+seed*.82;
        float repeat=step(.32,age),pulseAge=mod(max(0.,age-.32),.37);
        float launchAge=max(0.,mix(age,pulseAge,repeat)-position.x*.045);
        if(flash>.5){
          t=min(.96,launchAge*(3.5+seed*9.5)/max(.20,lengthM));
          r=.14+launchAge*(9.5+seed*15.4);a=position.y*6.283+launchAge*6.7;
        }
        vec4 q=modelViewMatrix*vec4(cos(a)*r,sin(a)*r,t,1.);
        gl_Position=projectionMatrix*q;
        gl_PointSize=clamp((17.+27.*seed+14.*ignite+22.*flash)/(-q.z),1.5,10.);
        fade=mix(smoothstep(0.,.08,t)*(1.-smoothstep(.71,.995,t)),
          smoothstep(0.,.015,launchAge)*(1.-smoothstep(.049,mix(.28,.15,repeat),launchAge))*(1.-.42*repeat),flash);
      }`,
    fragmentShader:`varying float fade;void main(){
      vec2 p=abs(gl_PointCoord-.5);
      float spark=1.-smoothstep(.14,.49,p.x*.82+p.y);
      gl_FragColor=vec4(1.37,.81,.20,fade*spark);
    }`});
  const motes=new THREE.Points(geometry,moteMat);motes.name='SovereignPalmMotes';motes.frustumCulled=false;motes.renderOrder=8;
  beam.add(motes);return beam;
}
// สายลิงก์: ความทึบไม่เท่ากันตามหน้าตัด (ขอบจาง กลางเข้ม เป็นแถบ) + ลายวิ่งไปตลอด
let _lgLinkM=null;
function lgLinkMat(){if(_lgLinkM)return _lgLinkM;_lgLinkM=new THREE.ShaderMaterial({uniforms:{uT:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uT;varying vec2 vU;void main(){float a=vU.x*6.2832;float band=0.5+0.5*sin(a*3.+vU.y*14.-uT*5.);float band2=0.5+0.5*sin(a*1.-vU.y*9.+uT*3.3);float run=smoothstep(0.6,1.,0.5+0.5*sin(vU.y*30.-uT*12.));float al=(0.12+0.5*band*band2+0.45*run)*smoothstep(0.,0.06,vU.y)*smoothstep(1.,0.94,vU.y);gl_FragColor=vec4(vec3(1.,0.72,0.2)*al*1.6,al);}'});_lgLinkM.userData.keep=true;return _lgLinkM;}
let lgUnitTube=null;
function lgTube(mat,r,segments=1){
  const unit=r===1&&segments===1;
  let g=unit&&lgUnitTube;
  if(!g){
    g=new THREE.CylinderGeometry(r,r,1,16,segments,true).translate(0,0.5,0).rotateX(Math.PI/2);
    if(unit){g.userData.keep=true;lgUnitTube=g;}
  }
  const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=5;scene.add(m);return m;}
function lgAim(m,a,b){m.position.copy(a);m.lookAt(b);m.scale.set(1,1,a.distanceTo(b));}
function lightFX(o,p,pz,now,dt,velocity){
  const L=p.lt,s=LGV.st.get(p.id);
  if(!L){if(s)lgClear(s);lgAllyShield(p.id,0,now);return;}
  LGV.now=now;const S=lgState(p.id),n=L[0]|0,alive=p.al&&!p.dn,empOn=alive&&(L[5]|0)===1;S.t+=dt;
  lgAllyShield(p.id,empOn&&L[1]&&L[1]!=='P'?L[1]:0,now);
  if(!empOn&&S.empAura){fxKill(S.empAura);S.empAura=null;}
  LG_ULT_TIME.value=now/1000;
  if(getKit(p.id).path===LIGHTP||L[14]||L[15]){
    loadModel(LG_ULT_ASSET);loadModel(LG_CRYSTAL_ASSET);
  }
  const ward=lgWardVisual(o,S,!!L[15]&&alive,now);
  lgLanceForm(o,p,S,L,alive,pz,now);
  if(lgUltVisual(o,p,S,L[14],alive,now,dt)){lgClearBase(S);return;}
  o.g.updateWorldMatrix(true,false);
  // ---------- Light Step (ผู้ใช้ 2026-11-16 รอบ 2): วาร์ปแวบเดียว • ตัวโผล่มาเป็นร่างแสงนีออน แล้วจางกลับเป็นตัวปกติ + ท่าลงพื้น ----------
  // ลำดับ: 0–0.09 วิ ตัวยังอยู่ที่เดิมแต่กลายเป็นร่างแสงนีออน → แวบ (ปริซึมหดเป็นเส้น) → หาย 0.04 วิ (เส้นแสงแวบ) → โผล่ที่ใหม่เป็นร่างแสง แล้วจางกลับตัวปกติ • คริสตัลหาย/โผล่พร้อมตัว
  S.crHide=false;
  if(S.step){const st=S.step,t=(now-st.t0)/1000,T1=LGSH.stepOut,T2=T1+LGSH.stepHide;
    if(!S.orbT){S.orbT=lgTube(lgBeamMat(),1);}
    if(t<T1){o.g.visible=true;o.g.position.copy(st.a0);o.g.updateWorldMatrix(true,false);const k=clamp(t/0.05,0,1);lgNeon(o,k);
      o.b.rotation.x-=0.2*k;if(o.armL&&o.armR){o.armL.rotation.z-=0.5*k;o.armR.rotation.z+=0.5*k;}o.b.updateWorldMatrix(true,true);}   // ท่าก่อนแวบ: ตัวเอนหลังนิด แขนหุบ
    else{if(!st.outD){st.outD=1;FX.flashSprite(st.x,st.y,st.h+1.1,'#fff1c6',.24,1.9,.13,1.6);fxPlay('light/step_out',{x:st.x,y:st.y,h:st.h,aim:false});}
      if(!st.inD&&t>=T2){st.inD=1;FX.flashSprite(st.x2,st.y2,st.h2+1.1,'#fff1c6',.35,2.25,.13,1.8);if(!st.air)ring(st.x2,st.y2,'#ffc96b',39,.19,st.h2+.06);fxPlay('light/step_in',{x:st.x2,y:st.y2,h:st.h2,gh:st.h2,aim:false});if(p.id===NET.myId){shake(.32);screenFlash('#ffedb9',.13,.10);}}
      const lt=t-T1;if(lt<0.12){S.orbT.visible=true;lgAim(S.orbT,st.a,st.b);S.orbT.scale.x=S.orbT.scale.y=0.22*(1-lt/0.12);}else S.orbT.visible=false;   // เส้นแสงแวบระหว่าง 2 จุด
      o.g.visible=t>=T2;S.crHide=t<T2;if(t>=T2&&!st.crS){st.crS=1;S.crSnap=1;}
      const u=clamp((t-T2)/0.25,0,1);lgNeon(o,t<T2?0:0.85*(1-u*u));   // ร่างแสงนีออน → ตัวปกติ
      if(t>=T2&&u<1){const e=1-u,c=e*e;if(!st.air){o.b.position.y-=0.22*c;o.b.rotation.x+=0.35*c;}if(o.armL&&o.armR){o.armL.rotation.z+=0.9*c;o.armR.rotation.z-=0.9*c;}o.b.updateWorldMatrix(true,true);}}   // มีพื้น: ย่อรับแรง • กลางอากาศ: กางแขนก่อนตก
    if(t>0.75){S.step=null;o.g.visible=true;lgNeon(o,0);S.orbT.visible=false;}}
  // ---------- Empower Light: ยกมือซ้ายแบ (ประกายดูดเข้ามือ) → กำมือดึงลงเร็ว (คลื่นแสงรอบตัว) • คริสตัลหมุนไว 2 รอบ ----------
  S.empSp=S.empSp||0;
  if(o.empOn){o.empT+=dt;const t=o.empT,R1=0.45,R2=0.6,HOLD=0.85,hand=()=>o.armL?o.armL.localToWorld(new THREE.Vector3(0,-0.5,0)):o.g.position.clone().add(new THREE.Vector3(0,1.8,0));
    if(t<dt*1.5){const h=hand();fxPlay('light/emp_gather',{x:h.x/S3+MW/2,y:h.z/S3+MH/2,h:h.y-GY(h.x/S3+MW/2,h.z/S3+MH/2),aim:false});}
    const w=t<0.12?t/0.12:(t>HOLD?Math.max(0,1-(t-HOLD)/0.25):1);
    if(o.armL&&w>0){let ax,tw,lx,dy=0,fa=0;
      if(t<R1){const e=t/R1;ax=-2.5-0.35*e*e;tw=0.15*e;lx=-0.12*e;}   // แบมือ: ยกขึ้นช้า ๆ ตัวบิดเปิดไปทางมือ เอนหลังนิด
      else{const e=clamp((t-R1)/(R2-R1),0,1),f=1-(1-e)*(1-e);ax=-2.85+1.35*f;tw=0.15-0.41*f;lx=-0.12+0.38*f;dy=-0.1*f;fa=f;}   // กำดึงลง: ศอกลง แขนท่อนล่างงอชี้ขึ้น ตัวบิดเข้าหามือ โน้มหน้า ย่อ
      o.armL.rotation.x=lerp(o.armL.rotation.x,ax,w);o.armL.rotation.z=lerp(o.armL.rotation.z,0.3,w);o.natFaL=Math.max(o.natFaL||0,fa*w);
      // twist around the ready-stance yaw (40°), not around 0: the ready stance is off while the arm is posed, so a twist from 0 turned the
      //  back to the aim and the body snapped 66° when the stance came back (user 2026-12-07: "ตัวหันผิดทาง"). Twist is now ±15° max and
      //  the yaw stays on the stance value to the end, so the hand-over to readyStance is seamless.
      o.b.rotation.y=LG_EMP_YAW+tw*w;o.b.rotation.x+=lx*w;o.b.position.y+=dy*w;o.b.updateWorldMatrix(true,true);}
    else if(o.empOn)o.b.rotation.y=LG_EMP_YAW;
    if(t>=R1+0.06&&!o.empB){o.empB=1;fxPlay('light/emp_burst',{x:o.g.position.x/S3+MW/2,y:o.g.position.z/S3+MH/2,h:0,a:p.a||0,aim:false});
      if(empOn){fxKill(S.empAura);S.empAura=fxPlay('light/emp_aura',{x:p.x,y:p.y,h:0,follow:p.id,p:{t:LT_EM.t-t},aim:false});}
      if(p.id===NET.myId)shake(0.2);S.empX=now;}
    // คริสตัล: ตอนแบมือหมุนเร็วเข้ามาใกล้ตัว • กำมือ → กางออกวงกว้างแล้วค่อยกลับ
    S.empSp=(S.empSp||0)+dt*(t<R1?14:t<R2+0.1?24:5);S.empRr=t<R1+0.06?1.5:null;
    if(t>HOLD+0.3){o.empOn=0;}}
  // ---------- Shard Storm: ชูไม้วนวงเหนือหัว 2 รอบ (คริสตัลหมุนไว) → ฟาดชี้ไปทางเพื่อน ส่งคริสตัล ----------
  if(o.stOn){o.stT+=dt;const t=o.stT,UP=0.12,SP=0.42,PT=0.58,END=0.9,w=t<UP?t/UP:(t>END?Math.max(0,1-(t-END)/0.2):1);
    if(o.armR&&w>0){let ax,az,tw=0,lx=0;
      if(t<SP){const e=clamp(t/UP,0,1),ph=t/SP*Math.PI*4;ax=lerp(-1.0,-2.95,e)+0.22*Math.sin(ph);az=-0.25*Math.cos(ph);tw=-0.12*e;lx=-0.06*e;}   // ชูไม้ วงกลมเหนือหัว
      else{const e=clamp((t-SP)/(PT-SP),0,1),f=1-(1-e)*(1-e)*(1-e);ax=lerp(-2.95,-1.45,f);az=0;tw=-0.12+0.42*f;lx=-0.06+0.2*f;}   // ฟาดลงชี้ไปข้างหน้า ตัวบิดตามไม้ โน้มหน้า
      o.armR.rotation.x=lerp(o.armR.rotation.x,ax,w);o.armR.rotation.z=lerp(o.armR.rotation.z,az,w);o.b.rotation.y+=tw*w;o.b.rotation.x+=lx*w;o.b.updateWorldMatrix(true,true);}
    S.empSp=(S.empSp||0)+dt*(t<SP?22:4);
    if(t>=LT_VS_RELEASE&&!o.stF){o.stF=1;const ev=o.stEv;if(ev){const a=o.tipW?o.tipW.clone():o.g.position.clone().add(new THREE.Vector3(0,1.6,0));lgArcFx(a,lgWorld(ev.x,ev.y,0.4),LT_VS_TRAVEL,1.5,()=>{burst(ev.x,ev.y,'#edb65c',12,156,.34,1.65,{h:.45,g:1});});}if(p.id===NET.myId)shake(0.15);}
    if(t>END+0.2)o.stOn=0;}
  {const k=S.empX?(now-S.empX)/1000:9;const base=(L[5]|0)===1?1.8:1.0;S.empR=S.empRr!=null?S.empRr:(k<1.6?base+0.6*Math.max(0,1-k/1.6)*Math.min(1,k/0.15):base);if(!o.empOn)S.empSp=(S.empSp||0)+dt*Math.max(0,3*(1-k/1.6));}
  const allyId=L[1];
  if(empOn){S.empSp=(S.empSp||0)+dt*3.5;if(allyId&&allyId!=='P')LGV.empA[allyId]=now;}
  lgEmpFx(S,o,empOn,now,dt);lgEmpOutline(o,empOn&&!S.step&&o.g.visible);
  {const oh=(L[17]|0)===1;if(S.ohOn&&!oh){S.ohEnd=now;for(const c of S.cr)if(c.visible){const P=c.position;fxPlay('light/crystal_in',{x:P.x/S3+MW/2,y:P.z/S3+MH/2,h:P.y-GY(P.x/S3+MW/2,P.z/S3+MH/2),aim:false,s:0.6});}}S.ohOn=oh;   // ร้อนเกิน: คริสตัลหรี่+ห้อยต่ำ 2 วิ → ครบแล้วหมุนตัวเองแวบ = พร้อมยิง
    S.ohK=clamp((S.ohK||0)+(oh?dt/0.25:-dt/0.5),0,1);const sp=S.ohEnd?clamp(1-(now-S.ohEnd)/700,0,1):0;S.crSpin=(S.crSpin||0)+dt*sp*sp*28;lgCrDim(S,S.ohK,sp);}
  // ---------- คริสตัลกับตัว ----------
  while(S.cr.length<3){const c=lgCrystalMesh(1);c.name='Radiance own crystal';scene.add(c);S.cr.push(c);}
  const beam=L[4]|0,ba=L[10]||0,shOn=L[11]|0,bp=beam!==0||(L[24]||0)<0?(L[13]||0):0;
  if(shOn&&o.shield)o.shield.visible=false;   // ไม่ใช้โล่ลูกแก้วปกติ (ใช้หกเหลี่ยม)
  // ท่า BA (ผู้ใช้ 2026-11-16): ตัวหันข้างเต็ม ๆ หัวหันไปทางเล็ง แขนขวากางชี้ไปทางเล็ง
  if((beam!==0||(L[24]||0)<0)&&alive){o.g.rotation.y=Math.atan2(Math.cos(ba),Math.sin(ba));o.g.updateWorldMatrix(true,false);}
  // ลอยขึ้นนุ่ม ๆ ฝั่งภาพ (snapshot มาเป็นช่วง ๆ ทำให้ขึ้นแบบหยุด ๆ): นับเวลาเอง แล้วอิงพื้นจาก snapshot แบบกรองนุ่ม
  if(beam!==0&&alive&&n>0){const py=o.g.position.y;o.lgFlT=Math.min(1,(o.lgFlT||0)+dt/LTV.baRise);const u=o.lgFlT,e=u*u*u*(u*(u*6-15)+10),fl=LTV.baFloat*e;
    if(o.lgY0===undefined)o.lgY0=py;else o.lgY0+=(py-fl-o.lgY0)*Math.min(1,dt*3);
    o.g.position.y=o.lgY0+fl;o.g.updateWorldMatrix(true,false);}
  else{o.lgFlT=0;o.lgY0=undefined;}   // ตัวหันตามทิศลำแสงจริงเสมอ
  {const kk=lgKickK(S,dt),on=(beam!==0||kk>.02||(L[24]||0)<0)&&alive,k=o.lgPose=(o.lgPose||0)+((on?1:0)-(o.lgPose||0))*Math.min(1,dt*(on?6:4));
    if(k>0.01){const LP=LGPOSE;
      const side=clamp((velocity?.lvx||0)*.055,-.23,.23)*k,forward=clamp((velocity?.lvz||0)*.065,-.23,.23)*k;
      S.leanX=lerp(S.leanX||0,forward,1-Math.exp(-12*dt));
      S.leanZ=lerp(S.leanZ||0,-side,1-Math.exp(-12*dt));
      o.b.rotation.y+=LP.body*k;
      if(kk>0){const ks=kk*S.kick.s;o.b.rotation.y+=LGKICK.twist*ks;o.b.rotation.x+=LGKICK.back*ks;}   // final burst knocks the body back and twists it away from the shooting arm
      _lgLeanBase.copy(o.b.quaternion);
      o.b.rotation.x+=S.leanX;o.b.rotation.z+=S.leanZ;
      if(o.legs){
        o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,.14,k);
        o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,-.08,k);
      }
      if(o.armR){o.armR.rotation.x=lerp(o.armR.rotation.x,LP.ax,k);o.armR.rotation.y=lerp(o.armR.rotation.y,0,k);o.armR.rotation.z=lerp(o.armR.rotation.z,LP.az-bp,k);   // y reset: last frame's aim turn must not build up
        o.armR.quaternion.premultiply(_lgLeanUndo.copy(o.b.quaternion).invert().multiply(_lgLeanBase));
        lgArmAim(o,ba,bp,k*LP.aim);   // hand on the real beam line (user 2026-12-07: BA arm spread out sideways, not pointing forward)
        let kx=0,kz=0;if(kk>0){kz+=LGKICK.armZ*kk*S.kick.s;kx+=LGKICK.armX*kk*S.kick.s;}   // hand flips up from the recoil
        const ht=(L[16]||0)/100,hs=ht*ht*0.11*k;if(hs>0.002){const t=now;kx+=hs*(Math.sin(t/21)+0.6*Math.sin(t/13.7));kz+=hs*(Math.sin(t/17.3)+0.6*Math.sin(t/29));}
        if(kx||kz)o.armR.quaternion.multiply(_lgAimQ.setFromEuler(_lgAimE.set(kx,0,kz)));}
      o.b.updateWorldMatrix(true,true);}
    o.lgHeadYaw=k>0.01?LGPOSE.head*k:0;}
  if(o.tip){o.tip.getWorldPosition(_lgW);}else _lgW.copy(o.g.position).add(new THREE.Vector3(0,1.4,0));
  const fwd=new THREE.Vector3(Math.cos(ba)*Math.cos(bp),Math.sin(bp),Math.sin(ba)*Math.cos(bp)),side=new THREE.Vector3(-Math.sin(ba),0,Math.cos(ba)),up=new THREE.Vector3(0,1,0),rUp=new THREE.Vector3().crossVectors(side,fwd).normalize();
  const ringC=_lgW.clone().addScaledVector(fwd,0.35);
  const nearRelease=beam<0&&(L[12]||0)>LTV.baCharge-.12;
  if(nearRelease&&!S.prismReady){
    const wx=ringC.x/S3+MW/2,wy=ringC.z/S3+MH/2;
    FX.flashSprite(wx,wy,ringC.y-GY(wx,wy),'#ffe7a8',.13,.65,.10,1.30);
  }
  S.prismReady=nearRelease;
  for(let i=0;i<3;i++){const c=S.cr[i];c.visible=alive&&i<n&&!S.crHide;if(!c.visible)continue;if(!shOn)c.scale.setScalar(empOn?1.2+0.08*Math.sin(now/90+i):1);
    let P;
    if(beam!==0&&n>0){   // คริสตัลบินไปรวมที่ปลายไม้ทีละชิ้นก่อนชาร์จเต็ม • ยิง: หมุนช้าลง (1 ชิ้น = อยู่กลาง ไม่หมุน)
      const ch=beam<0?(L[12]||0)/LTV.baCharge:1;
      const bk=(L[5]|0)===1?2:1;if(beam<0){S.spin=(S.spin||0)+dt*(ch<0.66?0:3.2*bk);}else S.spin=(S.spin||0)+dt*1.6*bk;
      let Pt;
      if(n===1)Pt=ringC.clone();
      else{const a=S.spin+i*Math.PI*2/n,r=0.5;Pt=ringC.clone().addScaledVector(side,Math.cos(a)*r).addScaledVector(rUp,Math.sin(a)*r);}
      const t0=0.094+i*0.188,u=beam<0?clamp((ch-t0)/0.312,0,1):1;   // บินเข้าปลายไม้ก่อน แล้วกางออกไปที่วง
      if(!c.lgFrom)c.lgFrom=c.position.clone();
      if(u<0.6){const e=u/0.6,f=e*e*(3-2*e);P=c.lgFrom.clone().lerp(_lgW,f);if(f>0&&f<1)P.y+=Math.sin(f*Math.PI)*0.2;}
      else{const e=(u-0.6)/0.4,f=e*e*(3-2*e);P=_lgW.clone().lerp(Pt,f);}
      c.position.copy(P);c.rotation.set(0,n===1?0:S.spin*2,0);continue;}   // ตัวคริสตัลตั้งขึ้นเสมอ
    c.lgFrom=null;
    if(shOn){   // โล่: คริสตัลเรียงสามเหลี่ยมกลางกำแพงรังผึ้ง (ด้านนอก)
      const a=p.a||0,sx=(i-(n-1)/2)*(n>2?2.2:1.3),sy=1.75+0.12*Math.sin(S.t*2+i);P=o.g.position.clone().add(new THREE.Vector3(Math.cos(a)*(LGSH.R-0.6)-Math.sin(a)*sx,sy,Math.sin(a)*(LGSH.R-0.6)+Math.cos(a)*sx));if(S.shGl){const g=S.shGl[i];g.visible=true;g.position.copy(c.position);g.scale.setScalar(1.5+0.2*Math.sin(S.t*5+i));}c.scale.setScalar(2.2);c.traverse(m=>m.renderOrder=12);   // คริสตัลหลังกำแพง ส่องแสง
      if(i<2)LREQ.push({x:P.x,y:P.y,z:P.z,col:'#ffc04a',int:1.1,dist:4});c.rotation.y+=dt*2;}
    else{const a=S.t*0.9+i*Math.PI*2/3+(S.empSp||0),er=S.empR||1.0;P=o.g.position.clone().add(new THREE.Vector3(Math.cos(a)*er,1.45-0.3*(S.ohK||0)+0.08*Math.sin(S.t*2+i),Math.sin(a)*er));c.rotation.y=S.t*1.5+(S.crSpin||0);}
    if(S.crSnap)c.position.copy(P);else c.position.lerp(P,Math.min(1,dt*14));}
  S.crSnap=0;
  // ---------- ลำแสง ----------
  if(!(beam>0&&alive)&&!((L[24]||0)<0&&alive))S.pb=0;   // resting between bursts keeps S.pb so the first-shot kick does not replay every cycle
  if(beam>0&&alive){if(!S.beam){S.beam=lgTube(lgBeamMat(),1);S.ring=new THREE.Mesh(new THREE.TorusGeometry(0.3,0.03,8,40),new THREE.MeshBasicMaterial({color:hdr('#fff1c0',2.4),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(S.ring);}
    if(!(S.pb>0)){S.fireT=now;   // ลำแรกออก: แรงกระแทก (VFX Studio light/ba_fire) + ลำหนาพุ่งแล้วหด + จอสั่นเบา ๆ (ของเรา)
      {const q=ringC.clone().addScaledVector(fwd,-0.6),fx0=q.x/S3+MW/2,fy0=q.z/S3+MH/2;fxPlay('light/ba_fire',{x:fx0,y:fy0,h:q.y-1.3-GY(fx0,fy0),a:ba,aim:false,s:empOn?1.5:1});}if(p.id===NET.myId)shake(empOn?0.3:0.18);}
    const cy=L[24]||0,kick=Math.max(0,1-(now-(S.fireT||0))/220),len=(L[9]??600)*S3,w=[0.058,0.115,0.215,0.35][Math.min(3,beam-1)]*(1+1.6*kick*kick)*(1+0.7*cy*cy+0.12*cy*Math.sin(now/25));S.pb=beam;   // beam swells + flickers as the burst nears
    const end=o.g.position.clone().addScaledVector(up,1.35).addScaledVector(fwd,len),axis=end.clone().sub(ringC);
    const visible=axis.dot(fwd)>0.01;
    S.beam.visible=visible;S.ring.visible=false;
    if(visible){lgAim(S.beam,ringC,end);}(S.bA||=new THREE.Vector3()).copy(ringC);(S.bB||=new THREE.Vector3()).copy(end);S.bT=now;   // last beam ends, for the final burst
    _lgBeamM.uniforms.uT.value=now/1000;S.ring.position.copy(ringC);S.ring.lookAt(ringC.clone().add(fwd));S.ring.scale.setScalar(0.8+0.25*Math.sin(now/60));
    axis.normalize();S.bWall=(L[18]|0)>0;S.bHitK=L[18]|0;S.me=o;S.bHeat=(L[16]||0)/100;S.bSt=Math.max(0,beam-1);
    lgBaCore(S,visible,ringC,end,axis,w*(empOn?1.15:1),now);
    lgEmpBeam(S,visible&&empOn,ringC,end,axis,w,now);if(visible)S.beam.scale.x=S.beam.scale.y=w*(empOn?1.45:1)*(S.bPulse||1);   // ลำเต้นเป็นจังหวะ (S.bPulse จาก lgBaCore)
    LREQ.push({x:ringC.x,y:ringC.y,z:ringC.z,col:'#ffd36a',int:0.7,dist:4});
}
  else if(S.beam){S.beam.visible=S.ring.visible=false;lgEmpBeam(S,false);lgBaCore(S,false);}
  // ---------- โล่รังผึ้ง (ผู้ใช้ 2026-11-16 ref: กำแพงหกเหลี่ยมโค้งรอบหน้า คริสตัลมาก = กว้าง/ใหญ่) ----------
  lgShield(S,o,p,n,shOn&&alive,now,dt);
  // ---------- สายลิงก์ ----------
  const lp=L[2];
  if(lp&&alive){if(!S.link)S.link=lgTube(lgLinkMat(),0.09);S.link.visible=true;
    const a=o.g.position.clone().add(new THREE.Vector3(0,1.3,0));let b;
    if(L[1]&&L[1]!=='P'){const ao=PM3.get(L[1]);b=ao?ao.g.position.clone().add(new THREE.Vector3(0,1.3,0)):lgWorld(lp[0],lp[1],1.3);}else b=lgWorld(lp[0],lp[1],1.0);
    // สายลิงก์พุ่งออกจากอกเราไปหาคู่หู (0.6 วิ) มีหัวแสงนำ → ถึงแล้วแวบแสงที่คู่หู • ตอนหลุด/เรียกคืน สายหดกลับเข้าหาเรา
    const tgt=L[1]||'P';if(S.lkTo!==tgt){S.lkTo=tgt;S.lkT0=now;S.lkHit=0;}
    const gk=clamp((now-S.lkT0)/600,0,1),ge=1-(1-gk)*(1-gk),bb=a.clone().lerp(b,ge);S.lkA=a.clone();S.lkB=b.clone();S.unT0=0;
    lgAim(S.link,a,bb);_lgLinkM.uniforms.uT.value=now/1000;
    if(!S.lkHead){S.lkHead=new THREE.Sprite(new THREE.SpriteMaterial({map:LGV.glowT||(LGV.glowT=lgGlowTex()),color:hdr('#fff0c0',2.6),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(S.lkHead);}
    S.lkHead.visible=gk<1;if(gk<1){S.lkHead.position.copy(bb);S.lkHead.scale.setScalar(0.7);}
    if(gk>=1&&!S.lkHit){S.lkHit=1;const bx=b.x/S3+MW/2,by=b.z/S3+MH/2;fxPlay('light/crystal_in',{x:bx,y:by,h:b.y-GY(bx,by),aim:false});}
    if(L[1]==='P'){if(!S.prism){S.prism=lgCrystalMesh(2.2);scene.add(S.prism);}S.prism.visible=true;S.prism.position.copy(lgWorld(lp[0],lp[1],1.0+0.1*Math.sin(now/400)));S.prism.rotation.y=now/700;}
    else if(S.prism)S.prism.visible=false;}
  else{if(S.prism)S.prism.visible=false;
    if(S.lkTo&&S.lkA){S.lkTo=null;S.unT0=now;}   // หดกลับ
    const uk=S.unT0?clamp((now-S.unT0)/420,0,1):1;
    if(S.link&&uk<1&&alive){const a=o.g.position.clone().add(new THREE.Vector3(0,1.3,0)),e=uk*uk;S.link.visible=true;lgAim(S.link,a,S.lkB.clone().lerp(a,e));if(S.lkHead){S.lkHead.visible=true;S.lkHead.position.copy(S.lkB.clone().lerp(a,e));}}
    else{if(S.link)S.link.visible=false;if(S.lkHead)S.lkHead.visible=false;S.unT0=0;}}
  // ---------- คริสตัลที่ได้จากคู่หู (หมุนรอบตัวช้า ๆ) ----------
  const an=L[3]|0;
  while(S.ally.length<an){const c=lgCrystalMesh(0.85);c.name='Crystal Bond gift';scene.add(c);S.ally.push(c);}
  for(let i=0;i<S.ally.length;i++){const c=S.ally[i];c.visible=alive&&!ward&&i<an;if(!c.visible)continue;const a=-S.t*0.7+i*Math.PI*2/Math.max(1,an);
    c.scale.setScalar(LGV.empA[p.id]&&now-LGV.empA[p.id]<300?1.05+0.08*Math.sin(now/90+i):0.85);c.position.copy(o.g.position).add(new THREE.Vector3(Math.cos(a)*0.62,1.55+0.06*Math.sin(S.t*2+i),Math.sin(a)*0.62));c.rotation.y=S.t;}
  if(an>0&&alive&&!ward){if(!S.aura){S.aura=new THREE.Mesh(new THREE.CircleGeometry(0.9,40),new THREE.MeshBasicMaterial({map:LGV.glowT||(LGV.glowT=lgGlowTex()),color:hdr('#ffb847',1),transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false}));S.aura.rotation.x=-Math.PI/2;scene.add(S.aura);}
    S.aura.visible=true;S.aura.position.copy(o.g.position).add(new THREE.Vector3(0,0.04,0));S.aura.scale.setScalar(0.8+0.15*an);S.aura.material.opacity=0.28+0.1*an+0.05*Math.sin(S.t*3);}else if(S.aura)S.aura.visible=false;   // ออร่าทองที่เท้าคู่หู
  lgSipView(p,o,S,L[25],alive,dt,now);   // Sun Siphon orb + hold/throw pose (replaced the Sanctum Crystal view 2026-12-07)
  // ---------- Shard Storm: วงใบมีดคริสตัลหมุนอยู่กับที่ (ไม่ตามตัว) ----------
  const W=L[8];
  if(W){if(!S.veil){S.veil=new THREE.Group();S.veil.name='Shard Storm orbit';S.vB=[];const sm=new THREE.MeshBasicMaterial({color:hdr('#ffb840',1.1),transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
      for(let r=0;r<2;r++){const n=r?3:2,ro=r?0.78:0.42;for(let q=0;q<n;q++){const b=new THREE.Group(),c=lgCrystalMesh(1);c.rotation.z=Math.PI/2;c.scale.set(3.6,5.2,2.2);b.add(c);
        const materials=c.children.map(mesh=>{
          const material=mesh.material=mesh.material.clone();
          material.userData.keep=false;material.depthWrite=false;
          return {material,opacity:material.opacity};
        });
        const st=new THREE.Mesh(new THREE.RingGeometry(ro-0.018,ro+0.018,32,1,0,0.8),sm);st.rotation.x=-Math.PI/2;S.veil.add(st);S.vB.push({b,st,r,ro,a0:q*Math.PI*2/n,materials});S.veil.add(b);}}
      S.veilR=new THREE.Mesh(new THREE.RingGeometry(.976,1,88).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:hdr('#ffc652',1.20),transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
      S.veilF=new THREE.Mesh(new THREE.RingGeometry(0,1,56,7).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:lgHoneyTex(),color:hdr('#ffb845',1.10),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
      S.veilR.name='Shard Storm active ground edge';S.veilF.name='Shard Storm active ground pattern';scene.add(S.veil,S.veilR,S.veilF);}
    const floor=groundH(W[0],W[1],(W[3]??0)/100);
    const P=lgWorld(W[0],W[1],floor),R=LT_VS.r*S3,left=W[2]/10,el=LT_VS.t-left,gr=clamp(el/0.4,0,1),ge=1-(1-gr)*(1-gr)*(1-gr),fd=clamp(left/0.4,0,1),k=ge*fd;
    const groundKey=`${W[0]}|${W[1]}|${floor}|${R}`;
    if(S.veilGround!==groundKey){
      S.veilGround=groundKey;
      lgFitGround(S.veilR.geometry,W[0],W[1],floor,R,.082);
      lgFitGround(S.veilF.geometry,W[0],W[1],floor,R,.054);
    }
    S.veilR.visible=k>.01;S.veil.visible=S.veilF.visible=k>0.01;S.veil.position.copy(P);S.veil.scale.setScalar(R*ge);
    const reduced=qualCS()>0||cam.position.distanceToSquared(P)>35*35;
    const bladeScale=Math.max(.01,R*ge);
    S.vB[0].st.material.opacity=.075*k;
    for(const B of S.vB){
      B.b.visible=B.st.visible=k>.01&&(!reduced||B.r===1);
      if(!B.b.visible)continue;
      const a=B.a0+(B.r?1:-1)*now/(B.r?380:300);
      B.b.position.set(Math.cos(a)*B.ro,(-.30+ge*(.83+.24*B.r+.07*Math.sin(now/250+B.a0))-.45*(1-fd))/bladeScale,Math.sin(a)*B.ro);
      B.b.rotation.set(0,-a+(B.r?0:Math.PI),0.25);
      B.b.scale.setScalar(k/bladeScale);
      B.st.position.y=0.06/(R*ge+0.01);B.st.rotation.z=B.r?-a:-a-0.8;
      for(const {material,opacity} of B.materials)material.opacity=opacity*.66*k;}
    S.veilR.position.copy(P);S.veilR.scale.setScalar(R);S.veilR.material.opacity=.91*k;
    S.veilF.position.copy(P);S.veilF.scale.setScalar(R);S.veilF.material.opacity=.29*k;
    LREQ.push({x:P.x,y:P.y+0.6,z:P.z,col:'#ffc04a',int:.47*k,dist:8});}
  else if(S.veil){S.veil.visible=S.veilR.visible=S.veilF.visible=false;}
}
function lgBaseObjects(s){return [...s.cr,...s.ally,s.beam,s.ring,s.shF,s.shE,s.shG,s.orbT,s.aura,s.lkHead,...(s.ew||[]),...(s.ea||[]),...(s.shGl||[]),...(s.mote||[]).map(M=>M.g),s.link,s.prism,s.san,s.sanR,s.sanTint,s.sanWv,...(s.sanO||[]),...(s.sanM||[]).map(M=>M.g),s.veil,s.veilR,s.veilF,...(s.eMo||[]),s.eTip,s.bC,s.bEnd,...(s.wSp||[]),...(s.shd||[]),...(s.bLR||[]),...(s.mR||[]),s.bHot,s.bHotR,...(s.bSp||[]),...(s.bR||[]),...(s.eTr||[])];}
function lgClearBase(s){for(const m of lgBaseObjects(s))if(m)m.visible=false;}
function lgClear(s){
  lgClearBase(s);
  fxKill(s.empAura);s.empAura=null;
  lgAllyEmpEnd(s);
  for(const m of [s.sovereign?.g,s.ultBeam,s.palmGate?.root,s.palmTrail?.mesh,s.returnMark?.root,...(s.wardCrystals||[])])if(m)m.visible=false;
  if(s.palmTrail)s.palmTrail.last=null;lgLanceHide(s);
}
function lightDropView(id){
  const s=LGV.st.get(id);if(!s)return;
  fxKill(s.empAura);lgAllyEmpEnd(s);lgAllyShield(id,0,0);
  for(const m of [...lgBaseObjects(s),s.sovereign?.g,s.returnMark?.root,s.ultBeam,s.palmGate?.root,s.palmTrail?.mesh,...(s.wardCrystals||[]),...(s.lns||[]).map(M=>M.g)])if(m)disposeObj(m);
  LGV.st.delete(id);
}
function lgAllyEmpEnd(s){
  s.allyEmpPending=null;
  fxKill(s.allyEmpAura);s.allyEmpAura=null;
}
// ---------- เหตุการณ์ ----------
// คริสตัลแวบ a→b: ปริซึมหดที่ a, เส้นแสงแวบ 0.1 วิ, ปริซึมกางที่ b (0.05 วิ ให้หลัง)
function lgBlip(a,b,trail=true){const g=v=>[v.x/S3+MW/2,v.z/S3+MH/2];const[ax,ay]=g(a),[bx,by]=g(b);fxPlay('light/crystal_out',{x:ax,y:ay,h:a.y-GY(ax,ay),aim:false});
  if(trail){const m=lgTube(lgBeamMat(),1);lgAim(m,a,b);m.scale.x=m.scale.y=0.06;LGV.fx.push({m:null,t:0,max:0.12,fn:k=>{m.scale.x=m.scale.y=0.06*(1-k);},end:()=>scene.remove(m)});}
  later(0.05,()=>fxPlay('light/crystal_in',{x:bx,y:by,h:b.y-GY(bx,by),aim:false}));}
// คริสตัลพุ่งโค้งมีหางแสง a→b แล้วเรียก done ตอนถึง
function lgArcFx(a,b,t,arc,done){const c=lgCrystalMesh(1.2),tr=lgTube(lgBeamMat(),1),pts=[];scene.add(c);tr.visible=false;
  LGV.fx.push({m:null,t:0,max:t,fn:k=>{const e=k*k;const P=a.clone().lerp(b,e);P.y+=Math.sin(k*Math.PI)*arc*(1-k*0.3);c.position.copy(P);c.rotation.y+=0.4;pts.push(P.clone());if(pts.length>5)pts.shift();if(pts.length>1){tr.visible=true;lgAim(tr,pts[0],P);tr.scale.x=tr.scale.y=0.05;}},
    end:()=>{scene.remove(c);scene.remove(tr);if(done)done();}});}
function lgFlyFx(a,b,t,scale){const c=lgCrystalMesh(scale||1);scene.add(c);LGV.fx.push({m:c,a,b,t:0,max:t,arc:0.6});}
function lgSovereignArrival(center){
  const root=new THREE.Group();root.name='SovereignArrival';root.position.copy(center);
  const light=(color,intensity)=>new THREE.MeshBasicMaterial({color:hdr(color,intensity),toneMapped:false,
    transparent:true,depthWrite:false,side:THREE.DoubleSide});
  const cross=new THREE.Group();cross.name='SovereignArrivalCross';root.add(cross);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,0,-.16,0,1,0,0,-1,0,0,1,0,0,0,.16,0],3));
  const flash=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,
    uniforms:{alpha:{value:1}},
    vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float alpha;void main(){
      float width=abs(p.y)/max(.008,.16*(1.-abs(p.x)));
      float edge=1.-smoothstep(.65,1.,width),core=1.-smoothstep(.17,.47,width);
      vec3 color=mix(vec3(1.35,.49,.057),vec3(3.7,2.86,1.52),core);
      gl_FragColor=vec4(color,alpha*edge*(.42+.58*core));
    }`});
  for(const angle of [-Math.PI/4,Math.PI/4]){
    const stroke=new THREE.Mesh(g,flash);stroke.rotation.z=angle;stroke.renderOrder=8;cross.add(stroke);
  }
  const rings=[-1,1].map((side,i)=>{
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1,i===0?.051:.027,6,64),light(i===0?'#ffd082':'#fff0ba',1.38));
    ring.name='SovereignArrivalRing';ring.rotation.set(Math.PI/2+side*.53,side*.57,0);
    ring.renderOrder=7;root.add(ring);return ring;
  });
  scene.add(root);
  const pose=k=>{
    cross.quaternion.copy(cam.quaternion);
    cross.scale.setScalar(.56+6.15*(1-(1-k)**3));
    flash.uniforms.alpha.value=1-THREE.MathUtils.smoothstep(k,.14,.89);
    for(const [i,ring] of rings.entries()){
      const t=clamp((k-i*.07)/(1-i*.07),0,1);
      ring.visible=k>=i*.07;
      ring.scale.setScalar(.59+(i===0?4.45:3.64)*(1-(1-t)**2));
      ring.material.opacity=(i===0?.96:.84)*(1-t)**1.62;
    }
  };
  pose(0);
  LGV.fx.push({t:0,max:LG_ULT_ARRIVAL_FX,fresh:true,fn:pose,end:()=>disposeObj(root)});
}
let _lgGdGeo=null;
// shader dome: MeshBasic + canvas hex texture rendered invisible here (transparent basic mats get lost on bright floors)
const LG_GDOME_VS='varying vec2 q;varying float fr;void main(){q=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);fr=1.-abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}';
const LG_GDOME_FS=`uniform float op,t,rv;uniform vec3 col;varying vec2 q;varying float fr;
float hexD(vec2 p){p=abs(p);return max(dot(p,normalize(vec2(1.,1.732))),p.x);}
void main(){vec2 p=q*vec2(26.,13.)+vec2(0.,t*.15);vec2 r=vec2(1.,1.732),h=r*.5;vec2 a=mod(p,r)-h,b=mod(p-h,r)-h;vec2 g=dot(a,a)<dot(b,b)?a:b;
  float e=.5-hexD(g),line=1.-smoothstep(.02,.06,e),rim=pow(fr,2.5);
  vec3 c=mix(col,vec3(1.,.98,.9),line*.7+rim*.5)*1.35;float fr2=rv-q.y,band=1.-smoothstep(0.,.12,fr2);   // pop-up: cells appear from the bottom up, bright band on the front
  if(fr2<0.)discard;c+=vec3(1.,.95,.8)*band*1.4;float al=op*clamp(.06+line*.7+rim*.75+band*.8*line+band*.25,0.,1.);gl_FragColor=vec4(c,al);}`;
const LG_GDOME={r:1.4,cy:1.0,inT:.3,outT:.65,col:'#ffc04a',shards:34,flash:.1};   // round bubble (user: circle, not oval) centred at chest height cy so it covers the whole body
let _lgShGeo=null;
// break (user 2026-12-03: no fade): the dome vanishes in one frame, hex shards fly out from its surface, spin, fall and blink out
function lgGuardShatter(P,D){
  _lgShGeo||=new THREE.CircleGeometry(.17,6);const g=new THREE.Group();g.name='Crystal Guard shards';g.position.copy(P);scene.add(g);
  const mat=new THREE.MeshBasicMaterial({color:'#fff0c0',transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const S=[];for(let i=0;i<D.shards;i++){const th=Math.random()*Math.PI*2,ph=Math.acos(Math.random()*1.7-.7),dx=Math.sin(ph)*Math.cos(th),dz=Math.sin(ph)*Math.sin(th),dy=Math.cos(ph);
    const m=new THREE.Mesh(_lgShGeo,mat);m.position.set(dx*D.r,dy*D.r+D.cy,dz*D.r);m.lookAt(dx*9,dy*9,dz*9);m.scale.setScalar(.7+Math.random()*.7);g.add(m);
    const sp=3.5+Math.random()*3.5;S.push({m,v:new THREE.Vector3(dx*sp,dy*sp*.7+1.5,dz*sp),w:new THREE.Vector3(Math.random()*14-7,Math.random()*14-7,Math.random()*14-7)});}
  const w=P;fxPlay('light/shield_break',{x:w.x/S3+MW/2,y:w.z/S3+MH/2,h:w.y-GY(w.x/S3+MW/2,w.z/S3+MH/2)+1.2,aim:false,s:1.3});
  let last=0;LGV.fx.push({t:0,max:D.outT,fresh:true,fn:k=>{const t=k*D.outT,dt=t-last;last=t;
    for(const s of S){s.v.y-=9*dt;s.m.position.addScaledVector(s.v,dt);s.m.rotation.x+=s.w.x*dt;s.m.rotation.y+=s.w.y*dt;s.m.rotation.z+=s.w.z*dt;}
    mat.opacity=k<.55?1:Math.max(0,1-(k-.55)/.45);mat.color.setScalar(1).lerp(new THREE.Color('#ffc04a'),k);},
    end:()=>{scene.remove(g);mat.dispose();}});}
function lgGuardDome(id,hold,x,y,H){const D=LG_GDOME;
  _lgGdGeo||=new THREE.SphereGeometry(1,48,28);
  const u={op:{value:0},t:{value:0},rv:{value:0},col:{value:new THREE.Color(D.col)}};
  const m=new THREE.Mesh(_lgGdGeo,new THREE.ShaderMaterial({uniforms:u,vertexShader:LG_GDOME_VS,fragmentShader:LG_GDOME_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
  m.name='Crystal Guard dome';m.renderOrder=4;scene.add(m);const P=new THREE.Vector3();
  LGV.fx.push({t:0,max:hold,fresh:true,fn:k=>{const t=k*hold,o=PM3.get(id);
    if(o&&o.g.visible){o.g.getWorldPosition(P);m.position.copy(P);}else m.position.copy(lgWorld(x,y,H));m.position.y+=D.cy;
    const inK=Math.min(1,t/D.inT),e=inK*inK*(3-2*inK),pop=1+.12*Math.sin(Math.min(1,t/(D.inT*1.6))*Math.PI),fl=hold-t<D.flash?1.6:1;u.t.value=t;   // short bright flicker right before it breaks
    m.scale.setScalar(D.r*(.55+.45*e)*pop);u.rv.value=.24+e*.92;u.op.value=Math.min(1,(.85+.1*Math.sin(t*14))*Math.min(1,inK*2)*fl);m.rotation.y=t*.4;},
    end:()=>{scene.remove(m);m.material.dispose();lgGuardShatter(m.position.clone().setY(m.position.y-D.cy),D);}});}
// ult BA (user 2026-12-03): magic circle above the head, 6-8 light balls in a shotgun spread, each pops into a small hex dome
const LG_BA={ball:.18,halo:.4,tail:2.2,circ:1.45,circHold:.75,popIn:.09,popOut:.26,col:'#ffc04a'};
const LGBA={circ:new Map(),balls:new Map(),tex:null,geo:null};
function lgBaCircleTex(){if(LGBA.tex)return LGBA.tex;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);
  const rg=g.createRadialGradient(0,0,10,0,0,120);rg.addColorStop(0,'rgba(255,214,120,.38)');rg.addColorStop(.75,'rgba(255,190,70,.16)');rg.addColorStop(1,'rgba(255,190,70,0)');g.fillStyle=rg;g.beginPath();g.arc(0,0,120,0,7);g.fill();   // soft disc so it reads on bright floors
  // round 2 (user 2026-12-03: circle looked faint): every line is drawn twice - a dark amber band under a bright gold line - so it reads on bright skies/floors
  const lines=()=>{g.beginPath();g.arc(0,0,116,0,7);g.stroke();g.beginPath();g.arc(0,0,100,0,7);g.stroke();g.beginPath();g.arc(0,0,46,0,7);g.stroke();
    for(const o of [0,Math.PI/6]){g.beginPath();for(let i=0;i<=6;i++){const a=o+i*Math.PI/3;g[i?'lineTo':'moveTo'](Math.cos(a)*100,Math.sin(a)*100);}g.stroke();}};   // rings + two hexes = hex star
  g.lineJoin='round';g.strokeStyle='rgba(120,58,0,.75)';g.lineWidth=13;lines();
  g.strokeStyle='#ffd65a';g.shadowColor='#ff9d1e';g.shadowBlur=14;g.lineWidth=7;lines();g.shadowBlur=0;g.strokeStyle='#fff6d6';g.lineWidth=2.5;lines();
  g.fillStyle='#fff3c8';for(let i=0;i<12;i++){const a=i*Math.PI/6+.26;g.save();g.rotate(a);g.fillRect(104,-3,9,6);g.restore();}   // rune ticks between the rings
  g.beginPath();g.arc(0,0,12,0,7);g.fill();
  LGBA.tex=new THREE.CanvasTexture(c);LGBA.tex.colorSpace=THREE.SRGBColorSpace;return LGBA.tex;}
function lgBaCircle(id,P,dir){let C=LGBA.circ.get(id);
  if(!C){const m=new THREE.Mesh(new THREE.PlaneGeometry(LG_BA.circ,LG_BA.circ),new THREE.MeshBasicMaterial({map:lgBaCircleTex(),color:'#ffc24d',transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
    m.name='Sovereign BA magic circle';m.renderOrder=8;scene.add(m);C={m,until:0,kick:0,spin:0,f:{t:0,max:1e9,fresh:true}};LGBA.circ.set(id,C);   // fx clock (game time), not wall time
    LGV.fx.push(Object.assign(C.f,{fn:(k,f)=>{const now=f.t,left=C.until-now,dt=now-(C.last??now);C.last=now;
      if(left<=-.25){scene.remove(m);m.material.dispose();m.geometry.dispose();LGBA.circ.delete(id);f.t=f.max;return;}
      const kick=Math.max(0,1-(now-C.kick)/.18);C.spin+=dt*(3+9*kick);
      m.quaternion.copy(C.q).multiply(_lgBaZ.setFromAxisAngle(_lgBaAx,C.spin));
      m.scale.setScalar(1+.22*kick*(1-kick)*4+.08*kick);m.material.opacity=Math.min(1,Math.max(0,left+.25)/.25);}}));}
  C.m.position.copy(P);C.q=(C.q||new THREE.Quaternion()).setFromUnitVectors(_lgBaAx,dir);C.until=C.f.t+LG_BA.circHold;C.kick=C.f.t;return C;}
const _lgBaZ=new THREE.Quaternion(),_lgBaAx=new THREE.Vector3(0,0,1);
// muzzle impact (user 2026-12-03): a shock ring bursts forward off the palm circle every ball; much bigger for the last ball
function lgBaMuzzle(O,dir,big){
  const m=new THREE.Mesh(new THREE.RingGeometry(.82,1,48),new THREE.MeshBasicMaterial({color:'#ffe08a',transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,blending:THREE.AdditiveBlending}));
  m.position.copy(O);m.quaternion.setFromUnitVectors(_lgBaAx,dir);scene.add(m);const T=big?.42:.2,S0=big?.5:.25,S1=big?3.2:1.1,push=big?1.6:.6;
  LGV.fx.push({t:0,max:T,fresh:true,fn:k=>{const e=1-(1-k)**3;m.scale.setScalar(S0+(S1-S0)*e);m.position.copy(O).addScaledVector(dir,push*e);m.material.opacity=(1-k)*(big?.95:.75);},end:()=>{scene.remove(m);m.geometry.dispose();m.material.dispose();}});
}
function lgUltVolleyFx(ev){
  const O=lgWorld(ev.x,ev.y,ev.h),E=(ev.e||[]).map(e=>lgWorld(e[0],e[1],e[2])),mid=new THREE.Vector3();
  for(const e of E)mid.add(e);if(E.length)mid.divideScalar(E.length);const dir=mid.sub(O).normalize();
  if(!(dir.lengthSq()>.5))dir.set(0,0,1);
  lgBaCircle(ev.id,O,dir);
  const big=!!ev.big;lgBaMuzzle(O,dir,big);
  FX.flashSprite(ev.x,ev.y,ev.h,'#fff3c8',big?.2:.1,big?3.2:1.1,big?.12:.06,big?2.2:1.5);
  if(ev.id===NET.myId){shake(big?.9:.2);screenKick(big?.35:.07);}
  LGBA.geo||=new THREE.SphereGeometry(1,10,8);
  const sp=(ev.sp||1400)*S3,list=LGBA.balls.get(ev.v)||[],i0=ev.i0|0;LGBA.balls.set(ev.v,list);   // a volley streams in over several events (i0 = first ball index)
  E.forEach((B,j)=>{const i=i0+j;const g=new THREE.Group();g.name='Sovereign light ball';
    const K=big?2.6:1;const core=new THREE.Mesh(LGBA.geo,new THREE.MeshBasicMaterial({color:'#fffbe8',toneMapped:false}));core.scale.setScalar(LG_BA.ball*K);
    const halo=new THREE.Mesh(LGBA.geo,new THREE.MeshBasicMaterial({color:LG_BA.col,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));halo.scale.setScalar(LG_BA.halo*K);
    const tail=new THREE.Mesh(LGBA.geo,halo.material.clone());tail.material.opacity=.6;tail.scale.set(LG_BA.ball*.9*K,LG_BA.ball*.9*K,LG_BA.tail*.5*(big?1.6:1));tail.position.z=-LG_BA.tail*.5;
    g.add(core,halo,tail);g.position.copy(O);g.lookAt(B);scene.add(g);
    const len=O.distanceTo(B),b={g,dead:0,stop:0,big};list[i]=b;
    LGV.fx.push({t:0,max:len/sp+.4,fresh:true,fn:(k,f)=>{if(b.dead){f.t=f.max;return;}const d=Math.min(len,f.t*sp);if(!b.stop)g.position.copy(O).lerp(B,len>0?d/len:1);tail.scale.z=b.stop?tail.scale.z*.8:LG_BA.tail*.5*(big?1.6:1)*Math.min(1,d/LG_BA.tail);tail.position.z=-tail.scale.z;
        if(b.stop===1e-6)b.stop=f.t;if(b.stop){const a=f.t-b.stop;halo.scale.setScalar(LG_BA.halo*K*(1.1+.35*Math.sin(a*60)+a*3));halo.material.opacity=.7;}},
      end:()=>{scene.remove(g);core.material.dispose();halo.material.dispose();tail.material.dispose();}});});
  setTimeout(()=>LGBA.balls.delete(ev.v),3000);}
// round 5 (user): the ball stops and pulses for d s (lgultpop d), then pops; the big last ball pops into a 2 m dome
function lgUltPop(id,q,d=0){
  const [v,i,x,y,h,big]=q,list=LGBA.balls.get(v),b=list?.[i];
  if(b&&d>0&&!b.stop)b.stop=1e-6;
  if(d>0){LGV.fx.push({t:0,max:d,fresh:true,fn:()=>{},end:()=>lgUltPopNow(id,q,b)});return;}lgUltPopNow(id,q,b);}   // game-time delay (not setTimeout)
function lgUltPopNow(id,q,b){const [v,i,x,y,h,big]=q;if(b)b.dead=1;
  _lgGdGeoH||=new THREE.SphereGeometry(1,24,10,0,Math.PI*2,0,Math.PI/2);
  const u={op:{value:1},t:{value:0},rv:{value:.5},col:{value:new THREE.Color(LG_BA.col)}};
  const m=new THREE.Mesh(_lgGdGeoH,new THREE.ShaderMaterial({uniforms:u,vertexShader:LG_GDOME_VS,fragmentShader:LG_GDOME_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
  m.name='Sovereign ball splash';m.renderOrder=5;m.position.copy(lgWorld(x,y,h));scene.add(m);
  const R=(big?LT_UL.baLastR:LT_UL.baR)*S3,T=LG_BA.popIn+LG_BA.popOut*(big?1.6:1);
  LGV.fx.push({t:0,max:T,fresh:true,fn:k=>{const t=k*T,a=Math.min(1,t/LG_BA.popIn),e=1-(1-a)**3,o=t<LG_BA.popIn?1:1-(t-LG_BA.popIn)/LG_BA.popOut;
    m.scale.setScalar(R*(.35+.65*e+.12*(1-o)));u.rv.value=.5+.56*e;u.op.value=Math.max(0,o)*(1+.6*(1-a));u.t.value=t*3;},end:()=>{scene.remove(m);m.material.dispose();}});
  FX.flashSprite(x,y,h+.25,'#fff1c0',big?.22:.12,big?3.4:1.5,big?.14:.08,big?2:1.6);
  burst(x,y,'#ffd47a',big?40:12,big?320:150,big?.5:.32,big?2.4:1.6,{h:h+.2,vh:[1,big?7:4],g:8});
  if(big&&id===NET.myId)shake(.6);}   // round 4/5: bigger pop, huge for the last ball
let _lgGdGeoH=null;
function lightFxTick(dt){for(let i=LGV.fx.length-1;i>=0;i--){const f=LGV.fx[i];if(f.fresh)f.fresh=false;else f.t+=dt;const k=Math.min(1,(f.t+1e-6)/f.max);
  if(f.m){f.m.position.lerpVectors(f.a,f.b,k);f.m.position.y+=Math.sin(k*Math.PI)*(f.arc||0);f.m.rotation.y+=dt*8;}
  if(f.fn)f.fn(k,f);
  if(k>=1){if(f.m)scene.remove(f.m);if(f.end)f.end(f);LGV.fx.splice(i,1);}}}
const LG_BLAST_EXPAND=.24,LG_BLAST_HOLD=.23;
function lgImpactDome(x,y,h,r,duration,kind='impact'){
  const blast=kind!=='impact',inner=kind==='inner';
  const uniforms={progress:{value:0},alpha:{value:blast ? .75 : .88},
    density:{value:inner ? .22 : blast ? .31 : .38},inner:{value:inner?1:0},blast:{value:blast?1:0}};
  const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,
    vertexShader:`varying vec3 p,n,v;void main(){
      p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;
      gl_Position=projectionMatrix*q;
    }`,
    fragmentShader:`uniform float progress,alpha,density,inner,blast;varying vec3 p,n,v;
      void main(){
        float rim=pow(1.-abs(dot(normalize(n),normalize(v))),2.75);
        float t=fract(p.y*2.7-progress*(4.+inner*1.65)+p.x*.63+.11*sin(p.z*17.+progress*13.));
        float trace=1.-smoothstep(.025,.095,abs(t-.45));
        float foot=1.-smoothstep(.012,.093,p.y);
        vec3 rimLight=vec3(2.12,1.56,.66)*(1.+blast*(.34+.32*exp(-progress*9.)));
        vec3 c=mix(mix(vec3(.99,.51,.067),vec3(1.37,.54,.058),inner),rimLight,max(rim,trace*.74));
        float facing=gl_FrontFacing ? 1. : .65;
        gl_FragColor=vec4(c,alpha*facing*clamp(density+rim*.52+trace*.25+foot*.31,0.,1.));
      }`});
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1,36,14,0,Math.PI*2,0,Math.PI/2),material);
  const center=lgWorld(x,y,h+.025);
  dome.name=inner?'SovereignInnerBlast':blast?'SovereignBlastDome':'SovereignImpactDome';
  dome.renderOrder=inner?6:7;scene.add(dome);
  const pose=k=>{
    const t=k*duration,lag=inner ? .050 : 0;
    const expand=clamp((t-lag)/LG_BLAST_EXPAND,0,1);
    const compress=blast?0:THREE.MathUtils.smoothstep(t,duration-.24,duration);
    const scale=blast?r*(1-(1-expand)**2):r*(.63+.37*THREE.MathUtils.smoothstep(k,0,.55))*(1-.81*compress);
    const heightRatio=inner ? .82 : blast ? 1 : .69;
    dome.scale.set(Math.max(.02,scale),Math.max(.02,scale*heightRatio),Math.max(.02,scale));
    dome.position.copy(center);
    if(!blast){const jitter=lerp(.055,.16,k)*(1-compress);dome.position.x+=Math.sin(t*102)*jitter;dome.position.z+=Math.sin(t*73+.9)*jitter;}
    uniforms.progress.value=k;
    const fade=1-THREE.MathUtils.smoothstep(t,lag+LG_BLAST_EXPAND+LG_BLAST_HOLD,duration);
    uniforms.alpha.value=inner ? .80*fade*THREE.MathUtils.smoothstep(t,lag,lag+.08)
      : blast ? .96*fade : .84+.14*k+.09*Math.sin(t*72)+.18*compress;
  };
  pose(0);LGV.fx.push({t:0,max:duration,fresh:true,fn:pose,end:()=>disposeObj(dome)});
}
function lgBlastFloor(x,y,h,r,duration){
  const geometry=new THREE.PlaneGeometry(r*2,r*2,24,24).rotateX(-Math.PI/2);
  const pos=geometry.attributes.position,base=GY(x,y);
  for(let i=0;i<pos.count;i++){
    const px=x+pos.getX(i)/S3,py=y+pos.getZ(i)/S3;
    pos.setY(i,GY(px,py)+groundH(px,py,h)-base-h);
  }
  const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,
    uniforms:{progress:{value:0},expand:{value:LG_BLAST_EXPAND/duration}},
    vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float progress,expand;varying vec2 p;
      void main(){
        float r=length(p),a=atan(p.y,p.x),left=1.-clamp(progress/expand,0.,1.);
        float front=1.-left*left;
        float echo=.72*smoothstep(.05,.34,progress);
        float edge=1.-smoothstep(.008,.043,abs(r-front*.982));
        float sweep=1.-smoothstep(.009,.045,abs(r-echo));
        float cell=abs(fract(a*3.8197+.5)-.5);
        float rune=(1.-smoothstep(.030,.063,abs(cell*.81+abs(r-.84)*3.3-.206)))*smoothstep(.74,.82,front);
        float crack=1.-smoothstep(.008,.032,abs(fract(a*2.228+r*1.1+.11*sin(r*29.)+.05*sin(r*66.))-.5));
        crack*=(1.-smoothstep(.49,.85,r))*(1.-smoothstep(.03,.105,r-front));
        float resident=(1.-smoothstep(.02,front*.89+.12,r))*.34;
        float mark=clamp(edge+.78*sweep+.68*rune+.62*crack,0.,1.);
        vec3 color=mix(vec3(.92,.37,.042),vec3(2.74,1.94,.74),mark);
        float fade=smoothstep(0.,.07,progress)*(1.-smoothstep(.52,1.,progress));
        gl_FragColor=vec4(color,fade*(1.-smoothstep(.986,1.,r))*clamp(.79*mark+resident,0.,1.));
      }`});
  const floor=new THREE.Mesh(geometry,material);floor.name='SovereignBlastFloor';floor.renderOrder=4;
  floor.position.copy(lgWorld(x,y,h+.047));scene.add(floor);
  LGV.fx.push({t:0,max:duration,fresh:true,fn:k=>{material.uniforms.progress.value=k;},end:()=>disposeObj(floor)});
}
function lgBlastThreads(x,y,h,r,duration){
  const seeds=[],segments=12;
  for(let i=0;i<26;i++){
    const a=i/26,phase=(i*13%29)/29;
    for(let j=0;j<segments;j++)seeds.push(a,phase,j/segments,a,phase,(j+1)/segments);
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(seeds,3));
  const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{r:{value:r},progress:{value:0}},
    vertexShader:`uniform float r,progress;varying float glow;varying float colorMix;
      void main(){
        float age=max(0.,progress-position.y*.085),speed=smoothstep(0.,.40,age);
        float t=position.z,a=position.x*6.283+(.32+position.y*.51)*t+age*.34;
        float reach=r*speed*(.62+.23*position.y)*t;
        float h=r*speed*sin(t*2.5)*(.10+.41*position.y)+r*age*.085;
        vec3 q=vec3(cos(a)*reach,h,sin(a)*reach);
        glow=smoothstep(0.,.07,age)*(1.-smoothstep(.53,1.,age))*sin(t*3.14159)*(.40+.60*position.y);
        float front=fract(t*2.-age*2.6+position.y);
        colorMix=1.-smoothstep(.0,.21,abs(front-.36));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }`,
    fragmentShader:`varying float glow,colorMix;
      void main(){gl_FragColor=vec4(mix(vec3(1.35,.51,.055),vec3(2.32,1.69,.74),colorMix),glow);}`});
  const threads=new THREE.LineSegments(geometry,material);
  threads.name='SovereignBlastThreads';threads.frustumCulled=false;threads.renderOrder=5;
  threads.position.copy(lgWorld(x,y,h+.065));scene.add(threads);
  LGV.fx.push({t:0,max:duration,fresh:true,fn:k=>{material.uniforms.progress.value=k;},end:()=>disposeObj(threads)});
}
function lgFitGround(geometry,x,y,h,scale,offset){
  const points=geometry.attributes.position,base=GY(x,y)+h;
  for(let i=0;i<points.count;i++){
    const wx=x+points.getX(i)*scale/S3,wy=y+points.getZ(i)*scale/S3;
    points.setY(i,(GY(wx,wy)+groundH(wx,wy,h)-base+offset)/scale);
  }
  points.needsUpdate=true;
  geometry.computeBoundingSphere();
}
function lgGroundWarning(x,y,h,radius,duration,storm=false){
  const root=new THREE.Group();
  root.name=storm?'Shard Storm landing warning':'Shard Volley warning';
  root.position.copy(lgWorld(x,y,h));
  const geo=new THREE.RingGeometry(radius-(storm?.055:.14),radius,88).rotateX(-Math.PI/2);
  lgFitGround(geo,x,y,h,1,.07);
  const material=new THREE.MeshBasicMaterial({color:hdr('#ffc547',storm?1.06:1.4),transparent:true,depthWrite:false,
    side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false});
  const border=new THREE.Mesh(geo,material);border.renderOrder=7;root.add(border);
  fireTemp(root,[material],duration,(_v,k)=>{
    material.opacity=storm?.28+.43*k:.78+.22*k;
  });
}
function lightEfx(ev){
  const z=ev.z,x=ev.x,y=ev.y,H=ev.h!==undefined?ev.h:0,me=myPos(),near=!me||Math.hypot(x-me.x,y-me.y)<1100;
  switch(z){
    case 'lgsanadd':{const o=PM3.get(ev.id);if(o)castStart(o,'line');const a=o&&o.tip?o.tip.getWorldPosition(new THREE.Vector3()):lgWorld(x,y,H);lgArcFx(a,lgWorld(ev.x2,ev.y2,1.4),0.4,1.6,()=>fxPlay('light/crystal_in',{x:ev.x2,y:ev.y2,h:1.4,aim:false}));if(near)snd('cast_pull',ev);return true;}   // เพิ่ม: พุ่งโค้งเข้าวง (วงสว่างขึ้นใน lightFX)
    case 'lggd':{   // Crystal Guard (user 2026-12-03): crystal breaks at once, hex dome winks in very fast, holds, then shatters
      if(ev.ow===NET.myId)LGPAS.pop=performance.now();
      fxPlay('light/crystal_out',{x,y,h:H+1.3,aim:false,s:0.45});lgGuardDome(ev.id,ev.t||LT_GD.inv,x,y,H);if(near)snd('cast_pull',ev);return true;}
    case 'lggdback':fxPlay('light/crystal_in',{x,y,h:H,aim:false,s:0.6});return true;
    case 'lgsend':{   // Crystal Bond ส่ง: สะบัดไม้ชี้หาคู่หู • คริสตัลแวบหายที่เรา → เส้นแสงแวบ → แวบโผล่ที่คู่หู
      const o=PM3.get(ev.id);if(o)castStart(o,'line');lgBlip(lgWorld(x,y,H+0.1),lgWorld(ev.x2,ev.y2,(ev.h2||1.4)+0.15));
      later(.055,()=>{
        const gifted=lgState(ev.t).ally.filter(c=>c.visible).at(-1);
        if(!gifted)return;
        const P=gifted.position,wx=P.x/S3+MW/2,wy=P.z/S3+MH/2;
        FX.flashSprite(wx,wy,P.y-GY(wx,wy),'#ffe0a0',.19,.72,.14,1.43);
      });
      if(near)snd('cast_pull',ev);return true;}
    case 'lgrecall':{   // กดค้างหรือคู่หูล้ม: ดึงไม้กลับและให้คริสตัลแวบกลับทีละชิ้น
      skAnim({id:ev.id,s:'lgrecall'});
      const S=LGV.st.get(ev.id);
      if(S){if(ev.instant||ev.blocked){S.lkTo=null;S.unT0=0;}S.crSnap=1;}
      if(ev.n>0&&ev.x2!==undefined){
        const from=lgWorld(ev.x2,ev.y2,ev.h2),to=lgWorld(x,y,H);
        for(let k=0;k<ev.n;k++){
          const offset=new THREE.Vector3(Math.cos(k*2.1),0,Math.sin(k*2.1));
          const a=from.clone().addScaledVector(offset,.6),b=to.clone().addScaledVector(offset,.7);
          if(k===0)lgBlip(a,b,!ev.blocked);
          else later(k*.06,()=>lgBlip(a,b,!ev.blocked));
        }
      }else FX.flashSprite(x,y,H,'#ffd36a',0.2,1,0.1,1);
      if(near)snd('cast_pull',ev);return true;}
    case 'lglink':case 'lgprism':FX.flashSprite(x,y,H+1.3,'#fff1c0',0.25,1.2,0.1,1);if(near)snd('buff',ev);return true;
    case 'lgunlink':FX.flashSprite(x,y,H,'#ffd36a',0.2,1,0.1,1);return true;
    case 'lgbafin':lgBaFinal(ev,x,y,near);return true;
    case 'lgbahit':FX.flashSprite(x,y,H,'#fff1c0',0.1,0.45,0.08,0.5);return true;
    case 'lgvolwarn':lgGroundWarning(x,y,H,ev.r*S3,ev.t);return true;
    case 'lgvol':{   // Shard Volley: คริสตัลหมุนเข้าปลายไม้ (0.15 วิ) → ชี้ไม้ → แวบไปจุด (ตัวใหญ่) → หมุนชาร์จเร็วขึ้น/สว่างขึ้น + วงเตือนพื้น
      const o=PM3.get(ev.id);if(o)castStart(o,'line');const C=ev.t||LT_VO.charge,W=ev.w||LT_VO.wind,ST=ev.st||LT_VO.step,S=LGV.st.get(ev.id);
      const tip=()=>o&&o.tip?o.tip.getWorldPosition(new THREE.Vector3()):lgWorld(x,y,H);
      (ev.pts||[]).forEach((q,i)=>{const b=lgWorld(q[0],q[1],1.2),c=lgCrystalMesh(1),from=S&&S.cr[i]&&S.cr[i].visible!==undefined?S.cr[i].position.clone():tip();scene.add(c);let bl=0;
        const B=W+i*ST,T=B+C;   // ชิ้นที่ i: รอที่ปลายไม้จนถึงคิว → แวบไปกลางวงของตัวเอง → หมุนกลางวงขณะวงเตือนนับ (ช้าแล้วเร็วขึ้น)
        LGV.fx.push({m:null,t:0,max:T,fn:k=>{const tt=k*T;
          if(tt<B){const e=Math.min(1,tt/W),tp=tip(),a=Math.PI*2*(tt/W)+i*2.1,rr=0.25*(1-e)+(e>=1?0.32:0);c.position.copy(from).lerp(tp,e*e).add(new THREE.Vector3(Math.cos(a)*rr,0.05*i,Math.sin(a)*rr));c.scale.setScalar(1);c.rotation.y=a;}   // รอคิว: วนรอบปลายไม้
          else{if(!bl){bl=1;lgBlip(tip(),b.clone());}
            const u=(tt-B)/C;c.visible=tt>B+0.05;c.position.copy(b).add(new THREE.Vector3(0,0.12*Math.sin(u*Math.PI*2),0));c.scale.setScalar(2.6+0.6*u);c.rotation.y=3*u+14*u*u;}},
          end:()=>scene.remove(c)});});
      if(near)snd('cast_pull',ev);return true;}
    case 'lgvolboom':{   // ระเบิด: เสาแสง + เศษคริสตัล + คลื่นพื้น • คริสตัลบินโค้งกลับหาเราช้า ๆ (~0.8 วิ)
      const r=(ev.r||150)/20,o=PM3.get(ev.id);
      for(const q of ev.pts||[]){fxPlay('light/volley_boom',{x:q[0],y:q[1],h:0,p:{r},aim:false});
        const a=lgWorld(q[0],q[1],1.2),c=lgCrystalMesh(1);scene.add(c);
        LGV.fx.push({m:null,t:0,max:LT_VO.back,fn:k=>{const b=o?o.g.position.clone().add(new THREE.Vector3(0,1.45,0)):lgWorld(x,y,1.45),e=k*k*(3-2*k);c.position.copy(a).lerp(b,e);c.position.y+=Math.sin(k*Math.PI)*1.2;c.rotation.y+=0.2;c.scale.setScalar(0.4+0.6*Math.min(1,k*3));},end:()=>scene.remove(c)});}
      if(near){snd('boom',ev);shake(3);}return true;}
    case 'lgemp':{const o=PM3.get(ev.id);if(o){o.empT=0;o.empOn=1;o.empB=0;}   // ท่า/เอฟเฟกต์ทำต่อใน lightFX (lgEmpPose)
      if(ev.t!=null){const S=lgState(ev.t);lgAllyEmpEnd(S);S.allyEmpPending=ev;later(0.4,()=>{
        if(S.allyEmpPending!==ev)return;
        S.allyEmpPending=null;const a=PM3.get(ev.t);if(!a||LT_EM.t<=0.4)return;
        const P=a.g.position,x=P.x/S3+MW/2,y=P.z/S3+MH/2;
        fxPlay('light/crystal_in',{x,y,h:1.5,aim:false});
      });}
      if(near)snd('buff',ev);return true;}
    case 'lgempend':{const S=LGV.st.get(ev.id);if(S)lgAllyEmpEnd(S);return true;}
    case 'lgbolt':{   // Empower: เศษคริสตัลแสงเล็กพุ่งโค้งมีหางทองไปหาศัตรู → แตกประกาย
      const gift=LGV.st.get(ev.id)?.ally.find(c=>c.visible);
      const a=gift?gift.position.clone():lgWorld(x,y,ev.h||1.6),b=lgWorld(ev.x2,ev.y2,ev.h2||1.2),c=lgCrystalMesh(0.55);scene.add(c);
      const wx=a.x/S3+MW/2,wy=a.z/S3+MH/2;
      FX.flashSprite(wx,wy,a.y-GY(wx,wy),'#ffe3a2',.15,.56,.10,1.16);
      const side=new THREE.Vector3(-(b.z-a.z),0,b.x-a.x).normalize().multiplyScalar((Math.random()<0.5?-1:1)*(0.6+Math.random()*0.6)),pts=[];
      const tr=lgTube(lgBeamMat(),1);tr.visible=false;
      LGV.fx.push({m:null,t:0,max:0.28,fn:k=>{const P=a.clone().lerp(b,k).addScaledVector(side,Math.sin(k*Math.PI)).add(new THREE.Vector3(0,Math.sin(k*Math.PI)*0.4,0));c.position.copy(P);c.rotation.y+=0.5;
        pts.push(P.clone());if(pts.length>4)pts.shift();if(pts.length>1){tr.visible=true;lgAim(tr,pts[0],P);tr.scale.x=tr.scale.y=0.035;}},
        end:()=>{scene.remove(c);scene.remove(tr);fxPlay('light/bolt_hit',{x:ev.x2,y:ev.y2,h:ev.h2||1.2,aim:false});}});return true;}
    case 'lgsip':{const o=PM3.get(ev.id);if(o){o.sipOn=1;o.sipT=0;o.sipG=-1;}FX.flashSprite(x,y,H,'#ffe2a0',.25,1.6,.12,1.4);if(near)snd('buff',ev);return true;}
    case 'lgsipab':{const S=lgState(ev.id);S.sipHit=LGV.now||performance.now();FX.flashSprite(x,y,H,'#fff1c0',.16,.9,.08,1.6);
      if(S.sip){const P=S.sip.position,ph=P.y-GY(x,y);burst(x,y,'#ffd47a',6,120,.25,1.2,{h:H,vh:[ph-H-1,ph-H+1],g:0});}if(near)snd('block',ev);return true;}
    case 'lgsipgo':lgSipThrow(ev,near);return true;
    case 'lgsipx':{const S=lgState(ev.id),o=PM3.get(ev.id);if(o){o.sipOn=0;o.sipG=-1;}if(S.sip){lgSipDispose(S.sip);S.sip=null;}burst(x,y,'#ffd47a',14,160,.4,1.6,{h:ev.h,vh:[-1,3],g:4});return true;}
    case 'lgsan':{   // Sanctum: ชี้ไม้ลงจุด → คริสตัลพุ่งโค้งมีหางปักพื้น → แรงกระแทก (คริสตัลนีออนใหญ่ลอยขึ้นใน lightFX)
      const o=PM3.get(ev.id);if(o)castStart(o,'line');const a=o&&o.tip?o.tip.getWorldPosition(new THREE.Vector3()):lgWorld(x,y,1.4);
      lgArcFx(a,lgWorld(x,y,0.1),0.42,2.2,()=>{fxPlay('light/san_plant',{x,y,h:0,aim:false});if(near)shake(0.15);});if(near)snd('buff',ev);return true;}
    case 'lgsanheal':for(const id of ev.ids||[]){const o=PM3.get(id);if(o)fxPlay('light/heal_tick',{x:o.g.position.x/S3+MW/2,y:o.g.position.z/S3+MH/2,h:0,follow:id,p:{c:Math.min(1.6,0.6+0.35*(ev.n||1))},aim:false});}return true;
    case 'lgsanend':{   // จบ/เรียกคืน: คริสตัลใหญ่แตกเป็นแสง • คริสตัลที่วนอยู่แวบกลับหาเรา
      fxPlay('light/san_end',{x,y,h:0,aim:false});const S=LGV.st.get(ev.id),o=PM3.get(ev.id);
      if(S&&S.sanO&&o){S.sanO.forEach((c,i)=>{if(!c.visible)return;const from=c.position.clone(),to=o.g.position.clone().add(new THREE.Vector3(Math.cos(i*2.1),1.45,Math.sin(i*2.1)));later(0.05+i*0.06,()=>lgBlip(from,to));});}
      return true;}
    case 'lgveil':{const o=PM3.get(ev.id);if(o){o.stOn=1;o.stT=0;o.stF=0;o.stEv={x,y,r:ev.r};}else later(LT_VS_RELEASE,()=>lgArcFx(lgWorld(x,y,1.4),lgWorld(x,y,0.4),LT_VS_TRAVEL,1.5));
      lgGroundWarning(x,y,groundH(x,y,H),ev.r*S3,LT_VS_RELEASE+LT_VS_TRAVEL,true);
      if(near)snd('cast_pull',ev);return true;}
    case 'lgoh':{const S=LGV.st.get(ev.id);if(S)for(const c of S.cr)if(c.visible){const P=c.position,x=P.x/S3+MW/2,y=P.z/S3+MH/2;burst(x,y,'#ffb347',8,120,0.45,2.6,{h:P.y,vh:[0.5,3],g:2});burst(x,y,'#9a8a78',4,40,0.7,4,{h:P.y,vh:[1,2],g:-1});}
      if(ev.id===NET.myId)shake(0.15);break;}
    case 'lgveilhit':for(const id of ev.ids||[]){const o=PM3.get(id);if(o)fxPlay('light/bolt_hit',{x:o.g.position.x/S3+MW/2,y:o.g.position.z/S3+MH/2,h:1,s:0.7,aim:false});}return true;
    case 'lgveilarm':if(near)snd('buff',ev);return true;
    case 'lgveilboom':{const P=lgWorld(x,y,0),col=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.8,6,24,1,true),new THREE.MeshBasicMaterial({color:hdr('#fff1c0',2),transparent:true,opacity:0.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
      col.position.copy(P).add(new THREE.Vector3(0,3,0));scene.add(col);LGV.fx.push({m:null,t:0,max:0.5,fn:k=>{col.material.opacity=0.8*(1-k);col.scale.set(1+k,1,1+k);},end:()=>disposeObj(col)});
      ring(x,y,'#ffd36a',ev.r||200,0.4,0.1);burst(x,y,'#ffe9a8',24,260,0.5,2.4,{h:1,g:1});if(near){snd('boom',ev);shake(4);}return true;}
    case 'lgstep':{   // Light Step: แตกเป็นเศษแสง → ก้อนแสงพุ่ง 0.15 วิ (มีหาง) → รวมร่างที่จุดใหม่
      const S=ev.id!=null&&lgState(ev.id),h2=ev.h2??H;
      if(S){S.step={t0:LGV.now||performance.now(),x,y,a0:lgWorld(x,y,H),a:lgWorld(x,y,H+1.1),b:lgWorld(ev.x2,ev.y2,h2+1.1),x2:ev.x2,y2:ev.y2,h:H,h2,air:!!ev.air,inD:0};}
      if(near)snd('whoosh',ev);return true;}
    case 'lgstepboom':later(LGSH.stepOut+LGSH.stepHide,()=>{fxPlay('light/step_boom',{x,y,h:H,gh:H,p:{r:(ev.r||150)/20},aim:false});if(near)shake(2);});return true;
    case 'lgultneed':if(ev.id===NET.myId)toast('ลิงก์คู่หูด้วย Crystal Bond ก่อนใช้ Radiant Sovereign');return true;
    case 'lgult':ring(x,y,'#ffc861',45,.52,H+.06);FX.flashSprite(x,y,H+1.6,'#fff1c0',.4,2.3,.22,1.8);if(near)snd('buff',ev);return true;
    case 'lgultform':
      lgSovereignArrival(lgWorld(x,y,H+1.10));
      if(ev.id===NET.myId){shake(.72);screenFlash('#ffedba',.19,.18);}
      FX.flashSprite(x,y,H+1.10,'#fff1c0',.32,2.55,.18,1.4);
      burst(x,y,'#ffcd68',28,186,.54,1.8,{h:H+1.10,g:0});return true;
    case 'lgultend':
      if(Number.isFinite(ev.x2))lgBlip(lgWorld(ev.x2,ev.y2,ev.h2+1),lgWorld(x,y,H+1));
      FX.flashSprite(x,y,H+1.1,'#ffe895',.24,1.75,.14,1.5);return true;
    case 'lgultstrike':{
      const a=lgWorld(x,y,H),b=lgWorld(ev.x2,ev.y2,ev.h2),ray=lgSovereignChestBeam();
      const duration=ev.t||LT_UL.finishRelease;
      const impactDuration=duration+LT_UL.finishDelay;
      const sovereign=LGV.st.get(ev.id)?.sovereign,origin=new THREE.Vector3();
      const waves=lgSovereignPalmWaves();
      waves.name='SovereignChestWaves';waves.visible=true;
      scene.add(waves);ray.userData.extra=[waves];
      lgAim(ray,a,b);ray.visible=ray.scale.z>.045;
      const uniforms=ray.material.uniforms;
      uniforms.span.value=Math.max(.05,ray.scale.z);
      ray.scale.x=ray.scale.y=.94;
      LGV.fx.push({t:0,max:duration,fresh:true,fn:k=>{
        lgAim(ray,sovereign?.channeling?sovereign.heart.getWorldPosition(origin):a,b);
        const fullLength=ray.scale.z;
        const reach=clamp(k/.24,0,1);
        ray.scale.z*=.07+.93*(1-(1-reach)**3);
        uniforms.span.value=Math.max(.05,ray.scale.z);uniforms.age.value=k*duration;
        uniforms.fade.value=1-THREE.MathUtils.smoothstep(k,.72,1);
        ray.scale.x=ray.scale.y=(.72+.62*Math.exp(-k*8))*(1-.8*THREE.MathUtils.smoothstep(k,.69,1));
        waves.position.copy(ray.position);waves.quaternion.copy(ray.quaternion);
        lgPoseBeamWaves(waves,k*duration,1.14,fullLength);
      },end:()=>disposeObj(ray)});
      FX.flashSprite(x,y,H,'#fff1c2',.33,2.85,.14,2.65);
      burst(x,y,'#fff0a7',32,244,.31,1.75,{h:H,g:0});
      if(ev.id===NET.myId){shake(1.1);screenKick(.42);}
      const travel=duration*.24;
      later(travel,()=>{
        FX.flashSprite(ev.x2,ev.y2,ev.h2+.20,'#fff3c6',.18,1.25,.09,1.75);
        burst(ev.x2,ev.y2,'#ffc56b',14,168,.29,1.55,{h:ev.h2+.10,vh:[1,4],g:7});
        if(ev.ground){
          dfCracks(ev.x2,ev.y2,ev.h2+.026,66,'#ffbe43',impactDuration-travel+.08);
          burst(ev.x2,ev.y2,'#917d61',10,58,.33,2.1,{h:ev.h2+.05,vh:[.6,1.65],g:8});
        }
        lgImpactDome(ev.x2,ev.y2,ev.h2,1.20,impactDuration-travel);
      });
      return true;
    }
    case 'lgultba':lgUltVolleyFx(ev);return true;
    case 'lglance':{const s=LGV.st.get(ev.id);if(s)s.lnT0=performance.now();if(near)snd('buff',ev);return true;}
    case 'lglancego':{const s=LGV.st.get(ev.id);if(s){lgLanceHide(s);s.lnGone=1;}
      FX.flashSprite(x,y,ev.h,'#fff3c4',.12,1.1,.08,1.6);burst(x,y,'#ffd86b',10,220,.25,1.4,{h:ev.h,vh:[-1,2],g:2});if(near)snd('whoosh',ev);return true;}
    case 'lglancex':{const s=LGV.st.get(ev.id);if(s)lgLanceHide(s);return true;}
    case 'lglboom':lgLanceBoom(x,y,ev.h,ev.r);if(near){snd('break',ev);shake(.35);}return true;
    case 'lgultpop':for(const q of ev.p||[])lgUltPop(ev.id,q,ev.d||0);return true;
    case 'lgultboom':{
      const radius=ev.r*S3,duration=1.05;
      lgImpactDome(x,y,H,radius,duration,'blast');
      lgImpactDome(x,y,H,radius*.71,duration,'inner');
      const floorH=groundH(x,y,H);
      if(Math.abs(H-floorH)<3.5)lgBlastFloor(x,y,floorH,radius,duration+.22);
      lgBlastThreads(x,y,H,radius,duration);
      FX.flashSprite(x,y,H+.42,'#fff1c0',.36,3.3,.19,2.45);
      burst(x,y,'#ffcf55',66,354,.89,2.5,{h:H+.32,vh:[1.7,8],g:9});
      burst(x,y,'#fff0ac',28,226,.76,1.6,{h:H+.55,vh:[3,10],g:8});
      if(near){snd('boom',ev);shake(1.1);}
      return true;
    }
  }
  return false;
}

// หัวหันไปทางเล็ง: ตั้งแบบค่าสัมบูรณ์ทุกเฟรม (กระดูกหัวใน idle เป็นค่าคงที่ mixer ไม่เขียนซ้ำ → ถ้าใช้ += หัวจะหมุนสะสม)
const _lgHq=new THREE.Quaternion(),_lgHy=new THREE.Vector3(0,1,0);
// ตัวละครปกติ (ไม่ใช่ไฟล์โมเดล): หัว/ตา/ผม/หมวกติดกับลำตัวตรง ๆ ไม่มีกระดูกหัว → ครั้งแรกย้ายชิ้นที่สูงกว่าคอเข้ากลุ่ม pivot ที่คอ แล้วหมุนกลุ่มนั้น (ผู้ใช้ 2026-11-17 "ทำไมหัวไม่หันไปทางเล็ง")
function lgProcHead(o){
  if(o.lgHG===undefined){o.lgHG=null;const b=o.b;if(!b)return;const Y=1.68,P0=1.66,H=new THREE.Group();H.position.set(0,P0,0);let got=0;
    for(const c of [...b.children]){if(c===o.armR||c===o.armL||c.userData.anim)continue;
      if(c.position.y>=Y){b.remove(c);c.position.y-=P0;H.add(c);got++;continue;}
      if(!c.isMesh||c.position.lengthSq()>1e-6||c.rotation.x||c.rotation.y||c.rotation.z)continue;   // ชิ้นที่ mergeBody รวมไว้ (ตำแหน่ง 0) → แยกสามเหลี่ยมที่อยู่สูงกว่าคอออกมา
      const g0=c.geometry.index?c.geometry.toNonIndexed():c.geometry,pa=g0.attributes.position,n=pa.count/3,keep=[],head=[];
      for(let t=0;t<n;t++){const hi=pa.getY(t*3)>=Y&&pa.getY(t*3+1)>=Y&&pa.getY(t*3+2)>=Y;(hi?head:keep).push(t);}
      if(!head.length){if(g0!==c.geometry)g0.dispose();continue;}
      const pick=(ts,dy)=>{const g=new THREE.BufferGeometry();for(const k of Object.keys(g0.attributes)){const A=g0.attributes[k],sz=A.itemSize,arr=new A.array.constructor(ts.length*3*sz);
        ts.forEach((t,i)=>{for(let v=0;v<3;v++)for(let j=0;j<sz;j++)arr[(i*3+v)*sz+j]=A.array[(t*3+v)*sz+j];});g.setAttribute(k,new THREE.BufferAttribute(arr,sz));}
        if(dy)g.translate(0,dy,0);g.computeBoundingSphere();return g;};
      const hm=new THREE.Mesh(pick(head,-P0),c.material);hm.castShadow=c.castShadow;hm.receiveShadow=c.receiveShadow;H.add(hm);
      const old=c.geometry;c.geometry=pick(keep,0);old.dispose();if(g0!==old)g0.dispose();got++;}
    if(!got)return;b.add(H);o.lgHG=H;}
  if(!o.lgHG)return;o.lgHG.rotation.y=o.lgHeadYaw||0;}
function lightHeadPose(o){
  if(!o.fileModel){lgProcHead(o);return;}
  const hb=o.fileModel&&(o.lgHead!==undefined?o.lgHead:(o.lgHead=o.fileModel.getObjectByName('head')||null));if(!hb)return;
  if(o.lgHeadSet&&hb.quaternion.equals(o.lgHeadSet))hb.quaternion.copy(o.lgHeadBase);   // mixer ไม่ได้เขียนทับ = คืนค่าเดิมก่อน
  const y=o.lgHeadYaw||0;if(Math.abs(y)<0.005){o.lgHeadSet=null;return;}
  o.lgHeadBase=(o.lgHeadBase||new THREE.Quaternion()).copy(hb.quaternion);
  hb.quaternion.multiply(_lgHq.setFromAxisAngle(_lgHy,y));o.lgHeadSet=(o.lgHeadSet||new THREE.Quaternion()).copy(hb.quaternion);}
// เกจร้อน BA รอบเป้าเล็ง (ผู้ใช้ 2026-11-17): โค้งด้านล่างเป้า ทอง→ส้ม→แดงตามความร้อน • ร้อนเกิน = แดงกะพริบ ลดลงจนชาร์จเสร็จ
const LGHUD={h:0,a:0,e:0};   // e = เพิ่งหมด Empower: เกจไหลลงช้า ๆ ให้เห็น
const lgBondScreen=new THREE.Vector3();
function drawCrystalBondHud(me){
  const target=VIEW.cur?.P?.find(p=>p.id===me.lt[20]&&p.al&&!p.dn);
  const avatar=target&&PM3.get(target.id);
  if(!avatar?.g.visible)return;
  lgBondScreen.copy(avatar.g.position);lgBondScreen.y+=1.26;
  const gap=clamp(245/cam.position.distanceTo(lgBondScreen),13,27);
  const half=clamp(gap*.46,6,10);
  lgBondScreen.project(cam);
  if(Math.abs(lgBondScreen.z)>1||Math.abs(lgBondScreen.x)>1||Math.abs(lgBondScreen.y)>1)return;
  const slot=getKit(me.id).ids.findIndex(id=>SPELL_LIST[id]?.id==='crystalbond');
  if(slot<0)return;
  const ready=(me.cd?.[slot+1]??0)<=0,h=clamp(gap*2.1,22,60),w=h*.62,k=1+.05*Math.sin(performance.now()/120),c=Math.max(6,h*.16),col=ready?'#fff1c4':'#ba9564';
  // aim assist like Lightning Mark (user 2026-12-03): 4 outward chevrons + READY, light colours
  cx.save();cx.translate((lgBondScreen.x+1)*SW*.5,(1-lgBondScreen.y)*SH*.5);cx.lineWidth=2.6;cx.lineJoin=cx.lineCap='round';
  cx.shadowColor=ready?'rgba(255,214,120,.9)':'rgba(0,0,0,.7)';cx.shadowBlur=ready?8:4;cx.strokeStyle=col;cx.globalAlpha=ready?1:.6;
  const chev=(px,py,dx,dy)=>{const ox=-dy,oy=dx;cx.beginPath();cx.moveTo(px+ox*c-dx*c,py+oy*c-dy*c);cx.lineTo(px,py);cx.lineTo(px-ox*c-dx*c,py-oy*c-dy*c);cx.stroke();};
  chev(-w*k,0,-1,0);chev(w*k,0,1,0);chev(0,-h*k,0,-1);chev(0,h*k,0,1);
  if(ready){cx.font='600 12px Kanit,sans-serif';cx.textAlign='center';cx.fillStyle=col;cx.fillText('READY',0,h*k+c+14);}
  cx.restore();
}
// Bonded friend badge (user 2026-12-03): bottom-right of the crosshair = friend head in a circle, HP ring around it,
// crystals they hold sit on the ring (1 = top, 2 = left + right, 3 = top + lower-left + lower-right)
// Sanctum card (user 2026-12-03): while the heal zone is up (lt[7]) the card glows, a gold light spins around its edge and a tag above it
// says to press the key again to add a crystal (+heal); no crystal left = dim tag
const LGSAN={el:null,card:null,css:false};
const LGSAN_ICO={heal:'<svg width="40" height="40" viewBox="-20 -20 40 40"><circle r="11" fill="rgba(255,214,110,.22)" stroke="#ffe08a" stroke-width="1.6"/><path d="M0-6.5V6.5M-6.5 0H6.5" stroke="#fff8e0" stroke-width="3.6" stroke-linecap="round"/><g class="orb"><path d="M0-19l2.6 4-2.6 4-2.6-4z"/><path d="M0-19l2.6 4-2.6 4-2.6-4z" transform="rotate(120)"/><path d="M0-19l2.6 4-2.6 4-2.6-4z" transform="rotate(240)"/></g></svg>'};
function lgSanDom(me){
  const L=me&&me.al&&me.lt,Z=L&&!L[14]?L[7]:0;let card=null,s=null;
  if(Z){s=mySlots(me).find(x=>x[1]&&x[1].id==='sanctumcrystal');card=s?[...document.querySelectorAll(`.h4Cd[data-ci="${s[3]}"],.hmS[data-ci="${s[3]}"]`)].find(e=>e.offsetParent):null;}
  if(LGSAN.card&&LGSAN.card!==card){LGSAN.card.classList.remove('lgSanOn');LGSAN.card.querySelector('.lgSanRing')?.remove();}
  if(!card){if(LGSAN.el)LGSAN.el.hidden=true;LGSAN.card=null;return;}
  if(!LGSAN.css){LGSAN.css=true;const st=document.createElement('style');st.textContent=`.lgSanOn{filter:brightness(1.12) drop-shadow(0 0 12px rgba(255,214,110,.95)) drop-shadow(0 0 28px rgba(255,170,40,.6))}
.lgSanRing{position:absolute;inset:-8px;border-radius:15px;overflow:hidden;z-index:5;pointer-events:none;clip-path:polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,8px 8px,8px calc(100% - 8px),calc(100% - 8px) calc(100% - 8px),calc(100% - 8px) 8px,8px 8px)}   /* above the card face, centre masked out = only the edge shows */
.lgSanRing::before{content:'';position:absolute;left:50%;top:50%;width:300%;aspect-ratio:1;translate:-50% -50%;
  background:conic-gradient(rgba(255,120,0,.15) 0 20%,#ff7a00 32%,#fff 41%,#ffc030 48%,rgba(255,120,0,.15) 60% 70%,#ff7a00 80%,#fff 88%,#ffc030 94%,rgba(255,120,0,.15) 100%);animation:lgSanSpin 1.1s linear infinite}
@keyframes lgSanSpin{to{rotate:360deg}}
#lgSanTag{position:fixed;transform:translate(-50%,-100%);z-index:30;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 7px 6px;
  background:rgba(10,12,24,.6);border:1px solid rgba(255,210,90,.6);border-radius:10px;box-shadow:0 0 12px rgba(255,190,70,.35);animation:lgSanBob 1s ease-in-out infinite}
#lgSanTag svg{display:block;filter:drop-shadow(0 0 5px rgba(255,200,90,.8))}#lgSanTag .orb{fill:#fff1c4;stroke:#e0a83a;stroke-width:.8;transform-origin:0 0;animation:lgSanSpin 2.4s linear infinite}
#lgSanTag kbd{font:700 13px/22px Cinzel,Kanit,serif;min-width:22px;height:22px;text-align:center;color:#2a1a00;background:linear-gradient(#fff3c4,#ffc04a);border-radius:5px;padding:0 4px;box-sizing:border-box;box-shadow:0 0 8px rgba(255,190,70,.6)}
#lgSanTag.off{opacity:.45;filter:grayscale(.7);animation:none}#lgSanTag.off .orb{animation:none}
@keyframes lgSanBob{50%{translate:0 -3px}}`;document.head.appendChild(st);}
  let el=LGSAN.el;if(!el){el=document.createElement('div');el.id='lgSanTag';document.body.appendChild(el);LGSAN.el=el;}
  card.classList.add('lgSanOn');if(!card.querySelector('.lgSanRing'))card.insertAdjacentHTML('afterbegin','<i class="lgSanRing"></i>');LGSAN.card=card;el.hidden=false;
  const lc=L[0]|0,n=Z[2]|0,html=`${LGSAN_ICO.heal}<kbd>${s[0]}</kbd>`;   // box above the card like the Lightning Mark pick: heal icon (plus + orbiting crystals) + key
  if(el._h!==html){el.innerHTML=html;el._h=html;}el.classList.toggle('off',lc<=0);
  const r=card.getBoundingClientRect();el.style.left=(r.left+r.width/2)+'px';el.style.top=(r.top-10)+'px';}
// Crystal Guard card (user 2026-12-03): passive = no key chip, sits a bit lower, no glow • ready (cd 0) = glow around it •
// on trigger (efx lggd from me) the card jumps up and drops back • cooldown = the normal card cooldown
const LGPAS={card:null,css:false,pop:0};
function lgPassDom(me){
  const s=me&&me.al?mySlots(me).find(x=>x[1]&&x[1].id==='crystalguard'):null;
  const card=s?[...document.querySelectorAll(`.h4Cd[data-ci="${s[3]}"],.hmS[data-ci="${s[3]}"]`)].find(e=>e.offsetParent):null;
  if(LGPAS.card&&LGPAS.card!==card)LGPAS.card.classList.remove('lgPas','lgRdy','lgUp');
  LGPAS.card=card;if(!card)return;
  if(!LGPAS.css){LGPAS.css=true;const st=document.createElement('style');st.textContent=`.lgPas .k{display:none}
.lgPas{bottom:-44px!important}
.lgPas .fc{box-shadow:inset 0 0 0 1.5px #d8cfae,inset 0 0 14px rgba(240,232,210,.6),0 8px 18px rgba(0,0,0,.35)!important;filter:saturate(.25) brightness(.92)}   /* muted: less colourful than the other cards (user)
.lgPas.lgRdy .fc{filter:saturate(.35) brightness(1);box-shadow:inset 0 0 0 1.5px #ffd84a,inset 0 0 18px rgba(255,236,150,.9),0 0 16px rgba(255,226,90,.95),0 0 38px rgba(255,190,60,.75),0 8px 18px rgba(0,0,0,.35)!important}
.lgPas.lgUp{animation:lgPasUp .75s cubic-bezier(.2,1.4,.4,1)}
@keyframes lgPasUp{0%{bottom:-44px}30%{bottom:-4px;filter:brightness(1.6)}55%{bottom:-10px}100%{bottom:-44px}}   /* on the card box: animating .fc restarted the HUD draw-in animation */`;document.head.appendChild(st);}
  const ready=!(me.cd?.[s[3]]>0)&&!card.classList.contains('cd');
  card.classList.add('lgPas');card.classList.toggle('lgRdy',ready);
  const used=performance.now()-LGPAS.pop<750;if(used!==card.classList.contains('lgUp'))card.classList.toggle('lgUp',used);}
// crystal respawn timer on the left of the screen, like the Nature plant list (lt[21] = [tenths left, missing])
const LGCR={el:null,key:''};
const LGCR_GEM='<svg viewBox="0 0 24 32" width="30" height="40"><path d="M12 1l10 14-10 16L2 15z" fill="rgba(255,240,200,.35)" stroke="#ffd77a" stroke-width="1.6"/><path d="M12 1v30M2 15h20" stroke="#ffe7a8" stroke-width=".8" opacity=".6"/></svg>';
function lgCrDom(me){
  const R=me&&me.al&&me.lt?me.lt[21]:0;let el=LGCR.el;
  if(!R){if(el&&!el.hidden){el.hidden=true;LGCR.key='';}return;}
  if(!el){const st=document.createElement('style');st.textContent=`#lgCr{position:fixed;left:18px;top:26%;z-index:2;pointer-events:none;transform:scale(.68);transform-origin:0 0;font-family:Kanit,sans-serif;color:#fff}
#lgCr[hidden]{display:none}#lgCr .r{position:relative;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto 3px;align-items:end;column-gap:8px;row-gap:3px;width:170px;filter:drop-shadow(0 1px 2px #000)}
#lgCr .hd{grid-column:1;grid-row:1;width:64px;height:64px;display:grid;place-items:center;margin-bottom:6px;opacity:.75}
#lgCr b{grid-column:2;grid-row:1;justify-self:end;font-size:24px;font-weight:600;line-height:1;margin-bottom:2px}#lgCr b::after{content:'s';font-size:14px;opacity:.6;margin-left:1px}
#lgCr .n{position:absolute;left:44px;top:4px;font-size:16px;color:#ffd77a}
#lgCr i{grid-column:1/3;grid-row:2;height:3px;background:linear-gradient(90deg,#ffd77a var(--p),rgba(255,255,255,.22) 0);border-radius:2px}`;document.head.appendChild(st);
    el=document.createElement('div');el.id='lgCr';document.body.appendChild(el);LGCR.el=el;}
  if(el.hidden)el.hidden=false;
  const t=R[0]/10,key=Math.ceil(t)+':'+R[1];if(key===LGCR.key)return;LGCR.key=key;
  el.innerHTML=`<div class="r"><div class="hd">${LGCR_GEM}</div>${R[1]>1?`<span class="n">×${R[1]}</span>`:''}<b>${Math.ceil(t)}</b><i style="--p:${Math.round((1-t/LT_GD.res)*100)}%"></i></div>`;}
// Crystal Guard respawn timer (user 2026-12-03): under the bond badge = dim crystal + seconds until the broken crystal is back (×n if more)
function drawGuardTimer(x,y,R){const B=LG_BADGE,X=x+B.dx,Y=y+B.dy+B.R+16,s=R[0]/10;
  cx.save();cx.globalAlpha=.9;cx.fillStyle='rgba(255,240,200,.35)';cx.strokeStyle='#e0a83a';cx.lineWidth=1.2;
  cx.beginPath();cx.moveTo(X-14,Y-6);cx.lineTo(X-10.5,Y);cx.lineTo(X-14,Y+6);cx.lineTo(X-17.5,Y);cx.closePath();cx.fill();cx.stroke();
  cx.font='600 12px Kanit,sans-serif';cx.textAlign='left';cx.textBaseline='middle';cx.fillStyle='#fff1c4';cx.shadowColor='#000';cx.shadowBlur=3;
  cx.fillText(s.toFixed(1)+(R[1]>1?' ×'+R[1]:''),X-7,Y+.5);cx.restore();}
const LG_BADGE={dx:56,dy:62,R:17,CR:{1:[-90],2:[180,0],3:[-90,150,30]}};
function drawBondBadge(x,y,me){
  const L=me.lt,id=L[1];if(!id||id==='P')return;
  const q=VIEW.cur?.P?.find(p=>p.id===id);if(!q)return;
  const B=LG_BADGE,X=x+B.dx,Y=y+B.dy,R=B.R,hp=clamp((q.hp||0)/(q.mh||100),0,1),down=!q.al||q.dn,T=performance.now();
  const n=clamp(q.lt?.[3]??(LTV.max-(L[0]|0)),0,LTV.max)|0;
  cx.save();cx.lineCap='round';
  cx.fillStyle='rgba(10,12,24,.62)';cx.beginPath();cx.arc(X,Y,R+4,0,Math.PI*2);cx.fill();
  cx.save();cx.beginPath();cx.arc(X,Y,R-1.5,0,Math.PI*2);cx.clip();   // head silhouette in the friend's colour
  cx.fillStyle=q.c||'#fff';cx.globalAlpha=down?.35:.95;
  cx.beginPath();cx.arc(X,Y-3,R*.42,0,Math.PI*2);cx.fill();
  cx.beginPath();cx.ellipse(X,Y+R*.95,R*.78,R*.62,0,0,Math.PI*2);cx.fill();cx.restore();
  cx.lineWidth=2.6;cx.strokeStyle='rgba(0,0,0,.5)';cx.beginPath();cx.arc(X,Y,R+2,0,Math.PI*2);cx.stroke();
  const hc=hp>.5?'#7dff8a':hp>.25?'#ffd36a':'#ff5a4a';
  if(hp>0){cx.strokeStyle=hc;cx.shadowColor=hc;cx.shadowBlur=6;cx.beginPath();cx.arc(X,Y,R+2,-Math.PI/2,-Math.PI/2+hp*Math.PI*2);cx.stroke();cx.shadowBlur=0;}
  for(const a of B.CR[n]||[]){const t=a*Math.PI/180,px=X+Math.cos(t)*(R+2),py=Y+Math.sin(t)*(R+2),r=3.9,gl=.75+.25*Math.sin(T/260+a);
    cx.shadowColor='#ffe7a8';cx.shadowBlur=9*gl;cx.fillStyle='#fff6d8';cx.strokeStyle='#e0a83a';cx.lineWidth=1.2;
    cx.beginPath();cx.moveTo(px,py-r*1.5);cx.lineTo(px+r,py);cx.lineTo(px,py+r*1.5);cx.lineTo(px-r,py);cx.closePath();cx.fill();cx.stroke();}
  cx.restore();}
function drawLightHud(x,y,me){
  const L=me.lt;
  if(L[14]?.[0]===2){
    drawReticleTimer(cx,x,y,Math.min(58,SH*.12),L[14][1]/LT_UL.t);
    if((L[14][10]|0)===1){const R=Math.min(58,SH*.12),w=56,k=(L[14][11]|0)/100;cx.save();cx.fillStyle='rgba(0,0,0,0.45)';cx.fillRect(x-w/2,y+R+10,w,3);cx.fillStyle='#ffe1a0';cx.fillRect(x-w/2,y+R+10,w*k,3);cx.restore();}   // X guard hex shield left (user: bar only, no number)
    return;
  }
  drawBondBadge(x,y,me);
  if(L[20])drawCrystalBondHud(me);
  const emp=(L[5]|0)===1,tgt=emp?1:(L[16]||0)/100,oh=(L[17]|0)===1,dt=1/60;if(LGHUD.em&&!emp)LGHUD.e=1;LGHUD.em=emp;if(emp||LGHUD.h<0.02)LGHUD.e=0;   // Empower (ผู้ใช้ 2026-11-18): เกจเต็มมีแสงไหล ไม่ร้อน • หมดบัฟ = เกจลดลงจนเป็น 0
  LGHUD.h+=(tgt-LGHUD.h)*Math.min(1,dt*(LGHUD.e&&tgt<LGHUD.h?2.2:12));
  LGHUD.a=clamp(LGHUD.a+((LGHUD.h>0.01||oh||emp)?dt/0.15:-dt/0.4),0,1);if(LGHUD.a<=0)return;
  {const col=(L[17]|0)===1?'#ff6a4a':LGHUD.h<0.85?'#ffd36a':'#ffa03a';cx.save();cx.globalAlpha=LGHUD.a;hudArc(x,y,LGHUD.h,col);cx.restore();return;}   // minimal (user 2026-11-24)
  const h=LGHUD.h,R=112,cX=x-52,lo=0.47,hi=-0.47,sp=lo-hi,T=performance.now();   // โค้งด้านขวาเป้า ห่างออกมา (ผู้ใช้ 2026-11-17) • ธีมแสง: ทองเรือง + แกนขาว • เปลี่ยนสีแค่ใกล้เต็ม/ร้อนเกิน
  const P=t=>[cX+Math.cos(t)*R,y+Math.sin(t)*R],dia=(t,r,c)=>{const [px,py]=P(t);cx.fillStyle=c;cx.beginPath();cx.moveTo(px,py-r*1.6);cx.lineTo(px+r,py);cx.lineTo(px,py+r*1.6);cx.lineTo(px-r,py);cx.closePath();cx.fill();};
  cx.save();cx.globalAlpha=LGHUD.a;cx.lineCap='round';
  cx.strokeStyle='rgba(20,14,4,0.45)';cx.lineWidth=7;cx.beginPath();cx.arc(cX,y,R,hi,lo);cx.stroke();
  cx.strokeStyle='rgba(255,226,150,0.28)';cx.lineWidth=1.2;cx.beginPath();cx.arc(cX,y,R,hi,lo);cx.stroke();
  const col=oh?`rgb(255,${70+40*Math.sin(T/80)},50)`:h<0.85?'#ffd36a':'#ffa03a';
  if(h>0.005){const t0=lo-sp*h;cx.shadowColor=col;cx.shadowBlur=oh?14:10;
    cx.strokeStyle=col;cx.lineWidth=4.5;cx.beginPath();cx.arc(cX,y,R,t0,lo);cx.stroke();
    cx.shadowBlur=0;cx.strokeStyle=oh?'rgba(255,220,200,0.9)':'rgba(255,250,230,0.95)';cx.lineWidth=1.6;cx.beginPath();cx.arc(cX,y,R,t0,lo);cx.stroke();
    if(emp){const N=28;for(let k=0;k<N;k++){const a0=lo-sp*k/N,a1=lo-sp*(k+1)/N,w=0.5+0.5*Math.sin(k*0.4-T/320);cx.strokeStyle=`rgba(255,${212+30*w},${70+70*w},1)`;cx.shadowColor=w>0.5?'#ffe680':'#ffc93a';cx.shadowBlur=14+10*w;cx.lineWidth=5;cx.beginPath();cx.arc(cX,y,R,a1,a0);cx.stroke();}cx.shadowBlur=0;}   // แสงไหลไปตามเกจตอน Empower
    cx.shadowColor=col;cx.shadowBlur=12;dia(t0,3.2+0.8*Math.sin(T/90),'#fffbe8');}   // ประกายเพชรที่ปลายเกจ
  cx.shadowBlur=0;dia(lo,2.6,'rgba(255,226,150,0.7)');   // คริสตัลเล็กปิดท้ายล่าง
  {const [ex,ey]=P(hi),tg=hi-Math.PI/2,c1=oh?'rgba(255,170,140,0.95)':'rgba(255,244,205,0.95)';cx.save();cx.shadowColor=oh?'#ff6a3a':'#ffd36a';cx.shadowBlur=8;cx.fillStyle=c1;   // ปลายบนด้านนอก (ผู้ใช้ 2026-11-17): เศษคริสตัลยื่นต่อจากปลาย + ดาวแสง 4 แฉกลอยเหนือขึ้นไป
    cx.translate(ex,ey);cx.rotate(tg);cx.beginPath();cx.moveTo(0,-2.6);cx.lineTo(9,0);cx.lineTo(0,2.6);cx.lineTo(-1.5,0);cx.closePath();cx.fill();cx.restore();
    const [tx,ty]=P(hi-0.128),r=4.2+0.5*Math.sin(T/260);cx.save();cx.translate(tx,ty);cx.rotate(T/1400);cx.shadowColor=oh?'#ff6a3a':'#ffd36a';cx.shadowBlur=8;cx.fillStyle=c1;
    cx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*0.32:r;cx.lineTo(Math.cos(a)*q,Math.sin(a)*q);}cx.closePath();cx.fill();cx.restore();}
  cx.restore();}
// Preload (PRELOAD-STANDARD step 4): the Radiant Sovereign form, its chest/palm beams are code ShaderMaterials built at the
// first ult — 15 programs mid-fight in the gate. Build one of each at entry (kept in WARM.hold).
preloadReg('light',()=>Promise.all([loadModel(LG_ULT_ASSET),loadModel(LG_CRYSTAL_ASSET)]).then(()=>{
  const out=[],V=lgBuildSovereign();if(V&&V.g){V.g.visible=true;out.push(V.g);}
  out.push(lgSovereignChestBeam(),lgSovereignPalmBeam(),lgSovereignScorchTrail());
  try{out.push(lgSovereignCrystal());}catch(e){}try{out.push(lgCrystalMesh(1));}catch(e){}
  try{out.push(new THREE.Mesh(new THREE.PlaneGeometry(1,1),lgLinkMat()));}catch(e){}   // link strand between linked allies   // crystal core (own geometry attributes)
  // ult strike / blast pieces (add themselves to the scene at the warm spot; warmGather keeps them)
  try{lgSovereignArrival(lgWorld(WARM_X,WARM_Y,1));}catch(e){}
  for(const k of ['impact','blast','inner'])try{lgImpactDome(WARM_X,WARM_Y,0,1.2,1,k);}catch(e){}
  try{lgBlastFloor(WARM_X,WARM_Y,0,1.2,1);lgBlastThreads(WARM_X,WARM_Y,0,1.2,1);}catch(e){}
  return out;}));

// ---------- Prism Lance (TDM 2026-12-04, v2 = user's spear ref): neon light spear beside the shoulder (lt[22] = age, lt[23..25] = aim point) ----------
// Spawns spinning like a baton in the plane facing the camera, turns to the cursor over 0.6 s, follows the caster, pulls back, flies; bursts into a hex dome + ground shock wave.
// Silhouette traced from the ref (px, tip y=85 → butt y=1222): dagger blade with diamond slot, ring hub, two hooked crescents, lower diamond, thin shaft, barbed butt.
const LG_LN={len:4.6,col:'#ffd86b',spin:.4,spinN:1,turn:.3,pull:.22,grow:.25,   // timings halved with the 1 s wind (was spin .8 ×2, turn .6, pull .35, grow .45)
  lift:.9,thick:.035,
  head:[[10,150],[20,215],[24,255],[16,285],[22,300],[14,318],[24,335],[40,345],[62,326],[56,350],[72,366],[84,390],[92,420],[72,398],[52,381],[30,386],[22,400],[28,425],[12,452],[10,462],[13,470],[13,492],[8,500]],
  butt:[[8,1000],[14,1012],[14,1028],[40,1042],[24,1051],[17,1068],[11,1100]],
  holes:[[[0,278],[6,300],[0,322],[-6,300]],[[0,412],[6,428],[0,445],[-6,428]]],ring:[0,365,15],shaft:7};
let _lgLnGeo=null;
function lgLanceGeo(){if(_lgLnGeo)return _lgLnGeo;const D=LG_LN,k=D.len/1137,Y0=653;
  const V=(x,y)=>new THREE.Vector2(x*k,(Y0-y)*k),side=R=>[...R,...R.slice().reverse().map(([x,y])=>[-x,y])];
  const shape=pts=>new THREE.Shape(pts.map(([x,y])=>V(x,y)));
  const head=shape([[0,85],...side(D.head)]);for(const h of D.holes)head.holes.push(new THREE.Path(h.map(([x,y])=>V(x,y))));
  const ring=new THREE.Path();ring.absarc(D.ring[0]*k,(Y0-D.ring[1])*k,D.ring[2]*k,0,Math.PI*2,true);head.holes.push(ring);
  const R=D.butt,butt=shape([...R,[0,1222],...R.slice().reverse().map(([x,y])=>[-x,y])]);
  const ex={depth:D.thick,bevelEnabled:true,bevelThickness:.008,bevelSize:.006,bevelSegments:1,curveSegments:10};
  const fix=g=>{g.translate(0,0,-D.thick/2);g.rotateX(Math.PI/2);g.userData.keep=true;return g;};   // shape +Y (tip) → local +Z (forward)
  const sh=new THREE.CylinderGeometry(D.shaft*k,D.shaft*k,505*k,8);sh.translate(0,(Y0-752)*k,0);sh.rotateX(Math.PI/2);sh.userData.keep=true;
  const glow=new THREE.CylinderGeometry(1,1,1,10,1,true).rotateX(Math.PI/2);glow.userData.keep=true;
  return _lgLnGeo={head:fix(new THREE.ExtrudeGeometry(head,ex)),butt:fix(new THREE.ExtrudeGeometry(butt,ex)),shaft:sh,glow};}
function lgLanceMesh(){const G0=lgLanceGeo(),D=LG_LN;
  const g=new THREE.Group();g.name='Prism Lance';
  const cm=new THREE.MeshBasicMaterial({color:hdr('#fff0c0',1.35),toneMapped:false});
  const gm=new THREE.MeshBasicMaterial({color:hdr(D.col,2),transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
  const parts=[];for(const k of ['head','butt','shaft']){const m=new THREE.Mesh(G0[k],cm);parts.push(m);
    const h=new THREE.Mesh(G0[k],gm);h.scale.set(1.16,2.2,1.008);parts.push(h);}   // soft gold copy a bit wider = neon edge
  const halo=new THREE.Mesh(G0.glow,gm);halo.scale.set(.07,.07,D.len*.92);parts.push(halo);   // narrow glow down the shaft only
  for(const m of parts){m.frustumCulled=false;m.renderOrder=6;g.add(m);}
  return {g,cm,gm};}
function lgLanceProj(o){const L=lgLanceMesh();L.g.rotation.z=Math.PI/2;o.g.add(L.g);o.lgLn=L;}   // blade face upright in flight too
const _lgLnP=new THREE.Vector3(),_lgLnD=new THREE.Vector3(),_lgLnX=new THREE.Vector3(),_lgLnY=new THREE.Vector3(),_lgLnF=new THREE.Vector3(),_lgLnR=new THREE.Vector3(),_lgLnA=new THREE.Vector3(),_lgLnM=new THREE.Matrix4();
const _lgUp=new THREE.Vector3(0,1,0);
function lgLanceHide(S){for(const M of S.lns||[])M.g.visible=false;}
function lgLanceForm(o,p,S,L,alive,pz,now){const age=L[22]||0,list=Array.isArray(L[23])?L[23]:[];
  if(!(age>0)||!alive||!list.length){lgLanceHide(S);S.lnGone=0;return;}
  if(S.lnGone)return;   // already fired (snapshot may lag a frame behind the event)
  S.lns||=[];while(S.lns.length<list.length){const M=lgLanceMesh();scene.add(M.g);S.lns.push(M);}
  for(let k=list.length;k<S.lns.length;k++)S.lns[k].g.visible=false;
  const V=LT_LN,D=LG_LN,t=now/1000;
  const u=Math.min(1,age/D.spin),v=Math.min(1,Math.max(0,(age-D.spin)/D.turn)),sv=v*v*(3-2*v),w=Math.max(0,(age-(V.wind-D.pull))/D.pull),e=1-(1-Math.min(1,age/D.grow))**3;
  list.forEach(([hid,slot,ax,ay,ah],k)=>{const M=S.lns[k],ho=hid===p.id?o:PM3.get(hid);
    if(!ho||!ho.g){M.g.visible=false;return;}
    const H=ho.g.position,q=LT_LNS[slot]||LT_LNS[0];
    _lgLnA.copy(lgWorld(ax,ay,0));_lgLnF.set(_lgLnA.x-H.x,0,_lgLnA.z-H.z);if(_lgLnF.lengthSq()<1e-4)_lgLnF.set(1,0,0);_lgLnF.normalize();   // host facing = toward its aim point
    _lgLnR.set(-_lgLnF.z,0,_lgLnF.x);
    const ph=k*.9;   // each spear on its own phase so a group does not move in lockstep
    _lgLnP.copy(H).addScaledVector(_lgLnR,V.side*q[0]*S3);_lgLnP.y+=V.up+q[1]+D.lift*(1-sv)+.1*Math.sin(t*3.1+ph)*(1-w);   // spins higher (clears heads), settles to the firing spot
    if(u<1){const th=Math.PI*2*D.spinN*(1-(1-u)**3)+(q[0]<0?Math.PI:0)*(1-u);_lgLnD.copy(_lgUp).multiplyScalar(Math.cos(th)).addScaledVector(_lgLnR,Math.sin(th)*(q[0]<0?-1:1));   // baton spin, mirrored on the left, ends tip-up
      _lgLnX.crossVectors(_lgLnF,_lgLnD).normalize();}
    else{_lgLnA.copy(lgWorld(ax,ay,ah>=0?ah:0));if(ah<0)_lgLnA.y=_lgLnP.y;_lgLnA.sub(_lgLnP).normalize();
      _lgLnD.copy(_lgUp).multiplyScalar(1-sv).addScaledVector(_lgLnA,sv).normalize();
      _lgLnX.copy(_lgLnR).multiplyScalar(1-sv).addScaledVector(_lgUp,sv);_lgLnX.addScaledVector(_lgLnD,-_lgLnD.dot(_lgLnX)).normalize();}   // twists a quarter turn while it aims: blade face ends upright so the shape reads from the side
    _lgLnY.crossVectors(_lgLnD,_lgLnX);_lgLnM.makeBasis(_lgLnX,_lgLnY,_lgLnD);
    _lgLnP.addScaledVector(_lgLnD,-.6*w*w);if(w>0){_lgLnP.x+=(Math.random()-.5)*.05*w;_lgLnP.y+=(Math.random()-.5)*.05*w;}   // pull back + tremble before it flies
    M.g.visible=true;M.g.position.copy(_lgLnP);M.g.quaternion.setFromRotationMatrix(_lgLnM);M.g.scale.setScalar(.2+.8*e);
    M.gm.opacity=.22+.08*Math.sin(t*9+ph)+.3*w;M.cm.color.copy(hdr('#fff0c0',1.3+.8*(1-e)+1.2*w));
    if(e<1&&Math.random()<.5){const a=Math.random()*6.283,d=.9+Math.random()*.6,bx=_lgLnP.x/S3+MW/2,by=_lgLnP.z/S3+MH/2;   // light motes drawn in while it forms
      PARTS.push({x:bx+Math.cos(a)*d/S3,y:by+Math.sin(a)*d/S3,h:(pz||0)+V.up+q[1]+D.lift+(Math.random()-.5)*1.4,vx:-Math.cos(a)*d/S3*2.2,vy:-Math.sin(a)*d/S3*2.2,vh:0,life:.4,max:.4,col:Math.random()<.5?'#fff6d0':'#ffc85a',size:1.3,g:0});}});}
// ground shock wave: soft gaussian band (fades both sides) + faint fill inside, additive
const LG_WAVE_VS='varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const LG_WAVE_FS=`uniform float op,rv,bw;uniform vec3 col;varying vec2 q;
void main(){float d=length(q),b=exp(-pow((d-rv)/bw,2.)),f=smoothstep(rv,rv*.2,d)*.22*smoothstep(0.,.3,rv);
  vec3 c=mix(col,vec3(1.,.97,.88),b*.6)*1.7;gl_FragColor=vec4(c,op*clamp(b+f,0.,1.)*(1.-smoothstep(.92,1.,d)));}`;
let _lgWvGeo=null;
function lgLanceWave(x,y,h,R,T,bw,col){_lgWvGeo||=new THREE.CircleGeometry(1,64);_lgWvGeo.userData.keep=true;
  const u={op:{value:1},rv:{value:0},bw:{value:bw},col:{value:new THREE.Color(col)}};
  const m=new THREE.Mesh(_lgWvGeo,new THREE.ShaderMaterial({uniforms:u,vertexShader:LG_WAVE_VS,fragmentShader:LG_WAVE_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));   // normal blend: additive vanishes on bright floors
  m.name='Prism Lance wave';m.renderOrder=5;m.rotation.x=-Math.PI/2;m.position.copy(lgWorld(x,y,h));m.scale.setScalar(R);scene.add(m);
  LGV.fx.push({t:0,max:T,fresh:true,fn:k=>{const e=1-(1-k)**3;u.rv.value=.08+.88*e;u.op.value=k<.15?1:Math.max(0,1-(k-.15)/.85);},end:()=>{scene.remove(m);m.material.dispose();}});}
// ---------- Sun Siphon (user 2026-12-07, replaces Sanctum Crystal) ----------
// orb: additive glass ball, bright soft rim fading inward, slow swirl bands, core grows with the stored damage, motes drawn in from 1.5 m out
const LG_SIP_VS='varying vec3 vn,vv,lp;void main(){lp=position;vec4 mv=modelViewMatrix*vec4(position,1.);vn=normalize(normalMatrix*normal);vv=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
const LG_SIP_FS=`uniform float op,t,fill;varying vec3 vn,vv,lp;
void main(){float f=abs(dot(vn,vv)),fr=1.-f;
  float a=atan(lp.z,lp.x),sw=.5+.5*sin(a*3.+lp.y*5.-t*4.+2.*sin(lp.y*3.+t*1.3));
  float rim=pow(fr,2.6),core=pow(f,3.);
  vec3 c=mix(vec3(1.,.62,.16),vec3(1.,.95,.78),core*.7+rim*.3)*(1.1+.7*fill);
  float al=op*clamp(rim*.8+sw*(.08+.2*fill)*f+core*(.1+.3*fill),0.,1.);
  gl_FragColor=vec4(c,al);}`;
let _lgSipGeo=null;
function lgSipSprite(col,k,op){return new THREE.Sprite(new THREE.SpriteMaterial({map:LGV.glowT||(LGV.glowT=lgGlowTex()),color:hdr(col,k),transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));}
function lgSipOrb(){_lgSipGeo||=new THREE.SphereGeometry(1,40,24);
  const u={op:{value:0},t:{value:0},fill:{value:0}},g=new THREE.Group();g.name='Sun Siphon orb';
  const sh=new THREE.Mesh(_lgSipGeo,new THREE.ShaderMaterial({uniforms:u,vertexShader:LG_SIP_VS,fragmentShader:LG_SIP_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
  sh.renderOrder=5;g.add(sh);const gl=lgSipSprite('#ffc45a',1.1,.4),core=lgSipSprite('#fff6dc',1.5,.6);g.add(gl,core);
  const motes=[];for(let i=0;i<14;i++){const m=lgSipSprite('#ffe3a0',1.4,0);m.scale.setScalar(.13);g.add(m);motes.push({m,t:i/14,a:i*2.39996,b:(Math.random()-.5)*1.6});}
  g.userData={u,gl,core,motes,sh};scene.add(g);return g;}
function lgSipDispose(g){scene.remove(g);g.traverse(c=>{if(c.material)c.material.dispose();});}
function lgSipOrbTick(g,R,fill,pulse,dt,now){const U=g.userData,op=U.u.op.value;U.u.t.value+=dt;U.u.fill.value=fill;
  const s=R*(1+.07*pulse+.02*Math.sin(now/170));U.sh.scale.setScalar(s);
  U.gl.scale.setScalar(s*(2+.5*fill+.5*pulse));U.gl.material.opacity=op*(.22+.25*fill+.3*pulse);
  U.core.scale.setScalar(s*(.3+.5*fill)+.25*pulse);U.core.material.opacity=op*(.4+.4*fill);
  for(const M of U.motes){M.t+=dt*(.8+.8*fill);if(M.t>1){M.t-=1;M.a+=1.3;M.b=(Math.random()-.5)*1.6;}   // drawn in from 1.5 m past the edge (the pull zone)
    const r=s+1.5*(1-M.t)**1.5,a=M.a+M.t*2.4,cb=Math.cos(M.b);M.m.position.set(Math.cos(a)*r*cb,Math.sin(M.b)*r*.7,Math.sin(a)*r*cb);M.m.material.opacity=op*Math.sin(M.t*Math.PI)*(.45+.4*fill);}}
function lgSipView(p,o,S,Z,alive,dt,now){
  if(Z&&alive&&!S.sipGone){if(!S.sip){S.sip=lgSipOrb();S.sipK=0;S.sipP=lgWorld(Z[2],Z[3],Z[4]);}
    S.sipK=Math.min(1,S.sipK+dt/.22);S.sipP.lerp(lgWorld(Z[2],Z[3],Z[4]),Math.min(1,dt*18));
    const g=S.sip,e=1-(1-S.sipK)**3,fill=clamp(Z[0]/LT_SC.cap,0,1),pulse=S.sipHit?Math.max(0,1-(now-S.sipHit)/260):0;
    g.position.copy(S.sipP);g.userData.u.op.value=e;lgSipOrbTick(g,1.25*(.25+.75*e),fill,pulse,dt,now);
    LREQ.push({x:S.sipP.x,y:S.sipP.y,z:S.sipP.z,col:'#ffb847',int:.3+.35*fill+.3*pulse,dist:6});}
  else{if(S.sip){lgSipDispose(S.sip);S.sip=null;}if(!Z)S.sipGone=0;if(o&&!(o.sipG>=0))o.sipOn=0;}
  if(o)lgSipPose(o,dt);}
// pose: hold = both palms out to the orb, leaning back a little against it • throw = arms dip + knees bend (wind-up), heave overhead fast
//  with the body stretching back (release), short hang at the top, then ease back into the 40° ready stance (no snap: yaw blends both ways)
function lgSipPose(o,dt){if(!o.armL||!o.armR)return;
  let w=0,ax=0,az=.22,yaw=0,lx=0,dy=0;
  if(o.sipG>=0){o.sipG+=dt;const g=o.sipG,W=.14,UP=.32,END=.78;w=1;
    if(g<W){const f=(g/W)**2;ax=lerp(-1.35,-.55,f);lx=.18*f;dy=-.09*f;}
    else if(g<UP){const f=1-(1-(g-W)/(UP-W))**3;ax=lerp(-.55,-3.05,f);lx=lerp(.18,-.2,f);dy=lerp(-.09,.05,f);az=lerp(.22,.12,f);}
    else{const e=Math.min(1,(g-UP)/(END-UP)),f=e*e*(3-2*e);ax=lerp(-3.05,-2.75,f);lx=-.2*(1-f);dy=.05*(1-f);az=.12;yaw=0;w=1-f;}
    if(g>END){o.sipG=-1;o.sipOn=0;}}
  else if(o.sipOn){o.sipT=(o.sipT||0)+dt;const t=o.sipT,e=Math.min(1,t/.2);w=1-(1-e)**3;ax=-1.35+.04*Math.sin(t*9);lx=-.08;}
  if(w<=0)return;
  o.armL.rotation.x=lerp(o.armL.rotation.x,ax,w);o.armR.rotation.x=lerp(o.armR.rotation.x,ax,w);
  o.armL.rotation.z=lerp(o.armL.rotation.z,az,w);o.armR.rotation.z=lerp(o.armR.rotation.z,-az,w);
  o.b.rotation.y=lerp(LG_EMP_YAW,yaw,w);o.b.rotation.x+=lx*w;o.b.position.y+=dy*w;o.b.updateWorldMatrix(true,true);}
function lgSipThrow(ev,near){const S=lgState(ev.id),o=PM3.get(ev.id),V=LT_SC;let g=S.sip;S.sip=null;S.sipGone=1;
  if(!g){g=lgSipOrb();g.position.copy(lgWorld(ev.x,ev.y,ev.h));g.userData.u.op.value=1;}
  if(o){o.sipOn=1;o.sipG=0;}
  const fill=clamp((ev.n||0)/V.cap,0,1),A=g.position.clone(),top=lgWorld(ev.x2,ev.y2,ev.h2),ph=ev.h-V.up,gh=groundH(ev.x2,ev.y2,ph+.5);
  const W=.14,FL=V.riseT,HG=FL+V.hang,END=HG+V.fallT;
  if(fill>0)lgGroundWarning(ev.x2,ev.y2,gh,V.aoe*S3,END);   // thick ring: readable from far
  let boom=0;const T=END+.1;
  LGV.fx.push({t:0,max:T,fresh:true,fn:k=>{const t=k*T,U=g.userData;let R=1.25,pulse=0;
    if(t<W){const f=t/W;g.position.copy(A);g.position.y-=.35*Math.sin(f*Math.PI/2);R*=1-.08*f;}
    else if(t<FL){const e=(t-W)/(FL-W),f=1-(1-e)**3;g.position.lerpVectors(A,top,f);R*=1-.35*f;}
    else if(t<HG){const e=(t-FL)/V.hang;g.position.copy(top);R*=.65+.5*e*e;pulse=e*(.6+.4*Math.sin(t*60));}   // swells + flickers before it bursts
    if(t<HG){lgSipOrbTick(g,R,fill,pulse,1/60,performance.now());return;}
    if(!boom){boom=1;U.u.op.value=0;g.visible=false;const X=ev.x2,Y=ev.y2,Hh=ev.h2;
      FX.flashSprite(X,Y,Hh,'#fff1c0',.25,3+3*fill,.14,2);FX.flashSprite(X,Y,Hh,'#ffb847',.5,5+5*fill,.2,1.2);
      if(fill>0){lgLanceWave(X,Y,Hh,3+4*fill,.45,.08,'#ffe2a0');lgLanceWave(X,Y,Hh,2+2.5*fill,.3,.05,'#fff6dc');}   // sun ring flashing out round the burst
      burst(X,Y,'#ffd47a',18+Math.round(24*fill),340,.55,2.2,{h:Hh,vh:[-4,6],g:8});
      if(near){snd(fill>0?'break':'buff',ev);shake(fill>0?.2:.05);}
      lgSipRain(top,ev.x2,ev.y2,gh,fill,V);}},end:()=>lgSipDispose(g)});}
// shards fan out from the burst and rain onto random spots inside the 300 radius; they land when the host deals the damage
function lgSipRain(top,X,Y,gh,fill,V){const N=fill>0?Math.round(10+22*fill):0;if(!N)return;
  const up=new THREE.Vector3(0,1,0),d=new THREE.Vector3();
  for(let i=0;i<N;i++){const a=Math.random()*Math.PI*2,rr=V.aoe*Math.sqrt(.04+.96*Math.random()),tx=X+Math.cos(a)*rr,ty=Y+Math.sin(a)*rr,L=lgWorld(tx,ty,groundH(tx,ty,gh+.5));
    const S0=top.clone().add(new THREE.Vector3((Math.random()-.5)*.8,(Math.random()-.5)*.6,(Math.random()-.5)*.8)),mid=S0.clone().lerp(L,.25);mid.y=S0.y+.6+Math.random()*.8;   // short pop up/out, then straight down
    const c=lgCrystalMesh(1.3+.7*fill),gw=lgSipSprite('#ffc45a',1.3,.75);gw.scale.setScalar(1);c.add(gw);c.position.copy(S0);scene.add(c);
    const tr=lgTube(lgBeamMat(),1);tr.visible=false;scene.add(tr);const pts=[];   // light streak behind each falling shard
    const T=V.fallT*(.85+.15*Math.random()),P=new THREE.Vector3(),Q=new THREE.Vector3();
    LGV.fx.push({t:0,max:T,fresh:true,fn:k=>{const e=k*k;P.copy(S0).lerp(mid,1-(1-k)**2).lerp(L,e);Q.subVectors(P,c.position);c.position.copy(P);
        if(Q.lengthSq()>1e-6){d.copy(Q).normalize().negate();c.quaternion.setFromUnitVectors(up,d);}
        pts.push(P.clone());if(pts.length>5)pts.shift();if(pts.length>1){tr.visible=true;lgAim(tr,pts[0],P);tr.scale.x=tr.scale.y=.07;}},
      end:()=>{scene.remove(c);scene.remove(tr);gw.material.dispose();const h=L.y-GY(tx,ty);
        burst(tx,ty,'#ffd47a',7,170,.4,1.6,{h:h+.1,vh:[1,4],g:6});FX.flashSprite(tx,ty,h+.25,'#ffd27a',.28,1.6,.1,1.4);ring(tx,ty,'#ffc547',34,.35,h+.1);}});}}
function lgLanceBoom(x,y,h,r){
  _lgGdGeoH||=new THREE.SphereGeometry(1,32,12,0,Math.PI*2,0,Math.PI/2);
  // hit in the air (well above the floor under it) = full ball round the hit point; the half dome showed its open bottom when aimed up (user 2026-12-07)
  // in the air = two half domes back to back (same hex cells, no stretched uv)
  const air=h-groundH(x,y,h+.5)>1.6;
  const u={op:{value:1},t:{value:0},rv:{value:.5},col:{value:new THREE.Color(LG_LN.col)}};
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:LG_GDOME_VS,fragmentShader:LG_GDOME_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const m=air?new THREE.Group():new THREE.Mesh(_lgGdGeoH,mat);
  if(air)for(const sy of [1,-1]){const q=new THREE.Mesh(_lgGdGeoH,mat);q.scale.y=sy;q.renderOrder=5;m.add(q);}
  const gh=air?h:Math.max(0,h-1.2);m.name='Prism Lance dome';m.renderOrder=5;m.position.copy(lgWorld(x,y,gh));scene.add(m);
  const R=(r||110)*S3,Ti=.13,Th=.12,To=.6,T=Ti+Th+To;
  LGV.fx.push({t:0,max:T,fresh:true,fn:k=>{const tt=k*T,a=Math.min(1,tt/Ti),e=1-(1-a)**4,o=tt<Ti+Th?1:1-(tt-Ti-Th)/To;   // slams out fast, overshoots, settles, fades
    const over=tt<Ti?e*1.14:1.14-.14*Math.min(1,(tt-Ti)/Th);m.scale.set(R*over,R*over*(air?1:.85+.15*e),R*over);
    u.rv.value=.5+.56*e;u.op.value=Math.max(0,o)*(1+.8*(1-Math.min(1,tt/(Ti+Th))));u.t.value=tt*3;},end:()=>{scene.remove(m);mat.dispose();}});
  if(!air)lgLanceWave(x,y,gh+.05,R*1.9,.7,.07,'#ffc85a');   // ground shock wave runs out past the dome
  if(!air)lgLanceWave(x,y,gh+1,R*1.35,.38,.05,'#fff2c8');   // fast air ring at chest height (ball in the air: no ring across its middle, user 2026-12-07)
  lgGuardShatter(lgWorld(x,y,gh),{r:R*.55,cy:.4,shards:26,outT:.75});   // hex crystal shards thrown out
  FX.flashSprite(x,y,h,'#fff1c0',.22,1.6,.12,2.4);FX.flashSprite(x,y,gh+.3,'#ffd27a',.4,R*1.1,.18,1.4);
  burst(x,y,'#ffd47a',36,380,.5,2.2,{h,vh:[2,8],g:9});burst(x,y,'#ffffff',14,240,.3,1.6,{h,vh:[0,4],g:5});}
// ---------- BA final burst (TDM 2026-12-04): after 0.8 s of laser one thick beam blasts down the same line ----------
// glow tube: bright where it faces the camera, soft fade to the edges (no hard band), light streaks racing forward
const LG_FIN_VS='varying vec2 q;varying float fc;void main(){q=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);fc=abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}';
const LG_FIN_FS=`uniform float op,t;uniform vec3 col;varying vec2 q;varying float fc;
void main(){float st=.65+.35*sin(q.y*40.-t*90.+sin(q.x*31.4)*2.),a=pow(fc,1.6)*st;vec3 c=mix(col,vec3(1.,.97,.88),pow(fc,4.))*1.5;gl_FragColor=vec4(c,op*a*.65);}`;
const LG_FIN={T:.42,w:[.3,.36,.48,.62],col:'#ffd86b',rings:[0,5,7,9],ringT:.17,ringGap:.028};
// recoil (more crystals = harder): s = 0.55 + 0.3 per crystal • curve = sharp hit then eases home
const LGKICK={armZ:-.85,armX:0,back:-.42,twist:-.85,decay:4.2,rise:24,dur:1.1};   // rise: snaps up over ~3 frames (1 frame read as a glitch)
function lgKickK(S,dt){const K=S.kick;if(!K)return 0;K.t+=dt;if(K.t>LGKICK.dur){S.kick=null;return 0;}return Math.exp(-K.t*LGKICK.decay)*(1-Math.exp(-K.t*LGKICK.rise));}
let _lgRingGeo=null;
let _lgFinM=null,_lgFinC=null;
function lgBaFinal(ev,x,y,near){const s=LGV.st.get(ev.id),D=LG_FIN,n=Math.max(1,Math.min(3,ev.n|0));
  let A,B;if(s&&s.bA&&s.bA.distanceTo(lgWorld(x,y,(ev.h||0)+1.35))<3){A=s.bA.clone();B=s.bB.clone();}
  else{const a=ev.a||0;A=lgWorld(x+Math.cos(a)*14,y+Math.sin(a)*14,(ev.h||0)+1.35);B=lgWorld(x+Math.cos(a)*(ev.l||600),y+Math.sin(a)*(ev.l||600),(ev.h||0)+1.35);}
  _lgFinM||=new THREE.ShaderMaterial({uniforms:{op:{value:1},t:{value:0},col:{value:new THREE.Color(D.col)}},vertexShader:LG_FIN_VS,fragmentShader:LG_FIN_FS,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  _lgFinC||=new THREE.MeshBasicMaterial({color:hdr('#fffbe8',3),transparent:true,depthWrite:false,toneMapped:false});
  const glow=lgTube(_lgFinM.clone(),1),core=lgTube(_lgFinC.clone(),1);lgAim(glow,A,B);lgAim(core,A,B);
  const W=D.w[n],len=A.distanceTo(B),dir=B.clone().sub(A).normalize();
  if(s)s.kick={t:0,s:.55+.3*n};
  // rings racing from the hand to the far end (soft gaussian band, fades both sides)
  _lgRingGeo||=new THREE.CircleGeometry(1,48);_lgRingGeo.userData.keep=true;
  const NR=D.rings[n];for(let i=0;i<NR;i++){const u={op:{value:0},rv:{value:.78},bw:{value:.1},col:{value:new THREE.Color(i%2?'#fff2c8':'#ffc85a')}};
    const m=new THREE.Mesh(_lgRingGeo,new THREE.ShaderMaterial({uniforms:u,vertexShader:LG_WAVE_VS,fragmentShader:LG_WAVE_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false}));
    m.renderOrder=6;m.visible=false;scene.add(m);const t0=i*D.ringGap,T=D.ringT;
    LGV.fx.push({t:0,max:t0+T,fresh:true,fn:k=>{const tt=k*(t0+T)-t0;if(tt<0)return;const v=tt/T,e=1-(1-v)**2;m.visible=true;
      m.position.copy(A).addScaledVector(dir,len*e);m.lookAt(m.position.clone().add(dir));m.scale.setScalar(W*(1.25+.9*v)*(1-.2*i/NR));
      u.op.value=(v<.15?v/.15:1-(v-.15)/.85)*.75;},end:()=>{scene.remove(m);m.material.dispose();}});}
  LGV.fx.push({t:0,max:D.T,fresh:true,fn:k=>{const e=k<.12?k/.12:1-(k-.12)/.88,ww=W*(k<.12?1-(1-k/.12)**3:Math.pow(1-(k-.12)/.88,1.6));   // slams open, thins out
    glow.scale.set(ww,ww,len);core.scale.set(ww*.38,ww*.38,len);glow.material.uniforms.op.value=e;glow.material.uniforms.t.value=k*D.T;core.material.opacity=Math.min(1,1.4*e);},
    end:()=>{for(const m of [glow,core]){scene.remove(m);m.material.dispose();}}});
  const ax=A.x/S3+MW/2,ay=A.z/S3+MH/2,bx=B.x/S3+MW/2,by=B.z/S3+MH/2,bh=B.y-GY(bx,by);
  FX.flashSprite(ax,ay,A.y-GY(ax,ay),'#fff3c4',.2,1.6+.5*n,.12,2.2);   // muzzle flash
  for(let i=1;i<=4;i++){const q=A.clone().addScaledVector(dir,len*i/5),qx=q.x/S3+MW/2,qy=q.z/S3+MH/2;burst(qx,qy,i%2?'#ffe08a':'#ffffff',3+n,160,.3,1.4,{h:q.y-GY(qx,qy),vh:[-1,3],g:3});}   // sparks shed along the beam
  if(ev.hit){FX.flashSprite(bx,by,bh,'#fff1c0',.2,2.2,.12,2.2);burst(bx,by,'#ffd47a',22,320,.4,1.8,{h:bh,vh:[1,6],g:8});burst(bx,by,'#ffffff',8,200,.25,1.3,{h:bh,vh:[0,3],g:4});
    lgLanceWave(bx,by,bh-.2,1.6+.4*n,.32,.08,'#fff2c8');}   // ring of light where it lands
  if(near&&ev.id===NET.myId)shake(.25+.1*n);if(near)snd('break',ev);}
// ---------- Empower on the linked friend (user 2026-12-05): faint gold hex shield = 2 flat-faceted panels orbiting the body at a distance, big cells, soft edges + bright gold neon outline ----------
const LG_SH={r:1.4,hgt:2.1,prof:[[1.2,-1.05],[1.45,-.35],[1.45,.35],[1.15,1.05]],facets:5,y:1.05,arc:1.9,spin:2.4,cell:.42,col:[1,.83,.38],a:.55,fadeIn:.3,fadeOut:.5,ol:.04};
const LG_SH_FS=`uniform float uT,uA,uSx,uSy,uF,uFy;uniform vec3 uC;varying vec2 vUv;
float hexD(vec2 p,out vec2 id){const vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;
  vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s);bool f=dot(h.xy,h.xy)<dot(h.zw,h.zw);vec2 g=f?h.xy:h.zw;id=f?c.xy:c.zw+.5;vec2 a=abs(g);return max(dot(a,s*.5),a.x);}
void main(){vec2 id;float d=hexD(vec2(vUv.x*uSx,vUv.y*uSy),id);
  float edge=smoothstep(.415,.455,d);   // crisp hex lines
  float fl=.55+.45*sin(uT*3.1+dot(id,vec2(12.9,78.2)));
  float sweep=smoothstep(.25,0.,abs(fract(vUv.y-uT*.45)-.5)-.22);
  float fx=smoothstep(0.,.22,vUv.x)*smoothstep(1.,.78,vUv.x),fy=smoothstep(0.,.2,vUv.y)*smoothstep(1.,.8,vUv.y);   // flat middle, fade only at the rim
  float mid=fx*fy;   // stronger in the middle of each panel
  float a=(edge*(.85+.25*fl)+.12+.18*sweep*edge)*mid*uA;
  float cr=fract(vUv.x*uF);cr=smoothstep(.03,0.,min(cr,1.-cr))*step(.5/uF,vUv.x)*step(vUv.x,1.-.5/uF);   // facet creases, across and up
  float cy=fract(vUv.y*uFy);cr=max(cr,smoothstep(.04,0.,min(cy,1.-cy))*step(.5/uFy,vUv.y)*step(vUv.y,1.-.5/uFy));
  a+=cr*.45*mid*uA;
  gl_FragColor=vec4(uC*(1.+edge*.8+cr),a);}`;
const LGASH=new Map();   // caster id -> {aid,g,mats,ols,t0}
function lgShieldMake(){const g=new THREE.Group(),mats=[];
  for(const k of [0,1]){const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:0},uSx:{value:LG_SH.r*LG_SH.arc/LG_SH.cell},uSy:{value:LG_SH.hgt/(LG_SH.cell*1.7320508)*1.15},uF:{value:LG_SH.facets},uFy:{value:LG_SH.prof.length-1},uC:{value:new THREE.Color(...LG_SH.col)}},
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:LG_SH_FS,
      transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});
    const me=new THREE.Mesh(new THREE.LatheGeometry(LG_SH.prof.map(([r,y])=>new THREE.Vector2(r,y)),LG_SH.facets,k*Math.PI-LG_SH.arc/2,LG_SH.arc),m);me.renderOrder=7;me.frustumCulled=false;g.add(me);mats.push(m);}
  scene.add(g);return {g,mats};}
let _lgOlMat=null;
function lgShieldOutline(o){if(!_lgOlMat){_lgOlMat=new THREE.MeshBasicMaterial({color:'#ffd35a',side:THREE.BackSide,depthWrite:false,toneMapped:false,transparent:true,blending:THREE.AdditiveBlending});
    _lgOlMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*'+LG_SH.ol.toFixed(3)+';');};_lgOlMat.userData.keep=true;}
  const L=[];o.g.traverse(m=>{if(!m.isMesh||m.userData.lgOl||m.userData.lgEo||m.userData.wtOl||m.userData.eOl||m.userData.whlOut||m.userData.natOutline||m.userData.blzOut||m.userData.smkOut||!m.parent||m.material.transparent)return;
    const c=m.isSkinnedMesh?new THREE.SkinnedMesh(m.geometry,_lgOlMat):new THREE.Mesh(m.geometry,_lgOlMat);if(m.isSkinnedMesh)c.bind(m.skeleton,m.bindMatrix);
    c.userData.lgOl=1;c.renderOrder=996;c.frustumCulled=false;m.parent.add(c);L.push({m,c});});return L;}
function lgAllyShield(cid,aid,now){let H=LGASH.get(cid);const o=aid?PM3.get(aid):null;
  if(H&&(!o||H.aid!==aid)){H.out=H.out||now;}   // link gone / buff over -> fade out then drop
  if(!H&&o&&o.g){H={aid,t0:now,...lgShieldMake(),ols:lgShieldOutline(o)};LGASH.set(cid,H);}
  if(!H)return;const ho=PM3.get(H.aid);
  const kIn=Math.min(1,(now-H.t0)/1000/LG_SH.fadeIn),kOut=H.out?1-(now-H.out)/1000/LG_SH.fadeOut:1,k=Math.max(0,Math.min(kIn,kOut));
  if((H.out&&kOut<=0)||!ho||!ho.g){scene.remove(H.g);H.g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});for(const {c} of H.ols){c.parent&&c.parent.remove(c);}LGASH.delete(cid);return;}
  if(H.out&&o&&H.aid===aid)H.out=0;   // buff came back on the same friend
  const t=now/1000;H.g.position.copy(ho.g.position);H.g.position.y+=LG_SH.y;H.g.rotation.y=t*LG_SH.spin;H.g.visible=ho.g.visible!==false;
  for(const m of H.mats){m.uniforms.uT.value=t%100;m.uniforms.uA.value=LG_SH.a*k;}
  const pul=.85+.15*Math.sin(t*9);_lgOlMat.color.setRGB(1.6*pul,1.25*pul,.45*pul);_lgOlMat.opacity=k;
  for(const {m,c} of H.ols){c.visible=m.visible&&H.g.visible;c.position.copy(m.position);c.quaternion.copy(m.quaternion);c.scale.copy(m.scale);}}
PCOL.lgemb='#ffd86b';   // Empower curved light bullets (js/09-light lightEmpVolley)
