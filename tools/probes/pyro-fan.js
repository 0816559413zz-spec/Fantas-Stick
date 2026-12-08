// Pyro fan kit numbers: fire wave on 3 dummies ~4 m ahead (dmg, Burning, amp), wave cooldown, amplified burn rate, fan shot damage at 5/10/15/20 m.
// Damage = sum of per-frame HP drops (training dummies heal back up).
//   node tools/headless.js --game --url "index.html?nosw&cls=pyro" --js tools/probes/pyro-fan.js --timeout 600 --quiet
const path=WD.PATHS.findIndex(p=>p.id==='pyro');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
const p=HL.me(),G=WD.G,I=WD.INPUT,out=['path '+p.pathIdx];HL.step(20);HL.aim(0,-0.02);HL.step(10);
const E=G.en||[];out.push('dummies '+E.length);
const a0=p.ang,c=Math.cos(a0),s=Math.sin(a0),put=(e,d,off)=>{e.x=e.ox=e.ax=p.x+c*d-s*off;e.y=e.oy=e.ay=p.y+s*d+c*off;},away=e=>{e.x=e.ox=e.ax=-9999;e.y=e.oy=e.ay=-9999;};
const fresh=e=>{e.hp=e.maxHp;e.brn=0;e.brnT=0;e.brnX=0;e.spkN=0;};
// step n frames one by one, summing HP drops per target; fn(f) runs before each frame
const run=(n,L,fn)=>{const d=L.map(()=>0);for(let f=0;f<n;f++){if(fn)fn(f);const h=L.map(e=>e.hp);HL.step(1);L.forEach((e,i)=>{if(e.hp<h[i])d[i]+=h[i]-e.hp;});}return d;};
// 1) fire wave: 3 dummies 4 m ahead, centre / +-1.5 m
E.forEach(away);const T=E.slice(0,3);T.forEach((e,i)=>{put(e,80,(i-1)*30);fresh(e);});HL.step(5);
{const d=run(3,T,f=>{I.sh=f<2?1:0;});
out.push('wave: dmg '+d.map(x=>x.toFixed(1)).join('/')+' brn '+T.map(e=>e.brn|0).join('/')+' amp '+T.map(e=>e.brnX>G.time?((e.brnX-G.time).toFixed(1)+'s'):'no').join('/')+' | cd '+(p.pfCd||0).toFixed(2));}
// burn rate with 1 stack: during amp vs after
{const e=T[0];e.brn=1;e.brnT=99;const r1=run(60,[e])[0];run(150,[e]);const r2=run(60,[e])[0];out.push('burn 1 stack: amp '+r1.toFixed(2)+'/s, after '+r2.toFixed(2)+'/s');}
// cooldown: hold right click 11 s from a fresh cooldown, count waves
{p.pfCd=0;let n=0,last=0;for(let f=0;f<660;f++){I.sh=1;HL.step(1);if((p.pfCd||0)>last+1)n++;last=p.pfCd||0;}I.sh=0;out.push('held RMB 11 s: '+n+' waves (expect 3 at 0/5/10 s)');}
// behind the caster = no hit
{E.forEach(away);const e=E[0];fresh(e);put(e,-60,0);p.pfCd=0;HL.step(3);const d=run(4,[e],f=>{I.sh=f<2?1:0;});out.push('behind: dmg '+d[0].toFixed(1));}
// 2) fan shot: one dummy at 5/10/15/20 m, 4 taps
for(const m of [5,10,15,20]){E.forEach(away);const e=E[0];fresh(e);put(e,m*20,0);HL.step(30);let ns=0;
  const d=run(4*32+40,[e],f=>{const k=f%32;I.fire=(f<4*32&&k<2)?1:0;if(k===3)ns=Math.max(ns,G.proj.filter(q=>q.type==='spark').length);});
  out.push('fan '+m+' m x4 taps: dmg '+d[0].toFixed(1)+' brn '+(e.brn|0)+' sparks in air '+ns);}
// hold left 2 s at 8 m
{E.forEach(away);const e=E[0];fresh(e);put(e,160,0);HL.step(30);const d=run(160,[e],f=>{I.fire=f<120?1:0;});out.push('hold 2 s at 8 m: dmg '+d[0].toFixed(1)+' brn '+(e.brn|0));}
// side sparks spread: 3 dummies at 10 m, centre and +-1 m (fan +-0.1 rad = +-1 m at 10 m)
{E.forEach(away);const L=E.slice(0,3);L.forEach((e,i)=>{put(e,200,(i-1)*20);fresh(e);});HL.step(10);const d=run(60,L,f=>{I.fire=f<2?1:0;});out.push('one shot at 3 dummies 10 m (-1/0/+1 m): '+d.map(x=>x.toFixed(0)).join('/'));}
out.push('host pf now '+(p.pfCd||0).toFixed(1)+' snapshot pf '+JSON.stringify((WD.VIEW&&WD.VIEW.cur&&WD.VIEW.cur.P||[]).map(q=>q.pf)));
return out;
