// =====================================================================
//  Views for js/09-glide (user 2026-12-07): Fire Dash + Permafrost flight pose and trails, Frost Lunge pose/VFX,
//  Frostforge slash wave projectile, Fire Dash gauge at the crosshair.
//  Glide pose: body leans into the flight, both arms swept back and out, right leg bent forward, left leg straight back (no run cycle).
//  Lunge pose: low lunge, left forearm guard level with the mouth, right arm stretched back, sword trailing behind pointing back;
//  at the end the sword sweeps round to the front.
//  User 2026-12-08: Fire Dash arms point straight back (higher), flames on both hands + feet (3x faster flicker), no foot ring while tilted •
//  Permafrost uses the old Frost slide (surf) stance (js/34 frostFX) • Lunge = blink (0.25 s) + sword ribbon along the way + big end slash •
//  Frostforge wave = Glacier Rend's wave (js/21 frostSlashGet), smaller.
// =====================================================================
Object.assign(PCOL,{fswave:'#9fe0ff'});
const GLVW={v1:new THREE.Vector3(),fire:['#ffd27a','#ff8a2a','#ff5a1a','#ffb347']};
// Frostforge slash wave (user 2026-12-08): the Glacier Rend wave (js/21 frostSlashGet: thin crescent edge + streaky tail), smaller • sd 0 = chop (upright), +-1 = side sweeps (laid flat-ish)
// Frostforge wave crescent (user 2026-12-08): own shape = deeper bow, short tail, so it reads curved (the shared slash squashed in z looked straight)
const FSWB={wd:0.75,tip:0.3,lw:2.8,yaw:0,ys:0.78,spark:18,k:1.37,fade0:0.45,near:[2.5,6]};   // big wave (user 2026-12-08): upright chop squashed to `ys` height so the whole curve shows above the floor at normal aim • spark = tail sparks per frame
const _fwsV=new THREE.Vector3();
const FSWN={flat:0.6,sz:0.56,R:19,TH:0.12,band:0.05,tip:0.38,back:0,trail:3,w:6,core:0.35,w2:1.3,aW:3,aFade:0.5,aSc:1,own:null};   // beats 1-2 wave: size x, crescent radius / half-angle / band width (x R) / ends swept back (x R), line uW, 2nd line uW, aura uW / opacity / scale   // beats 1-2 wave (user 2026-12-09: too thin, no aura, too big): size x, main line uW, 2nd line uW, aura uW / opacity / scale • own = swinger found by fswRoll
let FSW_GEO=null;
let FSW_GEOB=null,FSW_GEON=null,FSW_GEONA=null;
// beats 1-2 crescent v2 (user 2026-12-09: 'too thin, hard to see'): the old sheet lay along the flight = edge-on from the game camera behind.
//  Now a crescent band facing the travel (chord = local x, apex = +y): v 0 = bright outer edge -> v 1 inner edge, ends swept back a little (-z)
function fswGeoN(au){if(au?FSW_GEONA:FSW_GEON)return au?FSW_GEONA:FSW_GEON;const N=44,M=8,{R,TH,band,back,tip}=FSWN,P=[],U=[],I=[],y0=R*(1+Math.cos(TH))/2;
  for(let a=0;a<=N;a++){const u=a/N*2-1,th=u*TH,w=R*band*(tip+(1-tip)*(1-u*u));   /* tip = end thickness (user 2026-12-10: ends a bit thicker) */
    for(let b=0;b<=M;b++){const v=b/M,rr=au?R-w*0.5:R-w*v;   /* au = aura trailing behind the line (user 2026-12-10: follows the back of the wave, not on it) */P.push(rr*Math.sin(th),rr*Math.cos(th)-y0,-R*back*(1-Math.cos(th))-(au?FSWN.trail*(0.4+0.6*(1-u*u)):0.15)*v);U.push(u,v);}}
  for(let a=0;a<N;a++)for(let b=0;b<M;b++){const q=a*(M+1)+b,r=q+M+1;I.push(q,r,q+1,r,r+1,q+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.userData.keep=true;return au?FSW_GEONA=g:FSW_GEON=g;}
function fswGeo(big){if(big?FSW_GEOB:FSW_GEO)return big?FSW_GEOB:FSW_GEO;const N=44,M=8,R=big?1.43:2.6,TL=0.45,P=[],U=[],I=[],TH=big?1.0:1.35,FZ=big?0.75:1.05,TLL=big?0.6:1.2;   // big: deeper bow + shorter (user 2026-12-08)
  for(let a=0;a<=N;a++){const u=a/N*2-1,th=u*TH,r=R*Math.sin(th),fz=R*(Math.cos(th)-1)*FZ,tl=TLL*(0.25+0.75*(1-u*u));
    for(let b=0;b<=M;b++){const v=b/M;if(big)P.push(-0.15+v*FSWB.wd*(FSWB.tip+(1-FSWB.tip)*(1-u*u)),r,fz*0.9-0.35*v*(0.2+0.8*(1-u*u)));else P.push(Math.sin(TL)*r,Math.cos(TL)*r,fz-tl*v);U.push(u,v);}}   /* big (user 2026-12-09): ribbon across x (leading line v=0 kept straight, width tapers on one side) + a short tail back, chord straight up, curve bows only toward the travel = a straight upright thin blade from behind, ( from the side */
  for(let a=0;a<N;a++)for(let b=0;b<M;b++){const q=a*(M+1)+b,r=q+M+1;I.push(q,r,q+1,r,r+1,q+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.userData.keep=true;return big?FSW_GEOB=g:FSW_GEO=g;}
function fswaveMesh(o,j){const m=frostSlashGet();scene.remove(m);m.geometry=fswGeo();m.material.uniforms.uSeed.value=Math.random()*20;m.material.uniforms.uW.value=2.6;m.material.uniforms.uFade.value=0;   // beats 1-2 a bit thicker (user 2026-12-09)
  
  const m2=frostSlashGet();scene.remove(m2);m2.geometry=fswGeo();m2.material.uniforms.uSeed.value=Math.random()*20;m2.material.uniforms.uW.value=1.5;m2.material.uniforms.uFade.value=0;m2.position.z=-0.12;m2.rotation.z=0.1;   // 2nd thin crescent, slightly rolled = a bit of depth (user 2026-12-08: thin, tapered, not flat 2D)
  const sd=j?j.sd:1,P=new THREE.Group(),big=!!(j&&j.bg);P.add(m,m2);let m3=null;
  if(big){m.geometry=m2.geometry=fswGeo(1);for(const q of [m,m2]){q.material.uniforms.uC1.value.set(0.0,0.16,0.32);q.material.uniforms.uC2.value.set(0.02,0.42,0.55);q.material.uniforms.uCore.value=0.3;}m.material.uniforms.uW.value=FSWB.lw;   // deep teal main line, thickest of the 3 beats (user 2026-12-10) (user 2026-12-09)
    {const U=m2.material.uniforms;U.uW.value=3.4;U.uCore.value=0;U.uC1.value.set(0.02,0.35,0.48);U.uC2.value.set(0.15,0.75,0.78);m2.rotation.z=0;m2.position.z=-0.3;}   // m2 = soft aura hugging the line and trailing a little behind (no white core, no roll)
      // big wave (3rd hit / enhanced): one dark main line, no aura (user 2026-12-09)
    
    o.fswGl=null;}
  if(big)P.scale.y=FSWB.ys;   /* big wave: vertical crescent facing the shooter (fswGeo(1)), squashed short so it stays above the floor (user 2026-12-08) */
  if(!big){m.material.uniforms.uW.value=FSWN.w;m2.material.uniforms.uW.value=FSWN.w2;m.geometry=m2.geometry=fswGeoN();m2.rotation.z=0.06;m2.position.z=-0.25;for(const q of [m,m2]){q.material.uniforms.uC1.value.set(0.02,0.2,0.75);q.material.uniforms.uC2.value.set(0.12,0.52,1.0);}m.material.uniforms.uCore.value=FSWN.core;   /* blue line, white only near its edge */m3=frostSlashGet();scene.remove(m3);m3.geometry=fswGeoN(1);const U=m3.material.uniforms;U.uSeed.value=Math.random()*20;U.uW.value=FSWN.aW;U.uCore.value=0;U.uC1.value.set(0.04,0.38,0.95);U.uC2.value.set(0.3,0.78,1.0);U.uFade.value=0;m3.renderOrder=4;m3.position.z=-0.05;P.add(m3);}   // soft aura hugging the line only (user 2026-12-10: no glow sheet under the slash) • m2 hidden for beats 1-2
  FSWN.own=null;if(!big){fswRoll(j);P.rotation.z=0;P.scale.y=FSWN.flat;}   // level + flattened (user 2026-12-09: '-----' flat, not tilted) • fswRoll only finds the swinger for the start point
  // no start offset: easing from the blade height to the flight height made the path slant up (user 2026-12-09)   // straight ahead at blade height (side drift read as a tilted path, user 2026-12-09) • leaves from the blade (wT0 set by syncProj on its clock), not the chest
  if(big)P.rotation.y=FSWB.yaw;o.g.add(P);o.fileModel=P;o.halo.visible=false;o.fsw={m,m2,m3,P,big,age:0,last:FIRE_U.time.value*1000};}
function fswaveTick(o,j){const S=o.fsw;if(!S||!S.m)return;if(j&&(j.vx||j.vy))S.a=Math.atan2(j.vy,j.vx);const now=FIRE_U.time.value*1000,dt=Math.min(.05,(now-S.last)/1000)||.016,V=FROSTF.v;S.last=now;S.age+=dt;
  const L=V.wRange/(S.big?V.wSpd:V.wSpd*V.wSpdN),k=S.age/L,f0=S.big?FSWB.fade0:0.75;let nf=1;if(S.big){S.m.getWorldPosition(_fwsV);const cd=_fwsV.distanceTo(cam.position);nf=clamp((cd-FSWB.near[0])/(FSWB.near[1]-FSWB.near[0]),0.15,1);}S.m.material.uniforms.uFade.value=Math.min(1,S.age/.03)*(k>f0?Math.max(0,(1-k)/(1-f0))**1.5:1)*nf;const sc=(S.big?0.8+0.2*_eo(Math.min(1,S.age/.06)):(0.45+0.55*Math.min(1,S.age/.06))*FSWN.sz)*(1.55+0.25*Math.min(1,k));const bk=S.big?FSWB.k:1,bz=1,fy=S.big?-1:1;S.m.scale.set(sc*bk,sc*bk*fy,sc*bk*bz);if(S.big)S.m2.scale.set(sc*bk*1.5,-sc*bk*1.02,sc*bk*bz);else{S.m2.scale.set(sc*0.9*bk,sc*0.9*bk,sc*0.85*bk*bz);if(S.m3)S.m3.scale.set(sc*FSWN.aSc,sc*FSWN.aSc,sc*0.8);}/* fixed shape all the way (an opening bow read as the wave turning, user 2026-12-09) */   /* user 2026-12-08: shorter, more curved, a bit bigger (short tail is in fswGeo) */
  S.m2.material.uniforms.uFade.value=S.big?S.m.material.uniforms.uFade.value*0.55:0;if(S.m3&&!S.big)S.m3.material.uniforms.uFade.value=S.m.material.uniforms.uFade.value*FSWN.aFade;   // big: m2 = aura • small: m3 = aura
  if(S.big){const rv=Math.min(1,S.age/0.07);S.m.material.uniforms.uRev.value=S.m2.material.uniforms.uRev.value=rv;}   // big: unfurls top -> bottom with the blade's down-stroke (mesh y mirrored so the reveal starts at the top), user 2026-12-09
  if(S.big&&S.m.material.uniforms.uFade.value>0.1){const pa=S.m.geometry.attributes.position;for(let i=0;i<FSWB.spark;i++){if(Math.random()>0.9)continue;const ia=((7+Math.random()*31)|0)*9+((Math.random()*9)|0);_fwsV.fromBufferAttribute(pa,ia);S.m.localToWorld(_fwsV);const q=simOf(_fwsV);if(q.h>3.5)continue;   /* snowflakes left where the blade passed (not following it), none high up */
    PARTS.push({x:q.x,y:q.y,h:q.h,vx:rnd(-3,3),vy:rnd(-3,3),vh:rnd(-0.35,-0.1),life:rnd(1,1.6),max:1.6,col:i%3?'#7fd8ff':'#c8f0ff',size:rnd(3.5,5.5),g:0.15,drag:2,sh:5,rot:rnd(0,6.283),vr:rnd(-1.5,1.5)});}   /* drift down slowly and fade (user 2026-12-09) */
  }
  if(Math.random()<0.9){S.m.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1);for(let i=0;i<(S.big?0:2);i++)burst(q.x+rnd(-14,14),q.y+rnd(-14,14),i?(S.big?'#7ff0e0':'#9fdcff'):'#ffffff',1,40,0.45,S.big?rnd(1,1.6):rnd(1.6,2.6),{h:q.h-GY(q.x,q.y)+rnd(-1,1),vh:[-0.3,0.4],g:0.4,drag:2});}}   // frost sparkles left along the way   // projectile group is scaled ~0.42 -> ~1.3 world (Glacier Rend: 1.75)
// Wave roll = the owner's sword-tip motion at the strike (so the crescent lies on the swing line, user 2026-12-08). Projectile group: +z = travel
//  (lookAt), x = up x z, y = z x x. Crescent chord (js/21 frostSlashGeo, tilt TL .45) is rotated onto the tip motion. null = no owner data.
const _fwV=new THREE.Vector3();
function fswRoll(j){if(!j)return null;const X=tx(j.x),Z=tz(j.y);let best=null,bd=4;
  for(const q of PM3.values()){if(!q.swStkD||performance.now()-q.swStkT>700)continue;const d=Math.hypot(q.g.position.x-X,q.g.position.z-Z);if(d<bd){bd=d;best=q;}}
  if(!best)return null;const L=Math.hypot(j.vx,j.vy)||1,dx=j.vx/L,dz=j.vy/L,c=best.swStkD;FSWN.own=best;
  const cx=c.x*dz-c.z*dx,cy=c.y;   // x axis (dz,0,-dx) • y axis = z x x = (0,1,0) for a level shot
  if(Math.hypot(cx,cy)<1e-4)return null;return Math.atan2(cy,cx);}   // chord angle (fswGeoN chord = local x)
// sword tip motion per frame (fswRoll) + Frostforge buffed-sword look (user 2026-12-08): ice crystals grow hilt -> tip on activation,
//  glowing core along the blade, frost sparkles, pulsing tip glow • flags bit 8 of p.fr = buff on
const FWB={n:7,grow:0.4};
// Frost plunge (user 2026-12-09, attack above 4 m): hang FSLM.hang s (host FROSTV.slamHang) with the sword raised point down + sparks
//  rushing in -> fast dive, sword under the body point first, speed lines -> plant the sword in the floor (efx slam, r175) and hold FSLM.plant s
//  Arms never mirror each other (user): wand (left after poseMirror) arm up, the other arm spread out, elbows/knees bent unevenly.
//  Arm values are pre-mirror (armR = the wand arm), knees/elbows (glP) are final-side.
const FSLM={hang:0.14,plant:0.45,back:0.4,
  hang_:{hilt:[0.05,3.5,0.55],dir:[0,-1,0.12],lean:-0.25,dy:0.1,wand:[-2.9,0.15],oth:[-0.55,1.25],kr:0.95,kl:0.35,el:0.2,er:0.75},
  dive_:{hilt:[0,1.45,0.45],dir:[0,-1,0.18],lean:0.3,dy:0,wand:[-3.0,0.25],oth:[0.35,1.4],kr:0.45,kl:1.15,el:0.12,er:0.85},
  plant_:{hilt:[0,0.85,1.05],dir:[0,-1,0.04],lean:0.6,dy:-0.45,wand:[-2.45,0.35],oth:[-0.15,1.1],kr:1.35,kl:0.7,el:0.35,er:0.6}};
function fwSlamPh(o){if(o.slamP>0)return [FSLM.plant_,1-o.slamP/FSLM.plant];if(!(o.slamT>0))return null;return [(o.slamA||0)<FSLM.hang?FSLM.hang_:FSLM.dive_,0];}
function fwSlamWeapon(o,P){const q=fwSlamPh(o);if(!q)return 0;const S=q[0],u=q[1];if(u>1-FSLM.back)return 0;   // last part of the plant: the normal stance takes the sword back
  P.x=S.hilt[0];P.y=S.hilt[1];P.z=S.hilt[2];const L=Math.hypot(...S.dir);P.bx=S.dir[0]/L;P.by=S.dir[1]/L;P.bz=S.dir[2]/L;P.nx=1;P.ny=0;P.nz=0;P.rate=S===FSLM.hang_?20:60;P.strike=S===FSLM.dive_;return 1;}
function fwSlamPose(o,p,dt){const q=fwSlamPh(o);if(!q)return;const S=q[0],u=q[1],w=S===FSLM.plant_&&u>1-FSLM.back?1-_es((u-(1-FSLM.back))/FSLM.back):1;
  const R=o.armR.rotation,L=o.armL.rotation;R.x=lerp(R.x,S.wand[0],w);R.z=lerp(R.z,-S.wand[1],w);L.x=lerp(L.x,S.oth[0],w);L.z=lerp(L.z,S.oth[1],w);
  o.b.rotation.x=lerp(o.b.rotation.x,S.lean,w);o.b.position.y+=S.dy*w;
  if(o.legs){o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,S===FSLM.plant_?0.55:-0.35,w);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,S===FSLM.plant_?-0.6:0.5,w);}   // legs split unevenly
  o.glP={kr:S.kr*w,kl:S.kl*w,el:S.el*w,er:S.er*w};
  const W=o.sword;if(!W||!o.fw||!o.fw.g.visible)return;
  if(S===FSLM.hang_){for(let i=0;i<14;i++){_fwV3.set(0,-rnd(0.3,2.1),0);W.localToWorld(_fwV3);const s=simOf(_fwV3),h0=s.h-GY(s.x,s.y),an=rnd(0,6.283),d=rnd(40,110),dh=rnd(-1.6,1.6),T=rnd(0.07,0.11);   // sparks rush into the blade
    PARTS.push({x:s.x+Math.cos(an)*d,y:s.y+Math.sin(an)*d,h:h0+dh,vx:-Math.cos(an)*d/T,vy:-Math.sin(an)*d/T,vh:-dh/T,life:T,max:T,col:i%4?'#9ff4ff':'#ffffff',size:i%4?rnd(3,4.5):rnd(5.5,7),g:0,drag:0,sh:2});}}
  else if(S===FSLM.dive_){W.updateWorldMatrix(true,false);_fwV3.set(0,-2.1,0).applyMatrix4(W.matrixWorld);{const s=simOf(_fwV3),h0=s.h-GY(s.x,s.y);   // tip pushing through the air: a cone of streaks peeling off the point + sparks left along the path
    for(let i=0;i<8;i++){const an=rnd(0,6.283),sp=rnd(120,260);PARTS.push({x:s.x,y:s.y,h:h0+rnd(-0.1,0.2),vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(5,10),life:rnd(0.08,0.14),max:0.14,col:i%3?'#c8fbff':'#ffffff',size:rnd(2.6,3.6),g:0,drag:4,sh:2});}
    for(let i=0;i<4;i++)PARTS.push({x:s.x+rnd(-12,12),y:s.y+rnd(-12,12),h:h0+rnd(0,1),vx:rnd(-60,60),vy:rnd(-60,60),vh:rnd(-1,1),life:rnd(0.3,0.55),max:0.55,col:i%2?'#9ff4ff':'#ffffff',size:rnd(1.6,2.6),g:-1,drag:2,sh:4,rot:rnd(0,6),vr:rnd(-8,8)});
    FX.flashSprite(s.x,s.y,h0,'#e8fbff',0.05,1.2,0.02,2);}
    o.g.getWorldPosition(GLVW.v1);const s=simOf(GLVW.v1),h0=s.h-GY(s.x,s.y);for(let i=0;i<5;i++){const an=rnd(0,6.283),r=rnd(12,30);   // speed lines streaming up past the body
    PARTS.push({x:s.x+Math.cos(an)*r,y:s.y+Math.sin(an)*r,h:h0+rnd(-0.5,2.2),vx:0,vy:0,vh:rnd(14,22),life:0.12,max:0.12,col:i%2?'#dff8ff':'#9ff4ff',size:rnd(2.6,3.8),g:0,drag:0,sh:2});}}}
// Plunge ice floor (user 2026-12-10: Permafrost ice look, same colours as the other frost floors), two layers like the damage:
//  inner disc (r = ri, full damage) deeper blue + solid with a bright line on its border; outer ring (to r, half damage) paler and more see-through;
//  clumps of 3-5 spikes round the edge instead of single points. Everything rides js/19 makeIceFloor / updateIceFloors (fade + spike scale).
const FPI={life:1.3,inn:0.95,edge:0.85,n:8};
function fwPlungeIce(x,y,r,ri){const v=makeIceFloor(x,y,r,FPI.life,1);ri=ri||r*0.5;
  if(v.mats[0])v.mats[0][1]=0;if(v.mats[2])v.mats[2][1]=FPI.edge;for(const s of v.spikes){const u=s.userData;if(u){u.hh=0.0001;u.rr=0.0001;}}   // Permafrost disc + single spikes off, its edge line kept
  const q=Math.round(ri/r*20)/20;FPI.tx||={};   // one disc, one painted texture: deep blue middle (full damage) blends smoothly to Permafrost pale ice at the edge
  FPI.tx[q]||=(()=>{const mk=(alpha)=>texCanvas(512,512,(g,W,H)=>{const c=W/2,G=g.createRadialGradient(c,c,0,c,c,c),Q=Math.min(0.9,Math.max(0.2,q));
      const S=alpha?[[0,'#f2f2f2'],[Q*0.75,'#e8e8e8'],[Q*1.15,'#a8a8a8'],[0.88,'#9c9c9c'],[0.97,'#d0d0d0'],[1,'#000']]:[[0,'#2c68ac'],[Q*0.75,'#3876bc'],[Q*1.25,'#68a6d8'],[0.9,'#80b8e2'],[0.98,'#b4def6'],[1,'#b4def6']];
      for(const [o,col] of S)G.addColorStop(o,col);g.fillStyle=G;g.fillRect(0,0,W,H);
      let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;   // same frost marks on colour + alpha
      for(let i=0;i<70;i++){const a=rn()*6.283,d=c*Math.sqrt(rn())*0.9,px=c+Math.cos(a)*d,py=c+Math.sin(a)*d,rad=25+rn()*60,o=0.06+rn()*0.1,F=g.createRadialGradient(px,py,0,px,py,rad);   // big soft frost clouds, no hard dots
        F.addColorStop(0,alpha?'rgba(255,255,255,'+o+')':'rgba(240,252,255,'+o*1.8+')');F.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=F;g.fillRect(px-rad,py-rad,rad*2,rad*2);}},!alpha);
    const a=mk(0),b=mk(1);a.userData={keep:true};b.userData={keep:true};return [a,b];})();
  const im=iceFloorMat(1);im.color.set('#ffffff');im.map=FPI.tx[q][0];im.alphaMap=FPI.tx[q][1];im.emissive.set('#2f7fb8');im.emissiveIntensity=0.05;im.roughness=0.6;
  const disc=new THREE.Mesh(_iceDisc,im);disc.scale.setScalar(r*S3);disc.position.y=0.01;v.g.add(disc);v.mats.push([im,FPI.inn]);
  for(const c of v.g.children)if(!c.isInstancedMesh)c.renderOrder=-3;   // floor first: drawn after the (fading) characters it washed them out
  const sm=iceMat(0.92);v.mats.push([sm,0.92]);const R=r*S3;
  for(let i=0;i<FPI.n;i++){const an=i/FPI.n*6.283+rnd(-0.2,0.2),k=3+((Math.random()*3)|0);   // a clump of spikes leaning out, one tall + smaller ones round it
    for(let j=0;j<k;j++){const main=j===0,a2=an+(main?0:rnd(-0.12,0.12)),rr0=R*(main?0.97:rnd(0.9,1.06)),m=new THREE.Mesh(_iceSpk,sm),hh=main?rnd(1.2,1.7):rnd(0.45,0.95),rr=main?rnd(0.22,0.3):rnd(0.12,0.2),lo=rnd(0.15,0.45)+(main?0:0.25);
      m.position.set(Math.cos(a2)*rr0+rnd(-0.15,0.15),0,Math.sin(a2)*rr0+rnd(-0.15,0.15));m.rotation.set(Math.sin(a2)*lo,rnd(0,6),-Math.cos(a2)*lo);m.userData={hh,rr};m.scale.set(0.001,0.001,0.001);v.g.add(m);v.spikes.push(m);}}
  ICEV.push(v);}
// Beat-3 charge (user 2026-12-09: charge clearly BEFORE the chop): raise = faint • charge hold (FW3.r..FW3.q) = blade core + wide aura shell
//  brighten and pulse, tip star grows, sparks shoot into the blade (more as it fills); full charge = ting flash • chop = brightest • then fades
//  k = swing progress 0..1, -1 = not swinging
function fw3ChargeView(o,p,k,ff,enh){const W=ff?o.axe:o.sword;if(!W)return;let C=o.fw3C;const Z=FW3;
  if(!C){if(k<0)return;const g=new THREE.Group(),mk=(c,i)=>new THREE.MeshBasicMaterial({color:hdr(c,i),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const core=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.03,2.0,8),mk('#8ff0ff',2.4));core.position.y=-1.05;g.add(core);
    const shell=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.12,2.3,10,1,true),mk('#3fd8e8',1.4));shell.position.y=-1.1;g.add(shell);
    const tip=new THREE.Sprite(glowMat('#dffcff',1.6));tip.position.y=-2.05;g.add(tip);
    W.add(g);C=o.fw3C={g,core,shell,tip,a:0,full:0};}
  let a=0;if(k>=0&&enh)a=k<Z.c?1:Math.max(0,1-(k-Z.c)/0.25);else if(k>=0){a=k<Z.r?0.15*k/Z.r:k<Z.q?0.15+0.85*_ss((k-Z.r)/(Z.q-Z.r)):k<Z.c?1:Math.max(0,1-(k-Z.c)/0.25);}else a=Math.max(0,C.a-0.1);
  C.a=a;C.g.visible=a>0.01;if(k<0||k<Z.r)C.full=0;if(!C.g.visible)return;
  const now=performance.now(),pl=k>=Z.r&&k<Z.q?0.75+0.25*Math.sin(now/35):1,chg=k>=Z.r&&k<Z.q?(k-Z.r)/(Z.q-Z.r):0;
  C.core.material.opacity=0.85*a*pl;C.core.scale.set(1+0.8*a,1,1+0.8*a);C.shell.material.opacity=0.35*a*pl;C.shell.scale.set(1+0.3*Math.sin(now/50),1,1+0.3*Math.sin(now/50));
  C.tip.material.opacity=a;C.tip.scale.setScalar(0.5+2.2*a*pl);
  if(k>=Z.q&&!C.full){C.full=1;C.tip.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1);FX.flashSprite(q.x,q.y,q.h-GY(q.x,q.y),'#ffffff',.12,3.2,.05,2.2);if(p.id===NET.myId||Math.hypot(q.x-(myPos()?.x||q.x),q.y-(myPos()?.y||q.y))<900)snd('parry',{x:q.x,y:q.y,vol:0.6});}   // full charge: ting
  if(!enh&&k>=Z.r*0.5&&k<Z.q){const n=k<Z.r?10:16+Math.round(22*chg);for(let i=0;i<n;i++){_fwV3.set(0,-rnd(0.4,2.1),0);C.g.localToWorld(_fwV3);const q=simOf(_fwV3),h0=q.h-GY(q.x,q.y),an=rnd(0,6.283),d=rnd(40,120),dh=rnd(-1.8,1.8),L=rnd(0.07,0.12),big=i%4===0;if(i<2&&k>=Z.r)FX.flashSprite(q.x,q.y,h0,i?'#bff8ff':'#ffffff',0.06,rnd(0.5,0.9),0.02,1.8);   // sparks shooting fast into the blade (user 2026-12-09: many, fast, powerful)
    PARTS.push({x:q.x+Math.cos(an)*d,y:q.y+Math.sin(an)*d,h:h0+dh,vx:-Math.cos(an)*d/L,vy:-Math.sin(an)*d/L,vh:-dh/L,life:L,max:L,col:big?'#ffffff':i%2?'#7fefff':'#c8fbff',size:big?rnd(6,8):rnd(3.5,5),g:0,drag:0,sh:2});}}}
const _fwV3=new THREE.Vector3();
const _fwQ2=new THREE.Quaternion();
// Beat-3 chop smear (user 2026-12-09: heavy, anime-style): a thick ribbon swept by the real blade (30% of the blade -> a bit past the tip)
//  during the chop (FW3.q..FW3.c), white near the edge, teal inside, the older part thinner; held a moment, then fades
const FW3S={n:24,ext:1.1,life:0.24,mat:null};   // ext: wind streaks reach past the tip (user 2026-12-09: wind slash following the sword)
function fw3SmearView(o,k,ff){const W=ff?o.axe:o.sword;if(!W)return;let S=o.fw3S;const Z=FW3,on=k>=Z.q&&k<Z.c+0.02;
  if(!S){if(!on)return;const n=FW3S.n,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*4),2));
    const I=[];for(let i=0;i<n-1;i++){const q=i*2;I.push(q,q+1,q+2,q+1,q+3,q+2);}g.setIndex(I);
    FW3S.mat||=new THREE.ShaderMaterial({uniforms:{uF:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,blending:THREE.AdditiveBlending,
      vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'uniform float uF;varying vec2 vU;void main(){float u=vU.x,v=vU.y;float body=smoothstep(0.0,0.25,v)*(1.0-smoothstep(0.48,0.56,v));float edge=smoothstep(0.4,0.5,v)*(1.0-smoothstep(0.52,0.57,v));'+
        'float ln=floor(v*26.0),h=fract(sin(ln*43.7)*4375.85),st=smoothstep(0.55,0.95,sin(v*163.4)*0.5+0.5)*step(h*0.55,u)*(1.0-smoothstep(0.62,1.0,u-h*0.3));'+   /* wind streaks: thin lines along the motion, random lengths */
        'float a=(body*0.3*smoothstep(0.0,0.5,u)+edge*0.8*smoothstep(0.0,0.5,u)+st*0.75*smoothstep(0.4,0.6,v)*(1.0-smoothstep(0.85,1.0,v)))*uF;if(a<0.01)discard;vec3 c=mix(vec3(0.25,0.85,0.95),vec3(1.0),max(edge,st));gl_FragColor=vec4(c*1.6,a);}'});
    FW3S.mat.userData.keep=true;const m=new THREE.Mesh(g,FW3S.mat.clone());m.frustumCulled=false;m.renderOrder=6;scene.add(m);S=o.fw3S={m,g,pts:[],age:0};}
  if(on){if(!S.live){S.live=1;S.pts.length=0;S.age=0;}W.updateWorldMatrix(true,false);const A=_flA.set(0,-0.8,0).applyMatrix4(W.matrixWorld).clone(),B=_flA.set(0,-2.05-FW3S.ext,0).applyMatrix4(W.matrixWorld).clone();if(B.y<A.y+1.3)S.pts.push([A,B]);   /* only the lower part of the arc: no beam into the sky */if(S.pts.length>FW3S.n)S.pts.shift();}
  else if(S.live){S.age+=1/60;if(S.age>FW3S.life){S.live=0;S.pts.length=0;}}
  S.m.visible=S.live&&S.pts.length>1;if(!S.m.visible)return;
  const P=S.g.attributes.position.array,U=S.g.attributes.uv.array,n=FW3S.n,L=S.pts.length;
  for(let i=0;i<n;i++){const q=S.pts[Math.min(L-1,Math.round(i/(n-1)*(L-1)))],u=i/(n-1);P.set([q[0].x,q[0].y,q[0].z,q[1].x,q[1].y,q[1].z],i*6);U.set([u,0,u,1],i*4);}
  S.g.attributes.position.needsUpdate=true;S.g.attributes.uv.needsUpdate=true;S.m.material.uniforms.uF.value=on?1:1-S.age/FW3S.life;}
// Beat-3 release: short air-pressure lines bursting from where the blade stops (down + forward + along the floor) and a kick of snow dust
const FW3W=[];
function fw3Wind(x,y,h,a){const n=14,pos=new Float32Array(n*6),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:hdr('#e8fbff',2),transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}));m.frustumCulled=false;scene.add(m);
  const X=tx(x),Y=GY(x,y)+h,Z=tz(y),dirs=[];for(let i=0;i<n;i++){const an=a+rnd(-1.3,1.3),up=rnd(-0.15,0.5),c=Math.cos(an),s=Math.sin(an);dirs.push([c,up,s,rnd(0.3,0.9),rnd(1.2,2.6)]);}
  FW3W.push({m,g,X,Y,Z,dirs,t:0});
  for(let i=0;i<18;i++){const an=a+rnd(-1.6,1.6),sp=rnd(80,260);PARTS.push({x,y,h:0.15,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0.3,1.6),life:rnd(0.4,0.8),max:0.8,col:'#eef9ff',size:rnd(2.4,4),g:1,drag:3,smoke:true,grow:1.2});}}   // snow dust
function fw3WindTick(dt){for(let i=FW3W.length-1;i>=0;i--){const W=FW3W[i];W.t+=dt;const u=W.t/0.22;if(u>=1){scene.remove(W.m);W.g.dispose();W.m.material.dispose();FW3W.splice(i,1);continue;}
  const e=1-Math.pow(1-u,2),P=W.g.attributes.position.array;
  W.dirs.forEach((d,j)=>{const r0=d[3]+d[4]*e,r1=r0+d[4]*0.55*(1-u);P.set([W.X+d[0]*r0,W.Y+d[1]*r0,W.Z+d[2]*r0,W.X+d[0]*r1,W.Y+d[1]*r1,W.Z+d[2]*r1],j*6);});
  W.g.attributes.position.needsUpdate=true;W.m.material.opacity=1-u;}}
// Enhanced next swing (flags 64: Sword Guard charge / Lunge spin, user 2026-12-08): blue-white glow along the blade,
//  a white glint runs hilt -> tip every FWE.gap s and winks at the tip, flash when it first charges
const FWE={gap:0.8,run:0.22,y0:-0.15,y1:-2.05,ch:0.45};   // ch = charge-in time when it turns on (user 2026-12-10: same sparks-into-the-blade + aura as the beat-3 charge, for guard phase + Lunge)
function fwEnhView(o,p,dt,now){const W=o.sword;if(!W)return;const on0=!!(p.fr&&(p.fr[3]&64));if(on0&&!o.fwEnhW&&(p.flg||o.flgT>0))o.fwEnhL=1;if(!on0)o.fwEnhL=0;o.fwEnhW=on0;const on=on0&&!o.fwEnhL;let E=o.fwEnh;   // charged by the Lunge spin: no glow left on the sword (user 2026-12-09: all spin VFX gone after the spin)
  if(!E){if(!on)return;const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:hdr('#a8e4ff',2.0),transparent:true,opacity:0.6,blending:THREE.AdditiveBlending,depthWrite:false});
    const core=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.025,2.0,8),mat);core.position.y=-1.05;g.add(core);
    const tip=new THREE.Sprite(glowMat('#cdf2ff',1));tip.position.y=FWE.y1;g.add(tip);
    const gl=new THREE.Sprite(glowMat('#ffffff',1));g.add(gl);
    const shell=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.12,2.3,10,1,true),new THREE.MeshBasicMaterial({color:hdr('#3fd8e8',1.4),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));shell.position.y=-1.1;g.add(shell);
    W.add(g);E=o.fwEnh={g,core,tip,gl,shell,k:0,t:0,on:false,ch:0};}
  if(on&&!E.on){E.ch=FWE.ch;E.t=FWE.gap-0.15;}   // just charged: sparks pour into the blade, then a flash + ting
  if(E.ch>0){E.ch-=dt;const u=1-Math.max(0,E.ch)/FWE.ch,n=8+Math.round(18*u);
    for(let i=0;i<n;i++){_fwV3.set(0,-rnd(0.4,2.1),0);E.g.localToWorld(_fwV3);const q=simOf(_fwV3),h0=q.h-GY(q.x,q.y),an=rnd(0,6.283),d=rnd(40,120),dh=rnd(-1.8,1.8),L=rnd(0.07,0.12),big=i%4===0;
      PARTS.push({x:q.x+Math.cos(an)*d,y:q.y+Math.sin(an)*d,h:h0+dh,vx:-Math.cos(an)*d/L,vy:-Math.sin(an)*d/L,vh:-dh/L,life:L,max:L,col:big?'#ffffff':i%2?'#7fefff':'#c8fbff',size:big?rnd(6,8):rnd(3.5,5),g:0,drag:0,sh:2});}
    const pl=0.75+0.25*Math.sin(now/35);E.shell.material.opacity=0.4*pl*Math.sin(Math.PI*Math.min(1,u*1.2));E.shell.scale.set(1+0.3*Math.sin(now/50),1,1+0.3*Math.sin(now/50));
    if(E.ch<=0){E.shell.material.opacity=0;W.updateWorldMatrix(true,false);_fwV.set(0,FWE.y1,0).applyMatrix4(W.matrixWorld);const q=simOf(_fwV),h0=q.h-GY(q.x,q.y);
      FX.flashSprite(q.x,q.y,h0,'#ffffff',0.12,3.2,0.05,2.2);burst(q.x,q.y,'#bfeaff',12,140,0.4,1.8,{h:h0,vh:[0,1.2],g:0});if(p.id===NET.myId||Math.hypot(q.x-(myPos()?.x||q.x),q.y-(myPos()?.y||q.y))<900)snd('parry',{x:q.x,y:q.y,vol:0.6});}}
  else if(E.shell.material.opacity)E.shell.material.opacity=0;
  E.on=on;E.t=on?E.t+dt:0;if(!on)E.ch=0;
  E.k=clamp(E.k+(on?dt*6:-dt*5),0,1);E.g.visible=E.k>0.01||E.ch>0;if(!E.g.visible)return;const pl=0.75+0.25*Math.sin(now/110);
  E.core.material.opacity=0.5*E.k*pl;E.core.scale.set(1+0.2*pl,1,1+0.2*pl);
  const c=E.t%FWE.gap,u=c/FWE.run,w=c>=FWE.run&&c<FWE.run+0.16?Math.sin(Math.PI*(c-FWE.run)/0.16):0;   // glint run, then wink at the tip
  E.gl.visible=on&&u<1;if(E.gl.visible){E.gl.position.y=lerp(FWE.y0,FWE.y1,_eo(u));E.gl.scale.setScalar(0.35+0.25*Math.sin(Math.PI*u));}
  E.tip.scale.setScalar((0.7+0.2*pl+1.1*w)*E.k);
  if(on&&Math.random()<dt*8){E.tip.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1);burst(q.x,q.y,'#d8f4ff',1,30,0.4,1.4,{h:q.h-GY(q.x,q.y),vh:[0,0.6],g:0});}}
function fwBuffView(o,p,dt,now){const W=o.sword;if(!W)return;
  if(W.parent&&W.parent.visible!==false){W.updateWorldMatrix(true,false);_fwV.set(0,-2.0,0).applyMatrix4(W.matrixWorld);
    if(o.swTipL){const d=_fwV.clone().sub(o.swTipL);if(d.lengthSq()>4e-4){o.swTipD=d;o.swTipT=performance.now();}}(o.swTipL||(o.swTipL=new THREE.Vector3())).copy(_fwV);
    if(o.fwSub===1){if(o.swStkN!==o.swN){o.swStkN=o.swN;o.swStk0=_fwV.clone();o.swStkD=null;}else{const d=_fwV.clone().sub(o.swStk0);if(d.lengthSq()>.04){o.swStkD=d;o.swStkT=performance.now();_fwV.set(0,-1.1,0).applyMatrix4(W.matrixWorld);o.swStkP=_fwV.clone();}}}}   // strike chord (tip start -> now) + blade middle: the wave copies this swing even when it arrives late (ping), user 2026-12-09
  const on=!!(p.fr&&(p.fr[3]&8));let B=o.fwBuf;
  if(!B){if(!on)return;const g=new THREE.Group(),add=new THREE.MeshBasicMaterial({color:hdr('#9fe6ff',1.6),transparent:true,opacity:0.7,blending:THREE.AdditiveBlending,depthWrite:false}),
      cm=new THREE.MeshStandardMaterial({color:'#a8dcff',emissive:'#2a8cf0',emissiveIntensity:0.45,roughness:0.2,flatShading:true,transparent:true,opacity:0.95});
    const core=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.012,1.9,6),add);core.position.y=-1.05;g.add(core);
    const cr=[];for(let i=0;i<FWB.n;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(0.11,0),cm),u=(i+0.5)/FWB.n,sd=i%2?1:-1;m.position.set(sd*0.14,-0.25-u*1.6,0);m.rotation.set(0,0,sd*0.7);m.userData={u,sy:1.6-u*0.8};g.add(m);cr.push(m);}
    const tip=new THREE.Sprite(glowMat('#bfeeff',0.9));tip.position.y=-2.0;tip.scale.setScalar(0.7);g.add(tip);
    W.add(g);B=o.fwBuf={g,core,cr,tip,k:0,t:0,mats:[add,cm]};}
  B.t=on?B.t+dt:0;B.k=clamp(B.k+(on?dt/FWB.grow:-dt*3),0,1);B.g.visible=B.k>0.005;if(!B.g.visible)return;
  const pl=0.75+0.25*Math.sin(now/140);
  B.core.scale.set(1,Math.max(0.01,B.k),1);B.core.position.y=-0.1-0.95*B.k;B.core.material.opacity=0.65*pl;
  B.cr.forEach(m=>{const e=clamp((B.k-m.userData.u*0.7)/0.3,0,1),ov=e<1?1+0.35*Math.sin(Math.PI*e):1;m.scale.set(0.6*e*ov,m.userData.sy*e*ov,0.6*e*ov);});
  B.tip.material.opacity=B.k*pl;B.tip.scale.setScalar(0.5+0.3*pl);
  if(on&&B.t<FWB.grow+0.1&&Math.random()<0.9){W.updateWorldMatrix(true,false);_fwV.set(rnd(-0.1,0.1),-0.2-B.k*1.8,0).applyMatrix4(W.matrixWorld);const q=simOf(_fwV);burst(q.x,q.y,'#ffffff',3,90,0.35,1.8,{h:q.h-GY(q.x,q.y),vh:[0.5,2],g:1});}   // activation: frost bursts up the blade
  else if(on&&Math.random()<0.6){W.updateWorldMatrix(true,false);_fwV.set(rnd(-0.1,0.1),rnd(-0.2,-2),0).applyMatrix4(W.matrixWorld);const q=simOf(_fwV);burst(q.x,q.y,Math.random()<0.5?'#ffffff':'#9fe0ff',1,20,0.4,1.4,{h:q.h-GY(q.x,q.y),vh:[0.2,0.8],g:-0.3});}}
// Glide pose tunables (rig signs measured 2026-12-08: arm/leg rotation.x + = back, b.rotation.x + = lean forward, R.z - / L.z + = arm out)
const PF_PITCH=1;   // Permafrost body pitch per radian of flight pitch
const GLP={gK:0.75,gS:1,wrap:0.55,lean:0.78,armX:1.55,armZ:0.28,thR:-1.6,knR:1.75,thL:0.3,knL:0.12,ant:0.13,whip:0.2,out:0.5,crouch:0.26};
globalThis.GLP=GLP;
const _eb=u=>{const c=1.9;u=clamp(u,0,1);return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2);},_es=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};   // ease-out-back (overshoot), smoothstep
// per player, after dashPose (js/35)
function glideView(o,p,dt,now){
  flgRibbonTick(o,dt);fwBuffView(o,p,dt,now);fwEnhView(o,p,dt,now);   // Lunge sword ribbon • Frostforge buffed sword + sword-tip motion (js/72)
  earth2View(o,p,dt,now);   // Rock Ride pose + Rock Spikes (js/47-earth2-view)
  const G2=p.gl&&p.gl[0]>0&&p.gl[0]<3?p.gl:null,F=p.flg||null;
  if(G2){if(!o.glOn){o.glOn=1;o.glT=0;o.glFire=G2[0]===1;}o.glT+=dt;o.glOut=0;}
  else if(o.glOn){o.glOn=0;o.glOut=1e-4;}
  else if(o.glOut>0){o.glOut+=dt;if(o.glOut>GLP.out)o.glOut=0;}
  o.glP=null;
  if((G2||o.glOut>0)&&o.glFire)glPose(o,p,G2,dt,now);else if(o.glOut>0)o.glOut=0;   // Permafrost: old Frost slide stance (js/34 frostFX), user 2026-12-08
  fdLimbFx(o,p,!!G2&&o.glFire,dt);
  if(G2||o.glTr)glTrail(o,!!G2,G2?G2[0]===1:o.glFire,dt);
  if(o.slamT>0||o.slamP>0)fwSlamPose(o,p,dt);
  if(F||o.flgT>0)flgPose(o,p,F,dt,now);else{o.flgPh=0;if(o.fwsT!==undefined)fwsPose(o,dt,p);else if(o.fwsGl)for(const m of o.fwsGl)m.visible=false;if(o.flgSR&&!o.flgSR.done||o.flgAu?.g.visible)flgSpinRing(o,false,dt);}   // keep fading the spin disc after the pose ends (it stuck on screen, user 2026-12-09)   // Glacier Wall slash (efx fwslash)
  o.glB=!!o.glP||!!o.rrB||!!(G2&&!o.glFire);
  if(G2&&G2[0]===2&&!o.glFire){   // Permafrost: the whole body pitches with the flight (camera up = body up, user 2026-12-08) + banks into turns
    const yaw=o.g.rotation.y,dy=Math.atan2(Math.sin(yaw-(o.glYaw??yaw)),Math.cos(yaw-(o.glYaw??yaw)));o.glYaw=yaw;
    o.glBank=lerp(o.glBank||0,clamp(-dy/Math.max(dt,1e-3)*0.09,-0.38,0.38),Math.min(1,dt*8));
    const gp=o.g.position,lp=o.pfLP;if(lp&&dt>0){const dh=Math.hypot(gp.x-lp.x,gp.z-lp.z);if(dh>0.004){o.pfSlope=lerp(o.pfSlope||0,Math.atan2(gp.y-lp.y,dh),Math.min(1,dt*12));o.pfDir=[(gp.x-lp.x)/dh,(gp.z-lp.z)/dh];}}
    o.pfLP=(o.pfLP||gp.clone()).copy(gp);
    o.pfPitch=-(o.pfSlope||0)*PF_PITCH;o.glTilt=[o.pfPitch,o.glBank];}   // feet on the ice like a surfboard: tilt = the real climb/dive angle of the body (= the slab slope)
  else{o.pfPitch=0;o.pfSlope=0;o.pfLP=null;o.pfDir=null;}
  if(o.glTilt){o.g.rotation.order='YXZ';o.g.rotation.x=o.glTilt[0];   // YXZ: pitch/bank about the body's own axes (XYZ tilted it sideways when facing along world x, user 2026-12-08)
    o.g.rotation.z=o.glTilt[1];o.glTilt=null;o.glTiltOn=1;if(o.ring)o.ring.visible=false;}else if(o.glTiltOn){o.g.rotation.x=0;o.g.rotation.z=0;o.clWrap=0;o.glTiltOn=0;}
  fdLimbFx(o,p,!!G2&&o.glFire,dt);   // after the body tilt, so the hand/foot positions match what is drawn
}   // whole body + robe tilt into the flight   // blocks ready stance + jump legs (js/35)
// target pose for one moment: anticipation crouch -> launch whip (overshoot) -> hold flight -> brake on exit -> settle
function glPose(o,p,A,dt,now){const t=now/1000,fire=o.glFire,pt=A?A[1]/100:0,P=GLP;
  // bank into turns
  const yaw=o.g.rotation.y,dy=Math.atan2(Math.sin(yaw-(o.glYaw??yaw)),Math.cos(yaw-(o.glYaw??yaw)));o.glYaw=yaw;
  o.glBank=lerp(o.glBank||0,clamp(-dy/Math.max(dt,1e-3)*0.09,-0.38,0.38),Math.min(1,dt*8));
  const lean=P.lean-pt*0.35,fl=Math.sin(t*13)*0.06,fl2=Math.sin(t*13+1.3)*0.06;
  let lx,ax,az,thR,thL,kr,kl,cy,w;
  if(A){const T=o.glT;w=Math.min(1,T/0.05);
    if(T<P.ant){const e=_es(T/P.ant);lx=0.3*e;ax=-0.45*e;az=0.15*e;thR=-0.35*e;thL=-0.2*e;kr=1.2*e;kl=1.0*e;cy=P.crouch*e;}   // gather: crouch, arms forward
    else{const u=(T-P.ant)/P.whip,e=_eb(u);   // launch: arms whip back past the hold and snap back, body drops into the lean
      lx=lerp(0.3,lean,e);ax=lerp(-0.45,P.armX,e)+fl;az=lerp(0.15,P.armZ,e);thR=lerp(-0.35,P.thR,e);thL=lerp(-0.2,P.thL,e);kr=lerp(1.2,P.knR,e);kl=lerp(1.0,P.knL,_es(u));cy=P.crouch*(1-_es(u))+0.06;}}
  else{const u=o.glOut/P.out,b1=_es(u/0.3),b2=_es((u-0.3)/0.7);w=1-_es((u-0.45)/0.55);   // brake: torso swings up past upright, arms swing forward, knees soak
    lx=lerp(lerp(lean,-0.16,b1),0,b2);ax=lerp(lerp(P.armX,-0.55,b1),0,b2);az=lerp(P.armZ,0.2,b1);thR=lerp(P.thR,-0.3,b1);thL=lerp(P.thL,-0.25,b1);kr=lerp(P.knR,0.9,b1);kl=lerp(P.knL,0.8,b1);cy=0.22*Math.sin(Math.PI*clamp(u/0.7,0,1));}
  const R=o.armR.rotation,L=o.armL.rotation;
  R.x=lerp(R.x,ax,w);R.z=lerp(R.z,-az-fl2*0.5,w);L.x=lerp(L.x,ax+fl2-fl,w);L.z=lerp(L.z,az+fl*0.5,w);R.y=lerp(R.y,0,w);L.y=lerp(L.y,0,w);
  o.b.rotation.x=lerp(o.b.rotation.x,lx*(1-P.gK),w);o.b.rotation.z=lerp(o.b.rotation.z,Math.sin(t*3)*0.03,w);o.glTilt=[lx*P.gK*w*P.gS,(o.glBank||0)*w];o.clWrap=Math.max(o.clWrap||0,P.wrap*w);if(w>0.3)o.clRigid=2;else o.clFlip=1;o.b.rotation.y=lerp(o.b.rotation.y,0,w);o.b.position.y-=cy*w;
  if(o.legs){o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,thR+fl*0.5,w);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,thL-fl*0.5,w);o.legs[0].rotation.z*=1-w;o.legs[1].rotation.z*=1-w;}
  o.glP={kr:kr*w,kl:kl*w,el:0.25*w,er:0.25*w};
  if(A)o.g.position.y+=Math.sin(t*7)*0.025;
  if(!A)return;
  // trail from the feet
  o.g.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1),a=p.a||0,fx=Math.cos(a),fy=Math.sin(a),bx=q.x-fx*14,by=q.y-fy*14;
  const back=Math.atan2(-fy,-fx),gh=q.h-GY(q.x,q.y);
  if(fire){if(Math.random()<0.5)burst(bx+rnd(-5,5),by+rnd(-5,5),GLVW.fire[(Math.random()*4)|0],1,260,0.18,rnd(2,3),{h:gh+rnd(0.15,1.1),a:back,spread:0.6,vh:[-0.4,0.8],g:0,drag:2});   // fewer, no slanted streaks (user 2026-12-08)
    if(Math.random()<0.3)burst(bx,by,'#3a2a22',1,40,0.8,3,{h:gh+0.3,vh:[0.3,1],g:-0.3,smoke:true,grow:1.5});
    LREQ.push({x:GLVW.v1.x,y:GLVW.v1.y+0.6,z:GLVW.v1.z,col:'#ff9a3a',int:2.4,dist:7});}
  else{for(let i=0;i<2;i++)burst(bx+rnd(-6,6),by+rnd(-6,6),Math.random()<0.5?'#ffffff':'#bfeaff',1,160,0.45,rnd(1.8,2.8),{h:gh+rnd(0,1.2),a:back,spread:0.4,vh:[-0.4,0.4],g:0,drag:2});
    LREQ.push({x:GLVW.v1.x,y:GLVW.v1.y+0.6,z:GLVW.v1.z,col:'#9fdcff',int:1.8,dist:6});}}
// comet trail: glow sprites on the feet's recent path (does not depend on the particle budget)
const GLTR_N=12;
function glTrail(o,on,fire,dt){let T=o.glTr;
  if(!T){if(!on)return;T=o.glTr={s:[],h:[],fire:-1};for(let i=0;i<GLTR_N;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));s.visible=false;scene.add(s);T.s.push(s);}}
  if(T.fire!==fire){T.fire=fire;T.s.forEach((s,i)=>{const u=i/(GLTR_N-1);s.material.color=fire?hdr(u<0.25?'#ffb04a':u<0.6?'#ff7420':'#e83a08',1.5):hdr(u<0.3?'#d8f4ff':'#7fcfff',1.2);});}
  T.k=Math.max(0,Math.min(1,(T.k||0)+(on?dt*8:-dt*5)));
  if(on){o.g.getWorldPosition(GLVW.v1);GLVW.v1.y+=fire?0.35:0.7;T.h.unshift(GLVW.v1.clone());if(T.h.length>GLTR_N*2)T.h.length=GLTR_N*2;}
  else if(T.h.length&&T.k<=0)T.h.length=0;
  for(let i=0;i<GLTR_N;i++){const s=T.s[i],q=T.h[i*2];s.visible=!!q&&T.k>0;if(!s.visible)continue;const u=i/(GLTR_N-1),fl=fire?1+Math.sin(performance.now()/40+i*1.7)*0.18:1;
    s.position.copy(q);s.scale.setScalar((fire?1.0:0.8)*(1-u*0.7)*fl);s.material.opacity=T.k*(1-u)*(fire?0.6:0.5);}}
// Frost Lunge body pose (sword: flgWeapon from frostFX js/34) • timeline per phase: wind-up gather -> lunge hold -> end slash whip, hit-stop, settle
const FLP={tw:0.45,lean:0.6,crouch:0.32,delay:0.15,endT:1.25,whip:0.8,stop:0.08,turns:2,bodyTurns:1,sw0:0.5};   // user 2026-12-09: the body spins 1 turn to the right, the sword 2 turns (faster) • sw0 = sword start angle (fwSweep, + = left)   // whip = the spin, `turns` full turns (user 2026-12-08: 2 turns, slower)
globalThis.FLP=FLP;
function flgPose(o,p,F,dt,now){const P=FLP,t=now/1000;
  const ph=F?F[0]:3;if(ph!==o.flgPh){o.flgPh=ph;o.flgPT=0;}else o.flgPT=(o.flgPT||0)+dt;
  if(ph===3&&!(o.flgT>0)&&o.flgPT<0.01)o.flgT=P.endT;
  if(ph===3){o.flgT=Math.max(0,P.endT-o.flgPT);if(!F&&o.flgPT>=P.endT){o.flgT=0;return;}}else o.flgT=P.endT;
  const T=ph===3?Math.max(0,o.flgPT-P.delay):o.flgPT,tr=Math.sin(t*41)*0.025;   // ph 3: hold the catch pose for P.delay, then spin
  let lx,cy,tw,ax,az,lx2,lz,thL,knL,thR,knR,el,w=1;
  if(ph===1){const e=_eb(T/0.06),r=_es((T-0.08)/0.1);w=Math.min(1,T/0.03);   // throw (user 2026-12-08): arm snaps forward, then both hands reach for the sword, body leans down
    lx=0.25*e+0.3*r;cy=0.12*e+0.14*r;tw=-0.25*e;ax=-1.55*e;az=0.1;lx2=-1.3*r;lz=-0.1;thL=-0.4*e-0.35*r;knL=0.6*e+0.45*r;thR=0.3*e+0.3*r;knR=0.25;el=0.15;}
  else if(ph===2){const e=_eb(T/0.04);   // pull: flat dive toward the sword, both arms reaching forward, legs trailing
    lx=lerp(0.55,P.lean+0.35,e)+tr;cy=0.22;tw=0;ax=-1.6+tr;az=0.12;lx2=-1.5;lz=-0.12;thL=-0.2;knL=0.5;thR=0.95;knR=0.15;el=0.15;}
  else{const u1=clamp(T/P.whip,0,1),e=_eb(u1),hold=T<P.whip+P.stop,s=_es((T-P.whip-P.stop)/(P.endT-P.whip-P.stop));   // whip round, hit-stop, settle
    w=1-_es((T-P.whip-P.stop)/(P.endT-P.whip-P.stop)*1.1-0.1);
    tw=-((Math.PI*2*P.bodyTurns*e)%(Math.PI*2));ax=lerp(-1.6,-0.2,e);az=lerp(0.1,1.35,e);lx=lerp(P.lean,0.25,e);cy=lerp(0.22,0.25,e);lx2=lerp(-1.5,0.4,e);lz=lerp(-0.12,0.9,e);   // spin slash: one full turn, sword arm out to the side
    thL=-0.65;knL=0.95;thR=0.5;knR=0.25;el=lerp(1.8,0.3,e);
    if(!hold){tw=lerp(tw,0,s);ax=lerp(ax,0,s);lx=lerp(lx,0,s);cy=lerp(cy,0,s);lx2=lerp(lx2,0,s);thL=lerp(thL,0,s);knL=lerp(knL,0.2,s);thR=lerp(thR,0,s);}}
  const R=o.armR.rotation,L=o.armL.rotation;
  R.x=lerp(R.x,ax,w);R.z=lerp(R.z,-az,w);L.x=lerp(L.x,lx2,w);L.z=lerp(L.z,lz,w);
  o.b.rotation.x=lerp(o.b.rotation.x,lx,w);o.b.rotation.y=lerp(o.b.rotation.y,tw,w);o.b.position.y-=cy*w;
  if(o.legs){o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,thR,w);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,thL,w);o.legs[0].rotation.z*=1-w;o.legs[1].rotation.z*=1-w;}
  o.glP={kr:knR*w,kl:knL*w,el:el*w,er:0.2*w};
  flgThrownSword(o,p,F);flgSpinRing(o,!!F&&F[0]===3&&o.flgPT>=FLP.delay&&o.flgPT<FLP.delay+FLP.whip*FLSR.on,dt);   // on = part of the whip while the blade still moves (ease-out-back stops it early); then gone in FLSR.life (user 2026-12-09: disc stayed after the spin)   // the end slash = the blade's own sweep (exactly where the sword swings, user 2026-12-08)
  if(F&&F[0]===2){o.g.getWorldPosition(GLVW.v1);const q=simOf(GLVW.v1),a=F[1]/100,gh=q.h-GY(q.x,q.y);
    for(let i=0;i<3;i++)burst(q.x-Math.cos(a)*10+rnd(-8,8),q.y-Math.sin(a)*10+rnd(-8,8),i?'#bfeaff':'#ffffff',1,180,0.35,rnd(1.6,2.6),{h:gh+rnd(0.2,1.6),a:a+Math.PI,spread:0.3,vh:[-0.3,0.3],g:0,drag:2});}}
const FLEX={wind:0.06};
// Spin slash ring (user 2026-12-08): ONE 360 turn; the slash follows the real sword tip round the body (measured each frame), its outer
//  edge a bit past the tip; bright edge, a few thin lines inside, the rest just a faint wind sheet; fades out after the turn
const FLSR={n:72,life:0.12,trail:4.2,tailSp:70,on:0.7,stopW:5,au:1.0,reach:0.95,lift:0.35,mat:null};   // reach = outer edge at this x the hit radius (FLUNGE.v.endR) • lift = inner edge raised (m): a shallow cone that faces the game camera (user 2026-12-09: spin not visible)   // au = ice aura past the sword tip (m)   // trail = longest visible arc behind the tip (rad) • tailSp = how fast the tail catches up after the turn (rad/s)
function flgSpinMesh(o){const n=FLSR.n,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*6),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array((n+1)*4),2));
  const I=[];for(let i=0;i<n;i++){const q=i*2;I.push(q,q+1,q+2,q+1,q+3,q+2);}g.setIndex(I);
  FLSR.mat||=new THREE.ShaderMaterial({uniforms:{uF:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform float uF;varying vec2 vU;void main(){float u=vU.x,v=vU.y;float edge=smoothstep(0.8,0.92,v)*(1.0-smoothstep(0.975,1.0,v))*1.6;'+
      'float ln=pow(abs(sin(v*26.0+u*5.0)),24.0)*0.8*smoothstep(0.2,0.6,v)*(1.0-smoothstep(0.8,0.88,v));float wind=0.45*pow(v,1.4);float a=(edge+ln+wind)*smoothstep(0.0,0.45,u)*uF;if(a<0.01)discard;'+
      'vec3 c=mix(vec3(0.02,0.22,0.75),vec3(0.25,0.7,1.0),v);c=mix(c,vec3(0.95,1.0,1.0),smoothstep(0.86,0.94,v)*(1.0-smoothstep(0.975,1.0,v)));gl_FragColor=vec4(c,clamp(a,0.0,0.95));}'});   // 2026-12-09: deep blue body, thick white rim at the hit range
  FLSR.mat.userData.keep=true;const m=new THREE.Mesh(g,FLSR.mat);m.frustumCulled=false;m.renderOrder=6;scene.add(m);return {m,g,done:1};}
function flgSpinRing(o,on,dt){let R=o.flgSR;const W=o.sword;if(!on)o.flgSO=0;else if(o.flgSO)on=false;flgSwordAura(o,W,on,dt);   // flgSO: blade stopped -> the disc goes now, even inside the spin window
  if(on&&W){W.updateWorldMatrix(true,false);const tip=_flA.set(0,-2.05-FLSR.au,0).applyMatrix4(W.matrixWorld),c=o.g.position,dx=tip.x-c.x,dz=tip.z-c.z,th=Math.atan2(dz,dx),r=Math.hypot(dx,dz);
    if(!R)R=o.flgSR=flgSpinMesh(o);
    if(R.done){Object.assign(R,{th0:th,prev:th,sw:0,r:Math.max(0.8,r),y:tip.y,done:0});R.m.visible=true;}
    else{let d=th-R.prev;d=Math.atan2(Math.sin(d),Math.cos(d));R.sw=clamp(R.sw+d,-Math.PI*2*FLP.turns,Math.PI*2*FLP.turns);R.prev=th;R.slow=Math.abs(R.sw)>3&&Math.abs(d)/Math.max(dt,1e-3)<FLSR.stopW?(R.slow||0)+dt:0;if(R.slow>0.05||Math.abs(R.sw)>=Math.PI*2*FLP.turns-0.01)o.flgSO=1;/* 2 turns drawn or blade stopped = spin over */R.r=Math.max(0.8,R.r*0.7+r*0.3);R.y=lerp(R.y,tip.y,0.3);}
    R.cx=c.x;R.cz=c.z;R.age=0;R.tl=0;
    {const q=simOf(c),gh=q.h-GY(q.x,q.y),sg=Math.sign(R.sw)||-1,rr=Math.max(R.r,FLUNGE.v.endR*S3*FLSR.reach)/S3*0.95;for(let i=0;i<4;i++){const a=th+rnd(-0.6,0.6)-sg*rnd(0,1.2),rs=rr*rnd(0.55,1.05),sp=rnd(700,1100);   // whirl streaks running round the body with the spin (user 2026-12-09)
      PARTS.push({x:q.x+Math.cos(a)*rs,y:q.y+Math.sin(a)*rs,h:gh+rnd(0.3,2.0),vx:-Math.sin(a)*sg*sp,vy:Math.cos(a)*sg*sp,vh:rnd(-0.5,0.8),life:rnd(0.1,0.16),max:0.16,col:i%2?'#5fc8ff':'#a8f0ff',size:rnd(3,4.2),g:0,drag:1,sh:2});}}}   // fewer + bluer (white mass washed the spin out, 2026-12-09)
  else if(R&&!R.done){R.age+=dt;R.tl+=FLSR.tailSp*dt;if(R.age>FLSR.life||R.tl>=Math.abs(R.sw)){R.done=1;R.m.visible=false;}}
  if(!R||R.done)return;const P=R.g.attributes.position.array,U=R.g.attributes.uv.array,n=FLSR.n,ro=Math.max(R.r+0.3,FLUNGE.v.endR*S3*FLSR.reach),ri=R.r*0.3,yi=R.y+FLSR.lift;
  const sg=Math.sign(R.sw)||1,aw=Math.abs(R.sw),t0=Math.max(aw-FLSR.trail,R.tl||0,0);
  for(let i=0;i<=n;i++){const u=i/n,a=R.th0+sg*lerp(t0,aw,u),cs=Math.cos(a),sn=Math.sin(a);P.set([R.cx+cs*ri,yi,R.cz+sn*ri,R.cx+cs*ro,R.y,R.cz+sn*ro],i*6);U.set([u,0,u,1],i*4);}
  R.g.attributes.position.needsUpdate=true;R.g.attributes.uv.needsUpdate=true;FLSR.mat.uniforms.uF.value=1-(R.age||0)/FLSR.life;}
// Ice aura past the sword tip while spinning (user 2026-12-08: blade looks longer, the slash edge sits at its end)
function flgSwordAura(o,W,on,dt){if(!W)return;let A=o.flgAu;
  if(!A){if(!on)return;const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:hdr('#7fe8ff',1.8),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
    const L=2.0+FLSR.au,c=new THREE.Mesh(new THREE.CylinderGeometry(0.0,0.13,L,6),mat);c.position.y=-0.15-L/2;g.add(c);
    const tip=new THREE.Sprite(glowMat('#bff4ff',1.2));tip.position.y=-2.05-FLSR.au;tip.scale.setScalar(0.8);g.add(tip);W.add(g);A=o.flgAu={g,c,tip,k:0};}
  A.k=clamp(A.k+(on?dt*10:-dt*4),0,1);A.g.visible=A.k>0.01;if(!A.g.visible)return;const pl=0.8+0.2*Math.sin(performance.now()/50);
  A.c.material.opacity=0.6*A.k*pl;A.tip.material.opacity=A.k;A.tip.scale.setScalar(0.7+0.4*A.k*pl);}
// Thrown sword (user 2026-12-08): a copy of the sword flies point first in a straight line (no spin) to the snapshot target, sticks there;
//  the hand sword is hidden until the spin slash (ph 3)
const _flQ=new THREE.Quaternion(),_flY=new THREE.Vector3(0,-1,0),_flD=new THREE.Vector3(),_flA=new THREE.Vector3(),_flS=new THREE.Vector3();
function flgThrownSword(o,p,F){const W=o.sword;if(!W)return;const on=!!F&&F[0]<3&&F.length>4;let C=o.flgSw;
  if(!on){if(C)C.visible=false;if(o.flgHid){W.visible=true;o.flgHid=0;}return;}
  if(!C){C=o.flgSw=W.clone(true);scene.add(C);}
  if(o.flgPh===1&&o.flgPT<0.001||!C.visible){W.updateWorldMatrix(true,false);W.getWorldPosition(_flA);W.getWorldScale(_flS);o.flgS0=_flA.clone();o.flgSc=_flS.x;o.flgT0=performance.now();}
  C.visible=true;W.visible=false;o.flgHid=1;C.scale.setScalar(o.flgSc||1);
  const T=new THREE.Vector3(tx(F[2]),GY(F[2],F[3])+F[4]/10,tz(F[3]));_flD.copy(T).sub(o.flgS0);const L=_flD.length()||1;_flD.divideScalar(L);
  const tt=L*20/FLUNGE.v.throwSp,u=clamp((performance.now()-o.flgT0)/1000/Math.max(0.01,tt),0,1),blade=2.0*(o.flgSc||1);
  C.quaternion.copy(_flQ.setFromUnitVectors(_flY,_flD));C.position.copy(o.flgS0).lerp(T,u).addScaledVector(_flD,-blade*0.85);}
// Lunge end slash (user 2026-12-08: the end slash was not visible): the same crescent as the Glacier Rend / Frostforge wave (normal-blend
//  blue + white edge, reads on the white floor), lying flat around the arrival point, sweeping and fading in ~0.45 s • tick: js/21 updateZV
const FLGS=[],FLGS_K={life:0.42,R:3.2,draw:0.11};
function flgEndSlash(x,y,H,a,tilt,sp){const m=frostSlashGet();const u=m.material.uniforms;u.uSeed.value=Math.random()*20;u.uW.value=1.9;u.uFade.value=1;u.uRev.value=0;
  m.position.set(tx(x),GY(x,y)+(H||0)+1.0,tz(y));m.rotation.order='YXZ';m.rotation.set(tilt||0,Math.atan2(Math.cos(a),Math.sin(a)),0.45-Math.PI/2);FLGS.push({m,age:0,y0:m.rotation.y,sp:sp||0});}
function flgSlashTick(dt){fwRunTick(dt);for(let i=FLGS.length-1;i>=0;i--){const S=FLGS[i];S.age+=dt;const k=S.age/(S.life||FLGS_K.life);
  if(k>=1){S.m.rotation.set(0,0,0);S.m.scale.setScalar(1);frostSlashPut(S.m);FLGS.splice(i,1);continue;}
  const e=1-Math.pow(1-Math.min(1,S.age/(S.draw||FLGS_K.draw)),3),RR=S.R||FLGS_K.R;S.m.scale.set(RR,RR,RR*0.6);S.m.rotation.y=S.sp?S.y0+S.sp*S.age:S.y0+0.35*(e-0.5);
  const U=S.m.material.uniforms;U.uRev.value=e;U.uFade.value=k>0.55?(1-k)/0.45:1;}}   // the arc is drawn from one end like a sword swing, then fades
// Lunge: glowing lines left by the sword tip + mid-blade while lunging (user 2026-12-08: glow line following the sword along the way)
//  2026-12-08 round 3: the additive trails vanished on the white floor -> own ribbon (normal blending, deep blue edge + white core) swept by the blade
const FLGR={n:30,life:0.45,mat:null};
function flgSwordLine(o,on){const W=o.sword;if(!on||!W)return;const R=o.flgRb||flgRibbon(o);
  W.updateWorldMatrix(true,false);const a=new THREE.Vector3(0,-2.05,0).applyMatrix4(W.matrixWorld),b=new THREE.Vector3(0,-0.55,0).applyMatrix4(W.matrixWorld);
  R.pts.push({a,b,t:0});if(R.pts.length>FLGR.n)R.pts.shift();}
function flgRibbon(o){const N=FLGR.n,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*2*3),3));g.setAttribute('fa',new THREE.BufferAttribute(new Float32Array(N*2*2),2));
  const I=[];for(let i=0;i<N-1;i++){const q=i*2;I.push(q,q+1,q+2,q+1,q+3,q+2);}g.setIndex(I);
  FLGR.mat||=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,
    vertexShader:'attribute vec2 fa;varying vec2 vA;void main(){vA=fa;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec2 vA;void main(){float e=vA.y,k=vA.x;float core=1.0-smoothstep(0.0,0.22,e);float a=k*(core+0.75*(1.0-smoothstep(0.2,1.0,e)));if(a<0.01)discard;'+
      'vec3 c=mix(vec3(0.05,0.32,0.9),vec3(0.35,0.75,1.0),1.0-e);c=mix(c,vec3(1.0),core);gl_FragColor=vec4(c,clamp(a,0.0,0.95));}'});
  const m=new THREE.Mesh(g,FLGR.mat);m.frustumCulled=false;m.renderOrder=6;scene.add(m);return o.flgRb={m,g,pts:[]};}
function flgRibbonTick(o,dt){const R=o.flgRb;if(!R)return;R.pts.forEach(q=>q.t+=dt);while(R.pts.length&&R.pts[0].t>FLGR.life)R.pts.shift();
  const P=R.g.attributes.position.array,A=R.g.attributes.fa.array,n=R.pts.length;R.m.visible=n>1;if(n<2)return;
  for(let i=0;i<FLGR.n;i++){const q=R.pts[Math.min(i,n-1)],k=i<n?Math.max(0,1-q.t/FLGR.life)*Math.min(1,(i+1)/3):0;   // fade with age + soft tail start
    P.set([q.a.x,q.a.y,q.a.z,q.b.x,q.b.y,q.b.z],i*6);A.set([k,0,k,1],i*4);}
  R.g.attributes.position.needsUpdate=true;R.g.attributes.fa.needsUpdate=true;}
// Fire Dash: fire tail lines from both hands and both feet = VFX file fire/firedash_limbs (user 2026-12-08: made as a file, not code) •
//  this only hands the posed bone positions to the fx runtime (att handR/handL/footR/footL, js/45 fxAnchor) and starts/stops the loop
const FDLF={n:{handR:'hand_R',handL:'hand_L',footR:'foot_R',footL:'foot_L'},fx:'fire/firedash_limbs',path:'fire/firedash_path',seg:70};
function fdLimbFx(o,p,on,dt){
  if(on&&o.fileModel){if(o.fdBm!==o.fileModel){o.fdBm=o.fileModel;o.fdB={};for(const k in FDLF.n)o.fdB[k]=o.fileModel.getObjectByName(FDLF.n[k]);}   // bones; positions are read by the fx runtime (js/45 fxAnchor) after all pose passes
    if(!o.fdFx)o.fdFx=fxPlay(FDLF.fx,{x:p.x,y:p.y,h:p.z||0,follow:p.id});
    const L=o.fdPL;if(!L)o.fdPL={x:p.x,y:p.y};else{const d=Math.hypot(p.x-L.x,p.y-L.y);if(d>=FDLF.seg){const g=groundH(L.x,L.y,p.z||0);fxPlay(FDLF.path,{x:L.x,y:L.y,h:g,gh:g,a:Math.atan2(p.y-L.y,p.x-L.x),p:{len:d/20}});o.fdPL={x:p.x,y:p.y};}}}   // small fire path on the floor, one piece per ~FDLF.seg px
  else{o.fdPL=null;if(o.fdFx){fxStop(o.fdFx);o.fdFx=null;}}}
// sword target while lunging (P = FWP in body space: +x left, +y up, +z front) • returns 1 or null
function flgWeapon(o,p,P){const F=p.flg;
  if(!F&&o.fwsT!==undefined){const S=FWSL,e=_eb(clamp((o.fwsT-S.wind)/S.hit,0,1)),bk=_es(Math.min(1,o.fwsT/S.back)),ck=_es(clamp((o.fwsT-S.back)/(S.wind-S.back),0,1));fwSweep(P,o.fwsT<S.wind?lerp(-0.6,-1.9,bk)-0.45*ck:lerp(-2.35,1.9,e),o.fwsT<S.wind?1.2+0.75*ck:lerp(1.95,1.2,e),0);if(o.fwsT<S.wind)P.by=0.12+0.55*ck;P.rate=45;P.strike=o.fwsT>S.wind-0.02&&o.fwsT<S.wind+S.hit+0.04;return 1;}   // Glacier Wall: sword back to the right, then one big sweep right -> left
  if(!F&&!(o.flgT>0))return null;
  if(F&&F[0]!==3){P.x=-0.7;P.y=1.25;P.z=-1.3;P.bx=-0.1;P.by=0.08;P.bz=-1;P.nx=0;P.ny=1;P.nz=0;P.rate=F[0]===1?18:30;P.strike=F[0]===2;return 1;}   // trailing behind, tip pointing back • lunge: the sword ribbon (js/34 o.wtr) = glowing line following the sword (user 2026-12-08)
  const T=Math.max(0,(o.flgPT||0)-FLP.delay),e=_eb(clamp(T/FLP.whip,0,1));
  fwSweep(P,FLP.sw0-Math.PI*2*FLP.turns*e,1.25,0);P.rate=40;P.strike=T<FLP.whip+0.04;return 1;}
// Glacier Wall slash pose (user 2026-12-08: show the slash): sword back to the right (back), charge (user 2026-12-13: charge longer so the
//  camera pulls out first, then the wall comes up: coil a bit more, slight tremble, frost sparks pour into the blade), one fast wide sweep, hold, settle
const FWSL={back:0.26,wind:0.74,hit:0.1,hold:0.14,T:1.16};   // wind = slash moment, matches FWALL.v.wind (host) - 0.02
function fwsPose(o,dt,p){const S=FWSL,T=o.fwsT=(o.fwsT||0)+dt;if(T>S.T){o.fwsT=undefined;return;}
  const b=_es(Math.min(1,T/S.back)),c=T<S.wind?_es(clamp((T-S.back)/(S.wind-S.back),0,1)):0,e=_eb(clamp((T-S.wind)/S.hit,0,1)),rel=_es((T-S.wind-S.hit-S.hold)/(S.T-S.wind-S.hit-S.hold)),w=Math.min(1,T/0.05)*(1-rel);
  if(c>0&&o.sword){const n=3+Math.round(8*c);for(let i=0;i<n;i++){_fwV3.set(0,-rnd(0.4,2.1),0);o.sword.localToWorld(_fwV3);const q=simOf(_fwV3),h0=q.h-GY(q.x,q.y),an=rnd(0,6.283),d=rnd(60,170),dh=rnd(-1.5,2.2),L=rnd(0.09,0.16),big=i%3===0;   // charge: frost sparks pour into the blade
    PARTS.push({x:q.x+Math.cos(an)*d,y:q.y+Math.sin(an)*d,h:h0+dh,vx:-Math.cos(an)*d/L,vy:-Math.sin(an)*d/L,vh:-dh/L,life:L,max:L,col:big?'#ffffff':i%2?'#7fefff':'#c8fbff',size:big?rnd(7,10):rnd(4.5,6.5),g:0,drag:0,sh:2});}
    if(p){const g0=GY(p.x,p.y),m=1+Math.round(3*c);for(let i=0;i<m;i++){const an=rnd(0,6.283),d=rnd(110,210),L=rnd(0.22,0.32);   // frost streaks gather along the floor into the feet
      PARTS.push({x:p.x+Math.cos(an)*d,y:p.y+Math.sin(an)*d,h:(p.z||0)+rnd(0.05,0.25),vx:-Math.cos(an)*d*0.85/L,vy:-Math.sin(an)*d*0.85/L,vh:0,life:L,max:L,col:i%2?'#9fe8ff':'#dff8ff',size:rnd(4,6),g:0,drag:0,sh:2});}}}
  fwsGlow(o,T,S,c);
  const tr=T<S.wind-0.05?0.045*c*Math.sin(T*70):0,tw=T<S.wind?0.75*b+0.4*c+tr:lerp(1.15,-0.95,e),ax=T<S.wind?lerp(0,-1.0,b):lerp(-1.0,-1.45,e),az=T<S.wind?lerp(0,0.5,b):lerp(0.5,1.2,e),lx=T<S.wind?0.12*b:lerp(0.12,0.3,e),cy=T<S.wind?0.12*b+0.13*c:0.24;
  const R=o.armR.rotation,L=o.armL.rotation;R.x=lerp(R.x,ax,w);R.z=lerp(R.z,-az,w);L.x=lerp(L.x,T<S.wind?lerp(-0.4,-1.45,c):0.5,w);L.z=lerp(L.z,T<S.wind?lerp(-0.3,0.15,c):0.8,w);
  o.b.rotation.x=lerp(o.b.rotation.x,lx,w);o.b.rotation.y=lerp(o.b.rotation.y,tw,w);o.b.position.y-=cy*w;
  const st=T<S.wind?c:1-e*0.5;if(o.legs){o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,0.45+0.15*st,w);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,-0.55-0.15*st,w);}
  o.glP={kr:(0.35+0.2*st)*w,kl:(0.9+0.25*st)*w,el:0.3*w,er:0.15*w};}
// charge glow on the blade (round 3): soft sprites grow along the sword with the charge, flash at full, fade on the slash
function fwsGlow(o,T,S,c){const W=o.sword;if(!W)return;let G=o.fwsGl;
  if(!G){G=o.fwsGl=[0.45,1.0].map(k=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:hdr('#a8ecff',1.8),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));m.position.y=FWE.y1*k;m.renderOrder=5;W.add(m);return m;});}
  const f=T<S.wind?c:Math.max(0,1-(T-S.wind)/0.18),fl=T<S.wind&&T>S.wind-0.09?1+0.6*Math.sin((T-S.wind+0.09)/0.09*Math.PI):1;
  G.forEach((m,i)=>{m.visible=f>0.01;m.material.opacity=0.75*f;const sc=(i?1.1:0.7)*(0.3+0.9*f)*fl;m.scale.set(sc,sc,sc);});}
// Glacier Wall burst (efx fwall): impact frame + a bright runner racing along the curve as the spikes rise (start -> end), a big burst at the
//  far end, small shards stuck in the floor inside the curve (sketch) for the wall's life
const FWRUN=[],FWSA=[],FWSA_K={ro:3.8,ri:1.0,draw:0.1,life:0.4,h:1.15};   // FWSA = the wide slash arc in front (right -> left), drawn with the Lunge spin-slash shader
function fwallFx(ev,near,mine){const x=ev.x,y=ev.y,H=ev.h||0,V=FWALL.v,pk=fwallPt(x,y,ev.a,V.peak);
  if(near||mine){if(mine||impactMe(ev.id,x,y,V.rF+V.band)){impactFrame(mine?1:0.7,pk.x,pk.y,H+V.hMax*0.5,0.09,ev.id);screenRadial(pk.x,pk.y,H+V.hMax*0.4,0.6,0.22);}if(near)snd('break',{x,y,vol:1});if(mine){camJolt(0.32,0.22);camSeq('glacierwallhit');}else shake(0.6);if(mine)hitStop(0.08);}   // round 3 (user 2026-12-13): caster = up/down jolt + sway/kick camera move, others keep the plain shake   // Impact Standard: no screen impact for bystanders   // user 2026-12-09: stronger impact (longer frame, radial kick, hit-stop)
  const deb=[];{const mat=fwIceMat(),up=new THREE.Vector3(0,1,0);for(let i=0;i<9;i++){const s=Math.random(),q=fwallPt(x,y,ev.a,s),k=rnd(0.35,0.85),px=x+(q.x-x)*k,py=y+(q.y-y)*k;
    const m=new THREE.Mesh(FWV.geos?FWV.geos[i%8]:fwShardGeo(i+1),mat),h=rnd(0.35,1.1),wd=rnd(0.12,0.22),ob=Math.atan2(py-y,px-x),lo=rnd(0.5,1.0);
    m.position.set(tx(px),GY(px,py)-0.05,tz(py));m.quaternion.setFromUnitVectors(up,new THREE.Vector3(Math.cos(ob)*Math.sin(lo),Math.cos(lo),Math.sin(ob)*Math.sin(lo)).normalize());m.scale.set(0.001,0.001,0.001);m.userData={h,wd,dl:s*V.rise*0.8};scene.add(m);deb.push(m);}}
  FWRUN.push({x,y,a:ev.a,H,t:0,deb,end:0,mine});}
function fwSlashArcTick(dt){const V=FWALL.v,K=FWSA_K;for(let i=FWSA.length-1;i>=0;i--){const S=FWSA[i];S.t+=dt;if(S.t<0)continue;
    if(!S.m){const n=48,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*6),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array((n+1)*4),2));
      const I=[];for(let j=0;j<n;j++){const q=j*2;I.push(q,q+1,q+2,q+1,q+3,q+2);}g.setIndex(I);if(!FLSR.mat){const t=flgSpinMesh({});scene.remove(t.m);t.g.dispose();}const mat=FLSR.mat.clone();S.m=new THREE.Mesh(g,mat);S.m.frustumCulled=false;S.m.renderOrder=6;scene.add(S.m);S.n=n;}
    if(S.t>K.draw+K.life){scene.remove(S.m);S.m.geometry.dispose();S.m.material.dispose();FWSA.splice(i,1);continue;}
    const e=1-Math.pow(1-Math.min(1,S.t/K.draw),3),t0=S.t>K.draw?Math.min(1,(S.t-K.draw)/K.life*1.2):0,P=S.m.geometry.attributes.position.array,U=S.m.geometry.attributes.uv.array,X=tx(S.x),Z=tz(S.y),Y=GY(S.x,S.y)+S.H+K.h;
    for(let j=0;j<=S.n;j++){const u=j/S.n,b=S.a+lerp(V.a0,V.a1,lerp(t0*e,e,u));const c=Math.cos(b),s=Math.sin(b);P.set([X+c*K.ri,Y,Z+s*K.ri,X+c*K.ro,Y-0.25,Z+s*K.ro],j*6);U.set([u,0,u,1],j*4);}
    S.m.geometry.attributes.position.needsUpdate=true;S.m.geometry.attributes.uv.needsUpdate=true;S.m.material.uniforms.uF.value=S.t>K.draw?1-(S.t-K.draw)/K.life:1;}}
function fwRunTick(dt){fwSlashArcTick(dt);fw3WindTick(dt);const V=FWALL.v;for(let i=FWRUN.length-1;i>=0;i--){const R=FWRUN[i];R.t+=dt;const s=Math.min(1,R.t/V.rise);
  if(R.t<=V.rise+dt){const q=fwallPt(R.x,R.y,R.a,s),hh=fwallH(s);FX.flashSprite(q.x,q.y,R.H+hh*0.6,'#dff8ff',.12,1.6+hh*0.35,.05,1.2);
    burst(q.x,q.y,'#ffffff',2,160,0.3,2.2,{h:R.H+0.4,vh:[2,4+hh],g:8});burst(q.x,q.y,'#36c8d4',2,140,0.45,2.4,{h:R.H+0.6,vh:[1,3+hh],g:8,sh:4,vr:6,c2:'#1a3fa8'});}
  if(s>=V.peak&&!R.pk){R.pk=1;const q=fwallPt(R.x,R.y,R.a,V.peak);FX.flashSprite(q.x,q.y,R.H+V.hMax*0.6,'#f0fdff',.3,6,.12,1.8);burst(q.x,q.y,'#ffffff',22,380,0.6,3,{h:R.H+V.hMax*0.5,vh:[3,9],g:9,sh:4,vr:6,c2:'#2f7fd0'});FX.flashLight(q.x,q.y,V.hMax*0.6,'#9fe8ff',6,26,0.35);ring(q.x,q.y,'#cdeeff',140,0.4,R.H+0.1);if(nearMe(q.x,q.y,900))shake(0.9);}   // tallest spikes: second, bigger hit (user 2026-12-09)
  if(s>=1&&!R.end){R.end=1;if(R.mine)camJolt(0.11,0.16);const q=fwallPt(R.x,R.y,R.a,1);FX.flashSprite(q.x,q.y,R.H+1.5,'#e8fbff',.25,4,.1,1.6);burst(q.x,q.y,'#dff8ff',18,320,0.55,2.8,{h:R.H+0.8,vh:[2,7],g:9,sh:4,vr:6,c2:'#2f7fd0'});ring(q.x,q.y,'#9fe8ff',60,0.3,R.H+0.1);FX.flashLight(q.x,q.y,1.5,'#8fe8ff',4,14,0.3);}   // far-end burst
  for(const m of R.deb){const u=clamp((R.t-m.userData.dl)/0.1,0,1),k=R.t>V.t-0.3?Math.max(0.001,(V.t-R.t)/0.3):Math.max(0.001,u);m.scale.set(m.userData.wd,m.userData.h*k,m.userData.wd);}
  if(R.t>V.t){for(const m of R.deb)scene.remove(m);FWRUN.splice(i,1);}}}
// Fire Dash gauge: thin arc right of the crosshair (only while not full)
function drawGlHud(x,y,A){if(A&&(A[0]===3||A[0]===-1))return drawRrHud(x,y,A);if(!A||A[0]===2)return;const k=clamp((A[2]||0)/10/FDASH.v.g,0,1),on=A[0]===1;
  cx.save();cx.globalAlpha=on?1:0.75;hudArc(x,y,k,k<FDASH.v.min/FDASH.v.g?'#ff5a4a':on?'#ffb347':'#ffd8a0');cx.restore();}
// events (js/25 efxFX)
const GL_EV=new Set(['fw3hit','glon','gloff','flgwind','flggo','flghit','flgend','fgenh','fwslash','fwall']);
function glEfx(ev){if(!GL_EV.has(ev.z))return false;const x=ev.x,y=ev.y,H=ev.h||0,me=myPos(),near=!me||Math.hypot(x-me.x,y-me.y)<1000,mine=ev.id===NET.myId;
  switch(ev.z){
    case 'glon':if(ev.n===1){burst(x,y,'#ff8a2a',14,220,0.4,2.6,{h:H+0.3,vh:[1,4],g:3});if(near)snd('whoosh',{x,y,vol:0.7});}
      else{burst(x,y,'#bfeaff',14,200,0.45,2.2,{h:H+0.2,vh:[1,4],g:3});ring(x,y,'#9fe0ff',40,0.3,H+0.1);if(near)snd('whoosh',{x,y,vol:0.7});}break;
    case 'gloff':burst(x,y,ev.n===1?'#ffb347':'#dff4ff',8,140,0.35,2,{h:H+0.4,vh:[0.5,2],g:3});break;
    case 'flgwind':burst(x,y,'#bfeaff',6,60,0.3,1.6,{h:H+1,vh:[0,1],g:0});if(near)snd('parry',{x,y,vol:0.35});break;
    case 'flggo':burst(x,y,'#ffffff',10,180,0.3,2,{h:H+0.6,vh:[0.5,2],g:2});ring(x,y,'#9fe0ff',30,0.25,H+0.1);if(near)snd('whoosh',{x,y,vol:0.8});if(mine)shake(0.25);break;
    case 'flghit':burst(x,y,'#dff4ff',12,220,0.35,2.4,{h:H,vh:[-1,3],g:4,hit:1});FX.flashSprite(x,y,H,'#cfefff',.16,1.6,.07,1.4);if(near)snd('impact',{x,y,vol:0.55});if(mine)shake(0.35);break;
    case 'fgenh':burst(x,y,'#7fd0ff',16,180,0.45,2.4,{h:H+1.2,vh:[0.5,2.5],g:1});break;   // Sword Guard charged (the charge-in + ting play on the blade, fwEnhView): next swing = big wave
    case 'fwslash':{const o=PM3.get(ev.id);if(o)o.fwsT=0;FWSA.push({x,y,H,a:ev.a,t:-FWSL.wind+0.02,m:null});if(near)setTimeout(()=>snd('swing',{x,y,vol:0.9}),FWSL.wind*1000-30);break;}   // big flat crescent as the sword sweeps
    case 'fwall':fwallFx(ev,near,mine);break;
    case 'fw3hit':burst(x,y,'#ffffff',12,260,0.3,2.6,{h:H,vh:[-1,3],g:4,hit:1});burst(x,y,'#7ff0e0',8,200,0.5,2.4,{h:H,vh:[0,3],g:3,sh:5,vr:4});FX.flashSprite(x,y,H,'#e8fbff',.14,3.2,.06,2);
      if(mine){hitStop(0.07);shake(7);screenFlash('#bff4ff',0.18,0.12);screenKick(0.6);}else if(near)shake(2);if(near)snd('impact',{x,y,vol:0.8});break;   // beat 3 connected: heavier
    case 'flgend':burst(x,y,'#bfeaff',16,260,0.35,2.2,{h:H+1,vh:[0,2],g:2});if(near)snd('swing',{x,y,vol:0.8});if(mine)shake(0.3);   // spin slash: 3 crescents sweeping one turn round us
      break;}
  return true;}

// big wave sank into the floor: ice groove along its path + cracks + a few flakes (user 2026-12-09)
function fswaveFloorMark(x,y,a){const c=Math.cos(a),n=Math.sin(a);dfCracks(x,y,0.06,55,'#bfefff',1.4);
  for(let i=0;i<7;i++){const d=(i-5)*16;iceBit(_plateG,x+c*d,y+n*d,0.03,0.16,0.05,0.34,{ry:-a+Math.PI/2,rx:rnd(-0.2,0.2),life:1.3,up:0.04,down:0.5});}
  for(let i=0;i<10;i++)PARTS.push({x:x+rnd(-30,10)*c,y:y+rnd(-30,10)*n,h:rnd(0.1,0.8),vx:rnd(-6,6),vy:rnd(-6,6),vh:rnd(0.2,0.6),life:rnd(0.8,1.3),max:1.3,col:'#9fe0ff',size:rnd(3,4.5),g:0.3,drag:2,sh:5,rot:rnd(0,6.283),vr:rnd(-1.5,1.5)});}

// big wave launch: flash on the caster's blade (the wave itself unfurls from the floor in fswaveTick)
function fswaveFromBlade(o,j,v,now){let bo=null,bd=90;for(const q of (v.P||[])){const d=Math.hypot(q.x-j.x,q.y-j.y);if(d<bd){bd=d;bo=q;}}const so=bo&&PM3.get(bo.id);if(!so||!so.fw)return;
  const W=so.axe&&so.axe.visible&&so.axe.parent?.visible?so.axe:so.sword;if(!W)return;W.updateWorldMatrix(true,false);_fwsV.set(0,-1.1,0).applyMatrix4(W.matrixWorld);const q=simOf(_fwsV);
  FX.flashSprite(q.x,q.y,q.h-GY(q.x,q.y),'#cff6ff',0.25,2.4,0.1,1.8);}