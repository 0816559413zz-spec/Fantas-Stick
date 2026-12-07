// Nature Leafveil film: game camera (behind) + side, anticipation -> sprint through 3 foes -> end brake, trail fade. Frames lv_<view>_NNN (15 fps) + lv_<view>_sheet.
//   node tools/headless.js --game --url "http://127.0.0.1:PORT/index.html?nosw" --js tools/probes/leafveil-film.js --timeout 900 --quiet
//   then: ffmpeg -framerate 15 -i shots/lv_game_%03d.jpg -pix_fmt yuv420p shots/lv_game.mp4
const P=WD.PATHS.findIndex(x=>x.id==='nature');await HL.solo({kit:String(P),mode:'train'});HL.step(30);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
for(let i=0;i<60&&!(HL.o().fileModel&&HL.o().fileModel.getObjectByName('hips'));i++){HL.step(2);await HL.sleep(1000);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},sheets={},W=+(new URLSearchParams(location.search).get('w')||520);
for(const e of WD.G.en||[]){e.x=-9999;e.y=-9999;}
const foes=[];for(const [f,sd] of [[260,0],[520,14],[780,-14]]){const e=WD.spawnBot(0,0,300+f,500+sd);if(e.ai)e.ai.still=1;e.inv=0;e.ai.team=e.team=me.team+1;e.hp=e.maxHp=500;e.fx=e.x;e.fy=e.y;e.sd=sd;foes.push(e);}
const sl=(me.kitIds||[]).indexOf('leafveil');
const pick=[.05,.2,.4,.8,1.4,2.2,3.2,4.0,4.2,4.5];
for(const view of ['game','side']){
  me.x=300;me.y=500;me.ang=0;me.cd.q=me.cd.e=me.cd.r=me.cd.f=0;me.nkLV=0;for(const f of foes){f.nkMk=null;f.x=f.fx;f.y=f.fy;}
  HL.aim(0,view==='game'?-.12:0);HL.step(30);
  if(view==='side')HL.cam('side',{dist:6.5,h:1.1,look:[0,.9,0]});else HL.cam(null);
  const cells=[];let n=0,t=-.5;const total=6.1;
  HL.step(10);
  const cast=.0;let cur=0,casted=0;
  while(t<total-.5){
    for(let k=0;k<4;k++){
      if(!casted&&t>=cast){WD.castSlot(me,sl);casted=1;}
      I.u=(t>=cast&&t<4.2)?1:0;
      for(const f of foes){f.x=f.fx;f.y=f.x-me.x>70?me.y+f.sd:f.y;}
      HL.step(1);t+=1/60;}
    const c=HL.snap(W);images['lv_'+view+'_'+String(n).padStart(3,'0')]=c.toDataURL('image/jpeg',.8);n++;
    while(cur<pick.length&&t>=pick[cur]){cells.push({c,label:view+' t='+pick[cur].toFixed(2)});cur++;}
  }
  I.u=0;
  images['lv_'+view+'_sheet']=HL.sheet(cells,5);
  sheets[view]={n,marks:foes.map(f=>f.nkMk?f.nkMk.n:0)};
}
HL.cam(null);
return {sheets,errs:HL.errs.slice(0,5),images};
