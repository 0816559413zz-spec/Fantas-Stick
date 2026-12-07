// Rock Surf camera steering check: ride while the camera turns and looks down at the floor; logs ride heading vs camera yaw and height.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/surf-cam.js --timeout 400 --quiet   (&pitch=-0.35)
const q=new URLSearchParams(location.search),PIT=+(q.get('pitch')||-0.35);
WD.SHR&&(WD.SHR.on=false);
const P=WD.PATHS.findIndex(x=>x.id==='earth');await HL.solo({kit:String(P),mode:'train'});HL.step(30);
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const me=HL.me();me.kitIds=['stonemark','mudswamp','rocksurf','rampart'];me.cd.r=0;me.cd.e=0;
const y0=me.ang;HL.aim(y0,PIT);HL.step(20);
const images={},log=[];
if(q.get('roll')){const I=WD.INPUT;I.u=1;I.c.sp=(I.c.sp|0)+1;HL.step(10);I.u=0;}
WD.castSlot(me,2);
for(let i=0;i<150;i++){const yaw=y0+(i>30&&i<90?(i-30)/60*1.6:i>=90?1.6:0);HL.aim(yaw,PIT);HL.step(2);
  const S=me.esurf;if(i%5===0)log.push(i+':'+(S?['ph'+S.ph,'hd'+(Math.atan2(S.dy,S.dx)-y0).toFixed(2),'cam'+(yaw-y0).toFixed(2),'dz'+S.dz.toFixed(2),'z'+(me.z||0).toFixed(1)].join(','):'off'));
  if(i%2===0)images['motion_scam_'+String(i/2).padStart(3,'0')]=HL.snap(560).toDataURL('image/jpeg',0.85);}
return {log:log.join(' | '),images};
