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
const DASH2={on:true,t1:0.18,d1:150,t2:0.34,d2:105,grav:1.6,ease:0.85,tg:0.34,spg:560,groundRoll:false,hop:PLAY.jump*1.27,chain:0.9,cd:2,airMax:2,push:260,inv:0.2,bumpR:12,
  flipD:140,flipEase:0.5,roll:true,rollT:0.66,rollH:1.0,redir:true,redirAt:0.5,redirMin:0.5};
// smooth-movement round (user 2026-12-06): Dash 1 on the ground or low in the air (feet < rollH m above the floor) = low tight roll (`rollT`, same distance d1),
//  higher = the old straight dash • Dash 2 flip = the approved 2026-12-05 flip (user 2026-12-06: the longer one read worse) • once past `redirAt` of the flip, a new move direction
//  (more than acos(redirMin) away) turns the rest of the flip toward it, once.
function dash2(p,inp,pr,dt,mx,my){
  const D=DASH2,onG=p.z<=groundH(p.x,p.y,p.z)+0.3;
  if(onG&&!(p.dash>0))p.d2air=0;
  if(p.d2f&&(p.d2g?G.time-p.d2t>p.d2dur:onG&&G.time-p.d2t>0.15)||p.d2f&&G.time-p.d2t>2)p.d2f=0;   // roll ends on time, jump flip on landing
  if(D.redir&&p.d2f===1&&!p.d2g&&!p.d2rd&&p.dash>0&&(mx||my)&&G.time-p.d2t>=p.d2dur*D.redirAt&&mx*p.dashX+my*p.dashY<D.redirMin){   // flip redirect (once, after halfway)
    const l=Math.hypot(mx,my);p.dashX=mx/l;p.dashY=my/l;p.d2rd=1;p.d2a2=Math.atan2(p.dashY,p.dashX);p.d2rt=G.time-p.d2t;emit({k:'efx',z:'d2redir',x:Math.round(p.x),y:Math.round(p.y),h:Math.round((p.z||0)*10)/10,id:p.id});}
  if(p.d2n&&G.time>p.d2w)p.d2n=0;   // chain window passed: next dash is a fresh first dash
  if(p.d2on&&p.dash>0){   // bump: small push on enemies we touch, once each per dash
    for(const t of foesOf(p.team)){if(!t.alive||p.d2hit.has(t))continue;
      if(Math.hypot(t.x-p.x,t.y-p.y)>PR+(t.r||PR)+D.bumpR||Math.abs((t.z||0)-(p.z||0))>1.8)continue;
      p.d2hit.add(t);knock(t,p.x,p.y,D.push);}}
  const left=Math.max(0,(p.d2cd||0)-G.time);p.cd.dodge=left;p.cdMax.dodge=D.cd;
  if(pr.sp&&p.dash>0&&p.d2n===1&&left<=0)p.d2buf=G.time;   // 2nd press while the 1st dash / roll is still going: keep it, flip as soon as it ends (was dropped)
  const want=pr.sp||p.d2buf&&G.time-p.d2buf<0.4&&!(p.dash>0);
  if(!want||left>0||p.dash>0||p.esurf||p.eFlip||p.rgT>0||p.root>0)return false;
  p.d2buf=0;
  if(!onG&&(p.d2air|0)>=D.airMax)return false;
  let dx=mx,dy=my;if(!dx&&!dy){dx=Math.cos(p.ang);dy=Math.sin(p.ang);}const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  const second=p.d2n===1;
  const roll=!second&&D.roll&&(p.z||0)-groundH(p.x,p.y,p.z)<D.rollH;
  p.d2n=second?0:1;p.d2w=G.time+(roll?D.rollT:D.t1)+D.chain;p.d2k=((p.d2k|0)+1)%100;p.d2rd=0;
  if(second)p.d2cd=G.time+D.cd*p.buffs.cdr;
  p.dash=second?D.t2:D.t1;p.d2T=p.dash;p.dashSp=(second?D.d2:D.d1)/(p.dash*(1-D.ease/2));p.dashX=dx;p.dashY=dy;p.inv=Math.max(p.inv||0,D.inv);p.shieldOn=false;   // peak speed; js/11 eases it down to (1-ease) so the distance stays d1/d2 (user 2026-12-05)
  p.d2on=1;p.d2hit=new Set();p.d2f=second?1:0;p.d2a=Math.atan2(dy,dx);
  if(!onG)p.d2air=(p.d2air|0)+1;
  p.d2g=0;p.d2fe=0;
  if(roll){p.dash=p.d2T=D.rollT;p.dashSp=D.d1/(D.rollT*ROLL_MEAN);p.d2f=1;p.d2g=1;p.d2r=1;p.d2t=G.time;p.d2dur=D.rollT;p.d2h=0;if(!onG)p.d2air=Math.max(0,(p.d2air|0)-1);emit({k:'dash',x:p.x,y:p.y,r:1});return true;}   // Dash 1 roll (gravity on: a low air roll drops to the floor)
  p.d2r=0;
  if(second&&p.pathIdx===LIGHTP){p.dash=0;p.d2on=0;p.d2f=0;lightBlink(p,dx,dy);return true;}   // Light: 2nd dash = Light Step blink (user 2026-12-04)
  if(second&&onG&&D.groundRoll){p.d2g=1;p.dash=p.d2T=D.tg;p.dashSp=D.spg;p.d2h=0;p.d2t=G.time;p.d2dur=D.tg;}   // ground roll (user 2026-12-04)
  else if(second){const h=Math.max(0,p.z-groundH(p.x,p.y,p.z)),U=D.hop;p.vz=U;p.jumpAir=true;p.d2h=0;p.d2t=G.time;const g=D.grav*PLAY.gk;p.d2dur=U/(31*g)+Math.sqrt(2*(U*U/(62*g)+h)/(19.5*g));p.dash=p.d2T=p.d2dur;p.dashSp=D.flipD/(p.d2dur*(1-D.flipEase/2));p.d2fe=1;}   // flip: the push lasts the whole jump and ends near run speed (no slow-down then speed-up mid-air, user 2026-12-07)   // air: jump flip (jump gravity 31 up / 19.5 down, js/11)
  else if(!onG){p.d2h=1;p.vz=0;}else p.d2h=0;
  emit({k:'dash',x:p.x,y:p.y});
  return true;
}
function dash2End(p){p.d2on=0;p.d2h=0;p.d2T=0;}
// full reset (match start / respawn): the d2* stamps are absolute G.time and G.time restarts at 0 each match → old ones meant a ~400 s Dash cooldown and a stuck flip pose
function dash2Reset(p){dash2End(p);p.d2f=p.d2g=p.d2r=p.d2n=p.d2rd=p.d2fe=p.d2air=p.d2buf=p.d2cd=p.d2w=p.d2t=0;p.d2hit=null;}
// roll speed over the roll (user 2026-12-06, like action-game dodge rolls): crouch first (slow), most of the distance while rolling, almost still in the crouch at the end
//  rollT phases (view js/72-dash-pose D2R): dip 0..0.2 • roll 0.2..0.88 • crouch ..1 • the stand-up after it is view-only (you can walk out of it)
function rollProf(u){const sm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
  return u<0.2?0.3*sm(u/0.2):u<0.35?0.3+0.7*sm((u-0.2)/0.15):u<0.72?1:u<0.92?1-0.9*sm((u-0.72)/0.2):0.1*(1-sm((u-0.92)/0.08));}
// ROLL_F = speed floor (user 2026-12-07: the dip to ~0 at the roll start/end read as a stutter) • d1/d2/flipD scaled with the faster walk
const ROLL_F=0.6,rollSp=u=>ROLL_F+(1-ROLL_F)*rollProf(u);
const ROLL_MEAN=(()=>{let a=0;for(let i=0;i<200;i++)a+=rollSp((i+0.5)/200);return a/200;})();
function dash2Sp(p,ds){if(!(p.d2on&&p.d2T>0))return ds;if(p.mudD>0)ds*=MUDS.v.dash;   // in Mud Swamp: dash goes 40% less far
  const u=Math.min(1,1-Math.max(0,p.dash)/p.d2T);return p.d2r?ds*rollSp(u):ds*(1-(p.d2fe?DASH2.flipEase:DASH2.ease)*u);}   // dash: fast start, eases out • roll: rollProf
function dash2Snap(p){const a=Math.round(p.d2a*100)/100;if(p.d2f&&G.time-p.d2t<2)return p.d2rd?[a,p.d2g?3:2,Math.round(p.d2dur*100)/100,p.d2k|0,Math.round(p.d2a2*100)/100,Math.round(p.d2rt*100)/100]:[a,p.d2g?3:2,Math.round(p.d2dur*100)/100,p.d2k|0];if(p.d2on&&p.dash>0)return [a,1,0,p.d2k|0];}   // [angle, 1 dash | 2 flip | 3 roll, air/roll time, event id, redirect angle, redirect time]
