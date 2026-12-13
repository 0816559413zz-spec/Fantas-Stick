// Camera audit (review P2-3, 2026-12-13): what the camera does for every Frost / Storm / Earth skill + BA, as the caster sees it.
// Training mode, a dummy ~6 m ahead. Per skill over 3 s after the cast:
//   shake     max shake amplitude (shakeA; screen offset = a × 0.02 m) + area (a·s)
//   fov       max FOV rise / drop vs the base (deg)          dist / h / side / lift   camera frame change vs base (m)
//   pop       worst one-frame jump of the camera relative to the character (m), shake removed (shake off for this pass)
//   seq       skill camera keyframes played (CAMKEYS) + biggest offsets sd/sh/sl/sf (pop pass has them off: shake setting off)
//   hitStop   hit-stop requested (s)      imp / rad / flash / chr   impact frame, radial blur, flash, chroma kick
// Then a chain: every skill back to back with 0.5 s of walking between → worst pop at each hand-over.
//   node tools/headless.js --game --url "index.html?nosw" --js tools/probes/cam-audit.js --w 960 --h 540 --timeout 900 --quiet
const I=WD.INPUT,R={},T=WD.THREE,D=()=>WD.camDbg;
for(const cls of (new URLSearchParams(location.search).get('cls')||'frost,storm,earth').split(',')){
  const P=WD.PATHS.findIndex(p=>p.id===cls);
  await HL.solo({kit:String(P),mode:'train'});
  for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
  for(let i=0;i<80&&!(HL.o()&&HL.o().fileModel);i++){HL.step(2);await HL.sleep(150);}
  document.getElementById('intro')?.classList.add('gone');
  const me=HL.me(),o=HL.o();
  let foe=null;for(const b of WD.plist())if(b.team!==me.team&&b.alive){foe=b;break;}
  const a0=foe?Math.atan2(foe.y-me.y,foe.x-me.x):me.ang;
  const o0=foe?{x:foe.x-Math.cos(a0)*120,y:foe.y-Math.sin(a0)*120}:{x:me.x,y:me.y};
  const zero=()=>{for(const k in me.cd)me.cd[k]=0;me.erk=12;me.hp=me.maxHp;I.fire=0;I.u=0;};
  const home=()=>{zero();me.x=o0.x;me.y=o0.y;me.vx=me.vy=0;HL.aim(a0,-0.02);if(foe){foe.hp=foe.maxHp;}};
  const rel=new T.Vector3(),last=new T.Vector3(),cp=()=>{const g=o.g.position;return rel.set(WD.cam.position.x-g.x,WD.cam.position.y-g.y,WD.cam.position.z-g.z);};
  home();HL.step(120);const base={fov:D().fov,...D().frame};
  const rows={};const skills=[...me.kitIds.map((id,i)=>({id,go:()=>WD.castSlot(me,i)})),{id:'BA',go:null}];
  for(const S of skills){
    const r={seq:'',sd:0,sh:0,sl:0,sf:0,shake:0,shakeA:0,fovUp:0,fovDn:0,dist:0,h:0,side:0,lift:0,pop:0,hitStop:0,imp:0,rad:0,flash:0,chr:0};
    for(let pass=0;pass<2;pass++){   // pass 0: shake on (feel numbers) • pass 1: shake off (pop only)
      D().set.shake=pass?0:1;home();HL.step(90);D().hs.pend=0;last.copy(cp());
      for(let k=0;k<180;k++){if(k===2&&S.go)S.go();if(!S.go)I.fire=k<70&&k%8<2?1:0;
        HL.step(1);const d=D();
        if(!pass){r.shakeA=Math.max(r.shakeA,d.shakeA);r.shake+=d.shakeA/60;r.fovUp=Math.max(r.fovUp,d.fov-base.fov);r.fovDn=Math.min(r.fovDn,d.fov-base.fov);
          for(const q of ['dist','h','side','lift'])r[q]=Math.abs(d.frame[q]-(base[q]||0))>Math.abs(r[q])?+(d.frame[q]-(base[q]||0)).toFixed(2):r[q];
          {const q=WD.CAMSEQ;if(q.cur&&!r.seq.includes(q.name))r.seq+=(r.seq?'+':'')+q.name;for(const [a,b] of [['sd','d'],['sh','h'],['sl','l'],['sf','f']])if(Math.abs(q.o[b])>Math.abs(r[a]))r[a]=+q.o[b].toFixed(2);}
          if(d.hs.pend>0){r.hitStop+=d.hs.pend;d.hs.pend=0;}
          if(d.scr.imp&&d.scr.imp.t<0.02)r.imp++;if(d.scr.rad)r.rad=Math.max(r.rad,d.scr.rad.a);r.flash=Math.max(r.flash,d.scr.fl.reduce((s,f)=>s+f.a,0));r.chr=Math.max(r.chr,d.scr.chr);}
        else{const c=cp();if(k>0)r.pop=Math.max(r.pop,c.distanceTo(last));last.copy(c);}
        if(k%30===0)await HL.sleep(0);}
      I.fire=0;HL.step(240);
    }
    for(const q of ['shake','shakeA','fovUp','fovDn','pop','hitStop','rad','flash','chr'])r[q]=+(+r[q]).toFixed(2);
    rows[S.id]=r;
  }
  // chain: skill → walk 0.5 s → next skill (shake off), worst pop per hand-over
  D().set.shake=0;home();HL.step(60);last.copy(cp());const chain=[];
  for(let n=0;n<2;n++)for(const S of skills){zero();let w=0;
    if(S.go)S.go();for(let k=0;k<90;k++){if(!S.go)I.fire=k<40&&k%8<2?1:0;HL.step(1);const c=cp();w=Math.max(w,c.distanceTo(last));last.copy(c);}
    I.fire=0;I.u=1;let w2=0;for(let k=0;k<30;k++){HL.step(1);const c=cp();w2=Math.max(w2,c.distanceTo(last));last.copy(c);}I.u=0;
    if(n)chain.push(S.id+' '+w.toFixed(2)+' → walk '+w2.toFixed(2));}
  D().set.shake=1;
  R[cls]={base:{fov:+base.fov.toFixed(1),dist:+base.dist.toFixed(2),h:+base.h.toFixed(2)},rows,chain};
}
return R;
