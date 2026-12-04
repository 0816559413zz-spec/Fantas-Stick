// Earth TDM rework capture (headless): Rock Surf + Mud Cone + smaller Rampart. Run: python tools/serve.py 8765, then
//   node tools/headless.js --game --url "index.html?nosw" --js tools/capture-earth-tdm.js --timeout 300 --quiet
//   python tools/pack-motion-gif.py esurf --fps 20   (also emud, eramp)
WD.SHR.on=false;
const P=WD.PATHS.findIndex(x=>x.id==='earth');await HL.solo({kit:String(P)});HL.step(30);const G=WD.G,me=HL.me();if(G.tr)G.tr.god=0;
me.kitIds=['stonemark','mudswamp','rocksurf','rampart'];
const c=Math.cos(me.ang),s=Math.sin(me.ang);
const foe=WD.spawnBot(0,0,me.x+c*260,me.y+s*260);if(foe.ai)foe.ai.still=1;foe.inv=0;HL.step(10);foe.hp=foe.maxHp=1000;
for(let i=0;i<10;i++){await HL.sleep(200);HL.step(1);}
{const C=CanvasRenderingContext2D.prototype;let sk=0;const mt=C.measureText;C.measureText=function(t){if(String(t).includes('บังคับกล้อง'))sk=1;return mt.call(this,t);};for(const k of ['fill','stroke','fillText','fillRect','strokeText']){const f=C[k];C[k]=function(...x){if(sk)return;return f.apply(this,x);};}const cr=C.clearRect;C.clearRect=function(...x){sk=0;return cr.apply(this,x);};}
const out={},cnt={};let tag='esurf';
const shot=()=>{const g=WD.gl.domElement,W=g.width,H=g.height,cw=W*.7,ch=H*.7,sx=W*.15,sy=H*.08;const cv=document.createElement('canvas');cv.width=560;cv.height=560*ch/cw;cv.getContext('2d').drawImage(g,sx,sy,cw,ch,0,0,cv.width,cv.height);cnt[tag]=(cnt[tag]||0);out['motion_'+tag+'_'+String(cnt[tag]++).padStart(3,'0')]=cv.toDataURL('image/jpeg',.85);};
let cx=me.x,cy=me.y;
WD.camHook=(cam)=>{cx+=(me.x-cx)*0.25;cy+=(me.y-cy)*0.25;const fx=WD.tx(cx),fz=WD.tz(cy),gy=WD.groundH(cx,cy,me.z);cam.position.set(fx-c*6+s*9,gy+me.z*0+3.2+(me.z-gy)*0.6,fz-s*6-c*9);cam.lookAt(fx+c*4,gy+1+(me.z-gy)*0.6,fz+s*4);};
// 1) Rock Surf: aim at the foe, climb a little then dive
const log=[];
me.inp=me.inp||{};
const aimAt=(x,y,h)=>{me.inp.ax=x;me.inp.ay=y;me.inp.ah=h;};
aimAt(foe.x,foe.y,me.z+3);
const ok1=WD.castSlot(me,2);
for(let i=0;i<40;i++){if(i===10)aimAt(foe.x,foe.y,foe.z+1);HL.step(2);shot();log.push([Math.round(me.x),Math.round(me.y),+(me.z||0).toFixed(2),me.esurf?me.esurf.ph:-1,me.esurfWhy,WD.PM3.get(me.id)?.anim?.curName]);}
for(let i=0;i<14;i++){HL.step(3);shot();}
const hit={foeHp:Math.round(foe.hp),foeRag:foe.rgT>0};
// 2) Mud Cone
tag='emud';foe.x=me.x+c*90;foe.y=me.y+s*90;foe.vx=foe.vy=0;HL.step(70);
const ok2=WD.castSlot(me,1);
for(let i=0;i<40;i++){HL.step(3);shot();}
const mud={foeSlow:foe.mudT>0,zones:G.zones.filter(z=>z.kind==='mudc').length};
// 3) Rampart
tag='eramp';
const ok3=WD.castSlot(me,3);HL.step(4);me.inp.fire=1;HL.step(3);me.inp.fire=0;
for(let i=0;i<34;i++){HL.step(3);shot();}
const wall=(G.eso||[]).filter(w=>w.k==='ramp').map(w=>({len:Math.round(Math.hypot(w.x2-w.x1,w.y2-w.y1)),hp:w.hp,life:+w.life.toFixed(1)}));
return {ok:[ok1,ok2,ok3],log:log.filter((_,i)=>i%5===0),hit,mud,wall,images:out};
