// Arcade weapon types (js/09-weapons) recorded as GIF frames
// node tools/headless.js --game --url "index.html?nosw&wt=1&path=2" --js tools/capture-weapon.js --timeout 180 --quiet
// then: python tools/pack-motion-gif.py weapon1_2
const q=new URLSearchParams(location.search),wt=+(q.get('wt')||1),path=+(q.get('path')||0);
const kit=WD.arcKit(String(path))+'.'+wt;
await HL.solo({kit});
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(30);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
await HL.sleep(700);HL.aim(0,0.12);HL.step(30);
const p=HL.me();WD.setKit(p,kit);if(p.wt!==wt)throw new Error('weapon type not set '+p.kit);
const I=p.inp={...WD.INPUT,c:{...WD.INPUT.c},ax:p.x+420,ay:p.y,ah:1.3,gx:p.x+420,gy:p.y,fire:0,sh:0};
const foe=WD.G.en[0];if(foe){foe.x=foe.ax=p.x+420;foe.y=foe.ay=p.y;foe.hp=foe.maxHp=99999;}
HL.cam(q.get('cam')||'side',{dist:+(q.get('cd')||7.5),h:+(q.get('ch')||2.2),look:[0,1.2,+(q.get('cf')||1.2)]});
const W=WD.WEAP[wt],duration=+(q.get('seconds')||(wt===2?4.4:3)),images={},samples=[];
for(let frame=0;frame<Math.ceil(duration*20);frame++){
  const time=frame/20;
  I.fire=time>0.3?1:0;
  HL.step(3);
  const c=HL.snap(640),ctx=c.getContext('2d');
  const txt=W.n+' — '+WD.PATHS[path].n.replace('สาย','ธาตุ')+(wt===2?' • heat '+Math.round(p.wh||0)+(p.whL>0?' (ร้อนเกิน)':''):'');
  ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillRect(0,0,c.width,29);ctx.font='bold 16px sans-serif';ctx.fillStyle='#fff';ctx.fillText(txt,10,20);
  images['motion_weapon'+wt+'_'+path+'_'+String(frame).padStart(3,'0')]=c.toDataURL('image/jpeg',0.88);
  if(frame%5===0)samples.push({time,wh:Math.round(p.wh||0),lz:p.lzN|0,foeHp:foe?Math.round(foe.hp):null});
  if(frame%12===0)await HL.sleep(0);
}
if(HL.errs.length)throw new Error(HL.errs.join('\n'));
return {wt,path,frames:Object.keys(images).length,fps:20,samples,errors:HL.errs,images};
