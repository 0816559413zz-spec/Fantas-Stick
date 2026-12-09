// Pyro capture (headless, notes/pyro-tdm.md • mid-range kit user 2026-12-09): single fireball (left click), fire breath (right click) in
// all 3 looks (PYV.waveLook 1/2/3) + amplified burning, Searing Lance, Fire Dash trail, Ignition Snap. Run: python tools/serve.py 8765, then
//   node tools/headless.js --game --url "index.html?nosw&part=14" --js tools/capture-pyro-tdm.js --timeout 400 --quiet
//   (breath one look per run, big image payloads stall: part=2&lk=1, part=2&lk=2, part=2&lk=3)
//   python tools/pack-motion-gif.py pspark pwave1 pwave2 pwave3 plance pfdash psnap --fps 20
WD.SHR.on=false;
const P=WD.PATHS.findIndex(x=>x.id==='pyro');await HL.solo({kit:String(P)});HL.step(30);const G=WD.G,me=HL.me(),I=WD.INPUT;if(G.tr)G.tr.god=0;
me.kitIds=['kindle','searinglance','firedash','ignitionsnap'];
const c=Math.cos(me.ang),s=Math.sin(me.ang);
const foes=[0,1,2].map(i=>{const f=WD.spawnBot(0,0,me.x+c*(200+i*30)+(-s)*(i-1)*60,me.y+s*(200+i*30)+c*(i-1)*60);if(f.ai)f.ai.still=1;f.inv=0;return f;});
HL.step(10);for(const f of foes){f.hp=f.maxHp=1000;}
for(let i=0;i<10;i++){await HL.sleep(200);HL.step(1);}
{const C=CanvasRenderingContext2D.prototype;let sk=0;const mt=C.measureText;C.measureText=function(t){if(String(t).includes('บังคับกล้อง'))sk=1;return mt.call(this,t);};for(const k of ['fill','stroke','fillText','fillRect','strokeText']){const f=C[k];C[k]=function(...x){if(sk)return;return f.apply(this,x);};}const cr=C.clearRect;C.clearRect=function(...x){sk=0;return cr.apply(this,x);};}
const out={},cnt={};let tag='pspark';
const shot=()=>{const g=WD.gl.domElement,W=g.width,H=g.height,cw=W*.7,ch=H*.7,sx=W*.15,sy=H*.08;const cv=document.createElement('canvas');cv.width=560;cv.height=560*ch/cw;cv.getContext('2d').drawImage(g,sx,sy,cw,ch,0,0,cv.width,cv.height);cnt[tag]=(cnt[tag]||0);out['motion_'+tag+'_'+String(cnt[tag]++).padStart(3,'0')]=cv.toDataURL('image/jpeg',.85);};
let cx=me.x,cy=me.y,side=1,camK=1;
WD.camHook=(cam)=>{cx+=(me.x-cx)*0.25;cy+=(me.y-cy)*0.25;const fx=WD.tx(cx),fz=WD.tz(cy),gy=WD.groundH(cx,cy,me.z);cam.position.set(fx-c*6*camK+s*9*side*camK,gy+3.2*camK+(me.z-gy)*0.6,fz-s*6*camK-c*9*side*camK);cam.lookAt(fx+c*4*camK,gy+1+(me.z-gy)*0.6,fz+s*4);};
const LK={};for(const k of ['ax','ay','ah','gx','gy']){LK['_'+k]=I[k];Object.defineProperty(I,k,{configurable:true,get(){return k in LK?LK[k]:LK['_'+k];},set(v){LK['_'+k]=v;}});}   // camera aim overwrites INPUT every frame: lock it
const f0=foes[1],aimAt=(x,y,h)=>{LK.ax=x;LK.ay=y;LK.ah=h;LK.gx=x;LK.gy=y;};
const reset=()=>{for(const f of foes){f.hp=f.maxHp;f.brn=0;f.brnT=0;f.brnX=0;}for(const k in me.cd)me.cd[k]=0;me.pfCd=0;I.fire=0;I.sh=0;};
const burns=()=>foes.map(f=>f.brn|0).join('/');
const res={},PART=new URLSearchParams(location.search).get('part')||'123456',on=n=>PART.includes(String(n));
// 1) single fireball: 4 taps
if(on(1)){
aimAt(f0.x,f0.y,(f0.z||0)+1.2);   // aim at the middle foe
reset();HL.step(5);
for(let k=0;k<4;k++){I.fire=1;HL.step(2);shot();I.fire=0;for(let i=0;i<9;i++){HL.step(2);shot();}}   // tap every 0.33 s (cooldown 0.3)
for(let i=0;i<8;i++){HL.step(2);shot();}
res.spark={burn:burns(),hp:Math.round(f0.hp)};
}
// 2) fire breath: foes at 4 / 8 / 11 m in front, one right click per look (1 rolling fire, 2 rolling + ribbons, 3 ribbons), watch the amplified burning
if(on(2)){
const PV=WD.PATHS[P].v,lk0=PV.waveLook;camK=1.5;res.wave=[];
for(const lk of (new URLSearchParams(location.search).get('lk')||'123').split('').map(Number)){tag='pwave'+lk;PV.waveLook=lk;reset();for(const [i,f] of foes.entries()){const d=[80,160,220][i],l=[0,-50,40][i];f.x=me.x+c*d+(-s)*l;f.y=me.y+s*d+c*l;}HL.step(6);aimAt(me.x+c*200,me.y+s*200,(me.z||0)+1.2);
for(let i=0;i<4;i++){HL.step(2);shot();}I.sh=1;HL.step(2);shot();I.sh=0;for(let i=0;i<40;i++){HL.step(2);shot();}for(let i=0;i<10;i++){HL.step(4);shot();}
res.wave.push({lk,burn:burns(),hp:foes.map(f=>Math.round(f.hp)).join('/')});}
PV.waveLook=lk0;camK=1;
}
// 4) Searing Lance: 3 foes in a line at 5 / 10 / 15 m (middle one already burning)
if(on(4)){
tag='plance';reset();camK=1.4;for(const [i,f] of foes.entries()){const d=100+i*100;f.x=me.x+c*d;f.y=me.y+s*d;}foes[1].brn=1;foes[1].brnT=6;HL.step(6);
aimAt(foes[2].x,foes[2].y,(foes[2].z||0)+1.1);for(let i=0;i<3;i++){HL.step(2);shot();}const ok4=WD.castSlot(me,1);
for(let i=0;i<40;i++){HL.step(2);shot();}
res.lance={ok:ok4,burn:burns(),hp:foes.map(f=>Math.round(f.hp)).join('/')};camK=1;
}
// 5) Fire Dash toward/through the foes, then they cross the trail
if(on(5)){
tag='pfdash';reset();for(const f of foes){f.x=me.x+c*60+(-s)*(f===f0?0:(f===foes[0]?-90:90));f.y=me.y+s*60+c*(f===f0?0:(f===foes[0]?-90:90));}
HL.step(4);aimAt(me.x+c*800,me.y+s*800,me.z+1);const ok5=WD.castSlot(me,2);
for(let i=0;i<34;i++){HL.step(2);shot();}WD.castSlot(me,2);for(let i=0;i<20;i++){HL.step(2);shot();}
res.fdash={ok:ok5,burn:burns(),fpaths:(G.fpaths||[]).length};
}
// 6) Snap: give stacks, then snap
if(on(6)){
tag='psnap';reset();for(const [i,f] of foes.entries()){f.x=me.x+c*(160+i*20)+(-s)*(i-1)*70;f.y=me.y+s*(160+i*20)+c*(i-1)*70;f.brn=2+i*2;f.brnT=6;}
HL.step(6);aimAt(f0.x,f0.y,1);const hp0=foes.map(f=>Math.round(f.hp));const ok6=WD.castSlot(me,3);
for(let i=0;i<40;i++){HL.step(2);shot();}
res.snap={ok:ok6,hp0:hp0.join('/'),hp:foes.map(f=>Math.round(f.hp)).join('/'),meHp:Math.round(me.hp)};
}
return {res,images:out};
