// ---------- เมนูทดลอง (ห้องฝึก / Test Place) ----------
let trOpenF=false,trKey='',trN=1;
const TR_OPTS=[['datk','🎯 หุ่นซ้อมยิงเวทใส่เรา'],['mai','👹 มอนสเตอร์ขยับ + โจมตี'],['nocd','⏱️ ไม่มีคูลดาวน์ (Q/E/R/F)'],...(NO_ULT?[]:[['ult','🌟 อัลติเมทเต็มตลอด']]),['god','🛡️ อมตะ (เลือดไม่ลด)']];
function trToggle(on){
  const want=on===undefined?!trOpenF:!!on;if(want===trOpenF)return;
  trOpenF=want;$('#trPanel').classList.toggle('hidden',!want);if(want&&bpOpen)bpShow(false);
  if(want){trKey='';hidePause();if(document.pointerLockElement)document.exitPointerLock();INPUT.fire=INPUT.sh=0;if(VIEW.cur)trSync(VIEW.cur);}
}
function trSend(d){
  d.t='tr';
  if(NET.isHost){if(G&&G.players[NET.myId])trCmd(G.players[NET.myId],d);}
  else if(NET.hostConn)try{NET.hostConn.send(d);}catch(e){}
}
function trSync(v){
  const on=v.mode==='train'&&v.ph!=='over';
  $('#trOpen').classList.toggle('hidden',!on||trOpenF);
  if(!on){if(trOpenF)trToggle(false);return;}
  if(!trOpenF)return;
  const tr=(v.M&&v.M.tr)||{},me=v.P.find(q=>q.id===NET.myId),myT=me?me.tm:0,light=me&&getKit(me.id).path===LIGHTP,k=JSON.stringify(tr)+'|'+trN+'|'+myT+'|'+light;
  if(k===trKey)return;trKey=k;
  const mons=Object.keys(EDEF);
  $('#trPanel').innerHTML=`<h2>🧪 Test Place</h2>
    <button class="pri trw" data-tr="kit">🪄 เปลี่ยนสาย / คาถา</button>
    <div class="trs">ผู้เล่น</div>
    <div class="trn">${['🤝 ทีมเดียวกัน','⚔️ 2 ทีม','💥 ตัวใครตัวมัน'].map((n,i)=>`<button class="${(tr.pvp|0)===i?'on':''}" data-trp="${i}">${n}</button>`).join('')}</div>
    ${tr.pvp===1?`<div class="trn">${TEAMN.map((n,i)=>`<button class="${myT===i?'on':''}" data-trteam="${i}" style="color:${TEAMC[i]}">${myT===i?'✔ ':''}${n}</button>`).join('')}</div>`:''}
    ${light?'<button class="trw" data-tr="lightally">✨ วางคู่หูฝึก Radiance</button>':''}
    ${!NET.online?'<button class="trw" data-tr="nightwaltz">🌑 ร่าย Night Waltz</button>':''}
    <div class="trs">ตั้งค่า</div>
    ${TR_OPTS.map(([k2,n])=>`<button class="trt ${tr[k2]?'on':''}" data-trk="${k2}">${n}<b>${tr[k2]?'เปิด':'ปิด'}</b></button>`).join('')}
    <div class="trs">เสกมอนสเตอร์ (ที่วงสีแดง)</div>
    <div class="trn">${[1,3,5].map(n=>`<button class="${trN===n?'on':''}" data-trn="${n}">×${n}</button>`).join('')}</div>
    <div class="trg">${mons.map(m=>`<button class="${EDEF[m].boss?'boss':''}" data-tre="${m}">${EDEF[m].boss?'👑 ':''}${EDEF[m].name}</button>`).join('')}</div>
    <button class="trw" data-tr="clear">🧹 ล้างมอนสเตอร์ที่เสก</button>
    <small>P / Esc = ปิดเมนู • คลิกจอ = เล่นต่อ</small>`;
}
$('#trOpen').onclick=()=>trToggle(true);
$('#trPanel').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;ac();
  const v=VIEW.cur,tr=(v&&v.M&&v.M.tr)||{};
  if(b.dataset.trk){const k=b.dataset.trk;trSend({c:'set',k,v:tr[k]?0:1});}
  else if(b.dataset.trp)trSend({c:'pvp',v:+b.dataset.trp});
  else if(b.dataset.trteam)trSend({c:'team',v:+b.dataset.trteam});
  else if(b.dataset.trn){trN=+b.dataset.trn;trKey='';}
  else if(b.dataset.tre)trSend({c:'spawn',e:b.dataset.tre,n:trN});
  else if(b.dataset.tr==='lightally')trSend({c:'lightally'});
  else if(b.dataset.tr==='nightwaltz'){trSend({c:'nightwaltz'});trToggle(false);}
  else if(b.dataset.tr==='clear')trSend({c:'clear'});
  else if(b.dataset.tr==='kit'){trToggle(false);openCreator(false,3);}
  if(v)trSync(v);
});
// ---------- แท่นเสกบอท (โซนเสกบอท ห้องฝึก, trBotPad js/02): ยืนบนแท่น = เมนูขึ้น + ปล่อยเมาส์ • คลิกจอ = ซ่อนจนกว่าจะเดินออกแล้วเข้าใหม่ ----------
let bpOpen=false,bpOn='',bpKey='';const BP={p:0,lv:1,n:1,side:'A'};
document.body.insertAdjacentHTML('beforeend','<div id="bpPanel" class="card hidden"></div>');
function bpShow(on){bpOpen=on;$('#bpPanel').classList.toggle('hidden',!on);if(on){bpKey='';hidePause();if(document.pointerLockElement)document.exitPointerLock();INPUT.fire=INPUT.sh=0;}}
// แท่นที่ยืนอยู่: 'bot' = แท่นโซนเสกบอท • 'arena' = แท่นเพิ่มบอทสังเวียน (เลือกทีม A/B, ฝั่งละไม่เกิน 2)
function bpSync(v){
  const me=v.mode==='train'&&v.ph!=='over'&&MAPID==='test'&&v.P.find(q=>q.id===NET.myId);
  let on='';if(me&&me.al)for(const [k,B] of [['bot',trBotPad()],['arena',arPads().bot],['show',trShow().v]])if(Math.hypot(me.x-B.x,me.y-B.y)<B.r)on=k;
  if(on!==bpOn){bpOn=on;bpShow(!!on&&!trOpenF);}
  const pl=0.7+0.3*Math.sin(performance.now()/160);if(TRPAD)TRPAD.material.opacity=on==='bot'?pl:1;if(ARPAD)ARPAD.material.opacity=on==='arena'?pl:1;if(SHPAD)SHPAD.material.opacity=on==='show'?pl:1;
  if(!bpOpen)return;
  if(on==='show'){   // แท่นดูสกิล: เมนูสั่งบอทโชว์ (path / ใช้สกิล Q E R F / คลิก / โล่ / Dash ...)
    const sh=(v.M&&v.M.sh)||{},k='show'+JSON.stringify(sh);if(k===bpKey)return;bpKey=k;
    const kit=sh.k?parseKit(sh.k):null,all=SPELL_LIST.filter(x=>x.path===sh.p&&!x.ult),ult=kit?SPELL_LIST[kit.ult]:null;
    $('#bpPanel').innerHTML=`<h2>🎭 บอทโชว์สกิล</h2>
      <div class="trs">สาย (เปลี่ยนได้)</div>
      <div class="trg">${PATHS.map((P,i)=>P.off?'':`<button class="${sh.p===i?'on':''}" data-shp="${i}" style="color:${P.col}">${P.ic} ${P.n}</button>`).join('')}</div>
      <div class="trs">คาถาทั้งหมดของสาย (ค้าง = กดค้าง 2 วิ)</div>
      ${all.map(s=>`<div class="trn"><button class="pri" data-shc="${s.id}" style="flex:3">${s.ic||''} ${s.n||s.id}</button><button data-shd="${s.id}">ค้าง</button></div>`).join('')}
      ${ult&&!NO_ULT?`<button class="trw" data-sh="ult">🌟 อัลติ · ${ult.ic||''} ${ult.n||ult.id}</button>`:''}
      <div class="trs">ปุ่มทั่วไป</div>
      <div class="trn"><button data-shf="c">🖱️ คลิก</button><button data-shf="h">คลิกค้าง</button><button data-shf="p">รัว</button><button data-sh="sh">🛡️ โล่</button></div>
      <div class="trn"><button data-sh="sp">💨 Dash</button><button data-sh="jp">⤴ กระโดด</button><button data-sh="up">⬆ บินขึ้น</button><button data-sh="dn">⬇ ลง</button></div>
      <button class="trt ${sh.nc?'on':''}" data-sh="nocd">⏱️ บอทไม่มีคูลดาวน์<b>${sh.nc?'เปิด':'ปิด'}</b></button>
      <div class="trn"><button data-sh="heal">❤️ ฟื้นบอท/หุ่น</button><button data-sh="reset">🔄 รีเซ็ตกลับที่เดิม</button><button data-sh="stop">⏹ หยุด</button></div>
      <small>บอทยืนนิ่ง เล็งหุ่นเป้าทางขวา • คลิกจอ = เล่นต่อ (เดินออกแล้วเข้าใหม่ = เมนูกลับมา)</small>`;
    return;
  }
  const ar=on==='arena',nb=v.P.filter(q=>String(q.id).startsWith('bot')).length,k=on+JSON.stringify(BP)+'|'+nb;if(k===bpKey)return;bpKey=k;
  if(ar&&BP.n>AR_MAX)BP.n=AR_MAX;
  $('#bpPanel').innerHTML=`<h2>🤖 ${ar?'เพิ่มบอทในสังเวียน':'แท่นเสกบอท'}</h2>
    ${ar?`<div class="trs">ทีม</div><div class="trn">${AR_SIDE.map(s=>`<button class="${BP.side===s?'on':''}" data-bps="${s}" style="color:${s==='A'?'#8fc8ff':'#ff9a8a'}">ทีม ${s}</button>`).join('')}</div>`:''}
    <div class="trs">ธาตุ</div>
    <div class="trg">${PATHS.map((P,i)=>P.off?'':`<button class="${BP.p===i?'on':''}" data-bpp="${i}" style="color:${P.col}">${P.ic} ${P.n}</button>`).join('')}</div>
    <div class="trs">ความเก่ง</div>
    <div class="trn">${BOT_LV.map((L,i)=>`<button class="${BP.lv===i?'on':''}" data-bpl="${i}">${L.n}</button>`).join('')}</div>
    <div class="trs">จำนวน</div>
    <div class="trn">${(ar?[1,2]:[1,2,3]).map(n=>`<button class="${BP.n===n?'on':''}" data-bpn="${n}">×${n}</button>`).join('')}</div>
    <button class="pri trw" data-bp="go" ${nb>=BOT_MAX?'disabled':''}>🤖 ${ar?'เพิ่มบอททีม '+BP.side:'เสกบอท'}</button>
    <button class="trw" data-bp="clr">🧹 ${ar?'ลบบอทในสังเวียน':'ลบบอทในโซนนี้'}</button>
    <small>${ar?'ยืนบนแท่นทีม A / B = พร้อม • 2 ฝั่งพร้อม = เริ่มนับ 3-2-1':'บอทอยู่แค่ในโซนนี้'} • บอทสูงสุด ${BOT_MAX} ตัว • คลิกจอ = เล่นต่อ</small>`;
}
$('#bpPanel').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;ac();
  const ar=bpOn==='arena';
  if(bpOn==='show'){   // เมนูบอทโชว์
    const d=b.dataset;
    if(d.shp!==undefined)trSend({c:'show',a:'path',p:+d.shp});
    else if(d.shc)trSend({c:'show',a:'cast',id:d.shc});
    else if(d.shd)trSend({c:'show',a:'cast',id:d.shd,hold:1,t:2});
    else if(d.shf)trSend(d.shf==='c'?{c:'show',a:'fire',t:0.12}:{c:'show',a:'fire',m:d.shf,t:d.shf==='h'?2:3});
    else if(d.sh)trSend({c:'show',a:d.sh});
    return;
  }
  if(b.dataset.bpp)BP.p=+b.dataset.bpp;
  else if(b.dataset.bpl)BP.lv=+b.dataset.bpl;
  else if(b.dataset.bpn)BP.n=+b.dataset.bpn;
  else if(b.dataset.bps)BP.side=b.dataset.bps;
  else if(b.dataset.bp==='go')trSend(ar?{c:'bot',p:BP.p,lv:BP.lv,n:BP.n,side:BP.side}:{c:'bot',p:BP.p,lv:BP.lv,n:BP.n});
  else if(b.dataset.bp==='clr')trSend(ar?{c:'botclr',z:'arena'}:{c:'botclr'});
  bpKey='';if(VIEW.cur)bpSync(VIEW.cur);
});
$('#btnMyMusic').onclick=()=>{ac();$('#myMusicIn').click();};
$('#myMusicIn').onchange=async e=>{
  const fs=[...e.target.files].filter(f=>/^audio\//.test(f.type)||/\.(mp3|ogg|wav|m4a|aac|flac|opus|webm)$/i.test(f.name));
  e.target.value='';if(!fs.length)return;
  MY.list=fs.map(f=>({name:f.name,blob:f}));MY.i=0;MY.playing=false;myInfo();
  if(!MUSIC.on)toggleMusic();
  musicTick();toast(`เพิ่ม ${fs.length} เพลงแล้ว เล่นแค่ในเครื่องคุณ`);
  mySave(fs);
};
$('#btnMyClear').onclick=myClear;
myLoad();
// เสียงคลิก/ชี้ปุ่ม
document.addEventListener('click',e=>{if(e.target.closest('button,.bc,.sw'))snd('ui_click',{rev:0});});
let hovEl=null;document.addEventListener('pointerover',e=>{const b=e.target.closest('button:not(:disabled),.bc');if(b!==hovEl){hovEl=b;if(b)snd('ui_hover',{rev:0});}});
// ----- หน้าตั้งค่า -----
function setRow(lab,key,min,max,step,unit){return `<label class="srow"><span>${lab}</span><input type="range" min="${min}" max="${max}" step="${step}" data-set="${key}" value="${SET[key]}"><b data-sv="${key}">${SET[key]}${unit||''}</b></label>`;}
function setTog(lab,key){return `<label class="srow tog"><span>${lab}</span><input type="checkbox" data-set="${key}" ${SET[key]?'checked':''}><i></i></label>`;}
let setTab=0;
const XHC=['#f3dc94','#ffffff','#7dff9a','#7fe8ff','#ff6b6b','#ff9ad5'],XHN=['ทอง','ขาว','เขียว','ฟ้า','แดง','ชมพู'];
function setOpts(lab,key,names){return `<label class="srow"><span>${lab}</span><div class="segs">${names.map((n,i)=>`<button type="button" class="seg ${SET[key]===i?'on':''}" data-seg="${key}" data-v="${i}">${n}</button>`).join('')}</div></label>`;}
// ไอคอนแท็บ (เส้นบาง 24×24) — เรียงบนเส้นโค้งวงกลมด้านซ้าย (มุม --a) + ปุ่มออกล่างสุด
const SET_ICO=['<circle cx="12" cy="12" r="7"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/>','<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M9 21h6M12 17v4"/><path d="M6.5 14l3.5-4 2.5 2.5 2-2 3 3.5"/>','<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 8.5h18M7 12.5h4M7 15.5h7"/><circle cx="17" cy="14" r="1.6"/>',
  '<rect x="2.5" y="6.5" width="19" height="11" rx="1.5"/><path d="M6 10h1M9 10h1M12 10h1M15 10h1M18 10h1M7.5 14h9"/>','<path d="M10 4H5.5v16H10"/><path d="M14 8l4 4-4 4M18 12H9"/>'];
const SET_EN=['Mouse','Audio','Graphics','Display','Controls','Exit'];
// Graphics tab: preset buttons + every option as segment buttons (changing one = Custom). Shader-changing options apply at once
// (short hitch, user 2026-11-24).
function gfxPanel(){
  const pre=Object.keys(GQ_PRE).map(p=>`<button type="button" class="seg ${GQ.p===p?'on':''}" data-gqp="${p}">${GQ_NAME[p]}</button>`).join('')+(GQ.p==='custom'?'<button type="button" class="seg on">Custom</button>':'');
  let h=`<label class="srow"><span>คุณภาพกราฟิก</span><div class="segs">${pre}</div></label><p class="crnote" style="margin:0 0 6px">High = ค่าเริ่มต้น • Cinematic = เอฟเฟกต์เต็ม ควันฟุ้ง ซากค้างบนพื้นนานขึ้น • ปรับแต่ละข้อด้านล่าง = Custom • บางข้อทำให้ภาพกระตุกครู่หนึ่งตอนเปลี่ยน</p>`,grp='';
  for(const [k,g,lab,names] of GQ_OPT){if(g!==grp){grp=g;h+=`<h3 class="sec">${g}</h3>`;}
    h+=`<label class="srow"><span>${lab}</span><div class="segs">${names.map((n,i)=>`<button type="button" class="seg ${gq(k)===i?'on':''}" data-gqo="${k}" data-v="${i}">${n}</button>`).join('')}</div></label>`;}
  return h+'<h3 class="sec">อื่น ๆ</h3>';
}
function renderSettings(){
  // 2026-12-12 (user: "sort the settings, sort topics inside"): tabs in a fixed order, each tab split into titled groups
  const tabs=['เมาส์ & เป้าเล็ง','เสียง','ภาพ','หน้าจอ & HUD','ปุ่มกด'];
  const H=t=>`<h3 class="sec">${t}</h3>`;
  let b='';
  if(setTab===0)b=`${H('การควบคุมกล้อง')}${setRow('ความไวเมาส์','sens',20,250,5,'%')}${setTog('กลับแกนขึ้น-ลง','inv')}
    ${H('เป้าเล็ง')}${setOpts('รูปแบบ','xh',['กากบาท','จุด','วงกลม','กากบาท+วง'])}${setOpts('สี','xhc',XHN)}${setRow('ขนาด','xhs',50,200,10,'%')}
    <div class="xhprev"><canvas id="xhPrev" width="120" height="70"></canvas></div>`;
  if(setTab===1)b=`${H('ระดับเสียง')}${setRow('เสียงรวม','master',0,100,1,'%')}${setRow('เสียงเอฟเฟกต์','sfx',0,100,1,'%')}${setRow('เพลง','music',0,100,1,'%')}${H('เพลงประกอบ')}${setTog('เปิดเพลงประกอบ','_music')}${H('ไมค์ (คุยเสียง)')}${NET.online?'':'<p class="crnote">ใช้ได้ตอนเล่นออนไลน์กับเพื่อน</p>'}<div id="setVoice"></div>`;
  if(setTab===2)b=gfxPanel()+`
    ${setTog('สไตล์ภาพวาด (Painterly)','paint')}<p class="crnote" style="margin:0 0 6px">มีผลตอนโหลดแมพถัดไป</p>
    ${H('กล้อง')}${setRow('มุมกว้างกล้อง (FOV)','fov',50,95,1,'°')}${setTog('กล้องสั่น','shake')}`;
  if(setTab===3)b=`${H('การต่อสู้')}${setTog('ดาเมจใต้เป้าเล็ง','dmg')}${setTog('เครื่องหมายตอนยิงโดน','hitm')}${setTog('บอกทิศที่โดนยิง','dirm')}
    ${H('ข้อมูลบนจอ')}${setTog('แผนที่ย่อ','mini')}${setTog('ชื่อผู้เล่นเหนือหัว','names')}${setTog('แอนิเมชัน HUD','hudanim')}
    ${H('ประสิทธิภาพ')}${setTog('แสดง FPS','fps')}${setTog('กราฟ FPS','fpsg')}${setTog('ข้อมูลประสิทธิภาพ (F3)','stats')}`;
  if(setTab===4){const grp=a=>['up','down','left','right','dash','jump','broom','down2'].includes(a)?'เคลื่อนที่':['q','e','r','f','ult','mode'].includes(a)?'สกิล':'อื่น ๆ';
    const G2={};for(const [a,n] of KEYACT)if(!(NO_ULT&&a==='ult'))(G2[grp(a)]||(G2[grp(a)]=[])).push([a,n]);
    b=`<p class="crnote" style="margin:4px 0 10px">คลิกปุ่มแล้วกดปุ่มบนคีย์บอร์ดที่ต้องการ (Esc = ยกเลิก)</p>`+['เคลื่อนที่','สกิล','อื่น ๆ'].filter(k=>G2[k]).map(k=>H(k)+`<div class="kbind">${G2[k].map(([a,n])=>`<label class="srow kb"><span>${n}</span><button type="button" class="kbtn ${_rebind===a?'wait':''}" data-bind="${a}">${_rebind===a?'กดปุ่ม...':keyName(KEYS[a])}</button></label>`).join('')}</div>`).join('')
      +`<p class="crnote" style="margin-top:10px">คลิกซ้าย = ยิง • คลิกขวา = โล่ • N = เพลงถัดไป • Esc = เมนูหยุดพัก</p>`;}
  $('#settings').classList.add('m2');
  const ORD=[0,4,2,3,1];
  $('#setTabs').innerHTML='<div class="m2T">SETTINGS<small>ตั้งค่า</small></div>'+ORD.map(i=>`<button type="button" class="stab ${setTab===i?'on':''}" data-stab="${i}">${tabs[i]}<small>${['MOUSE & AIM','AUDIO','VIDEO','HUD','CONTROLS'][i]}</small></button>`).join('')
    +`<button type="button" class="stab sxExit" data-sx="exit">ปิด<small>ESC</small></button>`;
  {const ti=$('#setTiTh');if(ti)ti.textContent=tabs[setTab];}
  const vb=$('#vbody');if(vb&&vb.parentElement!==$('#voice'))$('#voice').appendChild(vb);
  $('#setBody').innerHTML=b;
  {const h=$('#setVoice');if(h&&vb){h.appendChild(vb);vb.classList.remove('hidden');}}
  const mt=$('#setBody').querySelector('[data-set="_music"]');if(mt)mt.checked=MUSIC.on;
  drawXhPrev();
}
function drawXhPrev(){const c=document.getElementById('xhPrev');if(!c)return;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle='#14171e';g.fillRect(0,0,c.width,c.height);drawXh(c.width/2,c.height/2,false,g);}
function openSettings(){const el=$('#settings');clearTimeout(el._t);el.classList.remove('out');renderSettings();el.classList.remove('hidden');}
// ปิด = เล่นตอนเปิดย้อนกลับ (ผู้ใช้ 2026-10-23: กดกลับแล้วแอนิเมชันย้อน)
function closeSettings(){const el=$('#settings');if(el.classList.contains('hidden')||el.classList.contains('out'))return;el.classList.add('out');clearTimeout(el._t);el._t=setTimeout(()=>{el.classList.add('hidden');el.classList.remove('out');},430);}
$('#btnSettings').onclick=()=>{ac();openSettings();};
$('#setClose').onclick=closeSettings;
$('#setReset').onclick=()=>{Object.assign(SET,SET_DEF,{keys:{}});saveSet();rebuildKeys();applySettings();renderSettings();};
$('#settings').addEventListener('click',e=>{
  if(e.target.closest('[data-sx="exit"]')||e.target.classList.contains('sxBg')){closeSettings();return;}
  const t=e.target.closest('[data-stab]');if(t){setTab=+t.dataset.stab;_rebind=null;renderSettings();$('#setBody').classList.remove('sxNew');void $('#setBody').offsetWidth;$('#setBody').classList.add('sxNew');return;}
  const gp=e.target.closest('[data-gqp]');if(gp){gqPreset(gp.dataset.gqp);gqSave();applyQuality();renderSettings();return;}
  const go=e.target.closest('[data-gqo]');if(go){gqSet(go.dataset.gqo,+go.dataset.v);gqSave();applyQuality();renderSettings();return;}
  const s=e.target.closest('[data-seg]');if(s){SET[s.dataset.seg]=+s.dataset.v;saveSet();renderSettings();return;}
  const k=e.target.closest('[data-bind]');if(k){_rebind=k.dataset.bind;renderSettings();return;}
});
$('#settings').addEventListener('input',e=>{
  const el=e.target,k=el.dataset&&el.dataset.set;
  if(!k)return;
  if(k==='_music'){if(!!el.checked!==MUSIC.on){ac();toggleMusic();}return;}
  SET[k]=el.type==='checkbox'?(el.checked?1:0):+el.value;
  const sv=$('#setBody').querySelector(`[data-sv="${k}"]`);if(sv)sv.textContent=el.value+(k==='fov'?'°':'%');
  saveSet();applySettings();drawXhPrev();
});
applySettings();
// เพลงเริ่มได้หลังผู้ใช้คลิกครั้งแรก (กฎของเบราว์เซอร์)
addEventListener('pointerdown',()=>ac(),{once:true});
$('#btnStart').onclick=()=>{if(NET.isHost)hostStart();};
function lobbyJoinTeam(v){   // v = 0/1 or undefined (toggle)
  if(NET.isHost){const p=G.players[NET.myId];if(p)lobbyTeam(p,v);}
  else if(NET.hostConn)NET.hostConn.send(v===undefined?{t:'team'}:{t:'team',v});
}
// Squad commands (js/11-host sqCmd): host runs them, guests send {t:'sq',...}
function lobbySquad(d){
  if(NET.isHost){const p=G&&G.players[NET.myId];if(p)sqCmd(p,d);}
  else if(NET.hostConn)NET.hostConn.send(Object.assign({t:'sq'},d));
}
$('#btnTeam').onclick=()=>lobbyJoinTeam();
$('#modes').addEventListener('click',e=>{
  const b=e.target.closest('[data-mode]');
  if(b&&NET.isHost&&G&&G.ph==='lobby'&&hostModeEnabled(b.dataset.mode)){G.mode=b.dataset.mode;broadcastLobby();}
  const mb=e.target.closest('[data-map]');
  if(mb&&NET.isHost&&G&&G.ph==='lobby'){G.map=mb.dataset.map;broadcastLobby();}
});
$('#modeCard').addEventListener('click',e=>{const b=e.target.closest('[data-mappick]');if(b&&NET.isHost&&G&&G.ph==='lobby'){G.mapPick=b.dataset.mappick;broadcastLobby();}});
// คลิกป้ายชื่อในล็อบบี้ = ย้ายทีม (โฮสต์ / โหมดทีม)
cv.addEventListener('click',e=>{
  if(screen!=='lobby'||!NET.isHost||!G||G.ph!=='lobby'||!MODES[G.mode].team)return;
  const r=STAGE.plates.find(r=>e.clientX>=r.x&&e.clientX<=r.x+r.w&&e.clientY>=r.y-16&&e.clientY<=r.y+r.h);
  if(r){const p=G.players[r.id];if(p){p.lteam^=1;broadcastLobby();}}
});
// คัดลอกลิงก์เชิญ (ผู้ใช้ 2026-10-22): เพื่อนกดลิงก์ ...?join=รหัส แล้วเข้าห้องทันที (ยังไม่มีตัวละคร = สร้างก่อนแล้วเข้าเอง)
$('#btnCopy').onclick=()=>{const c=LOBBY&&LOBBY.code;if(!c)return;const u=location.origin+location.pathname+'?join='+c;
  const ok=()=>toast('คัดลอกลิงก์เชิญแล้ว ส่งให้เพื่อนกดเข้าห้องได้เลย'),no=()=>toast('ลิงก์เชิญ: '+u);
  try{navigator.clipboard.writeText(u).then(ok,no);}catch(e){no();}};
$('#micBtn').onclick=toggleMic;
$('#micMode').onchange=e=>{VOICE.ptt=e.target.value==='ptt';};
$('#teamOnly').onchange=e=>{VOICE.teamOnly=e.target.checked;};
$('#vlist').addEventListener('click',e=>{
  const id=e.target.dataset.mute;if(!id)return;
  if(VOICE.muted.has(id))VOICE.muted.delete(id);else VOICE.muted.add(id);
  const o=VOICE.inc.get(id);if(o)o.audio.muted=VOICE.muted.has(id);
  updateVoiceUI();
});
$('#vmin').onclick=()=>{const b=$('#vbody');b.classList.toggle('hidden');$('#vmin').textContent=b.classList.contains('hidden')?'▸':'▾';};

function modeIcon(m){return m.name.split(' ')[0];}
function modeTitle(m){return m.name.split(' ').slice(1).join(' ');}
function renderLobby(){
  const L=LOBBY;if(!L)return;
  const host=NET.isHost,M=MODES[L.mode]||MODES.train;
  $('#roomChip').classList.toggle('hidden',!L.online);
  $('#roomCode').textContent=L.online?L.code:'';
  $('#roomHint').textContent=L.online?'ส่งรหัสห้องให้เพื่อน → เพื่อนใส่รหัสที่หน้าแรกแล้วกด "เข้าร่วม"':'โหมดออฟไลน์ — เล่นคนเดียว ไม่ต้องใช้อินเทอร์เน็ต';
  $('#pcount').innerHTML=`ผู้เล่น <b>${L.players.length}</b> / 6`;
  $('#modes').innerHTML=Object.entries(MODES).filter(([k])=>hostModeEnabled(k)).map(([k,m])=>`<button class="mode ${L.mode===k?'on':''}" data-mode="${k}" ${host?'':'disabled'}><span class="ic"><span>${modeIcon(m)}</span></span><span><b>${modeTitle(m)}</b><small>${m.min===m.max?m.min:m.min+'-'+m.max} คน</small></span></button>`).join('');
  $('#mapNote').textContent='';
  const mapTxt=M.map?(MAPS[modeMap(M)]||{name:M.map}).name:L.mpk&&MAPS[L.mpk]?MAPS[L.mpk].name:'🎲 สุ่ม';
  const mapPick=M.map?'':`<div class="mpick">${['',...new Set([...RANDOM_MAPS,'forest',...Object.keys(MAPS).filter(k=>MAPS[k].fm||MAPS[k].pick)])].filter(k=>!MAP_OFF.has(k)&&!(MAP_LOBBY.has(k)&&!mapOkFor(k,L.mode))).map(k=>`<button type="button" class="mchip ${(L.mpk||'')===k?'on':''}" data-mappick="${k}" ${host?'':'disabled'} title="${k?esc(MAPS[k].d):'สุ่มทุกรอบ'}">${k?MAPS[k].name:'🎲 สุ่ม'}</button>`).join('')}</div>`;
  $('#modeCard').innerHTML=`<div class="k">โหมดที่เลือก</div><div class="n">${modeIcon(M)} ${modeTitle(M)}</div><div class="d">${M.d}</div>
    <div class="meta"><span>👥 ${M.min===M.max?M.min:M.min+'-'+M.max} คน</span><span>🗺️ ${mapTxt}</span>${M.team?'<span>⚔️ 2 ทีม</span>':''}</div>
    ${mapPick}
    ${M.team?`<div class="d" style="margin-top:8px">${host?'คลิกป้ายชื่อเพื่อนเพื่อย้ายทีม':'กด "สลับทีม" เพื่อย้ายทีม'}</div>`:''}`;
  $('#btnTeam').classList.toggle('hidden',!M.team);
  $('#btnStart').classList.toggle('hidden',!host);
  $('#lobbyWait').classList.toggle('hidden',host);
  const err=host?validate():'';
  $('#btnStart').disabled=!!err;
  $('#lobbyStatus').textContent=err||'';
  if(typeof hubLobby==='function')hubLobby();   // แผงห้องแบบใหม่ (js/62)
}

resize();
applyQuality();
buildWorld('castle');
loadAllMapData();
if(PLAYMAP)loadAllMapData().then(()=>{if(!MAPS[PLAYMAP]){toast('ไม่พบแผนที่ '+PLAYMAP);return;}$('#btnSolo').click();   // ค่าเริ่มต้น = ห้องฝึก (เดินดูอิสระ ไม่มีศัตรู)
  const t=setInterval(()=>{if(!(G&&G.ph==='lobby'&&NET.isHost))return;clearInterval(t);G.mode=new URLSearchParams(location.search).get('pm')||'train';G.mapPick=PLAYMAP;
    if(G.mode==='siege'&&plist().length<2){lobbyBotAdd('1',1,true);plist().forEach(p=>{p.lteam=p.id===NET.myId?0:1;});}   // siege test play: one defender bot, you attack
    broadcastLobby();hostStart();},150);});   // ข้อมูลแผนที่จากไฟล์ (เล็ก) — พร้อมให้สุ่ม/เลือกก่อนเริ่มเกม
setScreen('menu');
requestAnimationFrame(frame);
