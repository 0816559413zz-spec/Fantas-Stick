// Storm orb kit (js/09-storm-orb + js/68-storm-orb-view): probe numbers for every skill + contact sheets → shots/sorb_*.jpg
//  node tools/headless.js --game --url "index.html?nosw" --js tools/capture-storm-orb.js --timeout 400 --quiet
//  ?only=ba,shot,ov,ovtp,aura,shield,aim,relay  (default all) • ?probe=1 = numbers only (no pictures)
const q=new URLSearchParams(location.search),ONLY=(q.get('only')||'idle,ba,shot,ov,ovtp,aura,shield,aim,relay').split(','),NOPIC=q.get('probe')==='1';
for(let i=0;i<150&&!document.getElementById('btnSolo');i++)await HL.sleep(100);
const MAP=q.get('map');
if(MAP){   // real arena look: ffa needs a 2nd player → one bot, parked far away and stunned
  try{localStorage.setItem('wd_kit2','2');}catch(e){}
  document.getElementById('btnSolo').click();for(let i=0;i<40&&WD.screen!=='lobby';i++)await HL.sleep(100);
  const G=WD.G;G.mode='ffa';G.mapPick=MAP;const me0=G.players[WD.NET.myId];WD.setKit(me0,'2');me0.kt=me0.kit;me0.kitN=me0.kit;try{WD.lobbyBotAdd(0);}catch(e){}WD.broadcastLobby();
  WD.hostStart();for(let i=0;i<80&&WD.screen!=='game';i++)await HL.sleep(100);await HL.sleep(300);HL.freeze();
  for(let i=0;i<400&&G.ph!=='play';i++)HL.step(1);HL.step(30);}
else await HL.solo({mode:'train',kit:'2'});
const parkBots=()=>{if(!MAP)return;for(const b of Object.values(WD.G.players))if(b.id!==WD.NET.myId){b.x=p.x-0;b.y=p.y+1200;b.stun=5;b.vx=b.vy=0;}};
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
for(let i=0;i<300&&!(HL.o()&&HL.o().g);i++){HL.step(1);await HL.sleep(40);}
await HL.sleep(300);HL.aim(0,0.02);HL.step(20);
const p=HL.me(),I=WD.INPUT,out={kit:p.kitIds,path:p.pathIdx},images={};
let d;if(MAP){const G=WD.G;G.en=G.en||[];d={id:9001,isE:true,type:'dummy',x:p.x+220,y:p.y,ax:p.x+220,ay:p.y,h:0,r:24,hp:500,maxHp:500,spd:0,cd:99,cd2:99,cd3:99,stun:0,vx:0,vy:0,slam:0,lunge:0,burn:0,bt:0,team:-1,ph:0};G.en.push(d);if(G.tr)G.tr.datk=0;}
else d=HL.dummy(220,0);if(d){d.spd=0;d.ax=d.x;d.ay=d.y;}
const hold=()=>{if(d){d.x=d.ax;d.y=d.ay;d.vx=d.vy=0;}};
let dmgSum=0,lastHp=d?d.hp:0;const hits=[];   // damage = sum of hp drops (ignores regen)
const st=(n)=>{for(let i=0;i<n;i++){hold();parkBots();HL.step(1);if(d){if(d.hp<lastHp-.01){dmgSum+=lastHp-d.hp;hits.push(Math.round((lastHp-d.hp)*10)/10);}lastHp=d.hp;}}};
const place=(dist,side=0)=>{if(!d)return;const a=p.ang,c=Math.cos(a),s=Math.sin(a);d.ax=p.x+c*dist-s*side;d.ay=p.y+s*dist+c*side;d.x=d.ax;d.y=d.ay;};
const dmg0=()=>{dmgSum=0;hits.length=0;if(d){d.hp=d.maxHp;lastHp=d.hp;}};const dmgR=()=>({sum:Math.round(dmgSum),hits:hits.slice(0,12)});
const reset=()=>{for(const k in p.cd)p.cd[k]=0;p.hp=p.maxHp||p.hp;if(d){d.hp=d.maxHp||d.hp;d.stun=0;d.slow=0;d.slowT=0;}};
const press=k=>{I.c[k]=(I.c[k]|0)+1;};
const so=()=>p.so?[p.so.m,Math.round(p.so.x),Math.round(p.so.y),+p.so.h.toFixed(1)]:null;
const dh=()=>0;
// fixed world camera: 3/4 view from the right-front of the start pose
const T=WD.THREE;let fixCam=null;
const camAt=(back,side,up,fwd)=>{const o=HL.o();o.g.updateMatrixWorld(true);const P=o.g.position.clone(),ry=o.g.rotation.y,f=new T.Vector3(Math.sin(ry),0,Math.cos(ry)),r=new T.Vector3(-Math.cos(ry),0,Math.sin(ry));
  const look=P.clone().addScaledVector(f,fwd).add(new T.Vector3(0,1.4,0)),pos=P.clone().addScaledVector(f,-back).addScaledVector(r,side).add(new T.Vector3(0,up,0));fixCam={pos,look};WD.camHook=c=>{c.position.copy(fixCam.pos);c.lookAt(fixCam.look);};};
// camera looking at a point `ahead` m in front of the caster, from `side` m right, `up` m high, `back` m behind that point
const camPt=(ahead,side,up,back,lookUp=1.5)=>{const o=HL.o();const P=o.g.position.clone(),ry=o.g.rotation.y,f=new T.Vector3(Math.sin(ry),0,Math.cos(ry)),r=new T.Vector3(-Math.cos(ry),0,Math.sin(ry));
  const look=P.clone().addScaledVector(f,ahead).add(new T.Vector3(0,lookUp,0)),pos=look.clone().addScaledVector(f,-back).addScaledVector(r,side).add(new T.Vector3(0,up,0));fixCam={pos,look};WD.camHook=c=>{c.position.copy(fixCam.pos);c.lookAt(fixCam.look);};};
// camera looking at the parked orb's ground point from the caster's side
const camOrb=(side,back,up)=>{const o=HL.o(),V=o.soV;const P=V.pos.clone(),ry=o.g.rotation.y,f=new T.Vector3(Math.sin(ry),0,Math.cos(ry)),r=new T.Vector3(-Math.cos(ry),0,Math.sin(ry));P.y-=1.2;
  const pos=P.clone().addScaledVector(f,-back).addScaledVector(r,side).add(new T.Vector3(0,up,0));fixCam={pos,look:P.clone().add(new T.Vector3(0,1.3,0))};WD.camHook=c=>{c.position.copy(fixCam.pos);c.lookAt(fixCam.look);};};
let SNAPW=400;const frames=[];const shot=(label)=>{if(NOPIC)return;frames.push({c:HL.snap(SNAPW),label});};
const GIF=(q.get('gif')||'').split(',');
const sheet=(name,title,cols=4)=>{if(NOPIC||!frames.length)return;if(GIF.includes(name))frames.forEach((f,i)=>{images['sorbg_'+name+'_'+String(i).padStart(3,'0')]=f.c.toDataURL('image/jpeg',.82);});const all=frames.splice(0),k=Math.max(1,Math.ceil(all.length/15));images['sorb_'+name]=HL.sheet(all.filter((f,i)=>i%k===0),cols,title);};   // GIF = every frame, sheet = ≤15
const film=(n,every,label,fn)=>{for(let i=0;i<n;i++){if(fn)fn(i);st(1);if(i%every===0)shot(label+' t='+(i/60).toFixed(2));}};
// orb position check: client orb vs the character's right side (local -x = right)
{st(5);const o=HL.o(),V=o.soV;o.g.updateMatrixWorld(true);if(V){const L=o.g.worldToLocal(V.pos.clone());out.orbLocal=[+L.x.toFixed(2),+L.y.toFixed(2),+L.z.toFixed(2)];}}
// ---- idle orb close-up (arcs, glow) from the right-front
if(ONLY.includes('idle')){camAt(-1.3,1.5,1.7,0);film(90,2,'Orb idle');sheet('idle','Orb idle at the right shoulder: neon cyan core, glow, crackling arcs',5);}
// ---- BA: Orb Throw (orb with you)
if(ONLY.includes('ba')){reset();place(220);camPt(7,-10,3,2.5,1.6);dmg0();const seq=[];I.fire=1;
  film(56,2,'BA throw',i=>{if(i===2)I.fire=0;seq.push(p.so.m);});I.fire=0;out.ba={dmg:dmgR(),modes:[...new Set(seq)].join(''),slow:d&&d.slow?+d.slow.toFixed(2):null,orbBack:so()};
  sheet('ba_throw','Orb Throw (BA, orb with you): flick, trail, path shock, glitch blink back',5);}
// ---- Orb Shot → parks → Lightning Line BA → pull back
if(ONLY.includes('shot')){reset();place(560,30);camPt(24,-8,3.5,9,1.2);dmg0();press('q');
  film(96,2,'Orb Shot');out.shot={dmg:dmgR(),orb:so()};sheet('orbshot','Orb Shot: flies to aim, dome burst r140 (no slow), parks 8 s',4);
  reset();dmg0();place(300);st(2);I.fire=1;camPt(7,-10,3,2.5,1.6);film(44,2,'Lightning Line');I.fire=0;out.line={dmg:dmgR(),orb:so(),slow:d&&d.slow?+d.slow.toFixed(2):null};sheet('line','Orb outside: BA = Lightning Line (10 dmg / 0.8 s)',5);
  reset();press('q');film(40,2,'Pull back');out.pull={orb:so(),cdQ:+(p.cd.q||0).toFixed(2)};sheet('pull','Orb Shot again: pull the orb back',5);}
// ---- Overload with the orb: wind-up, dome, stagger
if(ONLY.includes('ov')){reset();place(150,40);camPt(3,14,5,9,3);st(10);dmg0();press('e');let stun=0;
  film(76,2,'Overload',()=>{if(d&&d.stun>stun)stun=d.stun;});out.ov={dmg:dmgR(),stun:+stun.toFixed(2),orb:so()};sheet('overload','Overload (orb with you): orb rises, dome blast r220 + big bolts, stagger 0.6',5);}
// ---- Overload with the orb outside: teleport to orb, burst, collect
if(ONLY.includes('ovtp')){reset();st(20);press('q');st(75);reset();place(520,60);const x0=p.x,y0=p.y;camAt(-3.2,3.2,1.8,0);dmg0();press('e');let stun=0;
  film(28,2,'TP prep',()=>{if(d&&d.stun>stun)stun=d.stun;});camOrb(8,12,4.5);film(56,2,'TP arrive',()=>{if(d&&d.stun>stun)stun=d.stun;});out.ovtp={moved:Math.round(Math.hypot(p.x-x0,p.y-y0)),dmg:dmgR(),stun:+stun.toFixed(2),orb:so(),cdBasic:+(p.cd.basic||0).toFixed(2)};
  sheet('overload_tp','Overload (orb outside): teleport to the orb, burst there, orb collected',5);
  // walk back to the start so the next tests have the dummy in front
  p.x=x0;p.y=y0;st(10);}
// ---- Aura: with orb outside = 2 auras
if(ONLY.includes('aura')){reset();st(30);press('q');st(75);reset();place(560,-120);camAt(4,4.5,3.4,2.5);dmg0();press('r');
  film(150,3,'Aura');out.aura={dmg:dmgR(),orbAura:p.soAura?p.soAura.orb:null,snap:WD.VIEW.cur.P.find(x=>x.id===p.id).so};sheet('aura','Storm Aura (orb outside = around you AND the orb): ground lightning + range ring',5);
  reset();press('q');st(60);}
// ---- Aura while walking (orb with you): camera follows the caster, walks a curve
if(ONLY.includes('aurawalk')){reset();st(30);press('r');st(20);const o=HL.o();WD.camHook=c=>{const P=o.g.position;c.position.set(P.x+3.5,P.y+5,P.z+6);c.lookAt(P.x,P.y+.6,P.z);};
  film(150,3,'Aura walk',i=>{const a=Math.PI+i/45;I.mx=Math.cos(a);I.my=Math.sin(a);});I.mx=I.my=0;sheet('aurawalk','Storm Aura while walking (r150)',5);}
// ---- Lightning Shield: self (orb with you) then zone (orb outside)
if(ONLY.includes('shield')){reset();st(320);camAt(-3.6,2.2,1.9,0);press('f');film(100,2,'Shield self');
  const hp=p.hp;WD.G&&0;out.shield={on:!!p.soSh,zone:p.soSh?p.soSh.z:null};sheet('shield','Lightning Shield (orb with you): 2 spinning panels with lightning lines',5);
  reset();press('q');st(75);reset();camOrb(9,14,5);press('f');film(70,2,'Shield zone');out.shieldZone={on:!!p.soSh,zone:p.soSh?p.soSh.z:null};sheet('shield_zone','Lightning Shield (orb outside): zone r200 around the orb',5);
  reset();press('q');st(60);}
// ---- Aim Mode + laser (orb with you)
if(ONLY.includes('aim')||ONLY.includes('relay')){p.kitIds[3]='aimmode';}
if(ONLY.includes('aim')){SNAPW=720;reset();st(60);place(500);WD.camHook=null;dmg0();press('f');st(2);const mv=p.soAim?WD.SPELL_LIST.find(s=>s.id==='aimmode').v.slow:0;
  if(q.get('orbs')){st(20);const L=[];WD.scene.traverse(m=>{if(m.name==='stormOrb'&&m.isGroup){const w=new T.Vector3();m.getWorldPosition(w);let v=true;for(let z=m;z;z=z.parent)if(!z.visible)v=false;L.push([v,+w.x.toFixed(1),+w.y.toFixed(1),+w.z.toFixed(1)]);}});const P=HL.o().g.position;out.orbs={me:[+P.x.toFixed(1),+P.y.toFixed(1),+P.z.toFixed(1)],L,players:Object.values(WD.G.players).map(b=>[b.id,b.kit,Math.round(b.x),Math.round(b.y)]),meXY:[Math.round(p.x),Math.round(p.y)],d:d?[Math.round(d.x),Math.round(d.y)]:null};}
  film(36,2,'Aim Mode (game camera)');I.sh=1;film(40,2,'Laser',i=>{if(i===2)I.sh=0;});film(150,3,'Aim end');I.sh=0;out.aim={dmg:dmgR(),mv,aimAfter:p.soAim?+p.soAim.t.toFixed(2):null};
  sheet('aim','Aim Mode: camera right, caster far left, dark edges, orb ahead of the wand, laser 25 + splash r120',5);
  reset();camAt(4,5,3,6);press('f');st(4);I.sh=1;film(24,2,'Laser side',i=>{if(i===1)I.sh=0;});I.sh=0;sheet('aim_side','Aim laser from the side (soft blue edges)',4);
  reset();st(60);camAt(-.4,-3.4,1.6,.6);press('f');film(36,3,'Aim pose side');sheet('aim_pose','Aim pose: staff straight out forward',4);}
// ---- Relay Shot: park the orb next to the dummy, laser the orb → 40 r200 after 0.3 s
if(ONLY.includes('relay')){reset();st(60);place(2000);press('q');st(75);place(560,-150);out.relayOrb=so();
  // aim at the parked orb
  const ax=p.so.x-p.x,ay=p.so.y-p.y;out.relayAim=[Math.round(ax),Math.round(ay)];
  reset();camOrb(9,13,4.5);dmg0();press('f');st(3);I.sh=1;film(66,2,'Relay',i=>{if(i===1)I.sh=0;});I.sh=0;out.relay={dmg:dmgR(),orb:so()};
  sheet('relay','Relay Shot: laser hits the parked orb, orb shrinks + swells, tall dome 40 r200 (orb stays)',6);}
out.errs=HL.errs.slice(0,8);
return {info:JSON.stringify(out),images};
