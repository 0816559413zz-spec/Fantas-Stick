// Nature bow: how far BA / half CA / full CA fly (flat aim from standing) before they hit the floor or expire. Metres = units / 20.
//   node tools/headless.js --game --url "index.html?nosw&playmap=hall-arena" --js tools/probes/nature-range.js --timeout 300 --quiet
for(let i=0;i<100&&!WD.MAPS['hall-arena'];i++)await HL.sleep(100);
const P=WD.PATHS.findIndex(x=>x.id==='nature');await HL.solo({kit:String(P),mode:'train'});
for(let k=0;k<5&&WD.screen!=='game';k++){WD.hostStart();HL.step(30);await HL.sleep(500);}for(let i=0;i<600&&WD.G.ph!=='play';i++)HL.step(1);HL.step(30);
{const m0=HL.me();WD.setKit(m0,String(P));m0.kt=m0.kit;m0.kitN=m0.kit;HL.step(30);}
const G=WD.G,me=HL.me(),I=WD.INPUT,out=[WD.MAPID+' path '+me.pathIdx+' nature '+P];
const list=()=>G.proj;
const test=(name,fn)=>{me.x=400;me.y=400;me.z=0;HL.aim(0,0);HL.step(10);fn();let pr=null,d=0;
  for(let f=0;f<240;f++){HL.step(1);const L=list();const q=L&&L.find(q=>/^nk(arr|cp|ca)$/.test(q.type));if(q){pr=q;d=Math.max(d,Math.hypot(q.x-400,q.y-400));}else if(pr)break;}
  out.push('types '+[...new Set((G.proj||[]).map(q=>q.type))].join('/')+' | '+name+': '+(d/20).toFixed(1)+' m');I.fire=0;I.sh=0;HL.step(30);};
test('BA',()=>{I.fire=1;HL.step(2);I.fire=0;});
test('CA half',()=>{I.sh=1;HL.step(45);I.sh=0;});
test('CA full',()=>{I.sh=1;HL.step(100);I.sh=0;});
return out;
