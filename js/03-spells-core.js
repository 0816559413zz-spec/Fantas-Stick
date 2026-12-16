// Shield removed from the game (user 2026-11-23). Code kept; set false to bring it back.
const SHIELD_OFF=true;
// Out-of-combat regen (user 2026-11-23): no damage dealt or taken for `wait` s = heal `rate` HP/s.
const REGEN={wait:5,rate:15};
// Frost right-click Sword Guard (user 2026-11-23): only class with a guard. Front half-circle, blocks `block` of each hit
// into a guard worth `hp` damage (shieldE 0..100 = guard HP %), slow walk, can still attack. No time drain.
const FROST_GUARD={block:0.7,hp:150,phases:3,cd:6,reg:4};   // reg: guard HP/s refill when not blocking (user 2026-12-10, was ~6)   // cd: shared seconds between guard-phase enhances (user 2026-12-10, no spam)
   // block 70% from the front (user 2026-12-08, was 60%) • blocking `enh` damage in one guard = next swing is a big wave (js/04 p.frEnh)
const FROST_SWAP_T=1.3;   // Frost sword<->wand swap animation length (user 2026-11-25): host locks attacks/skills/dodge this long, js/34 plays the 3 beats
const shieldAllowed=p=>!SHIELD_OFF||p.pathIdx===1;   // shields are off except Frost Sword Guard (user 2026-12-03: Light shield removed too)
// =====================================================================
//  ระบบคาถาใหม่: สาย (path) × คาถา (spell) + สถานะ (status effects)
//  ผู้เล่นเลือก "สาย" 1 สาย → ได้เวทโบราณ (X) ของสายนั้น + จัดชุดคาถา Q/E/R/F (ใส่ได้เฉพาะคาถาของสายตัวเอง)
//  สตริงชุดคาถา "สาย.q.e.r.f" (ตัวเลข = index ใน SPELL_LIST ห้ามสลับลำดับ เพิ่มต่อท้ายเท่านั้น)
// =====================================================================
// ไอคอนคาถา: จาก game-icons.net (CC BY 3.0, เครดิตใน "คู่มือ" และ icons/CREDITS.md) ไฟล์อยู่ที่ icons/<id>.svg (Service Worker เก็บไว้เล่นออฟไลน์)
// เพิ่มไอคอนใหม่ = วางไฟล์ icons/<id>.svg (สีขาวล้วน) แล้วเพิ่ม id ใน ICONS • ICOALIAS = ใช้ไอคอนเดิมซ้ำ
const ICONS=new Set(['frostlunge','glacierwall','dsh_nature','orbshot','overload','stormaura','lshield','aimmode','verdantdraw','thornrush','leafveil','timberlance','stonemark','stonebarrage','terraisle','rockride','bouldershove','rocksurf','rampart','prismlance','radiantsovereign','thunderflash','healingtide','p_light','b_light','sh_light','dsh_light','crystalbond','crystalguard','shardvolley','empowerlight','sanctumcrystal','sunsiphon','veiledshard','p_darkness','b_darkness','sh_darkness','dsh_darkness','dk_mark','dk_chase','dk_waltz','dk_drain','dk_veil','dk_ult','w_featherwing','w_downburst','w_plume','w_sonic','w_tailwind','w_slipstream','p_water','b_water','sh_water','dsh_water','riptide','tidecaller','aquacage','abyssalbeam','moonwater','dragondeep','p_wind','b_wind','sh_wind','dsh_wind','aegisgale','windrift','vortexbind','voidspheres','featherwing','eyeofheaven','p_earth','b_earth','sh_earth','dsh_earth','cb_earth','tectoniccrush_sq','stonebreaker','mudswamp','tectoniccrush','dustburst','terraauger','wrath','b_frost','b_frost_m','b_hex','b_nature','b_pyro','b_storm','b_summon','blazeform','blinddust','bloom','colossus','cryoshell','darkness','dragonbreath','dsh_frost','dsh_pyro','dsh_storm','firesprite','frostaura','frostforge','glacierrend','godlightning','hexmark','ignitionsnap','kindle','legion','mirrorlegion','p_frost','p_hex','p_nature','p_pyro','p_storm','p_summon','permafrost','poisondart','railgun','ringofembers','sh_frost','sh_pyro','sh_storm','silencecurse','soulburst','soulsiphon','speedsiphon','spiritwolf','sporecloud','staticfield','stonegolem','stormorbs','terror','thornburst','thunderline','triplestrike','vinelash','wispheal','worldtree']);
const ICOALIAS={flamefist:'blazeform',frostforge:'glacierrend',darkmark:'dk_mark',darkchase:'dk_chase',darkwaltz:'dk_waltz',darkward:'dk_drain',darkveil:'dk_veil',darkrift:'dk_ult',featherwing:'w_featherwing',aegisgale:'w_downburst',windrift:'w_plume',eyeofheaven:'w_sonic',voidspheres:'w_tailwind',vortexbind:'w_slipstream',dragonfall:'dragonbreath',searinglance:'prismlance',stormdome:'staticfield'};   // Dragonfall ใช้ไอคอนมังกรเดิม • ลูกสายฟ้าโดมใช้ไอคอนโดมสายฟ้า
const hasIco=id=>ICONS.has(ICOALIAS[id]||id);
// URL เต็ม: ค่านี้ไปอยู่ใน CSS var(--u) ซึ่งเบราว์เซอร์จะอ่าน url() เทียบกับไฟล์ css/game.css ถ้าเป็นที่อยู่แบบสั้น
const ICOBASE=new URL('icons/',location.href).href;
function icoURL(id){id=ICOALIAS[id]||id;return ICONS.has(id)?ICOBASE+id+'.svg':'';}
const ICO={};
function icoTint(id,col,size){
  let o=ICO[id];
  if(!o){o=ICO[id]={img:new Image(),ready:false,t:{}};o.img.onload=()=>{o.ready=true;};o.img.src=icoURL(id);}
  if(!o.ready)return null;
  const k=col+size;if(o.t[k])return o.t[k];
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');
  g.drawImage(o.img,0,0,size,size);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,size,size);
  return o.t[k]=c;
}
function icoHTML(id,col,sz){return `<span class="ico" style="--u:url('${icoURL(id)}');--c:${col};width:${sz}px;height:${sz}px"></span>`;}
const PATHS=[
  {id:'pyro',n:'สายไฟ',ic:'🔥',col:'#ff6a2a',d:'สู้ได้ 2 ระยะ: ร่างปกติยิงไฟระยะกลาง แล้วเข้าร่างหมัดไฟไปบู๊ระยะใกล้ — เสี่ยงกว่าแต่แลกกับคิลและตำแหน่ง',combo:'ร่างปกติ: ลูกไฟ / Kindle / Ring of Embers (วงไฟขังศัตรู เดินผ่านติดไฟ + ช้า) โดนแล้วติดไฟ 3 วิ วิละ 2 (ไม่มีชั้น โดนซ้ำ = นับเวลาใหม่) • Flame Fist → ร่างหมัดไฟ 10 วิ โดนตีเบาลง 25% เดินเร็วขึ้น 20%: ต่อย 12 / 12 / พุ่ง 4 ม. ต่อยลงพื้น 25 (ศัตรูช้าลง) • พุ่งต่อย 20 + ไฟพัดข้างหลัง 12 • ฆ่าได้ = คูลดาวน์ร่างลด 5 วิ'},
  {id:'frost',n:'สายน้ำแข็ง',ic:'❄️',col:'#8fe0ff',d:'นักดาบน้ำแข็ง สลับประชิด/ไกลด้วย V — ดาเมจหลักจากดาบ ไกลไว้ติดสลอว์ เน้นคลุกวงใน ทนทาน ดาเมจต่อเนื่อง',combo:'ยิงปกติสะสมสลอว์ (สูงสุด 30%) → Permafrost/Frostbite Aura ซ้อนสลอว์ได้ถึง 80% → ฟันคอมโบจังหวะ 3 ฮีลตัวเอง • Frostforge อัปเกรดอาวุธ • Glacier Rend สร้างทางน้ำแข็ง/ภูเขาน้ำแข็งแล้วกระโดดฟาดลงมา'},
  {id:'storm',n:'สายสายฟ้า',ic:'⚡',col:'#ffe27a',d:'นักสู้ว่องไวแบบ Tracer — ลำสายฟ้าระยะประชิด Dash 3 ชาร์จทะลุศัตรู เก็บ Lightning stack (สูงสุด 5) ไปจ่ายสกิล',combo:'Dash ทะลุศัตรูเก็บสแต็กและเปิด BA เสริม • เส้นสายฟ้าเก็บสแต็ก • ใช้สแต็กยิงคลื่น วางโดม หรือเข้าใกล้เพื่อระเบิด Thunderbomb • ส่ง Lightning Mark ให้เพื่อนที่กำลังเข้าปะทะ'},
  // off:1 = ซ่อนไว้ก่อน (ผู้ใช้ 2026-10-21 "remove nature curse and summon for now") — โค้ดยังอยู่ เอากลับได้โดยลบ off:1
  {id:'nature',n:'สายธรรมชาติ',ic:'🌿',col:'#6fd57f',d:'ใช้แส้หนามและปลูกพืชเพื่อช่วยทีมคุมพื้นที่',combo:'ฟาดแส้เพื่อสั่งป้อมเลือกเป้าและส่งสปอร์ • เกี่ยวป้อมเพื่อเตรียมลูกถั่วใหญ่ • สลับดอกบัวระหว่างฮีลกับบัฟป้อม'},
  {id:'hex',off:1,n:'สายคำสาป',ic:'🌑',col:'#b57dff',d:'ตีตราแล้วคำสาปแรงขึ้น — ควบคุมฝูงชนตัวจริง',combo:'ตรามรณะก่อน → ปิดปาก/มืดบอด/หวาดกลัวนานขึ้นกับคนมีตรา → ดูดวิญญาณกินตราเป็นดาเมจ + ฟื้นเลือดเรา'},
  {id:'summon',off:1,n:'สายอัญเชิญ',ic:'🔮',col:'#ff9ad5',d:'เรียกสัตว์เวทมาช่วยสู้ แล้วจุดระเบิดวิญญาณ',combo:'เรียกหมาป่า/สไปรท์/ยักษ์ → วิญญาณพิทักษ์เสริมพลังสัตว์ที่อยู่ใกล้ • ยิงปกติโดนเป้าไหน สัตว์เวทพุ่งใส่เป้านั้น → ระเบิดวิญญาณจุดสัตว์ทั้งหมดเป็นระเบิดและฟื้นเลือด'}
];
const SPELL_LIST=[],SPELLS={};
function defSpell(path,o){o.path=path;o.i=SPELL_LIST.length;SPELL_LIST.push(o);SPELLS[o.id]=o;return o;}
const SLOTK=['q','e','r','f'],BRMAP={q:'fire',e:'stun',r:'push',f:'pull'};
const KITP={};
function parseKit(str){
  if(KITP[str])return KITP[str];
  // Arcade loadout (Castle Strike, notes/arcade-strike.md): 'a' + weapon path + 4 cards from ANY path (CARD_OK) — the path only gives the basic attack
  const arc=String(str||'')[0]==='a',a=String(str===undefined||str===null?'':str).replace(/^a/,'').split('.').map(Number);
  let path=Number.isInteger(a[0])&&a[0]>=0&&a[0]<PATHS.length?a[0]:0;
  if(!SPELL_LIST.some(x=>x.path===path&&!x.ult)||PATHS[path].off)path=0;
  const wt=arc&&Number.isInteger(a[5])&&WEAP[a[5]]?a[5]:0;   // arcade weapon type (js/09-weapons)
  const ids=[];
  if(arc){   // basic cards (js/09-cards): slot k must hold a card of CARD_SLOT[k]; missing/wrong = first free card of that category
    for(let k=0;k<4;k++){const i=a[k+1],S=Number.isInteger(i)&&SPELL_LIST[i];ids.push(S&&S.card===CARD_SLOT[k]&&!ids.includes(i)?i:null);}
    for(let k=0;k<4;k++)if(ids[k]===null){const c=CARDS[CARD_SLOT[k]].find(S=>!ids.includes(S.i));ids[k]=c?c.i:CARDS[CARD_SLOT[k]][0].i;}
  }else{
    // PATHS[path].def = ลำดับสกิลชุดเริ่มต้น (เช่นสายลม: Featherwing แทน Tailwind — ผู้ใช้ 2026-11-15) แล้วต่อด้วยลำดับเดิม
    const main=[...new Set([...(PATHS[path].def||[]).map(id=>SPELLS[id]&&SPELLS[id].i).filter(i=>i!==undefined),...SPELL_LIST.filter(x=>x.path===path&&!x.ult&&!x.retired).map(x=>x.i)])];
    for(let k=1;k<=4;k++){const i=a[k],S=Number.isInteger(i)&&SPELL_LIST[i];ids.push(S&&!S.ult&&!S.retired&&!PATHS[S.path].off&&!ids.includes(i)&&S.path===path?i:null);}
    for(let k=0;k<4;k++)if(ids[k]===null){const c=main.find(i=>!ids.includes(i));ids[k]=c!==undefined?c:SPELL_LIST.find(x=>!x.ult&&!x.retired&&!PATHS[x.path].off&&!ids.includes(x.i)).i;}
  }
  const k={path,ids,ult:SPELL_LIST.find(x=>x.path===path&&x.ult&&!x.retired).i};
  k.arc=arc;k.wt=wt;k.str=(arc?'a':'')+[path,...ids].join('.')+(wt?'.'+wt:'');
  return KITP[str]=k;
}
// Cards a loadout may hold (user 2026-12-05): only the basic cards of js/09-cards (S.card = 'atk'|'def'|'utl').
// The old class spells left the loadout (code kept). cardFor = can this card sit in slot `slot` (undefined = any slot)
function cardOk(S){return !!S&&!!S.card;}
function cardFor(S,slot){return cardOk(S)&&(slot===undefined||S.card===CARD_SLOT[slot]);}
// Path tick needed: the weapon path, or (arcade) a card of that path in the loadout
function hasPath(p,x){return p.pathIdx===x||!!(p.kp&&p.kp.has(x));}
function cardList(){return SPELL_LIST.filter(cardOk);}
// Arcade kit from a normal one (first visit): same weapon path + default basic cards
function arcKit(str){const k=parseKit(String(str||'0').replace(/^a/,''));return cleanKit('a'+k.path);}
function cleanKit(s){return parseKit(parseKit(s).str).str;}
function setKit(p,str){const old=p.pathIdx;p.fmode=0;p.orbs=0;p.orbBlk=0;p.kit=cleanKit(str);const k=parseKit(p.kit);p.pathIdx=k.path;p.kitIds=k.ids.map(i=>SPELL_LIST[i].id);p.ultId=SPELL_LIST[k.ult].id;p.kp=k.arc?new Set([k.path,...k.ids.map(i=>SPELL_LIST[i].path)]):null;if((p.wt|0)!==(k.arc?k.wt:0)&&typeof weaponReset==='function')weaponReset(p);p.wt=k.arc?k.wt:0;
  nkHpFix(p);
  if(old!==undefined&&old!==p.pathIdx&&G&&G.ph!=='lobby')pathReset(p);}
// เปลี่ยนสายกลางเกม (เมนูทดลอง): ล้างท่าค้างของสายเก่า — ไม่งั้นค้างลอยฟ้า (Wrath) / เดินไม่ได้ (Auger) / ร่างเทพค้าง
function pathReset(p){p.fheat=0;glReset(p);pyroTdmReset(p);stormOrbReset(p);nkReset(p);clearStatus(p);earthReset(p);windReset(p);waterReset(p);natureReset(p);lightReset(p,true);darkReset(p);Object.assign(p,{stS:null,stCd:0,god:0,clQ:null,cEmp:0,cEmpT:0,clT:0,xhp:0,sdome:null,stMarkAim:null,stPulse:0,stAllyMark:null,slnT:0,sorb:null,beam:0,sdHit:null,slam:false,slam3:null,frostCut:null,chg:0,dash:0,dashSp:0,trail:null,fpath:null,shieldOn:false});}

// ---------- สถานะ (ใช้ได้ทั้งผู้เล่นและศัตรู) ----------
const isBig=t=>t.isE&&(t.type==='troll'||t.type==='queen'||(EDEF[t.type]&&EDEF[t.type].boss));
// ผลคูณระยะเวลา CC: บอส/ตัวใหญ่ทนทาน • ผู้เล่นโดน CC ซ้ำใน 6 วิ จะสั้นลง (diminishing returns)
function ccScale(t){if(t.isE){const D=EDEF[t.type];return D.boss?0.25:isBig(t)?0.4:1;}return [1,0.6,0.35,0.2][Math.min(3,t.ccN|0)];}
function ccTouch(t){if(!t.isE){t.ccN=(t.ccN|0)+1;t.ccT=6;}}
function addStun(t,d){d*=ccScale(t);if(d<0.05)return;t.stun=Math.max(t.stun||0,d);ccTouch(t);}
function addRoot(t,d){d*=ccScale(t);if(d<0.05||t.rootImm>0)return;t.root=Math.max(t.root||0,d);t.rootImm=d+2;ccTouch(t);}
function addFreeze(t,d){
  if(t.frzImm>0)return;d*=ccScale(t);if(d<0.1)return;
  t.frz=Math.max(t.frz||0,d);t.stun=Math.max(t.stun||0,d);t.chl=0;t.frzImm=d+3;ccTouch(t);
  emit({k:'efx',z:'freeze',x:t.x,y:t.y,h:cH(t)});
}
function addSlow(t,f,d){f=Math.max(f,isBig(t)?0.7:0.3);if(!(t.slowT>0)||f<t.slowF)t.slowF=f;t.slowT=Math.max(t.slowT||0,d);}
function addChill(t,n){
  if(t.frz>0||t.chlImm>0)return;
  t.chl=(t.chl|0)+n;t.chlT=4;
  if(t.chl>=3){addFreeze(t,0.8);t.chl=0;t.chlImm=4;}
}
function ignite(t,src,time){
  if(t.chl>0||t.frz>0){ // ไฟ + เย็น = ละลาย: ดาเมจเพิ่ม ล้างความเย็น/น้ำแข็ง
    t.chl=0;t.chlT=0;if(t.frz>0){t.frz=0;t.stun=Math.min(t.stun||0,0.2);}
    emit({k:'efx',z:'melt',x:t.x,y:t.y,h:cH(t)});damage(t,6,src,'burn');
  }
  t.burn=Math.max(t.burn||0,time||3);if(!(t.bt>0))t.bt=1;t.burnSrc=src;   // Burning (ผู้ใช้ 2026-11-11): 3 วิ เผาทุก 1 วิ
}
// Shock (สายฟ้า, ผู้เล่นออกแบบ): โคลง/กล้องสั่นเบา + ใช้ Dash ไม่ได้ สูงสุด 0.3 วิ • ติดอยู่แล้วไม่ต่อเวลา • ไม่เพิ่มดาเมจ
const FX_SHOCK_CYAN=1<<20,FX_ONFIRE=1<<21;
function shock(t,src,d,fullDuration=false,god=G.players[src]?.god>0){
  const duration=fullDuration?(d||0.3):Math.min(0.3,d||0.3);
  if(t.shk>0&&(!fullDuration||t.shk>=duration))return;
  t.shk=duration;t.shkSrc=src;t.shkGod=god;
}
function knock(t,x,y,f){const dx=t.x-x,dy=t.y-y,d=Math.hypot(dx,dy)||1;if(isBig(t))f*=0.25;t.vx+=dx/d*f;t.vy+=dy/d*f;}
function addWard(p,abs,time,thorns){p.ward={abs,t:time,thorns:!!thorns};}
// สลอว์สายน้ำแข็ง (เป็น %): ยิงปกติสะสมสูงสุด 30 (ทางน้ำแข็งนับรวมในนี้) • ก้อนน้ำแข็งใหญ่ 60 • วงน้ำแข็ง +20 • ออร่า +20 • อัลติ 80 • รวมทุกอย่างไม่เกิน 80
function addFrostSlow(t,n){t.fsl=Math.min(FROSTV.slowMax,(t.fslT>0?(t.fsl|0):0)+n);t.fslT=FROSTV.slowT;}
function frostSlow(t){
  let b=Math.min(FROSTV.slowMax,(t.fslT>0?(t.fsl|0):0)+(t.fslP>0?FROSTV.slowPath:0));
  if(t.fslBigT>0)b=Math.max(b,FROSTF.v.slow);
  let s=b+(t.fslR>0?PERMA.v.slow:0)+(t.fslA>0?20:0);
  if(t.fslUltT>0)s=MIRROR.v.slow;
  return Math.min(Math.max(80,MIRROR.v.slow),s);
}
function moveMul(t){if(t.mlCast>0||t.pfW>0||t.pfZ)return 0;let m=1;const fs=frostSlow(t);if(fs>0)m*=1-fs/100;if(t.chl>0)m*=1-0.1*t.chl;if(t.slowT>0)m*=t.slowF;if(t.soAim)m*=stormOrbMove(t);if(t.soAura)m*=SAURA.v.run;if(t.nkCh||t.nkLV>0||t.nkTL)m*=nkMove(t);if(t.haste>0)m*=t.hasteF;if(t.blaze>0)m*=BLAZEF.v.spdUp;if(t.pfist>0)m*=FISTF.v.spd;if(t.fheat>0)m*=pyroHeatSpd(t);if(t.wtlT>0)m*=W_VO.tlUp;if(t.lgFiring&&t.pathIdx===LIGHTP)m*=LTV.baMove;if(t.lgEmp>G.time&&t.pathIdx===LIGHTP)m*=LT_EM.spd;if(t.lgSip)m*=LT_SC.move;return Math.max(t.wbsT>0?0.08:0.25,m)*(t.natureSlow>G.time?2/3:1)*(t.devSpd||1);}
// Burning (user 2026-12-09, no stacks): a hit sets the foe burning for BRN.t s at BRN.dps/s (ticks every 0.5 s);
//  another hit restarts the time but never makes it stronger. t.brn = 1 while burning (kept as a number for old readers)
const BRN={t:3,dps:2},BRN_MAX=1;
function addBurn(t,n,src){if(t.dead||!(n>0))return;const was=t.brn|0;t.brn=1;t.brnN=Math.round(BRN.t/0.5);t.brnSrc=src;if(!(t.brnTick>0))t.brnTick=0.5;if(!was)emit({k:'efx',z:'brn',x:t.x,y:t.y,h:cH(t)+0.8,n:1});}
// Extreme Burning (อัลติสายไฟ): เผา 8/วิ นาน 5 วิ (รวม 40)
function addOnFire(t,d,ev,src){if(t.dead)return;t.onF=Math.max(t.onF||0,d);t.onFEv=ev;t.onFTk=ev;t.onFSrc=src;addBurn(t,1,src);}
function addXBurn(t,src){t.xb=5;t.xbTick=0.5;t.xbSrc=src;}
function addPoison(t,src,n){t.psn=Math.min(3,(t.psn|0)+(n||1));t.psnT=4;t.psnSrc=src;if(!(t.psnTick>0))t.psnTick=0.8;}
function addSil(t,d){d*=ccScale(t);if(d<0.1)return;t.sil=Math.max(t.sil||0,d);ccTouch(t);}
function addFear(t,d,x,y){d*=ccScale(t);if(d<0.1)return;t.fear=Math.max(t.fear||0,d);t.fearX=x;t.fearY=y;ccTouch(t);}
function addBlind(t,d){d*=ccScale(t);if(d<0.1)return;t.bld=Math.max(t.bld||0,d);ccTouch(t);}
function addMark(t,d){t.mrk=Math.max(t.mrk||0,d);}
// รักษาเลือด: พิษและตรามรณะลดผลการรักษา
function healT(t,amt,src){
  amt*=Math.max(0,1-0.15*(t.psn|0))*(t.mrk>0?0.5:1);
  if(amt<0.5||t.hp>=t.maxHp)return;
  const a=Math.min(amt,t.maxHp-t.hp);t.hp+=a;if(src&&src!==t&&src.team===t.team&&G.players[src.id])ultPts(src,a*ULTG.heal);emit({k:'heal',x:t.x,y:t.y,h:(t.z||0)+2.2,n:Math.round(a),id:t.id});
}
function tickStatus(t,dt){
  if(t.naturePoison||t.natureWrap)natureStatus(t);
  if(t.brn>0){t.brnTick-=dt;if(t.brnTick<=0){t.brnTick+=0.5;damage(t,BRN.dps*0.5,t.brnSrc,'burn');if(--t.brnN<=0){t.brn=0;t.brnN=0;}}}   // a refresh never resets the tick clock (fast re-hits still burn)
  if(t.onF>0){t.onF-=dt;t.onFTk-=dt;if(t.onFTk<=0&&t.onF>0){t.onFTk=t.onFEv||1.5;addBurn(t,1,t.onFSrc);}}   // On Fire (อัลติไฟ): ดับไม่ได้
  if(t.xb>0){t.xb-=dt;t.xbTick-=dt;if(t.xbTick<=0){t.xbTick=0.5;damage(t,4,t.xbSrc,'burn');}}
  if(t.blaze>0)t.blaze-=dt;
  if(t.wtlT>0)t.wtlT-=dt;
  if(t.kindleT>0){t.kindleT-=dt;if(t.kindleT<=0)t.kindle=0;}
  if(t.fslT>0){t.fslT-=dt;if(t.fslT<=0)t.fsl=0;}
  for(const k of ['fslBigT','fslR','fslA','fslP','fslUltT','slip','ripT','ffT','wbsT'])if(t[k]>0)t[k]-=dt;
  if(t.heatT>0){t.heatT-=dt;if(t.heatT<=0)t.heat=0;}
  if(t.wallCd>0)t.wallCd-=dt;if(t.flare>0)t.flare-=dt;if(t.frostA>0)t.frostA-=dt;
  if(t.psnT>0){t.psnT-=dt;t.psnTick-=dt;if(t.psnTick<=0){t.psnTick=0.8;damage(t,2*(t.psn|0),t.psnSrc,'burn');}if(t.psnT<=0)t.psn=0;}
  if(t.fear>0)t.fear-=dt;if(t.bld>0)t.bld-=dt;if(t.mrk>0)t.mrk-=dt;if(t.drCd>0)t.drCd-=dt;
  if(t.dr){t.dr.t-=dt;if(t.dr.t<=0)t.dr=null;}
  if(t.slowT>0)t.slowT-=dt;if(t.shk>0)t.shk-=dt;if(t.boltDown>0)t.boltDown-=dt;if(t.frz>0)t.frz-=dt;if(t.sil>0)t.sil-=dt;
  if(t.chlT>0){t.chlT-=dt;if(t.chlT<=0)t.chl=0;}
  if(t.frzImm>0)t.frzImm-=dt;if(t.chlImm>0)t.chlImm-=dt;if(t.rootImm>0)t.rootImm-=dt;
  if(t.ccT>0){t.ccT-=dt;if(t.ccT<=0)t.ccN=0;}
  if(t.haste>0)t.haste-=dt;if(t.ovc>0)t.ovc-=dt;
  if((t.isE||t.isM)&&t.root>0)t.root-=dt;
  if(t.ward){t.ward.t-=dt;if(t.ward.t<=0)t.ward=null;}
}
function clearStatus(t){for(const k of ['wbsT','slowT','shk','frz','sil','chl','chlT','frzImm','chlImm','rootImm','ccT','ccN','haste','ovc','burn','psn','psnT','fear','bld','mrk','heat','heatT','flare','frostA','wallCd','brn','brnT','brnN','brnX','xb','onF','novaT','mlCast','blaze','kindle','kindleT','hover','fsl','fslT','fslBigT','fslR','fslA','fslP','fslUltT','slip','ripT','ffT','cryo','auraT','mirror','xhp','slideT','grT','breath','dfall','snapT','colos','dchg','mudT','sbk'])t[k]=0;t.dchgOn=false;t.ward=null;t.dr=null;}
function fxMask(t){return (t.stun>0?1:0)|(t.burn>0?2:0)|((t.chl>0||t.slowT>0||frostSlow(t)>0)?4:0)|(t.frz>0?8:0)|(t.shk>0?(16|(t.shkGod?FX_SHOCK_CYAN:0)):0)|(t.root>0?32:0)|(t.sil>0?64:0)|(t.ward?128:0)|(t.haste>0?256:0)|(t.ovc>0?512:0)|(t.psn>0||t.naturePoison?1024:0)|(t.fear>0?2048:0)|(t.bld>0?4096:0)|(t.mrk>0?8192:0)|(t.dr?16384:0)|((t.heat>0||t.brn>0)?32768:0)|((t.flare>0||t.kindle>0)?65536:0)|(t.blaze>0?131072:0)|(t.xb>0?262144:0)|(t.mudT>0||t.mudD>0?524288:0)|(t.onF>0?FX_ONFIRE:0);}

// ---------- วัตถุในสนามที่คาถาสร้าง: โซน / ฟ้าผ่าหน่วงเวลา / กำแพง / ช่องร่ายต่อเนื่อง ----------
function foesIn(team,x,y,r,hMax,hMin){   // hMin (high ground fix 2026-11-27): skip foes below the effect (e.g. street under a roof AoE)
  const out=[];
  for(const t of foesOf(team)){const z=t.isE?(t.h||0):(t.z||0);if(Math.hypot(t.x-x,t.y-y)<r+(t.r||PR)&&z<(hMax||4)&&(hMin==null||z>=hMin))out.push(t);}
  return out;
}
// ดาเมจวง: โล่/อมตะบล็อกทั้งดาเมจและสถานะ
// โล่บางสาย (เช่นโล่อัศวินน้ำแข็ง) กันได้เฉพาะด้านหน้า 120°
// z = ความสูงต้นทาง (ม.) • โล่ที่ aim3d (สายลมตอนบิน/ร่อน) หันตามเป้าเล็ง 3 มิติ: กันได้ทุกทิศที่เล็งไป รวมบน/ล่าง (ผู้ใช้ 2026-11-10)
const SHIELD_BREAK_LOCK=5;
// Frost guard never fully blocks (it only soaks part of a hit in damage()) → frostGuardFaces
function shieldFaces(t,x,y,z){return t.pathIdx===1?false:shieldFacesRaw(t,x,y,z);}
function frostGuardFaces(t,x,y,z){return t.pathIdx===1&&shieldFacesRaw(t,x,y,z);}
function shieldFacesRaw(t,x,y,z){
  if(!t.shieldOn||t.pathIdx===DARKP)return false;
  const B=PBASIC[t.pathIdx|0];
  if(B&&B.front&&x!=null){const A=B.frontA||Math.PI/3;
    if(B.aim3d&&B.aim3d(t)){const ap=t.pathIdx===1?frostShieldPitch(t):(B.shieldPitch?.(t)??clamp((t.inp&&t.inp.ap)||0,-1.5,1.5)),c=Math.cos(ap),ax=c*Math.cos(t.ang),ay=c*Math.sin(t.ang),az=Math.sin(ap);
      const dx=x-t.x,dy=y-t.y,dz=z!=null?(z-((t.z||0)+1.2))*20:0,L=Math.hypot(dx,dy,dz);if(L<1)return true;
      return Math.acos(clamp((dx*ax+dy*ay+dz*az)/L,-1,1))<=A;}
    return Math.abs(angDiff(Math.atan2(y-t.y,x-t.x),t.ang))<=A;}
  return true;
}
function aoeHit(p,t,dmg,fn,noFlash=false,impact){
  if(darkOrbImmune(t))return false;
  const blocked=!t.isE&&(shieldFaces(t,p.x,p.y,p.z!=null?p.z+1.2:null)||t.inv>0);
  damage(t,dmg,p.id,'aoe',noFlash,impact);
  if(!blocked&&fn)fn(t);
  return !blocked;
}
function addZone(o){
  const z=Object.assign({id:++G.zid,tt:0.05,tick:0.5},o);z.max=z.t;G.zones.push(z);
  emit({k:'zn',id:z.id,x:z.x,y:z.y,r:z.r,t:z.t,z:z.kind,h:z.h||0});
  return z;
}
function updateZones(dt){
  for(const z of G.zones){
    z.t-=dt;z.tt-=dt;
    if(z.tt<=0&&z.t>0){
      z.tt=z.tick;
      if(z.hit)for(const t of foesIn(z.team,z.x,z.y,z.r,(z.h||0)+3.2,(z.h||0)-1.5)){if(!t.isE&&t.inv>0)continue;z.hit(t,z);}
      if(z.allyHit)for(const q of plist())if(q.team===z.team&&q.alive&&!q.downed&&Math.hypot(q.x-z.x,q.y-z.y)<z.r+PR)z.allyHit(q,z);
    }
  }
  G.zones=G.zones.filter(z=>z.t>0);
}
function addStrike(o){G.strikes.push(Object.assign({},o));emit({k:'tele',x:o.x,y:o.y,r:o.r,t:o.t,col:o.col});}
function updateStrikes(dt){for(const s of G.strikes){s.t-=dt;if(s.t<=0){s.done=1;s.fn(s);}}G.strikes=G.strikes.filter(s=>!s.done);}
function addWall(o){const w=Object.assign({id:++G.zid,hgt:7},o);G.walls.push(w);return w;}
function updateWalls(dt){
  for(const w of G.walls){
    if(w.wood&&w.hp>0)natureWallTick(w,dt);
    w.t-=dt;
    if(w.hp>0&&w.t>0)continue;
    w.dead=1;
    if(w.wood)natureEmit('wall_end',w,{a:w.a,broke:w.hp<=0,burn:w.burn.map(b=>b.total>0)});
    else emit({k:'efx',z:'wallbreak',x:w.x,y:w.y,r:w.r});
  }
  G.walls=G.walls.filter(w=>!w.dead);
}
function updateChan(dt){
  for(const c of G.chan){c.t-=dt;c.tt-=dt;const p=G.players[c.owner];if(!p||!p.alive||p.downed||(c.stun&&p.stun>0)){c.t=0;if(p&&c.stun)p.breath=0;continue;}if(c.tt<=0){c.tt=c.tick;c.fn(c,p);}}
  G.chan=G.chan.filter(c=>c.t>0);
}
function updateSpells(dt){updateStorm(dt);updateEarth(dt);updateWind(dt);updateWater(dt);updateZones(dt);updateFirePaths(dt);efsTick(dt);updateStrikes(dt);updateWalls(dt);natureUpdate(dt);updateChan(dt);updateERings(dt);updateIces(dt);updateWaves(dt);updateGlaciers(dt);updateBldg(dt);}
// จุดเล็งของคาถาวางพื้น: ถ้ามีศัตรูอยู่ในแนวเล็งให้วางที่ตัวมัน ไม่งั้นวางที่ระยะ 75% ของพิสัย
// High ground (user 2026-11-27): height (like p.z) of the surface under a ground-aimed spot — roofs, platforms and
// Terra Isles count. Uses the crosshair hit height (inp.gw) near the crosshair point, a foe standing there, else the
// highest floor up to the caster's level (refZ).
function surfH(p,x,y,refZ){const i=p&&p.inp;let ref=refZ!=null?refZ:((p&&p.z)||0)+1.2;
  if(i&&!p.bot&&Number.isFinite(i.gw)&&i.gx>=0&&Math.hypot(i.gx-x,i.gy-y)<40)ref=Math.max(ref,i.gw-(TERR?terrT(x,y):0)+0.3);
  if(p)for(const t of foesOf(p.team))if(Math.hypot(t.x-x,t.y-y)<60){const z=t.isE?(t.h||0):(t.z||0);if(z+0.5>ref)ref=z+0.5;}
  return groundH(x,y,ref);}
function aimPoint(p,range,clip=true){
  // ผู้เล่นจริง: วางตรงจุดที่เป้ากลางจอชี้พื้น (ไม่เกินพิสัย)
  if(p.inp&&!p.bot&&p.inp.gx>=0&&typeof p.inp.ah==='number'){const dx=p.inp.gx-p.x,dy=p.inp.gy-p.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,range/d),o={x:clamp(p.x+dx*k,40,MW-40),y:clamp(p.y+dy*k,40,MH-40)};return clip?aimWall(p,o):o;}
  let best=null,bs=1e9;
  for(const t of foesOf(p.team)){
    const dx=t.x-p.x,dy=t.y-p.y,dd=Math.hypot(dx,dy);if(dd>range||dd<1)continue;
    const da=Math.abs(angDiff(Math.atan2(dy,dx),p.ang));if(da<0.35&&da+dd/4000<bs){bs=da+dd/4000;best=t;}
  }
  const o=best?{x:best.x,y:best.y}:{x:p.x+Math.cos(p.ang)*range*0.75,y:p.y+Math.sin(p.ang)*range*0.75};
  o.x=clamp(o.x,40,MW-40);o.y=clamp(o.y,40,MH-40);return clip?aimWall(p,o):o;
}
// จุดวางสกิลอยู่หลังผนังบ้าน/ตึก (เส้นจากอกผู้ใช้ถึงจุดนั้นชนผนัง) → ย้ายมาวางหน้าผนัง — ไม่วางทะลุตึก
function aimWall(p,o){const c=aimClip(p.x,p.y,(p.z||0)+1.2,o,PR+6);return {x:c.x,y:c.y};}

// ---------- ตัวช่วยคอมโบ (ทุกสายใช้หลักเดียวกัน: ตั้งต้น → ต่อยอด → ปิดจบ) ----------
// สายไฟ = ความร้อน (heat 0-3) • สายน้ำแข็ง = ความเย็น (chl) • สายฟ้า = ช็อต (shk) • ธรรมชาติ = พิษ (psn) • คำสาป = ตรา (mrk) • อัญเชิญ = สัตว์เวท
const ROLE_N={builder:'ตั้งต้น',control:'คุมสนาม',finisher:'ปิดจบ',utility:'เสริม',summon:'อัญเชิญ',ult:'เวทโบราณ'};
function takePoison(t){const n=t.psn|0;t.psn=0;t.psnT=0;return n;}

// ---------- ความสามารถพื้นฐาน (คลิกซ้าย) ของแต่ละสาย: สะสมสถานะตั้งต้นให้เองทุกๆ N ครั้งที่ยิงโดน ----------
const PBASIC=[
  {id:'b_pyro',type:'spark',n:'ลูกไฟ',d:'คลิกซ้าย = ยิงลูกไฟ 7 ดาเมจ ทุก 0.7 วิ ระยะ ~20 ม. (กดค้าง = ยิงรัว) • คลิกขวา = Hot Arm: แขนซ้ายต่อยหมัดไฟ 2.5 ม. 25 ดาเมจ ใช้ 1 stack (สูงสุด 3) • stack เต็ม = stack พิเศษ ใช้เป็นหมัดสุดท้าย: ชาร์จ 0.4 วิ หมัดไฟ 5 ม. 40 ดาเมจ ผลักถอย (เล็งใกล้ตัวศัตรู ~2.5 ม. ลูกไฟเลี้ยวเข้าหา • ศัตรูเดินอยู่: เล็งดักหน้าคร่าว ๆ ก็โดน เล็งที่ตัว = เดินหลบได้) • ร่างหมัดไฟ (Flame Fist): คลิกซ้าย = ต่อย 12 / 12 แล้วหมัดที่ 3 ต่อยลงพื้น วง 5 ม. 25 ดาเมจ + ศัตรูช้าลง 25% 1 วิ • คลิกขวา = ไม่มี',
    dsd:'พุ่ง (Shift): กดค้างชาร์จ (สูงสุด 4 วิ ห้ามขยับ ยิ่งชาร์จยิ่งย่อตัวต่ำ) ปล่อย = ระเบิดดันตัวพุ่ง 150-1100 อมตะระหว่างพุ่ง คูลดาวน์ 3 วิ',
    hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');},   // Fire v2 (user 2026-12-15): no Burning on the basic shot
    tick:pyroBasic,dash:pyroDash,noShield:()=>true},   // no shield (user 2026-11-30)
  {id:'b_frost',type:'icicle',n:'ดาบน้ำแข็ง / แท่งน้ำแข็ง',d:'กด V สลับโหมด • ประชิด: ดาบน้ำแข็งคอมโบ 15/15/20 ระยะ ~120 จังหวะ 3 ฮีล 20 ต่อศัตรูที่โดน • คลิกขวาค้าง = ยกดาบกัน 70% ด้านหน้า กันได้ 33 ดาเมจ (1/3 การ์ด) = ดาบเรืองแสง ตีครั้งถัดไปเป็นจังหวะ 3 ทันที (คลื่นดาบใหญ่ + ฮีล) เดินได้ระหว่างฟัน • ไกล: แท่งน้ำแข็ง 7 ดาเมจ ทุก 0.3 วิ ระยะ ~700 ช้าลง +10% (สูงสุด 30%) • อยู่สูงกว่า ~4 เมตร + ฟัน = กระโดดฟาดลงพื้น 30',
    shd:'การ์ดดาบ (คลิกขวาค้าง): ยกดาบขวางหน้า กันครึ่งวงหน้า ลดดาเมจ 60% เข้าการ์ด (รับได้ 100) เดินช้า ฟันได้ • เดิม: โล่อัศวินน้ำแข็ง: กันเฉพาะด้านหน้า 120° ยกได้นานกว่าปกติ 2 เท่า ฟันดาบระหว่างยกโล่ได้ (ช้าลง) • Parry = ฟันครั้งต่อไปใน 1.5 วิ เป็นจังหวะ 3 ทันที',dsd:'ไถลน้ำแข็ง (Shift) 5 วิ เร็ว +80% (ลื่น หยุดทันทีไม่ได้) ทิ้งทางน้ำแข็ง 4 วิ: ศัตรูเดินทับช้า +10% และลื่น เราเดินทับเร็ว +20% • คูลดาวน์ 6 วิหลังไถลจบ',
    front:true,frontA:Math.PI/2,aim3d:()=>true,shDrain:0,shieldSwing:true,
    hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');addFrostSlow(t,FROSTV.icicleSlow);},
    tick:frostBasic,onParry:p=>{p.ripT=1.5;},dash:frostDash},
  {id:'b_storm',type:'pb2',n:'ลำสายฟ้า / สายฟ้าสามเหลี่ยม',d:'กดค้าง = ลำสายฟ้า (แบบ Winston) ระยะ 300 ล็อกทุกคนในกรวยหน้าอัตโนมัติ คนละ 3 ดาเมจ ทุก 0.4 วิ • ได้ Lightning stack ใหม่ = กดยิงครั้งถัดไปฟาดสายฟ้าจากฟ้าเป็นสามเหลี่ยมด้านหน้า (ยาว 250 ปลายกว้าง 120) 20 ดาเมจ + Shock',
    shd:'โล่สายฟ้า: คลิกขวา = ฟ้าผ่าลงตัวเรา เปิดโล่ 3 วิ ดูดซับดาเมจทุกอย่าง เดินได้ปกติ • คลิกขวาอีกครั้ง / ครบ 3 วิ / ดูดเกิน 90 = ระเบิดรัศมี 150 ดาเมจครึ่งหนึ่งของที่ดูด (สูงสุด 30) + Shock • ระเบิดโดน = +1 stack • ไม่ได้ดูดอะไร = ไม่ระเบิด • คูลดาวน์ 10 วิ',dsd:'Dash 3 ชาร์จ (ฟื้นชาร์จละ 3 วิ) พุ่ง 220 ทะลุศัตรู คนละ 10 ดาเมจ • ทะลุโดน = +1 Lightning stack • ติด Shock = Dash ไม่ได้',
    hit(pr,t){const wave=pr.type==='swave',hp=t.hp;damage(t,pr.dmg,pr.owner,'proj',wave);if(wave&&t.hp<hp)stormWaveMark(pr.owner,t,true,pr.stGod);},tick:stormBasic,dash:stormDash},
  {id:'b_nature',type:'pb3',n:'แส้หนาม',d:'ฟาดทุกเป้าในกรวยหน้า 120° ระยะ 280 หน่วย ดาเมจ 10 คลิกซ้ำหรือกดค้างเพื่อฟาดกลับ แล้วพัก 1 วิ',
  shd:'โล่ 150 HP เถาหนามฟาดศัตรูในระยะ 260 หน่วย ครั้งละ 2 คน คนละ 10 ดาเมจ ทุก 0.9 วิ',
  dsd:'2 ชาร์จ (6 วิ/ชาร์จ) • เกี่ยวศัตรู = ดึงเข้าหาเรา หนามมัดเดินไม่ได้ ชาร์จคืนใน 3 วิ • เกี่ยวเพื่อน/พืช = พุ่งเข้าหา • หลัง Dash แส้ถัดไปชูไม้ หนามพุ่งเป็นเส้น 30 ดาเมจ ช้าลง 40% 1.5 วิ',shMul:100/150,dash:natureDash,
  onBlock:p=>natureEmit('shield_block',{x:p.x,y:p.y,h:p.z+1.1},{a:p.ang,id:p.id})},
  {id:'b_hex',type:'pb4',n:'ประกายคำสาป',d:'ยิงโดนทุกๆ 3 ครั้ง = ตีตรา 2 วิ (ถ้ายังไม่มีตรา)',hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');const o=G.players[pr.owner];if(o&&(o.bc=(o.bc|0)+1)%3===0&&!(t.mrk>0))addMark(t,2);}},
  {id:'b_summon',type:'pb5',n:'ลูกวิญญาณ',d:'ยิงโดนเป้าไหน สัตว์เวททุกตัวจะหันไปโจมตีเป้านั้นนาน 4 วิ',hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');const o=G.players[pr.owner];if(o){o.focusT=t;o.focusUntil=G.time+4;}}}
];
PBASIC.forEach(b=>{SPELLS[b.id]=b;});
