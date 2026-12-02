// Lightning bow (replaces Railgun, user 2026-11-10): crystalline lightning bow in the left hand, 1.8 s draw, near-instant arrow.
const SB_FULL=1.8;
let _sbShard=null;
function sbShard(){if(_sbShard)return _sbShard;const s=new THREE.Shape();s.moveTo(0,-.05);s.bezierCurveTo(.22,-.17,.68,-.13,1,.02);s.bezierCurveTo(.74,.08,.34,.13,0,.05);s.closePath();_sbShard=new THREE.ShapeGeometry(s,10);_sbShard.userData.keep=true;return _sbShard;}
function sbMat(c,k,o=1){const m=new THREE.MeshBasicMaterial({color:hdr(c,k),transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});return m;}
function sbJag(a,b,n,amp,V3){const P=[],d=b.clone().sub(a);for(let i=0;i<n;i++){const u=i/(n-1),e=Math.sin(Math.PI*u)*amp;P.push(a.clone().addScaledVector(d,u).add(V3((Math.random()-.5)*e,(Math.random()-.5)*e,(Math.random()-.5)*e)));}return P;}
// Bow design: two jagged lightning-bolt blades with fanned spikes, faces turned to the shooter so they read from behind; a spinning charge ring at the grip; the string and the arrow are live lightning.
const SB_TIP={y:.46,z:1.24};
let _sbBlade=null;
function sbBlade(){if(_sbBlade)return _sbBlade;const s=new THREE.Shape(),P=[[0,.07],[.44,.12],[.33,.0],[.86,.09],[.74,-.04],[1.3,.0],[.62,-.2],[.72,-.08],[.24,-.15],[.32,-.04],[0,-.08]];s.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)s.lineTo(P[i][0],P[i][1]);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false,steps:1});g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0)));g.translate(0,-.025,0);g.userData.keep=true;_sbBlade=g;return g;}
function sbMake(o){
  const F=natFx(),{V3,Tube,ADD,glow,GLOWT}=F,g=new THREE.Group();g.position.set(0,-.62,.02);o.armR.add(g);
  const gold=sbMat('#ffcc14',1),lemon=sbMat('#fff06a',1.15),cy=sbMat('#28d8ff',1.1),core=sbMat('#fffbd8',1.3);
  const blade=(par,m,x,y,z,sc,rx=0,ry=0)=>{const q=new THREE.Mesh(sbBlade(),m);q.position.set(x,y,z);q.scale.set(sc,1,sc);q.rotation.set(rx,ry,0);q.frustumCulled=false;par.add(q);return q;};
  const limbs=[];
  for(const s of [-1,1]){const L=new THREE.Group();L.position.z=s*.1;L.rotation.x=-s*.36;L.scale.z=s;g.add(L);limbs.push(L);
    blade(L,gold,0,0,0,1);blade(L,cy,0,-.05,.02,.74);blade(L,lemon,0,.04,.06,.52);
    blade(L,gold,.02,0,.18,.55,0,.62);blade(L,gold,-.02,0,.18,.55,0,-.62);blade(L,cy,.05,.02,.5,.36,0,.75);blade(L,cy,-.05,.02,.5,.36,0,-.75);}
  const ring=new THREE.Group();g.add(ring);{const t=new THREE.Mesh(new THREE.TorusGeometry(.2,.022,6,28),lemon);t.frustumCulled=false;ring.add(t);t.rotation.x=Math.PI/2;for(let i=0;i<4;i++){const d=new THREE.Mesh(new THREE.OctahedronGeometry(.06,0),i%2?cy:core);d.position.set(Math.cos(i*Math.PI/2)*.28,0,Math.sin(i*Math.PI/2)*.28);d.scale.y=1.8;d.frustumCulled=false;ring.add(d);}}
  {const d=new THREE.Mesh(new THREE.OctahedronGeometry(.12,0),core);d.scale.set(.7,1.4,.7);d.frustumCulled=false;g.add(d);}
  const arcMat=ADD('#ffffff',{vertexColors:true}),T=(n,s)=>{const m=Tube(n,s,arcMat,g);m.castShadow=false;return m;},strA=T(12,4),strB=T(12,4);
  const arrow=new THREE.Group();g.add(arrow);const hm=sbMat('#fff06a',1.1),hs=new THREE.Shape();hs.moveTo(0,-.72);hs.lineTo(.3,.08);hs.lineTo(.09,.0);hs.lineTo(.14,.2);hs.lineTo(0,.06);hs.lineTo(-.14,.2);hs.lineTo(-.09,.0);hs.lineTo(-.3,.08);hs.closePath();const hg=new THREE.ShapeGeometry(hs),h1=new THREE.Mesh(hg,hm);h1.position.y=-1.5;h1.scale.set(.42,.72,.42);h1.frustumCulled=false;arrow.add(h1);const h2=h1.clone();h2.rotation.y=Math.PI/2;arrow.add(h2);
  const shaftA=Tube(12,5,arcMat,arrow),shaftB=Tube(12,4,arcMat,arrow);shaftA.castShadow=shaftB.castShadow=false;
  const halo=glow(GLOWT,.9,arrow);halo.position.y=-1.5;
  const cyanGlow=glowMat('#68eaff').map;
  const ready=new THREE.Mesh(new THREE.RingGeometry(.85,1,40),sbMat('#ffc13a',1,.9));
  ready.position.y=-1.52;ready.rotation.x=Math.PI/2;ready.visible=false;arrow.add(ready);
  const arcs=Array.from({length:12},()=>{const m=T(10,4);m.visible=false;return m;});
  const hide=o.tip.parent.children.filter(c=>c!==o.tip&&c!==g),bodyMat=ADD('#ffffff',{vertexColors:true}),body=Array.from({length:8},()=>{const m=Tube(10,4,bodyMat,o.g);m.castShadow=false;return m;});g.scale.setScalar(.001);
  return {g,limbs,ring,strA,strB,arrow,hm,h1,h2,shaftA,shaftB,halo,cyanGlow,warmGlow:GLOWT,ready,readyAge:null,arcs,body,hide,mats:[gold,lemon,cy,core],T:0,V3,age:0};
}
// ผู้ใช้ 2026-11-11: ง้างธนู แขนท่อนล่างเคยทะลุตัว → มือดึงสายค้างข้างคาง หน้าอก ศอกชี้ไปด้านหลัง-ออกข้าง (IK สองข้อบนกระดูกจริง ดู stormBowForearm)
const SB_START=new THREE.Vector3(0.04,1.52,0.6),SB_ANCHOR=new THREE.Vector3(0.08,1.66,0.29),SB_POLE=new THREE.Vector3(1,0.2,-0.3).normalize();   // พิกัด o.b: มือจับสายหน้าอก → ข้างคาง (นอกผ้าพันคอ/หัว) • ศอกกางออกข้างและยกสูง (ไม่เข้าอก)
function stormBowView(o,p,dt,now){
  const M=p.sm,R=M&&(M[3]&16)&&p.al&&!p.dn?M[6]:null;
  if(!R&&o.sb&&o.sbRel!==undefined){o.sbRel+=dt;const t=o.sbRel,T=.42,k=natEase(natPhase(t,0,.03))*(1-natEase(natPhase(t,.16,T))),snap=Math.exp(-13*t);   // release: the string hand flies back, the bow arm kicks, the whole body rocks
    if(t>=T){o.sbRel=undefined;}else{const side=1.22*(1-natEase(natPhase(t,.2,T))),aimY=-side,B=o.sb;B.g.visible=true;B.g.scale.setScalar(1-natEase(natPhase(t,.22,T)));B.arrow.visible=false;for(const h of B.hide)h.visible=false;o.b.rotation.y+=side;o.b.rotation.x+=-.34*snap-.1;o.b.position.z-=.2*snap;o.b.position.y-=.1;o.legs[0].rotation.x+=.42*(1-natPhase(t,.2,T));o.legs[1].rotation.x+=-.42*(1-natPhase(t,.2,T));o.armR.rotation.set(-1.57-.42*snap,aimY,-.02);o.armL.rotation.set(-1.75,.42+.75*snap,.3+.3*snap);o.sbDraw=.8*(1-natPhase(t,.1,T));return;}}
  if(!R&&o.sbRel===undefined&&o.armR.rotation.order!=='XYZ'){o.armR.rotation.order=o.armL.rotation.order='XYZ';}
  if(!R){o.sbDraw=0;o.sbArmIn=0;if(o.sb){o.sb.arrow.visible=false;o.sb.g.visible=false;o.sb.age=0;o.sb.drawIn=0;o.sb.readyAge=null;o.sb.ready.visible=false;o.sb.g.scale.setScalar(.001);for(const h of o.sb.hide)h.visible=true;for(const b of o.sb.body)b.visible=false;}return;}
  if(!o.sb)o.sb=sbMake(o);
  const B=o.sb,V3=B.V3,god=!!(M[3]&4);B.g.visible=true;
  if(B.cyan!==god){
    B.cyan=god;
    const colors=god?['#22d9ff','#6cecff','#28d8ff','#d2fbff']:['#ffcc14','#fff06a','#28d8ff','#fffbd8'];
    B.mats.forEach((m,i)=>m.color.copy(hdr(colors[i],[1,1.15,1.1,1.3][i])));
    B.halo.material.map=god?B.cyanGlow:B.warmGlow;
    B.halo.material.color.set(god?'#68eaff':'#ffffff');
    B.ready.material.color.set(god?'#3ddfff':'#ffc13a');
  }
  const left=Math.max(0,R[1]),max=R[3]||SB_FULL,k=clamp(1-left/max,0,1),drawing=R[5]===undefined?k>0:!!R[5],full=drawing&&left===0,ap=R[4]||0;
  B.age+=dt;B.drawIn=lerp(B.drawIn||0,drawing?1:0,Math.min(1,dt*15));
  const intro=natEase(natPhase(B.age,0,.42)),armIn=natEase(natPhase(B.age,.28,.55))*B.drawIn,draw=natEase(k);
  for(const h of B.hide)h.visible=intro<.5;
  for(const b of B.body)b.visible=drawing;
  B.arrow.visible=drawing;
  B.g.scale.setScalar(Math.max(.001,natOut(natPhase(B.age,.1,.5))));
  // Archer's stance: side-on with the bow shoulder toward the target, feet apart, bow arm locked at shoulder height, draw elbow lifted behind the line of the arrow, hand anchored at the jaw.
  const side=1.22*armIn,aimY=-side,lean=-.1*draw*armIn;o.armR.rotation.order=o.armL.rotation.order='YXZ';   // หมุนแขนแบบ หันก่อนแล้วยก: แขนชี้ตรงเป้าจริง (เดิม XYZ = y กลายเป็นบิดแขน ธนูเอียงทะลุตัว — ผู้ใช้ 2026-11-10)
  o.b.rotation.y+=side;o.b.rotation.x+=(-ap*.3+lean)*armIn;o.b.rotation.z+=.1*armIn*draw;o.b.position.y-=.1*armIn*(.5+.5*draw);
  o.legs[0].rotation.x+=.42*armIn;o.legs[1].rotation.x+=-.42*armIn;
  o.armR.rotation.set(lerp(lerp(-.2,-.85,intro),-1.57-ap*.9,armIn),aimY,lerp(lerp(.1,-.65,intro),-.02,armIn));
  o.armL.rotation.set(lerp(o.armL.rotation.x,lerp(-1.49,-1.93,draw)-ap*.9,armIn),lerp(0,lerp(aimY+.33,aimY+.56,draw),armIn),lerp(o.armL.rotation.z,0,armIn));   /* มือเริ่มจับสายหน้าอก → ดึงขึ้นมาข้างคาง ไม่ทะลุตัว (ผู้ใช้ 2026-11-11) */   // มือดึงสาย: ยื่นไปจับสายหน้าอก แล้วดึงกลับมาที่กราม ศอกยกไปหลัง
  o.sbDraw=draw*armIn;
  // ผู้ใช้ 2026-11-11: มือดึงสายเคยทะลุตัว → มือง้างค้างที่ข้างคาง ด้านหน้าอก (ไม่เข้าตัว) แล้วให้ลูกธนู/สายวิ่งจากคันธนูมาที่มือจริง
  const nock=SB_TIP.y+.95*draw,nk=B.V3(0,nock,0),wN=armIn*natEase(clamp(draw*1.6,0,1));
  o.sbIK=draw;o.sbArmIn=armIn;if(o.sbHandW&&wN>.01&&B.g.scale.x>.2)nk.lerp(B.g.worldToLocal(o.sbHandW.clone()),wN);   // มือจริงจากเฟรมก่อน (IK ทำหลัง rigSync)
  B.arrow.position.copy(nk);B.arrow.quaternion.setFromUnitVectors(B.V3(0,-1,0),nk.clone().negate().normalize());B.nk=nk;B.arrow.scale.setScalar(full?1.3:lerp(.9,1.08,k));B.ring.rotation.y+=dt*(4+9*k);B.ring.scale.setScalar(.8+.5*k);
  if(full&&B.readyAge===null){
    B.readyAge=0;
    const tip=simOf(B.ready.getWorldPosition(V3()));
    stormDomeReadyFX(tip.x,tip.y,tip.h-GY(tip.x,tip.y),0.82,god);
  }
  const readyPhase=full?Math.min(1,B.readyAge/.32):1,flash=(1-readyPhase)**2;
  B.ready.visible=readyPhase<1;
  if(B.ready.visible){
    B.ready.scale.setScalar(lerp(.15,.85,natOut(readyPhase)));
    B.ready.material.opacity=.92*(1-readyPhase);
  }
  B.readyAge=full?Math.min(.32,B.readyAge+dt):null;
  B.halo.scale.setScalar(full?.95+.11*Math.sin(now*.03)+flash*.52:lerp(.32,.6,k));
  B.halo.material.opacity=full?.5+flash*.22:.3;
  const pulse=full?1+.08*Math.sin(now*.03):.92;for(const m of B.mats)m.opacity=clamp(pulse,.2,1);B.hm.color.set(god?(full?'#c9faff':'#39dfff'):(full?'#fff8c0':'#ffe84a')).multiplyScalar(full?1.5+.55*flash:1.05);
  B.T-=dt;if(B.T<=0){B.T=.04;const cY=new THREE.Color(god?'#23d9ff':'#ffd21f'),cW=new THREE.Color(god?'#bdf8ff':'#fff6b0'),cC=new THREE.Color('#2fe0ff'),nk=B.nk.clone();
    for(const [str,s] of [[B.strA,1],[B.strB,-1]]){const P=sbJag(V3(0,SB_TIP.y,s*SB_TIP.z),nk,12,.09,V3);str.set(P,()=>.018,(u,c)=>c.copy(full?cC:cW).multiplyScalar(1.05));}
    B.shaftA.set(sbJag(V3(0,0,0),V3(0,-1.5,0),12,full?.15:.09,V3),()=>full?.045:.03,(u,c)=>c.copy(cW).multiplyScalar(1.15));B.shaftB.set(sbJag(V3(0,0,0),V3(0,-1.5,0),12,full?.26:.14,V3),()=>full?.022:.012,(u,c)=>c.copy(full?cC:cY).multiplyScalar(1.1));
    B.body.forEach((a,i)=>{const b=i/8*6.283+now*.004,r=.5+Math.random()*.22,h=.3+Math.random()*1.45,A=V3(Math.cos(b)*r,h,Math.sin(b)*r),E=V3(Math.cos(b+.7)*(r+.1),h+(Math.random()-.5)*.8,Math.sin(b+.7)*(r+.1)),Q=sbJag(A,E,10,.16,V3),col=i%3?cY:cC;a.set(Q,()=>.015,(u,c)=>c.copy(col).multiplyScalar(.9));});
    const tot=drawing?(full?12:5):2;B.arcs.forEach((a,i)=>{a.visible=i<tot;if(!a.visible)return;let A,E;if(i<5){const s=i%2?1:-1,t=Math.random();A=V3((Math.random()-.5)*.18,.05+SB_TIP.y*t,s*(.12+SB_TIP.z*t));E=A.clone().add(V3((Math.random()-.5)*.6,(Math.random()-.5)*.4,s*Math.random()*.6));}else{const u=Math.random()*.85;A=V3(0,nock-1.5*u,0);E=V3((Math.random()-.5)*.5,nock-1.5*(u+.15),(Math.random()-.5)*.5);}const col=full&&i>=5?cC:i%3===0?cC:cY,Q=sbJag(A,E,10,.2,V3);a.set(Q,()=>full?.03:.018,(u,c)=>c.copy(col).multiplyScalar(1.05));});}
}
// IK สองข้อบนกระดูก upper_arm_L / forearm_L: มือไล่จากท่าจับสาย (k=0) ไปค้างที่ SB_ANCHOR (k=1) ศอกไปทาง SB_POLE
const _ikS=new THREE.Vector3(),_ikE=new THREE.Vector3(),_ikH=new THREE.Vector3(),_ikT=new THREE.Vector3(),_ikP=new THREE.Vector3(),_ikD=new THREE.Vector3(),_ikA=new THREE.Vector3(),_ikQ=new THREE.Quaternion(),_ikQ2=new THREE.Quaternion();
function sbAim(bone,from,to,cur){   // หมุนกระดูก (พิกัดโลก) ให้ทิศ from→cur กลายเป็น from→to
  _ikA.subVectors(cur,from).normalize();_ikD.subVectors(to,from).normalize();_ikQ.setFromUnitVectors(_ikA,_ikD);
  bone.parent.getWorldQuaternion(_ikQ2);const pinv=_ikQ2.clone().invert();bone.getWorldQuaternion(_ikQ2);bone.quaternion.copy(pinv.multiply(_ikQ.multiply(_ikQ2)));bone.updateMatrixWorld(true);}
function stormBowForearm(o){const w=o.sbArmIn||0;if(w<=.02){o.sbHandW=null;return;}
  if(o.sbFa===undefined){const u=o.g.getObjectByName('upper_arm_L'),f=o.g.getObjectByName('forearm_L'),h=o.g.getObjectByName('hand_L');o.sbFa=u&&f&&h?{u,f,h}:null;}if(!o.sbFa)return;
  const {u,f,h}=o.sbFa;u.updateMatrixWorld(true);
  u.getWorldPosition(_ikS);f.getWorldPosition(_ikE);h.getWorldPosition(_ikH);
  const l1=_ikS.distanceTo(_ikE),l2=_ikE.distanceTo(_ikH),k=o.sbIK||0;
  _ikT.lerpVectors(SB_START,SB_ANCHOR,k);o.b.localToWorld(_ikT);if(w<1)_ikT.lerpVectors(_ikH,_ikT,w);   // เป้ามือ: จับสายหน้าอก → ข้างคาง
  _ikD.subVectors(_ikT,_ikS);const D=Math.min(_ikD.length(),l1+l2-1e-3);_ikD.normalize();_ikT.copy(_ikS).addScaledVector(_ikD,D);
  const a=(l1*l1-l2*l2+D*D)/(2*D),hh=Math.sqrt(Math.max(0,l1*l1-a*a));
  _ikP.copy(SB_POLE).transformDirection(o.b.matrixWorld);_ikP.addScaledVector(_ikD,-_ikP.dot(_ikD)).normalize();
  const El=_ikA.copy(_ikS).addScaledVector(_ikD,a).addScaledVector(_ikP,hh).clone();
  sbAim(u,_ikS,El,_ikE);f.getWorldPosition(_ikE);h.getWorldPosition(_ikH);sbAim(f,_ikE,_ikT,_ikH);
  o.sbHandW=h.getWorldPosition(new THREE.Vector3());}
function stormBowFx(ev){
  const pale=ev.g?'#bdf8ff':'#fff6c0',accent=ev.g?'#23d9ff':'#ffd84a';
  const F=natFx(),{V3,Tube,ADD,sparks,ring,T}=F,o=ev.id!=null?PM3.get(ev.id):null,mine=ev.id===NET.myId,end=natWorld(ev.x2,ev.y2,ev.h2),st=o?o.armR.localToWorld(V3(0,-1.3,0)):natWorld(ev.x,ev.y,ev.h);
  if(o){o.sb&&(o.sb.T=0);o.sbRel=0;}
  snd('boom',{x:ev.x,y:ev.y,vol:1});snd('zap',{x:ev.x2,y:ev.y2,vol:1});
  if(mine){shake(24);hitStop(.05);}else shake(6);
  const mat=ADD('#ffffff',{vertexColors:true}),core=Tube(24,6,mat),arcs=[Tube(20,4,mat),Tube(20,4,mat),Tube(20,4,mat)],all=[core,...arcs];all.forEach(m=>{m.castShadow=false;});
  const c1=new T.Color(pale),c2=new T.Color(accent),cy=new T.Color('#7df2ff');sparks(st,18,6,pale,'#7df2ff',{dir:end.clone().sub(st).normalize().multiplyScalar(6),life:.5,size:1.5});
  const L=.17;F.clip(L,t=>{const f=1-t/L,P=[];for(let i=0;i<24;i++)P.push(st.clone().lerp(end,i/23));core.set(P,u=>(.17*(1-u*.35))*f+.015,(u,c)=>c.copy(c1).lerp(c2,u).multiplyScalar(1.15*f));arcs.forEach((a,j)=>{const Q=sbJag(st,end,20,1.1,V3);a.set(Q,()=>.035*f+.008,(u,c)=>c.copy(j===1?c2:cy).multiplyScalar(1.05*f));});},()=>{all.forEach(m=>F.drop(m));mat.dispose();});
  if(!ev.hit)return;
  impactFrame(.7,ev.x2,ev.y2,ev.h2,.09,ev.id);
  later(.04,()=>{const G2=natFx(),{V3:V,Tube:Tb,ADD:Ad,sparks:sp,T:TH}=G2,top=end.clone().add(V((Math.random()-.5)*3,34,(Math.random()-.5)*3)),m2=Ad('#ffffff',{vertexColors:true}),bolts=[Tb(24,6,m2),Tb(20,4,m2),Tb(20,4,m2)],y1=new TH.Color(pale),c3=new TH.Color('#7df2ff'),P0=sbJag(top,end,24,3.2,V);bolts.forEach(b=>b.castShadow=false);G2.O.y=end.y;natShock(end,accent,8,.42,.55);natShock(end,'#7df2ff',4,.3,.5);sp(end,34,6.5,pale,'#7df2ff',{dir:V(0,2.4,0),life:.75,size:1.5});snd('zap',{x:ev.x2,y:ev.y2,vol:1});
    const Ls=.34;G2.clip(Ls,t=>{const f=1-t/Ls;bolts[0].set(P0,u=>.24*f+.02,(u,c)=>c.copy(y1).multiplyScalar(1.1*f));for(let i=1;i<3;i++)bolts[i].set(sbJag(top,end,20,5,V),()=>.05*f+.01,(u,c)=>c.copy(c3).multiplyScalar(f));},()=>{bolts.forEach(b=>G2.drop(b));m2.dispose();});});
}

// Thunder staff (replaces Speed Siphon, user 2026-11-10): lightning extends the wand; basic attack becomes a wide slash wave.
function sbStaffAxis(o){const P=o.tip.parent,v=o.tip.position.clone();if(v.lengthSq()<1e-6)v.set(0,1,0);return {P,dir:v.normalize()};}
function sbStaffMake(o){
  const F=natFx(),{V3,Tube,ADD}=F,{P,dir}=sbStaffAxis(o),g=new THREE.Group();g.position.copy(o.tip.position).multiplyScalar(.62);g.quaternion.setFromUnitVectors(V3(0,1,0),dir);P.add(g);
  {const ws=P.getWorldScale(V3());g.scale.setScalar(1/(ws.x||1));}
  const inner=new THREE.Group();g.add(inner);
  const gold=sbMat('#ffcf3a',.85),pale=sbMat('#ffe998',.95),white=sbMat('#fffbe8',1.05),cyan=sbMat('#46dcff',.9);
  const add=(geo,m,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.scale.set(sx,sy,sz);q.frustumCulled=false;inner.add(q);return q;};
  const L=.95,arcMat0=ADD('#ffffff',{vertexColors:true}),bolt=[Tube(16,5,arcMat0,inner),Tube(16,4,arcMat0,inner),Tube(16,4,arcMat0,inner)];bolt.forEach(b=>b.castShadow=false);
  add(new THREE.CylinderGeometry(.03,.05,L,8),gold,0,L/2,0);for(const y of [.24,.56,.82])add(new THREE.TorusGeometry(.058,.014,6,14),pale,0,y,0,Math.PI/2);
  add(new THREE.ConeGeometry(.17,.34,6),pale,0,L+.06,0,Math.PI);   // collar
  for(const s of [-1,1]){add(new THREE.BoxGeometry(.09,.42,.08),pale,s*.2,L+.26,0,0,0,s*-.42);add(new THREE.BoxGeometry(.07,.72,.08),gold,s*.3,L+.82,0,0,0,s*.3);add(new THREE.ConeGeometry(.08,.46,5),pale,s*.17,L+1.3,0,0,0,s*-.46);add(new THREE.BoxGeometry(.05,.34,.05),cyan,s*.42,L+.08,0,0,0,s*-.8);add(new THREE.ConeGeometry(.05,.24,5),gold,s*.45,L+.32,0,0,0,s*-.7);}
  const gem=add(new THREE.OctahedronGeometry(.3,0),white,0,L+.86,0,0,.4,0,.82,2.6,.82);add(new THREE.OctahedronGeometry(.18,0),cyan,0,L+.86,0,0,0,0,.42,3,.42);
  add(new THREE.OctahedronGeometry(.07,0),pale,0,-.0,0,0,0,0,1,1.4,1);
  const arcMat=ADD('#ffffff',{vertexColors:true}),arcs=Array.from({length:7},()=>{const m=Tube(10,4,arcMat,inner);m.castShadow=false;return m;});
  const bodyMat=ADD('#ffffff',{vertexColors:true}),body=Array.from({length:6},()=>{const m=Tube(10,4,bodyMat,o.g);m.castShadow=false;return m;});
  const hide=P.children.filter(c=>c!==g&&c!==o.tip);
  return {g,inner,gem,arcs,bolt,body,hide,mats:[gold,pale,white,cyan],k:0,T:0,L};
}
function stormStaffView(o,p,dt,now){
  const M=p.sm,left=M&&p.al&&!p.dn?(M[8]||0):0;
  if(left>0&&!o.sbS)o.sbS=sbStaffMake(o);
  const S=o.sbS;
  if(S){S.k+=((left>0?1:0)-S.k)*Math.min(1,dt*(left>0?22:13));S.g.visible=S.k>.015;S.inner.scale.set(.66,.66*Math.max(.01,S.k),.66);S.gem.rotation.y=now*.002;for(const h of S.hide)h.visible=S.k<.5;for(const b of S.body)b.visible=left>0;
    if(S.g.visible){S.T-=dt;if(S.T<=0){S.T=.05;const y0=natV(0,0,0),yT=natV(0,S.L,0),cW=new THREE.Color('#fff4b4'),cG=new THREE.Color('#ffc92e'),cC=new THREE.Color('#52e4ff');S.bolt.forEach((b,i)=>{const P=sbJag(y0,yT,16,i?.26:.16,natV);b.set(P,u=>(i?.014:.022)*(1-.45*u),(u,c)=>c.copy(i===1?cC:i?cG:cW).multiplyScalar(i?.7:.85));});if(left>0)S.body.forEach((a,i)=>{const b=i/6*6.283+now*.004,r=.5+Math.random()*.2,h=.35+Math.random()*1.3,A=natV(Math.cos(b)*r,h,Math.sin(b)*r),E=natV(Math.cos(b+.7)*(r+.1),h+(Math.random()-.5)*.7,Math.sin(b+.7)*(r+.1)),P=sbJag(A,E,10,.16,natV),col=i%3?cC:cG;a.set(P,()=>.013,(u,c)=>c.copy(col).multiplyScalar(.8));});S.arcs.forEach((a,i)=>{const t=Math.random()*.9,A=natV((Math.random()-.5)*.05,S.L*t,(Math.random()-.5)*.05),E=A.clone().add(natV((Math.random()-.5)*.34,.15+Math.random()*.32,(Math.random()-.5)*.34)),P=sbJag(A,E,10,.15,natV),col=new THREE.Color(i%3?'#6be8ff':'#fff0a0');a.set(P,()=>.012,(u,c)=>c.copy(col).multiplyScalar(.75*S.k));});}}}
  const W=o.stSw;if(W){W.t+=dt;const T=.5,u=W.t/T;if(u>=1)o.stSw=null;else{const s=W.s,e=natEase,ph=natPhase,coil=e(ph(u,0,.2)),hit=e(ph(u,.2,.42)),fol=e(ph(u,.42,1)),w=e(ph(u,0,.08))*(1-e(ph(u,.72,1)));   // wind up across the body, whip through with the whole torso, settle
    const twist=s*(lerp(lerp(0,1.45,coil),-1.75,hit)*(1-fol*.92)),arm=s*(lerp(lerp(.3,1.6,coil),-1.5,hit)*(1-fol*.8)),R=o.armR.rotation,L=o.armL.rotation;
    o.b.rotation.y+=twist*w;o.b.rotation.z+=s*lerp(lerp(0,-.2,coil),.34,hit)*(1-fol)*w;o.b.rotation.x+=lerp(lerp(0,-.16,coil),.42,hit)*(1-fol)*w;o.b.position.y-=(.1*coil+.22*hit)*(1-fol)*w;
    R.x=lerp(R.x,lerp(lerp(-1.1,-2.15,coil),-1.25,hit),w);R.y=arm*w;R.z=lerp(R.z,lerp(.5,-.55,hit),w);L.x=lerp(L.x,lerp(lerp(.2,-1.15,coil),.85,hit),w);L.y=-arm*.5*w;L.z=lerp(L.z,lerp(.25,-.55,hit),w);o.faW=Math.max(o.faW||0,w*(1-hit*.75));
    o.legs[0].rotation.x+=lerp(lerp(0,.42,coil),-.72,hit)*(1-fol)*w;o.legs[1].rotation.x+=lerp(lerp(0,-.42,coil),.62,hit)*(1-fol)*w;}}
}
function stormStaffCast(ev){const F=natFx(),{V3,Tube,ADD,sparks,T}=F,o=ev.id!=null?PM3.get(ev.id):null,tip=()=>o?o.tip.getWorldPosition(V3()):natWorld(ev.x,ev.y,ev.h),m=ADD('#ffffff',{vertexColors:true}),b=[Tube(24,6,m),Tube(20,4,m),Tube(20,4,m)],y=new T.Color('#fff4b0'),c=new T.Color('#57e6ff'),top=tip().add(V3(F.rnd(-2,2),30,F.rnd(-2,2)));b.forEach(q=>q.castShadow=false);snd('zap',{x:ev.x,y:ev.y,vol:1});if(ev.id===NET.myId)shake(14);
  const base=o?o.g.position.clone():natWorld(ev.x,ev.y,ev.h-1.2);F.O.y=base.y;natShock(base,'#ffe56a',6,.42,.55);natShock(base,'#52e4ff',3.5,.3,.5);sparks(tip(),30,5.5,'#fff3b0','#46dcff',{dir:V3(0,1.2,0),life:.6,size:1.5});sparks(base.clone().add(V3(0,.2,0)),24,4,'#fff3b0','#46dcff',{dir:V3(0,2.4,0),life:.7,size:1.4});
  const L=.3;F.clip(L,t=>{const f=1-t/L,E=tip();b[0].set(sbJag(top,E,24,2.6,V3),()=>.2*f+.02,(u,q)=>q.copy(y).multiplyScalar(1.05*f));for(let i=1;i<3;i++)b[i].set(sbJag(top,E,20,4.2,V3),()=>.05*f+.01,(u,q)=>q.copy(c).multiplyScalar(f));},()=>{b.forEach(q=>F.drop(q));m.dispose();});}
function stormStaffSwing(ev){const o=ev.id!=null?PM3.get(ev.id):null;if(o)o.stSw={t:0,s:ev.n||1};snd('whoosh',{x:ev.x,y:ev.y,vol:.75});snd('zap',{x:ev.x,y:ev.y,vol:.4});if(ev.id===NET.myId)shake(3.5);}
// เหลืองที่ขอบนำ ไซแอนในเนื้อคลื่นและเส้นสายฟ้าที่แลบตามขอบ
let _sbWaveG=null;
function sbWaveGeo(){if(_sbWaveG)return _sbWaveG;const U=48,V=18,R=2.7,D=2.1,p=[],uv=[],ix=[];for(let j=0;j<=V;j++){const v=j/V;for(let i=0;i<=U;i++){const u=i/U*2-1,a=u*.98,r=R-D*v*(1-.4*u*u);p.push(Math.sin(a)*r,.16*Math.sin(u*2.4)*(1-v),Math.cos(a)*r-R);uv.push(u,v);}}for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,b=a+U+1;ix.push(a,b,a+1,a+1,b,b+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.userData.keep=true;_sbWaveG=g;return g;}
const SB_WAVE_F=`uniform float t,fade,god;varying vec2 q;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){float u=q.x,v=q.y,end=pow(max(0.,1.-u*u*u*u),1.4);float flow=fb(vec2(u*3.+t*.5,v*5.-t*3.2));float wisp=smoothstep(.5,.72,fb(vec2(u*6.5-t*.7,v*13.-t*4.6)+flow*1.7));float body=pow(max(0.,1.-v),1.3)*smoothstep(.16,.58,flow+(1.-v)*.46);float rim=exp(-v*v*220.)*end;float halo=exp(-v*11.)*end;
float cyan=smoothstep(.10,.29,v)*(.77+.23*wisp);
vec3 gold=mix(vec3(1.,.56,.025),vec3(1.26,1.04,.18),wisp);
vec3 blue=mix(vec3(.015,.52,.85),vec3(.12,.99,1.18),wisp);
vec3 c=mix(mix(gold,blue,cyan),blue,god);c=mix(c,mix(vec3(1.48,1.25,.36),vec3(.20,1.15,1.34),god),clamp(rim,0.,1.));
c*=1.85;float a=clamp((body*1.4+wisp*body*.9+halo*.7+rim*1.3)*end,0.,1.)*fade;gl_FragColor=vec4(c,a);}   // v2 (user 2026-12-02): much brighter`;
function stormWaveMake(o,j){const F=natFx(),{Tube}=F,u={t:{value:Math.random()*40},fade:{value:1},god:{value:j.g?1:0}},m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,uniforms:u,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SB_WAVE_F}),w=new THREE.Mesh(sbWaveGeo(),m);w.frustumCulled=false;w.rotation.z=(j.sd||(j.id%2?1:-1))*.24;w.scale.setScalar(1.12);o.g.add(w);
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),mk=(n,k)=>{const q=Tube(n,k,mat,w);q.castShadow=false;return q;},lines=Array.from({length:9},()=>mk(11,5)),self=Array.from({length:7},()=>mk(12,4));
  w.rotation.x=-.3;   // เอียงขึ้นนิดเดียว (~17°) ยังราบอยู่ แต่มองจากกล้องเห็นชัดขึ้น (ผู้ใช้ 2026-11-10)
  o.swv={w,u,mat,lines,self,age:0,T:0,last:FIRE_U.time.value*1000};}
function stormWaveTick(o,X,H,Z){const S=o.swv,now=FIRE_U.time.value*1000,dt=Math.min(.05,(now-S.last)/1000)||.016,F=natFx(),{V3}=F,R=2.7;S.last=now;S.age+=dt;S.u.t.value+=dt;const L=SIPH.v.range/SIPH.v.spd,f=natEase(natPhase(S.age,0,.05))*(1-natEase(natPhase(S.age,L*.72,L)));S.u.fade.value=f;S.mat.opacity=f;S.w.scale.setScalar(lerp(.7,1.12,natOut(natPhase(S.age,0,.12))));
  S.T-=dt;if(S.T<=0){S.T=.035;const C=new THREE.Color('#00d7ff'),Y=new THREE.Color(S.u.god.value?'#6feaff':'#ffe45a');
    S.u.fade.value=f*(.78+Math.random()*.22);S.w.position.set((Math.random()-.5)*.05,(Math.random()-.5)*.05,0);   // the wave itself flickers with shock
    S.lines.forEach((q,n)=>{const a0=-1.02+Math.random()*1.7,out=n%3===0?-.45-Math.random()*.55:.12+Math.random()*.55,P=[];for(let i=0;i<11;i++){const t=i/10,a=a0+t*(.30+Math.random()*.07),e=Math.sin(Math.PI*t),r=R+out*e+(n%3?0:-.3),j=e*.22;P.push(V3(Math.sin(a)*r+(Math.random()-.5)*j,(Math.random()-.5)*j*2.2+e*(n%2?.3:-.3),Math.cos(a)*r-R+(Math.random()-.5)*j));}q.set(P,t=>.095*Math.sin(Math.PI*t)+.018,(u,c)=>c.copy(C).multiplyScalar(2.3));});
    S.self.forEach((q,n)=>{const a0=-.9+Math.random()*1.5,d0=Math.random()*1.4,P=[];for(let i=0;i<12;i++){const t=i/11,a=a0+t*(.2+Math.random()*.25)*(n%2?1:-1),e=Math.sin(Math.PI*t),r=R-d0-t*.5+(Math.random()-.5)*.1,j=e*.2;P.push(V3(Math.sin(a)*r+(Math.random()-.5)*j,(Math.random()-.5)*j*1.5,Math.cos(a)*r-R+(Math.random()-.5)*j));}const col=n%3===0?Y:C;q.set(P,t=>.075*Math.sin(Math.PI*t)+.014,(u,c)=>c.copy(col).multiplyScalar(2.1));});
    if(Math.random()<.7){const a=(Math.random()*2-1)*.9,cyan=S.u.god.value||Math.random()<.64;const p=F.V3(X,H,Z).add(o.g.localToWorld(F.V3(Math.sin(a)*R,0,Math.cos(a)*R-R)).sub(o.g.position));F.sparks(p,2,1,cyan?'#36e8ff':'#ffd23a',cyan?'#0989bd':'#c97d10',{life:.36,size:1.22,g:.15});}}}

// เครื่องหมายและเส้นสายฟ้าของคลื่นยึดรอบลำตัวเป้า
const SMK=new Map();
const SWAVE_BURSTS=[];
const WAVE_BURST_CYAN={glow:new THREE.Color('#00caff').multiplyScalar(1.48),body:new THREE.Color('#00bce9').multiplyScalar(1.2),core:new THREE.Color('#15ecff').multiplyScalar(1.32)};
function stormWaveBurst(ev,H){
  stormMarkClear(ev.id);
  const base=new THREE.Vector3(tx(ev.x),H+GY(ev.x,ev.y),tz(ev.y));
  const target=PM3.get(ev.id)||EM3.get(ev.id),g=target?.g;
  const offset=g?base.clone().sub(g.position):null;
  if(target)target.waveShockUntil=FIRE_U.time.value+SIPH.v.shockT+0.04;
  const branches=[],turn=(g?.rotation.y||0)+rnd(-0.14,0.14);
  const tiers=[{height:0.18,lift:0.26,turn:0},{height:-0.12,lift:0.01,turn:Math.PI/4},{height:-0.52,lift:-0.32,turn:Math.PI/8}];
  for(let i=0;i<tiers.length;i++){
    const tier=tiers[i];
    for(const direction of [0,2,1,3]){
      const angle=turn+tier.turn+direction*Math.PI/2+rnd(-0.12,0.12),length=rnd(2.3,3.55);
      const height=tier.height+rnd(-0.06,0.06),lift=tier.lift+rnd(-0.08,0.08);
      const points=[new THREE.Vector3(Math.cos(angle)*0.28,height,Math.sin(angle)*0.28)];
      for(let j=1;j<=5;j++){
        const u=j/5,a=angle+rnd(-0.24,0.24);
        points.push(new THREE.Vector3(Math.cos(a)*length*u,clamp(height+lift*u+rnd(-0.09,0.09),-0.95,0.45),Math.sin(a)*length*u));
      }
      branches.push({points,angle,at:i*0.045+(direction%2)*0.055,cyan:!!ev.g||(direction+i)%3===1});
    }
  }
  SWAVE_BURSTS.push({base,g,offset,branches,age:0,next:0});
  burst(ev.x,ev.y,ev.g?'#59e9ff':'#ffdc37',16,118,0.47,2.0,{h:H-0.15,vh:[-0.8,0.46],g:2});
  burst(ev.x,ev.y,'#13dfff',8,115,0.4,2.1,{h:H-0.13,vh:[-0.66,0.38],g:2});
}
function stormWaveBurstTick(dt){
  for(let i=SWAVE_BURSTS.length-1;i>=0;i--){
    const B=SWAVE_BURSTS[i];B.age+=dt;
    if(B.age>=0.68){SWAVE_BURSTS.splice(i,1);continue;}
    if(B.age<B.next)continue;
    B.next=B.age+0.032;
    if(B.g?.parent)B.base.copy(B.g.position).add(B.offset);
    for(const b of B.branches){
      const age=B.age-b.at;
      if(age<=0||age>=0.44)continue;
      const u=clamp(age/0.24,0,1),end=(1-Math.pow(1-u,1.5))*(b.points.length-1),j=Math.floor(end);
      const path=b.points.slice(0,j+1).map(p=>p.clone().add(B.base));
      if(j+1<b.points.length)path.push(b.points[j].clone().lerp(b.points[j+1],end-j).add(B.base));
      if(path.length<2)continue;
      const palette=b.cyan?WAVE_BURST_CYAN:null;
      const light=lerp(1.12,0.38,clamp((age-0.23)/0.21,0,1));
      stormDomePath(path,0.068,b.cyan?0.10:0.112,0.08,light,b.cyan,palette);
      for(let f=0;f<2;f++){
        const root=f+2,grow=clamp((end-root)/1.4,0,1);
        if(grow<=0)continue;
        const q=b.points[root],a=b.angle+(f?0.64:-0.64),r=1.14*grow,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
        const tipY=clamp(q.y+(f?0.22:-0.2)*grow,-0.95,0.45);
        const fork=[q.clone().add(B.base),new THREE.Vector3(q.x+dx*0.48,lerp(q.y,tipY,0.42),q.z+dz*0.48).add(B.base),
          new THREE.Vector3(q.x+dx,tipY,q.z+dz).add(B.base)];
        const cyan=b.cyan||f===1;
        stormDomePath(fork,0.06,cyan?0.062:0.056,0.065,light*0.88,cyan,cyan?WAVE_BURST_CYAN:null);
      }
    }
  }
}
const _smkEye=new THREE.Vector3(),_smkRot=new THREE.Quaternion();
// Wave marks v3 (user 2026-12-02, notes/storm-mark-design.md): picture asset assets/fx/tex/storm_mark.png (tools/storm-mark-gen.py),
// not drawn in code. 3 pieces above the head lighting left -> middle -> right: side bolts (right one mirrored for the left) strike
// down toward a middle arrowhead that points at the head. Full (primed): gold fades to cyan and shakes harder; fx storm/mark_charge
// crackles round it (bind.json efx:smark) and storm/mark_burst blows it apart on the boom (efx:smkboom).
const SMK_ATLAS={tex:null,cells:{}};
function smkCell(col,row,flip){const k=col+'_'+row+(flip?'f':'');if(SMK_ATLAS.cells[k])return SMK_ATLAS.cells[k];
  if(!SMK_ATLAS.tex){const t=new THREE.TextureLoader().load('assets/fx/tex/storm_mark.png?v='+(((FXR.index.tex||{}).storm_mark||{}).v||''));t.colorSpace=THREE.SRGBColorSpace;t.userData.keep=true;SMK_ATLAS.tex=t;}
  const t=SMK_ATLAS.tex.clone();t.repeat.set(flip?-1/2:1/2,1/3);t.offset.set((col+(flip?1:0))/2,1-(row+1)/3);   // flip = mirrored in the UVs (a negative sprite scale gets culled)
  t.userData.keep=true;return SMK_ATLAS.cells[k]=t;}
const SMK_S=1.4,SMK_SLOT=[{c:0,x:-.32,y:-.01,s:.77,flip:-1},{c:1,x:0,y:0,s:.71,flip:1},{c:0,x:.32,y:-.01,s:.77,flip:1}];
function smkSprite(col,row,flip){const m=new THREE.SpriteMaterial({map:smkCell(col,row,flip),transparent:true,depthWrite:false,depthTest:false,toneMapped:false});const sp=new THREE.Sprite(m);sp.renderOrder=20;return sp;}
function stormMarkSet(id,n,prime=0,god=false){
  const o=PM3.get(id)||EM3.get(id)||MM3.get(id)||NAT_VIEW.get(id);if(!o?.g)return;
  let M=SMK.get(id);
  if(!M){const g=new THREE.Group();
    const slots=SMK_SLOT.map(S=>{const f=S.flip<0,gold=smkSprite(S.c,0,f),cyan=smkSprite(S.c,1,f),off=smkSprite(S.c,2,f);g.add(off,gold,cyan);return {gold,cyan,off,S};});
    o.g.add(g);M={g,slots};SMK.set(id,M);}
  const now=FIRE_U.time.value;
  M.god=!!god;M.n=n;M.prime=prime;M.t0=now;M.until=now+(prime?prime+.25:SIPH.v.markT);M.pop=.22;
}
function stormMarkClear(id){
  const M=SMK.get(id);if(!M)return;
  M.g.removeFromParent();for(const q of M.slots)for(const sp of [q.gold,q.cyan,q.off])sp.material.dispose();SMK.delete(id);
}
function stormMarkTick(dt){
  const now=FIRE_U.time.value;
  for(const [id,M] of SMK){
    const parent=M.g.parent;
    if(now>M.until||!parent?.parent){stormMarkClear(id);continue;}
    M.pop=Math.max(0,M.pop-dt);
    const u=M.prime?clamp((now-M.t0)/M.prime,0,1):0;   // 0..1 through the charge before the boom
    const sh=M.prime?(.015+.07*u*u):0;                  // shake grows toward the burst
    M.g.position.set(rnd(-sh,sh),2.85+rnd(-sh,sh),rnd(-sh,sh));
    const blink=!M.prime&&M.until-now<1?.35+.65*Math.abs(Math.sin(now*12)):1;   // about to expire
    const cy=M.god?1:M.prime?Math.min(1,u*1.4):0;     // gold -> cyan while charging (god = cyan)
    const flick=M.prime?1+(.06+.18*u)*Math.sin(now*(40+50*u)):1;
    M.slots.forEach((q,i)=>{const on=i<M.n,top=on&&i===M.n-1,S=q.S;
      const sc=S.s*SMK_S*(1+(top?M.pop*2.2:0)+(M.prime?.12*u:0))*flick;
      for(const sp of [q.gold,q.cyan,q.off]){sp.position.set(S.x*SMK_S,S.y*SMK_S,0);sp.scale.set(sc,sc,1);}
      q.off.visible=!on;q.gold.visible=on&&cy<1;q.cyan.visible=on&&cy>0;
      q.gold.material.opacity=blink*(1-cy);q.cyan.material.opacity=blink*cy;});
  }
}
