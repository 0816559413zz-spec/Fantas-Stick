// Earth smoothness audit: BA, right-click fan, every Earth skill, reload. Per frame: fastest bone turn (deg/frame) + root moves.
// Reports the worst frames per move (bone, deg, caN) so pops / snaps can be found.
//   node tools/headless.js --game --url "index.html?nosw&cls=earth" --js tools/probes/earth-snap.js --timeout 900 --quiet
const id='earth',path=WD.PATHS.findIndex(p=>p.id===id);
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const p=HL.me(),T=WD.THREE;HL.step(20);HL.aim(0.3,-0.02);HL.step(20);
let prev=null;const res={};window.__tl=[];
const snap=()=>{const o=HL.o(),m=o.fileModel,cur=new Map();m.traverse(n=>{if(n.isBone){const q=new T.Quaternion();n.getWorldQuaternion(q);cur.set(n.name,q);}});
  const r=new T.Quaternion();o.g.getWorldQuaternion(r);cur.set('_root',r);let worst=['',0];
  if(prev)for(const [k,q] of cur){const a=prev.get(k);if(!a)continue;const d=a.angleTo(q)*57.3;if(d>worst[1])worst=[k,d];}
  prev=cur;return worst;};
const watch=(name,frames,fn)=>{const W=[];prev=null;let sum=0,n=0;
  for(let i=0;i<frames;i++){if(fn)fn(i);HL.step(1);const w=snap();if(i>0){W.push([i,w[0],Math.round(w[1]),(HL.o().caN||'')+'/'+((HL.o().cpT||0)>0?'cp':'')+'/'+(p.erPend?'pend':'')]);if(window.__tl)window.__tl.push(i+':'+w[0]+':'+Math.round(w[1])+':'+(HL.o().caN||'-')+':'+((HL.o().cpT||0)>0?'cp':''));sum+=w[1];n++;}}
  W.sort((a,b)=>b[2]-a[2]);res[name]={avg:+(sum/n).toFixed(1),top:W.slice(0,5).map(x=>x.join(':')).join('  ')};};
watch('BA',70,i=>HL.input({fire:i<30}));HL.input({fire:false});HL.step(60);
//watch('fan',60,i=>{WD.INPUT.sh=i<3?1:0;});WD.INPUT.sh=0;HL.step(60);
const SL=WD.SPELL_LIST.filter(x=>x.path===p.pathIdx&&!x.ult&&!x.retired).map(x=>x.id);
const k0=p.kitIds[0];
if(0)for(const sid of SL){p.kitIds[0]=sid;p.cd.q=0;
  watch(sid,150,i=>{if(i===0){try{WD.castSlot(p,0);}catch(e){}}if(i===50&&sid==='rocksurf'){}});HL.step(240);p.erk=9;}
p.kitIds[0]=k0;
// reload
if(0){p.erk=0.5;watch('reload',150,i=>HL.input({fire:i<4}));HL.input({fire:false});}
return {res:JSON.stringify(res,null,1),tl:window.__tl.slice(0,45).join(' ')};
