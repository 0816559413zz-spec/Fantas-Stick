// Timber Lance frame cost (user 2026-12-09: "tree ult is too lagging, optimize asap").
// Times every rendered frame idle vs. during 3 Timber Lance casts; logs draw calls / triangles and the worst frames by phase.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/nature-tree-perf.js --timeout 500 --quiet
const P=WD.PATHS.findIndex(x=>x.id==='nature');await HL.solo({kit:String(P),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<80&&!(HL.o()&&HL.o().fileModel);i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT;for(let i=0;i<40;i++){HL.step(5);await HL.sleep(100);}   // let the tree model load + warm like a real matchHL.aim(0,-0.02);
const slot=me.kitIds.indexOf('timberlance');const R=WD.renderer||WD.gl||null;
const info=()=>{const r=(window.WD&&(WD.gl||WD.renderer));return r&&r.info?{calls:r.info.render.calls,tri:r.info.render.triangles,geo:r.info.memory.geometries,prog:(r.info.programs||[]).length}:{}};
const run=(name,n,fn)=>{const t=[];let mx=0,mxI=null;for(let f=0;f<n;f++){if(fn)fn(f);const a=performance.now();HL.step(1);const d=performance.now()-a;t.push(d);if(d>mx){mx=d;mxI=info();mxI.f=f;}}
  t.sort((a,b)=>a-b);return {name,avg:+(t.reduce((a,b)=>a+b,0)/n).toFixed(1),p90:+t[Math.floor(n*.9)].toFixed(1),max:+mx.toFixed(1),at:mxI,now:info()};};
const out={slot,kit:me.kitIds,phases:[]};
out.phases.push(run('idle',90));
for(let c=0;c<3;c++){for(const k in me.cd)me.cd[k]=0;
  out.phases.push(run('cast'+c,150,f=>{if(f===0)WD.castSlot(me,slot);}));
  out.phases.push(run('after'+c,60));}
return out;
