// Light Empower capture (headless, TDM 2026-12-05): self = curved light bullets each BA cycle + speed; friend = gold hex shield + outline, crystal auto-shots.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/capture-light-empower.js --timeout 300 --quiet
//   python tools/pack-motion-gif.py lightemp --fps 20      -> shots/motion_lightemp.gif
WD.SHR.on=false;
const P=WD.PATHS.findIndex(x=>x.id==='light');await HL.solo({kit:String(P)});HL.step(30);const G=WD.G,me=HL.me();if(G.tr)G.tr.god=0;
const c=Math.cos(me.ang),s=Math.sin(me.ang);
const foes=[];for(const [f,sd] of [[420,0],[300,260]]){const e=WD.spawnBot(0,0,me.x+c*f-s*sd,me.y+s*f+c*sd);if(e.ai)e.ai.still=1;e.inv=0;e.ai.team=e.team=me.team+1;foes.push(e);}
const fr=WD.spawnBot(0,0,me.x-s*230+c*60,me.y+c*230+s*60);fr.ai.still=1;fr.ai.team=fr.team=me.team;fr.ang=me.ang;
HL.step(10);for(const e of foes)e.hp=e.maxHp=1000;me.lc=2;me.lgA=fr.id;fr.lgFrom=me.id;fr.lgN=1;
const slot=me.kitIds.indexOf('empowerlight');
const V=window.__cv||'wide';
WD.camHook=(cam)=>{const fx=WD.tx(me.x),fz=WD.tz(me.y);if(V==='fr'){const gx=WD.tx(fr.x),gz=WD.tz(fr.y);cam.position.set(gx+c*3.4-s*1.6,fr.z+1.9,gz+s*3.4+c*1.6);cam.lookAt(gx,fr.z+1.1,gz);}else{cam.position.set(fx-c*7+s*5,me.z+5.5,fz-s*7-c*5);cam.lookAt(fx+c*6-s*3,me.z+1.2,fz+s*6+c*3);}};
const out={};let n=0;
const shot=()=>{const g=WD.gl.domElement;const W=g.width,H=g.height,cw=W*.7,ch=H*.7,sx=W*.15,sy=H*.1;const cv=document.createElement('canvas');cv.width=560;cv.height=560*ch/cw;cv.getContext('2d').drawImage(g,sx,sy,cw,ch,0,0,cv.width,cv.height);out['motion_lightemp_'+String(n++).padStart(3,'0')]=cv.toDataURL('image/jpeg',.85);};
for(const k in me.cd)me.cd[k]=0;const ok=WD.castSlot(me,slot);
const aim=()=>{me.inp.ax=foes[0].x;me.inp.ay=foes[0].y;me.inp.ah=1;};
let maxB=0,spd=0;const hp=[],seen=new Map();const NOSHOT=window.__noshot;
for(let i=0;i<75;i++){me.inp.fire=i>8?1:0;aim();HL.step(1);aim();HL.step(1);maxB=Math.max(maxB,G.proj.filter(q=>q.type==='lgemb').length);for(const q of G.proj)if(q.type==='lgemb')seen.set(q.id,{life:+q.life.toFixed(2),h:+q.h.toFixed(2),d:Math.round(Math.hypot(q.x-foes[0].x,q.y-foes[0].y))});if(!NOSHOT)shot();if(i%15===14)hp.push(foes.map(e=>Math.round(e.hp)));}
me.inp.fire=0;
return {fired:seen.size,last:[...seen.values()].slice(0,8),ok,slot,maxB,spd,emp:me.lgEmp>G.time,frEmp:fr.lgEmpT>G.time,hp,images:out};
