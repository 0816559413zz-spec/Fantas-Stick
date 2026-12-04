// ---------- Basic cards (Castle Strike arcade loadout, user 2026-12-05, notes/arcade-strike.md) ----------
// Element-free cards: numbers are the same for everyone, the colour comes from the caster's element (ev.col).
// Slots: Q + E = attack ('atk') • R = defence ('def') • F = utility ('utl')  (CARD_SLOT, js/03 parseKit checks it).
// Host logic here; one-shot visuals = assets/fx/card/*.fx.json bound in assets/fx/bind.json (efx:c*); lasting visuals
// (barrier plane, ward bubble, lance line, spotted marker) = code at the end of this file.
PATHS.push({id:'card',off:1,n:'การ์ดพื้นฐาน',ic:'🃏',col:'#dfe6ff',d:'การ์ดพื้นฐาน (ไม่ผูกธาตุ)'});
const CARDP=PATHS.length-1;
const CARD_SLOT=['atk','atk','def','utl'];
const CARD_CAT={atk:'โจมตี',def:'ป้องกัน',utl:'utility'};
// Numbers (approved 2026-12-05) — gameplay team tunes these
const CARDV={
  gren:{range:650,fuse:1.2,r:150,dmgIn:45,dmgOut:20,ragR:80,rag:{time:0.8,up:1.5,push:350},grav:22,env:30},
  lance:{wind:0.5,dmg:40,range:1100,w:20},
  seek:{n:3,dmg:15,spd:520,turn:5,life:1.8,pick:300,spread:0.5},
  bar:{len:120,fwd:60,hp:200,t:5,h:3.2},
  ward:{abs:60,t:4,heal:20},
  blink:{dist:160,ch:2,rc:8,gap:0.35},
  scout:{r:900,t:4},
};
const ccol=p=>(PATHS[p.pathIdx|0]||PATHS[0]).col;
const cdef=(o)=>defSpell(CARDP,Object.assign({role:o.card==='atk'?'damage':o.card==='def'?'support':'utility'},o));
cdef({id:'cgrenade',card:'atk',n:'ระเบิดเวท',ic:'💣',cd:12,d:'โยนลูกเวทโค้งไปจุดเล็ง (ไกล 650) ระเบิดเมื่อชนพื้น/ชนตัว หรือครบ 1.2 วิ • วง 150: กลาง 45 ขอบ 20 • ใกล้กลางวง (80) = ตัวปลิว 0.8 วิ',
  cast(p){cardGrenade(p);}});
cdef({id:'clance',card:'atk',n:'หอกทะลุ',ic:'🔱',cd:10,d:'ง้าง 0.5 วิ แล้วยิงหอกเวทเป็นเส้นตรง ถึงทันที ทะลุหลายคน 40 ดาเมจ ระยะ 1100',
  cast(p){if(p.clnT>0)return false;p.clnT=CARDV.lance.wind;emit({k:'efx',z:'clchg',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id,col:ccol(p)});}});
cdef({id:'cseek',card:'atk',n:'ลูกไล่ล่า',ic:'🔮',cd:14,d:'ปล่อยลูกเวท 3 ลูก โค้งไล่ศัตรูที่ใกล้จุดเล็งที่สุด ลูกละ 15 ดาเมจ ระยะ ~800',
  cast(p){cardSeek(p);}});
cdef({id:'cbarrier',card:'def',n:'กำแพงเวท',ic:'🧱',cd:18,d:'วางกำแพงเวทกว้าง 6 ม. ตรงหน้า กันกระสุน/ลำแสงศัตรู (เพื่อนยิงทะลุออกได้) HP 200 อยู่ 5 วิ',
  cast(p){cardBarrier(p);}});
cdef({id:'cward',card:'def',n:'โล่เวท',ic:'🛡️',cd:15,d:'โล่ห่อตัว ซับดาเมจ 60 นาน 4 วิ • โล่ไม่แตกจนหมดเวลา = ฮีลคืน 20',
  cast(p){p.xhp=CARDV.ward.abs;p.cwT=CARDV.ward.t;emit({k:'efx',z:'cwardon',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id,col:ccol(p)});}});
cdef({id:'cblink',card:'utl',n:'วาร์ปสั้น',ic:'✨',cd:CARDV.blink.gap,cdLater:1,d:'เทเลพอร์ต 8 ม. ไปทางที่เดิน (ไม่เดิน = ทางที่หัน) ทะลุกำแพงไม่ได้ • 2 ชาร์จ คืนชาร์จละ 8 วิ',
  cast(p,S,i){return cardBlink(p,i);}});
cdef({id:'cscout',card:'utl',n:'ตาเวท',ic:'👁️',cd:20,d:'คลื่นสแกนรอบตัว รัศมี 900: ศัตรูในวงถูกมาร์ค 4 วิ ทั้งทีมเห็นเครื่องหมายเหนือหัวทะลุกำแพง + จุดบนแผนที่เล็ก',
  cast(p){cardScout(p);}});
Object.assign(ICOALIAS,{cgrenade:'dustburst',clance:'railgun',cseek:'stormorbs',cbarrier:'crystalguard',cward:'sh_storm',cblink:'dsh_light',cscout:'eyeofheaven'});
const CARDS={atk:[],def:[],utl:[]};for(const S of SPELL_LIST)if(S.card)CARDS[S.card].push(S);

// ---------- host ----------
function cardGrenade(p){
  const V=CARDV.gren,i=p.inp||{};let ax=i.ax,ay=i.ay;
  if(typeof ax!=='number'){ax=p.x+Math.cos(p.ang)*400;ay=p.y+Math.sin(p.ang)*400;}
  let dx=ax-p.x,dy=ay-p.y,d=Math.hypot(dx,dy)||1;if(d>V.range){dx*=V.range/d;dy*=V.range/d;d=V.range;}
  const h0=p.z+1.5,ht=typeof i.ah==='number'&&!p.bot?Math.min(i.ah,h0+6):groundH(p.x+dx,p.y+dy,h0+2)+0.3,T=clamp(d/900,0.35,0.9);
  const a=Math.atan2(dy,dx),rx=-Math.sin(a),ry=Math.cos(a);
  G.proj.push({id:++G.pid,type:'cgren',x:p.x+Math.cos(a)*20+rx*9,y:p.y+Math.sin(a)*20+ry*9,h:h0,vx:dx/T,vy:dy/T,vh:(ht-h0+V.grav/2*T*T)/T,grav:V.grav,
    r:8,dmg:0,life:V.fuse,owner:p.id,team:p.team,src:'p',pc:p.pathIdx|0,noImpact:true});
  emit({k:'cast',t:'cgren',x:p.x,y:p.y,h:h0,a:Math.round(a*100)/100,id:p.id});
}
function cardGrenadeBoom(pr){
  const V=CARDV.gren,o=G.players[pr.owner],h=Math.max(0.1,pr.h);
  emit({k:'efx',z:'cgboom',x:Math.round(pr.x),y:Math.round(pr.y),h:Math.round(h*10)/10,r:V.r,col:(PATHS[pr.pc|0]||PATHS[0]).col});
  damageEnv(pr.x,pr.y,V.r,V.env,pr.owner,'arcane',h);
  for(const t of foesOf(pr.team)){
    if(t.id===pr.owner||t.gh)continue;
    const dd=Math.hypot(t.x-pr.x,t.y-pr.y);if(dd>V.r+(t.r||PR)||Math.abs(cH(t)-h)>3)continue;
    const dmg=Math.round(V.dmgIn-(V.dmgIn-V.dmgOut)*clamp(dd/V.r,0,1));
    const fn=dd<V.ragR?(q=>launch(q,pr.x,pr.y,V.rag,pr.owner)):null;
    if(o)aoeHit({id:o.id,x:pr.x,y:pr.y,z:h-1.2},t,dmg,fn);else damage(t,dmg,pr.owner,'aoe');
  }
}
function cardSeek(p){
  const V=CARDV.seek,i=p.inp||{};const ax=typeof i.ax==='number'?i.ax:p.x+Math.cos(p.ang)*400,ay=typeof i.ay==='number'?i.ay:p.y+Math.sin(p.ang)*400;
  let tg=null,bd=V.pick;for(const t of foesOf(p.team)){if(t.gh||t.isE&&t.type==='dummy'&&false)continue;const d=Math.hypot(t.x-ax,t.y-ay);if(d<bd){bd=d;tg=t;}}
  for(let k=0;k<V.n;k++){const a=p.ang+(k-(V.n-1)/2)*V.spread;
    G.proj.push({id:++G.pid,type:'cseek',x:p.x+Math.cos(a)*24,y:p.y+Math.sin(a)*24,h:p.z+1.5+k*0.15,vx:Math.cos(a)*V.spd,vy:Math.sin(a)*V.spd,vh:0.5,
      r:9,dmg:V.dmg,life:V.life,owner:p.id,team:p.team,src:'p',pc:p.pathIdx|0,hm:tg?tg:null});}
  emit({k:'cast',t:'cseek',x:p.x,y:p.y,h:p.z+1.4,a:Math.round(p.ang*100)/100,id:p.id});
}
// steer a homing orb (projStep calls this when pr.hm)
function cardHome(pr,dt){
  const t=pr.hm;if(!t||t.dead||t.alive===false||t.downed){pr.hm=null;return;}
  const V=CARDV.seek,a=Math.atan2(pr.vy,pr.vx),want=Math.atan2(t.y-pr.y,t.x-pr.x),da=clamp(angDiff(want,a),-V.turn*dt,V.turn*dt),na=a+da,sp=Math.hypot(pr.vx,pr.vy);
  pr.vx=Math.cos(na)*sp;pr.vy=Math.sin(na)*sp;
  const dh=cH(t)-0.2-pr.h,dist=Math.max(40,Math.hypot(t.x-pr.x,t.y-pr.y));pr.vh=clamp(dh/(dist/sp),-8,8);
}
function cardLanceFire(p){
  const V=CARDV.lance,h0=p.z+1.3,R=V.range,r=aimRay3(p,h0,R);
  let ex,ey,eh;
  if(r){ex=r.x;ey=r.y;eh=r.h;}
  else{const ap=clamp((p.inp&&p.inp.ap)||0,-0.9,0.9);ex=p.x+Math.cos(p.ang)*R;ey=p.y+Math.sin(p.ang)*R;eh=h0+Math.tan(ap)*R/20;}
  let dx=ex-p.x,dy=ey-p.y,dh=(eh-h0)*20;
  const cw=cardWallRay(p.team,p.x,p.y,ex,ey,h0,eh);let uEnd=1;
  if(cw){uEnd=cw.u;cw.w.hp-=V.dmg;emit({k:'efx',z:'cbarhit',x:Math.round(p.x+dx*cw.u),y:Math.round(p.y+dy*cw.u),h:h0+(eh-h0)*cw.u,col:ccol(p)});}
  const L2=dx*dx+dy*dy+dh*dh||1;let n=0;
  for(const t of foesOf(p.team)){
    if(t.gh)continue;
    const qx=t.x-p.x,qy=t.y-p.y,qh=(cH(t)-0.3-h0)*20,u=clamp((qx*dx+qy*dy+qh*dh)/L2,0,1);
    if(u>uEnd)continue;
    if(Math.hypot(qx-dx*u,qy-dy*u,(qh-dh*u)*0.6)<(t.r||PR)+V.w){aoeHit(p,t,V.dmg,null);n++;}
  }
  const x2=p.x+dx*uEnd,y2=p.y+dy*uEnd,h2=h0+(eh-h0)*uEnd;
  if(r&&r.hit==='bld'&&!cw)damagePropsIn(x2,y2,30,V.dmg,p.id);
  emit({k:'efx',z:'clance',x:Math.round(p.x),y:Math.round(p.y),h:Math.round(h0*10)/10,x2:Math.round(x2),y2:Math.round(y2),h2:Math.round(h2*10)/10,id:p.id,col:ccol(p),n});
}
function cardBarrier(p){
  const V=CARDV.bar,c=Math.cos(p.ang),s=Math.sin(p.ang),x=p.x+c*V.fwd,y=p.y+s*V.fwd;
  const L=G.cwl||(G.cwl=[]);
  for(const w of L)if(w.owner===p.id)w.hp=0;   // one wall per player
  const w={id:++G.pid,x,y,a:p.ang+Math.PI/2,hl:V.len/2,h0:groundH(x,y,p.z+1),hp:V.hp,max:V.hp,t:V.t,team:p.team,owner:p.id,c:p.pathIdx|0};
  L.push(w);
  emit({k:'efx',z:'cbarup',x:Math.round(x-Math.cos(w.a)*w.hl),y:Math.round(y-Math.sin(w.a)*w.hl),h:w.h0,a:Math.round(w.a*100)/100,r:V.len,col:ccol(p)});
}
// projectile vs enemy barriers (projStep)
function cardWallProj(pr){
  const L=G.cwl;if(!L||!L.length)return false;
  for(const w of L){if(w.hp<=0||w.team===pr.team)continue;
    const dx=pr.x-w.x,dy=pr.y-w.y,ca=Math.cos(w.a),sa=Math.sin(w.a),al=dx*ca+dy*sa,ac=-dx*sa+dy*ca;
    if(Math.abs(al)<w.hl+pr.r&&Math.abs(ac)<pr.r+8&&pr.h>w.h0-0.5&&pr.h<w.h0+CARDV.bar.h){
      if(pr.type!=='cgren'){w.hp-=pr.dmg||5;emit({k:'efx',z:'cbarhit',x:Math.round(pr.x),y:Math.round(pr.y),h:pr.h,col:(PATHS[w.c]||PATHS[0]).col});}
      return true;}}
  return false;
}
// segment vs enemy barriers → nearest {u,w} (beams: broomBeam / Laser weapon, Piercing Lance)
function cardWallRay(team,x0,y0,x1,y1,h0,h1){
  const L=G.cwl;if(!L||!L.length)return null;let best=null;
  const rx=x1-x0,ry=y1-y0;
  for(const w of L){if(w.hp<=0||w.team===team)continue;
    const ca=Math.cos(w.a),sa=Math.sin(w.a),ax=w.x-ca*w.hl,ay=w.y-sa*w.hl,sx=ca*w.hl*2,sy=sa*w.hl*2,den=rx*sy-ry*sx;if(Math.abs(den)<1e-6)continue;
    const u=((ax-x0)*sy-(ay-y0)*sx)/den,v=((ax-x0)*ry-(ay-y0)*rx)/den;if(u<0||u>1||v<0||v>1)continue;
    const h=h0+(h1-h0)*u;if(h<w.h0-0.5||h>w.h0+CARDV.bar.h)continue;
    if(!best||u<best.u)best={u,w};}
  return best;
}
function cardBlink(p,i){
  const V=CARDV.blink;if(p.cbk===undefined)p.cbk=V.ch;
  if(p.cbk<1)return false;
  const inp=p.inp||{};let dx=inp.mx||0,dy=inp.my||0;const l=Math.hypot(dx,dy);
  if(l>0.1){dx/=l;dy/=l;}else{dx=Math.cos(p.ang);dy=Math.sin(p.ang);}
  const x0=p.x,y0=p.y,z0=p.z;let gx=x0,gy=y0,gz=z0;
  for(let d=10;d<=V.dist;d+=10){const x=x0+dx*d,y=y0+dy*d,z=Math.max(z0-1.5,groundH(x,y,z0+1));
    if(x<40||y<40||x>MW-40||y>MH-40)break;
    if(z>gz+1.2||terrSolid(x,y,z+0.5)||terrSolid(x,y,z+1.6))break;   // wall / cliff ahead: stop before it
    const q={x,y,z,team:p.team};collideWorld(q,PR,z);if(Math.hypot(q.x-x,q.y-y)>6)break;
    gx=x;gy=y;gz=z;}
  if(Math.hypot(gx-x0,gy-y0)<15)return false;
  p.x=gx;p.y=gy;p.z=Math.max(gz,groundH(gx,gy,gz+0.5));p.vz=0;p._px=p.x;p._py=p.y;if(typeof _cwLast!=='undefined')_cwLast.delete(p);
  p.cbk--;if(p.cbkT===undefined||p.cbkT<=0)p.cbkT=V.rc;
  const k=SLOTK[i];if(k){const cd=p.cbk>0?V.gap:p.cbkT;p.cd[k]=cd;p.cdMax[k]=p.cbk>0?V.gap:V.rc;}
  emit({k:'efx',z:'cblink',x:Math.round(x0),y:Math.round(y0),h:z0,x2:Math.round(p.x),y2:Math.round(p.y),h2:p.z,id:p.id,col:ccol(p)});
  emit({k:'efx',z:'cblink2',x:Math.round(p.x),y:Math.round(p.y),h:p.z,col:ccol(p)});   // arrival flash (fx file)
}
function cardScout(p){
  const V=CARDV.scout;let n=0;
  for(const t of foesOf(p.team)){if(t.isE||t.isM||!G.players[t.id]||t.gh)continue;if(Math.hypot(t.x-p.x,t.y-p.y)<V.r){t.spT=G.time+V.t;t.spTm=p.team;n++;}}
  emit({k:'efx',z:'cscout',x:Math.round(p.x),y:Math.round(p.y),h:p.z,r:V.r,id:p.id,col:ccol(p),n});
}
// per player tick (js/11 updatePlayer, arcade loadouts)
function cardTick(p,dt){
  if(p.clnT>0){p.clnT-=dt;if(!p.alive||p.downed||p.rgT>0){p.clnT=0;}else if(p.clnT<=0){p.clnT=0;cardLanceFire(p);}}
  if(p.cwT>0){p.cwT-=dt;
    if(!(p.xhp>0)){p.cwT=0;emit({k:'efx',z:'cwardx',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id,col:ccol(p)});}
    else if(p.cwT<=0){p.cwT=0;p.xhp=0;healT(p,CARDV.ward.heal,p);emit({k:'efx',z:'cwardok',x:Math.round(p.x),y:Math.round(p.y),h:p.z,id:p.id,col:ccol(p)});}}
  if(p.cbk!==undefined&&p.cbk<CARDV.blink.ch){p.cbkT-=dt;if(p.cbkT<=0){p.cbk++;p.cbkT=p.cbk<CARDV.blink.ch?CARDV.blink.rc:0;}}
}
// world tick (js/11 hostTick)
function cardWorldTick(dt){
  const L=G.cwl;if(!L||!L.length)return;
  for(const w of L){w.t-=dt;if(w.t<=0&&w.hp>0)w.hp=0;}
  for(const w of L)if(w.hp<=0&&!w.gone){w.gone=1;emit({k:'efx',z:'cbardn',x:Math.round(w.x-Math.cos(w.a)*w.hl),y:Math.round(w.y-Math.sin(w.a)*w.hl),h:w.h0,a:Math.round(w.a*100)/100,r:w.hl*2,col:(PATHS[w.c]||PATHS[0]).col});}
  G.cwl=L.filter(w=>!w.gone);
}
function cardSnapW(){const L=G.cwl;return L&&L.length?{CW:L.map(w=>[w.id,Math.round(w.x),Math.round(w.y),Math.round(w.a*100)/100,Math.round(w.hl),Math.round(w.h0*10)/10,Math.max(1,Math.round(w.hp/w.max*100)),w.c,w.team])}:{};}
// kit helpers
function cardRandIds(){const pick=a=>a[Math.random()*a.length|0],A=CARDS.atk.slice().sort(()=>Math.random()-0.5);return [A[0].i,A[1].i,pick(CARDS.def).i,pick(CARDS.utl).i];}
// bots: when to use each card (botBrain, js/41)
function cardBotWant(p,S,tg,d){
  const hp=p.hp/p.maxHp;
  switch(S.id){
    case 'cgrenade':return d>180&&d<CARDV.gren.range-40;
    case 'clance':return d<CARDV.lance.range-100&&!(p.clnT>0);
    case 'cseek':return d<720;
    case 'cbarrier':return hp<0.65&&d<750&&!tg.isE;
    case 'cward':return hp<0.5&&d<800;
    case 'cblink':return hp<0.35?(p.inp.mx=-(tg.x-p.x)/Math.max(1,d),p.inp.my=-(tg.y-p.y)/Math.max(1,d),true):d>550&&d<900&&Math.random()<0.02;
    case 'cscout':return d<CARDV.scout.r&&!(tg.spT>G.time);
  }
  return false;
}

// ---------- client: lasting visuals ----------
const CVW={walls:new Map(),ward:new Map(),geo:null};
function cardViewWalls(v){
  const seen=new Set();
  for(const a of (v.CW||[])){const [id,x,y,ang,hl,h0,pct,c]=a;seen.add(id);let o=CVW.walls.get(id);
    const col=(PATHS[c]||PATHS[0]).col;
    if(!o){const g=new THREE.Group();
      const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:hdr(col,1.3),transparent:true,opacity:0.28,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
      const e=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:hdr(col,2.2),transparent:true,opacity:0.7,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
      g.add(m,e);scene.add(g);o={g,m,e,t0:performance.now()};CVW.walls.set(id,o);}
    const W=hl*2*S3,H=CARDV.bar.h,grow=Math.min(1,(performance.now()-o.t0)/180);
    o.g.position.set(tx(x),h0+GY(x,y),tz(y));o.g.rotation.y=-ang;
    o.m.scale.set(W,H*grow,1);o.m.position.y=H*grow/2;o.e.scale.set(W,0.06,1);o.e.position.y=H*grow;
    o.m.material.opacity=0.12+0.2*pct/100+0.05*Math.sin(performance.now()/90);}
  for(const [id,o] of CVW.walls)if(!seen.has(id)){scene.remove(o.g);o.g.traverse(q=>{if(q.isMesh){q.geometry.dispose();q.material.dispose();}});CVW.walls.delete(id);}
}
function cardViewWard(p,o,now){
  let b=CVW.ward.get(p.id);
  if(p.cw===undefined||!p.al){if(b){b.parent&&b.parent.remove(b);b.geometry.dispose();b.material.dispose();CVW.ward.delete(p.id);}return;}
  const col=(PATHS[getKit(p.id).path]||PATHS[0]).col;
  if(!b){b=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:hdr(col,1.4),transparent:true,opacity:0.22,depthWrite:false,blending:THREE.AdditiveBlending}));b.position.y=1.1;b.scale.setScalar(1.25);o.g.add(b);CVW.ward.set(p.id,b);}
  b.material.opacity=0.1+0.18*Math.min(1,p.cw/CARDV.ward.abs)+0.04*Math.sin(now/110);
}
function cardLanceFx(ev){
  const c=ev.col||'#fff',a=new THREE.Vector3(tx(ev.x),ev.h+GY(ev.x,ev.y),tz(ev.y)),b=new THREE.Vector3(tx(ev.x2),ev.h2+GY(ev.x2,ev.y2),tz(ev.y2));
  const o=PM3.get(ev.id);if(o){o.castT=0.25;const t=o.tip&&o.tip.getWorldPosition?o.tip.getWorldPosition(new THREE.Vector3()):null;if(t&&t.distanceTo(a)<2.5)a.copy(t);}
  const L=a.distanceTo(b);if(L<0.2)return;
  for(const [w,col,k] of [[0.09,'#ffffff',1.6],[0.28,c,1.1],[0.6,c,0.35]]){
    const m=new THREE.Mesh(_bbGeo,new THREE.MeshBasicMaterial({color:hdr(col,k),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    m.position.copy(a);m.lookAt(b);m.scale.set(w,w,L);scene.add(m);BBEAM.push({m,w,life:0.35,max:0.35});}
}
// spotted enemies: diamond above the head, seen through walls (drawHUD, js/38) • minimap ring (drawMinimap)
function cardHudSpots(me,P){
  if(!me)return;const t=performance.now();
  for(const p of P){if(p.sp!==me.tm+1||!p.al||p.id===me.id)continue;
    const s=toScreen(p.x,(p.z||0)+2.7,p.y);if(!s)continue;const r=7+Math.sin(t/120)*1.2;
    cx.save();cx.translate(s[0],s[1]);cx.rotate(Math.PI/4);cx.fillStyle='rgba(255,70,60,0.9)';cx.strokeStyle='rgba(0,0,0,0.75)';cx.lineWidth=2;cx.fillRect(-r/2,-r/2,r,r);cx.strokeRect(-r/2,-r/2,r,r);cx.restore();}
}
if(window.WD)Object.assign(window.WD,{CARDV,CARDS,CARD_SLOT,cardRandIds,cardWallRay});
