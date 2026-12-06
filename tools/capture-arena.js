// Arena graybox overview shots → shots/arena_*.jpg
//  node tools/headless.js --game --url "index.html?nosw&playmap=arena-test" --js tools/capture-arena.js --timeout 300 --quiet
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
for(let i=0;i<200&&!(HL.o()&&HL.o().g);i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40;i++){HL.step(1);await HL.sleep(150);}   // big .glb: give it time to load (fallback floor until then)
const images={},T=WD.THREE;
// training-room light pillars (FX, not part of the map) hidden in these map shots
{const b=new T.Box3(),z=new T.Vector3();WD.scene.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='CylinderGeometry'&&o.geometry.parameters.openEnded){b.setFromObject(o);b.getSize(z);if(z.y>8&&z.x<2)o.visible=false;}});}
const shot=(name,pos,look)=>{WD.camHook=c=>{c.position.set(...pos);c.lookAt(...look);};HL.step(2);images['arena_'+name]=HL.snap(960).toDataURL('image/jpeg',.85);};
// world: map centre = (0,0,0), x east, z south, 1 unit = 1 m
shot('top',[0,200,90],[0,0,0]);
shot('red',[-96,10,0],[-40,2,0]);
shot('mid',[-70,24,-60],[0,1.5,6]);
shot('rim',[-40,11.5,-67],[-30,1,-20]);
shot('gate',[-70,5,12],[-100,4,0]);
shot('crowd',[30,5,40],[10,13,-80]);
WD.camHook=null;
return {info:HL.info(),map:WD.G.map,images};
