// Rock Surf vanish check: cast in several situations, report how long the ride lasted and why it ended (esurfWhy 0 time/stun, 1 hit, 2 wall).
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/surf-vanish.js --timeout 600 --quiet
WD.SHR&&(WD.SHR.on=false);
const P=WD.PATHS.findIndex(x=>x.id==='earth');await HL.solo({kit:String(P),mode:'train'});HL.step(30);
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const me=HL.me(),I=WD.INPUT;me.kitIds=['stonemark','mudswamp','rocksurf','rampart'];
const x0=me.x,y0=me.y,a0=me.ang,out={};
const reset=()=>{I.u=I.d=I.l=I.r=0;me.x=x0;me.y=y0;me.z=0;me.vz=0;me.esurf=null;me.dash=0;me.d2on=0;me.d2n=0;me.d2cd=0;me.d2f=0;me.cd.r=0;me.cd.e=0;me.cd.dodge=0;HL.aim(a0,0.1);HL.step(60);};
const ride=(name,pre,pit=0.1)=>{reset();pre&&pre();const ok=WD.castSlot(me,2);let t=0,on=0;for(let i=0;i<300;i++){HL.aim(a0,pit);HL.step(1);if(me.esurf){on=1;t+=1/60;}else if(on)break;}
  out[name]={ok:!!ok,ride:+t.toFixed(2),why:me.esurfWhy};};
ride('plain');
ride('after roll',()=>{I.u=1;I.c.sp=(I.c.sp|0)+1;HL.step(6);});
ride('after roll late',()=>{I.u=1;I.c.sp=(I.c.sp|0)+1;HL.step(25);});
ride('after flip',()=>{I.u=1;I.c.sp=(I.c.sp|0)+1;HL.step(42);I.c.sp=(I.c.sp|0)+1;HL.step(8);});
ride('in air',()=>{I.c.jp=(I.c.jp|0)+1;HL.step(15);});
ride('look down',null,0.6);
ride('look up',null,-0.6);
return out;
