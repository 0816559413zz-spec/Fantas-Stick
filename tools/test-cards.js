// Basic cards (js/09-cards) smoke test: cast all 7 cards on a training dummy, report effects + errors + a few frames
// node tools/headless.js --game --url "index.html?nosw" --js tools/test-cards.js --timeout 240 --quiet
const L=WD.SPELL_LIST,ix=id=>L.findIndex(s=>s.id===id);
const kitOf=ids=>'a0.'+ids.map(ix).join('.')+'.0';
await HL.solo({kit:kitOf(['cgrenade','clance','cbarrier','cblink'])});
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(20);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
const G=WD.G,p=HL.me(),out={kit:p.kit,ids:p.kitIds},images={};
HL.aim(0,0.05);HL.step(10);
const foe=G.en&&G.en[0];
const put=(dx)=>{if(!foe)return;foe.x=foe.ax=p.x+Math.cos(p.ang)*dx;foe.y=foe.ay=p.y+Math.sin(p.ang)*dx;foe.hp=foe.maxHp=1000;};
const aimAt=(dx)=>{const I=p.inp||(p.inp={...WD.INPUT});I.ax=I.gx=p.x+Math.cos(p.ang)*dx;I.ay=I.gy=p.y+Math.sin(p.ang)*dx;I.ah=1;};
HL.cam('side',{dist:11,h:4,look:[0,1,4]});
const shot=n=>{images['card_'+n]=HL.snap(560).toDataURL('image/jpeg',0.85);};
const cast=(slot,n,dx,frames,snapAt)=>{put(dx);aimAt(dx);for(const k in p.cd)p.cd[k]=0;const ok=WD.castSlot(p,slot);const hp0=foe?foe.hp:0;
  for(let f=0;f<frames;f++){HL.step(1);if(f===snapAt)shot(n);}return {ok:!!ok,dmg:foe?Math.round(hp0-foe.hp):null};};
out.gren=cast(0,'grenade',300,90,40);out.gren.foeZ=foe&&+(foe.z||0).toFixed(2);
out.lance=cast(1,'lance',500,60,31);
HL.cam('front',{dist:9,h:3,look:[0,1.2,2]});out.bar=cast(2,'barrier',300,20,12);HL.cam('side',{dist:11,h:4,look:[0,1,4]});out.bar.walls=(G.cwl||[]).filter(w=>!w.gone).length;
const x0=p.x,y0=p.y;out.blink=cast(3,'blink',300,20,1);out.blink.moved=Math.round(Math.hypot(p.x-x0,p.y-y0));
out.blink2=cast(3,'blink2',300,5,99);out.blink2.charges=p.cbk;
WD.setKit(p,kitOf(['cseek','clance','cward','cscout']));HL.step(5);out.ids2=p.kitIds;
out.seek=cast(0,'seek',400,100,25);
out.ward=cast(2,'ward',300,10,6);out.ward.xhp=p.xhp;
const hpA=p.hp;WD.damage(p,30,(foe&&foe.id)||'dummy');HL.step(1);out.ward.absorbTest={xhp:p.xhp,hpLost:Math.round(hpA-p.hp)};
HL.cam('side',{dist:30,h:24,look:[0,0,6]});out.scout=cast(3,'scout',500,40,20);out.scout.foeSp=foe?(foe.spT>G.time):null;
HL.step(240);out.wardEnd={cwT:p.cwT,xhp:p.xhp};
out.cwlAfter=(G.cwl||[]).filter(w=>!w.gone).length;
out.errs=HL.errs.slice(0,8);out.fxerr=[...(WD.FXERR||[])].slice(0,5);
return Object.assign(out,{images});
