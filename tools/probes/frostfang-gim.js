// Frostfang gimmicks: ice slip + gust push on the lake, frames of the gust look. url: index.html?nosw&playmap=frostfang
for(let i=0;i<300&&!(window.HL&&window.WD&&WD.G&&WD.G.ph==='play');i++)await HL.sleep(100);await HL.sleep(1500);HL.freeze();HL.step(30);
document.getElementById('intro')?.classList.add('gone');
const G=WD.G,me=HL.me(),M=WD.MAPS[WD.MAPID],I=WD.INPUT,out=[],images={},P=v=>(v+18)*20;me.inv=999;
for(const p of Object.values(G.players))if(p!==me){p.x=P(5);p.y=P(5);}
const put=(x,z)=>{me.x=P(x);me.y=P(z);me.z=WD.groundH(me.x,me.y,60);me.vx=me.vy=0;me.mvx=me.mvy=0;me.slip=0;};
out.push('wind zones '+JSON.stringify(M.wind));
// 1 ice: run east then release, measure glide
G.time=5.5;put(36,30);HL.aim(0,0.05);I.u=1;HL.step(60);const x0=me.x;I.u=0;HL.step(30);out.push('ice: slip '+(me.slip||0).toFixed(2)+' glide after release '+((me.x-x0)/20).toFixed(2)+' m');
put(10,32);HL.aim(0,0.05);I.u=1;HL.step(60);const x1=me.x;I.u=0;HL.step(30);out.push('snow: glide after release '+((me.x-x1)/20).toFixed(2)+' m');
// 2 gust A (pushes south, +y) at t%10<3
G.time=20.2;put(40,26);HL.step(60);out.push('gust A 1s: dz '+((me.y-P(26))/20).toFixed(2)+' m  dx '+((me.x-P(40))/20).toFixed(2));
G.time=26.0;put(40,36);HL.step(60);out.push('gust B 1s: dz '+((me.y-P(36))/20).toFixed(2)+' m');
G.time=23.5;put(40,30);HL.step(60);out.push('calm 1s: dz '+((me.y-P(30))/20).toFixed(2)+' m');
put(10,32);G.time=20.0;HL.step(60);out.push('outside zone in gust: dz '+((me.y-P(32))/20).toFixed(2));
// 3 look: camera at lake during gust
put(36,32);HL.aim(0,0.05);G.time=19.4;for(let i=0;i<24;i++){HL.step(5);if(i%3===0)images['ffg_'+String(i).padStart(2,'0')]=HL.snap(640).toDataURL('image/jpeg',0.8);}
return {out,images,errs:HL.errs};
