// =====================================================================
//  Ledge grab (smooth-movement round, user 2026-12-06, designs/movement-smooth.md §1) — host side
//   • Jump at a high edge and come up a little short: falling past the edge while moving / facing into it = the hands catch it, you hang.
//   • Hang: hold W (into the wall) = quick vault up past the lip (user 2026-12-06: faster, higher) • Jump = strong pull-up (yank, body shoots up over the lip)
//     • A/D = shimmy along the edge • anything else (S, attack, skill, dash, stun) = let go.
//   • Only edges up to `maxH` above the floor below can be caught (taller = stairs only, designs/tdm-arena.md).
//  Snapshot `lgd` = [phase 0 hang | 1 slow pull | 2 jump pull, progress 0..1, wall normal angle, shimmy -1/0/1] (view: js/72-loco.js).
// =====================================================================
const LEDGE={on:true,hang:2.0,catchHi:0.5,catchLo:0.5,maxH:2.8,vzMax:1.5,probe:PR+7,face:0.45,pullT:0.42,pullUp:0.7,pullVz:1.6,jumpT:0.34,jumpVz:4.2,jumpIn:0.55,holdW:0.16,shimmy:30,regrab:0.4,catchT:0.1};
// ledge in front of p along (dx,dy): {top (height above main ground), ex,ey (edge point), nx,ny (wall normal, toward p)} or null
function ledgeFind(p,dx,dy,feet){
  const L=LEDGE,q=feet+L.hang+L.catchHi;   // highest top we may catch from here
  const ax=p.x+dx*L.probe,ay=p.y+dy*L.probe,top=groundH(ax,ay,q-0.35);   // obs tops count up to z+0.35 (js/04 groundH)
  if(top-feet<L.hang-L.catchLo||top>q+0.05)return null;
  if(groundH(ax,ay,top+1.9)-top>0.3)return null;   // something stacked on the edge: no room to climb
  if(top-groundH(p.x,p.y,feet)>L.maxH)return null;   // too tall: stairs only
  // edge distance along 3 rays → wall line → normal (works for boxes, capsules and floor slabs)
  const edge=a=>{const c=Math.cos(a),s=Math.sin(a);for(let d=0;d<=L.probe+6;d+=1){if(groundH(p.x+c*d,p.y+s*d,q-0.35)>=top-0.06)return [p.x+c*d,p.y+s*d];}return null;};
  const a0=Math.atan2(dy,dx),e0=edge(a0);if(!e0)return null;
  const e1=edge(a0-0.35),e2=edge(a0+0.35);let nx=-dx,ny=-dy;
  if(e1&&e2){const tx=e2[0]-e1[0],ty=e2[1]-e1[1],l=Math.hypot(tx,ty);if(l>0.5){nx=ty/l;ny=-tx/l;if(nx*dx+ny*dy>0){nx=-nx;ny=-ny;}}}
  return {top,ex:e0[0],ey:e0[1],nx,ny};
}
// called after movement while airborne: catch an edge when falling past it
function ledgeTry(p,mx,my){
  const L=LEDGE;if(!L.on||p.ldg||G.time<(p.ldgCd||0)||p.fly||p.vz>L.vzMax||p.dash>0&&p.d2f||p.esurf||p.rgT>0||p.stun>0)return;
  const feet=p.z||0;if(feet<=groundH(p.x,p.y,feet)+0.3)return;
  let dx,dy;
  if(mx||my){dx=mx;dy=my;}else{dx=Math.cos(p.ang);dy=Math.sin(p.ang);}   // move keys into the wall, or facing it with no keys
  const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  const f=ledgeFind(p,dx,dy,feet);if(!f)return;
  if(-(f.nx*dx+f.ny*dy)<L.face)return;   // must push / face into the wall
  p.ldg={ph:0,t:0,top:f.top,nx:f.nx,ny:f.ny,ex:f.ex,ey:f.ey,z0:feet,sh:0,w:0};
  ledgePlace(p);p.vz=0;p.vx=p.vy=0;p.mvx=p.mvy=0;p.jumpAir=false;p.dash=0;dash2End(p);p.d2f=0;
  emit({k:'efx',z:'ldgrab',x:Math.round(p.x),y:Math.round(p.y),h:Math.round(f.top*10)/10,id:p.id});
}
function ledgePlace(p){const g=p.ldg;p.x=g.ex+g.nx*(PR+0.5);p.y=g.ey+g.ny*(PR+0.5);}
function ledgeLet(p,push){const g=p.ldg;p.ldg=null;p.ldgCd=G.time+LEDGE.regrab;if(push&&g){p.x+=g.nx*3;p.y+=g.ny*3;}p.vz=Math.min(p.vz||0,0);}
// every tick while hanging / pulling • true = handled (skip the rest of updatePlayer) • false = let go this tick, normal update continues (so the attack / dash that let go still happens)
function ledgeTick(p,inp,pr,dt,canAct){
  const L=LEDGE,g=p.ldg;
  p.vz=0;p.vx=p.vy=0;p.mvx=p.mvy=0;p.jumpAir=false;p.wSpd=0;p.airPose=0;
  g.t+=dt;
  if(g.ph>0){   // pulling up: scripted path, no collisions (we pass the lip)
    const T=g.ph===2?L.jumpT:L.pullT,u=Math.min(1,g.t/T),hx=g.ex+g.nx*(PR+0.5),hy=g.ey+g.ny*(PR+0.5),ix=g.ex-g.nx*(PR+4),iy=g.ey-g.ny*(PR+4);
    const z0=g.top-L.hang;
    if(g.ph===1){const rise=_ldgE(u/0.6),over=_ldgS((u-0.3)/0.7);p.z=z0+(L.hang+L.pullUp)*rise;p.x=hx+(ix-hx)*over;p.y=hy+(iy-hy)*over;}   // W: quick explosive vault (user 2026-12-06): shoots up past the lip, then drops onto it
    else{const rise=_ldgS(u/0.7),over=_ldgS((u-0.3)/0.7);p.z=z0+(L.hang+0.55)*rise;p.x=hx+(ix-hx)*over;p.y=hy+(iy-hy)*over;}
    if(u>=1){p.ldg=null;p.ldgCd=G.time+0.2;
      if(g.ph===2){p.vz=L.jumpVz*Math.sqrt(PLAY.gk);p.jumpAir=true;p.airPose=1;const s=PLAY.walk*L.jumpIn;p.mvx=-g.nx*s;p.mvy=-g.ny*s;}   // little air after the yank, carried in over the lip
      else{p.vz=L.pullVz*Math.sqrt(PLAY.gk);p.jumpAir=true;p.airPose=1;const sp=PLAY.walk*0.35;p.mvx=-g.nx*sp;p.mvy=-g.ny*sp;}   // small air over the lip, lands on top
      emit({k:'efx',z:'ldup',x:Math.round(p.x),y:Math.round(p.y),h:Math.round(g.top*10)/10,id:p.id,m:g.ph});
    }
    return true;
  }
  // hanging
  if(!canAct||p.fly||p.rgT>0){ledgeLet(p,true);return false;}
  const z0=g.top-L.hang;p.z+=(z0-p.z)*Math.min(1,dt/L.catchT);   // settle into the hang (catch slightly above it = small drop onto the arms)
  let mx,my;if(typeof inp.mx==='number'){mx=inp.mx;my=inp.my;}else{mx=(inp.r?1:0)-(inp.l?1:0);my=(inp.d?1:0)-(inp.u?1:0);}
  const ml=Math.hypot(mx,my);if(ml){mx/=ml;my/=ml;}
  const into=-(mx*g.nx+my*g.ny),side=mx*-g.ny+my*g.nx;   // + = into the wall • + = along tangent (-ny,nx)
  if(pr.jp){g.ph=2;g.t=0;emit({k:'efx',z:'ldyank',x:Math.round(p.x),y:Math.round(p.y),h:Math.round(g.top*10)/10,id:p.id});return true;}
  if(inp.fire||pr.q||pr.e||pr.r||pr.f||pr.x||pr.sp||inp.sh||ml&&into<-0.5){ledgeLet(p,true);return false;}   // any other action = let go
  if(ml&&into>0.6&&Math.abs(side)<0.8){g.w+=dt;if(g.w>=L.holdW&&g.t>0.12){g.ph=1;g.t=0;return true;}}else g.w=0;
  g.sh=0;
  if(ml&&Math.abs(side)>0.55&&into>-0.5){   // shimmy along the edge, stop where it ends
    const s=Math.sign(side),tx=-g.ny*s,ty=g.nx*s,ox=p.x,oy=p.y;p.x+=tx*L.shimmy*dt;p.y+=ty*L.shimmy*dt;
    const f=ledgeFind(p,-g.nx,-g.ny,z0);
    if(f&&Math.abs(f.top-g.top)<0.25){g.top=f.top;g.ex=f.ex;g.ey=f.ey;g.nx=f.nx;g.ny=f.ny;ledgePlace(p);g.sh=s;}else{p.x=ox;p.y=oy;}
  }
  return true;
}
function _ldgE(x){x=Math.min(1,Math.max(0,x));return 1-(1-x)*(1-x)*(1-x);}   // ease-out: fast start
function _ldgS(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);}
function ledgeSnap(p){const g=p.ldg;if(!g)return;const T=g.ph===2?LEDGE.jumpT:g.ph===1?LEDGE.pullT:1;return [g.ph,Math.round(Math.min(1,g.ph?g.t/T:g.t)*100)/100,Math.round(Math.atan2(g.ny,g.nx)*100)/100,g.sh];}
