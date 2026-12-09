// Frost Lunge 20 throw + 15+15 spin, next swing = beat 3, guard 1/3 charge glow. Frames fe_<seg>_NNNN
for(let t=0;;t++){try{await HL.solo({kit:'1',mode:'train'});break;}catch(e){if(t>20)throw e;await HL.sleep(1000);}}HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},R={},slot=id=>me.kitIds.indexOf(id),cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
HL.aim(me.ang,0.1);HL.step(10);const A=me.ang,c=Math.cos(A),n=Math.sin(A),X0=me.x,Y0=me.y;
const mk=(d,o)=>{const f=WD.spawnBot(0,0,X0+c*d-n*o,Y0+n*d+c*o);if(f.ai)f.ai.still=1;f.pd=[d,o];return f;};
const foes=[mk(250,0),mk(330,0),mk(250,90)];const put=()=>{for(const f of foes){f.x=X0+c*f.pd[0]-n*f.pd[1];f.y=Y0+n*f.pd[0]+c*f.pd[1];f.z=0;f.inv=0;}};
const run=(k,seg,cb)=>{const L=[];for(let i=0;i<k;i++){const fh=foes.map(f=>f.hp);cb&&cb(i);HL.step(1);put();const df=foes.map((f,j)=>+(fh[j]-f.hp).toFixed(1));if(df.some(x=>x))L.push(i+': '+df.join('/'));for(const f of foes)f.hp=f.maxHp=9999;
  if(seg&&i%2===0)images['fe_'+seg+'_'+String(i/2).padStart(4,'0')]=HL.snap(640).toDataURL('image/jpeg',0.85);}return L;};
put();for(const f of foes)f.hp=f.maxHp=9999;HL.step(2);
cdz();HL.cam('side',{dist:10,h:2});R.lunge=run(90,'lunge',i=>{if(i===1)WD.castSlot(me,slot('frostlunge'));});R.enhAfterLunge=me.frEnh;
R.swing=run(50,'swing',i=>{I.fire=i<2?1:0;if(i===3)R.swC=me.swC;});R.enhAfterSwing=me.frEnh;
// guard: block 33+ from the front
HL.step(60);const g=foes[0];I.sh=1;HL.step(6);for(let i=0;i<4;i++){WD.damage(me,14,g.id,'melee');HL.step(1);}R.guardEnh=me.frEnh;I.sh=0;
run(40,'guard');R.swing2=run(40,null,i=>{I.fire=i<2?1:0;if(i===3)R.swC2=me.swC;});
return {images,...R};
