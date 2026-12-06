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
const MAPCAM={
  'arena-test':[['top',[0,200,90],[0,0,0]],['red',[-96,10,0],[-40,2,0]],['mid',[-70,24,-60],[0,1.5,6]],['rim',[-40,11.5,-67],[-30,1,-20]],['gate',[-70,5,12],[-100,4,0]],['crowd',[30,5,40],[10,13,-80]]],
  'hall-arena':[['top',[0,175,82],[0,0,0]],['red',[-66,4,2],[0,2,0]],['towerN',[9.5,10.6,-31.5],[0,0,8]],['redtiers',[-51,7,-8],[-33,3,-23]],['blueplat',[12,6,6],[33,3,18]],['corner',[-62,16,42],[15,4,-15]]],
  'grand-arena':[['top',[0,290,150],[0,0,0]],['spawnA',[-132,6,0],[-60,2,0]],['terrace',[-62,9,-80],[0,-1,8]],['tower',[92,11,-4],[27,4,-70]],['hills',[-112,11,26],[30,2,58]],['bowl',[-30,11,-14],[0,-1,8]]],
  'sky-garden':[['top',[0,240,110],[0,0,0]],['spawn',[-108,30,0],[-60,25,0]],['bowl',[-34,33,-26],[0,21,2]],['tower',[-58,34,47],[-20,24,10]],['orchard',[-82,31,-62],[-50,25,-42]],['side',[30,70,-170],[0,18,0]]]};
for(const [n,p,l] of MAPCAM[WD.G.map]||MAPCAM['arena-test'])shot(n,p,l);
WD.camHook=null;
return {info:HL.info(),map:WD.G.map,images};
