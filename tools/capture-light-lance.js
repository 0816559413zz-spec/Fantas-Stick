// Light Prism Lance capture (headless, TDM 2026-12-04). Run: python tools/serve.py 8765 (other terminal), then
//   node tools/headless.js --game --url "index.html?nosw" --js tools/capture-light-lance.js --timeout 300 --quiet
//   python tools/pack-motion-gif.py lance --fps 20      → shots/motion_lance.gif
WD.SHR.on=false;
const P=WD.PATHS.findIndex(x=>x.id==='light');await HL.solo({kit:String(P)});HL.step(30);const G=WD.G,me=HL.me();if(G.tr)G.tr.god=0;
const c=Math.cos(me.ang),s=Math.sin(me.ang);
const foes=[];for(const [f,sd] of [[420,0],[440,50],[400,-55]]){const e=WD.spawnBot(0,0,me.x+c*f-s*sd,me.y+s*f+c*sd);if(e.ai)e.ai.still=1;e.inv=0;e.ai.team=e.team=me.team+1;foes.push(e);}   // training puts everyone on team 0
const fr=WD.spawnBot(0,0,me.x+s*170+c*20,me.y-c*170+s*20);fr.ai.still=1;fr.ai.team=fr.team=me.team;fr.ang=me.ang;   // friend on the left holding 2 sent crystals
HL.step(10);for(const e of foes)e.hp=e.maxHp=1000;me.lc=1;me.lgA=fr.id;fr.lgFrom=me.id;fr.lgN=2;
const slot=me.kitIds.indexOf('prismlance');
WD.camHook=(cam)=>{const fx=WD.tx(me.x),fz=WD.tz(me.y);const R=window.__cv==="side";if(R){cam.position.set(fx-s*10+c*5,3,fz+c*10+s*5);cam.lookAt(fx+c*5,2.2,fz+s*5);}else{cam.position.set(fx-c*9+s*6,me.z+5,fz-s*9-c*6);cam.lookAt(fx+c*9+s*3,me.z+2,fz+s*9-c*3);}};
const out={};let n=0;
const shot=()=>{const g=WD.gl.domElement,cs=[...document.querySelectorAll('canvas')].filter(c=>c!==g&&c.width>500);const W=g.width,H=g.height,cw=W*.7,ch=H*.7,sx=W*.15,sy=H*.05;const cv=document.createElement('canvas');cv.width=560;cv.height=560*ch/cw;const x=cv.getContext('2d');x.drawImage(g,sx,sy,cw,ch,0,0,cv.width,cv.height);out['motion_lance_'+String(n++).padStart(3,'0')]=cv.toDataURL('image/jpeg',.85);};
for(const k in me.cd)me.cd[k]=0;const ok=WD.castSlot(me,slot);
const aim=()=>{for(const q of [me,fr])if(q.inp){q.inp.ax=foes[q===me?0:2].x;q.inp.ay=foes[q===me?0:2].y;q.inp.ah=1;}};aim();
for(let i=0;i<56;i++){aim();HL.step(3);shot();}
return {ok,slot,n:0,tm:[me.team,...foes.map(e=>e.team)],hp:foes.map(e=>Math.round(e.hp)),images:out};
