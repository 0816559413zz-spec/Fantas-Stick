// ---------- Dragonfall (ภาพ) ----------
// วงเตือนบนพื้น: วงส้มแดง + แผ่นจางๆ + ขีดอักขระไฟ 10 เส้นที่หุบเข้าหาศูนย์กลางใน 0.65 วิสุดท้ายก่อนกระแทก (ทุกคนเห็น)
function makeDfCircle(st){
  const g=new THREE.Group(),BL=THREE.NormalBlending;   // normal blend for both (additive fire orange vanished on bright floors, user 2026-11-27)
  const rm=new THREE.MeshBasicMaterial({color:st?'#ffcc00':'#ff4a10',transparent:true,opacity:0.75,depthWrite:false,blending:BL,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.RingGeometry(st?0.88:0.9,1,56),rm);ring.rotation.x=-Math.PI/2;g.add(ring);
  if(!st){const eg=new THREE.Mesh(new THREE.RingGeometry(1,1.045,56),new THREE.MeshBasicMaterial({color:'#4a1204',transparent:true,opacity:0.6,depthWrite:false,side:THREE.DoubleSide}));eg.rotation.x=-Math.PI/2;g.add(eg);}   // dark rim = contrast on bright ground
  const disc=new THREE.Mesh(new THREE.CircleGeometry(0.93,48),new THREE.MeshBasicMaterial({color:st?'#ffd23a':'#ff3a10',transparent:true,opacity:0.13,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}));disc.rotation.x=-Math.PI/2;g.add(disc);
  const inner=new THREE.Mesh(new THREE.RingGeometry(0.9,1,40),new THREE.MeshBasicMaterial({color:st?'#fff6c0':'#ff9a2a',transparent:true,opacity:0.55,depthWrite:false,blending:BL,side:THREE.DoubleSide}));inner.rotation.x=-Math.PI/2;g.add(inner);
  let runes=[];const crs=[],bm=new THREE.MeshBasicMaterial({color:st?'#ffe680':'#ffb347',transparent:true,opacity:0.85,depthWrite:false,blending:BL,side:THREE.DoubleSide});
  for(let i=0;i<(st?12:10);i++){const r=new THREE.Mesh(new THREE.PlaneGeometry(0.05,0.22),bm);r.rotation.x=-Math.PI/2;r.userData.a=i/(st?12:10)*Math.PI*2;g.add(r);runes.push(r);
    if(st){const c=new THREE.Mesh(new THREE.PlaneGeometry(0.14,0.035),bm);c.position.y=0.04;r.add(c);crs.push(c);}}
  runes=instz(runes,g);instz(crs,g);   // อักษร 10-12 ชิ้น + ขีดขวาง → วาดรวม 2 ก้อน (ตัวแทนยังหมุน/หุบเข้ากลางได้เหมือนเดิม)
  if(st){// ลวดลายรูน: วงในบาง + ดาวหกแฉก (สามเหลี่ยมสองอันซ้อน) ที่หมุนอยู่
    const r2=new THREE.Mesh(new THREE.RingGeometry(0.76,0.79,48),rm);r2.rotation.x=-Math.PI/2;g.add(r2);
    for(const off of [0,Math.PI]){const pts=[0,1,2,3].map(i=>{const an=off+i/3*Math.PI*2+Math.PI/2;return new THREE.Vector3(Math.cos(an)*0.76,0.005,Math.sin(an)*0.76);});
      for(let i=0;i<3;i++){const A=pts[i],B=pts[i+1],L=A.distanceTo(B),m=new THREE.Mesh(new THREE.PlaneGeometry(L,0.025),rm);m.rotation.x=-Math.PI/2;m.rotation.z=-Math.atan2(B.z-A.z,B.x-A.x);m.position.set((A.x+B.x)/2,0.005,(A.z+B.z)/2);m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,0,0);m.rotation.y=-Math.atan2(B.z-A.z,B.x-A.x);g.add(m);}}}
  g.userData={ring,disc,inner,runes,mats:[rm,disc.material,inner.material,bm]};g.visible=false;scene.add(g);
  return g;
}
function stormCircleCyan(g){
  const colors=['#19d9ff','#008bbf','#a6f6ff','#58e7ff'];
  g.userData.mats.forEach((m,i)=>m.color.set(colors[i]));
}
// รอยแตกไฟบนพื้น (เส้นหักสั้นๆ 8 เส้น) จางหายใน 0.5 วิ แล้วลบทิ้ง
const DFV=[];
function dfCracks(x,y,h,r,col,life){
  const g=new THREE.Group();g.position.set(tx(x),h+GY(x,y),tz(y));
  const m=new THREE.MeshBasicMaterial({color:hdr(col||'#ff7a1a',1.6),transparent:true,opacity:0.95,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  const pos=[],idx=[];
  for(let i=0;i<8;i++){let an=i/8*Math.PI*2+rnd(-0.25,0.25),px=0,pz=0;const segs=3,len=rnd(0.45,0.85)*r*S3/segs;
    for(let k=0;k<segs;k++){an+=rnd(-0.5,0.5);const w=0.16*(1-k/segs)+0.04,dx=Math.cos(an),dz=Math.sin(an),nx=-dz*w/2,nz=dx*w/2,ex=px+dx*len,ez=pz+dz*len,q=pos.length/3;
      pos.push(px+nx,0,pz+nz, px-nx,0,pz-nz, ex+nx,0,ez+nz, ex-nx,0,ez-nz);idx.push(q,q+1,q+2,q+1,q+3,q+2);px=ex;pz=ez;}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);
  g.add(new THREE.Mesh(geo,m));scene.add(g);DFV.push({g,m,age:0,life:life||0.5});
}
function updateDfCracks(dt){for(let i=DFV.length-1;i>=0;i--){const d=DFV[i];d.age+=dt;d.m.opacity=0.95*clamp((1-d.age/d.life)/(d.fracture?0.34:1),0,1);if(d.age>=d.life){scene.remove(d.g);d.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});d.m.dispose();DFV.splice(i,1);}}}
const _domeAim=new THREE.Vector3();
function domeChargeOrb(o){
  if(o.sdBall)return o.sdBall;
  const g=new THREE.Group(),glow=new THREE.Sprite(glowMat('#23d9ff',1.1)),core=new THREE.Sprite(glowMat('#c2f8ff',1.8));
  glow.material.userData.keep=core.material.userData.keep=true;
  glow.scale.setScalar(1.3);core.scale.setScalar(0.5);
  g.add(glow,core);scene.add(g);(o.g.userData.extra||(o.g.userData.extra=[])).push(g);
  return o.sdBall=g;
}
const _spearUp=new THREE.Vector3(0,1,0),_spearDir=new THREE.Vector3(),_spearA=new THREE.Vector3(),_spearB=new THREE.Vector3();
const DOME_SPEAR_LEN=4.1;
function stormDomePath(path,life,width,amp,light,cyan,palette){
  const bolt=tboltP(path,life,width,amp,'#9fd8ff');
  bolt.domePalette=palette||(cyan?domeCyan:domeGold);bolt.gk=light;
}
function stormDomeSpearFX(spear,power,length,now){
  spear.scale.set(lerp(0.1,0.31,power),length,lerp(0.1,0.31,power));
  if(now<(spear.userData.arcAt||0))return;
  const full=power>=1;
  spear.userData.arcAt=now+(full?31:48);
  spear.updateMatrixWorld(true);
  const bright=full?1.28:lerp(0.24,0.42,power);
  for(let i=0,n=full?7:3;i<n;i++){
    const cyan=i%3===1,a=now/155+i*2.4,path=[];
    for(let j=0;j<=7;j++){
      const k=j/7,taper=j===0||j===7?0:Math.min(1,(1-k)*3.5);
      const r=taper*(cyan?rnd(0.88,1.38):rnd(0.12,0.74)),b=a+k*2.2;
      const bend=(j%2?0.22:-0.22)*taper;
      path.push(new THREE.Vector3(Math.cos(b)*r+bend,k,Math.sin(b)*r).applyMatrix4(spear.matrixWorld));
    }
    stormDomePath(path,full?0.066:0.09,full?(i===0?0.135:0.086):0.052,full?0.15:0.04,bright,cyan);
  }
  if(full&&now>=(spear.userData.branchAt||0)){
    spear.userData.branchAt=now+70;
    for(let i=0;i<3;i++){
      const a=now/108+i*2.8,k=rnd(0.24,0.74),dx=Math.cos(a),dy=Math.sin(a);
      const r=4.9,path=[[dx*0.55,k,dy*0.55],[dx*r*0.52,k+0.065,dy*r*0.52],[dx*r,k+0.16,dy*r]];
      stormDomePath(path.map(v=>new THREE.Vector3(...v).applyMatrix4(spear.matrixWorld)),0.11,0.072,0.12,bright,i%2===0);
    }
  }
  for(let i=0,n=full?7:1;i<n;i++){
    const a=rnd(0,Math.PI*2),dx=Math.cos(a),dy=Math.sin(a),r=rnd(0.7,full?3.5:1.9),life=rnd(0.22,0.43);
    const q=simOf(_spearB.set(dx*r,rnd(0.15,0.94),dy*r).applyMatrix4(spear.matrixWorld));
    PARTS.push({x:q.x,y:q.y,h:q.h-GY(q.x,q.y),vx:dx*rnd(18,55),vy:dy*rnd(18,55),vh:rnd(-0.6,1.45),life,max:life,col:i%3===1?'#00ddff':'#ffe31b',size:full?rnd(1.8,3.6):1.4,g:1.1});
  }
}
function stormDomeHoverFX(o,now,power){
  if(now<(o.domeHoverAt||0))return;
  o.domeHoverAt=now+45;
  const {x,y,h}=simOf(o.g.position),z=h-GY(x,y),a=now/160;
  for(let i=0;i<2;i++){
    const k=a+i*Math.PI,s=Math.sin(k),c=Math.cos(k),end=k+0.65;
    const sx=x+c*8,sy=y+s*8,ex=x+Math.cos(end)*16,ey=y+Math.sin(end)*16;
    const path=[new THREE.Vector3(tx(sx),z+0.12+GY(sx,sy),tz(sy)),
      new THREE.Vector3(tx(ex),z-rnd(0.65,1.2)+GY(ex,ey),tz(ey))];
    stormDomePath(path,0.09,0.055,0.09,power>=1?0.72:0.32,i===1);
    const b=k+1.2,dx=Math.cos(b),dy=Math.sin(b),r=rnd(15,24),life=rnd(0.24,0.4);
    PARTS.push({x:x+dx*r,y:y+dy*r,h:z+rnd(0.25,1.75),vx:dx*16,vy:dy*16,vh:rnd(0.3,0.95),life,max:life,col:i?'#9fd8ff':'#ffe482',size:rnd(1.2,2.2),g:1.1});
  }
  const charged=power>=1?1:0;
  for(let i=0,n=Math.ceil(charged*4);i<n;i++){
    const k=a+i*2.4,r=lerp(21,39,charged),life=rnd(0.24,0.44),dx=Math.cos(k),dy=Math.sin(k);
    const sx=x+dx*r,sy=y+dy*r,sz=z+rnd(0.1,1.45);
    const path=[new THREE.Vector3(tx(sx),sz+GY(sx,sy),tz(sy)),new THREE.Vector3(tx(x+Math.cos(k+0.65)*r),z+1.1+GY(x,y),tz(y+Math.sin(k+0.65)*r)),
      new THREE.Vector3(tx(x+Math.cos(k+1.18)*r),z+1.92+GY(x,y),tz(y+Math.sin(k+1.18)*r))];
    const cyan=i===2;
    stormDomePath(path,0.10,lerp(0.045,cyan?0.069:0.105,charged),0.14,lerp(0.76,1.17,charged),cyan);
    PARTS.push({x:sx,y:sy,h:sz,vx:dx*38,vy:dy*38,vh:rnd(0.6,2.4),life,max:life,col:cyan?'#36d9ff':'#ffe32b',size:rnd(2.1,3.6),g:0.9});
  }
}
function stormDomeReadyFX(x,y,h,scale=1,cyanOnly=false){
  SHAPES_Q.push(
    {k:'dome',full:1,x,y,h,col:cyanOnly?'#21dbff':'#ffb200',s0:0.25,s1:9.8*scale,life:0.36,op:0.055},
    {k:'dome',full:1,x,y,h,col:'#19c5ff',s0:0.2,s1:8.4*scale,life:0.28,op:0.038,delay:0.045},
    {k:'ring',x,y,h,col:cyanOnly?'#66eaff':'#ffc318',s0:0.4,s1:9.9*scale,life:0.35,op:0.25}
  );
  const center=new THREE.Vector3(tx(x),GY(x,y)+h,tz(y));
  for(let i=0;i<28;i++){
    const a=i*2.39996,dx=Math.cos(a),dy=Math.sin(a),cyan=cyanOnly||i%4===1;
    const speed=rnd(105,225)*scale,vh=rnd(-5,7)*scale,life=rnd(0.28,0.62),col=cyan?'#28daff':'#ffd951';
    const sx=x+dx*5,sy=y+dy*5,sz=center.y-GY(sx,sy);
    PARTS.push({x:sx,y:sy,h:sz,vx:dx*speed,vy:dy*speed,vh,life,max:life,col,size:rnd(2.1,3.4),g:4});
    if(i<12){
      const reach=rnd(2.4,5.1)*scale,rise=vh*0.32;
      const path=[center,center.clone().add(new THREE.Vector3(dx*reach*0.42,rise*0.4,dy*reach*0.42)),
        center.clone().add(new THREE.Vector3(dx*reach*0.65-dy*0.28,rise*0.85,dy*reach*0.65+dx*0.28)),
        center.clone().add(new THREE.Vector3(dx*reach,rise,dy*reach))];
      stormDomePath(path,rnd(0.15,0.25),cyan?0.048:0.065,0.13,0.86,cyan);
    }
  }
}
function stormDomeGroundPoint(d,x,y){
  return new THREE.Vector3(tx(x),GY(x,y)+groundH(x,y,d.h)+0.085,tz(y));
}
function stormDomeFracture(d){
  const pos=[],colors=[],idx=[],paths=[];
  const lip=new THREE.Color('#575c66'),gap=new THREE.Color('#121923');
  function fractureLine(points,width){
    const base=pos.length/3;
    paths.push(points.map(([x,y])=>stormDomeGroundPoint(d,x,y)));
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],prev=points[Math.max(0,i-1)],next=points[Math.min(i+1,points.length-1)];
      const dx=next[0]-prev[0],dy=next[1]-prev[1],n=Math.hypot(dx,dy)||1;
      const w=width*lerp(1,0.08,i/(points.length-1))*rnd(0.75,1.25);
      for(const k of [-1,-0.56,0.56,1]){
        const sx=x-dy/n*w*k,sy=y+dx/n*w*k,v=stormDomeGroundPoint(d,sx,sy);
        pos.push(v.x,v.y-0.05,v.z);
        const c=Math.abs(k)===1?lip:gap;colors.push(c.r,c.g,c.b);
      }
      if(i>0)for(let j=0;j<3;j++){
        const k=base+(i-1)*4+j;idx.push(k,k+1,k+4,k+1,k+5,k+4);
      }
    }
  }
  const turn=rnd(0,Math.PI*2),main=[];
  for(let i=0;i<7;i++){
    const angle=turn+i*2*Math.PI/7+rnd(-0.2,0.2),length=d.r*rnd(0.49,0.85),points=[[d.x,d.y]];
    for(let j=1;j<=5;j++){
      const a=angle+rnd(-0.22,0.22),r=length*(j/5);
      points.push([d.x+Math.cos(a)*r,d.y+Math.sin(a)*r]);
    }
    fractureLine(points,rnd(3.0,4.8));main.push(points);
    for(const side of [-1,1]){
      const root=points[side<0?2:3],fork=angle+side*rnd(0.51,0.87),len=length*rnd(0.23,0.36);
      fractureLine([root,[root[0]+Math.cos(fork)*len*0.55,root[1]+Math.sin(fork)*len*0.55],
        [root[0]+Math.cos(fork+side*0.19)*len,root[1]+Math.sin(fork+side*0.19)*len]],rnd(1.4,2.25));
    }
  }
  for(let i=0;i<main.length;i+=2){
    const a=main[i][2],b=main[(i+1)%main.length][2],f=rnd(0.38,0.68);
    fractureLine([a,[lerp(a[0],b[0],f)+rnd(-8,8),lerp(a[1],b[1],f)+rnd(-8,8)],b],2.4);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(idx);
  const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:0.95,depthWrite:false});
  const g=new THREE.Group();g.add(new THREE.Mesh(geo,m));scene.add(g);
  DFV.push({g,m,age:0,life:d.max+0.9,fracture:true});
  return paths;
}
function stormDomeFloorPullFX(d,age){
  if(!d.streams)d.streams=Array.from({length:6},(_,i)=>({angle:i*Math.PI/3+rnd(-0.15,0.15),period:0.61+(i%3)*0.08,delay:i*0.078,lap:-1,trail:null,dustAt:0}));
  for(let i=0;i<d.streams.length;i++){
    const s=d.streams[i],time=(age-s.delay)/s.period;
    if(time<0)continue;
    const lap=Math.floor(time),u=time-lap;
    if(s.lap!==lap){
      trailStop(s.trail);s.lap=lap;s.angle+=lap===0?0:0.32;
      const cyan=i%3!==0;
      s.trail=trailNew({col:cyan?'#37eaff':'#ffdf72',col2:cyan?'#0086bb':'#b87920',life:0.225,k:1.68,sweep:true});
    }
    const r=d.r*lerp(0.96,0.06,u*(0.58+0.42*u)),a=s.angle+u*0.96;
    const dx=Math.cos(a),dy=Math.sin(a),x=d.x+dx*r,y=d.y+dy*r;
    const floor=stormDomeGroundPoint(d,x,y),w=lerp(0.48,0.19,u);
    const fade=clamp(u/0.12,0,1)*clamp((1-u)/0.12,0,1);
    trailPoint(s.trail,floor.x-dy*w,floor.y+0.22,floor.z+dx*w,
      floor.x+dy*w,floor.y+0.27,floor.z-dx*w,fade);
    if(age>=s.dustAt&&u>0.05&&u<0.92){
      s.dustAt=age+0.087;
      const speed=lerp(140,245,u),life=rnd(0.17,0.28),h=floor.y-GY(x,y)+0.025;
      PARTS.push({x,y,h,vx:-dx*speed-dy*45,vy:-dy*speed+dx*45,vh:0.18,life,max:life,col:'#716972',
        size:rnd(3.3,5.0),g:0.2,smoke:true,grow:0.9,drag:2.7});
      PARTS.push({x,y,h:h+0.10,vx:-dx*speed,vy:-dy*speed,vh:0.4,life,max:life,col:i%3?'#20dfff':'#ffc64d',
        size:rnd(1.7,2.8),g:1.1,drag:2.2});
    }
  }
}
function stormDomeFieldFX(d,age){
  if(age<(d.arcAt||0))return;
  d.arcAt=age+0.077;
  const a=age*4.1+rnd(-0.7,0.7);
  const first=Math.floor(age*19);
  for(let i=0;i<3;i++){
    const path=d.fractures[(first+i*7)%d.fractures.length];
    stormDomePath(path,0.108,i===0?0.095:0.058,0.015,1.15,true);
    const q=simOf(path[path.length-1]);
    burst(q.x,q.y,'#22dfff',4,45,0.30,2.3,{h:q.h-GY(q.x,q.y),vh:[0.6,2.6],g:6});
  }
  for(let i=0;i<2;i++){
    const angle=a+i*Math.PI+rnd(-0.4,0.4),path=[];
    for(let j=0;j<=5;j++){
      const r=d.r*(0.13+j*0.15),an=angle+rnd(-0.21,0.21);
      path.push(stormDomeGroundPoint(d,d.x+Math.cos(an)*r,d.y+Math.sin(an)*r));
    }
    stormDomePath(path,0.105,0.082,0.022,1.03,true);
    const fork=[path[2],stormDomeGroundPoint(d,d.x+Math.cos(angle+0.28)*d.r*0.57,d.y+Math.sin(angle+0.28)*d.r*0.57),
      stormDomeGroundPoint(d,d.x+Math.cos(angle+0.40)*d.r*0.71,d.y+Math.sin(angle+0.40)*d.r*0.71)];
    stormDomePath(fork,0.085,0.046,0.017,0.92,true);
  }
  for(let i=0;i<3;i++){
    const angle=a+i*2.4,e=i===2?rnd(0.92,1.15):rnd(0.4,0.95),path=[];
    for(let j=0;j<5;j++){
      const q=shellPt(d.x,d.y,0,d.r,angle+j*0.19,e+Math.sin(j*1.7)*0.13);
      path.push(new THREE.Vector3(tx(q[0]),d.entry.y+q[2],tz(q[1])));
    }
    if(i===0){
      const q=simOf(path[4]),floor=stormDomeGroundPoint(d,q.x,q.y);
      path.push(path[4].clone().lerp(floor,0.52).add(new THREE.Vector3(0.3,0,-0.25)),floor);
      burst(q.x,q.y,'#12d9ff',6,52,0.25,2.3,{h:floor.y-GY(q.x,q.y),vh:[0.6,2.3],g:4});
    }
    stormDomePath(path,0.115,i===0?0.096:0.071,0.13,i===2?0.78:1.03,i===0);
  }
}
// Legacy charged-dome animation for historical Studio captures.
const SDOME_POSE={charge:.26,lift:.38,swing:.19,hold:.38,recover:.22};
function stormDomePose(o,p,pz,now){
  const D=p.df;
  if(D?.[4]!==1||D[5]!==0){o.domeReady=false;return;}
  const [ph,x,y,t]=D,T=SDOME_POSE,R=o.armR.rotation,L=o.armL.rotation;
  const power=ph===1?0:ph===2?clamp((3-t)/2,0,1):D[7]||0,full=power>=1;
  if(ph===1)o.domeReady=false;
  const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
  const rise=ph===1?smooth(1-t/T.lift):1;
  const crouch=ph===1?smooth((T.lift+T.charge-t)/T.charge)*(1-rise):0;
  const swing=ph===4?smooth(1-(t-T.hold-T.recover)/T.swing):0;
  const weight=ph===4?smooth(t/T.recover):ph===1?clamp(crouch+rise,0,1):1;
  let knee=0;
  if(!p.ds||ph===4){
    const reach=rise*weight*(1-swing),shake=ph===2&&!full?lerp(0.032,0.34,power*power):0;
    o.b.rotation.x=lerp(o.b.rotation.x,lerp(lerp(0.36,-0.11,rise),0.26,swing),weight);
    o.b.rotation.z=-0.41*reach+0.083*swing*weight+shake*0.11*Math.sin(now/28);
    o.bz=1;
    o.b.position.y+=-0.24*crouch+0.045*reach+shake*0.085*Math.sin(now/26+0.4);
    o.legs[0].rotation.x=lerp(o.legs[0].rotation.x,lerp(-0.92,0.22,rise),weight*(1-swing));
    o.legs[1].rotation.x=lerp(o.legs[1].rotation.x,lerp(-1.05,-1.12,rise),weight*(1-swing));
    o.legs[0].rotation.z-=0.09*reach;
    o.legs[1].rotation.z+=0.75*reach;
    knee=0.88*reach;
    let pitch=lerp(-0.86,-3.12,rise),side=lerp(-0.52,-0.34,rise);
    if(ph===4){
      const arm=o.armR;
      _domeAim.set(tx(x),GY(x,y)+(D[6]??0)+0.15,tz(y));
      arm.parent.worldToLocal(_domeAim).sub(arm.position).normalize();
      pitch=lerp(pitch,Math.atan2(-_domeAim.z,-_domeAim.y),swing);
      side=lerp(side,Math.asin(clamp(_domeAim.x,-1,1)),swing);
    }
    R.x=lerp(R.x,pitch,weight)+shake*(Math.sin(now/19)*0.72+Math.sin(now/31)*0.28);
    R.z=lerp(R.z,side,weight)+shake*0.83*Math.sin(now/23+0.8);
    L.x=lerp(L.x,lerp(lerp(-0.85,-0.37,rise),-0.32,swing),weight);
    L.z=lerp(L.z,lerp(lerp(0.58,1.0,rise),0.9,swing),weight);
    wandTwoHand(o,weight*(1-rise)*0.82);
  }
  if(ph===1&&t<=T.lift){
    const h=pz-GY(p.x,p.y),v=1-t/T.lift;
    const tail=Math.sin(Math.PI*v*0.8)*3.5;
    tbolt(p.x,p.y,h+0.45,p.x+rnd(-11,11),p.y+rnd(-11,11),Math.max(0.12,h-tail),0.11,0,0.14,1);
  }
  const charging=ph!==4||t>T.hold+T.recover;
  if(ph>=2&&charging)stormDomeHoverFX(o,now,power);
  if(!charging||weight<=0.02)return knee;
  const spear=o.domeSpear||(o.domeSpear=new THREE.Object3D());
  o.tip.getWorldPosition(spear.position);
  o.armR.localToWorld(_spearDir.set(0,o.tip.position.y-1,0)).sub(spear.position).normalize();
  if(ph>=2){
    _spearA.set(tx(x),GY(x,y)+(D[6]??0),tz(y)).sub(spear.position);
    const flat=Math.hypot(_spearA.x,_spearA.z);
    if(flat<0.35)_spearA.set(Math.cos(p.a||0),-0.15,Math.sin(p.a||0));
    else _spearA.y=lerp(clamp(_spearA.y,-flat*0.125,flat*0.18),_spearA.y,swing);
    _spearDir.copy(_spearA.normalize());
  }
  spear.quaternion.setFromUnitVectors(_spearUp,_spearDir);
  const length=ph===1?lerp(0.12,0.75,crouch*0.32+rise):lerp(0.75,DOME_SPEAR_LEN,power);
  spear.position.addScaledVector(_spearDir,-length*0.5);
  stormDomeSpearFX(spear,power,length,now);
  const q=simOf(spear.localToWorld(_spearA.set(0,0.5,0))),h=q.h-GY(q.x,q.y);
  if(full&&!o.domeReady){o.domeReady=true;stormDomeReadyFX(q.x,q.y,h);}
  LREQ.push({x:tx(q.x),y:q.h,z:tz(q.y),col:'#ffd11a',int:full?1.65:lerp(0.15,0.42,power),dist:full?8:4});
  return knee;
}
function dragonfallFX(o,p,pz,now,dt){
  const D=p.df;
  if(o.sdBall&&(!D||D[4]!==1||D[0]===3))o.sdBall.visible=false;
  if(!D){if(o.dfC)o.dfC.visible=false;if(o.fWings)o.fWings.visible=false;o.dfPh=0;return;}
  const ph=D[0],left=ph===1?D[3]+3.45:ph===2?D[3]+0.45:D[3],ca=Math.cos(p.a||0),sa=Math.sin(p.a||0),ST=D[4]===1;
  const godDome=ST&&!!D[5],normalDome=ST&&!godDome;
  if(normalDome&&o.sdBall)o.sdBall.visible=false;
  if(normalDome&&(ph===1||ph===4&&D[3]<=SDOME_POSE.hold+SDOME_POSE.recover)){
    if(o.dfC)o.dfC.visible=false;
    return;
  }
  const c1=ST?'#ffffff':'#fff0b0',c2=ST?'#24daff':'#ffb347',c3=ST?'#9fd8ff':'#ff5a1a';
  if(!o.dfC){o.dfC=makeDfCircle(ST);(o.g.userData.extra||(o.g.userData.extra=[])).push(o.dfC);}
  const C=o.dfC,U=C.userData,R=(normalDome?SDOME.v.r:ST?GODL.v.slamR:DRAGONF.v.r)*S3;
  if(ST&&U.cyan!==godDome){
    U.cyan=godDome;
    if(godDome)stormCircleCyan(C);
    else U.mats.forEach((m,i)=>m.color.set(['#ffcc00','#ffd23a','#fff6c0','#ffe680'][i]));
  }
  // landing height (D[6]) + tilt to the surface it lands on (user 2026-11-27): plane from 4 height samples around the spot
  const lh=D[6]||0,surfH=(x,y)=>GY(x,y)+groundH(x,y,lh+0.6),cy=0.07+surfH(D[1],D[2]);
  if(!C.visible){C.visible=true;C.position.set(tx(D[1]),cy,tz(D[2]));}
  C.position.x+=(tx(D[1])-C.position.x)*Math.min(1,dt*18);C.position.z+=(tz(D[2])-C.position.z)*Math.min(1,dt*18);C.position.y+=(cy-C.position.y)*Math.min(1,dt*18);
  {const d=R*10,hc=cy-0.07,sl=(a,b)=>{const ok1=Math.abs(a-hc)<1.5,ok2=Math.abs(b-hc)<1.5;return ok1&&ok2?(a-b)/(2*d/20):ok1?(a-hc)/(d/20):ok2?(hc-b)/(d/20):0;};
    const sx=sl(surfH(D[1]+d,D[2]),surfH(D[1]-d,D[2])),sz=sl(surfH(D[1],D[2]+d),surfH(D[1],D[2]-d));
    _ev.set(-sx,1,-sz).normalize();if(_ev.y<0.77){_ev.y=0;_ev.normalize().multiplyScalar(0.64);_ev.y=0.77;}   // max ~40 deg
    const tq=U.tq||(U.tq=new THREE.Quaternion());tq.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,_ev.normalize());C.quaternion.slerp(tq,Math.min(1,dt*12));}
  C.scale.set(R,1,R);
  const conv=clamp(1-left/0.65,0,1),pulse=0.5+0.5*Math.sin(now/110);
  U.mats[0].opacity=0.55+0.25*pulse+0.2*conv;U.mats[1].opacity=ST?0.1+0.12*conv:0.2+0.16*conv;
  U.inner.scale.setScalar(Math.max(0.04,1-conv*0.96));U.mats[2].opacity=0.25+0.5*conv;
  U.runes.forEach((r,i)=>{const an=r.userData.a+now/900,rr=lerp(0.82,0.1,conv);r.position.set(Math.cos(an)*rr,0.01,Math.sin(an)*rr);r.rotation.z=-an;r.scale.set(1/R*R,1+conv*1.5,1);});
  if(normalDome)return;
  if(!o.dfPh||o.dfPh!==ph)o.dfPh=ph;
  // ท่าทาง + ไฟตามตัว
  if(ph===1&&D[3]>0.25){o.b.position.y=-0.32;o.legs[0].rotation.x=-1.1;o.legs[1].rotation.x=-1.1;o.b.rotation.x=0.35;}
  else if(ph<=2){
    o.armL.rotation.x=-0.6;o.armL.rotation.z=1.1;o.armR.rotation.z=-1.1;o.legs[0].rotation.x=0.35;o.legs[1].rotation.x=0.2;o.b.rotation.x=0.18;
    if(ST){o.armR.rotation.x=-3.0;o.armR.rotation.z=-0.1;}
    else{// ปีกไฟกางออก กระพือ และทิ้งสะเก็ดไฟ
      const fl2=Math.sin(now/170)*0.35,open=ph===1?Math.min(1,(0.35-D[3])/0.3+0.2):1;
      // ปีกไฟจากไฟล์ (shader เปลวไหลจากโคนขนไปปลาย) กระพือช้า ๆ
      if(!o.fWings){o.fWings=makeFireWings();if(o.fWings){o.fWings.position.set(0,1.5,-0.22);o.fWings.scale.setScalar(1.05);o.b.add(o.fWings);}}
      if(o.fWings){o.fWings.visible=true;poseFireWings(o.fWings,open,fl2*0.75,0);}
      for(const sd of [-1,1]){const bones=[[0.15,1.55,-0.25],[0.9*open,1.95+fl2*0.6,-0.55],[1.9*open,1.75+fl2*1.4,-0.85],[1.5*open,1.05+fl2,-0.75],[0.8*open,0.95+fl2*0.4,-0.5]];
        for(let i=0;i<(o.fWings?2:7);i++){const b=(Math.random()*4)|0,u=Math.random(),A=bones[b],B=bones[b+1];_ev.set(sd*lerp(A[0],B[0],u),lerp(A[1],B[1],u),lerp(A[2],B[2],u));o.b.localToWorld(_ev);const q=simOf(_ev);
          flame(q.x,q.y,q.h-0.2,{vh:rnd(0.5,1.8),life:rnd(0.12,0.2),size:rnd(6,9),g:-1});}
        if(Math.random()<0.5){_ev.set(sd*1.9*open,1.75+fl2*1.4,-0.85);o.b.localToWorld(_ev);const q=simOf(_ev);PARTS.push({x:q.x,y:q.y,h:q.h,vx:rnd(-40,40),vy:rnd(-40,40),vh:rnd(-2,0),life:0.5,max:0.5,col:'#ffd27a',size:1.5,g:3});}}}
    for(let i=0;i<5;i++)PARTS.push({x:p.x+rnd(-10,10),y:p.y+rnd(-10,10),h:pz+rnd(-0.1,0.3),vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(-6,-3),life:rnd(0.3,0.45),max:0.45,col:i<2?c1:i<4?c2:c3,size:rnd(2.5,4),g:2,grow:0.8});
    for(let i=0;i<2;i++)PARTS.push({x:p.x-ca*rnd(10,30)+rnd(-8,8),y:p.y-sa*rnd(10,30)+rnd(-8,8),h:pz+rnd(0.6,1.6),vx:0,vy:0,vh:rnd(0,0.6),life:0.5,max:0.5,col:i?c3:c2,size:rnd(3,4.5),g:-0.5,grow:0.5});
    if(!ST&&Math.random()<0.4)PARTS.push({x:p.x+rnd(-10,10),y:p.y+rnd(-10,10),h:pz,vx:0,vy:0,vh:-1,life:0.7,max:0.7,col:'#3a2a24',size:6,g:0,smoke:true,grow:1});
    if(ST){// สายฟ้าหนาพัน/พาดผ่านร่างตอนลอย
      for(let j=0;j<2;j++){const a1=rnd(0,6.283),q=shellPt(p.x,p.y,pz+rnd(0,0.5),18,a1,0),q2=shellPt(p.x,p.y,pz+rnd(1.6,2.4),18,a1+rnd(2,4),0);tboltB(q[0],q[1],q[2],q2[0],q2[1],q2[2],0.07,0,0.12,Math.random()<0.4?1:0);}
      // ลูกสายฟ้าที่ปลายไม้ (โตขึ้นตามเวลาบิน)
      domeChargeOrb(o);
      o.tip.getWorldPosition(_pw);o.sdBall.visible=true;o.sdBall.position.set(_pw.x+rnd(-0.08,0.08),_pw.y+0.55+rnd(-0.08,0.08),_pw.z+rnd(-0.08,0.08));const k=ph===1?0.5:0.7+0.5*Math.min(1,(3-D[3])/1.5);o.sdBall.scale.setScalar(k*(0.9+0.15*Math.sin(now/40)));
      {const q=simOf(o.sdBall.position),R=14*k;for(let j=0;j<3;j++){const a1=rnd(0,6.283),e1=rnd(-1,1),b1=shellPt(q.x,q.y,q.h,R,a1,e1),b2=shellPt(q.x,q.y,q.h,R,a1+rnd(1.2,2.8),-e1);tboltB(b1[0],b1[1],b1[2],b2[0],b2[1],b2[2],0.05,0,0.08,j===0?1:0);}
        if(Math.random()<0.5){const an=rnd(0,6.283);tboltB(q.x,q.y,q.h,q.x+Math.cos(an)*rnd(25,50),q.y+Math.sin(an)*rnd(25,50),q.h+rnd(-0.8,0.8),0.06,0,0.09);}}
    }
    LREQ.push({x:tx(p.x),y:pz+0.5,z:tz(p.y),col:ST?'#38dfff':'#ff7a2a',int:2.5,dist:10});
  }else{
    // ห่อตัวดิ่งลง: พับปีกเข้าหาตัว + หมุนตัวหนึ่งรอบ (เฉพาะสายไฟ)
    if(!ST){const k=1-Math.max(0,D[3])/0.45;o.b.rotation.y=k*Math.PI*2;if(o.fWings){o.fWings.visible=true;poseFireWings(o.fWings,1,0,Math.min(1,k*3));}
      for(const sd of [-1,1])for(let i=0;i<4;i++){const u=Math.random();_ev.set(sd*lerp(0.2,0.55,u),lerp(1.6,0.9,u),-0.45);o.b.localToWorld(_ev);const q=simOf(_ev);flame(q.x,q.y,q.h-0.2,{vh:2,life:0.15,size:7,g:-1});}}
    o.b.rotation.x=1.05;o.legs[0].rotation.x=-1.4;o.legs[1].rotation.x=-1.2;o.armL.rotation.x=-2.2;o.armR.rotation.x=-2.2;o.armL.rotation.z=0.3;o.armR.rotation.z=-0.3;
    for(let i=0;i<9;i++)PARTS.push({x:p.x+rnd(-8,8),y:p.y+rnd(-8,8),h:pz+rnd(0.3,1.6),vx:rnd(-20,20),vy:rnd(-20,20),vh:rnd(0,1),life:rnd(0.25,0.4),max:0.4,col:i<3?c1:i<6?c2:c3,size:rnd(3,5),g:-1,grow:0.6});
    PARTS.push({x:p.x,y:p.y,h:pz+1,vx:0,vy:0,vh:0.3,life:0.4,max:0.4,col:ST?'#27c8ff':'#ff6a1a',size:5,g:0,smoke:true,grow:0.8});
    LREQ.push({x:tx(p.x),y:pz+1,z:tz(p.y),col:ST?'#38dfff':'#ff8a3a',int:3,dist:12});
  }
}
// ---------- สายฟ้า (ภาพ) ----------
// ภาษาภาพของผู้เล่น: สายฟ้าหนา สีเหลืองเด่น แกนขาวสว่าง เคลื่อนที่เร็ว (ไม่ใช่เส้นบางสีขาว/ฟ้า)
// tbolt = ริบบิ้นหันหากล้อง 3 ชั้น (เรืองแสงเหลือง / ตัวเหลืองเข้ม / แกนขาว) ซิกแซกสุ่มใหม่ทุก ~0.035 วิ + แตกกิ่ง • ใช้วัตถุซ้ำจากพูล
const TBN=12,TBA=[],TBF=[],TBMAX=420;
const _tv=new THREE.Vector3(),_tt=new THREE.Vector3(),_ts=new THREE.Vector3(),_tw=new THREE.Vector3();
// วาดสายฟ้าทุกเส้นรวมใน 3 mesh เดียว (เรืองแสง / ตัว / แกน) — ลด draw call จาก 3 ต่อเส้น เหลือ 3 ทั้งหมด • สี+ความจางเก็บต่อจุด (RGBA)
// ผู้ใช้ 2026-11-11: ขอบสายฟ้าจางแบบออร่า (ไม่ใช่ขอบแข็ง) → ไล่ความโปร่งข้ามความกว้างด้วยเท็กซ์เจอร์ 1 มิติ (uv.y = ข้ามเส้น)
function tbFalloff(core){const c=document.createElement('canvas');c.width=4;c.height=64;const x=c.getContext('2d'),im=x.createImageData(4,64);
  for(let j=0;j<64;j++){const d=Math.abs(j/63-0.5)*2,a=core?Math.max(0,Math.min(1,(1-d)/0.6)):Math.exp(-d*d*2.2)*(1-d*d);for(let i=0;i<4;i++){const q=(j*4+i)*4;im.data[q]=im.data[q+1]=im.data[q+2]=255;im.data[q+3]=Math.round(255*a);}}
  x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
function tbLayer(blend,ro,soft){const V=TBMAX*TBN*2,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(V*3),3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(V*4),4).setUsage(THREE.DynamicDrawUsage));
  const idx=new Uint32Array(TBMAX*(TBN-1)*6);let q=0;for(let b=0;b<TBMAX;b++){const o=b*TBN*2;for(let i=0;i<TBN-1;i++){const a=o+i*2;idx[q++]=a;idx[q++]=a+1;idx[q++]=a+2;idx[q++]=a+1;idx[q++]=a+3;idx[q++]=a+2;}}
  g.setIndex(new THREE.BufferAttribute(idx,1));g.setDrawRange(0,0);
  if(soft){const uv=new Float32Array(V*2);for(let v=0;v<V;v++)uv[v*2+1]=v%2;g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:soft?tbFalloff(soft===2):null,vertexColors:true,transparent:true,blending:blend,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}));m.frustumCulled=false;m.renderOrder=ro;scene.add(m);return m;}   // ริบบิ้นหันหากล้อง: รอบเดียวพอ (2 รอบ = three ตั้ง needsUpdate ทุกเฟรม → คำนวณ shader ใหม่)
let TBL=null;
// ออร์บต้นเส้น: จุดเรืองแสงหันหากล้อง 2 ชั้น (ออร่าใหญ่ + แกนขาว) • สีตามเส้น
const TBO_MAX=96;
function tbOrbLayer(size,ro){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TBO_MAX*3),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(TBO_MAX*3),3).setUsage(THREE.DynamicDrawUsage));g.setDrawRange(0,0);
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.35,'rgba(255,255,255,0.75)');gr.addColorStop(0.7,'rgba(255,255,255,0.18)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
  const m=new THREE.Points(g,new THREE.PointsMaterial({size,map:new THREE.CanvasTexture(c),vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true,toneMapped:false}));m.frustumCulled=false;m.renderOrder=ro;m.userData.keep=true;scene.add(m);return m;}   // สร้างตอนใช้ครั้งแรก (ตอนโหลดไฟล์ scene ยังไม่ถูกสร้าง)
const TBC={glow:new THREE.Color('#ffb800').multiplyScalar(1.3),body:new THREE.Color('#ffc400'),acc:new THREE.Color('#3ce8ff').multiplyScalar(1.25),accG:new THREE.Color('#12c4ff').multiplyScalar(1.2),accC:new THREE.Color('#e0fbff').multiplyScalar(1.4),core:new THREE.Color('#fffbe0').multiplyScalar(1.8),fBody:new THREE.Color('#ff8a2a').multiplyScalar(1.5),fGlow:new THREE.Color('#ff4a00').multiplyScalar(1.3),fCore:new THREE.Color('#fff2c8').multiplyScalar(1.8),bBody:new THREE.Color('#1fd6ff'),bGlow:new THREE.Color('#0a9cff').multiplyScalar(1.1),bCore:new THREE.Color('#c6f7ff').multiplyScalar(1.3)};   // b* = ร่างเทพ: ฟ้าเข้ม ไม่ขาวจ้า
const _tcc=new THREE.Color();
const domeCyan={glow:new THREE.Color('#00caff').multiplyScalar(1.4),body:new THREE.Color('#03d6ff').multiplyScalar(1.16),core:new THREE.Color('#59efff').multiplyScalar(1.24)};
const domeGold={glow:new THREE.Color('#ffbe00').multiplyScalar(1.5),body:new THREE.Color('#ffde00').multiplyScalar(1.18),core:new THREE.Color('#fff07b').multiplyScalar(1.42)};
function tbGet(){if(TBA.length>=TBMAX){const old=TBA.shift();TBF.push(old);}let o=TBF.pop();if(!o){o={pts:Array.from({length:TBN},()=>new THREE.Vector3()),A:new THREE.Vector3(),B:new THREE.Vector3(),path:null};}o.domePalette=null;o.fir=0;o.orb=0;o.len=4;TBA.push(o);return o;}
// จุด sim (x,y,h) — col ไม่ใช้ (เหลืองเสมอ) ยกเว้น '#9fd8ff' = สีรองฟ้า • w = ความหนา (หน่วยโลก) • br = จำนวนกิ่ง
// TBLUE = ร่างเทพ (อัลติ): ทั้งเส้นหลักและเส้นคู่ใช้สีไซแอน
let TBLUE=0,TBFIRE=0;   // TBFIRE = เส้นไฟนีออน (Blazeform) ไม่มีเส้นคู่
const tboltB=(...a)=>{const was=TBLUE;TBLUE=1;try{return tbolt(...a);}finally{TBLUE=was;}};   // สายฟ้าฟ้า (ใช้ใน later ของร่างเทพ)
function tbolt(x1,y1,h1,x2,y2,h2,life,col,w,br){
  const lv=tbolt.cy||tbolt.inBr?0:vlod(tx((x1+x2)/2),(h1+h2)/2+GY(x1,y1),tz((y1+y2)/2),Math.hypot(x2-x1,y2-y1)*S3/2+1);   // VLOD (js/44): far/off screen = no cyan twin, fewer branches
  if(lv>=2&&br)br=lv>=3?0:Math.min(br,1);
  if(col!=='#9fd8ff'&&!tbolt.cy&&!TBFIRE&&lv<2){tbolt.cy=1;try{const o2=tbolt(x1+rnd(-12,12),y1+rnd(-12,12),h1+rnd(-.3,.3),x2+rnd(-12,12),y2+rnd(-12,12),h2+rnd(-.3,.3),life,'#9fd8ff',(w||.14)*(TBLUE?.5:.75),0);o2.amp*=1.6;}finally{tbolt.cy=0;}}   // every bolt carries a cyan companion beside it (user 2026-11-10: make it visible)
  const o=tbGet();o.A.set(tx(x1),h1+GY(x1,y1),tz(y1));o.B.set(tx(x2),h2+GY(x2,y2),tz(y2));o.path=null;o.life=o.max=life||0.12;o.w=(w||0.14)*(col==='#9fd8ff'?1.2:.85);o.rj=0;o.gk=1;o.gk0=undefined;o.blu=TBLUE;o.fir=TBFIRE;   /* ผู้ใช้ 2026-11-10: เส้นเหลืองบางลง (นีออนจัดเท่าเดิม) • ฟ้าเห็นชัดขึ้น */
  const L=o.A.distanceTo(o.B);o.amp=Math.min(0.55,L*0.11+0.03);o.acc=TBLUE?1:col==='#9fd8ff';   /* ร่างเทพ: ฟ้าทั้งหมด */
  o.len=L;o.orb=!tbolt.cy&&!tbolt.inBr&&o.A.y-o.B.y<3&&L>3?(w||0.14):0;   // เฉพาะเส้นยาว (>3 ม.) — เส้นสั้นรอบตัว (โล่/ออร์บ) ไม่ใส่ ไม่งั้นรวมกันขาวโพลน   // ออร์บต้นเส้นแบบปืนเทสลา (ผู้ใช้ 2026-11-11) — ไม่ใส่ที่กิ่ง/เส้นคู่/ฟ้าผ่าจากฟ้า
  if(br&&L>1.2)for(let i=0;i<br;i++){const k=rnd(0.25,0.75),bx=lerp(x1,x2,k)+rnd(-8,8),by=lerp(y1,y2,k)+rnd(-8,8),bh=lerp(h1,h2,k),an=rnd(0,6.283),bl=L/S3*rnd(0.2,0.4);
    {tbolt.inBr=1;try{tbolt(bx,by,bh,bx+Math.cos(an)*bl,by+Math.sin(an)*bl,bh+rnd(-0.6,0.6)*L*0.3,life,col,o.w*0.55,0);}finally{tbolt.inBr=0;}}}
  return o;
}
// สายฟ้าตามเส้นทางที่กำหนด (จุดโลก) — ใช้กับหาง/เกลียวรอบ Railgun
function tboltP(P,life,w,amp,col){if(col!=='#9fd8ff'&&!tboltP.cy){tboltP.cy=1;try{tboltP(P,life,w*(TBLUE?.5:.75),amp*2.2,'#9fd8ff');}finally{tboltP.cy=0;}}const o=tbGet();o.path=P;o.life=o.max=life;o.w=w*(col==='#9fd8ff'?1.2:.85);o.rj=0;o.amp=amp;o.acc=TBLUE?1:col==='#9fd8ff';o.blu=TBLUE;o.gk=1;o.gk0=undefined;return o;}
// tbWrite4: the 4 layers (halo/glow/body/core) of one bolt share the points → side vector + taper once per point, then
// write each layer (6v6 CPU 2026-11-24: tbWrite x4 = most of the storm VFX cost). Same output as 4 tbWrite calls.
const _tbW=new Float32Array(4),_tbA=new Float32Array(4),_tbC=[null,null,null,null],_tbS=new Float32Array(TBN*3),_tbF=new Float32Array(TBN);
function tbWrite4(slot,pts,taper){const cp=cam.position,base=slot*TBN*2,Ls=TBL.L4;
  for(let i=0;i<TBN;i++){const P=pts[i],Pa=pts[Math.max(0,i-1)],Pb=pts[Math.min(TBN-1,i+1)];
    _tt.subVectors(Pb,Pa);_tv.subVectors(cp,P);_ts.crossVectors(_tt,_tv).normalize();_tbS[i*3]=_ts.x;_tbS[i*3+1]=_ts.y;_tbS[i*3+2]=_ts.z;
    const t=i/(TBN-1);_tbF[i]=0.5*Math.pow(Math.sin(Math.PI*(taper?Math.min(1,0.08+t*0.92):t)),0.55);}
  for(let q=0;q<4;q++){const g=Ls[q].geometry,P0=g.attributes.position.array,C0=g.attributes.color.array,w=_tbW[q],c=_tbC[q],a=_tbA[q],cr=c.r,cg=c.g,cb=c.b;
    for(let i=0;i<TBN;i++){const P=pts[i],ww=w*_tbF[i],sx=_tbS[i*3]*ww,sy=_tbS[i*3+1]*ww,sz=_tbS[i*3+2]*ww,v=(base+i*2)*3,cc=(base+i*2)*4;
      P0[v]=P.x-sx;P0[v+1]=P.y-sy;P0[v+2]=P.z-sz;P0[v+3]=P.x+sx;P0[v+4]=P.y+sy;P0[v+5]=P.z+sz;
      C0[cc]=C0[cc+4]=cr;C0[cc+1]=C0[cc+5]=cg;C0[cc+2]=C0[cc+6]=cb;C0[cc+3]=C0[cc+7]=a;}}}
const tbSet=(q,w,c,a)=>{_tbW[q]=w;_tbC[q]=c;_tbA[q]=a;};
function updateBolts(dt){
  if(!TBL){if(!TBA.length)return;TBL={halo:tbLayer(THREE.NormalBlending,0,1),glow:tbLayer(THREE.AdditiveBlending,1,1),body:tbLayer(THREE.NormalBlending,2,2),core:tbLayer(THREE.NormalBlending,3,0)};TBL.orbA=tbOrbLayer(1.5,4);TBL.orbC=tbOrbLayer(0.55,5);TBL.L4=[TBL.halo,TBL.glow,TBL.body,TBL.core];}
  for(const L of [TBL.halo,TBL.glow,TBL.body,TBL.core])if(!L.parent){L.userData.keep=true;scene.add(L);}   // ล้างฉากตอนเริ่มเกม/เปลี่ยนแมปเอาเส้นออก → ใส่คืน (บั๊ก: สายฟ้าทุกเส้นหายทั้งเกม)
  let n=0;
  for(let i=TBA.length-1;i>=0;i--){const o=TBA[i];o.life-=dt;if(o.life<=0){TBA.splice(i,1);TBF.push(o);}}
  for(const o of TBA){
    o.rj-=dt;
    if(o.rj<=0){o.rj=0.035;
      for(let j=0;j<TBN;j++){const t=j/(TBN-1),e=(j===0||j===TBN-1)?0:o.amp*Math.sin(Math.PI*t);
        if(o.path){const f=t*(o.path.length-1),k=Math.floor(f),u=f-k,Pa=o.path[k],Pb=o.path[Math.min(o.path.length-1,k+1)];o.pts[j].lerpVectors(Pa,Pb,u);}
        else o.pts[j].lerpVectors(o.A,o.B,t);
        o.pts[j].x+=rnd(-e,e);o.pts[j].y+=rnd(-e,e);o.pts[j].z+=rnd(-e,e);}}
    const k=Math.min(1,o.life/o.max*2.2),tp=!!o.path;
    if(o.domePalette){
      const light=Math.min(1,k*o.gk),pal=o.domePalette;
      tbSet(0,o.w*6,pal.body,0.25*light);tbSet(1,o.w*4.6,pal.glow,0.82*light);tbSet(2,o.w*1.25,pal.body,light);tbSet(3,o.w*0.42,pal.core,light);tbWrite4(n,o.pts,true);
      n++;continue;
    }
    const bl=o.blu&&o.acc,fi=o.fir,au=Math.min(1,Math.max(0,(o.len-1)/3));
    {const P=o.pts[TBN>>1],cd=P?cam.position.distanceTo(P):9;o.gk=(o.gk0!==undefined?o.gk0:(o.gk0=o.gk))*Math.min(1,Math.max(0.12,(cd-1.2)/5))*(o.len>8?0.62:1);}   /* ผู้ใช้ 2026-11-12: เส้นที่ผ่านใกล้กล้อง (Dash) / เสาฟ้าผ่ายาว ไม่บานขาวเต็มจอ — ลดออร่า+เรือง ไม่ลดตัวเส้น */   /* ออร่ากว้างเฉพาะเส้นยาว — เส้นสั้นรอบตัวรวมกันไม่ขาวโพลน */
    tbSet(0,o.w*6,fi?TBC.fBody:bl?TBC.bBody:o.acc?TBC.acc:TBC.body,0.45*au*k*o.gk);   /* ออร่าสีทึบจางๆ ให้เห็นบนพื้นสว่าง (ผู้ใช้ 2026-11-12: BA ออร่าจางไป) */
    tbSet(1,o.w*(2.2+2.6*au),fi?TBC.fGlow:bl?TBC.bGlow:o.acc?TBC.accG:TBC.glow,(fi?.85:bl?.75:o.acc?.8:.95)*(0.45+0.55*au)*k*o.gk);tbSet(2,o.w*1.25,fi?TBC.fBody:bl?TBC.bBody:o.acc?TBC.acc:TBC.body,k);tbSet(3,o.w*(bl?.42:.6),fi?TBC.fCore:bl?TBC.bCore:o.acc?TBC.accC:o.gk<1?_tcc.copy(TBC.core).multiplyScalar(0.36+0.64*o.gk):TBC.core,k);tbWrite4(n,o.pts,tp);n++;
  }
  {let m=0;const PA=TBL.orbA.geometry.attributes,PC=TBL.orbC.geometry.attributes,seen=[];
    for(const o of TBA){if(!o.orb||m>=TBO_MAX)continue;const P=o.pts[0];if(seen.some(q=>q.distanceToSquared(P)<0.04))continue;seen.push(P);   // จุดเดียวกัน (ลำค้างจากปลายไม้) = ออร์บเดียว
      const k=Math.min(1,o.life/o.max*2.2),sz=Math.min(1.6,o.orb/0.14),bl=o.blu,ca=o.fir?TBC.fGlow:bl?TBC.bGlow:TBC.glow,cc=o.fir?TBC.fCore:bl?TBC.bCore:TBC.core;
      PA.position.setXYZ(m,P.x,P.y,P.z);PA.color.setXYZ(m,ca.r*k*.8*sz,ca.g*k*.8*sz,ca.b*k*.8*sz);PC.position.setXYZ(m,P.x,P.y,P.z);PC.color.setXYZ(m,cc.r*k*sz,cc.g*k*sz,cc.b*k*sz);m++;}
    for(const L of [TBL.orbA,TBL.orbC]){L.geometry.setDrawRange(0,m);L.visible=m>0;if(!L.parent)scene.add(L);const A=L.geometry.attributes;A.position.needsUpdate=A.color.needsUpdate=true;}}
  for(const L of [TBL.halo,TBL.glow,TBL.body,TBL.core]){const g=L.geometry;g.setDrawRange(0,n*(TBN-1)*6);L.visible=n>0;if(!n)continue;   // ส่งขึ้นการ์ดจอเฉพาะส่วนที่ใช้ (เดิมส่งทั้งก้อน 420 เส้น ≈ 280 KB ต่อชั้นทุกเฟรม)
    for(const A of [g.attributes.position,g.attributes.color]){A.clearUpdateRanges();A.addUpdateRange(0,n*TBN*2*A.itemSize);A.needsUpdate=true;}}
}
const LATER=[],STV=[],SBV=[],SDV=[],TSV=[],CLV=[];
// ตำแหน่งตัวเป้าในภาพตอนนี้ ('e12' = มอน/หุ่น, อื่น ๆ = ผู้เล่น) → [x,y,h อก] หรือ null
function stTgPos(tg){const v=VIEW.cur;if(!v||tg==null)return null;if(typeof tg==='string'&&tg[0]==='e'){const id=+tg.slice(1),e=v.E.find(q=>q.id===id);return e?[e.x,e.y,(e.h||0)+groundH(e.x,e.y)+1]:null;}
  const p=v.P.find(q=>q.id===tg);return p&&p.al!==false?[p.x,p.y,(p.z||0)+1.1]:null;}
// วัสดุกรงเล็บอัลติ (ใช้ร่วมกันทุกคน): ใบมีดเข้มเหลือบโลหะ • คมเหลืองไม่เรืองจัด • สนับมือโลหะเข้ม
// blades = จุดโคน/กลาง/ปลายของใบมีด 3 เล่มในพิกัดของไฟล์ (glTF: x, y=บน, z=หน้า) — ตรงกับ assets/src/fx_meshes_build.py
const STCLAW={dark:new THREE.MeshStandardMaterial({color:'#17140f',metalness:0.85,roughness:0.32,emissive:'#3a2a00',emissiveIntensity:0.35}),
  edge:new THREE.MeshBasicMaterial({color:'#ffc81e'}),metal:new THREE.MeshStandardMaterial({color:'#2a2621',metalness:0.9,roughness:0.4}),
  blades:[0,1,2].map(i=>{const x0=(i-1)*0.09,L=i===1?0.82:0.74,sp=(i-1)*0.16,P=t=>[x0+sp*t,-0.06-L*t*(1-0.18*t),0.02-0.55*t*t*L];   /* ปลายเล็บโค้งเข้าหาฝ่ามือ = คมหันลงตอนยื่นแขนตี (ผู้ใช้ 2026-11-10) */return [P(0.04),P(0.5),P(0.97)];})};
for(const k of ['dark','edge','metal'])STCLAW[k].userData.keep=true;
// ---------- รอยกรงเล็บ (อัลติสายฟ้า): รอยข่วน 3 เส้นโค้งปลายแหลมขนานกัน ตั้งขวางหน้าเรา ----------
// รอบปรับ 2026-10-19 (ผู้เล่นขอ "เข้มและมีเอฟเฟกต์สายฟ้า ไม่เรืองแสงเกิน"): ตัวรอยสีเข้มเกือบดำ + ขอบคมเหลืองบาง + แสงเรืองจางลง
// + สายฟ้าบางวิ่งไล่ตามแต่ละรอยระหว่างปาด และแลบออกปลายรอย • ปาดออกเร็วแล้วจาง
function clawGeo(R,arc,W,off){const N=18,pos=[],idx=[];
  for(let i=0;i<=N;i++){const t=i/N,th=-arc/2+arc*t,w=W*Math.pow(Math.sin(Math.PI*t),0.75)+0.004,cx=Math.cos(th),cy=Math.sin(th);
    pos.push(cx*(R+off)-cx*0,cy*(R+off),0, cx*(R+off-w),cy*(R+off-w),0);if(i){const q=i*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);return g;}
// x,y,h = จุดศูนย์กลางรอย (sim) • a = ทิศหันหน้า • R = ขนาดรอย (โลก) • rot = เอียงรอย (เรเดียน) • big = ใหญ่/หนา
function clawRakes(x,y,h,a,R,rot,big){
  const g=new THREE.Group();g.position.set(tx(x),h+GY(x,y),tz(y));g.rotation.order='YXZ';g.rotation.y=-a+Math.PI/2;g.rotation.z=rot;scene.add(g);g.updateMatrixWorld(true);
  const arc=big?1.5:1.25,W=(big?0.34:0.26)*R/2,gap=(big?0.42:0.32)*R/2,parts=[],paths=[];
  for(let k=-1;k<=1;k++){const off=k*gap,Rk=R*(1-Math.abs(k)*0.06);
    const glow=new THREE.Mesh(clawGeo(Rk,arc,W*1.8,off+W*0.4),new THREE.MeshBasicMaterial({color:hdr('#18b4ff',0.9),transparent:true,opacity:0.14,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
    const body=new THREE.Mesh(clawGeo(Rk,arc,W,off),new THREE.MeshBasicMaterial({color:'#03101c',transparent:true,opacity:0.9,depthWrite:false,side:THREE.DoubleSide}));
    const mid=new THREE.Mesh(clawGeo(Rk,arc,W*0.55,off-W*0.12),new THREE.MeshBasicMaterial({color:'#08304a',transparent:true,opacity:0.9,depthWrite:false,side:THREE.DoubleSide}));
    const edge=new THREE.Mesh(clawGeo(Rk,arc,W*0.16,off+0.004),new THREE.MeshBasicMaterial({color:'#8ff0ff',transparent:true,opacity:1,depthWrite:false,side:THREE.DoubleSide}));
    for(const m of [glow,body,mid,edge])m.position.set(-R*0.86,0,0.01*k);g.add(glow,body,mid,edge);parts.push(glow,body,mid,edge);
    // เส้นทางสายฟ้าตามรอยนี้ (จุดโลก 12 จุด ตามแนวกลางรอย)
    const P=[];for(let i=0;i<=11;i++){const th=-arc/2+arc*i/11,r=Rk+off-W*0.35;P.push(new THREE.Vector3(Math.cos(th)*r-R*0.86,Math.sin(th)*r,0.02*k).applyMatrix4(g.matrixWorld));}paths.push(P);}
  parts.forEach(m=>m.geometry.setDrawRange(0,0));
  CLV.push({g,parts,paths,age:0,rev:big?0.09:0.06,life:big?0.42:0.32,bt:0,big});
}
function updateClaws(dt){for(let i=CLV.length-1;i>=0;i--){const c=CLV[i];c.age+=dt;const k=Math.min(1,c.age/c.rev),n=Math.ceil(18*k)*6;
  const fade=Math.max(0,1-Math.max(0,c.age-c.rev)/(c.life-c.rev));
  c.parts.forEach((m,j)=>{m.geometry.setDrawRange(0,n);const base=j%4===0?0.1:j%4===3?1:0.94;m.material.opacity=base*fade;});
  c.g.scale.setScalar(1+0.12*Math.min(1,c.age/c.life));
  // สายฟ้าวิ่งตามรอย (เฉพาะส่วนที่ปาดถึงแล้ว) + แลบออกที่ปลายรอย
  c.bt-=dt;if(c.bt<=0&&fade>0.25){c.bt=0.03;for(const P of c.paths){const m=Math.max(3,Math.round(12*k)),Q=P.slice(0,m);tboltP(Q,0.045,c.big?0.06:0.05,0.035).gk=0.3;
      if(Math.random()<0.35){const e=simOf(Q[Q.length-1]);tbolt(e.x,e.y,e.h,e.x+rnd(-16,16),e.y+rnd(-16,16),e.h+rnd(-0.5,0.3),0.05,0,0.035).gk=0.3;}}}
  if(c.age>=c.life){scene.remove(c.g);c.parts.forEach(m=>{m.geometry.dispose();m.material.dispose();});CLV.splice(i,1);}}}
function later(d,fn){LATER.push({t:d,fn});}
function stFade(m,life,reveal=0){scene.add(m);STV.push({m,age:0,life,reveal,op:m.material.opacity});}
function stBeam(x,y,h,a,len,rad,col,op,nb){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,len*S3,12,1,true),new THREE.MeshBasicMaterial({color:nb?col:hdr(col,2),transparent:true,opacity:op,blending:nb?THREE.NormalBlending:THREE.AdditiveBlending,depthWrite:false}));
  m.rotation.order='YXZ';m.rotation.y=-a;m.rotation.z=Math.PI/2;m.position.set(tx(x+Math.cos(a)*len/2),h+GY(x,y),tz(y+Math.sin(a)*len/2));return m;
}
// จุดบนเปลือกทรงกลมรอบ (x,y,h) รัศมี R (หน่วย sim)
// โล่สายฟ้า: โดมแก้วทอง ขอบสว่าง (fresnel) + เส้นแสงแนวนอนไหลขึ้นลงเป็นคลื่นเรียบ ๆ (ไม่ใช่เส้นสุ่ม)
const STHIT={},STBASH={};   // STBASH[id]=[เวลา, ทิศที่ถูกดัน(เรเดียน), แรง] — โล่+Dash ชน: ทั้งเราและคนโดนเอนตัวถอยหลังตามแรงกระแทก
// โล่+Dash ชน (ผู้ใช้ 2026-11-16): ตัวเอนไปทางที่ถูกดัน (เร็ว) ค้างแป๊บ แล้วกลับ • โดมโล่ (o.stFx) ขยับถอยไปพร้อมตัว
function stBashLean(o,p,now){const B=STBASH[p.id];if(B&&B!==o.bashSeen){o.bashSeen=B;o.bashT0=now;}
  const bt=o.bashT0!==undefined?(now-o.bashT0)/1000:9;let e=0;
  if(bt>=0&&bt<0.26){const w=clamp(bt<0.04?bt/0.04:bt<0.11?1:1-(bt-0.11)/0.15,0,1);   // เข้ากับจังหวะเด้ง (0.08 วิ): โยกตามแรง → โล่หยุดเด้ง → กลับท่าปกติe=w*w*(3-2*w)*(B?B[2]:1);
    const fa=Math.atan2(Math.cos(o.g.rotation.y),Math.sin(o.g.rotation.y)),rel=(B?B[1]:fa+Math.PI)-fa,bk=-Math.cos(rel),sd=Math.sin(rel);   // ถูกดันไปทางหลัง = bk>0
    o.b.rotation.x-=0.45*e*bk;o.b.rotation.z-=0.3*e*sd;o.b.position.z-=0.1*e*bk;o.armR.rotation.x-=0.5*e*bk;o.armL.rotation.x-=0.5*e*bk;}
  if(o.stFx){const B2=B||[0,0];o.stFx.o.off=e>0?[Math.cos(B2[1])*9*e,Math.sin(B2[1])*9*e,-0.1*e]:null;}}
   // STHIT[id]=[เวลา ms, มุมที่โดน] — ระลอกบนโล่ตอนดูดดาเมจ
function shellPt(x,y,h,R,a,e){return [x+Math.cos(a)*R*Math.cos(e),y+Math.sin(a)*R*Math.cos(e),h+R*S3*Math.sin(e)];}
function stormReworkField(ev,pulse){
  const {x,y,h,r,g}=ev,life=pulse?.7:ev.t,height=pulse?.49:1;
  const col=g?'#32dfff':'#ffe515',bolt=g?tboltB:tbolt,R=r*S3;
  // round 2 (user 2026-11-28): dome must read clearly -> fresnel rim shell (normal blending), thicker bolts, branches burst out on landing
  const shell=new THREE.Mesh(new THREE.SphereGeometry(R,40,20,0,Math.PI*2,0,pulse||ev.floor?Math.PI/2:Math.PI),stShellMat(col));
  if(!pulse){stBranches(x,y,.3,r*1.5,g?'#31e0ff':undefined,12,.09,.3);stRing(x,y,h+GY(x,y),r,col,life,.05);FX.flashLight(x,y,h+1,col,2.5,10,.25);}
  shell.position.set(tx(x),h+GY(x,y),tz(y));shell.scale.y=height;
  stFade(shell,pulse?.46:life);
  if(!pulse){
    const core=new THREE.Mesh(new THREE.SphereGeometry(.37,12,8),new THREE.MeshBasicMaterial({color:hdr(col,2),transparent:true}));
    core.position.copy(shell.position);core.position.y+=.23;stFade(core,life);
  }
  for(let j=0;j<Math.ceil(life/.08);j++)later(j*.08,()=>{
    const scale=pulse?Math.min(1,.3+j*.52):1;
    if(pulse&&j<2){shell.scale.x=shell.scale.z=scale;shell.scale.y=height*scale;}
    for(let i=0;i<11;i++){
      const a=i*2.39996+j*.44,outer=i<6,e=(pulse||ev.floor?1:i%2?1:-1)*rnd(.12,1.25);
      const px=x+Math.cos(a)*r*scale*Math.cos(e),py=y+Math.sin(a)*r*scale*Math.cos(e);
      const ph=h+Math.sin(e)*R*height*scale;
      if(outer){
        const q=a+.56,ex=x+Math.cos(q)*r*scale*Math.cos(e+.15),ey=y+Math.sin(q)*r*scale*Math.cos(e+.15);
        bolt(px,py,ph,ex,ey,h+Math.sin(e+.15)*R*height*scale,.11,i%3===1?'#9fd8ff':0,.085,1);
      }else{
        bolt(x,y,h+(pulse?1.2:.23),px,py,ph,.12,i%3===1?'#9fd8ff':0,.075,1);
      }
    }
  });
}
function stormAllyBranchFx(ev){
  const {x,y,h,r,g}=ev,col=g?'#31e0ff':'#ffe327';
  stRing(x,y,h+GY(x,y),r,col,.5,.05);   // round 2: thin ring + small flash (the old glow ring + 4 m flash whited out the screen)
  FX.flashSprite(x,y,h+.15,col,.3,1.2,.12,1.1);
  burst(x,y,col,22,170,.36,2.4,{h:h+.18,vh:[.5,4],g:2});
  for(let i=0;i<20;i++){   // round 2: more, thicker branches
    const a=i*2.39996,reach=r*(.78+.22*Math.cos(i*7.3)**2);
    const path=Array.from({length:17},(_,j)=>{
      const f=j/16, angle=a+Math.sin(j*2.2+i)*.15*f, px=x+Math.cos(angle)*reach*f,py=y+Math.sin(angle)*reach*f;
      return new THREE.Vector3(tx(px),h+GY(px,py)+.08+Math.sin(Math.PI*f)*(.25+(i%4)*.33),tz(py));
    });
    for(let j=1;j<=9;j++)later(j*.034+i%3*.011,()=>{
      const f=j/9,to=Math.max(1,Math.round(16*f)),width=lerp(.7,.2,clamp((f-.4)/.6,0,1));
      const from=Math.max(0,to-Math.round(16*width));
      tboltP(path.slice(from,to+1),.1,i%4===1?.07:.11,.05,i%4===1?'#9fd8ff':undefined).gk=.22;
    });
  }
}
function updateStormV(dt){
  for(let i=LATER.length-1;i>=0;i--){const L=LATER[i];L.t-=dt;if(L.t<=0){LATER.splice(i,1);try{vfxOnce(L.fn);}catch(e){}}}
  stormWaveBurstTick(dt);stShellTick(dt);stormOrbGlobalTick(dt);nkGlobalTick(dt);stRingTick(dt);updateBolts(dt);updateClaws(dt);updateClawFX(dt);stormMarkTick(dt);
  for(let i=STV.length-1;i>=0;i--){const v=STV[i];v.age+=dt;
    const fade=v.reveal?Math.max(0,(v.age-v.reveal)/(v.life-v.reveal)):v.age/v.life;
    v.m.material.opacity=v.op*Math.max(0,1-fade);
    if(v.reveal){const g=v.m.geometry;g.setDrawRange(0,Math.ceil(g.index.count/6*Math.min(1,v.age/v.reveal))*6);}
    if(v.grow)v.m.scale.multiplyScalar(1+v.grow*dt);
    if(v.age>=v.life){scene.remove(v.m);v.m.geometry.dispose();v.m.material.dispose();STV.splice(i,1);}}
  for(let i=SBV.length-1;i>=0;i--){const b=SBV[i];if(b.s){b.t+=dt;const T=stTgPos(b.tg)||[b.x2,b.y2,groundH(b.x2,b.y2)+1],k=Math.min(1,b.t/b.max),u=0.2/b.max,dl=Math.hypot(T[0]-b.s[0],T[1]-b.s[1])||1,fw=Math.min(36,dl*0.3),A=[b.s[0]+(T[0]-b.s[0])/dl*fw,b.s[1]+(T[1]-b.s[1])/dl*fw,b.s[2]+1.8];let q;
      if(k<u){const e=1-Math.pow(1-k/u,2);q=[lerp(b.s[0],A[0],e),lerp(b.s[1],A[1],e),lerp(b.s[2],A[2],e)];}   // ลอยขึ้น + เลื่อนออกหน้า (ไม่ลอยค้างหน้ากล้อง)
      else{const e=(k-u)/(1-u),C=[lerp(A[0],T[0],0.35),lerp(A[1],T[1],0.35),A[2]+1.4],w=1-e;q=[w*w*A[0]+2*w*e*C[0]+e*e*T[0],w*w*A[1]+2*w*e*C[1]+e*e*T[1],w*w*A[2]+2*w*e*C[2]+e*e*T[2]];}   // โค้งลงไล่ตัวเป้า
      if(b.fx){b.fx.x=q[0];b.fx.y=q[1];b.fx.h=q[2];}if(k>=1){if(b.fx)fxStop(b.fx);SBV.splice(i,1);}continue;}
    b.t+=dt;const k=Math.min(1,b.t/b.max);
    if(b.axis){
      if(k>=1){SBV.splice(i,1);continue;}
      b.g.position.lerpVectors(b.start,b.end,k).addScaledVector(b.axis,-b.length*k);
      stormDomeSpearFX(b.g,b.power,b.length,b.t*1000);
      continue;
    }
    const x=lerp(b.x,b.x2,k),y=lerp(b.y,b.y2,k),h=lerp(b.h,b.h2,k);
    b.g.position.set(tx(x),h+GY(x,y),tz(y));for(let j=0;j<3;j++)PARTS.push({x:x+rnd(-8,8),y:y+rnd(-8,8),h:h+rnd(-0.3,0.3),vx:0,vy:0,vh:rnd(-0.5,0.5),life:0.3,max:0.3,col:j?'#ffd000':'#ffffff',size:rnd(2.5,4),g:0});
    if(Math.random()<0.8){const a1=rnd(0,6.283),e1=rnd(-1,1),R=b.R||16,q=shellPt(x,y,h,R,a1,e1),q2=shellPt(x,y,h,R,a1+rnd(1,2.5),-e1);tbolt(q[0],q[1],q[2],q2[0],q2[1],q2[2],0.05,0,0.08);}
    if(k>=1){scene.remove(b.g);SBV.splice(i,1);}}
  for(let i=SDV.length-1;i>=0;i--){
    const d=SDV[i];d.t-=dt;
    if(d.t<=0){for(const m of [d.m,d.w,d.pit,...d.rings]){scene.remove(m);m.geometry.dispose();m.material.dispose();}for(const s of d.streams||[])trailStop(s.trail);SDV.splice(i,1);continue;}
    const age=d.max-d.t,sink=1-Math.pow(1-clamp(age/0.095,0,1),3);
    d.spear.position.copy(d.entry).addScaledVector(d.axis,-DOME_SPEAR_LEN+0.64*sink);
    stormDomeSpearFX(d.spear,1,DOME_SPEAR_LEN,age*1000);
    d.m.material.opacity=0.095+0.045*Math.sin(performance.now()/60);d.w.material.opacity=0.32*Math.min(1,d.t*3);d.m.rotation.y+=dt*0.8;d.w.rotation.y-=dt*1.4;
    stormDomeFieldFX(d,age);
    stormDomeFloorPullFX(d,age);
    LREQ.push({x:d.entry.x,y:d.entry.y+0.45,z:d.entry.z,col:'#ffd23a',int:2.5,dist:12});
    // พื้นพลังงานยุบเข้ากลาง: วงซ้อนหดจากขอบเข้าหากลางวนไปเรื่อยๆ + หลุมมืดตรงกลาง
    {const tt=(d.max-d.t);for(const r of d.rings){const k=1-((tt*0.9+r.userData.ph)%1);r.scale.setScalar(Math.max(0.02,d.r*S3*k));r.material.opacity=0.36*(1-k*0.3)*Math.min(1,d.t*3);}
      d.pit.scale.setScalar(d.r*S3*(0.15+0.25*Math.min(1,tt/d.max)));d.pit.material.opacity=0.35*Math.min(1,d.t*3);d.m.scale.set(1,1-0.25*Math.min(1,tt/d.max),1);}
  }
  // วงรูนเตือนฟ้าผ่าสามครั้ง: หมุน + ขีดรูนหุบเข้ากลางก่อนแต่ละครั้ง + วาบตอนฟ้าผ่า
  for(let i=TSV.length-1;i>=0;i--){const v=TSV[i];v.age+=dt;if(v.tgt){const k=Math.min(1,dt*10),p=v.g.position;p.x+=(tx(v.tgt[0])-p.x)*k;p.z+=(tz(v.tgt[1])-p.z)*k;p.y+=(v.tgt[2]+0.07+GY(v.tgt[0],v.tgt[1])-p.y)*k;}
    /* วงเลื่อนหาศัตรู (host ส่ง tsmv) */const U=v.g.userData,T=[0.6,1.1,1.6];let nx=T.find(t=>t>v.age),prev=[0,...T].filter(t=>t<=v.age).pop()||0;
    if(nx===undefined){v.g.visible=v.age<1.85;if(v.age>=1.85){scene.remove(v.g);v.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});U.mats.forEach(m=>m.dispose());TSV.splice(i,1);}continue;}
    const conv=clamp((v.age-prev)/(nx-prev),0,1),now=performance.now();
    v.g.rotation.y=v.age*1.6;U.mats[0].opacity=0.75+0.25*Math.sin(now/60);U.mats[1].opacity=0.12+0.2*conv;
    U.inner.scale.setScalar(Math.max(0.05,1-conv*0.95));U.mats[2].opacity=0.4+0.6*conv;
    U.runes.forEach(r=>{const an=r.userData.a,rr=lerp(0.85,0.12,conv);r.position.set(Math.cos(an)*rr,0.01,Math.sin(an)*rr);r.rotation.z=-an;r.scale.set(1,1+conv*2,1);});}
}
// ภาพเฉพาะตัวสายฟ้า + อาการ Shock ของทุกคน (โคลงตัว ไม่สั่นกล้อง)
const _ev=new THREE.Vector3();
// จุดบนร่าง (พิกัดใน o.b) สำหรับสายฟ้าวิ่งทั่วตัว
const GODPTS=[[0,1.95,0.05],[0.12,1.8,0.12],[-0.12,1.8,0.12],[0,1.5,0.18],[0.25,1.45,0],[-0.25,1.45,0],[0,1.2,0.2],[0.2,1.1,0],[-0.2,1.1,0],[0,0.9,0.15],[0.12,0.55,0.05],[-0.12,0.55,0.05],[0.12,0.1,0.08],[-0.12,0.1,0.08],[0,1.3,-0.2],[0.4,1.15,0.1],[-0.4,1.15,0.1]];

function bWorld(o,x,y,z){_ev.set(x,y,z);o.b.localToWorld(_ev);return simOf(_ev);}
// แขนปาดกรงเล็บ + รอยข่วนตามปลายใบมีด 3 เล่ม (ผู้ใช้ 2026-10-20: "รอยต้องตามกรงเล็บตอนปาด")
// รอบ 2026-10-21 (ผู้ใช้ส่งรูปตัวอย่าง): รอยข่วน = เส้นเรืองบางเรียวหัวท้าย ขนานกัน 3 เส้น (แกนขาว + ฟุ้งเหลือง) + ประกายเม็ดเล็กโปรยตามรอย
// n 0 = แขนขวาปาดเฉียงลง • 1 = แขนซ้าย • 2 = สองแขนฟาดลงจากบน • 3 = สองแขนกวาดแนวนอนขวา→ซ้าย (ท่าเสริม; รอยกวาดใหญ่ = storm/claw_sweep ใน bind.json)
function stormClawStop(o){
  for(const T of o.clSw?.tr||[]){if(T.h)trailStop(T.h);trailStop(T.g);}
  o.clSw=null;
}
// รอยกรงเล็บอัลติ (ผู้ใช้ 2026-11-11): คม 3 เส้นโค้ง หนากลางแหลมปลาย สีไซแอน ค้าง ~0.15 วิ แล้วแตกเป็นประกาย + สายฟ้าแลบตามรอย
// เส้นวิ่งตามผิวทรงกระบอกรอบตัวที่รัศมีระยะตี: n0 ขวาบน→ล่าง • n1 ซ้ายตะปบกลับ (แนวนอน) • n4/n5 รอย X (ซ้ายแล้วขวา) ใหญ่กว่า
const CLAWFX=[];
function stormClawRangeFX(ev,h){
  const n=ev.n,big=n>=4,r=(ev.r??GODL.v.clawR)*S3,arc=ev.arc??0.96,ox=tx(ev.x),oz=tz(ev.y),oy=GY(ev.x,ev.y)+h;
  // เส้นทาง: [มุมข้างเริ่ม,มุมข้างจบ,สูงเริ่ม,สูงจบ] (มุมข้าง + = ขวาของผู้เล่น)
  const PATH={0:[0.55,-0.2,1.15,-0.85],1:[0.75,-0.75,0.05,0.25],4:[-0.8,0.8,1.25,-0.9],5:[0.8,-0.8,1.25,-0.9]}[n]||[-0.5,0.5,1,-1];
  const N=22,lines=3,g=new THREE.Group(),meshes=[],paths=[];
  const yaw=-ev.a;
  for(let L=0;L<lines;L++){
    const off=(L-1)*(big?0.42:0.34),W=big?0.3:0.26;
    const P=[];
    for(let j=0;j<=N;j++){const u=j/N,ang=lerp(PATH[0],PATH[1],u)*arc,y=lerp(PATH[2],PATH[3],u)*(big?1.15:1);
      const rr=r*(0.5+0.12*Math.sin(Math.PI*u));P.push([Math.cos(ang*0.75)*rr,y,Math.sin(ang*0.75)*rr]);}
    // เลื่อนเส้นขนานตามแนวตั้งฉากกับเส้นบนผิวกระบอก
    const pos=[],posC=[],idx=[];
    for(let j=0;j<=N;j++){const q=P[j],a0=P[Math.max(0,j-1)],a1=P[Math.min(N,j+1)];
      const T=new THREE.Vector3(a1[0]-a0[0],a1[1]-a0[1],a1[2]-a0[2]).normalize(),R=new THREE.Vector3(q[0],0,q[2]).normalize(),Nm=new THREE.Vector3().crossVectors(T,R).normalize();
      const u=j/N,tp=Math.pow(Math.sin(Math.PI*u),0.75),c=new THREE.Vector3(q[0],q[1],q[2]).addScaledVector(Nm,off);
      P[j]=[c.x,c.y,c.z];
      const w=W*tp,wc=W*0.28*tp;
      pos.push(c.x+Nm.x*w,c.y+Nm.y*w,c.z+Nm.z*w,c.x-Nm.x*w,c.y-Nm.y*w,c.z-Nm.z*w);
      posC.push(c.x+Nm.x*wc,c.y+Nm.y*wc,c.z+Nm.z*wc,c.x-Nm.x*wc,c.y-Nm.y*wc,c.z-Nm.z*wc);
      if(j){const k=j*2;idx.push(k-2,k-1,k,k-1,k+1,k);}}
    for(const [arr,col,op,add] of [[pos,'#00294a',0.82,0],[pos,hdr('#00b4ff',1.15),0.7,1],[posC,'#dffcff',1,1]]){
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));geo.setIndex(idx);geo.setDrawRange(0,0);
      const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));
      m.userData.op=op;m.renderOrder=add?5:4;g.add(m);meshes.push(m);}
    paths.push(P);
  }
  g.position.set(ox,oy,oz);g.rotation.y=yaw;scene.add(g);
  CLAWFX.push({g,meshes,paths,age:0,rev:big?0.08:0.06,hold:0.15,life:big?0.42:0.34,big,bt:0,burst:0,N});
}
function updateClawFX(dt){
  for(let i=CLAWFX.length-1;i>=0;i--){const c=CLAWFX[i];c.age+=dt;
    const k=Math.min(1,c.age/c.rev),cnt=Math.ceil(c.N*k)*6,end=c.rev+c.hold,fade=c.age<end?1:Math.max(0,1-(c.age-end)/(c.life-end));
    for(const m of c.meshes){m.geometry.setDrawRange(0,cnt);m.material.opacity=m.userData.op*fade;}
    c.g.updateMatrixWorld(true);
    const wp=(q)=>simOf(_tw.set(q[0],q[1],q[2]).applyMatrix4(c.g.matrixWorld));
    // ระหว่างค้าง: สายฟ้าสั้นแลบตามรอย
    c.bt-=dt;if(c.bt<=0&&c.age<end){c.bt=0.035;const was=TBLUE;TBLUE=1;try{for(const P of c.paths){const m=Math.max(3,Math.round(P.length*k)),Q=P.slice(0,m).filter((_,j)=>j%3===0).map(q=>_ev.set(q[0],q[1],q[2]).applyMatrix4(c.g.matrixWorld).clone());if(Q.length>=2)tboltP(Q,0.05,c.big?0.05:0.035,0.06).gk=0.3;}}finally{TBLUE=was;}}
    // หมดช่วงค้าง: รอยแตกเป็นประกาย
    if(!c.burst&&c.age>=end){c.burst=1;for(const P of c.paths)for(let j=1;j<P.length;j+=2){const q=wp(P[j]);
      PARTS.push({x:q.x,y:q.y,h:q.h,vx:rnd(-60,60),vy:rnd(-60,60),vh:rnd(-0.5,1.6),life:0.35,max:0.35,col:Math.random()<0.5?'#e6fcff':'#2fd6ff',size:rnd(1.2,2.4),g:0.8});}}
    if(c.age>=c.life){scene.remove(c.g);for(const m of c.meshes){m.geometry.dispose();m.material.dispose();}CLAWFX.splice(i,1);}}
}
function stormClawSwipe(o,dt){const S=o.clSw,n=S.n,emp=n>=3;S.t+=dt;const k=Math.min(1,S.t/S.dur),e=1-Math.pow(1-k,2.2),R=o.armR,L=o.armL;
  // ผู้ใช้ 2026-11-11: โน้มตัวพุ่ง มือขวาตะปบบน→ล่าง แล้วมือซ้ายตะปบกลับ • Special = รอย X ซ้ายแล้วขวา
  if(n===0){R.rotation.x=lerp(-3.0,-0.35,e);R.rotation.z=lerp(-0.35,0.35,e);}
  else if(n===1){L.rotation.x=lerp(-1.35,-1.55,e);L.rotation.z=lerp(-1.0,1.25,e);R.rotation.x=-0.35;R.rotation.z=0.35;}
  else if(n===3){R.rotation.x=L.rotation.x=-1.45;R.rotation.z=lerp(-1.7,1.1,e);L.rotation.z=lerp(-0.9,1.7,e);}
  else if(n===4){L.rotation.x=lerp(-2.9,-0.4,e);L.rotation.z=lerp(1.1,-1.0,e);}
  else{R.rotation.x=lerp(-2.9,-0.4,e);R.rotation.z=lerp(-1.1,1.0,e);L.rotation.x=-0.4;L.rotation.z=-1.0;}
  // [บิดตอนง้าง, บิดตอนตามแรง, โน้มหน้าสุด, เอียงข้าง, ย่อ, ก้าวขา]
  {const P=({0:[-0.3,0.35,0.5,0.1,0.12,1],1:[-0.55,0.65,0.42,-0.12,0.12,0.8],3:[0.95,-1.05,0.22,-0.1,0.16,0.7],4:[0.7,-0.8,0.5,-0.18,0.16,1],5:[-0.8,0.9,0.55,0.18,0.18,1]})[n]||[0,0,0.3,0,0.1,0.8],
    w=k<0.08?k/0.08:k>0.8?1-(k-0.8)/0.2:1,bell=Math.sin(Math.min(1,e*1.15)*Math.PI);
    o.b.rotation.y=lerp(P[0],P[1],e)*w;o.b.rotation.x+=(0.18+P[2]*bell)*w;o.b.rotation.z=P[3]*bell*w;o.bz=1;o.b.position.y-=P[4]*bell*w;
    if((o.vsp||0)<0.6){o.legs[1].rotation.x=-0.5*P[5]*bell*w;o.legs[0].rotation.x=0.35*P[5]*bell*w;}}
  const act=n===3?o.claws:(n===0||n===5)?[o.claws[0]]:[o.claws[1]],B=STCLAW.blades;
  if(!S.tr){
    S.tr=[];
    for(const c of act)for(const b of (emp?[0,1,2]:[1])){
      const g=trailNew({col:emp?'#3fd0ff':'#43dfff',col2:emp?'#1478ff':'#0a91bc',w:emp?0.2:0.095,life:emp?0.36:0.15,k:emp?1.1:0.7});
      const h=emp?trailNew({col:'#e6fcff',col2:'#bdf2ff',w:0.065,life:0.32,k:2.2}):null;
      S.tr.push({c,b,g,h});
    }
  }
  if(k<1){
    o.g.updateMatrixWorld(true);
    for(const T of S.tr){
      const q0=B[T.b][1],q1=B[T.b][2],ex=emp?0.7:0.16;
      _tw.set((q1[0]+(q1[0]-q0[0])*ex)*(emp?1.7:1),q1[1]+(q1[1]-q0[1])*ex,q1[2]+(q1[2]-q0[2])*ex);
      T.c.localToWorld(_tw);
      trailPoint(T.g,_tw.x,_tw.y,_tw.z);
      if(T.h)trailPoint(T.h,_tw.x,_tw.y,_tw.z);
    }
    if(emp){
      for(const T of S.tr){
        const P=T.h.pts;
        if(P.length<2)continue;
        const p=P[Math.max(0,P.length-1-((Math.random()*6)|0))],q=simOf(_tw.set(p.x,p.y,p.z));
        PARTS.push({x:q.x+rnd(-5,5),y:q.y+rnd(-5,5),h:q.h+rnd(-0.12,0.12),vx:rnd(-35,35),vy:rnd(-35,35),vh:rnd(-0.3,1.2),life:0.32,max:0.32,col:Math.random()<0.5?'#bdf8ff':'#26d9ff',size:rnd(1,2),g:0.6});
      }
      S.bt=(S.bt||0)-dt;
      if(S.bt<=0){
        S.bt=0.05;
        const T=S.tr[(Math.random()*S.tr.length)|0],P=T.h.pts.slice(-6).map(p=>new THREE.Vector3(p.x,p.y,p.z));
        if(P.length>=3)tboltP(P,0.035,0.05,0.03).gk=0.3;
      }
    }
  }
  if(S.t>=S.dur+0.04)stormClawStop(o);
}

function stormAllyMarkTexture(){
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  const ctx=cv.getContext('2d');
  ctx.beginPath();
  for(const [x,y] of [[70,11],[35,72],[58,70],[48,119],[96,51],[72,54],[83,16]])ctx.lineTo(x,y);
  ctx.closePath();
  ctx.lineJoin='round';ctx.strokeStyle='#443318';ctx.lineWidth=8;ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.shadowColor='#ffffff';ctx.shadowBlur=13;ctx.fill();
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}

let stormAllyMarkMats;
function stormAllyMarkGlyph(o,p,now){
  const M=p.stam;
  if(!M){if(o.stAllyGlyph)o.stAllyGlyph.visible=false;return;}
  if(!stormAllyMarkMats){
    const map=stormAllyMarkTexture();
    stormAllyMarkMats=['#ffe632','#5cf5ff'].map(color=>new THREE.SpriteMaterial({map,color,transparent:true,depthWrite:false,toneMapped:false}));
  }
  if(!o.stAllyGlyph){o.stAllyGlyph=new THREE.Sprite(stormAllyMarkMats[0]);o.g.add(o.stAllyGlyph);}
  const glyph=o.stAllyGlyph,left=M[0];
  glyph.material=stormAllyMarkMats[M[1]?1:0];
  glyph.position.set(0,1.35,.39);
  if(p.br){_tw.setFromMatrixColumn(cam.matrixWorld,0).multiplyScalar(.3);o.g.getWorldPosition(_ev).add(_tw);_ev.y+=1.35;o.g.worldToLocal(glyph.position.copy(_ev));}   // Burning number on the body too: mark moves right of it (the number moves left, js/35)
  glyph.visible=left>.45||Math.sin(now/42)>.05;
  glyph.scale.setScalar(1.05+Math.sin(now/(left<.7?42:105))*.08);
}
const STBEAM={twist:.4,rz:-.47,pk:1};window.STBEAM=STBEAM;   // Storm beam pose (rz = arm swing that puts the hand on the aim line; tune with a studio probe)
function stormFX(o,p,pz,now,dt){
  if(o.stAllyGlyph)o.stAllyGlyph.visible=false;stormMarkArea(o,p,pz,now);   // Lightning Mark v2: no chest glyph, crackle round the body

  stBashLean(o,p,now);
  if((p.fm|0)&16){o.b.rotation.z+=Math.sin(now/22)*0.2;o.b.rotation.x+=Math.sin(now/31)*0.08;}
  const M=p.sm;
  stormCape(o,!!(M?.[3]&4));
  if(!M){if(o.sOrbs)o.sOrbs.forEach(q=>q.visible=false);if(o.railC)o.railC.visible=false;if(o.godG)o.godG.visible=false;if(o.godEyes)o.godEyes.forEach(e=>e.visible=false);if(o.stG)o.stG.visible=false;if(o.stFx){fxStop(o.stFx);o.stFx=null;}if(o.stDFx){fxStop(o.stDFx);o.stDFx=null;}if(o.stDFx2){fxStop(o.stDFx2);o.stDFx2=null;}if(o.claws)o.claws.forEach(c=>c.visible=false);return;}
  const f=M[3]|0,isMe=p.id===NET.myId,god=!!(f&4);
  // ลำสายฟ้า (กดค้าง): สายฟ้าหนาจากปลายไม้ไปทุกเป้าที่ล็อก
  const bmT=f&1&&!god?(M[7]||[]):[];   // ล็อกเป้าแล้ว = ลำหลักวิ่งเข้าหาเป้า ไม่พุ่งตรงไปข้างหน้าอีก (ผู้ใช้ 2026-11-10)
  if(f&1&&!god&&!bmT.length){if(!o.bmFx)o.bmFx=fxPlay('storm/beam_b',{x:p.x,y:p.y,h:pz,follow:p.id});}else if(o.bmFx){fxStop(o.bmFx);o.bmFx=null;}
  if(!(f&1)||god)o.stBmK=0;
  if(f&1&&!god){
    // ท่ายิงลำแสงแบบดวลในหนัง (Priori Incantatem): แขนขวายื่นตรงเกร็ง มือซ้ายจับข้อมือประคอง ตัวเอนหลังต้านแรง ไหล่ขวาออก ขากาง • สั่นตลอด
    {const tr=Math.sin(now/31)*0.06+Math.sin(now/53)*0.035;
     if(stanceOf(o)?.fx==='stormArc'){o.stBmK=Math.min(1,(o.stBmK||0)+dt*9);const k=_cs(o.stBmK);   // user 2026-11-25: twist so the right shoulder leads, right hand reaches forward, held while firing; left arm back-down
       // round 2 (user 2026-11-28): the hand points where you aim: smaller twist, arm swung back onto the aim line (STBEAM.rz measured), raised/lowered with the camera pitch
       const aimP=p.id===NET.myId?clamp(pitch-.3,-.9,.9)*STBEAM.pk:0;
       o.armR.rotation.x=lerp(o.armR.rotation.x,-1.35+aimP+tr,k);o.armR.rotation.z=lerp(o.armR.rotation.z,STBEAM.rz+tr*.5,k);o.armL.rotation.x=lerp(o.armL.rotation.x,.7,k);o.armL.rotation.z=lerp(o.armL.rotation.z,.4,k);
       o.b.rotation.y=lerp(o.b.rotation.y,STBEAM.twist+Math.sin(now/260)*.04,k);o.b.rotation.x-=.04*k;o.b.position.y-=.04*k;o.faW=Math.max(o.faW||0,0);o.readyElbowR=.02;}
     else{o.armR.rotation.x=-1.5+tr;o.armR.rotation.z=-0.05+tr*0.5;o.armL.rotation.x=-1.3+tr;o.armL.rotation.z=-0.42;
      o.b.rotation.y=0.28+Math.sin(now/260)*0.08;o.b.rotation.x-=0.1+Math.sin(now/170)*0.03;o.b.position.y-=0.05;}   // ยิงลำค้าง: ตัวโยกต้านแรง ไม่นิ่ง
     if((o.vsp||0)<0.6){o.legs[1].rotation.x=-0.3;o.legs[0].rotation.x=0.25;o.legs[1].rotation.z=0.12;o.legs[0].rotation.z=-0.12;}}
    o.bmT=(o.bmT||0)-dt;
    if(o.bmT<=0){o.bmT=0.05;o.tip.getWorldPosition(_pw);const q=simOf(_pw),T=M[7]||[];
      if(T.length)for(const t of T){tbolt(q.x,q.y,q.h,t[0]+rnd(-5,5),t[1]+rnd(-5,5),t[2]+rnd(-0.2,0.3),0.07,0,0.13,Math.random()<0.12?1:0);   // ลำหลักเข้าเป้า กิ่งน้อยลง
        for(let j=0;j<4;j++)PARTS.push({x:t[0]+rnd(-6,6),y:t[1]+rnd(-6,6),h:t[2]+rnd(-0.3,0.3),vx:rnd(-90,90),vy:rnd(-90,90),vh:rnd(0,4),life:0.22,max:0.22,col:j%2?'#ffd000':'#ffffff',size:rnd(1.8,2.8),g:6});}
      else if(Math.random()<.5){const a=(p.a||0)+rnd(-0.45,0.45),d=rnd(55,100);tbolt(q.x,q.y,q.h,q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,q.h+rnd(-0.6,0.4),0.06,0,0.1,0);}   // ไม่มีเป้า: กิ่งรอบปลายไม้น้อยลง
      LREQ.push({abs:1,x:_pw.x,y:_pw.y,z:_pw.z,col:'#ffd23a',int:2.5,dist:8});}
    o.bmS=(o.bmS||0)-dt;if(o.bmS<=0){o.bmS=0.4;snd('zap',{x:p.x,y:p.y,vol:isMe?0.35:0.2});}
  }
  // ยิงครั้งถัดไปเป็นสายฟ้าสามเหลี่ยม: ประกายเหลืองที่ปลายไม้
  if(M[1]&&!god&&Math.random()<0.5){o.tip.getWorldPosition(_pw);const q=simOf(_pw);PARTS.push({x:q.x+rnd(-4,4),y:q.y+rnd(-4,4),h:q.h,vx:rnd(-20,20),vy:rnd(-20,20),vh:rnd(0.5,2),life:0.3,max:0.3,col:Math.random()<0.5?'#ffd000':'#ffffff',size:2.4,g:-1});}
  // โล่สายฟ้า: เปลือกสายฟ้าแตกแขนงล้อมตัว สีเหลืองตลอด ยิ่งดูดมากยิ่งแลบถี่
  // โล่สายฟ้า = ไฟล์เอฟเฟกต์ VFX Studio (ผู้ใช้ 2026-11-16): bind.json loop:stsh = assets/fx/storm/shield.fx.json (โดมแก้วทอง + เส้นแสงสุ่ม) เล่นวนตามตัวตอนโล่เปิด
  //   โดนตี (efx sthit) = loop:stsh_hit (สายฟ้าวิ่งรอบผิวโดม + โดมแฟลชสว่าง) • อย่าปรับ k ของโล่ (k สูง = ขาวทั้งจอ)
  // โล่สายฟ้า (ผู้ใช้ 2026-11-16): f&32 = ยังมีประจุ Dash ชน → โล่เต็มขนาด + สายฟ้าวิ่งรอบโล่ตลอด (Dash อยู่ = สายฟ้าเพิ่มอีกชุด)
  //   ชนแล้ว (f&2 ไม่มี 32) → สายฟ้าหาย, โล่หรี่ลงและหดเหลือ ~0.72 (ยังใหญ่กว่าหัว)
  {const fn=f&2?fxLoopName('stsh'):null,used=!!(f&2)&&!(f&32);
    if(fn){if(o.stFx&&o.stFxUsed!==used){fxStop(o.stFx);o.stFx=null;}
      if(!o.stFx){o.stFx=fxPlay(fn,{x:p.x,y:p.y,h:pz,follow:p.id,aim:false,s:used?0.72:1});o.stFxUsed=used;}
      if(used&&o.stFx){o.stFx.k=0.6;if(o.stFx.P)o.stFx.P.k=0.6;}}
    else if(o.stFx){fxStop(o.stFx);o.stFx=null;}
    const dn=f&2&&f&32?fxLoopName('stsh_dash'):null;
    if(dn){if(!o.stDFx)o.stDFx=fxPlay(dn,{x:p.x,y:p.y,h:pz,follow:p.id,aim:false});if(p.ds&&!p.d2){if(!o.stDFx2)o.stDFx2=fxPlay(dn,{x:p.x,y:p.y,h:pz,follow:p.id,aim:false,s:1.08});}else if(o.stDFx2){fxStop(o.stDFx2);o.stDFx2=null;}}
    else{if(o.stDFx){fxStop(o.stDFx);o.stDFx=null;}if(o.stDFx2){fxStop(o.stDFx2);o.stDFx2=null;}}
    if(f&2){o.shield.visible=false;LREQ.push({x:tx(p.x),y:pz+1.2,z:tz(p.y),col:'#ffd23a',int:(used?0.7:1.4)+(p.ds&&!p.d2&&!used?1:0)+(STHIT[p.id]&&now-STHIT[p.id][0]<300?0.8:0),dist:8});}}
  if(o.stG)o.stG.visible=false;
  // Dash: สายฟ้าหนาหุ้มตัว + เงาติดตา + ร่องสายฟ้าแตกกิ่งที่จางเร็ว
  if(p.ds&&!p.d2){const pv=o.dPrev||[p.x,p.y];
    {const a1=rnd(0,6.283),q=shellPt(p.x,p.y,pz+0.3,20,a1,rnd(-0.3,0.3)),q2=shellPt(p.x,p.y,pz+2,20,a1+rnd(2,4),rnd(-0.3,0.3));(god?tboltB:tbolt)(q[0],q[1],q[2],q2[0],q2[1],q2[2],0.06,0,0.08).gk=0.4;}   // ผู้ใช้ 2026-11-12: สายฟ้าหุ้มตัวน้อยลง ไม่รวมกันเป็นก้อนขาว
    if(Math.hypot(p.x-pv[0],p.y-pv[1])>4)(god?tboltB:tbolt)(pv[0],pv[1],pz+1+rnd(-0.4,0.4),p.x,p.y,pz+1+rnd(-0.4,0.4),0.22,0,0.1,2).gk=0.6;
    if(!o.dFl||now-o.dFl>60){o.dFl=now;FX.flashSprite(p.x,p.y,pz+1.1,(god?'#38dfff':'#ffd23a'),0.32,1.0,0.1,1.2);}   // ผู้ใช้ 2026-11-12: เดิมสร้างแฟลช 1.9 ทุกเฟรม ซ้อนกันเป็นลูกแสงขาวบังตัว
    LREQ.push({x:tx(p.x),y:pz+1,z:tz(p.y),col:(god?'#38dfff':'#ffd23a'),int:1.4,dist:7});}
  o.dPrev=[p.x,p.y];
  // ร่างเทพสายฟ้า (รอบปรับ 2026-10-19: กรงเล็บเข้มจากไฟล์ Blender + สายฟ้าวิ่งตามใบมีดตลอด • ตาแบบเดกุ: ตาสว่าง + สายฟ้าลากเป็นหางออกด้านข้าง/หลัง • ลดแสงเรือง)
  if(god){TBLUE=1;try{
    if(!o.godG){o.godG=new THREE.Sprite(glowMat('#2ec8ff',0.26));o.godG.material.userData.keep=true;o.godG.position.y=1.2;o.g.add(o.godG);}
    o.godG.visible=true;o.godG.scale.set(1.3+0.1*Math.sin(now/90),2.1+0.15*Math.sin(now/70),1);
    // สายฟ้าวิ่งรอบร่างระหว่างที่ซ่อนผ้าคลุม
    for(let j=0;j<2;j++){const A=GODPTS[(Math.random()*GODPTS.length)|0],B=GODPTS[(Math.random()*GODPTS.length)|0];if(A===B)continue;const wA=A[1]<1.4?2.4:1.5,wB=B[1]<1.4?2.4:1.5,a=bWorld(o,A[0]*wA,A[1],A[2]*wA+0.05),b=bWorld(o,B[0]*wB,B[1],B[2]*wB+0.05);tbolt(a.x,a.y,a.h,b.x,b.y,b.h,0.05,0,0.07).gk=0.5;}
    if(o.godUp>0){o.godUp-=dt;o.armR.rotation.x=-3.05;o.armR.rotation.z=-0.1;}
    // ดวงตาแบบเดกุ: แกนตาขาวเหลืองเล็กคม + หางสายฟ้าลากจากหางตาออกไปด้านข้าง-หลัง (ตามตำแหน่งย้อนหลังของตา ยิ่งขยับยิ่งยาว) + สายฟ้าแลบสั้นจากตา
    if(!o.godEyes){o.godEyes=[-1,1].map(sd=>{const e=new THREE.Sprite(glowMat('#bff4ff',1.6));e.material.userData.keep=true;e.scale.setScalar(0.11);e.position.set(sd*0.085,1.865,0.24);o.b.add(e);
        const c=new THREE.Mesh(new THREE.SphereGeometry(0.03,8,6),new THREE.MeshBasicMaterial({color:'#eafcff'}));c.scale.set(1.5,0.8,0.6);e.userData.core=c;c.position.set(sd*0.085,1.865,0.245);o.b.add(c);return e;});o.eyeH=[[],[]];}
    o.godEyes.forEach(e=>{e.visible=e.userData.core.visible=true;e.scale.setScalar(0.1+0.03*Math.random());});
    [-1,1].forEach((sd,i)=>{const e=bWorld(o,sd*0.085,1.865,0.24),H=o.eyeH[i];_tw.set(tx(e.x),e.h+GY(e.x,e.y),tz(e.y));H.unshift(_tw.clone());if(H.length>9)H.length=9;
      // หางตา: เริ่มที่ตา แล้วโค้งออกข้างและไปด้านหลัง (ต่อให้ยืนนิ่งก็ยังเห็น) — หนา ทึบ แสงเรืองน้อย
      const side=_tt.set(sd,0,0).applyQuaternion(o.g.quaternion).clone(),back=_tv.set(0,0,-1).applyQuaternion(o.g.quaternion).clone(),P=[];
      for(let k=0;k<H.length;k++){const u=k/8,q=H[k].clone().addScaledVector(side,0.07+u*0.38+0.03*Math.sin(now/45+k)).addScaledVector(back,u*0.55);q.y+=u*0.12+0.025*Math.sin(now/30+k*1.7);P.push(q);}
      if(P.length>=3)tboltP(P,0.035,0.085,0.035).gk=0.35;
      // แลบซิกแซกจากตาออกด้านข้าง (ยาวขึ้น ชัดขึ้น)
      if(Math.random()<0.7){const e2=bWorld(o,sd*rnd(0.7,1.15),1.865+rnd(-0.06,0.2),rnd(-0.35,0.05));tbolt(e.x,e.y,e.h,e2.x,e2.y,e2.h,0.05,0,0.075,Math.random()<0.3?1:0).gk=0.35;}});
    // สายฟ้าด้านหลังชี้ขึ้นเฉียง 45°
    if(Math.random()<0.5){const bk=bWorld(o,0,1.55,-0.28);for(const [sx,sy,sz] of [[-0.7,2.35,-0.95],[0.7,2.35,-0.95],[0,2.6,-1.05]]){const e=bWorld(o,sx+rnd(-0.08,0.08),sy+rnd(-0.08,0.08),sz);tbolt(bk.x,bk.y,bk.h,e.x,e.y,e.h,0.05,0,0.1,Math.random()<0.3?1:0).gk=0.6;}}
    // หางสายฟ้า: ตามตำแหน่งย้อนหลัง พริ้ว/สั่น
    {_tw.set(0,0.95,-0.3);o.b.localToWorld(_tw);const H=o.tailH||(o.tailH=[]);H.unshift(_tw.clone());if(H.length>14)H.length=14;
      if(H.length>=4){const P=H.map((v,i)=>v.clone().add(_tv.set(Math.sin(now/70+i*0.9)*0.06*i,Math.sin(now/90+i)*0.05*i-0.03*i,Math.cos(now/80+i*0.7)*0.06*i)));
        // หางยื่นออกไปด้านหลังเสมอแม้ยืนนิ่ง
        const back=_tt.set(0,0,-1).applyQuaternion(o.g.quaternion);for(let i=0;i<P.length;i++)P[i].addScaledVector(back,0.09*i);
        tboltP(P,0.04,0.2,0.05).gk=0.6;}}
    // กรงเล็บ: สนับมือ + ใบมีดโค้ง 3 เล่มสีเข้ม คมเหลือง (ไฟล์ mesh_storm_claw) — ไฟล์ยังไม่มา = กรงเล็บกรวยจากโค้ดชั่วคราว
    if(o.claws&&o.claws.fb&&MODELS.ready.get('mesh_storm_claw')){o.claws.forEach(c=>{c.parent.remove(c);disposeTree(c);});o.claws=null;}
    if(!o.claws){const file=!!MODELS.ready.get('mesh_storm_claw');if(!file&&!MODELS.fail.has('mesh_storm_claw'))loadModel('mesh_storm_claw');
      o.claws=[o.armR,o.armL].map((A,ai)=>{const g=new THREE.Group();g.position.set(0,-0.66,0.02);
        if(file){const m=modelInst('mesh_storm_claw');m.traverse(q=>{if(!q.isMesh)return;q.castShadow=true;q.receiveShadow=false;const nm=(q.material&&q.material.name)||'';
            q.material=nm.includes('edge')?STCLAW.edge:nm.includes('metal')?STCLAW.metal:STCLAW.dark;});
          m.scale.setScalar(0.95);g.add(m);}
        else{const bm=new THREE.MeshBasicMaterial({color:'#2a2418'}),cm=new THREE.MeshBasicMaterial({color:'#ffc400'});
          for(let i=0;i<3;i++){const bl=new THREE.Mesh(new THREE.ConeGeometry(0.05,0.85,4),bm);bl.position.set((i-1)*0.09,-0.4,0.08);bl.rotation.set(Math.PI+0.45,0,(i-1)*0.42);bl.scale.z=0.35;g.add(bl);
            const cr=new THREE.Mesh(new THREE.ConeGeometry(0.02,0.7,4),cm);cr.position.copy(bl.position);cr.rotation.copy(bl.rotation);g.add(cr);}}
        A.add(g);return g;});o.claws.fb=!file;}
    o.claws.forEach(c=>{c.visible=true;for(const m of c.children)m.visible=false;});   // กรงเล็บ = สายฟ้าล้วน (ผู้ใช้ 2026-11-10: ไม่เอากรงเล็บเหล็ก) — เก็บกลุ่มไว้ใช้ตำแหน่งใบมีด
    // วงออร่าสายฟ้ารอบตัว 3 วง เอียงคนละมุม หมุนช้า (ตกแต่ง)
    o.auraT=(o.auraT||0)-dt;if(o.auraT<=0){o.auraT=.05;for(let r=0;r<3;r++){const yy=[.55,1.15,1.75][r],R=[.62,.5,.4][r],tl=[.35,-.3,.2][r],sp=now*[.0016,-.0021,.0027][r],P=[];
      for(let k=0;k<=18;k++){const an=sp+k/18*6.283,lx=Math.cos(an)*R,lz=Math.sin(an)*R,ly=yy+lz*Math.sin(tl);_tw.set(lx,ly,lz*Math.cos(tl));o.g.localToWorld(_tw);P.push(_tw.clone());}
      tboltP(P,.06,.045,.025).gk=.55;}}
    if(o.clLunge>0){o.clLunge-=dt;const q=Math.sin(Math.max(0,o.clLunge)/0.12*Math.PI);o.b.rotation.x+=0.42*q;o.bz=1;}   // โน้มตัวพุ่ง 40 ก่อนข่วน
    if(o.clSw)stormClawSwipe(o,dt);
    else{o.b.rotation.x+=0.14+Math.sin(now/280)*0.035;o.b.rotation.y=Math.sin(now/520)*0.16;o.b.position.y-=0.05;o.armR.rotation.z-=0.18+Math.sin(now/240)*0.05;o.armL.rotation.z+=0.18+Math.sin(now/260)*0.05;}   // ร่างเทพ: ยืนหลังค่อมแบบสัตว์ล่า โยกตัวไปมา กางกรงเล็บ
    if(o.wandG)o.wandG.visible=false;o.tip.visible=false;
    // สายฟ้าวิ่งไปตามใบมีดตลอดเวลา (โคน → กลาง → ปลาย) + ประกายกระโดดข้ามปลายใบมีด — บาง ทึบ แสงเรืองน้อย
    o.clawT=(o.clawT||0)-dt;
    if(o.clawT<=0){o.clawT=0.03;
      for(const c of o.claws){const B=STCLAW.blades,mir=1,cw=(q)=>{_tw.set(q[0]*mir*0.95,q[1]*0.95,q[2]*0.95);c.localToWorld(_tw);return _tw;};
        for(let j=0;j<3;j++){const b=B[j],P=b.map(q=>cw(q).clone());tboltP(P,0.05,0.07,0.025).gk=0.9;}   // ใบมีดสายฟ้า 3 เล่มต่อมือ หนาพอเห็นรูปกรงเล็บ
        if(Math.random()<0.35){const i1=(Math.random()*3)|0,i2=(i1+1+((Math.random()*2)|0))%3,q1=simOf(cw(B[i1][2])),q2=simOf(cw(B[i2][2]));tbolt(q1.x,q1.y,q1.h,q2.x,q2.y,q2.h,0.05,0,0.03).gk=0.3;}
        if(Math.random()<0.25){const q=simOf(cw(B[(Math.random()*3)|0][2]));tbolt(q.x,q.y,q.h,q.x+rnd(-12,12),q.y+rnd(-12,12),q.h-rnd(0.2,0.6),0.05,0,0.04).gk=0.3;}}}
    // ร่องรอยสายฟ้าตามทางเดิน
    const lp=o.gLast||[p.x,p.y];if(Math.hypot(p.x-lp[0],p.y-lp[1])>18){tbolt(lp[0],lp[1],pz+0.12,p.x,p.y,pz+0.12,0.35,0,0.1,1).gk=0.6;o.gLast=[p.x,p.y];}else if(!o.gLast)o.gLast=[p.x,p.y];
    for(let i=0;i<2;i++)PARTS.push({x:p.x+rnd(-14,14),y:p.y+rnd(-14,14),h:pz+rnd(0,2.4),vx:rnd(-15,15),vy:rnd(-15,15),vh:rnd(1,3),life:rnd(0.3,0.5),max:0.5,col:i?'#7fe6ff':'#ffffff',size:rnd(1.6,2.6),g:-1.5});
    LREQ.push({x:tx(p.x),y:pz+1.5,z:tz(p.y),col:'#4cc8ff',int:2.2,dist:10});
  }finally{TBLUE=0;}}else{if(o.clSw)stormClawStop(o);if(o.godG)o.godG.visible=false;if(o.godEyes)o.godEyes.forEach(e=>{e.visible=false;e.userData.core.visible=false;});if(o.eyeH)o.eyeH=[[],[]];if(o.claws){o.claws.forEach(c=>c.visible=false);if(o.wandG&&!o.wandG.visible&&!p.fr)o.wandG.visible=true;o.tip.visible=true;}o.tailH=null;o.gLast=null;}
  // เส้นสายฟ้า: ชูไม้ขึ้น 0.3 วิ แล้วกดลง 0.2 วิ
  if(f&8){if(!o.slOn)o.slOn=now;const el=(now-o.slOn)/1000;o.armR.rotation.x=el<0.3?lerp(-0.4,-3.05,el/0.3):lerp(-3.05,-0.8,Math.min(1,(el-0.3)/0.2));o.armR.rotation.z=-0.1;
    o.tip.getWorldPosition(_pw);const q=simOf(_pw);for(let i=0;i<2;i++)PARTS.push({x:q.x+rnd(-5,5),y:q.y+rnd(-5,5),h:q.h,vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(-1,2),life:0.25,max:0.25,col:i?(god?'#23d9ff':'#ffd000'):'#ffffff',size:2.6,g:0});
    if(el<0.3&&Math.random()<0.5)(god?tboltB:tbolt)(q.x+rnd(-6,6),q.y+rnd(-6,6),q.h+4,q.x,q.y,q.h,0.06,0,0.12);}
  else o.slOn=0;
  // Railgun: ยืนนิ่ง • เส้นนำทางเหลืองแกนขาวลอยกลางอากาศ — หัวนำวิ่งออกไปก่อน (0.25 วิ) แล้วเส้นค้างรอยิง • วงเวทหน้าไม้
  const R=M[6];
  if(false&&f&16&&R){   // replaced by the lightning bow (js/68-storm-bow.js)
    if(!o.rlOn)o.rlOn=now;const el=(now-o.rlOn)/1000,a=R[0],len=R[2],k=1-Math.max(0,R[1])/(R[3]||0.8),g=Math.min(1,el/0.25);
    o.tip.getWorldPosition(_pw);const q=simOf(_pw),ex=q.x+Math.cos(a)*len*g,ey=q.y+Math.sin(a)*len*g,P=[];
    for(let i=0;i<8;i++){const t=i/7;_tw.set(tx(lerp(q.x,ex,t)),q.h+GY(q.x,q.y),tz(lerp(q.y,ey,t)));P.push(_tw.clone());}
    tboltP(P,0.03,0.05+0.06*k,0.015);
    FX.flashSprite(ex,ey,q.h,'#fff7b0',0.9,0.6,0.05,2.2);
    if(!o.railC){o.railC=new THREE.Mesh(new THREE.RingGeometry(0.5,0.72,6),new THREE.MeshBasicMaterial({color:'#ffd000',transparent:true,opacity:0.9,depthWrite:false,side:THREE.DoubleSide}));scene.add(o.railC);(o.g.userData.extra||(o.g.userData.extra=[])).push(o.railC);}
    o.railC.visible=true;o.railC.position.set(tx(p.x+Math.cos(a)*40),pz+1.25+GY(p.x,p.y),tz(p.y+Math.sin(a)*40));o.railC.rotation.set(0,-a+Math.PI/2,now/120);o.railC.scale.setScalar(0.8+0.7*k);
    if(Math.random()<0.6){const c=simOf(o.railC.position),an=rnd(0,6.283);tbolt(c.x+Math.cos(an)*rnd(8,16),c.y+Math.sin(an)*rnd(8,16),c.h+rnd(-0.6,0.6),c.x,c.y,c.h,0.05,0,0.06);}
    o.armR.rotation.x=-1.55;o.armL.rotation.x=-1.4;o.armL.rotation.z=0.4;
  }else{o.rlOn=0;if(o.railC)o.railC.visible=false;}
  // ออร์บสายฟ้าคู่: ลูกบอลที่ก่อจากสายฟ้า แกนขาว สายฟ้าหนาพันรอบ สั่นตลอด
  const n=M[5]|0;
  if(n>0||o.sOrbs){
    if(!o.sOrbs){o.sOrbs=[0,1].map(()=>{const g=new THREE.Group(),a1=new THREE.Sprite(glowMat('#ffc400',0.8)),a2=new THREE.Sprite(glowMat('#fff7d0',1.6));a1.material.userData.keep=true;a2.material.userData.keep=true;a1.scale.setScalar(1.05);a2.scale.setScalar(0.36);a1.material.opacity=0.3;a2.material.opacity=0.55;g.add(a1,a2);o.g.add(g);return g;});}   // ผู้ใช้ 2026-11-12: ไม่ใช่ก้อนแสงขาว → แสงจางเล็ก ตัวออร์บคือวงสายฟ้าที่ช็อตตัวเอง
    o.sOrbs.forEach((g,i)=>{g.visible=i<n;if(!g.visible)return;const sd=i?1:-1;
      if(g.userData.cyan!==god){
        g.userData.cyan=god;
        g.children[0].material=glowMat(god?'#24daff':'#ffc400',0.8);
        g.children[1].material=glowMat(god?'#bdf8ff':'#fff7d0',1.6);
        g.children.forEach(s=>s.material.userData.keep=true);g.children[0].material.opacity=0.3;g.children[1].material.opacity=0.55;
      }
      g.position.set(sd*0.65+rnd(-0.04,0.04),1.95+Math.sin(now/260+i*2)*0.12+rnd(-0.04,0.04),-0.55+rnd(-0.04,0.04));
      g.getWorldPosition(_pw);const c=simOf(_pw);
      // วงสายฟ้า: โค้งตามผิวทรงกลมรัศมี ~0.5 ม. ครั้งละเส้น ไม่ถี่ (ไม่ใช่หลายเส้นทับกันจนขาว)
      g.userData.bt=(g.userData.bt||0)-dt;
      if(g.userData.bt<=0){g.userData.bt=rnd(0.035,0.06);
        _tv.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();_tt.set(1,0,0);if(Math.abs(_tv.x)>0.8)_tt.set(0,1,0);_ts.crossVectors(_tv,_tt).normalize();_tt.crossVectors(_tv,_ts);
        const was=TBLUE;TBLUE=god?1:was;try{for(let r=0;r<2;r++){const R=rnd(0.42,0.55),a0=rnd(0,6.283),span=rnd(1.8,3),P=[];   // ขนาดเท่าเดิม (~1 ม.) แต่เส้นน้อย
          if(r){_tv.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();_tt.set(0,1,0);if(Math.abs(_tv.y)>0.8)_tt.set(1,0,0);_ts.crossVectors(_tv,_tt).normalize();_tt.crossVectors(_tv,_ts);}
          for(let j=0;j<8;j++){const an=a0+span*j/7;P.push(new THREE.Vector3().copy(_pw).addScaledVector(_ts,Math.cos(an)*R).addScaledVector(_tt,Math.sin(an)*R));}
          tboltP(P,0.08,0.045,0.04);}}finally{TBLUE=was;}}});
  }
}
// UI Storm: ไอคอน Lightning stack ขนาดใหญ่ขึ้นอยู่ใต้เป้าเล็ง; Dash gauge แยกไปทางขวา
const STHUD={prev:0,fl:[0,0,0,0,0],flow:[],t:performance.now(),dprev:3,dfl:[0,0,0]};
// ---- Lightning Mark target pick HUD (user 2026-12-01) ----
// While picking (me.sta = tenths of a second left): above the skill card = [ALLY / LMB] [SELF / RMB] [CANCEL / skill key] + time bar, card glows
// yellow • aim assist: the friend nearest the crosshair (within SMKP.R px, in range) gets 4 yellow chevrons + "READY" under them, and its id
// goes to the host as INPUT.mkT (js/08 stormAllyMarkAim uses it on left click)
const SMKP={el:null,card:null,tgt:null,R:150};
function smkPickTarget(me,cxX,cxY){const V=VIEW.cur;if(!V)return null;let best=null,bd=SMKP.R;   // tm = real team (same rule as the host)
  for(const q of V.P){if(q.id===me.id||!q.al||q.dn||q.tm!==me.tm||q.stam)continue;
    if(Math.hypot(q.x-me.x,q.y-me.y)>STMARK.v.len)continue;
    const s=toScreen(q.x,(q.z||0)+1.1,q.y);if(!s)continue;const d=Math.hypot(s[0]-cxX,s[1]-cxY);if(d<bd){bd=d;best={q,s};}}
  return best;}
// 4-way < > brackets round a body at (x,y,h): shared by Lightning Mark (yellow) and Nature's Vine Hook aim assist (green)
function aimBrackets(X,Y,H,col,txt){const top=toScreen(X,H+1,Y),bot=toScreen(X,H-1.1,Y),s=toScreen(X,H,Y);if(!s)return;
  const h=clamp(top&&bot?Math.abs(bot[1]-top[1])*.62:40,18,140),w=h*.62,k=1+.05*Math.sin(performance.now()/120),c=Math.max(6,h*.16);
  cx.save();cx.lineWidth=2.6;cx.lineJoin=cx.lineCap='round';cx.shadowColor='rgba(0,0,0,.7)';cx.shadowBlur=4;cx.strokeStyle=col;
  const chev=(px,py,dx,dy)=>{const ox=-dy,oy=dx;cx.beginPath();cx.moveTo(px+ox*c-dx*c,py+oy*c-dy*c);cx.lineTo(px,py);cx.lineTo(px-ox*c-dx*c,py-oy*c-dy*c);cx.stroke();};
  chev(s[0]-w*k,s[1],-1,0);chev(s[0]+w*k,s[1],1,0);chev(s[0],s[1]-h*k,0,-1);chev(s[0],s[1]+h*k,0,1);
  if(txt){cx.font='600 12px Kanit,sans-serif';cx.textAlign='center';cx.fillStyle=col;cx.fillText(txt,s[0],s[1]+h*k+c+14);}cx.restore();}
function smkPickDraw(x,y,me){
  const T=smkPickTarget(me,x,y);SMKP.tgt=T?T.q.id:null;INPUT.mkT=SMKP.tgt||0;
  if(!T)return;const q=T.q,top=toScreen(q.x,(q.z||0)+2.1,q.y),bot=toScreen(q.x,(q.z||0),q.y);
  const h=clamp(top&&bot?Math.abs(bot[1]-top[1])*.62:40,18,140),w=h*.62,cX=T.s[0],cY=T.s[1],k=1+.05*Math.sin(performance.now()/120),c=Math.max(6,h*.16);
  cx.save();cx.lineWidth=2.6;cx.lineJoin=cx.lineCap='round';cx.shadowColor='rgba(0,0,0,.7)';cx.shadowBlur=4;cx.strokeStyle='#ffd21a';
  const chev=(px,py,dx,dy)=>{const ox=-dy,oy=dx;cx.beginPath();cx.moveTo(px+ox*c-dx*c,py+oy*c-dy*c);cx.lineTo(px,py);cx.lineTo(px-ox*c-dx*c,py-oy*c-dy*c);cx.stroke();};   // tip points outward
  chev(cX-w*k,cY,-1,0);chev(cX+w*k,cY,1,0);chev(cX,cY-h*k,0,-1);chev(cX,cY+h*k,0,1);
  cx.font='600 12px Kanit,sans-serif';cx.textAlign='center';cx.fillStyle='#ffd21a';cx.fillText('READY',cX,cY+h*k+c+14);cx.restore();}   // READY under the brackets (the name tag sits on top)
const SMKP_ICO={   // small line icons: ally = a person inside the same yellow < > brackets you see on the friend • self = you with a bolt • X = cancel
  mL:'<svg width="15" height="20" viewBox="0 0 22 30"><path d="M11 2.6A8.4 8.4 0 0 0 2.6 11v1.6H11z" fill="#ffd21a"/><rect x="1.5" y="1.5" width="19" height="27" rx="9.5" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M11 1.5v11.1M1.5 12.6h19" stroke="#fff" stroke-width="1.8"/></svg>',
  mR:'<svg width="15" height="20" viewBox="0 0 22 30"><path d="M11 2.6A8.4 8.4 0 0 1 19.4 11v1.6H11z" fill="#ffd21a"/><rect x="1.5" y="1.5" width="19" height="27" rx="9.5" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M11 1.5v11.1M1.5 12.6h19" stroke="#fff" stroke-width="1.8"/></svg>',
  al:'<svg width="24" height="22" viewBox="0 0 34 30"><g fill="none" stroke="#ffd21a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 11l-4 4 4 4M28 11l4 4-4 4M13 4l4-3 4 3M13 26l4 3 4-3"/></g><circle cx="17" cy="10.5" r="3.6" fill="#fff"/><path d="M10.5 22.5c0-4.6 2.9-7.2 6.5-7.2s6.5 2.6 6.5 7.2z" fill="#fff"/></svg>',
  me:'<svg width="22" height="22" viewBox="0 0 30 30"><circle cx="15" cy="8" r="5" fill="#fff"/><path d="M4.5 28c0-7 4.7-11 10.5-11s10.5 4 10.5 11z" fill="#fff"/><path d="M16.6 16.5l-4.2 6h3.2l-1.6 5.3 5-6.8h-3.3l1.9-4.5z" fill="#ffd21a" stroke="#3a2a00" stroke-width=".6"/></svg>',
  x:'<svg width="13" height="13" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9.5" fill="#e8352b"/><path d="M6.4 6.4l7.2 7.2M13.6 6.4l-7.2 7.2" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/></svg>'};
function smkPickDom(me){
  const S=STMARK,on=!!(me&&me.sta);let ci=null;
  let key='';if(on){const s=mySlots(me).find(s=>s[1]&&s[1].id===S.id);ci=s?s[3]:null;key=s?h4Key(s[0]):'';}
  const card=ci!=null?[...document.querySelectorAll(`.h4Cd[data-ci="${ci}"],.hmS[data-ci="${ci}"]`)].find(e=>e.offsetParent):null;
  if(SMKP.card&&SMKP.card!==card)SMKP.card.classList.remove('smkOn');
  if(!on){INPUT.mkT=0;SMKP.tgt=null;}
  if(!on||!card){if(SMKP.el)SMKP.el.hidden=true;SMKP.card=null;return;}
  let el=SMKP.el;
  if(!el){const st=document.createElement('style');st.textContent=`#smkPick{position:fixed;transform:translate(-50%,-100%);z-index:30;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:3px;font:600 9px Kanit,sans-serif;letter-spacing:.06em;color:#fff;text-shadow:0 1px 2px #000}
#smkPick .row{display:flex;gap:10px;padding:5px 9px 4px;background:rgba(10,12,24,.6);border:1px solid rgba(255,210,26,.5);border-radius:8px}
#smkPick .col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;opacity:.85}#smkPick svg{display:block}#smkPick .key{min-width:15px;height:15px;padding:0 3px;box-sizing:border-box;border:1.5px solid #fff;border-radius:3px;font:700 9px/12px Kanit,sans-serif;text-align:center}
#smkPick.hasT .cF{opacity:1;color:#ffd21a}#smkPick .tb{width:100%;height:3px;background:rgba(255,255,255,.15);border-radius:2px;overflow:hidden}#smkPick .tb i{display:block;height:100%;background:#ffd21a}
.smkOn{outline:2px solid #ffd21a;outline-offset:3px;box-shadow:0 0 18px rgba(255,210,26,.8)!important;border-radius:10px}`;document.head.appendChild(st);
    el=document.createElement('div');el.id='smkPick';
    el.innerHTML=`<div class="row"><div class="col cF">${SMKP_ICO.al}${SMKP_ICO.mL}</div><div class="col cM">${SMKP_ICO.me}${SMKP_ICO.mR}</div><div class="col cX">${SMKP_ICO.x}<b class="key"></b></div></div><div class="tb"><i></i></div>`;
    document.body.appendChild(el);SMKP.el=el;}
  card.classList.add('smkOn');SMKP.card=card;el.hidden=false;{const kb=el.querySelector('.key');if(kb.textContent!==key)kb.textContent=key;}
  const r=card.getBoundingClientRect();el.style.left=(r.left+r.width/2)+'px';el.style.top=(r.top-10)+'px';
  el.querySelector('.tb i').style.width=clamp(me.sta/(S.v.wait*10)*100,0,100).toFixed(1)+'%';
  el.classList.toggle('hasT',!!SMKP.tgt);}
function drawStormHud(x,y,M){
  const now=performance.now(),dt=Math.min(0.1,(now-STHUD.t)/1000);STHUD.t=now;
  const god=!!(M[3]&4),color=(gold,cyan)=>god?cyan:gold;
  const n=M[0]|0;if(n>STHUD.prev)for(let i=STHUD.prev;i<n&&i<5;i++){STHUD.fl[i]=0.35;STHUD.flow.push({i,t:0});}STHUD.prev=n;
  const bolt=(cx0,cy0,s)=>{cx.beginPath();cx.moveTo(cx0+4*s,cy0-12*s);cx.lineTo(cx0+0.5*s,cy0-4*s);cx.lineTo(cx0+5*s,cy0-5*s);cx.lineTo(cx0+0.2*s,cy0+1.5*s);cx.lineTo(cx0+2.5*s,cy0+0.5*s);cx.lineTo(cx0-4*s,cy0+12*s);cx.lineTo(cx0-2*s,cy0+4*s);cx.lineTo(cx0-6*s,cy0+5*s);cx.lineTo(cx0-1.2*s,cy0-2.5*s);cx.lineTo(cx0-4.5*s,cy0-1.8*s);cx.lineTo(cx0+1*s,cy0-10*s);cx.closePath();};
  const boltGlint=(cx0,cy0,s)=>{cx.beginPath();cx.moveTo(cx0+1.4*s,cy0-9*s);cx.lineTo(cx0-1.2*s,cy0-3*s);cx.lineTo(cx0+1.3*s,cy0-3.5*s);cx.lineTo(cx0-1.8*s,cy0+3*s);};
  const y0=y+67,gap=22;
  cx.save();
  // ประกายวิ่งตามแนวแถวไปเติมไอคอนที่เพิ่งได้
  for(let j=STHUD.flow.length-1;j>=0;j--){const f=STHUD.flow[j];f.t+=dt;const k=clamp(f.t/0.22,0,1),sx=x+(f.i===0?-2.85:(f.i-3))*gap,ex=x+(f.i-2)*gap,px=lerp(sx,ex,k),py=y0-Math.sin(k*Math.PI)*3;
    cx.shadowColor=color('#fff27a','#58e6ff');cx.shadowBlur=8;cx.strokeStyle=color('rgba(255,213,46,0.95)','rgba(45,218,255,0.95)');cx.lineWidth=1.5;cx.lineCap='round';cx.beginPath();cx.moveTo(sx,y0);cx.lineTo((sx+px)*0.5,y0-3);cx.lineTo(px,py);cx.stroke();
    cx.fillStyle='#ffffff';cx.beginPath();cx.moveTo(px,py-2.8);cx.lineTo(px+2.2,py);cx.lineTo(px,py+2.8);cx.lineTo(px-2.2,py);cx.closePath();cx.fill();cx.shadowBlur=0;
    if(k>0.9){cx.strokeStyle=color('rgba(255,244,170,0.9)','rgba(168,244,255,0.9)');cx.lineWidth=1;for(let a=0;a<4;a++){const an=a*Math.PI/2;cx.beginPath();cx.moveTo(ex+Math.cos(an)*3,y0+Math.sin(an)*3);cx.lineTo(ex+Math.cos(an)*6,y0+Math.sin(an)*6);cx.stroke();}}
    if(k>=1)STHUD.flow.splice(j,1);}
  for(let i=0;i<5;i++){
    const on=i<n,fl=STHUD.fl[i]=Math.max(0,STHUD.fl[i]-dt),s=1+fl*0.65;
    let bx=x+(i-2)*gap,by=y0;
    if(on){bx+=rnd(-0.65,0.65);by+=rnd(-0.65,0.65);}
    bolt(bx,by,1.18*s);
    if(on){cx.shadowColor=color('#ffbd16','#22caff');cx.shadowBlur=11+fl*30;const grad=cx.createLinearGradient(bx,by-14*s,bx,by+14*s);grad.addColorStop(0,color('#fff5cf','#dcfbff'));grad.addColorStop(0.25,color('#ffd52e','#54e7ff'));grad.addColorStop(0.68,color('#ffad08','#10acee'));grad.addColorStop(1,color('#ffe36a','#78edff'));cx.fillStyle=grad;cx.fill();cx.lineWidth=1.25;cx.strokeStyle=color('#c46d08','#087ca6');cx.stroke();cx.shadowBlur=0;
      // เส้นไฮไลต์ขาวคม ๆ ตามแนวสายฟ้า อิงภาพอ้างอิง
      boltGlint(bx,by,1.18*s);cx.lineCap='round';cx.lineJoin='round';cx.lineWidth=1.1*s;cx.strokeStyle=color('rgba(255,249,225,0.95)','rgba(224,250,255,0.95)');cx.stroke();
      if(Math.random()<0.42){const a=rnd(0,6.283);cx.strokeStyle=color('rgba(255,250,200,0.98)','rgba(151,243,255,0.98)');cx.lineWidth=1.2;cx.beginPath();cx.moveTo(bx,by);cx.lineTo(bx+Math.cos(a)*10+rnd(-1,1),by+Math.sin(a)*10);cx.lineTo(bx+Math.cos(a)*16,by+Math.sin(a)*16+rnd(-1,1));cx.stroke();}}
    else{cx.fillStyle='rgba(68,65,58,0.85)';cx.fill();cx.lineWidth=1;cx.strokeStyle='rgba(22,20,18,0.9)';cx.stroke();}
  }
  // ยิงครั้งถัดไป = สายฟ้าสามเหลี่ยม
  if(M[1]){const tx0=x-3*gap-8,ty0=y0;cx.beginPath();cx.moveTo(tx0-5,ty0-6);cx.lineTo(tx0+6,ty0);cx.lineTo(tx0-5,ty0+6);cx.closePath();cx.shadowColor=color('#fff27a','#58e6ff');cx.shadowBlur=8;cx.fillStyle=color('#fff27a','#58e6ff');cx.fill();cx.shadowBlur=0;}
  // ชาร์จ Dash แบบ Tracer: แถบโค้ง 3 ช่องแยกออกไปทางขวา ไม่ซ้อนกับแถว Lightning stack
  // ใช้ Dash แล้วหายจากบนลงล่าง (ชาร์จที่ i สูงอยู่บน) • ฟื้นจากล่างขึ้นบน
  const dc=M[2]||0,full=Math.floor(dc+1e-6);if(full>STHUD.dprev)for(let i=STHUD.dprev;i<full&&i<3;i++)STHUD.dfl[i]=0.3;STHUD.dprev=full;
  const hx=x+62,hy=y,R=42,seg=0.5,gp=0.09,a0=-(seg*3+gp*2)/2;
  const zig=(s0,len,amp,rr0)=>{const n=Math.max(3,Math.round(len/0.045));const P=[];cx.beginPath();for(let j=0;j<=n;j++){const an=s0+len*j/n,rr=(rr0||R)+(j&&j<n?rnd(-amp,amp):0);const px=hx+Math.cos(an)*rr,py=hy+Math.sin(an)*rr;P.push([px,py,an]);j?cx.lineTo(px,py):cx.moveTo(px,py);}return P;};
  cx.lineCap='round';cx.lineJoin='round';
  for(let i=0;i<3;i++){const pos=2-i,s0=a0+pos*(seg+gp),k=clamp(dc-i,0,1),fl=STHUD.dfl[i]=Math.max(0,STHUD.dfl[i]-dt);
    cx.beginPath();cx.arc(hx,hy,R,s0,s0+seg);cx.lineWidth=9;cx.strokeStyle='rgba(0,0,0,0.5)';cx.stroke();
    cx.beginPath();cx.arc(hx,hy,R,s0,s0+seg);cx.lineWidth=5.5;cx.strokeStyle=color('rgba(58,40,24,0.85)','rgba(17,50,67,0.85)');cx.stroke();
    if(k>0){const on=k>=1,st=on?s0:s0+seg*(1-k),len=seg*k;   // กำลังฟื้น = เติมจากปลายล่างขึ้น
      if(on){cx.shadowColor=color('#fff27a','#58e6ff');cx.shadowBlur=12+fl*26;}
      const P=zig(st,len,on?3.6:1.8);cx.lineWidth=(on?4.6:3)+fl*5;cx.strokeStyle=on?(fl>0?'#ffffff':color('#ffd400','#23d9ff')):color('rgba(255,212,0,0.55)','rgba(35,217,255,0.55)');cx.stroke();
      if(on){zig(st,len,3.2);cx.lineWidth=2.4;cx.strokeStyle=color('#ffe24a','#6eeaff');cx.stroke();zig(st,len,1.6);cx.lineWidth=1.4;cx.strokeStyle=color('rgba(255,255,235,0.95)','rgba(213,251,255,0.95)');cx.stroke();}
      cx.shadowBlur=0;
      if(on){// กิ่งสายฟ้าแตกออกจากแถบ + ประกาย
        for(let j=0;j<2;j++)if(Math.random()<0.45){const q=P[(Math.random()*P.length)|0],o=q[2]+rnd(-0.9,0.9)+(Math.random()<0.5?0:Math.PI);cx.strokeStyle=color('rgba(255,236,120,0.95)','rgba(109,233,255,0.95)');cx.lineWidth=1.4;cx.beginPath();cx.moveTo(q[0],q[1]);cx.lineTo(q[0]+Math.cos(o)*6+rnd(-2,2),q[1]+Math.sin(o)*6+rnd(-2,2));cx.lineTo(q[0]+Math.cos(o)*11+rnd(-2,2),q[1]+Math.sin(o)*11+rnd(-2,2));cx.stroke();}
        if(Math.random()<0.3){const q=P[(Math.random()*P.length)|0];cx.fillStyle='#ffffff';cx.beginPath();cx.arc(q[0]+rnd(-3,3),q[1]+rnd(-3,3),1.3,0,6.283);cx.fill();}}}}
  cx.restore();
}

// ---------- Storm round 2 (user 2026-11-28): Thunderbomb charge/burst, Storm Dome aim/muzzle/visible dome, Lightning Mark area ----------
let STORM_BOMB_CAM=0;   // camera pulls back while my Thunderbomb charges + bursts (js/31 cameraFrame)
function stShellMat(col){   // fresnel shell: bright rim, see-through middle, normal blending so it reads on bright maps (no white-out)
  return new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(col)},op:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'varying float vR;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vR=1.-abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 col;uniform float op;varying float vR;void main(){float a=pow(vR,2.4)*.95+.05;gl_FragColor=vec4(mix(col*.55,col,vR),a*op);}'});
}
// lightning branches from a point (h0 m above the floor) outward to the radius, ending low over the floor; revealed tip-first
function stBranches(x,y,h0,r,col,n,w,spread=.15){
  for(let i=0;i<n;i++){
    const a=i*2.39996+rnd(-.1,.1),reach=r*(.82+.22*Math.cos(i*7.3)**2);
    const path=Array.from({length:17},(_,j)=>{const f=j/16,ang=a+Math.sin(j*2.2+i)*spread*f,px=x+Math.cos(ang)*reach*f,py=y+Math.sin(ang)*reach*f;
      return new THREE.Vector3(tx(px),GY(px,py)+lerp(h0,.12,f**.7)+Math.sin(Math.PI*f)*(.25+(i%4)*.22),tz(py));});
    for(let j=1;j<=8;j++)later(j*.026+i%3*.008,()=>{const f=j/8,to=Math.max(1,Math.round(16*f)),width=lerp(.75,.25,clamp((f-.4)/.6,0,1)),from=Math.max(0,to-Math.round(16*width));
      tboltP(path.slice(from,to+1),.1,i%4===1?w*.7:w,.06,i%4===1?'#9fd8ff':col).gk=.22;});   // low glow: wide glowing bolts bloomed into white smoke
  }
}
const STRING=[];
function stRing(x,y,h,r,col,life,w=.09,shrink=0){   // thin floor ring, normal blending (the old ring() glow washed the screen white)
  const m=new THREE.Mesh(new THREE.RingGeometry(1-w,1,96),new THREE.MeshBasicMaterial({color:col,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
  m.rotation.x=-Math.PI/2;m.position.set(tx(x),h+.06,tz(y));m.scale.setScalar(r*S3);scene.add(m);STRING.push({m,life,t:0,r:r*S3,shrink});
}
function stRingTick(dt){for(let i=STRING.length-1;i>=0;i--){const R=STRING[i];R.t+=dt;const k=R.t/R.life;
  if(k>=1){scene.remove(R.m);R.m.geometry.dispose();R.m.material.dispose();STRING.splice(i,1);continue;}
  R.m.scale.setScalar(R.r*(R.shrink?1-R.shrink*k:.85+.15*Math.min(1,k*4)));R.m.material.opacity=.85*(1-k*k);}}
const STSHELL=[];
function stShell(x,y,h,R,col,grow,life,half=true,peak=1){
  const m=new THREE.Mesh(new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,half?Math.PI/2:Math.PI),stShellMat(col));
  m.position.set(tx(x),h+GY(x,y),tz(y));m.scale.setScalar(.01);scene.add(m);
  STSHELL.push({m,R,grow,life,t:0,peak});
  return m;
}
function stShellTick(dt){
  for(let i=STSHELL.length-1;i>=0;i--){const s=STSHELL[i];s.t+=dt;
    if(s.t>=s.life){scene.remove(s.m);s.m.geometry.dispose();s.m.material.dispose();STSHELL.splice(i,1);continue;}
    s.m.scale.setScalar(s.R*(1-Math.pow(1-Math.min(1,s.t/s.grow),3)));s.m.material.uniforms.op.value=s.peak*(1-Math.max(0,(s.t-s.grow)/(s.life-s.grow))**1.5);}
}
function stormPulseCharge(ev){   // Thunderbomb wind-up (0.7 s): arcs pull into the chest, a ring on the floor closes in
  const o=PM3.get(ev.id);if(!o)return;
  const W=STPULSE.v.windup,g=!!ev.g,col=g?'#32dfff':'#ffe515',bolt=g?tboltB:tbolt;
  if(ev.id===NET.myId)STORM_BOMB_CAM=performance.now()+(W+1.1)*1000;
  for(let j=0;j*.05<W;j++)later(j*.05,()=>{
    const q=simOf(o.g.getWorldPosition(_tw)),k=j*.05/W,R=lerp(70,22,k),gh=q.h;
    for(let i=0;i<2+Math.floor(k*3);i++){const a=rnd(0,6.283),e=rnd(-.3,1.1);
      bolt(q.x+Math.cos(a)*R,q.y+Math.sin(a)*R,gh+1.1+e*1.4,q.x+Math.cos(a)*5,q.y+Math.sin(a)*5,gh+1.15,.07,i%3?0:'#9fd8ff',.07+.05*k,0);}
    if(j===0)stRing(q.x,q.y,gh+GY(q.x,q.y),STPULSE.v.r,col,W,.035,.85);
    PARTS.push({x:q.x+rnd(-30,30),y:q.y+rnd(-30,30),h:gh+rnd(.2,2.2),vx:0,vy:0,vh:0,life:.25,max:.25,col:Math.random()<.5?'#fff6b0':col,size:rnd(2,3.5),g:0});
  });
}
function stormPulseBurst(ev){   // Thunderbomb release: big branches out of the body to the edge, fresnel dome flash, floor ring, sparks
  const {x,y,h,r,g}=ev,col=g?'#32dfff':'#ffe515',lift=Math.max(0,(h||0)-GY(x,y));
  stBranches(x,y,1.15+lift,r*1.05,g?'#31e0ff':undefined,14,.1,.22);
  stShell(x,y,h,r*S3,col,.12,.4,true,.55);
  stRing(x,y,h+GY(x,y),r,col,.55,.05);stRing(x,y,h+GY(x,y),r*.55,'#fff6c0',.35,.06);
  FX.flashLight(x,y,h+1.2,col,2.5,12,.22);
  burst(x,y,col,40,r*2.2,.45,2.6,{h:h+1,vh:[.5,5],g:3});
}
function stormDomeAim(ev){   // Storm Dome: energy gathers in the right palm during the aim delay
  const o=PM3.get(ev.id);if(!o)return;const T=ev.t||.32;
  for(let j=0;j*.04<T;j++)later(j*.04,()=>{const hb=o.fileModel?.getObjectByName('hand_R');if(!hb)return;const q=simOf(hb.getWorldPosition(_tw)),k=j*.04/T;
    for(let i=0;i<2+Math.floor(k*2);i++){const a=rnd(0,6.283),e=rnd(-1,1),R=lerp(34,8,k);tbolt(q.x+Math.cos(a)*R,q.y+Math.sin(a)*R,q.h+e*.8,q.x,q.y,q.h,.06,i?'#9fd8ff':0,.05+.04*k,0);}
    FX.flashSprite(q.x,q.y,q.h,'#ffe600',.08,.3+.6*k,.06,1);
    if(j%2===0)PARTS.push({x:q.x+rnd(-24,24),y:q.y+rnd(-24,24),h:q.h+rnd(-.5,.5),vx:0,vy:0,vh:0,life:.2,max:.2,col:'#fff6b0',size:rnd(1.5,2.5),g:0});});   // longer charge 0.6 s (user 2026-11-28 round 3)
}
function stormDomeMuzzle(ev,near){   // Storm Dome shot: hard muzzle blast — bolts fan forward, ring, sparks, light, kick
  const {x,y,h}=ev,a=Math.atan2(ev.y2-y,ev.x2-x),pitch=Math.atan2(20*((ev.h2??h)-h),Math.hypot(ev.x2-x,ev.y2-y)||1);
  for(let i=0;i<12;i++){const s=rnd(-.55,.55),L=rnd(30,75),e=pitch+rnd(-.4,.4);
    tbolt(x+Math.cos(a)*10,y+Math.sin(a)*10,h,x+Math.cos(a+s)*L*Math.cos(e),y+Math.sin(a+s)*L*Math.cos(e),h+Math.sin(e)*L*S3,.11,i%3===1?'#9fd8ff':0,.13,1);}
  FX.flashSprite(x+Math.cos(a)*14,y+Math.sin(a)*14,h,'#ffe600',.14,.9,.09,1.1);FX.flashLight(x,y,h,'#ffd23a',3,10,.18);
  burst(x+Math.cos(a)*14,y+Math.sin(a)*14,'#ffe600',26,260,.3,2.4,{h,vh:[-1,2],g:0});
  if(near&&ev.id===NET.myId)shake(3);
}
// Lightning Mark: a lightning ring runs round the marked player (~100 px), the glyph sits on the chest beside a Burning number
// Lightning Mark v3 (user 2026-12-01): yellow only • 3D tube bolts (a bit thick, not flat ribbons) • yellow outline on the carrier
// • thin range ring (STMARK.v.r) • small arcs on the body • a bolt to every enemy in range
const SMK3={core:null,glow:null,ring:null};
function smkMats(){if(SMK3.core)return;
  SMK3.core=new THREE.MeshBasicMaterial({color:new THREE.Color('#fff4a8').multiplyScalar(1.6),transparent:true,depthWrite:false,toneMapped:false});
  SMK3.glow=new THREE.MeshBasicMaterial({color:new THREE.Color('#ffcc00').multiplyScalar(1.3),transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
  SMK3.ring=new THREE.MeshBasicMaterial({color:'#ffd21a',transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  for(const m of [SMK3.core,SMK3.glow,SMK3.ring])m.userData.keep=true;}
function smkBolt(x1,y1,h1,x2,y2,h2,life,r){smkMats();
  const A=new THREE.Vector3(tx(x1),h1+GY(x1,y1),tz(y1)),B=new THREE.Vector3(tx(x2),h2+GY(x2,y2),tz(y2)),L=A.distanceTo(B);if(L<.05)return;
  const n=Math.max(3,Math.min(9,Math.round(L*2))),amp=Math.min(.3,L*.12),path=new THREE.CurvePath();let prev=A;
  for(let i=1;i<=n;i++){const q=i===n?B:A.clone().lerp(B,i/n).add(new THREE.Vector3(rnd(-amp,amp),rnd(-amp,amp),rnd(-amp,amp)));path.add(new THREE.LineCurve3(prev,q));prev=q;}
  const g=new THREE.Group(),mg=new THREE.Mesh(new THREE.TubeGeometry(path,n*2,r*2.6,6,false),SMK3.glow),mc=new THREE.Mesh(new THREE.TubeGeometry(path,n*2,r,5,false),SMK3.core);
  mg.renderOrder=4;mc.renderOrder=5;mg.frustumCulled=mc.frustumCulled=false;g.add(mg,mc);scene.add(g);
  later(life||.1,()=>{scene.remove(g);mg.geometry.dispose();mc.geometry.dispose();});}
const smkOutMat=new THREE.MeshBasicMaterial({color:'#ffd21a',side:THREE.BackSide,depthWrite:false,toneMapped:false});smkOutMat.userData.keep=true;
smkOutMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*.045;');};
function smkOutline(o,on){
  if(on&&!o.smkOut){const hulls=[];(o.fileModel||o.b).traverse(m=>{if(m.isMesh&&!m.userData.natOutline&&!m.userData.blzOut&&!m.userData.smkOut)hulls.push(m);});
    o.smkOut=hulls.map(m=>{const c=m.isSkinnedMesh?new THREE.SkinnedMesh(m.geometry,smkOutMat):new THREE.Mesh(m.geometry,smkOutMat);if(m.isSkinnedMesh)c.bind(m.skeleton,m.bindMatrix);c.userData.smkOut=true;c.renderOrder=996;m.parent.add(c);return {m,c};});}
  for(const {m,c} of o.smkOut||[]){c.visible=on&&m.visible;c.position.copy(m.position);c.quaternion.copy(m.quaternion);c.scale.copy(m.scale);}
  if(on)smkOutMat.color.setRGB(1,.78+.1*Math.sin(performance.now()/80),.12);}
function stormMarkArea(o,p,pz,now){
  const M=p.stam,on=!!(M&&M[0]>0)&&p.al!==false;smkOutline(o,on);
  if(!on){if(o.stArea)o.stArea.visible=false;return;}
  smkMats();const R=STMARK.v.r,hb=pz-GY(p.x,p.y);
  if(!o.stArea||o.stArea.userData.R!==R){if(o.stArea){scene.remove(o.stArea);o.stArea.geometry.dispose();}
    const m=new THREE.Mesh(new THREE.RingGeometry(R*S3-.05,R*S3+.05,96),SMK3.ring);m.rotation.x=-Math.PI/2;m.userData.R=R;scene.add(m);o.stArea=m;}
  const A=o.stArea;A.visible=true;A.position.set(tx(p.x),pz+.06,tz(p.y));   // range ring
  if(now>=(o.stAreaT||0)){o.stAreaT=now+80;
    const a=rnd(0,6.283),b=a+rnd(.8,1.8),r0=rnd(5,9),r1=rnd(8,14);   // small arc on the body
    smkBolt(p.x+Math.cos(a)*r0,p.y+Math.sin(a)*r0,hb+rnd(.5,1.5),p.x+Math.cos(b)*r1,p.y+Math.sin(b)*r1,hb+rnd(.5,1.6),.08,.012);
    const V=VIEW.cur,team=V&&MODES[V.mode]&&MODES[V.mode].team;   // bolt to every enemy in range (the host shocks them every tick)
    if(V)for(const t of [...(V.P||[]).filter(q=>q.id!==p.id&&q.al&&(!team||q.tm!==p.tm)),...(V.E||[])]){
      if(Math.hypot(t.x-p.x,t.y-p.y)>R+(t.r||PR))continue;
      smkBolt(p.x,p.y,hb+1.1,t.x,t.y,(t.z||t.h||0)+1.1,.07,.018);}}
}
// ----- Thunder Flash (Storm ult, js/09-storm-flash.js): the body vanishes and blinks 6 times in a 3D zigzag inside the
//  front cone (300 long, 90°), then back to the start; host keeps the caster still, this only draws the blinks.
// user 2026-12-01 round 2: faster, no body (comic impact star at each blink, user ref), flat yellow bar tail that stays a moment.
// zigzag keys [distance, side angle (× mirror s), height m]: first out to the far end, then back-and-forth up/down, last one centre-low at the far end
// round 8: star-like crossing path (user): right-far, left-middle, right-near, left-far near centre, left-near near centre,
// then up over the cone middle (slamD), charge, slam, back home. Per-cast jitter + random heights feet..above head (host seed ev.r)
// keys [forward, side (+ = right of the facing)], game units; heights are bar heights -1 (feet) .. 1.3 (above head)
const TF_KEYS={pts:[[290,150],[160,-130],[70,80],[270,-70],[235,125],[145,-145]],jit:14,hLo:-.9,hHi:1.3,gap:22},TF_UP=7;   // 6 blinks + slam = 7 (user round 10); gap: bars stop short of the lightning copy
function tfRng(seed){let a=seed>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function tfPath(x,y,a,s,seed){const K=TF_KEYS,R=tfRng(seed||1),c=Math.cos(a),sn=Math.sin(a),P=[[x,y,0]];
  for(const [f,r] of K.pts){const F=f+(R()*2-1)*K.jit,S=r+(R()*2-1)*K.jit;P.push([x+c*F-sn*S,y+sn*F+c*S,K.hLo+R()*(K.hHi-K.hLo)]);}   // right of facing = (-sin, cos)
  const D=TFLASH.v.slamD,ex=x+c*D,ey=y+sn*D;P.push([ex,ey,TF_UP],[ex,ey,-1],[x,y,0]);return P;}   // -1: slam bar ends at the ground (bar heights are +1 m)
// lightning copy of the caster left at the start in a ready-to-dash pose (DPOSE.tfReady, js/72): flat yellow copies on the same skeleton
let TF_MAT=null;
function tfMat(){if(!TF_MAT){TF_MAT=new THREE.MeshLambertMaterial({color:'#ffd21a',emissive:'#b07a00',toneMapped:false});TF_MAT.userData.keep=true;}return TF_MAT;}   // also compiled at load (js/51 warmCharVariants 'tf'): first Thunderflash froze ~190 ms on the skinned Lambert program
function tfCoat(o,on){
  tfMat();
  if(on&&!o.tfCoat){const L=[],body=[];o.g.updateMatrixWorld(true);
    o.g.traverse(m=>{if(!m.isMesh||!m.visible||m.userData.tfc||!m.geometry?.attributes.normal)return;const M=m.material;if(Array.isArray(M)||M.transparent||M.blending===THREE.AdditiveBlending)return;body.push(m);});
    for(const m of body){let c;
      if(m.isSkinnedMesh){c=new THREE.SkinnedMesh(m.geometry,TF_MAT);c.bindMode=m.bindMode;c.bind(m.skeleton,m.bindMatrix);}else c=new THREE.Mesh(m.geometry,TF_MAT);
      c.position.copy(m.position);c.quaternion.copy(m.quaternion);c.scale.copy(m.scale);m.parent.add(c);   // sibling: a child of a hidden mesh would hide too
      c.userData.tfc=1;c.frustumCulled=false;c.castShadow=false;L.push({c,m});}
    o.tfCoat=L;}
  if(!o.tfCoat)return;
  for(const e of o.tfCoat){e.m.visible=!on;e.c.visible=on;}
}
const TF_TAIL={w:.42,core:.45,hold:.22,fade:.1,col:'#ffd21a',coreCol:'#fff8cf'};   // bar width m (+ pale core × w); bars + stars stay, all gone at 0.8 s (user: move .45 + hold + fade)
let TF_BOX=null;const TF_TAILS=[],TF_POPS=[],TF_STAR=[];
function tfBar(){if(!TF_BOX)TF_BOX=new THREE.BoxGeometry(1,1,1);const mk=(c,o)=>{const m=new THREE.Mesh(TF_BOX,new THREE.MeshBasicMaterial({color:c,toneMapped:false,transparent:true,depthWrite:false}));m.frustumCulled=false;m.renderOrder=o;return m;};
  const m=mk(TF_TAIL.col,1),c=mk(TF_TAIL.coreCol,2);c.scale.set(1.01,TF_TAIL.core,TF_TAIL.core);m.add(c);scene.add(m);return m;}
// comic impact star at each blink (own shape: uneven spikes, white centre -> yellow, no outline, HDR bright: user round 4); 3 random variants
function tfStarTex(){const S=128,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),n=11+Math.floor(Math.random()*4);
  x.beginPath();for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2+(Math.random()-.5)*.18,r=i%2?S*(.17+Math.random()*.07):S*(.33+Math.random()*.15);i?x.lineTo(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r):x.moveTo(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r);}x.closePath();
  const g=x.createRadialGradient(S/2,S/2,0,S/2,S/2,S*.45);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#fffbe0');g.addColorStop(1,'#ffe24a');
  x.fillStyle=g;x.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.userData.keep=true;return t;}
function tfStar(x,y,h,sz,T){if(!TF_STAR.length)for(let i=0;i<3;i++)TF_STAR.push(tfStarTex());
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:TF_STAR[Math.floor(Math.random()*3)],color:hdr('#fff6c8',1.7),toneMapped:false,transparent:true,depthWrite:false,rotation:Math.random()*6.28}));
  m.position.set(tx(x),h+GY(x,y),tz(y));m.renderOrder=3;scene.add(m);TF_POPS.push({m,t:0,life:.17,sz:sz||2.4,T});}
const _tfA=new THREE.Vector3(),_tfB=new THREE.Vector3(),_tfX=new THREE.Vector3(1,0,0);
function tfSetBar(m,a,b,w){const d=_tfB.copy(b).sub(a),L=d.length();if(L<1e-3){m.visible=false;return;}m.visible=true;
  m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(_tfX,d.multiplyScalar(1/L));m.scale.set(L,w,w);}
// per frame (js/35): tails linger then thin out and fade
function tfTails(dt){
  for(const T of TF_TAILS)if((T.f??1)>.3)tfTailZap(T,dt);
  for(let i=TF_POPS.length-1;i>=0;i--){const P=TF_POPS[i];P.t+=dt;const u=P.T?Math.min(.5,P.t/P.life):P.t/P.life;if(u>=1||P.T&&P.T.gone){scene.remove(P.m);P.m.material.dispose();TF_POPS.splice(i,1);continue;}
    P.m.scale.setScalar(P.sz*(.35+.65*Math.min(1,u*3)));P.m.material.opacity=P.T?P.T.f??1:u<.55?1:1-(u-.55)/.45;}   // tail stars stay with their tail
  for(let i=TF_TAILS.length-1;i>=0;i--){const T=TF_TAILS[i];if(!T.done)continue;T.t+=dt;
  const f=T.f=T.t<TF_TAIL.hold?1:1-(T.t-TF_TAIL.hold)/TF_TAIL.fade;
  if(f<=0){for(const m of T.bars){scene.remove(m);m.material.dispose();m.children[0].material.dispose();}T.gone=true;TF_TAILS.splice(i,1);continue;}
  for(const m of T.bars){m.material.opacity=m.children[0].material.opacity=f;m.scale.y=m.scale.z=TF_TAIL.w*(.3+.7*f);}}}
function tfView(ev){const o=PM3.get(ev.id);if(!o)return;
  const T={bars:[],t:0,done:false};TF_TAILS.push(T);
  o.tfl={t:0,P:tfPath(ev.x,ev.y,ev.a,ev.s||1,ev.r),h:ev.h||0,T,me:ev.id===NET.myId};
  FX.flashSprite(ev.x,ev.y,(ev.h||0)+1.1,'#ffd21a',.35,1.3,.14,1.3);
  snd('zap',ev);}
// small lightning (yellow with its cyan twin, plus some pure cyan: user round 4) around a point
function tfZap(x,y,h,n){for(let j=0;j<n;j++){const b=rnd(0,6.283),r=rnd(16,34),c=Math.random()<.5?'#9fd8ff':0;tbolt(x,y,h+rnd(-.4,.4),x+Math.cos(b)*r,y+Math.sin(b)*r,h+rnd(-1.2,1.2),.09,c,.12,1);}}
// lightning crawling along the bars while they stay
function tfTailZap(T,dt){for(const m of T.bars){const S=m.userData.s;if(!S||Math.random()>dt*30)continue;
  const L=Math.hypot(S[3]-S[0],S[4]-S[1]),k=rnd(0,1),k2=Math.min(1,k+rnd(35,70)/Math.max(L,1)),o=()=>rnd(-10,10);
  tbolt(lerp(S[0],S[3],k)+o(),lerp(S[1],S[4],k)+o(),lerp(S[2],S[5],k)+rnd(-.25,.25),lerp(S[0],S[3],k2)+o(),lerp(S[1],S[4],k2)+o(),lerp(S[2],S[5],k2)+rnd(-.5,.5),.1,Math.random()<.5?'#9fd8ff':0,.12,1);}}
function tfPop(x,y,h,T){tfStar(x,y,h,2.4,T);FX.flashSprite(x,y,h,'#ffe03a',.3,1.2,.1,1.2);}   // impact: comic star + small glow (user ref 2026-12-01)
// per frame from syncPlayers (js/35): body hidden, bars grow along the zigzag
// per frame from syncPlayers (js/35): body hidden, bars grow along the path; phases follow TFLASH.v (host js/09)
const TF_CAM={w:0,t:0,S:new THREE.Vector3(),E:new THREE.Vector3()};   // caster camera: lifts to watch the rise + slam, back on the return (js/31)
function tfGap(A,B,g){const d=Math.hypot(B[0]-A[0],B[1]-A[1])||1,k=Math.min(.45,g/d);return [lerp(A[0],B[0],k),lerp(A[1],B[1],k),A[2]];}   // A moved g toward B
function tfBarTo(T,P,i,k,gh){let A=P[i],B=P[i+1];const g=TF_KEYS.gap;if(i===0)A=tfGap(A,B,g);if(i===P.length-2)B=tfGap(B,A,g);   // tail never runs through the copy (user round 9)
  const ha=A[2]+gh+1,hb=B[2]+gh+1,x=lerp(A[0],B[0],k),y=lerp(A[1],B[1],k),h=lerp(ha,hb,k);
  _tfA.set(tx(A[0]),ha+GY(A[0],A[1]),tz(A[1]));const m=T.bars[i]||(T.bars[i]=tfBar());
  _tfB.set(tx(x),h+GY(x,y),tz(y));tfSetBar(m,_tfA,_tfB.clone(),TF_TAIL.w);m.userData.s=[A[0],A[1],ha,x,y,h];return [x,y,h];}
function tfBody(o,p,dt){const F=o.tfl,V=TFLASH.v;F.t+=dt;const T=F.T,P=F.P,t=F.t,gh=o.zs-GY(p.x,p.y);
  const D=V.dash,seg=D/TF_KEYS.pts.length,R0=D,C0=D+V.rise,SL=tfSlamAt(V),B0=SL+V.boom+V.hold,END=tfTime(V),nK=TF_KEYS.pts.length;
  if(F.me){TF_CAM.t=t;TF_CAM.R0=R0;TF_CAM.SL=SL;TF_CAM.B0=B0;   // pose per phase: js/31 tfCamBlend
    const w=t<R0?0:t<SL?Math.min(1,(t-R0)/((SL-R0)*.8)):t<B0?1:Math.max(0,1-(t-B0)/(V.back+.2));TF_CAM.w=t<SL?1-(1-w)*(1-w)*(1-w):w*w*(3-2*w);   // rise: slow ease-out over the charge; back: ease out
    TF_CAM.S.set(tx(P[0][0]),GY(P[0][0],P[0][1])+gh,tz(P[0][1]));const E=P[nK+1];TF_CAM.E.set(tx(E[0]),GY(E[0],E[1])+gh,tz(E[1]));}
  if(t>=END+.03){o.tfl=null;T.done=true;if(F.me)TF_CAM.w=0;if(F.glow){scene.remove(F.glow);F.glow.material.dispose();}tfCoat(o,false);if(F.rs)o.ring.scale.copy(F.rs);return;}   // back: no impact pop (user round 8)
  tfCoat(o,true);if(o.ring&&!F.rs){F.rs=o.ring.scale.clone();o.ring.scale.setScalar(1e-4);}
  TF_MAT.emissive.setHSL(.12,1,.3+.12*Math.random());   // lightning copy flickers
  if(Math.random()<.7){const b=rnd(0,6.283),h0=rnd(.2,1.8);tbolt(p.x+rnd(-6,6),p.y+rnd(-6,6),gh+h0,p.x+Math.cos(b)*rnd(10,20),p.y+Math.sin(b)*rnd(10,20),gh+h0+rnd(-.7,.7),.07,Math.random()<.5?'#9fd8ff':0,.07,0);}   // shocking on the copy
  if(t<seg*.6){const A=tfGap(P[0],P[1],TF_KEYS.gap);tbolt(p.x,p.y,gh+1,A[0],A[1],gh+1,.06,Math.random()<.5?'#9fd8ff':0,.1,1);}   // leaving: spark jumps copy -> tail start
  if(t<D){const i=Math.min(nK-1,Math.floor(t/seg)),u=Math.min(1,(t-i*seg)/(seg*.5)),k=u*u*(3-2*u);
    for(let j=0;j<i;j++)if(!T.bars[j]||T.bars[j].userData.full!==1){tfBarTo(T,P,j,1,gh);T.bars[j].userData.full=1;}
    const q=tfBarTo(T,P,i,k,gh);if(u<1)tfZap(q[0],q[1],q[2],3);
    if(u>=1&&F.arr!==i){F.arr=i;tfPop(P[i+1][0],P[i+1][1],P[i+1][2]+gh+1,T);}
    return;}
  if(F.arr!==nK-1){F.arr=nK-1;tfBarTo(T,P,nK-1,1,gh);tfPop(P[nK][0],P[nK][1],P[nK][2]+gh+1,T);}
  const top=P[nK+1],gx=top[0],gy=top[1],hTop=TF_UP+gh+1;
  if(t<C0){const u=(t-R0)/V.rise,q=tfBarTo(T,P,nK,1-(1-u)*(1-u),gh);tfZap(q[0],q[1],q[2],3);return;}   // rise up over the slam point
  if(t<SL){if(!F.up){F.up=1;tfBarTo(T,P,nK,1,gh);}   // charge: glow swells, lightning pulls in
    const u=(t-C0)/V.charge;
    if(!F.glow){F.glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:hdr('#ffe060',2.2),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));F.glow.position.set(tx(gx),hTop+GY(gx,gy),tz(gy));scene.add(F.glow);}
    F.glow.scale.setScalar(1+3.2*u*u+.25*Math.sin(t*90));
    for(let j=0;j<2;j++){const b=rnd(0,6.283),r=rnd(40,80)*(1-.5*u),c=Math.random()<.5?'#9fd8ff':0;tbolt(gx+Math.cos(b)*r,gy+Math.sin(b)*r,hTop+rnd(-2,2),gx,gy,hTop,.06,c,.1,0);}
    return;}
  if(!F.sl){F.sl=1;if(F.glow){scene.remove(F.glow);F.glow.material.dispose();F.glow=null;}   // SLAM: instant bar down, star, ground wave, dome pop
    tfBarTo(T,P,nK+1,1,gh);const H=gh+.15,R=V.slamR;
    tfStar(gx,gy,gh+1.2,5,T);FX.flashSprite(gx,gy,gh+1,'#ffd84a',.8,3.2,.14,1.3);FX.flashLight(gx,gy,gh+2,'#ffd23a',5,26,.3);   // small: wide glows white out
    ring(gx,gy,'#ffe23a',R,.3,H);ring(gx,gy,'#9fe8ff',R*.7,.25,H+.02);ring(gx,gy,'#ffffff',R*.4,.2,H+.04);
    SHAPES_Q.push({k:'dome',x:gx,y:gy,h:gh,col:'#ffb800',s0:.5,s1:R*S3,life:V.boom*.8,op:.16,full:1});SHAPES_Q.push({k:'dome',x:gx,y:gy,h:gh,col:'#3fd0ff',s0:.3,s1:R*S3*.75,life:V.boom*.7,op:.12,full:1});   // dome pops out and is gone fast
    burst(gx,gy,'#ffe24a',40,R*2.4,.4,2.4,{h:H+.3,vh:[1,6],g:8});
    for(let j=0;j<8;j++){const b=j/8*6.283+rnd(-.25,.25),r=R*rnd(.6,1);tbolt(gx,gy,.2+gh,gx+Math.cos(b)*r,gy+Math.sin(b)*r,.15+gh,.16,j%2?'#9fd8ff':0,.14,1);}
    const me=VIEW.cur?.P?.find(q=>q.id===NET.myId);if(F.me||me&&Math.hypot(me.x-gx,me.y-gy)<R*3)shake(F.me?9:5);snd('boom',{x:gx,y:gy});}
  if(t>=B0){const u=Math.min(1,(t-B0)/V.back),q=tfBarTo(T,P,nK+2,u*u*(3-2*u),gh);if(u<1)tfZap(q[0],q[1],q[2],3);   // back home
    if(u>.7)for(let j=0;j<3;j++)tbolt(q[0],q[1],q[2],p.x+rnd(-5,5),p.y+rnd(-5,5),gh+rnd(.4,1.6),.07,j%2?'#9fd8ff':0,.12,1);}   // lightning flows into the copy instead of the tail piercing it
}
if(window.WD)Object.assign(window.WD,{TF_TAILS,TF_CAM});   // tools/capture-storm-flash.js
