// Frost full audit (2026-12-09): every move filmed from the game camera, frames fa_<seg>_NNNN (every 2nd frame)
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/frost-audit.js --timeout 900 --quiet
for(let t=0;;t++){try{await HL.solo({kit:'1',mode:'train'});break;}catch(e){if(t>20)throw e;await HL.sleep(1000);}}HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},R={},slot=id=>me.kitIds.indexOf(id),cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
HL.aim(me.ang,0.05);HL.step(10);const A=me.ang,c=Math.cos(A),n=Math.sin(A);
const SEG=(typeof HLARG!=='undefined'&&HLARG)||null;
const film=(seg,N,cb,every=2)=>{if(SEG&&!SEG.split(',').includes(seg)){for(let i=0;i<N;i++){cb&&cb(i);HL.step(1);}return;}
  for(let i=0;i<N;i++){cb&&cb(i);HL.step(1);if(i%every===0)images['fa_'+seg+'_'+String(i/every).padStart(4,'0')]=HL.snap(480).toDataURL('image/jpeg',0.8);}};
const foe=WD.spawnBot(0,0,me.x+c*160,me.y+n*160);if(foe.ai)foe.ai.still=1;const pinF=()=>{foe.x=me.x+c*160;foe.y=me.y+n*160;foe.inv=0;foe.hp=foe.maxHp=9999;};
const keyQ=(id,on)=>{const k='qerf'[slot(id)];I.c=I.c||{};};
// 1 walk forward + idle
film('walk',40,i=>{I.u=i<30?1:0;});I.u=0;HL.step(30);
// 2 combo 1-2-3 into a target
pinF();film('combo',100,i=>{pinF();I.fire=(i%28<2)?1:0;});I.fire=0;HL.step(40);
// 3 guard: hold, take hits, release, enhanced swing
film('guard',90,i=>{pinF();I.sh=i<50?1:0;if(i>=10&&i<40&&i%8===0)WD.damage(me,14,foe.id,'melee');I.fire=(i>=56&&i<58)?1:0;});I.sh=0;I.fire=0;HL.step(60);
// 4 Frostforge cast + 3 swings
cdz();film('forge',110,i=>{pinF();if(i===1)WD.castSlot(me,slot('frostforge'));I.fire=(i>40&&i%24<2)?1:0;});I.fire=0;me.ffT=0;HL.step(60);
// 5 Frost Lunge at the target + swing
cdz();film('lunge',100,i=>{pinF();if(i===1)WD.castSlot(me,slot('frostlunge'));I.fire=(i>=70&&i<72)?1:0;});I.fire=0;HL.step(60);
// 6 Permafrost slide, stop with a second press
cdz();film('perma',110,i=>{if(i===1)WD.castSlot(me,slot('permafrost'));if(i===80)WD.castSlot(me,slot('permafrost'));});HL.step(60);
// 7 Glacier Wall
cdz();film('wall',110,i=>{if(i===1)WD.castSlot(me,slot('glacierwall'));});HL.step(60);
// 8 dodge slide
cdz();film('slide',50,i=>{I.c.sp=i<2?1:0;});I.c.sp=0;
R.errs=HL.errs;R.kit=me.kitIds;return {images,...R};
