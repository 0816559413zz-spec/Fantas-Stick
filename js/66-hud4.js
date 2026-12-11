// ---------- HUD รอบ 4 (ผู้ใช้ 2026-10-23, designs/hud-full-mock.html) ----------
// DOM ทับ #cv: ซ้ายล่าง = แผนที่ย่อสี่เหลี่ยม (วาดบน canvas ใน js/38 ตามกรอบ h4MapBox) + รายชื่อทีม + แถบโล่ + แถบเลือดช่องเฉียง (ผู้ใช้ 2026-10-28) • ขวาล่าง = ไพ่สกิลหลัก 4 ใบเรียงแถว + ไอคอนเล็ก (ตีปกติ/โล่/พุ่ง/ไม้กวาด) ขวาสุด (ผู้ใช้ 2026-10-28) • อัลติกลางล่าง • สีตามธาตุ
// สร้างโครงครั้งเดียวต่อธาตุ แล้วอัปเดตเฉพาะค่าที่เปลี่ยน (js/38 drawBottom → hud4Draw) • ไม่ถูกวาดในเฟรมไหน = ซ่อน (hud4Frame จาก render loop)
// สีของ HUD canvas เดิม (แผ่นป้าย/kill feed/แผนที่ย่อ = HG/HG2 ใน js/38) ก็เปลี่ยนตามธาตุด้วย hud4Col
const H4E={
  pyro:{c0:'#5a1206',c1:'#ff6a2a',c2:'#ffc27a',cb:'#4a1a10',pt:'ember',n:'PYRO'},
  frost:{c0:'#0a2a5a',c1:'#8fe0ff',c2:'#e6f8ff',cb:'#13305a',pt:'snow',n:'FROST'},
  storm:{c0:'#4a3a06',c1:'#ffe27a',c2:'#fff6c8',cb:'#3a3010',pt:'spark',n:'STORM'},
  earth:{c0:'#3a2410',c1:'#c9a36a',c2:'#f0dcb4',cb:'#3a2a18',pt:'rock',n:'EARTH'},
  wind:{c0:'#0f3a22',c1:'#8dff65',c2:'#efffe8',cb:'#123a26',pt:'snow',n:'WIND'},
  water:{c0:'#062a4a',c1:'#4fc3ff',c2:'#e3f7ff',cb:'#0c2c48',pt:'snow',n:'WATER'},
  light:{c0:'#f0b400',c1:'#ffe14d',c2:'#ffffff',cb:'#ffffff',cbot:'#fff0a0',ic:'#0b0b10',tx:'#1d1604',txs:'0 0 3px #fff',pt:'spark',n:'LIGHT'},   // white/yellow very bright cards, black icons + dark text (user 2026-11-20)
  darkness:{c0:'#010208',c1:'#2c46c8',c2:'#a9baff',cb:'#0f1a52',cbot:'#000000',ic:'#5c78ff',tx:'#d4dcff',txs:'0 1px 3px #000',pt:'ember',n:'DARKNESS'},   // black -> dark blue cards, blue icons
  stormgod:{c0:'#05304a',c1:'#3fe2ff',c2:'#e0fbff',cb:'#0a2c44',pt:'spark',n:'STORM'}};   // ร่างเทพสายฟ้า: ไพ่/HUD เป็นฟ้า (ผู้ใช้ 2026-11-10)
const H4={pick:null,ordFor:'',el:null,on:false,drawn:false,pid:'',lay:'',cache:{},rdy:{},cdp:{},seg:[],segN:0,trail:1,hold:0,uFull:false};
const h4God=me=>!!(me&&me.sm&&((me.sm[3]|0)&4));
function h4Pal(me){const k=getKit(me.id),P=PATHS[k.path]||PATHS[0];return [P,(P.id==='storm'&&h4God(me)?H4E.stormgod:H4E[P.id])||H4E.frost];}
// สีของ HUD canvas (js/38) ตามธาตุของเรา — เรียกทุกเฟรมจาก drawHUD
function hud4Col(me){if(!me)return;const E=h4Pal(me)[1];HG=E.c1;HG2=E.c2;}
// อนุภาคธาตุ: จุดเกิดสุ่มในวง (ซ้ายล่าง: รอบรูป) • การเคลื่อนเป็น CSS animation ล้วน
function h4Parts(E,n,box){const an={ember:'h4Rise',snow:'h4Fall',spark:'h4Flick',rock:'h4Fall'}[E.pt];let o='';
  for(let i=0;i<n;i++){const [x,y]=box(Math.random(),Math.random());
    o+=`<i style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--an:${an};--du:${(E.pt==='spark'?1.6:3+Math.random()*3).toFixed(2)}s;--de:${(-Math.random()*6).toFixed(2)}s;--dx:${(Math.random()*40-20).toFixed(0)}px"></i>`;}
  return `<div class="h4P ${E.pt}">${o}</div>`;}
// ชิ้นออร่าอัลติตามธาตุ: ไฟ = เปลวลุกขึ้นรอบวง • น้ำแข็ง = หมอก + ผลึกน้ำแข็งรอบวง • สายฟ้า = สายฟ้าแลบเลียบขอบวง • ดิน = หินลอยวนรอบวง + ฝุ่น
function h4AuBits(pt){let o='';const at=(deg,r)=>{const t=deg*Math.PI/180;return `left:${(58+Math.cos(t)*r).toFixed(1)}px;top:${(58+Math.sin(t)*r).toFixed(1)}px`;};
  if(pt==='ember')for(let i=0;i<11;i++){const d=150+i*24,up=Math.sin(d*Math.PI/180)<-0.5;   // ครึ่งบน + ข้าง (ล่างติดขอบจอ) • บนวง = เปลวสูงกว่า
    o+=`<i class="fm" style="${at(d,50)};--s:${((up?1.1:0.8)+(i%3)*0.1).toFixed(2)};--du:${(2.4+(i*37%5)*0.2).toFixed(2)}s;--de:${(-(i*0.41)).toFixed(2)}s"></i>`;}
  if(pt==='snow'){for(let i=0;i<5;i++)o+=`<i class="ms" style="--a:${i*72}deg;--du:${9+i*1.7}s;--de:${-i*2.1}s"></i>`;
    for(let i=0;i<12;i++){const d=i*30+(i%2?11:0);o+=`<i class="cr" style="${at(d,70)};--a:${d+90}deg;--s:${i%3===0?1.25:i%2?0.7:0.95};--de:${(-(i*0.37)).toFixed(2)}s"></i>`;}}
  if(pt==='spark'){   // ประกายไฟฟ้า: แต่ละเส้นมี 2 ร่าง (a/b) สลับกันติด-ดับ = แลบไปมา
    const bolt=(a0,a1,seed)=>{let d='',n=7;for(let j=0;j<=n;j++){const t=(a0+(a1-a0)*j/n)*Math.PI/180,r=63+((Math.sin(seed*13.7+j*7.3)*43758.5)%1+1)%1*20-(j===0||j===n?5:0);d+=(j?'L':'M')+(88+Math.cos(t)*r).toFixed(1)+' '+(88+Math.sin(t)*r).toFixed(1);}return d;};
    let g='';for(let i=0;i<6;i++){const a=i*60+(i%2?17:0),w=34+(i%3)*10;
      g+=`<g class="bo" style="--de:${(-(i*0.29)).toFixed(2)}s;--du:${(0.9+(i%3)*0.35).toFixed(2)}s"><path class="a" d="${bolt(a,a+w,i+1)}"/><path class="b" d="${bolt(a+4,a+w+4,i+7)}"/></g>`;}
    o+=`<svg class="h4Bolt" viewBox="0 0 176 176">${g}</svg>`;}
  if(pt==='rock'){   // หินลอย: วงหมุนช้า ๆ (.orb) — แต่ละก้อนลอยขึ้นลง + หมุนตัวเอง
    let r='';for(let i=0;i<9;i++){const d=i*40+(i%2?13:0),t=d*Math.PI/180,R=70+(i%3)*5,sz=(i%3===0?17:i%2?10:13);
      r+=`<i class="rk" style="left:${(Math.cos(t)*R).toFixed(1)}px;top:${(Math.sin(t)*R).toFixed(1)}px;--sz:${sz}px;--k:${i%4};--de:${(-(i*0.53)).toFixed(2)}s"></i>`;}
    o+=`<i class="dust"></i><div class="orb">${r}</div>`;}
  return o;}
const h4Key=k=>({'คลิกซ้าย':'LMB','คลิกขวา':'RMB','กดค้าง':'HOLD'})[k]||k;
const h4Ico=(ic,sz)=>ic&&typeof ic==='object'?icoHTML(ic.id,'var(--ic,#fff)',sz):`<span style="font-size:${Math.round(sz*0.8)}px">${ic||''}</span>`;
function h4Build(me,v){
  const [P,E]=h4Pal(me),MYS=mySlots(me),k=getKit(me.id),U=SPELL_LIST[k.ult];
  let root=document.getElementById('h4');
  if(!root){root=document.createElement('div');root.id='h4';root.hidden=true;const cvEl=document.getElementById('cv');cvEl.parentNode.insertBefore(root,cvEl.nextSibling);}
  root.dataset.el=P.id;   // per-class CSS hooks (Light radiance cards)
  root.style.cssText=`--c0:${E.c0};--c1:${E.c1};--c2:${E.c2};--cb:${E.cb};--cbot:${E.cbot||'#0a0c18'};--ic:${E.ic||'#fff'};--tx:${E.tx||E.c2};--txs:${E.txs||'0 1px 3px #000'}`;
  const cards=MYS.filter(s=>s[3]>=1&&s[3]<=4),gems=MYS.filter(s=>(s[3]<=0&&s[3]!==-2)||s[3]===5);
  // ไพ่ 4 ใบ: ตำแหน่ง = SKORD (สลับได้) • .fc = หน้าไพ่ (เล่นท่าดึงขึ้น/สลาย/ไพ่ใหม่แทรก) • .hg = นาฬิกาทรายตอนคูลดาวน์
  let R=`<div class="h4Sh"></div>`+h4Parts(E,6,(a,b)=>[20+a*480,40+b*200]);
  // สายฟ้า: ใช้กี่ stack = สายฟ้าเล็กเรียงที่มุมไพ่ (ไม่ใช้ตัวหนังสือ — ผู้ใช้ 2026-11-15) • stack ไม่พอ = ไพ่เทา (slotState)
  const pips=s=>{const S=s[1]&&s[1].id&&SPELLS[s[1].id],n=P.id==='storm'&&S&&S.v&&S.v.cost|0;return n>0?`<span class="h4Pip">${'<i></i>'.repeat(n)}</span>`:'';};
  cards.forEach(s=>{R+=`<div class="h4Cd" data-ci="${s[3]}"><div class="fc"><i class="art"></i>${h4Ico(s[1],62)}<b class="nm">${esc(s[2]||'')}</b><span class="k"></span>${pips(s)}${h4Glass(s[3])}</div></div>`;});
  R+=`<div class="h4Ic">`+gems.map(s=>`<div class="h4Gm" data-ci="${s[3]}">${h4Ico(s[1],26)}<i class="sh"></i><b class="n"></b><span class="k">${esc(h4Key(s[0]))}</span></div>`).join('')+`</div><div class="h4Tip">ลากไพ่เพื่อสลับตำแหน่ง • ระหว่างเล่น: กด Alt ค้าง + ปุ่มสกิล 2 ปุ่ม</div>`;
  // ไพ่อัลติใบใหญ่ด้านหลังไพ่ 4 ใบ (ผู้ใช้ 2026-10-28): เศษไพ่ขาด 7 ชิ้น ประกอบเข้าทีละชิ้นตามเกจ (h4UltCard) • เต็ม = ไพ่สมบูรณ์ + ออร่าธาตุ
  const au=`<div class="h4Au ${E.pt}"><i class="fl"></i><i class="fl b"></i>${h4AuBits(E.pt)}${h4Parts(E,18,(a,b)=>{const t=a*Math.PI*2,r=50+b*16;return [58+Math.cos(t)*r,58+Math.sin(t)*r];})}</div>`;
  const uFace=`<i class="art"></i>${U?icoHTML(U.id,'#fff',72):''}<b class="nm">${esc(U?U.n:'')}</b>`;
  // ไพ่อัลติย้ายไปกลางล่าง (ผู้ใช้ 2026-11-01) — h4UltX: เติมธาตุจากล่างขึ้นตาม % • เต็ม = พลิกเห็นโลโก้ + เอฟเฟกต์ธาตุ
  let L=`<div class="h4Sh"></div>`+h4Parts(E,4,(a,b)=>[20+a*260,-30-b*180]);
  // ซ้ายล่าง: กรอบแผนที่ย่อ | รายชื่อทีม (.h4Sq) • ชื่อเรา • โล่ (.h4Sub) • เลือด (.h4Seg + ตัวเลข)
  L+=`<div class="h4Me"><div class="h4Map">${h4PfAvatar(me,E)}<i class="c a"></i><i class="c b"></i><i class="c d"></i><i class="c e"></i></div>
    <div class="h4Hp"><div class="h4Sq"></div><div class="h4Chips"></div><div class="h4Nm">${esc(me.n||'')}<small>${E.n}</small><em>LV ${typeof progLv==='function'?progLv().L:1}</em></div>
    <div class="h4Sub"><i><b></b></i><small></small></div><div class="h4HpR" style="position:relative"><div class="h4RgSp">${[8,46,90,132,176,220].map((x,i)=>`<i style="left:${x}px;animation-delay:${(i*0.27%1.6).toFixed(2)}s">+</i>`).join('')}</div><div class="h4Seg"></div><div class="h4Num"><span class="hp">0</span><small class="mh">/ 0</small><em class="xh"></em></div></div></div></div>`;
  root.innerHTML=`<div class="h4L">${L}</div><div class="h4R">${R}</div>${k.arc||NO_ULT?'':h4UltX(P.id,U,au)}`;   // arcade loadout (Castle Strike): no personal ult card
  H4.el=root;H4.cache={};H4.rdy={};H4.segN=0;H4.uFull=false;
  H4.q={hp:root.querySelector('.hp'),mh:root.querySelector('.mh'),xh:root.querySelector('.xh'),seg:root.querySelector('.h4Seg'),sub:root.querySelector('.h4Sub'),subB:root.querySelector('.h4Sub b'),subT:root.querySelector('.h4Sub small'),
    chips:root.querySelector('.h4Chips'),sq:root.querySelector('.h4Sq'),map:root.querySelector('.h4Map'),pf:root.querySelector('.h4Pf'),uc:root.querySelector('.h4UX'),uFill:root.querySelector('.h4UX .fill'),up:root.querySelector('.h4UX .pct'),ubar:root.querySelector('.h4UX .gb b'),uFace,
    slots:[...root.querySelectorAll('.h4Cd,.h4Gm')].map(el=>({el,ci:+el.dataset.ci,sh:el.querySelector('.sh'),n:el.querySelector('.n'),fc:el.querySelector('.fc'),k:el.querySelector('.k'),gem:el.classList.contains('h4Gm')}))};
  h4CardWire(root);h4Place();
}
// ค่าเปลี่ยนเท่านั้นถึงเขียน DOM
function h4Set(key,v,fn){if(H4.cache[key]===v)return;H4.cache[key]=v;fn(v);}
function hud4Draw(me,v){
  const k=getKit(me.id),lay=me.id+'|'+k.path+'|'+k.ids.join(',')+'|'+k.ult+'|'+(me.ea?1:0)+'|'+(me.fr?me.fr[0]:'')+'|'+(me.ea&&me.ea[0]>0?1:0)+'|'+(me.ea&&me.ea[8]?1:0)+'|'+(NOBROOM.has(v&&v.mode)&&!devBroomOk()?1:0)+(h4God(me)?'|g':'');
  h4OrdLoad(k);
  if(hudMin()){if(H4.el&&!H4.el.hidden)H4.el.hidden=true;natPlantHud(me,v);hudMinDraw(me,v,lay);h4Ammo(me);return;}   // Minimal HUD (js/66-hudmin)
  if(!H4.el||H4.lay!==lay){H4.lay=lay;h4Build(me,v);}
  natPlantHud(me,v);
  H4.drawn=true;if(H4.el.hidden)H4.el.hidden=false;
  const Q=H4.q,t=performance.now();
  h4Set('hs',Math.max(0.62,Math.min(1.15,SH/900,SW/1400)).toFixed(3),s=>H4.el.style.setProperty('--hs',s));hlApplyDom();   // HUD Editor layout (js/66-hudlay)
  // เลือด: ช่องละ 25 (เลือดสูงสุดเกิน 300 → ช่องละ 50) + เลือดเสริม (xh) ต่อท้ายเป็นช่องฟ้า
  const per=me.mh>300?50:25,nh=Math.ceil(me.mh/per),xh=me.xh|0,nx=Math.ceil(xh/per),N=nh+nx;
  if(H4.segN!==N){H4.segN=N;Q.seg.innerHTML=Array.from({length:N},(_,i)=>`<b class="${i>=nh?'x':''}" style="height:${Math.max(14,26-i*(12/Math.max(1,N-1)))}px"><u></u><i></i></b>`).join('');H4.seg=[...Q.seg.children].map(b=>[b.firstChild,b.lastChild]);}
  const hr=clamp(me.hp/me.mh,0,1);
  if(hr>=H4.trail){H4.trail=hr;H4.hold=0.45;}else if((H4.hold-=HUDF.dt)<=0)H4.trail=Math.max(hr,H4.trail-HUDF.dt*0.6);
  const hpv=me.hp,tr=H4.trail*me.mh;
  for(let i=0;i<nh;i++){const lo=i*per,f=clamp((hpv-lo)/per,0,1),ft=clamp((tr-lo)/per,0,1);h4Set('s'+i,f.toFixed(3),x=>H4.seg[i][1].style.width=x*100+'%');h4Set('t'+i,ft.toFixed(3),x=>H4.seg[i][0].style.width=x*100+'%');}
  for(let i=0;i<nx;i++){const f=clamp((xh-i*per)/per,0,1);h4Set('s'+(nh+i),f.toFixed(3),x=>H4.seg[nh+i][1].style.width=x*100+'%');}
  h4Set('hp',hpv,x=>Q.hp.textContent=x);h4Set('mh',me.mh,x=>Q.mh.textContent='/ '+x);h4Set('xh',xh,x=>Q.xh.textContent=x>0?'+'+x:'');
  h4Set('low',hr<0.35&&me.al,x=>H4.el.classList.toggle('low',x));
  h4Ammo(me);
  h4Set('rg',!!(me.rg&&me.al),x=>{H4.el.classList.toggle('regen',x);const f=document.getElementById('rgFx')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'rgFx'}));f.classList.toggle('on',x);});
  {const [sf,stx,sbk,shide]=h4Shield(me,k);
  h4Set('sb',sf.toFixed(3),x=>Q.subB.style.width=x*100+'%');
  h4Set('st',stx,x=>Q.subT.textContent=x);
  h4Set('sk',sbk,x=>Q.sub.classList.toggle('brk',x));
  h4Set('sh',shide,x=>Q.sub.style.display=x?'none':'');}
  {let s='';for(const [bit,ic] of STATUS_ICO)if((me.fm|0)&bit)s+=`<span>${ic}</span>`;h4Set('ch',s,x=>Q.chips.innerHTML=x);}
  h4Set('ed',!locked&&screen==='game',x=>{H4.el.classList.toggle('edit',x);if(!x)h4Pick(null);});   // เมาส์ว่าง (Esc/เมนู) = ลากสลับไพ่ได้
  // ช่องสกิล (ไพ่ + ไอคอนเล็ก)
  for(const S of Q.slots){const st=slotState(me,v,S.ci),ok=st.ready&&!st.dim,key='c'+S.ci;
    const cls=(st.ready?'':' cd')+(st.hl?' on':'')+(st.dim?' dim':'')+(st.bar>0?' win':'');
    h4Set(key+'c',cls,x=>{S.el.classList.toggle('cd',!st.ready);S.el.classList.toggle('on',!!st.hl);S.el.classList.toggle('dim',!!st.dim);S.el.classList.toggle('win',st.bar>0);});
    const r=st.bar>0?st.bar:clamp(st.ratio||0,0,1);
    h4Set(key+'r',r.toFixed(3),x=>S.el.style.setProperty('--r',x));
    h4Set(key+'t',st.txt||'',x=>S.n.textContent=x);
    if(!S.gem){   // ไพ่: ใช้แล้ว = ดึงขึ้น + สลาย + ไพ่ใหม่แทรกขึ้นมา • คูลดาวน์จบ = นาฬิกาทรายสลาย
      if(!ok&&H4.rdy[S.ci]===true&&!st.dim&&me.cd[S.ci]>0)h4CardUse(S);
      if(ok&&H4.rdy[S.ci]===false)h4GlassOut(S);}
    else if(ok&&H4.rdy[S.ci]===false&&(S.ci>=1||S.ci===-4)){h4Re(S.el,'pop');}
    {const c=me.cd[S.ci]||0,pc=H4.cdp[S.ci];if(!S.gem&&pc!==undefined&&pc-c>0.3&&c>0){h4Re(S.el,'cut');}H4.cdp[S.ci]=c;}   // คูลดาวน์ถูกลด (เช่นขนนกลมโดน = Featherwing −0.5 วิ) = ไพ่วาบขาวนิดเดียว
    H4.rdy[S.ci]=ok;}
  // อัลติ
  const u=Math.min(100,me.u|0),full=u>=100;
  if(Q.uc){   // no ult card with an arcade loadout
  h4Set('u',u,x=>{Q.uc.style.setProperty('--p',(x/100).toFixed(3));Q.up.textContent=x+'%';Q.ubar.style.width=x+'%';});
  h4Set('ud',!!slotState(me,v,-2).dim,x=>Q.uc.classList.toggle('dim',x));
  if(full!==H4.uFull){if(H4.uFull&&!full)h4UltUse();H4.uFull=full;Q.uc.classList.toggle('full',full);if(full){h4Re(Q.uc,'burst');}}
  }
  // รายชื่อทีม: โหมดทีม = คนทีมเดียวกัน • ดันเจียน = ทุกคน • อื่น ๆ = ว่าง (ระบบ Squad ยังไม่มี — แสดงเส้นว่าง)
  {const tm=teamOn(v)||v.mode==='tdm'||v.mode==='cap'||v.mode==='quid',L=(v.P||[]).filter(p=>p.id!==me.id&&(v.mode==='coop'||tm&&p.tm===me.tm)).slice(0,5);
    h4Set('sqL',L.map(p=>p.id+':'+(p.n||'')).join('|'),()=>{Q.sq.innerHTML=Array.from({length:5},(_,i)=>{const p=L[i];
      return p?`<div class="r" data-id="${esc(p.id)}"><b>${esc(p.n||'')}</b><i><u></u></i></div>`:`<div class="r e"><i></i></div>`;}).join('');});
    for(const p of L){const r=Q.sq.querySelector(`[data-id="${CSS.escape(p.id)}"]`);if(!r)continue;h4Set('sq'+p.id,p.al?clamp(p.hp/p.mh,0,1).toFixed(2):'x',x=>{r.classList.toggle('dead',x==='x');r.querySelector('u').style.width=(x==='x'?0:x*100)+'%';});}}
  // FFA / TDM: แผนที่ย่อ → รูปตัวละครเรา (ผู้ใช้ 2026-11-01)
  const pf=h4PfMode(v);h4Set('pf',pf,x=>Q.map.classList.toggle('pf',x));if(pf)h4Portrait(me,Q.pf);
  h4Set('mini',!!SET.mini||pf,x=>Q.map.classList.toggle('off',!x));
}
// Earth rock ammo: 8 tiny pips under the crosshair, refilling one shows partial (shared by Full + Minimal HUD)
// Arcade Rapid Bolt heat bar under the crosshair (me.wh = heat 0..100, +1000 = overheated lock)
function h4Heat(me){const on=me.wh!==undefined&&me.al;let A=document.getElementById('h4Heat');
  if(on&&!A){A=document.body.appendChild(Object.assign(document.createElement('div'),{id:'h4Heat'}));A.innerHTML='<b></b>';}
  if(A){A.style.display=on?'':'none';if(on&&A._v!==me.wh){A._v=me.wh;const lk=me.wh>=1000,h=lk?100:me.wh;A.classList.toggle('lk',lk);A.firstChild.style.width=h+'%';A.classList.toggle('hot',h>70);}}}
// Frost Sword Guard gauge (user 2026-12-10: minimal white/grey, a gently curved bar RIGHT of the crosshair, no outline): fills from the bottom,
//  only hits lower it • cut in FROST_GUARD.phases parts by slanted gaps; an ice crystal sits in each gap (+ one under the bottom end):
//  lit = that phase's enhance still to come, grey = used (its part emptied) • part emptied = flash • enhanced ready = soft white glow
//  shared cooldown (FROST_GUARD.cd, fr[5] tenths): unused crystals go grey and fill back to icy as it runs, flash when ready
const H4G={hold:1.2};
function h4Guard(me){const fr=me.fr,frost=!!fr&&me.al&&getKit(me.id).path===1,on=frost&&me.sh;let A=document.getElementById('h4Guard');
  if(!A){if(!frost)return;A=document.body.appendChild(Object.assign(document.createElement('div'),{id:'h4Guard'}));
    A.innerHTML='<svg viewBox="0 0 300 200"><defs><mask id="h4GM" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="200"><rect width="300" height="200" fill="#fff"/><line x1="182.2" y1="121.7" x2="195.4" y2="113.6" stroke="#000" stroke-width="15"/><line x1="183.4" y1="87.5" x2="194.1" y2="76.3" stroke="#000" stroke-width="15"/></mask></defs><g mask="url(#h4GM)"><path class="bg" d="M179.8 152.4 A140 140 0 0 0 179.8 47.6" pathLength="100"/><path class="fl" d="M179.8 152.4 A140 140 0 0 0 179.8 47.6" pathLength="100"/></g><path class="cr" data-k="2" d="M0 -5.5 L2.6 0 L0 5.5 L-2.6 0Z" transform="translate(188.9 117.9) rotate(-54.7)"/><path class="cr" data-k="3" d="M0 -5.5 L2.6 0 L0 5.5 L-2.6 0Z" transform="translate(188.9 82.1) rotate(-69.3)"/><path class="cr" data-k="1" d="M0 -5.5 L2.6 0 L0 5.5 L-2.6 0Z" transform="translate(176.7 159.6) rotate(-36.8)"/></svg>';A._t=0;A._se=-1;A._seg=FROST_GUARD.phases;A._fl=A.querySelector('.fl');A._cr=[...A.querySelectorAll('.cr')];}
  const now=performance.now();if(on)A._t=now;const show=frost&&(on||now-A._t<H4G.hold*1000);A.classList.toggle('on',show);if(!frost)return;
  const se=Math.max(0,Math.min(100,me.se||0)),per=100/FROST_GUARD.phases;A.classList.toggle('enh',!!(fr[3]&64));
  if(A._se!==se){A._se=se;A._fl.style.strokeDasharray=se.toFixed(1)+' 100';A._cr.forEach(m=>m.classList.toggle('off',se<=(+m.dataset.k-1)*per+0.5));const seg=Math.ceil(se/per-1e-3);
    if(seg<A._seg)h4Re(A,'brk');A._seg=seg;}
  const cd=fr[5]|0;if(A._cd!==cd){if(cd===0&&A._cd>0)h4Re(A,'rdy');A._cd=cd;const f=cd>0?1-cd/(FROST_GUARD.cd*10):1;A.classList.toggle('cd',cd>0);
    A._cr.forEach(m=>m.style.fill=cd>0?'rgb('+[110+118*f,116+132*f,122+133*f].map(Math.round)+')':'');}}
function h4Ammo(me){h4Heat(me);h4Guard(me);const ek=me.ek,on=ek!==undefined&&me.al;let A=document.getElementById('h4Ammo');
  if(on&&!A){A=document.body.appendChild(Object.assign(document.createElement('div'),{id:'h4Ammo'}));A.innerHTML='<i></i>'.repeat(EROCK.max);}
  if(A){A.style.display=on?'':'none';if(on&&A._ek!==ek){A._ek=ek;const k=A.children;for(let i=0;i<k.length;i++){const f=clamp(ek-i,0,1);k[i].style.opacity=f>=1?'0.95':(0.15+0.35*f).toFixed(2);k[i].style.transform=f>=1?'':'scale('+(0.6+0.4*f).toFixed(2)+')';}}}}
// Secondary bar: shield HP, Darkness guard time, or Stand HP → [fill 0..1, text, Stand broken, hidden]
function h4Shield(me,k){const stand=me.ea,standBroken=!!(stand&&stand[0]>0),darkness=k.path===DARKP;
  const fill=darkness?(me.dk?.[4]??DARK_V.shieldTime)/DARK_V.shieldTime:
    stand?(standBroken?1-eSmooth('stb',stand[0])/Math.max(1,ERV.standOff):stand[7]/300):me.se/100;
  const text=stand?(standBroken?'Stand แตก':(stand[7]|0)+' / 300'):k.path===1?'การ์ดดาบ '+Math.round((me.se||0)*FROST_GUARD.hp/100):'โล่';
  return [clamp(fill,0,1),text,standBroken,!!(SHIELD_OFF&&!stand&&k.path!==1&&k.path!==LIGHTP)];}
// ---------- ไพ่สกิล: นาฬิกาทราย / ท่าใช้ / สลับตำแหน่ง ----------
// นาฬิกาทราย: ทรายบน = เวลาคูลดาวน์ที่เหลือ (--r ของไพ่) ไหลลงล่าง • ตัวเลขวินาทีใต้แก้ว
function h4Glass(ci){const t='h4t'+ci,b='h4b'+ci;
  return `<div class="hg"><svg viewBox="0 0 40 60"><defs><clipPath id="${t}"><path d="M8 7H32Q31 20 21 29H19Q9 20 8 7Z"/></clipPath><clipPath id="${b}"><path d="M19 31H21Q31 40 32 53H8Q9 40 19 31Z"/></clipPath></defs>
    <path class="gl" d="M8 7H32Q31 20 21 29V31Q31 40 32 53H8Q9 40 19 31V29Q9 20 8 7Z"/>
    <g clip-path="url(#${t})"><rect class="st" x="6" y="7" width="28" height="22"/></g><g clip-path="url(#${b})"><rect class="sb" x="6" y="31" width="28" height="22"/></g>
    <line class="fl" x1="20" y1="28" x2="20" y2="52"/><rect class="cap" x="5" y="3" width="30" height="4" rx="1.5"/><rect class="cap" x="5" y="53" width="30" height="4" rx="1.5"/></svg><b class="n"></b></div>`;}
// ประกายที่ปลิวออกตอนไพ่/นาฬิกาสลาย
const h4Bits=n=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2+Math.random()*0.5,d=40+Math.random()*50;
  return `<i style="--dx:${(Math.cos(a)*d).toFixed(0)}px;--dy:${(Math.sin(a)*d-30).toFixed(0)}px;--de:${(Math.random()*0.15).toFixed(2)}s"></i>`;}).join('');
// restart a CSS animation class without forcing a whole-page layout (void el.offsetWidth cost 5–30 ms on every skill cast, worst on
// Storm): drop the class now, add it back on the next animation frame (the browser has re-styled in between) — starts 1 frame later
function h4Re(el,cls){if(!el.classList.contains(cls)){el.classList.add(cls);return;}el.classList.remove(cls);requestAnimationFrame(()=>el.classList.add(cls));}
function h4Fx(host,cls,html,ms){const g=document.createElement('div');g.className=cls;g.innerHTML=html;host.appendChild(g);setTimeout(()=>g.remove(),ms);return g;}
// ใช้สกิล: สำเนาหน้าไพ่ลอยขึ้นแล้วสลาย (ประกายปลิว) • ไพ่จริงเล่นท่าแทรกขึ้นจากใต้จอ (มีนาฬิกาทรายทับอยู่แล้ว)
function h4CardUse(S){
  const g=h4Fx(S.el,'h4Gh',`<div class="bits">${h4Bits(6)}</div>`,1000),f=S.fc.cloneNode(true);f.className='fc gf';f.removeAttribute('style');f.querySelector('.hg')?.remove();g.prepend(f);   // clone (no HTML re-parse of the card face)
  h4Re(S.fc,'draw');}
// คูลดาวน์จบ: นาฬิกาทรายสำเนาขยาย + จาง + ประกาย • ไพ่สว่างวาบ
function h4GlassOut(S){const hg=S.fc.querySelector('.hg');if(!hg)return;
  const g=h4Fx(S.el,'h4HgOut',hg.outerHTML+`<div class="bits">${h4Bits(5)}</div>`,900),n=g.querySelector('.n');if(n)n.textContent='';
  S.fc.classList.remove('draw');h4Re(S.el,'pop');}
// วางไพ่ตามลำดับ SKORD (เลื่อนด้วย CSS transition) + ป้ายปุ่มตามตำแหน่ง
function h4Place(){if(!H4.q)return;for(const S of H4.q.slots){if(S.gem)continue;const p=SKORD.indexOf(S.ci);if(p<0)continue;
  S.el.style.left=(16+p*112)+'px';S.el.style.rotate=((p-1.5)*2.4).toFixed(1)+'deg';S.el.style.translate=`0 ${(Math.abs(p-1.5)*7).toFixed(0)}px`;
  S.k.textContent=h4Key(slotKey('QERF'[p]));}}
const h4OrdKey=k=>k.path+'|'+k.ids.join(',');
function h4OrdLoad(k){const id=h4OrdKey(k);if(H4.ordFor===id)return;H4.ordFor=id;let o=null;
  try{o=(JSON.parse(localStorage.getItem('wd_skord')||'{}'))[id];}catch(e){}
  SKORD=o&&o.length===4&&[1,2,3,4].every(i=>o.includes(i))?o.slice():[1,2,3,4];rebuildKeys();h4Place();}
function h4Swap(a,b){if(a===b)return;[SKORD[a],SKORD[b]]=[SKORD[b],SKORD[a]];rebuildKeys();h4Place();
  INPUT.hq=INPUT.he=INPUT.hr=INPUT.hf=0;
  try{const m=JSON.parse(localStorage.getItem('wd_skord')||'{}');m[H4.ordFor]=SKORD.slice();localStorage.setItem('wd_skord',JSON.stringify(m));}catch(e){}}
function h4Pick(p){H4.pick=p;if(!H4.q)return;for(const S of H4.q.slots)if(!S.gem)S.el.classList.toggle('sel',p!=null&&SKORD.indexOf(S.ci)===p);}
// Alt + ปุ่มสกิล: ปุ่มแรก = เลือกไพ่ • ปุ่มที่สอง = สลับ • ปล่อย Alt = ยกเลิก (e=null)
function h4AltKey(e){if(!e){h4Pick(null);return false;}
  const p=[KEYS.q,KEYS.e,KEYS.r,KEYS.f].indexOf(e.code);if(p<0)return false;e.preventDefault();
  if(H4.pick==null||H4.pick===p)h4Pick(p);else{h4Swap(H4.pick,p);h4Pick(null);}return true;}
// เมาส์ว่าง: ลากไพ่ไปวางทับอีกใบ = สลับ • หรือคลิกใบหนึ่งแล้วคลิกอีกใบ
function h4CardWire(root){let drag=null;
  const posAt=(x,y)=>{for(const S of H4.q.slots){if(S.gem||S===drag?.S)continue;const r=S.el.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return SKORD.indexOf(S.ci);}return -1;};
  for(const el of root.querySelectorAll('.h4Cd'))el.addEventListener('pointerdown',ev=>{if(!root.classList.contains('edit'))return;ev.preventDefault();
    drag={S:H4.q.slots.find(q=>q.el===el),x:ev.clientX,y:ev.clientY,moved:false};el.setPointerCapture(ev.pointerId);});
  root.addEventListener('pointermove',ev=>{if(!drag)return;const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)>6){drag.moved=true;drag.S.el.classList.add('drag');}
    if(drag.moved){const s=(parseFloat(getComputedStyle(root).getPropertyValue('--hs'))||1)*hlGet('right').s;drag.S.fc.style.transform=`translate(${(dx/s).toFixed(0)}px,${(dy/s).toFixed(0)}px) scale(1.06)`;}});
  const up=ev=>{if(!drag)return;const S=drag.S,moved=drag.moved,me=SKORD.indexOf(S.ci),to=posAt(ev.clientX,ev.clientY);drag=null;S.el.classList.remove('drag');S.fc.style.transform='';
    if(moved){if(to>=0)h4Swap(me,to);h4Pick(null);}
    else if(H4.pick!=null&&H4.pick!==me){h4Swap(H4.pick,me);h4Pick(null);}else h4Pick(H4.pick===me?null:me);};
  root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);}
// ---------- ไพ่อัลติ ----------
// เศษไพ่ (เปอร์เซ็นต์ของไพ่) เรียงตามลำดับที่ประกอบเข้า: ล่าง → บน • ชิ้นที่ยังไม่ได้ = เงาจาง • ช่องว่างระหว่างเศษ (--g) หดลงจนชิดเมื่อเกจเต็ม
const H4SH=[[[0,80],[42,72],[58,70],[100,78],[100,100],[0,100]],[[0,55],[50,48],[42,72],[0,80]],[[50,48],[100,52],[100,78],[58,70],[42,72]],
  [[0,30],[38,22],[62,26],[50,48],[0,55]],[[62,26],[100,18],[100,52],[50,48]],[[0,0],[45,0],[38,22],[0,30]],[[45,0],[100,0],[100,18],[62,26],[38,22]]];
function h4UltCard(face,au){
  const sd=H4SH.map((P,i)=>{const cx=P.reduce((a,p)=>a+p[0],0)/P.length-50,cy=P.reduce((a,p)=>a+p[1],0)/P.length-50,l=Math.hypot(cx,cy)||1;
    return `<div class="sd" data-th="${Math.round((i+1)*100/8)}" style="--dx:${(cx/l*12).toFixed(1)}px;--dy:${(cy/l*12).toFixed(1)}px;--rt:${((i%2?1:-1)*(4+i)).toFixed(0)}deg"><div class="si" style="clip-path:polygon(${P.map(p=>p[0]+'% '+p[1]+'%').join(',')})">${face}</div></div>`;}).join('');
  return `<div class="h4UC" data-ci="-2">${au}<i class="stk"></i><i class="stk b"></i><div class="fc">${sd}<i class="edge"></i></div><span class="k">${esc(h4Key(slotKey('X')))}</span><b class="up">0%</b></div>`;}
// กดอัลติ: ไพ่สมบูรณ์ถูกดึงออกจากกอง ลอยขึ้น แล้วไหม้สลาย (เหมือนไพ่สกิล) • กองเหลือแต่เงาเศษไพ่ เริ่มสะสมใหม่
function h4UltUse(){const Q=H4.q;h4Fx(Q.uc,'h4UXuse',`<div class="bits">${h4Bits(26)}</div>`,1100);h4Re(Q.uc,'used');}
// เรียกท้ายทุกเฟรมจาก render loop: เฟรมนี้ไม่ได้วาด HUD (ชนะ/แพ้, โหมด imp, ไม่มีตัวเรา) = ซ่อน
function hud4Frame(){if(H4.el&&!H4.drawn&&!H4.el.hidden){H4.el.hidden=true;if(NPH.el)NPH.el.hidden=true;}H4.drawn=false;hudMinFrame();}
function hud4Hide(){try{if(H4.el)H4.el.hidden=true;if(NPH.el)NPH.el.hidden=true;if(HM.el)HM.el.hidden=true;}catch(e){}}   // setScreen เรียกได้ตั้งแต่ตอนโหลดไฟล์ (H4 ยังไม่พร้อม)
// ---------- ไพ่อัลติกลางจอ (ผู้ใช้ 2026-11-01) ----------
// หน้า (ยังไม่เต็ม): ธาตุเติมจากล่างขึ้นตาม --p (ไฟลุก / น้ำแข็งเกาะ / ไฟฟ้าเหลืองมีสายฟ้า / ดินถม / ลมเขียวหมุน / น้ำคลื่น) •
// ไอคอนอัลติจางดำ + ตัวเลข % ใหญ่ • หลัง (เต็ม): พลิกไพ่ → โลโก้อัลติเรือง + ออร่าธาตุ (h4AuBits เดิม) • แถบเกจใต้ไพ่
function h4UltX(el,U,au){const ic=U?icoHTML(U.id,'#fff',64):'',big=U?icoHTML(U.id,'#fff',86):'';let fx='';
  // round 2 (ผู้ใช้: แบบเติมเดิม 'look so ugly'): พลังงานเหลวเรืองสีธาตุ เนียน ๆ + ผิวบนเป็นเส้นสว่าง + ประกายเล็กลอยขึ้น — ธาตุต่างกันที่สีและลายข้างในเบา ๆ
  for(let i=0;i<9;i++)fx+=`<i class="pt" style="left:${(8+i*37%84)}%;--du:${(2.2+(i*31%7)*.3).toFixed(2)}s;--de:${(-i*.41).toFixed(2)}s;--sz:${2+(i%3)}px"></i>`;
  return `<div class="h4UX e-${el}" data-ci="-2"><div class="flip"><div class="face fr"><div class="fill"><i class="bd"></i>${fx}<i class="top"></i></div>
    <div class="ic">${ic}</div><b class="pct">0%</b><span class="k">${esc(h4Key(slotKey('X')))}</span></div>
    <div class="face bk">${au}<i class="glow"></i><div class="ic">${big}</div><b class="nm">${esc(U?U.n:'')}</b><b class="rd">READY</b><span class="k">${esc(h4Key(slotKey('X')))}</span></div></div>
    <div class="gb"><b></b><i class="tk"></i></div></div>`;}
// ---------- รูปตัวละครเรา (FFA / TDM แทนแผนที่ย่อ) ----------
// ถ่ายฉากจริงจากกล้องหน้าหน้าตัวละคร (local +Z = ทิศหันหน้า) ลง render target ทุก 0.5 วิ แล้ววาดลง canvas ในกรอบ
const H4PF={rt:null,cam:null,img:null,buf:null,t:0,N:176};
const h4PfMode=v=>v.mode==='ffa'||v.mode==='tdm';
// กรอบรูป = กรอบโปรไฟล์จริงที่ผู้เล่นเลือก (js/65 prfAvatar + myFrame, ผู้ใช้ 2026-11-01: 'use actual profile border') — รูปวงกลมข้างใน
function h4PfAvatar(me,E){const cv='<canvas class="h4Pf" width="176" height="176"></canvas>';
  try{return `<span class="h4PfW">${prfAvatar(me.n||'',myFrame(),E.c1,118,cv)}</span>`;}catch(e){return `<span class="h4PfW">${cv}</span>`;}}
function h4Portrait(me,cv,cen){const now=performance.now();if(!cv||now-H4PF.t<(qualCS()?2000:500))return;H4PF.t=now;   // เครื่องอ่อน: วาดฉากซ้ำห่างขึ้น
  const o=PM3.get(me.id);if(!o||!o.g)return;const N=H4PF.N;
  try{
    if(!H4PF.rt){H4PF.rt=new THREE.WebGLRenderTarget(N,N);H4PF.rt.texture.colorSpace=THREE.SRGBColorSpace;H4PF.cam=new THREE.PerspectiveCamera(26,1,0.05,8);H4PF.buf=new Uint8Array(N*N*4);H4PF.img=cv.getContext('2d').createImageData(N,N);}
    const g=o.g,ry=g.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry),P=g.position,c=H4PF.cam;
    if(cen){c.position.set(P.x+fx*1.5-fz*0.12,P.y+1.9,P.z+fz*1.5+fx*0.12);c.lookAt(P.x,P.y+1.68,P.z);}   // minimal HUD: face centred
    else{c.position.set(P.x+fx*1.55-fz*0.35,P.y+1.95,P.z+fz*1.55+fx*0.35);c.lookAt(P.x,P.y+1.75,P.z);}
    const was=gl.getRenderTarget(),mu=scene.matrixWorldAutoUpdate;scene.matrixWorldAutoUpdate=false;   // ตำแหน่งทุกชิ้นอัปเดตแล้วตอนวาดเฟรมนี้ — ไม่ต้องคำนวณทั้งฉากซ้ำ (~0.7 ms)
    try{gl.setRenderTarget(H4PF.rt);gl.render(scene,c);}finally{scene.matrixWorldAutoUpdate=mu;gl.setRenderTarget(was);}
    H4PF.cv=cv;H4PF.pend=true;   // อ่านภาพกลับต้นเฟรมหน้า (h4PfRead) — อ่านทันที = CPU ต้องรอการ์ดจอวาดทั้งเฟรมเสร็จก่อน (กระตุกทุก 0.5 วิ, OPTIMIZE §I)
  }catch(e){}}
// เรียกจาก frame() (js/37) ก่อนเริ่มงานเฟรม: ตอนนั้นการ์ดจอวาดเฟรมก่อนเสร็จแล้ว อ่านกลับได้โดยไม่ต้องรอ
function h4PfRead(){if(!H4PF.pend)return;H4PF.pend=false;const N=H4PF.N;
  try{gl.readRenderTargetPixels(H4PF.rt,0,0,N,N,H4PF.buf);
    const d=H4PF.img.data,b=H4PF.buf;for(let y=0;y<N;y++)d.set(b.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);
    if(H4PF.cv&&H4PF.cv.isConnected)H4PF.cv.getContext('2d').putImageData(H4PF.img,0,0);
  }catch(e){}}
// กรอบแผนที่ย่อ (พิกัดจอ px) — js/38 drawMinimap วาดลงตรงนี้ • ตรงกับ .h4Me/.h4Map ใน css (left 24, bottom 24, กว้าง 176 × --hs)
// follows the 'left' block of the HUD Editor layout (scaled around the screen's bottom-left like .h4L)
function h4MapBox(){const hs=Math.max(0.62,Math.min(1.15,SH/900,SW/1400));if(hudMin())return hmMapBox(hs);const L=hlGet('left'),k=L.s,S=176*hs*k;return {x:24*hs*k+L.x*hs,y:SH-(24*hs+176*hs)*k+L.y*hs,S,hide:!!L.hide};}
