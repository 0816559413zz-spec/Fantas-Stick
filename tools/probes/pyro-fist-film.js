// Film Pyro Flame Fist: summon, jabs, ground punch, dash punch (frames pff_<seg>_NNNN), side + game camera.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/pyro-fist-film.js --timeout 600 --quiet
const P=WD.PATHS.findIndex(x=>x.id==='pyro');await HL.solo({kit:String(P),mode:'train'});HL.step(60);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={};me.kitIds=['kindle','flamefist','firedash','searinglance'];
const seg=globalThis.SEG||'game';
const film=(name,N,cam,fn)=>{HL.cam(cam==='game'?null:cam,cam==='side'?{dist:3.6,h:1.1}:{});for(let i=0;i<N;i++){fn&&fn(i);HL.step(2);images['pff_'+name+'_'+String(i).padStart(4,'0')]=HL.snap(560).toDataURL('image/jpeg',0.82);}};
const cdz=()=>{for(const k in me.cd)me.cd[k]=0;};
HL.aim(me.ang,-0.05);HL.step(10);cdz();
const E=WD.G.en||[],c=Math.cos(me.ang),sn=Math.sin(me.ang),put=(e,d,off)=>{e.x=e.ox=e.ax=me.x+c*d-sn*off;e.y=e.oy=e.ay=me.y+sn*d+c*off;};
E.forEach((e,i)=>i===0?put(e,globalThis.DUMMYD||45,0):(e.x=e.ox=e.ax=-9999,e.y=e.oy=e.ay=-9999));
WD.castSlot(me,1);HL.step(40);
film('aim_far_'+seg,6,seg,i=>{if(i===0)put(E[0],110,0);});
film('aim_near_'+seg,6,seg,i=>{if(i===0)put(E[0],45,0);});const A=WD.PFAIM&&WD.PFAIM.g;globalThis.__dbg='aim '+(A?A.visible+' ring '+A.userData.ring.visible+' E '+WD.PFAIM.E.length:'none');
film('jab_'+seg,36,seg,i=>{I.fire=1;});I.fire=0;HL.step(30);
return {images,dbg:globalThis.__dbg};
