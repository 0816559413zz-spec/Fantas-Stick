// =====================================================================
//  Views for js/09-glide (user 2026-12-07): Fire Dash + Permafrost flight pose and trails, Frost Lunge pose/VFX,
//  Frostforge slash wave projectile, Fire Dash gauge at the crosshair.
//  Glide pose: body leans into the flight, both arms swept back and out, right leg bent forward, left leg straight back (no run cycle).
//  Lunge pose: low lunge, left forearm guard level with the mouth, right arm stretched back, sword trailing behind pointing back;
//  at the end the sword sweeps round to the front.
// =====================================================================
Object.assign(PCOL,{fswave:'#9fe0ff'});
const GLVW={v1:new THREE.Vector3(),fire:['#ffd27a','#ff8a2a','#ff5a1a','#ffb347']};
function fswaveMesh(o){const w=new THREE.Group(),b=makeWaveBlade();b.children[0].position.y=0;b.children[0].scale.set(0.95,0.95,1.1);b.rotation.y=-Math.PI/2;w.add(b);
  o.g.add(w);o.fileModel=w;o.halo.visible=false;o.fsw=w;}
function fswaveTick(o,j){if(!o.fsw)return;o.fsw.rotation.z=j.sd===0?0:Math.PI/2*(j.sd||1);}   // flat crescent for the side sweeps, upright for the chop
// per player, after dashPose (js/35)
function glideView(o,p,dt,now){
  earth2View(o,p,dt,now);   // Rock Ride pose + Rock Spikes (js/47-earth2-view)
  const G2=p.gl&&p.gl[0]>0&&p.gl[0]<3?p.gl:null,F=p.flg||null;
  o.glK=(o.glK||0)+((G2?1:0)-(o.glK||0))*Math.min(1,dt*(G2?12:9));
  o.glB=o.glK>0.05||!!F||o.flgT>0||!!o.rrB;   // blocks ready stance + jump legs (js/35)
  if(o.glK>0.01)glPose(o,p,G2,o.glK,dt,now);
  if(G2||o.glTr)glTrail(o,!!G2,G2?G2[0]===1:o.glFire,dt);
  if(F||o.flgT>0)flgPose(o,p,F,dt,now);else o.flgPh=0;}
function glPose(o,p,A,k,dt,now){const t=now/1000,fire=A?A[0]===1:o.glFire,pt=A?A[1]/100:0;if(A)o.glFire=fire;
  const R=o.armR.rotation,L=o.armL.rotation,fl=Math.sin(t*11)*0.05;
  R.x=lerp(R.x,-0.95-fl,k);R.z=lerp(R.z,-0.5-fl,k);L.x=lerp(L.x,-0.95+fl,k);L.z=lerp(L.z,0.5+fl,k);   // both arms swept back and out (rig: +x = forward)
  o.b.rotation.x=lerp(o.b.rotation.x,-0.42+pt*0.45,k);o.b.rotation.z=lerp(o.b.rotation.z,Math.sin(t*3)*0.04,k);
  if(o.legs){o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,0.75,k);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,-0.38,k);o.legs[0].rotation.z*=1-k;o.legs[1].rotation.z*=1-k;}   // right knee up front, left leg straight back
  if(typeof dpKnees==='function')dpKnees(o,1.25*k,0.05*k);
  if(!A)return;
  // trail from the feet
  o.g.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1),a=p.a||0,fx=Math.cos(a),fy=Math.sin(a),bx=q.x-fx*14,by=q.y-fy*14;
  const back=Math.atan2(-fy,-fx),gh=q.h-GY(q.x,q.y);
  if(fire){for(let i=0;i<3;i++)burst(bx+rnd(-5,5),by+rnd(-5,5),GLVW.fire[(Math.random()*4)|0],1,240,0.38,rnd(2.4,3.6),{h:gh+rnd(0.15,1.1),a:back,spread:0.35,vh:[0.4,1.8],g:-1.5,drag:2});
    burst(bx,by,'#fff0c0',1,160,0.22,3.2,{h:gh+0.5,a:back,spread:0.2,vh:[0,0.5],g:0,drag:2});
    if(Math.random()<0.3)burst(bx,by,'#3a2a22',1,40,0.8,3,{h:gh+0.3,vh:[0.3,1],g:-0.3,smoke:true,grow:1.5});
    LREQ.push({x:GLVW.v1.x,y:GLVW.v1.y+0.6,z:GLVW.v1.z,col:'#ff9a3a',int:2.4,dist:7});}
  else{for(let i=0;i<2;i++)burst(bx+rnd(-6,6),by+rnd(-6,6),Math.random()<0.5?'#ffffff':'#bfeaff',1,160,0.45,rnd(1.8,2.8),{h:gh+rnd(0,1.2),a:back,spread:0.4,vh:[-0.4,0.4],g:0,drag:2});
    LREQ.push({x:GLVW.v1.x,y:GLVW.v1.y+0.6,z:GLVW.v1.z,col:'#9fdcff',int:1.8,dist:6});}}
// comet trail: glow sprites on the feet's recent path (does not depend on the particle budget)
const GLTR_N=12;
function glTrail(o,on,fire,dt){let T=o.glTr;
  if(!T){if(!on)return;T=o.glTr={s:[],h:[],fire:-1};for(let i=0;i<GLTR_N;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));s.visible=false;scene.add(s);T.s.push(s);}}
  if(T.fire!==fire){T.fire=fire;T.s.forEach((s,i)=>{const u=i/(GLTR_N-1);s.material.color=fire?hdr(u<0.3?'#fff0b0':u<0.6?'#ffa040':'#ff4a10',2.2):hdr(u<0.4?'#ffffff':'#9fdcff',1.6);});}
  T.k=Math.max(0,Math.min(1,(T.k||0)+(on?dt*8:-dt*5)));
  if(on){o.g.getWorldPosition(GLVW.v1);GLVW.v1.y+=fire?0.35:0.7;T.h.unshift(GLVW.v1.clone());if(T.h.length>GLTR_N*2)T.h.length=GLTR_N*2;}
  else if(T.h.length&&T.k<=0)T.h.length=0;
  for(let i=0;i<GLTR_N;i++){const s=T.s[i],q=T.h[i*2];s.visible=!!q&&T.k>0;if(!s.visible)continue;const u=i/(GLTR_N-1),fl=fire?1+Math.sin(performance.now()/40+i*1.7)*0.18:1;
    s.position.copy(q);s.scale.setScalar((fire?1.5:1.1)*(1-u*0.75)*fl);s.material.opacity=T.k*(1-u)*(fire?0.9:0.7);}}
// Frost Lunge body pose (sword: flgWeapon from frostFX js/34)
function flgPose(o,p,F,dt,now){
  if(F&&F[0]!==o.flgPh){o.flgPh=F[0];if(F[0]===3)o.flgT=FLUNGE.v.endT+0.12;}
  if(!F&&!(o.flgT>0))return;
  let k=1;if(!F||F[0]===3){o.flgT-=dt;k=1;}
  const end=!F||F[0]===3,u=end?clamp(1-o.flgT/(FLUNGE.v.endT+0.12),0,1):0,e=1-Math.pow(1-Math.min(1,u/0.55),3),back=end?Math.max(0,1-u*1.6):1;
  const R=o.armR.rotation,L=o.armL.rotation;
  R.x=lerp(1.35,-1.05,back);R.z=lerp(-0.25,-0.35,back);   // right arm stretched back -> whips to the front on the end slash
  L.x=lerp(L.x,1.45,back);L.z=lerp(L.z,-0.95,back);   // left forearm across, level with the mouth (guard)
  o.b.rotation.x=lerp(-0.15,-0.42,back);o.b.rotation.y+=lerp(0.25,-0.35,back)*k;o.b.position.y-=0.18*back;
  if(o.legs){o.legs[0].rotation.x=0.55*back+0.2*e;o.legs[1].rotation.x=-0.5*back;o.legs[0].rotation.z=0;o.legs[1].rotation.z=0;}
  if(typeof dpKnees==='function')dpKnees(o,0.9*back,0.35*back);
  if(F&&F[0]===2){o.g.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1),a=F[1]/100;
    for(let i=0;i<3;i++)PARTS.push({x:q.x-Math.cos(a)*10+rnd(-8,8),y:q.y-Math.sin(a)*10+rnd(-8,8),h:q.h+rnd(0.2,1.6),vx:-Math.cos(a)*rnd(60,180),vy:-Math.sin(a)*rnd(60,180),vh:rnd(-0.3,0.3),life:0.35,max:0.35,col:i?'#bfeaff':'#ffffff',size:rnd(1.4,2.4),g:0});}}
// sword target while lunging (P = FWP in body space: +x left, +y up, +z front) • returns right-arm angles or null
function flgWeapon(o,p,P){const F=p.flg;if(!F&&!(o.flgT>0))return null;
  const end=!F||F[0]===3;
  if(!end){P.x=-0.75;P.y=1.35;P.z=-1.25;P.bx=-0.12;P.by=0.12;P.bz=-1;P.nx=0;P.ny=1;P.nz=0;P.rate=F[0]===1?18:26;P.strike=false;return 1;}
  const u=clamp(1-o.flgT/(FLUNGE.v.endT+0.12),0,1),e=1-Math.pow(1-Math.min(1,u/0.6),3);
  fwSweep(P,lerp(-2.5,1.5,e),1.25,0);P.rate=34;P.strike=u<0.65;return 1;}
// Fire Dash gauge: thin arc right of the crosshair (only while not full)
function drawGlHud(x,y,A){if(A&&(A[0]===3||A[0]===-1))return drawRrHud(x,y,A);if(!A||A[0]===2)return;const k=clamp((A[2]||0)/10/FDASH.v.g,0,1),on=A[0]===1;
  cx.save();cx.globalAlpha=on?1:0.75;hudArc(x,y,k,k<FDASH.v.min/FDASH.v.g?'#ff5a4a':on?'#ffb347':'#ffd8a0');cx.restore();}
// events (js/25 efxFX)
const GL_EV=new Set(['glon','gloff','flgwind','flggo','flghit','flgend']);
function glEfx(ev){if(!GL_EV.has(ev.z))return false;const x=ev.x,y=ev.y,H=ev.h||0,me=myPos(),near=!me||Math.hypot(x-me.x,y-me.y)<1000,mine=ev.id===NET.myId;
  switch(ev.z){
    case 'glon':if(ev.n===1){burst(x,y,'#ff8a2a',14,220,0.4,2.6,{h:H+0.3,vh:[1,4],g:3});ring(x,y,'#ffb347',40,0.3,H+0.1);if(near)snd('whoosh',{x,y,vol:0.7});}
      else{burst(x,y,'#bfeaff',14,200,0.45,2.2,{h:H+0.2,vh:[1,4],g:3});ring(x,y,'#9fe0ff',40,0.3,H+0.1);if(near)snd('whoosh',{x,y,vol:0.7});}break;
    case 'gloff':burst(x,y,ev.n===1?'#ffb347':'#dff4ff',8,140,0.35,2,{h:H+0.4,vh:[0.5,2],g:3});break;
    case 'flgwind':burst(x,y,'#bfeaff',6,60,0.3,1.6,{h:H+1,vh:[0,1],g:0});if(near)snd('parry',{x,y,vol:0.35});break;
    case 'flggo':burst(x,y,'#ffffff',10,180,0.3,2,{h:H+0.6,vh:[0.5,2],g:2});ring(x,y,'#9fe0ff',30,0.25,H+0.1);if(near)snd('whoosh',{x,y,vol:0.8});if(mine)shake(0.25);break;
    case 'flghit':burst(x,y,'#dff4ff',12,220,0.35,2.4,{h:H,vh:[-1,3],g:4,hit:1});FX.flashSprite(x,y,H,'#cfefff',.16,1.6,.07,1.4);if(near)snd('impact',{x,y,vol:0.55});if(mine)shake(0.35);break;
    case 'flgend':burst(x,y,'#bfeaff',16,240,0.4,2.4,{h:H+0.8,vh:[0.5,3],g:4});ring(x,y,'#9fe0ff',ev.r||90,0.3,H+0.12);if(near)snd('swing',{x,y,vol:0.7});break;}
  return true;}
