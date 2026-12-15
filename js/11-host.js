// =====================================================================
//  ฝั่งโฮสต์: สถานะเกมทั้งหมดคำนวณที่นี่ (server-authoritative)
// =====================================================================
let G=null,EVL=[],EVN=[],hostLast=0,tickN=0;
function emit(ev){EVL.push(ev);if(NET.online)EVN.push(ev);}
function feed(text){G.feed.push({text,t:G.time});if(G.feed.length>20)G.feed.shift();}
function banner(text,t=2.5){G.banner={text,t};}
function plist(){return G.order.map(id=>G.players[id]).filter(Boolean);}
function cleanName(n){n=String(n||'').trim().slice(0,16);return n||'พ่อมด';}

const SKBUF=/[?&]nobuf/.test(location.search)?0:0.18;   // skill press buffer seconds (js/11 input, review P1-3); ?nobuf = off (A/B test)
function freshStats(){
  return {lst:0,emp:0,orbs:0,orbBlk:0,dch:3,stS:null,stCd:0,god:0,sdome:null,sdW:0,stMarkAim:null,stPulse:0,stAllyMark:null,slnT:0,sorb:null,beam:0,hp:PLAY.hp,maxHp:PLAY.hp,alive:true,downed:false,revive:0,respawn:0,vx:0,vy:0,ang:0,z:0,vz:0,jumpAir:false,airPose:0,fly:false,flyCd:0,root:0,
    cd:{basic:0,q:0,e:0,r:0,f:0,dodge:0},cdMax:{basic:1,q:1,e:1,r:1,f:1,dodge:1},
    shieldOn:false,shieldE:100,shieldT:0,shieldBroken:0,dash:0,dashX:0,dashY:0,inv:0,stun:0,burn:0,bt:0,burnSrc:null,
    ult:0,kills:0,deaths:0,assists:0,dmgDealt:0,dmgTaken:0,lastHit:null,bo:null,picked:true,taken:[],dfall:null,
    buffs:{dmg:1,cdr:1,spd:1,life:0,shReg:1,ult:1}};
}
function newPlayer(id,name,color,lk){
  return Object.assign({id,name,color,lk,kit:'0',kitIds:[],ultId:'inferno',team:0,lteam:0,x:800,y:500,inp:emptyInput(),last:{}},freshStats());
}
// double jump (user 2026-12-08): once per airtime, players only; the wave is visual only (no damage)
function djOk(p){const gh=groundH(p.x,p.y,p.z);return !p.bot&&p.alive&&!p.downed&&p.z>gh+(p.pathIdx===LIGHTP?LTV.baFloat+0.3:0.3)&&!(p.stun>0)&&!(p.root>0)&&!(p.cryo>0)&&!(p.mudT>0)&&!(p.mudD>0)&&!p.wr&&!p.dchgOn&&!(p.colos>0)&&!p.fly&&!p.ldg&&!p.esurf&&!p.eFlip&&!p.slam&&!(p.hover>0)&&!(p.rgT>0)&&!(p.jpT>0)&&!p.wfw&&!(p.dash>0)&&!p.gh&&!p.dfall&&!(p.boltDown>0)&&!(p.dark?.waltzUntil>G.time);}
function emptyInput(){return {u:0,d:0,l:0,r:0,ax:0,ay:0,ap:0,fire:0,sh:0,jh:0,ch:0,dh:0,c:{q:0,e:0,r:0,f:0,sp:0,x:0,b:0,v:0,jp:0,g:0}};}
// กรอบรูปโปรไฟล์ที่ส่งมา: ต้องเป็นกรอบที่มีจริง ไม่งั้นใช้กรอบเริ่มต้น
function frameOk(f){f=String(f||'');return typeof BORDERS!=='undefined'&&BORDERS.some(q=>q.id===f)?f:'b_def';}
function addPlayer(id,name,color,lk,kit,ld){
  // หน้าตา: ไม่ส่งมา (บอท) = สุ่มจาก id / สีประจำตัวมาจากสีบ้านเสมอ
  lk=lookStr(parseLook(lk||lookStr(randLook(hashStr(id)))));LOOKS[id]=lk;color=houseColor(lk);
  const p=newPlayer(id,name,color,lk);p.kitN=cleanKit(String(kit||'0').replace(/^a/,''));p.ldK=ld?cleanKit(ld):null;setKit(p,kitFor(p));
  const ps=plist(),t0=ps.filter(q=>q.lteam===0).length;
  p.lteam=t0<=ps.length-t0?0:1;
  G.players[id]=p;G.order.push(id);
  return p;
}
function initHostLobby(mode){
  G={mode,map:MODES[mode].map||'castle',ph:'lobby',players:{},order:[],proj:[],en:[],feed:[],time:0,pid:0,eid:0,wave:0,round:1,rw:{},teamScore:[0,0],timer:0,banner:null,result:null,queue:[],escale:1,espd:1};
  const me=addPlayer(NET.myId,myName(),myColor,lookStr(myLook),myKit,myLd);
  me.inp=INPUT;me.fr=myFrame();
  broadcastLobby();
  setScreen('lobby');
}
function lobbyMsg(){return {t:'lobby',ph:G.ph,mode:G.mode,map:G.map,mpk:G.mapPick||'',code:NET.code,online:NET.online,host:NET.myId,players:plist().map(p=>({id:p.id,n:p.name,c:p.color,lk:p.lk,kt:p.kit,tm:p.lteam,fr:p.fr||'b_def',b:p.ai?1:0,lv:p.ai?p.ai.lv:undefined,rd:p.rd?1:0,sq:p.sq,sl:sqLeader(p)?1:0,inv:p.sqInv||null})),sqk:Object.keys(G.sqLock||{})};}   // b = บอท (js/15-bot)
// Lobby team switch: v = 0/1 joins that team (refused when it is full), undefined = toggle (user 2026-12-03)
function lobbyTeam(p,v){const t=v===undefined?p.lteam^1:v?1:0;if(t===p.lteam)return;const M=MODES[G.mode],n=plist().filter(q=>q.lteam===t).length;if(M.team&&n>=(M.tmax||3)){if(p.id===NET.myId)toast('ทีมนั้นเต็มแล้ว');else{const c=NET.conns.get(p.id);try{c&&c.send({t:'toast',m:'ทีมนั้นเต็มแล้ว'});}catch(e){}}return;}p.lteam=t;p.sq=-1;p.sqInv=null;broadcastLobby();}
function broadcastLobby(){kitModeFix();sqFix();const m=lobbyMsg();sendAll(m);onLobby(m);}

const INPN=['ax','ay','ah','ap','gx','gy','mx','my'];
function hostOnData(conn,d){
  if(!d||!G)return;
  const id=conn.pid||conn.peer;   // pid = ตัวละครเดิมที่ต่อกลับเข้ามา (เน็ตหลุดแล้ว id ใหม่)
  if(d.t==='pi'){try{conn.send({t:'po',c:d.c});}catch(e){}return;}   // ปิง: ตอบกลับทันที
  if(d.t==='hello'){netDeltaReset();   // คนต่อเข้ามา: snapshot ถัดไปส่งสถานะของพังได้แบบเต็ม
    const reject=r=>{try{conn.send({t:'reject',r});}catch(e){}setTimeout(()=>conn.close(),600);};
    const tok=String(d.tok||'').slice(0,16);
    // ต่อกลับเข้าห้อง: token เดิม (เก็บใน sessionStorage ของแท็บ) → ผูกกับตัวละครเดิม ไม่ต้องเริ่มใหม่
    const old=tok&&plist().find(q=>q.tok===tok&&q.id!==NET.myId);
    if(old){conn.pid=old.id;NET.conns.set(old.id,conn);old.awayT=0;conn.send({t:'welcome',id:old.id});toast(old.name+' ต่อกลับเข้าห้องแล้ว');if(G.ph!=='lobby')feed('📶 '+old.name+' กลับมาแล้ว');broadcastLobby();return;}
    if(G.players[id]){conn.send({t:'welcome',id});return;}
    if(G.ph!=='lobby')return midJoin(conn,id,d,tok,reject);   // hello ซ้ำ: อย่าเพิ่มคนเดิมซ้ำ (ไม่งั้นตัวเดินเร็ว 2 เท่า)
    if(humans().length>=ROOM_MAX)return reject(`ห้องเต็มแล้ว (สูงสุด ${ROOM_MAX} คน)`);
    if(plist().length>=ROOM_MAX){const b=lobbyBots().pop();if(b)hostRemove(b.id);}   // ห้องเต็มเพราะบอท = ให้ที่เพื่อน
    NET.conns.set(id,conn);
    const p=addPlayer(id,cleanName(d.name),null,String(d.look||'').slice(0,40),String(d.kit||'').slice(0,24),String(d.ld||'').slice(0,30));p.tok=tok;p.fr=frameOk(d.fr);
    conn.send({t:'welcome',id});
    toast(p.name+' เข้าห้องแล้ว');
    broadcastLobby();
    return;
  }
  if(d.t==='chat'){chatRelay(id,d.m);return;}
  if(d.t==='emo'){emoHost(id,d.e);return;}
  const p=G.players[id];if(!p)return;
  if(d.t==='in')frzIn(conn,p);
  if(d.t==='in'&&d.i&&d.i.c&&typeof d.i.c==='object'){const i=d.i;for(const k of INPN)if(i[k]!==undefined&&!Number.isFinite(i[k]))delete i[k];p.inp=i;}   // ค่าเล็งที่ไม่ใช่ตัวเลข = ตัด (กัน NaN ลามทั้งเกม)
  else if(d.t==='team'&&G.ph==='lobby')lobbyTeam(p,d.v);
  else if(d.t==='back'&&G.ph==='over'){(G.backV||(G.backV={}))[p.id]=1;}   // over screen: guest wants the waiting room (js/80 obTick)
  else if(d.t==='ready'&&G.ph==='lobby'){p.rd=!!d.v;broadcastLobby();}   // waiting room ready tag (js/62 hubLobby)
  else if(d.t==='sq'&&G.ph==='lobby')sqCmd(p,d);
  else if(d.t==='kit'&&(G.ph==='lobby'||G.mode==='train')){p.kitN=cleanKit(String(d.k||'').slice(0,24).replace(/^a/,''));if(d.ld)p.ldK=cleanKit(String(d.ld).slice(0,30));setKit(p,kitFor(p));broadcastLobby();}
  else if(d.t==='tr')trCmd(p,d);
  else if(d.t==='pick')hostPick(p,d.i|0);
  else if(d.t==='vote')hostVote(p,d.v);
}
function hostDrop(id,conn){
  if(conn&&NET.conns.get(id)!==conn)return;   // conn เก่าที่ปิดช้า (คนนี้ต่อใหม่ไปแล้ว)
  NET.conns.delete(id);
  if(G&&G.spec&&G.spec[id]){delete G.spec[id];return;}
  if(!G||!G.players[id])return;
  // หลุดกลางเกม: เก็บตัวละครไว้ 30 วิ (ยืนนิ่ง อมตะ) รอต่อกลับ — เกิน 30 วิค่อยลบ (updatePlayer)
  if(G.ph!=='lobby'&&G.ph!=='over'&&!G.players[id].awayT){const p=G.players[id];p.awayT=30;p.inp=emptyInput();feed('📶 '+p.name+' เน็ตหลุด — รอต่อกลับ 30 วิ');broadcastLobby();return;}
  hostRemove(id);
}
function hostRemove(id){
  if(!G||!G.players[id])return;NET.conns.delete(id);
  lightReleaseAlly(G.players[id]);
  if(G.players[id].lgA)lightUnlink(G.players[id]);
  if(G.players[id].lgUlt)lightUltEnd(G.players[id],false,false);
  const name=G.players[id].name,ai=G.players[id].ai;
  delete G.players[id];G.order=G.order.filter(x=>x!==id);
  if(!ai)toast(name+' ออกจากห้อง');
  if(G.ph!=='lobby'&&G.ph!=='over'){
    if(!ai)feed('🚪 '+name+' ออกจากเกม');
    if(G.mode==='imp')impCheck();
    else if(G.mode!=='coop'&&G.mode!=='train'&&G.mode!=='race'&&plist().length<2)endMatch();
  }
  broadcastLobby();
}

function validate(){
  if(devSoloOk())return '';   // Dev Mode: start any mode with 1 human (js/77)
  if(!hostModeEnabled(G.mode))return 'โหมดนี้ปิดชั่วคราว — เลือกโหมดอื่นก่อนเริ่มเกม';
  const ps=plist(),M=MODES[G.mode];
  if(lobbyBots().length&&!BOT_MODES.includes(G.mode))return 'โหมดนี้บอทยังเล่นไม่เป็น — ลบบอทออกก่อน';
  if(ps.length<M.min)return `โหมดนี้ต้องมีผู้เล่นอย่างน้อย ${M.min} คน (เพิ่มบอทได้)`;
  if(ps.length>M.max)return `โหมดนี้เล่นได้สูงสุด ${M.max} คน`;
  if(M.team){
    const a=ps.filter(p=>p.lteam===0).length,b=ps.length-a;
    if(!a||!b)return 'ต้องมีผู้เล่นทั้งสองทีม';
    const tm=M.tmax||3;if(a>tm||b>tm)return `แต่ละทีมมีได้สูงสุด ${tm} คน`;
  }
  return '';
}
// Map the next match will use (2026-11-23, PRELOAD-STANDARD step 3b): decided in the lobby so every client builds and warms
// it while waiting (lobbyMapTick js/51) instead of in the countdown. lobby=true: siege shows the Map Builder castle while its data loads.
function hostMapNext(lobby){
  // สุ่มแผนที่ทุกครั้งที่เริ่มเกม (ไม่ซ้ำกับรอบที่แล้วถ้าเป็นไปได้)
  const MD=MODES[G.mode],sgOk=id=>!!(id&&MAPS[id]&&MAPS[id].fcs&&mapOkFor(id,'siege'));   // siege-capable: code fcs or a Map Builder map with data.siege
  if(PLAYMAP&&MAPS[PLAYMAP]&&(G.mode!=='siege'||sgOk(PLAYMAP)))return PLAYMAP;   // ทดลองเล่นจาก Map Builder (ห้องฝึกก็ใช้แผนที่นี้)
  if(G.mode==='siege'&&sgOk(G.mapPick)&&G.mapPick!==MD.map)return G.mapPick;   // siege on a picked Map Builder siege map
  if(MD.map&&(G.mode==='siege'||!(G.mode!=='train'&&MAPS[G.mapPick]&&MAPS[G.mapPick].allModes)))return G.mode==='siege'&&(sgOk(MD.mapF)||lobby&&MD.mapF&&!FMAPS.fail.has(MD.mapF))?MD.mapF:MD.map;   // siege: Map Builder castle (fcs-file, MAP-STANDARD round 6) when loaded, else code fcs • บุกปราสาท = แผนที่ของโหมดเสมอ   // โหมดที่มีแผนที่ประจำ: เลือกแผนที่ allModes (เมือง) แทนได้
  if(G.mode==='cap'){if(CAPPTS[G.mapPick]&&MAPS[G.mapPick])return G.mapPick;let ks=Object.keys(CAPPTS).filter(k=>MAPS[k]&&k!==G.lastMap);if(!ks.length)ks=Object.keys(CAPPTS).filter(k=>MAPS[k]);if(ks.length)return ks[Math.floor(Math.random()*ks.length)];}   // capture: only maps with a point
  if(G.mapPick&&MAPS[G.mapPick]&&!MAP_OFF.has(G.mapPick))return G.mapPick;
  const R=G.rndMap;if(R&&R.mode===G.mode&&R.last===G.lastMap&&MAPS[R.id]&&mapOkFor(R.id,G.mode))return R.id;   // random pick made once in the lobby, kept until it starts
  let ks=RANDOM_MAPS.filter(k=>k!==G.lastMap&&MAPS[k]&&mapOkFor(k,G.mode));if(!ks.length)ks=[MAPS[MAP_ONLY]?MAP_ONLY:'castle'];
  const id=ks[Math.floor(Math.random()*ks.length)];G.rndMap={mode:G.mode,last:G.lastMap,id};return id;
}
function hostStart(){
  removeBots(q=>!q.ai.lb);   // บอทห้องฝึก/สังเวียนหายตอนเริ่ม • บอทห้องรอ (ai.lb) อยู่ต่อ
  const err=validate();if(err){toast(err);return;}
  {const F=MODES[G.mode]&&MODES[G.mode].mapF;   // siege: wait for the Map Builder castle data (2+ MB) instead of silently falling back to the old code castle
    if(G.mode==='siege'&&F&&!PLAYMAP&&!(MAPS[F]&&MAPS[F].fcs)&&!FMAPS.fail.has(F)&&!(G.mapPick&&MAPS[G.mapPick]&&MAPS[G.mapPick].fcs&&G.mapPick!=='fcs')){
      toast('กำลังโหลดแผนที่ปราสาท… จะเริ่มเองเมื่อโหลดเสร็จ');if(!hostStart._w){hostStart._w=1;loadMapData(F).then(()=>{hostStart._w=0;if(screen==='lobby')hostStart();});}return;}}
  const MD=MODES[G.mode];G.map=hostMapNext();
  G.lastMap=G.map;
  SGPH=1;SGTR=0;SGLT=0;setMapVars(G.map);AREA=mapArea(G.map,G.mode);   // SGPH = เฟสบุกปราสาท (js/02-fcs) — เริ่มเฟส 1 ก่อนวางจุดเกิด
  PROPON=!PROP_OFF_MODES.includes(G.mode);BLDON=PROPON;
  Object.assign(G,{ph:'count',cdT:3,time:0,endT:0,proj:[],en:[],feed:[],pid:0,eid:0,wave:0,round:1,rw:{},teamScore:[0,0],
    timer:(G.mode==='ffa'||G.mode==='tdm')?480:G.mode==='quid'?360:0,result:null,banner:null,queue:[],slines:[],sorbs:[],fpaths:[],tcells:[],sballs:[],sdomes:[],pwaves:[],plances:[],waveMarks:new Map(),impWin:null,snitchBy:null,raceEnd:undefined});
  plist().forEach((p,i)=>{
    matchReset(p);Object.assign(p,freshStats());
    p.team=(G.mode==='coop'||G.mode==='train')?0:MD.team?p.lteam:10+i;
  });
  placeAll();lobbyBotsStart();
  modeInit();if(G.mode==='ffa')ffaInit();else if(G.mode==='tdm')potInit();else if(G.mode==='cap'){potInit();capInit();}
  if(G.mode==='coop'){G.wave=1;setupWave();}else if(G.mode!=='imp')banner(MD.name,3);
  hostLast=performance.now();
  VIEW.prev=VIEW.cur=null;hbReset();matchViewReset();
  sendAll({t:'start'});
  broadcastLobby();
  setScreen('game');
}
// Per-player timers are absolute G.time stamps and G.time restarts at 0 every match (above): stamps from the last match leaked into the new one
//  (user 2026-12-08: Dash cooldown ~400 s after an 8-min match, stuck Dash flip / skill poses after a restart). Clear them + every class state at match start.
const PSTAMP=['skBuf','ldg','ldgCd','landT','landK','padCd','jpT','safe','aimAt','bArcT','baHaste','cbT','chargeAt','darkDrain','darkReveal','eFlip','eKickCd','eLand','eLaunchCd','efsN','erRc','erRlEnd','erkFast','erkShot','esm','esmPost','erPend',
  'fheatT','firedAt','focusUntil','healAt','lgEmp','lgGd','lgLance','modeAt','natureCoilEnd','natureSlamAt','natureWhip','natureWrap','pullAt','recoverUntil','rootAt','rootSelf','spT','spTm','stoneT','switchAt','turnAt','wfBankEnd','wfOrbUntil','mudD','mudT','boost','ultSlash','brnX'];
function matchReset(p){if(p.pathIdx!==undefined){try{pathReset(p);}catch(e){console.error('matchReset',e);}}dash2Reset(p);for(const k of PSTAMP)delete p[k];}
function hostToLobby(){G.ph='lobby';G.proj=[];G.en=[];devSpecRestore();   // Dev spectator: host rejoins (js/77)
  removeBots(q=>!q.ai.lb);   // บอทห้องฝึกไม่ตามไปล็อบบี้ (บอทห้องรออยู่ต่อ)
  for(const p of plist())if(p.awayT>0)hostRemove(p.id);   // หลุดแล้วไม่กลับ = ลบตอนกลับล็อบบี้
  // คนดู → เป็นผู้เล่นในรอบหน้า (ถ้าห้องยังไม่เต็ม)
  for(const id in (G.spec||{})){const s=G.spec[id],c=NET.conns.get(id);if(!c||humans().length>=modeCap())continue;if(plist().length>=modeCap()){const b=lobbyBots().pop();if(b)hostRemove(b.id);}delete G.spec[id];const p=addPlayer(id,s.name,null,s.look,s.kit);p.tok=s.tok;try{c.send({t:'welcome',id});}catch(e){}}
  broadcastLobby();}
// เข้าห้องกลางเกม: ffa/tdm/ห้องฝึก/co-op = เกิดเลย • โหมดอื่น/ห้องเต็ม (ตาม max ของโหมด) = เป็นคนดู (สูงสุด 4) แล้วได้เล่นรอบหน้า
const MIDJOIN=['ffa','tdm','cap','train','coop','siege'];
function modeCap(){return Math.min(ROOM_MAX,(MODES[G.mode]||{}).max||6);}
function midJoin(conn,id,d,tok,reject){
  const name=cleanName(d.name),look=String(d.look||'').slice(0,40),kit=String(d.kit||'').slice(0,24);
  if(MIDJOIN.includes(G.mode)&&G.ph!=='over'&&humans().length<modeCap()){
    NET.conns.set(id,conn);const p=addPlayer(id,name,null,look,kit,String(d.ld||'').slice(0,30));p.tok=tok;p.fr=frameOk(d.fr);Object.assign(p,freshStats());
    const MD=MODES[G.mode];
    if(G.mode==='coop'||G.mode==='train')p.team=0;
    else if(MD.team){   // smaller team • room/team full: take a bot's place (was: always joined → 7v6 in a bot-filled 6v6, P0 2026-12-13)
      const ps=plist().filter(q=>q!==p),n=[0,1].map(t=>ps.filter(q=>q.team===t).length),tm=MD.tmax||Math.ceil(modeCap()/2);let t=n[0]<=n[1]?0:1;
      if(n[t]>=tm||ps.length>=modeCap()){const b=ps.filter(q=>q.ai&&!q.ai.still).sort((x,y)=>n[y.team]-n[x.team])[0];if(b){t=b.team;feed('🤖 '+b.name+' ออก ให้ '+p.name+' เข้าแทน');removeBots(q=>q===b);}}
      p.team=p.lteam=t;}
    else p.team=10+G.order.length+Math.floor(Math.random()*900);
    respawn(p);p.inv=2;
    conn.send({t:'welcome',id});toast(p.name+' เข้าห้องกลางเกม');feed('✨ '+p.name+' เข้าร่วมกลางเกม');broadcastLobby();return;
  }
  if(Object.keys(G.spec||{}).length>=4)return reject(`ห้องเต็มแล้ว (ผู้เล่น ${modeCap()} + คนดู 4)`);
  NET.conns.set(id,conn);(G.spec||(G.spec={}))[id]={name,look,kit,tok};
  conn.send({t:'welcome',id,spec:1});feed('👁 '+name+' เข้ามาดู (ได้เล่นรอบหน้า)');
}
// แชท: โฮสต์ส่งต่อให้ทุกเครื่อง (ตัดยาว 120 ตัว, กันรัวไม่เกิน 2 ข้อความ/วิ)
const CHATT={};
function chatRelay(id,m){
  m=String(m||'').replace(/s+/g,' ').trim().slice(0,120);if(!m)return;
  const n=performance.now();if(n-(CHATT[id]||0)<500)return;CHATT[id]=n;
  const p=G.players[id],s=G.spec&&G.spec[id];if(!p&&!s)return;
  const msg={t:'chat',id,n:p?p.name:s.name+' 👁',c:p?p.color:'#c8c2ff',m};
  sendAll(msg);onChat(msg);
}
// อีโมต: event ใน snapshot (ทุกเครื่องเห็นท่าพร้อมกัน) • 1 ครั้ง/วิ
function emoHost(id,e){const p=G.players[id];e=e|0;if(!p||!p.alive||p.downed||G.ph==='lobby'||e<0||e>5)return;const n=performance.now();if(n-(p.emoT||0)<1000)return;p.emoT=n;emit({k:'emo',id,e});}

function resetBody(p,x,y){
  Object.assign(p,{x,y,z:0,vz:0,jumpAir:false,airPose:0,fly:false,flyCd:0,root:0,vx:0,vy:0,hp:p.maxHp,alive:true,downed:false,revive:0,stun:0,rgT:0,burn:0,dash:0,inv:0,
    shieldOn:false,shieldE:100,shieldBroken:0,stPulse:0,stAllyMark:null,stMarkAim:null,respawn:0,slam:false,slam3:null,dashSp:0,flyOn:false});   // slam: ตายกลางท่ากระโดดฟาด (น้ำแข็ง) แล้วค้าง = ฟันไม่ได้หลังเกิดใหม่
  {const m=arsMap();if(m&&m.vd)p.z=groundH(x,y,m.vd+40);p.jpT=0;p.safe=null;}   // island maps: spawn on top of the island (js/09-arena-sys)
  for(const k of CDK)p.cd[k]=0;clearStatus(p);p.trail=null;dash2Reset(p);glReset(p);pyroTdmReset(p);p.ldg=null;natureReset(p);earthReset(p);windReset(p);waterReset(p);lightReset(p);darkReset(p);
  p.ang=Math.atan2(MH/2-y,MW/2-x);
}
function fmap(){const M=MAPS[MAPID];if(M&&M.fm&&M.fmFor&&G&&G.mode==='siege')return Object.assign({},M.fm,M.fmFor(G.mode));return M&&(M.fm||(M.fmFor&&G?M.fmFor(G.mode):null));}   // file map + siege: per-phase spawns over the file data   // fmFor = แผนที่จากโค้ดที่มีจุดเกิด/ห่วง/ภารกิจต่อโหมด (city)
function spawnPts(){const f=fmap(),sp=f&&f.spawns.filter(s=>s.t===undefined);if(sp&&sp.length>=6)return sp.map(s=>[s.x,s.y]);if(f&&f.spawns.length)return f.spawns.map(s=>[s.x,s.y]);return SPAWNF.map(f=>[f[0]*MW,f[1]*MH]);}   // < 6 free-for-all points (Hall Arena had 1): use every spawn incl. team ones, respawn picks the one farthest from others (P0 2026-12-13)
// จุดเกิดของทีม t จากไฟล์แผนที่ (ไม่มี = แบ่งจุดเกิดทั่วไปซ้าย/ขวา) — คืน null ถ้าแผนที่ไม่มีจุดเกิดจากไฟล์
function teamPts(t){const f=fmap();if(!f||!f.spawns.length)return null;let a=f.spawns.filter(s=>s.t===t);if(!a.length){a=f.spawns.filter(s=>t?s.x>MW/2:s.x<=MW/2);if(!a.length)a=f.spawns;}return a.map(s=>[s.x,s.y]);}
// จุดเกิดซ้ำ (คนมากกว่าจุดเกิด เช่น 12 คน): ขยับออกเป็นวงรอบจุดเดิม ไม่ให้ยืนทับกัน
function spSpread(q,i,n){const r=Math.floor(i/n);if(!r)return q;const a=(i%n)*2.4+r*1.3;return [q[0]+Math.cos(a)*95*r,q[1]+Math.sin(a)*95*r];}
function placeAll(){
  const ps=plist(),cx0=MW/2,cy0=MH/2;
  const f=fmap();
  if(f&&f.spawns.length&&G.mode!=='train'&&!MODES[G.mode].team){const sp=spawnPts();ps.forEach((p,i)=>{const q=spSpread(sp[i%sp.length],i,sp.length);resetBody(p,q[0],q[1]);collideWorld(p,PR);});}
  else if(f&&f.spawns.length&&MODES[G.mode].team){const k=[0,0];ps.forEach(p=>{const a=teamPts(p.team),j=k[p.team]++,q=spSpread(a[j%a.length],j,a.length);resetBody(p,q[0],q[1]);collideWorld(p,PR);});}
  else if(G.mode==='coop'||G.mode==='train')ps.forEach((p,i)=>{const a=i/ps.length*Math.PI*2+Math.PI;resetBody(p,cx0+Math.cos(a)*160,cy0+Math.sin(a)*160);collideWorld(p,PR);});
  else if(G.mode==='duel')ps.forEach((p,i)=>resetBody(p,MW*(i?0.86:0.14),cy0));
  else if(MODES[G.mode].team){
    const k=[0,0];
    ps.forEach(p=>{const t=p.team,j=k[t]++;resetBody(p,MW*(t?0.9:0.1)+(t?-1:1)*140*Math.floor(j/3),cy0+170*(j%3-1));collideWorld(p,PR);});   // 3 คนต่อแถว (6v6 = 2 แถว)
  }else{const sp=spawnPts();ps.forEach((p,i)=>{const q=spSpread(sp[i%sp.length],i,sp.length);resetBody(p,q[0],q[1]);collideWorld(p,PR);});}
}
function respawn(p){
  if(p.arSide&&arBusy()){p.respawn=0.5;return;}   // ตายในสังเวียน = รอจบรอบ (arReset ฟื้นให้)
  let x,y;
  if(MODES[G.mode].team){const a=teamPts(p.team);if(a){const q=a[Math.floor(Math.random()*a.length)];x=q[0];y=q[1];}else{x=MW*(p.team?0.9:0.1);y=MH/2+rnd(-170,170);}}
  else if(G.mode==='race'){const n=G.rings.length,r=G.rings[(p.cp-1+n)%n];resetBody(p,r.x,r.y);p.fly=true;p.z=r.h;p.inv=1;p.ang=Math.atan2(G.rings[p.cp].y-r.y,G.rings[p.cp].x-r.x);emit({k:'revive',x:r.x,y:r.y});return;}
  else if(G.mode==='train'&&p.ai){const j=p.ai.still?0:80;x=p.ai.home.x+rnd(-j,j);y=p.ai.home.y+rnd(-j,j);}   // บอทยืนนิ่งเกิดที่เดิมเป๊ะ
  else if(G.mode==='train'){const pv=G.tr&&G.tr.pvp;if(pv===1){x=MW*(p.team?0.62:0.38);y=MH/2+160;}else if(pv===2){const a=rnd(0,Math.PI*2);x=MW/2+Math.cos(a)*420;y=MH/2+Math.sin(a)*300;}else{x=MW/2;y=MH/2+160;}}
  else{
    let best=-1;
    for(const s of spawnPts()){
      let m=1e9;for(const q of plist())if(q!==p&&q.alive)m=Math.min(m,(q.x-s[0])**2+(q.y-s[1])**2);
      if(m>best){best=m;x=s[0];y=s[1];}
    }
  }
  resetBody(p,x,y);p.inv=G.mode==='ffa'?FFA.PROT:1.5;   // FFA: เกิดใหม่อมตะ 2 วิ
  if(G.mode==='quid'){p.fly=true;p.z=4;}
  emit({k:'revive',x,y});
}

// ---------- ลูปหลักฝั่งโฮสต์ ----------
function hostTick(dt){
  const g=G;
  if(DEV.on){dt=devDt(dt);if(dt<0)return;devTick();}   // Dev Mode (js/77): หยุดโลก/สโลว์/โกง
  // จบเกมแบบสโลว์ (ผู้ใช้ 2026-10-22 "เวลาหมดเกมช้าลง จอมืดจาง ๆ แล้ว VICTORY/DEFEAT ขึ้น"): endMatch ตั้ง endT → โลกเดินช้า 0.3× จนหมด แล้วค่อยจบจริง
  if(g.endT>0){g.endT-=dt;dt*=0.3;if(g.endT<=0){matchOver();return;}}
  g.time+=dt;
  lightQueueTick(dt);   // สายแสง: กระสุนแสงโบนัสของคู่หู (Empower Light)
  if(g.ph==='count'){g.cdT-=dt;if(g.cdT<=0)g.ph='play';}
  const acting=g.ph==='play';
  // botThink = สมองบอท + หาทาง (js/15-botnav) • พังที่ผู้เล่นคนเดียว = ข้ามคนนั้นเฟรมนี้ (เดิมทั้งเฟรมหยุด → ทุกคนยืนค้าง เอฟเฟกต์เล่นอยู่กับที่ ผู้ใช้ 2026-11-09)
  for(const p of plist()){try{if(p.bot){if(devFreeze())p.inp=emptyInput();else botThink(p,dt);}updatePlayer(p,dt,acting);fcsCeilClamp(p);}catch(e){if((p._errN=(p._errN|0)+1)%300===1)console.error('player',p.name,e);}}
  if(acting){
    updateProjectiles(dt);updateSpells(dt);updateMins(dt);cardWorldTick(dt);arsTick(dt);
    if(g.mode==='coop'||g.mode==='train')updateEnemies(dt);
  }
  modeLogic(dt);
}
function angDiff(a,b){let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;}
// ความสูงจุดกึ่งกลางตัว / ครึ่งความสูง ของผู้เล่นหรือศัตรู
function cH(t){return t.natKind?natureHead(t):t.isE?(t.h||0)+EDEF[t.type].ch:t.isM?(t.h||0)+0.9:(t.z||0)+1.1;}
function vR(t){return t.isE?EDEF[t.type].vr:t.isM?1:1.15;}

function updatePlayer(p,dt,acting){
  if(dt>0){const ex=p.x-(p.epx??p.x),ey=p.y-(p.epy??p.y),ok=ex*ex+ey*ey<dt*dt*700*700;p.evx=ok?ex/dt:0;p.evy=ok?ey/dt:0;p.epx=p.x;p.epy=p.y;}   // ground velocity seen last tick (Pyro spark aim help, js/06); teleports read as 0
  p.airPose=0;
  const inp=p.inp||emptyInput();
  const pr={};
  for(const k of ['q','e','r','f','sp','x','b','v','jp','g']){
    const c=(inp.c&&inp.c[k])|0;
    if(c!==(p.last[k]|0)){pr[k]=true;p.last[k]=c;}
  }
  const cageBusy=waterCageBusy(p);
  if(pr.g&&PROPON&&p.alive&&!p.downed&&!p.gh&&!cageBusy&&!p.lgUlt)useProp(p);
  for(const k of CDK)p.cd[k]=Math.max(0,p.cd[k]-dt*(p.ovc>0?1.3:1));
  p.stun=Math.max(0,p.stun-dt);p.inv=Math.max(0,p.inv-dt);tickStatus(p,dt);
  if(p.breath>0)p.breath-=dt;
  p.regen=p.alive&&!p.downed&&p.hp<p.maxHp&&G.time-(p.cbT??-99)>=REGEN.wait;
  if(p.regen)p.hp=Math.min(p.maxHp,p.hp+REGEN.rate*dt);
  if(p.snapT>0&&p.alive&&!p.downed){p.snapT-=dt;if(p.snapT<=0)pyroSnap(p);}
  hotArmTick(p,dt);
  if(p.slW>0){if(!p.alive||p.downed||p.stun>0||p.frz>0)p.slW=0;else{p.slW-=dt;if(p.slW<=0)pyroLance(p);}}   // Searing Lance wind-up (js/06)
  pyroFistTick(p,dt);   // Flame Fist: summon / fist form / ground punch / dash punch (js/06)
  if(p.mlCast>0){if(!p.alive||p.downed)p.mlCast=0;else{p.mlCast-=dt;if(p.mlCast<=0)mirrorStart(p);}}   // Mirror Legion ร่าย 1 วิ
  if(p.novaT>0){if(!p.alive||p.downed)p.novaT=0;else{p.novaT-=dt;if(p.novaT<=0)pyroNova(p);}}
  if(p.colos>0){p.colos-=dt;if(p.colos<=0||!p.alive||p.downed){p.colos=0;emit({k:'efx',z:'colend',x:p.x,y:p.y,h:p.z+2,id:p.id});}}
  if(p.fmCd>0)p.fmCd-=dt;
  if(p.fswT>0)p.fswT-=dt;
  if(p.slam3){p.slam3.t-=dt;if(p.slam3.t<=0)frostSlam3(p);}
  if(p.frostCut)frostCutTick(p,dt);
  if(p.hover>0){p.hover-=dt;if(p.hover<=0||!(p.kindle>0))p.hover=0;}
  if(p.slideT>0)p.slideT-=dt;
  if(p.alive&&!p.downed)ultPts(p,ULTG.time*dt);   // ult gauge fills slowly by itself
  if(p.cryo>0){p.cryo-=dt;p.inv=Math.max(p.inv,0.05);p.cryoTk-=dt;if(p.cryoTk<=0){p.cryoTk=0.5;healT(p,CRYO.v.heal);}if(p.cryo<=0){p.inv=0;emit({k:'efx',z:'cryoend',x:p.x,y:p.y,h:p.z+1,id:p.id});}}
  if(p.blzFill>0){const BV=BLAZEF.v,d=Math.min(dt,p.blzFill);p.blzFill-=dt;if(p.blaze>0&&p.alive&&!p.downed){p.fheat=Math.min(PHEAT.per*PHEAT.max,(p.fheat||0)+PHEAT.per*BV.heatCast*d/BV.heatFill);p.fheatT=G.time;}}   // Blazeform cast: Heat fills up over heatFill s (user 2026-11-30)
  if(p.blaze>0&&p.alive&&!p.downed){p.blzTk=(p.blzTk||0)-dt;if(p.blzTk<=0){p.blzTk=0.5;p.blzN=(p.blzN|0)+1;const BV=BLAZEF.v;for(const t of foesIn(p.team,p.x,p.y,BV.r,p.z+3)){damage(t,BV.aura,p.id,'burn');if(!p.blzHit)p.blzHit=new Set();if(!p.blzHit.has(t)){p.blzHit.add(t);addBurn(t,BV.burn,p.id);}}}}
  if(p.auraT>0&&p.alive&&!p.downed){p.auraT-=dt;p.auraTk-=dt;const tk=p.auraTk<=0;if(tk)p.auraTk=0.5;for(const t of foesIn(p.team,p.x,p.y,FAURA.v.r,p.z+3)){if(tk){damage(t,FAURA.v.dmg,p.id,'zone');emit({k:'efx',z:'auhit',x:Math.round(t.x),y:Math.round(t.y),h:cH(t)});}}}
  if(p.mirror>0){p.mirror-=dt;if(p.mirror<=0){p.xhp=0;emit({k:'efx',z:'mirrorend',x:p.x,y:p.y,h:p.z+1,id:p.id});}}
  if(p.grT>0&&p.alive&&p.grM===1){p.grT-=dt;if(p.grT<=0)frostGlacier(p);}
  else if(p.grT>0&&p.alive){p.grT-=dt;if(p.grT<=0){const wpt=frostWavePitch(p);for(const sd of (p.mirror>0?[0,-1,1]:[0])){const an=p.ang+sd*GREND.v.waveFan*Math.PI/180,c=Math.cos(an),s=Math.sin(an),ox=p.x+c*30,oy=p.y+s*30;(G.waves||(G.waves=[])).push({n:++G.zid,h:p.z+1,pt:wpt,gnd:0,x:ox,y:oy,dx:c,dy:s,left:GREND.v.waveLen,acc:0,owner:p.id,team:p.team,hit:new Set()});emit({k:'efx',z:'gwave',n:G.zid,x:ox,y:oy,h:p.z+1,a:Math.round(an*1000)/1000,pt:Math.round(wpt*1000)/1000,len:GREND.v.waveLen,id:p.id,cl:sd?1:0});}}}
  p.flyCd=Math.max(0,p.flyCd-dt);p.root=Math.max(0,p.root-dt);
  if(p.awayT>0){p.awayT-=dt;p.inp=emptyInput();p.inv=Math.max(p.inv,0.1);if(p.awayT<=0){feed('🚪 '+p.name+' ออกจากเกม');hostRemove(p.id);return;}}
  if(!p.alive){
    p.jumpAir=false;
    if(p.natureWhip)p.natureWhip.cancelled=true;
    if(['ffa','tdm','cap','quid','race','train','siege'].includes(G.mode)&&acting){p.respawn-=dt;if(p.respawn<=0)respawn(p);}
    return;
  }
  p.boost=Math.max(0,(p.boost||0)-dt);
  launchTick(p,dt);
  // ตกลงพื้นเมื่อไม่ได้บิน
  const gravity=(regular=false)=>{
    if(p.slamH>0){p.slamH-=dt;p.vz=0;if(p.slamH<=0){p.vz=-FROSTV.slamVz;p.vx+=Math.cos(p.ang)*FROSTV.slamFwd;p.vy+=Math.sin(p.ang)*FROSTV.slamFwd;}return;}   // Frost plunge: hang, then fast dive (js/04)
    if(p.d2h&&p.dash>0){p.vz=0;return;}   // shared Dash in the air: no falling while dashing (js/09-dash2)
    const gh=groundH(p.x,p.y,p.z);
    const free=regular&&!p.slam&&!(p.hover>0)&&!(p.boltDown>0)&&!(p.stun>0)&&!(p.rgT>0)&&!cageBusy;
    p.jumpAir=free&&p.jumpAir;
    if(p.z<=gh&&p.vz<=0){p.z=gh;p.jumpAir=false;return;}
    const pull=p.pfHg>0?p.pfHg:(p.slam?40:p.jumpAir?(p.vz>0?31:19.5)*PLAY.gk:22)*(p.d2f&&!p.d2g?DASH2.grav:1);   // Pyro punch 3 hop: own gravity (js/06) • Dash flip: heavier arc, no floating (js/09-dash2)
    p.vz-=pull*dt;
    if(p.hover>0&&p.vz<-0.6)p.vz=-0.6;
    p.z+=p.vz*dt;
    const ceiling=cityCeilH(p.x,p.y,gh);
    if(p.z+1.9>ceiling){p.z=Math.max(gh,ceiling-1.9);if(p.vz>0)p.vz=0;}
    if(p.z<=gh){
      if(p.vz<-12)emit({k:'land',x:p.x,y:p.y});
      if(p.vz<-PLAY.hardV&&!p.slam&&!p.d2f&&!(p.d2t&&G.time-p.d2t<(p.d2dur||0)+0.3)){const k=clamp((-p.vz-PLAY.hardV)/6,0,1);p.landT=G.time+PLAY.hardT*(0.5+0.5*k);p.landK=0.75-0.3*k;}   // hard landing: slowed briefly (user 2026-12-06)
      p.z=gh;p.vz=0;p.jumpAir=false;if(p.slam)frostSlam(p);
    }else if(free)p.airPose=p.vz<=0?2:p.jumpAir?1:0;
  };
  if(p.downed){
    if(p.natureWhip)p.natureWhip.cancelled=true;
    p.vx=p.vy=0;p.fly=false;gravity();
    let helper=null;
    for(const q of plist())if(q!==p&&q.alive&&!q.downed&&q.z<2&&Math.hypot(q.x-p.x,q.y-p.y)<75){helper=q;break;}
    if(helper&&acting){
      p.revive+=dt;
      if(p.revive>=2.5){p.downed=false;p.hp=Math.round(p.maxHp*0.4);p.inv=1;p.revive=0;feed(`✨ ${helper.name} ชุบ ${p.name} สำเร็จ`);emit({k:'revive',x:p.x,y:p.y});}
    }else p.revive=Math.max(0,p.revive-dt*0.5);
    return;
  }
  if(p.burn>0){p.burn-=dt;p.bt-=dt;if(p.bt<=0){p.bt=1;damage(p,4,p.burnSrc,'burn');if(!p.alive||p.downed)return;}}
  const canAct=acting&&p.stun<=0&&!(p.rgT>0);   // rgT = launched ragdoll (js/12-launch)
  if(p.tfU){tfTick(p,dt);return;}   // Storm ult Thunder Flash: locked 0.8 s (js/09-storm-flash.js)
  if(p.lgUlt){p.jumpAir=false;lightUltTick(p,inp,dt,canAct&&!cageBusy,pr.x);return;}
  if(acting&&(inp.ax||inp.ay))p.ang=Math.atan2(inp.ay-p.y,inp.ax-p.x)+(p.bld>0?rnd(-0.22,0.22):0);
  if(p.ldg&&ledgeTick(p,inp,pr,dt,canAct&&!cageBusy))return;   // hanging on / pulling up a ledge (js/09-ledge)
  if(p.pathIdx===DARKP){
    if(!canAct&&p.dark){
      if(p.dark.dashStart!=null||p.dark.longUntil>G.time)darkEvent(p,'darkdashcancel');
      if(p.dark.chase||p.dark.chaseOrb?.[1]>G.time)darkEvent(p,'darkchasecancel');
      if(p.dark.plainDash){darkEvent(p,'darkchasecancel');p.dark.plainDash=null;}
      if(p.dark.waltz||p.dark.waltzUntil>0&&p.dark.waltzUntil+DARK_WALTZ_ORB.returnTime>G.time)darkEvent(p,'darkwaltzcancel');
      if(p.dark.ultBiteUntil>G.time){
        darkEvent(p,'darkriftcancel');
        p.dark.ultUntil=p.dark.ultBiteUntil=p.dark.ultCamUntil=0;
      }
      p.dark.waltz=null;p.dark.waltzUntil=0;
      p.dark.actions.length=0;p.dark.markWindUntil=0;p.dark.dashStart=null;p.dark.chase=null;p.dark.chaseOrb=null;p.dark.longUntil=0;p.dark.chaseUntil=0;p.dark.chaseBAUntil=0;
      if(p.pathIdx===DARKP)p.dash=0;
    }
    darkTick(p,dt);
    if(darkMoveWaltz(p)||darkMoveChase(p)){p.jumpAir=false;return;}
  }
  if(p.wr?.ph==='throw')p.ang=p.wr.a;

  // ไม้กวาด: B ขึ้น/ลง — โดนสตันหรือใยแมงมุมจะตกจากไม้กวาด • โหมดโวลเดอมอร์ + FFA ไม่มีไม้กวาด (ผู้ใช้ 2026-10-27)
  if(pr.b&&canAct&&!p.wr&&!cageBusy&&(!p.sdome||p.sdome.god)&&p.flyCd<=0&&(!NOBROOM.has(G.mode)||devBroomOk())&&!p.wfo){
    p.fly=!p.fly;p.flyCd=0.8;
    if(p.fly){p.vz=7;p.shieldOn=false;p.dash=0;emit({k:'mount',x:p.x,y:p.y,h:p.z,id:p.id});}
    else emit({k:'dismount',x:p.x,y:p.y,h:p.z,id:p.id});
  }
  if(p.fly&&(p.stun>0||p.root>0)){p.fly=false;if(!p.wfo){emit({k:'dismount',x:p.x,y:p.y,h:p.z,id:p.id});feed(`🧹 ${p.name} ตกจากไม้กวาด!`);}}   // wfo = Featherwing Focus: จบโหมดใน windFlyTick
  if(!p.fly){p.flyOn=false;if(p.bab||p.bwm||p.lsc||p.lsd)broomOff(p);}
  if(p.fly)broomVert(p,inp,dt);   // บินแบบเครื่องบิน: เงยกล้อง = ไต่ (js/69)
  else if(p.colos>0){p.colH=clamp((p.colH||9)+((inp.jh?1:0)-(inp.ch?1:0))*6*dt,5,15);p.z+=(p.colH-p.z)*Math.min(1,9*dt);p.vz=0;}
  else if(p.dfall)dragonfallTick(p,inp,dt);
  else if(p.sdome){if(p.sdome.shot)gravity();stormDomeTick(p,inp,dt);}
  else if(p.wr?.ph==='lift'||p.wr?.ph==='aim'||(p.wr?.ph==='throw'&&p.wr.t<E_WRS.wind)){}   // ค้างระดับจนเสาหลุดมือ
  else if(p.wfw&&(p.wfw.ph!=='glide'||p.wfw.up!==undefined||windGliding(p)))windFlyZ(p,dt);
  else if(p.wsk>0)windSinkZ(p,dt);   // Wind Push (บิน): จมดิน
  else if(p.wflt>0)windFloatZ(p,dt);   // Windup / Wind Push (พื้น): ลอยค้าง
  else gravity(true);
  if(!p.airPose)p.jumpAir=false;
  if(p.boltDown>0){const gz=groundH(p.x,p.y,p.z);if(p.z>gz){p.z=Math.max(gz,p.z-11*dt);p.vz=Math.min(p.vz||0,0);}}   // lightning bow: cannot climb while shocked
  if(p.wfw)windLandCheck(p);

  // โล่
  const wantSh=shieldAllowed(p)&&canAct&&!p.fly&&!cageBusy&&G.mode!=='imp'&&!(G.ball&&G.ball.holder===p.id)&&inp.sh&&p.shieldBroken<=0&&p.shieldE>5&&!(PBASIC[p.pathIdx|0]?.noShield?.(p))&&p.dash<=0&&!p.natureHook&&!p.dchgOn&&!(p.colos>0)&&!(p.cryo>0)&&!p.dfall&&p.pathIdx!==2&&!p.aug&&!p.ramp&&!p.wr&&!(p.wsbL>0)&&!p.wwAim;
  if(p.pathIdx===DARKP)darkShieldTick(p,wantSh&&!(p.dark?.ultUntil>G.time),dt);
  else{
  if(wantSh&&!p.shieldOn){p.shieldOn=true;p.shieldT=G.time;p.shBlk=0;p.shPar=0;}
  if(!wantSh)p.shieldOn=false;
  if(p.shieldOn){p.shieldE-=12*dt*((PBASIC[p.pathIdx|0]||{}).shDrain??1);if(p.shieldE<=0)breakShield(p);}
  else{p.shieldBroken=Math.max(0,p.shieldBroken-dt);if(p.shieldBroken<=0)p.shieldE=Math.min(100,p.shieldE+(p.pathIdx===1?FROST_GUARD.reg*100/FROST_GUARD.hp:4.05)*p.buffs.shReg*dt);}   // ผู้ใช้ 2026-11-16: โล่ทุกสายฟื้นช้าลง 2 เท่า (18→9) • 2026-11-18: ทุกสายเท่า Radiance 4.05/วิ (เต็มใน ~25 วิ)
  }
  if(p.darkDrain>G.time)p.shieldE=Math.min(p.shieldE,100*(1-DARK_WARD.v.drain));
  if(p.shWas&&!p.shieldOn){const B=PBASIC[p.pathIdx|0];if(B&&B.shDrop)B.shDrop(p);}
  p.shWas=p.shieldOn;
  if(p.kp)cardTick(p,dt);   // basic cards: lance wind-up, ward, blink charges (js/09-cards)
  if(hasPath(p,2))stormTick(p,dt);   // hasPath: arcade loadouts tick the paths of their cards too (js/03)
  if(hasPath(p,EARTH))earthTick(p,dt);
  if(hasPath(p,WINDP))windTick(p,dt);
  if(hasPath(p,WATERP))waterTick(p,dt);
  if(hasPath(p,LIGHTP))lightTick(p,dt);
  if(hasPath(p,NATUREP)){natureShield(p);natureWallCharges(p,dt);nkTick(p,dt);}
  glTick(p,dt);   // Fire Dash / Permafrost flight / Frost Lunge (js/09-glide)

  // เคลื่อนที่
  const ox0=p.x,oy0=p.y,oz0=p.z,onG0=!p.fly&&p.z<=groundH(p.x,p.y,p.z)+0.05;
  let mx,my;
  if(typeof inp.mx==='number'){mx=inp.mx;my=inp.my;}
  else{mx=(inp.r?1:0)-(inp.l?1:0);my=(inp.d?1:0)-(inp.u?1:0);}
  const ml=Math.hypot(mx,my);if(ml){mx/=ml;my/=ml;}
  if(p.wr?.ph==='aim'){mx*=0.35;my*=0.35;}   // อัลติดินลอยอยู่: ขยับได้นิดหน่อยทุกทิศ (ผู้ใช้ 2026-11-15) — ตัวค้างท่ารอเหวี่ยงไม้ (js/09 earthWrath จำกัดรัศมี)
  const mawBrace=p.dark?.ultUntil>G.time&&p.dark.ultReleaseAt<=G.time;
  if(!canAct||p.root>0||p.dchgOn||p.haC>0||p.cryo>0||mawBrace||p.dark?.waltzUntil>G.time||p.jpT>0){mx=my=0;}   // jpT = jump pad / void throw-back flight (js/09-arena-sys)
  else if(p.fear>0){const fa=Math.atan2(p.y-p.fearY,p.x-p.fearX);mx=Math.cos(fa);my=Math.sin(fa);}
  const shieldSlows=p.shieldOn&&p.pathIdx!==WATERP&&p.pathIdx!==DARKP;
  const markWalk=!p.fly&&p.dark?.markWindUntil>G.time?0.5:1;
  const spd=(p.fly?(p.wfo?W_FW.fastSpd:PLAY.fly)*p.buffs.spd:PLAY.walk*markWalk*p.buffs.spd*(shieldSlows?PLAY.shSlow:1))*(p.boost>0?1.45:1)*moveMul(p)*(p.wr||p.aug||p.ecb?earthSpd(p):1)*(p.wdr||p.wfw||p.wgs?windSpd(p):1)*(p.wsk||p.wab||p.wmsT>0?waterSpd(p):1)*(p.dfall?(p.dfall.ph===2?0.45:0):p.sdome?(p.sdome.ph===2?0.45:0):(p.kindle>0&&p.hover>0)?0.35:p.breath>0?0.7:(p.snapT>0||p.colos>0||p.grT>0)?0.5:1)*(p.slideT>0?1.8:1+(p.iceB||0))*(p.lgBeam?LTV.baMove:1)*(darkFlow(p)?1.25:1)*(p.landT>G.time?p.landK:1);
  p.wSpd=(p.jpT>0||p.dash>0||p.slideT>0||p.slip>0||!canAct||p.root>0||p.dchgOn||p.haC>0||p.cryo>0||p.fear>0||p.gh||p.fly)?0:Math.round(spd);   // ความเร็วเดินตอนนี้ → ลูกข่ายใช้ทำนายตัวเอง (0 = อย่าทำนาย)
  if(p.natureHook&&!canAct)p.natureHook=null;
  if(p.natureHook&&natureHookMove(p,dt)){p.wSpd=0;p.vx=p.vy=0;}
  else if(mawBrace){p.mvx=p.mvy=0;}
  else if(p.dash>0){
    const dashDt=Math.min(dt,p.dash);   // never move past the dash's own remaining time (was only Darkness / Featherwing)
    p.dash-=dt;const ds=dash2Sp(p,p.dashSp||900);
    // ก้าวย่อย ≤8 หน่วย + ชนโลกทุกก้าว: กันพุ่งทะลุผนังบ้านบาง (ก้าวเดียวอาจยาว 30+ หน่วย)
    const ns=Math.max(1,Math.ceil(ds*dashDt/8)),sk=ds*dashDt/ns;
    for(let i=0;i<ns;i++){p.x+=p.dashX*sk;p.y+=p.dashY*sk;if(!p.gh)collideWorld(p,PR,p.z);}
    if(p.trail){p.trail.acc-=dt;if(p.trail.acc<=0){p.trail.acc=0.045;addZone({x:p.x,y:p.y,r:44,t:2.5,tick:0.5,owner:p.id,team:p.team,kind:'fire',hit(t,z){damage(t,2,z.owner,'zone');ignite(t,z.owner,1);}});}}
    if(p.dash<=1e-6){p.dash=0;p.dashSp=0;p.trail=null;dash2End(p);if(p.wfw?.takeoff)p.wfw.takeoff=false;}
  }
  else if(p.slideT>0||p.slip>0){
    // ลื่น: ความเร็วค่อยๆ ตามทิศที่กด หยุดทันทีไม่ได้
    const k=Math.min(1,(p.slideT>0?2.2:p.iceK>G.time?3:1.6)*dt);   // iceK = map ice floor (js/09-arena-sys): a bit less slippery than spell slip
    p.mvx=(p.mvx||0)+(mx*spd-(p.mvx||0))*k;p.mvy=(p.mvy||0)+(my*spd-(p.mvy||0))*k;
    if(p.slideT>0&&!mx&&!my){p.mvx+=(Math.cos(p.ang)*spd-p.mvx)*k*0.5;p.mvy+=(Math.sin(p.ang)*spd-p.mvy)*k*0.5;}
    p.x+=p.mvx*dt;p.y+=p.mvy*dt;
  }
  else if(p.fly)broomMove(p,mx,my,spd,canAct,dt);
  else if(p.wfw&&p.wfw.ph==='focus')windAirMove(p,mx,my,spd,canAct,dt);   // Featherwing บินปกติ: แรงเฉื่อย เลี้ยวเป็นวง
  else{const bk=djBoostK(p),bs=spd*bk;   // double jump: short speed burst toward the keys held (user 2026-12-08)
    if(p.wSpd){const k=bk>1&&G.time-p.djT<0.07?1:1-Math.exp(-dt/PLAY.acc);p.mvx=(p.mvx||0)+(mx*bs-(p.mvx||0))*k;p.mvy=(p.mvy||0)+(my*bs-(p.mvy||0))*k;}else{p.mvx=mx*spd;p.mvy=my*spd;}   // walk: ~0.1 s ease to full speed / to a stop (stun/root/etc = instant)
    p.x+=p.mvx*dt;p.y+=p.mvy*dt;}
  if(p.dash>0&&p.ultSlash)for(const t of foesOf(p.team)){if(p.ultSlash.has(t))continue;if(Math.hypot(t.x-p.x,t.y-p.y)<90+(t.r||PR)){p.ultSlash.add(t);p.noMul=true;aoeHit(p,t,MIRROR.v.slash,t=>{t.fslUltT=MIRROR.v.slowT;});p.noMul=false;}}
  if(p.dash<=0)p.ultSlash=null;
  if(p.sdHit)stormDashTick(p);
  if(p.fpath&&!(p.dash>0))pyroPathEnd(p);
  if(p.slideT>0&&Math.hypot(p.x-p.slX,p.y-p.slY)>40){const lx=p.slX,ly=p.slY;p.slX=p.x;p.slY=p.y;addIce({x:p.x,y:p.y,r:42,t:4,team:p.team,owner:p.id,kind:'path',lx,ly});/* narrower slide trail (user 2026-11-23, was 46, then 28, 34) */}
  if(p.jpT>0){p.vx=p.jvx;p.vy=p.jvy;}   // jump pad / void flight: fixed path (js/09-arena-sys)
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  const fr=Math.exp(-6*dt);p.vx*=fr;p.vy*=fr;
  if(!p.gh){const s0=p.solN|0,svx=p.vx,svy=p.vy;collideWorld(p,PR,p.z);launchWall(p,s0,svx,svy);}else{p.x=clamp(p.x,30,MW-30);p.y=clamp(p.y,30,MH-30);}
  // พื้นสูงต่ำ (เนิน/หน้าผา) + ภูเขาน้ำแข็ง/พื้นชั้นบน: ขั้นต่ำๆ ก้าวขึ้นได้ / สูงเกินไปเป็นกำแพง
  if(!p.fly&&!(p.colos>0)&&!(p.wsk>0)){
    p.z=terrMove(p,ox0,oy0,p.z,onG0);
    const gh=groundH(p.x,p.y,p.z);if(gh>p.z+TSTEP){p.x=ox0;p.y=oy0;p.z=oz0;}else if(gh>p.z){p.z=gh;p.vz=0;p.jumpAir=false;p.airPose=0;if(p.slam)frostSlam(p);}
  }
  if(!p.ldg&&canAct&&!p.fly&&!cageBusy)ledgeTry(p,mx,my);   // catch an edge while falling past it (js/09-ledge)
  arsPlayer(p,dt);   // void / jump pads / health cubes (js/09-arena-sys)
  if(cageBusy)return;
  if(G.mode==='imp'){if(acting)impActions(p,pr,inp,dt);return;}
  // ควิดดิช: ถือบอลอยู่ = คลิกซ้ายเพื่อโยน (ร่ายเวทไม่ได้)
  if(G.ball&&G.ball.holder===p.id){if(canAct&&inp.fire&&!p.fireHeld)quidThrow(p);p.fireHeld=inp.fire;return;}
  p.fireHeld=inp.fire;
  const natureWhip=(p.pathIdx===NATUREP&&!arcMode()&&!NK_ON)||natureWhipEnabled(p.id);   // Castle Strike: no whip (ranged bolt / weapon, js/09-weapons)
  if(p.natAim&&natureAimTick(p,inp,dt,canAct))return;
  if(natureWhip)natureWhipBasic(p,inp,canAct&&!p.fly&&!p.shieldOn&&!p.gh&&!p.colos&&!p.cryo&&!p.god&&!p.natureHook);
  // ควิดดิชและแข่งไม้กวาด ร่ายเวทบนไม้กวาดได้ / โหมดอื่นร่ายไม่ได้ (เหมือนในเกม)
  if(!canAct)p.dchgOn=false;
  if(!canAct)return;
  if(p.fly&&(p.wfo||(G.mode!=='quid'&&G.mode!=='race'))){broomAct(p,inp,pr,dt);return;}   // Featherwing บินเร็ว (p.wfo) = ใช้สกิลไม่ได้ทุกโหมด   // บนไม้กวาด: คลิกซ้าย = ลำแสง (js/69)

  const cdr=p.buffs.cdr;
  const setCd=(k,v)=>{p.cd[k]=v;p.cdMax[k]=v;};
  if(p.colos>0){colossusTick(p,inp,dt);return;}
  if(p.mlCast>0)return;   // กำลังร่าย Mirror Legion: ทำอะไรไม่ได้
  if(p.dark?.ultUntil>G.time)return;
  const B=PBASIC[p.pathIdx|0]||PBASIC[0];
  if(pr.v&&p.pathIdx===1&&!(p.fmCd>0)&&!(p.cryo>0)&&!(p.mirror>0)){p.fmode=p.fmode===1?0:1;p.fmCd=FROST_SWAP_T;p.fswT=FROST_SWAP_T;p.cmbT=0;p.shieldOn=false;emit({k:'efx',z:'fswap',x:p.x,y:p.y,h:p.z+1,id:p.id,m:p.fmode});}
  // กระโดด (Space) ทุกสาย
  if(p.djU&&p.z<=groundH(p.x,p.y,p.z)+0.05)p.djU=false;   // grounded: double jump ready again
  if(pr.jp&&!(p.cryo>0)&&!(p.mudT>0)&&!(p.mudD>0)&&!p.wr&&!p.dchgOn&&p.z<=groundH(p.x,p.y,p.z)+(p.pathIdx===LIGHTP?LTV.baFloat+0.05:0.05)&&!(p.colos>0)){
    p.vz=PLAY.jump;p.jumpAir=true;p.airPose=1;
    emit({k:'efx',z:'jump',x:p.x,y:p.y,h:p.z,id:p.id});
  }else if(pr.jp&&!p.djU&&djOk(p)){   // 2nd press in the air: weaker jump + backflip (js/72-dash-pose djFlip) + wave
    p.djU=true;p.vz=PLAY.jump*PLAY.dj;p.jumpAir=true;p.airPose=1;p.djN=((p.djN|0)%99)+1;p.djT=G.time;
    {const ca=Math.cos(p.ang),sa=Math.sin(p.ang),f=mx*ca+my*sa,sd=-mx*sa+my*ca;p.djD=Math.hypot(mx,my)<0.3?0:Math.abs(f)>=Math.abs(sd)*0.9?(f>0?1:2):(sd>0?4:3);}   // flip follows WASD (user 2026-12-08): 0 still=back, 1 fwd, 2 back, 3 left, 4 right
    emit({k:'efx',z:'djump',x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10,h:Math.round((p.z||0)*10)/10,id:p.id});
  }
  if(p.fswT>0)return;   // Frost mode-swap animation (user 2026-11-25): walk/jump only, no attacks/skills/dodge until it ends
  if(p.cryo>0){if(pr.q)castSlot(p,0);if(pr.e)castSlot(p,1);if(pr.r)castSlot(p,2);if(pr.f)castSlot(p,3);return;}
  if(p.dfall||p.sdome||p.shk>0||(p.mudT>0&&!p.ramp)){}else if(DASH2.on){if(dash2(p,inp,pr,dt,mx,my))return;}else if(B.dash){if(B.dash(p,inp,pr,dt,setCd))return;}
  else if(pr.sp&&p.cd.dodge<=0&&p.z-groundH(p.x,p.y,p.z)<0.5){   // height above the floor under you (bridges/wall tops count as ground)
    let dx=mx,dy=my;if(!dx&&!dy){dx=Math.cos(p.ang);dy=Math.sin(p.ang);}
    p.dash=0.18;p.dashX=dx;p.dashY=dy;p.inv=0.24;p.shieldOn=false;setCd('dodge',2.5*cdr);
    emit({k:'dash',x:p.x,y:p.y});
  }
  if(p.pathIdx===DARKP&&p.dark?.shieldStart!=null)return;
  if(p.soAura)return;   // Storm Aura run: no basic attacks, skills or ult (Dash stays)
  if(p.shieldOn&&!B.shieldSwing)return;
  if(!natureWhip){
    if(p.wt&&weaponTick(p,inp,dt,setCd)){}   // arcade weapon type (js/09-weapons)
    else if(arcElemBA(p))elemBoltTick(p,inp,setCd);   // Dark/Nature in Castle Strike: ranged bolt
    else if(B.tick)B.tick(p,inp,dt,setCd);
    else if(inp.fire&&p.cd.basic<=0){darkReveal(p);shoot(p,B.type,{sp:B.id});setCd('basic',0.35);}
  }
  // skill input buffer (review P1-3, 2026-12-13): a Q/E/R/F press that lands while the character is busy (other skill, shield, wind-up)
  //  is kept SKBUF s and cast as soon as it can be — was dropped, so players mashed. Dash press = changed mind, clears it.
  const sk=[pr.q,pr.e,pr.r,pr.f];if(pr.sp)p.skBuf=null;
  const keep=i=>{if((p.cd[SLOTK[i]]||0)<=SKBUF)p.skBuf={i,t:G.time};};
  if(p.shieldOn){for(let i=0;i<4;i++)if(sk[i])keep(i);return;}
  for(let i=0;i<4;i++)if(sk[i]){if(castSlot(p,i))p.skBuf=null;else keep(i);}
  if(p.skBuf&&!sk[p.skBuf.i]){if(G.time-p.skBuf.t>SKBUF||!p.alive)p.skBuf=null;else if(castSlot(p,p.skBuf.i))p.skBuf=null;}
  if(pr.x)castUlt(p);
}

function hitProp(o,dmg,by){
  const D=PROPDEF[o.k];if(!D||!D.hp||o.st!==0||o.nb)return;   // nb = unbreakable (Map Builder)
  o.hp-=dmg;
  if(o.hp<=0){o.st=1;emit({k:'prop',e:'b',i:o.i,x:Math.round(o.x),y:Math.round(o.y),h:D.hgt*0.5});}
  else if(G.time-o.ht>0.12){o.ht=G.time;emit({k:'prop',e:'h',i:o.i,x:Math.round(o.x),y:Math.round(o.y),h:D.hgt*0.6});}
}
// ให้คาถาวงกว้างทำลาย prop ด้วย: เรียก damagePropsIn(x,y,รัศมี,ดาเมจ,id) จากในคาถานั้น
function damagePropsIn(x,y,rad,dmg,by){if(!PROPON)return;for(const o of PROPS)if(o.st===0&&Math.hypot(o.x-x,o.y-y)<rad+o.r)hitProp(o,dmg,by);}
function nearUseProp(x,y){let best=null,bd=1e9;for(const o of PROPS){if(o.st!==0||!PROPDEF[o.k].use)continue;const d=Math.hypot(o.x-x,o.y-y)-o.r;if(d<PR+45&&d<bd){bd=d;best=o;}}return best;}
function useProp(p){
  const o=nearUseProp(p.x,p.y);if(!o)return;
  o.st=2;emit({k:'prop',e:'u',i:o.i,x:Math.round(o.x),y:Math.round(o.y),h:PROPDEF[o.k].hgt,id:p.id});
  const f=PROP_USE[o.k];if(f)f(p,o);
}

// ---------- Squads (Castle Strike arcade, user 2026-12-04, notes/arcade-strike.md) ----------
// MODES[m].sq = max members per squad. Squads per team = ceil(tmax / sq) (12v12 → ALPHA/BRAVO/CHARLIE = 4+4+4).
// p.sq = squad index inside p.lteam, p.sqTm = team that index belongs to, p.sqT = join order (lowest = leader).
// G.sqLock['team-sq'] = locked squad: join only by the leader's invite. p.sqInv = {s, n} pending invite (squad, leader name).
const SQ_NAMES=['ALPHA','BRAVO','CHARLIE','DELTA','ECHO','FOXTROT'];
function sqSize(){const M=MODES[G&&G.mode];return M&&M.team&&M.sq||0;}
function sqCount(){const M=MODES[G.mode];return sqSize()?Math.ceil((M.tmax||3)/M.sq):0;}
function sqMembers(t,s){return plist().filter(q=>q.lteam===t&&q.sqTm===t&&q.sq===s);}
function sqLeader(p){if(!sqSize()||!(p.sq>=0))return false;return sqMembers(p.lteam,p.sq).reduce((a,q)=>!a||q.sqT<a.sqT?q:a,null)===p;}
function sqPut(p,s){p.sq=s;p.sqTm=p.lteam;p.sqT=G.sqN=(G.sqN||0)+1;p.sqInv=null;}
// Keep every player in a valid squad: new / moved / overflow players go to the fullest open squad (fill squads up first)
function sqFix(){
  if(!G)return;const n=sqCount(),cap=sqSize();if(!n){for(const p of plist())p.sqInv=null;return;}
  G.sqLock=G.sqLock||{};
  for(const t of [0,1]){
    const ps=plist().filter(q=>q.lteam===t).sort((a,b)=>(a.sqT||1e9)-(b.sqT||1e9)),cnt=new Array(n).fill(0),bad=[];
    for(const p of ps){if(p.sqTm===t&&p.sq>=0&&p.sq<n&&cnt[p.sq]<cap)cnt[p.sq]++;else bad.push(p);}
    for(const p of bad){
      let best=-1;
      for(const lockOk of [false,true]){for(let s=0;s<n;s++){if(cnt[s]>=cap||(!lockOk&&G.sqLock[t+'-'+s]))continue;if(best<0||cnt[s]>cnt[best])best=s;}if(best>=0)break;}
      if(best<0)best=0;sqPut(p,best);cnt[best]++;
    }
    for(let s=0;s<n;s++)if(!ps.some(q=>q.sq===s&&!q.ai))delete G.sqLock[t+'-'+s];   // no human left in the squad = unlocked again
  }
}
function sqToast(p,m){if(p.id===NET.myId)toast(m);else{const c=NET.conns.get(p.id);try{c&&c.send({t:'toast',m});}catch(e){}}}
// d.a: 'join' s | 'inv' id | 'ok' (accept invite) | 'no' (decline) | 'lock' (leader toggles) | 'lead' id (leader hands over)
function sqCmd(p,d){
  const n=sqCount(),cap=sqSize();if(!n)return;sqFix();
  const t=p.lteam,a=String(d.a||'');
  const join=(s,viaInv)=>{if(!(s>=0&&s<n)||s===p.sq)return;
    if(sqMembers(t,s).length>=cap)return sqToast(p,'Squad '+SQ_NAMES[s]+' เต็มแล้ว');
    if(G.sqLock[t+'-'+s]&&!viaInv)return sqToast(p,'Squad '+SQ_NAMES[s]+' ล็อกอยู่ — ต้องให้หัวหน้าเชิญ');
    sqPut(p,s);};
  if(a==='join')join(d.s|0,false);
  else if(a==='ok'){const v=p.sqInv;if(v)join(v.s,true);p.sqInv=null;}
  else if(a==='no')p.sqInv=null;
  else if(a==='lock'){if(!sqLeader(p))return;const k=t+'-'+p.sq;if(G.sqLock[k])delete G.sqLock[k];else G.sqLock[k]=1;}
  else if(a==='inv'||a==='lead'){
    const q=G.players[String(d.id||'')];if(!q||q===p||q.lteam!==t||!sqLeader(p))return;
    if(a==='lead'){if(q.sq!==p.sq)return;const x=p.sqT;p.sqT=q.sqT;q.sqT=x;}
    else{if(q.sq===p.sq)return;if(sqMembers(t,p.sq).length>=cap)return sqToast(p,'Squad เต็มแล้ว');
      if(q.ai){sqPut(q,p.sq);}   // bots accept right away (testing)
      else{q.sqInv={s:p.sq,n:p.name};sqToast(q,p.name+' เชิญคุณเข้า Squad '+SQ_NAMES[p.sq]);sqToast(p,'ส่งคำเชิญให้ '+q.name+' แล้ว');}}
  }
  broadcastLobby();
}

// ---------- Arcade loadout (Castle Strike, notes/arcade-strike.md) ----------
// p.kitN = normal class kit, p.ldK = arcade loadout ('a' + weapon path + 4 cards, js/03 parseKit). Modes with MODES[m].arc use the loadout.
function arcMode(){const M=MODES[G&&G.mode];return !!(M&&M.arc);}
function kitFor(p){const n=p.kitN||cleanKit(String(p.kit||'0').replace(/^a/,''));
  if(arcMode()&&p.bot&&!p.ldK)p.ldK=cleanKit('a'+parseKit(n).path+'.'+cardRandIds().join('.')+'.'+[0,0,1,1,2,2][Math.random()*6|0]);   // bots: random basic cards (js/09-cards) + weapon type (js/09-weapons)
  return arcMode()?(p.ldK||arcKit(n)):n;}
function kitModeFix(){if(!G||G.ph!=='lobby')return;for(const p of plist()){const k=kitFor(p);if(p.kit!==k)setKit(p,k);}}
