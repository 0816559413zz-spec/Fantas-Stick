// =====================================================================
//  Earth kit v2 views (user 2026-12-08) for js/09-earth2:
//   • Rock Ride: low slide stance on a rock hump, spikes erupting under and behind the rider (Stone Mark spikes, js/47-earth-view),
//     mount anticipation (crouch, arms swung back) -> spring into the stance, dismount settle (rise with overshoot)
//   • Rock Spikes: 3 spikes rise pointing up, follow the aim; on the 2nd press they float up, anticipate, snap round to the aim point;
//     then they fly as projectiles (type erspike). Cast / throw animations are CANIM keys (js/35-sync format).
// =====================================================================
Object.assign(PCOL,{erspike:'#c9a36a'});
const _ob=x=>{x=clamp(x,0,1);return 1+2.70158*Math.pow(x-1,3)+1.70158*Math.pow(x-1,2);};   // ease out back
const E2={a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),q:new THREE.Quaternion(),up:new THREE.Vector3(0,1,0)};
const E2S={len:6.5,rad:1.45,turn:0.5,delay:0.24,race:0.2,pop:0.16};   // spike size (m) • turn = RSP.v.turn • delay = stomp contact in the cast animation • race = crack runs out to the spot (RSP.v.race) • pop = burst-up time   // spike size (m) • turn time must match RSP.v.turn • delay = stomp contact in the cast animation
// ---------- animations ----------
// Rock Spikes cast: knee lifts (arms swing down-back), stomp (arms drive down, crouch) at u 0.32 = spikes erupt, then both hands lift high as the spikes stand, hold, settle
CANIM.rockspikes={d:1.05,st:0,nc:1,k:[[0.14,0.5,-0.4,0.1,0.1,0.5,0.4,0,-0.04,'s'],[0.26,0.62,-0.45,0.14,-0.06,0.62,0.45,0,-0.02,'s'],[0.33,-0.45,-0.2,-0.05,0.3,-0.45,0.2,0,-0.2,'i'],[0.4,-0.4,-0.2,0,0.28,-0.4,0.2,0,-0.2,'s'],[0.62,-2.75,-0.5,0,-0.12,-2.75,0.5,0,0.03,'o'],[0.8,-2.6,-0.45,0,-0.1,-2.6,0.45,0,0.02,'s'],[1,-0.45,-0.3,0,0.02,-0.45,0.3,0,0,'s']],
  j:[[0.14,1.2,0.35,0.5,-0.9,0.05,0.12,-0.12],[0.26,2.0,0.4,0.5,-1.6,0.08,0.1,-0.1],[0.33,0.7,1.1,0.5,-0.3,-0.35,0.16,-0.16],[0.42,0.7,1.1,0.5,-0.3,-0.35,0.16,-0.16],[0.62,0.3,0.3,0.4,0,0,0.12,-0.12],[1,0.1,0.1,0.4,0,0,0.08,-0.08]]};
SKANIM.rockspikes='rockspikes';
// Rock Spikes throw v2 (user 2026-12-10: no near-falling lean, brace one leg forward, ONE hand thrusts): right hand cocks back to the
// shoulder, body turned away, small crouch -> at u 0.34 (= host turn .32 s / d .95) the front leg steps out and braces (knee bent), the
// right palm drives straight out, body unwinds with only a slight lean, left arm swings back for balance -> hold -> settle • 1 click = 1 jab = 1 spike
CANIM.rockspikes_2={d:1.2,st:0,nc:1,k:[[0.14,-1.25,-0.35,0.45,-0.06,-0.7,0.45,0.03,-0.05,'o'],[0.3,-1.35,-0.4,0.55,-0.08,-0.75,0.5,0.04,-0.08,'s'],[0.4,-1.62,0.05,-0.35,0.14,-0.35,0.75,-0.03,-0.16,'i'],[0.5,-1.68,0.08,-0.42,0.18,-0.3,0.8,-0.04,-0.17,'o'],[0.7,-1.62,0.06,-0.38,0.16,-0.32,0.78,-0.03,-0.16,'s'],[1,-0.45,-0.3,0,0.02,-0.45,0.3,0,0,'s']],
  j:[[0.14,0.3,0.25,0.9,0.1,-0.05,0.1,-0.1],[0.3,0.4,0.3,1.0,0.15,-0.1,0.1,-0.1],[0.4,0.75,0.3,0.6,-0.85,0.35,0.12,-0.12],[0.7,0.78,0.3,0.6,-0.88,0.36,0.12,-0.12],[1,0.1,0.1,0.4,0,0,0.08,-0.08]]};   // one jab per click (push at u .4 = host turn .5 s, user 2026-12-10: turn slower)
SKANIM.rockspikes_2='rockspikes_2';
// click 2: LEFT palm drives out (mirror: left leg steps forward and braces, body unwinds the other way, right arm swings back)
CANIM.rockspikes_3={d:1.2,st:0,nc:1,k:[[0.14,-0.6,-0.4,-0.4,-0.05,-1.2,0.35,-0.03,-0.05,'o'],[0.3,-0.65,-0.45,-0.5,-0.08,-1.3,0.4,-0.04,-0.08,'s'],[0.4,-0.35,-0.7,0.35,0.14,-1.65,-0.05,0.03,-0.15,'i'],[0.5,-0.3,-0.75,0.42,0.17,-1.7,-0.08,0.04,-0.16,'o'],[0.7,-0.32,-0.72,0.38,0.15,-1.62,-0.06,0.03,-0.15,'s'],[1,-0.45,-0.3,0,0.02,-0.45,0.3,0,0,'s']],
  j:[[0.14,0.25,0.3,0.9,-0.05,0.1,0.1,-0.1],[0.3,0.3,0.4,1.0,-0.1,0.15,0.1,-0.1],[0.4,0.3,0.75,0.3,0.35,-0.85,0.12,-0.12],[0.7,0.3,0.78,0.3,0.36,-0.88,0.12,-0.12],[1,0.1,0.1,0.4,0,0,0.08,-0.08]]};
SKANIM.rockspikes_3='rockspikes_3';
// click 3: right hand scoops up from low by the hip and flings forward-up (crouch, then rise onto the braced front leg), left arm out for balance
CANIM.rockspikes_4={d:1.2,st:0,nc:1,k:[[0.16,-0.15,-0.25,0.3,0.08,-0.8,0.6,0.02,-0.2,'o'],[0.32,-0.1,-0.3,0.35,0.1,-0.85,0.65,0.03,-0.22,'s'],[0.4,-1.9,0.1,-0.25,0.05,-0.6,0.8,-0.02,-0.04,'i'],[0.5,-2.1,0.12,-0.3,0.04,-0.55,0.85,-0.03,-0.02,'o'],[0.72,-2.0,0.1,-0.28,0.05,-0.57,0.82,-0.02,-0.03,'s'],[1,-0.45,-0.3,0,0.02,-0.45,0.3,0,0,'s']],
  j:[[0.16,0.7,0.5,0.8,-0.3,0.2,0.12,-0.12],[0.32,0.8,0.55,0.8,-0.35,0.25,0.12,-0.12],[0.4,0.45,0.25,0.6,-0.7,0.3,0.12,-0.12],[0.72,0.48,0.25,0.6,-0.72,0.3,0.12,-0.12],[1,0.1,0.1,0.4,0,0,0.08,-0.08]]};
SKANIM.rockspikes_4='rockspikes_4';
// ---------- events ----------
function earth2Efx(ev){const x=ev.x,y=ev.y,H=ev.h||0,mine=ev.id===NET.myId,me=myPos(),near=!me||Math.hypot(x-me.x,y-me.y)<1000;
  switch(ev.z){
    case 'rron':{for(let i=0;i<7;i++){const a=i*0.9+rnd(-0.2,0.2),r=rnd(16,30);eSpike(x+Math.cos(a)*r,y+Math.sin(a)*r,H,rnd(0.45,1.0),rnd(0.14,0.2),rnd(0.35,0.6),a,0.07+i*0.012,0.25,0.3);}
      eChunks(x,y,H+0.5,8,200,6,0.18);burst(x,y,ECOL.dust,14,200,0.5,3,{h:H+0.2,vh:[1,3.5],g:5,smoke:true});ring(x,y,'#d9bf8a',50,0.3,H+0.08);
      if(near)snd('break',{x,y,vol:0.5});if(mine)shake(0.2);break;}
    case 'rroff':{const a=ev.a||0,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<5;i++){const d=-rnd(10,50),j=rnd(-22,22);eSpike(x+c*d-s*j,y+s*d+c*j,H,rnd(0.5,1.1),rnd(0.14,0.22),rnd(0.4,0.6),a+Math.PI,0.06+i*0.015,0.2,0.3);}
      eChunks(x,y,H+0.4,6,160,5,0.15);burst(x,y,ECOL.dust,10,170,0.5,3,{h:H+0.2,vh:[0.5,2.5],g:4,smoke:true});ring(x,y,'#d9bf8a',36,0.25,H+0.08);if(near)snd('break',{x,y,vol:0.3});break;}
    case 'rsup':{const a=ev.a||0,c=Math.cos(a),s=Math.sin(a),F=RSP.v.fwd*20;
      later(E2S.delay,()=>{ring(x,y,'#d9bf8a',50,0.25,H+0.08);burst(x,y,ECOL.dust,10,150,0.45,3,{h:H+0.2,vh:[0.5,2.5],g:4,smoke:true});if(near)snd('break',{x,y,vol:0.4});if(mine)shake(0.12);
        const n=4;for(let L=0;L<RSP.v.n;L++){const la=a+(L-(RSP.v.n-1)/2)*RSP.v.arc,lc=Math.cos(la),ls=Math.sin(la);for(let i=1;i<=n;i++){const f=i/(n+1),d=F*f,j=rnd(-5,5),px=x+lc*d-ls*j,py=y+ls*d+lc*j,gh=groundH(px,py,H);   // cracks fan out to each spike: little spikes stab up one after another, then sink
          later(E2S.race*f,()=>{eSpike(px,py,gh,0.35+0.55*f,0.13+0.08*f,rnd(0.15,0.35),a+rnd(-0.6,0.6),0.06,0.05+(1-f)*0.12,0.25);burst(px,py,ECOL.dust,3,110,0.35,2.4,{h:gh+0.1,vh:[0.6,2.2],g:5,smoke:true});});}}});
      later(E2S.delay+E2S.race,()=>{const bx=x+c*F,by=y+s*F,gh=groundH(bx,by,H);ring(x,y,'#d9bf8a',F*1.3,0.4,H+0.08);ring(bx,by,'#fff2d0',60,0.18,gh+0.1);
        burst(bx,by,ECOL.dust,22,260,0.6,3.4,{h:gh+0.2,vh:[1.5,5],g:5,smoke:true});eChunks(bx,by,gh+0.4,7,300,8,0.2);FX.flashSprite(bx,by,gh+1,'#ffe0a0',0.16,2.4,0.1,1.6);
        if(near)snd('break',{x:bx,y:by,vol:0.8});if(mine)shake(0.35);else if(me&&Math.hypot(bx-me.x,by-me.y)<600)shake(0.2);});break;}
    case 'rsgo':{const a=ev.a||0,i=ev.n|0,B=rspBase(x,y,a,i,RSP.v.n),bx=B.x,by=B.y;   // one spike thrown
      ring(bx,by,'#d9bf8a',46,0.28,H+0.08);burst(bx,by,ECOL.dust,10,190,0.45,2.8,{h:H+0.3,vh:[1,3.5],g:5,smoke:true});eChunks(bx,by,H+0.4,3,200,7,0.16);
      if(near)snd('whoosh',{x:bx,y:by,vol:0.7});if(mine)shake(0.16);break;}
    case 'rsend':{const a=ev.a||0;for(let i=0;i<RSP.v.n;i++){const B=rspBase(x,y,a,i,RSP.v.n),bx=B.x,by=B.y;burst(bx,by,ECOL.dust,8,120,0.5,2.6,{h:H+0.3,vh:[0.5,2],g:4,smoke:true});eChunks(bx,by,H+0.4,4,120,4,0.14);}break;}
    case 'rshit':{const a=ev.a||0,body=ev.n===1,gh=groundH(x,y,H),c=Math.cos(a),s=Math.sin(a);   // v2 (user 2026-12-10: more impact): the spike shatters
      burst(x,y,ECOL.dust,22,300,0.6,3.4,{h:H,vh:[-0.5,4],g:6,smoke:true});burst(x,y,'#8f7a5c',14,340,0.45,2.4,{h:H,vh:[-1,4],g:9,hit:1});burst(x,y,'#efe0bf',10,420,0.3,1.6,{h:H,vh:[0,3],g:8,hit:1});
      eChunks(x,y,H+0.2,10,340,9,0.24);eChunks(x+c*20,y+s*20,H+0.3,5,260,7,0.3);   // big shards fly on along the throw
      FX.flashSprite(x,y,H,'#ffe0a0',0.18,2.6,0.1,1.8);ring(x,y,'#d9bf8a',70,0.3,Math.max(0.1,gh+0.08));ring(x,y,'#fff2d0',40,0.16,Math.max(0.1,gh+0.1));
      for(let i=0;i<5;i++){const q=a+Math.PI+(i-2)*0.55+rnd(-0.2,0.2),r=rnd(10,26);eSpike(x+Math.cos(q)*r,y+Math.sin(q)*r,gh,rnd(0.5,1.1),rnd(0.16,0.26),rnd(0.3,0.6),q,0.05,0.12+i*0.02,0.3);}   // rock bursts out of the ground where it lands
      if(near)snd('break',{x,y,vol:0.9});const d=me?Math.hypot(x-me.x,y-me.y):1e9;
      {const n=body?26:16;for(let i=0;i<n;i++){const an=i/n*6.283+rnd(-0.1,0.1),sp=rnd(600,1100)*(body?1.2:1);   // radial speed lines along the floor (no screen impact frame, user 2026-12-10)
        PARTS.push({x:x+Math.cos(an)*12,y:y+Math.sin(an)*12,h:Math.max(0.15,gh+0.2),vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0,1.2),life:rnd(0.12,0.2),max:0.2,col:i%3?'#f3e2bd':'#fff6e0',size:rnd(3,5),g:0,drag:5,sh:2});}}
      burst(x,y,'#c9a878',body?14:8,90,0.7,4.5,{h:gh+0.3,vh:[3,7],g:2,smoke:true});   // dust column kicks up
      FX.flashLight(x,y,H+0.5,'#ffd79a',body?6:4,body?26:18,0.3);
      if(body){if(ev.id===NET.myId||d<60)hitStop(0.07);   // Impact Standard: rock-shot body hit = hit-stop for the thrower + the one hit only (was 0.04 for everyone)
      ring(x,y,'#ffffff',body?95:0,0.14,Math.max(0.1,H));burst(x,y,'#ffe9b8',10,500,0.22,1.4,{h:H,vh:[1,4],g:4,hit:1});if(d<700)screenKick(ev.id===NET.myId||d<60?0.8:0.2);}
      if(d<500)shake(body?0.32:0.22);else if(d<900)shake(0.12);if(body&&ev.id===NET.myId)camDip(0.35,0.25);break;}
    default:return false;}
  return true;}
// ---------- per-player view ----------
function earth2View(o,p,dt,now){rrPose(o,p,p.gl&&p.gl[0]===3?p.gl:null,dt,now);rspView(o,p,dt,now);ebHandView(o,p,dt);ebBuffView(o,p);}
// ----- Rock Ride -----
const RRV={yaw:0.5,gap:11};
function rrBoard(S){if(S.board)return S.board;if(!ETEX.surfM){ETEX.surfM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.9,metalness:0});ETEX.surfM.userData.keep=true;}
  const outer=new THREE.Group(),m=new THREE.Mesh(eSurfRockGeo(),ETEX.surfM);m.castShadow=m.receiveShadow=true;m.scale.setScalar(0.72);outer.add(m);outer.rotation.order='YXZ';scene.add(outer);return S.board=outer;}
function rrPose(o,p,A,dt,now){let S=o.rrS;if(!S)S=o.rrS={on:0,age:0,out:9,px:p.x,py:p.y,acc:0,pa:p.a,tv:0,sw:0,board:null};
  const on=!!A&&p.al;if(on&&!S.on){S.on=1;S.age=0;S.px=p.x;S.py=p.y;S.acc=0;S.pa=p.a;S.tv=0;}else if(!on&&S.on){S.on=0;S.out=0;}
  if(on)S.age+=dt;else S.out+=dt;
  const t=now/1000,z0=Math.max(0,(o.zs||0)-GY(p.x,p.y)),show=on||S.out<0.4;o.rrB=on||S.out<0.6;
  if(S.board){S.board.visible=show;if(!show){scene.remove(S.board);S.board=null;}}
  if(!o.rrB){if(o.rrDirty){o.rrDirty=0;}return;}
  o.rrDirty=1;
  // turn rate -> lean into the turn
  const dA=angDiff(p.a,S.pa)/Math.max(dt,1e-3);S.pa=p.a;S.tv+=(clamp(dA,-6,6)-S.tv)*Math.min(1,dt*6);
  // weights: kIn eases the pose in (anticipation first), mount = spring from the crouch into the stance (overshoots), dismount = rise with overshoot
  const m=on?S.age:9,o2=on?0:S.out;
  const kIn=on?_sm(m/0.08):1-_sm((o2-0.3)/0.3),aW=on?clamp(1-(m-0.09)/0.08,0,1)*_sm(m/0.08):0,rW=on?_ob((m-0.09)/0.32):1;   // aW: anticipation weight • rW: stance blend (>1 = overshoot)
  const dis=on?0:_sm(o2/0.22),dOv=on?0:Math.sin(Math.PI*clamp((o2-0.12)/0.4,0,1));   // dismount: dis = leaving the stance, dOv = stretch up bump
  // stance targets: A anticipation • R ride • D dismount
  const sw=Math.sin(t*2.4),sw2=Math.sin(t*2.4+0.9),bob=Math.sin(t*9)*0.02;
  const pr=(a,b,c)=>on?lerp(a,b,rW):lerp(b,c,dis);
  // ride stance = Frost slide stance (js/34 SLIDE_POSE: body side-on, feet spread along the ride) + forward lean SLIDE_LEAN (user 2026-12-08)
  const SP=SLIDE_POSE,lean=pr(0.2,SLIDE_LEAN+S.tv*0.02,0.12-0.1*dOv),crouch=pr(0.3,0.18+bob,0.04-0.06*dOv),yaw=0,twist=pr(0.3,SP[0],0.05),tilt=pr(0,clamp(-S.tv*0.07,-0.3,0.3)+0.04*sw,0);
  const Rx=pr(0.55,-0.2+0.12*sw2,-0.3+0.2*dOv),Rz=pr(-0.4,-1.0-0.15*sw,-0.3),Lx=pr(0.55,-0.2+0.12*sw,-0.3+0.2*dOv),Lz=pr(0.4,1.15+0.18*sw2,0.3);
  const lR=pr(0.15,SP[1],0),lL=pr(-0.1,SP[3],0),zR=pr(-0.12,SP[2],-0.1),zL=pr(0.12,SP[4],0.1),kR=pr(1.0,0.35,0.15),kL=pr(0.8,0.35,0.1);
  const k=kIn;
  o.g.position.y+=0.04*k*(on?1:1-dis);o.g.rotation.y+=yaw*k;
  const R=o.armR.rotation,L=o.armL.rotation;
  R.x=lerp(R.x,Rx,k);R.z=lerp(R.z,Rz,k);L.x=lerp(L.x,Lx,k);L.z=lerp(L.z,Lz,k);
  o.b.rotation.x=lerp(o.b.rotation.x,lean,k);o.b.rotation.y=lerp(o.b.rotation.y,twist,k);o.b.rotation.z=lerp(o.b.rotation.z,tilt,k);o.b.position.y-=crouch*k;
  if(o.legs){o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,lR,k);o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,lL,k);o.legs[0].rotation.z=lerp(o.legs[0].rotation.z,zR,k);o.legs[1].rotation.z=lerp(o.legs[1].rotation.z,zL,k);}
  if(typeof dpKnees==='function')dpKnees(o,kR*k,kL*k);
  o.slHead=-twist*0.85*k;frostSlideHead(o);
  // rock hump under the feet: pops out of the floor, rolls with the turn, sinks away after the dismount
  if(show){const B=rrBoard(S),a=p.a,rise=on?_sm(S.age/0.2):1-_sm(S.out/0.4);B.visible=true;
    B.position.copy(eW(p.x,p.y,z0+0.02-0.7*(1-rise)));B.rotation.y=Math.atan2(Math.cos(a),Math.sin(a));B.rotation.z=clamp(-S.tv*0.05,-0.2,0.2)+Math.sin(t*9)*0.015;B.rotation.x=0;}
  if(!on)return;
  // spikes erupting under and behind the rider (the Stone Mark spike look), dust + chunks off the tail
  const dx=p.x-S.px,dy=p.y-S.py;S.px=p.x;S.py=p.y;const mv=Math.hypot(dx,dy);if(mv<120)S.acc+=mv;
  const a=p.a,c=Math.cos(a),s=Math.sin(a);let n=0;
  while(S.acc>=RRV.gap&&n++<4){S.acc-=RRV.gap;
    const d1=-rnd(0,12),j1=rnd(-9,9);eSpike(p.x+c*d1-s*j1,p.y+s*d1+c*j1,z0,rnd(0.6,1.0),rnd(0.16,0.22),rnd(0.35,0.55),a+Math.PI,0.05,0.3,0.25);   // under the feet (the wave crest)
    const d2=-rnd(14,50),j2=rnd(-14,14);eSpike(p.x+c*d2-s*j2,p.y+s*d2+c*j2,z0,rnd(1.1,1.9),rnd(0.22,0.32),rnd(0.4,0.65),a+Math.PI,0.05,0.38,0.3);   // behind: tall, leaning back
    for(const sd of [-1,1]){const dd=rnd(-30,10),lw=rnd(24,34);eSpike(p.x-s*sd*lw+c*dd,p.y+c*sd*lw+s*dd,z0,rnd(0.7,1.3),rnd(0.14,0.22),rnd(0.55,0.85),a+sd*1.57,0.06,0.32,0.25);}   // flanks: visible from behind, leaning outward
    if(Math.random()<0.7)burst(p.x+c*-20,p.y+s*-20,ECOL.dust,2,90,0.4,2.2,{h:z0+0.1,vh:[0.5,2],g:4});
    if(Math.random()<0.45)eChunks(p.x+c*-24,p.y+s*-24,z0+0.2,1,120,4,0.09);}
  if(Math.random()<0.5)PARTS.push({x:p.x-c*26+rnd(-8,8),y:p.y-s*26+rnd(-8,8),h:z0+rnd(0,0.2),vx:-c*rnd(80,200)+rnd(-50,50),vy:-s*rnd(80,200)+rnd(-50,50),vh:rnd(0.8,2.6),life:0.4,max:0.4,col:Math.random()<0.5?'#c9a878':'#8f7a5c',size:rnd(1.2,2.2),g:7});
  if(Math.random()<0.25)SHAPES_Q.push({k:'decal',x:p.x,y:p.y,col:'#000000',s1:0.7,life:1.2,op:0.35});}
// gauge arc at the crosshair (same look as Fire Dash, earth colours)
function drawRrHud(x,y,A){return;   // no gauge any more (Rock Ride = 3 s + cooldown, user 2026-12-08)
const k=clamp((A[2]||0)/10/RIDE.v.g,0,1),on=A[0]===3;
  cx.save();cx.globalAlpha=on?1:0.75;hudArc(x,y,k,k<RIDE.v.min/RIDE.v.g?'#ff5a4a':on?'#e0b070':'#e8d4b0');cx.restore();}
// ----- Rock Spikes (standing spikes before the launch) -----
// spike look v2 (user 2026-12-10 'not pretty'): faceted 7-sided rock with a slight bend + chipped edges, painted in bands
//  (dark earth at the foot -> warm stone -> pale sand tip) so it reads light and earthy, not a black cone
const RSPK={geo:[],mat:null,c:[new THREE.Color('#6e5940'),new THREE.Color('#a8875f'),new THREE.Color('#cfb487'),new THREE.Color('#efe0bf')]};
// tip types (user 2026-12-10: not all sharp the same): i%3 0 = blunt slanted cut, 1 = point leaning to one side, 2 = chunky flat-ish top
const RSPK_TIP=[{rt:0.3,slope:0.45,lean:0},{rt:0.07,slope:0,lean:0.32},{rt:0.42,slope:-0.3,lean:0.1}];
function rspGeo(i){if(RSPK.geo[i])return RSPK.geo[i];const T=RSPK_TIP[i%3],g=new THREE.CylinderGeometry(T.rt,1,1,7,7,false).toNonIndexed(),P=g.attributes.position,R=eRng(301+i*17),bend=(R()-0.5)*0.16,off=new Map(),col=[];
  for(let k=0;k<P.count;k++){let x=P.getX(k),y=P.getY(k),z=P.getZ(k);const key=Math.round(x*1e3)+','+Math.round(y*1e3)+','+Math.round(z*1e3);let o=off.get(key);
    if(!o){const j=0.2*(0.7-y*0.6);o=[1+(R()-0.5)*j*2.2,(R()-0.5)*0.05,1+(R()-0.5)*j*2.2];off.set(key,o);}
    const h=y+0.5;x*=o[0];z*=o[2];x+=bend*h*h+T.lean*h*h*h;let yy=y+o[1];if(y>0.49)yy+=T.slope*x;P.setXYZ(k,x,yy,z);}   // top ring cut on a slant
  g.translate(0,0.5,0);g.computeVertexNormals();
  for(let k=0;k<P.count;k+=3){const h=(P.getY(k)+P.getY(k+1)+P.getY(k+2))/3,band=Math.sin(h*19+i)*0.06,v=clamp(h+band+(R()-0.5)*0.08,0,1),s=v*3,q=Math.min(2,Math.floor(s)),C=RSPK.c[q].clone().lerp(RSPK.c[q+1],s-q);
    for(let m=0;m<3;m++)col.push(C.r,C.g,C.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.userData.keep=true;return RSPK.geo[i]=g;}
function rspMat(){if(!RSPK.mat){RSPK.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.88,metalness:0,flatShading:true,emissive:'#3a2a16',emissiveIntensity:0.35});RSPK.mat.userData.keep=true;}return RSPK.mat;}
// v2 (user 2026-12-10): 3 m spikes fixed where they rose (snapshot base), a wall: each is a jagged main spike + 2 smaller ones leaning out
//  from its foot + rubble ring; bursts up fast with overshoot; a spike shot down (mask bit off) crumbles and is not thrown
function rspMesh(i){const g=new THREE.Group(),m=new THREE.Mesh(rspGeo(i),rspMat());m.castShadow=true;g.add(m);
  const side=[];for(let k=0;k<2;k++){const q=new THREE.Mesh(rspGeo((i+2+k*3)%6),rspMat());q.castShadow=true;scene.add(q);side.push(q);}
  scene.add(g);return {g,m,side,i,gone:0};}
function rspShard(V,i){const m=new THREE.Mesh(eSpikeGeo((i+3)%6),eSpikeMat());m.castShadow=true;scene.add(m);V.shards.push(m);return m;}
function rspClear(o){const V=o.rsV;if(!V)return;for(const S of V.sp){scene.remove(S.g);for(const q of S.side)scene.remove(q);}for(const m of V.shards)scene.remove(m);o.rsV=null;}
function rspView(o,p,dt,now){const R=p.rk&&p.al?p.rk:null;let V=o.rsV;if(!R){if(V)rspClear(o);return;}
  const t=now/1000;
  if(!V){const N=RSP.v.n;V=o.rsV={sp:Array.from({length:N},(_,i)=>rspMesh(i)),shards:[],t0:t,shot:Array(N).fill(0)};
    for(let i=0;i<N;i++)for(let k=0;k<3;k++)rspShard(V,i*3+k);}
  const a=(R[7]??Math.round(p.a*100))/100,ox=R[5]??p.x,oy=R[6]??p.y,oz=(R[9]??0)/10,mask=R[8]??31,PQ=R[11]||[],AIM=eW(R[2],R[3],R[4]/10),ant=0.3,N=RSP.v.n,mid=(N-1)/2;
  for(let i=0;i<N;i++){const S=V.sp[i],B=rspBase(ox,oy,a,i,N),bx=B.x,by=B.y,ra=B.q,gh=groundH(bx,by,oz);
    // 1 click = 1 spike: each spike has its own throw clock (PQ: -1 standing, t*100 since its click, -2 thrown)
    const q=PQ[i]??-1,thrown=q===-2,act=q>=0||thrown;if(q>=0){if(!S.pr){S.pr=1;S.t1=q/100;}else S.t1+=dt;}
    const u1=act?clamp((S.t1||0)/E2S.turn,0,1):0;
    // throw timing: 0..0.3 anticipation (dip + pull back from the target), 0.3..1 snap round (eased, small overshoot), lift all the way
    const f=clamp((u1-ant)/(1-ant),0,1),w=!act?0:u1<ant?-0.22*_sm(u1/ant):-0.22+1.22*_sm(f)+0.12*Math.sin(Math.PI*f)*f,lift=!act?0:0.9*_sm(clamp(u1/0.85,0,1)),sq=act&&u1<ant?1-0.08*Math.sin(Math.PI*u1/ant):1;
    const up=mask>>i&1;
    if(!up&&!thrown&&!S.gone){S.gone=1;eChunks(bx,by,gh+1.2,10,260,8,0.22);burst(bx,by,ECOL.dust,14,200,0.55,3,{h:gh+1,vh:[0,3],g:6,smoke:true});}   // shot down: crumbles
    const age=t-V.t0-E2S.delay-E2S.race-Math.abs(i-mid)*0.04,u=clamp(age/E2S.pop,0,1),sy=u<=0?0.0001:_ob(u)*sq,L=E2S.len*RSP_HK[i]*sy,rd=E2S.rad*(0.75+0.25*Math.min(1,u*1.5));
    if(age>0&&!V.shot[i]){V.shot[i]=1;eChunks(bx,by,gh+0.3,3,200,6,0.16);burst(bx,by,ECOL.dust,10,190,0.5,3,{h:gh+0.15,vh:[1.5,4],g:5,smoke:true});}
    if(act&&u1>=ant&&!S.dust){S.dust=1;burst(bx,by,ECOL.dust,8,140,0.45,2.6,{h:gh+0.2,vh:[0.5,2.5],g:3,smoke:true});eChunks(bx,by,gh+0.3,3,150,5,0.14);}
    const vis=age>0&&!S.gone&&!thrown;S.g.visible=vis;S.m.scale.set(rd,Math.max(0.001,L),rd);S.m.position.y=-L/2;
    E2.a.copy(eW(bx,by,gh+lift+L/2));   // pivot = centre of the spike
    S.g.position.copy(E2.a);
    const sway=!act?Math.sin(t*2.2+i*2)*0.012:0;
    if(act){E2.b.copy(AIM).sub(E2.a).normalize();const ang=Math.acos(clamp(E2.b.y,-1,1));E2.c.crossVectors(E2.up,E2.b);
      if(E2.c.lengthSq()<1e-6)E2.c.set(1,0,0);E2.c.normalize();S.g.quaternion.setFromAxisAngle(E2.c,ang*w);}
    else S.g.rotation.set(sway+0.06*Math.cos(ra),i*1.7,sway*0.7-0.06*Math.sin(ra)*0);   // leans out from the caster a touch
    // 2 smaller spikes leaning out of the foot (stay in the ground when the big one lifts off)
    for(let k=0;k<2;k++){const m=S.side[k],sa=ra+(k?1:-1)*(1.2+0.3*i)+Math.PI*(k?0.15:-0.15),sr=0.5,ua=clamp((age-0.05)/E2S.pop,0,1),dn=act?1-_sm(u1/0.6):1,hh=(k?1.4:1.8)*_ob(ua)*dn;
      m.visible=age>0&&!S.gone&&hh>0.01;m.scale.set(0.42,Math.max(0.001,hh),0.42);m.position.copy(eW(bx+Math.cos(sa)*sr*20,by+Math.sin(sa)*sr*20,gh-0.1));m.rotation.set(Math.cos(sa+1.57)*0.4,k*2,Math.sin(sa+1.57)*0.4);}
    // rubble ring around the foot (crumbles when the spike lifts off)
    for(let k=0;k<3;k++){const m=V.shards[i*3+k],sa=ra+k*2.1+i,sr=0.6+0.1*k,dn=act?1-_sm(u1/0.5):1,ua=clamp((age-0.03)/0.12,0,1),hh=(0.35+0.1*k)*_ob(ua)*dn;
      m.visible=age>0&&!S.gone&&hh>0.01;m.scale.set(0.2,Math.max(0.001,hh),0.2);m.position.copy(eW(bx+Math.cos(sa)*sr*20,by+Math.sin(sa)*sr*20,gh-0.04));m.rotation.set(Math.cos(sa)*0.6,0,Math.sin(sa)*0.6);}}}
// flying spike (type erspike): same rock spike as the standing one, tip toward +Z (the projectile group looks along its velocity)
function rspProjMesh(o){const m=new THREE.Mesh(rspGeo(2),rspMat());m.rotation.x=Math.PI/2;m.scale.set(E2S.rad,E2S.len,E2S.rad);m.position.z=-E2S.len/2;m.castShadow=true;
  const g=new THREE.Group();g.add(m);o.g.add(g);o.fileModel=g;o.halo.material=glowMat(ECOL.dust,0.4);}

// =====================================================================
//  Earth kit v3 views (user 2026-12-10): Stone Barrage buff • Boulder Shove (host js/09-earth2 EBS)
// =====================================================================
// boulder = 3 ring rocks fused into one lumpy rock (same look as the ring rocks), fs 0 = apart .. 1 = fused
const EBV={geo:null,mat:null,off:[[0.16,0.05,0.02,0.36],[-0.13,0.1,-0.06,0.31],[0.0,-0.15,0.07,0.33]],hand:0.28,fwd:0.5,sc:2.0,st:new Map()};
function ebMats(){if(!EBV.geo){EBV.geo=new THREE.IcosahedronGeometry(1,0);EBV.mat=new THREE.MeshStandardMaterial({color:'#b89a72',roughness:0.95,flatShading:true,emissive:'#3a2a16',emissiveIntensity:0.3});EBV.mat.userData.keep=true;}}
function ebBoulder(){ebMats();const g=new THREE.Group();g.userData.parts=EBV.off.map(([x,y,z,r],i)=>{const m=new THREE.Mesh(EBV.geo,EBV.mat);m.castShadow=true;m.scale.setScalar(r);m.rotation.set(i*1.3,i*0.7,i*2.1);g.add(m);return m;});return g;}
function ebFuse(g,fs){EBV.off.forEach(([x,y,z],i)=>{const k=1+2.6*(1-fs);g.userData.parts[i].position.set(x*k,y*k,z*k);});}
// flying boulder (type eboulder): fused, spins forward
function ebProjMesh(o){const b=ebBoulder();ebFuse(b,1);b.scale.setScalar(EBV.sc);const g=new THREE.Group();g.add(b);o.g.add(g);o.fileModel=g;o.ebB=b;o.halo.material=glowMat(ECOL.dust,0.35);}
function ebProjTick(o){o.halo.visible=o.core.visible=o.inner.visible=o.tail.visible=false;   // default glow parts read as a white block at this size
  if(o.ebB)o.ebB.rotation.x=performance.now()*0.014;}
// buff cast: arms cross at the chest while crouching, then flare out and down (power up) — rocks refill at once
CANIM.ebuff={d:0.75,st:0,nc:1,k:[[0.25,-1.2,0.7,0.05,0.06,-1.2,-0.7,0,-0.12,'s'],[0.5,-0.35,-0.85,0,-0.08,-0.35,0.85,0,-0.03,'o'],[0.75,-0.38,-0.8,0,-0.06,-0.38,0.8,0,-0.03,'s'],[1,-0.45,-0.3,0,0.02,-0.45,0.3,0,0,'s']],
  j:[[0.25,0.55,0.55,0.6,-0.35,-0.35,0.16,-0.16],[0.5,0.2,0.2,0.4,0,0,0.2,-0.2],[0.75,0.2,0.2,0.4,0,0,0.2,-0.2],[1,0.1,0.1,0.4,0,0,0.08,-0.08]]};
SKANIM.stonebarrage='ebuff';
// Boulder Shove (d = host EBS.v.end 1.05 s): gather (0-.4) right palm out front, left hand reaches back to call the ring rocks ->
// rocks fuse in the right hand, arm draws it in -> cock back to the shoulder, shoulders turned away, crouch (.5) -> at host rel .62 s
// (u .59) the right palm drives it straight out, front leg steps and braces, body unwinds, left arm swings back -> overshoot -> hold -> settle
CANIM.bouldershove={d:1.05,st:0,nc:1,tm:[0.5,0.575],tmA:0.035,k:[[0.1,-1.6,-0.35,0.25,-0.05,-0.6,0.42,0.03,-0.08,'s'],[0.36,-1.9,-0.2,0.35,-0.06,-0.65,0.45,0.03,-0.12,'s'],   // v2 (user 2026-12-10 'better'): palm high, rock forms in front; left arm stays low, small swing only (user)
  [0.48,-0.6,-1.2,1.3,-0.2,-0.42,0.4,0.1,-0.26,'o'],[0.565,-0.5,-1.28,1.42,-0.24,-0.4,0.4,0.12,-0.3,'s'],   // v3 hard swing (user 2026-12-10 'too soft'): big coil, arm out back, shoulders turned far away, lean back, deep crouch, tense hold
  [0.59,-1.72,0.08,-0.62,0.22,-0.4,0.56,-0.08,-0.18,'i'],[0.625,-1.9,0.28,-0.98,0.3,-0.36,0.6,-0.11,-0.22,'o'],[0.72,-1.86,0.24,-0.92,0.28,-0.38,0.58,-0.1,-0.2,'s'],   // drive in ~25 ms (accelerating), overshoot past the line, hold
  [0.84,-1.45,0.02,-0.45,0.12,-0.42,0.45,-0.04,-0.12,'s'],[1,-0.45,-0.3,0,0.02,-0.45,0.3,0,0,'s']],   // recoil, settle
  j:[[0.1,0.25,0.25,0.5,0,0,0.12,-0.12],[0.36,0.35,0.3,0.6,0.05,-0.05,0.14,-0.14],[0.48,0.75,0.55,1.1,0.3,-0.25,0.18,-0.18],[0.565,0.88,0.62,1.1,0.36,-0.3,0.18,-0.18],
     [0.6,0.95,0.2,0.4,-1.12,0.55,0.16,-0.16],[0.74,0.95,0.22,0.45,-1.1,0.55,0.16,-0.16],[0.86,0.6,0.2,0.45,-0.6,0.3,0.14,-0.14],[1,0.1,0.1,0.4,0,0,0.08,-0.08]]};
SKANIM.bouldershove='bouldershove';
// boulder in the hand: appears as the 3 rocks arrive (gather .3 s), fuses, rumbles, leaves on ebthrow
const _ebv=new THREE.Vector3();
function ebHandView(o,p,dt){const S=EBV.st.get(p.id);if(!S)return;S.t+=Math.min(dt,0.05);   // cap: a long frame (hitch / headless) must not skip the whole hold
  if(!S.g){S.g=ebBoulder();S.g.visible=false;scene.add(S.g);}
  const hb=o.fileModel&&stBone(o,'hand_R'),done=S.thrown||S.t>EBS.v.end||!p.al;
  if(done||!hb){scene.remove(S.g);EBV.st.delete(p.id);return;}
  hb.getWorldPosition(_ebv);const u=clamp((S.t-0.22)/(EBS.v.gather-0.22),0,1),fs=u*u*(3-2*u),j=S.t<EBS.v.rel&&u>=1?0.012:0;
  S.g.visible=S.t>0.2;ebFuse(S.g,fs);S.g.scale.setScalar(EBV.sc*(0.55+0.45*fs));const ry=o.g.rotation.y,fo=EBV.fwd*EBV.sc*(0.55+0.45*fs);S.g.position.set(_ebv.x+Math.sin(ry)*fo+rnd(-j,j),_ebv.y+EBV.hand*0.2+rnd(-j,j),_ebv.z+Math.cos(ry)*fo+rnd(-j,j));   // floats out in front of the palm (user 2026-12-10: not on the body)
  S.g.rotation.set(S.t*(6-5*fs),S.t*(4-3*fs),0);
  if(S.t>0.2&&Math.random()<0.5){const P=simOf(_ebv);burst(P.x,P.y,Math.random()<0.4?'#ffd27a':ECOL.dust,1,40,0.3,1.4,{h:P.h-GY(P.x,P.y),vh:[-0.3,0.6],g:0});}
  if(!S.fx&&fs>=1){S.fx=1;const P=simOf(_ebv),h=P.h-GY(P.x,P.y);burst(P.x,P.y,'#ffe2a0',8,120,0.25,1.6,{h,vh:[-1,1.5],g:0});burst(P.x,P.y,ECOL.dust,6,90,0.4,2.2,{h,vh:[-0.5,1],g:1,smoke:true});}}
// Stone Barrage buff: ring spins harder + gold sparks off the ring while it lasts (ring speed in js/47-earth-view earthRockRing)
function ebBuffView(o,p){if(!p.eb||!o.eRing||Math.random()>0.35)return;o.eRing.g.getWorldPosition(_ebv);const P=simOf(_ebv),a=rnd(0,6.283);
  burst(P.x+Math.cos(a)*14,P.y+Math.sin(a)*14,Math.random()<0.5?'#ffd27a':'#e8c98a',1,50,0.3,1.3,{h:P.h-GY(P.x,P.y)+rnd(-0.6,0.6),vh:[-0.3,0.8],g:0});}
function ebEfx(ev){const x=ev.x,y=ev.y,H=ev.h||0,mine=ev.id===NET.myId,me=myPos(),d=me?Math.hypot(x-me.x,y-me.y):0,near=d<1000;
  switch(ev.z){
    case 'ebufon':ring(x,y,'#b8925e',38,0.3,H+0.1);burst(x,y,ECOL.dust,8,150,0.45,2,{h:H+0.2,vh:[1,3],g:4});eChunks(x,y,H+0.3,8,160,7,0.14);   // no big bright rings (white-out)
      for(let i=0;i<8;i++){const a=i/8*6.283;burst(x+Math.cos(a)*16,y+Math.sin(a)*16,'#ffd27a',1,60,0.35,1.1,{h:H+1.5,vh:[0.5,1.5],g:0});}
      dfCracks(x,y,0.06,45,'#a98a62',0.5);if(near)snd('buff',{x,y,vol:0.6});if(mine)shake(0.15);break;
    case 'ebgather':eRockToHand(ev,'hand_R',ev.n||3,0.3);EBV.st.set(ev.id,{t:0});if(near)snd('whoosh',{x,y,vol:0.45});break;
    case 'ebthrow':{const S=EBV.st.get(ev.id);if(S)S.thrown=1;const a=ev.a||0,c=Math.cos(a),s=Math.sin(a),gh=groundH(x,y,H);   // launch impact (user 2026-12-10: more impact)
      for(let i=0;i<5;i++){const k=i/4,sp=rnd(-0.5,0.5);burst(x+c*(10+k*40)-s*sp*20,y+s*(10+k*40)+c*sp*20,ECOL.dust,4,180+k*120,0.4+k*0.2,1.6+k*1.4,{h:lerp(H,gh+0.4,k),vh:[0.2,1.6],g:2,smoke:k>0.4});}   // forward dust cone
      burst(x,y,ECOL.dust,14,260,0.5,2.6,{h:gh+0.15,vh:[0.3,1.5],g:3,smoke:true});ring(x-c*8,y-s*8,'#7d6347',38,0.26,gh+0.12);dfCracks(x-c*10,y-s*10,gh+0.05,40,'#8f7452',0.6);   // feet: ground ring + cracks
      eChunks(x+c*14,y+s*14,H,8,320,6,0.18);burst(x+c*12,y+s*12,'#ffe2a0',6,300,0.16,1,{h:H,vh:[-0.4,0.6],g:0});FX.flashLight(x+c*14,y+s*14,H,'#ffc98a',1.6,6,0.14);
      if(near){snd('whoosh',{x,y,vol:0.8});snd('boom',{x,y,vol:0.45});snd('break',{x,y,vol:0.4});}if(mine){shake(0.36);screenKick(0.9);hitStop(0.05);}else if(d<500)shake(0.12);break;}
    case 'ebhit':{const body=!!ev.n;burst(x,y,ECOL.dust,32,320,0.7,4,{h:H,vh:[0.5,3.5],g:5,smoke:true});eChunks(x,y,H,18,320,8,0.26);ring(x,y,'#d9bf8a',80,0.32,Math.max(0.1,H-0.8));{const gh=groundH(x,y,H);if(H-gh<2.5)dfCracks(x,y,gh+0.05,55,'#8f7452',0.7);}
      if(body){ring(x,y,'#ffffff',80,0.14,Math.max(0.1,H));burst(x,y,'#ffe9b8',10,420,0.22,1.4,{h:H,vh:[1,3],g:3,hit:1});if(mine||impactMe(ev.id,x,y,60))hitStop(mine?0.06:0.05);}   // Impact Standard: shover + the one hit only (was every client, any distance)
      if(near)snd('boom',{x,y,vol:body?0.7:0.5});if(d<500)shake(body?0.28:0.18);break;}
    default:return false;}
  return true;}
