// Camera dip (user 2026-12-09, Frost beat 3: the camera jolts down with a heavy chop, then eases back) • a = metres, d = seconds
const CAMDIP={t0:-1e9,a:0,d:0.3},_ssC=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u);};let camDipLook=0;
function camDip(a,d){if(!SET.shake)return;CAMDIP.t0=performance.now();CAMDIP.a=a;CAMDIP.d=d||0.3;}
// ---------- กล้องมุมหลังไหล่ (แบบ Hogwarts Legacy) ----------
let yaw=0,pitch=0.3,lastPh='',locked=false;
const CAMRS={has:false,x:0,y:0};   // ตำแหน่งตัวเราเฟรมก่อน (ดูว่าเริ่มรอบแล้วถูกย้ายจุดเกิดไหม)
let SENS=0.0015*SET.sens/100;
function saveSet(){store('wd_set',JSON.stringify(SET));}
function applySettings(){
  SENS=0.0015*SET.sens/100;
  cam.fov=SET.fov;cam.updateProjectionMatrix();
  if(AC&&MASTER)MASTER.gain.setTargetAtTime(masterGain(),AC.currentTime,0.05);
  if(AC&&SFXBUS)SFXBUS.gain.setTargetAtTime(SET.sfx/100,AC.currentTime,0.05);
  if(AC&&MUSIC.bus)MUSIC.bus.gain.setTargetAtTime(MUSIC.on?0.8*SET.music/100:0,AC.currentTime,0.1);
  const f=document.getElementById('fps');if(f)f.style.display=SET.fps?'block':'none';
  document.documentElement.classList.toggle('hudStill',!SET.hudanim||(typeof HUDAUTO!=='undefined'&&HUDAUTO.on));   // HUD animation off: looping HUD decoration stops (css/hud4.css .hudStill)
}
const camPos=new THREE.Vector3(0,20,40),camLook=new THREE.Vector3();
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;const dvf=DEV.free;DEV.free=0;if(locked){hidePause();trToggle(false);if(bpOpen)bpShow(false);}else if(screen==='game'&&!trOpenF&&!bpOpen&&!crOpen&&!(DEV.open&&dvf))showPause();});   // Dev menu freed the mouse itself = no pause (js/78)
// เมนู Esc: ปล่อยเมาส์ (Esc) ระหว่างเล่น = เปิดเมนูหยุดพัก
function overlayOpen(){return ['#over','#buff','#meet'].some(s=>{const el=document.querySelector(s);return el&&!el.classList.contains('hidden');});}
function showPause(){if(overlayOpen()||VIC.on||(typeof POD!=='undefined'&&POD.on)||(VIEW.cur&&(VIEW.cur.ph==='over'||VIEW.cur.sl)))return;   // match end: no Esc menu (user 2026-12-12)
  const el=$('#pause');uiShow(el);$('#pLobby').style.display=NET.isHost?'':'none';INPUT.fire=INPUT.sh=INPUT.u=INPUT.d=INPUT.l=INPUT.r=INPUT.jh=INPUT.ch=0;}
function hidePause(){uiHide($('#pause'));}
const MAPCAM={castle:{m:1.4,wy:0},forest:{m:6,wy:0},pitch:{m:7,wy:0},hogsmeade:{m:4,wy:0},greathall:{m:1.4,wy:0},meadow:{m:8,wy:0},lake:{m:8,wy:0},ruins:{m:5,wy:0}};
// วางสกิลแบบ Overwatch: กดครั้งแรก = เห็นเงาสีฟ้าตรงจุดที่จะวาง • กดซ้ำ/คลิกซ้าย = วาง • คลิกขวา = ยกเลิก
const PLACE={slot:-1,g:null};const PLACE_SP={dustburst:{r:350,range:500},ringofembers:{r:170,range:400}};
function placeKey(a){
  const i='qerf'.indexOf(a);if(i<0)return false;
  const v=VIEW.cur,me=v&&v.P&&v.P.find(q=>q.id===NET.myId);if(!me||!me.al)return false;
  const S=SPELL_LIST[getKit(NET.myId).ids[i]];if(!S||!PLACE_SP[S.id])return false;
  if(S.id==='ringofembers'&&(me.pff|0)!==0)return false;   // Pyro fist form: this slot is the dash punch (no placing)
  if(PLACE.slot===i){PLACE.slot=-1;return false;}       // กดซ้ำ = ยืนยัน (ส่งปุ่มไปตามปกติ)
  if((me.cd[i+1]||0)>0)return false;
  PLACE.slot=i;return true;
}
// ring + disc rebuilt every frame so they drape over the ground, upper floors and standable props (groundH) instead of one flat circle
const PLN=96,PLR=6;
function placeGeos(){
  const ring=new THREE.BufferGeometry(),ri=[];for(let i=0;i<PLN;i++){const a=i*2,b=((i+1)%PLN)*2;ri.push(a,b,a+1,b,b+1,a+1);}
  ring.setAttribute('position',new THREE.BufferAttribute(new Float32Array(PLN*6),3));ring.setIndex(ri);
  const disc=new THREE.BufferGeometry(),di=[];for(let i=0;i<PLN;i++){const n=(i+1)%PLN;di.push(0,1+n,1+i);for(let r=1;r<PLR;r++){const a=1+(r-1)*PLN+i,b=1+(r-1)*PLN+n,c=1+r*PLN+i,d=1+r*PLN+n;di.push(a,b,c,b,d,c);}}
  disc.setAttribute('position',new THREE.BufferAttribute(new Float32Array((1+PLR*PLN)*3),3));disc.setIndex(di);
  for(const g of [ring,disc])g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);
  return {ring,disc};
}
function updatePlaceGhost(me){
  if(PLACE.slot<0||!me.al){if(PLACE.g)PLACE.g.visible=false;if(!me.al)PLACE.slot=-1;return;}
  const S=SPELL_LIST[getKit(NET.myId).ids[PLACE.slot]],D=S&&PLACE_SP[S.id];if(!D){PLACE.slot=-1;return;}
  if(!PLACE.g){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:hdr('#5ff0ff',1.4),transparent:true,opacity:0.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const G2=placeGeos();PLACE.geo=G2;g.add(new THREE.Mesh(G2.ring,m));g.add(new THREE.Mesh(G2.disc,new THREE.MeshBasicMaterial({color:'#3fd8ff',transparent:true,opacity:0.12,depthWrite:false,side:THREE.DoubleSide})));
    g.children.forEach(c=>c.frustumCulled=false);
    for(let i=0;i<28;i++){const a=i/28*Math.PI*2,f=new THREE.Mesh(new THREE.ConeGeometry(0.035,0.12,5),m);f.userData.a=a;g.add(f);}
    scene.add(g);PLACE.g=g;}
  let gx=INPUT.gx,gy=INPUT.gy,hit=gx>=0;if(!hit){gx=me.x+Math.cos(yaw)*D.range*0.75;gy=me.y+Math.sin(yaw)*D.range*0.75;}
  const dx=gx-me.x,dy=gy-me.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,D.range/d);if(k<1)hit=false;gx=me.x+dx*k;gy=me.y+dy*k;
  const g=PLACE.g,now=performance.now();g.visible=true;
  // reference height (world): where the crosshair hit, else the caster's feet • each point = surface below that (+1 m, so it climbs kerbs and low props)
  const ref=hit&&INPUT.gw!=null?INPUT.gw:GY(me.x,me.y)+(me.z||0);
  const surf=(x,y)=>{const t=GY(x,y);return t+groundH(x,y,Math.max(0,ref-t+1))+0.06;};
  const R=D.r*(1+0.04*Math.sin(now/150)),rp=PLACE.geo.ring.attributes.position.array,dp=PLACE.geo.disc.attributes.position.array;
  for(let i=0;i<PLN;i++){const a=i/PLN*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    for(const [j,rr] of [[0,R*0.955],[1,R]]){const x=gx+c*rr,y=gy+s*rr,o=(i*2+j)*3;rp[o]=tx(x);rp[o+1]=surf(x,y);rp[o+2]=tz(y);}
    for(let r=1;r<=PLR;r++){const rr=R*r/PLR,x=gx+c*rr,y=gy+s*rr,o=(1+(r-1)*PLN+i)*3;dp[o]=tx(x);dp[o+1]=surf(x,y)-0.01;dp[o+2]=tz(y);}}
  dp[0]=tx(gx);dp[1]=surf(gx,gy)-0.01;dp[2]=tz(gy);
  PLACE.geo.ring.attributes.position.needsUpdate=true;PLACE.geo.disc.attributes.position.needsUpdate=true;
  g.children.forEach(f=>{if(f.userData.a===undefined)return;const a=f.userData.a,x=gx+Math.cos(a)*R,y=gy+Math.sin(a)*R;f.position.set(tx(x),surf(x,y)+0.06,tz(y));f.scale.setScalar(D.r*S3);f.scale.y=D.r*S3*(1+0.6*Math.abs(Math.sin(now/120+a*3)));});
}
// เล็งตามเป้ากลางจอ: ยิงเส้นจากกล้องผ่านกลางจอ หาสิ่งแรกที่เส้นชน (ศัตรู/ผู้เล่น/สิ่งกีดขวาง) แล้วส่งจุดนั้นเป็นเป้า (ax/ay) + ความสูง (ah)
// กล้องอยู่ข้างไหล่ขวา ถ้าเล็งจุดไกลตายตัว เป้าใกล้ๆ จะเบี้ยวซ้าย/สูงต่ำผิด — ต้องเล็งไปที่จุดชนจริง
const _aimD=new THREE.Vector3();
// เส้นจากกล้อง (o + d*t) ชนพื้นสูงต่ำ/พื้นชั้นบนที่ t เท่าไหร่ (ไม่ชน = 1e9) — เดินทีละ 0.5 หน่วยแล้วแบ่งครึ่งหาจุดชน
function rayTerr(o,d,t0,t1){
  const solid=t=>{const X=o.x+d.x*t,Z=o.z+d.z*t,sx=X*20+MW/2,sy=Z*20+MH/2;return terrSolid(sx,sy,o.y+d.y*t-terrT(sx,sy));};
  let a=Math.max(0,t0);if(solid(a))return 1e9;
  for(let t=a+0.5;t<=t1;t+=0.5){if(solid(t)){let lo=t-0.5,hi=t;for(let i=0;i<6;i++){const m=(lo+hi)/2;if(solid(m))hi=m;else lo=m;}return hi;}}
  return 1e9;
}
const CAMAIM={on:false,p:new THREE.Vector3(),q:new THREE.Quaternion()};
function aimFromCrosshair(me,P,E){
  if(CAMAIM.on)_aimD.set(0,0,-1).applyQuaternion(CAMAIM.q);else cam.getWorldDirection(_aimD);
  const o=CAMAIM.on?CAMAIM.p:cam.position,dx=_aimD.x,dy=_aimD.y,dz=_aimD.z,hDir=dx*dx+dz*dz;
  const px=tx(me.x),pz=tz(me.y),gm=GY(me.x,me.y),chest=gm+(me.z||0)+1.3;
  // ไม่นับสิ่งที่อยู่ระหว่างกล้องกับตัวผู้เล่น (กล้องล้ำเข้าไปในกำแพงได้)
  const tMin=Math.max(0.5,(px-o.x)*dx+(pz-o.z)*dz);
  let T=60;
  const cyl=(cx,cz,r,y0,y1)=>{
    if(hDir<1e-8)return;
    const fx=o.x-cx,fz=o.z-cz,b=fx*dx+fz*dz,c=fx*fx+fz*fz-r*r,disc=b*b-hDir*c;
    if(disc<0)return;
    const t=(-b-Math.sqrt(disc))/hDir;
    if(t<=tMin||t>=T)return;
    const y=o.y+dy*t;if(y>=y0&&y<=y1)T=t;
  };
  for(const q of OBS){if(q.k==='tfence'||q.bot>=q.hgt)continue;{const g0=GY(q.x,q.y),y0=obsLo(q,g0),y1=q.top!==undefined?q.top:g0+(q.hgt||9);obsEach(q,(x,y,r)=>cyl(tx(x),tz(y),r*S3,y0,y1));}}
  if(PROPON)for(const q of PROPS)if(q.st!==1){const g0=GY(q.x,q.y);cyl(tx(q.x),tz(q.y),q.r*S3,g0,g0+q.hgt);}
  for(const q of P||[])if(q.id!==me.id&&q.al&&!q.dn&&!q.gh){const g0=GY(q.x,q.y)+(q.z||0);cyl(tx(q.x),tz(q.y),0.55,g0,g0+2);}
  for(const e of E||[]){const D=EDEF[e.t];if(D){const g0=GY(e.x,e.y)+(e.h||0);cyl(tx(e.x),tz(e.y),Math.max(0.4,D.r*S3),g0,g0+D.ch+0.8);}}
  // เส้นเล็งลงพื้นก่อนชนอะไร = ยิงไปจุดนั้นบนพื้นตรงเป้า (ล็อกเป้าอัตโนมัติใน shoot() ยังช่วยถ้าเล็งใกล้ศัตรู)
  if(MAPID==='city')for(let t=tMin;t<T;t+=0.4){const X=o.x+dx*t,Z=o.z+dz*t;if(citySolidAt(X/S3+MW/2,Z/S3+MH/2,o.y+dy*t)){T=t;break;}}   // ตึกในเมือง (ผนังที่ยังไม่แตก/ส่วนทึบ)
  if(PNL.length){const sx=v=>v/S3+MW/2,sz=v=>v/S3+MH/2,x0=sx(o.x+dx*tMin),y0=sz(o.z+dz*tMin),x1=sx(o.x+dx*T),y1=sz(o.z+dz*T),q=pnlRay(x0,y0,o.y+dy*tMin-GY(x0,y0),x1,y1,o.y+dy*T-GY(x1,y1));if(q)T=tMin+(T-tMin)*q.t;}   // breakable panels
  const tw=T;   // ระยะถึงสิ่งที่ชนก่อนพื้น (ใช้จำกัดจุดวางสกิลบนพื้นด้วย)
  const tg=TERR?rayTerr(o,_aimD,tMin,T):(dy<-1e-4?-o.y/dy:1e9);if(tg>tMin&&tg<T)T=tg;
  let X=o.x+dx*T,Z=o.z+dz*T,Y=Math.max(TW(X,Z)+0.1,o.y+dy*T);
  // จุดเล็งอยู่ใกล้/ข้างหลังตัวเกินไป (ก้มมองเท้า) ให้ยิงตรงไปข้างหน้าระดับอกแทน
  if(Math.hypot(X-px,Z-pz)<1.5||(X-px)*dx+(Z-pz)*dz<=0){X=o.x+dx*60;Z=o.z+dz*60;Y=Math.max(chest,o.y+dy*60);}
  if(me.ea&&(me.ea[4]===1||me.ea[4]===2)||me.gl&&me.gl[0]>0){X=px+dx*40;Z=pz+dz*40;Y=chest+dy*40;}   // Rock Surf: steer with the camera (straight along the view), not toward what the crosshair hits (user 2026-12-07)
  INPUT.ax=X*20+MW/2;INPUT.ay=Z*20+MH/2;INPUT.ah=Y-gm;   // ความสูงเล็ง นับจากพื้นใต้ตัวเรา (ระบบเกมใช้ความสูงจากพื้น)
  // จุดที่เป้ากลางจอชนพื้น (ใช้กับคาถาวางพื้น / หน้าไม้ของร่างยักษ์)
  const tgG=TERR?rayTerr(o,_aimD,0,90):1e9;
  INPUT.gw=null;if(TERR&&tgG<90){INPUT.gx=(o.x+_aimD.x*tgG)*20+MW/2;INPUT.gy=(o.z+_aimD.z*tgG)*20+MH/2;INPUT.gw=o.y+_aimD.y*tgG;}
  else if(!TERR&&_aimD.y<-0.01){const t=Math.min((o.y-0.05)/-_aimD.y,tw<60?tw:1e9);INPUT.gx=(o.x+_aimD.x*t)*20+MW/2;INPUT.gy=(o.z+_aimD.z*t)*20+MH/2;}else{INPUT.gx=INPUT.gy=-1;}   // จุดบนพื้น ไม่เลยผนังที่เส้นเล็งชนก่อน
}
let AIMZ=0,WBY=null;
// side = สัดส่วนครึ่งความกว้างภาพ: 0.30 ให้ตัวเราอยู่แถว 35% ของจอ แม้ FOV/สัดส่วนจอเปลี่ยน
// lift ยกตำแหน่งกล้องแยกจากจุดมอง: Earth มองข้าม Stand ได้ โดยไม่ยกเป้าเล็งหนีขึ้นฟ้า
// กล้องทุกสายใช้ชุดเดียวกัน; เลือกมุมพิเศษจาก snapshot จึงทำงานกับลูกห้องด้วย
const CAM_FRAMES={
  base:{dist:5.6,h:2.4,side:0.25},flight:{dist:7,h:2.4,side:0.28},   // base 4.7/2.05 -> 5.6/2.4 (user 2026-12-07: too close, zoom out + higher) • base: แบบเกม hero shooter มุมบุคคลที่ 3 (ผู้ใช้ 2026-11-06) ใกล้ขึ้น ตัวอยู่ ~37% จากซ้าย (เดิม 6.2/2.25/0.30)
  colossus:{dist:14.5,h:4.4,side:0.34},stormBomb:{dist:8.8,h:3.3,side:0.18},   // Thunderbomb charge + burst: pull back to see the whole radius (user 2026-11-28)
airAim:{dist:6.6,h:2.5,side:0.29},permafrost:{dist:8.4,h:2.9,side:0.25},   // base x1.5 (user 2026-12-08: camera too close while sliding)
  pyroFist:{dist:8.2,h:4.1,side:0.12},   // Flame Fist form: base 5.6/2.4 -> pulled back + up, we sit nearer the middle
  kindle:{dist:4.2,h:2.2,side:0.6},   // zoom in close, caster pushed further left so the aim stays clear (user 2026-12-02, was 6.4/.31)
  rail:{dist:5.4,h:2.2,side:0.3},
  earthBase:{dist:7,h:2.25,side:0,lift:2.4},earthRampage:{dist:9,h:4.1,side:0,lift:3},
  earthShield:{dist:9,h:2.8,side:0,lift:5.5},earthCharge:{dist:10,h:3,side:0,lift:5},
  earthAuger:{dist:12,h:3.3,side:0,lift:3.5},earthSky:{dist:15.2,h:3.8,side:-0.3,lift:3},   // Wrath (all phases): camera on the left, caster on the right of the screen (user 2026-12-02)
  windShield:{dist:6.2,h:2.45,side:0.34},windUlt:{dist:8.6,h:2.7,side:0.08,k:2.2},windUltAir:{dist:12.6,h:4.6,side:0.08,k:2.2},   // Sonic Boom charge: slow zoom out + drift toward the middle, held through the dash, then back (user 2026-12-02)
  windFlight:{dist:10.4,h:4.3,side:0.3},windBase:{dist:6.3,h:2.35,side:0.32},   // สายลม: ปีกใหญ่บังเป้า → ถอยกล้อง + เยื้องข้างมากขึ้น (ผู้ใช้ 2026-11-15)
  waterBeam:{dist:7.8,h:3.5,side:0},waterDragon:{dist:17.2,h:4.8,side:0.30},
  radiance:{dist:9.8,h:1.8,side:0,lift:3.25},   // Radiant Sovereign: caster in the middle (user 2026-12-02, was .38)
  radianceStrike:{dist:11,h:1.95,side:0,lift:4.4},
  darkness:{dist:6.65,h:2.35,side:.28,lift:2.1},
  darknessChase:{dist:7.4,h:2.7,side:.17},
  darknessWaltz:{dist:10.4,h:1.8,side:.12,lift:4.4},
  darknessMaw:{dist:12,h:3.4,side:.17,lift:4.0},
  natureTree:{dist:9,h:3.4,side:.15,lift:2.6,k:5}
};
const CAM_FRAME={dist:4.7,h:2.05,side:0.25,lift:0},CAM_TRACK={has:false,key:'',x:0,y:0,z:0,r:0,gy:undefined};
const _camFocus=new THREE.Vector3(),_camAnchor=new THREE.Vector3(),_camWant=new THREE.Vector3();
function cameraFrame(me){
  if(me.al){
    if(me.co>0)return CAM_FRAMES.colossus;
    if(STORM_BOMB_CAM>performance.now())return CAM_FRAMES.stormBomb;
    {const f=stormAimFrame();if(f)return f;}
    // Timber Lance: camera stays as it is (user 2026-12-07; was CAM_FRAMES.natureTree pull-back)   // Timber Lance: pull back + up to see the tree over the caster   // Storm Aim Mode: eased zoom (js/68-storm-orb-view)
    if(me.lt?.[14]?.[0]>=3)return CAM_FRAMES.radianceStrike;
    if(me.lt?.[14]?.[0]===2)return CAM_FRAMES.radiance;
    if(getKit(me.id).path===DARKP){
      if(me.dk?.[10]>.12&&me.dk[10]<1.91)return CAM_FRAMES.darknessMaw;
      if(me.dk?.[11])return CAM_FRAMES.darknessChase;
      if(me.dk?.[5]===3)return CAM_FRAMES.darknessWaltz;
      if(!me.fl)return CAM_FRAMES.darkness;
    }
    if(me.gl&&me.gl[0]===2)return CAM_FRAMES.permafrost;
    if(me.ea){
      if(me.ea[3])return CAM_FRAMES.earthSky;
      if(me.ea[2]>0)return CAM_FRAMES.earthAuger;
      if(me.ea[9]>0)return CAM_FRAMES.earthCharge;
      if(me.ea[1]||me.ea[4])return CAM_FRAMES.earthRampage;
      if(me.sh&&!(me.ea[0]>0))return CAM_FRAMES.earthShield;
      return me.fl?CAM_FRAMES.flight:CAM_FRAMES.earthBase;
    }
    // Beam คงมุมกลางหลังเหนือหัว ตั้งแต่ร่ายจนยิงจบ; การจำกัดทิศเมาส์อยู่ที่เดิม
    if(me.wt&&me.wt[7])return CAM_FRAMES.waterBeam;
    if(me.wt&&me.wt[5])return CAM_FRAMES.waterDragon;
    if(me.df)return CAM_FRAMES.airAim;
    if(me.wn&&me.wn[9])return me.wn[5]?CAM_FRAMES.windUltAir:CAM_FRAMES.windUlt;   // flying: zoom out from the wider flight frame
    if(me.wn&&me.wn[5])return CAM_FRAMES.windFlight;
    if(me.wn&&me.sh)return CAM_FRAMES.windShield;
    if(me.wn&&!me.fl)return CAM_FRAMES.windBase;
    if(me.sm&&(me.sm[3]&16))return CAM_FRAMES.rail;
    if(me.kd>0&&me.hv)return CAM_FRAMES.kindle;
    if((me.pff|0)>0)return CAM_FRAMES.pyroFist;   // Flame Fist form: further back + higher so the foe in front is not hidden behind us (user 2026-12-10)
  }
  return me.fl?CAM_FRAMES.flight:CAM_FRAMES.base;
}
// ผู้เล่นอยู่ในห้อง (บ้านที่เดินเข้าได้ / ตึกกลวงในเมือง): ร่นกล้องตามแนวจากจุดโฟกัสให้อยู่ในห้อง (ห่างผนัง 0.3 ม. ต่ำกว่าเพดาน 0.25 ม.) • คืนสัดส่วน 0.12..1
function camRoomK(me,F,x,y,z){
  const mz=me.z||0;let k=1;const fit=(f,c,lo,hi)=>{if(c<lo&&f>lo)k=Math.min(k,(f-lo)/(f-c));else if(c>hi&&f<hi)k=Math.min(k,(hi-f)/(c-f));};
  const R=cityRoomBox(me.x,me.y,mz);
  if(R){fit(F.x,x,tx(R.x0)+0.3,tx(R.x1)-0.3);fit(F.z,z,tz(R.y0)+0.3,tz(R.y1)-0.3);fit(F.y,y,R.z0+0.3,R.z1-0.25);return Math.max(0.12,k);}
  for(const h of (MAPS[MAPID]&&MAPS[MAPID].pnHB)||[]){const c=Math.cos(h.ry||0),s=Math.sin(h.ry||0),L=(px,py)=>{const dx=px-h.x,dy=py-h.y;return [dx*c-dy*s,dx*s+dy*c];};   // inside a house (panel walls)
    const [lx,ly]=L(me.x,me.y),hw=h.w/2-3,hd=h.d/2-3;if(Math.abs(lx)>=hw||Math.abs(ly)>=hd||mz>=PN_HOUSE.wh)continue;
    const [cx,cy]=L(x/S3+MW/2,z/S3+MH/2),[fx,fy]=L(F.x/S3+MW/2,F.z/S3+MH/2),m=6;
    fit(fx,cx,-hw+m,hw-m);fit(fy,cy,-hd+m,hd-m);fit(F.y,y,0.3,GY(h.x,h.y)+PN_HOUSE.wh+PN_HOUSE.rh*0.45);return Math.max(0.12,k);}
  return camObsK(me,F,x,y,z);
}
// Every map (was FCS only; user 2026-12-08: back to a Hall Arena wall = flat blue screen): march anchor -> camera, pull in before the first
//  wall / pillar / ceiling / floor slab it would enter (user 2026-11-20: back to a wall = camera went inside the wall).
//  Ignored: thin posts / trees (circles under 0.7 m), thin or low pieces (rails, low cover), FCS fences.
const _camOB=[];
const CAMSELF={hide:false,near:1.05,show:1.3};   // camera closer than `near` m to our chest = own body hidden until it is back past `show`
function camObsK(me,F,x,y,z){
  const N=14,M=7;let k=1;const grid=OBS&&OBS.length?sgObs():null,mz=me.z||0,fl=TERR&&TERR.fl.length,ceil=MAPID==='fcs'||MAPS[MAPID]&&MAPS[MAPID].ceil;
  for(let i=1;i<=N;i++){const f=i/N,X=F.x+(x-F.x)*f,Y=F.y+(y-F.y)*f,Z=F.z+(z-F.z)*f,px=X/S3+MW/2,py=Z/S3+MH/2;let hit=false;
    if(ceil){const c=fcsCeilAt(px,py,mz);if(c<Infinity&&Y>GY(px,py)+c-0.3&&F.y<GY(px,py)+c)hit=true;}
    if(!hit&&grid)for(const q of sgNear(grid,px,py,M,_camOB)){if(q.k==='tfence'||q.k==='fcf'||q.k==='fct'||q.k==='fce')continue;
      if(q.hx===undefined?q.r<14:obsRR(q)<6)continue;
      const g0=GY(q.x,q.y),y0=obsLo(q,g0),y1=q.top!==undefined?q.top:g0+(q.hgt||0);if(y1-Math.max(y0,g0)<1.2||Y<y0||Y>y1+0.3)continue;
      if(obsD2(q,px,py)<(q.r+M)*(q.r+M)){hit=true;break;}}
    if(!hit&&fl){const h=Y-GY(px,py);if(terrSolid(px,py,h+0.2)||terrSolid(px,py,h-0.2))hit=true;}   // platforms / towers / bridges (Map Builder floor slabs)
    if(!hit&&PNL.length&&pnlSolidAt(px,py,Y-GY(px,py)))hit=true;   // thick breakable panels (camera went inside = the wall vanished)
    if(hit){k=Math.max(0.12,(i-1)/N-0.02);break;}}
  return k;
}
const combatCam={key:'',cast:0,release:1,weight:0,draw:0,impact:1,power:0};
function combatCameraImpact(power){
  if(!SET.shake||combatCam.impact<.12)return;
  combatCam.impact=0;combatCam.power=power;
}
function combatCameraCharge(me){
  const actor=PM3.get(me.id),lightPhase=me.lt?.[14]?.[0];
  if(lightPhase===1||lightPhase===3)return 1;
  if(me.dk?.[10]>DARK_MAW.cameraEnd-DARK_MAW.release)return .9;
  if(actor?.novaT>0)return .85;
  if(me.wn?.[9]===1||me.ea?.[3]===3||me.df?.[0]===1)return .85;
  if(me.sm?.[3]&16||me.wt?.[5]===1||me.wt?.[7]&&me.wt[3]===null)return .75;
  if(actor?.darkDashFx?.hold&&actor.darkDashFx.launchAt===null&&!actor.darkDashFx.cancelled)return .62;
  if(actor?.darkMarkCast&&!actor.darkMarkCast.live.launch||me.dk?.[12]>0&&me.dk[12]<DARK_WALTZ_ORB.start)return .58;
  if(me.ea?.[2]>0||me.kd>0&&me.hv||me.wt?.[10]>0||me.lt?.[4]<0)return .45;
  return 0;
}
function combatCameraFrame(me,dt,key){
  const C=combatCam;
  if(C.key!==key||!me.al||me.dn){C.key=key;C.cast=C.weight=C.draw=0;C.release=C.impact=1;}
  if(me.id!==NET.myId||!me.al||me.dn||!SET.shake)return 0;
  const charge=combatCameraCharge(me);
  if(charge){C.cast+=dt;C.weight=charge;C.release=1;C.draw=_cs(clamp((C.cast-.055)/.36,0,1));}
  else if(C.cast>0){C.release=0;C.cast=0;}
  C.release=Math.min(1,C.release+dt/.64);
  const castMotion=charge?-C.draw:C.release<.23?lerp(-C.draw,.82*C.draw,_cs(C.release/.23)):.82*C.draw*(1-_cs((C.release-.23)/.77));
  C.impact=Math.min(1,C.impact+dt/.22);
  const pulse=C.impact<.18?_cs(C.impact/.18):1-_cs((C.impact-.18)/.82);
  return C.weight*castMotion+pulse*C.power*.43;
}
// smooth-movement camera (user 2026-12-06, designs/movement-smooth.md): a FOV kick on dash/roll, dip on landings (LOCO.cam.dip from js/72-loco),
//  ledge pull-up: zoom in (pull 'zoom') or drop a little ('drop'), soft lag while running, small roll with the run lean
const CAMFX={on:true,kickFov:7,kickDecay:5,dip:0.22,pull:'zoom',pullZoom:0.82,pullDrop:0.35,lag:0,lagMax:0.45,roll:0};   // lag + roll off (user 2026-12-07: camera jitters a lot)
const _cfx={kick:0,ds:0,pull:0,lx:null,lz:0};
// ---- Skill camera keyframes (user 2026-12-13: "play the cam, not just shake: zoom in/out, go lower/higher, keyframes") ----
// camSeq(name) plays CAMKEYS[name] on MY camera only. Keys = [time s, {offsets}, ease into this key]; offsets sit on top of the frame:
//   d distance (m, + = further back) • h look height (m, moves camera + aim point) • l camera lift only (m, - = low angle looking up)
//   s side (share of half screen) • f FOV (deg) • r roll (deg). Ease: 'l' linear, 'i' in, 'o' out, default in-out. Last key back to 0.
// A new sequence starts from where the old one is (no pop). Off together with the camera-shake setting. Tune live: WD.CAMKEYS.
const CAMSEQ={cur:null,t:0,name:'',from:{},o:{d:0,h:0,s:0,l:0,f:0,r:0},cd:[]};
const CAMKEYS={
  // Frost
  frostforge:[[0.16,{d:-1.1,h:-0.25,f:-4},'o'],[0.5,{d:-1.2,h:-0.25,f:-4},'l'],[0.68,{d:0.7,l:0.3,f:3},'o'],[1.5,{}]],   // push in on the forge, burst out when the axe shows
  frostlunge:[[0.28,{d:-0.6,s:0.05,f:-2},'io'],[0.46,{d:1,h:-0.2,f:6},'o'],[0.75,{d:0.6,f:3}],[1.05,{d:1,l:0.5,f:1},'o'],[1.9,{}]],   // aim tight on the throw → rush (FOV up) → pull up over the spin
  frostslamgo:[[0.14,{d:0.5,l:0.7,h:-0.2},'o'],[3,{d:0.5,l:0.7,h:-0.2},'l'],[3.4,{}]],   // plunge from high ground: camera rises and looks down while hanging/diving (held until the landing)
  frostslam:[[0.07,{d:-0.35,l:-0.25,f:-3},'o'],[0.2,{d:0.5,f:4},'o'],[0.95,{}]],   // landing: snap in, kick out
  permafrost:[[0.18,{l:-0.45,h:-0.15,f:6},'o'],[0.6,{l:-0.35,f:4}],[2.7,{l:-0.35,f:4},'l'],[3.3,{}]],   // low + wide while sliding
  glacierwall:[[0.3,{d:1.4,l:0.9,h:0.2,f:2},'o'],[0.62,{s:0.05,d:2,l:1.4,h:0.3,f:3},'io'],[0.74,{s:0.09,d:1.7,l:1.35,h:0.3,f:1,r:2},'i'],[1.6,{s:0.09,d:1.7,l:1.35,h:0.3,f:1,r:2},'l'],[2.4,{}]],   // charge: pull out + rise (user 2026-12-13: higher, not top), creep in before the slash (tension); the hit = glacierwallhit
  glacierwallhit:[[0.04,{s:0.16,d:1.25,l:1.1,h:0.3,f:-1,r:3},'o'],[0.16,{s:-0.22,d:2.5,l:1.55,h:0.4,f:7,r:-2},'o'],[0.6,{s:-0.28,d:2.35,l:1.5,h:0.4,f:5,r:-1}],[2.2,{},'io']],   // started by the fwall event (js/72, mine): punch in + sway with the sword, kick back + swing left after the wall, drift, then one long smooth glide home (user 2026-12-13: no dead hold, restore better)
  // Storm
  orbshot:[[0.06,{d:-0.3,f:-2},'o'],[0.18,{d:0.35,f:2},'o'],[0.6,{}]],
  overload:[[0.3,{d:-0.4,h:0.35,l:-0.35,f:-3}],[0.4,{d:1.4,h:0.2,f:6},'o'],[0.9,{d:1.2,f:3},'l'],[1.6,{}]],   // look up at the rising orb, blow out with the dome
  stormaura:[[0.15,{d:-0.8,l:-0.3,f:-3},'o'],[0.45,{d:0.9,l:0.3,f:4},'o'],[4.6,{d:0.6,f:2}],[5.3,{}]],   // charge in, burst out, stay a bit wide for the 1.8x run
  aimmode:[[0.05,{d:0.5,f:3},'o'],[0.55,{}]],   // shot recoil (the aim zoom itself is stormAimFrame)
  // Nature (round 2026-12-13, round 2: bigger moves like Frost/Storm — side, roll, low/high)
  verdantdraw:[[0.1,{d:-0.3,s:0.06,l:0.15,f:-2,r:-1.5},'o'],[0.3,{d:-0.85,s:0.15,l:-0.1,h:0.05,f:-6,r:1}],[2.7,{d:-0.8,s:0.15,l:-0.1,h:0.05,f:-6,r:1},'l'],[3.3,{}]],   // over the shoulder, tight like aiming, held while the full shot is armed (nkfull takes over on the shot)
  thornrush:[[0.14,{d:-0.7,l:-0.3,s:-0.06,f:-5,r:-3},'o'],[0.32,{d:1.1,l:0.4,s:0.08,f:9,r:2.5},'o'],[0.75,{d:0.8,l:0.3,s:0.06,f:6,r:1}],[5.3,{d:0.6,l:0.2,s:0.06,f:4},'l'],[6.1,{}]],   // coil in, blow out with the bow spin, stay wide while it runs
  leafveil:[[0.12,{d:-0.4,l:0.25,f:-3,r:-2},'o'],[0.34,{d:0.7,l:-0.5,h:-0.15,f:11,r:2},'o'],[2.4,{d:0.5,l:-0.4,h:-0.1,f:9},'l'],[2.75,{d:-0.2,l:-0.1,f:-1,r:-1.5},'io'],[3.4,{}]],   // duck, whoosh out low + wide (speed), punch in as the form ends
  timberlance:[[0.35,{l:-0.3,h:0.3,s:-0.05,f:3,r:-1},'o'],[3,{l:-0.35,h:0.35,s:-0.05,f:3,r:-1},'l'],[3.5,{}]],   // low angle looking up at the tree growing over the shoulder (user 2026-12-07: no pull-back while conjuring)
  timberlancew:[[0.42,{l:-0.15,h:0.3,d:-0.35,s:-0.08,f:-2,r:-3.5},'i'],[1.6,{}]],   // wind-up (nktlw, mine): lean in + roll with the twist
  timberlancego:[[0.06,{d:-0.45,s:-0.08,f:-3,r:2},'i'],[0.2,{d:1,l:0.35,s:0.06,f:8,r:-2.5},'o'],[0.7,{d:0.7,l:0.3,f:5,r:-1}],[1.7,{},'io']],   // throw (nktlgo, mine): snap in, recoil out, glide home
  nkfull:[[0.05,{d:0.5,s:0.04,f:4,r:-2},'o'],[0.22,{d:0.3,f:2.5,r:0.8}],[0.75,{},'io']],   // my full-draw arrow released, no other sequence running (or Verdant Draw's): kick back + roll
  // kicks: short overlays on top of a running sequence (camKick)
  nkfullk:[[0.05,{d:0.45,f:3.5,r:-1.8},'o'],[0.2,{d:0.25,f:2,r:0.6}],[0.6,{},'io']],   // full shot during Thornrush
  nkba:[[0.03,{d:0.08,f:0.6},'o'],[0.2,{}]],   // every basic arrow: tiny recoil (user: camera felt lifeless)
  nktrf:[[0.1,{d:-0.22,f:-2.2},'o'],[0.35,{}]],   // Thornrush self-charge is full: a small breath in = ready
  tlboom:[[0.05,{d:-0.35,f:-3,r:1.5},'o'],[0.25,{d:0.35,f:3,r:-1},'o'],[0.9,{},'io']],   // my tree lands
  // Earth
  stonebarrage:[[0.2,{d:-0.5,l:-0.2,f:-2},'o'],[0.55,{d:0.3,f:2},'o'],[1.2,{}]],
  terraisle:[[0.35,{d:0.6,l:0.6}],[1.4,{d:0.6,l:0.6},'l'],[2.1,{}]],   // rise to see the spot and the isle coming up
  rockride:[[0.2,{l:-0.4,h:-0.2,f:6},'o'],[2.8,{l:-0.4,h:-0.2,f:6},'l'],[3.3,{}]],   // low + FOV up = speed
  bouldershove:[[0.42,{d:-0.6,s:0.05,f:-3}],[0.58,{d:-0.75,s:0.05,f:-4},'l'],[0.7,{d:0.9,f:5},'o'],[1.35,{}]],   // lean in while the rocks merge, push out on the shove
};
const _camEase=(u,e)=>e==='l'?u:e==='i'?u*u:e==='o'?1-(1-u)*(1-u):_ssC(u);
// vertical camera jolt (Glacier Wall round 3): up/down bumps that die out = something heavy came out of the ground (instead of the random shake)
const CAMJOLT={a:0,t:0,dur:0.2,hz:16};
function camJolt(a,dur){if(!SET.shake||globalThis.WARM_MUTE)return;if(a<CAMJOLT.a*(1-CAMJOLT.t/CAMJOLT.dur))return;CAMJOLT.a=a;CAMJOLT.t=0;CAMJOLT.dur=dur||0.2;}
// camKick(name): a short CAMKEYS overlay added on top of the running sequence (shot recoil while a skill sequence holds the frame)
const CAMKICK={cur:null,t:0};
function camKick(name){const K=CAMKEYS[name];if(!K||!SET.shake)return;CAMKICK.cur=K;CAMKICK.t=0;}
function camKickAdd(o,dt){const K=CAMKICK.cur;if(!K)return;const t=(CAMKICK.t+=dt);let i=0;while(i<K.length&&K[i][0]<=t)i++;
  if(i>=K.length){CAMKICK.cur=null;return;}const t0=i?K[i-1][0]:0,a=i?K[i-1][1]:{},b=K[i][1],e=_camEase((t-t0)/Math.max(1e-4,K[i][0]-t0),K[i][2]);
  for(const k in o)o[k]+=(a[k]||0)+((b[k]||0)-(a[k]||0))*e;}
function camSeq(name){const K=CAMKEYS[name];if(!K||!SET.shake)return;CAMSEQ.from={...CAMSEQ.o};CAMSEQ.cur=K;CAMSEQ.t=0;CAMSEQ.name=name;}
function camSeqTick(me,dt){
  // my skill casts: a slot's cooldown jumping up = that skill was used
  if(CAMSEQ.id!==me.id){CAMSEQ.id=me.id;CAMSEQ.cd=[];CAMSEQ.cur=null;}
  if(me.cd&&me.al&&me.id===NET.myId){const ids=getKit(me.id).ids||[];for(let i=0;i<4;i++){const c=me.cd[i+1]||0,p=CAMSEQ.cd[i];if(p!==undefined&&c>p+0.5){const S=SPELL_LIST[ids[i]];if(S)camSeq(S.id);}CAMSEQ.cd[i]=c;}}
  const o=CAMSEQ.o;for(const k in o)o[k]=0;const K=CAMSEQ.cur;
  if(!me.al||me.dn){CAMSEQ.cur=null;CAMKICK.cur=null;return;}
  if(K){const t=(CAMSEQ.t+=dt);let i=0;while(i<K.length&&K[i][0]<=t)i++;
    if(i>=K.length)CAMSEQ.cur=null;
    else{const t0=i?K[i-1][0]:0,a=i?K[i-1][1]:CAMSEQ.from,b=K[i][1],e=_camEase((t-t0)/Math.max(1e-4,K[i][0]-t0),K[i][2]);
      for(const k in o)o[k]=(a[k]||0)+((b[k]||0)-(a[k]||0))*e;}}
  camKickAdd(o,dt);}
function camFxTick(me,dt){
  const dsNow=!!(me.ds||me.d2&&me.d2[1]>=2);if(dsNow&&!_cfx.ds)_cfx.kick=1;_cfx.ds=dsNow;
  _cfx.kick=Math.max(0,_cfx.kick-dt*CAMFX.kickDecay);
  const pw=me.lgd&&me.lgd[0]>0?Math.sin(Math.PI*Math.min(1,me.lgd[1])):0;_cfx.pull+=(pw-_cfx.pull)*Math.min(1,dt*10);
}
function updateCamera(me,dt){
  const lightStep=LGV.st.get(me.id)?.step;
  if(lightStep&&(LGV.now-lightStep.t0)/1000<LGSH.stepOut+LGSH.stepHide){
    me={...me,x:lightStep.x,y:lightStep.y,z:lightStep.h};
  }
  // ร่าย/ยิง Abyssal Beam: กล้องหมุนได้เร็วเท่าลำเท่านั้น (ผู้ใช้ 2026-11-01) เมาส์ยังบังคับทิศลำ
  // (เดิม: กล้องหมุนช้าตามลำ Abyssal Beam — ผู้ใช้ 2026-11-15 ไม่ชิน → กล้องหมุนตามเมาส์ปกติ ลำค่อยตามไปเอง)
  WBY=me.wt&&me.wt[7]&&me.al?yaw:null;
  AIMZ+=(((me.kd>0&&me.hv)?.35:0)-AIMZ)*Math.min(1,dt*10);if(AIMZ<0.001)AIMZ=0;
  const key=builtKey+'|'+me.id,motion=combatCameraFrame(me,dt,key);
  if(CAMFX.on)camFxTick(me,dt);
  camSeqTick(me,dt);const SQ=CAMSEQ.o;
  {const fv=SET.fov*(1-0.25*AIMZ)+WTLF.fov+motion*2.15+(CAMFX.on?CAMFX.kickFov*_cs(_cfx.kick):0)+SQ.f;if(Math.abs(cam.fov-fv)>0.01){cam.fov=fv;cam.updateProjectionMatrix();}}
  let px=tx(me.x),pz=tz(me.y);
  if(me.wn&&me.wn[5]&&me.al){const T=CAM_TRACK,k=1-Math.exp(-16*dt);if(T.fk!==builtKey+'|'+me.id||Math.hypot(px-T.fx,pz-T.fz)>6){T.fx=px;T.fz=pz;T.fk=builtKey+'|'+me.id;}else{T.fx+=(px-T.fx)*k;T.fz+=(pz-T.fz)*k;}px=T.fx;pz=T.fz;}else CAM_TRACK.fk='';   // flight: the view follows a smoothed point, so snapshot or prediction jitter does not shake the screen
  const chase=me.id===NET.myId&&me.al?me.dk?.[11]:null;
  if(chase){
    const [x,y,t,flow]=chase;
    if(t>(flow?DARK_CHASE_FLOW.hit-.045:DARK_NF.appear))yaw=lerpAng(yaw,Math.atan2(y-me.y,x-me.x),1-Math.exp(-(flow?20:12)*dt));
  }
  const fx=Math.cos(yaw),fz=Math.sin(yaw),rx=-fz,rz=fx;
  const target=cameraFrame(me),ground=GY(me.x,me.y)+(me.z||0),cut=!CAM_TRACK.has||CAM_TRACK.key!==key;
  const fast=target===CAM_FRAMES.waterDragon||target===CAM_FRAMES.radianceStrike||target===CAM_FRAMES.darknessMaw;
  const blend=cut?1:1-Math.exp(-(target.k||(fast?14:8))*dt);   // k = own blend rate (slow drifts)
  for(const k of ['dist','h','side','lift'])CAM_FRAME[k]=lerp(CAM_FRAME[k],target[k]||0,blend);
  const dist=(CAM_FRAME.dist+SQ.d)*(1-0.15*AIMZ)*(CAMFX.on&&CAMFX.pull==='zoom'?1-(1-CAMFX.pullZoom)*_cfx.pull:1),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const side=(CAM_FRAME.side+SQ.s)*dist*Math.tan(cam.fov*Math.PI/360)*cam.aspect;
  const focus=_camFocus.set(px+rx*side,ground+CAM_FRAME.h+SQ.h+motion*.27,pz+rz*side);
  // กล้องอยู่หลังผู้เล่น: ถ้าหลังชนขอบแผนที่ ให้ "ร่นกล้องเข้าหาตัว + ยกสูงขึ้น" แทนการบีบพิกัดทีละแกน (เดิมกล้องไปทับหัวตัวละคร)
  // กล้องล้ำเข้าไปในตัวกำแพงได้ (กำแพงหนา ~1.6 หน่วย ฝั่งหลังกำแพงโปร่ง มองทะลุเห็นตัวละคร) เกินกว่านั้นให้ร่นกล้องเข้าหาตัว
  const cfg=MAPCAM[MAPID]||MAPCAM.castle,hx=MW*S3/2,hz=MH*S3/2,bx=hx-1.2+cfg.m,bz=hz-1.2+cfg.m,ox=-fx*dist*cp,oz=-fz*dist*cp;
  const lim=(f,o,b)=>o>1e-6?(b-f)/o:o<-1e-6?(-b-f)/o:1;
  const k=Math.max(0.45,Math.min(1,lim(focus.x,ox,bx),lim(focus.z,oz,bz)));
  let x=focus.x+ox*k,z=focus.z+oz*k,y=focus.y+dist*sp*k+CAM_FRAME.lift+SQ.l+(1-k)*0.35;   // ร่นเข้าเป็นเส้นตรงหาไหล่ (เดิมยกสูง = หลังชนกำแพงแล้วตัวตกขอบจอล่างเหลือแต่หัว)
  x=clamp(x,-bx,bx);z=clamp(z,-bz,bz);
  if(TERR){   // เนินบังกล้อง: ร่นกล้องเข้าหาตัวจนพ้นพื้น
    for(let i=1;i<=10;i++){const f=i/10,X=focus.x+(x-focus.x)*f,Z=focus.z+(z-focus.z)*f,Y=focus.y+(y-focus.y)*f;if(Y<TW(X,Z)+0.4){const f2=Math.max(0.15,(i-1)/10);x=focus.x+(x-focus.x)*f2;z=focus.z+(z-focus.z)*f2;y=focus.y+(y-focus.y)*f2;break;}}
    y=Math.max(TW(x,z)+0.5,y);
  }else y=Math.max(0.5,y);
  // จุดยึดสำหรับตรวจห้องอยู่ที่ตัวเรา ไม่ใช่ไหล่ที่อาจอยู่นอกห้องแคบ
  const anchor=_camAnchor.set(px,ground+1.35,pz);
  {const k2=camRoomK(me,anchor,x,y,z);if(k2<1){x=anchor.x+(x-anchor.x)*k2;y=anchor.y+(y-anchor.y)*k2;z=anchor.z+(z-anchor.z)*k2;}}
  // พุ่ง/เทเลพอร์ต/ทะยาน: พากล้องตามการย้ายตัวก่อนเกลี่ยระยะ ป้องกันกล้องไล่หลังแล้วหันกลับหาตัว
  // หมุนตามเมาส์ทันที (เดิมเกลี่ยตำแหน่ง 25/วิ = กล้องลอย ๆ ตามหลังตอนหัน) • เกลี่ยแค่ "ระยะจากจุดมอง":
  //   ชนผนัง/เนิน = หดเข้าทันที (ไม่ทะลุ) • พ้นแล้ว = ค่อย ๆ ถอยกลับ (ไม่กระตุก) • พื้นสูงต่ำ = ความสูงตามแบบนุ่ม
  const wd=Math.hypot(x-focus.x,y-focus.y,z-focus.z)||1e-3;
  if(cut||!(CAM_TRACK.r>0))CAM_TRACK.r=wd;
  else CAM_TRACK.r=wd<CAM_TRACK.r?wd:CAM_TRACK.r+(wd-CAM_TRACK.r)*(1-Math.exp(-(CAMSEQ.cur?30:5)*dt));   // keyframed zoom-out follows the keys
  const rk=CAM_TRACK.r/wd;
  if(cut||!(CAM_TRACK.gy!==undefined)||Math.abs(ground-CAM_TRACK.gy)>3)CAM_TRACK.gy=ground;
  else CAM_TRACK.gy+=(ground-CAM_TRACK.gy)*(1-Math.exp(-18*dt));
  const gyo=CAM_TRACK.gy-ground;
  camPos.set(focus.x+(x-focus.x)*rk,focus.y+(y-focus.y)*rk+gyo,focus.z+(z-focus.z)*rk);
  CAM_TRACK.has=true;CAM_TRACK.key=key;CAM_TRACK.x=px;CAM_TRACK.y=ground;CAM_TRACK.z=pz;
  // ตรวจตำแหน่งหลังเกลี่ยด้วย: ตอนเพิ่งเข้าห้อง กล้องเฟรมก่อนอาจยังอยู่นอกผนัง
  {const roomK=camRoomK(me,anchor,camPos.x,camPos.y,camPos.z);if(roomK<1)camPos.lerpVectors(anchor,camPos,roomK);}
  camPos.x=clamp(camPos.x,-bx,bx);camPos.z=clamp(camPos.z,-bz,bz);
  camPos.y=Math.max(TERR?TW(camPos.x,camPos.z)+0.5:0.5,camPos.y);
  {const d=camPos.distanceTo(anchor);CAMSELF.hide=me.id===NET.myId&&me.al&&(CAMSELF.hide?d<CAMSELF.show:d<CAMSELF.near);}   // wall pulled the camera onto our back: hide our own body (js/35) instead of a screen full of robe
  if(CAMFX.on){   // soft lag while walking (not dashing: big jumps), landing dip, ledge pull drop
    if(!CAMFX.lag||_cfx.lx===null||me.ds||Math.hypot(px-_cfx.lx,pz-_cfx.lz)>CAMFX.lagMax*3){_cfx.lx=px;_cfx.lz=pz;}
    else{const k=1-Math.exp(-dt/CAMFX.lag);_cfx.lx+=(px-_cfx.lx)*k;_cfx.lz+=(pz-_cfx.lz)*k;}
    let dx=_cfx.lx-px,dz=_cfx.lz-pz;const dl=Math.hypot(dx,dz);if(dl>CAMFX.lagMax){dx*=CAMFX.lagMax/dl;dz*=CAMFX.lagMax/dl;}
    camPos.x+=dx;camPos.z+=dz;camPos.y-=CAMFX.dip*(LOCO.cam.dip||0)+(CAMFX.pull==='drop'?CAMFX.pullDrop*_cfx.pull:0);
  }
  cam.position.copy(camPos);
  {const u=(performance.now()-CAMDIP.t0)/1000/CAMDIP.d;if(u>=0&&u<1){const k=u<0.2?_ssC(u/0.2):1-_ssC((u-0.2)/0.8);cam.position.y-=CAMDIP.a*k;camDipLook=CAMDIP.a*k*0.6;}else camDipLook=0;}   // camera dip (camDip)
  if(CAMJOLT.a>0){CAMJOLT.t+=dt;const u=CAMJOLT.t/CAMJOLT.dur;if(u>=1)CAMJOLT.a=0;else cam.position.y-=CAMJOLT.a*(1-u)*(1-u)*Math.cos(u*CAMJOLT.dur*CAMJOLT.hz*Math.PI*2);}   // first bump = down
  if(shakeA>0)cam.position.add(new THREE.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(shakeA*0.02));
  camLook.set(focus.x+fx*8*cp,focus.y+gyo-8*sp+1.2*sp-camDipLook,focus.z+fz*8*cp);
  cam.lookAt(camLook);
  if(SQ.r)cam.rotateZ(SQ.r*Math.PI/180);
  if(CAMFX.on&&CAMFX.roll&&LOCO.cam.roll)cam.rotateZ(LOCO.cam.roll*CAMFX.roll);   // small tilt with the run lean
  if(TF_CAM.w>0)tfCamBlend(cam,TF_CAM.w);   // Storm ult Thunder Flash: lift to watch the rise + slam (js/20)
  // test camera hook (headless captures): aim keeps using the real game camera, else the crosshair ray comes from the test camera
  if(window.WD&&window.WD.camHook){CAMAIM.p.copy(cam.position);CAMAIM.q.copy(cam.quaternion);CAMAIM.on=true;window.WD.camHook(cam);}else CAMAIM.on=false;
}
// Thunder Flash camera (user round 7): rises slowly over the charge, then keeps creeping up (never frozen),
// looks up at the charge; on the slam it dives down with the strike and looks at the impact, then eases back on the return
const _tfC=new THREE.Vector3(),_tfL=new THREE.Vector3(),_tfD=new THREE.Vector3(),_tfQ=new THREE.Quaternion(),_tfM=new THREE.Matrix4(),_tfUp=new THREE.Vector3(0,1,0);
const TF_CAMP={back:4,side:5,up:6,creep:1.6,lookUp:.75,dive:3.2,diveT:.07,push:2,drift:1};   // m, m/s, s (drift = slow push-in after the slam, never frozen)
function tfCamBlend(cam,w){const C=TF_CAM,K=TF_CAMP,S=C.S,E=C.E,t=C.t;_tfD.subVectors(E,S).setY(0);const L=_tfD.length()||1;_tfD.multiplyScalar(1/L);
  const up=K.up+K.creep*Math.max(0,Math.min(t,C.SL)-C.R0);   // creeping rise until the slam
  const sl=t<C.SL?0:Math.min(1,(t-C.SL)/K.diveT),dv=sl*sl*(3-2*sl);   // slam dive (fast)
  _tfC.copy(S).addScaledVector(_tfD,-K.back+K.push*dv+K.drift*Math.max(0,t-C.SL-K.diveT)).add(_tfL.set(-_tfD.z,0,_tfD.x).multiplyScalar(K.side));_tfC.y+=up-K.dive*dv;
  const ch=Math.min(1,Math.max(0,(t-C.R0)/(C.SL-C.R0)));   // look follows the charge up, then the strike down to the ground
  _tfL.copy(E);_tfL.y+=lerp(3,TF_UP*K.lookUp,ch*ch)*(1-dv)+.5*dv;
  _tfM.lookAt(_tfC,_tfL,_tfUp);_tfQ.setFromRotationMatrix(_tfM);
  cam.position.lerp(_tfC,w);cam.quaternion.slerp(_tfQ,w);}
function menuCamera(now){
  const t=now/9000,rx=MW*S3*0.36,rz=MH*S3*0.36;
  cam.position.set(Math.cos(t)*rx,MAPID==='castle'?20+Math.sin(t*0.7)*4:16,Math.sin(t)*rz);
  cam.lookAt(0,4,0);
}
