// Sword Guard sheet material (own function: the entry preload builds it too, js/51)
function frGuardMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
        uniforms:{t:{value:0},a:{value:0},c:{value:new THREE.Color(hdr('#bfeaff',1.3))}},
        vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        // soft shield sheet (no lines): solid faint glow, fades out toward the left/right ends and top/bottom, slow shimmer
        fragmentShader:'uniform float t,a;uniform vec3 c;varying vec2 vUv;void main(){vec2 q=vUv*2.0-1.0;float sd=abs(q.x);'+
          'float f=(1.0-smoothstep(0.2,1.0,sd))*(1.0-smoothstep(0.45,1.0,abs(q.y)));float sh=0.9+0.1*sin(t*2.0+q.x*2.0+q.y*3.0);'+
          'gl_FragColor=vec4(c*f*sh*a,1.0);}'});}
// ---------- ภาพของสายน้ำแข็ง: ดาบ/ขวานน้ำแข็งที่ปลายไม้ ท่าฟัน โล่อัศวิน ไถล แช่แข็งตัวเอง ออร่า ร่างแยก ----------
function iceMat(op,em){return new THREE.MeshStandardMaterial({color:'#c4e6fa',emissive:em||'#3a8ac0',emissiveIntensity:0.45,roughness:0.5,metalness:0,transparent:true,opacity:op,flatShading:true});}
function iceRim(geo,s){return new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:hdr('#9fe0ff',1.4),transparent:true,opacity:0.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.BackSide}));}
function makeIceSword(){
  {const f=fileWeapon('mesh_ice_sword',-0.66,0.5);if(f)return f;}
  // ดาบคริสตัลน้ำแข็ง: ใบดาบหยักเป็นผลึก สันกลางเรืองแสง การ์ดเป็นผลึกเฉียงขึ้น อัญมณีกลาง (จุดหมุน = ในกำมือ)
  const g=new THREE.Group();g.position.set(0,-0.66,0.02);
  {const grip=new THREE.Mesh(new THREE.CylinderGeometry(0.032,0.036,0.3,7),iceMat(0.95,'#2a6a9a'));grip.position.y=0.17;g.add(grip);const pm=new THREE.Mesh(new THREE.OctahedronGeometry(0.06),iceMat(0.95,'#6ac0f0'));pm.position.y=0.34;g.add(pm);}
  const blade0=new THREE.Group();blade0.position.y=-0.04;g.add(blade0);
  const s=new THREE.Shape(),P=[[0.05,0],[0.15,-0.1],[0.11,-0.32],[0.17,-0.46],[0.12,-0.72],[0.16,-0.98],[0.1,-1.28],[0.13,-1.5],[0,-2.0]];
  s.moveTo(-P[0][0],P[0][1]);for(const [px,py] of P)s.lineTo(-px,py);for(let i=P.length-2;i>=0;i--)s.lineTo(P[i][0],P[i][1]);
  const geo=new THREE.ExtrudeGeometry(s,{depth:0.03,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.022,bevelSegments:1});geo.translate(0,0,-0.015);
  const blade=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#e6f8ff',emissive:'#3a90d0',emissiveIntensity:0.45,roughness:0.45,metalness:0,transparent:true,opacity:0.86,flatShading:true}));blade0.add(blade);
  const rim=iceRim(geo);rim.scale.set(1.12,1.03,1.6);blade0.add(rim);
  const core=new THREE.Mesh(new THREE.BoxGeometry(0.02,1.75,0.075),new THREE.MeshBasicMaterial({color:hdr('#cfefff',2),transparent:true,opacity:0.8,blending:THREE.AdditiveBlending,depthWrite:false}));core.position.y=-0.92;blade0.add(core);
  const gm=iceMat(0.95,'#5ab8f0');
  for(const sd of [-1,1]){const q=new THREE.Mesh(new THREE.OctahedronGeometry(0.1),gm);q.scale.set(2.6,0.7,0.8);q.position.set(sd*0.24,0.02,0);q.rotation.z=sd*0.45;g.add(q);
    const sh=new THREE.Mesh(new THREE.ConeGeometry(0.035,0.24,4),gm);sh.position.set(sd*0.42,0.12,0);sh.rotation.z=-sd*0.6;g.add(sh);}
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(0.075),new THREE.MeshBasicMaterial({color:hdr('#7fe0ff',2.4)}));gem.position.set(0,0,0.04);g.add(gem);
  const gl=new THREE.Sprite(glowMat('#8fe0ff',1.2));gl.scale.setScalar(0.45);g.add(gl);
  return g;
}
function makeIceAxe(){
  {const f=fileWeapon('mesh_ice_axe',-0.45,0.9,-1.55);if(f)return f;}
  // ขวานศึกน้ำแข็งสองคม: ด้ามยาวพันคาด ใบขวานพระจันทร์เสี้ยวสองข้าง หนามบน/ล่าง อัญมณีกลางหัว (จุดหมุน = ในกำมือ ด้ามยื่นเลยมือนิดหน่อย)
  const g=new THREE.Group();g.position.set(0,-0.45,0.02);
  const hm=iceMat(0.92,'#2a6a9a');
  const haft=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.045,1.75,7),hm);haft.position.y=-0.85;g.add(haft);
  for(let i=0;i<4;i++){const w=new THREE.Mesh(new THREE.TorusGeometry(0.05,0.014,5,10),iceMat(0.95,'#6ac0f0'));w.rotation.x=Math.PI/2;w.position.y=-0.1-i*0.09;g.add(w);}
  const s=new THREE.Shape();s.moveTo(0.04,0.2);s.quadraticCurveTo(0.32,0.42,0.66,0.62);s.quadraticCurveTo(0.48,0.18,0.52,0);s.quadraticCurveTo(0.48,-0.18,0.66,-0.62);s.quadraticCurveTo(0.32,-0.42,0.04,-0.2);s.lineTo(0.04,0.2);
  const geo=new THREE.ExtrudeGeometry(s,{depth:0.04,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.03,bevelSegments:1});geo.translate(0,0,-0.02);
  const bm=new THREE.MeshStandardMaterial({color:'#d0ecfc',emissive:'#3a90d0',emissiveIntensity:0.45,roughness:0.45,metalness:0,transparent:true,opacity:0.88,flatShading:true});
  for(const sd of [1,-1]){const b=new THREE.Mesh(geo,bm);b.position.y=-1.55;b.scale.x=sd;g.add(b);const r=iceRim(geo);r.position.y=-1.55;r.scale.set(sd*1.06,1.06,1.5);g.add(r);}
  const top=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.45,5),hm);top.position.y=-2.05;top.rotation.x=Math.PI;g.add(top);
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(0.09),new THREE.MeshBasicMaterial({color:hdr('#7fe0ff',2.4)}));gem.position.set(0,-1.55,0.05);g.add(gem);
  const gl=new THREE.Sprite(glowMat('#8fe0ff',1.4));gl.scale.setScalar(0.9);gl.position.y=-1.55;g.add(gl);
  return g;
}
function makeKiteShield(){
  const sh=new THREE.Shape();sh.moveTo(0,0.6);sh.lineTo(0.42,0.42);sh.lineTo(0.36,-0.15);sh.lineTo(0,-0.72);sh.lineTo(-0.36,-0.15);sh.lineTo(-0.42,0.42);sh.lineTo(0,0.6);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:0.06,bevelEnabled:true,bevelSize:0.03,bevelThickness:0.03,bevelSegments:1});geo.translate(0,0,-0.03);
  // แบบ A โล่ว่าวคริสตัล (ผู้ใช้เลือก 2026-10-22): ผลึกใส + แกนฟ้าเย็นข้างใน + ขอบขาวเรือง 2 ชั้น + อัญมณีกลาง • ประกาย/เกล็ด = frost/shield_a
  const g=new THREE.Group();g.add(new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#e6f8ff',emissive:'#4aa8e8',emissiveIntensity:0.35,roughness:0.25,metalness:0,transparent:true,opacity:0.62,flatShading:true})));
  const core=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:hdr('#3f9cff',0.9),transparent:true,opacity:0.45,blending:THREE.AdditiveBlending,depthWrite:false}));core.scale.set(0.55,0.6,1.3);g.add(core);
  const rim=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:hdr('#ffffff',1.2),transparent:true,opacity:0.32,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.BackSide}));rim.scale.setScalar(1.07);g.add(rim);
  const rim2=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:hdr('#5fc8ff',1),transparent:true,opacity:0.25,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.BackSide}));rim2.scale.setScalar(1.16);g.add(rim2);
  const boss=new THREE.Mesh(new THREE.OctahedronGeometry(0.11),iceMat(1,'#6ac0f0'));boss.position.z=0.08;g.add(boss);
  g.scale.setScalar(1.15);
  return g;
}
// ---------- อาวุธน้ำแข็งลอย (ผู้ใช้ 2026-10-22: "ร่ายคาถาให้ดาบฟันเอง ระยะเท่าเดิม" • อัลติ = ดาบ/ขวาน 3 เล่มแทนร่างแยก) ----------
// o.fw.g = ลูกของ o.g (หันตามตัว: +z หน้า, -x ขวา, +y ขึ้น) ถือดาบ+ขวาน • ตัวอาวุธ: ด้ามที่จุด 0 ใบชี้ทาง -y หน้าแบนตามแกน z
// ท่าทั้งหมดคิดจาก snapshot เดิม (F[1] นับครั้งฟัน, F[2] จังหวะ, ธง 32 ชาร์จ, ธง 16 อัลติ) → ทุกเครื่องเห็นเหมือนกัน ไม่แก้ protocol • ดาเมจ/ระยะยังเป็นของ host เหมือนเดิม
// Mirror Legion (ผู้ใช้ 2026-11-14): มงกุฎน้ำแข็งลอยเหนือหัวระหว่างอัลติ (ไม่ติดหัว ลอย หมุนช้า ๆ) • โผล่ตอนเริ่ม หายตอนจบ
function makeIceCrown(){const g=new THREE.Group(),m=iceMat(0.9,'#3a8ac0'),mg=iceMat(0.95,'#7fd0ff');
  const band=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.025,6,24),m);band.rotation.x=Math.PI/2;g.add(band);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,big=i%2===0,h=big?0.26:0.15,s=new THREE.Mesh(new THREE.ConeGeometry(big?0.045:0.032,h,4),big?mg:m);s.position.set(Math.cos(a)*0.2,h/2+0.01,Math.sin(a)*0.2);s.rotation.z=-Math.cos(a)*0.12;s.rotation.x=Math.sin(a)*0.12;g.add(s);
    if(big){const gem=new THREE.Mesh(new THREE.OctahedronGeometry(0.03,0),mg);gem.position.set(Math.cos(a)*0.215,0.02,Math.sin(a)*0.215);g.add(gem);}}
  return g;}
function frostCrown(o,on,dt,now){
  if(on&&!o.iceCrown){o.iceCrown=makeIceCrown();o.iceCrown.scale.setScalar(0.01);o.g.add(o.iceCrown);o.crownK=0;}
  if(!o.iceCrown)return;o.crownK=Math.max(0,Math.min(1,(o.crownK||0)+(on?dt*3:-dt*4)));const C=o.iceCrown;C.visible=o.crownK>0.01;if(!C.visible)return;
  const hd=o.fileModel&&(o.hdBone||(o.hdBone=o.fileModel.getObjectByName('head')));const bob=0.06*Math.sin(now/420),Q=frostCrown.q||(frostCrown.q=new THREE.Quaternion()),Qg=frostCrown.g||(frostCrown.g=new THREE.Quaternion());   // crown sits on the head's own up axis, so it tilts with lean/slide
  if(hd){hd.updateWorldMatrix(true,false);hd.getWorldPosition(_tv1);o.g.worldToLocal(_tv1);hd.getWorldQuaternion(Q);o.g.getWorldQuaternion(Qg);Q.premultiply(Qg.invert());}else{_tv1.set(0,1.8,0);Q.identity();}
  const e=1-Math.pow(1-o.crownK,3);C.position.copy(_tv1).add(_tv2.set(0,0.55+bob,0).applyQuaternion(Q));C.quaternion.copy(Q).multiply(Qg.setFromEuler(frostCrown.eu||(frostCrown.eu=new THREE.Euler()).set(0,now/1400,0.06*Math.sin(now/900),'YXZ')));C.scale.setScalar(Math.max(0.01,e*1.5));
  if(on&&Math.random()<0.25){C.getWorldPosition(_tv2);const q=simOf(_tv2);PARTS.push({x:q.x+rnd(-8,8),y:q.y+rnd(-8,8),h:q.h+rnd(0,0.2),vx:0,vy:0,vh:rnd(-0.6,-0.2),life:0.6,max:0.6,col:Math.random()<0.5?'#ffffff':'#9fe0ff',size:1.4,g:0});}}
const FW_MID=.6;   // blade centre (local units from the handle)
// swap beats (seconds into FROST_SWAP_T). out = sword -> wand, back = wand -> sword
const FSW={out:{hold:.15,palm:.42,flick:.55,burst:.68,set:.74},back:{hold:.1,up:.42,form:.2,whole:.45,stop:.85,set:.85},
  armPalm:[-1.45,.3],armFlick:[-1.05,-1.45],armUp:[-2.95,-.12],yawPalm:-.08,yawFlick:-.42,yawUp:-.15,swScale:.55};
const _fsV=new THREE.Vector3(),_fsW=new THREE.Vector3(),_fsC=new THREE.Vector3(),_fsD=new THREE.Vector3();
const _fsEase=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
// arms + body during the swap (called in js/35 after readyStance, before rigSync). Right arm = the empty sword hand.
function frostSwapPose(o){const sw=o.fwSw;if(!sw)return;const t=sw.t,R=o.armR.rotation,B=o.b.rotation;
  const pose=(ax,az,yaw,w)=>{R.x=lerp(R.x,ax,w);R.z=lerp(R.z,az,w);R.y=lerp(R.y,0,w);B.y=lerp(B.y,yaw,w);};
  let beat3=0,b3=0;
  if(sw.out){const F=FSW.out;
    if(t<F.flick){const w=_fsEase((t-F.hold)/(F.palm-F.hold));if(w>0)pose(FSW.armPalm[0],FSW.armPalm[1],FSW.yawPalm,w);}
    else if(t<F.set){const k=clamp((t-F.flick)/(F.burst-F.flick),0,1),e=1-Math.pow(1-k,3);   // fast flick out to the right
      pose(lerp(FSW.armPalm[0],FSW.armFlick[0],e),lerp(FSW.armPalm[1],FSW.armFlick[1],e),lerp(FSW.yawPalm,FSW.yawFlick,e),1);}
    else{beat3=1;b3=_fsEase((t-F.set)/(FROST_SWAP_T-F.set));}}
  else{const F=FSW.back;
    if(t<F.set){const w=_fsEase((t-F.hold)/(F.up-F.hold));if(w>0)pose(FSW.armUp[0],FSW.armUp[1],FSW.yawUp,w);}
    else{beat3=1;b3=_fsEase((t-F.set)/(FROST_SWAP_T-F.set));}}
  // beat 3: the stance just changed - fade from the last beat-2 pose into the new stance instead of popping
  const C=sw.cap||(sw.cap={R:new THREE.Quaternion(),L:new THREE.Quaternion(),b:new THREE.Vector3(),bp:new THREE.Vector3(),l0:new THREE.Vector3(),l1:new THREE.Vector3(),ok:0});
  if(beat3&&C.ok){const k=1-b3;
    o.armR.quaternion.slerp(C.R,k);o.armL.quaternion.slerp(C.L,k);
    B.x=lerp(B.x,C.b.x,k);B.y=lerp(B.y,C.b.y,k);B.z=lerp(B.z,C.b.z,k);o.b.position.x=lerp(o.b.position.x,C.bp.x,k);
    for(let i=0;i<2;i++){const L=o.legs[i].rotation,c=i?C.l1:C.l0;L.x=lerp(L.x,c.x,k);L.z=lerp(L.z,c.z,k);}}
  else if(!beat3){C.R.copy(o.armR.quaternion);C.L.copy(o.armL.quaternion);C.b.set(B.x,B.y,B.z);C.bp.copy(o.b.position);
    C.l0.set(o.legs[0].rotation.x,0,o.legs[0].rotation.z);C.l1.set(o.legs[1].rotation.x,0,o.legs[1].rotation.z);C.ok=1;}}
// ice shards for the swap (sim-space PARTS) at world point c; dir = world direction they fly; gather = pull inward
function fsShards(c,n,dir,spd,gather,big){big=big||1;const q=simOf(c);for(let i=0;i<n;i++){const an=Math.random()*6.283,r=gather?rnd(22,40):rnd(0,6);
  let vx=Math.cos(an)*rnd(15,45),vy=Math.sin(an)*rnd(15,45),vh=rnd(-.3,1);
  if(gather){vx=-Math.cos(an)*r*3;vy=-Math.sin(an)*r*3;vh=rnd(-.6,.6);}else if(dir){const s=rnd(.6,1.2)*spd;vx+=dir.x*20*s;vy+=dir.z*20*s;vh+=dir.y*s;}
  PARTS.push({x:q.x+Math.cos(an)*r,y:q.y+Math.sin(an)*r,h:q.h+(gather?rnd(-.6,.6):rnd(-.2,.2)),vx,vy,vh,life:gather?.32:rnd(.35,.6),max:.6,col:Math.random()<.45?'#ffffff':'#9fe0ff',size:rnd(1.3,2.6)*big,g:gather?0:1.2});}}
// sword on the right palm during the swap (called in js/35 after the bones are final, so it never trails the hand)
function frostSwapLate(o,dt){const sw=o.fwSw;if(!sw||!o.fw)return;const G=o.fw.g;if(!G.visible)return;
  const h=stLoc(o,'hand_R',_fsV);if(!h)return;const t=sw.t,yaw=o.b.rotation.y,fx=Math.sin(yaw),fz=Math.cos(yaw);   // body forward in o.g space
  let C,bx,by,bz,nx,ny,nz,sc=FWS*(sw.out?FSW.swScale:.8),stick=1;
  if(sw.out){const F=FSW.out;stick=_fsEase((t-F.hold)/(F.palm-F.hold));
    const k=clamp((t-F.hold)/(F.burst-F.hold),0,1);sw.a=(sw.a||0)+dt*(3+k*k*42);   // spin builds toward the flick
    C=_fsC.copy(h).add(_fsW.set(fx*.45,.02,fz*.45));const c=Math.cos(sw.a),s=Math.sin(sw.a);   // pinwheel in the body's front plane
    bx=c*fz;by=s;bz=-c*fx;nx=fx;ny=0;nz=fz;
    if(t>F.burst-.04)sc*=Math.max(.05,1-(t-(F.burst-.04))/.04);
    if(!sw.burst&&t>=F.burst-.02){sw.burst=1;const W=o.g.localToWorld(_fsW.copy(C)),R=_fsD.set(-fz,0,fx).transformDirection(o.g.matrixWorld);   // body right in world
      fsShards(W,48,R,4.5,0,1.7);fsShards(W,14,null,0,0,1.4);}}
  else{const F=FSW.back,k=clamp((t-F.whole)/(F.stop-F.whole),0,1);   // flat spin above the raised hand, slowing to a stop
    sw.a=(sw.a||0)+dt*lerp(26,0,_fsEase(k));
    C=_fsC.copy(h).add(_fsW.set(0,.42,0));const c=Math.cos(sw.a),s=Math.sin(sw.a);bx=c;by=0;bz=s;nx=0;ny=1;nz=0;
    sc*=Math.max(.02,_fsEase((t-F.form)/(F.whole-F.form)));
    if(t>=F.set){const e=_fsEase((t-F.set)/(FROST_SWAP_T-F.set));stick=1-e;}   // hand lowers: sword drifts back to its normal float
    if(t<F.whole){const W=o.g.localToWorld(_fsW.copy(C));fsShards(W,3,null,0,1);}
    else if(t<F.stop&&Math.random()<.5){const W=o.g.localToWorld(_fsW.copy(C));fsShards(W,1,null,0);}}
  if(stick<=0)return;
  fwAim(bx,by,bz,nx,ny,nz);const P=_fsD.copy(C).addScaledVector(_fsW.set(bx,by,bz).normalize(),-FW_MID*sc);
  G.position.lerp(P,stick);G.quaternion.slerp(_fwQ,stick);G.scale.setScalar(lerp(G.scale.x,sc,stick));
  if(Math.random()<.35&&!(sw.out&&sw.burst)){const W=o.g.localToWorld(_fsW.copy(C));fsShards(W,1,null,0);}}
const FWS=1.3,FWA=[[-2.75,0,1.5],[2.75,0,1.5]];   // ขนาดอาวุธลอย • จุดของเล่มเสริมตอนอัลติ (= mirrorPos ฝั่ง host: หน้า 30 px ข้าง 55 px)
const _fwM=new THREE.Matrix4(),_fwM2=new THREE.Matrix4(),_fwX=new THREE.Vector3(),_fwY=new THREE.Vector3(),_fwZ=new THREE.Vector3(),_fwP=new THREE.Vector3(),_fwS=new THREE.Vector3(FWS,FWS,FWS),_fwQ=new THREE.Quaternion();
const _eo=t=>1-Math.pow(1-t,3),_ei=t=>t*t*t,_ss=t=>t*t*(3-2*t);
// หมุนอาวุธให้ใบชี้ทาง (bx,by,bz) หน้าแบนหันทาง (nx,ny,nz) → _fwQ
function fwAim(bx,by,bz,nx,ny,nz){_fwY.set(-bx,-by,-bz).normalize();_fwZ.set(nx,ny,nz);_fwZ.addScaledVector(_fwY,-_fwZ.dot(_fwY));if(_fwZ.lengthSq()<1e-6)_fwZ.set(1,0,0);_fwZ.normalize();_fwX.crossVectors(_fwY,_fwZ);_fwM.makeBasis(_fwX,_fwY,_fwZ);return _fwQ.setFromRotationMatrix(_fwM);}
function fwWeapons(){const g=new THREE.Group(),sword=makeIceSword(),axe=makeIceAxe();for(const w of [sword,axe]){w.position.set(0,0,0);g.add(w);}g.scale.setScalar(FWS);return {g,sword,axe};}
// ท่าอาวุธ+แขน เก็บใน P: x,y,z = ด้าม (กรอบ o.g) • b = ทิศใบ • n = หน้าแบน • ax/az/ty/tx = แขนขวา/บิดตัว/เอนตัว • strike = กำลังฟันจริง (วางตรง ไม่ไล่นุ่ม)
const FWP={},FWT={};
function fwChop(P,th,ff){const c=Math.cos(th),s=Math.sin(th),L=ff?2.0:1.75;P.x=-0.1;P.y=1.95+c*L;P.z=0.7+s*L;P.bx=0;P.by=c;P.bz=s;P.nx=1;P.ny=0;P.nz=0;}   // สับแนวตั้ง: th 0 = ใบชี้ฟ้า → 2.05 = ปลายแตะพื้นหน้า ~4.7 ม.
function fwSweep(P,ph,h,ff){const s=Math.sin(ph),c=Math.cos(ph),R=ff?2.45:2.1;P.x=R*s;P.y=h;P.z=R*c;P.bx=s;P.by=0.12;P.bz=c;P.nx=0;P.ny=1;P.nz=0;}   // กวาดรอบตัว: ph 0 = หน้า, + = ไปทางซ้าย • ปลายใบถึง ~4.8 ม. (ขวาน ~5.3)
const FF_RISE=0.75;   // Frostforge เปิด: เวลาที่ขวานงอกจากพื้นหมุนขึ้นเข้าที่ (คู่กับ frost/forge_axe)
function fwIdle(P,now,ff,seed){const bob=Math.sin(now/430+seed)*0.09,sw=Math.sin(now/700+seed)*0.12;
  P.x=ff?-1.15:-1.0;P.y=1.5+bob;P.z=0.75;P.bx=-0.2+sw;P.by=0.92;P.bz=0.35;P.nx=1;P.ny=0;P.nz=0.2;P.rate=9;P.strike=false;P.ax=-0.95;P.az=-0.3;P.ty=-0.1;P.tx=0;}
// ท่าฟันคอมโบที่เวลา k (0..1) ของจังหวะ c: 0 = ขวา→ซ้าย (ลงเฉียง) • 1 = ซ้าย→ขวา (ขึ้นเฉียง) • 2 = ยกสูงแล้วสับลงพื้นหน้า (ตรงกับระเบิด slam3) • ขวานง้างนานกว่า หนักกว่า
// beat 3 v5 (user 2026-12-09): dip -> raise overhead (to Z.r) -> charge hold, shivering (to Z.q) -> very fast chop (to Z.c): the wand (left, after
//  poseMirror) arm snaps from overhead to stretched forward-down, body twists so the left side leads, other arm flung back; blade drops deep (Z.dy)
//  to th1 and tips up to th2 near the floor -> hold low (to Z.h) -> return with a delay then speeding up (ease in-out), not a floaty ease-out
//  times in seconds of a Z.len swing: raise .12, charge till .285, chop till .32 (~2 frames, host hit .31), hold till .48, back to stance by .8 • body locked to the sword (v6 user: 'very very fast')
const FW12={w:0.22,h:0.27,s:0.5,o:0.66,back:-0.3,yaw:0.6,yaw2:0.55,crouch:0.16,over:0.25};   // beats 1-2 timing (k of a .40 s swing; host hit .16 s = k .4, inside the strike) + pose sizes
const FW3R={enhRate:6.7};   // enhanced beat 3: raise+hold from FW3.r*.6 to FW3.q in ~.08 s (host FROSTV.enhHit .1 = chop)
const FW3={r:0.1364,q:0.5718,c:0.6264,h:0.8182,th0:-0.62,th1:1.72,th2:1.58,dy:1.65,crouch:0.38,len:1.1,   // user 2026-12-09: fast chop, long charge (raise .15 s, charge till .629, chop .629-.689, host hit .65 = blade half way down)
  arm0:-3.15,arm1:-1.0,yaw0:-0.35,yaw1:0.6,lean1:0.62,oth0:[-1.3,0.5],oth1:[0.55,0.55]};   // arm = chop arm rotation.x (overhead -> stretched forward-down) • yaw + = left side forward • oth = other arm [x,z]
const _io3=u=>u<0.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
function fwSwing(P,c,ff,k){P.strike=false;P.dy=0;P.st=0;P.lx=null;P.snap=0;P.soft=0;P.blend=-1;
  if(c===2){const Z=FW3;
    if(k<Z.r){const u=k/Z.r,e=u*u*u*(u*(6*u-15)+10);fwChop(P,lerp(-0.1,Z.th0,e),ff);P.y+=0.6*e;P.rate=12;P.soft=1;P.blend=e;P.ax=lerp(-1.2,-3.05,e);P.tx=lerp(0,-0.32,e);P.az=-0.15;P.ty=lerp(-0.05,Z.yaw0,e);P.dy=0.05*e;P.st=0;P.lx=lerp(-0.75,Z.oth0[0],e);P.lz=lerp(0.8,Z.oth0[1],e);}   // one smooth lift out of beat 2 (smootherstep, steady smoothing rate: no stop-start or late speed-up, user 2026-12-10)
    else if(k<Z.q){const e=(k-Z.r)/(Z.q-Z.r),j=Math.sin(k*700)*0.02*e;fwChop(P,Z.th0-0.12*_ss(e)+j,ff);P.y+=0.6+0.06*_ss(e);P.rate=24;P.ax=-3.05-0.1*_ss(e);P.tx=-0.32-0.06*_ss(e);P.az=-0.15;P.ty=Z.yaw0-0.05*_ss(e);P.dy=0.05+0.03*_ss(e);P.st=0;P.lx=Z.oth0[0];P.lz=Z.oth0[1];}   // charge: held overhead, leaning back a bit more, shiver grows
    else if(k<Z.c){const e=(k-Z.q)/(Z.c-Z.q),d=Math.min(1,e/0.75),f=d*(2-d),t0=Z.th0-0.12,th=e<0.75?lerp(t0,Z.th1,f):lerp(Z.th1,Z.th2,_ss((e-0.75)/0.25)),fa=Math.min(1,e/0.7);   // very fast, accelerating; tips up at the bottom
      fwChop(P,th,ff);P.y+=0.66*(1-f)-Z.dy*f;P.strike=true;P.snap=1;P.rate=60;P.ax=lerp(Z.arm0,Z.arm1,fa);P.tx=lerp(-0.38,Z.lean1,fa);P.az=-0.1;P.ty=lerp(Z.yaw0-0.05,Z.yaw1,fa);P.dy=lerp(0.08,-Z.crouch,f);P.st=f;P.lx=lerp(Z.oth0[0],Z.oth1[0],fa);P.lz=lerp(Z.oth0[1],Z.oth1[1],fa);}
    else if(k<Z.h){const u=(k-Z.c)/(Z.h-Z.c),j=Math.sin(k*900)*0.012*(1-u),b=Math.sin(Math.min(1,u/0.35)*Math.PI)*0.06;   // hold low: tiny shiver + a small overshoot, then still
      fwChop(P,Z.th2+j,ff);P.y-=Z.dy;P.rate=60;P.snap=1;P.ax=Z.arm1+b;P.tx=Z.lean1+b*0.5;P.az=-0.1;P.ty=Z.yaw1;P.dy=-Z.crouch-b*0.3;P.st=1;P.lx=Z.oth1[0];P.lz=Z.oth1[1];}
    else{const e=_io3((k-Z.h)/(1-Z.h));fwChop(P,lerp(Z.th2,1.62,e),ff);P.y-=Z.dy*(1-e);P.rate=lerp(40,12,e);P.snap=1;P.ax=lerp(Z.arm1,-0.95,e);P.tx=lerp(Z.lean1,0,e);P.az=lerp(-0.1,-0.2,e);P.ty=lerp(Z.yaw1,-0.05,e);P.dy=lerp(-Z.crouch,0,e);P.st=1-e;P.lx=lerp(Z.oth1[0],-0.75,e);P.lz=lerp(Z.oth1[1],0.8,e);}   // delay, then speed up back to stance
    return P;}
  // beats 1-2 v2 (user 2026-12-10: 'too soft' -> strong, with rhythm): cock back fast (body twists away, sword pulled behind, other arm out)
  //  -> tiny held beat -> strike accelerating hard (body whips through, leans in, front step, crouch) -> overshoot + brief hold -> return
  //  ease in-out • all timed (P.snap: no smoother lag), the wind-up blends from wherever the last pose left the sword (P.blend)
  const sd=c===1?-1:1,Z=FW12,P0=-1.95*sd-Z.back*sd,P1=1.8*sd,h0=sd>0?2.15:0.85,h1=sd>0?0.95:2.0,h0b=h0+0.3;P.snap=1;
  if(k<Z.w){const e=_eo(k/Z.w);fwSweep(P,P0,h0b,ff);P.blend=e;P.az=lerp(-0.3,-1.3*sd,e);P.ax=lerp(-0.95,-1.55,e);P.ty=lerp(-0.1,-Z.yaw*sd,e);P.tx=lerp(0,-0.12,e);P.dy=-0.06*e;P.lx=lerp(-0.75,-1.1,e);P.lz=lerp(0.8,1.0,e);}
  else if(k<Z.h){const j=Math.sin(k*800)*0.015;fwSweep(P,P0+j,h0b,ff);P.rate=60;P.az=-1.3*sd;P.ax=-1.55;P.ty=-Z.yaw*sd;P.tx=-0.12;P.dy=-0.06;P.lx=-1.1;P.lz=1.0;}
  else if(k<Z.s){const u=(k-Z.h)/(Z.s-Z.h),f=Math.pow(u,1.6);fwSweep(P,lerp(P0,P1,f),lerp(h0b,h1,f),ff);P.strike=true;P.az=lerp(-1.3*sd,0.95*sd,f);P.ax=lerp(-1.55,-1.35,f);P.ty=lerp(-Z.yaw*sd,Z.yaw2*sd,f);P.tx=lerp(-0.12,0.22,f);P.dy=lerp(-0.06,-Z.crouch,f);P.st=0.6*f;P.lx=lerp(-1.1,0.45,f);P.lz=lerp(1.0,0.55,f);}
  else if(k<Z.o){const e=_eo((k-Z.s)/(Z.o-Z.s));fwSweep(P,P1+Z.over*sd*e,h1,ff);P.rate=60;P.az=lerp(0.95,1.1,e)*sd;P.ax=-1.35;P.ty=lerp(Z.yaw2,Z.yaw2+0.1,e)*sd;P.tx=0.22+0.03*e;P.dy=-Z.crouch+0.02*e;P.st=0.6;P.lx=0.45;P.lz=0.55;}
  else{const e=_io3((k-Z.o)/(1-Z.o));fwSweep(P,P1+Z.over*sd,h1,ff);P.rate=lerp(40,8,e);P.az=lerp(1.1*sd,-0.3,e);P.ax=lerp(-1.35,-0.95,e);P.ty=lerp((Z.yaw2+0.1)*sd,-0.1,e);P.tx=lerp(0.25,0,e);P.dy=lerp(-Z.crouch+0.02,0,e);P.st=0.6*(1-e);P.lx=lerp(0.45,-0.75,e);P.lz=lerp(0.55,0.8,e);}
  return P;}
// เส้นด้ายเวทจากปลายไม้ → ด้ามอาวุธ (บาง ๆ พลิ้ว ไม่ใช่เลเซอร์)
const FWL_N=12;
function fwLink(){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(FWL_N*3),3));
  const l=new THREE.Line(geo,new THREE.LineBasicMaterial({color:hdr('#a8e6ff',1.6),transparent:true,opacity:0.35,blending:THREE.AdditiveBlending,depthWrite:false}));l.frustumCulled=false;l.visible=false;return l;}
// เมทริกซ์โลกของใบอาวุธ W ถ้าอาวุธอยู่ท่า P (ใช้เก็บจุดหางแสงย่อยระหว่างเฟรม ให้โค้งเนียน)
function fwMat(o,W,P,off){fwAim(P.bx,P.by,P.bz,P.nx,P.ny,P.nz);_fwP.set(P.x+(off?off[0]:0),P.y+(off?off[1]:0),P.z+(off?off[2]:0));_fwM2.compose(_fwP,_fwQ,_fwS);_fwM.multiplyMatrices(o.g.matrixWorld,_fwM2);return _fwM.multiply(W.matrix);}
// Frost slide leg pose [R pitch, R spread, L pitch, L spread] (window.__SLV overrides for tests)
// Frost slide pose [body yaw, R pitch, R spread, L pitch, L spread] (window.__SLV overrides for tests)
const SLIDE_POSE=[1.2,0.05,-0.5,0.05,0.5],SLIDE_LEAN=0.42;   // SLIDE_LEAN = forward lean (Permafrost, Earth Rock Ride)
// Head/neck turn back toward the cursor while the body is side-on (restores the clip pose first, no build-up)
const _slQ=new THREE.Quaternion();
function frostSlideHead(o){
  if(!o.fileModel)return;const a=o.slHead||0;
  const H=o.slHB||(o.slHB=['neck','head'].map(n=>{const b=o.fileModel.getObjectByName(n);return b?{b,base:new THREE.Quaternion(),ap:new THREE.Quaternion(),on:false}:null;}).filter(Boolean));
  for(const h of H){const q=h.b.quaternion;if(h.on&&q.angleTo(h.ap)<0.02)q.copy(h.base);   // tolerance: exact equals missed float noise and the turn stacked every frame (head ended facing backward, user 2026-12-09)
   h.on=Math.abs(a)>0.01;if(!h.on)continue;
    h.base.copy(q);q.multiply(_slQ.setFromAxisAngle(_slAx,a*0.5));h.ap.copy(q);SLHL.add(o);}
}
// start of every render frame (js/37): put turned neck/head back to their pre-turn pose. The pose smoothing (js/35 PSM) slerps
// bones a little, so "was it overwritten?" checks failed and the turn stacked until the head faced backward (user 2026-12-09, again)
const SLHL=new Set();
function slHeadRestore(){for(const o of SLHL){for(const h of (o.slHB||[]))if(h.on){h.b.quaternion.copy(h.base);h.on=false;}}SLHL.clear();}
const _slAx=new THREE.Vector3(0,1,0);
function frostWandLink(o,now){
  // เส้นด้ายเวท ปลายไม้ → ด้ามอาวุธ (+ ประกายไหลไปตามเส้น)
  if(!o.fwLk?.visible)return;
  _tv1.copy(o.tipW);o.fw.g.getWorldPosition(_tv2);const A=o.fwLk.geometry.attributes.position,ar=A.array,amp=o.fwStrike?0.03:0.08;
  for(let i=0;i<FWL_N;i++){const t=i/(FWL_N-1),w=Math.sin(t*Math.PI);ar[i*3]=lerp(_tv1.x,_tv2.x,t)+Math.sin(now/90+t*9)*w*amp;ar[i*3+1]=lerp(_tv1.y,_tv2.y,t)+Math.sin(now/70+t*7)*w*amp+w*0.15;ar[i*3+2]=lerp(_tv1.z,_tv2.z,t)+Math.cos(now/80+t*8)*w*amp;}
  A.needsUpdate=true;o.fwLk.material.opacity=o.fwStrike?0.65:0.28+0.1*Math.sin(now/200);
  if(Math.random()<0.45){const t=Math.random(),q=simOf(_tv3.lerpVectors(_tv1,_tv2,t));PARTS.push({x:q.x,y:q.y,h:q.h+Math.sin(t*Math.PI)*0.15,vx:(_tv2.x-_tv1.x)*50,vy:(_tv2.z-_tv1.z)*50,vh:(_tv2.y-_tv1.y)*2.5,life:0.3,max:0.3,col:Math.random()<0.5?'#ffffff':'#bfeaff',size:1.2,g:0});}
}
function frostFX(o,p,pz,now,dt){
  const F=p.fr;
  if(!F){if(o.fw)o.fw.g.visible=false;if(o.fwLk)o.fwLk.visible=false;if(o.ishield)o.ishield.visible=false;if(o.cryoM)o.cryoM.visible=false;if(o.cryoFx){fxKill(o.cryoFx);o.cryoFx=null;}if(o.fwx)o.fwx.forEach(c=>{c.g.visible=false;c.on=0;});return;}
  const melee=F[0]===0,flags=(F[3]|0)|(p.gl&&p.gl[0]===2?1:0),ff=flags&8,fwOn=melee&&!p.fl;
  if(!o.fw){o.fw=fwWeapons();o.g.add(o.fw.g);o.sword=o.fw.sword;o.axe=o.fw.axe;o.fwLk=fwLink();scene.add(o.fwLk);(o.g.userData.extra||(o.g.userData.extra=[])).push(o.fwLk);}
  else if(!o.sword.userData.file&&MODELS.ready.get('mesh_ice_sword')&&MODELS.ready.get('mesh_ice_axe')){   // โมเดลไฟล์โหลดเสร็จทีหลัง → สลับเป็นแบบไฟล์
    for(const k of ['sword','axe']){const old=o[k],nw=k==='sword'?makeIceSword():makeIceAxe();nw.position.set(0,0,0);nw.scale.copy(old.scale);old.parent.add(nw);old.parent.remove(old);disposeTree(old);o[k]=o.fw[k]=nw;}}
  // mode swap (user 2026-11-25, 3 beats): sword -> wand = hold sword pose / right palm comes forward, the sword follows the
  // palm spinning faster, flick out to the right and it shatters / settle into the wand stance. wand -> sword = raise the right
  // hand overhead, ice gathers into a sword spinning flat above it, the spin slows, lower into the sword stance.
  // Arms/body: frostSwapPose (after readyStance), sword on the palm: frostSwapLate (after the bones are final) - both below.
  if(o.fMel===undefined)o.fMel=melee;
  if(melee!==o.fMel){o.fMel=melee;o.fwSw={t:0,out:!melee,cap:null,burst:0};}
  const sw=o.fwSw;if(sw){sw.t+=dt;if(sw.t>=FROST_SWAP_T||p.fl||p.dn)o.fwSw=null;}
  const swOn=!!o.fwSw;
  // stance follows the beat: sword stance until the wand beat starts, and back
  o.fRanged=swOn?(sw.out?sw.t>=FSW.out.set:sw.t<FSW.back.set):!melee;
  const swShow=swOn&&(sw.out?sw.t<FSW.out.burst:sw.t>=FSW.back.form);
  o.fw.g.visible=swOn?swShow:fwOn;o.sword.visible=true;o.axe.visible=false;   // Frostforge = own sword now (user 2026-12-07)
  if(o.wandG)o.wandG.visible=true;o.tip.visible=true;   // ถือไม้ตลอด: โหมดประชิดก็ร่ายคาถาบังคับอาวุธลอย
  if(!melee&&!p.fl){o.tip.getWorldPosition(_pw);const q=simOf(_pw);
    for(let i=0;i<3;i++){const an=now/120+i*2.094;PARTS.push({x:q.x+Math.cos(an)*9,y:q.y+Math.sin(an)*9,h:q.h+Math.sin(an*1.5)*0.15,vx:-Math.sin(an)*50,vy:Math.cos(an)*50,vh:0,life:0.08,max:0.08,col:i?'#bfeaff':'#ffffff',size:1.5,g:0});}
    if(ff){if(!o.ffBall){o.ffBall=new THREE.Mesh(new THREE.IcosahedronGeometry(0.22,0),iceFxM());scene.add(o.ffBall);(o.g.userData.extra||(o.g.userData.extra=[])).push(o.ffBall);}
      o.ffBall.visible=true;o.ffBall.position.copy(_pw);o.ffBall.rotation.y=now/400;o.ffBall.rotation.x=now/700;o.ffBall.scale.setScalar(1+0.12*Math.sin(now/90));}
    else if(o.ffBall)o.ffBall.visible=false;}
  else if(o.ffBall)o.ffBall.visible=false;
  // Frostforge โหมดประชิด: หัวขวานงอกจากผลึกน้ำแข็งตามใบ (ตอนเพิ่งเปิด)
  if(ff&&!o.ffWas){o.ffGrow=0.45;o.ffRise=FF_RISE;}o.ffWas=!!ff;
  if(ff&&!o.ffFx)o.ffFx=fxPlay('frost/forge_buff',{x:p.x,y:p.y,h:pz,follow:p.id});else if(!ff&&o.ffFx){fxStop(o.ffFx);o.ffFx=null;}   // วงเวทใต้เท้าระหว่างบัฟ (แบบ B)
  if(ff&&!p.fl)forgeAura(p.x,p.y,pz);   // บัฟ Frostforge ยังอยู่: ผลึก/หมอกลอยขึ้นเบา ๆ
  if(o.ffGrow>0){o.ffGrow-=dt;const k=1-Math.max(0,o.ffGrow)/0.45;if(melee&&o.axe){o.axe.scale.setScalar(0.35+0.65*k);o.axe.getWorldPosition(_pw);const q=simOf(_pw);for(let i=0;i<3;i++)PARTS.push({x:q.x+rnd(-14,14),y:q.y+rnd(-14,14),h:q.h-rnd(0.2,1.2),vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(0,1.5),life:0.25,max:0.25,col:i?'#bfeaff':'#ffffff',size:1.8,g:0});}}
  else if(o.axe&&o.axe.scale.x!==1)o.axe.scale.setScalar(1);
  // ---- ท่า: อาวุธลอยฟันเอง + มือขวาร่ายไม้ตามจังหวะ (host ตีทันทีตอนกด / จังหวะ 3 ตีหลัง 0.32 วิ — ภาพฟันจริงอยู่ในช่วงนั้น) ----
  if(o.swN===undefined)o.swN=F[1];
  if(F[1]!==o.swN){o.swN=F[1];o.swC=F[2]&3;o.swE=!!(F[2]&4)&&o.swC===2;o.swLen=o.swC===2?FW3.len:ff?0.48:0.40;o.swT=o.swLen;o.fwK0=0;o.fwRawAge=0;
    if(o.swE){o.fwRawAge=FW3.r*0.6*FW3.len;o.swT=o.swLen-o.fwRawAge;}
    o.b3F=o.fw&&o.fa?{p:o.fw.g.position.clone(),q:o.fw.g.quaternion.clone(),fa:{...o.fa}}:null;}   // beat 3 starts from the current sword/arm pose   // enhanced (user 2026-12-10): already charged, no charge hold: raise fast then chop at once
  const SWT=o.swLen||0.40;
  if(o.swT>0){
    const hit=o.weaponContact;
    const contact=hit?.kind==='frost'&&hit.swing===o.swN&&o.swC!==2?hit:null;   // beat 3: no contact hit-stop (froze the blade mid-air at 60 deg, then lurched — user 2026-12-09 'not smooth')
    const kk=o.fwRawAge/SWT,age=o.fwRawAge+dt*(o.swE&&kk<FW3.q?FW3R.enhRate:1);   // enhanced: the raise + hold plays FW3R.enhRate x faster
    o.swT=Math.max(0,SWT-weaponImpactAge(contact,age,frostContactTime(o.swC,ff),o.fwRawAge,.075,.03));   // shorter hit-stop: the .14 s default lurched hard to catch up (user wants smooth)
    o.fwRawAge=age;
  }
  // (เดิม: อัลติเพิ่งเปิด = กวาดฟันรัว 0.4 วิ ตอนพุ่ง — เอาออก 2026-11-14 ไม่มีพุ่งแล้ว)
  const fa=o.fa||(o.fa={ax:-1.05,az:0.15,by:0,bx:0}),P=FWP;
  fwIdle(P,now,ff,o.fwSeed||(o.fwSeed=rnd(0,6)));P.dy=0;P.st=0;o.fwSub=0;
  if(false){}   // (เดิม: กวาดฟันตอนพุ่งอัลติ — เอาออกแล้ว)
  else if(fwOn&&o.swT>0){const k=clamp(1-o.swT/SWT,0,1);
    fwSwing(P,o.swC,ff,k);if(P.strike){o.fwSub=1;o.fwKs=[o.fwK0||0,k];}o.fwK0=k;
    if(o.swC===2&&k>=FW3.c&&o.b3Imp!==o.swN){o.b3Imp=o.swN;frostChopImpact(o,p,ff);}}
  {const k3=fwOn&&o.swT>0&&o.swC===2?clamp(1-o.swT/SWT,0,1):-1;fw3ChargeView(o,p,k3,ff,o.swE);fw3SmearView(o,k3,ff);}   // beat-3 wind-up glow (js/72)
  // Glacier Rend โหมดประชิด (ผู้ใช้ 2026-11-06): ไม่ชาร์จ • เอาอาวุธลงล่าง ค้างนิดเดียว (nearWind) แล้วฟันงัดขึ้น คลื่นพุ่งตอนงัด
  if(fwOn&&(flags&32)){fwChop(P,2.35,ff);P.rate=26;P.strike=false;o.fwSub=0;P.ax=-0.3;P.az=-0.1;P.tx=0.3;P.ty=0.25;}
  let ax=P.ax,az=P.az,by=P.ty,bx=P.tx;
  const rpose=!melee&&!p.fl&&((flags&32)||o.grUp>0);
  if(!melee&&!p.fl&&(flags&32)){ax=-1.42;az=0.1;bx=0.12;by=-0.1;}
  if(o.grUp>0){o.grUp-=dt;const k=1-Math.max(0,o.grUp)/0.5;const e=1-Math.pow(1-Math.min(1,k/0.45),3);ax=lerp(-1.42,-3.0,e);az=0.05;bx=lerp(0.12,-0.2,e);by=0;}
  if(o.grDown>0){o.grDown-=dt;const k=1-Math.max(0,o.grDown)/0.3;az=-0.05;by=0;o.fwSub=0;
    if(k<0.35){const e=Math.pow(k/0.35,1.4);ax=lerp(-0.3,-2.85,e);bx=lerp(0.3,-0.25,e);if(fwOn){fwChop(P,lerp(2.35,-0.55,e),ff);P.strike=(o.grPt||0)<=0.05;}}   // งัดขึ้นเร็ว • aimed up = no trail dragging on the ground (user 2026-11-23)
    else{const e=1-Math.pow(1-(k-0.35)/0.65,3),pt=o.grPt||0,th=clamp(Math.PI/2-pt-0.2,0.15,1.75);ax=lerp(-2.85,-1.25-pt*0.9,e);bx=lerp(-0.25,-pt*0.28,e);if(fwOn){fwChop(P,lerp(-0.55,th,e),ff);P.strike=false;P.rate=lerp(30,10,e);}}}   // จบ: ใบชี้ตามแนวเล็ง (ผู้ใช้ 2026-11-11 คลื่นตามเป้า)
  if(fwOn&&flgWeapon(o,p,P)){o.fwSub=0;}   // Frost Lunge (js/72-glide-view)
  // ฟาดจากที่สูง (กระโดดลง): อาวุธพุ่งนำลงไปข้างหน้า ปลายชี้พื้น
  if(fwOn&&!(o.swT>0)&&fwSlamWeapon(o,P))o.fwSub=0;   // plunge: sword point down (js/72 FSLM)
  // Frostforge เปิด (ผู้ใช้ 2026-10-22 'new animation of axe coming up'): ขวานงอกจากใต้พื้นหน้าขวา หมุนวนขึ้นมาเข้าที่
  if(fwOn&&o.ffRise>0){o.ffRise-=dt;const k=1-Math.max(0,o.ffRise)/FF_RISE,e=1-Math.pow(1-k,3),sp=(1-e)*Math.PI*3,c=Math.cos(sp),s=Math.sin(sp);
    P.y=lerp(-1.1,P.y,e);P.z=lerp(0.85,P.z,e);P.x=lerp(-1.1,P.x,e);
    const bx=P.bx,bz=P.bz,nx=P.nx,nz=P.nz;P.bx=bx*c-bz*s;P.bz=bx*s+bz*c;P.nx=nx*c-nz*s;P.nz=nx*s+nz*c;P.rate=60;P.strike=false;o.fwSub=0;}
  // Mirror Legion ร่าย 1 วิ (ผู้ใช้ 2026-11-14): อาวุธลอยทำท่าตามแบบที่เลือก • u = 0..1 ของการร่าย
  if(fwOn&&o.mlcT>0){const u=clamp(1-o.mlcT/(o.mlcT0||1),0,1),N=o.mlcN,E=t=>1-Math.pow(1-clamp(t,0,1),3);P.strike=false;P.rate=18;o.fwSub=0;
    if(N==='mlraise'){   // ลอยขึ้นเหนือหัว ชี้ฟ้า ชาร์จ → ลอยมาหน้าตัวแล้วหมุนเป็นกังหันเร็วขึ้นเรื่อย ๆ → แยกเป็น 3 เล่มตอนร่ายจบ (ไม่สับลง)
      // ผู้ใช้ 2026-11-16: ไม่ชูขึ้นฟ้าแล้ว — ดาบพุ่งมาหน้าตัวทันทีแล้วหมุนเป็นกังหันเร็วขึ้นเรื่อย ๆ → แยก 3 เล่มตอนร่ายจบ (ร่ายเร็วขึ้น)
      {const e=E(u/.18),a=u*u*38+u*8;P.x=lerp(P.x,0,e);P.y=lerp(P.y,1.9,e);P.z=lerp(P.z,2.3,e);P.bx=Math.sin(a);P.by=Math.cos(a);P.bz=0;P.nx=0;P.ny=0;P.nz=1;P.strike=false;P.rate=40;}}
  }
  // Sword Guard (right-click, user 2026-11-23): face straight, wand pointed forward and a bit high, floating sword
  // tip-down and slanted across the front; arm + sword follow mouse pitch, body follows mouse yaw
  if(fwOn&&p.sh&&!(o.swT>0)&&!(o.grDown>0)){const pt=clamp((F[4]||0)/1000,-0.9,0.9),c=Math.cos(pt),s=Math.sin(pt),L=ff?2.0:1.75;
    const gx=0.55,gy=-0.83*c,gz=0.83*s,cx=0,cy=1.25+s*1.35,cz=0.25+c*1.35;   // blade dir (handle → tip) and sword centre
    P.x=cx-gx*L*0.5;P.y=cy-gy*L*0.5;P.z=cz-gz*L*0.5;P.bx=gx;P.by=gy;P.bz=gz;P.nx=0;P.ny=s;P.nz=c;P.rate=18;P.strike=false;o.fwSub=0;
    o.grdC=[cx,cy,cz,pt];ax=-1.85-pt*0.95;az=-0.05;by=0.6;bx=0;}   // body turned diagonal, head turned back to the cursor (frostSlideHead)
  // วางอาวุธ: ช่วงฟันจริงวางตรงทุกเฟรม (ทางโค้งคม ไม่ตัดมุม) • นอกนั้นไล่ตามนุ่ม ๆ
  fwAim(P.bx,P.by,P.bz,P.nx,P.ny,P.nz);_fwP.set(P.x,P.y,P.z);
  {const G=o.fw.g;if(P.blend>=0&&o.b3F&&o.fwInit){const F=o.b3F;G.position.lerpVectors(F.p,_fwP,P.blend);G.quaternion.slerpQuaternions(F.q,_fwQ,P.blend);}   // beat-3 lift: timed blend from where beat 2 left the sword (accelerate then settle), not an exponential chase
    else if(P.strike||!o.fwInit){G.position.copy(_fwP);G.quaternion.copy(_fwQ);o.fwInit=1;}else{const r=Math.min(1,dt*P.rate);G.position.lerp(_fwP,r);G.quaternion.slerp(_fwQ,r);}
    if(!o.fwSw&&G.scale.x!==FWS)G.scale.setScalar(FWS);}
  o.fwStrike=fwOn&&P.strike;o.psmSnap=!!(o.swT>0&&P.snap);   // beat-3 chop: skip the js/35 pose smoother (it blended the chop over ~.15 s)
  const sm=o.swT>0&&P.snap?1:o.swT>0&&P.soft?Math.min(1,dt*14):(o.swT>0||o.grDown>0||o.grUp>0||o.mlcT>0)?Math.min(1,dt*30):Math.min(1,dt*10);   // beat-3 chop/hold/return: no smoothing lag (user: chop must be very fast)
  if(P.blend>=0&&o.b3F){const A=o.b3F.fa,e=P.blend;fa.ax=lerp(A.ax,ax,e);fa.az=lerp(A.az,az,e);fa.by=lerp(A.by,by,e);fa.bx=lerp(A.bx,bx,e);}
  else{fa.ax+=(ax-fa.ax)*sm;fa.az+=(az-fa.az)*sm;fa.by+=(by-fa.by)*sm;fa.bx+=(bx-fa.bx)*sm;}
  const meleeAction=melee&&(p.sh||o.swT>0||o.grDown>0||o.grUp>0||o.slamT>0||o.slamP>0||o.mlcT>0||(flags&32));
  o.fPose=(meleeAction&&!o.caN||rpose)&&!p.fl;   // js/35 mirrors this to the left (wand) hand
  fa.dy=(fa.dy||0)+((P.dy||0)-(fa.dy||0))*sm;fa.st=(fa.st||0)+((P.st||0)-(fa.st||0))*sm;
  if((meleeAction&&!o.caN||rpose)&&!p.fl){o.armR.rotation.x=fa.ax;o.armR.rotation.z=fa.az;o.b.rotation.y=fa.by;if(Math.abs(fa.bx)>0.01)o.b.rotation.x+=fa.bx;
    if(Math.abs(fa.dy)>0.005)o.b.position.y+=fa.dy;if(fa.st>0.01&&(o.vsp||0)<0.6){o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,-0.55,fa.st);o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,0.4,fa.st);}   // beat-3 crouch + front step
    if(rpose){o.armL.rotation.x=lerp(-0.2,-1.6,o.grUp>0?1:0.5);o.armL.rotation.z=0.25;}
    if(melee&&!p.sh){const act=o.swT>0||o.grDown>0||(flags&32)||o.mlcT>0;o.armL.rotation.x=act?-0.75:-0.4;o.armL.rotation.z=act?0.8:0.35;if(o.swT>0&&P.lx!=null){o.armL.rotation.x=P.lx;o.armL.rotation.z=P.lz;}}}   // มือซ้ายกางทรงตัวตอนร่าย
  else o.b.rotation.y*=0.8;
  if(o.fwLk)o.fwLk.visible=!!fwOn;
  // รอยฟัน = ริบบิ้นติดใบดาบ/ขวาน ทุกเฟรมที่กำลังฟัน (ผู้ใช้ 2026-10-20: รอยต้องตามดาบ • ขวานต้องดูหนักและต่างจากดาบ ไม่ใช่แค่หนากว่า)
  //   ดาบ = ปาดสว่างคม: ริบบิ้นขาว-ฟ้าตามใบ + คลื่นฟ้าจางยื่นเลยปลายใบ + ประกายจากปลาย
  //   ขวาน = ปาดหนัก: ริบบิ้นน้ำเงินเข้ม + ทิ้งแนวผลึกน้ำแข็งตามทางที่หัวขวานผ่าน (ค้างแล้วร่วงแตก) + หมอกหนา + จบท่าแล้วพื้นร้าว/เศษน้ำแข็ง
  {const W=ff?o.axe:o.sword,sw=W&&o.fwStrike&&o.swC!==2;   // beat 3: the wave is the slash (its trail arc read as the wave turning, user 2026-12-09)
    if(sw){if(!o.wtr){const ch=(o.swC===2&&o.swT>0)||o.grDown>0,kk=ch?0.5:1,lk=ch?0.7:1;   // สับแนวตั้ง = ริบบิ้นสูงเป็นกำแพง → หรี่ลง ไม่ให้ขาวทั้งจอ
        o.wtr=trailNew({sweep:true,col:ff?'#d8ecff':ch?'#cfefff':'#ffffff',col2:ff?'#1a52c8':'#54c2ff',life:(ff?0.3:0.2)*lk,k:(ff?1.3:1.7)*kk});
        o.wAx=!!ff;}   // หางเดียว (ผู้ใช้ 2026-11-15: เดิมมี 2 ชั้น + ของเล่มเสริม)
      o.g.updateWorldMatrix(true,false);W.updateMatrix();W.updateWorldMatrix(true,false);
      // ฟันเร็วมาก (~0.1 วิ ต่อ 200°) → เก็บจุดย่อย 3 จุดต่อเฟรมจากท่าระหว่างเฟรม ให้หางแสงโค้งเนียน
      const ns=o.fwSub?3:1;
      for(let j=1;j<=ns;j++){const M=ns>1?fwMat(o,W,fwSwing(FWT,o.swC,ff,lerp(o.fwKs[0],o.fwKs[1],j/ns))):W.matrixWorld;
        _tv1.set(0,ff?-1.0:-0.3,0).applyMatrix4(M);_tv2.set(0,-2.05,0).applyMatrix4(M);
        trailPoint(o.wtr,_tv1.x,_tv1.y,_tv1.z,_tv2.x,_tv2.y,_tv2.z);
        _tv3.set(0,ff?-1.5:-1.3,0).applyMatrix4(M);_ev.set(0,ff?-2.75:-2.9,0).applyMatrix4(M);
        }
      const q=simOf(_tv2);o.wTip=[q.x,q.y];
      if(ff){// แนวผลึกน้ำแข็งตามทางหัวขวาน (only while the tip is low: the beat-3 raise left crystals hanging in the sky)
        const th=q.h-GY(q.x,q.y);if(th<1.8)for(let i=0;i<2;i++){const c=rnd(0.07,0.13);iceBit(_cryG,q.x+rnd(-6,6),q.y+rnd(-6,6),Math.max(0.05,th+rnd(-0.25,0.25)),c,c*rnd(2,3.2),c,{life:rnd(0.45,0.7),up:0.03,down:0.3,rx:rnd(-1,1),rz:rnd(-1,1),v:[rnd(-25,25),rnd(-25,25),rnd(-1.5,0.3)],spin:rnd(-4,4)});}
        /* ไม่มีหมอกตาม BA (ผู้ใช้ 2026-11-16) */}
      else{PARTS.push({x:q.x,y:q.y,h:q.h,vx:rnd(-40,40),vy:rnd(-40,40),vh:rnd(-0.5,1),life:0.25,max:0.25,col:Math.random()<0.5?'#ffffff':'#bfeaff',size:rnd(1.4,2.2),g:1});
        /* ไม่มีหมอกตาม BA (ผู้ใช้ 2026-11-16) */}}
    else if(o.wtr){trailStop(o.wtr);trailStop(o.wtr2);o.wtr=o.wtr2=null;
      if(o.wAx&&o.wTip&&!(p.fr&&p.fr[3]&8)){// no floor smash while Frostforge is on (3rd swing = slash down + wave, user 2026-12-08) • ขวานจบท่า: พื้นตรงปลายทางร้าวเป็นน้ำแข็ง + เศษผลึกกระเด็น + ฝุ่นหิมะ
        const [x,y]=o.wTip;dfCracks(x,y,0.06,70,'#bfeaff',1);iceChips(x,y,0.2,8,200,4);burst(x,y,'#eaf8ff',14,160,0.5,2.4,{h:0.3,vh:[1,4],g:6,c2:'#5ab8ff'});
        SHAPES_Q.push({k:'decal',x,y,col:'#e8f6ff',s1:2.4,life:2,op:0.5});if(p.id===NET.myId)shake(2.5);}
      o.wTip=null;}}
  // รอยเท้าผลึกบาง ๆ ใต้ทุกก้าว แล้วแตก/จางไป (ไม่ทิ้งทางยาวแบบไถล)
  if(!p.fl&&!(flags&1)&&pz<0.3){const st=Math.sin(o.walk||0)>0;if(o.stepS!==undefined&&st!==o.stepS){const L=o.legs[st?0:1];_ev.set(0,-0.82,0.05);L.localToWorld(_ev);const q=simOf(_ev);
      iceBit(_hexG,q.x,q.y,0.03,0.17,0.24,1,{rx:-Math.PI/2,mat:frostM(),life:0.9,up:0.04,down:0.5});PARTS.push({x:q.x,y:q.y,h:0.15,vx:rnd(-8,8),vy:rnd(-8,8),vh:0.3,life:0.6,max:0.6,col:'#eef8ff',size:3,g:0,smoke:true,grow:0.8});
      if(Math.random()<0.5)PARTS.push({x:q.x,y:q.y,h:0.08,vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(0.5,1.2),life:0.3,max:0.3,col:'#ffffff',size:1.1,g:4});}
    o.stepS=st;}
  if(o.slamP>0)o.slamP=Math.max(0,o.slamP-dt);
  if(o.slamT>0){o.slamT-=dt;o.slamA=(o.slamA||0)+dt;if(pz<0.2&&o.slamT<1.3)o.slamT=0;else{const W=melee?(ff?o.axe:o.sword):o.tip;for(let i=0;i<2;i++){_ev.set(Math.cos(now/40+i*3.14)*0.12,(melee?-1:1)*(0.2+((now/300+i*0.5)%1)*(melee?1.8:1.2)),Math.sin(now/40+i*3.14)*0.12);W.localToWorld(_ev);const q=simOf(_ev);PARTS.push({x:q.x,y:q.y,h:q.h,vx:0,vy:0,vh:0,life:0.12,max:0.12,col:i?'#bfeaff':'#ffffff',size:2,g:0});}}}
  // ไอเย็นจางๆ ตามใบดาบ
  if(melee&&Math.random()<0.25){(ff?o.axe:o.sword).getWorldPosition(_pw);const s=simOf(_pw);PARTS.push({x:s.x+rnd(-8,8),y:s.y+rnd(-8,8),h:s.h-rnd(0.3,1.6),vx:0,vy:0,vh:-0.3,life:0.6,max:0.6,col:'#e8f6ff',size:1.4,g:0});}
  // Glacier Rend ชาร์จ: ดาบเรืองแสง ไอเย็นดูดเข้า
  if(flags&32){(melee?(ff?o.axe:o.sword):o.tip).getWorldPosition(_pw);const s=simOf(_pw);
    for(let i=0;i<3;i++){const an=rnd(0,6.283),r=rnd(30,55);PARTS.push({x:s.x+Math.cos(an)*r,y:s.y+Math.sin(an)*r,h:s.h-0.8+rnd(-0.8,0.8),vx:-Math.cos(an)*r/0.25,vy:-Math.sin(an)*r/0.25,vh:0,life:0.25,max:0.25,col:i?'#bfeaff':'#ffffff',size:2,g:0});}
    LREQ.push({x:_pw.x,y:_pw.y-0.8,z:_pw.z,col:'#8fe0ff',int:2.5,dist:9});
    if(melee){const W=ff?o.axe:o.sword;for(let i=0;i<3;i++){_ev.set(0,-rnd(0.3,1.9),0);W.localToWorld(_ev);const q=simOf(_ev);PARTS.push({x:q.x,y:q.y,h:q.h,vx:0,vy:0,vh:0,life:0.08,max:0.08,col:i?'#bfeaff':'#ffffff',size:2.6,g:0});}}}
  // โล่อัศวินน้ำแข็ง (แทนโล่ฟองสบู่)
  // Sword Guard: very faint ripple spreading left/right from the sword, fading out to the sides; brighter on a blocked hit
  if(p.sh&&o.grdC){
    if(!o.gwave){const M=frGuardMat();
      // curved like a shield: arc of a cylinder bowed toward the front
      const geo=new THREE.CylinderGeometry(2.2,2.2,1.6,32,1,true,-0.8,1.6);geo.translate(0,0,-2.2);
      o.gwave=new THREE.Mesh(geo,M);o.gwave.frustumCulled=false;o.g.add(o.gwave);}
    const W=o.gwave,[cx,cy,cz,pt]=o.grdC;W.visible=true;W.position.set(cx,cy,cz+0.05);W.rotation.set(-pt,0,0);
    o.grdIn=Math.min(1,(o.grdIn||0)+dt/0.2);o.grdHit=Math.max(0,(o.grdHit||0)-dt*3);
    W.material.uniforms.t.value=now/1000;W.material.uniforms.a.value=(0.2+0.45*o.grdHit)*o.grdIn;W.scale.set(0.7+0.3*o.grdIn+0.15*o.grdHit,1,1);
    if(!(o.swT>0)){o.armL.rotation.x=lerp(o.armL.rotation.x,-0.5,0.3);o.armL.rotation.z=lerp(o.armL.rotation.z,0.7,0.3);}
    if(o.ishield)o.ishield.visible=false;
  }else{if(o.gwave)o.gwave.visible=false;o.grdIn=0;if(!p.sh)o.grdC=null;if(o.shFx){fxStop(o.shFx);o.shFx=null;}if(o.ishield)o.ishield.visible=false;}
  // ไถลน้ำแข็ง
  // Permafrost flight uses this pose too (flags bit 1 forced while p.gl[0]===2, user 2026-12-08)
  // Slide pose (user 2026-11-23): surf stance — body turned side-on, one leg front / one leg back, feet planted,
  // head still looks forward (cursor), arms balance with a little sway. Attacks square the body back up.
  if(flags&1){o.slK=Math.min(1,(o.slK||0)+dt/0.15);const k=o.slK,busy=o.swT>0||o.grDown>0||o.grUp>0;
    o.slTw=lerp(o.slTw||0,busy?0:1,Math.min(1,dt*10));const tw=o.slTw*k,S=window.__SLV||SLIDE_POSE,sw=Math.sin(now/260),sw2=Math.sin(now/410+1);
    o.b.rotation.x=lerp(o.b.rotation.x,p.gl&&p.gl[0]===2?SLIDE_LEAN:0,k);o.b.position.y=(p.gl&&p.gl[0]===2?-0.07:-0.18)*k;o.b.rotation.y=lerp(o.b.rotation.y,S[0],tw);o.b.rotation.z=0.04*sw2*tw;   // Permafrost: slide stance kept + forward lean (rotation.x above, user 2026-12-08)
    // body side-on: spread in the body frame = one foot ahead, one behind along the slide
    o.legs[0].rotation.x=S[1]*k;o.legs[0].rotation.z=S[2]*k;o.legs[1].rotation.x=S[3]*k;o.legs[1].rotation.z=S[4]*k;
    if(p.gl&&p.gl[0]===2){const L=SLIDE_LEAN*k,Y=o.b.rotation.y;for(const g of o.legs){g.rotation.x-=L*Math.cos(Y);g.rotation.z-=L*Math.sin(Y);}}   // Permafrost: legs undo the forward lean so both feet stay on the ice (lean = upper body only, user 2026-12-08)
    if(!busy){o.armL.rotation.x=lerp(o.armL.rotation.x,-0.2+0.12*sw,k);o.armL.rotation.z=lerp(o.armL.rotation.z,1.15+0.18*sw2,k);
      o.armR.rotation.z=lerp(o.armR.rotation.z,o.armR.rotation.z-0.35-0.12*sw2,tw);}
    o.slHead=-S[0]*tw*0.85;
    for(let i=0;i<3;i++)PARTS.push({x:p.x+rnd(-10,10),y:p.y+rnd(-10,10),h:pz+0.1,vx:rnd(-60,60),vy:rnd(-60,60),vh:rnd(0.5,2),life:0.35,max:0.35,col:i?'#ffffff':'#bfeaff',size:1.8,g:4});
    if(Math.random()<0.8)PARTS.push({x:p.x+rnd(-12,12),y:p.y+rnd(-12,12),h:pz+0.12,vx:rnd(-10,10),vy:rnd(-10,10),vh:0.15,life:0.9,max:0.9,col:'#eef8ff',size:6,g:0,smoke:true,grow:0.9,drag:2});
    const lp=o.slLast||[p.x,p.y];if(Math.hypot(p.x-lp[0],p.y-lp[1])>45){dfCracks((p.x+lp[0])/2,(p.y+lp[1])/2,pz+0.06,20,'#bfeaff',0.5);o.slLast=[p.x,p.y];}else if(!o.slLast)o.slLast=[p.x,p.y];
    o.slA=p.a;}
  else{o.slK=0;o.slTw=0;o.slHead=p.sh&&fwOn?-fa.by*0.9:0;}
  frostSlideHead(o);
  if(!(flags&1)&&o.slLast){const a=o.slA||p.a||0;o.slLast=null;PARTS.push({x:p.x,y:p.y,h:pz+0.2,vx:0,vy:0,vh:0.3,life:0.8,max:0.8,col:'#eef8ff',size:8,g:0,smoke:true,grow:1});
    for(let i=0;i<8;i++){const an=a+rnd(-0.5,0.5),v=rnd(150,280);iceBit(_cryG,p.x+Math.cos(a)*14,p.y+Math.sin(a)*14,pz+0.2,0.07,0.12,0.07,{life:0.6,up:0.02,down:0.2,v:[Math.cos(an)*v,Math.sin(an)*v,rnd(2,4)],spin:rnd(-12,12)});}
    for(let i=0;i<10;i++)PARTS.push({x:p.x+Math.cos(a)*16,y:p.y+Math.sin(a)*16,h:pz+0.1,vx:Math.cos(a+rnd(-0.6,0.6))*rnd(120,240),vy:Math.sin(a+rnd(-0.6,0.6))*rnd(120,240),vh:rnd(0.5,2.5),life:0.35,max:0.35,col:i%2?'#ffffff':'#bfeaff',size:1.6,g:6});}
  // แช่แข็งตัวเอง
  if(flags&2){
    // ผู้ใช้ 2026-10-23 เลือกแบบ 4 (แก้วปริซึม) = assets/fx/frost/cryoshell — เปลือกเดิม (ทรงยี่สิบหน้า) เหลือไว้เป็นสำรองถ้าเล่นไฟล์ไม่ได้
    if(!o.cryoFx)o.cryoFx=fxPlay('frost/cryoshell',{x:p.x,y:p.y,h:pz,a:p.a||0,follow:p.id});
    if(!o.cryoM){o.cryoM=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),iceMat(0.6,'#4aa0d8'));o.g.add(o.cryoM);}
    if(!o.cryoM.visible)o.cryoGrow=0;o.cryoGrow=Math.min(1,(o.cryoGrow||0)+dt/0.35);const gk=1-Math.pow(1-o.cryoGrow,3);
    o.cryoM.visible=!o.cryoFx;o.cryoM.scale.set(0.95*(0.6+0.4*gk),1.45*gk+0.01,0.95*(0.6+0.4*gk));o.cryoM.position.y=1.15*gk;o.cryoM.rotation.y=now/3000;
    if(o.cryoGrow<1)for(let i=0;i<4;i++){const an=rnd(0,6.283);PARTS.push({x:p.x+Math.cos(an)*22,y:p.y+Math.sin(an)*22,h:pz+2.4*gk*rnd(0.6,1),vx:0,vy:0,vh:0,life:0.25,max:0.25,col:'#ffffff',size:2,g:0});}
    {const pl=0.5+0.5*Math.sin(now/260);LREQ.push({x:tx(p.x),y:pz+1.2,z:tz(p.y),col:'#9fe8ff',int:1.2+2*pl,dist:6});if(Math.random()<0.3)PARTS.push({x:p.x+rnd(-6,6),y:p.y+rnd(-6,6),h:pz+1.2,vx:0,vy:0,vh:0,life:0.4,max:0.4,col:'#dff6ff',size:3+3*pl,g:0});}
    if(Math.random()<0.4)PARTS.push({x:p.x+rnd(-20,20),y:p.y+rnd(-20,20),h:pz+rnd(0.3,2.4),vx:0,vy:0,vh:0.3,life:0.7,max:0.7,col:'#7dff9a',size:1.6,g:-0.5});
  }else{if(o.cryoM)o.cryoM.visible=false;if(o.cryoFx){fxKill(o.cryoFx);o.cryoFx=null;}}
  if(!(flags&4)&&o.auraR)o.auraR.visible=o.auraD.visible=false;
  if(!(flags&4)&&o.auraTr){o.auraTr.forEach(trailStop);o.auraTr=null;}
  if(flags&4){
    for(let i=0;i<4;i++){const an=now/260+i*1.571,r=24+6*Math.sin(now/300+i),hh=pz+0.3+((now/600+i*0.25)%1)*2.2;PARTS.push({x:p.x+Math.cos(an)*r,y:p.y+Math.sin(an)*r,h:hh,vx:-Math.sin(an)*r*4,vy:Math.cos(an)*r*4,vh:0.6,life:0.25,max:0.25,col:i%2?'#ffffff':'#cfefff',size:i%2?1.6:2.4,g:0});}
    if(Math.random()<0.12){const an=rnd(0,6.283);PARTS.push({x:p.x+Math.cos(an)*26,y:p.y+Math.sin(an)*26,h:pz+rnd(0.1,0.5),vx:-Math.sin(an)*90,vy:Math.cos(an)*90,vh:0.2,life:0.6,max:0.6,col:'#cfe6fa',size:4,g:0,smoke:true,grow:0.6,drag:1});}   // หมอกต่ำแค่ข้อเท้า (เดิมสูงถึงอก บังกล้องจนขาว)
    if(Math.floor(now/600)!==o.auP){o.auP=Math.floor(now/600);ring(p.x,p.y,'#7cc4ff',120,0.5,pz+0.08);}
    o.auOn=1;}
  else if(o.auOn){o.auOn=0;for(let i=0;i<24;i++){const an=rnd(0,6.283),r=rnd(60,140);PARTS.push({x:p.x+Math.cos(an)*r,y:p.y+Math.sin(an)*r,h:pz+rnd(0.3,2),vx:-Math.cos(an)*r*2.2,vy:-Math.sin(an)*r*2.2,vh:0,life:0.45,max:0.45,col:i%2?'#ffffff':'#bfeaff',size:2,g:0,drag:0});}
    smoke(p.x,p.y,pz+0.8,10,'#eef8ff',1,7,40);}
  // ออร่าเยือกแข็ง (ขอบวงบนพื้นให้เห็นระยะ)
  if(flags&4){
    if(!o.auraR){
      o.auraR=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:hdr('#f0f6ff',1.3),transparent:true,opacity:0.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
      for(let i=0;i<20;i++){const seg=new THREE.Mesh(new THREE.RingGeometry(0.93,1,6,1,i/20*Math.PI*2,Math.PI*2/20*0.55),m);seg.rotation.x=-Math.PI/2;o.auraR.add(seg);}
      for(let i=0;i<6;i++){const f=new THREE.Mesh(new THREE.OctahedronGeometry(0.035,0),m);const a=i/6*Math.PI*2;f.position.set(Math.cos(a),0.6,Math.sin(a));f.userData.a=a;o.auraR.add(f);}
      o.auraR.scale.set(180*S3,1,180*S3);o.g.add(o.auraR);
      o.auraD={visible:false};}
    o.auraR.visible=o.auraD.visible=true;o.auraR.position.y=0.07;o.auraR.rotation.y=-o.g.rotation.y+now/900;
    // Frostbite Aura (ผู้ใช้ 2026-11-15): ลมน้ำแข็งหมุนรอบตัวเบา ๆ 3 สาย + ประกายนิดหน่อย + ควันบางมาก (พื้นเหมือนเดิม)
    {if(!o.auraTr)o.auraTr=[0,1,2].map(()=>trailNew({col:'#e8f8ff',col2:'#5ab8ff',w:0.09,life:0.55,k:1.2}));o.g.updateWorldMatrix(true,false);
      for(let k=0;k<3;k++){const an=now/420+k*2.094,rr=1.35+0.15*Math.sin(now/600+k),yy=0.45+k*0.55+0.25*Math.sin(now/500+k*1.7);_tv1.set(Math.cos(an)*rr,yy,Math.sin(an)*rr);o.g.localToWorld(_tv1);trailPoint(o.auraTr[k],_tv1.x,_tv1.y,_tv1.z);
        if(Math.random()<0.25){const q=simOf(_tv1);PARTS.push({x:q.x,y:q.y,h:q.h,vx:0,vy:0,vh:0.2,life:0.35,max:0.35,col:'#ffffff',size:1.4,g:0});}}}
    if(Math.random()<0.04){const an=rnd(0,6.283),rr=rnd(60,140);PARTS.push({x:p.x+Math.cos(an)*rr,y:p.y+Math.sin(an)*rr,h:pz+0.15,vx:0,vy:0,vh:0.1,life:1,max:1,col:'#d6ecff',size:4,g:0,smoke:true,grow:0.5});}}
  // อัลติ Mirror Legion: อาวุธน้ำแข็งลอยเพิ่ม 2 เล่ม (ซ้าย/ขวา เยื้องหน้า = จุดที่ host ฟันซ้ำ 50%) ทำท่าเดียวกับเล่มหลักทุกจังหวะ
  frostCrown(o,!!(flags&16),dt,now);
  if(flags&16){
    if(!o.fwx)o.fwx=FWA.map(()=>{const w=fwWeapons();w.g.visible=false;o.g.add(w.g);return w;});
    o.fwx.forEach((c,i)=>{const A=FWA[i];
      if(!!c.sword.userData.file!==!!o.sword.userData.file)for(const k of ['sword','axe']){const old=c[k],nw=k==='sword'?makeIceSword():makeIceAxe();nw.position.set(0,0,0);c.g.add(nw);c.g.remove(old);disposeTree(old);c[k]=nw;}
      c.sword.visible=!ff;c.axe.visible=!!ff;
      {const sk=1-Math.pow(1-(c.born||0),3);c.g.position.set(o.fw.g.position.x+A[0]*sk,o.fw.g.position.y+A[1]*sk,o.fw.g.position.z+A[2]*sk);}c.g.quaternion.copy(o.fw.g.quaternion);   // เล่มเสริมแยกออกจากเล่มหลัก
      if(!c.on){c.on=1;c.born=0;c.endT=0;c.g.updateWorldMatrix(true,false);_tv1.set(0,-1,0);c.g.localToWorld(_tv1);const q=simOf(_tv1);burst(q.x,q.y,'#dff6ff',10,160,0.4,2,{h:q.h,vh:[1,4],g:2});
        // เศษผลึกพุ่งเข้ามาประกอบเป็นใบอาวุธ
        for(let j=0;j<14;j++){const an=rnd(0,6.283),r=rnd(60,110),sx=q.x+Math.cos(an)*r,sy=q.y+Math.sin(an)*r,hh=Math.max(0.2,q.h+rnd(-1.2,1.2));iceBit(_plateG,sx,sy,hh,0.16,0.16,0.1,{life:0.3,up:0.03,down:0.08,v:[(q.x-sx)/0.28,(q.y-sy)/0.28,(q.h-hh)/0.28],spin:rnd(-8,8)});}}
      c.born=Math.min(1,c.born+dt*2.2);c.g.scale.setScalar(FWS*(0.2+0.8*(1-Math.pow(1-c.born,3))));c.g.visible=fwOn;
      // หางแสงของเล่มเสริม (ตามท่าเดียวกับเล่มหลัก)
      if(fwOn&&o.fwStrike){const W=ff?c.axe:c.sword;W.updateMatrix();o.g.updateWorldMatrix(true,false);
        if(false&&!c.tr)c.tr=trailNew({sweep:true,col:ff?'#d8ecff':'#e8f8ff',col2:ff?'#1a52c8':'#54c2ff',life:ff?0.24:0.16,k:ff?0.9:1.0});
        const ns=o.fwSub?3:1;for(let j=1;j<=ns;j++){const M=fwMat(o,W,ns>1?fwSwing(FWT,o.swC,ff,lerp(o.fwKs[0],o.fwKs[1],j/ns)):FWP,A);
          _tv1.set(0,ff?-1.0:-0.3,0).applyMatrix4(M);_tv2.set(0,-2.05,0).applyMatrix4(M);trailPoint(c.tr,_tv1.x,_tv1.y,_tv1.z,_tv2.x,_tv2.y,_tv2.z);}}
      else if(c.tr){trailStop(c.tr);c.tr=null;}});
  }else if(o.fwx){o.fwx.forEach(c=>{if(c.tr){trailStop(c.tr);c.tr=null;}
      if(c.on&&!c.endT){c.endT=0.35;}c.on=0;
      if(c.endT>0){c.endT-=dt;c.g.updateWorldMatrix(true,false);_tv1.set(0,-1,0);c.g.localToWorld(_tv1);const q=simOf(_tv1);
        // รอยร้าวแล่นทั่วใบ แล้วแตกเป็นเกล็ดน้ำแข็ง
        if(Math.random()<0.7){const an=rnd(0,6.283);FX.bolt(q.x,q.y,q.h,q.x+Math.cos(an)*rnd(10,25),q.y+Math.sin(an)*rnd(10,25),q.h+rnd(-0.9,0.9),0.15,'#ffffff');}
        if(c.endT<=0){c.g.visible=false;c.endT=0;for(let j=0;j<26;j++){const an=rnd(0,6.283),v=rnd(40,160);PARTS.push({x:q.x+rnd(-10,10),y:q.y+rnd(-10,10),h:q.h+rnd(-1,1),vx:Math.cos(an)*v,vy:Math.sin(an)*v,vh:rnd(-0.5,2),life:rnd(0.5,0.9),max:0.9,col:j%3===0?'#ffffff':j%3===1?'#dff6ff':'#9fe0ff',size:rnd(1.4,2.4),g:2.5,drag:1});}
          iceChips(q.x,q.y,Math.max(0.3,q.h),6,120,3);}}
      else c.g.visible=false;});}
}

// beat-3 chop lands (user 2026-12-09): floor cracks + ice chips + snow at the blade tip, flash, shake / hit-stop for the caster
function frostChopImpact(o,p,ff){const W=ff?o.axe:o.sword;if(!W)return;W.updateWorldMatrix(true,false);_tv2.set(0,-2.05,0).applyMatrix4(W.matrixWorld);const q=simOf(_tv2),x=q.x,y=q.y;
  // no floor stomp (cracks/chips/burst/shake) — slash only (user 2026-12-08)
  snd('whoosh',{x,y,vol:0.6});   // the old floor-slam efx carried beat 3's only sound
  for(let i=0;i<8;i++)PARTS.push({x:x+rnd(-20,20),y:y+rnd(-20,20),h:rnd(0.2,1.2),vx:rnd(-40,40),vy:rnd(-40,40),vh:rnd(0.5,1.6),life:rnd(0.8,1.3),max:1.3,col:'#9fe0ff',size:rnd(3,4.5),g:0.6,drag:2,sh:5,rot:rnd(0,6.283),vr:rnd(-2,2)});
  FX.flashSprite(x,y,0.5,'#cff6ff',0.3,2.2,0.1,1.8);
  FX.flashSprite(x,y,1.0,'#ffffff',0.16,6,0.06,2.6);FX.flashLight(x,y,1,'#9fe8ff',5,18,0.25);   // impact flash at the blade (user 2026-12-09: beat 3 felt soft)
  const a=p.ang||0;fw3Wind(x,y,Math.max(0.15,q.h-GY(x,y)),a);   // air-pressure lines + snow dust where the blade stops (user 2026-12-09: no shock ring)
  for(let i=0;i<16;i++){const an=a+rnd(-0.5,0.5),sp=rnd(150,420);PARTS.push({x:x,y:y,h:rnd(0.3,1.6),vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0.5,3),life:rnd(0.3,0.6),max:0.6,col:i%3?'#bff4ff':'#ffffff',size:rnd(1.8,3),g:3,drag:3,sh:i%2?4:0,rot:rnd(0,6),vr:rnd(-6,6)});}   // frost spray forward
  if(p.id===NET.myId){shake(5);screenKick(0.45);screenFlash('#dff8ff',0.1,0.08);camDip(0.35,0.3);}   /* hit-stop only when it connects (efx fw3hit) */
}