// =====================================================================
//  Arena map systems (user 2026-12-06, arena maps in the style of class-skill arena games) — host side
//   • Void: maps with `vd` (island top height, m). Falling more than ARS.vd.below under it = thrown back up onto the last
//     ground you stood on (arc peaking ARS.vd.peak m above it), lose ARS.vd.dmg of max HP. Nobody dies to a fall, edges are just risky.
//   • Jump pads / boosters (Map Builder `jpad`): stand on one = shot straight up `up` m; you steer in the air (user 2026-12-06: boost up only).
//     Place them at the foot of a high spot.
//   • Health cubes (Map Builder `hpc`): walk into one (not at full HP) = heal; small +25 % / back in 20 s, big +60 % / 45 s.
//   • Gusts (Map Builder `wind` with Gust blow/calm s, user 2026-12-09 snow map): push zone that blows `on` s then rests `off` s
//     (loop by match time + `ph`), pushes everyone inside along dx,dy at s m/s (ground + air). No gust fields = always on.
//   • Ice floor (surface 'ice' → env mask): standing on it = slippery (p.slip, gentler than spell slip: p.iceK).
//   • Timed gates (Map Builder `gate`): portcullis = capsule obs k:'gate', open `on` s / closed `off` s (match time + ph).
//     Collision toggles on host + clients (arsGates); look/warning js/72-arena-view.js.
//   • Avalanche = gust with `dm` (HP share lost once per gust, the first time it catches you) + `wn` s warning (rumble + snow puffs, view).
//   • Hazard / heal zones (Map Builder `hz`, rect): spike / fire hurt `v` HP/s, spring heals (v < 0); timed like gates (on 0 = always).
//     Ticks every 0.5 s while you stand inside on the ground (no damage numbers spam).
//   Match time: host G.time, clients ARSV.at from snapshot AT (+ time since it arrived) → arsT().
//  Void throw-back flight: p.jpT > 0 = fixed path (no walking), p.jvx/jvy px/s (js/11 movement uses it).
//  Snapshot `HC` = one char per cube, 1 = ready (view js/72-arena-view.js).
// =====================================================================
const ARS={vd:{below:6,dmg:0.15,peak:3.5},pad:{r:PR+16,cd:0.6,zTol:0.6},hpc:{r:PR+18,zTol:1.8,small:[0.25,20],big:[0.6,45]},G:22};
function arsMapId(){return (G&&G.map)||builtMap||'';}   // guests have no G: use the built map
function arsMap(){return MAPS[arsMapId()]||null;}
const arsT=()=>NET.isHost?G.time:(ARSV.at||0)+(performance.now()-(ARSV.atR||performance.now()))/1000;
// loop phase: returns u = seconds into the loop, cyc = loop length
const arsLoop=(q,t)=>{const c=(q.on||0)+(q.off||0);return c>0?((t+(q.ph||0))%c+c)%c:0;};
const arsGust=(q,t)=>!(q.on>0)||arsLoop(q,t)<q.on;   // wind zone blowing now?
const arsGateOpen=(q,t)=>arsLoop(q,t)<q.on;
const arsHzOn=(q,t)=>!(q.on>0)||arsLoop(q,t)<q.on;
// gates → obs hgt (0 = open) • called by host arsTick + client arsView
function arsGates(){
  const m=arsMap();if(!m||!m.gateObs||!m.gateObs.length)return;const t=arsT();
  for(const o of m.gateObs||[]){const op=arsGateOpen(m.gate[o.gi],t);
    if(op&&o.hgt>0){o.top-=o.hgt;o.hgt=0;}else if(!op&&o.hgt===0){o.hgt=o.H0;o.top+=o.H0;}}
}
// ice mask lookup (env kind 'ice', 1 bit per 1 m cell)
function arsIce(m,x,y){
  if(m.iceM===undefined){m.iceM=(m.fm&&m.fm.env||[]).filter(e=>e.k==='ice').map(e=>{const b=atob(e.m),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return {x0:e.x0,y0:e.y0,c:e.c,nx:e.nx,ny:e.ny,u};});}
  for(const e of m.iceM){const i=Math.floor((x-e.x0)/e.c),j=Math.floor((y-e.y0)/e.c);if(i<0||j<0||i>=e.nx||j>=e.ny)continue;const k=j*e.nx+i;if(e.u[k>>3]>>(k&7)&1)return true;}
  return false;
}
// cubes for the current map (state = respawn timer, 0 = ready)
function arsCubes(){const m=arsMap();if(G.hpcMap!==G.map){G.hpcMap=G.map;G.hpc=(m&&m.hpc||[]).map((c,i)=>({i,x:c.x,y:c.y,h:c.h||0,b:c.b?1:0,t:0}));}return G.hpc;}
function arsTick(dt){arsGates();for(const c of arsCubes())if(c.t>0){c.t-=dt;if(c.t<=0){c.t=0;emit({k:'ars',z:'hpup',x:c.x,y:c.y,h:c.h,n:c.i});}}}
function arsSnap(){const c=G.hpc;return c&&c.length&&G.hpcMap===G.map?c.map(q=>q.t>0?'0':'1').join(''):'';}
// ballistic arc from p to (tx,ty,z1) peaking `peak` m above the landing (clears the island edge) → returns flight time
function arsFly(p,tx,ty,z1,peak){const G2=2*ARS.G,vz=Math.sqrt(G2*Math.max(0.5,z1+peak-p.z)),T=(vz+Math.sqrt(Math.max(0,vz*vz-G2*(z1-p.z))))/ARS.G;p.vz=vz;p.jpT=T;p.jpT0=T;p.jvx=(tx-p.x)/T;p.jvy=(ty-p.y)/T;p.jumpAir=false;p.dash=0;p.mvx=p.mvy=0;return T;}
// every tick for alive players, after movement + gravity (js/11 updatePlayer)
function arsPlayer(p,dt){
  const m=arsMap();if(!m||p.fly)return;
  const gh=groundH(p.x,p.y,p.z),onG=p.z<=gh+0.05&&!(p.vz>0.1);
  if(p.jpT>0){p.jpT-=dt;if(p.jpT<=0||onG&&p.jpT<0.9*(p.jpT0||1)){p.jpT=0;p.jvx=p.jvy=0;}}
  // void
  if(m.vd){
    if(onG&&p.z>=m.vd-0.5&&!(p.jpT>0))p.safe=[p.x,p.y,p.z];
    if(p.z<m.vd-ARS.vd.below&&!(p.jpT>0)){
      const s=p.safe||arsNearSpawn(p);
      damage(p,p.maxHp*ARS.vd.dmg,null,'void',false);
      if(!p.alive||p.downed)return;
      arsFly(p,s[0],s[1],s[2],ARS.vd.peak);p.ldg=null;
      emit({k:'ars',z:'void',x:Math.round(p.x),y:Math.round(p.y),h:Math.round(p.z*10)/10,id:p.id});
      return;
    }
  }
  // jump pads
  if(m.jpad&&onG&&!(p.jpT>0)&&G.time>=(p.padCd||0))for(const q of m.jpad){
    if(Math.abs(p.z-q.h)>ARS.pad.zTol||(p.x-q.x)**2+(p.y-q.y)**2>ARS.pad.r**2)continue;
    p.vz=Math.sqrt(2*ARS.G*Math.max(0.5,q.up));p.jumpAir=false;p.dash=0;p.padCd=G.time+ARS.pad.cd+0.4;   // straight up only (user 2026-12-06): steer onto the high ground yourself
    emit({k:'ars',z:'pad',x:Math.round(q.x),y:Math.round(q.y),h:q.h,id:p.id});
    break;
  }
  // gusts: steady push (vx/vy decays exp(-6 dt) in js/11 → adding 6·v·dt settles at v)
  if(m.wind&&!(p.jpT>0)){const t=G.time;for(const q of m.wind){
    if(p.x<q.x0||p.x>q.x1||p.y<q.y0||p.y>q.y1||!arsGust(q,t))continue;
    const k=q.on>0?Math.min(1,arsLoop(q,t)/0.5,(q.on-arsLoop(q,t))/0.4+0.25):1,a=6*q.s*20*k*dt;   // soft start/end of a gust
    p.vx+=q.dx*a;p.vy+=q.dy*a;
    if(q.dm>0){const c=Math.floor((t+(q.ph||0))/(q.on+q.off)),k2='av'+m.wind.indexOf(q);p.avC=p.avC||{};if(p.avC[k2]!==c){p.avC[k2]=c;p.vz=Math.max(p.vz||0,5);damage(p,p.maxHp*q.dm,null,'void',false);emit({k:'ars',z:'aval',x:Math.round(p.x),y:Math.round(p.y),h:0,id:p.id});if(!p.alive||p.downed)return;}}}}
  // hazard / heal zones (0.5 s ticks)
  if(m.hz){const t=G.time;for(const q of m.hz){
    if(p.x<q.x0||p.x>q.x1||p.y<q.y0||p.y>q.y1||!arsHzOn(q,t)||p.z>(q.h||0)+(q.k==='spring'?0.6:0.9))continue;
    p.hzT=(p.hzT||0)-dt;if(p.hzT>0)break;p.hzT=0.5;
    if(q.v<0){if(p.hp<p.maxHp){healT(p,-q.v*0.5);emit({k:'ars',z:'spr',x:Math.round(p.x),y:Math.round(p.y),h:q.h||0});}}
    else{damage(p,q.v*0.5,null,q.k==='fire'?'fire':'trap',false);if(!p.alive||p.downed)return;}
    break;}}
  // ice floor
  if(onG&&m.fm&&m.fm.env&&m.fm.env.length&&arsIce(m,p.x,p.y)){p.slip=Math.max(p.slip||0,0.12);p.iceK=G.time+0.12;}
  // health cubes
  if(p.hp<p.maxHp)for(const c of arsCubes()){
    if(c.t>0||Math.abs(p.z-c.h)>ARS.hpc.zTol||(p.x-c.x)**2+(p.y-c.y)**2>ARS.hpc.r**2)continue;
    const S=c.b?ARS.hpc.big:ARS.hpc.small;healT(p,p.maxHp*S[0]);c.t=S[1];
    emit({k:'ars',z:'hp',x:c.x,y:c.y,h:c.h,n:c.i,b:c.b,id:p.id});
    break;
  }
}
function arsNearSpawn(p){const s=spawnPts();let b=s[0],d=1e18;for(const q of s){const e=(q[0]-p.x)**2+(q[1]-p.y)**2;if(e<d){d=e;b=q;}}return b?[b[0],b[1],groundH(b[0],b[1],200)]:[MW/2,MH/2,groundH(MW/2,MH/2,200)];}
