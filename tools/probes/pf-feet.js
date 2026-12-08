// Permafrost: each foot bone vs the ice strip top under it (2026-12-08 probe). sunk<0 = foot below the ice top
await HL.solo({kit:'1',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),A0=me.ang+Math.PI,slot=id=>me.kitIds.indexOf(id),out=[];
HL.aim(A0,-0.1);HL.step(10);for(const k in me.cd)me.cd[k]=0;
const bone=n=>{let b=null;HL.o().g.traverse(c=>{if(!b&&c.isBone&&c.name===n)b=c;});return b;};
const top=(S,x,z)=>{const a=S.m.geometry.attributes.position.array;let bd=1e9,y=null;for(let i=0;i+5<a.length/3;i+=6){const mx=(a[i*3]+a[i*3+3])/2,mz=(a[i*3+2]+a[i*3+5])/2,d=Math.hypot(mx-x,mz-z);if(d<bd){bd=d;y=a[i*3+1];}}return [y,bd];};
for(let i=0;i<64;i++){if(i===2)WD.castSlot(me,slot('permafrost'));if(i===8)HL.aim(A0,-0.4);if(i===40)HL.aim(A0,0.3);HL.step(2);HL.snap(200);
  const o=HL.o(),S=(WD.PF_PATHS||[]).slice(-1)[0];if(!S||!S.m)continue;o.g.updateMatrixWorld(true);const r=[i,+o.g.position.y.toFixed(2)];
  for(const n of ['foot_L','foot_R','toes_L','toes_R']){const b=bone(n);if(!b){r.push(n+'?');continue;}const e=b.matrixWorld.elements,[y,d]=top(S,e[12],e[14]);r.push(n.slice(0,5)+':'+(e[13]-y).toFixed(2)+(d>0.3?'(off'+d.toFixed(1)+')':''));}
  out.push(r.join(' '));}
const names=[];HL.o().g.traverse(c=>{if(c.isBone&&/foot|toe|ball/i.test(c.name))names.push(c.name);});
return {names:names.join(','),out:out.join('\n')};
