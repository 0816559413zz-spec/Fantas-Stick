// Arena graybox overview shots → shots/arena_*.jpg
//  node tools/headless.js --game --url "index.html?nosw&playmap=arena-test" --js tools/capture-arena.js --timeout 300 --quiet
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
for(let i=0;i<200&&!(HL.o()&&HL.o().g);i++){HL.step(1);await HL.sleep(30);}
HL.step(30);
const images={},T=WD.THREE;
const shot=(name,pos,look)=>{WD.camHook=c=>{c.position.set(...pos);c.lookAt(...look);};HL.step(2);images['arena_'+name]=HL.snap(960).toDataURL('image/jpeg',.85);};
// world: map centre = (0,0,0), x east, z south, 1 unit = 1 m
shot('top',[0,88,22],[0,0,0]);
shot('red',[-56,16,0],[-14,1,0]);
shot('mid',[-22,12,-26],[2,1.5,4]);
shot('ledge',[-10,7,10],[4,1.5,-4]);
WD.camHook=null;
return {info:HL.info(),map:WD.G.map,images};
