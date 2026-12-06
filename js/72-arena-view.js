// =====================================================================
//  Arena map systems — view (host rules: js/09-arena-sys.js)
//   Booster = glowing disc + chevrons rising up (it shoots you straight up) • Health cube = spinning red cube with a white cross
//   (gone while it respawns, only its base ring stays) • events 'ars' (js/26-fx-events) = bursts + sounds.
// =====================================================================
const ARSV={hc:'',map:'',g:null,pads:[],cubes:[],t:0};
function arsReady(i){if(NET.isHost){const c=G.hpc&&G.hpc[i];return !c||c.t<=0;}return ARSV.hc[i]!=='0';}
function arsBuild(id){
  if(ARSV.g){ARSV.g.parent&&ARSV.g.parent.remove(ARSV.g);ARSV.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  ARSV.g=null;ARSV.pads=[];ARSV.cubes=[];ARSV.map=id;
  const m=MAPS[id];if(!m||!(m.jpad||m.hpc))return;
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
}
function arsView(dt){
  const id=G&&G.map;if(!id)return;
  if(ARSV.map!==id||ARSV.g&&!ARSV.g.parent)arsBuild(id);
  if(!ARSV.g)return;
  ARSV.t+=dt;const t=ARSV.t;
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
