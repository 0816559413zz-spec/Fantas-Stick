// ---------- Arcade loadout picker (Castle Strike, user 2026-12-04, notes/arcade-strike.md) ----------
// Element = look/colour • weapon type (js/09-weapons) • 4 basic cards (js/09-cards): Q+E attack, R defence, F utility.
// Saved in myLd ('a' + weapon path + 4 spell indexes, js/03 parseKit) → localStorage wd_ld → host (lobbyKitSend).
// All cards open for now (levels/unlocks later).
const LDP={on:false,slot:0,hov:-1,el:null};
function ldOpen(){
  if(!LDP.el){const el=document.createElement('div');el.id='ldOv';el.className='hidden';document.body.appendChild(el);LDP.el=el;
    el.addEventListener('click',ldClick);el.addEventListener('mouseover',e=>{const c=e.target.closest('[data-ldc]');const h=c?+c.dataset.ldc:-1;if(h!==LDP.hov){LDP.hov=h;ldInfo();}});}
  try{if(document.pointerLockElement)document.exitPointerLock();}catch(e){}
  LDP.on=true;LDP.slot=0;LDP.hov=-1;LDP.el.classList.remove('hidden');ldRender();
}
function ldClose(){if(!LDP.on)return;LDP.on=false;LDP.el.classList.add('hidden');store('wd_ld',myLd);try{lobbyKitSend();}catch(e){console.warn(e);}if(typeof hubLobby==='function')hubLobby();}
function ldSet(w,ids,wt){myLd=cleanKit('a'+[w,...ids,wt|0].join('.'));}
function ldWeapon(i){const k=parseKit(myLd);ldSet(i,k.ids,k.wt);ldRender();snd('ui_click');}   // element = look/colour (+ its basic attack when type = element)
function ldType(t){const k=parseKit(myLd);ldSet(k.path,k.ids,t);ldRender();snd('ui_click');}   // weapon type (js/09-weapons)   // cards that need another weapon fall back in parseKit
function ldPick(si){
  const k=parseKit(myLd),S=SPELL_LIST[si];if(!S||!cardFor(S))return;
  if(!cardFor(S,LDP.slot))LDP.slot=CARD_SLOT.indexOf(S.card);   // clicked a card of another category: jump to its slot
  const ids=k.ids.slice(),cur=ids.indexOf(si);
  if(cur>=0&&cur!==LDP.slot)ids[cur]=ids[LDP.slot];   // already in another slot → swap
  ids[LDP.slot]=si;ldSet(k.path,ids,k.wt);if(LDP.slot===0)LDP.slot=1;ldRender();snd('ui_click');
}
// Icon with emoji fallback (some spells have no SVG icon yet)
function ldIco(S,c,sz){return icoURL(S.id)?icoHTML(S.id,c,sz):`<span class="ldE" style="width:${sz}px;font-size:${Math.round(sz*.75)}px">${S.ic||'✦'}</span>`;}
function ldWName(i,wt){return wpnName(wt|0,i);}
function ldRender(){
  const k=parseKit(myLd),P=PATHS[k.path];
  const weap=PATHS.map((Q,i)=>Q.off?'':`<button class="ldW ${i===k.path?'on':''}" data-ldw="${i}" style="--c:${Q.col}" title="${esc(ldWName(i))}">${icoHTML((PBASIC[i]&&PBASIC[i].id&&ICONS.has(PBASIC[i].id))?PBASIC[i].id:'p_'+Q.id,Q.col,26)}<span>${Q.n.replace('สาย','')}</span></button>`).join('');
  const slots=k.ids.map((si,i)=>{const S=SPELL_LIST[si],c=P.col;return `<button class="ldS ${i===LDP.slot?'on':''}" data-lds="${i}" style="--c:${c}"><i>${keyName(KEYS[SLOTK[i]]||'Key'+'QERF'[i])} · ${CARD_CAT[CARD_SLOT[i]]}</i>${ldIco(S,c,30)}<b>${esc(S.n)}</b></button>`;}).join('');
  const types=[0,1,2].map(t=>`<button class="ldW ldT ${t===k.wt?'on':''}" data-ldt="${t}" style="--c:${P.col}" title="${esc(t?WEAP[t].d:'โจมตีพื้นฐานของธาตุที่เลือก')}"><span class="ldE" style="width:26px;font-size:20px">${t?WEAP[t].ic:'✦'}</span><span>${t?WEAP[t].n:'ธาตุ: '+esc(ldWName(k.path,0))}</span></button>`).join('');
  const want=CARD_SLOT[LDP.slot];
  const groups=['atk','def','utl'].map(cat=>`<div class="ldG ${cat===want?'on':''}"><h4 style="--c:${P.col}">${CARD_CAT[cat]} <small>${cat==='atk'?'ช่อง 1-2':cat==='def'?'ช่อง 3':'ช่อง 4'}</small></h4><div class="ldCs">${CARDS[cat].map(S=>{const inS=k.ids.indexOf(S.i);
      return `<button class="ldC ${inS>=0?'in':''}" data-ldc="${S.i}" style="--c:${P.col}">${ldIco(S,P.col,26)}<b>${esc(S.n)}</b>${inS>=0?`<i>${keyName(KEYS[SLOTK[inS]]||'Key'+'QERF'[inS])}</i>`:''}</button>`;}).join('')}</div></div>`).join('');
  LDP.el.innerHTML=`<div class="ldBox">
    <header><div><small>CASTLE STRIKE</small><h2>LOADOUT</h2></div><button class="ldDone" data-ldx="1">เสร็จ</button></header>
    <section><h3>ธาตุ <span>สี/หน้าตา</span></h3><div class="ldWs">${weap}</div></section>
    <section><h3>อาวุธ <span>คลิกซ้าย = ${esc(ldWName(k.path,k.wt))}</span></h3><div class="ldWs">${types}</div>${k.wt?`<p class="ldTd">${esc(WEAP[k.wt].d)}</p>`:(k.path===DARKP||k.path===NATUREP)?`<p class="ldTd">${esc(EBA.d)}</p>`:''}</section>
    <section><h3>การ์ด <span>Q E = โจมตี • R = ป้องกัน • F = utility</span></h3><div class="ldSs">${slots}</div></section>
    <div class="ldInfo"></div>
    <div class="ldLib">${groups}</div></div>`;
  ldInfo();
}
function ldInfo(){
  const box=LDP.el&&LDP.el.querySelector('.ldInfo');if(!box)return;const k=parseKit(myLd);
  const S=SPELL_LIST[LDP.hov>=0?LDP.hov:k.ids[LDP.slot]];if(!S){box.innerHTML='';return;}
  box.innerHTML=`<b style="color:${PATHS[k.path].col}">${esc(S.n)}</b> <small>${CARD_CAT[S.card]||ROLE_N[S.role]||''}${S.cd?` · คูลดาวน์ ${S.cd} วิ`:''}</small><p>${esc(S.d||'')}</p>`;
}
function ldClick(e){
  const b=e.target.closest('button');if(!b){if(e.target===LDP.el)ldClose();return;}
  if(b.dataset.ldx){ldClose();return;}
  if(b.dataset.ldw!==undefined){ldWeapon(+b.dataset.ldw);return;}
  if(b.dataset.ldt!==undefined){ldType(+b.dataset.ldt);return;}
  if(b.dataset.lds!==undefined){LDP.slot=+b.dataset.lds;ldRender();snd('ui_click');return;}
  if(b.dataset.ldc!==undefined){ldPick(+b.dataset.ldc);return;}
}
addEventListener('keydown',e=>{
  if(!LDP.on)return;
  if(e.code==='Escape'){e.preventDefault();ldClose();}
  else{const q=SLOTK.findIndex(s=>KEYS[s]===e.code);if(q>=0){LDP.slot=q;ldRender();}}
  e.stopImmediatePropagation();
},true);
if(window.WD)Object.assign(window.WD,{ldOpen,ldClose});
