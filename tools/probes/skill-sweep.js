// Skill sweep for the finished classes (review step 8, 2026-12-13): every skill + BA of Frost / Storm / Earth, cast from idle in Training,
// rendered with HL.step and the game camera. Per skill:
//   spikeMs   worst CPU frame (host + render submit) during the 3 s after the cast (first cast of each = shader warm-up, so the 2nd cast is measured)
//   heapKB    JS heap growth after 5 casts of the same skill (hint only: no forced GC in headless, swings of ±50 MB are normal)
//   lumaMax   brightest mean luma of the screen (0–255) in the 1.5 s after cast; > 200 = white-out for the caster
//   leanMax   head ahead of hips along facing (m) at worst; the "no falling lean" rule: > 0.35 m = red
//   headMax   head vs chest twist (rad) at worst; > 1.4 = red (head-audit rule)
//   poseBack  head vs chest 8 s after the cast (rad) ~= idle; > 0.25 = pose did not return
//   moveOk    the character can walk 1 m within 1 s once the skill is over (not stuck)
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/skill-sweep.js --w 960 --h 540 --timeout 900 --quiet
const T=WD.THREE,I=WD.INPUT,R={};
const luma=()=>{const c=HL.snap(64),x=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<x.length;i+=4)s+=0.299*x[i]+0.587*x[i+1]+0.114*x[i+2];return s/(x.length/4);};
for(const cls of (new URLSearchParams(location.search).get('cls')||'frost,storm,earth').split(',')){
  const P=WD.PATHS.findIndex(p=>p.id===cls);
  await HL.solo({kit:String(P),mode:'train'});
  for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
  for(let i=0;i<80&&!(HL.o()&&HL.o().fileModel);i++){HL.step(2);await HL.sleep(150);}
  document.getElementById('intro')?.classList.add('gone');
  const me=HL.me(),o=HL.o(),m=o.fileModel,a0=me.ang;HL.aim(a0,-0.02);HL.step(60);
  const B=n=>m.getObjectByName(n),head=B('head'),hips=B('hips'),chest=B('chest')||B('spine'),Q=head.quaternion.constructor;
  const rel=()=>{const a=new Q(),r=new Q();chest.getWorldQuaternion(r);head.getWorldQuaternion(a);return r.invert().multiply(a);};
  const H0=rel(),v1=new T.Vector3(),v2=new T.Vector3(),f=new T.Vector3();
  const lean=()=>{head.getWorldPosition(v1);hips.getWorldPosition(v2);o.g.getWorldDirection(f);return (v1.x-v2.x)*f.x+(v1.z-v2.z)*f.z;};
  const zero=()=>{for(const k in me.cd)me.cd[k]=0;me.erk=12;me.hp=me.maxHp;I.fire=0;I.mx=I.my=0;};
  const home=()=>{zero();me.x=o0.x;me.y=o0.y;me.vx=me.vy=0;HL.aim(a0,-0.02);};const o0={x:me.x,y:me.y};
  const rows={};
  const skills=[...me.kitIds.map((id,i)=>({id,go:()=>WD.castSlot(me,i)})),{id:'BA',go:null}];
  for(const S of skills){
    const r={};
    for(let pass=0;pass<2;pass++){   // pass 0 = warm-up
      home();HL.step(90);let spike=0,lum=0,ln=-9,hd=0;
      for(let k=0;k<180;k++){if(k===2){if(S.go)S.go();}if(!S.go)I.fire=k<60&&k%8<2?1:0;
        const t0=performance.now();HL.step(1);const dt=performance.now()-t0;if(k>2)spike=Math.max(spike,dt);
        if(pass&&k<90&&k%6===0)lum=Math.max(lum,luma());
        ln=Math.max(ln,lean());hd=Math.max(hd,rel().angleTo(H0));
        if(k%30===0)await HL.sleep(0);}
      I.fire=0;
      if(pass){r.spikeMs=+spike.toFixed(1);r.lumaMax=Math.round(lum);r.leanMax=+(ln*1).toFixed(2);r.headMax=+hd.toFixed(2);HL.step(300);r.poseBack=+rel().angleTo(H0).toFixed(2);   // 8 s after cast: past every skill's own time (Aura 5 s)
        const x0=me.x,y0=me.y;I.u=1;let mv=0;for(let k=0;k<60;k++){HL.step(1);mv=Math.max(mv,Math.hypot(me.x-x0,me.y-y0));}I.u=0;r.moveOk=mv>=20;}
    }
    const h0=performance.memory?performance.memory.usedJSHeapSize:0;
    for(let n=0;n<5;n++){home();if(S.go)S.go();else I.fire=1;HL.step(150);I.fire=0;}
    HL.step(120);r.heapKB=performance.memory?Math.round((performance.memory.usedJSHeapSize-h0)/1024):null;
    const red=[];if(r.lumaMax>200)red.push('white-out');if(r.leanMax>0.35)red.push('lean');if(r.headMax>1.4)red.push('head twist');
    if(r.poseBack>0.25)red.push('pose not back');if(!r.moveOk)red.push('stuck');if(r.spikeMs>50)red.push('frame spike');
    r.red=red;rows[S.id]=r;await HL.sleep(0);
  }
  R[cls]=rows;
}
R.errors=HL.errs.slice(0,5);return R;
