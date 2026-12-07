// Movement pacing check: walk speed, jump height / air time, Dash distance normal vs in Mud Swamp (mudD), dash cooldown.
//   node tools/headless.js --game --url "index.html?nosw&playmap=arena-test" --js tools/probes/pace-check.js --timeout 300 --quiet
for(let i=0;i<300&&WD.screen!=='game';i++)await HL.sleep(100);
await HL.sleep(300);HL.freeze();for(let i=0;i<400&&WD.G.ph!=='play';i++)HL.step(1);
const p=HL.me(),I=WD.INPUT,out=[];const FPS=60;
const reset=()=>{p.x=260;p.y=540;p.z=0;p.vz=0;p.cd.dodge=0;p.d2n=0;I.u=0;HL.step(60);};
reset();HL.aim(0,0.02);
// walk
I.u=1;HL.step(60);const x0=p.x;HL.step(60);out.push('walk m/s '+((p.x-x0)/20).toFixed(2));I.u=0;HL.step(30);
// jump
reset();I.c.jp=(I.c.jp|0)+1;let top=0,air=0;for(let i=0;i<120;i++){HL.step(1);top=Math.max(top,p.z);if(p.z>0.01)air++;}
out.push('jump top m '+top.toFixed(2)+' air s '+(air/FPS).toFixed(2));
// dash normal / mud
for(const mud of [0,1]){reset();const xa=p.x;I.c.sp=(I.c.sp|0)+1;for(let i=0;i<40;i++){if(mud)p.mudD=0.3;HL.step(1);}out.push((mud?'dash in mud m ':'dash m ')+((p.x-xa)/20).toFixed(2));}
// jump in mud blocked?
reset();for(let i=0;i<3;i++){p.mudD=0.3;HL.step(1);}I.c.jp=(I.c.jp|0)+1;let t2=0;for(let i=0;i<30;i++){p.mudD=0.3;HL.step(1);t2=Math.max(t2,p.z);}out.push('jump in mud top '+t2.toFixed(2));
out.push('dash cd '+WD.DASH2?.cd);
return {log:out.join(' | ')};
