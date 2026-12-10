// Pyro capture (headless, notes/pyro-tdm.md • two forms user 2026-12-09 round 2): fireball (left click), Flame Fist summon + glow,
// punch combo + ground punch, Ring of Embers, dash punch + fire fan, Fire Whirl, Fire Dash trail. Run: python tools/serve.py 8765, then
//   node tools/headless.js --game --url "index.html?nosw&part=2" --js tools/capture-pyro-tdm.js --timeout 400 --quiet
//   (big image payloads stall: run one or two parts at a time)
//   python tools/pack-motion-gif.py pspark pfon ppunch pring pdpunch pwhirl pfdash pslam3 --fps 20   (part 9 = pslam3)
WD.SHR.on=false;
const P=WD.PATHS.findIndex(x=>x.id==='pyro');await HL.solo({kit:String(P)});HL.step(30);const G=WD.G,me=HL.me(),I=WD.INPUT;if(G.tr)G.tr.god=0;
me.kitIds=['kindle','flamefist','firedash','ringofembers'];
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
const fist=()=>{me.pfist=10;me.pfW=0;};
const burns=()=>foes.map(f=>f.brn|0).join('/');
const res={},PART=new URLSearchParams(location.search).get('part')||'1234567',on=n=>PART.includes(String(n));
// 1) single fireball: 4 taps
if(on(1)){
aimAt(f0.x,f0.y,(f0.z||0)+1.2);   // aim at the middle foe
reset();HL.step(5);
for(let k=0;k<4;k++){I.fire=1;HL.step(2);shot();I.fire=0;for(let i=0;i<9;i++){HL.step(2);shot();}}   // tap every 0.33 s (cooldown 0.3)
for(let i=0;i<8;i++){HL.step(2);shot();}
res.spark={burn:burns(),hp:Math.round(f0.hp)};
}
// 2) Flame Fist summon: the spirit rises behind and rushes in, then the glowing fist form
if(on(2)){
tag='pfon';reset();camK=0.8;place(foes[0],260,-200);place(foes[1],260,0);place(foes[2],260,200);HL.step(6);aimAt(me.x+c*300,me.y+s*300,(me.z||0)+1.2);
for(let i=0;i<3;i++){HL.step(2);shot();}const ok2=WD.castSlot(me,1);for(let i=0;i<34;i++){HL.step(2);shot();}
res.summon={ok:ok2,form:+(me.pfist||0).toFixed(1)};camK=1;
}
// 3) punch combo: hold left click toward a foe 5.5 m away: uppercut, punch down, spin + ground punch, each stepping forward
if(on(3)){
tag='ppunch';reset();fist();camK=0.95;place(foes[1],170,0);place(foes[0],160,-55);place(foes[2],165,60);HL.step(6);aimAt(foes[1].x,foes[1].y,(foes[1].z||0)+1.2);
for(let i=0;i<3;i++){HL.step(2);shot();}I.fire=1;for(let i=0;i<46;i++){HL.step(2);shot();}I.fire=0;for(let i=0;i<8;i++){HL.step(2);shot();}
res.punch={hp:foes.map(f=>Math.round(f.hp)).join('/')};camK=1;
}
// 4) Ring of Embers (normal form skill 4, back 2026-12-10): ring round the middle foe, then one foe walks out through the fire wall
if(on(4)){
tag='pring';reset();me.pfist=0;camK=1.5;place(foes[1],260,0);place(foes[0],240,-70);place(foes[2],280,80);HL.step(6);
aimAt(foes[1].x,foes[1].y,(foes[1].z||0)+1);for(let i=0;i<3;i++){HL.step(2);shot();}const ok4=WD.castSlot(me,3);
for(let i=0;i<16;i++){HL.step(2);shot();}
for(let i=0;i<30;i++){foes[2].x+=c*8+(-s)*4;foes[2].y+=s*8+c*4;HL.step(2);shot();}   // walks out through the wall
for(let i=0;i<10;i++){HL.step(2);shot();}
res.ring={ok:ok4,burn:burns(),slow:+(foes[2].slowF||0).toFixed(2)};camK=1;
}
// 5) dash punch (fist form, skill 4 slot): foe 6 m ahead, two more 3-4 m behind it (in the fire fan)
if(on(5)){
tag='pdpunch';reset();fist();camK=1.1;place(foes[1],120,0);place(foes[0],190,-35);place(foes[2],200,40);HL.step(6);aimAt(foes[1].x,foes[1].y,(foes[1].z||0)+1.2);
for(let i=0;i<4;i++){HL.step(2);shot();}const ok5=WD.castSlot(me,3);for(let i=0;i<30;i++){HL.step(2);shot();}
res.dpunch={ok:ok5,hp:foes.map(f=>Math.round(f.hp)).join('/')};camK=1;
}
// 6) Fire Whirl (fist form, Kindle slot): the body turns into a whirl of fire and blinks between 3 foes, 5 hits
if(on(6)){
tag='pwhirl';reset();fist();camK=1.15;place(foes[1],110,0);place(foes[0],80,-80);place(foes[2],140,70);HL.step(6);aimAt(foes[1].x,foes[1].y,(foes[1].z||0)+1.1);
for(let i=0;i<3;i++){HL.step(2);shot();}const ok6=WD.castSlot(me,0);for(let i=0;i<34;i++){HL.step(2);shot();}for(let i=0;i<6;i++){HL.step(2);shot();}
res.whirl={ok:ok6,hp:foes.map(f=>Math.round(f.hp)).join('/')};camK=1;
}
// 7) Fire Dash: the trail is only a look now (no burning)
if(on(7)){
tag='pfdash';reset();me.pfist=0;for(const f of foes){place(f,60,f===f0?0:(f===foes[0]?-90:90));}
HL.step(4);aimAt(me.x+c*800,me.y+s*800,me.z+1);const ok7=WD.castSlot(me,2);
for(let i=0;i<34;i++){HL.step(2);shot();}WD.castSlot(me,2);for(let i=0;i<20;i++){HL.step(2);shot();}
res.fdash={ok:ok7,burn:burns()};
}
// 9) punch 3 from the side, no foes in the way (user 2026-12-10: the fist must hit the floor): front flip, then the right fist planted on the ground
if(on(9)){
tag='pslam3';reset();fist();place(foes[0],900,-700);place(foes[1],900,0);place(foes[2],900,700);HL.step(6);aimAt(me.x+c*300,me.y+s*300,(me.z||0)+1.2);cx=me.x+c*110;cy=me.y+s*110;sideCam=1.15;   // camera holds still so the forward jump shows
for(let i=0;i<3;i++){HL.step(2);shot();}I.fire=1;for(let i=0;i<44;i++){HL.step(2);shot();}I.fire=0;for(let i=0;i<6;i++){HL.step(2);shot();}sideCam=0;
}
return {res,images:out};
