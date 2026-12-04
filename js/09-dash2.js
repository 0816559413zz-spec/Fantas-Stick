// =====================================================================
//  Shared Dash for every class (TDM, user 2026-12-04): replaces each class's own Shift skill while DASH2.on.
//   • Shift = quick dash toward the move keys (or facing). One dash alone = no cooldown. Distances d1/d2 (user 2026-12-05: 100 / 80), fast start easing out.
//   • A 2nd dash right after (within `chain` s), then cooldown `cd` s: jump (`hop`) and flip toward the dash, on the ground and in the air
//     (user 2026-12-04; the ground roll `groundRoll` is off: with the long robe it read as floating).
//   • Dash in the air = no falling during the dash (max `airMax` air dashes before touching the ground).
//   • Bumping an enemy = small push only (no damage, no ragdoll).
//   • Light: the 2nd dash is a blink instead (js/09-light lightBlink).
//  Snapshot `d2` = [dash angle, 1 first dash | 2 air flip | 3 ground roll, flip/roll time] (js/72: lean pose / jump flip). Body keeps facing the aim.
// =====================================================================
const DASH2={on:true,t1:0.18,d1:100,t2:0.34,d2:80,grav:2,ease:0.85,tg:0.34,spg:560,groundRoll:false,hop:PLAY.jump*0.9,chain:0.9,cd:2,airMax:2,push:260,inv:0.2,bumpR:12};
function dash2(p,inp,pr,dt,mx,my){
  const D=DASH2,onG=p.z<=groundH(p.x,p.y,p.z)+0.3;
  if(onG&&!(p.dash>0))p.d2air=0;
  if(p.d2f&&(p.d2g?G.time-p.d2t>p.d2dur:onG&&G.time-p.d2t>0.15)||p.d2f&&G.time-p.d2t>2)p.d2f=0;   // roll ends on time, jump flip on landing
  if(p.d2n&&G.time>p.d2w)p.d2n=0;   // chain window passed: next dash is a fresh first dash
  if(p.d2on&&p.dash>0){   // bump: small push on enemies we touch, once each per dash
    for(const t of foesOf(p.team)){if(!t.alive||p.d2hit.has(t))continue;
      if(Math.hypot(t.x-p.x,t.y-p.y)>PR+(t.r||PR)+D.bumpR||Math.abs((t.z||0)-(p.z||0))>1.8)continue;
      p.d2hit.add(t);knock(t,p.x,p.y,D.push);}}
  const left=Math.max(0,(p.d2cd||0)-G.time);p.cd.dodge=left;p.cdMax.dodge=D.cd;
  if(!pr.sp||left>0||p.dash>0||p.esurf||p.eFlip||p.rgT>0||p.root>0)return false;
  if(!onG&&(p.d2air|0)>=D.airMax)return false;
  let dx=mx,dy=my;if(!dx&&!dy){dx=Math.cos(p.ang);dy=Math.sin(p.ang);}const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  const second=p.d2n===1;
  p.d2n=second?0:1;p.d2w=G.time+D.t1+D.chain;
  if(second)p.d2cd=G.time+D.cd*p.buffs.cdr;
  p.dash=second?D.t2:D.t1;p.d2T=p.dash;p.dashSp=(second?D.d2:D.d1)/(p.dash*(1-D.ease/2));p.dashX=dx;p.dashY=dy;p.inv=Math.max(p.inv||0,D.inv);p.shieldOn=false;   // peak speed; js/11 eases it down to (1-ease) so the distance stays d1/d2 (user 2026-12-05)
  p.d2on=1;p.d2hit=new Set();p.d2f=second?1:0;p.d2a=Math.atan2(dy,dx);
  if(!onG)p.d2air=(p.d2air|0)+1;
  p.d2g=0;
  if(second&&p.pathIdx===LIGHTP){p.dash=0;p.d2on=0;p.d2f=0;lightBlink(p,dx,dy);return true;}   // Light: 2nd dash = Light Step blink (user 2026-12-04)
  if(second&&onG&&D.groundRoll){p.d2g=1;p.dash=p.d2T=D.tg;p.dashSp=D.spg;p.d2h=0;p.d2t=G.time;p.d2dur=D.tg;}   // ground roll (user 2026-12-04)
  else if(second){const h=Math.max(0,p.z-groundH(p.x,p.y,p.z)),U=D.hop;p.vz=U;p.jumpAir=true;p.d2h=0;p.d2t=G.time;const g=D.grav;p.d2dur=U/(31*g)+Math.sqrt(2*(U*U/(62*g)+h)/(19.5*g));}   // air: jump flip (jump gravity 31 up / 19.5 down, js/11)
  else if(!onG){p.d2h=1;p.vz=0;}else p.d2h=0;
  emit({k:'dash',x:p.x,y:p.y});
  return true;
}
function dash2End(p){p.d2on=0;p.d2h=0;p.d2T=0;}
function dash2Sp(p,ds){return p.d2on&&p.d2T>0?ds*(1-DASH2.ease*Math.min(1,1-Math.max(0,p.dash)/p.d2T)):ds;}   // fast start, eases out
function dash2Snap(p){if(p.d2f&&G.time-p.d2t<2)return [Math.round(p.d2a*100)/100,p.d2g?3:2,Math.round(p.d2dur*100)/100];if(p.d2on&&p.dash>0)return [Math.round(p.d2a*100)/100,1];}
