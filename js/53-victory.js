// =====================================================================
//  จบเกม (ผู้ใช้ 2026-10-22): VICTORY / DEFEAT แบบ Overwatch แต่เป็นเวทมนตร์ (สายฟ้า + ไฟ) + จอสรุป MVP + ห้องฝึกนับคอมโบ
//  ลำดับ: host endMatch → โลกสโลว์ 1.6 วิ (snapshot sl=1 → จอมืดจาง ๆ) → ph 'over' → ป้าย VICTORY/DEFEAT ~3.4 วิ → จอสรุป (#over, js/26 showOver)
//  ชนะ = ทองเหลืองสว่าง • แพ้ = ม่วงเข้มมีแสง • เสมอ = เงินฟ้า • คลิก / Space ข้ามได้หลัง 0.8 วิ
// =====================================================================
const VIC={on:false,t:0,kind:'end',res:null,cb:null,cv:null,cx:null,bolts:[],bt:0,emb:[],dim:0,last:0,w:0,h:0,sh:0};
const VPAL={
  win:{word:'VICTORY!',th:'ชัยชนะ',band:['rgba(255,140,30,0)','rgba(255,150,40,.55)','rgba(255,214,90,.9)','rgba(255,250,225,1)'],txt:['#ffffff','#fff3a6','#ffd23a','#ff9418'],
    out:'rgba(90,40,0,.85)',glow:'#ffcc40',bolt:['#fffbe0','#ffd84a'],emb:['#ffd23a','#ff9a1a','#ff5a10','#fff1a8'],flash:'255,240,190',flashA:0.65},
  lose:{word:'DEFEAT',th:'พ่ายแพ้',band:['rgba(40,8,80,0)','rgba(70,20,140,.6)','rgba(140,80,240,.85)','rgba(230,210,255,.95)'],txt:['#f6efff','#cfaeff','#8f55ff','#3c1278'],
    out:'rgba(16,2,34,.9)',glow:'#9a5cff',bolt:['#f4ecff','#a46bff'],emb:['#9b5bff','#6a2ad8','#c48aff','#3a0f7a'],flash:'150,100,255',flashA:0.35},
  draw:{word:'DRAW',th:'เสมอ',band:['rgba(80,110,160,0)','rgba(110,150,210,.5)','rgba(180,210,255,.85)','rgba(245,250,255,1)'],txt:['#ffffff','#e2ecff','#a9c4ff','#5a78b8'],
    out:'rgba(10,20,40,.85)',glow:'#a9c8ff',bolt:['#f4f8ff','#9fc2ff'],emb:['#cfe0ff','#8fb0ff','#ffffff','#5f7fc0'],flash:'220,235,255',flashA:0.45},
  end:{word:'GAME OVER',th:'จบเกม',band:['rgba(150,120,60,0)','rgba(170,140,70,.45)','rgba(230,200,130,.8)','rgba(255,245,215,.95)'],txt:['#ffffff','#f6e6b8','#d9b45a','#8a6a2a'],
    out:'rgba(30,20,5,.85)',glow:'#e8c468',bolt:['#fff8e0','#e8c468'],emb:['#f3dc94','#d9b45a','#fff4cc','#a47a2b'],flash:'255,240,200',flashA:0.4}};
(function(){const c=document.createElement('canvas');c.id='vicCv';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none';document.body.appendChild(c);VIC.cv=c;VIC.cx=c.getContext('2d');})();
function vicKind(r){
  if(!r||r.mode==='train')return 'end';
  if(r.draw)return 'draw';
  const inGame=VIEW.cur&&VIEW.cur.P.some(p=>p.id===NET.myId);
  if(!r.win||!r.win.length)return r.mode==='coop'&&inGame?'lose':'end';   // co-op จบ = ทุกคนล้ม
  if(!inGame)return 'end';   // คนดู
  return r.win.includes(NET.myId)?'win':'lose';
}
function vicStart(res,cb){
  const k=vicKind(res);
  if(res&&res.mode==='train'){cb();return;}   // ห้องฝึก: ไปจอสรุปเลย
  Object.assign(VIC,{on:true,t:0,kind:k,res,cb:()=>podStart(res,cb),bolts:[],bt:0,emb:[],sh:0,str:null});   // ป้าย → โพเดียม (js/55) → จอสรุป
  try{snd(k==='win'?'buff':'end',{vol:0.8});}catch(e){}
}
function vicStop(){if(!VIC.on)return;VIC.on=false;const cb=VIC.cb;VIC.cb=null;if(cb)cb();}
function vicSkip(){if(VIC.on&&VIC.t>0.8)vicStop();}
addEventListener('keydown',e=>{if(VIC.on&&(e.code==='Space'||e.code==='Enter'||e.code==='Escape'))vicSkip();});
addEventListener('mousedown',()=>vicSkip());
// สายฟ้าหยัก ๆ (แตกกิ่ง) จาก (x,y) ไปทิศ a ยาว L
function vicBolt(x,y,a,L,depth){
  const pts=[[x,y]],n=8+Math.floor(Math.random()*5);let cx=x,cy=y;
  for(let i=1;i<=n;i++){const f=i/n,j=(1-f*0.5)*L*0.12;cx=x+Math.cos(a)*L*f+(Math.random()-0.5)*j*2;cy=y+Math.sin(a)*L*f+(Math.random()-0.5)*j*2;pts.push([cx,cy]);
    if(depth<1&&Math.random()<0.18){const b=pts[pts.length-1];VIC.bolts.push(vicBolt(b[0],b[1],a+(Math.random()-0.5)*1.4,L*0.4,depth+1));}}
  return {p:pts,w:depth?0.6:1};
}
function vicLoop(now){
  requestAnimationFrame(vicLoop);
  const dt=VIC.last?Math.max(0,Math.min(0.05,(now-VIC.last)/1000||0)):0;VIC.last=now;
  const c=VIC.cx,cv=VIC.cv,dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;
  const slow=screen==='game'&&VIEW.cur&&VIEW.cur.sl;
  const tgt=VIC.on?0.55:slow?0.42:0;VIC.dim+=(tgt-VIC.dim)*Math.min(1,dt*(tgt>VIC.dim?3:5));
  if(VIC.dim<0.004&&!VIC.on){if(VIC.w){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);VIC.w=0;}return;}
  if(VIC.w!==W||VIC.h!==H){cv.width=W*dpr;cv.height=H*dpr;VIC.w=W;VIC.h=H;}
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  // จอมืดจาง ๆ + ขอบมืด (ตอนสโลว์)
  {const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*0.2,W/2,H/2,Math.max(W,H)*0.75);g.addColorStop(0,`rgba(0,0,0,${VIC.dim*0.7})`);g.addColorStop(1,`rgba(0,0,0,${Math.min(0.9,VIC.dim*1.5)})`);c.fillStyle=g;c.fillRect(0,0,W,H);}
  if(!VIC.on)return;
  VIC.t+=dt;vicDraw(c,W,H,VIC.t);
}
// Redesign 2026-12-12 (user: "victory/defeat look better, no fire, much more impact"): clean cinematic hit —
// letterbox bars slam in, one hard light line + flash + shake, letters punch in one by one (chromatic split), thin accent rule,
// result line + team score, then the word spreads out and fades. Win = warm gold-white, lose = cold grey with red rule, draw = blue-white.
const VIC2={win:{w:'VICTORY',th:'ชัยชนะ',a:'#e2c27a',t:'#ffffff',g:'255,214,140',bg:'40,30,10'},lose:{w:'DEFEAT',th:'พ่ายแพ้',a:'#ff4d4d',t:'#d9dce2',g:'255,70,70',bg:'30,6,8'},
  draw:{w:'DRAW',th:'เสมอ',a:'#9fc2ff',t:'#ffffff',g:'160,200,255',bg:'8,16,34'},end:{w:'MATCH OVER',th:'จบเกม',a:'#e2c27a',t:'#ffffff',g:'255,230,180',bg:'20,16,8'}};
function vicDraw(c,W,H,t){
  const P=VIC2[VIC.kind]||VIC2.end,T0=0.16,END=3.6,eo=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3),ei=x=>Math.pow(Math.max(0,Math.min(1,x)),2);
  if(t>END){vicStop();return;}
  const out=t>3.0?1-eo((t-3.0)/0.6):1,cy=H*0.44,lose=VIC.kind==='lose';
  const sk=t>T0&&t<T0+0.32?(1-(t-T0)/0.32)*(lose?9:16):0;c.save();c.translate((Math.random()-0.5)*sk,(Math.random()-0.5)*sk);
  // tinted glow behind the word
  {const g=c.createRadialGradient(W/2,cy,0,W/2,cy,Math.max(W,H)*0.6),a=Math.min(1,t/0.3)*out;g.addColorStop(0,`rgba(${P.g},${0.12*a})`);g.addColorStop(0.3,`rgba(${P.bg},${0.35*a})`);g.addColorStop(1,`rgba(0,0,0,${0.55*a})`);c.fillStyle=g;c.fillRect(-20,-20,W+40,H+40);}
  // letterbox bars
  {const bh=H*0.12*eo(t/0.18)*(t>3.0?1-ei((t-3.0)/0.6):1);c.fillStyle='#000';c.fillRect(-20,-20,W+40,bh+20);c.fillRect(-20,H-bh,W+40,bh+20);}
  // hard light line from the centre outwards + speed streaks
  if(t>T0-0.04){const u=eo((t-T0+0.04)/0.16),half=W*0.5*u,fade=t<0.9?1:Math.max(0,1-(t-0.9)/0.5);
    c.globalCompositeOperation='lighter';
    const lg=c.createLinearGradient(W/2-half,0,W/2+half,0);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(0.5,`rgba(${P.g},${0.9*fade})`);lg.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=lg;c.fillRect(W/2-half,cy-1.5,half*2,3);
    c.fillStyle=`rgba(${P.g},${0.18*fade})`;c.fillRect(W/2-half,cy-14,half*2,28);
    if(!VIC.str){VIC.str=[];for(let i=0;i<34;i++)VIC.str.push({y:(Math.random()-0.5)*H*0.36,v:(0.6+Math.random()*1.4)*(Math.random()<0.5?-1:1),l:40+Math.random()*220,w:Math.random()<0.2?2:1});}
    if(t<1.6)for(const s of VIC.str){const k=(t-T0)*s.v,x=W/2+k*W*0.9,a=Math.max(0,1-Math.abs(k)*1.3)*0.55;if(a<=0)continue;c.fillStyle=`rgba(${P.g},${a})`;c.fillRect(s.v>0?x-s.l:x,cy+s.y,s.l,s.w);}
    c.globalCompositeOperation='source-over';}
  // the word: letters punch in one by one
  const word=P.w,fz=Math.min(W*0.13,H*0.21),sp=fz*0.16+(t>3.0?ei((t-3.0)/0.6)*fz*0.6:0);
  c.font=`700 ${fz}px Kanit,sans-serif`;c.textBaseline='middle';c.textAlign='left';
  const ws=[...word].map(ch=>c.measureText(ch).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(word.length-1);let x=W/2-tot/2;
  [...word].forEach((ch,i)=>{const t0=T0+i*0.045,u=(t-t0)/0.2;if(u<=0){x+=ws[i]+sp;return;}
    const e=eo(u),sc=1+(1-e)*0.9,dy=(1-e)*-fz*0.25+(lose&&t>1?Math.min(1,(t-1)/1.6)*fz*0.04:0),a=Math.min(1,u*3)*out,cx0=x+ws[i]/2;
    c.save();c.translate(cx0,cy+dy);c.scale(sc,sc);
    if(u<1.6){const sh=(1-Math.min(1,u/1.6))*fz*0.06;c.globalCompositeOperation='lighter';c.globalAlpha=a*0.7;c.fillStyle='rgba(255,40,60,1)';c.fillText(ch,-ws[i]/2-sh,0);c.fillStyle='rgba(40,200,255,1)';c.fillText(ch,-ws[i]/2+sh,0);c.globalCompositeOperation='source-over';}
    c.globalAlpha=a;c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=fz*0.12;c.fillStyle=P.t;c.fillText(ch,-ws[i]/2,0);c.shadowBlur=0;
    if(u<1){c.globalAlpha=a*(1-u);c.fillStyle='#fff';c.fillText(ch,-ws[i]/2,0);}   // white flash on landing
    c.restore();x+=ws[i]+sp;});
  // sweep of light across the word
  if(t>0.75&&t<1.5){const u=(t-0.75)/0.75,sx=W/2-tot/2+(tot+fz*2)*u-fz;c.save();c.globalCompositeOperation='lighter';const hg=c.createLinearGradient(sx-fz*0.5,0,sx+fz*0.5,0);hg.addColorStop(0,'rgba(255,255,255,0)');hg.addColorStop(0.5,`rgba(255,255,255,${0.25*out})`);hg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=hg;c.fillRect(sx-fz*0.5,cy-fz*0.55,fz,fz*1.1);c.restore();}
  // accent rule + result lines
  const t2=T0+word.length*0.045+0.12;
  if(t>t2){const u=eo((t-t2)/0.35),rw=Math.max(tot*0.55,260)*u,ry=cy+fz*0.62;c.globalAlpha=out;c.fillStyle=P.a;c.fillRect(W/2-rw/2,ry,rw,2);
    c.fillStyle=P.a;for(const sd of [-1,1]){c.save();c.translate(W/2+sd*(rw/2+8),ry+1);c.rotate(Math.PI/4);c.fillRect(-3,-3,6,6);c.restore();}
    const a2=Math.min(1,(t-t2-0.15)/0.3)*out;if(a2>0){c.globalAlpha=a2;c.textAlign='center';c.textBaseline='top';
      c.font='500 15px Kanit,sans-serif';c.fillStyle='rgba(255,255,255,.6)';const L=(P.th+'').split('').join(String.fromCharCode(8202));c.fillText(L,W/2,ry+14);
      const r=VIC.res,ttl=r&&r.title?String(r.title).replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu,'').trim():'';
      if(ttl){c.font='500 22px Kanit,sans-serif';c.fillStyle='#fff';c.fillText(ttl,W/2,ry+38);}
      const sc=VIEW.cur&&VIEW.cur.ts;if(sc&&MODES[r&&r.mode]&&MODES[r.mode].team){c.font='600 40px Kanit,sans-serif';c.textAlign='right';c.fillStyle=TEAMC[0];c.fillText(String(sc[0]),W/2-26,ry+72);c.textAlign='left';c.fillStyle=TEAMC[1];c.fillText(String(sc[1]),W/2+26,ry+72);c.textAlign='center';c.fillStyle='rgba(255,255,255,.4)';c.fillText(':',W/2,ry+70);}}}
  c.restore();
  // flash on impact
  if(t>T0&&t<T0+0.22){c.globalAlpha=1;c.fillStyle=`rgba(${P.g},${(lose?0.25:0.5)*(1-(t-T0)/0.22)})`;c.fillRect(0,0,W,H);}
  c.globalAlpha=1;
}
requestAnimationFrame(vicLoop);

// ---------- จอสรุป: MVP + จุดเด่น (ใส่ใน showOver js/26) ----------
(function(){const st=document.createElement('style');st.textContent=`
#over .mvp{display:flex;align-items:center;gap:14px;margin:6px auto 12px;padding:10px 18px;width:fit-content;max-width:100%;border:1px solid rgba(243,220,148,.55);background:linear-gradient(90deg,rgba(243,220,148,.08),rgba(243,220,148,.2),rgba(243,220,148,.08));border-radius:10px}
#over .mvpL{font:900 28px "Cinzel Decorative",Cinzel,serif;color:#ffd86b;text-shadow:0 0 14px rgba(255,200,80,.7)}
#over .mvpN{font:600 20px Kanit,sans-serif;color:#fff}#over .mvpS{font:400 13px Kanit,sans-serif;color:rgba(255,255,255,.7)}
#over .hls{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:10px}
#over .hl{min-width:130px;padding:6px 10px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);border-radius:8px;text-align:center}
#over .hl b{display:block;font:600 15px Kanit,sans-serif;color:#fff}#over .hl span{font:400 12px Kanit,sans-serif;color:rgba(255,255,255,.65)}#over .hl i{font-style:normal;color:#ffd86b;font-weight:600}
#over .ovBar{height:3px;margin-top:3px;background:rgba(255,255,255,.08);border-radius:2px;overflow:hidden}#over .ovBar i{display:block;height:100%;background:linear-gradient(90deg,#d9b45a,#ffe9a8)}`;document.head.appendChild(st);})();
function overMvp(r){
  const R=r.rows||[];if(!R.length||r.mode==='train'&&R.length<2&&!(R[0]&&R[0].dmg))return '';
  const sc=x=>(x.dmg||0)+(x.k||0)*150-(x.d||0)*40;   // ⚠ คะแนน MVP: ดาเมจ + ฆ่า×150 − ตาย×40
  const top=(f)=>R.reduce((a,b)=>f(b)>f(a)?b:a,R[0]);
  const m=top(sc),dot=x=>`<span class="dot" style="background:${x.c};margin-right:6px"></span>`;
  const hl=(ic,lb,x,val)=>`<div class="hl"><span>${ic} ${lb}</span><b>${dot(x)}${esc(x.n)}</b><i>${val}</i></div>`;
  const kd=top(x=>x.k||0),dm=top(x=>x.dmg||0),tk=top(x=>x.tk||0);
  return `<div class="mvp"><div class="mvpL">MVP</div><div><div class="mvpN">${dot(m)}${esc(m.n)}</div><div class="mvpS">${m.k||0} ฆ่า • ${m.dmg||0} ดาเมจ • ตาย ${m.d||0}</div></div></div>
    <div class="hls">${hl('💥','ดาเมจสูงสุด',dm,dm.dmg||0)}${hl('⚔️','ฆ่ามากสุด',kd,kd.k||0)}${hl('🛡️','รับดาเมจมากสุด',tk,tk.tk||0)}</div>`;
}
function overBar(r,x){const mx=Math.max(1,...(r.rows||[]).map(q=>q.dmg||0));return `<div class="ovBar"><i style="width:${Math.round((x.dmg||0)/mx*100)}%"></i></div>`;}

// ---------- ห้องฝึก: นับคอมโบ (ผู้ใช้ 2026-10-22 "ห้องลองคอมโบ ... ใส่ในห้องฝึก") ----------
// ตีโดนหุ่น/ศัตรูต่อเนื่อง (ห่างกันไม่เกิน 1.5 วิ) = คอมโบเดียว: นับครั้ง (ไฟเผาไม่นับครั้งแต่นับดาเมจ) ดาเมจรวม เวลา DPS
// ตัวเลขใหญ่ลอยเหนือเป้า + แผงขวากลางจอ (คอมโบตอนนี้ / ล่าสุด / ดีที่สุด)
const COMBO={cur:null,last:null,best:0,bestT:0,GAP:1500};
function comboHit(ev){
  const v=VIEW.cur;if(!v||v.mode!=='train'||ev.s!==NET.myId)return;
  const n=performance.now();let c=COMBO.cur;
  if(!c||n-c.tl>COMBO.GAP){if(c)comboEnd(c);c=COMBO.cur={hits:0,dmg:0,t0:n,tl:n,e:ev.e,pop:n};}
  if(!ev.b)c.hits++;c.dmg+=ev.n||0;c.tl=n;c.e=ev.e;c.pop=n;
}
function comboEnd(c){COMBO.last=c;if(c.dmg>COMBO.best){COMBO.best=c.dmg;COMBO.bestT=performance.now();}}
function drawCombo(v,E,now){
  if(!v||v.mode!=='train'||v.ph==='over')return;
  const n=performance.now();let c=COMBO.cur;
  if(c&&n-c.tl>COMBO.GAP){comboEnd(c);COMBO.cur=c=null;}
  cx.save();
  // ตัวเลขใหญ่เหนือเป้า
  if(c){const e=E.find(q=>q.id===c.e),s=e&&toScreen(e.x,(e.h||0)+3.6,e.y);
    if(s){const pop=Math.max(0,1-(n-c.pop)/180),sc=1+0.35*pop,fz=Math.round(34*sc);
      cx.textAlign='center';cx.textBaseline='middle';cx.font=`900 ${fz}px "Cinzel Decorative",Cinzel,serif`;
      const g=cx.createLinearGradient(0,s[1]-fz/2,0,s[1]+fz/2);g.addColorStop(0,'#fff6c8');g.addColorStop(1,'#ff9a1a');
      cx.lineWidth=5;cx.strokeStyle='rgba(40,15,0,.85)';cx.strokeText(c.dmg,s[0],s[1]);cx.fillStyle=g;cx.fillText(c.dmg,s[0],s[1]);
      cx.font='700 15px Kanit,sans-serif';cx.lineWidth=4;cx.strokeText(c.hits+' HIT',s[0],s[1]-fz*0.75);cx.fillStyle='#ffe9a8';cx.fillText(c.hits+' HIT',s[0],s[1]-fz*0.75);}}
  // แผงขวา
  const L=c||COMBO.last,x=SW-212,y=Math.round(SH*0.36),w=196,h=128;
  cx.globalAlpha=c?1:0.8;cx.fillStyle='rgba(6,8,18,.62)';cx.fillRect(x,y,w,h);cx.fillStyle=HG;cx.fillRect(x,y,w,2);
  cx.textAlign='left';cx.textBaseline='top';cx.font='600 14px Kanit,sans-serif';cx.fillStyle=HG2;cx.fillText(c?'⚡ คอมโบ':'คอมโบล่าสุด',x+10,y+8);
  if(L){const tm=Math.max(0.1,(L.tl-L.t0)/1000),dps=Math.round(L.dmg/Math.max(0.5,tm));
    cx.font='800 30px Kanit,sans-serif';cx.fillStyle='#fff';cx.fillText(L.dmg,x+10,y+28);
    cx.font='500 13px Kanit,sans-serif';cx.fillStyle='rgba(255,255,255,.8)';
    cx.fillText(`${L.hits} ครั้ง • ${tm.toFixed(1)} วิ • ${dps} DPS`,x+10,y+66);}
  else{cx.font='400 13px Kanit,sans-serif';cx.fillStyle='rgba(255,255,255,.7)';cx.fillText('ตีหุ่นต่อเนื่องเพื่อนับคอมโบ',x+10,y+36);}
  const nb=n-COMBO.bestT<1500;
  cx.font='600 13px Kanit,sans-serif';cx.fillStyle=nb?'#7dffb0':'#e8c468';cx.fillText((nb?'🎉 สถิติใหม่! ':'🏆 ดีที่สุด ')+COMBO.best,x+10,y+92);
  cx.font='400 11px Kanit,sans-serif';cx.fillStyle='rgba(255,255,255,.5)';cx.fillText('เว้นเกิน 1.5 วิ = เริ่มคอมโบใหม่',x+10,y+110);
  cx.restore();
}
if(typeof WD!=='undefined')Object.assign(WD,{vicDraw});
