// Still shots of the ledge hang from 3 angles → shots/hang_*.jpg
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const p=HL.me(),I=WD.INPUT,images={};{const u=new URLSearchParams(location.search);for(const k of ['elHang','armUp','armIn','lean'])if(u.has(k))WD.LDGP[k]=+u.get(k);}const TAG=new URLSearchParams(location.search).get('tag')||'';HL.aim(-Math.PI/2,0.02);
p.x=380;p.y=262;p.z=0;HL.step(30);I.u=1;for(let i=0;i<70;i++){if(i===4)I.c.jp=(I.c.jp|0)+1;HL.step(1);if(p.ldg){I.u=0;}}
I.u=0;HL.step(30);
const q=new URLSearchParams(location.search),ph=q.get('ph');
for(const [n,m,o] of [['back','back',{dist:2.6,h:2.4,look:[0,1.6,0]}],['front','front',{dist:1.8,h:2.9,look:[0,1.4,0]}],['q','q34',{dist:2.4,h:1.4,look:[0,1.5,0]}]]){HL.cam(m,o);HL.step(2);images['hang'+TAG+'_'+n]=HL.snap(520).toDataURL('image/jpeg',.85);}
const o=HL.o();HL.cam(null);return {ldg:!!p.ldg,z:p.z,arms:[o.armR.rotation.x,o.armL.rotation.x].map(v=>+v.toFixed(2)),images};
