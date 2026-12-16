// ---------- ภาพของสายไฟ (pyroFX: ชาร์จ/พุ่ง/ดีดนิ้ว/กลายร่าง/Dragonfall/Colossus) + ตัวช่วย sync ----------
// ---------- sync ตัวละคร/ศัตรู/ลูกเวท กับ snapshot ----------
function localVel(o,x,z,dt,rotY){
  if(o.lx===null||!Number.isFinite(o.lx+o.lz+o.svx+o.svz)){o.lx=x;o.lz=z;o.svx=o.svz=0;}
  const k=1-Math.exp(-12*dt),ivx=(x-o.lx)/Math.max(dt,0.001),ivz=(z-o.lz)/Math.max(dt,0.001);
  const big=Math.hypot(ivx,ivz)>60;
  o.svx+=((big?0:ivx)-o.svx)*k;o.svz+=((big?0:ivz)-o.svz)*k;o.lx=x;o.lz=z;
  const c=Math.cos(rotY),s=Math.sin(rotY);
  return {lvx:o.svx*c-o.svz*s,lvz:o.svx*s+o.svz*c,sp:Math.hypot(o.svx,o.svz)};
}
// ---------- ภาพของสายไฟ: ชาร์จลูกไฟ / ย่อตัวชาร์จพุ่ง / วงเวทพ่นไฟ / ดีดนิ้ว / กลายร่าง / ร่างยักษ์ไฟ ----------
const _pw=new THREE.Vector3();
function pyHandBall(o){if(!o.fball){o.fball=new THREE.Group();const fb=makeFireBall({flow:[0,1,0]});fb.scale.setScalar(0.17);o.fball.add(fb);o.fball.userData.fb=fb;const gw=new THREE.Sprite(glowMat('#ff8a2a',0.7));gw.scale.setScalar(1.2);o.fball.add(gw);scene.add(o.fball);(o.g.userData.extra||(o.g.userData.extra=[])).push(o.fball);}return o.fball;}   // shader fireball held in the fire hand
function pyChargePos(o,p){return pyFire(o);}
function simOf(v){return {x:v.x*20+MW/2,y:v.z*20+MH/2,h:v.y};}
function makeColossus(){
  // ร่างยักษ์ไฟแบบซูซาโนโอะของซาสึเกะ: ใส่เกราะซามูไรทั้งตัว (อกเกราะ เกราะท้องเป็นชั้น กระโปรงเกราะ
  // บ่าซ้อนชั้น ปลอกแขน หมวกเกราะมีเขาแหลมยื่นหน้า ตาเรืองแสง) + คันธนูยักษ์และลูกศรไฟ
  // แต่ละชิ้น = เนื้อเกราะส้มโปร่ง + ขอบเรืองแสง (ชิ้นเดียวกันขยาย 6% ด้านใน)
  const g=new THREE.Group(),A=THREE.AdditiveBlending;
  const body=new THREE.MeshBasicMaterial({color:'#b8360a',transparent:true,opacity:0.55,depthWrite:false,side:THREE.DoubleSide});
  const dark=new THREE.MeshBasicMaterial({color:'#7a1e06',transparent:true,opacity:0.6,depthWrite:false,side:THREE.DoubleSide});
  // ขอบเกราะ = เปลวไฟ shader ลุกไหลขึ้นตามผิวเกราะ (แทนขอบเรืองแสงเรียบ)
  const rim=fireMat({mode:'ball',shell:1,flow:[0,1,0],scale:[1.3,1.3,1.3],speed:1.5,heat:-0.18,op:0.9,int:0.95,back:true});
  const part=(geo,x,y,z,rx,ry,rz,sx,sy,sz,m,par)=>{const P=par||g,o=new THREE.Group();o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.scale.set(sx||1,sy||1,sz||1);
    o.add(new THREE.Mesh(geo,m||body));const r=new THREE.Mesh(geo,rim);r.scale.setScalar(1.06);o.add(r);P.add(o);return o;};
  const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||8);
  // อกเกราะ (หกเหลี่ยม) + แผ่นอกหน้า
  part(cyl(1.55,1.05,2.2,6),0,4.2,0,0,Math.PI/6,0,1,1,0.75);
  part(box(1.9,1.3,0.25),0,4.5,0.95,-0.12,0,0,1,1,1,dark);
  // เกราะท้องเป็นชั้นๆ
  for(let i=0;i<3;i++)part(cyl(1.08-i*0.04,1.12-i*0.04,0.34,8),0,2.85-i*0.38,0,0,0,0,1,1,0.78,i%2?dark:body);
  // กระโปรงเกราะ (คุซาซูริ) 6 แผ่นบานออก
  for(let i=0;i<6;i++){const a=(i/6)*Math.PI*2+Math.PI/6;part(box(0.9,1.3,0.12),Math.sin(a)*1.05,1.35,Math.cos(a)*0.85,0.32*Math.cos(a),a,0.32*-Math.sin(a)*0,1,1,1,i%2?dark:body);}
  // บ่าเกราะซ้อน 3 ชั้น + แขน + ปลอกแขน + ถุงมือ
  for(const s of [-1,1]){
    for(let k=0;k<3;k++)part(box(1.5-k*0.15,0.16,1.3-k*0.1),s*(1.75+k*0.12),5.15-k*0.32,0,0,0,s*(0.5+k*0.08),1,1,1,k%2?dark:body);
    part(cyl(0.38,0.32,1.6,8),s*2.0,4.0,0.35,0.9,0,s*0.3);
    part(cyl(0.48,0.36,1.7,8),s*1.45,3.6,1.45,Math.PI/2,0,-s*0.3,1,1,1,dark);
    part(box(0.55,0.4,0.6),s*1.05,3.55,2.25);
  }
  // หมวกเกราะ: หัว + โดม + เขาแหลมยื่นหน้า (แบบซาสึเกะ) + ปีกข้าง + ที่กันคาง
  const head=new THREE.Group();head.position.set(0,6.05,0.1);g.add(head);
  part(new THREE.SphereGeometry(0.72,14,10),0,0,0,0,0,0,1,1.05,1.1,dark,head);
  part(new THREE.SphereGeometry(0.85,14,10,0,Math.PI*2,0,Math.PI/2),0,0.12,-0.05,0,0,0,1.05,1,1.15,body,head);
  part(new THREE.ConeGeometry(0.22,2.2,6),0,0.55,1.25,Math.PI/2.4,0,0,1,1,1,body,head);
  part(box(0.9,0.35,0.6),0,-0.6,0.45,0.25,0,0,1,1,1,body,head);
  for(const s of [-1,1]){
    part(box(0.12,0.8,0.9),s*0.92,-0.05,-0.1,0,0,s*0.35,1,1,1,body,head);
    part(new THREE.ConeGeometry(0.12,1.2,5),s*0.55,0.95,0.1,0.2,0,-s*0.6,1,1,1,body,head);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8),new THREE.MeshBasicMaterial({color:hdr('#fff2a0',4)}));eye.scale.set(1.6,0.7,0.6);eye.position.set(s*0.3,0.05,0.74);head.add(eye);
    const eg=new THREE.Sprite(glowMat('#ffd27a',1.6));eg.scale.setScalar(0.7);eg.position.set(s*0.3,0.05,0.82);head.add(eg);
  }
  // หน้าไม้ไฟ จับในมือทั้งสองข้าง: ราง (stock) ยาวตามแนวเล็ง + คันโค้งขวาง + สาย + ลูกดอกไฟบนราง
  const bow=new THREE.Group();bow.position.set(0,3.6,2.4);g.add(bow);
  const glowM=c=>new THREE.MeshBasicMaterial({color:hdr(c,1.2),transparent:true,opacity:0.85,blending:A,depthWrite:false});
  const stock=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.35,3.4),body);stock.position.z=0.6;bow.add(stock);
  const stR=new THREE.Mesh(new THREE.BoxGeometry(0.44,0.39,3.5),rim);stR.position.z=0.6;bow.add(stR);
  const prod=new THREE.Mesh(new THREE.TorusGeometry(2.1,0.13,6,30,Math.PI*0.75),glowM('#ffc04a'));prod.rotation.x=-Math.PI/2;prod.rotation.z=Math.PI*0.125+Math.PI/2;prod.position.z=0.9;bow.add(prod);
  const str=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,3.9,4),glowM('#ffe0a0'));str.rotation.z=Math.PI/2;str.position.z=-0.7;bow.add(str);
  const arrow=new THREE.Group();bow.add(arrow);
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,3.2,8),new THREE.MeshBasicMaterial({color:hdr('#ffc870',1.5)}));shaft.rotation.x=Math.PI/2;shaft.position.set(0,0.25,0.9);arrow.add(shaft);
  const tipM=new THREE.Mesh(new THREE.ConeGeometry(0.32,1.1,8),new THREE.MeshBasicMaterial({color:hdr('#ffe6a0',2)}));tipM.rotation.x=Math.PI/2;tipM.position.set(0,0.25,2.95);arrow.add(tipM);
  const ag=new THREE.Sprite(glowMat('#ff8a3a',1.2));ag.scale.setScalar(1.6);ag.position.set(0,0.25,2.95);arrow.add(ag);
  g.scale.setScalar(1.25);
  g.userData={head,bow,arrow,bolt:arrow,tipG:ag};
  return g;
}
function makeMagicCircle(){
  const g=new THREE.Group(),A=THREE.AdditiveBlending;
  const r1=new THREE.Mesh(new THREE.RingGeometry(0.62,0.72,48),new THREE.MeshBasicMaterial({color:hdr('#ffb347',2),transparent:true,blending:A,depthWrite:false,side:THREE.DoubleSide}));g.add(r1);
  const r2=new THREE.Mesh(new THREE.RingGeometry(0.38,0.43,6),new THREE.MeshBasicMaterial({color:hdr('#ffd27a',2),transparent:true,blending:A,depthWrite:false,side:THREE.DoubleSide}));g.add(r2);
  const rn=new THREE.Mesh(new THREE.CircleGeometry(0.7,48),new THREE.MeshBasicMaterial({map:runeTex,color:hdr('#ff8a3a',1.6),transparent:true,opacity:0.85,blending:A,depthWrite:false,side:THREE.DoubleSide}));g.add(rn);
  g.userData={r2,rn};return g;
}
// โล่ไฟ (คลิกขวาค้าง) — ผู้เล่น 2026-10-19 รอบ 2: "อยากได้โล่ไฟหุ้มรอบตัว" แบบไฟลุกเหมือนกำแพง Ring of Embers
// = เปลือกทรงไข่เปิดยอด (LatheGeometry: uv.y 0 ที่ฐาน → 1 ที่ปากบน — ปลายเปลวเลียพ้นหัว) 2 ชั้น ใช้ shader sheet เดียวกับกำแพงไฟ → เปลวเลียขึ้นรอบตัวจากพื้นถึงหัว ยอดเปลวเป็นลิ้นไฟ
// ไม่ใช่ไฟพ่นขึ้นตามแขน และไม่ใช่ลูกไฟโคจร (ผู้เล่นเคยไม่เอาทั้งสองแบบ)
const _fsGeo=(()=>{const P=[[0.95,0],[1.22,0.35],[1.38,0.9],[1.36,1.45],[1.2,1.95],[0.95,2.4],[0.7,2.9],[0.5,3.3]].map(([r,y])=>new THREE.Vector2(r,y));
  const g=new THREE.LatheGeometry(P,48);g.userData.keep=true;return g;})();
function fireShieldFX(o,p,on,dt,detail=true){
  // โล่ไฟจากไฟล์เอฟเฟกต์ (สตอรี่บอร์ด #13): bind.json "loop:fsh" เล่นวนตอนยกโล่ (ตามตัว) • keep:true = ซ้อนเปลือกไฟเดิม ไม่งั้นซ่อนของเดิม
  o.fshOn=on;const fn=on?fxLoopName('fsh'):null;
  if(fn){if(!o.fshFx||o.fshFxN!==fn){if(o.fshFx)fxStop(o.fshFx);o.fshFx=fxPlay(fn,{x:p.x,y:p.y,h:o.zs||0,follow:p.id,aim:false});o.fshFxN=fn;}}
  else if(o.fshFx){fxStop(o.fshFx);o.fshFx=null;o.fshFxN=null;}
  // Heat (user 2026-11-14): shield starts dimmer than before and burns brighter than before as Heat fills (k 0.55 → 1.45)
  if(o.fshFx){const hk=.55+.9*Math.min(1,(p.fh||0)/(PHEAT.per*PHEAT.max));o.fshFx.k=hk;if(o.fshFx.P)o.fshFx.P.k=hk;}
  {const hf=Math.min(1,(p.fh||0)/(PHEAT.per*PHEAT.max));o.fshK=.55+.9*hf;o.fshH=.42+.58*hf;}   // low heat = smaller, dimmer fire shell
  if(fn&&!fxLoopKeep('fsh'))on=false;
  if(!on){if(o.fshR)o.fshR.visible=false;if(o.fshV)o.fshV.visible=false;return;}
  if(!o.fshR){const g=new THREE.Group();
    const m1=fireMat({mode:'sheet',scale:[14,2.8,1],speed:1.8,int:0.82,heat:-0.08,op:0.85}),m2=fireMat({mode:'sheet',scale:[19,2.5,1],speed:2.3,int:0.8,heat:-0.18,op:0.7});
    const outer=new THREE.Mesh(_fsGeo,m1),inner=new THREE.Mesh(_fsGeo,m2);inner.scale.set(0.9,0.95,0.9);outer.renderOrder=inner.renderOrder=3;
    g.add(inner,outer);g.userData={outer,inner,m1,m2,age:0};o.g.add(g);o.fshR=g;}
  const g=o.fshR,u=g.userData;if(!g.visible)u.age=0;g.visible=true;u.age+=dt;
  // ไฟ 3 มิติจริง (volumetric) เป็นเปลือกไฟหนาหุ้มรอบตัว ลุกจากเท้าเลียขึ้นพ้นหัว (อยู่ในชั้นเอฟเฟกต์ ตามตัวผู้เล่น) — เปลือก shader เดิมซ่อน
  u.outer.visible=u.inner.visible=false;
  if(detail){
    const h=hazeOf(o,'fshV',()=>fireVol([{c:[0,0,0],ax:[1,0],hx:1.55,h:3.5,hz:1.55,md:1}],{int:1.0,spd:0.8}),true);h.position.set(o.g.position.x,o.g.position.y-0.15,o.g.position.z);
    h.userData.u.uH.value=Math.max(0.05,Math.min(1,u.age/0.2)*(o.fshH||1));if(h.userData.u.uInt)h.userData.u.uInt.value=o.fshK;
  }else if(o.fshV)o.fshV.visible=false;
  const up=Math.min(1,u.age/0.2),now=performance.now();g.scale.set(1,Math.max(0.05,up*(1+0.04*Math.sin(now/130))),1);
  u.outer.rotation.y+=dt*0.5;u.inner.rotation.y-=dt*0.8;u.m1.uniforms.uHeat.value=-0.08+(u.age<0.3?0.2*(1-u.age/0.3):0);
  if(detail&&Math.random()<0.5){const an=rnd(0,6.283);PARTS.push({x:p.x+Math.cos(an)*26,y:p.y+Math.sin(an)*26,h:(o.zs||0)+rnd(1.6,2.6),vx:Math.cos(an)*rnd(5,20),vy:Math.sin(an)*rnd(5,20),vh:rnd(1.5,3),life:0.5,max:0.5,col:'#ffc04a',size:1.3,g:-0.6});}
}
// hide / show the wand (group, tip, file-model wand_* meshes on hand_R) for Flame Fist form
function pyFistWand(o,on){o.pfWH=!on;if(o.wandG)o.wandG.visible=on;if(o.tip)o.tip.visible=on;
  const h=o.fileModel&&(o.pfHR!==undefined?o.pfHR:(o.pfHR=o.fileModel.getObjectByName('hand_R')||null));if(h)for(const c of h.children)if(/^wand_/.test(c.name))c.visible=on;}
// Flame Fist punch marker (own player only, user 2026-12-09 "ไม่รู้ต้องต่อยตรงไหน"): a flat fire fan on the floor = punch reach + arc,
//  brighter when a foe is inside; a ring under the foe the next punch will hit. On punch 3 (user 2026-12-10: only then, not after punch 2)
//  the fan becomes the ground punch circle, drawn where it will land (after its step forward), until it lands
const PFAIM={P:[],E:[],v:null,g:null,n:0,tn:0};
function pyFistAimStep(s){PFAIM.n=s==='pf_up'?1:s==='pf_down'?2:3;PFAIM.tn=performance.now();}   // own combo step, from the sk pose event (js/26)
function pyFistAimMake(){const g=new THREE.Group(),V=FISTF.v,R=(V.reach+PR)/20,m=(op,c)=>new THREE.MeshBasicMaterial({color:c||'#ff3c0a',transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});   // normal blend: additive vanished on snow
  const fan=new THREE.Group(),fill=new THREE.Mesh(new THREE.RingGeometry(0.35,R,28,1,-V.arc,2*V.arc),m(0.16)),edge=new THREE.Mesh(new THREE.RingGeometry(R-0.13,R,28,1,-V.arc,2*V.arc),m(0.7));
  for(const x of [fill,edge]){x.rotation.x=-Math.PI/2;x.renderOrder=4;fan.add(x);}
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.42,0.56,32),m(0.85));ring.rotation.x=-Math.PI/2;ring.renderOrder=4;
  const chev=new THREE.Mesh(new THREE.ConeGeometry(0.22,0.42,4),m(0.95,'#ffb020'));chev.rotation.x=Math.PI;chev.renderOrder=4;
  const R2=V.slamR/20,slam=new THREE.Group(),sFill=new THREE.Mesh(new THREE.CircleGeometry(R2,40),m(0.16)),sEdge=new THREE.Mesh(new THREE.RingGeometry(R2-0.13,R2,40),m(0.7));
  for(const x of [sFill,sEdge]){x.rotation.x=-Math.PI/2;x.renderOrder=4;slam.add(x);}
  g.add(fan,ring,chev,slam);g.userData={fan,fill,edge,ring,chev,slam,sFill,sEdge};scene.add(g);return g;}
function pyFistAim(p,pz,now){const g=PFAIM.g||(PFAIM.g=pyFistAimMake()),U=g.userData,V=FISTF.v,a=p.a||0,z=p.z||0;g.visible=true;PFAIM.t=performance.now();
  U.fan.position.set(tx(p.x),pz+0.06,tz(p.y));U.fan.rotation.y=-a;
  let best=null,bd=1e9,bh=0;const team=PFAIM.v&&teamOn(PFAIM.v);
  const look=(x,y,h,r)=>{if(Math.abs(h-z)>2.2)return;const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
    if(d>V.reach+r||(d>r&&Math.abs(angDiff(Math.atan2(dy,dx),a))>V.arc))return;if(d<bd){bd=d;best={x,y};bh=h;}};
  for(const q of PFAIM.P)if(q.id!==p.id&&q.al&&!q.gh&&!q.dn&&!(team&&q.tm===p.tm))look(q.x,q.y,q.z||0,PR);
  for(const e of PFAIM.E){if(e.dead||(e.tm!=null&&e.tm===p.tm))continue;const o=EM3.get(e.id);look(e.x,e.y,o?(o.hs||0):0,e.r||PR);}
  const pulse=0.5+0.5*Math.sin(now/90),el=performance.now()-PFAIM.tn,spin=PFAIM.n===3&&el<V.slamWind*1000+80,three=spin;U.fan.visible=!three;U.slam.visible=three;   // only on punch 3: from the spin until it lands (user 2026-12-10)
  if(three){const left=spin?V.slamStep*Math.max(0,1-el/(V.slamWind*900)):V.slamStep,st=best?Math.max(0,Math.min(left,bd-V.slamOn)):left,f=st+V.slamOff,cx=p.x+Math.cos(a)*f,cy=p.y+Math.sin(a)*f;   // the step stops at a foe in front (js/06)
    U.slam.position.set(tx(cx),pz+0.06,tz(cy));let inn=false;const R=V.slamR;
    for(const q of PFAIM.P)if(!inn&&q.id!==p.id&&q.al&&!q.gh&&!q.dn&&!(team&&q.tm===p.tm)&&Math.abs((q.z||0)-z)<2.2&&Math.hypot(q.x-cx,q.y-cy)<R+PR)inn=true;
    for(const e of PFAIM.E)if(!inn&&!e.dead&&!(e.tm!=null&&e.tm===p.tm)&&Math.hypot(e.x-cx,e.y-cy)<R+(e.r||PR))inn=true;
    U.sFill.material.opacity=inn?0.3+0.1*pulse:0.16;U.sEdge.material.opacity=inn?1:0.7;U.ring.visible=U.chev.visible=false;return;}
  U.fill.material.opacity=best?0.3+0.1*pulse:0.16;U.edge.material.opacity=best?1:0.7;
  U.ring.visible=U.chev.visible=!!best;
  if(best){U.ring.position.set(tx(best.x),bh+0.07,tz(best.y));U.ring.scale.setScalar(1+0.12*pulse);U.chev.position.set(tx(best.x),bh+2.35+0.08*pulse,tz(best.y));}}
function pyFistAimHide(){if(PFAIM.g)PFAIM.g.visible=false;}
const KINDLE_AIM={yaw:-1.38,lx:-1.32,lz:1.2,rx:.6,rz:-.55,l0:-.62,l1:.22,kr:.95,kl:.45,head:-1.1,zR:-.5,zL:.22,el:.04,er:.85,lean:-.16,bob:.06};   // user 2026-12-02: more side-on, fire hand reaching far, bent knees/elbow, gentle float sway (tune: WD.KINDLE_AIM)   // Kindle hover aim with the fire hand (tune: WD.KINDLE_AIM)
function pyroFX(o,p,pz,now,dt){
  const a=p.a||0,ca=Math.cos(a),sa=Math.sin(a);
  o.pyroOn=getKit(p.id).path===0;
  o.pyHand=o.pyroOn&&typeof stanceOf==='function'&&stanceOf(o)?.fx==='fireArm';
  if(o.pyroOn&&!FSEQ.fire_column){fireSeqLoad('fire_column');fireSeqLoad('df_impact');fireSeqLoad('df_dive');}
  dragonfallFX(o,p,pz,now,dt);
  // ชาร์จลูกไฟ (กดค้าง): อนุภาคไฟถูกดูดเข้ามารวมเป็นลูกไฟที่ปลายไม้ / Kindle พร้อม: ไฟลุกที่ปลายไม้
  // ชาร์จเต็ม: แฟลชครั้งเดียว + วงไฟ บอกว่าเต็มแล้ว
  const cgFull=(p.cg||0)>=1,dcFull=(p.dc||0)>=1;
  if(cgFull&&!o.cgFull){pyChargePos(o,p);const s=simOf(_pw);burst(s.x,s.y,'#ffd27a',26,220,0.35,2.4,{h:s.h,g:0});FX.flashLight(s.x,s.y,s.h,'#ffb347',1.6,6,0.2);if(p.id===NET.myId)snd('buff');
    o.cgBurst=0.25;ring(p.x,p.y,'#ff8a2a',45,0.3,pz+0.1);for(let i=0;i<12;i++){const an=i/12*6.283;flame(p.x+Math.cos(an)*14,p.y+Math.sin(an)*14,pz+0.05,{vx:Math.cos(an)*70,vy:Math.sin(an)*70,vh:rnd(5,8),life:0.32,size:rnd(7,10),g:-2,drag:3});}}
  if(dcFull&&!o.dcFull){ring(p.x,p.y,'#ffb347',70,0.4,pz+0.15);burst(p.x,p.y,'#ff7a2a',40,260,0.45,3,{h:pz+0.3,vh:[2,6],g:-1});FX.flashLight(p.x,p.y,pz+0.8,'#ff8a3a',5,12,0.3);if(p.id===NET.myId)snd('buff');}
  o.cgFull=cgFull;o.dcFull=dcFull;
  // ลูกไฟชาร์จแบบ B (ผู้ใช้เลือก 2026-10-22): เส้นแสงดูดเข้า + วงหด (ซ้อนอนุภาคเดิม) • เต็ม = แฟลช/วงช็อกขาว
  if(0&&p.cg>0&&o.pyroOn){if(!o.cgFx)o.cgFx=fxPlay('fire/fireball_charge',{x:p.x,y:p.y,h:pz,aim:false});   // ไม่ follow: วางที่ปลายไม้เองทุกเฟรม (follow = ไปจับปลายไม้ท่ายืน → แสงที่สะโพก)if(cgFull&&!o.cgFx2)o.cgFx2=fxPlay('fire/fireball_full',{x:p.x,y:p.y,h:pz,follow:p.id})||1;
    // ลูกไฟที่ปลายไม้ (ผู้ใช้ 2026-11-11): ระหว่างชาร์จเล็กจาง • เต็ม = ใหญ่ ทึบ นีออนสว่าง
    pyChargePos(o,p);const s=simOf(_pw),k=cgFull?'cgRd':'cgHd';if(cgFull&&o.cgHd){fxStop(o.cgHd);o.cgHd=null;}
    if(!o[k]){o[k]=fxPlay(cgFull?'fire/fireball_ready':'fire/fireball_hold',{x:s.x,y:s.y,h:Math.max(0,s.h-GY(s.x,s.y)),aim:false,s:cgFull?0.55:0.7});if(o[k]&&o[k]!==1)o[k].k=0.7;}   // เล็ก/จางลง (ผู้ใช้ 2026-11-15: เต็มแล้วบังจอ)
    const I=o[k];if(I&&I!==1){I.x=s.x;I.y=s.y;I.h=Math.max(0,s.h-GY(s.x,s.y));}
    {const C=o.cgFx;if(C&&C!==1){const hh=Math.max(0,s.h-GY(s.x,s.y));C.x=s.x;C.y=s.y;C.h=hh;C.fz=hh;C.wand=[s.x,s.y,hh];}}}
  else{if(o.cgFx){fxStop(o.cgFx);o.cgFx=null;}o.cgFx2=null;for(const k of ['cgHd','cgRd'])if(o[k]){fxStop(o[k]);o[k]=null;}}
  // ชาร์จเต็ม: ไฟพุ่งจากใต้เท้าแค่แว้บเดียว ~0.4 วิ ตอนเพิ่งเต็ม แล้วหายไป (ผู้เล่น 2026-10-19: ของเดิมเยอะและนานเกิน) — หลังจากนั้นเหลือแค่ลูกไฟที่ปลายไม้บอกว่าเต็ม
  if(o.cgBurst>0){if(!cgFull)o.cgBurst=0;else{o.cgBurst-=dt;const f=Math.max(0,o.cgBurst/0.4);for(let i=0;i<Math.ceil(4*f);i++){const an=rnd(0,6.283),rr=rnd(6,22);flame(p.x+Math.cos(an)*rr,p.y+Math.sin(an)*rr,pz+0.05,{vh:rnd(5,8)*(0.5+0.5*f),life:rnd(0.22,0.32),size:rnd(6,9)*(0.6+0.4*f),g:-2.5});}}}
  if(dcFull){for(let i=0;i<4;i++){const an=now/120+i*Math.PI/2;PARTS.push({x:p.x+Math.cos(an)*30,y:p.y+Math.sin(an)*30,h:pz+0.15,vx:0,vy:0,vh:rnd(2.5,4.5),life:0.4,max:0.4,col:i%2?'#ffd27a':'#ff6a1a',size:3.5,g:-1});}}
  if((p.cg||0)>0||p.kd>0){
    // ชาร์จลูกไฟ: ง้างไม้ไว้ข้างไหล่ขวา ตัวบิดหันไหล่ขวาไปหลัง มือซ้ายยื่นไปหน้าเหมือนประคองไฟ • ยิ่งเต็มยิ่งสั่น (ปล่อย = พุ่งแทงแรง castPose ท่า 3)
    pyChargePos(o,p);const s=simOf(_pw),k=1,full=true,met=false;
    if(!met)for(let i=0;i<2+Math.floor(k*2);i++){const an=rnd(0,6.283),r=rnd(25,55),hv=rnd(-0.9,0.9);   // meteor: the studio file draws its own charge-in
      PARTS.push({x:s.x+Math.cos(an)*r,y:s.y+Math.sin(an)*r,h:s.h+hv,vx:-Math.cos(an)*r/0.28,vy:-Math.sin(an)*r/0.28,vh:-hv/0.28,life:0.28,max:0.28,col:i%2?'#ffd27a':'#fff0b0',size:rnd(1.2,2),g:0,drag:0});}
    // เปลวส้มแดงวนรอบแกน
    if(!met)for(let i=0;i<3;i++){const an=now/70+i*2.094,rr=10+8*(1-k);flame(s.x+Math.cos(an)*rr,s.y+Math.sin(an)*rr,s.h-0.15+Math.sin(an*1.7)*0.15,{vx:-Math.sin(an)*rr*8,vy:Math.cos(an)*rr*8,vh:0.6,life:0.16,size:3+k*3,g:0,col:'#ffd0b0'});}
    pyHandBall(o);
    o.fball.userData.fb.userData.mats.forEach(m=>m.uniforms.uHeat.value=-0.08+0.2*k+(full?0.08*Math.sin(now/60):0));o.fball.userData.fb.userData.shell.rotation.y+=dt*3;
    {o.fball.visible=true;o.fball.position.copy(_pw);o.fball.scale.setScalar(met?(full?3.6*(1+0.06*Math.sin(now/70)):(0.5+k*2.9)*(1+0.05*Math.sin(now/40))):full?1.55*(1+0.22*Math.sin(now/70)):(0.25+k*0.9)*(1+0.1*Math.sin(now/40)));}
    if(full&&!met){
      // เต็มแล้ว: ไฟลุกพุ่งขึ้นจากมือ + วงไฟเต้นที่เท้า
      for(let i=0;i<2;i++)flame(s.x+rnd(-5,5),s.y+rnd(-5,5),s.h-0.1,{vh:rnd(2,3.5),life:0.3,size:rnd(4,6),g:-2});
    }
    if(full&&!met)for(let i=0;i<3;i++){const an=now/90+i*2.094;PARTS.push({x:s.x+Math.cos(an)*14,y:s.y+Math.sin(an)*14,h:s.h+Math.sin(an*1.3)*0.5,vx:0,vy:0,vh:rnd(0.5,1.5),life:0.3,max:0.3,col:i?'#ffd27a':'#fff4c8',size:2.8,g:-1});}
    LREQ.push({abs:1,x:_pw.x,y:_pw.y,z:_pw.z,col:'#ff8a3a',int:met?0.5+k*1.2:0.8+k*2,dist:8});
  }else{if(o.fball)o.fball.visible=false;}
  if(o.slW>0&&o.pyroOn){o.slW-=dt;const e=_cs(Math.min(1,(0.4-Math.max(0,o.slW))/0.28));   // Searing Lance wind-up: burning LEFT hand cocked high and back, wand hand points ahead, shoulders turned
    o.armL.rotation.x=lerp(o.armL.rotation.x,-2.7,e);o.armL.rotation.z=lerp(o.armL.rotation.z,0.25,e);o.armR.rotation.x=lerp(o.armR.rotation.x,-1.35,e);o.armR.rotation.z=lerp(o.armR.rotation.z,-0.15,e);
    o.b.rotation.y+=0.5*e;o.b.rotation.x-=0.08*e;o.armL.updateMatrixWorld(true);
    pyFire(o);const s=simOf(_pw);if(!o.slSp){o.slSp=makeFireSpear(2.1);scene.add(o.slSp);(o.g.userData.extra||(o.g.userData.extra=[])).push(o.slSp);}   // the fire spear forms in the burning hand, point forward
    const G0=o.g.position;o.slSp.visible=true;o.slSp.position.set(G0.x+sa*0.32-ca*0.15,G0.y+1.95,G0.z-ca*0.32-sa*0.15);o.slSp.rotation.set(0,0,0);o.slSp.lookAt(o.slSp.position.x+ca,o.slSp.position.y+0.1,o.slSp.position.z+sa);   // held like a javelin above the left shouldero.slSp.scale.set(0.6+0.4*e,0.6+0.4*e,0.15+0.85*e);
    for(let i=0;i<2;i++){const an=rnd(0,6.283),r=rnd(25,50),hv=rnd(-0.8,0.8);PARTS.push({x:s.x+Math.cos(an)*r,y:s.y+Math.sin(an)*r,h:s.h+hv,vx:-Math.cos(an)*r/0.25,vy:-Math.sin(an)*r/0.25,vh:-hv/0.25,life:0.25,max:0.25,col:i%2?'#ffd27a':'#ff8a2a',size:rnd(1.4,2.2),g:0,drag:0});}
    flame(s.x+rnd(-4,4),s.y+rnd(-4,4),s.h,{vh:rnd(1,2.5),life:0.2,size:4+4*e,g:-1});LREQ.push({abs:1,x:_pw.x,y:_pw.y,z:_pw.z,col:'#ff8a3a',int:0.8+2*e,dist:7});}
  else if(o.slThr>0&&o.pyroOn){o.slThr-=dt;if(o.slSp)o.slSp.visible=false;const f=1-Math.max(0,o.slThr)/0.3,a=_cs(Math.min(1,f*3)),b=1-_cs(Math.max(0,(f-0.5)/0.5));   // throw: left arm whips over to the front, body unwinds and leans in, then eases back
    o.armL.rotation.x=lerp(o.armL.rotation.x,lerp(-2.7,-1.0,a),b);o.armL.rotation.z=lerp(o.armL.rotation.z,0.15,b);o.armR.rotation.x=lerp(o.armR.rotation.x,lerp(-1.35,-0.4,a),b);
    o.b.rotation.y+=lerp(0.5,-0.35,a)*b;o.b.rotation.x+=0.18*a*b;o.armL.updateMatrixWorld(true);}
  else if(o.slSp&&o.slSp.visible)o.slSp.visible=false;   // wind-up cancelled
  // พุ่ง: ตัวเอนไปข้างหน้า หางไฟหนา เศษถ่าน/ประกายแตกออกสองข้าง • จบด้วยไฟปะทุเล็ก ๆ ที่จุดลง
  // หางไฟหนา (กรวย shader) ตามหลังตอนพุ่ง + ระเบิดดันข้างหลังตอนออกตัว
  const cds=p.ds&&!p.d2;   // class dash only: the shared Dash (snapshot d2) has no fire (user 2026-12-07)
  if(cds&&o.pyroOn){if(!o.dTail){o.dTail=makeFireTail({speed:4.5,heat:-0.08,int:0.95});o.g.add(o.dTail);}o.dTail.visible=true;o.dTail.position.set(0,1.05,-0.15);o.dTail.scale.set(0.62+0.06*Math.sin(now/40),0.62,3.4+0.4*Math.sin(now/55));
    if(!o.wasDs)fireBlast(p.x-ca*22,p.y-sa*22,pz+0.9,1.5,0.4);}
  else if(o.dTail)o.dTail.visible=false;
  if(cds&&o.pyroOn){   // ท่าตัวตอนพุ่ง = dashPose (js/72)
    for(let i=0;i<4;i++)flame(p.x-ca*rnd(10,40)+rnd(-8,8),p.y-sa*rnd(10,40)+rnd(-8,8),pz+rnd(0.3,1.6),{vx:-ca*rnd(100,200),vy:-sa*rnd(100,200),vh:rnd(0.5,2),life:rnd(0.25,0.4),size:rnd(9,13),drag:4});
    for(const sd of [-1,1])for(let i=0;i<2;i++)PARTS.push({x:p.x+rnd(-6,6),y:p.y+rnd(-6,6),h:pz+rnd(0.3,1.5),vx:-sa*sd*rnd(180,320)-ca*80,vy:ca*sd*rnd(180,320)-sa*80,vh:rnd(0,3),life:rnd(0.25,0.45),max:0.45,col:i?'#ffd27a':'#ff7a2a',size:rnd(1.4,2.2),g:6,drag:2});
    LREQ.push({x:tx(p.x),y:pz+1,z:tz(p.y),col:'#ff7a2a',int:3,dist:10});}
  if(o.pyroOn&&o.wasDs&&!cds){ring(p.x,p.y,'#ffb347',50,0.3,pz+0.1);for(let i=0;i<12;i++){const an=i/12*6.283;flame(p.x+Math.cos(an)*12,p.y+Math.sin(an)*12,pz+0.05,{vx:Math.cos(an)*160,vy:Math.sin(an)*160,vh:rnd(2,4),life:0.3,size:rnd(6,9),drag:5});}}
  o.wasDs=!!cds;
  // ชาร์จพุ่ง: ย่อตัวทำท่าพร้อมวิ่ง ไฟสะสมที่เท้า
  if(p.dc>0){
    const k=Math.min(1,p.dc);
    o.b.rotation.x=0.3+0.55*k;o.b.position.y=-0.12-0.38*k;
    o.legs[0].rotation.x=-0.5-0.8*k;o.legs[1].rotation.x=0.4+0.7*k;
    o.armL.rotation.x=0.3+0.5*k;o.armL.rotation.z=0.3;o.armR.rotation.x=0.4+0.6*k;o.armR.rotation.z=-0.3;
    for(let i=0;i<1+Math.floor(k*4);i++){const r=rnd(8,18+k*20),an=rnd(0,6.283);PARTS.push({x:p.x-ca*14+Math.cos(an)*r,y:p.y-sa*14+Math.sin(an)*r,h:pz+0.1,vx:0,vy:0,vh:rnd(0.6,1.8+k*2),life:0.45,max:0.45,col:Math.random()<0.5?'#ff7a2a':'#ffc04a',size:2+k*2,g:-1});}
    if(Math.random()<0.3)LREQ.push({x:tx(p.x),y:pz+0.4,z:tz(p.y),col:'#ff7a2a',int:1+k*2,dist:8});
  }
  // Dragon's Breath: วงเวทกลมเล็กด้านหน้า แล้วพ่นไฟ
  if(p.bm){
    if(!o.mcirc){o.mcirc=makeMagicCircle();o.g.add(o.mcirc);}
    o.mcirc.visible=true;o.mcirc.position.set(0,1.35,0.95);
    o.mcAge=(o.mcAge||0)+dt;const grow=Math.min(1,o.mcAge/0.4);o.mcirc.scale.setScalar(0.3+0.7*grow);
    o.mcirc.userData.rn.rotation.z=now/350;o.mcirc.userData.r2.rotation.z=-now/220;
    o.armR.rotation.x=-1.55;
    if(p.bm===2){
      o.mcirc.getWorldPosition(_pw);const s=simOf(_pw);
      // เปลวไฟจริง: ก้อนไฟหนาๆ พองขึ้นเรื่อยๆ ใกล้ปากวง = เหลืองขาว ไกลออกไป = ส้มแดง แล้วกลายเป็นควัน (ระยะ ~300 ตรงกับดาเมจ)
      for(let i=0;i<22;i++){const sp=rnd(560,700),da=rnd(-0.17,0.17),f=Math.random();
        PARTS.push({x:s.x+ca*sp*f*0.05,y:s.y+sa*sp*f*0.05,h:s.h+rnd(-0.1,0.1),vx:Math.cos(a+da)*sp,vy:Math.sin(a+da)*sp,vh:rnd(-0.2,1.2),life:rnd(0.5,0.6),max:0.6,col:i<2?'#fff4c8':i<6?'#ffc04a':i<13?'#ff7a22':'#e83a10',size:rnd(6,9)*(i<4?0.65:1),g:-2.4,drag:0.6,grow:i<4?1.4:2.8});}
      // ก้อนเปลวแบบทึบ (ไม่ใช่แสงบวก) ให้เห็นชัดแม้พื้นสว่าง เช่นหิมะ
      for(let i=0;i<13;i++){const sp=rnd(540,660),da=rnd(-0.16,0.16);PARTS.push({x:s.x+ca*16,y:s.y+sa*16,h:s.h+rnd(-0.08,0.08),vx:Math.cos(a+da)*sp,vy:Math.sin(a+da)*sp,vh:rnd(0.1,1),life:rnd(0.5,0.58),max:0.58,col:i<3?'#ffb347':i<6?'#ff7a1a':'#e8401a',size:rnd(6,9),g:-2.2,drag:0.6,grow:2.6,smoke:true});}
      // ประกายไฟกระเด็น
      for(let i=0;i<4;i++){const sp=rnd(500,800),da=rnd(-0.3,0.3);PARTS.push({x:s.x,y:s.y,h:s.h,vx:Math.cos(a+da)*sp,vy:Math.sin(a+da)*sp,vh:rnd(0,3),life:rnd(0.3,0.5),max:0.5,col:'#fff0b0',size:1.6,g:3,drag:1.5});}
      if(Math.random()<0.8)PARTS.push({x:s.x+ca*rnd(170,290),y:s.y+sa*rnd(170,290),h:s.h+rnd(0.2,0.9),vx:ca*70+rnd(-30,30),vy:sa*70+rnd(-30,30),vh:rnd(0.8,1.6),life:1.1,max:1.1,col:'#2a2220',size:9,g:-0.4,smoke:true,grow:1.3,drag:2});
      LREQ.push({x:tx(p.x+ca*130),y:pz+1.3,z:tz(p.y+sa*130),col:'#ff7a2a',int:4.5,dist:16});
    }
  }else if(o.mcirc){o.mcirc.visible=false;o.mcAge=0;}
  // Ignition Snap: ยกมือ เปลวไฟรวมที่นิ้ว
  if(p.sn){
    o.armR.rotation.x=-2.7;o.armR.rotation.z=-0.2;o.armR.updateMatrixWorld(true);
    pyTip(o);const s=simOf(_pw);
    for(let i=0;i<2;i++)flame(s.x+rnd(-4,4),s.y+rnd(-4,4),s.h-0.1,{vh:rnd(1,2.5),life:0.22,size:rnd(3,5),g:-1});
    // เปลวไฟจากศัตรูที่ติด Burning ไหลเป็นเส้นโค้งมารวมที่ปลายนิ้ว + สะเก็ดไฟรอบศัตรูบอกจำนวนชั้น
    const V=VIEW.cur,foes=V?[...(V.P||[]).filter(q=>q.id!==p.id&&q.al&&(q.br|0)>0&&(!(MODES[V.mode]&&MODES[V.mode].team)||q.tm!==p.tm)),...(V.E||[]).filter(e=>(e.br|0)>0)]:[];
    for(const t of foes){const th=(t.z||t.h||0)+1.3;if(Math.hypot(t.x-p.x,t.y-p.y)>500)continue;
      const mx=(t.x+s.x)/2-(s.y-t.y)*0.25,my=(t.y+s.y)/2+(s.x-t.x)*0.25,mh=Math.max(th,s.h)+1.2;
      for(let i=0;i<3;i++){const u=Math.random(),iu=1-u,bx=iu*iu*t.x+2*iu*u*mx+u*u*s.x,by=iu*iu*t.y+2*iu*u*my+u*u*s.y,bh=iu*iu*th+2*iu*u*mh+u*u*s.h;
        const dx=2*iu*(mx-t.x)+2*u*(s.x-mx),dy=2*iu*(my-t.y)+2*u*(s.y-my),dh=2*iu*(mh-th)+2*u*(s.h-mh);flame(bx,by,bh-0.15,{vx:dx*1.6,vy:dy*1.6,vh:dh*1.6,life:0.14,size:4,g:0,drag:0});}
      const n=t.br|0;for(let i=0;i<n;i++){const an=now/220+i/n*6.283;PARTS.push({x:t.x+Math.cos(an)*26,y:t.y+Math.sin(an)*26,h:th+0.4,vx:0,vy:0,vh:0,life:0.06,max:0.06,col:'#ffd27a',size:3.2,g:0});}}
    LREQ.push({abs:1,x:_pw.x,y:_pw.y,z:_pw.z,col:'#ffb347',int:2.5,dist:9});
  }
  // ลูกไฟวิญญาณ (จากโล่): อยู่ข้างตัวซ้าย/ขวา เยื้องหลังเล็กน้อย ชิดตัว • แกนสว่าง เปลวพุ่งขึ้นไหวเหมือนไฟจริง หางไฟและสะเก็ด
  {const n=p.ob|0;
    if(n>0&&!o.orbG){o.orbG=new THREE.Group();o.orbM=[];for(let i=0;i<6;i++){const s=new THREE.Group(),gw=new THREE.Sprite(glowMat('#ff8a2a',0.9));gw.material.userData.keep=true;gw.scale.setScalar(0.7);s.add(gw);
        const fb=makeFireBall({flow:[0,1,0]});fb.scale.setScalar(0.17);fb.userData.core.scale.setScalar(1.2);s.add(fb);s.userData.fb=fb;o.orbG.add(s);o.orbM.push(s);}o.g.add(o.orbG);}
    if(o.orbG){o.orbG.visible=n>0;if(n>0){
      o.orbM.forEach((s,i)=>{s.visible=i<n;if(i>=n)return;const sd=i%2?1:-1,row=i>>1;s.position.set(sd*(0.72+row*0.12),1.15+row*0.42+Math.sin(now/260+i)*0.06,-0.32-row*0.12);
        s.getWorldPosition(_pw);const q=simOf(_pw);
        flame(q.x+rnd(-2,2),q.y+rnd(-2,2),q.h-0.18,{vh:rnd(1.5,3),life:rnd(0.18,0.3),size:rnd(4.5,6),g:-1.5});
        if(Math.random()<0.5)PARTS.push({x:q.x+rnd(-4,4),y:q.y+rnd(-4,4),h:q.h,vx:rnd(-20,20),vy:rnd(-20,20),vh:rnd(0.5,2),life:0.3,max:0.3,col:Math.random()<0.5?'#ffd27a':'#ff7a2a',size:1.4,g:-1});});}}
  }
  // Kindle ลอยเล็ง: ขาหน้าพับยกเข่าขึ้น (ชายผ้าหน้าเปิดตาม) ขาหลังเหยียดลง ยื่นไม้ไปข้างหน้า มือซ้ายประคอง (แบบ Freja) — ค่อยๆ เข้า/ออกท่า
  {const on=p.hv&&p.kd>0&&!((p.pff|0)>0);o.kAimK=(o.kAimK||0)+((on?1:0)-(o.kAimK||0))*Math.min(1,dt*12);const k=o.kAimK;
    if(o.cloak)o.cloak.kick=k>0.01?k:0;
    if(k>0.01){const K=KINDLE_AIM,fh=o.pyHand;   // fire-hand aim: legs hang loose (front knee a little up, back leg trailing) - the folded kick leg looked broken side-on (user 2026-11-25)
      const sw=Math.sin(now/420),sw2=Math.sin(now/330+1.3);   // slow float sway so the hover never looks frozen
      o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,fh?K.l0+K.bob*sw:-1.45,k);o.legs[0].scale.y=lerp(1,fh?1:0.6,k);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,fh?K.l1-K.bob*sw2:0.12,k);o.legs[1].scale.y=lerp(1,fh?1:1.08,k);o.b.rotation.x=lerp(o.b.rotation.x,fh?K.lean+.03*sw:-0.12,k);
      o.kdP=fh?{k,kr:K.kr+.12*sw,kl:K.kl-.1*sw2,el:K.el,er:K.er+.08*sw2,a:p.ang||0,pt:clamp((p.kp||0)/100,-0.7,0.9),head:K.head}:null;   // knees, elbows, arm-to-cursor + head + fireball: after the rig sync (js/35 kindleAimLate)
      if(fh){o.legs[0].rotation.z=lerp(o.legs[0].rotation.z,K.zR+.03*sw,k);o.legs[1].rotation.z=lerp(o.legs[1].rotation.z,K.zL-.03*sw2,k);}   // uneven spread, a little out to the sides
      if(o.pyHand){const K=KINDLE_AIM;o.b.rotation.y=lerp(o.b.rotation.y,K.yaw,k);o.armL.rotation.x=lerp(o.armL.rotation.x,K.lx+.03*sw2,k);o.armL.rotation.z=lerp(o.armL.rotation.z,K.lz,k);
        o.armR.rotation.x=lerp(o.armR.rotation.x,K.rx,k);o.armR.rotation.z=lerp(o.armR.rotation.z,K.rz,k);}   // user 2026-11-24: side-on while floating, burning left hand aims, wand arm back
      else{o.armR.rotation.x=lerp(o.armR.rotation.x,-1.55,k);o.armR.rotation.z=lerp(o.armR.rotation.z,-0.06,k);o.armL.rotation.x=lerp(o.armL.rotation.x,-1.3,k);o.armL.rotation.z=lerp(o.armL.rotation.z,0.55,k);}}
    else{o.kdP=null;if(o.legs[0].scale.y!==1){o.legs[0].scale.y=o.legs[1].scale.y=1;}}}
  // Kindle ลอยกลางอากาศ: ไฟพ่นลงจากใต้เท้า
  if(p.hv){for(let i=0;i<4;i++)PARTS.push({x:p.x+rnd(-8,8),y:p.y+rnd(-8,8),h:pz+rnd(-0.1,0.2),vx:rnd(-20,20),vy:rnd(-20,20),vh:rnd(-5,-2.5),life:rnd(0.25,0.4),max:0.4,col:i?'#ff8a2a':'#ffe08a',size:rnd(2.4,3.6),g:2,drag:2,smoke:i===3});LREQ.push({x:tx(p.x),y:pz,z:tz(p.y),col:'#ff8a3a',int:2,dist:8});}
  // Blazeform: ออร่าไฟรอบตัว + ขอบวงบอกระยะ (~180)
  // Blazeform จากไฟล์เอฟเฟกต์ (สตอรี่บอร์ด #12): bind.json "loop:blaze" = fx ที่เล่นวนตลอดร่าง (4 วิ) (ตามตัว ไม่หมุนตามเล็ง) → แทนขอบวงจากโค้ดด้านล่าง
  const blzN=(p.fm|0)&131072?blzFxName():null;
  if(blzN){if(!o.blzFx||o.blzFxN!==blzN){if(o.blzFx)fxStop(o.blzFx);o.blzFx=fxPlay(blzN,{x:p.x,y:p.y,h:pz,follow:p.id,aim:false});o.blzFxN=blzN;}}
  else if(o.blzFx){fxStop(o.blzFx);o.blzFx=null;o.blzFxN=null;}
  blazeLinks(o,p,pz,now,dt);
  if(((p.fm|0)&131072)&&!blzN){
    // ขอบออร่า = "ออร่าความร้อน" (ผู้เล่น 2026-10-19 รอบ 2): ไฟลุกเตี้ย ๆ หรี่ ๆ แบบกำแพง Ring of Embers + ม่านอากาศร้อนบิดเบี้ยวเหนือขอบ + เส้นขอบส้มจาง → เห็นรัศมีโดยไม่ขาวจ้า
    if(!o.blzR){o.blzR=new THREE.Mesh(_iceEdge,new THREE.MeshBasicMaterial({color:hdr('#ff5a14',1.3),transparent:true,opacity:0.6,depthWrite:false}));o.blzR.scale.setScalar(130*S3);o.g.add(o.blzR);
      o.blzD=new THREE.Mesh(_iceDisc,new THREE.MeshBasicMaterial({color:'#ff4a10',transparent:true,opacity:0.08,depthWrite:false}));o.blzD.scale.setScalar(130*S3);o.g.add(o.blzD);
      o.blzW=makeFireWall(130*S3,0.42);o.blzW.userData.mats.forEach(m=>{m.uniforms.uInt.value=0.62;m.uniforms.uHeat.value-=0.16;});o.g.add(o.blzW);}
    o.blzR.visible=o.blzD.visible=o.blzW.visible=true;o.blzD.material.opacity=0.06;o.blzR.position.y=0.07;o.blzD.position.y=0.06;o.blzR.material.opacity=0.3+0.12*Math.sin(now/120);
    o.blzW.rotation.y=-o.g.rotation.y+now/900;o.blzW.scale.y=1+0.15*Math.sin(now/140);
    // ขอบออร่า = ไฟ 3 มิติจริง (volumetric) เป็นวงต่อเนื่องเตี้ย ๆ รอบตัว (28 ท่อนต่อกัน) — ห้ามเปลวเล็กเรียงแถว (ผู้เล่นไม่เอา)
    {const h=hazeOf(o,'blzV',()=>{const B=[],R=130*S3,N=28;for(let i=0;i<N;i++){const a=(i+0.5)/N*6.283;B.push({c:[Math.cos(a)*R,0,Math.sin(a)*R],ax:[-Math.sin(a),Math.cos(a)],hx:Math.PI*R/N+0.3,h:2.0,hz:0.5});}
      return fireVol(B,{int:1.15,bias:0.25,den:2.6});},true);h.position.set(o.g.position.x,o.g.position.y-0.05,o.g.position.z);o.blzW.visible=false;}
    {const h=hazeOf(o,'blzHzE',()=>new THREE.Mesh(_hzRing,hazeMat(1)));h.position.set(o.g.position.x,o.g.position.y,o.g.position.z);}
    for(let i=0;i<1;i++){const an=rnd(0,6.283);PARTS.push({x:p.x+Math.cos(an)*130,y:p.y+Math.sin(an)*130,h:pz+0.1,vx:0,vy:0,vh:rnd(1.5,3.5),life:rnd(0.35,0.6),max:0.6,col:i?'#ff7a2a':'#ffc04a',size:rnd(2.6,4),g:-1.5,drag:2});}
  }else if(o.blzR)o.blzR.visible=o.blzD.visible=o.blzW.visible=false;
  if((p.fm|0)&131072){
    const hp=[[o.armR,0,-0.66,0],[o.armL,0,-0.66,0],[o.legs[0],0,-0.8,0.05],[o.legs[1],0,-0.8,0.05]];
    // เปลวไฟ shader ลุกขึ้นที่มือ/เท้า (กรวยชี้ขึ้นเสมอ) — ไม่ห่อตัว
    if(!o.blzF){o.blzF=hp.map((_,i)=>{const t=makeFireTail({speed:3.8,heat:0.12});t.rotation.x=Math.PI/2;o.g.add(t);return t;});}
    hp.forEach(([P,lx,ly,lz],i)=>{const t=o.blzF[i];_ev.set(lx,ly+(i<2?0.08:0.12),lz);P.localToWorld(_ev);o.g.worldToLocal(_ev);t.position.copy(_ev);t.visible=true;const sz=i<2?0.16:0.26;t.scale.set(sz,sz,(i<2?0.72:1.05)*(1+0.15*Math.sin(now/70+i*2)));});
    // ไฟเด่นที่มือและเท้า + หางไฟบาง ๆ
    hp.forEach(([P,lx,ly,lz],hi)=>{_ev.set(lx,ly,lz);P.localToWorld(_ev);const q=simOf(_ev),ft=hi>=2;for(let k=0;k<(ft?0:1);k++)flame(q.x+rnd(-3,3),q.y+rnd(-3,3),q.h-0.12,{vx:-(o.svx||0)*0.3,vy:-(o.svz||0)*0.3,vh:rnd(1.2,2.4)*(ft?1.5:1),life:rnd(0.2,0.3)*(ft?1.25:1),size:rnd(4,5.5)*(ft?1.35:1),g:-1.5});
      if(Math.random()<0.3)PARTS.push({x:q.x,y:q.y,h:q.h,vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(0.5,2),life:0.35,max:0.35,col:'#ffd27a',size:1.3,g:-0.5});});
    // ไฟแรงที่เท้า: ขาอยู่ในเสื้อคลุม → จุดไฟรอบชายเสื้อที่พื้นแทน (เห็นชัดว่าเท้าลุกไฟ)
    if(Math.random()<0.3){const an=rnd(0,6.283),rr=rnd(7,12);flame(p.x+Math.cos(an)*rr,p.y+Math.sin(an)*rr,pz+0.05,{vx:Math.cos(an)*12-(o.svx||0)*0.3,vy:Math.sin(an)*12-(o.svz||0)*0.3,vh:rnd(2,3),life:rnd(0.22,0.3),size:rnd(5,7),g:-1.5,drag:2,col:'#ffb070'});}
    // ออร่าความร้อนรอบตัว: อากาศเหนือ/รอบตัวสั่นไหวบิดเบี้ยว (แผ่นหันหากล้อง)
    {const h=hazeOf(o,'blzHzB',()=>{const m=new THREE.Mesh(_hzPlane,hazeMat(0));m.scale.set(2.6,3.8,1);return m;});h.position.set(o.g.position.x,o.g.position.y+1.55,o.g.position.z);h.quaternion.copy(cam.quaternion);}
    // เปลวตามลำตัว (มากขึ้น รอบ Pyro 2026-10-19 แต่ยังไม่ห่อทั้งตัว): ไหล่ หลัง สีข้าง
    for(let i=0;i<1;i++){const sd=[1,-1,0][Math.random()*3|0];_ev.set(sd*rnd(0.18,0.3)+rnd(-0.06,0.06),rnd(0.8,1.75),i===2?rnd(-0.3,-0.15):rnd(-0.1,0.25));o.b.localToWorld(_ev);const q=simOf(_ev);flame(q.x,q.y,q.h-0.1,{vx:-(o.svx||0)*0.3,vy:-(o.svz||0)*0.3,vh:rnd(1.2,2.4),life:rnd(0.2,0.28),size:rnd(3.5,5),g:-1.2,col:'#ffb070'});}
    // วงแหวนไฟหลังศีรษะ (เอกลักษณ์ Blazeform): แกนวงร้อน + เปลวเลียออกรอบวง (หมุนช้า) + เปลวอนุภาคไหวรอบวง
    if(!o.blzH){const g=new THREE.Group();
      const core=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.06,10,56),fireMat({mode:'ball',flow:[0,1,0],scale:[3,3,3],speed:2.2,int:0.85,heat:0.12,rim:0}));
      const mk=(r0,r1,sx,sp,ht)=>{const geo=new THREE.CylinderGeometry(r1,r0,0.001,72,1,true);geo.rotateX(Math.PI/2);const m=new THREE.Mesh(geo,fireMat({mode:'sheet',scale:[sx,1.5,1],speed:sp,int:0.8,heat:ht-0.1}));return m;};
      const f1=mk(0.47,0.98,16,2.6,0.08),f2=mk(0.5,1.2,11,2.0,-0.12);f1.renderOrder=f2.renderOrder=3;g.add(f2,f1,core);g.userData={core,f1,f2};g.position.set(0,1.9,-0.42);o.b.add(g);o.blzH=g;}
    {const g=o.blzH,u=g.userData;g.visible=true;u.f1.rotation.z+=dt*0.9;u.f2.rotation.z-=dt*0.6;const pul=1+0.05*Math.sin(now/90);g.scale.setScalar(pul*(o.blzIn>0?Math.min(1,1.2-o.blzIn/0.6):1));
      for(let i=0;i<(Math.random()<0.5?1:0);i++){const an=rnd(0,6.283);_ev.set(Math.cos(an)*0.55,Math.sin(an)*0.55,0);g.localToWorld(_ev);const q=simOf(_ev);flame(q.x,q.y,q.h-0.1,{vh:rnd(1,2),life:0.22,size:rnd(3.5,5),g:-1});}
      if(Math.random()<0.4){const an=rnd(0,6.283);_ev.set(Math.cos(an)*0.6,Math.sin(an)*0.6,0);g.localToWorld(_ev);const q=simOf(_ev);PARTS.push({x:q.x,y:q.y,h:q.h,vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(1,2.5),life:0.4,max:0.4,col:'#ffd27a',size:1.4,g:-0.5});}}
    // ไฟไต่เป็นเกลียวขึ้นตามแขน และไล่จากเท้าขึ้นขา (ตอนเพิ่งแปลงร่าง)
    if(o.blzIn>0){o.blzIn-=dt;const t=1-o.blzIn/0.6;for(const [P,lx,ly,lz] of hp){for(let i=0;i<2;i++){const u=t*(0.8+0.2*i),an=u*12+i*3;_ev.set(lx+Math.cos(an)*0.12,ly*(1-u),lz+Math.sin(an)*0.12);P.localToWorld(_ev);const q=simOf(_ev);flame(q.x,q.y,q.h-0.1,{vh:1,life:0.25,size:5,g:-1});}}}
    // ทิ้งรอยถ่านไฟบนพื้นตอนวิ่ง
    const lp=o.blzLast||[p.x,p.y];if(Math.hypot(p.x-lp[0],p.y-lp[1])>14){for(let i=0;i<3;i++)PARTS.push({x:p.x+rnd(-8,8),y:p.y+rnd(-8,8),h:pz+0.04,vx:0,vy:0,vh:0,life:rnd(0.8,1.3),max:1.3,col:i?'#ff5a14':'#ffb347',size:rnd(1.4,2.2),g:0});o.blzLast=[p.x,p.y];}else if(!o.blzLast)o.blzLast=[p.x,p.y];
    if(Math.random()<0.5)LREQ.push({x:tx(p.x),y:pz+1.2,z:tz(p.y),col:'#ff7a2a',int:1.8,dist:9});
  }else{o.blzLast=null;if(o.blzF)o.blzF.forEach(t=>t.visible=false);if(o.blzH)o.blzH.visible=false;}
  if(o.pfZT>0)o.pfZT-=dt;   // Fire Whirl timer (efx pfzon/pfzoff)
  chakramHandView(o,dt,now);
  // Flame Fist form (snapshot pff: -1 summoning, >0 = tenths of a second left, js/06): glowing outline (blazeLinks) + both fists burning
  //  (flame cones up off the hands), embers off the body, a warm light that is easy to spot from far (user: "ร่างหมัดเรืองไฟเห็นชัด")
  if((p.pff|0)>0&&o.pyroOn){
    if(p.id===NET.myId)pyFistAim(p,pz,now);
    pyFistWand(o,false);   // fists only: the wand goes away in fist form (user 2026-12-09: punches looked like wand hits)
    if(!o.pfF){o.pfF=[0,1].map(()=>{const t=makeFireTail({speed:4.4,heat:0.16});t.rotation.x=Math.PI/2;o.g.add(t);return t;});}
    [o.armL,o.armR].forEach((P,i)=>{const t=o.pfF[i];_ev.set(0,-0.6,0);P.localToWorld(_ev);o.g.worldToLocal(_ev);t.position.copy(_ev);t.visible=true;t.scale.set(0.2,0.2,0.8*(1+0.18*Math.sin(now/65+i*2)));
      _ev.set(0,-0.66,0);P.localToWorld(_ev);const q=simOf(_ev);flame(q.x+rnd(-3,3),q.y+rnd(-3,3),q.h-0.1,{vx:-(o.svx||0)*0.3,vy:-(o.svz||0)*0.3,vh:rnd(1.5,2.8),life:rnd(0.2,0.3),size:rnd(5,7),g:-1.5});
      if(Math.random()<0.4)PARTS.push({x:q.x,y:q.y,h:q.h,vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(0.5,2),life:0.35,max:0.35,col:'#ffd27a',size:1.4,g:-0.5});});
    if(Math.random()<0.6){const sd=[1,-1,0][Math.random()*3|0];_ev.set(sd*rnd(0.15,0.28),rnd(0.8,1.7),rnd(-0.15,0.2));o.b.localToWorld(_ev);const q=simOf(_ev);
      flame(q.x,q.y,q.h-0.1,{vx:-(o.svx||0)*0.3,vy:-(o.svz||0)*0.3,vh:rnd(1.2,2.4),life:rnd(0.18,0.26),size:rnd(3.5,5),g:-1.2,col:'#ffb070'});}
    if(!o.pfGw){o.pfGw=new THREE.Sprite(glowMat('#ff6a1a',0.42));o.pfGw.material.userData.keep=true;o.pfGw.position.y=1.15;o.g.add(o.pfGw);}   // soft body glow (seen from far)
    o.pfGw.visible=true;{const k=1+0.06*Math.sin(now/110);o.pfGw.scale.set(2.1*k,3*k,1);}
    LREQ.push({x:tx(p.x),y:pz+1.3,z:tz(p.y),col:'#ff7a2a',int:2.6,dist:11});}
  else{if(o.pfF)o.pfF.forEach(t=>t.visible=false);if(o.pfGw)o.pfGw.visible=false;if(o.pfWH)pyFistWand(o,true);if(p.id===NET.myId)pyFistAimHide();}
  // Inferno Colossus
  // ร่างจากไฟล์เอฟเฟกต์ (สตอรี่บอร์ด #14 แบบ B): bind.json "loop:colossus" เล่นตามตัวตลอดร่าง → ซ่อนเกราะ+หน้าไม้จากโค้ด
  const coN=p.co?fxLoopName('colossus'):null;
  if(coN){if(!o.coFx||o.coFxN!==coN){if(o.coFx)fxStop(o.coFx);o.coFx=fxPlay(coN,{x:p.x,y:p.y,h:pz,follow:p.id});o.coFxN=coN;}
    if(o.coFx)o.coFx.P.tw=o.colShot?(now-o.colShot)/1000:9;   // แขนซ้ายเหวี่ยงปา + ลูกไฟในมือโตใหม่ (สูตรใน fire/colossus ใช้ tw)
    if(o.colo)o.colo.visible=false;LREQ.push({x:tx(p.x),y:pz+3,z:tz(p.y),col:'#ff6a2a',int:2.5,dist:20});}
  else if(o.coFx){fxStop(o.coFx);o.coFx=null;o.coFxN=null;}
  if(p.co&&!coN){
    if(!o.colo){o.colo=makeColossus();o.g.add(o.colo);}
    const c=o.colo,u=c.userData;c.visible=true;c.position.y=-2.4;
    // ตอนแปลงร่าง: เกราะก่อตัวขึ้น (ขยายจากเล็กพร้อมเสาไฟรวมเข้าหาตัว)
    if(!o.coIn&&!o.coOn){o.coIn=0.6;}o.coOn=1;
    if(o.coIn>0){o.coIn-=dt;const k=1-Math.max(0,o.coIn)/0.6;c.scale.setScalar(1.25*(0.35+0.65*k));
      for(let i=0;i<6;i++){const an=i/6*6.283+now/300,rr=lerp(160,40,k);for(let j=0;j<2;j++)flame(p.x+Math.cos(an)*rr,p.y+Math.sin(an)*rr,pz-2+rnd(0,5),{vx:-Math.cos(an)*200,vy:-Math.sin(an)*200,vh:rnd(3,6),life:0.3,size:rnd(12,16),drag:2});}}
    else c.scale.setScalar(1.25);
    // หัวเอียงเข้าหาไหล่แบบนักยิง + หน้าไม้ชี้ตามเป้า (ตัวเราใช้มุมก้มเงยของกล้อง)
    u.head.rotation.y=0.08*Math.sin(now/600);u.head.rotation.z=0.22;u.arrow.visible=p.co>1;
    u.bow.rotation.x=p.id===NET.myId?clamp(pitch*0.9-0.15,-0.6,0.9):0.25;
    // ไฟอัดรวมที่สายและหัวลูกก่อนยิง (สว่างขึ้นภายใน 1 วิ หลังยิงนัดก่อน)
    {const since=(now-(o.colShot||0))/1000,ch=Math.min(1,since/1);u.tipG.scale.setScalar(1+ch*1.6+0.2*Math.sin(now/50));
      if(p.co>1){u.tipG.getWorldPosition(_pw);const q=simOf(_pw);for(let i=0;i<1+Math.round(ch*3);i++){const an=rnd(0,6.283),r=rnd(20,45)*(1.2-ch*0.5);PARTS.push({x:q.x+Math.cos(an)*r,y:q.y+Math.sin(an)*r,h:q.h+rnd(-0.8,0.8),vx:-Math.cos(an)*r*4,vy:-Math.sin(an)*r*4,vh:0,life:0.22,max:0.22,col:i%2?'#ffd27a':'#ff7a2a',size:2.4,g:0,drag:0});}}}
    // ดวงตายักษ์ลุกไฟสว่าง + อนุภาค
    for(const sd of [-1,1]){_ev.set(sd*0.3,0.05,0.8);u.head.localToWorld(_ev);const q=simOf(_ev);flame(q.x,q.y,q.h-0.1,{vh:rnd(2,4),life:0.2,size:rnd(5,8),g:-2});PARTS.push({x:q.x,y:q.y,h:q.h,vx:rnd(-40,40),vy:rnd(-40,40),vh:rnd(1,3),life:0.3,max:0.3,col:'#fff2a0',size:1.6,g:-1});}
    // เปลวไฟท่วมทั้งร่าง: อนุภาคไฟลุกตามรูปร่าง (ลำตัว หัว ไหล่ แขน) แล้วลอยขึ้นเป็นเปลว — ไม่ใช้วงทึบ
    const fw=Math.cos(p.a||0),fs=Math.sin(p.a||0),rx=-fs,ry=fw,SC=1.25*20;
    const pts=[[0,1.6,-0.4,1.1],[0,3.2,-0.4,1.5],[0,4.4,-0.4,1.4],[0,5.7,-0.2,0.9],[-1.9,4.3,0.3,0.6],[1.9,4.3,0.3,0.6],[-1.4,3.7,1.4,0.5],[1.4,3.7,1.4,0.5],[0,0.6,-0.4,1.3]];
    for(let i=0;i<16;i++){const q=pts[i%pts.length],an=rnd(0,6.283),rr=Math.sqrt(Math.random())*q[3]*SC,ox=q[0]*SC,oz=q[2]*SC;
      const x=p.x+rx*ox+fw*oz+Math.cos(an)*rr,y=p.y+ry*ox+fs*oz+Math.sin(an)*rr,hh=pz-2.4*1.25+q[1]*1.25+rnd(-0.6,0.6);
      PARTS.push({x,y,h:hh,vx:rnd(-14,14),vy:rnd(-14,14),vh:rnd(2.5,5.5),life:rnd(0.45,0.8),max:0.8,col:i%6===0?'#ffe08a':i%3===0?'#ff9a3a':i%2?'#ff5a14':'#e8401a',size:rnd(7,12),g:-2.2,drag:2,grow:1.1,smoke:i%2===1});}
    // ลิ้นไฟสูงๆ ที่ขอบร่าง
    for(let i=0;i<4;i++){const an=rnd(0,6.283),rr=rnd(55,75);PARTS.push({x:p.x+Math.cos(an)*rr,y:p.y+Math.sin(an)*rr,h:pz+rnd(-2.5,3),vx:0,vy:0,vh:rnd(5,8),life:rnd(0.3,0.5),max:0.5,col:i%2?'#ff7a2a':'#ffb347',size:rnd(3,5),g:-2,drag:2,smoke:i%2===0});}
    // ลูกศรไฟ: ไฟลุกตามลูกศร
    if(p.co>1){const ax=p.x+fw*58,ay=p.y+fs*58;for(let i=0;i<3;i++){const t=Math.random();PARTS.push({x:ax+fw*t*90,y:ay+fs*t*90,h:pz+2.4+rnd(-0.15,0.15),vx:rnd(-10,10),vy:rnd(-10,10),vh:rnd(1,2.5),life:0.35,max:0.35,col:i?'#ffb347':'#fff0b0',size:rnd(3,5),g:-1});}}
    LREQ.push({x:tx(p.x),y:pz+2,z:tz(p.y),col:'#ff6a2a',int:3,dist:20});
  }else{if(o.colo)o.colo.visible=false;o.coOn=0;o.coIn=0;}
}

// Inferno Nova (ผู้ใช้ 2026-11-14): ระเบิดเป็นโดมพลังงาน (ไม่ใช่ไฟ) ออกจากปลายไม้ ขยายครอบรัศมีอัลติ แล้วจางหาย
const NOVAD=[],_novaGeo=new THREE.SphereGeometry(1,64,32);
function novaDome(x,y,h0,h1,R){
  const m=new THREE.ShaderMaterial({uniforms:{uA:{value:1},uT:{value:0},uC:{value:new THREE.Color('#ff5a10')},uC2:{value:new THREE.Color('#ffb04a')}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);vP=position;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform float uA,uT;uniform vec3 uC,uC2;varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){float f=pow(1.-abs(dot(vN,vV)),1.7);float bands=.75+.25*sin(vP.y*26.-uT*24.);float a=clamp((f*1.7+.08)*bands,0.,.95)*uA;vec3 c=mix(uC,uC2,clamp(f*f*1.2,0.,1.));gl_FragColor=vec4(c,a);}'});
  const mesh=new THREE.Mesh(_novaGeo,m);mesh.renderOrder=5;mesh.position.set(tx(x),h0,tz(y));mesh.scale.setScalar(.2);scene.add(mesh);NOVAD.push({m:mesh,R:R*S3,h0,h1,t:0,grow:.6,life:1.6});}
function updateNovaDomes(dt){for(let i=NOVAD.length-1;i>=0;i--){const d=NOVAD[i];d.t+=dt;const g=Math.min(1,d.t/d.grow),e=1-Math.pow(1-g,3),u=Math.min(1,d.t/d.life);
  d.m.scale.setScalar(Math.max(.2,d.R*e));d.m.position.y=d.h0+(d.h1-d.h0)*Math.min(1,g*1.6);const U=d.m.material.uniforms;U.uT.value=d.t;U.uA.value=u<.55?1:Math.max(0,1-(u-.55)/.45);
  if(u>=1){scene.remove(d.m);d.m.material.dispose();NOVAD.splice(i,1);}}}
// Mirror Legion ร่าย 1 วิ — เอฟเฟกต์น้ำแข็งตามท่าที่เลือก (SKANIM.mirrorlegion) • เรียกหลัง lateSkillPose (อ่านปลายอาวุธหลังใส่ท่า)
function frostMlCast(o,p,dt,now){
  o.mlcT-=dt;const u=Math.min(1,1-Math.max(0,o.mlcT)/(o.mlcT0||1)),u0=o.mlcU||0;o.mlcU=u;const N=o.mlcN,cross=a=>u0<a&&u>=a;
  o.tip.updateWorldMatrix(true,false);o.tip.getWorldPosition(_pw);const s=simOf(_pw),gz=o.zs||0;
  let dx=s.x-p.x,dy=s.y-p.y,dl=Math.hypot(dx,dy);if(dl<4){dx=Math.cos(o.g.rotation.y);dy=Math.sin(o.g.rotation.y);dl=1;}dx/=dl;dy/=dl;
  const C=['#ffffff','#bfeaff','#7fd4ff'],shard=(x,y,h,vx,vy,vh,life,size)=>PARTS.push({x,y,h,vx,vy,vh,life,max:life,col:C[(Math.random()*3)|0],size,g:2,sh:4,rot:rnd(0,6.283),vr:rnd(-8,8)});
  const glow=(x,y,h,sz,col)=>PARTS.push({x,y,h,vx:0,vy:0,vh:0,life:.07,max:.07,col,size:sz,g:0});
  if(N==='mlraise'){
    const fw=o.fw&&o.fw.g;let w=s,fx=dx,fy=dy;if(fw){fw.updateWorldMatrix(true,false);fw.getWorldPosition(_tv1);w=simOf(_tv1);const ex=w.x-p.x,ey=w.y-p.y,el=Math.hypot(ex,ey);if(el>8){fx=ex/el;fy=ey/el;}}
    if(u<.5){const k=Math.min(1,u/.46),c0=simOf(_pw);   // ชาร์จ: เศษแสงดูดเข้าตัวดาบเหนือหัว
      for(let i=0;i<2+Math.round(3*k);i++){const an=rnd(0,6.283),rr=rnd(40,80),hh=w.h+rnd(-1,2);PARTS.push({x:w.x+Math.cos(an)*rr,y:w.y+Math.sin(an)*rr,h:hh,vx:-Math.cos(an)*rr*4,vy:-Math.sin(an)*rr*4,vh:(w.h+1-hh)*4,life:.25,max:.25,col:C[i%3],size:rnd(1.8,3),g:0,drag:0});}
      glow(w.x,w.y,w.h+1.2,3+6*k,'#5fc8ff');LREQ.push({abs:1,x:_tv1.x,y:_tv1.y+1.2,z:_tv1.z,col:'#9fe0ff',int:.3+.7*k,dist:5});}
    else if(u<.97){const k=(u-.5)/.47,R=34+10*k,rx=-fy,ry=fx;   // หมุน: วงประกายรอบดาบที่หมุนอยู่หน้าตัว
      for(let i=0;i<3+Math.round(4*k);i++){const a=rnd(0,6.283);PARTS.push({x:w.x+rx*Math.cos(a)*R,y:w.y+ry*Math.cos(a)*R,h:w.h+Math.sin(a)*R/20,vx:rx*-Math.sin(a)*R*6,vy:ry*-Math.sin(a)*R*6,vh:Math.cos(a)*R*6/20,life:.18,max:.18,col:C[i%3],size:rnd(1.6,2.8),g:0,drag:0});}
      glow(w.x,w.y,w.h,4+8*k,'#3fa8e0');LREQ.push({abs:1,x:_tv1.x,y:_tv1.y,z:_tv1.z,col:'#9fe0ff',int:.4+.8*k,dist:6});}
    if(cross(.97)){FX.flashSprite(w.x,w.y,w.h,'#bfeaff',.25,2.2,.14,1.3);const rx=-fy,ry=fx;   // แยกเป็น 3: แฟลช + เศษน้ำแข็ง + แสงพุ่งไปซ้าย/ขวา
      for(let i=0;i<18;i++){const an=rnd(0,6.283),sp=rnd(80,220);shard(w.x,w.y,w.h,Math.cos(an)*sp,Math.sin(an)*sp,rnd(-1,3),rnd(.35,.6),rnd(2.5,4));}
      for(const sg of [-1,1])for(let i=0;i<10;i++)PARTS.push({x:w.x,y:w.y,h:w.h,vx:rx*sg*rnd(260,380),vy:ry*sg*rnd(260,380),vh:rnd(-.5,.5),life:.22,max:.22,col:i%2?'#ffffff':'#9fe0ff',size:rnd(2,3),g:0,drag:3});
      snd('nova',{x:p.x,y:p.y,vol:.5});}}
}
// Inferno Nova charge — เรียกจาก js/35-sync.js หลัง lateSkillPose (ต้องอ่านปลายไม้หลังใส่ท่าแล้ว ไม่งั้นได้ตำแหน่งท่ายืน)
function pyroNovaCharge(o,dt,now){
  // Inferno Nova: ชูไม้ ปลายไม้ชาร์จไฟสว่างขึ้นเรื่อย ๆ (ลูกไฟปลายไม้แบบ BA โตขึ้น + ไฟถูกดูดเข้า + แสง) แล้ว host ส่ง infnova = ระเบิดจากปลายไม้
  if(o.novaT>0){o.novaT-=dt;const k=Math.min(1,1-o.novaT/(o.novaT0||.8));o.tip.updateWorldMatrix(true,false);o.tip.getWorldPosition(_pw);const s=simOf(_pw),hh=Math.max(0,s.h-GY(s.x,s.y));
    // ลูกไฟที่ปลายไม้ = แสงซ้อนชั้น โตขึ้นตามเวลา (fx ลูกไฟ BA ใช้ไม่ได้ — สเกลใหญ่แล้วจุดศูนย์กลางเลื่อนลงมาที่ตัว)
    {const fl=.85+.15*Math.sin(now/40);PARTS.push({x:s.x,y:s.y,h:s.h,vx:0,vy:0,vh:0,life:.05,max:.05,col:'#ff6a1a',size:(14+40*k)*fl,g:0});
      PARTS.push({x:s.x,y:s.y,h:s.h,vx:0,vy:0,vh:0,life:.05,max:.05,col:'#ffc860',size:(8+22*k)*fl,g:0});
      PARTS.push({x:s.x,y:s.y,h:s.h,vx:0,vy:0,vh:0,life:.05,max:.05,col:'#fffbe8',size:(4+10*k)*fl,g:0});
      if(Math.random()<.4+.6*k)flame(s.x+rnd(-4,4),s.y+rnd(-4,4),s.h+.05,{vh:rnd(2,4)*(0.6+k),life:rnd(.2,.32),size:rnd(4,7)*(0.6+.8*k),g:-2});}
    for(let i=0;i<2+Math.round(4*k);i++){const an=rnd(0,6.283),el=rnd(-1,1),rr=rnd(28,60)*(1.1-k*.4);PARTS.push({x:s.x+Math.cos(an)*rr,y:s.y+Math.sin(an)*rr,h:s.h+el*rr/20,vx:-Math.cos(an)*rr*4,vy:-Math.sin(an)*rr*4,vh:-el*rr/5,life:.25,max:.25,col:i%3?'#ff7a2a':'#ffe8a0',size:rnd(2,3.4),g:0,drag:0});}
    if(Math.random()<.5+.5*k)PARTS.push({x:s.x,y:s.y,h:s.h,vx:rnd(-60,60),vy:rnd(-60,60),vh:rnd(-2,4),life:.3,max:.3,col:'#fff2c0',size:1.6,g:0});
    LREQ.push({abs:1,x:_pw.x,y:_pw.y,z:_pw.z,col:'#ff9a3a',int:.6+1.8*k,dist:5+5*k});
    if(o.novaT<=0){o.novaT=0;}}
  if(!(o.novaT>0)&&(o.nvFx||o.nvFx2)){for(const kk of ['nvFx','nvFx2'])if(o[kk]){if(o[kk]!==1)fxStop(o[kk]);o[kk]=null;}}
}
// ปลายไม้หลังใส่ท่าแล้ว (js/35 เก็บ o.tipW ทุกเฟรม) — อ่าน o.tip ตรง ๆ ระหว่าง sync ได้ตำแหน่งท่ายืน = ลูกไฟไปโผล่ที่สะโพก
// Fire with the burning-arm stance charges/aims with the LEFT hand (user 2026-11-24): fire point = in front of the left palm
function pyFire(o){if(!o.pyHand)return pyTip(o);const h=o.fileModel&&o.fileModel.getObjectByName('hand_L');if(!h)return pyTip(o);h.getWorldPosition(_pw);_pw.y+=0.1;return _pw;}
function pyTip(o){if(o.tipW&&performance.now()-(o.tipWT||0)<200)return _pw.copy(o.tipW);return o.tip.getWorldPosition(_pw);}
// Blazeform (ผู้ใช้ 2026-11-11): เส้นไฟนีออนจากตัวเราไปหาศัตรูทุกคนในระยะออร่า • ขอบตัวเรืองส้มแบบอัลติ Nature
//   • คนที่อยู่ในระยะ (ถ้าเป็นเรา) ขอบจอแดงส้มเบา ๆ
const BLZV={el:null,t:0,last:0};
const blzOutlineMat=new THREE.MeshBasicMaterial({color:'#ff7a1a',side:THREE.BackSide,depthWrite:false});blzOutlineMat.userData.keep=true;
blzOutlineMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*.035;');};
function blzOutline(o,on){
  if(on&&!o.blzOut){const hulls=[];(o.fileModel||o.b).traverse(m=>{if(m.isMesh&&!m.userData.natOutline&&!m.userData.blzOut)hulls.push(m);});
    o.blzOut=hulls.map(m=>{const c=m.isSkinnedMesh?new THREE.SkinnedMesh(m.geometry,blzOutlineMat):new THREE.Mesh(m.geometry,blzOutlineMat);if(m.isSkinnedMesh)c.bind(m.skeleton,m.bindMatrix);c.userData.blzOut=true;c.renderOrder=997;m.parent.add(c);return {m,c};});}
  for(const {m,c} of o.blzOut||[]){c.visible=on&&m.visible;c.position.copy(m.position);c.quaternion.copy(m.quaternion);c.scale.copy(m.scale);}
  if(on)blzOutlineMat.color.setRGB(1,.42+.12*Math.sin(performance.now()/90),.1);}
function blazeLinks(o,p,pz,now,dt){
  const on=!!((p.fm|0)&131072)&&p.al!==false;blzOutline(o,on||(p.pff|0)>0&&p.al!==false);if(!on)return;   // Flame Fist form glows the same way
  const V=VIEW.cur,R=(BLAZEF&&BLAZEF.v.r)||130,team=V&&MODES[V.mode]&&MODES[V.mode].team;
  const foes=V?[...(V.P||[]).filter(q=>q.id!==p.id&&q.al&&(!team||q.tm!==p.tm)),...(V.E||[])]:[];
  o.blzLT=(o.blzLT||0)-dt;const draw=o.blzLT<=0;if(draw)o.blzLT=.05;
  for(const t of foes){if(Math.hypot(t.x-p.x,t.y-p.y)>R+(t.r||PR))continue;
    if(draw){TBFIRE=1;try{const b=tbolt(p.x,p.y,pz+1.2,t.x,t.y,(t.z||t.h||0)+1.2,.07,0,.13,0);b.amp=.06;}finally{TBFIRE=0;}}
    if(t.id===NET.myId)BLZV.t=.25;}
}
function blazeVignette(dt){
  if(!BLZV.el){const d=document.createElement('div');d.id='blzVig';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:none;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(255,90,20,.35) 82%,rgba(200,20,0,.6) 100%)';document.body.appendChild(d);BLZV.el=d;}
  BLZV.t=Math.max(0,BLZV.t-dt);const k=BLZV.t>0?1:0;BLZV.cur=(BLZV.cur||0)+(k*(.75+.25*Math.sin(performance.now()/160))-(BLZV.cur||0))*Math.min(1,dt*8);
  BLZV.el.style.opacity=BLZV.cur.toFixed(3);}

// Kindle hover, after the rig sync (js/35): turn the whole left arm so shoulder -> hand points at the cursor (yaw + pitch),
// turn the head back toward the target, and put the fireball on the hand where it really is now (user 2026-12-02)
const _kdS=new THREE.Vector3(),_kdH=new THREE.Vector3(),_kdD=new THREE.Vector3(),_kdQ=new THREE.Quaternion(),_kdP=new THREE.Quaternion(),_kdW=new THREE.Quaternion();
function kindleAimLate(o){const P=o.kdP,m=o.fileModel;if(!P||!m)return;
  const up=m.getObjectByName('upper_arm_L'),hd=m.getObjectByName('hand_L');if(!up||!hd)return;
  o.slHead=(P.head||0)*P.k;frostSlideHead(o);
  up.updateWorldMatrix(true,true);up.getWorldPosition(_kdS);hd.getWorldPosition(_kdH);
  const cp=Math.cos(P.pt);_kdD.set(Math.cos(P.a)*cp,Math.sin(P.pt),Math.sin(P.a)*cp).normalize();
  _kdQ.setFromUnitVectors(_kdH.sub(_kdS).normalize(),_kdD);_kdQ.slerp(_kdW.identity(),1-P.k);   // world delta, faded by the pose weight
  up.getWorldQuaternion(_kdW);up.parent.getWorldQuaternion(_kdP);
  up.quaternion.copy(_kdP.invert().multiply(_kdQ.multiply(_kdW)));up.updateWorldMatrix(false,true);
  if(o.fball&&o.fball.visible){hd.getWorldPosition(_kdH);o.fball.position.copy(_kdH).addScaledVector(_kdD,.12);o.fball.position.y+=.05;}}

// Flame Chakram in the hand (Fire v2 Q, user 2026-12-16 r2): shown during the wind-up (o.ckH s, efx ckhold) and on the catch
//  (o.ckC s spinning in the hand), then the fire runs up the left arm from hand to shoulder (o.ckF s, more with more stacks o.ckN).
const _ckq=new THREE.Vector3(),_ckq2=new THREE.Vector3();
function chakramHandView(o,dt,now){const m=o.fileModel,hd=m&&m.getObjectByName('hand_L');
  if(o.ckH>0)o.ckH-=dt;if(o.ckC>0)o.ckC-=dt;
  const on=hd&&(o.ckH>0||o.ckC>0);
  if(on){if(!o.ckR){o.ckR=makeChakram({keep:true});scene.add(o.ckR);}hd.getWorldPosition(_ckq);const R=o.ckR;R.visible=true;R.position.copy(_ckq);
    R.scale.setScalar(o.ckC>0?0.26*Math.min(1,o.ckC/0.12+0.3):0.26);R.rotation.set(-Math.PI/2+0.25,0,now/45);}
  else if(o.ckR)o.ckR.visible=false;
  if(o.ckF>0&&!(o.ckC>0)&&hd){o.ckF-=dt;const ua=m.getObjectByName('upper_arm_L');if(ua){hd.getWorldPosition(_ckq);ua.getWorldPosition(_ckq2);
    const n=1+Math.min(3,o.ckN|0);for(let i=0;i<n;i++){const u=Math.random(),q=simOf(_ckq.clone().lerp(_ckq2,u));flame(q.x+rnd(-2,2),q.y+rnd(-2,2),q.h,{vh:rnd(0.8,1.6),life:0.2,size:rnd(3.5,5.5),g:-2,drag:2});}
    if(Math.random()<0.6){const q=simOf(_ckq2);PARTS.push({x:q.x,y:q.y,h:q.h,vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(1,2.5),life:0.35,max:0.35,col:'#ffd27a',size:1.8,g:-1,drag:2});}}}}
