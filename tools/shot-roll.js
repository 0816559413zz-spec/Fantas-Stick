// Dash 1 roll frame strip (every frame, side camera) → shots/motion_roll<tag>_NNN.jpg  (&tuck=, &c=, &drop= override D2R; &kit=)
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
for(let i=0;i<300&&!(HL.o()&&HL.o().fileModel);i++){HL.step(1);await HL.sleep(20);}
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const u=new URLSearchParams(location.search),TAG=u.get('tag')||'',p=HL.me(),I=WD.INPUT,images={};
if(u.has('kit')){WD.setKit(p,u.get('kit'));HL.step(5);}
for(const k of ['shoulder','lin','r0','r1','rigid'])if(u.has(k))WD.D2R[k]=+u.get(k);const DIR=+(u.get('dir')||0);
p.x=340;p.y=300;HL.aim(Math.PI/2,0.02);HL.step(40);const CB=u.get('cam')==='back',G0=HL.o().g.position,OX=G0.x-p.x/20,OZ=G0.z-p.y/20,X0=G0.x;   // camera follows the sim position (not the spinning model)
WD.camHook=c=>{const m=HL.me(),wx=m.x/20+OX,wz=m.y/20+OZ,h=m.z||0;if(CB){c.position.set(X0+1.6,1.2+h,wz-5);c.lookAt(X0,0.6+h,wz);}else{c.position.set(wx-4,0.9+h,wz);c.lookAt(wx,0.6+h,wz);}};
const K=['u','d','l','r'][DIR];I[K]=1;
for(let i=0;i<56;i++){if(i===3)I.c.sp=(I.c.sp|0)+1;if(i===6)I[K]=0;HL.step(1);if(i>=1&&i%2===1)images['motion_roll'+TAG+'_'+String(i).padStart(3,'0')]=HL.snap(360).toDataURL('image/jpeg',.82);}
I[K]=0;WD.camHook=null;return {roll:p.d2r,images};
