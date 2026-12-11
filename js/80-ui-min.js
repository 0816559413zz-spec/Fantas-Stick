// =====================================================================
//  Minimal UI pieces (overnight run 2026-12-12, user asked for one clean style across the game)
//  • Damage HUD under the crosshair (idea from FTS Frontline js/82 score popups): my hits add up into one
//    big number, last hits listed small below; kills add an ELIMINATED line. Replaces the floating world numbers.
//  • Kill feed (top right) as DOM: killer class mark + name ▸ victim, team colours, my lines framed.
//    Host sends kill lines as '\u0001K|killerId|victimId|killerName|victimName' (js/12 playerDown); other lines are plain text (emoji stripped).
// Style = the minimal HUD (css/hudmin.css): Kanit, white text, thin lines, dark backing, gold accent.
// =====================================================================
const UIM={dmg:null,kf:null,sum:0,sumT:0,lines:[],kfHtml:'',kfKeys:new Map()};
const UIM_EMOJI=/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu,uimNm=s=>String(s||'').replace(UIM_EMOJI,'').trim();
function uimEls(){
  if(UIM.dmg)return;
  const d=document.createElement('div');d.id='dmgHud';document.body.appendChild(d);UIM.dmg=d;
  const k=document.createElement('div');k.id='kfeed';document.body.appendChild(k);UIM.kf=k;
}
// ---------- damage HUD ----------
// js/26 hit event: my hit on someone else → n damage, kl = killing blow, id/e/mn = target
function dmgHud(ev){
  uimEls();const now=performance.now(),n=Math.max(0,Math.round(ev.n||0));if(!n&&!ev.kl)return;
  if(now-UIM.sumT>2600)UIM.sum=0;UIM.sum+=n;UIM.sumT=now;
  const top=UIM.lines[0];
  if(n){if(top&&!top.k&&now-top.t<900){top.n+=n;top.c++;top.t=now;top.pop=now;}else UIM.lines.unshift({t:now,n,c:1,pop:now});}
  if(ev.kl){let nm='';const v=VIEW.cur;if(v&&v.P&&ev.id!==undefined){const q=v.P.find(p=>p.id===ev.id);if(q)nm=uimNm(q.n);}
    UIM.lines.unshift({t:now,k:1,nm,pop:now});UIM.big=now;}
  UIM.lines.length=Math.min(UIM.lines.length,4);
}
function dmgHudDraw(){
  if(!UIM.dmg)return;const now=performance.now();UIM.lines=UIM.lines.filter(q=>now-q.t<2400);
  const on=screen==='game'&&now-UIM.sumT<2600&&(UIM.sum>0||UIM.lines.length);
  if(!on){if(UIM.dmg.innerHTML)UIM.dmg.innerHTML='';return;}
  const fade=Math.max(0,Math.min(1,(2600-(now-UIM.sumT))/400)),pop=Math.max(0,1-(now-(UIM.lines[0]?.pop||0))/140);
  let h=UIM.sum>0?`<b class="sum" style="opacity:${fade};transform:scale(${(1+pop*0.18).toFixed(3)})">${UIM.sum}</b>`:'';
  h+=UIM.lines.map((q,i)=>{const a=Math.max(0,Math.min(1,(2400-(now-q.t))/400));
    return q.k?`<div class="ln kl${i===0&&now-q.t<260?' new':''}" style="opacity:${a}"><em>ELIMINATED</em><span>${esc(q.nm)}</span></div>`
      :`<div class="ln${i===0&&now-q.t<200?' new':''}" style="opacity:${a}"><em>HIT${q.c>1?' ×'+q.c:''}</em><span>${q.n}</span></div>`;}).join('');
  UIM.dmg.innerHTML=h;
}
// ---------- kill feed ----------
function kfLine(f,v,me){
  if(f.charCodeAt(0)===1&&f[1]==='K'){
    const [,ki,vi,kn,vn]=f.split('|'),P=(v&&v.P)||[],K=P.find(p=>p.id===ki),V=P.find(p=>p.id===vi);
    const tc=p=>p?TEAMC[p.tm|0]:'#f2f3f5',gl=id=>{try{return hmGlyph(PATHS[getKit(id).path]?.id||'frost');}catch(e){return '';}};
    const mine=me&&(ki===me.id||vi===me.id),self=!ki||ki===vi;
    return `<div class="kf${mine?' me':''}${me&&vi===me.id?' dead':''}">${self?'':`<span class="gl" style="color:${tc(K)}">${gl(ki)}</span><b style="color:${tc(K)}">${esc(uimNm(kn))}</b>`}<i class="x"></i><span class="gl v" style="color:${tc(V)}">${gl(vi)}</span><b class="v" style="color:${tc(V)}">${esc(uimNm(vn))}</b></div>`;}
  const t=String(f).replace(UIM_EMOJI,'').replace(/\s+/g,' ').trim();if(!t)return '';
  return `<div class="kf msg${me&&me.n&&t.includes(me.n)?' me':''}"><span>${esc(t)}</span></div>`;
}
// js/38 drawHud: replaces the canvas feed. y0 = top in px, fo = opacity from the HUD layout editor
function kfDom(feed,v,me,y0,fo){
  uimEls();const now=performance.now(),K=UIM.kfKeys;
  for(const k of K.keys())if(!feed.includes(k))K.delete(k);
  const html=feed.slice(-6).map(f=>{if(!K.has(f))K.set(f,now);const fresh=now-K.get(f)<260;const l=kfLine(f,v,me);return fresh?l.replace('class="kf','class="kf in'):l;}).join('');
  if(html!==UIM.kfHtml){UIM.kf.innerHTML=html;UIM.kfHtml=html;}
  UIM.kf.style.top=y0+'px';UIM.kf.style.opacity=fo;UIM.kf.hidden=false;
}
// hide both when we leave the game screen; damage HUD redraws here too (cheap: innerHTML only while active)
(function uimLoop(){try{dmgHudDraw();if(UIM.kf&&screen!=='game'&&!UIM.kf.hidden){UIM.kf.hidden=true;UIM.kf.innerHTML='';UIM.kfHtml='';}}catch(e){}requestAnimationFrame(uimLoop);})();
if(typeof WD!=='undefined')Object.assign(WD,{dmgHud,kfDom,UIM});
// ---------- match end → waiting room (user 2026-12-12: no Esc menu at the end, everyone can go back to the room) ----------
// Host: guests vote with {t:'back'} (js/11), host button = go now. Everyone back (all humans voted) or 45 s after the end = auto.
const OB_AUTO=45;
function obInfo(){const hs=humans(),v=G.backV||{},n=hs.filter(p=>p.id!==NET.myId&&v[p.id]).length;return [n,Math.max(0,hs.length-1),Math.max(0,Math.ceil(OB_AUTO-(Date.now()-(G.overAt||Date.now()))/1000))];}
setInterval(()=>{try{
  if(NET.isHost&&G&&G.ph==='over'&&G.overAt){const [n,of,left]=obInfo();if(left<=0||(of>0&&n>=of&&Date.now()-G.overAt>8000))hostToLobby();}
  const el=document.getElementById('obInfo'),v=VIEW.cur;if(el&&v&&v.ob){const [n,of,left]=v.ob;el.textContent=(of?`${n}/${of} คนพร้อมกลับ • `:'')+`กลับห้องรออัตโนมัติใน ${left} วิ`;}
}catch(e){}},500);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#btnBack');if(!b)return;try{NET.hostConn&&NET.hostConn.send({t:'back'});}catch(_){}b.disabled=true;b.textContent='รอคนอื่น…';});
// ---------- Match intro / loading scene (user 2026-12-12 "new map loading scene") ----------
// Shown from the first countdown frame until play starts: map picture (slow zoom), mode + map name, both rosters
// (class mark + name), a tip, countdown. Leaves with an upward wipe when the match starts. Replaces the canvas 3-2-1 (js/38).
const MI={on:false,el:null,key:'',out:0};
const MI_TIPS=['เกาะขอบ แล้วกดกระโดดเพื่อปีนขึ้น','จำตำแหน่งกล่องเลือดไว้ ใช้ตอนเลือดน้อย','สกิลผลักใช้ไล่ศัตรูตกขอบหรือออกจากจุดได้','ตายแล้วดูกล้องคนที่ฆ่า จะรู้ว่าโดนจากมุมไหน','Q E R F คือสกิล • X คืออัลติ • Shift คือพุ่ง','อย่าวิ่งเข้าไปคนเดียว รอเพื่อนแล้วบุกพร้อมกัน'];
function miEls(){if(MI.el)return;const d=document.createElement('div');d.id='mIntro';d.hidden=true;document.body.appendChild(d);MI.el=d;}
function miName(mk){const n=(MAPS[mk]&&MAPS[mk].name)||mk||'',m=n.replace(/^[^\p{L}\p{N}]+/u,'').match(/^(.*?)\s*\((.*)\)\s*$/);return m?[m[1],m[2]]:[n.replace(/^[^\p{L}\p{N}]+/u,''),''];}
// js/65 gameCover (screen switch): show the intro at once (also covers the first-frame hitch); train mode has no countdown → hide after smooth frames
function miCover(om,omp){const v=Object.assign({P:[]},VIEW.cur||{});if(om)v.mode=om;if(omp)v.mp=omp;if(!v.P.length&&typeof LOBBY!=='undefined'&&LOBBY)v.P=LOBBY.players.map(p=>({id:p.id,n:p.n,tm:p.tm}));
  miShow(v);MI.key=v.mode+'|'+(v.mp||'')+'|'+v.P.length;MI.cov=performance.now();MI.sm=0;MI.lt=MI.cov;}
function miShow(v){
  miEls();const M=MODES[v.mode]||{},hm=(typeof HMODES!=='undefined'&&HMODES.find(x=>x.k===v.mode))||{en:v.mode,d:M.d||''},mk=v.mp||MAPID||'';
  const team=!!M.team,P=v.P||[],row=(p,i)=>{let id='frost';try{id=PATHS[getKit(p.id).path]?.id||'frost';}catch(e){}
    const nm=String(p.n||'').replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu,'').trim();return `<div class="r${p.id===NET.myId?' me':''}" style="--d:${0.25+i*0.06}s"><span class="g">${hmGlyph(id)}</span><b>${esc(nm)}</b></div>`;};
  const roster=team?`<div class="tm t0" style="--tc:${TEAMC[0]}"><h4>BLUE</h4>${P.filter(p=>(p.tm|0)===0).map(row).join('')}</div><div class="vs">VS</div><div class="tm t1" style="--tc:${TEAMC[1]}"><h4>RED</h4>${P.filter(p=>(p.tm|0)===1).map(row).join('')}</div>`
    :`<div class="tm ffa"><h4>PLAYERS</h4><div class="grid">${P.map(row).join('')}</div></div>`;
  const tip=MI_TIPS[Math.floor(Math.random()*MI_TIPS.length)];
  MI.el.innerHTML=`<div class="bg" style="background-image:url('assets/ui/maps/${esc(mk)}.jpg')"></div><div class="sh"></div>
    <div class="hd"><small>${esc(String(hm.en).toUpperCase())}</small><h1>${esc(miName(mk)[0])}</h1>${miName(mk)[1]?`<h2>${esc(miName(mk)[1])}</h2>`:''}<i class="rl"></i><p>${esc(hm.d||M.d||'')}</p></div>
    <div class="ro">${roster}</div>
    <div class="ft"><div class="tip"><em>TIP</em><span>${esc(tip)}</span></div><div class="cd"><small>MATCH STARTS IN</small><b id="miN">3</b><i class="bar"><u id="miBar"></u></i></div></div>`;
  MI.el.hidden=false;MI.el.className='';void MI.el.offsetWidth;MI.el.className='in';MI.on=true;MI.out=0;
}
function miTick(){
  const v=VIEW.cur;if(!v){return;}
  const want=screen==='game'&&v.ph==='count';
  if(want){const key=v.mode+'|'+(v.mp||'')+'|'+(v.P||[]).length;if(!MI.on||key!==MI.key){MI.key=key;miShow(v);}
    const n=document.getElementById('miN'),b=document.getElementById('miBar'),c=Math.max(0,v.cd||0);if(n)n.textContent=String(Math.max(1,Math.ceil(c)));if(b)b.style.transform=`scaleX(${Math.min(1,c/3)})`;}
  else if(MI.on&&!MI.out&&MI.cov&&screen==='game'&&!(v.ph==='play'&&v.mode!=='train'&&performance.now()-MI.cov>400)){const now=performance.now();MI.sm=now-MI.lt<34?MI.sm+1:0;MI.lt=now;
    const n=document.getElementById('miN');if(n)n.textContent='';if(!((now-MI.cov>1600&&MI.sm>=8)||now-MI.cov>6000))return;MI.out=1;MI.cov=0;MI.el.className='out';setTimeout(()=>{if(MI.out){MI.el.hidden=true;MI.on=false;MI.key='';}},650);}
  else if(MI.on&&!MI.out){MI.out=1;MI.cov=0;MI.el.className='out';setTimeout(()=>{if(MI.out){MI.el.hidden=true;MI.on=false;MI.key='';}},650);}
}
(function miLoop(){try{miTick();}catch(e){}requestAnimationFrame(miLoop);})();
// ---------- strip emoji from text in feature screens (user 2026-12-12: no emoji in the UI) ----------
// Watches the in-game panels; text nodes lose emoji characters (icons stay SVG). Main menu / chat are not touched.
const UIM_STRIP=['#trPanel','#trainEnd','#trOpen','#toast','#over','#pause','#settings','#buff','#comboBox','#guide','#banner'];
function uimStrip(n){if(n.nodeType===3){const t=n.nodeValue;if(UIM_EMOJI.test(t)){UIM_EMOJI.lastIndex=0;n.nodeValue=t.replace(UIM_EMOJI,'').replace(/^\s+/,'');}UIM_EMOJI.lastIndex=0;return;}
  if(n.nodeType===1&&n.tagName!=='SCRIPT'&&n.tagName!=='STYLE')for(const c of n.childNodes)uimStrip(c);}
(function(){const obs=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')uimStrip(m.target);else for(const a of m.addedNodes)uimStrip(a);}});
  const hook=()=>{for(const s of UIM_STRIP){const el=document.querySelector(s);if(el&&!el._uimS){el._uimS=1;uimStrip(el);obs.observe(el,{childList:true,subtree:true,characterData:true});}}};
  hook();setInterval(hook,1500);})();
if(typeof WD!=='undefined')Object.assign(WD,{openSettings,obInfo,miShow});
// ---------- button feel (user 2026-12-12: "menu buttons more responsive, better hover, more animation, actually cool") ----------
// • click ripple: thin gold ring + dot at the pointer on any button / card (fixed layer, does not touch layouts)
// • mode cards + main menu items: tilt / pull toward the cursor, glare follows the cursor (CSS vars --rx --ry --gx --gy --px --py)
(function(){
  const L=document.createElement('div');L.id='uRip';document.body.appendChild(L);
  addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button,.hCard,.stab,.seg,[data-stab],.wRow.add');if(!b||b.disabled)return;
    const r=document.createElement('i');r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';L.appendChild(r);setTimeout(()=>r.remove(),600);},true);
  let cur=null;
  addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.hCard,.hItem>button,.hItem.big');
    if(cur&&cur!==c){cur.style.removeProperty('--rx');cur.style.removeProperty('--ry');cur.style.removeProperty('--px');cur.style.removeProperty('--py');cur=null;}
    if(!c)return;cur=c;const r=c.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
    if(c.classList.contains('hCard')){c.style.setProperty('--ry',((u-0.5)*14).toFixed(2)+'deg');c.style.setProperty('--rx',((0.5-v)*10).toFixed(2)+'deg');}
    else{c.style.setProperty('--px',((u-0.5)*10).toFixed(1)+'px');c.style.setProperty('--py',((v-0.5)*6).toFixed(1)+'px');}
    c.style.setProperty('--gx',(u*100).toFixed(1)+'%');c.style.setProperty('--gy',(v*100).toFixed(1)+'%');},{passive:true});
})();
