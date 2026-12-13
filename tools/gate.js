// One-command gate (notes/GAME-DIRECTOR-REVIEW-2026-12-13.md P0-5): runs the checks that should pass before a change ships and
// compares the numbers with the saved baseline.
//   python tools/serve.py        (must be running)
//   node tools/gate.js           full run (~10 min): check.js, P0 rule probe, 2 smoke matches (Hall Arena + Crown Hall, 60 s), TTK Frost/Storm/Earth
//   node tools/gate.js --quick   smoke 25 s on Hall Arena only, no TTK (~3 min)
//   node tools/gate.js --save    also writes the numbers as the new baseline (tools/gate-baseline.json)
// Red = exit code 1: check.js not OK, a rule probe failing, page errors, a stuck bot, a finished-class skill never cast,
// or headless cpu p95 more than 25% over the baseline. TTK outside the 5–10 s target band is reported (yellow), not red:
// balance is the user's call.
const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),BASE=path.join(__dirname,'gate-baseline.json');
const A=process.argv.slice(2),QUICK=A.includes('--quick'),SAVE=A.includes('--save');
const out=[],red=[],yellow=[],num={};
const run=(args,timeout)=>{try{return execFileSync('node',args,{cwd:ROOT,encoding:'utf8',timeout:timeout*1000,maxBuffer:64<<20});}catch(e){return String(e.stdout||'')+String(e.stderr||e.message);}};
const json=s=>{const i=s.search(/[\[{]/),j=s.lastIndexOf('page errors');const body=s.slice(i,j>0?j:undefined).trim();try{return JSON.parse(body);}catch(e){return {parseError:body.slice(0,400)};}};
const pageErr=s=>{const m=s.match(/page errors: (\d+)/);return m?+m[1]:-1;};
const hl=(url,js,t,extra=[])=>{const s=run(['tools/headless.js','--game','--url',url,'--js',js,'--timeout',String(t),'--quiet',...extra],t+60);return {r:json(s),pe:pageErr(s),raw:s};};
const line=(ok,txt)=>{out.push((ok===true?'OK  ':ok===false?'RED ':'WARN')+'  '+txt);if(ok===false)red.push(txt);else if(ok!==true)yellow.push(txt);};

// 1. static check
{const s=run(['tools/check.js'],120);line(/^OK/m.test(s)&&!/ERR|FAIL/.test(s),'check.js: '+s.trim().split('\n')[0]);}
// 2. rule probe (match reset, fair modes, map pool, small fixes)
{const {r,pe}=hl('index.html?nosw','tools/probes/p0-core.js',650);
  const bad=Object.entries(r).filter(([k,v])=>v&&v.ok===false).map(([k])=>k);
  line(!r.parseError&&!bad.length&&pe===0,'p0-core rules: '+(r.parseError?'no result':bad.length?'failing '+bad.join(', '):'all pass')+(pe>0?` • page errors ${pe}`:''));}
// 3. smoke matches (finished classes only)
const KIT={frost:['frostforge','frostlunge','permafrost','glacierwall'],storm:['orbshot','overload','stormaura','aimmode'],earth:['stonebarrage','terraisle','rockride','bouldershove']};
for(const map of QUICK?['hall-arena']:['hall-arena','crown-hall']){
  const secs=QUICK?25:60,{r,pe}=hl(`index.html?nosw&map=${map}&secs=${secs}`,'tools/probes/gate-smoke.js',900,['--w','1280','--h','720']);
  if(r.parseError){line(false,`smoke ${map}: no result`);continue;}
  num['cpu95_'+map]=r.cpu.p95;num['cpu50_'+map]=r.cpu.p50;
  line(r.map===map,`smoke ${map}: map loaded = ${r.map}`);
  line(!r.errorCount&&pe===0,`smoke ${map}: errors ${r.errorCount}${r.errors&&r.errors[0]?' — '+r.errors[0].slice(0,160):''}`);
  line(!r.stuck,`smoke ${map}: stuck bots ${r.stuck}${r.stuck?' '+JSON.stringify(r.stuckInfo):''}`);
  const never=[];for(const [c,ids] of Object.entries(KIT))for(const id of ids)if(!(r.casts[c]&&r.casts[c][id]))never.push(c+'.'+id);
  // Rock Ride / Permafrost are chase/escape skills — a short fight may never need them: yellow, not red
  const soft=new Set(['earth.rockride','frost.permafrost']),hard=never.filter(x=>!soft.has(x));
  line(hard.length?false:never.length?'warn':true,`smoke ${map}: skills never cast by bots: ${never.join(', ')||'none'}`);
  line(true,`smoke ${map}: cpu ms/frame p50 ${r.cpu.p50} • p95 ${r.cpu.p95} • max ${r.cpu.max} • kills ${r.kills} in ${secs} s`);
}
// 4. TTK (better of script + bot mode per class)
if(!QUICK){const s1=hl('index.html?nosw&ttk=script&only=frost,storm,earth','tools/bal-ttk.js',880).r,s2=hl('index.html?nosw&ttk=bot&only=frost,storm,earth','tools/bal-ttk.js',880).r;
  for(const c of ['frost','storm','earth']){const v=[s1[c]&&s1[c].best,s2[c]&&s2[c].best].filter(x=>x>0),t=v.length?Math.min(...v):null;num['ttk_'+c]=t;
    line(t===null?false:t>=5&&t<=10?true:'warn',`TTK ${c}: ${t===null?'no kill in 30 s':t.toFixed(2)+' s'} (target band 5–10 s)`);}}
// 5. compare with the baseline
let base=null;try{base=JSON.parse(fs.readFileSync(BASE,'utf8'));}catch(e){}
if(base)for(const [k,v] of Object.entries(num)){const b=base.num&&base.num[k];if(b==null||v==null)continue;const d=(v-b)/b;
  if(k.startsWith('cpu95'))line(d<=0.25,`${k}: ${v} vs baseline ${b} (${d>=0?'+':''}${Math.round(d*100)}%)`);
  else line(Math.abs(d)<=0.2?true:'warn',`${k}: ${v} vs baseline ${b} (${d>=0?'+':''}${Math.round(d*100)}%)`);}
else line('warn','no baseline yet (run with --save once the numbers look right)');
if(SAVE){fs.writeFileSync(BASE,JSON.stringify({saved:new Date().toISOString(),quick:QUICK,num},null,1));out.push('baseline saved → tools/gate-baseline.json');}
console.log(out.join('\n'));
console.log(red.length?`\nGATE RED (${red.length})`:yellow.length?`\nGATE OK with ${yellow.length} warning(s)`:'\nGATE OK');
process.exit(red.length?1:0);
