// Earth 2026-12-10: Terra Isle texture + rise to 14 m + sink back + HP bar, Boulder Shove launch (frames eis_<seg>_NNNN incl. HUD #cv)
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/earth-isle-film.js --timeout 900 --quiet
const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},R={},slot=id=>me.kitIds.indexOf(id),hud=document.getElementById('cv'),a0=me.ang,G=WD.G;
const snap=()=>{const c=HL.snap(800),g=c.getContext('2d');if(hud&&hud.width)g.drawImage(hud,0,0,c.width,c.height);return c.toDataURL('image/jpeg',0.85);};
const rec=(seg,N,fn)=>{for(let i=0;i<N;i++){fn&&fn(i);HL.step(2);images['eis_'+seg+'_'+String(i).padStart(4,'0')]=snap();}};
const zero=()=>{for(const k in me.cd)me.cd[k]=0;};
const ONLY=/only=1/.test(location.search);zero();HL.aim(a0,0.3);HL.step(10);R.ammo=me.erk;
if(!ONLY){
WD.castSlot(me,slot('terraisle'));rec('make',30);
const w=(G.eso||[]).find(q=>q.k==='isle'&&!q.dead);R.h0=w&&Math.round(w.h*10)/10;
if(w){w.hp=w.maxHp*0.6;me.x=w.x1;me.y=w.y1;me.z=w.h+0.05;me.vz=0;
  HL.cam('side',{dist:22,h:3,look:[0,-2,0]});const hs=[];rec('rise',70,i=>{if(i%10===0)hs.push(Math.round(w.h*10)/10);});R.rise=hs.join(',');
  me.x=w.x1+w.r+60;me.z=w.h;HL.step(2);HL.cam('side',{dist:26,h:2,look:[-3,3,0]});const hs2=[];rec('sink',90,i=>{if(i%10===0)hs2.push(Math.round(w.h*10)/10);});R.sink=hs2.join(',');HL.cam(null);}
}
// Boulder Shove
zero();me.erk=12;HL.aim(a0,0.02);HL.step(40);
HL.cam('side',{dist:5.2,h:1.3,look:[0,1.2,0.8]});rec('shove_side',40,i=>{if(i===3)WD.castSlot(me,slot('bouldershove'));});HL.cam(null);
zero();me.erk=12;HL.step(40);rec('shove_game',40,i=>{if(i===3)WD.castSlot(me,slot('bouldershove'));});
return {images,R};
