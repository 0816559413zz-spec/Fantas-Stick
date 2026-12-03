// Light ult BA capture (headless). Run: python tools/serve.py 8765 (other terminal), then
//   node tools/headless.js --game --url "index.html?nosw" --js tools/capture-light-ult-ba.js --timeout 300 --quiet
//   python tools/pack-motion-gif.py ultba --fps 20      → shots/motion_ultba.gif
WD.SHR.on=false;   // shader-ready system would hide new materials in headless
const P=WD.PATHS.findIndex(x=>x.id==='light');await HL.solo({kit:String(P)});HL.step(30);const G=WD.G,me=HL.me();if(G.tr)G.tr.god=0;
const a=WD.spawnBot(2,0,me.x+40,me.y+20);a.team=me.team;if(a.ai)a.ai.still=1;
me.lgA=a.id;a.lgFrom=me.id;a.lgN=2;me.lc=1;   // bond = needed for the ult
const c=Math.cos(me.ang),s=Math.sin(me.ang);
const foes=[];for(const [f,sd] of [[300,0],[330,60],[360,-70]]){const e=WD.spawnBot(0,0,me.x+c*f-s*sd,me.y+s*f+c*sd);if(e.ai)e.ai.still=1;e.inv=0;foes.push(e);}
HL.step(10);for(const e of foes)e.hp=e.maxHp=1000;
me.ult=100;const ok=WD.castUlt(me);HL.step(20);
for(let i=0;i<16;i++){await HL.sleep(300);HL.step(1);}   // god form model loads in real time
WD.camHook=(cam)=>{const fx=WD.tx(me.x),fz=WD.tz(me.y);cam.position.set(fx-c*8-s*5,me.z+2.6,fz-s*8+c*5);cam.lookAt(fx+c*5,me.z+.4,fz+s*5);};
{const C=CanvasRenderingContext2D.prototype;let sk=0;const mt=C.measureText;C.measureText=function(t){if(String(t).includes('บังคับกล้อง'))sk=1;return mt.call(this,t);};for(const k of ['fill','stroke','fillText','fillRect','strokeText']){const f=C[k];C[k]=function(...x){if(sk)return;return f.apply(this,x);};}const cr=C.clearRect;C.clearRect=function(...x){sk=0;return cr.apply(this,x);};}
const out={};let n=0;
const shot=()=>{const g=WD.gl.domElement,cs=[...document.querySelectorAll('canvas')].filter(c=>c!==g&&c.width>500);const W=g.width,H=g.height,cw=W*.7,ch=H*.7,sx=W*.15,sy=H*.05;const cv=document.createElement('canvas');cv.width=560;cv.height=560*ch/cw;const x=cv.getContext('2d');x.drawImage(g,sx,sy,cw,ch,0,0,cv.width,cv.height);for(const k of cs)x.drawImage(k,sx*k.width/W,sy*k.height/H,cw*k.width/W,ch*k.height/H,0,0,cv.width,cv.height);out['motion_ultba_'+String(n++).padStart(3,'0')]=cv.toDataURL('image/jpeg',.85);};
WD.INPUT.fire=true;
for(let i=0;i<62;i++){HL.step(3);shot();}
WD.INPUT.fire=false;
for(let i=0;i<8;i++){HL.step(3);shot();}
return {ok,hp:foes.map(e=>Math.round(e.hp)),images:out};
