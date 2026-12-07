// Shared Dash smoothness: per-frame ground speed (m/s) while holding forward: walk, Dash 1 (roll), Dash 2 (flip), walk after. Train map.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/dash-speed.js --timeout 200 --quiet
await HL.solo({kit:'1',mode:'train'});HL.step(30);
const me=HL.me(),I=WD.INPUT;HL.step(200);HL.aim(me.ang+Math.PI,0);I.u=1;HL.step(60);
const sp=[];let px=me.x,py=me.y;
for(let f=0;f<110;f++){if(f===10||f===40)I.c.sp=(I.c.sp|0)+1;HL.step(1);sp.push(Math.round(Math.hypot(me.x-px,me.y-py)*60/20*10)/10+(me.dash>0?'*':''));px=me.x;py=me.y;}
I.u=0;return sp.join(' ');
