// Storm ult Thunder Flash in a real match: probe (charges, dummy HP, inv) + frames → shots/motion_tflash_<cam>_NNN.jpg
//  node tools/headless.js --game --url "index.html?nosw&cam=side" --js tools/capture-storm-flash.js --timeout 300 --quiet
const q=new URLSearchParams(location.search),camMode=q.get('cam')||'side';
for(let i=0;i<150&&!document.getElementById('btnSolo');i++)await HL.sleep(100);
await HL.solo({mode:'train',kit:String(WD.PATHS.findIndex(p=>p.id==='storm'))});
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
await HL.sleep(400);HL.aim(0,0.05);HL.step(20);
const p=HL.me(),d=HL.dummy(200,30);if(d){d.spd=0;d.ax=d.x;d.ay=d.y;}
const info={ult:p.ultId,tf0:[p.tfN,p.tfP]};
p.ult=100;p._tfL=0;HL.step(2);info.tfAfterGrant=[p.tfN,+(p.tfP||0).toFixed(1),p.ult];
// fixed world camera (HL.cam follows the drawn body, which blinks around): placed once from the start pose, side = from the right
{const o=HL.o(),T=WD.THREE,P=o.g.position.clone(),ry=o.g.rotation.y,f=new T.Vector3(Math.sin(ry),0,Math.cos(ry)),r=new T.Vector3(-Math.cos(ry),0,Math.sin(ry)),dist=+(q.get('dist')||13),fw=+(q.get('fwd')||7);
  const look=P.clone().addScaledVector(f,fw).add(new T.Vector3(0,1.5,0)),pos=camMode==='back'?P.clone().addScaledVector(f,-dist*.55).add(new T.Vector3(0,+(q.get('h')||4),0)):look.clone().addScaledVector(r,dist).add(new T.Vector3(0,+(q.get('h')||4),0));
  if(camMode!=='game')WD.camHook=cam=>{cam.position.copy(pos);cam.lookAt(look);};}   // cam=game: real player camera (Thunder Flash camera move)
HL.step(4);
const hp0=d?d.hp:0,images={},probe=[];
for(let f=0;f<74;f++){const t=f/30;if(f===3){const I=WD.INPUT;I.c=I.c||{};I.c.x=(I.c.x|0)+1;}
  if(d){d.x=d.ax;d.y=d.ay;}HL.step(2);const o=HL.o();
  if(f%3===0)probe.push([+t.toFixed(2),p.tfU?1:0,+(p.inv||0).toFixed(2),p.tfN,d?Math.round(d.hp):0,p.dch,o?[+o.g.position.x.toFixed(1),+o.g.position.y.toFixed(1),+o.g.position.z.toFixed(1)]:0]);
  const c=HL.snap(420),x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.7)';x.fillRect(0,0,c.width,20);x.font='bold 12px sans-serif';x.fillStyle='#fff';x.fillText('Thunder Flash '+camMode+'  t='+t.toFixed(2),6,14);
  images['motion_tflash_'+camMode+'_'+String(f).padStart(3,'0')]=c.toDataURL('image/jpeg',0.84);
  if(f%10===0)await HL.sleep(0);}
info.dmg=d?hp0-d.hp:0;info.tfEnd=[p.tfN,+(p.tfP||0).toFixed(1)];info.snapTf=WD.VIEW?.cur?.P?.find(x=>x.id===p.id)?.tf;
if(HL.errs.length)throw new Error(HL.errs.join('\n'));
return {info:JSON.stringify(info),probe:JSON.stringify(probe),images};
