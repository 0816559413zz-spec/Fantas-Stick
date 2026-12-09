// Film Storm orb beacon + HUD marker (2026-12-10). Frames sfx_<seg>_NNNN incl. the 2D HUD canvas (#cv)
await HL.solo({kit:'2',mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
document.getElementById('intro')?.classList.add('gone');
const me=HL.me(),I=WD.INPUT,images={},os=me.kitIds.indexOf('orbshot'),hud=document.getElementById('cv'),a0=me.ang;
const snap=()=>{const c=HL.snap(800),g=c.getContext('2d');if(hud&&hud.width)g.drawImage(hud,0,0,c.width,c.height);return c.toDataURL('image/jpeg',0.85);};
const film=(seg,N,fn)=>{for(const k in me.cd)me.cd[k]=0;HL.aim(a0,0.12);HL.step(20);for(let i=0;i<N;i++){fn(i);HL.step(2);images['sfx_'+seg+'_'+String(i).padStart(4,'0')]=snap();}};
// shoot the orb ahead, then turn around: marker → edge arrow
film('mark',90,i=>{if(i===2)WD.castSlot(me,os);HL.aim(a0+(i>40?Math.min(1,(i-40)/25)*2.6:0),0.12);});
WD.castSlot(me,os);HL.step(60);
return {images};
