// Permafrost: player height vs foot bones vs ice strip top under the player (2026-12-08 probe)
await HL.solo({kit:'1',mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),A0=me.ang+Math.PI,slot=id=>me.kitIds.indexOf(id),out=[];
HL.aim(A0,-0.1);HL.step(10);for(const k in me.cd)me.cd[k]=0;
const fw=n=>{const o=HL.o();let b=null;o.g.traverse(c=>{if(!b&&c.isBone&&c.name===n)b=c;});if(!b)return NaN;o.g.updateMatrixWorld(true);return b.matrixWorld.elements[13];};
for(let i=0;i<60;i++){if(i===2)WD.castSlot(me,slot('permafrost'));if(i===6)HL.aim(A0,0.5);if(i===34)HL.aim(A0,-0.4);HL.step(2);HL.snap(200);
  const o=HL.o(),S=(WD.PF_PATHS||[]).slice(-1)[0];let near=null,L=null;
  if(S){L=S.pts[S.pts.length-1];let bd=1e9;for(const q of S.pts){const d=Math.hypot(q.x-me.x,q.y-me.y);if(d<bd){bd=d;near=q;}}}
  out.push([i,+me.z.toFixed(2),+o.g.position.y.toFixed(2),+fw('foot_L').toFixed(2),+fw('foot_R').toFixed(2),near?+(0.03+near.h).toFixed(2):null,L?+L.h.toFixed(2):null,+(o.pfSlope||0).toFixed(2)].join(' '));}
return {out:out.join('\n')};
