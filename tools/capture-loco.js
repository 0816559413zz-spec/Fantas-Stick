// Smooth-movement GIF frames on the arena graybox → shots/motion_<pre>_<clip>_NNN.jpg (pack: python tools/pack-motion-gif.py <pre>_<clip> --fps 30)
//  node tools/headless.js --game --url "index.html?nosw&playmap=arena-test" --js tools/capture-loco.js --timeout 900 --quiet
//  &only=flip2,ledge,walk,strafe,back,diag,turn,jump,drop,roll,rollside,flip,redir,ledge,yank (default all) • &pre=<tag> (default loco)
const q=new URLSearchParams(location.search),ALL='game,flip2,rollback,walk,strafe,back,diag,turn,jump,drop,roll,rollside,flip,redir,ledge,yank',ONLY=(q.get('only')||ALL).split(','),PRE=q.get('pre')||'loco';
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
for(let i=0;i<300&&!(HL.o()&&HL.o().fileModel);i++){HL.step(1);await HL.sleep(20);}
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}   // training dummies out of the shots
const p=HL.me(),I=WD.INPUT,T=WD.THREE,images={},log={};if(q.has('kit')){const k=q.get('kit');WD.setKit(p,k==='dark'?String(WD.DARKP):k);HL.step(20);}   // setKit rebuilds the model: the cloth sim (js/49) does not follow it, so the default kit shows the real robe
if(q.has('warm'))await HL.sleep(+q.get('warm')*1000);   // let async shader compiles finish (else the model pops in during the first clip)
const key=(u,d,l,r)=>{I.u=u;I.d=d;I.l=l;I.r=r;};
const press=k=>{I.c[k]=(I.c[k]|0)+1;};
const W2=(x,y)=>[(x-WD.MW/2)/20,(y-WD.MH/2)/20];   // sim px → world x,z
// camera: fixed world direction (set at clip start) that follows the character
let cam=null,OFF=null;
const simP=()=>{const o=HL.o();if(!OFF&&o){OFF=[o.g.position.x-p.x/20,o.g.position.z-p.y/20];}return {x:p.x/20+OFF[0],y:q.has('fixy')?(cam&&cam.y0!==undefined?cam.y0:(cam&&(cam.y0=o.zs))):o.zs??o.g.position.y,z:p.y/20+OFF[1]};};   // &fixy: camera height stays (jumps read as jumps)   // follow the sim, not the spinning model
const follow=(side,back,up,look=1.0)=>{const yaw=WD.yaw0;const fx=Math.cos(yaw),fz=Math.sin(yaw),rx=-fz,rz=fx;   // sim yaw → world dir (x,z)
  cam={side,back,up,look,fx,fz,rx,rz};
  WD.camHook=c=>{const o=HL.o();if(!o)return;const P=simP();c.position.set(P.x+cam.rx*cam.side-cam.fx*cam.back,P.y+cam.up,P.z+cam.rz*cam.side-cam.fz*cam.back);c.lookAt(P.x,P.y+cam.look,P.z);};};
const place=(x,y,z,yaw)=>{key(0,0,0,0);p.x=x;p.y=y;p.z=z||0;p.vz=0;p.vx=p.vy=0;p.mvx=p.mvy=0;p.ldg=null;p.ldgCd=0;p.dash=0;p.d2f=0;p.d2n=0;p.d2cd=0;p.cd.dodge=0;
  HL.aim(yaw,0.02);WD.yaw0=yaw;HL.step(40);};
const clip=(name,n,fn)=>{const fr=[];let zMax=0,z0=p.z;for(let i=0;i<n;i++){fn(i);HL.step(2);zMax=Math.max(zMax,p.z-z0);fr.push(HL.snap(+(q.get('res')||440)));}
  fr.forEach((c,i)=>{images['motion_'+PRE+'_'+name+'_'+String(i).padStart(3,'0')]=c.toDataURL('image/jpeg',.84);});log[name]={n,peak:Math.round(zMax*100)/100,end:[Math.round(p.x),Math.round(p.y),Math.round(p.z*100)/100]};};
const S=Math.PI/2;
// walking in the corridor x=17 m (sim 340), heading south (yaw +pi/2)
// Mixamo layers (not in the default list): standing shots, shots while running, a hit, long idle
if(ONLY.includes('shoot')){place(340,380,0,S);follow(3.2,-2.4,1.4);clip('shoot',44,i=>{I.fire=(i>=4&&i<6)||(i>=22&&i<24)?1:0;});I.fire=0;}
// preview any clips on the upper-body layer: &clips=mx_atk2h1,mx_atk2h2 (frames every 2 steps for the whole clip)
if(q.has('clips'))for(const n of q.get('clips').split(',')){place(340,380,0,S);follow(3.0,-2.6,1.3);const o=HL.o(),A=o.anim,U=A.up;if(!U||!A.acts[n])continue;
  if(!U.acts[n]){const c=A.acts[n].getClip(),bones=U.b.map(b=>b.name);U.acts[n]=U.mixer.clipAction(new T.AnimationClip(n+'_up',c.duration,c.tracks.filter(t=>bones.includes(t.name.split('.')[0]))));}
  const a=U.acts[n],d=a.getClip().duration;if(U.cur&&U.cur!==a)U.cur.stop();a.reset();a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=1;a.play();U.cur=a;U.end=d;U.rel=0;U.w=1;
  clip('c_'+n,Math.ceil(d*30),i=>{});}
if(ONLY.includes('shootside')){place(340,380,0,S);follow(4.2,0,1.3);clip('shootside',184,i=>{I.fire=i%23===3?1:0;});I.fire=0;}
if(ONLY.includes('shoot8')){place(340,380,0,S);follow(3.6,-1.6,1.4);clip('shoot8',184,i=>{I.fire=i%23===3?1:0;});I.fire=0;}
// front / back views: run + 2 shots, stop, 2 standing shots (user 2026-12-14)
for(const [nm,bk] of [['povf',-4.2],['povb',4.2]])if(ONLY.includes(nm)){place(220,540,0,0);follow(1.7,bk,1.5,1.1);clip(nm,110,i=>{key(i<56?1:0,0,0,0);I.fire=[14,36,72,94].includes(i)?1:0;});I.fire=0;}
// head close-ups: front, 3/4, side, back (stills)
if(ONLY.includes('heads')){place(220,540,0,0);HL.step(60);for(const [nm,sd,bk] of [['f',.01,-1.5],['q',.95,-1.15],['s',1.5,0],['b',.01,1.5]]){follow(sd,bk,1.78,1.76);clip('head_'+nm,1,i=>{});}}
// basic attack of each class held 60 frames: &only=ba&skk=1,2
if(ONLY.includes('ba'))for(const k of (q.get('skk')||'1').split(',')){WD.setKit(p,k);if(WD.KITS)WD.KITS[p.id]=k;HL.step(30);place(220,540,0,0);follow(+(q.get('cs')||2.6),+(q.get('cb')||-2.6),1.4,1.1);HL.step(10);
  clip('ba'+k,72,i=>{WD.INPUT.fire=i>=3&&i<63?1:0;});
  if(k==='3'){place(220,540,0,0);HL.step(10);clip('ba'+k+'t',72,i=>{WD.INPUT.fire=(i>=3&&i<6)||(i>=25&&i<28)||(i>=47&&i<50)?1:0;});}WD.INPUT.fire=0;HL.step(20);}
// skills of one class: &only=skills&skk=1,2 (path ids) • each slot cast standing, 3/4 front camera, 52 frames
if(ONLY.includes('skills'))for(const k of (q.get('skk')||'1').split(',')){WD.setKit(p,k);if(WD.KITS)WD.KITS[p.id]=k;HL.step(30);
  const SN=+(q.get('skn')||52);
  for(let s=0;s<4;s++){WD.setKit(p,k);HL.step(50);place(220,540,0,0);for(const c in p.cd)p.cd[c]=0;follow(2.6,-2.6,1.4,1.1);HL.step(10);
    clip('sk'+k+'_'+s,SN,i=>{if(i===3){try{WD.castSlot(p,s);}catch(e){}}});}}
// whole-body state skills (MOCAP.full): &only=full (&fs=lunge,perma,ride,ov,tp)
if(ONLY.includes('full')){const FS=(q.get('fs')||'lunge,perma,ride,ov,tp').split(',');
  const go=(kit,nm,n,fn)=>{if(!FS.includes(nm))return;WD.setKit(p,kit);if(WD.KITS)WD.KITS[p.id]=kit;HL.step(50);place(+(q.get('fx')||220),+(q.get('fy')||540),0,+(q.get('fa')||0));for(const c in p.cd)p.cd[c]=0;follow(+(q.get('cs')||2.6),+(q.get('cb')||-2.6),1.4,1.1);HL.step(10);clip('f_'+nm,n,fn);key(0,0,0,0);HL.step(40);};
  go('1','lunge',64,i=>{if(i===3)WD.castSlot(p,1);});
  go('1','perma',70,i=>{key(1,0,0,0);if(i===3)WD.castSlot(p,2);});
  go('6','ride',70,i=>{key(1,0,0,0);if(i===3)WD.castSlot(p,2);});
  go('2','ov',50,i=>{if(i===3)WD.castSlot(p,1);});
  go('2','tp',80,i=>{if(i===1)HL.aim(+(q.get('fa')||0),+(q.get('tpp')||0.3));if(i===2)WD.castSlot(p,0);if(i===30){for(const c in p.cd)p.cd[c]=0;WD.castSlot(p,1);}});}
if(ONLY.includes('runshoot')){place(340,300,0,S);follow(4.2,0,1.2);clip('runshoot',44,i=>{key(i<36?1:0,0,0,0);I.fire=(i>=10&&i<12)||(i>=24&&i<26)?1:0;});I.fire=0;}
if(ONLY.includes('hit')){place(340,380,0,S);follow(3.2,-2.4,1.4);clip('hit',30,i=>{if(i===4||i===18)HL.o().hitT=0.25;});}
if(ONLY.includes('idle')){place(340,380,0,S);follow(3.2,-2.4,1.4);HL.step(500);clip('idle',40,i=>{HL.step(6);});}
if(ONLY.includes('walk')){place(340,300,0,S);follow(4.2,0,1.2);clip('walk',50,i=>key(i<34?1:0,0,0,0));}
if(ONLY.includes('strafe')){place(340,300,0,0);follow(0.01,4.5,1.6);WD.camHook&&0;clip('strafe',44,i=>key(0,0,0,i<32?1:0));}
if(ONLY.includes('back')){place(340,460,0,S);follow(4.2,0,1.2);clip('back',44,i=>key(0,i<32?1:0,0,0));}
if(ONLY.includes('diag')){place(340,300,0,S);follow(4.2,-1.5,1.4);clip('diag',44,i=>key(0,i<32?1:0,i<32?1:0,0));}
if(ONLY.includes('turn')){place(340,380,0,S);follow(0.01,-4.5,1.8);clip('turn',44,i=>{if(i>=6&&i<22)HL.aim(S+2.4*(i-5)/16,0.02);});}
if(ONLY.includes('jump')){place(340,300,0,S);follow(4.4,0,1.3);clip('jump',46,i=>{key(i<30?1:0,0,0,0);if(i===6)press('jp');});}
// hard landing: run off the 3.6 m balcony top (box 2..8 x 3..9 m) heading east
if(ONLY.includes('drop')){place(120,120,3.6,0);follow(0.01,-5,2.2,0.2);cam.side=4.5;cam.back=0;clip('drop',50,i=>{key(i<14?1:0,0,0,0);if(i===4)press('jp');});}
// Dash 1 roll forward / sideways, Dash 2 flip, flip with redirect
if(ONLY.includes('roll')){place(340,300,0,S);follow(4.2,0,1.2);clip('roll',48,i=>{key(i<30?1:0,0,0,0);if(i===4)press('sp');});}
if(ONLY.includes('rollback')){place(340,380,0,S);follow(4.2,0,1.2);clip('rollback',44,i=>{key(0,i<6?1:0,0,0);if(i===3)press('sp');});}
if(ONLY.includes('rollside')){place(340,380,0,S);follow(0.01,-4.5,1.6);clip('rollside',44,i=>{key(0,0,i<6?1:0,0);if(i===3)press('sp');});}
if(ONLY.includes('flip')){place(340,300,0,S);follow(4.8,0,1.5);clip('flip',50,i=>{key(i<30?1:0,0,0,0);if(i===3)press('sp');if(i===14)press('sp');});}
// flip in the open (x 14 m, z 28 m, heading east): roll then flip, wide side camera
if(ONLY.includes('flip2')){place(260,540,0,0);follow(-4.2,0.3,2.2,1.0);clip('flip2',60,i=>{key(i<40?1:0,0,0,0);if(i===3)press('sp');if(i===23)press('sp');});}
if(ONLY.includes('redir')){place(340,300,0,S);follow(0.01,-6,3.2,0.6);clip('redir',50,i=>{const half=p.d2f===1&&!p.d2g&&WD.G.time-p.d2t>p.d2dur*0.5;key(i<26&&!half?1:0,0,0,half||p.d2rd?1:0);if(i===3)press('sp');if(i===14)press('sp');});log.redir.rd=p.d2rd|0;}
// ledge: platform 2.4 m (box x 16..22 m, z 7..11 m), south face at sim y 220 → face north
if(ONLY.includes('ledge')){place(380,262,0,-S);follow(1.8,3.4,2.3,1.5);clip('ledge',96,i=>{const h=p.ldg&&p.ldg.ph===0;key(i<20||h&&p.ldg.t>1.0?1:0,0,0,h&&p.ldg.t>0.3&&p.ldg.t<0.9?1:0);if(i===4)press('jp');});}
if(ONLY.includes('yank')){place(380,262,0,-S);follow(3.2,2.6,1.8,1.5);clip('yank',62,i=>{const h=p.ldg&&p.ldg.ph===0;key(i<20?1:0,0,0,0);if(i===4)press('jp');if(h&&p.ldg.t>0.35&&p.ldg.t<0.4)press('jp');});}
// real game camera: run, catch the 2.4 m ledge, hold W (pull zoom), run across, drop off (landing dip), roll, flip
if(ONLY.includes('game')){place(380,330,0,-S);WD.camHook=null;if(q.has('pull'))WD.CAMFX.pull=q.get('pull');
  clip('game',150,i=>{const h=p.ldg&&p.ldg.ph===0;key(i<95?1:0,0,0,0);if(i===12)press('jp');if(i===112)press('sp');if(i===124)press('sp');if(i>=108)key(1,0,0,0);});}
key(0,0,0,0);WD.camHook=null;
return {log,errs:HL.errs.slice(0,5),images};
