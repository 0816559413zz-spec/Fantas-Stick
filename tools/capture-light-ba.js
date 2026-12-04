// Light BA cycle capture (headless, TDM 2026-12-04): hold fire = 0.8 s laser → big burst → 0.9 s rest. Run: python tools/serve.py 8765 (other terminal), then
//   node tools/headless.js --game --url "index.html?nosw" --js tools/capture-light-ba.js --timeout 300 --quiet
//   python tools/pack-motion-gif.py lightba --fps 20      → shots/motion_lightba.gif
WD.SHR.on=false;
window.__side=0;
const P=WD.PATHS.findIndex(x=>x.id==='light');await HL.solo({kit:String(P)});HL.step(30);const G=WD.G,me=HL.me();if(G.tr)G.tr.god=0;
const c=Math.cos(me.ang),s=Math.sin(me.ang);
const e=WD.spawnBot(0,0,me.x+c*140,me.y+s*140);e.ai.still=1;e.inv=0;e.ai.team=e.team=me.team+1;
HL.step(10);e.x=me.x+c*140;e.y=me.y+s*140;e.hp=e.maxHp=1000;me.lc=window.__lc||3;
const SIDE=window.__side;   // side view shows the recoil pose
WD.camHook=(cam)=>{const fx=WD.tx(me.x),fz=WD.tz(me.y);if(SIDE){cam.position.set(fx-s*5.5+c*2.5,me.z+2.2,fz+c*5.5+s*2.5);cam.lookAt(fx+c*2.5,me.z+1.5,fz+s*2.5);}else{cam.position.set(fx-c*4+s*4,me.z+3,fz-s*4-c*4);cam.lookAt(fx+c*8,me.z+1.3,fz+s*8);}};
const out={};let n=0,hp=[];
const shot=()=>{const g=WD.gl.domElement;const W=g.width,H=g.height,cw=W*.7,ch=H*.7,sx=W*.15,sy=H*.1;const cv=document.createElement('canvas');cv.width=560;cv.height=560*ch/cw;cv.getContext('2d').drawImage(g,sx,sy,cw,ch,0,0,cv.width,cv.height);out['motion_lightba_'+String(n++).padStart(3,'0')]=cv.toDataURL('image/jpeg',.85);};
const aim=()=>{me.inp.ax=e.x;me.inp.ay=e.y;me.inp.ah=1;};
let lance=null;
for(let i=0;i<70;i++){me.inp.fire=1;me.inp.l=(i>5&&i<65)?1:0;aim();HL.step(2);if(i===20){for(const k in me.cd)me.cd[k]=0;lance=WD.castSlot(me,me.kitIds.indexOf('prismlance'));}shot();if(i%5===4)hp.push(Math.round(e.hp));}
me.inp.fire=0;
return {lance,kit:me.kitIds,lc:me.lc,hp,images:out};
