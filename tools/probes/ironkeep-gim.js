// Iron Keep round 2 gimmicks: spikes / fire / spring / booster to balcony / bookcase door + looks. url: index.html?nosw&playmap=ironkeep
for(let i=0;i<300&&!(window.HL&&window.WD&&WD.G&&WD.G.ph==='play');i++)await HL.sleep(100);await HL.sleep(1500);HL.freeze();HL.step(30);
document.getElementById('intro')?.classList.add('gone');
const G=WD.G,me=HL.me(),M=WD.MAPS[WD.MAPID],I=WD.INPUT,out=[],images={},K=1.375,P=v=>(v*K+8)*20;me.inv=0;
for(const p of Object.values(G.players))if(p!==me){p.x=P(4);p.y=P(30);}
const put=(x,z)=>{me.x=P(x);me.y=P(z);me.z=WD.groundH(me.x,me.y,0.3);me.vx=me.vy=me.vz=0;me.mvx=me.mvy=0;me.hp=me.maxHp;me.alive=true;};
out.push('hz '+JSON.stringify(M.hz.map(q=>[q.k,q.v,q.on,q.off,q.ph])));
const hpRun=(x,z,t0,s,lbl)=>{G.time=t0;put(x,z);const h0=me.hp;HL.step(s*60);out.push(lbl+': hp '+h0+' → '+Math.round(me.hp));};
hpRun(42,4,0.1,2,'spike (on)');hpRun(42,4,2.5,1.5,'spike (off)');hpRun(63,13.5,1.2,2,'fire');
G.time=3;put(21,50.5);me.hp=100;HL.step(120);out.push('spring 2 s: hp 100 → '+Math.round(me.hp));
// booster at the north-west balcony end → steer north onto the balcony
put(31.8,20+(0.6+3.2+1.4)/K);HL.aim(-Math.PI/2,0.05);HL.step(6);let mz=0;I.u=1;for(let i=0;i<150;i++){HL.step(1);mz=Math.max(mz,me.z);}I.u=0;HL.step(30);out.push('booster: max z '+mz.toFixed(2)+' now z '+me.z.toFixed(2)+' @'+(((me.x/20)-8)/K).toFixed(1)+','+(((me.y/20)-8)/K).toFixed(1));
images.ikb_bal=HL.snap(640).toDataURL('image/jpeg',0.8);
// bookcase door (library ↔ west hall, x 15 z 20): closed at t 0 (ph 3: open 3..9 → t+3 in 0..6)
for(const t of [8,1]){G.time=t;HL.step(2);put(15,17.5);HL.aim(Math.PI/2,0.05);I.u=1;HL.step(70);I.u=0;out.push('bookcase t'+t+': z '+(((me.y/20)-8)/K).toFixed(1)+' (wall at 20)');}
// looks
me.inv=999;const V=[[42,8,-Math.PI/2,0.2,'spike'],[63,17,-Math.PI/2,1.0,'fire'],[21,46,Math.PI/2,0,'spring'],[42,30,-Math.PI/2,0,'hall'],[17,16,-Math.PI/2,7.5,'shelf'],[42,52,Math.PI/2,0.3,'cellar']];
for(const [x,z,a,t,n] of V){put(x,z);G.time=t;HL.aim(a,0.1);HL.step(24);images['ikv_'+n]=HL.snap(640).toDataURL('image/jpeg',0.8);}
return {out,images,errs:HL.errs};
