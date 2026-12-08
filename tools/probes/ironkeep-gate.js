// Iron Keep: gate collision loop + look. url: index.html?nosw&playmap=ironkeep
for(let i=0;i<300&&!(window.HL&&window.WD&&WD.G&&WD.G.ph==='play');i++)await HL.sleep(100);await HL.sleep(1500);HL.freeze();HL.step(30);
document.getElementById('intro')?.classList.add('gone');
const G=WD.G,me=HL.me(),M=WD.MAPS[WD.MAPID],I=WD.INPUT,out=[],images={},P=v=>(v+8)*20;me.inv=999;
for(const p of Object.values(G.players))if(p!==me){p.x=P(4);p.y=P(30);}
const put=(x,z)=>{me.x=P(x);me.y=P(z);me.z=0;me.vx=me.vy=0;me.mvx=me.mvy=0;};
out.push('gates '+JSON.stringify(M.gate));
// walk west->east through the west hall door (x=30,z=32) at open (t=1) and closed (t=8)
for(const t of [1,8]){G.time=t;HL.step(2);put(27,32);HL.aim(0,0.05);I.u=1;HL.step(60);I.u=0;out.push('t '+t+' west door: x after 1 s '+(me.x/20-8).toFixed(1)+' (door at 30)');}
for(const t of [1,8]){G.time=t;HL.step(2);put(42,17);HL.aim(Math.PI/2,0.05);I.u=1;HL.step(60);I.u=0;out.push('t '+t+' north door: z after 1 s '+(me.y/20-8).toFixed(1)+' (door at 20)');}
// look: stand in hall facing west door through the close
put(37,33.5);HL.aim(Math.PI,0.05);G.time=5.4;for(let i=0;i<30;i++){HL.step(4);if(i%3===0)images['ikg_'+String(i).padStart(2,'0')]=HL.snap(640).toDataURL('image/jpeg',0.8);}
// room looks
const V=[[21,10,0],[42,10,Math.PI/2],[63,10,Math.PI],[21,54,0],[42,54,-Math.PI/2],[63,54,Math.PI],[6,32,0],[42,26,Math.PI/2]];
V.forEach(([x,z,a],i)=>{put(x,z);HL.aim(a,0.05);HL.step(20);images['ikr_'+i]=HL.snap(640).toDataURL('image/jpeg',0.8);});
return {out,images,errs:HL.errs};
