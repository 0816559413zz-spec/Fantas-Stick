// Dash 1 roll frame strip (every frame, side camera) → shots/motion_roll<tag>_NNN.jpg  (&tuck=, &c=, &drop= override D2R; &kit=)
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const u=new URLSearchParams(location.search),TAG=u.get('tag')||'',p=HL.me(),I=WD.INPUT,images={};
if(u.has('kit')){WD.setKit(p,u.get('kit'));HL.step(5);}
for(const k of ['tuck','c','drop'])if(u.has(k))WD.D2R[k]=+u.get(k);
p.x=340;p.y=300;HL.aim(Math.PI/2,0.02);HL.step(40);WD.camHook=c=>{const P=HL.o().g.position;c.position.set(P.x-4,P.y+0.9,P.z);c.lookAt(P.x,P.y+0.6,P.z);};I.u=1;
for(let i=0;i<34;i++){if(i===3)I.c.sp=(I.c.sp|0)+1;HL.step(1);if(i>=3&&i<30&&i%2===1)images['motion_roll'+TAG+'_'+String(i).padStart(3,'0')]=HL.snap(360).toDataURL('image/jpeg',.82);}
I.u=0;WD.camHook=null;return {roll:p.d2r,images};
