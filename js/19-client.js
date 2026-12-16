// =====================================================================
//  ฝั่งแสดงผล (ทุกเครื่อง รวมโฮสต์ ใช้ snapshot เดียวกัน)
// =====================================================================
const cv=cvEl(),cx=cv.getContext('2d');
let DPR=1,SW=0,SH=0;
function resize(){
  DPR=Math.min(2,window.devicePixelRatio||1);SW=innerWidth;SH=innerHeight;cv.width=SW*DPR;cv.height=SH*DPR;
  if(typeof gl!=='undefined'){gl.setSize(SW,SH,false);composer.setSize(SW,SH);cam.aspect=SW/SH;cam.updateProjectionMatrix();}
}
addEventListener('resize',resize);

const VIEW={prev:null,cur:null,tPrev:0,tCur:0,a:null,ex:null};   // a/ex = ค่าเลื่อนภาพจากบัฟเฟอร์ snapshot (ลูกข่าย) — null = แบบเดิม (โฮสต์)
let screen='menu',lastBuffKey='',overShown=false,lastCount=0;
const PARTS=[],TEXTS=[];let shakeA=0;
// ---------- งบเอฟเฟกต์ (VFX budget) ----------
// โค้ดเอฟเฟกต์ที่รันทุกเฟรม (sync/update ใน render) ปล่อยอนุภาค "ต่อเฟรม" → จอ 144 Hz ได้อนุภาคมากกว่าจอ 60 Hz 2.4 เท่า
// แก้ที่จุดเดียว: ระหว่าง render ตั้ง VFXB.k = (dt×60) × ตัวคูณคุณภาพ × ตัวหน่วงเมื่อใกล้เต็ม แล้ว PARTS.push สุ่มเก็บตามสัดส่วนนั้น
// (k>1 = เฟรมช้า → เพิ่มให้ได้ถึง VFXB.up เท่า เฉพาะกราฟิกสูง/อัตโนมัติที่ยังไม่ลดระดับ) • นอก render (อีเวนต์ fx จาก snapshot) k = 1 เสมอ
// เอฟเฟกต์ครั้งเดียว: burst ≥ 6 ชิ้น และ later() ไม่ถูกหาร • ชั้นเสริม (ประกาย/ฝุ่นแสง/หมอกบาง ๆ) เช็ก vfxExtra() ก่อนสร้าง
const VFXB={k:1,on:false,up:1,cap:8000,mul:1,stat:{in:0,kept:0}};
const combatFxParams=new URLSearchParams(location.search);
const FULL_COMBAT_VFX=combatFxParams.has('fullvfx')||combatFxParams.has('studio');
const combatVfxReduced=()=>screen==='game'&&!FULL_COMBAT_VFX&&gq('particles')<3;   // Cinematic = full combat VFX (as before the 2026-11-22 cut)
const _apush=Array.prototype.push;
PARTS.push=function(){
  const k=VFXB.k,reduced=combatVfxReduced();
  for(let i=0;i<arguments.length;i++){const p=arguments[i];VFXB.stat.in++;
    if(k<1){if(Math.random()>=k)continue;}
    if(reduced){const duration=p.smoke?.55:.70;p.life*=duration;p.max=(p.max||p.life/duration)*duration;}
    _apush.call(this,p);VFXB.stat.kept++;
    if(k>1&&Math.random()<k-1){const q=Object.assign({},p);q.x+=rnd(-3,3);q.y+=rnd(-3,3);q.life*=rnd(0.6,1);_apush.call(this,q);VFXB.stat.kept++;}}
  return this.length;};
function vfxQual(){const cs=gq('dyn')?QUAL.cs:0,p=gq('particles');if(cs>=2||p===0)return {mul:0.35,cap:1200,up:1};if(cs||qDyn(1)||p===1)return {mul:0.6,cap:4000,up:1};return p>=3?{mul:1,cap:12000,up:2}:{mul:1,cap:8000,up:2};}
// เรียกต้น render ในเกม: ตั้งตัวคูณการปล่อยของเฟรมนี้
function vfxBegin(dt){const q=vfxQual();VFXB.cap=q.cap;VFXB.mul=q.mul;VFXB.up=q.up;
  if(combatVfxReduced()){VFXB.cap=Math.min(VFXB.cap,2400);VFXB.mul*=.40;VFXB.up=1;}
  const fill=PARTS.length/VFXB.cap,soft=fill<0.6?1:Math.max(0.12,(1-fill)/0.4);
  VFXB.k=Math.min(VFXB.up,dt*60)*VFXB.mul*soft;VFXB.on=true;}
function vfxEnd(){VFXB.k=1;VFXB.on=false;}
// ทำส่วนที่เป็น "ครั้งเดียว" ภายใน render โดยไม่โดนหาร
function vfxOnce(fn){const k=VFXB.k;VFXB.k=1;try{fn();}finally{VFXB.k=k;}}
// ชั้นเสริมสวยงาม — ข้ามเมื่อกราฟิกประหยัด หรืออัตโนมัติลดระดับแล้ว
function vfxExtra(){return !combatVfxReduced()&&VFXB.mul>=1;}
// VFX event that throws: log once per kind, keep applying the snapshot (2026-12-05: lightEfx 'now' bug froze fights)
const FXERR=new Set();function fxErr(ev,e){const k=ev.k+'|'+(ev.z||ev.t||'');if(FXERR.has(k))return;FXERR.add(k);console.error('fx '+k,e);}
const PCOL={fchak:'#ff8a2a',nature_thorn: PDEF.nature_thorn.col,nature_pea: PDEF.nature_pea.col,bolt:'#ffe27a',rbolt:'#fff2c0',abolt:'#ffffff',cgren:'#ffffff',cseek:'#ffffff',fire:'#ff6a2a',stun:'#5ad1ff',pull:'#c77dff',ebolt:'#7dff6a',web:'#e8e8f0',ice:'#9fe8ff',zap:'#fff27a',vine:'#6fd57f',dart:'#b6e86a',hex:'#b57dff',ember:'#ff9a4a',spike:'#d8f4ff',pb0:'#ff8a3a',pb1:'#9fe8ff',pb2:'#fff27a',pb3:'#8ef07a',pb4:'#b57dff',pb5:'#ff9ad5',spark:'#ffb347',pfire:'#ff6a2a',pfireb:'#ff5a1a',icicle:'#bfeaff',iceboulder:'#9fe0ff'};

function setScreen(s){
  if(s!=='game'&&HUDAUTO&&HUDAUTO.on){HUDAUTO.on=false;HUDAUTO.hold=0;document.documentElement.classList.toggle('hudStill',!SET.hudanim);}   // HUD auto-pause (js/38) ends with the match
  if(s==='game'&&screen!=='game'&&typeof gameCover==='function')gameCover();   // จอมืดสั้น ๆ คลุมเฟรมแรกของแมตช์ (โหลด/compile ที่เหลือ) js/65
  if(s==='game'&&screen!=='game')try{SCAR.clearNext=true;bfClear();}catch(e){}   // แมตช์ใหม่ = รอยสนามรบบนหญ้า/พื้น + รอยค้าง + กองซากหายหมด (js/50, js/44; try = ตอนโหลดไฟล์ js/50 อาจยังไม่มา)
  if(s!=='game'&&document.getElementById('pause')){const pz=document.getElementById('pause');pz.classList.add('hidden');pz.classList.remove('in','out');if(pz._gal)uiGalaxyOn(pz._gal,false);}
  if(s==='game'&&screen!=='game'){try{if(typeof SKW!=='undefined'&&SKW.on)skwClose(true);if(typeof LDP!=='undefined'&&LDP.on)ldClose();if(crOpen)closeCreator(true);}catch(e){console.warn(e);}}   // match starts while the Grimoire/loadout/creator is open (guest first visit) = close it, keep the picks
  screen=s;document.body.dataset.screen=s;
  $('#menu').classList.toggle('hidden',s!=='menu');
  $('#lobby').classList.toggle('hidden',s!=='lobby');
  {const vp=$('#voice');vp.classList.add('hidden');vp.style.display='none';}   // แผงไมค์ลอยเลิกใช้ — อยู่ในตั้งค่า > เสียง (ผู้ใช้ 2026-10-28) • ซ่อนจาก JS ด้วย เผื่อ CSS เก่าค้างแคช
  if(s!=='game'){$('#buff').classList.add('hidden');$('#over').classList.add('hidden');lastBuffKey='';overShown=false;}
  cv.style.cursor=s==='game'?'crosshair':'default';if(s!=='game'&&typeof hud4Hide==='function')hud4Hide();
  try{hubOnScreen(s);}catch(e){}   // เมนูใหม่ (js/62) • ตอนโหลดไฟล์ js/61 ยังไม่พร้อม = ข้าม
}
function onLobby(m){
  LOBBY=m;for(const p of m.players){if(p.lk)LOOKS[p.id]=p.lk;if(p.kt!==undefined)KITS[p.id]=p.kt;}
  if(m.map&&m.map!==builtMap&&mapReady(m.map)){setMapVars(m.map);buildWorld(m.map);}
  if(m.ph==='lobby'){if(screen!=='lobby')setScreen('lobby');renderLobby();}
  voiceSync();updateVoiceUI();
}
// ---------- ภาพของโฮสต์ลื่น (ผู้ใช้ 2026-10-31 "ขี่ไม้กวาด/กระโดด กล้องสั่น") ----------
// ลูปโฮสต์เดินด้วย setInterval 60 Hz แต่ Windows ยิงไม่สม่ำเสมอ (วัดได้ 11–54 ms) ขณะที่จอวาด 60–144 ภาพ/วิ
// เดิมเลื่อนภาพโดยเดาว่า snapshot ถัดไปมาห่างเท่าครั้งก่อน → มาช้า = ตัวละครหยุด แล้วกระโดดไป = สั่น
// ใหม่: จำ snapshot ล่าสุดพร้อมเวลาจริง แล้ววาดย้อนหลังเล็กน้อย (HVB.d ≈ ช่วงห่างเฉลี่ย + ความแกว่ง×2.5, 18–70 ms) เลื่อนระหว่าง 2 อันที่รู้เวลาแน่นอน
const HVB={q:[],gap:16.7,jit:2,d:26},HBOLD=/[?&]hbold\b/.test(location.search);
function hbReset(){HVB.q.length=0;}
function hbPush(s){const n=performance.now(),Q=HVB.q;s._t=n;
  if(Q.length){const g=n-Q[Q.length-1]._t;if(g>0&&g<250){HVB.gap+=(g-HVB.gap)*0.08;HVB.jit+=(Math.abs(g-HVB.gap)-HVB.jit)*0.08;}}
  Q.push(s);if(Q.length>12)Q.shift();}
function hbPair(now){const Q=HVB.q;if(Q.length<2)return null;
  HVB.d+=(clamp(HVB.gap+HVB.jit*2.5,18,70)-HVB.d)*0.05;const rt=now-HVB.d;
  let k=Q.findIndex(s=>s._t>rt);if(k<0)return {prev:Q[Q.length-2],cur:Q[Q.length-1],a:1};if(k===0)return {prev:null,cur:Q[0],a:1};
  const pv=Q[k-1],c=Q[k];return {prev:pv,cur:c,a:clamp((rt-pv._t)/Math.max(1,c._t-pv._t),0,1)};}
function onSnap(s){
  if(!NET.isHost&&s.T!==undefined&&!NETOLD){sbufPush(s);return;}   // ลูกข่าย: เข้าบัฟเฟอร์ก่อน (ใช้ตอนเรนเดอร์ sbufAdvance)
  snapApply(s,true);
}
function snapApply(s,live){
  if(s.mp&&s.mp!==builtMap&&mapReady(s.mp)){setMapVars(s.mp);buildWorld(s.mp);}
  if(!NET.isHost&&s.M&&s.M.sg){SGPH=s.M.sg.ph;SGTR=s.M.sg.tr||0;SGLT=s.M.sg.lt||0;}   // เฟสบุกปราสาท → พื้นที่เล่น (js/02-fcs)
  if(!NET.isHost&&s.mp)AREA=mapArea(s.mp,s.mode);
  PROPON=!!s.PB;if(s.PB)for(let i=0;i<PROPS.length;i++)PROPS[i].st=+(s.PB[i]||0);
  ARSV.hc=s.HC||'';if(s.AT!=null){ARSV.at=s.AT;ARSV.atR=performance.now();}   // match time for gusts/gates (js/09-arena-sys arsT)
  if(!NET.isHost){brkParse(s.BK);efsParse(s.EF);bskParse(s.BS);cityParse(s.CB,s.CS);pnlParse(s.PN);}
  if(live){VIEW.prev=VIEW.cur;VIEW.tPrev=VIEW.tCur;VIEW.cur=s;VIEW.tCur=performance.now();VIEW.a=VIEW.ex=null;if(NET.isHost)hbPush(s);}
  if(s.ev&&!(NET.isHost&&document.hidden)&&!window.__novfx)for(const ev of s.ev){try{fx(ev);}catch(e){fxErr(ev,e);}}   // one broken effect must not stop the rest of the snapshot • __novfx: bench only (tools/bench-6v6-ablate novfx)
    // โฮสต์ย่อแท็บ: ไม่สร้างเอฟเฟกต์ (ไม่มีใครเห็น กันอนุภาคค้างเต็มหน่วยความจำ)
  syncOverlays(s);
}
// ---------- บัฟเฟอร์ snapshot (ลูกข่าย, ผู้ใช้ 2026-10-22 "เล่นออนไลน์ให้ลื่น") ----------
// แสดงภาพช้ากว่าโฮสต์นิดหน่อย (~1 ช่วง snapshot + ค่าเน็ตแกว่ง ×2.5, 45–250 ms) แล้วเลื่อนตำแหน่งระหว่าง 2 snapshot ตามเวลาโฮสต์ (s.T)
// → คนอื่น/ศัตรู/ลูกเวทนุ่มแม้เน็ตไม่นิ่ง • event ของ snapshot เล่นตอน snapshot นั้นถึงคิวแสดง (ภาพกับเอฟเฟกต์ตรงกัน)
const SBUF={q:[],off:null,lastN:0,jit:0,itv:33,d:80,dT:80,ap:-1};
const NETOLD=/[?&]netold\b/.test(location.search);   // ?netold = ปิดบัฟเฟอร์ + ทำนายตัวเอง (ไว้เทียบก่อน/หลัง)
function sbufReset(){SBUF.q.length=0;SBUF.off=null;SBUF.ap=-1;SBUF.jit=0;VIEW.a=VIEW.ex=null;}
function sbufPush(s){
  const n=performance.now(),o=n-s.T,Q=SBUF.q;
  if(Q.length&&s.T<=Q[Q.length-1].T)return;   // ซ้ำ/ย้อนเวลา (ไม่ควรเกิดกับ reliable)
  if(Q.length){const g=s.T-Q[Q.length-1].T;if(g>0&&g<200)SBUF.itv+=(g-SBUF.itv)*0.1;}
  // off = เวลาเดินทางต่ำสุด (เครื่องเรา − เวลาโฮสต์) ค่อย ๆ ไหลขึ้นตามนาฬิกา/เส้นทางที่เปลี่ยน • jit = ค่าแกว่งเฉลี่ย
  SBUF.off=SBUF.off===null||n-SBUF.lastN>3000?o:Math.min(o,SBUF.off+(n-SBUF.lastN)*0.002);SBUF.lastN=n;
  SBUF.jit+=((o-SBUF.off)-SBUF.jit)*0.1;
  SBUF.dT=clamp(SBUF.itv*1.15+SBUF.jit*2.5,45,250);
  s._rcv=n;Q.push(s);if(Q.length>90)Q.splice(0,Q.length-90);
}
function sbufAdvance(now){
  const Q=SBUF.q;if(!Q.length)return;
  SBUF.d+=(SBUF.dT-SBUF.d)*0.03;   // ปรับค่าหน่วงช้า ๆ (ไม่ให้ภาพกระตุกตอนเปลี่ยน)
  const rt=now-SBUF.off-SBUF.d;   // เวลาโฮสต์ที่กำลังแสดง
  let k=Q.findIndex(s=>s.T>rt);if(k<0)k=Q.length-1;   // cur = snapshot ถัดไปจากเวลาที่แสดง (ไม่มี = ล่าสุด, ภาพหยุดรอ)
  for(let j=0;j<=k;j++)if(Q[j].T>SBUF.ap){snapApply(Q[j],false);SBUF.ap=Q[j].T;}
  const cur=Q[k],prev=k>0?Q[k-1]:null;
  if(VIEW.cur!==cur){VIEW.prev=prev;VIEW.cur=cur;VIEW.tPrev=prev?prev._rcv:0;VIEW.tCur=cur._rcv;}
  VIEW.a=prev?clamp((rt-prev.T)/Math.max(1,cur.T-prev.T),0,1):1;
  VIEW.ex=clamp((rt-cur.T)/1000,-0.25,0.1);   // ลูกเวท: เลื่อนตามความเร็วจากตำแหน่งใน cur
  if(k>1)Q.splice(0,k-1);
}
// ---------- ทำนายตัวเอง (ลูกข่าย): ตัวเราขยับทันทีที่กด ไม่ต้องรอโฮสต์ตอบ ----------
// ตำแหน่ง = ตำแหน่งล่าสุดจากโฮสต์ (+เลื่อนตามความเร็วจริงตั้งแต่ได้รับ) + ระยะของปุ่มที่กดไปแล้วแต่โฮสต์ยังไม่เห็น (ช่วง ~ปิง+40 ms) × ความเร็วเดิน (wv)
// เดินชนกำแพงแล้วโฮสต์ไม่ขยับ → ค่อย ๆ เลิกทำนาย (ไม่ทะลุ) • ผิดไป = ไหลกลับนุ่ม ๆ (ไม่วาร์ป) • Dash/สตัน/ตรึง = wv 0 = ใช้ตำแหน่งโฮสต์ตรง ๆ
const PRED={h:[],sx:0,sy:0,ex:0,ey:0,dx:null,dy:null,k:1,lt:0,lx:0,ly:0,vx:0,vy:0};
function predictMe(P,dt,now){
  if(NET.isHost||NETOLD||!SBUF.q.length)return;
  const L=SBUF.q[SBUF.q.length-1],q=L.P.find(p=>p.id===NET.myId),i=P.findIndex(p=>p.id===NET.myId);
  if(!q||i<0||!q.al||q.dn){PRED.dx=null;PRED.h.length=0;return;}
  if(L.T!==PRED.lt){if(PRED.lt&&L.T-PRED.lt<300){const d=(L.T-PRED.lt)/1000;PRED.vx=(q.x-PRED.lx)/d;PRED.vy=(q.y-PRED.ly)/d;}PRED.lt=L.T;PRED.lx=q.x;PRED.ly=q.y;}
  const W=clamp(NET.rtt||60,30,500);   // วัดจริง (lag 150+แกว่ง 40): ปิงพอดี — +40 แล้วหยุดเดินเลยไป ~0.4 ม. แล้วดึงกลับ
  let mx=INPUT.mx||0,my=INPUT.my||0;const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml;}
  {const k=1-Math.exp(-dt/PLAY.acc);PRED.sx+=(mx-PRED.sx)*k;PRED.sy+=(my-PRED.sy)*k;mx=PRED.sx;my=PRED.sy;}   // same start/stop ease as the host walk
  PRED.h.push({t:now,x:mx,y:my});while(PRED.h.length>2&&PRED.h[1].t<now-W-150)PRED.h.shift();
  let lx=0,ly=0,past=null;
  for(let j=0;j<PRED.h.length;j++){const a=PRED.h[j],t1=j+1<PRED.h.length?PRED.h[j+1].t:now,t0=Math.max(a.t,now-W);
    if(a.t<=now-W)past=a;if(t1>t0){lx+=a.x*(t1-t0)/1000;ly+=a.y*(t1-t0)/1000;}}
  const ws=q.wv||0,sv=Math.hypot(PRED.vx,PRED.vy);
  // ชนกำแพง: ปุ่มที่โฮสต์กำลังทำอยู่ (เมื่อ ~W ที่แล้ว) บอกให้เดิน แต่โฮสต์แทบไม่ขยับ
  const blocked=past&&Math.hypot(past.x,past.y)>0.5&&ws>0&&sv<ws*0.35;
  PRED.k+=((ws>0&&!blocked?1:0)-PRED.k)*Math.min(1,dt*(blocked?14:6));
  const age=Math.min(0.1,(now-L._rcv)/1000),bx=q.x+PRED.vx*age,by=q.y+PRED.vy*age,gx=bx+lx*ws*PRED.k,gy=by+ly*ws*PRED.k;
  if(PRED.dx===null||Math.hypot(PRED.dx-gx,PRED.dy-gy)>160){PRED.ex=PRED.ey=0;}   // เกิดใหม่/วาร์ป = ไปเลย
  else{PRED.ex=PRED.dx-gx;PRED.ey=PRED.dy-gy;const f=Math.exp(-12*dt);PRED.ex*=f;PRED.ey*=f;}
  PRED.dx=gx+PRED.ex;PRED.dy=gy+PRED.ey;
  P[i]=Object.assign({},q,{x:PRED.dx,y:PRED.dy});   // ข้อมูลตัวเราใช้ snapshot ล่าสุด (HP/คูลดาวน์ไม่หน่วงตามบัฟเฟอร์)
}
function myPos(){const v=VIEW.cur;return v?v.P.find(p=>p.id===NET.myId):null;}

// ---------- เอฟเฟกต์ ----------
// อนุภาค: x,y = พิกัดเกม (px), h = ความสูง (หน่วย 3D), g = แรงโน้มถ่วง (ติดลบ = ลอยขึ้น), smoke = ควัน (ไม่เรืองแสง)
// ควันทั้งเกม (ผู้ใช้ 2026-11-18 "ลดควันเยอะ ๆ"): ทุก burst ที่เป็นควัน + เอฟเฟกต์ Studio look smoke + หมอก คูณ SMOKE_K
let SMOKE_K=0.4;let _bskD=0;   // Cinematic sets 1 (applyQuality)
function burst(x,y,col,n,sp,life,size,o){
  o=o||{};
  if(!_bskD&&combatVfxReduced()&&n>=6&&!o.hit)n=Math.max(3,Math.round(n*(o.smoke?.28:.40)));
  if(o.smoke&&!_bskD){const m=n*SMOKE_K;n=Math.floor(m)+(Math.random()<m%1?1:0);if(n<=0)return;}
  if(n>=6&&VFXB.k!==1){const k=VFXB.k;VFXB.k=1;_bskD++;try{burst(x,y,col,n,sp,life,size,o);}finally{VFXB.k=k;_bskD--;}return;}   // burst ใหญ่ = เอฟเฟกต์ครั้งเดียว ไม่หาร
  for(let i=0;i<n;i++){
    const a=o.a!==undefined?o.a+rnd(-(o.spread||0.5),o.spread||0.5):rnd(0,Math.PI*2),s=rnd(sp*0.2,sp);
    const vh=o.vh?rnd(o.vh[0],o.vh[1]):rnd(-1,3.5);
    PARTS.push({x,y,h:(o.h!==undefined?o.h:1.2)+rnd(-0.1,0.1),vx:Math.cos(a)*s,vy:Math.sin(a)*s,vh,
      life:life*rnd(0.7,1.2),max:life,col,size:size*rnd(0.6,1.4),g:o.g!==undefined?o.g:4,smoke:!!o.smoke,grow:o.grow||0,drag:o.drag||3,
      sh:o.sh||0,c2:o.c2,rot:rnd(0,6.283),vr:o.vr?rnd(-o.vr,o.vr):0,fin:o.fin});
  }
}
function smoke(x,y,h,n,col,life,size,sp){burst(x,y,col||'#3a3640',n,sp||60,life||1.4,size||6,{h,vh:[0.3,1.4],g:-0.6,smoke:true,grow:1.6,drag:2});}
function ring(x,y,col,r,life,h){SHAPES_Q.push({k:'ring',x,y,h:h!==undefined?h:0.15,col,s1:r*S3,life});}
function floatText(x,y,t,col,size,h){TEXTS.push({x:x+rnd(-8,8),y,h,t:String(t),col,size:size||16,life:0.9,max:0.9});}
function shake(a){if(!SET.shake||globalThis.WARM_MUTE)return;shakeA=Math.max(shakeA,a);}
function weaponContactAge(age,at,resistance=.140,hold=.042){
  const elapsed=age-at;
  if(elapsed<=0)return age;
  const ramp=.025,speed=.09;
  const drift=Math.max(0,elapsed-hold)*speed;
  if(elapsed<resistance)return at+drift;
  const release=elapsed-resistance;
  const heldTravel=(resistance-hold)*speed;
  if(release<ramp){
    const u=release/ramp;
    return at+heldTravel+ramp*(speed*u+(1-speed)*(u**3-.5*u**4));
  }
  const recover=clamp((release-ramp)/.145,0,1);
  const lag=resistance-heldTravel+(1-speed)*ramp*.5;
  return age-lag*(1-recover*recover*(3-2*recover));
}
function weaponImpactAge(record,age,contact,previous,resistance,hold){
  if(!record)return age;
  record.anchor??=Math.max(contact,Math.min(age,previous??contact));
  return weaponContactAge(age,record.anchor,resistance,hold);
}
function wandPos(ev){if(ev.tipd)return [ev.x,ev.y];const a=ev.a||0;return [ev.x+Math.cos(a)*24-Math.sin(a)*6,ev.y+Math.sin(a)*24+Math.cos(a)*6];}

function impactFX(x,y,t,onTarget,H){
  if(t&&t[0]==='n'&&t[1]==='k'){nkImpact(x,y,t,onTarget,H);return;}   // Nature arrows (js/68-nature-kit-view)
  const col=PCOL[t]||'#ffffff';
  if(t==='swave'){
    burst(x,y,'#15d5ff',onTarget?10:6,105,0.32,1.9,{h:H,vh:[-0.65,0.55],g:4});
    if(onTarget)snd('zap',{x,y,vol:0.35});
    return;
  }
  if(t==='web'){
    burst(x,y,'#f0f0f8',22,260,0.6,2,{h:H,g:3,smoke:true});
    for(let i=0;i<5;i++){const a=rnd(0,Math.PI*2);FX.bolt(x,y,H,x+Math.cos(a)*40,y+Math.sin(a)*40,H+rnd(-0.6,0.6),0.5,'#f4f4ff');}
    snd('splat',{x,y});return;
  }
  burst(x,y,col,onTarget?18:10,300,0.35,2.2,{h:H,g:6});
  burst(x,y,'#ffffff',6,200,0.2,1.6,{h:H,g:2});
  FX.flashSprite(x,y,H,col,0.3,onTarget?2.4:1.6,0.16,1.4);
  FX.flashLight(x,y,H,col,onTarget?3:2,9,0.18);
  if(t==='stun'){for(let i=0;i<4;i++){const a=rnd(0,Math.PI*2);FX.bolt(x,y,H,x+Math.cos(a)*rnd(40,70),y+Math.sin(a)*rnd(40,70),H+rnd(-1.1,1),0.22);}snd('zap',{x,y});}
  if(t==='pull')SHAPES_Q.push({k:'ringv',x,y,h:H,col,s1:1.6,life:0.3});
  if(t==='ebolt')smoke(x,y,H,6,'#1d3a1a',1,5);
  if(onTarget)snd('hit',{x,y});
}
// s = ขนาด (1 = ปกติ) — Ignition Snap ใช้ s ตามจำนวน Burning
function explosionFX(x,y,H,s,smk){s=s||1;smk=smk===undefined?1:smk;   // smk = ตัวคูณควัน (Snap ใช้น้อย)
  const low=H<3;
  FX.flashLight(x,y,H+0.2,'#ff8a3a',7*s,22*s,0.45);
  FX.flashSprite(x,y,H,'#ff7a2a',0.6,6*s,0.3,1.6);
  FX.flashSprite(x,y,H,'#fff0b0',0.3,4*s,0.18,3);
  fireBlast(x,y,low?Math.max(0.4,H):H,3.2*s,0.6);
  if(low){ring(x,y,'#ffb36a',95*s,0.4);SHAPES_Q.push({k:'decal',x,y,col:'#000000',s1:3.2*s,life:6,op:0.55});}
  burst(x,y,'#ffb347',Math.round(50*s),420*s,0.9,2,{h:H,vh:[1,7],g:9});
  burst(x,y,'#ff5a1a',Math.round(30*s),220*s,0.45,5,{h:H,vh:[0,3],g:-2});
  if(smk>0)smoke(x,y,H,Math.max(1,Math.round(18*s*smk)),'#2a2522',1.8,9*s,140);
}

// ---------- เอฟเฟกต์คาถาใหม่ ----------
const ZV=[],COLB=[],WVV=[],GLV=[],ICEV=[],SLV=[],ULTV=[],OBV=[];
// พื้นน้ำแข็ง: แผ่นน้ำแข็งใสๆ บนพื้น (ทางไถล/ทางคลื่นดาบ) • วงน้ำแข็ง = แผ่นใหญ่ + ขอบวงเรืองแสง + แท่งน้ำแข็งเล็กรอบขอบ ให้เห็นระยะชัด
const _iceDisc=new THREE.CircleGeometry(1,28);_iceDisc.rotateX(-Math.PI/2);_iceDisc.userData.keep=true;
const _iceEdge=new THREE.RingGeometry(0.955,1,72);_iceEdge.rotateX(-Math.PI/2);_iceEdge.userData.keep=true;
const _iceSpk=new THREE.ConeGeometry(1,1,5);_iceSpk.translate(0,0.5,0);_iceSpk.userData.keep=true;
function iceFloorMat(op){return new THREE.MeshStandardMaterial({color:'#bfe6fa',emissive:'#2f7fb8',emissiveIntensity:0.25,roughness:0.9,metalness:0,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});}
const _icePlane=new THREE.PlaneGeometry(1,1);_icePlane.rotateX(-Math.PI/2);_icePlane.userData.keep=true;
let _icePathMat=null,_iceWvM=null;
// พื้นน้ำแข็งจากคลื่นดาบ: ขอบขรุขระ มีรอยแตก ต่อกันแนวยาวได้ไร้รอย (ลายวนตามแกนยาว) แทนแผ่นขอบตรง
function iceWvMat(){if(_iceWvM)return _iceWvM;
  const t=texCanvas(256,128,(g,W,H)=>{const P=[[3,.11,.4],[7,.07,1.7],[13,.04,3.1],[23,.02,5]],E=(x,s)=>{let e=.8;for(const [f,a,p] of P)e+=a*Math.sin(x/W*6.2832*f+p*s);return Math.min(.98,e);};
    const edge=(s)=>{for(let x=0;x<=W;x+=2)g.lineTo(x,H/2+s*E(x,s)*H/2);};
    g.filter='blur(1.5px)';g.fillStyle='#a9dcf7';g.beginPath();g.moveTo(0,H/2);edge(-1);g.lineTo(W,H/2);for(let x=W;x>=0;x-=2)g.lineTo(x,H/2+E(x,1)*H/2);g.closePath();g.fill();g.filter='none';
    g.globalCompositeOperation='source-atop';
    const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#e8f8ff');gr.addColorStop(.28,'#8fd0f4');gr.addColorStop(.5,'#6fbcec');gr.addColorStop(.72,'#8fd0f4');gr.addColorStop(1,'#e8f8ff');g.fillStyle=gr;g.fillRect(0,0,W,H);
    let sd=11;const r=()=>((sd=(sd*16807)%2147483647)/2147483647);
    for(let i=0;i<46;i++){const x0=r()*W,y0=r()*H;let x=x0,y=y0;g.strokeStyle=i%3?'rgba(255,255,255,.55)':'rgba(30,90,170,.45)';g.lineWidth=.6+r()*1.1;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=8+r()*22;y+=(r()-.5)*20;g.lineTo(x,y);}g.stroke();
      if(x>W){g.beginPath();g.moveTo(x0-W,y0);let a=x0-W,b=y0;for(let k=0;k<5;k++){a+=14;b+=(r()-.5)*14;g.lineTo(a,b);}g.stroke();}}
    g.globalCompositeOperation='source-over';});
  t.wrapS=THREE.RepeatWrapping;t.userData.keep=true;
  _iceWvM=new THREE.MeshStandardMaterial({map:t,emissive:'#1f6fb8',emissiveIntensity:.22,roughness:.42,metalness:0,transparent:true,opacity:.94,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});_iceWvM.userData.keep=true;return _iceWvM;}
// Frost slide trail (user 2026-11-23): small angular ice plates under the feet, merged per segment
const _iceShardGeo=[...Array(8)].map(()=>{const n=5+((Math.random()*3)|0),sh=new THREE.Shape();
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rnd(-0.25,0.25),r=rnd(0.55,1);i?sh.lineTo(Math.cos(a)*r*1.5,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r*1.5,Math.sin(a)*r);}
  const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);return g;});
const _isM=new THREE.Matrix4(),_isQ=new THREE.Quaternion(),_isP=new THREE.Vector3(),_isS=new THREE.Vector3(),_isY=new THREE.Vector3(0,1,0);
function iceShardTrail(dx,dz,L,s){const a=-Math.atan2(dz,dx),n=Math.max(1,Math.round(L/s/1.1)),geos=[];
  for(let i=0;i<=n;i++){const u=i/n,side=rnd(-0.35,0.35)*s,k=rnd(0.6,1)*s;
    _isP.set(dx*u-Math.sin(a)*side,rnd(0,0.004),dz*u-Math.cos(a)*side);_isQ.setFromAxisAngle(_isY,a+rnd(-0.6,0.6));_isS.set(k,1,k*rnd(0.6,0.9));
    const g=_iceShardGeo[(Math.random()*8)|0].clone();g.applyMatrix4(_isM.compose(_isP,_isQ,_isS));geos.push(g);}
  const geo=mergeGeometries(geos,false);geos.forEach(g=>g.dispose());return geo;}
let _iceShardMat=null;
// Permafrost path (user 2026-12-08 round 4): one long flat rectangular ice strip that follows the flight — smooth through turns and
//  up/down (Chaikin-smoothed drop points), PFSL.T m thick with straight sides. Each drop point fades on its own (ice time), so the strip
//  shrinks from the tail. Top = the standable surface. A new strip starts when the owner's last drop is old or far (a new flight).
const PFSL={T:0.5,wK:1.45,mat:null,newT:0.4,newD:200,lead:12},PF_PATHS=[],PF_CUR=new Map();
function pfPathAdd(own,x,y,h,t,r){if(window.WD)WD.PF_PATHS=PF_PATHS;let S=PF_CUR.get(own);const L=S&&S.pts[S.pts.length-1];
  if(!S||!L||L.age>PFSL.newT||Math.hypot(x-L.x,y-L.y)>PFSL.newD){S={pts:[],m:null,w:r*S3*PFSL.wK,own};PF_PATHS.push(S);PF_CUR.set(own,S);}
  S.pts.push({x,y,h,t,age:0});}
// the strip runs PFSL.lead px (~half a step) ahead of its flying owner, so it is laid in front of the feet
//  user 2026-12-08: the feet must always stand on it -> drops the sim already laid ahead of the (interpolated) model, then one point right under
//  the model at its height and the lead point along its current slope (was the last drop's height: under the feet on climbs)
function pfLead(S,P){if(PF_CUR.get(S.own)!==S||!S.pts.length||S.pts[S.pts.length-1].age>PFSL.newT)return;const o=PM3.get(S.own);if(!o||!o.g||!o.pfDir)return;
  const g=o.g.position,dx=o.pfDir[0],dz=o.pfDir[1],ld=PFSL.lead/20,y=g.y+0.03;
  while(P.length>1){const q=P[P.length-1];if((q.X-g.x)*dx+(q.Z-g.z)*dz>-0.1)P.pop();else break;}
  const s=simOf({x:g.x+dx*ld,y:0,z:g.z+dz*ld});P.push({X:g.x,Y:y,Z:g.z,k:1},{X:g.x+dx*ld,Y:Math.max(0.03+GY(s.x,s.y),y+Math.tan(o.pfSlope||0)*ld),Z:g.z+dz*ld,k:1});}
function pfChaikin(P){if(P.length<3)return P;const O=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],f=(u,v,k)=>u+(v-u)*k;
    for(const k of [0.25,0.75])O.push({X:f(a.X,b.X,k),Y:f(a.Y,b.Y,k),Z:f(a.Z,b.Z,k),k:f(a.k,b.k,k)});}O.push(P[P.length-1]);return O;}
function pfPathBuild(S){let P=S.pts.map(q=>({X:tx(q.x),Y:0.03+Math.max(GY(q.x,q.y),q.h),Z:tz(q.y),k:Math.min(1,Math.max(0,(q.t-q.age)/0.6))}));   // full width at once: square front end (user 2026-12-08)
  if(P.length===1){const q=P[0];P=[{...q,X:q.X-0.01},q];}pfLead(S,P);P=pfChaikin(P);   // one pass: continuous but still faceted (user 2026-12-08: angular, not molded)
  const n=P.length,T=PFSL.T,pos=new Float32Array((n*6+8)*3),idx=[];
  for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let dx=b.X-a.X,dz=b.Z-a.Z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    const hw=S.w*0.5*P[i].k+0.001,sx=-dz*hw,sz=dx*hw,q=P[i],o=i*18,bw=0.88;
    pos.set([q.X+sx,q.Y,q.Z+sz, q.X-sx,q.Y,q.Z-sz,   q.X+sx,q.Y,q.Z+sz, q.X+sx*bw,q.Y-T,q.Z+sz*bw,   q.X-sx,q.Y,q.Z-sz, q.X-sx*bw,q.Y-T,q.Z-sz*bw],o);
    if(i<n-1)for(const s of [0,2,4]){const A=i*6+s,B=A+6;idx.push(A,B,A+1,A+1,B,B+1);}}
  for(const [e,c] of [[0,n*6],[n-1,n*6+4]]){const v=j=>pos.subarray((e*6+j)*3,(e*6+j)*3+3);pos.set(v(0),c*3);pos.set(v(1),(c+1)*3);pos.set(v(3),(c+2)*3);pos.set(v(5),(c+3)*3);idx.push(c,c+1,c+2,c+1,c+3,c+2);}   // flat end caps = square block ends
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  if(!PFSL.mat){PFSL.mat=new THREE.MeshStandardMaterial({color:'#7cc0ee',emissive:'#2468a8',emissiveIntensity:0.1,roughness:0.95,metalness:0,flatShading:true,side:THREE.DoubleSide});PFSL.mat.userData.keep=true;}
  if(!S.m){S.m=new THREE.Mesh(g,PFSL.mat);S.m.receiveShadow=true;S.m.frustumCulled=false;scene.add(S.m);}else{S.m.geometry.dispose();S.m.geometry=g;}}
function pfPathTick(dt){for(let i=PF_PATHS.length-1;i>=0;i--){const S=PF_PATHS[i];S.pts.forEach(q=>q.age+=dt);while(S.pts.length&&S.pts[0].age>=S.pts[0].t)S.pts.shift();
    if(!S.pts.length){if(S.m){scene.remove(S.m);S.m.geometry.dispose();}PF_PATHS.splice(i,1);for(const [k,v] of PF_CUR)if(v===S)PF_CUR.delete(k);continue;}
    pfPathBuild(S);}}
function makeIceFloor(x,y,r,t,ring,lx,ly,wv){
  if(!ring&&!wv){
    if(!_icePathMat){_icePathMat=new THREE.MeshStandardMaterial({color:'#a8d4ec',emissive:'#1f5f90',emissiveIntensity:0.18,roughness:0.85,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});_icePathMat.userData.keep=true;}
    const g=new THREE.Group();g.position.set(tx(x),0.03+GY(x,y),tz(y));scene.add(g);
    if(!_iceShardMat){_iceShardMat=new THREE.MeshStandardMaterial({color:'#7cc4ee',emissive:'#2a86cc',emissiveIntensity:0.4,roughness:0.25,metalness:0.05,flatShading:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});_iceShardMat.userData.keep=true;}
    const dx=lx!==undefined?tx(lx)-tx(x):0,dz=lx!==undefined?tz(ly)-tz(y):0,L=Math.hypot(dx,dz),s=Math.max(0.35,r*S3*0.75);
    const geo=iceShardTrail(L>0.01&&L<6?dx:0,L>0.01&&L<6?dz:0,L<6?L:0,s);const m=new THREE.Mesh(geo,_iceShardMat);g.add(m);
    return {g,mats:[],spikes:[],age:0,t,path:true,geo};
  }
  if(!ring){
    // ทางน้ำแข็งเรียบๆ ต่อเนื่อง: วัสดุทึบ (ซ้อนกันไม่เป็นดวง) • ชิ้นยาวจากจุดก่อนหน้า + ข้อต่อกลม
    if(!_icePathMat){_icePathMat=new THREE.MeshStandardMaterial({color:'#a8d4ec',emissive:'#1f5f90',emissiveIntensity:0.18,roughness:0.85,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});_icePathMat.userData.keep=true;}
    const g=new THREE.Group();g.position.set(tx(x),0.03+GY(x,y),tz(y));scene.add(g);
    const w=r*S3*1.6;
    const j=wv?null:new THREE.Mesh(_iceDisc,_icePathMat);if(j){j.scale.setScalar(w/2);g.add(j);}
    if(lx!==undefined){const dx=tx(lx)-tx(x),dz=tz(ly)-tz(y),L=Math.hypot(dx,dz);if(L>0.01&&L<6){const q=new THREE.Mesh(_icePlane,wv?iceWvMat():_icePathMat);q.scale.set(L,1,w);q.position.set(dx/2,0,dz/2);q.rotation.y=-Math.atan2(dz,dx);g.add(q);if(wv)g.userData.q=q;}}
    // ทางจากคลื่นดาบ (ผู้ใช้ 2026-11-06): งอกช้ากว่าคลื่น เริ่มบางตามปลายหาง แล้วค่อยขยายจนเต็มความกว้าง
    if(wv){g.visible=false;g.userData.w=w;}
    return {g,mats:[],spikes:[],age:0,t,path:true,wv:!!wv};
  }
  const g=new THREE.Group();g.position.set(tx(x),0.035+GY(x,y),tz(y));scene.add(g);
  const mats=[];
  const dop=ring?0.38:0.55;   // Permafrost: จางลง สะท้อนน้อยลง (ผู้ใช้ 2026-11-15)   // วง Permafrost ทึบขึ้น (ผู้ใช้ 2026-10-22: ต้องเห็นวงน้ำแข็งชัด เดิม 0.32)
  const disc=new THREE.Mesh(_iceDisc,iceFloorMat(dop));disc.scale.setScalar(r*S3*(ring?1:rnd(0.95,1.2)));disc.rotation.y=rnd(0,6.28);g.add(disc);mats.push([disc.material,dop]);
  const sheen=new THREE.Mesh(_iceDisc,new THREE.MeshBasicMaterial({color:hdr('#e8f8ff',1),transparent:true,opacity:0.08,blending:THREE.AdditiveBlending,depthWrite:false}));sheen.scale.setScalar(r*S3*0.55);sheen.position.set(rnd(-0.2,0.2)*r*S3,0.01,rnd(-0.2,0.2)*r*S3);if(!ring)g.add(sheen);mats.push([sheen.material,0.08]);
  const spikes=[];
  if(ring){
    const edge=new THREE.Mesh(_iceEdge,new THREE.MeshBasicMaterial({color:hdr('#7fd0ff',0.9),transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false}));edge.scale.setScalar(r*S3);edge.position.y=0.02;g.add(edge);mats.push([edge.material,0.5]);
    const sm=iceMat(0.85);mats.push([sm,0.85]);
    const n=Math.round(r*S3*1.1);
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rnd(-0.05,0.05),m=new THREE.Mesh(_iceSpk,sm);const hh=rnd(0.35,0.9),rr=rnd(0.12,0.22);m.position.set(Math.cos(a)*r*S3,0,Math.sin(a)*r*S3);m.rotation.set(Math.sin(a)*0.35,rnd(0,6),-Math.cos(a)*0.35);m.userData={hh,rr};m.scale.set(0.001,0.001,0.001);g.add(m);spikes.push(m);}
    spikes.splice(0,spikes.length,...instz(spikes,g));   // หนามรอบวงวาดรวมก้อนเดียว
  }
  return {g,mats,spikes,age:0,t};
}
const ICE_WV={delay:0.16,grow:0.9};   // วิ: ช้ากว่าคลื่นเท่าไร • ขยายนานเท่าไร
function updateIceFloors(dt){
  pfPathTick(dt);
  for(let i=ICEV.length-1;i>=0;i--){
    const v=ICEV[i];v.age+=dt;
    const k=Math.min(1,v.age/0.2)*Math.min(1,Math.max(0,(v.t-v.age)/0.6));
    for(const [m,op] of v.mats)m.opacity=op*k;
    for(const s of v.spikes){const u=s.userData;s.scale.set(u.rr*k+0.001,u.hh*k+0.001,u.rr*k+0.001);}
    if(v.wv){const U=v.g.userData,e=Math.max(0,Math.min(1,(v.age-ICE_WV.delay)/ICE_WV.grow)),w=U.w*(1-(1-e)*(1-e)*(1-e))*Math.min(1,Math.max(0,(v.t-v.age)/0.6))+0.001;v.g.visible=v.age>=ICE_WV.delay;if(U.q)U.q.scale.z=w;}
    else if(v.path)v.g.scale.set(k+0.001,1,k+0.001);
    if(v.age>=v.t){scene.remove(v.g);v.mats.forEach(([m])=>m.dispose());if(v.geo)v.geo.dispose();ICEV.splice(i,1);}
  }
}
// One short body flash per impact. Damage ticks cannot keep extending it.
let FLASHM=null;
const FLASHING=new Set();
function flashModel(o,duration=.042){
  if(!o||!o.g)return;
  o.hitT=0.25;
  if(o.flashT>0){if(duration>o.flashT&&duration>.042){o.flashT=duration;o.flashFresh=true;}return;}
  if(!FLASHM){FLASHM=new THREE.MeshBasicMaterial({color:hdr('#ffffff',1.15)});FLASHM.userData.keep=true;}
  o.flashT=duration;o.flashFresh=true;o.flashSaved=[];
  (o.fileModel||o.b||o.g).traverse(m=>{
    if(!m.isMesh||m.isInstancedMesh||!m.material||m.layers.mask>>>0===0x80000000||m.material.transparent)return;
    if(Array.isArray(m.material)&&m.material.some(mat=>mat.transparent))return;
    o.flashSaved.push([m,m.material]);m.material=FLASHM;
  });
  FLASHING.add(o);
}
function endFlash(o){if(!o.flashSaved)return;for(const [m,mat] of o.flashSaved)if(m.material===FLASHM)m.material=mat;o.flashSaved=null;o.flashT=0;o.flashFresh=false;FLASHING.delete(o);}
function tickFlash(dt){for(const o of FLASHING){if(o.flashFresh){o.flashFresh=false;continue;}o.flashT-=dt;if(o.flashT<=0)endFlash(o);}}
// ร่างผี: สลับเป็นวัสดุโปร่งแสง (ไม่แก้วัสดุเดิม เพราะวัสดุใช้ร่วมกันหลายตัวละคร) — วัสดุที่แชร์ได้ผีแบบแชร์ด้วย
const GHOSTM=new WeakMap(),SOLIDM=new WeakMap();
function ghostOf(mat){
  if(mat.userData.keep&&GHOSTM.has(mat))return GHOSTM.get(mat);
  const g=mat.clone();g.transparent=true;g.opacity=0.35*(mat.transparent?mat.opacity:1);g.onBeforeCompile=mat.onBeforeCompile;g.customProgramCacheKey=mat.customProgramCacheKey;
  if(mat.userData.keep){g.userData.keep=true;GHOSTM.set(mat,g);}
  return g;
}
function setGhost(o,on){
  endFlash(o);
  o.g.traverse(m=>{
    if(!m.isMesh||!m.material||Array.isArray(m.material)||m.material.isShaderMaterial)return;
    if(on){if(!SOLIDM.has(m)){SOLIDM.set(m,m.material);m.material=ghostOf(m.material);}}
    else if(SOLIDM.has(m)){const gm=m.material;m.material=SOLIDM.get(m);SOLIDM.delete(m);if(!gm.userData.keep)gm.dispose();}
  });
}
function hitSparks(x,y,h,n,a){
  const heavy=n>=35,offset=a===undefined?0:5;
  burst(x-Math.cos(a||0)*offset,y-Math.sin(a||0)*offset,'#fff2d2',heavy?8:5,heavy?215:150,.22,heavy?2.8:2.3,
    {h:Math.max(.2,h),a,spread:.75,vh:[.15,2.8],g:5,sh:2,c2:'#ff9c56',hit:true});
}
