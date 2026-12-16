// Fire v2 capture (user 2026-12-15, designs/fire-v2.md): basic fireball (7 dmg / 0.7 s) and Hot Arm (right click: 25/25/40, special charge).
// Run: node tools/headless.js --game --url "index.html?nosw&part=12" --js tools/capture-fire-v2.js --timeout 300 --quiet
WD.SHR.on=false;
const P=WD.PATHS.findIndex(x=>x.id==='pyro');await HL.solo({kit:String(P)});HL.step(30);const G=WD.G,me=HL.me(),I=WD.INPUT;if(G.tr)G.tr.god=0;
me.kitIds=['seekerember','flamefist','firedash','ringofembers'];
const c=Math.cos(me.ang),s=Math.sin(me.ang);
const foes=[0,1,2].map(i=>{const f=WD.spawnBot(0,0,me.x+c*(200+i*30)+(-s)*(i-1)*60,me.y+s*(200+i*30)+c*(i-1)*60);if(f.ai)f.ai.still=1;f.inv=0;return f;});
HL.step(10);for(const f of foes){f.hp=f.maxHp=1000;}
for(let i=0;i<10;i++){await HL.sleep(200);HL.step(1);}
{const C=CanvasRenderingContext2D.prototype;let sk=0;const mt=C.measureText;C.measureText=function(t){if(String(t).includes('บังคับกล้อง'))sk=1;return mt.call(this,t);};for(const k of ['fill','stroke','fillText','fillRect','strokeText']){const f=C[k];C[k]=function(...x){if(sk)return;return f.apply(this,x);};}const cr=C.clearRect;C.clearRect=function(...x){sk=0;return cr.apply(this,x);};}
const out={},cnt={};let tag='pspark';
const shot=()=>{const g=WD.gl.domElement,W=g.width,H=g.height,cw=W*.7,ch=H*.7,sx=W*.15,sy=H*.08;const cv=document.createElement('canvas');cv.width=560;cv.height=560*ch/cw;cv.getContext('2d').drawImage(g,sx,sy,cw,ch,0,0,cv.width,cv.height);cnt[tag]=(cnt[tag]||0);out['motion_'+tag+'_'+String(cnt[tag]++).padStart(3,'0')]=cv.toDataURL('image/jpeg',.85);};
let cx=me.x,cy=me.y,side=1,camK=1,sideCam=0;
WD.camHook=(cam)=>{if(!sideCam){cx+=(me.x-cx)*0.25;cy+=(me.y-cy)*0.25;}const fx=WD.tx(cx),fz=WD.tz(cy),gy=WD.groundH(cx,cy,me.z);if(sideCam){cam.position.set(fx+s*sideCam*10,gy+1.8+(me.z-gy)*0.5,fz-c*sideCam*10);cam.lookAt(fx+c*1.5,gy+1.1+(me.z-gy)*0.5,fz+s*1.5);return;}cam.position.set(fx-c*6*camK+s*9*side*camK,gy+3.2*camK+(me.z-gy)*0.6,fz-s*6*camK-c*9*side*camK);cam.lookAt(fx+c*4*camK,gy+1+(me.z-gy)*0.6,fz+s*4);};
const LK={};for(const k of ['ax','ay','ah','gx','gy']){LK['_'+k]=I[k];Object.defineProperty(I,k,{configurable:true,get(){return k in LK?LK[k]:LK['_'+k];},set(v){LK['_'+k]=v;}});}   // camera aim overwrites INPUT every frame: lock it
const f0=foes[1],aimAt=(x,y,h)=>{LK.ax=x;LK.ay=y;LK.ah=h;LK.gx=x;LK.gy=y;};
const reset=()=>{for(const f of foes){f.hp=f.maxHp;f.brn=0;f.brnN=0;}for(const k in me.cd)me.cd[k]=0;I.fire=0;I.sh=0;};
const place=(f,d,l)=>{f.x=me.x+c*d+(-s)*l;f.y=me.y+s*d+c*l;};
{const Q=new URLSearchParams(location.search);for(const nm of ['ha_1','ha_2','ha_ch','ha_3'])if(Q.has('j'+nm)){const v=Q.get('j'+nm).split(',').map(Number);for(const r of WD.CANIM[nm].j)if(r[0]<1)for(let i=0;i<7;i++)r[i+1]=v[i];}if(Q.has('lz')){const K=WD.CANIM.ha_3.k;for(const r of [K[0],K[1]]){r[6]=+Q.get('lz');r[5]=+(Q.get('lx')||r[5]);r[3]=+(Q.get('yaw')||r[3]);}}
  if(Q.has('hl')){const v=Q.get('hl').split(',').map(Number),E=WD.HA_LEGS.ha_ch;E.drop=v[0];E.lean=v[1];if(v.length>2){E.R[0]=v[2];E.L[0]=v[3];}if(v.length>4)E.toF=v[4];if(v.length>5)E.bp=v[5];if(v.length>6){E.R[1]=v[6];E.L[1]=v[7];}}
  for(const nm of ['ha_1','ha_2','ha_ch','ha_3','se_flick'])if(Q.has('k'+nm)){const v=Q.get('k'+nm).split(',');for(const r of (nm==='ha_ch'?WD.CANIM[nm].k.slice(1):nm==='se_flick'?WD.CANIM[nm].k.slice(1,3):WD.CANIM[nm].k.slice(0,1)))if(r[0]<1)v.forEach((x,i)=>{if(x!=='')r[i+1]=+x;});}}   // tuning; kha_X=Rx,Rz,yaw,lean,Lx,Lz,bodyZ,dip (empty = keep)
const res={},PART=new URLSearchParams(location.search).get('part')||'12',on=n=>PART.includes(String(n));
// 1) basic fireball: hold left click 3 s at a foe 8 m away
if(on(1)){
tag='fv2ba';reset();place(foes[0],900,-700);place(foes[1],160,0);place(foes[2],900,700);HL.step(6);aimAt(f0.x,f0.y,(f0.z||0)+1.2);
I.fire=1;for(let i=0;i<90;i++){HL.step(2);shot();}I.fire=0;for(let i=0;i<10;i++){HL.step(2);shot();}
res.ba={dmg:1000-Math.round(f0.hp),burn:f0.brn|0};
}
// 2) Hot Arm: three right clicks at a foe 1.5 m away (25, 25, then the special 40 with a 0.4 s charge and a push)
if(on(2)){
tag='fv2ha';reset();WD.hotArmReset(me);me.haN=3;me.haSp=1;place(foes[0],900,-700);place(foes[1],32,0);place(foes[2],900,700);HL.step(6);aimAt(f0.x,f0.y,(f0.z||0)+1.2);
sideCam=+(new URLSearchParams(location.search).get('sc')||0.5);cx=me.x+c*12;cy=me.y+s*12;const log=[];const st=()=>({hp:Math.round(f0.hp),d:Math.round(Math.hypot(f0.x-me.x,f0.y-me.y)),n:me.haN,sp:me.haSp});
for(let i=0;i<4;i++){HL.step(2);shot();}
const hud=nm=>{const cs=[...document.querySelectorAll('canvas')].filter(c=>c.width>300);const W=cs[0].width,H=cs[0].height,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');for(const c of cs)g.drawImage(c,0,0,W,H);
  const z=document.createElement('canvas');z.width=360;z.height=240;z.getContext('2d').drawImage(cv,W/2-180,H/2-90,360,240,0,0,360,240);out['hud_'+nm]=z.toDataURL('image/png');};
hud('3sp');
const feet=()=>{const o=HL.o(),T=WD.THREE,b=n=>o.fileModel.getObjectByName(n).getWorldPosition(new T.Vector3());const hp=b('hips'),t=new T.Vector3(WD.tx(f0.x)-hp.x,0,WD.tz(f0.y)-hp.z).normalize(),sd=new T.Vector3(-t.z,0,t.x),r={};
  for(const n of ['foot_L','foot_R']){const v=b(n).sub(hp);r[n]=[+v.dot(t).toFixed(2),+v.dot(sd).toFixed(2)];}r.hipY=+hp.y.toFixed(2);r.mcW=+(o.mcW||0).toFixed(2);r.l0=[+o.legs[0].rotation.x.toFixed(2),+o.legs[0].rotation.z.toFixed(2)];r.l1=[+o.legs[1].rotation.x.toFixed(2),+o.legs[1].rotation.z.toFixed(2)];r.caN=o.caN;r.S=o.haS&&[o.haS.R[0].toFixed(2),o.haS.L[0].toFixed(2)].join();r.w=+(o.haLegW||0).toFixed(2);r.dbg=JSON.stringify(o.haDbg);r.fl=b("foot_L").toArray().map(v=>+v.toFixed(2)).join();if(o.haHF){const f=o.haHF.clone().transformDirection(o.fileModel.getObjectByName("head").matrixWorld);r.headDeg=Math.round(Math.atan2(f.x*t.z-f.z*t.x,f.x*t.x+f.z*t.z)*57.3);r.headDown=+f.y.toFixed(2);}return r;};   // feet: [toward foe, sideways] m from the hips
var T3=WD.THREE,arm=()=>{const o=HL.o(),b=n=>o.fileModel.getObjectByName(n).getWorldPosition(new T3.Vector3());const sh=b('upper_arm_L'),h=b('hand_L'),v=h.clone().sub(sh);v.y=0;const t=new T3.Vector3(WD.tx(f0.x),0,WD.tz(f0.y)).sub(new T3.Vector3(sh.x,0,sh.z));return {deg:Math.round(v.angleTo(t)*57.3*Math.sign(v.x*t.z-v.z*t.x||1)),reach:+h.distanceTo(sh).toFixed(2)};};
// timeline: shoulder-line twist vs target (deg, + = wound back) and fist-to-head distance (m), every 2 frames
const tw=[],fh=[],twist=()=>{const o=HL.o(),b=n=>o.fileModel.getObjectByName(n).getWorldPosition(new T3.Vector3());const L=b('upper_arm_L'),R=b('upper_arm_R'),v=L.clone().sub(R);v.y=0;const t=new T3.Vector3(WD.tx(f0.x)-R.x,0,WD.tz(f0.y)-R.z);
  tw.push(Math.round(v.angleTo(t)*57.3));{const hd=b('hand_L'),hp=b('hips'),he=b('head');fh.push((hd.y-hp.y).toFixed(2)+'/'+(he.y-hd.y).toFixed(2)+'/'+b('hand_R').distanceTo(he).toFixed(2));}};
for(let k=0;k<3;k++){I.sh=1;HL.step(2);shot();twist();I.sh=0;for(let i=0;i<(k<2?12:36);i++){HL.step(2);shot();twist();if(k<2&&i===(k?8:4)){log.push(arm());log.push(feet());}if(k===2&&i===12)log.push(feet());if(k===2&&i===21){log.push(arm());log.push(feet());}if(k===2&&i===8)hud('ch');}log.push(st());if(k<2)hud('n'+(2-k));}
for(let i=0;i<8;i++){HL.step(2);shot();}
res.ha=log;res.tw=tw.join(',');res.fh=fh.join(',');
}
// 5) Seeker Ember VFX only: one throw, camera rides beside the wisp, every frame (pack slow: --fps 6)
if(on(5)){
tag='fv2sev';reset();WD.hotArmReset(me);place(foes[0],900,-700);place(foes[1],120,20);place(foes[2],900,700);HL.step(6);aimAt(me.x+c*300,me.y+s*300,1.2);
const T3=WD.THREE,wp=new T3.Vector3(),vd=new T3.Vector3(1,0,0);let last=null,last0=null;const prev=WD.camHook;
WD.camHook=(cam)=>{let w=null;for(const o of WD.JM3.values())if(o.pt==='swisp'){w=o;break;}if(w){wp.copy(w.g.position);last=wp.clone();}const P=last||new T3.Vector3(WD.tx(me.x),WD.groundH(me.x,me.y,me.z)+1.3,WD.tz(me.y));
  if(w&&last0){vd.copy(wp).sub(last0);vd.y=0;if(vd.lengthSq()>1e-6)vd.normalize();else vd.set(1,0,0);}if(w)last0=wp.clone();cam.position.set(P.x-vd.z*3.0+vd.x*0.5,P.y+0.45,P.z+vd.x*3.0+vd.z*0.5);cam.lookAt(P.x,P.y,P.z);};
I.c.q=(I.c.q|0)+1;for(let i=0;i<40;i++){HL.step(1);shot();}WD.camHook=prev;
}
// 4) Seeker Ember (Q): foe 6 m ahead and 1 m to the side, aim straight ahead (the wisp must bend in); 3 throws = 3 stacks
if(on(4)){
tag='fv2se';reset();WD.hotArmReset(me);place(foes[0],900,-700);place(foes[1],120,20);place(foes[2],900,700);HL.step(6);aimAt(me.x+c*300,me.y+s*300,1.2);
sideCam=+(new URLSearchParams(location.search).get('sc')||0.5);cx=me.x+c*(+(new URLSearchParams(location.search).get('cxo')||40));cy=me.y+s*(+(new URLSearchParams(location.search).get('cxo')||40));const lg=[];
for(let k=0;k<3;k++){I.c.q=(I.c.q|0)+1;for(let i=0;i<40;i++){HL.step(2);if(k===0||i%2===0)shot();}lg.push({hp:Math.round(f0.hp),n:me.haN,sp:me.haSp,caN:HL.o().caN});}
res.se=lg;sideCam=0;
{tag='fv2sef';HL.step(30);let orb=null;const prev=WD.camHook;WD.camHook=(cam)=>{if(orb===null)return prev(cam);const fx=WD.tx(me.x),fz=WD.tz(me.y),gy=WD.groundH(me.x,me.y,me.z),a=me.ang+orb;cam.position.set(fx+Math.cos(a)*3.2,gy+1.3,fz+Math.sin(a)*3.2);cam.lookAt(fx,gy+1.0,fz);};
  const armA=()=>{const T3=WD.THREE,o=HL.o(),b=n=>o.fileModel.getObjectByName(n).getWorldPosition(new T3.Vector3());const sh=b('upper_arm_L'),h=b("hand_L"),v=h.clone().sub(sh);const up=+(v.y/v.length()).toFixed(2);v.y=0;const t=new T3.Vector3(WD.tx(me.x+Math.cos(me.ang)*10)-WD.tx(me.x),0,WD.tz(me.y+Math.sin(me.ang)*10)-WD.tz(me.y));const tn=t.clone().normalize(),R=new T3.Vector3(-tn.z,0,tn.x),rs=+b('upper_arm_R').sub(sh).dot(R).toFixed(2),d=h.clone().sub(sh);return {deg:Math.round(v.angleTo(t)*57.3*Math.sign(v.x*t.z-v.z*t.x||1)),up,reach:+h.distanceTo(sh).toFixed(2),f:+d.dot(tn).toFixed(2),r:+d.dot(R).toFixed(2),rs,u:+d.y.toFixed(2)};};orb=0.6;HL.step(1);shot();orb=null;I.c.q=(I.c.q|0)+1;HL.step(9);res.seArm=armA();HL.step(20);res.seArm2=armA();for(const o of [0.6,1.57,2.6]){orb=o;HL.step(1);shot();}HL.step(30);for(const o of [0.6,1.57]){orb=o;HL.step(1);shot();}orb=null;WD.camHook=prev;}
}
// 3) charge stills: special charge held ~0.3 s, shot from 6 angles around the player (close, at body height)
if(on(3)){
tag='fv2chs';reset();WD.hotArmReset(me);me.haN=1;me.haSp=1;place(foes[0],900,-700);place(foes[1],32,0);place(foes[2],900,700);HL.step(6);aimAt(f0.x,f0.y,(f0.z||0)+1.2);
let orb=null;const prev=WD.camHook;WD.camHook=(cam)=>{if(orb===null)return prev(cam);const fx=WD.tx(me.x),fz=WD.tz(me.y),gy=WD.groundH(me.x,me.y,me.z),a=me.ang+orb;cam.position.set(fx+Math.cos(a)*3.2,gy+1.0,fz+Math.sin(a)*3.2);cam.lookAt(fx,gy+0.65,fz);};
I.sh=1;HL.step(2);I.sh=0;HL.step(+(new URLSearchParams(location.search).get('cht')||16));
for(const o of [0,0.8,1.57,2.4,3.14,-1.57]){orb=o;HL.step(1);shot();}
{const T3=WD.THREE,o=HL.o(),b=n=>o.fileModel.getObjectByName(n).getWorldPosition(new T3.Vector3()),t=new T3.Vector3(Math.cos(me.ang),0,Math.sin(me.ang));t.set(WD.tx(me.x+Math.cos(me.ang))-WD.tx(me.x),0,WD.tz(me.y+Math.sin(me.ang))-WD.tz(me.y)).normalize();const sd=new T3.Vector3(-t.z,0,t.x);
  const tilt=(a,c)=>{const v=b(c).sub(b(a));return [Math.round(Math.atan2(v.dot(t),v.y)*57.3),Math.round(Math.atan2(v.dot(sd),v.y)*57.3)];};const hp=b('hips'),rel=n=>{const v=b(n).sub(hp);return [+v.dot(t).toFixed(2),+v.dot(sd).toFixed(2),+v.y.toFixed(2)];};
  res.chs={spine:tilt('spine','chest'),chest:tilt('chest','neck'),neck:tilt('neck','head'),handL:rel('hand_L'),elbL:rel('forearm_L'),handR:rel('hand_R'),head:rel('head'),kneeR:rel('shin_R'),kneeL:rel('shin_L'),footR:rel('foot_R'),footL:rel('foot_L'),hipY:+hp.y.toFixed(2)};}
orb=null;WD.camHook=prev;HL.step(40);
}
return {res,images:out};
