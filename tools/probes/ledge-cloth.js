// Ledge grab cloth check: finds a 2.1–2.7 m edge on the current map, runs + jumps at it, hangs, then vaults up (hold W).
//   node tools/headless.js --game --url "index.html?nosw&playmap=arena-test" --js tools/probes/ledge-cloth.js --timeout 400 --quiet
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
for(let i=0;i<300&&!(HL.o()&&HL.o().fileModel);i++){HL.step(1);await HL.sleep(20);}
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const p=HL.me(),I=WD.INPUT,gH=(x,y)=>WD.groundH(x,y,4),MW=WD.MAPS[WD.MAPID].W,MH=WD.MAPS[WD.MAPID].H;
// find an edge: top 1.7..2.8 m, open flat floor 120 units out in one of 4 directions
let best=null;const D=[[1,0],[-1,0],[0,1],[0,-1]];
for(let x=60;x<MW-60&&!best;x+=10)for(let y=60;y<MH-60&&!best;y+=10){const t=gH(x,y);if(t<1.7||t>2.8)continue;
  for(const [dx,dy] of D){if(gH(x+dx*10,y+dy*10)>0.2)continue;let ok=true;for(let d=10;d<=130;d+=10)if(gH(x+dx*d,y+dy*d)>0.2||gH(x+dx*d-dy*20,y+dy*d+dx*20)>0.2||gH(x+dx*d+dy*20,y+dy*d-dx*20)>0.2){ok=false;break;}
    if(ok){best={x,y,dx,dy,t};break;}}}
if(!best){const H={};for(let x=0;x<MW;x+=20)for(let y=0;y<MH;y+=20){const k=Math.round(gH(x,y)*2)/2;H[k]=(H[k]|0)+1;}return {err:'no ledge found',H,MW:MW,MH:MH};}
const yaw=Math.atan2(-best.dy,-best.dx);   // face the wall
p.x=best.x+best.dx*90;p.y=best.y+best.dy*90;p.z=0;p.vz=0;HL.aim(yaw,0.02);HL.step(40);
const fx=Math.cos(yaw),fy=Math.sin(yaw),sx=-fy,sy=fx;
WD.camHook=c=>{const X=WD.tx(p.x),Z=WD.tz(p.y),gy=WD.groundH(p.x,p.y,0);c.position.set(X+sx*4.5-fx*1.5,gy+2.2,Z+sy*4.5-fy*1.5);c.lookAt(X+fx*0.6,gy+1.6+(p.z||0)*0.6,Z+fy*0.6);};
const images={},log=[];
for(let i=0;i<90;i++){const h=p.ldg&&p.ldg.ph===0;I.u=i<14||(h&&p.ldg.t>1.0)?1:0;if(i===5)I.c.jp=(I.c.jp|0)+1;HL.step(2);
  log.push(i+':'+(p.ldg?'L'+p.ldg.ph:'')+Math.round((p.z||0)*10)/10);images['motion_ldc_'+String(i).padStart(3,'0')]=HL.snap(560).toDataURL('image/jpeg',0.86);}
I.u=0;return {best,log:log.join(' '),images};
