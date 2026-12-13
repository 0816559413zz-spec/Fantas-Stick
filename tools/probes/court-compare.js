// Run using tools/headless.js --url "http://localhost:8765/index.html?nosw&arena=sun-court&bench=1" --js tools/probes/court-compare.js --w 1280 --h 720 --timeout 240 --quiet
// Change arena to crown-hall for control. Omit &bench=1 for matched game views at 1440x810.
const args=new URLSearchParams(location.search),map=args.get('arena'),bench=args.has('bench');
for(let i=0;i<250&&WD.PRE.st!==2;i++)await HL.sleep(100);
await WD.loadMapData(map);
let seed=91213;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
document.getElementById('intro')?.classList.add('gone');document.getElementById('btnSolo').click();
for(let i=0;i<60&&WD.screen!=='lobby';i++)await HL.sleep(100);
const G=WD.G,paths=WD.PATHS.map((p,i)=>p.off?-1:i).filter(i=>i>=0);
G.mode='cap';G.mapPick=map;
for(let i=0;i<(bench?11:1);i++)WD.lobbyBotAdd(paths[i%paths.length],2,1);
WD.broadcastLobby();WD.gqPreset('high');WD.applyQuality();await HL.sleep(1800);WD.hostStart();
for(let i=0;i<120&&WD.screen!=='game';i++)await HL.sleep(100);
for(let i=0;i<160&&(G.ph!=='play'||WD.warm.busy||WD.warm.q.length);i++)await HL.sleep(100);
await HL.sleep(1100);

if(!bench){
HL.freeze();for(let i=0;i<240&&G.ph!=='play';i++)WD.hostStep(1/60);
if(G.map!==map||G.ph!=='play')throw Error(JSON.stringify({map:G.map,phase:G.ph,errors:HL.errs}));
const p=HL.me();Object.assign(p,{x:912,y:900,z:0,ang:0});HL.aim(0,.014);HL.step(45);

const images={},stats={};WD.gl.info.autoReset=false
function save(name,w=1440){WD.gl.info.reset();images[map+'-'+name]=HL.snap(w).toDataURL('image/jpeg',.96);stats[name]=[WD.gl.info.render.calls,WD.gl.info.render.triangles]}
save('gate')
Object.assign(p,{x:1000,y:900,z:0,ang:0});HL.aim(0,-.055);HL.step(55)
save('point')
Object.assign(p,{x:1030,y:940,z:0,ang:-.28});HL.aim(-.28,.28);HL.step(55)
save('arch')
WD.camHook=cam=>{cam.position.set(-2.6,9,2.8);cam.lookAt(-7,9,7)}
HL.step(2);save('cloth')
WD.camHook=cam=>{cam.position.set(-13,4.4,0);cam.lookAt(0,4.25,0)}
HL.step(2);save('thumb',768)
return {images,stats,info:HL.info(),errors:HL.errs.slice(0,3)}
}
if(G.map!==map||G.ph!=='play')throw Error(JSON.stringify({map:G.map,phase:G.ph,errors:HL.errs}));
const p=HL.me(),gl=WD.gl,ctx=gl.getContext(),ext=ctx.getExtension('WEBGL_debug_renderer_info')
const teams=[0,1].map(t=>WD.plist().filter(p=>p.team===t).length);
if(teams.some(n=>n!==6))throw Error('teams '+teams)
const pose=()=>{Object.assign(p,{x:952,y:900,z:0,ang:0,inv:60});HL.aim(0,-.08)}
pose()
for(let i=0;i<120&&G.time<22;i++)await HL.sleep(200);
pose()
await HL.sleep(1200)
const ts=[],counts=[],step=()=>new Promise(ok=>requestAnimationFrame(()=>ok(performance.now())))
let t0=await step(),t=t0,start=G.time
while(t-t0<15000){const next=await step();ts.push(next-t);t=next;counts.push(WD.plist().filter(p=>p.alive&&Math.hypot(p.x-1200,p.y-900)<340).length)}
ts.sort((a,b)=>a-b)
return {map,teams,sec:[start,G.time],gpu:ext&&ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL),res:[ctx.drawingBufferWidth,ctx.drawingBufferHeight],frames:ts.length,fps:ts.length*1000/(t-t0),p95:ts[Math.floor(ts.length*.95)],near:counts.reduce((a,b)=>a+b,0)/counts.length,err:HL.errs.slice(0,2)};
