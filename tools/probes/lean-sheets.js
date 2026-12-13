// Side-view sheets for the sweep's lean flags (review step 8): Frost Lunge, Permafrost, Storm Aura, Rock Ride.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/lean-sheets.js --w 960 --h 540 --timeout 600 --quiet   → shots/sweep_lean_<skill>.jpg
const images={},I=WD.INPUT;
for(const [cls,id,secs] of [['frost','frostlunge',1.2],['frost','permafrost',2.4],['storm','stormaura',2.4],['earth','rockride',2.4]]){
  await HL.solo({kit:String(WD.PATHS.findIndex(p=>p.id===cls)),mode:'train'});
  for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
  for(let i=0;i<80&&!(HL.o()&&HL.o().fileModel);i++){HL.step(2);await HL.sleep(150);}
  document.getElementById('intro')?.classList.add('gone');
  const me=HL.me();for(const k in me.cd)me.cd[k]=0;HL.aim(me.ang,-0.02);HL.step(60);
  HL.cam('side',{dist:6,h:1.3,look:[0,1.1,0]});HL.step(4);
  const fr=[],n=8;WD.castSlot(me,me.kitIds.indexOf(id));if(id!=='frostlunge')I.u=1;
  for(let i=0;i<n;i++){HL.step(Math.round(secs*60/n));fr.push({c:HL.snap(360),label:id+' '+((i+1)*secs/n).toFixed(2)+'s'});}
  I.u=0;HL.cam(null);images['sweep_lean_'+id]=HL.sheet(fr,4);
}
return {images,errors:HL.errs.slice(0,3)};
