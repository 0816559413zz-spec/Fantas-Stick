// Pyro TDM rework capture (headless, user 2026-12-08, notes/pyro-tdm.md): tap spark, flame breath, meteor (right click),
// Dragonfall, Fire Dash trail, Ignition Snap. Run: python tools/serve.py 8765, then
//   node tools/headless.js --game --url "index.html?nosw&part=12" --js tools/capture-pyro-tdm.js --timeout 400 --quiet
//   python tools/pack-motion-gif.py pspark pbreath pmeteor pdfall pfdash psnap --fps 20
WD.SHR.on=false;
const P=WD.PATHS.findIndex(x=>x.id==='pyro');await HL.solo({kit:String(P)});HL.step(30);const G=WD.G,me=HL.me(),I=WD.INPUT;if(G.tr)G.tr.god=0;
me.kitIds=['kindle','dragonfall','firedash','ignitionsnap'];
const c=Math.cos(me.ang),s=Math.sin(me.ang);
const foes=[0,1,2].map(i=>{const f=WD.spawnBot(0,0,me.x+c*(200+i*30)+(-s)*(i-1)*60,me.y+s*(200+i*30)+c*(i-1)*60);if(f.ai)f.ai.still=1;f.inv=0;return f;});
HL.step(10);for(const f of foes){f.hp=f.maxHp=1000;}
for(let i=0;i<10;i++){await HL.sleep(200);HL.step(1);}
{const C=CanvasRenderingContext2D.prototype;let sk=0;const mt=C.measureText;C.measureText=function(t){if(String(t).includes('บังคับกล้อง'))sk=1;return mt.call(this,t);};for(const k of ['fill','stroke','fillText','fillRect','strokeText']){const f=C[k];C[k]=function(...x){if(sk)return;return f.apply(this,x);};}const cr=C.clearRect;C.clearRect=function(...x){sk=0;return cr.apply(this,x);};}
const out={},cnt={};let tag='pspark';
const shot=()=>{const g=WD.gl.domElement,W=g.width,H=g.height,cw=W*.7,ch=H*.7,sx=W*.15,sy=H*.08;const cv=document.createElement('canvas');cv.width=560;cv.height=560*ch/cw;cv.getContext('2d').drawImage(g,sx,sy,cw,ch,0,0,cv.width,cv.height);cnt[tag]=(cnt[tag]||0);out['motion_'+tag+'_'+String(cnt[tag]++).padStart(3,'0')]=cv.toDataURL('image/jpeg',.85);};
let cx=me.x,cy=me.y,side=1;
WD.camHook=(cam)=>{cx+=(me.x-cx)*0.25;cy+=(me.y-cy)*0.25;const fx=WD.tx(cx),fz=WD.tz(cy),gy=WD.groundH(cx,cy,me.z);cam.position.set(fx-c*6+s*9*side,gy+3.2+(me.z-gy)*0.6,fz-s*6-c*9*side);cam.lookAt(fx+c*4,gy+1+(me.z-gy)*0.6,fz+s*4);};
const LK={};for(const k of ['ax','ay','ah','gx','gy']){LK['_'+k]=I[k];Object.defineProperty(I,k,{configurable:true,get(){return k in LK?LK[k]:LK['_'+k];},set(v){LK['_'+k]=v;}});}   // camera aim overwrites INPUT every frame: lock it
const f0=foes[1],aimAt=(x,y,h)=>{LK.ax=x;LK.ay=y;LK.ah=h;LK.gx=x;LK.gy=y;};
const reset=()=>{for(const f of foes){f.hp=f.maxHp;f.brn=0;f.brnT=0;}for(const k in me.cd)me.cd[k]=0;me.pmCd=0;I.fire=0;I.sh=0;};
const burns=()=>foes.map(f=>f.brn|0).join('/');
const res={},PART=new URLSearchParams(location.search).get('part')||'123456',on=n=>PART.includes(String(n));
// 1) spark aim help: 4 shots at a still foe with the crosshair ~2.2 m beside it (bends in), then 4 at a walking foe aimed ~1.5 m ahead
if(on(1)){
for(const f of foes)if(f!==f0){f.x+=(-s)*(f===foes[0]?-500:500);f.y+=c*(f===foes[0]?-500:500);}HL.step(2);   // others out of the way
aimAt(f0.x+(-s)*44,f0.y+c*44,(f0.z||0)+1.2);
reset();HL.step(5);
for(let k=0;k<4;k++){I.fire=1;HL.step(2);shot();I.fire=0;for(let i=0;i<9;i++){HL.step(2);shot();}}
const hs=f0.hp,x0=f0.x,y0=f0.y,wv=195/60;let wd=1;
for(let k=0;k<4;k++){for(let i=0;i<18;i++){f0.x+=(-s)*wv*wd;f0.y+=c*wv*wd;HL.step(1);if(i%3==0)shot();}
  aimAt(f0.x+(-s)*30*wd,f0.y+c*30*wd,(f0.z||0)+1.2);I.fire=1;
  for(let i=0;i<16;i++){f0.x+=(-s)*wv*wd;f0.y+=c*wv*wd;HL.step(1);I.fire=0;if(i%2)shot();}wd=-wd;}
for(let i=0;i<8;i++){HL.step(2);shot();}
res.spark={burn:burns(),hpStill:Math.round(hs),hp:Math.round(f0.hp)};
}
// 2) (flame breath removed 2026-12-08)
if(on(2)){
tag='pbreath';reset();for(const [i,f] of foes.entries()){f.x=me.x+c*(70+i*25)+(-s)*(i-1)*30;f.y=me.y+s*(70+i*25)+c*(i-1)*30;}HL.step(6);aimAt(f0.x,f0.y,(f0.z||0)+1.2);
I.fire=1;for(let i=0;i<30;i++){HL.step(2);shot();}I.fire=0;for(let i=0;i<8;i++){HL.step(2);shot();}
res.breath={burn:burns(),hp:foes.map(f=>Math.round(f.hp)).join('/')};
}
// 3) meteor x2 (no cooldown): hold right 1 s (forms over the head), release at the middle foe
if(on(3)){
tag='pmeteor';reset();for(const [i,f] of foes.entries()){f.x=me.x+c*(330+i*15)+(-s)*(i-1)*45;f.y=me.y+s*(330+i*15)+c*(i-1)*45;}HL.step(6);aimAt(f0.x,f0.y,(f0.z||0)+1.0);
for(let r=0;r<2;r++){I.sh=1;for(let i=0;i<32;i++){HL.step(2);shot();}I.sh=0;for(let i=0;i<14;i++){HL.step(2);shot();}}for(let i=0;i<10;i++){HL.step(2);shot();}
res.meteor={burn:burns(),hp:foes.map(f=>Math.round(f.hp)).join('/')};
}
// 4) Dragonfall: near target (quick dive), then far target (slower dive)
if(on(4)){
tag='pdfall';const dv=[];for(const dist of [60,520]){reset();for(const k in me.cd)me.cd[k]=0;const tx=me.x+c*dist,ty=me.y+s*dist;for(const f of foes){f.x=tx+(f===f0?0:(f===foes[0]?-50:50))*(-s);f.y=ty+(f===f0?0:(f===foes[0]?-50:50))*c;}aimAt(tx,ty,0);WD.castSlot(me,1);
  for(let i=0;i<22;i++){HL.step(2);shot();}I.fire=1;HL.step(1);I.fire=0;let n=1;while(me.dfall&&n<120){HL.step(1);if(n%2)shot();n++;}dv.push(+(n/60).toFixed(2));for(let i=0;i<14;i++){HL.step(2);shot();}cx=me.x;cy=me.y;}
res.dfall={dive:dv.join('/'),burn:burns()};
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
