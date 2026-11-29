// Darkness basic attack (scythe) in a real match: holds fire, records frames → shots/motion_dkba_<cam>_NNN.jpg
//  node tools/headless.js --game --url "index.html?nosw&cam=front" --js tools/capture-dark-ba.js --timeout 240 --quiet
//  cam = front | side | back | q34 • &seconds=2.4 • &tap=1 (single clicks instead of holding)
const q=new URLSearchParams(location.search),camMode=q.get('cam')||'front',sec=+(q.get('seconds')||2.4),tap=q.get('tap')==='1';
for(let i=0;i<150&&!document.getElementById('btnSolo');i++)await HL.sleep(100);
const P=WD.PATHS.findIndex(p=>p.id==='darkness');
await HL.solo({mode:'train',kit:String(P)});
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
await HL.sleep(600);HL.aim(0,0.05);HL.step(20);
const p=HL.me(),d=HL.dummy(140,0);if(d){d.spd=0;d.ax=d.x;d.ay=d.y;}
// one swing first so the body faces the aim, then wait it out (camera is placed after)
if(q.get('pre')!=='0'){for(let f=0;f<6;f++){HL.input({fire:1});HL.step(2);}HL.input({fire:0});for(let f=0;f<110;f++){if(d){d.x=d.ax;d.y=d.ay;}HL.step(2);if(f%20===0)await HL.sleep(0);}}
HL.cam(camMode,{dist:+(q.get('dist')||4.2),h:+(q.get('h')||1.4),look:[0,1.15,+(q.get('fwd')||0.8)]});
HL.step(4);
const images={},probe=[];
for(let f=0;f<Math.ceil(sec*30);f++){const t=f/30;
  const on=tap?(t>0.2&&t<0.26)||(t>1.2&&t<1.26):t>0.2&&t<sec-0.6;HL.input({fire:on?1:0});
  if(d){d.x=d.ax;d.y=d.ay;}
  HL.step(2);
  const o=HL.o();
  if(f%3===0&&o){const w=o.darkWeapon,v=new WD.THREE.Vector3(),g=new WD.THREE.Vector3();o.g.getWorldPosition(g);if(w)w.getWorldPosition(v);
    probe.push([+t.toFixed(2),on?1:0,w&&w.visible?1:0,+v.distanceTo(g).toFixed(2),+o.armR.rotation.x.toFixed(2),+o.armR.rotation.z.toFixed(2),+o.armL.rotation.x.toFixed(2),+o.armL.rotation.z.toFixed(2),o.darkBaSide??0,+o.g.rotation.y.toFixed(2)]);}
  const c=HL.snap(420),x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.7)';x.fillRect(0,0,c.width,20);x.font='bold 12px sans-serif';x.fillStyle='#fff';x.fillText('Darkness BA '+camMode+(tap?' tap':' hold')+'  t='+t.toFixed(2)+(on?'  [fire]':''),6,14);
  images['motion_dkba_'+camMode+'_'+String(f).padStart(3,'0')]=c.toDataURL('image/jpeg',0.84);
  if(f%10===0)await HL.sleep(0);}
if(HL.errs.length)throw new Error(HL.errs.join('\n'));
return {probe:JSON.stringify(probe),images};
