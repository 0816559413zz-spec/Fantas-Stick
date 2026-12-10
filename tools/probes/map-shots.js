// Map look check: top view + a few player-height views. url: index.html?nosw&playmap=<id>  Frames ms_<map>_<n>
for(let i=0;i<300&&!(window.HL&&window.WD&&WD.G&&WD.G.ph==='play');i++)await HL.sleep(100);await HL.sleep(1500);HL.freeze();HL.step(30);
document.getElementById('intro')?.classList.add('gone');
const id=WD.MAPID,M=WD.MAPS[id],me=HL.me(),images={},W=M.W,H=M.H;const tag=n=>'ms_'+id+'_'+n;
me.inv=999;
HL.cam('top',{dist:Math.max(W,H)/20*0.75});HL.step(4);images[tag('top')]=HL.snap(900).toDataURL('image/jpeg',0.85);
// window.__mv = [[fx,fy,yaw,low]] overrides the views (low 1 = stand on the lowest floor, e.g. a cellar under a slab)
const pts=window.__mv||[[0.5,0.5,0],[0.2,0.5,0],[0.8,0.5,Math.PI],[0.5,0.25,1.57],[0.35,0.75,-0.8],[0.65,0.3,2.4]];
pts.forEach(([fx,fy,a,low],i)=>{me.x=W*fx;me.y=H*fy;me.z=WD.groundH(me.x,me.y,low?0:60);HL.cam(null);HL.aim(a,0.05);HL.step(20);images[tag('v'+i)]=HL.snap(640).toDataURL('image/jpeg',0.8);});
HL.cam('q34',{dist:Math.max(W,H)/20*0.55,h:Math.max(W,H)/20*0.4});me.x=W/2;me.y=H/2;HL.step(6);images[tag('q34')]=HL.snap(900).toDataURL('image/jpeg',0.85);
return {images,errs:HL.errs,W,H};
