// Nature bow kit from the game camera: idle + walk (bow hover), BA x5, CA hold to full + release, Timber Lance. Frames motion_nl_NNNN.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/nature-look.js --timeout 600 --quiet
const P=WD.PATHS.findIndex(x=>x.id==='nature');await HL.solo({kit:String(P),mode:'train'});HL.step(30);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},marks={};let n=0;
const a0=me.ang;HL.aim(a0,0.05);HL.step(20);
const snap=()=>{images['motion_nl_'+String(n++).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.86);};
const run=(name,N,fn)=>{marks[name]=n;for(let i=0;i<N;i++){fn&&fn(i);HL.step(2);snap();}};
run('idle',30,i=>{I.u=i>=10&&i<22?1:0;});I.u=0;
run('ba',40,i=>{I.fire=i<30&&i%6<1?1:0;});I.fire=0;
run('ca',70,i=>{I.sh=i<55?1:0;});I.sh=0;
for(let i=0;i<100&&!WD.nkTreeReady();i++){HL.step(1);await HL.sleep(100);}marks.treeReady=WD.nkTreeReady();
me.cd.r=0;const tl=(me.kitIds||[]).indexOf('timberlance');marks.tlSlot=tl;
run('tl',80,i=>{if(i===2&&tl>=0)WD.castSlot(me,tl);});
return {marks,images};
