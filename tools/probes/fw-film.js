// Film Frostforge big 3rd wave (frame by frame after it spawns) + Glacier Wall (12 m, impact). Frames gb_<seg>_NNNN
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/fw-film.js --timeout 600 --quiet
for(let t=0;;t++){try{await HL.solo({kit:'1',mode:'train'});break;}catch(e){if(t>20)throw e;await HL.sleep(1000);}}HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},out=[],slot=id=>me.kitIds.indexOf(id),cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
const snap=(seg,i)=>{images['gb_'+seg+'_'+String(i).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);};
const big=()=>WD.G.proj.some(q=>q.type==='fswave'&&q.big);
HL.aim(me.ang,0.1);HL.step(10);
for(const [seg,cam,opt] of [['b3game','game',null],['b3side','side',{dist:11,h:2}]]){
  cdz();WD.castSlot(me,slot('frostforge'));HL.step(30);HL.cam(cam==='game'?null:cam,opt||{});
  let n=0;const ring=[];for(;n<400&&!big();n++){I.fire=1;HL.step(1);ring.push(HL.snap(640).toDataURL('image/jpeg',0.85));if(ring.length>8)ring.shift();}I.fire=0;out.push(seg+' big after '+n);ring.forEach((d,i)=>{images['gb_'+seg+'_'+String(i).padStart(4,'0')]=d;});
  for(let i=8;i<30;i++){HL.step(i<14?1:2);snap(seg,i);}HL.step(120);}
for(const [seg,cam,opt] of [['wgame','game',null],['wside','side',{dist:18,h:6}]]){
  cdz();HL.cam(cam==='game'?null:cam,opt||{});out.push(seg+' slot '+slot('glacierwall'));
  for(let i=0;i<70;i++){if(i===2)WD.castSlot(me,slot('glacierwall'));HL.step(i>8&&i<30?1:2);snap(seg,i);}HL.step(300);}
return {images,out};
