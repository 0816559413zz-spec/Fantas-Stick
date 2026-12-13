// Skill press buffer check (review P1-3). For each skill pair A>B: cast A, then find the first frame B can be cast ("free").
// Then press B 0.1 s BEFORE that frame (a "slightly early" press) and see if B still comes out. Before the buffer it was dropped.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/skill-buffer.js --timeout 540 --quiet        (buffer on)
//   ...&nobuf                                                                                                              (buffer off, A/B)
const R={},I=WD.INPUT,K=['q','e','r','f'],EARLY=6;   // 6 frames = 0.1 s
for(const cls of ['frost','storm','earth']){
  const P=WD.PATHS.findIndex(p=>p.id===cls);
  await HL.solo({kit:String(P),mode:'train'});
  for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(100);}
  const me=HL.me(),ids=me.kitIds.slice(),reset=()=>{HL.step(150);for(const k in me.cd)me.cd[k]=0;me.erk=12;HL.step(2);};
  const press=i=>{I.c[K[i]]=(I.c[K[i]]|0)+1;};
  const casted=(b,fr)=>{for(let f=0;f<fr;f++){HL.step(1);if(me.cd[K[b]]>0.3)return true;}return false;};
  let ok=0,n=0;const rows=[];
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){if(a===b)continue;
    // 1) busy window: press B k frames after A (fresh run each k); first blocked k, then first free k after it
    let s0=-1,free=-1;for(let k=2;k<=60;k+=2){reset();press(a);HL.step(k);press(b);const c=casted(b,2);if(!c&&s0<0)s0=k;if(c&&s0>=0){free=k;break;}}
    if(s0<0){rows.push(ids[a]+'>'+ids[b]+': never busy');continue;}
    if(free<0){rows.push(`${ids[a]}>${ids[b]}: busy from ${(s0/60).toFixed(2)} s for 1 s+ (state skill)`);continue;}
    if(free-s0<EARLY){rows.push(`${ids[a]}>${ids[b]}: busy only ${((free-s0)/60).toFixed(2)} s`);continue;}
    // 2) press B EARLY frames before it is free (inside the busy window)
    reset();press(a);HL.step(free-EARLY);press(b);const got=casted(b,EARLY+6);
    n++;if(got)ok++;rows.push(`${ids[a]}>${ids[b]}: busy ${(s0/60).toFixed(2)}–${(free/60).toFixed(2)} s, early press ${got?'CAST':'dropped'}`);
    await HL.sleep(0);}
  // 3) cooldown almost over: press 0.1 s before the cooldown ends (the common "mash" case)
  let cdOk=0;for(let b=0;b<4;b++){reset();me.cd[K[b]]=0.1;press(b);if(casted(b,15))cdOk++;}
  R[cls]={earlyPressCast:`${ok}/${n}`,cdEndPress:`${cdOk}/4`,rows:rows.filter(x=>!/never busy|busy only/.test(x))};
}
R.errors=HL.errs.slice(0,3);return R;
