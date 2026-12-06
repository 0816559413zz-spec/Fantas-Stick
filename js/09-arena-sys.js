// =====================================================================
//  Arena map systems (user 2026-12-06, arena maps in the style of class-skill arena games) — host side
//   • Void: maps with `vd` (island top height, m). Falling more than ARS.vd.below under it = thrown back up onto the last
//     ground you stood on (arc peaking ARS.vd.peak m above it), lose ARS.vd.dmg of max HP. Nobody dies to a fall, edges are just risky.
//   • Jump pads (Map Builder `jpad`): stand on one = launched along its direction: distance d (px), peak up (m), landing dh (m).
//   • Health cubes (Map Builder `hpc`): walk into one (not at full HP) = heal; small +25 % / back in 20 s, big +60 % / 45 s.
//  Flight from a pad / the void: p.jpT > 0 = fixed path (no walking), p.jvx/jvy px/s (js/11 movement uses it).
//  Snapshot `HC` = one char per cube, 1 = ready (view js/72-arena-view.js).
// =====================================================================
const ARS={vd:{below:6,dmg:0.15,peak:3.5},pad:{r:PR+16,cd:0.6,zTol:0.6},hpc:{r:PR+18,zTol:1.8,small:[0.25,20],big:[0.6,45]},G:22};
function arsMap(){return MAPS[G.map]||null;}
// cubes for the current map (state = respawn timer, 0 = ready)
function arsCubes(){const m=arsMap();if(G.hpcMap!==G.map){G.hpcMap=G.map;G.hpc=(m&&m.hpc||[]).map((c,i)=>({i,x:c.x,y:c.y,h:c.h||0,b:c.b?1:0,t:0}));}return G.hpc;}
function arsTick(dt){for(const c of arsCubes())if(c.t>0){c.t-=dt;if(c.t<=0){c.t=0;emit({k:'ars',z:'hpup',x:c.x,y:c.y,h:c.h,n:c.i});}}}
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
    const vz=Math.sqrt(2*ARS.G*Math.max(0.5,q.up)),dh=q.dh||0,T=(vz+Math.sqrt(Math.max(0,vz*vz-2*ARS.G*dh)))/ARS.G;
    p.vz=vz;p.jpT=T;p.jpT0=T;p.jvx=Math.cos(q.a)*q.d/T;p.jvy=Math.sin(q.a)*q.d/T;p.jumpAir=false;p.dash=0;p.mvx=p.mvy=0;p.padCd=G.time+T+ARS.pad.cd;
    emit({k:'ars',z:'pad',x:Math.round(q.x),y:Math.round(q.y),h:q.h,id:p.id});
    break;
  }
  // health cubes
  if(p.hp<p.maxHp)for(const c of arsCubes()){
    if(c.t>0||Math.abs(p.z-c.h)>ARS.hpc.zTol||(p.x-c.x)**2+(p.y-c.y)**2>ARS.hpc.r**2)continue;
    const S=c.b?ARS.hpc.big:ARS.hpc.small;healT(p,p.maxHp*S[0]);c.t=S[1];
    emit({k:'ars',z:'hp',x:c.x,y:c.y,h:c.h,n:c.i,b:c.b,id:p.id});
    break;
  }
}
function arsNearSpawn(p){const s=spawnPts();let b=s[0],d=1e18;for(const q of s){const e=(q[0]-p.x)**2+(q[1]-p.y)**2;if(e<d){d=e;b=q;}}return b?[b[0],b[1],groundH(b[0],b[1],200)]:[MW/2,MH/2,groundH(MW/2,MH/2,200)];}
