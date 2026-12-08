// Straight-down top view, north up (map z down the picture, x to the right). ?cut=<m> = hide everything above that height (roofs).
//   node tools/headless.js --game --url "index.html?nosw&playmap=<id>[&cut=18]" --js tools/probes/map-top.js --quiet   → shots/top_<id>.jpg
for(let i=0;i<300&&!(window.HL&&window.WD&&WD.G&&WD.G.ph==='play');i++)await HL.sleep(100);await HL.sleep(1500);HL.freeze();HL.step(30);
document.getElementById('intro')?.classList.add('gone');
const id=WD.MAPID,M=WD.MAPS[id],cut=+new URLSearchParams(location.search).get('cut')||0,me=HL.me();me.x=-9999;me.y=-9999;
const w=M.W/20,h=M.H/20,Y=140,src=WD.gl.domElement,asp=src.width/src.height,half=Math.max(h/2,w/2/asp)*1.02;
WD.camHook=cam=>{cam.position.set(0,Y,0.001);cam.up.set(0,0,-1);cam.lookAt(0,0,0);cam.fov=2*Math.atan(half/Y)*180/Math.PI;cam.near=Y-(cut||25);cam.far=Y+40;cam.updateProjectionMatrix();const sc=WD.scene||cam.parent;if(sc&&sc.fog){sc.fog.near=1e5;sc.fog.far=2e5;if(sc.fog.density!==undefined)sc.fog.density=0;}};
HL.step(6);const images={};images['top_'+id]=HL.snap(1400).toDataURL('image/jpeg',0.88);
return {images,W:w,H:h};
