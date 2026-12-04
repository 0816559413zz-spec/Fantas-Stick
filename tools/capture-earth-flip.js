// Rock Surf press-again capture (headless): kick the rock forward + backflip. Run: python tools/serve.py 8765, then
//   node tools/headless.js --game --url "index.html?nosw" --js tools/capture-earth-tdm.js --timeout 300 --quiet
//   python tools/pack-motion-gif.py eflip --fps 20
WD.SHR.on=false;
const P=WD.PATHS.findIndex(x=>x.id==='earth');await HL.solo({kit:String(P)});HL.step(30);const G=WD.G,me=HL.me();if(G.tr)G.tr.god=0;
me.kitIds=['stonemark','mudswamp','rocksurf','rampart'];
const c=Math.cos(me.ang),s=Math.sin(me.ang);
const foe=WD.spawnBot(0,0,me.x+c*260,me.y+s*260);if(foe.ai)foe.ai.still=1;foe.inv=0;HL.step(10);foe.hp=foe.maxHp=1000;
for(let i=0;i<10;i++){await HL.sleep(200);HL.step(1);}
{const C=CanvasRenderingContext2D.prototype;let sk=0;const mt=C.measureText;C.measureText=function(t){if(String(t).includes('บังคับกล้อง'))sk=1;return mt.call(this,t);};for(const k of ['fill','stroke','fillText','fillRect','strokeText']){const f=C[k];C[k]=function(...x){if(sk)return;return f.apply(this,x);};}const cr=C.clearRect;C.clearRect=function(...x){sk=0;return cr.apply(this,x);};}
const out={},cnt={};let tag='eflip';
const shot=()=>{const g=WD.gl.domElement,W=g.width,H=g.height,cw=W*.7,ch=H*.7,sx=W*.15,sy=H*.08;const cv=document.createElement('canvas');cv.width=560;cv.height=560*ch/cw;cv.getContext('2d').drawImage(g,sx,sy,cw,ch,0,0,cv.width,cv.height);cnt[tag]=(cnt[tag]||0);out['motion_'+tag+'_'+String(cnt[tag]++).padStart(3,'0')]=cv.toDataURL('image/jpeg',.85);};
let cx=me.x,cy=me.y;
WD.camHook=(cam)=>{cx+=(me.x-cx)*0.25;cy+=(me.y-cy)*0.25;const fx=WD.tx(cx),fz=WD.tz(cy),gy=WD.groundH(cx,cy,me.z);cam.position.set(fx-c*6+s*9,gy+me.z*0+3.2+(me.z-gy)*0.6,fz-s*6-c*9);cam.lookAt(fx+c*4,gy+1+(me.z-gy)*0.6,fz+s*4);};
me.inp=me.inp||{};const aimAt=(x,y,h)=>{me.inp.ax=x;me.inp.ay=y;me.inp.ah=h;};
// 1b) Rock Surf, press again while riding = kick the rock forward + backflip
tag='eflip';foe.x=me.x+c*300;foe.y=me.y+s*300;foe.vx=foe.vy=0;HL.step(10);me.cd.r=0;me.cd.e=0;
aimAt(foe.x,foe.y,me.z+1.2);const okF=WD.castSlot(me,2);const flip=[];
for(let i=0;i<50;i++){if(i===12)flip.push('toggle',WD.castSlot(me,2));HL.step(2);shot();flip.push([+(me.z||0).toFixed(2),me.eFlip>G.time?1:0]);}
for(let i=0;i<10;i++){HL.step(3);shot();}
const flipRes={okF,foeHp:Math.round(foe.hp),flip:flip.filter((_,i)=>i%6===0)};
return {flipRes,images:out};
