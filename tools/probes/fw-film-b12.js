// Film Frostforge beats 1+2 (normal waves) side + game; also log blade-tip vs wave heights. Frames gb_b12<cam>_NNNN
for(let t=0;;t++){try{await HL.solo({kit:'1',mode:'train'});break;}catch(e){if(t>20)throw e;await HL.sleep(1000);}}HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},out=[],slot=id=>me.kitIds.indexOf(id),T=WD.THREE,v=new T.Vector3();
const waves=()=>WD.G.proj.filter(q=>q.type==='fswave'&&!q.big);
HL.aim(me.ang,0.1);HL.step(10);
for(const [seg,cam,opt] of [['b12side','side',{dist:8,h:1.6}],['b12game','game',null]]){
  for(const k in me.cd)me.cd[k]=0;WD.castSlot(me,slot('frostforge'));HL.step(90);HL.cam(cam==='game'?null:cam,opt||{});
  const seen=new Set();let n=0;
  for(let i=0;i<60;i++){I.fire=(i<2||(i>=24&&i<26))?1:0;HL.step(1);images['gb_'+seg+'_'+String(i).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);
    for(const q of waves())if(!seen.has(q.id)){seen.add(q.id);const o=HL.o(),W=o.sword;W.updateWorldMatrix(true,false);v.set(0,-2.05,0).applyMatrix4(W.matrixWorld);const t=v.y;v.set(0,-0.6,0).applyMatrix4(W.matrixWorld);out.push(seg+' wave@'+i+' h '+q.h.toFixed(2)+' vh '+q.vh.toFixed(2)+' sd '+q.sd+' tipY '+t.toFixed(2)+' hiltY '+v.y.toFixed(2));}}
  I.fire=0;HL.step(120);}
return {images,out};
