// HUD BA panel (spell classes): grab the live panel canvas for a few frames per class -> shots/hba_<class>_<n>.png
// run: node tools/headless.js --game --js tools/probes/hud-ba-anim.js --quiet --timeout 300
const images={},info={};
const grab=async(name,n,gap)=>{for(let i=0;i<n;i++){const cv=document.querySelector('#hm canvas.hmBaCv');if(cv)images[name+'_'+String(i).padStart(2,'0')]=cv.toDataURL('image/png');else info[name]="no canvas";await HL.sleep(gap);HL.step(1);}};
for(const id of (window.__only||['pyro','storm','water','light'])){const P=WD.PATHS.find(p=>p.id===id),i=WD.PATHS.indexOf(P);
  await HL.solo({mode:'train',kit:i+'.'+(P.def||[]).map(d=>WD.SPELL_LIST.findIndex(s=>s.id===d)).join('.')});
  document.getElementById('intro')?.classList.add('gone');for(let k=0;k<30;k++){HL.step(1);await HL.sleep(30);}const me=HL.me();
  if(id==='light'){for(const c of [1,2,3]){me.lc=c;for(let k=0;k<8;k++){HL.step(1);await HL.sleep(40);}await grab(id+c,2,200);}}
  else await grab(id,48,30);
  if(id==='water'){me.wmw=8;for(let k=0;k<12;k++){HL.step(1);await HL.sleep(40);}await grab("waterbuff",48,30);}}
return {images,info};
