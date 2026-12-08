// Beat-3 chop smoothness: per-frame k + sword tip (view), with and without a target in front
for(let t=0;;t++){try{await HL.solo({kit:'1',mode:'train'});break;}catch(e){if(t>20)throw e;await HL.sleep(1000);}}HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),o=HL.o(),I=WD.INPUT,R={},V=o.sword.position.clone();
HL.aim(me.ang,0.1);HL.step(10);const A=me.ang;
const trace=(B=2)=>{const L=[];for(let n=0;n<3;n++){I.fire=1;HL.step(1);I.fire=0;for(let k=0;k<(n===2?40:30);k++){HL.step(1);if(n===B&&o.swT>0){const W=o.sword;W.updateWorldMatrix(true,false);V.set(0,-2.0,0).applyMatrix4(W.matrixWorld);const hy=W.getWorldPosition(o.sword.position.clone()).y;L.push('h'+hy.toFixed(2)+' '+(1-o.swT/o.swLen).toFixed(3)+' '+(V.y-o.g.position.y).toFixed(2)+' c'+o.swC+(o.weaponContact?'W'+o.weaponContact.swing+'/'+o.swN:''));}}}HL.step(60);return L.join(' | ');};
R.noTarget=trace();
const f=WD.spawnBot(0,0,me.x+Math.cos(A)*70,me.y+Math.sin(A)*70);if(f.ai)f.ai.still=1;HL.step(100);
R.target=trace();R.target1=trace(0);return R;
