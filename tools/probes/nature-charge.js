// Nature bow CA from the game camera WITH the 2D HUD overlay (charge brackets): hold to full, release. Frames motion_nc_NNNN.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/nature-charge.js --timeout 300 --quiet
const P=WD.PATHS.findIndex(x=>x.id==='nature');await HL.solo({kit:String(P),mode:'train'});HL.step(30);
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={};let n=0;
HL.aim(me.ang,0.05);HL.step(20);
const hud=[...document.querySelectorAll('canvas')].find(c=>c!==WD.gl.domElement&&c.width>300);
const snap=()=>{const c=HL.snap(640);if(hud)c.getContext('2d').drawImage(hud,0,0,c.width,c.height);images['motion_nc_'+String(n++).padStart(4,'0')]=c.toDataURL('image/jpeg',0.86);};
for(let i=0;i<75;i++){I.sh=i>=5&&i<55?1:0;HL.step(2);snap();}I.sh=0;
return {hud:!!hud,images};
