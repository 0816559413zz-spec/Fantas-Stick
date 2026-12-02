// Time-to-kill per class (2026-12-02): attacker vs a 200 HP target that is stunned in place (never moves or fights back).
// Script mode (default): aim at the target, click basic every other frame, press every skill as soon as it is off cooldown (no ult).
// Bot mode: the normal bot brain plays the class (&ttk=bot). Some classes need special inputs the script does not do (melee switch, holds) — use the better of the two.
//   node tools/headless.js --game --url "index.html?nosw&ttk=script" --js tools/bal-ttk.js --timeout 900 --quiet
//   node tools/headless.js --game --url "index.html?nosw&ttk=bot" --js tools/bal-ttk.js --timeout 900 --quiet
await HL.solo({kit:'0'});const G=WD.G;
for(let i=0;i<160;i++){HL.step(1);await HL.sleep(20);if(i>30&&!WD.warm.busy&&!WD.warm.q.length)break;}
const ONLY=(new URLSearchParams(location.search).get('only')||'').split(',').filter(Boolean);
const P=WD.PATHS.map((p,i)=>p.off?-1:i).filter(i=>i>=0&&WD.SPELL_LIST.some(s=>s.path===i&&!s.ult)&&(!ONLY.length||ONLY.includes(WD.PATHS[i].id)));
const q0=new URLSearchParams(location.search);const SK=(q0.get('skills')||'').split(',').filter(Boolean),HOLD=q0.has('hold'),SCRIPT=q0.get('ttk')!=='bot',DIST=+(q0.get('dist')||150);const a=G.players.ttkA||WD.addPlayer('ttkA','A',null,null,'0'),b=G.players.ttkB||WD.addPlayer('ttkB','B',null,null,'0');
const keep=G.order.slice();G.order=[a.id,b.id];WD.balArena(true);
const RUNS=3,MAXT=20,out={};
for(const pi of P){const id=WD.PATHS[pi].id,ts=[];let dealt=0;G.balDmg={};G.balWho={};
  for(let r=0;r<RUNS;r++){
    WD.setKit(a,String(pi));WD.setKit(b,'0');
    for(const p of [a,b]){p.alive=true;p.downed=false;p.maxHp=200;p.hp=200;p.xhp=0;p.ult=0;p.dead=false;p.vx=p.vy=0;p.z=0;p.stun=p.slowT=p.brn=p.onF=p.psn=0;for(const k in p.cd)p.cd[k]=0;}
    a.team=0;b.team=1;a.bot=SCRIPT?false:true;a.ai=null;b.bot=true;b.ai=null;const me=HL.me();b.x=me.x+DIST;b.y=me.y;a.x=me.x;a.y=me.y;a.inp=a.inp||{};a.inp.c=a.inp.c||{};
    const cx=G.W?G.W/2:2000,cy=G.H?G.H/2:2000;
    G.proj=[];G.zones=[];G.strikes=[];G.walls=[];G.chan=[];G.mins=[];G.nature=[];G.wdb=[];G.wtl=[];G.erings=[];G.ices=[];G.waves=[];G.glac=[];G.eso=[];G.edust=[];G.en=[];G.sballs=[];G.sdomes=[];G.slines=[];G.sorbs=[];G.ph='play';
    let t=0,f=0;while(t<MAXT){b.stun=0.2;b.vx=b.vy=0;b.inv=0;a.ult=0;b.x=me.x+DIST;b.y=me.y;if(SCRIPT){const I=a.inp;I.ax=b.x;I.ay=b.y;I.ah=1.1;I.mx=I.my=0;a.ang=Math.atan2(b.y-a.y,b.x-a.x);I.fire=HOLD?1:(f++&1);if(f%6===0)['q','e','r','f'].forEach((k,ki)=>{if(SK.length&&!SK.includes(a.kitIds[ki]))return;if(!(a.cd[k]>0))I.c[k]=(I.c[k]|0)+1;});}WD.hostTick(1/60);t+=1/60;if(!b.alive||b.hp<=0)break;}
    ts.push(b.alive&&b.hp>0?null:+t.toFixed(2));dealt+=200-Math.max(0,b.alive?b.hp:0);
  }
  const ok=ts.filter(x=>x!==null),avg=ok.length?ok.reduce((s,x)=>s+x,0)/ok.length:null;
  const kinds={};for(const k in G.balDmg)kinds[k.split(':').slice(1).join(':')]=Math.round(G.balDmg[k]/RUNS);
  const who={};for(const k in G.balWho)for(const f in G.balWho[k])who[f]=(who[f]||0)+Math.round(G.balWho[k][f]/RUNS);
  out[id]={who,ttk:avg&&+avg.toFixed(2),best:ok.length?Math.min(...ok):null,kills:ok.length+'/'+RUNS,dmg30:Math.round(dealt/RUNS),kinds};
}
G.order=keep;WD.balArena(false);
return out;
