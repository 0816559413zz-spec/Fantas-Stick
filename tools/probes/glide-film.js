// Film Fire Dash (Pyro kit). Frames gf_<seg>_NNNN. ?seg via HL arg not needed: all segments.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/glide-film.js --timeout 600 --quiet
await HL.solo({kit:'0',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},slot=id=>me.kitIds.indexOf(id);
const film=(seg,N,cam,fn)=>{HL.cam(cam==='game'?null:cam,cam==='side'?{dist:3.6,h:1.1}:{});for(let i=0;i<N;i++){fn&&fn(i);HL.step(2);images['gf_'+seg+'_'+String(i).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);}};
const cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
HL.aim(me.ang+Math.PI,0.05);HL.step(10);
film('fire_game',60,'game',i=>{if(i===4)WD.castSlot(me,slot('firedash'));if(i>20&&i<40)HL.aim(me.ang+0.04,0.05);if(i===50)WD.castSlot(me,slot('firedash'));});
cdz();film('fire_side',36,'side',i=>{if(i===2)WD.castSlot(me,slot('firedash'));if(i===32)WD.castSlot(me,slot('firedash'));});
return {images};
