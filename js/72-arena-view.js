// =====================================================================
//  Arena map systems — view (host rules: js/09-arena-sys.js)
//   Booster = glowing disc + chevrons rising up (it shoots you straight up) • Health cube = spinning red cube with a white cross
//   (gone while it respawns, only its base ring stays) • events 'ars' (js/26-fx-events) = bursts + sounds.
//   Timed gate = iron portcullis: rises at open, red lamps blink ~1.2 s before it drops, slams down (dust + sound) when it closes.
//   Bookcase gate (lk 'shelf') sinks into the floor instead • Avalanche gust (dm) = rumble + snow puffs on the uphill edge for `wn` s, then a white wall of snow.
//   Hazard zones: spikes pop out of floor plates (red glow 0.8 s before), fire vents (grate + flame jets), hot spring (teal pool + steam, always on).
//   Gust zone = blown snow flakes + streaks along the wind (calm = slow drifting flakes), whoosh when a gust starts.
// =====================================================================
const ARSV={hc:'',map:'',g:null,pads:[],cubes:[],gates:[],winds:[],t:0,at:0,atR:0};
function arsReady(i){if(NET.isHost){const c=G.hpc&&G.hpc[i];return !c||c.t<=0;}return ARSV.hc[i]!=='0';}
function arsBuild(id){
  if(ARSV.g){ARSV.g.parent&&ARSV.g.parent.remove(ARSV.g);ARSV.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  ARSV.g=null;ARSV.pads=[];ARSV.cubes=[];ARSV.gates=[];ARSV.winds=[];ARSV.hz=[];ARSV.map=id;
  const m=MAPS[id];if(!m||!(m.jpad||m.hpc||m.gate||m.wind||m.hz))return;
  const g=new THREE.Group();g.name='arena-sys';scene.add(g);ARSV.g=g;
  const padM=new THREE.MeshStandardMaterial({color:'#1d6f86',emissive:'#38e0ff',emissiveIntensity:0.9,roughness:0.4});
  const chevM=new THREE.MeshBasicMaterial({color:hdr('#bff6ff',1.6),transparent:true,opacity:0.9});
  const rimM=new THREE.MeshStandardMaterial({color:'#2b3440',roughness:0.6,metalness:0.3});
  for(const q of m.jpad||[]){
    const o=new THREE.Group();o.position.set(tx(q.x),q.h+GY(q.x,q.y),tz(q.y));o.rotation.y=-q.a;
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.7,0.22,32),rimM);rim.position.y=0.11;o.add(rim);
    const disc=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,0.26,32),padM);disc.position.y=0.13;o.add(disc);
    const ch=[];for(let i=0;i<3;i++){const c=new THREE.Group();for(const s of [-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.04,0.14),chevM);b.position.set(0,0,s*0.2);b.rotation.y=s*0.75;c.add(b);}c.rotation.z=Math.PI/2;c.position.set(0,0.45+i*0.42,0);o.add(c);ch.push(c);}
    g.add(o);ARSV.pads.push({o,ch,disc,k:0});
  }
  for(const c of m.hpc||[]){
    const s=c.b?1.25:0.85,o=new THREE.Group();o.position.set(tx(c.x),(c.h||0)+GY(c.x,c.y),tz(c.y));
    const base=new THREE.Mesh(new THREE.CylinderGeometry(s*0.9,s*1.0,0.12,24),rimM);base.position.y=0.06;o.add(base);
    const glow=new THREE.Mesh(new THREE.RingGeometry(s*0.7,s*0.95,32),new THREE.MeshBasicMaterial({color:hdr('#ff5a7a',1.4),transparent:true,opacity:0.7,side:THREE.DoubleSide}));glow.rotation.x=-Math.PI/2;glow.position.y=0.13;o.add(glow);
    const cube=new THREE.Group();cube.position.y=s*0.9+0.4;
    cube.add(new THREE.Mesh(new THREE.BoxGeometry(s,s,s),new THREE.MeshStandardMaterial({color:'#d8233f',emissive:'#ff2a4a',emissiveIntensity:c.b?0.9:0.6,roughness:0.35})));
    const wm=new THREE.MeshBasicMaterial({color:hdr('#ffffff',1.3)});
    for(const ax of [0,1,2]){const a=new THREE.Mesh(new THREE.BoxGeometry(s*0.62,s*0.2,s*1.02),wm),b=new THREE.Mesh(new THREE.BoxGeometry(s*0.2,s*0.62,s*1.02),wm);const w=new THREE.Group();w.add(a,b);if(ax===1)w.rotation.y=Math.PI/2;if(ax===2)w.rotation.x=Math.PI/2;cube.add(w);}
    o.add(cube);g.add(o);ARSV.cubes.push({o,cube,glow,s,ph:(c.x*0.37+c.y*0.11)%6});
  }
  if(m.gate){const iron=new THREE.MeshStandardMaterial({color:'#3a3d44',roughness:0.5,metalness:0.75}),lampOff=new THREE.MeshStandardMaterial({color:'#3a1a1a',roughness:0.6});
    m.gate.forEach((q,i)=>{const L=2*Math.hypot(q.hx,q.hy)*S3,H=q.H,o=new THREE.Group(),lift=new THREE.Group();
      o.position.set(tx(q.x),(q.h||0)+GY(q.x,q.y),tz(q.y));o.rotation.y=Math.atan2(-q.hy,q.hx);o.add(lift);
      if(q.lk==='shelf'){const wd=new THREE.MeshStandardMaterial({color:'#4a2e1a',roughness:0.8});const b=new THREE.Mesh(new THREE.BoxGeometry(L,H,0.7),wd);b.position.y=H/2;lift.add(b);
        const BC=['#7a2a24','#2a4a6a','#5a6a2a','#8a6a2a','#5a3a6a'];for(let r=0;r<4;r++)for(const sd of [-1,1]){const bk=new THREE.Mesh(new THREE.BoxGeometry(L-0.3,0.55,0.08),new THREE.MeshStandardMaterial({color:BC[(r+(sd>0?2:0))%5],roughness:0.9}));bk.position.set(0,0.55+r*(H-0.8)/4,sd*0.36);lift.add(bk);}
        g.add(o);ARSV.gates.push({q,o,lift,lamps:[],H,u0:-1,warn:0,shelf:1});return;}
      const nb=Math.max(3,Math.round(L/0.42));for(let k=0;k<=nb;k++){const x=-L/2+L*k/nb,b=new THREE.Mesh(new THREE.BoxGeometry(0.09,H,0.09),iron);b.position.set(x,H/2,0);lift.add(b);
        const sp=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.3,6),iron);sp.rotation.x=Math.PI;sp.position.set(x,-0.1,0);lift.add(sp);}
      for(let y=0.5;y<H;y+=0.85){const b=new THREE.Mesh(new THREE.BoxGeometry(L,0.1,0.12),iron);b.position.set(0,y,0);lift.add(b);}
      const lamps=[];for(const sx of [-1,1])for(const sz of [-1,1]){const lm=new THREE.Mesh(new THREE.SphereGeometry(0.2,10,8),new THREE.MeshBasicMaterial({color:'#3a1a1a'}));lm.position.set(sx*(L/2+0.45),H-0.7,sz*0.72);o.add(lm);lamps.push(lm);}   // both wall faces, beside the door
      g.add(o);ARSV.gates.push({q,o,lift,lamps,H,u0:-1,warn:0});});}
  if(m.hz)arsHzBuild(g,m);
  if(m.wind)for(const q of m.wind){
    const w=(q.x1-q.x0)*S3,d=(q.y1-q.y0)*S3,N=Math.max(40,Math.min(260,Math.round(w*d*0.35))),pos=new Float32Array(N*3),seg=new Float32Array(N*6),P=[];
    for(let i=0;i<N;i++)P.push({x:Math.random(),y:Math.random(),h:0.2+Math.random()*4.2,v:0.7+Math.random()*0.6,ph:Math.random()*6.3});
    const gp=new THREE.BufferGeometry();gp.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const pts=new THREE.Points(gp,new THREE.PointsMaterial({map:arsDot(),color:'#f4fbff',size:0.22,sizeAttenuation:true,transparent:true,opacity:0.8,depthWrite:false}));
    // streaks: two crossed thin planes along the wind (seen from the side and from above), instanced, length grows with the gust
    const sg=new THREE.BufferGeometry(),wq=0.05;sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-wq,0,0,wq,0,0,wq,0,1,-wq,0,0,wq,0,1,-wq,0,1, 0,-wq,0,0,wq,0,0,wq,1,0,-wq,0,0,wq,1,0,-wq,1]),3));sg.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,0,1,1,0,1,0,0,1,0,1,1,0,0,1,1,0,1]),2));
    const NS=Math.ceil(N/2),ln=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({map:arsStreak(),color:hdr('#f2faff',1.2),transparent:true,opacity:0.5,depthWrite:false,side:THREE.DoubleSide}),NS);
    pts.frustumCulled=ln.frustumCulled=false;g.add(pts,ln);const W0={q,P,pts,ln,NS,pos,k:0,on0:0,ry:Math.atan2(q.dx,q.dy)};ARSV.winds.push(W0);
    if(q.dm>0){const wide=Math.abs(q.dy)>0.5?w:d,n=Math.ceil(wide/1.4)*3,sm=new THREE.SpriteMaterial({map:arsDot(),color:'#f6fbff',transparent:true,depthWrite:false,opacity:0.9});W0.av=[];   // avalanche front: soft snow wall
      for(let i=0;i<n;i++){const sp=new THREE.Sprite(sm);sp.visible=false;g.add(sp);W0.av.push({sp,l:Math.random(),b:Math.random()*4,h:0.6+Math.random()*3.2,s:3.5+Math.random()*3});}W0.avM=sm;}
  }
}
// hazard zones look
function arsHzBuild(g,m){
  for(const q of m.hz){const cx=(q.x0+q.x1)/2,cy=(q.y0+q.y1)/2,w=(q.x1-q.x0)*S3,d=(q.y1-q.y0)*S3,o=new THREE.Group();o.position.set(tx(cx),(q.h||0)+GY(cx,cy),tz(cy));g.add(o);const E={q,o,u0:-1,k:0,cx,cy,w,d};
    if(q.k==='spring'){const pool=new THREE.Mesh(new THREE.CylinderGeometry(1,1,0.08,32),new THREE.MeshStandardMaterial({color:'#3fb8b0',emissive:'#1a6a6a',emissiveIntensity:0.6,roughness:0.1,metalness:0.2,transparent:true,opacity:0.85}));pool.scale.set(w/2,1,d/2);pool.position.y=0.05;o.add(pool);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(1,0.12,6,32),new THREE.MeshStandardMaterial({color:'#7c838e',roughness:0.9}));rim.rotation.x=Math.PI/2;rim.scale.set(w/2,d/2,1);rim.position.y=0.08;o.add(rim);E.pool=pool;}
    else{const plate=new THREE.Mesh(new THREE.BoxGeometry(w,0.06,d),new THREE.MeshStandardMaterial({color:q.k==='fire'?'#2a2420':'#3a3d44',roughness:0.6,metalness:0.6,emissive:'#000000'}));plate.position.y=0.03;o.add(plate);E.plate=plate;
      const gr=new THREE.MeshStandardMaterial({color:'#1a1816',roughness:0.7,metalness:0.5});for(let x=-w/2+0.5;x<w/2;x+=1)for(let z=-d/2+0.5;z<d/2;z+=1){const s=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.07,0.5),gr);s.position.set(x,0.04,z);o.add(s);}
      if(q.k!=='fire'){const N=Math.round(w)*Math.round(d)*2,sp=new THREE.InstancedMesh(new THREE.ConeGeometry(0.1,0.9,5).translate(0,0.45,0),new THREE.MeshStandardMaterial({color:'#c8ccd4',roughness:0.3,metalness:0.85}),N),m4=new THREE.Matrix4();
        for(let i=0;i<N;i++){const x=-w/2+0.25+(i%(Math.round(w)*2))*0.5,z=-d/2+0.25+Math.floor(i/(Math.round(w)*2))*0.5;sp.setMatrixAt(i,m4.makeTranslation(x,0,z));}sp.position.y=-0.95;o.add(sp);E.sp=sp;}}
    ARSV.hz.push(E);}
}
function arsHzView(dt,t){
  for(const E of ARSV.hz){const q=E.q,u=arsLoop(q,t),on=arsHzOn(q,t),warn=q.on>0&&!on&&q.on+q.off-u<0.8;
    if(q.k==='spring'){E.k+=dt;if(E.k>0.25){E.k=0;burst(E.cx+rnd(-1,1)*(q.x1-q.x0)*0.35,E.cy+rnd(-1,1)*(q.y1-q.y0)*0.35,'#e8f6f4',2,10,2.2,5,{h:(q.h||0)+0.3,vh:[0.6,1.4],g:-0.4,smoke:true,grow:1.5,drag:2});}continue;}
    if(E.plate)E.plate.material.emissive.set(warn?(Math.floor(t*8)%2?'#7a1a10':'#2a0a06'):on&&q.k==='fire'?'#5a2208':'#000000');
    if(E.sp){const ty=on?Math.min(0,-0.95+Math.min(1,u/0.08)*0.95):-0.95;E.sp.position.y+=(ty-E.sp.position.y)*Math.min(1,dt*(on?40:6));}
    if(q.k==='fire'&&on){E.k+=dt;if(E.k>0.05){E.k=0;for(let i=0;i<2;i++)burst(E.cx+rnd(-0.45,0.45)*(q.x1-q.x0),E.cy+rnd(-0.45,0.45)*(q.y1-q.y0),i?'#ffb040':'#ff5a1a',3,25,0.45,2.2,{h:(q.h||0)+0.2,vh:[5,9],g:-2});}}
    if(E.u0>=0&&q.on>0){const st=on&&!(E.u0<q.on);if(st)snd(q.k==='fire'?'cast_fire':'impact',{x:E.cx,y:E.cy,vol:0.55});}
    E.u0=u;}
}
// avalanche warning: rumble + puffs on the upwind edge during the last `wn` s before the gust
function arsAvalView(t){
  for(const W0 of ARSV.winds){const q=W0.q;if(!(q.dm>0&&q.wn>0))continue;const c=q.on+q.off,u=arsLoop(q,t),left=c-u,warn=left<q.wn&&left>0.02;
    if(warn&&!W0.wr){W0.wr=1;snd('roar',{x:(q.x0+q.x1)/2,y:(q.y0+q.y1)/2,vol:0.7});}if(!warn)W0.wr=0;
    const ex=q.dx>0.5?q.x0:q.dx<-0.5?q.x1:null,ey=q.dy>0.5?q.y0:q.dy<-0.5?q.y1:null;
    if(warn){if(Math.random()<0.5){const x=ex!=null?ex:q.x0+Math.random()*(q.x1-q.x0),y=ey!=null?ey:q.y0+Math.random()*(q.y1-q.y0);burst(x,y,'#eef6ff',3,60,1.2,5,{h:1+Math.random()*3,vh:[-1,1],g:2,smoke:true,grow:1.4});}
      for(let i=0;i<2;i++)burst(q.x0+Math.random()*(q.x1-q.x0),q.y0+Math.random()*(q.y1-q.y0),'#ffffff',2,8,1.4,1.2,{h:5+Math.random()*3,vh:[-3,-1],g:3});}   // snow trickling down along the whole lane = warning you can see from inside it
    if(W0.av){const on=u<q.on,f=u/q.on,vy=Math.abs(q.dy)>0.5,L=vy?q.y1-q.y0:q.x1-q.x0,s0=vy?(q.dy>0?q.y0:q.y1):(q.dx>0?q.x0:q.x1),dir=vy?Math.sign(q.dy):Math.sign(q.dx);
      W0.avM.opacity=on?0.92*Math.min(1,(1-f)/0.2):0;
      for(const A of W0.av){A.sp.visible=on;if(!on)continue;const along=s0+dir*(L*f-A.b*20),lat=vy?q.x0+A.l*(q.x1-q.x0):q.y0+A.l*(q.y1-q.y0),x=vy?lat:along,y=vy?along:lat;
        A.sp.position.set(tx(x),GY(x,y)+A.h,tz(y));A.sp.scale.setScalar(A.s*(0.8+0.4*Math.sin(t*6+A.l*20)));}}
    if(u<q.on)for(let i=0;i<3;i++){const x=q.x0+Math.random()*(q.x1-q.x0),y=q.y0+Math.random()*(q.y1-q.y0);burst(x,y,i?'#f4f9ff':'#dfe9f4',4,q.s*30,0.9,8,{a:Math.atan2(q.dy,q.dx),spread:0.25,h:0.5+Math.random()*2.5,vh:[0,1.5],g:0.5,smoke:true,grow:1.6,drag:1});}}
}
let ARSDOT=null,ARSSTR=null;
function arsStreak(){if(ARSSTR)return ARSSTR;const c=document.createElement('canvas');c.width=8;c.height=64;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);   // soft ends: bright head (canvas bottom = v 0 with flipY), fading tail
  g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.85,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0.9)');x.fillStyle=g;x.fillRect(0,0,8,64);
  const h=x.createLinearGradient(0,0,8,0);h.addColorStop(0,'rgba(0,0,0,1)');h.addColorStop(0.5,'rgba(0,0,0,0)');h.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=h;x.fillRect(0,0,8,64);
  return ARSSTR=new THREE.CanvasTexture(c);}const ARSM4=new THREE.Matrix4(),ARSQ=new THREE.Quaternion(),ARSUP=new THREE.Vector3(0,1,0),ARSV3=new THREE.Vector3(),ARSS=new THREE.Vector3();
function arsDot(){if(ARSDOT)return ARSDOT;const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.45,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);return ARSDOT=new THREE.CanvasTexture(c);}
// gates: lift 0..1 from the loop (rise over 0.9 s after opening, fall in the last 0.45 s) + warning lamps + slam
function arsGateView(t){
  for(const G0 of ARSV.gates){const q=G0.q,u=arsLoop(q,t),op=u<q.on;
    const e=r=>1-(1-r)*(1-r),lift=op?Math.min(e(Math.min(1,u/0.9)),u>q.on-0.45?e((q.on-u)/0.45):1):0;   // rise eases out, drop speeds up like a fall
    G0.lift.position.y=G0.shelf?-G0.H*1.02*lift:G0.H*0.9*lift;   // bookcase sinks into the floor
    const warn=op&&u>q.on-1.6;const blink=warn&&Math.floor(u*6)%2===0;
    for(const lm of G0.lamps)lm.material.color.set(blink?hdr('#ff3a2a',2):warn?'#6a1a14':op?hdr('#5aff7a',1.2):'#5a1a1a');
    if(G0.u0>=0){const was=G0.u0<q.on;
      if(was&&!op&&G0.shelf)snd('rubble',{x:q.x,y:q.y,vol:0.6});
      else if(was&&!op){snd('slam',{x:q.x,y:q.y,vol:0.8});burst(q.x,q.y,'#b8b0a2',14,90,0.8,3,{h:0.3,vh:[0.5,2],g:1,smoke:true,grow:1.2});}
      else if(!was&&op)snd('push',{x:q.x,y:q.y,vol:0.5});
      if(warn&&!(G0.u0>q.on-1.6&&G0.u0<q.on))snd('tick',{x:q.x,y:q.y,vol:0.6});}
    G0.u0=u;}
}
function arsWindView(dt,t){
  for(const W0 of ARSV.winds){const q=W0.q,on=arsGust(q,t),tg=on?1:0;W0.k+=(tg-W0.k)*Math.min(1,dt*(on?3:1.5));
    if(on&&!W0.on0&&q.on>0)snd('whoosh',{x:(q.x0+q.x1)/2,y:(q.y0+q.y1)/2,vol:0.7});W0.on0=on;
    const k=W0.k,sp=(0.6+q.s*1.5*k)*dt,w=(q.x1-q.x0)*S3,d=(q.y1-q.y0)*S3,pos=W0.pos,L=0.2+2.6*k,m4=ARSM4,ARQ=ARSQ.setFromAxisAngle(ARSUP,W0.ry+Math.PI);
    W0.P.forEach((a,i)=>{a.x+=q.dx*sp*a.v/w+Math.sin(t*1.3+a.ph)*0.15*dt/w;a.y+=q.dy*sp*a.v/d+Math.cos(t*1.1+a.ph)*0.15*dt/d;a.h-=(0.5-0.3*k)*dt*a.v;
      if(a.x<0)a.x+=1;else if(a.x>1)a.x-=1;if(a.y<0)a.y+=1;else if(a.y>1)a.y-=1;if(a.h<0.05)a.h+=4.3;
      const X=q.x0+a.x*(q.x1-q.x0),Y=q.y0+a.y*(q.y1-q.y0),bx=tx(X),bz=tz(Y),by=GY(X,Y)+a.h;
      pos[i*3]=bx;pos[i*3+1]=by;pos[i*3+2]=bz;
      if(i<W0.NS&&k>0.05){ARSV3.set(bx,by,bz);ARSS.set(1,1,L*a.v);W0.ln.setMatrixAt(i,m4.compose(ARSV3,ARQ,ARSS));}});
    W0.pts.geometry.attributes.position.needsUpdate=true;if(k>0.05)W0.ln.instanceMatrix.needsUpdate=true;
    W0.pts.material.opacity=0.5+0.4*k;W0.pts.material.size=0.2+0.12*k;W0.ln.material.opacity=0.55*k;W0.ln.visible=k>0.05;}
}
function arsView(dt){
  const id=G&&G.map;if(!id)return;
  if(ARSV.map!==id||ARSV.g&&!ARSV.g.parent)arsBuild(id);
  if(!ARSV.g)return;
  ARSV.t+=dt;const t=ARSV.t;
  if(ARSV.gates.length||ARSV.winds.length||ARSV.hz.length){const at=arsT();if(!NET.isHost)arsGates();arsGateView(at);arsWindView(dt,at);arsAvalView(at);arsHzView(dt,at);}
  for(const p of ARSV.pads){p.k=Math.max(0,p.k-dt*2.5);p.disc.material.emissiveIntensity=0.8+0.3*Math.sin(t*4)+p.k*2;p.ch.forEach((c,i)=>{c.position.y=0.45+i*0.42+0.12*Math.max(0,Math.sin(t*5-i*1.1));});}
  ARSV.cubes.forEach((c,i)=>{const on=arsReady(i);c.cube.visible=on;c.glow.material.opacity=on?0.7:0.15;if(on){c.cube.rotation.y=t*1.2+c.ph;c.cube.rotation.x=0.35;c.cube.position.y=c.s*0.9+0.4+0.15*Math.sin(t*2+c.ph);}});
}
function arsFx(ev){
  const h=ev.h||0;
  if(ev.z==='pad'){const m=MAPS[G.map],i=m&&m.jpad?m.jpad.findIndex(q=>Math.abs(q.x-ev.x)<2&&Math.abs(q.y-ev.y)<2):-1;if(i>=0&&ARSV.pads[i])ARSV.pads[i].k=1;
    burst(ev.x,ev.y,'#bff6ff',18,180,0.45,2,{h:h+0.3,vh:[3,7],g:6});ring(ev.x,ev.y,'#38e0ff',40,0.4,h+0.2);snd('dash',ev);}
  else if(ev.z==='hp'){burst(ev.x,ev.y,'#ff8aa0',22,140,0.6,2.2,{h:h+1.2,vh:[1,4],g:-1});ring(ev.x,ev.y,'#ff5a7a',46,0.5,h+0.2);snd('revive',ev);}
  else if(ev.z==='hpup'){ring(ev.x,ev.y,'#ff5a7a',34,0.6,h+0.2);burst(ev.x,ev.y,'#ffc0cc',10,80,0.5,1.6,{h:h+1,g:-2});}
  else if(ev.z==='aval'){burst(ev.x,ev.y,'#f4f9ff',20,160,0.8,4,{h:1,vh:[2,6],g:3,smoke:true,grow:1.4});snd('thud',ev);}
  else if(ev.z==='spr'){burst(ev.x,ev.y,'#7affc8',4,30,0.6,1.4,{h:h+1,vh:[1,3],g:-1});}
  else if(ev.z==='void'){burst(ev.x,ev.y,'#d8f4ff',26,200,0.7,2.6,{h:h,vh:[4,9],g:4});snd('portal',ev);}
}
