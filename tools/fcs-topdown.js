// Cliff Side Castle (fcs-file) top-down shots + spawn -> capture-zone walk times measured with real bots.
//  node tools/headless.js --game --url "index.html?nosw" --js tools/fcs-topdown.js --w 2400 --h 860 --quiet --timeout 600
// out: shots/fcstop_all.jpg (whole map), fcstop_p1..3.jpg (per phase), + JSON walk times (attackers / defenders per phase)
for(let i=0;i<150&&!document.getElementById('btnSolo');i++)await HL.sleep(100);
document.getElementById('btnSolo').click();
for(let i=0;i<60&&WD.screen!=='lobby';i++)await HL.sleep(100);
WD.G.mode='siege';
WD.lobbyBotAdd(-1,0);WD.lobbyBotAdd(-1,1);
WD.hostStart();
for(let i=0;i<120&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(500);HL.freeze();
for(let i=0;i<600&&WD.G.ph!=='play';i++)HL.step(1);
WD.devAct('skip');HL.step(30);
for(let i=0;i<200;i++){HL.step(2);await HL.sleep(30);if(i>40&&!WD.warm.busy&&!WD.warm.q.length)break;}
const MW=WD.MAPS[WD.G.map].W,MH=WD.MAPS[WD.G.map].H;
const wx=x=>(x-MW/2)/20,wz=y=>(y-MH/2)/20;
const images={},CAMS={},trails={};
// ---- top-down shots (north = up)
const shot=(name,x0,x1,w)=>{const cx=(x0+x1)/2,cy=MH/2,spanM=(x1-x0)/20,fov=26;
  const asp=innerWidth/innerHeight,hM=Math.max(spanM/asp,MH/20)*1.04,dist=hM/2/Math.tan(fov/2*Math.PI/180);
  WD.camHook=cam=>{WD.cam0=cam;cam.fov=fov;cam.far=dist+600;cam.near=Math.max(1,dist-200);cam.up.set(0,0,-1);cam.updateProjectionMatrix();
    cam.position.set(wx(cx),dist,wz(cy));cam.lookAt(wx(cx),0,wz(cy));};
  const fg=WD.scene.fog,f0=fg&&fg.far,n0=fg&&fg.near;if(fg){fg.far=1e6;fg.near=1e6;}
  HL.step(6);const cv=HL.snap(w);const c0=WD.cam0,cc=new WD.THREE.PerspectiveCamera();cc.projectionMatrix.copy(c0.projectionMatrix);cc.matrixWorldInverse.copy(c0.matrixWorldInverse);cc.matrixWorld.copy(c0.matrixWorld);CAMS[name]={c:cc,cv};images[name]=cv.toDataURL('image/jpeg',0.85);if(fg){fg.far=f0;fg.near=n0;}};
if(/stop0/.test(location.search))return {at:'stop0'};
const me=HL.me();me.x=40;me.y=40;
const hid=[];WD.scene.traverse(o=>{if(o.isMesh&&o.geometry){o.geometry.boundingSphere||o.geometry.computeBoundingSphere();const r=o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z);if(r>700&&o.visible){o.visible=false;hid.push(o);}}});
const QS=new URLSearchParams(location.search),ZX=+QS.get('zx')||0,ZO=+QS.get('zo')||0,PRE=QS.get('pre')||'fcsmap';
shot('fcstop_all',ZO*90,ZX?(ZO+ZX)*90:MW,ZX?innerWidth:2400);
if(!ZX){shot('fcstop_p1',0,MW*0.45,2000);shot('fcstop_p2',MW*0.2,MW*0.68,2000);shot('fcstop_p3',MW*0.45,MW,2000);}
WD.camHook=null;for(const o of hid)o.visible=true;
if(/stop1/.test(location.search))return {at:'stop1',k:Object.keys(images)};
// ---- walk times: one bot alone per run, from its phase spawn until it stands in the capture zone
const F=WD.sg().F,walk=WD.PLAY?WD.PLAY.walk:175,res=[];
const bots=()=>WD.sg().bots;
const NOWALK=/nowalk/.test(location.search);if(NOWALK){const j=await (await fetch('shots/fcs_walk.json?'+Date.now())).json();res.push(...j.res);Object.assign(trails,j.trails);}
for(let ph=1;ph<=3&&!NOWALK;ph++){
  WD.devAct('ph',0,ph);HL.step(5);
  const S=WD.sg().S;S.prep=0;S.tr=0;HL.step(5);
  const k=F.cores[ph-1];
  for(const team of [0,1]){
    const B=bots(),b=B.find(p=>p.team===team),o=B.find(p=>p.team!==team);if(!b){res.push({ph,team,err:'no bot'});continue;}
    if(o){o.x=20;o.y=MH-20;o.hp=o.mhp||200;}me.x=MW-20;me.y=20;
    const sp=F.sp[team?'B':'A'][ph];b.x=sp.x;b.y=sp.y;b.hp=b.mhp||b.hp;if(b.sgn)b.sgn.path=null;if(b.nav)b.nav.path=null;
    let plan=null;for(let i=0;i<40&&!plan;i++){HL.step(1);if(o){o.x=20;o.y=MH-20;}me.x=MW-20;me.y=20;const P=b.sgn&&b.sgn.path;if(P&&P.length){let L=Math.hypot(P[0].x-b.x,P[0].y-b.y);for(let j=1;j<P.length;j++)L+=Math.hypot(P[j].x-P[j-1].x,P[j].y-P[j-1].y);const e=P[P.length-1];plan={m:+(L/20).toFixed(0),end:[+(e.x/20).toFixed(1),+(e.y/20).toFixed(1)],inZone:WD.sgZoneIn(k,e.x,e.y,40)};}}
    b.x=sp.x;b.y=sp.y;
    let t=0,len=0,px=b.x,py=b.y,hit=-1;const tr=trails[ph+(team?'B':'A')]=[[b.x/20,b.y/20]];
    for(let i=0;i<60*60;i++){HL.step(1);t+=1/60;if(o){o.x=20;o.y=MH-20;}me.x=MW-20;me.y=20;
      len+=Math.hypot(b.x-px,b.y-py);px=b.x;py=b.y;if(i%8===0)tr.push([b.x/20,b.y/20]);
      if(WD.sgZoneIn(k,b.x,b.y,0)){hit=t;break;}}
    res.push({ph,team:team?'def':'atk',sec:hit<0?null:+hit.toFixed(1),moveSec:+(len/walk).toFixed(1),plan,walkedM:+(len/20).toFixed(0),straightM:+(Math.hypot(k.x-sp.x,k.y-sp.y)/20).toFixed(0),spawn:[+(sp.x/20).toFixed(1),+(sp.y/20).toFixed(1)]});
  }
  res.push({ph,core:[+(k.x/20).toFixed(1),+(k.y/20).toFixed(1)]});
}
const OV=window.__OV||null;
// ---- annotated overlays on the top-down shots (meters; 1 Map Editor cell = 4.5 m)
const T=WD.THREE,RES=JSON.parse(JSON.stringify(res));
const draw=(name,outName,opt)=>{const C=CAMS[name];if(!C||!C.c)return;const src=C.cv,W=src.width,H=src.height;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(src,0,0);
  const P=(x,y)=>{const v=new T.Vector3(wx(x*20),0,wz(y*20)).project(C.c);return [(v.x+1)/2*W,(1-v.y)/2*H];};
  const sc=Math.abs(P(10,0)[0]-P(0,0)[0])/10;   // px per m
  g.fillStyle='rgba(255,255,255,0.18)';g.fillRect(0,0,W,H);
  // grid: thin every 4.5 m (editor cell) x 5 = 22.5 m, labels in editor cells
  g.lineWidth=1;
  for(let c=0;c<=140;c+=5){const [x]=P(c*4.5,0);g.strokeStyle=c%10===0?'rgba(20,30,40,.45)':'rgba(20,30,40,.18)';g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();
    if(c%10===0){g.fillStyle='#111';g.font='bold '+Math.round(12*W/2400+2)+'px sans-serif';g.fillText(c,x+3,14);}}
  for(let r=0;r<=50;r+=5){const [,y]=P(0,r*4.5);g.strokeStyle=r%10===0?'rgba(20,30,40,.45)':'rgba(20,30,40,.18)';g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();
    if(r%10===0&&r>0){g.fillStyle='#111';g.fillText(r,3,y-3);}}
  if(opt.clean){CAMS[outName]=1;images[outName]=cv.toDataURL('image/jpeg',0.85);return;}
  // phase areas
  const PC=['#7a3cff','#e08a00','#1e9bd7'];
  (F.phases||[]).forEach((rects,i)=>{g.setLineDash([14,8]);g.lineWidth=4;g.strokeStyle=PC[i];
    for(const r of rects){const x0=r.x1/20,y0=r.y1/20,x1=r.x2/20,y1=r.y2/20;const a=P(x0,y0),b=P(x1,y1);g.strokeRect(a[0]+i*4,a[1]+i*4,b[0]-a[0]-i*8,b[1]-a[1]-i*8);
      g.setLineDash([]);g.fillStyle=PC[i];g.font='bold 22px sans-serif';g.fillText('เฟส '+(i+1),a[0]+10+i*4,a[1]+48+i*26);g.setLineDash([14,8]);}});
  g.setLineDash([]);
  // breakable walls / gates
  for(const b of F.bw||[]){const a=P(b.x/20,b.y/20),c=P((b.x+b.w)/20,(b.y+b.d)/20);g.fillStyle=b.k==='gate'?'rgba(120,70,20,.9)':'rgba(255,120,0,.85)';g.fillRect(a[0],a[1],Math.max(4,c[0]-a[0]),Math.max(4,c[1]-a[1]));
    g.strokeStyle='#000';g.lineWidth=1.5;g.strokeRect(a[0],a[1],Math.max(4,c[0]-a[0]),Math.max(4,c[1]-a[1]));}
  // trails
  for(const key in trails){const t=trails[key],atk=key.endsWith('A');g.strokeStyle=atk?'rgba(220,30,40,.9)':'rgba(20,90,230,.9)';g.lineWidth=4;g.setLineDash(atk?[]:[10,6]);
    g.beginPath();t.forEach((q,i)=>{const p=P(q[0],q[1]);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);});g.stroke();}
  g.setLineDash([]);
  // capture zones
  F.cores.forEach((k,i)=>{const Z=WD.sgZone(k);g.fillStyle='rgba(255,215,0,.45)';g.strokeStyle='#8a6d00';g.lineWidth=3;
    for(const poly of Z){g.beginPath();poly.forEach((q,j)=>{const p=P(q[0]/20,q[1]/20);j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);});g.closePath();g.fill();g.stroke();}
    const c=P(k.x/20,k.y/20);tag(g,c[0],c[1],'จุดยึด '+(i+1),'#8a6d00','#fff3b0');});
  // spawns
  for(const t of ['A','B'])for(const ph in F.sp[t]){const s=F.sp[t][ph],c=P(s.x/20,s.y/20),r=RES.find(q=>q.ph==ph&&q.team===(t==='A'?'atk':'def'));
    const lab=(t==='A'?'บุก ':'รับ ')+ph+(r?'  '+r.moveSec+' วิ':'');tag(g,c[0],c[1],lab,t==='A'?'#b01020':'#1040b0','#fff');}
  // legend
  g.fillStyle='rgba(255,255,255,.92)';g.fillRect(W-660,6,650,110);g.fillStyle='#111';g.font='bold 18px sans-serif';
  g.fillText('แดง = เส้นทางบุกจริง (บอทเดิน) • ฟ้าประ = ฝ่ายรับ • เหลือง = เขตยึด',W-648,36);
  g.fillText('ส้ม = กำแพงพังได้ • น้ำตาล = ประตู • ตัวเลข = ช่อง Map Editor (1 ช่อง = 4.5 ม.)',W-648,64);
  g.fillText('วิ = เวลาเดินล้วนจากจุดเกิดถึงเขตยึด (8.75 ม./วิ)',W-648,92);
  images[outName]=cv.toDataURL('image/jpeg',0.85);};
function tag(g,x,y,t,bg,fg){g.font='bold 20px sans-serif';const w=g.measureText(t).width+16;g.fillStyle=bg;g.beginPath();g.arc(x,y,9,0,7);g.fill();
  g.fillRect(x+12,y-14,w,28);g.fillStyle=fg;g.fillText(t,x+20,y+7);}
draw('fcstop_all',PRE+'_clean',{clean:1});
draw('fcstop_all',PRE+'_now',{});
if(!ZX)for(const n of [1,2,3])draw('fcstop_p'+n,'fcsmap_p'+n+'_now',{});
// ---- suggestion layer (cells: 1 cell = 4.5 m). Example only, not a locked layout.
const IDEA_P1={only:1,
  walls:[[3.5,20.5,16,20.5],[17.5,20.5,24,20.5],[25.5,20.5,27.8,20.5],[0.3,20.5,2,20.5]],
  brk:[[24,20.1,25.5,20.9]],
  high:[[9.6,7.6,11.2,19.5,'ทางเดินหินสูง ~7 ม. (มีอยู่แล้ว) ขึ้นได้จากฝั่งเหนือ'],[27.2,3,29,16,'เชิงเทินกำแพงเมือง +3 (ฝ่ายรับ)'],[0.5,1,8,9,'ที่ราบสูง +3 (มีอยู่แล้ว)'],[9,22,23,30,'เนิน +5 (มีอยู่แล้ว)']],
  cover:[[14.5,15.5],[22.5,9.5],[8,14.5],[17.5,6],[24,15.5]],
  choke:[[16.75,20.5,'C1'],[2.7,20.5,'C2'],[24.75,20.5,'C3']],
  main:[[[3,39],[10,30],[16.75,21.5],[18.5,15]]],
  flank:[[[3,39],[2.7,30],[2.7,20.5],[3.5,11],[15,10.5]],[[3,39],[14,34],[24.75,22],[26,16.5],[22.5,13.5]]],
  def:[[[44.7,5],[28.2,4.9],[22,9]],[[44.7,5],[34,13.5],[28.2,14.2],[23,13]]],
  notes:[[17.6,22.9,'ทางหลัก ~15 วิ'],[3.3,31,'ริมน้ำ ~20 วิ'],[14.5,36.5,'ป่าตะวันออก ~19 วิ'],[25.9,23,'พังได้ (ดิน/ไฟ)'],[11.6,18.6,'ปลายใต้ขาด: บุกขึ้นจากเนินไม่ได้'],[29.5,4,'ประตูเหนือ: ฝ่ายรับเท่านั้น'],[29.5,14.7,'ประตูใต้: เปิดทั้งสองฝ่าย'],[4,24.5,'กำแพงซาก สูง 4 ม. บังสายตาจากเนิน']]};
const IDEA_P1B=Object.assign({},IDEA_P1,{style:'ow',notes:[[25.9,23,'พังได้ (ดิน/ไฟ)'],[11.6,18.6,'ทางเดินหินสูง: ขึ้นจากฝั่งเหนือ'],[29.5,4,'ประตูเหนือ: ฝ่ายรับ'],[29.5,14.7,'ประตูใต้: ทั้งสองฝ่าย']],
  high:[],cover:IDEA_P1.cover,
  areas:[{c:'#e6e600',w:5,pts:[[4,21.3],[23.5,21.3],[23.5,27],[17,30],[9,30],[4,26]],t:'จุดปะทะฝั่ง ATTACK (บนเนิน +5)',at:[5,29]},
         {c:'#ff7a1a',w:5,pts:[[4,19.7],[26.5,19.7],[26.5,15.5],[24,7],[15,6.5],[9,8],[4,12]],t:'จุดปะทะฝั่ง DEFENSE',at:[4.5,13.5]}],
  dist:[{c:'#c040ff',pts:[[3,39],[10,30],[16.75,21.2]],t:'บุก → C1 ~12 วิ'},{c:'#1060e0',pts:[[44.7,5],[28.2,4.9],[22,9]],t:'รับ → จุดยึด 12 วิ'}],
  def:[],main:[],flank:[[[3,39],[10,30],[16.75,21.5],[18.5,15]],[[3,39],[2.7,30],[2.7,20.5],[3.5,11],[15,10.5]],[[3,39],[14,34],[24.75,22],[26,16.5],[22.5,13.5]]]});
const IDEA_P2={only:2,style:'ow',
  walls:[[28.5,27,37.5,27],[39.5,27,51.6,27],[53.4,27,59,27],[61,27,62.5,27]],
  brk:[[59,26.6,61,27.4]],
  high:[[53.5,33,59.5,35,'ระเบียงบ้าน +3 (ฝ่ายรับ ขึ้นจากใต้)'],[44,21.5,49,24.5,'ลานสูง +3 (ฝ่ายบุก)']],
  cover:[[52,31],[47.5,33.5],[57.5,31],[44,30],[55,37.5],[60,35]],
  choke:[[52.5,27,'C1'],[38.5,27,'C2'],[60,27,'C3']],
  main:[],def:[],
  flank:[[[41.4,14.7],[48,19],[52.5,26],[52.5,31],[55,37]],[[41.4,14.7],[38.5,22],[38.5,27],[42,31],[52,37]],[[41.4,14.7],[56,18],[60,24],[60,32],[59.5,38]]],
  areas:[{c:'#e6e600',w:5,pts:[[36,20],[62,20],[62,26.2],[36,26.2]],t:'จุดปะทะฝั่ง ATTACK',at:[50,21.6]},
         {c:'#ff7a1a',w:5,pts:[[38,27.8],[62,27.8],[62,36],[50,36],[38,33]],t:'จุดปะทะฝั่ง DEFENSE',at:[40,30.3]}],
  dist:[{c:'#c040ff',pts:[[41.4,14.7],[48,19],[52.5,26.4]],t:'บุก → C1 ~9 วิ'},{c:'#1060e0',pts:[[35.6,35.4],[36,41.5],[52,42]],t:'รับ → จุดยึด 12 วิ'}],
  notes:[[57.5,25.4,'พังได้ (ดิน/ไฟ)'],[33,25.4,'แนวบ้าน+รั้ว ปิดถนน']]};
const IDEA_P3={only:3,style:'ow',legTop:1,
  walls:[[103,21.5,103,36.2],[103,37.8,103,46.8],[103,48.2,103,50]],
  brk:[[102.6,46.8,103.4,48.2]],
  high:[[103.4,22,105.4,30,'ทางเดินบนกำแพง +4 (ขึ้นบันได ใครก็ได้)'],[106,31.5,109.5,35,'หอฝ่ายรับ +5']],
  cover:[[90,40],[95,34],[98,43],[92,47.5],[108,40],[115,42]],
  choke:[[103,37,'C1'],[100.5,25.5,'C2'],[103,47.5,'C3']],
  main:[],def:[],
  flank:[[[84,45.7],[92,40],[103,37],[109,43]],[[84,45.7],[88,33],[100.5,25.5],[105,27],[110,41]],[[84,45.7],[95,48.8],[103,47.5],[107,47]]],
  areas:[{c:'#e6e600',w:5,pts:[[87,27],[102.3,23],[102.3,49.5],[87,49.5]],t:'จุดปะทะฝั่ง ATTACK',at:[88,29.5]},
         {c:'#ff7a1a',w:5,pts:[[103.8,30.5],[118,30.5],[118,49.5],[103.8,49.5]],t:'จุดปะทะฝั่ง DEFENSE',at:[106.5,30]}],
  dist:[{c:'#c040ff',pts:[[84,45.7],[92,40],[102.4,37]],t:'บุก → C1 ~10 วิ'},{c:'#1060e0',pts:[[135,46],[122,43],[114,46]],t:'รับ → จุดยึด 13 วิ'}],
  notes:[[98.5,24,'บันไดขึ้นกำแพง'],[99.5,51,'ประตูเล็ก พังได้ (ดิน/ไฟ)'],[104,38.9,'ประตูหลัก กว้าง 7 ม.']]};
const ARC=(cx,cy,r,gaps,hw=14)=>{const out=[];let a0=-180;const g=gaps.slice().sort((a,b)=>a-b);const seg=(a,b)=>{const pts=[];for(let t=a;t<=b+0.01;t+=(b-a)/6)pts.push([cx+r*Math.cos(t*Math.PI/180),cy+r*Math.sin(t*Math.PI/180)]);out.push(pts);};
  for(const c of g){if(c-hw>a0)seg(a0,c-hw);a0=c+hw;}if(a0<180)seg(a0,180);return out;};
const IDEA_P1C=Object.assign({},IDEA_P1B,{
  walls:IDEA_P1.walls.concat([[0.3,30.5,1.8,30.5],[3.6,30.5,8.5,30.5],[10.5,30.5,16.2,30.5],[18.2,30.5,27,30.5]]),
  lows:ARC(19.5,11.6,5.6,[90,180,30,-60]),
  choke:IDEA_P1.choke.concat([[2.7,30.5,'O1'],[9.5,30.5,'O2'],[17.2,30.5,'O3']]),
  notes:IDEA_P1B.notes.concat([[22,31.9,'ด่านนอก: แนวป่า+หิน ช่องกว้าง 8-9 ม.'],[25.5,6.2,'กำแพงเตี้ยรอบจุดยึด: ยืนหลบในจุดได้']]),
  areas:[{c:'#e6e600',w:5,pts:[[1,31.3],[26,31.3],[26,36],[1,36]],t:'ปะทะรอบแรก (ด่านนอก)',at:[4,35.3]},
         {c:'#e6e600',w:5,pts:[[4,21.3],[23.5,21.3],[23.5,29.7],[4,29.7]],t:'ปะทะรอบสอง บนเนิน +5',at:[5,29]},
         {c:'#ff7a1a',w:5,pts:[[4,19.7],[26.5,19.7],[26.5,15.5],[24,7],[15,6.5],[9,8],[4,12]],t:'จุดปะทะฝั่ง DEFENSE',at:[4.5,13.5]}],
  dist:[{c:'#c040ff',pts:[[3,39],[9.5,31]],t:'บุก → ด่านนอก ~5 วิ'},{c:'#c040ff',pts:[[9.5,30],[16.75,21.2]],t:'→ C1 ~6 วิ'},{c:'#1060e0',pts:[[44.7,5],[28.2,4.9],[22,9]],t:'รับ → จุดยึด 12 วิ'}],
  flank:[[[3,39],[9.5,30.5],[16.75,20.5],[18.5,16]],[[3,39],[2.7,30.5],[2.7,20.5],[3.5,11],[14,11]],[[3,39],[17.2,30.5],[24.75,20.5],[26,16.5],[23.5,14]]]});
const ZR=5.6,ZP=a=>[19.5+ZR*Math.cos(a*Math.PI/180),11.6+ZR*Math.sin(a*Math.PI/180)];
const IDEA_P1D=Object.assign({},IDEA_P1C,{lowCol:'#2b2b33',lowW:9,
  lows:ARC(19.5,11.6,ZR,[100,185,-55],7),
  brk:IDEA_P1.brk.concat([[ZP(35)[0]-0.6,ZP(35)[1]-0.6,ZP(35)[0]+0.6,ZP(35)[1]+0.6]]),
  high:[[13.3,6.4,15.3,8.4,'หน้าต่างสูง (ลม/ดิน)']],
  choke:IDEA_P1C.choke.concat([[...ZP(100),'Z1'],[...ZP(185),'Z2'],[...ZP(35),'Z3'],[...ZP(-55),'Z4']]),
  notes:IDEA_P1.notes.filter(n=>/พังได้|ประตู/.test(n[2])).map(n=>[n[0],n[1],n[2].replace('เท่านั้น','').replace('เปิดทั้งสองฝ่าย','ทั้งสองฝ่าย')]).concat([[22,31.9,'ด่านนอก: ช่องกว้าง 8-9 ม.'],[25,5.2,'Z4 ประตูหลัง (ฝั่งรับ)'],[24.3,15.3,'Z3 ผนังพังได้'],[8.6,12.6,'Z1/Z2 ช่องแคบ ~6 ม.']]),
  flank:[[[3,39],[9.5,30.5],[16.75,20.5],[18.5,17.5]],[[3,39],[2.7,30.5],[2.7,20.5],[3.5,11.8],[13.5,11.2]],[[3,39],[17.2,30.5],[24.75,20.5],[24.5,15.5]]]});
const ZI=a=>[19.5+3.9*Math.cos(a*Math.PI/180),11.6+3.9*Math.sin(a*Math.PI/180)];
const IDEA_P1E=Object.assign({},IDEA_P1D,{
  high:[[14,13.8,15.4,15.2,'หน้าต่างแตก ชั้น 2 (ลม/ดิน)'],[18,6.5,23,7.5,'ระเบียงชั้นลอย +3']],
  cover:[[8,14.5],ZI(45),ZI(135),ZI(225),ZI(-20)],
  areas:IDEA_P1C.areas.map((A,i)=>i===0?Object.assign({},A,{at:[15,35.3]}):A),
  dist:[{c:'#c040ff',pts:[[3,39],[6.2,35],[9.5,31]],t:'บุก → ด่านนอก ~5 วิ'},{c:'#c040ff',pts:[[9.5,30],[13.1,25.6],[16.75,21.2]],t:'→ ซุ้มประตู ~6 วิ'},{c:'#1060e0',pts:[[44.7,5],[28.2,4.9],[22,9]],t:'รับ → จุดยึด 12 วิ'}],
  notes:[[0.8,32.4,'ช่องหินริมน้ำ'],[10.3,32.4,'ต้นไม้ล้ม'],[18,32.4,'ช่องผาหิน'],[20.5,34,'ด่านนอก: หินใหญ่ + ต้นไม้ล้ม ตีนเนิน'],
    [3.4,22.2,'กำแพงถล่มริมน้ำ'],[17.6,22.4,'ซุ้มประตูเมืองเก่า (พัง)'],[25.9,22.4,'ผนังร้าว (พังได้ ดิน/ไฟ)'],[6.5,19.5,'ซากกำแพงเมืองเก่า สูง 4 ม.'],
    [19.4,18.7,'ประตูหน้าวิหาร'],[9.2,12.9,'ประตูข้างวิหาร'],[25,15.6,'ผนังวิหารร้าว (พังได้)'],[23.6,6.1,'ประตูหลังวิหาร (ฝั่งเมือง)'],
    [16.3,12.6,'แท่นบูชา = จุดยึด'],[11.5,4.6,'ซากวิหาร: หลังคากลางพัง ยิงโค้งลงได้'],[18.3,10.2,'เสาหิน'],
    [29.5,3.6,'ประตูเมืองเหนือ: ฝ่ายรับ'],[29.5,14.7,'ประตูเมืองใต้: ทั้งสองฝ่าย']]});
const IDEA_P1F=Object.assign({},IDEA_P1E,{leg8:'ฟ้า = ลำธาร • น้ำตาล = สะพาน • Z = ทางเข้าวิหาร',
  walls:IDEA_P1.walls,
  water:[[[0,30.2],[4,30.8],[8,30.2],[12,31],[16,30.4],[20,31.2],[24,30.6],[27.8,31.4]]],
  bridges:[[2.1,29.9,3.3,31.3],[8.7,29.6,10.3,31.4],[16.6,30,17.8,31.6]],
  lows:[[[15.3,16.3],[18.85,16.3]],[[20.15,16.3],[23.7,16.3],[23.7,7],[22.8,7]],[[21.5,7],[15.3,7],[15.3,10.5]],[[15.3,11.8],[15.3,16.3]]],
  brk:IDEA_P1.brk.concat([[23.3,13.2,24.1,14.6]]),
  high:[[14.6,13.3,16,14.8,'หน้าต่างชั้น 2 (ลม/ดิน)'],[16,7.3,21.2,8.3,'ระเบียงนักร้อง +3']],
  cover:[[8,14.5],[17,9.7],[22,9.7],[17,14.2],[22,14.2],[19.5,8.9]],
  choke:IDEA_P1.choke.concat([[2.7,30.6,'O1'],[9.5,30.5,'O2'],[17.2,30.8,'O3'],[19.5,16.3,'Z1'],[15.3,11.15,'Z2'],[23.7,13.9,'Z3'],[22.15,7,'Z4']]),
  flank:[[[3,39],[9.5,30.5],[16.75,20.5],[19.5,16.9]],[[3,39],[2.7,30.6],[2.7,20.5],[3.5,11.2],[14.7,11.15]],[[3,39],[17.2,30.8],[24.75,20.5],[25,14.2]]],
  areas:IDEA_P1C.areas.map((A,i)=>i===0?Object.assign({},A,{t:'ปะทะรอบแรก (ข้ามลำธาร)',at:[15,35.3]}):A),
  dist:[{c:'#c040ff',pts:[[3,39],[6.2,35],[9.5,31]],t:'บุก → สะพาน ~5 วิ'},{c:'#c040ff',pts:[[9.5,30],[13.1,25.6],[16.75,21.2]],t:'→ ซุ้มประตู ~6 วิ'},{c:'#1060e0',pts:[[44.7,5],[28.2,4.9],[22.15,7]],t:'รับ → ประตูหลังวิหาร 12 วิ'}],
  notes:[[0.6,32.6,'หินเหยียบข้ามน้ำ (แคบ)'],[10.4,32.6,'สะพานหิน'],[18.2,32.8,'สะพานซุงล้ม'],[16.5,34.2,'ลำธารลึก: ว่ายข้ามได้แต่ช้า • น้ำแข็งแช่เป็นสะพานได้'],
    [3.4,22.2,'กำแพงถล่มริมแม่น้ำ'],[17.6,22.4,'ซุ้มประตูกำแพงชั้นนอก'],[25.9,22.4,'ผนังร้าว (พังได้ ดิน/ไฟ)'],[4.6,19.5,'กำแพงเมืองชั้นนอกเก่า: จากแม่น้ำ ถึงกำแพงเมือง'],
    [4.2,6.4,'ท่อส่งน้ำโบราณ สูง 7 ม.'],[15.3,5.2,'วิหารเก่า: หลังคากลางถล่ม'],
    [20.3,17.7,'ประตูหน้า (ถนนตรงจากซุ้มประตู)'],[11.3,12.9,'ประตูข้าง'],[24.5,15.4,'ผนังร้าว (พังได้)'],[23.3,6.1,'ประตูหลัง'],
    [17,12.5,'โถงกลาง = จุดยึด'],[18.3,10.3,'แท่นบูชา + เสาโถง'],
    [29.5,3.6,'ประตูเมืองเหนือ: ฝ่ายรับ'],[29.5,14.7,'ประตูเมืองใต้: ทั้งสองฝ่าย']]});
const ROCK='rgba(110,110,105,.9)';
const IDEA_P1G=Object.assign({},IDEA_P1F,{leg8:'ทึบน้ำตาล = อาคาร • เทา = หินผา • ประ = ทางลอด/ในอาคาร',
  walls:[],
  blds:[[3.4,18.8,8.2,22.6,ROCK],[8.6,19.6,15.2,22.2],[15,18.6,16.1,22.4],[17.4,18.6,18.5,22.4],[18.7,19,24,22.6],[24.2,18.4,27.9,23.2,ROCK]],
  roofs:[[16.1,18.6,17.4,22.4]],
  brk:[[19.4,22.3,20.9,22.9],[23.3,13.2,24.1,14.6]],
  high:[[15,17.4,18.5,18.5,'หลังคาประตูด่าน +5 (ขึ้นจากฝั่งรับ)'],[14.6,13.3,16,14.8,'หน้าต่างชั้น 2 (ลม/ดิน)'],[16,7.3,21.2,8.3,'ระเบียงนักร้อง +3']],
  choke:[[2.2,20.7,'C2'],[16.75,20.5,'C1'],[23,20.8,'C3'],[2.7,30.6,'O1'],[9.5,30.5,'O2'],[17.2,30.8,'O3'],[19.5,16.3,'Z1'],[15.3,11.15,'Z2'],[23.7,13.9,'Z3'],[22.15,7,'Z4']],
  flank:[[[3,39],[9.5,30.5],[16.75,22.8],[16.75,18.2],[19.5,16.9]],[[3,39],[2.7,30.6],[2.2,22.8],[2.2,17],[3.5,11.2],[14.7,11.15]],[[3,39],[17.2,30.8],[23,23.4],[23,18.2],[25,15.6],[25,14.2]]],
  cover:[[8,14.5],[17,9.7],[22,9.7],[17,14.2],[22,14.2],[19.5,8.9],[12,24.5],[6,26.5],[20.5,26]],
  notes:[[0.6,32.6,'หินเหยียบข้ามน้ำ (แคบ)'],[10.4,32.6,'สะพานหิน'],[18.2,32.8,'สะพานซุงล้ม'],[16.5,34.2,'ลำธารลึก: ว่ายข้ามได้แต่ช้า • น้ำแข็งแช่เป็นสะพานได้'],
    [0.4,24,'ทางแคบริมแม่น้ำ'],[3.6,20.9,'ซากหอสังเกตการณ์'],[9.6,21.1,'โรงม้าเก่า (ทึบ)'],[13.3,24,'ประตูด่าน: ลอดซุ้ม กว้าง 6 ม.'],[19.2,21.1,'บ้านพักทหาร'],[19.6,24,'ทะลุในบ้าน: ประตูหน้า → หลัง'],[24.6,21.1,'หินผา'],[17.3,25.4,'ผนังบ้านพังได้ (ดิน/ไฟ) = ทางเข้าที่ 2'],
    [4.2,6.4,'ท่อส่งน้ำโบราณ สูง 7 ม.'],[15.3,5.2,'วิหารเก่า: หลังคากลางถล่ม'],
    [11.3,12.9,'ประตูข้าง'],[24.5,15.4,'ผนังร้าว (พังได้)'],[23.3,6.1,'ประตูหลัง'],
    [17,12.5,'โถงกลาง = จุดยึด'],[18.3,10.3,'แท่นบูชา + เสาโถง'],
    [29.5,3.6,'ประตูเมืองเหนือ: ฝ่ายรับ'],[29.5,14.7,'ประตูเมืองใต้: ทั้งสองฝ่าย']]});
const IDEA={
  walls:[ // proposed wall lines [x0,y0,x1,y1]
    [1,24.5,13.6,24.5],[16.6,24.5,24,24.5],[26.5,24.5,28,24.5],          // P1 ruined forest wall, gaps: west 0-1, road 13.6-16.6, east 24-26.5
    [104,27,104,35.5],[104,38.5,104,45.5],[104,48.5,104,50]],              // P3 inner bailey wall, gate 35.5-38.5, postern 45.5-48.5
  brk:[[37.4,40,38.4,44],[103.4,45.5,104.6,48.5]],                       // proposed breakable pieces [x0,y0,x1,y1]
  high:[ // high ground [x0,y0,x1,y1,label]
    [11,10,13.5,24,'ทางสูง +3 (ทางเดินบนซาก)'],[22,5,27,9,'ที่สูงฝ่ายรับ +3'],
    [40,35.2,52,36.8,'ระเบียงในฮอลล์ +3'],[104.6,27,106.6,50,'กำแพงเดินได้ +3']],
  cover:[[90,34],[95,44],[99,31.5],[88,40],[92,28],[98,38]],              // cover clusters (crates / pillars)
  choke:[[15.1,24.5,'C1'],[56.5,34.5,'C2'],[104,37,'C3']],
  main:[[[3,39],[15,25],[19,14.5]],[[41.4,14.7],[56.5,30],[56.5,38]],[[84,45.7],[97,38],[104,37],[109,43]]],
  flank:[[[3,39],[1.5,24.5],[4,13],[16,11.5]],[[7,36],[25,25],[25,15],[22,13]],
    [[41.4,14.7],[63,24],[66,43],[60,42]],[[41.4,14.7],[35,30],[37,42],[52,41]],
    [[84,45.7],[86,30],[103,28.5]],[[84,45.7],[96,47],[104,47],[109,47]]],
  notes:[[2,30,'ทางริมน้ำ (อ้อม)'],[25,29,'ทางป่าตะวันออก (อ้อม)'],[63,20,'ทางลานตะวันออก (อ้อม)'],[28.5,31,'พังผนังฮอลล์ (ดิน/ไฟ)'],[85,26,'ทางเลียบกำแพงเหนือ → บันไดขึ้นกำแพง'],[94,49.3,'ประตูเล็กพังได้']]};
const drawIdea=(name,outName,IDEA)=>{const C=CAMS[name];if(!C||!C.c)return;const src=C.cv,W=src.width,H=src.height;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(src,0,0);
  const P=(x,y)=>{const v=new T.Vector3(wx(x*90),0,wz(y*90)).project(C.c);return [(v.x+1)/2*W,(1-v.y)/2*H];};   // cells -> px
  g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(0,0,W,H);
  g.lineWidth=1;for(let c=0;c<=140;c+=5){const [x]=P(c,0);g.strokeStyle=c%10===0?'rgba(20,30,40,.4)':'rgba(20,30,40,.15)';g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();if(c%10===0){g.fillStyle='#111';g.font='bold 14px sans-serif';g.fillText(c,x+3,14);}}
  for(let r=0;r<=50;r+=5){const [,y]=P(0,r);g.strokeStyle=r%10===0?'rgba(20,30,40,.4)':'rgba(20,30,40,.15)';g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();if(r%10===0&&r>0){g.fillStyle='#111';g.fillText(r,3,y-3);}}
  const line=(pts,col,w,dash,arrow)=>{g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();pts.forEach((q,i)=>{const p=P(q[0],q[1]);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);});g.stroke();g.setLineDash([]);
    if(arrow){const a=P(...pts[pts.length-2]),b=P(...pts[pts.length-1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);g.fillStyle=col;g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(b[0]-18*Math.cos(an-0.45),b[1]-18*Math.sin(an-0.45));g.lineTo(b[0]-18*Math.cos(an+0.45),b[1]-18*Math.sin(an+0.45));g.closePath();g.fill();}};
  // zones
  F.cores.forEach((k,i)=>{if(IDEA.only&&i+1!==IDEA.only)return;if(IDEA.style==='ow'){const c=P(k.x/90,k.y/90);}for(const poly of WD.sgZone(k)){g.fillStyle='rgba(255,215,0,.5)';g.strokeStyle='#8a6d00';g.lineWidth=3;g.beginPath();poly.forEach((q,j)=>{const p=P(q[0]/90,q[1]/90);j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);});g.closePath();g.fill();g.stroke();}});
  for(const h of IDEA.high){const a=P(h[0],h[1]),b=P(h[2],h[3]);g.fillStyle='rgba(140,60,220,.35)';g.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);g.strokeStyle='#6a2bb8';g.lineWidth=2.5;g.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);}
  for(const A of IDEA.areas||[]){g.strokeStyle=A.c;g.lineWidth=A.w;g.beginPath();A.pts.forEach((q,i)=>{const p=P(q[0],q[1]);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);});g.closePath();g.stroke();
    const p=P(A.at[0],A.at[1]);g.font='bold 17px sans-serif';const w=g.measureText(A.t).width+10;g.fillStyle='rgba(0,0,0,.72)';g.fillRect(p[0]-4,p[1]-17,w,23);g.fillStyle=A.c;g.fillText(A.t,p[0]+1,p[1]+1);}
  for(const b of IDEA.blds||[]){const a=P(b[0],b[1]),c=P(b[2],b[3]);g.fillStyle=b[4]||'rgba(70,55,42,.88)';g.fillRect(a[0],a[1],c[0]-a[0],c[1]-a[1]);g.strokeStyle='#111';g.lineWidth=2;g.strokeRect(a[0],a[1],c[0]-a[0],c[1]-a[1]);}
  for(const b of IDEA.roofs||[]){const a=P(b[0],b[1]),c=P(b[2],b[3]);g.fillStyle='rgba(150,120,90,.55)';g.fillRect(a[0],a[1],c[0]-a[0],c[1]-a[1]);g.setLineDash([6,4]);g.strokeStyle='#111';g.lineWidth=2;g.strokeRect(a[0],a[1],c[0]-a[0],c[1]-a[1]);g.setLineDash([]);}
  for(const w of IDEA.water||[])line(w,'rgba(40,120,220,.85)',16);
  for(const b of IDEA.bridges||[]){const a=P(b[0],b[1]),c=P(b[2],b[3]);g.fillStyle='#8a6a4a';g.fillRect(a[0],a[1],c[0]-a[0],c[1]-a[1]);g.strokeStyle='#000';g.lineWidth=1.5;g.strokeRect(a[0],a[1],c[0]-a[0],c[1]-a[1]);}
  for(const w of IDEA.lows||[])line(w,IDEA.lowCol||'#8a5a2b',IDEA.lowW||6);
  for(const w of IDEA.walls)line([[w[0],w[1]],[w[2],w[3]]],'#2b2b33',9);
  for(const b of IDEA.brk){const a=P(b[0],b[1]),c=P(b[2],b[3]);g.fillStyle='rgba(255,120,0,.9)';g.fillRect(a[0],a[1],c[0]-a[0],c[1]-a[1]);g.strokeStyle='#000';g.lineWidth=1.5;g.strokeRect(a[0],a[1],c[0]-a[0],c[1]-a[1]);}
  for(const c of IDEA.cover){const p=P(c[0],c[1]);g.fillStyle='#6d5c48';for(const [dx,dy] of [[-9,-9],[3,-9],[-9,3],[3,3]])g.fillRect(p[0]+dx,p[1]+dy,9,9);}
  for(const r of IDEA.flank)line(r,IDEA.style==='ow'?'rgba(0,200,90,.95)':'rgba(240,130,0,.95)',IDEA.style==='ow'?5:4,IDEA.style==='ow'?null:[12,7],true);
  for(const D of IDEA.dist||[]){line(D.pts,D.c,4,[3,6],false);const e=P(...D.pts[Math.floor(D.pts.length/2)]);g.font='bold 17px sans-serif';const w=g.measureText(D.t).width+10;g.fillStyle='rgba(255,255,255,.9)';g.fillRect(e[0]+10,e[1]-17,w,23);g.fillStyle=D.c;g.fillText(D.t,e[0]+15,e[1]+1);}
  for(const r of IDEA.def||[])line(r,'rgba(20,80,220,.9)',4,[8,6],true);
  for(const r of IDEA.main)line(r,'rgba(210,20,30,.95)',6,null,true);
  for(const c of IDEA.choke){const p=P(c[0],c[1]);g.fillStyle='#d01020';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(p[0],p[1],17,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.font='bold 17px sans-serif';g.fillText(c[2],p[0]-12,p[1]+6);}
  for(const n of IDEA.notes){const p=P(n[0],n[1]);g.font='bold 15px sans-serif';const w=g.measureText(n[2]).width+10;g.fillStyle='rgba(255,255,255,.88)';g.fillRect(p[0]-4,p[1]-15,w,21);g.fillStyle='#7a4100';g.fillText(n[2],p[0]+1,p[1]+1);}
  for(const h of IDEA.high){const a=P(h[0],h[1]);g.font='bold 15px sans-serif';const w=g.measureText(h[4]).width+10;g.fillStyle='rgba(255,255,255,.88)';g.fillRect(a[0],a[1]-21,w,20);g.fillStyle='#5a1fa0';g.fillText(h[4],a[0]+5,a[1]-6);}
  for(const t of ['A','B'])for(const ph in F.sp[t]){if(IDEA.only&&+ph!==IDEA.only)continue;const s=F.sp[t][ph],c=P(s.x/90,s.y/90),r=RES.find(q=>q.ph==ph&&q.team===(t==='A'?'atk':'def'));if(IDEA.style==='ow'){g.fillStyle=t==='A'?'#b00010':'#0aa0c0';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(c[0]-16,c[1]-12);g.lineTo(c[0]+16,c[1]-12);g.lineTo(c[0],c[1]+16);g.closePath();g.fill();g.stroke();}tag(g,c[0],c[1],(t==='A'?'บุก ':'รับ ')+ph+(r?' '+r.moveSec+'วิ':''),t==='A'?'#b01020':'#1040b0','#fff');}
  if(IDEA.style==='ow'){const LX=W-470,LY=IDEA.legTop?40:H-280;g.fillStyle='rgba(255,255,255,.95)';g.fillRect(LX,LY,460,270);const row=(i,col,txt,kind)=>{const y=LY+30+i*29;g.fillStyle=col;g.strokeStyle=col;g.lineWidth=4;
      if(kind==='tri'){g.beginPath();g.moveTo(LX+12,y-12);g.lineTo(LX+36,y-12);g.lineTo(LX+24,y+6);g.closePath();g.fill();}else if(kind==='area'){g.strokeRect(LX+12,y-14,24,18);}else if(kind==='dot'){g.setLineDash([3,5]);g.beginPath();g.moveTo(LX+10,y-4);g.lineTo(LX+38,y-4);g.stroke();g.setLineDash([]);}else{g.beginPath();g.moveTo(LX+10,y-4);g.lineTo(LX+38,y-4);g.stroke();}
      g.fillStyle='#111';g.font='bold 17px sans-serif';g.fillText(txt,LX+48,y+2);};
    row(0,'#b00010','จุดเกิดฝั่ง ATTACKER','tri');row(1,'#0aa0c0','จุดเกิดฝั่ง DEFENSE','tri');row(2,'#00c85a','ทางแยกฝั่ง ATTACKER (3 ทาง)');row(3,'#c040ff','ระยะจากฝั่งบุกมา CHOKEPOINT','dot');
    row(4,'#1060e0','ระยะจากฝั่งกันมา จุดยึด','dot');row(5,'#c8c800','จุดปะทะฝั่ง ATTACK','area');row(6,'#ff7a1a','จุดปะทะฝั่ง DEFENSE','area');row(7,'#2b2b33','กำแพงใหม่ • C = คอขวด • ส้มทึบ = พังได้');row(8,IDEA.lowCol||'#8a5a2b',IDEA.leg8||(IDEA.lowCol?'O = ด่านนอก • Z = ทางเข้าจุดยึด':'น้ำตาล = กำแพงเตี้ย • O = ด่านนอก'));
    images[outName]=cv.toDataURL('image/jpeg',0.85);return;}
  const LY=IDEA.only?H-130:6;g.fillStyle='rgba(255,255,255,.93)';g.fillRect(W-640,LY,630,118);g.fillStyle='#111';g.font='bold 17px sans-serif';
  g.fillText('ตัวอย่างข้อเสนอ (ยังไม่ล็อก) • C = จุดคอขวด • แดง = ทางหลัก • ส้มประ = ทางอ้อม',W-628,LY+26);
  g.fillText('ม่วง = ที่สูง +3 ม. • เส้นดำหนา = กำแพงใหม่ • ส้มทึบ = จุดพังได้ใหม่',W-628,LY+52);
  g.fillText('สี่เหลี่ยมน้ำตาล = กลุ่มที่กำบัง • วิ = เวลาเดินปัจจุบัน (บอทวัด 8.75 ม./วิ)',W-628,LY+78);
  g.fillText(IDEA.only?'ฟ้าประ = ทางฝ่ายรับ • 1 ช่อง = 4.5 ม. • จุดเกิดเดิม':'1 ช่อง = 4.5 ม. • ตำแหน่งจุดเกิดยังเป็นของเดิม',W-628,LY+104);
  images[outName]=cv.toDataURL('image/jpeg',0.85);};
if(!QS.has('noidea'))drawIdea('fcstop_all',PRE+'_'+(QS.get('idea')||'idea'),QS.get('idea')==='p1'?IDEA_P1:QS.get('idea')==='p1b'?IDEA_P1B:QS.get('idea')==='p1c'?IDEA_P1C:QS.get('idea')==='p1d'?IDEA_P1D:QS.get('idea')==='p1e'?IDEA_P1E:QS.get('idea')==='p1f'?IDEA_P1F:QS.get('idea')==='p1g'?IDEA_P1G:QS.get('idea')==='p2'?IDEA_P2:QS.get('idea')==='p3'?IDEA_P3:IDEA);

for(const k in images)if(k.startsWith('fcstop_'))delete images[k];

const files=NOWALK?undefined:{'fcs_walk.json':JSON.stringify({res,trails})};
return {files,ph0:JSON.stringify(F.phases&&F.phases[0]&&F.phases[0][0]),bw0:JSON.stringify(F.bw&&F.bw[0]),MW:MW/20,MH:MH/20,walk,res:JSON.stringify(res),errs:HL.errs.slice(0,5),images};
