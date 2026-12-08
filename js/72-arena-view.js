// =====================================================================
//  Arena map systems — view (host rules: js/09-arena-sys.js)
//   Booster = glowing disc + chevrons rising up (it shoots you straight up) • Health cube = spinning red cube with a white cross
//   (gone while it respawns, only its base ring stays) • events 'ars' (js/26-fx-events) = bursts + sounds.
//   Timed gate = iron portcullis: rises at open, red lamps blink ~1.2 s before it drops, slams down (dust + sound) when it closes.
//   Gust zone = blown snow flakes + streaks along the wind (calm = slow drifting flakes), whoosh when a gust starts.
// =====================================================================
const ARSV={hc:'',map:'',g:null,pads:[],cubes:[],gates:[],winds:[],t:0,at:0,atR:0};
function arsReady(i){if(NET.isHost){const c=G.hpc&&G.hpc[i];return !c||c.t<=0;}return ARSV.hc[i]!=='0';}
function arsBuild(id){
  if(ARSV.g){ARSV.g.parent&&ARSV.g.parent.remove(ARSV.g);ARSV.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  ARSV.g=null;ARSV.pads=[];ARSV.cubes=[];ARSV.gates=[];ARSV.winds=[];ARSV.map=id;
  const m=MAPS[id];if(!m||!(m.jpad||m.hpc||m.gate||m.wind))return;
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
      const nb=Math.max(3,Math.round(L/0.42));for(let k=0;k<=nb;k++){const x=-L/2+L*k/nb,b=new THREE.Mesh(new THREE.BoxGeometry(0.09,H,0.09),iron);b.position.set(x,H/2,0);lift.add(b);
        const sp=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.3,6),iron);sp.rotation.x=Math.PI;sp.position.set(x,-0.1,0);lift.add(sp);}
      for(let y=0.5;y<H;y+=0.85){const b=new THREE.Mesh(new THREE.BoxGeometry(L,0.1,0.12),iron);b.position.set(0,y,0);lift.add(b);}
      const lamps=[];for(const sx of [-1,1]){const lm=new THREE.Mesh(new THREE.SphereGeometry(0.16,10,8),lampOff.clone());lm.position.set(sx*(L/2+0.25),H+0.15,0.45);o.add(lm);lamps.push(lm);}
      g.add(o);ARSV.gates.push({q,o,lift,lamps,H,u0:-1,warn:0});});}
  if(m.wind)for(const q of m.wind){
    const w=(q.x1-q.x0)*S3,d=(q.y1-q.y0)*S3,N=Math.max(40,Math.min(260,Math.round(w*d*0.35))),pos=new Float32Array(N*3),seg=new Float32Array(N*6),P=[];
    for(let i=0;i<N;i++)P.push({x:Math.random(),y:Math.random(),h:0.2+Math.random()*4.2,v:0.7+Math.random()*0.6,ph:Math.random()*6.3});
    const gp=new THREE.BufferGeometry();gp.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const pts=new THREE.Points(gp,new THREE.PointsMaterial({map:arsDot(),color:'#f4fbff',size:0.22,sizeAttenuation:true,transparent:true,opacity:0.8,depthWrite:false}));
    // streaks: two crossed thin planes along the wind (seen from the side and from above), instanced, length grows with the gust
    const sg=new THREE.BufferGeometry(),wq=0.05;sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-wq,0,0,wq,0,0,wq,0,1,-wq,0,0,wq,0,1,-wq,0,1, 0,-wq,0,0,wq,0,0,wq,1,0,-wq,0,0,wq,1,0,-wq,1]),3));sg.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,0,1,1,0,1,0,0,1,0,1,1,0,0,1,1,0,1]),2));
    const NS=Math.ceil(N/2),ln=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({map:arsStreak(),color:hdr('#f2faff',1.2),transparent:true,opacity:0.5,depthWrite:false,side:THREE.DoubleSide}),NS);
    pts.frustumCulled=ln.frustumCulled=false;g.add(pts,ln);ARSV.winds.push({q,P,pts,ln,NS,pos,k:0,on0:0,ry:Math.atan2(q.dx,q.dy)});
  }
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
    G0.lift.position.y=G0.H*0.9*lift;
    const warn=op&&u>q.on-1.6;const blink=warn&&Math.floor(u*6)%2===0;
    for(const lm of G0.lamps){lm.material.color.set(blink?'#ff3a2a':warn?'#5a1a14':op?'#3a6a3a':'#3a1a1a');lm.material.emissive&&lm.material.emissive.set(blink?'#ff2a1a':op&&!warn?'#1f6a2a':'#000000');}
    if(G0.u0>=0){const was=G0.u0<q.on;
      if(was&&!op){snd('slam',{x:q.x,y:q.y,vol:0.8});burst(q.x,q.y,'#b8b0a2',14,90,0.8,3,{h:0.3,vh:[0.5,2],g:1,smoke:true,grow:1.2});}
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
  if(ARSV.gates.length||ARSV.winds.length){const at=arsT();if(!NET.isHost)arsGates();arsGateView(at);arsWindView(dt,at);}
  for(const p of ARSV.pads){p.k=Math.max(0,p.k-dt*2.5);p.disc.material.emissiveIntensity=0.8+0.3*Math.sin(t*4)+p.k*2;p.ch.forEach((c,i)=>{c.position.y=0.45+i*0.42+0.12*Math.max(0,Math.sin(t*5-i*1.1));});}
  ARSV.cubes.forEach((c,i)=>{const on=arsReady(i);c.cube.visible=on;c.glow.material.opacity=on?0.7:0.15;if(on){c.cube.rotation.y=t*1.2+c.ph;c.cube.rotation.x=0.35;c.cube.position.y=c.s*0.9+0.4+0.15*Math.sin(t*2+c.ph);}});
}
function arsFx(ev){
  const h=ev.h||0;
  if(ev.z==='pad'){const m=MAPS[G.map],i=m&&m.jpad?m.jpad.findIndex(q=>Math.abs(q.x-ev.x)<2&&Math.abs(q.y-ev.y)<2):-1;if(i>=0&&ARSV.pads[i])ARSV.pads[i].k=1;
    burst(ev.x,ev.y,'#bff6ff',18,180,0.45,2,{h:h+0.3,vh:[3,7],g:6});ring(ev.x,ev.y,'#38e0ff',40,0.4,h+0.2);snd('dash',ev);}
  else if(ev.z==='hp'){burst(ev.x,ev.y,'#ff8aa0',22,140,0.6,2.2,{h:h+1.2,vh:[1,4],g:-1});ring(ev.x,ev.y,'#ff5a7a',46,0.5,h+0.2);snd('revive',ev);}
  else if(ev.z==='hpup'){ring(ev.x,ev.y,'#ff5a7a',34,0.6,h+0.2);burst(ev.x,ev.y,'#ffc0cc',10,80,0.5,1.6,{h:h+1,g:-2});}
  else if(ev.z==='void'){burst(ev.x,ev.y,'#d8f4ff',26,200,0.7,2.6,{h:h,vh:[4,9],g:4});snd('portal',ev);}
}
