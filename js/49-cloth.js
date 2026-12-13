// =====================================================================
//  ผ้าคลุมจริง (cloth sim) — เฉพาะตัวละครของเราเอง • ภาพบนเครื่องตัวเองล้วน ไม่แตะ sim / hitbox / snapshot / protocol
//  แผงเสื้อคลุมของโมเดลไฟล์ char_student = ตาราง 7 แถว × 29 คอลัมน์ (ด้านนอก tint_cloak + ซับใน tint_house,
//  ดู assets/src/student_build.py CL/GAP) → ตัดออกจากโมเดลของเรา แล้วจำลองเป็นจุดต่อกันด้วยแท่ง (verlet แบบ position-based)
//  • แถวบนติดตัว (ตามตำแหน่งจริงของโมเดลที่ขยับตามกระดูก = ตามท่าเดิน/คาถา/ragdoll) • ชายผ้าห้อยอิสระ
//  • ชนลำตัว / ขา / ต้นแขน / พื้น + ของในโลก (ลัง/หิน/ต้นไม้/บ้าน/กำแพงสายดิน/กำแพงน้ำแข็ง) → ตอน ragdoll ล้ม ผ้ากองลงพื้นตามตัว
//  • คนอื่น: ผ้าจำลองความละเอียดต่ำ (CLOTH_LITE) เฉพาะตอนอยู่ในจอและใกล้ ๆ • นอกจอ/ไกล = ผ้ากระดูกเดิม
//  เรียกจาก render loop หลัง syncPlayers (js/37) • ตัวเลขข้างล่างเป็นค่าภาพล้วน ปรับได้ตามชอบ
// =====================================================================
const CLOTH={
  ON:true,
  G:-16,          // แรงโน้มถ่วงผ้า (หน่วย/วิ²) — หนักขึ้น = ห้อยมากขึ้นตอนวิ่ง
  DAMP:0.93,      // หน่วงความเร็วต่อขั้น (น้อยลง = ผ้าหยุดแกว่งเร็วขึ้น • 0.992 เดิม = แกว่งยาวเป็นชิงช้า)
  INERT:0.15,     // ส่วนของการเดินที่ผ้ารับรู้ (0 = ผ้าเกาะตัวนิ่ง, 1 = ผ้าอยู่ในโลกจริง แกว่งสุดแรง) — ผู้ใช้ 2026-11-06: ขยับนิดเดียวผ้าแกว่งเหมือนรถไฟเหาะ
  INERT_R:0.2,    // เหมือนกัน แต่ของการหมุนตัว
  RMAX:2.2,       // ความเร็วสูงสุดที่ผ้ารับรู้ (หน่วย/วิ) — วิ่ง/พุ่งเร็วแค่ไหน ผ้าก็ไม่กระชากเกินนี้
  AIR:0.8,        // ลมปะทะตอนวิ่ง: ผ้าไหลไปข้างหลังนิ่ง ๆ ตามความเร็ว (แทนการแกว่ง)
  IT:6,           // รอบแก้แท่งต่อขั้น (มาก = ผ้าตึงขึ้น)
  STEP:1/60,      // ขั้นจำลอง (วิ)
  SUB:2,          // แบ่งแถวเพิ่มระหว่างแถวของโมเดล (ผ้าโค้งเนียนขึ้น)
  TORSO:0.24,LEG:0.13,ARM:0.13,FORE:0.17,HAND:0.14,   // less flutter + fatter body = no clipping (user 2026-11-24)
    // รัศมีชนลำตัว / ขา / ต้นแขน
  FLUT:0.4,       // ลมพลิ้วเบา ๆ ที่ชายผ้า
  VMAX:30,        // ความเร็วผ้าเทียบกับตัวสูงสุด (หน่วย/วิ) — กันแค่กรณีพุ่งผิดปกติ
  SNAP:3,
  WRAP:0.6,       // roll: how far the hem is pulled in toward the hips/knees at full tuck (o.clWrap, js/72)         // ตัวกระโดดไกลกว่านี้ในเฟรมเดียว (วาร์ป/เกิดใหม่) = รีเซ็ตผ้า
};
// Dash 2 flip cloth (user 2026-12-07: robe looked glued during the flip). js/72 sets o.clFlip=1 each flip frame (instead of clRigid):
//  the cloth follows only (1-inert) of the body's turn, so the hem lags the spin, flares out (centrifugal, `flare`), hangs less (`g`),
//  lower rows pull back to shape less (`loose`); after landing it all fades back over `out` s so the hem swings on and settles.
const CLF={inert:0.2,g:0.7,loose:0.25,flare:0.03,out:0.3};
const _clQ=new THREE.Quaternion(),_clQd=new THREE.Quaternion(),_clQi=new THREE.Quaternion(),_clAx=new THREE.Vector3(),_clPv=new THREE.Vector3(),_clT=new THREE.Vector3();
// Other players: low-res cloth, only while on screen + near (user 2026-11-24: far fewer faces, just enough to see it move)
const CLOTH_LITE={ON:true,COLS:[0,4,8,12,16,20,24,28],IT:3,FAR:40,NEAR:8,FARH:1/30,NFULL:4};   // NFULL: only the nearest N others step at 60 Hz   // NEAR (m): closer = 60 Hz sim, else FARH steps (6v6 CPU 2026-11-24; body follow stays every frame)   // 7 rows x 8 cols = 84 faces/side (ours: 13x29 = 672)
const CL_ROWS=[[0.3,1.6],[0.355,1.5],[0.4,1.3],[0.47,1.0],[0.58,0.7],[0.7,0.4],[0.8,0.1]],CL_NC=29,CL_GAP=0.95,CL_IN=0.014;
const _clV=new THREE.Vector3(),_clA=new THREE.Vector3(),_clB=new THREE.Vector3();
// ความแข็งที่ดึงกลับรูปเดิมของแต่ละแถว (ตามความสูงในโมเดล): ไหล่ติดแน่น → ชายผ้าอิสระ
function clPinK(y){return y>=1.59?1:y>=1.45?0.7:y>=1.25?0.35:y>=1.05?0.12:0.03;}
// ตำแหน่งผ้าในโมเดลตอนยืนตรง (bind) ของแถว r (ทศนิยมได้ = แถวแทรก) คอลัมน์ j
function clBind(rf,j){const r0=Math.min(CL_ROWS.length-2,Math.floor(rf)),k=rf-r0,a=CL_ROWS[r0],b=CL_ROWS[r0+1],rr=lerp(a[0],b[0],k),y=lerp(a[1],b[1],k),ph=-Math.PI+CL_GAP/2+(Math.PI*2-CL_GAP)*j/(CL_NC-1);   // มุม atan2(x,-z): ช่องเปิดอยู่ที่ ±π
  return [rr*Math.sin(ph),y,-rr*Math.cos(ph)];}
// Sun Court: re-cut only the existing cloth grid. Its top edge wraps the left shoulder.
function courtCapeBind(r,j){
  const u=j/(CL_NC-1),t=r/(CL_ROWS.length-1),a=u*1.93-.16;
  const open=1-(1-t)**4,fold=Math.sin(14*u+.9*t)*(.023+.025*t);
  const x=lerp(.154+.263*Math.sin(a),-.065+.41*t+(.60+.10*Math.sin(t*Math.PI))*u,open);
  const y=1.598-.05*u-.025*Math.cos(u*6.28)-t*(.92+.47*u);
  const z=lerp(-.268*Math.cos(a),-.36-.35*t-.074*Math.sin(t*4)+fold,open);
  return [x,y,z];
}
function courtCapeFit(g,ref,inside=false){
  const {position:p,skinIndex:si,skinWeight:sw,color}=g.attributes;
  for(let r=0;r<CL_ROWS.length;r++){
    const shade=color&&new THREE.Color(r===5?0x9099ce:inside?0x343e73:0x202b56);
    const mid=ref[Math.min(r,2)*CL_NC+14];
    for(let j=0;j<CL_NC;j++){
      const v=ref[r*CL_NC+j];if(v<0)continue;
      const [x,y,z]=courtCapeBind(r,j);
      p.setXYZ(v,x,y,z+(inside?CL_IN:0));
      // Keep lower folds on the upper back weights so the old running flare does not lift the whole hem.
      si.copyAt(v,si,mid);sw.copyAt(v,sw,mid);
      if(color)shade.toArray(color.array,v*3);
    }
  }
}
let courtCapeStripe;
function courtCapeSurface(mesh,rows,inside){
  if(!courtCapeStripe){
    const pix=new Uint8Array(256*4);
    for(let i=0;i<256;i++)pix.set(i>=181&&i<200?[148,159,214,255]:[32,43,86,255],i*4);
    courtCapeStripe=new THREE.DataTexture(pix,1,256);courtCapeStripe.colorSpace=THREE.SRGBColorSpace;
    courtCapeStripe.magFilter=THREE.LinearFilter;courtCapeStripe.minFilter=THREE.LinearMipmapLinearFilter;
    courtCapeStripe.generateMipmaps=true;courtCapeStripe.needsUpdate=true;courtCapeStripe.userData.keep=true;
  }
  const uv=new Float32Array(rows*CL_NC*2);
  for(let r=0;r<rows;r++)for(let j=0;j<CL_NC;j++){
    const i=(r*CL_NC+j)*2;uv[i]=j/(CL_NC-1);uv[i+1]=r/(rows-1)+.06*(.5-uv[i]);
  }
  mesh.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  mesh.material=sMat({map:courtCapeStripe,color:inside?0xbcc1eb:0xffffff,roughness:.88});
}


function cloakPanelGrid(P,inset,ref){
  const mark=new Uint8Array(P.count);
  for(let i=0;i<P.count;i++){
    const x=P.getX(i),y=P.getY(i),z=P.getZ(i),radius=Math.hypot(x,z);
    for(let r=0;r<CL_ROWS.length;r++){
      const [rr,yy]=CL_ROWS[r];
      if(Math.abs(y-yy)>0.008||Math.abs(radius-(rr-inset))>0.008)continue;
      const ph=Math.atan2(x,-z),j=Math.round((ph+Math.PI-CL_GAP/2)/((Math.PI*2-CL_GAP)/(CL_NC-1)));
      if(j<0||j>=CL_NC)continue;
      mark[i]=1;if(ref&&ref[r*CL_NC+j]<0)ref[r*CL_NC+j]=i;break;
    }
  }
  return mark;
}
function cloakBodyIndices(index,mark){
  const keep=[];
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    if(!(mark[a]&&mark[b]&&mark[c]))keep.push(a,b,c);
  }
  return keep;
}
// แยกเฉพาะแผงผ้าออกจากโมเดลซึ่งใช้วัสดุเดียวกับแขนเสื้อและขอบแขน
function stormCape(o,hidden){
  if(!hidden){
    if(!o.stormCapeHidden)return;
    o.stormCapeHidden=false;
    for(const {mesh,geometry,index} of o.stormCapeParts||[]){
      if(geometry){mesh.geometry.dispose();mesh.geometry=geometry;}
      else mesh.geometry.setIndex(index);
    }
    o.stormCapeParts=null;o.stormCapeModel=null;
    if(o.cloak&&!o.fileModel)o.cloak.outer.visible=o.cloak.inner.visible=true;
    return;
  }
  if(o.stormCapeHidden&&o.stormCapeModel===o.fileModel)return;
  o.stormCapeHidden=true;o.stormCapeModel=o.fileModel;
  if(o.cloak)o.cloak.outer.visible=o.cloak.inner.visible=false;
  if(o.cloth){
    const C=o.cloth;
    C.mo.visible=C.mi.visible=false;C.init=false;C.lp=null;C.acc=0;C.air.x=C.air.z=0;
    return;
  }
  if(!o.fileModel)return;
  o.stormCapeParts=[];
  o.fileModel.traverse(mesh=>{
    if(!mesh.isSkinnedMesh||!mesh.geometry.index)return;
    const batched=mesh.name==='student_all_batch',mat=mesh.material.name;
    if(!batched&&mat!=='tint_cloak'&&mat!=='tint_house')return;
    const original=mesh.geometry,index=original.index,P=original.attributes.position;
    const mark=mesh.userData.courtPanel||cloakPanelGrid(P,mat==='tint_house'?CL_IN:0);
    if(batched&&!mesh.userData.courtPanel){const inner=cloakPanelGrid(P,CL_IN);for(let i=0;i<mark.length;i++)mark[i]|=inner[i];}
    const keep=cloakBodyIndices(index,mark);
    if(keep.length===index.count)return;
    // โมเดลรวมของผู้เล่นอื่นมี geometry ของตัวเอง ส่วนโมเดล GLB เดิมใช้ร่วมกัน
    if(!batched){mesh.geometry=original.clone();mesh.geometry.userData={};}
    mesh.geometry.setIndex(keep);
    o.stormCapeParts.push({mesh,geometry:batched?null:original,index});
  });
}
// เตรียมผ้า: หาจุดแผงผ้าในโมเดล (ตามรูปทรงตอนสร้าง) → ตัดสามเหลี่ยมแผงออกจาก geometry ของเรา → สร้าง mesh ผ้าจำลอง
function clothSetup(o){
  if(o.g.natSleeves)natSleeveRestore(o.g);
  const ms=[];o.fileModel.traverse(m=>{if(m.isSkinnedMesh&&(m.material.name==='tint_cloak'||m.material.name==='tint_house'))ms.push(m);});
  const outer=ms.find(m=>m.material.name==='tint_cloak'),inner=ms.find(m=>m.material.name==='tint_house');if(!outer||!inner)return null;
  const R0=CL_ROWS.length,ref=new Array(R0*CL_NC).fill(-1),grid=new Map();
  grid.set(outer,cloakPanelGrid(outer.geometry.attributes.position,0,ref));
  grid.set(inner,cloakPanelGrid(inner.geometry.attributes.position,CL_IN));
  if(ref.some(i=>i<0))return null;   // โมเดลเปลี่ยนรูปผ้า → ใช้ผ้าเดิมต่อไป
  for(const m of [outer,inner]){const g=m.geometry.clone();g.setIndex(cloakBodyIndices(g.index,grid.get(m)));m.geometry=g;}
  const court=MAPID==='sun-court',bind=court?courtCapeBind:clBind;
  if(court)courtCapeFit(outer.geometry,ref);
  // ตารางจำลอง: แถวของโมเดล + แถวแทรก (SUB) • แต่ละจุดจำว่าอยู่ระหว่างจุดโมเดลไหน (ไว้หาตำแหน่งเป้าตามกระดูก)
  const NR=(R0-1)*CLOTH.SUB+1,N=NR*CL_NC,rf=[],pk=new Float32Array(N);
  for(let r=0;r<NR;r++){const f=r/CLOTH.SUB;rf.push(f);for(let j=0;j<CL_NC;j++)pk[r*CL_NC+j]=clPinK(clBind(f,j)[1]);}
  const E=[];const add=(a,b,k)=>{const A=bind(rf[Math.floor(a/CL_NC)],a%CL_NC),B=bind(rf[Math.floor(b/CL_NC)],b%CL_NC);E.push(a,b,Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]),k);};
  for(let r=0;r<NR;r++)for(let j=0;j<CL_NC;j++){const a=r*CL_NC+j;
    if(j+1<CL_NC)add(a,a+1,1);if(r+1<NR)add(a,a+CL_NC,1);
    if(j+1<CL_NC&&r+1<NR){add(a,a+CL_NC+1,0.6);add(a+1,a+CL_NC,0.6);}
    if(j+2<CL_NC)add(a,a+2,0.35);if(r+2<NR)add(a,a+2*CL_NC,0.35);}
  // mesh ผ้า (โลก): ด้านนอกสีเสื้อคลุม + ซับในสีบ้าน (เลื่อนเข้าตามแนวตั้งฉากนิดหน่อย)
  const idx=[];for(let r=0;r<NR-1;r++)for(let j=0;j<CL_NC-1;j++){const a=r*CL_NC+j,b=a+1,c=a+CL_NC,d=c+1;idx.push(a,b,c,b,d,c);}
  const mk=(mat,flip)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setIndex(flip?idx.slice().reverse():idx);
    const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.castShadow=outer.castShadow;m.receiveShadow=outer.receiveShadow;scene.add(m);return m;};
  const mo=mk(matTwin(outer.material,'rigid'),false),mi=mk(matTwin(inner.material,'rigid'),true);   // วัสดุแฝด: แผงในโมเดลเป็น skinned (js/22 matTwin)
  if(court){courtCapeSurface(mo,NR,false);courtCapeSurface(mi,NR,true);}
  const B=n=>o.fileModel.getObjectByName(n);
  const C={o,outer,ref,rf,NR,N,pk,E:new Float64Array(E),mo,mi,P:new Float32Array(N*3),Q:new Float32Array(N*3),T:new Float32Array(N*3),Tm:new Float32Array(CL_ROWS.length*CL_NC*3),
    caps:[['hips','neck','TORSO'],['thigh_L','shin_L','LEG'],['shin_L','foot_L','LEG'],['thigh_R','shin_R','LEG'],['shin_R','foot_R','LEG'],['upper_arm_L','forearm_L','ARM'],['upper_arm_R','forearm_R','ARM'],['forearm_L','hand_L','FORE'],['forearm_R','hand_R','FORE']].map(([a,b,k])=>[B(a),B(b),k]).filter(c=>c[0]&&c[1]),
    NC:CL_NC,init:false,flip:false,t:0,acc:0,air:{x:0,z:0}};
  C.capV=C.caps.map(clCapsuleState);
  o.g.userData.extra=(o.g.userData.extra||[]).concat([mo,mi]);   // disposeObj(o.g) ทิ้ง mesh ผ้าด้วย
  return C;}
// ตำแหน่งเป้าของทุกจุด (ตามโมเดลที่ขยับตามกระดูกตอนนี้) → C.T
// pin targets = skinned positions of the panel vertices. Same math as applyBoneTransform + localToWorld, but with the
// skeleton's bone matrices (skeleton.update once) and the bind-space positions cached (6v6 CPU 2026-11-24: was 4 matrix
// products per vertex). CLOTH.slowT = old path (compare)
const _clM=new THREE.Matrix4();
function clTargets(C){const SM=C.outer,G=SM.geometry,M=C.Tm,n=C.ref.length;
  if(CLOTH.slowT||!SM.skeleton||!G.attributes.skinIndex){const P=G.attributes.position;
    for(let k=0;k<n;k++){_clV.fromBufferAttribute(P,C.ref[k]);SM.applyBoneTransform(C.ref[k],_clV);SM.localToWorld(_clV);M[k*3]=_clV.x;M[k*3+1]=_clV.y;M[k*3+2]=_clV.z;}}
  else{if(C.baseG!==G){C.baseG=G;const P=G.attributes.position,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight;C.base=new Float32Array(n*3);C.si=new Uint16Array(n*4);C.sw=new Float32Array(n*4);
      for(let k=0;k<n;k++){const v=C.ref[k];_clV.fromBufferAttribute(P,v).applyMatrix4(SM.bindMatrix);C.base[k*3]=_clV.x;C.base[k*3+1]=_clV.y;C.base[k*3+2]=_clV.z;for(let q=0;q<4;q++){C.si[k*4+q]=SI.getComponent(v,q);C.sw[k*4+q]=SW.getComponent(v,q);}}}
    SM.skeleton.update();const B=SM.skeleton.boneMatrices,e=_clM.multiplyMatrices(SM.matrixWorld,SM.bindMatrixInverse).elements,BA=C.base,SI=C.si,SW=C.sw;
    for(let k=0;k<n;k++){const x=BA[k*3],y=BA[k*3+1],z=BA[k*3+2];let ox=0,oy=0,oz=0;
      for(let q=0;q<4;q++){const w=SW[k*4+q];if(w===0)continue;const o=SI[k*4+q]*16;
        ox+=w*(B[o]*x+B[o+4]*y+B[o+8]*z+B[o+12]);oy+=w*(B[o+1]*x+B[o+5]*y+B[o+9]*z+B[o+13]);oz+=w*(B[o+2]*x+B[o+6]*y+B[o+10]*z+B[o+14]);}
      M[k*3]=e[0]*ox+e[4]*oy+e[8]*oz+e[12];M[k*3+1]=e[1]*ox+e[5]*oy+e[9]*oz+e[13];M[k*3+2]=e[2]*ox+e[6]*oy+e[10]*oz+e[14];}}
  for(let r=0;r<C.NR;r++){const f=C.rf[r],r0=Math.min(CL_ROWS.length-2,Math.floor(f)),k=f-r0;
    for(let j=0;j<C.NC;j++){const a=(r0*C.NC+j)*3,b=((r0+1)*C.NC+j)*3,i=(r*C.NC+j)*3;for(let q=0;q<3;q++)C.T[i+q]=M[a+q]+(M[b+q]-M[a+q])*k;}}}
function clReset(C){
  C.P.set(C.T);C.Q.set(C.T);C.lp=null;C.air.x=C.air.z=0;C.acc=0;C.init=true;
}
// ดันจุดออกจากแคปซูล (a→b รัศมี rad)
function clCapsuleState(){
  return {a:new THREE.Vector3(),b:new THREE.Vector3(),rad:0,rad2:0,bx:0,by:0,bz:0,len2:1,minX:0,maxX:0,minY:0,maxY:0,minZ:0,maxZ:0};
}
function clCapsuleUpdate(c,[from,to,kind]){
  from.getWorldPosition(c.a);to.getWorldPosition(c.b);
  if(kind==='FORE')c.b.sub(c.a).multiplyScalar(1+CLOTH.HAND/Math.max(c.b.length(),1e-3)).add(c.a);
  const rad=CLOTH[kind],bx=c.b.x-c.a.x,by=c.b.y-c.a.y,bz=c.b.z-c.a.z;
  c.rad=rad;c.rad2=rad*rad;c.bx=bx;c.by=by;c.bz=bz;c.len2=bx*bx+by*by+bz*bz||1;
  c.minX=Math.min(0,bx)-rad;c.maxX=Math.max(0,bx)+rad;
  c.minY=Math.min(0,by)-rad;c.maxY=Math.max(0,by)+rad;
  c.minZ=Math.min(0,bz)-rad;c.maxZ=Math.max(0,bz)+rad;
}
function clCapsule(P,Q,i,c){
  const px=P[i]-c.a.x,py=P[i+1]-c.a.y,pz=P[i+2]-c.a.z;
  if(px<c.minX||px>c.maxX||py<c.minY||py>c.maxY||pz<c.minZ||pz>c.maxZ)return;
  const {bx,by,bz}=c,t=clamp((px*bx+py*by+pz*bz)/c.len2,0,1),dx=px-bx*t,dy=py-by*t,dz=pz-bz*t;
  const d2=dx*dx+dy*dy+dz*dz;
  if(d2>=c.rad2||d2<=1e-10)return;
  const d=Math.sqrt(d2),k=(c.rad-d)/d;
  P[i]+=dx*k;P[i+1]+=dy*k;P[i+2]+=dz*k;Q[i]+=dx*k;Q[i+1]+=dy*k;Q[i+2]+=dz*k;
}
// ของในโลกใกล้ตัว (รวบทีละเฟรม): วงกลม [x,y,r,สูง,abs] (px / ม.) • บ้านใกล้ ๆ • กำแพง/เสาสายดิน (เส้น) — ผ้าชนแล้วไม่ทะลุ (ผู้ใช้ 2026-10-21)
const _clO={x:0,y:0};
function clWorld(cx,cy){const R=140,c=[],b=[],s=[],near=q=>Math.abs(q.x-cx)<R+q.r&&Math.abs(q.y-cy)<R+q.r;
  if(PROPON)for(const q of PROPS)if(q.st!==1&&near(q))c.push([q.x,q.y,q.r,q.hgt,0]);
  for(const q of OBS)if(q.bi===undefined&&(q.hx===undefined?near(q):Math.abs(q.x-cx)<R+obsRR(q)+Math.abs(q.hx)&&Math.abs(q.y-cy)<R+obsRR(q)+Math.abs(q.hy)))obsEach(q,(x,y,r)=>c.push(q.top!==undefined?[x,y,r,q.top,1]:[x,y,r,q.hgt,0]));
  if(G&&G.walls)for(const q of G.walls)if(near(q))c.push([q.x,q.y,q.r,q.hgt,0]);
  if(G&&G.eso){for(const w of G.eso)if(!w.dead&&w.k!=='mound'&&w.k!=='dom')s.push([w.x1,w.y1,w.x2,w.y2,w.r,w.hgt]);}
  else for(const o of EV.es.values())if(o.k===0||o.k===1)s.push([o.x1,o.y1,o.x2,o.y2,o.k?35:18,o.k?9:6]);
  return c.length||s.length||PNL.length?{c,b,s}:null;}
// ดันจุดผ้าออกจากของในโลก (แนวนอน) • เลื่อน Q ตาม = ไม่เด้ง
function clWorldHit(P,Q,i,W){const sx=P[i]/S3+MW/2,sy=P[i+2]/S3+MH/2,zh=P[i+1]-GY(sx,sy),r=4;let x=sx,y=sy;
  for(const c of W.c){if(zh>=(c[4]?c[3]-(TERR?terrT(x,y):0):c[3]))continue;const dx=x-c[0],dy=y-c[1],d=Math.sqrt(dx*dx+dy*dy),m=c[2]+r;if(d<m&&d>0.001){x=c[0]+dx/d*m;y=c[1]+dy/d*m;}}
  for(const q of W.s){if(zh>=q[5])continue;const e=eSegD(x,y,{x1:q[0],y1:q[1],x2:q[2],y2:q[3]}),m=q[4]+r;if(e.d<m&&e.d>0.001){x=e.qx+(x-e.qx)/e.d*m;y=e.qy+(y-e.qy)/e.d*m;}}
  if(PNL.length){_clO.x=x;_clO.y=y;if(pnlCollide(_clO,r,Math.max(0,zh))){x=_clO.x;y=_clO.y;}}   // breakable panels / houses
  if(x!==sx||y!==sy){const ax=(x-sx)*S3,az=(y-sy)*S3;P[i]+=ax;P[i+2]+=az;Q[i]+=ax;Q[i+2]+=az;}}
// ledge hang wall (o.clWall = wall normal angle, js/72 ledgePose): plane through the hips, pushed `CLWALL` m toward the wall; points behind it come back out along the normal
const CLWALL=0.2,_clW={nx:0,nz:0,x:0,y:0,z:0};
function clStep(C,h,gy,caps,bv,W){const P=C.P,Q=C.Q,T=C.T,pk=C.pk,E=C.E,N=C.N,g=CLOTH.G*h*h*(C.gS??1),pS=C.pkS??1,FR=C.flr,D=h>CLOTH.STEP*1.5?CLOTH.DAMP*CLOTH.DAMP:CLOTH.DAMP;C.t+=h;   // 30 Hz step: damping per second kept
  for(let n=0;n<N;n++){const i=n*3,k=pk[n];
    if(k>=1){P[i]=Q[i]=T[i];P[i+1]=Q[i+1]=T[i+1];P[i+2]=Q[i+2]=T[i+2];continue;}
    const fl=(1-k)*CLOTH.FLUT*h*h*Math.sin(C.t*7+n*0.37);
    let vx=(P[i]-Q[i])*D,vy=(P[i+1]-Q[i+1])*D,vz=(P[i+2]-Q[i+2])*D;const bx=bv.x*h,by=bv.y*h,bz=bv.z*h,rx=vx-bx,ry=vy-by,rz=vz-bz,vm=Math.sqrt(rx*rx+ry*ry+rz*rz),mx=CLOTH.VMAX*h;if(vm>mx){const s=mx/vm;vx=bx+rx*s;vy=by+ry*s;vz=bz+rz*s;}   // จำกัดความเร็วผ้าเทียบกับตัว (วิ่ง/พุ่งเร็วแค่ไหนผ้าก็ตามทัน)
    const wk=(1-k)*h*h,ck=C.o.clKick,ax=(C.air.x+(ck?ck[0]:0))*wk,az=(C.air.z+(ck?ck[1]:0))*wk;Q[i]=P[i];Q[i+1]=P[i+1];Q[i+2]=P[i+2];P[i]+=vx+fl+CLW.x*wk+ax;P[i+1]+=vy+g;P[i+2]+=vz+fl+CLW.z*wk+az;   // CLW = ลม ณ ตัวเรา (js/50) • C.air = ลมปะทะตอนวิ่ง
    if(FR){const rx=P[i]-FR.x,ry=P[i+1]-FR.y,rz=P[i+2]-FR.z,d=rx*FR.ax+ry*FR.ay+rz*FR.az,s=FR.w2*h*h*(1-k);P[i]+=(rx-d*FR.ax)*s;P[i+1]+=(ry-d*FR.ay)*s;P[i+2]+=(rz-d*FR.az)*s;}   // flip: hem flares out from the spin axis
    if(k>0){const kk=k<1?k*pS:k;for(let q=0;q<3;q++)P[i+q]+=(T[i+q]-P[i+q])*kk;}}
  const IT=C.it||CLOTH.IT;for(let it=0;it<IT;it++){
    for(let e=0;e<E.length;e+=4){const a=E[e]*3,b=E[e+1]*3,wa=pk[E[e]]>=1?0:1,wb=pk[E[e+1]]>=1?0:1;if(!(wa+wb))continue;
      const dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,s=(d-E[e+2])/d*E[e+3]/(wa+wb);
      P[a]+=dx*s*wa;P[a+1]+=dy*s*wa;P[a+2]+=dz*s*wa;P[b]-=dx*s*wb;P[b+1]-=dy*s*wb;P[b+2]-=dz*s*wb;}
    for(let n=0;n<N;n++){if(pk[n]>=1)continue;const i=n*3;for(const c of caps)clCapsule(P,Q,i,c);if(P[i+1]<gy){P[i+1]=gy;Q[i]=lerp(Q[i],P[i],0.6);Q[i+2]=lerp(Q[i+2],P[i+2],0.6);}if(C.wl){const L=C.wl,d=(P[i]-L.x)*L.nx+(P[i+2]-L.z)*L.nz;if(d<0){P[i]-=d*L.nx;P[i+2]-=d*L.nz;const dq=(Q[i]-L.x)*L.nx+(Q[i+2]-L.z)*L.nz;if(dq<0){Q[i]-=dq*L.nx;Q[i+2]-=dq*L.nz;}}}else if(W&&it===IT-1)clWorldHit(P,Q,i,W);}}}
// roll wrap (js/72-dash-pose sets o.clWrap 0..1): draw-only — pull the lower robe in around the hips / knees so the curled body reads as a tight ball (the sim keeps running underneath)
function clWrapApply(C,A){const o=C.o,w=o.clWrap||0;if(w<0.01||!o.fileModel)return;
  let c=0;_clB.set(0,0,0);for(const n of ['hips','shin_L','shin_R']){const b=o.fileModel.getObjectByName(n);if(b){b.getWorldPosition(_clV);_clB.add(_clV);c++;}}if(!c)return;_clB.multiplyScalar(1/c);
  const NR=C.NR,NC=C.NC||CL_NC;for(let r=1;r<NR;r++){const f=1-CLOTH.WRAP*w*(r/(NR-1));for(let j=0;j<NC;j++){const i=(r*NC+j)*3;A[i]=_clB.x+(A[i]-_clB.x)*f;A[i+1]=_clB.y+(A[i+1]-_clB.y)*f;A[i+2]=_clB.z+(A[i+2]-_clB.z)*f;}}}
function clDraw(C){const po=C.mo.geometry.attributes.position,pi=C.mi.geometry.attributes.position;for(let n=0;n<C.N;n++)if(C.pk[n]>=1){const i=n*3;C.P[i]=C.T[i];C.P[i+1]=C.T[i+1];C.P[i+2]=C.T[i+2];}po.array.set(C.P);
  const jump=C.o.jumpLegs;
  if(jump?.weight>.01){
    // Sweep the lower cape behind the legs while its simulated positions keep settling.
    const lift=jump.p[6]*jump.weight,yaw=C.o.g.rotation.y,fx=Math.sin(yaw),fz=Math.cos(yaw);
    for(let r=1;r<C.NR;r++){
      const blend=lift*(r/(C.NR-1))**2;
      for(let j=0;j<CL_NC;j++){
        const edge=(2*j/(CL_NC-1)-1)**2,i=(r*CL_NC+j)*3;
        const back=blend*(.38+.26*edge);
        po.array[i]-=fx*back;po.array[i+1]+=blend*(.36+.27*edge);po.array[i+2]-=fz*back;
      }
    }
  }
  clWrapApply(C,po.array);
  po.needsUpdate=true;C.mo.geometry.computeVertexNormals();
  // ครั้งแรก: ให้ด้านนอกหันออกจากตัว (กลับลำดับสามเหลี่ยมถ้ากลับด้าน)
  if(!C.flip){C.flip=true;const nm=C.mo.geometry.attributes.normal,n=Math.floor(C.N/2)+3*CL_NC,i=n*3;_clA.set(C.P[i],0,C.P[i+2]);C.o.g.getWorldPosition(_clB);_clA.x-=_clB.x;_clA.z-=_clB.z;
    if(nm.getX(n)*_clA.x+nm.getZ(n)*_clA.z<0){const gi=C.mo.geometry.index.array.slice().reverse(),go=C.mi.geometry.index.array.slice().reverse();C.mo.geometry.setIndex(Array.from(gi));C.mi.geometry.setIndex(Array.from(go));C.mo.geometry.computeVertexNormals();}}
  const nm=C.mo.geometry.attributes.normal,A=pi.array,B=po.array;for(let i=0;i<C.N*3;i+=3){A[i]=B[i]-nm.array[i]*CL_IN;A[i+1]=B[i+1]-nm.array[i+1]*CL_IN;A[i+2]=B[i+2]-nm.array[i+2]*CL_IN;}
  pi.needsUpdate=true;{const gi=C.mi.geometry;let ni=gi.attributes.normal;if(!ni){ni=new THREE.BufferAttribute(new Float32Array(C.N*3),3);gi.setAttribute('normal',ni);}
    const D=ni.array,S=nm.array;for(let i=0;i<C.N*3;i++)D[i]=-S[i];ni.needsUpdate=true;}}   // inner sheet = reversed winding of a parallel surface → negated outer normals (was a 2nd computeVertexNormals)
// ทุกเฟรม (หลัง syncPlayers): ผ้าของเราเอง
const _clRank=[];
function clothTick(dt){if(!CLOTH.ON||typeof NET==='undefined')return;
  if(CLOTH_LITE.ON){const R=_clRank;R.length=0;for(const [id,o] of PM3)if(id!==NET.myId&&o.g){_clV.setFromMatrixPosition(o.g.matrixWorld);o.clD=cam.position.distanceToSquared(_clV);R.push(o);}
    R.sort((a,b)=>a.clD-b.clD);for(let i=0;i<R.length;i++){R[i].clRank=i;clLiteTick(R[i],dt);}}
  const o=PM3.get(NET.myId);if(!o||!o.fileModel||o.stormCapeHidden)return;
  if(o.cloth===undefined)o.cloth=clothSetup(o);const C=o.cloth;if(!C)return;
  let vis=true;for(let n=C.outer;n;n=n.parent)if(!n.visible){vis=false;break;}
  C.mo.visible=C.mi.visible=vis&&!!o.g.parent;if(!C.mo.visible){C.init=false;return;}
  o.g.updateMatrixWorld(true);clTargets(C);
  _clV.setFromMatrixPosition(o.g.matrixWorld);
  clRun(C,dt,clWorld(_clV.x/S3+MW/2,_clV.z/S3+MH/2));clDraw(C);}
// shared per-frame sim (targets already in C.T): reset/snap, body capsules, frame inertia, steps
function clRun(C,dt,W){const o=C.o;
  const wj=o.wud!==undefined||(o.wld&&o.wld.t<0.15)||o.clRigid>0;if(o.clRigid>0)o.clRigid--;if(!C.init||wj)clReset(C);   // o.clRigid: flips/rolls (js/72, js/47) = cloth sticks to the body, no hanging robe   // Sonic Boom พุ่ง: ตัวย้ายแทบทันที ไม่ให้ผ้ารับรู้ความเร็ว ไม่งั้นปลิวค้างหลังจบ
  else{const i=0;if(Math.hypot(C.T[i]-C.P[i],C.T[i+1]-C.P[i+1],C.T[i+2]-C.P[i+2])>CLOTH.SNAP)clReset(C);}
  for(let i=0;i<C.caps.length;i++)clCapsuleUpdate(C.capV[i],C.caps[i]);
  _clV.setFromMatrixPosition(C.o.g.matrixWorld);if(!C.lp){C.lp=_clV.clone();C.ly=C.o.g.rotation.y;}
  const dl=_clB.copy(_clV).sub(C.lp);C.lp.copy(_clV);
  // ผ้าจำลองในกรอบของตัวละคร: ย้ายทุกจุดตามตัวไปส่วนใหญ่ (ไม่เพิ่มความเร็ว) เหลือแค่เศษ INERT ให้ผ้ารับรู้ — จึงไม่แกว่งตามทุกก้าว/ทุกการหมุน
  const dm=dl.length(),st=Math.max(dt,1e-3),rs=Math.min(dm*CLOTH.INERT,CLOTH.RMAX*st),mv=dm>1e-6?1-rs/dm:0;
  // flip mode (o.clFlip from js/72): w rises at once, fades over CLF.out after landing
  C.wl=null;if(o.clWall!=null){const a=o.clWall,hb=o.fileModel&&stBone(o,'hips');if(hb)hb.getWorldPosition(_clPv);else _clPv.copy(_clV);
    _clW.nx=Math.cos(a);_clW.nz=Math.sin(a);_clW.x=_clPv.x-_clW.nx*CLWALL;_clW.z=_clPv.z-_clW.nz*CLWALL;C.wl=_clW;o.clWall=null;}
  const fOn=o.clFlip>0;o.clFlip=0;C.fw=fOn?1:Math.max(0,(C.fw||0)-dt/CLF.out);const fw=C.fw;
  C.gS=1-fw*(1-CLF.g);C.pkS=1-fw*CLF.loose;C.flr=null;
  o.g.getWorldQuaternion(_clQ);if(!C.lq)C.lq=_clQ.clone();
  if(fOn){_clQd.copy(_clQ).multiply(_clQi.copy(C.lq).invert());if(_clQd.w<0){_clQd.x*=-1;_clQd.y*=-1;_clQd.z*=-1;_clQd.w*=-1;}
    const ang=2*Math.acos(Math.min(1,_clQd.w));
    if(ang>1e-4){const hb=o.fileModel&&stBone(o,'hips');if(hb)hb.getWorldPosition(_clPv);else _clPv.copy(_clV);
      _clAx.set(_clQd.x,_clQd.y,_clQd.z).normalize();const om=ang/Math.max(dt,1e-3);
      C.flr={x:_clPv.x,y:_clPv.y,z:_clPv.z,ax:_clAx.x,ay:_clAx.y,az:_clAx.z,w2:om*om*CLF.flare};
      _clQi.identity().slerp(_clQd,1-CLF.inert);const P=C.P,Q=C.Q;   // carry the cloth round only part of this frame's turn
      for(const A of [P,Q])for(let i=0;i<C.N*3;i+=3){_clT.set(A[i]-_clPv.x,A[i+1]-_clPv.y,A[i+2]-_clPv.z).applyQuaternion(_clQi);A[i]=_clPv.x+_clT.x;A[i+1]=_clPv.y+_clT.y;A[i+2]=_clPv.z+_clT.z;}}}
  C.lq.copy(_clQ);
  let dy=fOn?0:C.o.g.rotation.y-C.ly;C.ly=C.o.g.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const ry=dy*(1-CLOTH.INERT_R),cr=Math.cos(ry),sr=Math.sin(ry),cx=_clV.x,cz=_clV.z,tx0=dl.x*mv,ty0=dl.y*mv,tz0=dl.z*mv;
  if(mv>0||ry){const P=C.P,Q=C.Q;for(let i=0;i<C.N*3;i+=3){let x=P[i]-cx,z=P[i+2]-cz;P[i]=cx+x*cr+z*sr+tx0;P[i+1]+=ty0;P[i+2]=cz-x*sr+z*cr+tz0;x=Q[i]-cx;z=Q[i+2]-cz;Q[i]=cx+x*cr+z*sr+tx0;Q[i+1]+=ty0;Q[i+2]=cz-x*sr+z*cr+tz0;}}
  const bv=_clA.copy(dl).multiplyScalar((1-mv)/st);
  // ลมปะทะ: ความเร็วตัว (กรองนุ่ม) ดันผ้าไปข้างหลังคงที่ ไม่กระชาก
  const ak=1-Math.exp(-3.5*st),AIRk=CLOTH.AIR*(C.o.clAir??1);C.air.x+=(-dl.x/st*AIRk-C.air.x)*ak;C.air.z+=(-dl.z/st*AIRk-C.air.z)*ak;   // o.clAir: per-character wind (Light floating = less, user 2026-11-25)
  const gy=GY(_clV.x/S3+MW/2,_clV.z/S3+MH/2)+0.02;
  const H=C.h||CLOTH.STEP;if(C.hl&&C.hl!==H){const r=H/C.hl,P=C.P,Q=C.Q;for(let i=0;i<C.N*3;i++)Q[i]=P[i]-(P[i]-Q[i])*r;}C.hl=H;   // step size changed: keep velocity per second
  C.acc=Math.min(C.acc+Math.min(dt,0.1),H*2);while(C.acc>=H-1e-6){clStep(C,H,gy,C.capV,bv,W);C.acc-=H;}}   // ≤2 ก้าวต่อเฟรม: เฟรมช้า = ไม่คำนวณผ้าเพิ่ม (เดิม 4 → ยิ่งช้ายิ่งหนัก)

// ---- other players: low-res cloth on the batched body (student_all_batch) ----
// Panel triangles are cut from the batch only while the lite cloth shows; otherwise the bone cloak draws as before.
function clLiteSetup(o){
  let bm=null;o.fileModel.traverse(m=>{if(m.isSkinnedMesh&&m.name==='student_all_batch')bm=m;});if(!bm||!bm.geometry.index)return null;
  const BG=bm.geometry,Pa=BG.attributes.position,Ca=BG.attributes.color,R0=CL_ROWS.length,full=new Array(R0*CL_NC).fill(-1),iref=new Array(R0*CL_NC).fill(-1);
  const mark=cloakPanelGrid(Pa,0,full),mi=cloakPanelGrid(Pa,CL_IN,iref);for(let i=0;i<mark.length;i++)mark[i]|=mi[i];
  if(full.some(i=>i<0)||iref[0]<0||!Ca||(MAPID==='sun-court'&&iref.some(i=>i<0)))return null;
  const court=MAPID==='sun-court',bind=court?courtCapeBind:clBind;
  if(court){
    bm.userData.courtPanel=mark;
    courtCapeFit(BG,full);courtCapeFit(BG,iref,true);
    for(const key of ['position','skinIndex','skinWeight','color'])BG.attributes[key].needsUpdate=true;
  }
  const cols=CLOTH_LITE.COLS,NC=cols.length,NR=R0,N=NR*NC,ref=[],rf=[],pk=new Float32Array(N);
  for(let r=0;r<NR;r++){rf.push(r);for(let j=0;j<NC;j++){ref.push(full[r*CL_NC+cols[j]]);pk[r*NC+j]=clPinK(CL_ROWS[r][1]);}}
  const E=[],bp=a=>bind(Math.floor(a/NC),cols[a%NC]),add=(a,b,k)=>{const A=bp(a),B=bp(b);E.push(a,b,Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]),k);};
  for(let r=0;r<NR;r++)for(let j=0;j<NC;j++){const a=r*NC+j;
    if(j+1<NC)add(a,a+1,1);if(r+1<NR)add(a,a+NC,1);
    if(j+1<NC&&r+1<NR){add(a,a+NC+1,0.6);add(a+1,a+NC,0.6);}}
  // one mesh: N outer verts (cloak colour) + N inner verts (house colour), vertex colours like the batch
  const idx=[];for(let r=0;r<NR-1;r++)for(let j=0;j<NC-1;j++){const a=r*NC+j,b=a+1,c=a+NC,d=c+1;idx.push(a,b,c,b,d,c,N+c,N+d,N+b,N+c,N+b,N+a);}
  const g=new THREE.BufferGeometry(),col=new Float32Array(N*6),ra=BG.attributes.aRough,me=BG.attributes.aMetal,R=new Float32Array(N*2),Mt=new Float32Array(N*2);
  for(let n=0;n<N*2;n++){const v=n<N?ref[n]:court?iref[Math.floor((n-N)/NC)*CL_NC+cols[n%NC]]:iref[0];col[n*3]=Ca.getX(v);col[n*3+1]=Ca.getY(v);col[n*3+2]=Ca.getZ(v);R[n]=ra?ra.getX(v):1;Mt[n]=me?me.getX(v):0;}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  g.setAttribute('aRough',new THREE.BufferAttribute(R,1));g.setAttribute('aMetal',new THREE.BufferAttribute(Mt,1));g.setIndex(idx);
  const m=new THREE.Mesh(g,matTwin(bm.material,'rigid'));m.frustumCulled=false;m.castShadow=bm.castShadow;m.receiveShadow=bm.receiveShadow;m.visible=false;scene.add(m);
  o.g.userData.extra=(o.g.userData.extra||[]).concat([m]);   // disposeObj(o.g) removes it too
  const B=n=>o.fileModel.getObjectByName(n);
  const C={o,outer:bm,ref,rf,NR,N,NC,pk,E:new Float64Array(E),m,it:CLOTH_LITE.IT,P:new Float32Array(N*3),Q:new Float32Array(N*3),T:new Float32Array(N*3),Tm:new Float32Array(N*3),
    full:BG.index,cut:new THREE.BufferAttribute(Uint32Array.from(cloakBodyIndices(BG.index,mark)),1),on:false,sgn:0,
    caps:[['hips','neck','TORSO'],['thigh_L','shin_L','LEG'],['thigh_R','shin_R','LEG'],['upper_arm_L','hand_L','FORE'],['upper_arm_R','hand_R','FORE']].map(([a,b,k])=>[B(a),B(b),k]).filter(c=>c[0]&&c[1]),
    init:false,t:0,acc:0,air:{x:0,z:0}};
  C.capV=C.caps.map(clCapsuleState);
  return C;}
// on = lite cloth drawn + panel cut from the batch • off = bone cloak (full index). Index checked by identity (stormCape may swap it)
function clLiteShow(C,on){C.on=on;C.m.visible=on;if(!on)C.init=false;const want=on?C.cut:C.full;if(C.outer.geometry.index!==want)C.outer.geometry.setIndex(want);}
function clLiteTick(o,dt){
  if(!o.fileModel)return;
  if(o.clothL===undefined){if(o.stormCapeHidden||o.g.natSleeves)return;o.clothL=clLiteSetup(o);}
  const C=o.clothL;if(!C)return;
  if(o.stormCapeHidden){if(C.on){C.on=false;C.m.visible=false;C.init=false;}return;}   // Storm cape owns the batch index meanwhile
  let vis=!!o.g.parent&&!o.ghost&&!o.g.natSleeves;
  if(vis)for(let n=C.outer;n;n=n.parent)if(!n.visible){vis=false;break;}
  let cd=0;if(vis){_clV.setFromMatrixPosition(o.g.matrixWorld);cd=cam.position.distanceTo(_clV);vis=cd<CLOTH_LITE.FAR&&viewDetailAt(_clV.x,_clV.y+1,_clV.z,1.4);}
  C.h=cd>CLOTH_LITE.NEAR||(o.clRank|0)>=CLOTH_LITE.NFULL?CLOTH_LITE.FARH:CLOTH.STEP;
  clLiteShow(C,vis);if(!vis)return;
  o.g.updateMatrixWorld(true);clTargets(C);clRun(C,dt,null);clLiteDraw(C);}
function clLiteDraw(C){const N=C.N,g=C.m.geometry,A=g.attributes.position.array,P=C.P;
  for(let n=0;n<N;n++)if(C.pk[n]>=1){const i=n*3;P[i]=C.T[i];P[i+1]=C.T[i+1];P[i+2]=C.T[i+2];}
  A.set(P);clWrapApply(C,A);clOuterNormals(C,g);const nm=g.attributes.normal.array;
  if(!C.sgn){const n=3*C.NC+(C.NC>>1),i=n*3;C.o.g.getWorldPosition(_clB);C.sgn=nm[i]*(P[i]-_clB.x)+nm[i+2]*(P[i+2]-_clB.z)<0?-1:1;}   // do outer normals face out?
  const k=-C.sgn*CL_IN;for(let i=0;i<N*3;i++){A[N*3+i]=P[i]+nm[i]*k;nm[N*3+i]=-nm[i];}   // inner sheet: offset + reversed winding = negated normal
  g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;}
// normals of the outer sheet only (first 6 of every 12 indices), same math as computeVertexNormals (was run twice per frame on both sheets)
function clOuterNormals(C,g){const N=C.N,P=g.attributes.position.array,I=g.index.array;let NA=g.attributes.normal;
  if(!NA){NA=new THREE.BufferAttribute(new Float32Array(N*6),3);g.setAttribute('normal',NA);}const A=NA.array;A.fill(0,0,N*3);
  for(let q=0;q<I.length;q+=12)for(let t=q;t<q+6;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;
    const cx=P[c]-P[b],cy=P[c+1]-P[b+1],cz=P[c+2]-P[b+2],ax=P[a]-P[b],ay=P[a+1]-P[b+1],az=P[a+2]-P[b+2];
    const nx=cy*az-cz*ay,ny=cz*ax-cx*az,nz=cx*ay-cy*ax;A[a]+=nx;A[a+1]+=ny;A[a+2]+=nz;A[b]+=nx;A[b+1]+=ny;A[b+2]+=nz;A[c]+=nx;A[c+1]+=ny;A[c+2]+=nz;}
  for(let i=0;i<N*3;i+=3){const x=A[i],y=A[i+1],z=A[i+2],l=Math.sqrt(x*x+y*y+z*z)||1;A[i]=x/l;A[i+1]=y/l;A[i+2]=z/l;}}
if(window.WD)Object.assign(window.WD,{CLOTH,CLOTH_LITE,clTargets});   // tests
