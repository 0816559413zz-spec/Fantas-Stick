// =====================================================================
//  อุ่นเครื่องช่วงนับถอยหลัง (ผู้ใช้ 2026-10-21: "ช่วงนับถอยหลังให้โหลดสิ่งที่ต้องใช้ — กดสกิลครั้งแรกกระตุก")
//  ตอนเข้า ph 'count': สร้างภาพของทุกสายที่มีในแมตช์ไว้นอกแผนที่ (ไกลเกินกล้อง) → compile shader + อัปโหลด texture ล่วงหน้า
//  1) ไฟล์เอฟเฟกต์ของสาย (assets/fx/<โฟลเดอร์>/) + แม่แบบที่ทุกสายใช้ (tpl/sig/rec) — สร้างทุกชั้นทันที (ข้ามเสียง/จอสั่น/แสง/code)
//  2) ภาพที่สร้างจากโค้ด: WARM.reg[pathId] = [ฟังก์ชันคืน Object3D หรือ array] — เฟรมละ 1 ฟังก์ชัน (นับถอยหลังไม่สะดุด)
//  3) compile ทั้ง scene + fxScene รวมของที่ซ่อนอยู่ ลง render target ของ composer (แบบเดียวกับที่เกมวาดจริง)
//     ทำ 2 รอบ: หลังสร้างของเสร็จ + ตอนเหลือ 1 วิ (ระบบอนุภาค flipbook ที่โหลดภาพเสร็จทีหลังจะได้ครบ)
//  ของที่ใช้อุ่นเก็บไว้ใน hold ตลอด และวัสดุของมัน "ไม่ dispose" — three.js ลบ shader program ทิ้งเมื่อวัสดุสุดท้ายที่ใช้มันถูก dispose
//  (ไม่งั้นทุกครั้งที่เอฟเฟกต์จบแล้วกดใหม่ จะ compile ใหม่อีก) • ฝั่ง client ล้วน ไม่เปลี่ยนโปรโตคอล
// =====================================================================
const WARM={reg:{},done:new Set(),prepared:new Set(),hold:new THREE.Group(),holdF:new THREE.Group(),rt:null,key:'',q:[],late:false,busy:false,log:[]};
const WARM_FXDIR={pyro:'fire',frost:'frost',storm:'storm',earth:'earth',wind:'wind',water:'water',light:'light',darkness:'darkness',nature:'nature'},WARM_COMMON=['tpl','sig','rec'];   // light/darkness/nature added 2026-11-22 (were never warmed; their 'code' layers still are not, shReadyPre covers those) •   // storm เพิ่ม 2026-11-02 (เดิมขาด → เอฟเฟกต์สายฟ้า compile กลางไฟต์)
const WARM_SLICE=!/[?&]nowarmslice/.test(location.search);
const WARM_X=-20000,WARM_Y=-20000;   // นอกแผนที่ ~1 กม. (หมอก/ระยะกล้องซ่อนหมด, ไม่มีเสียงเพราะ nearMe)
// ย้ายของไป hold ของ scene เดิม (fxScene ไม่มีไฟ → program คนละแบบกับ scene) • วัสดุ dispose = ไม่ทำอะไร • อัปโหลด texture ไว้เลย
function warmKeep(o,fxs){(o.parent||scene).remove(o);(fxs?WARM.holdF:WARM.hold).add(o);
  o.traverse(q=>{if(!q.material)return;for(const m of [].concat(q.material)){if(!m||m.userData.warm)continue;m.userData.warm=1;m.dispose=()=>{};
    for(const k in m){const v=m[k];if(v&&v.isTexture&&v.image)try{gl.initTexture(v);}catch(e){}}
    if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k]&&m.uniforms[k].value;if(v&&v.isTexture&&v.image)try{gl.initTexture(v);}catch(e){}}}});}
// Far models may not exist yet when the scene first compiles
// อุ่นต้นแบบจากไฟล์ทันทีที่โหลดเสร็จ โดยไม่สร้างบ้านจริงทุกหลังหรือเปิดเงาที่ซ่อนอยู่
function warmStaticModels(names){for(const name of new Set(names.filter(Boolean))){
  const key='model:'+name;if(WARM.done.has(key))continue;WARM.done.add(key);
  loadModel(name).then(r=>{if(!r)return;const o=r.scene.clone(true);o.position.set(tx(WARM_X),-1000,tz(WARM_Y));warmKeep(o);
    if(!WARM.q.includes('compile'))WARM.q.push('compile');
  }).catch(e=>console.warn('warm model',name,e));
}}
// compile ลง render target ของ composer — เกมวาดผ่าน RT (srgb-linear, ไม่ tone map) ไม่ใช่ลงจอตรง
// (compile ตอน RT = null ได้ program อีกแบบ (srgb + ACES) ที่เกมไม่ได้ใช้ → ยังกระตุกตอนใช้จริงอยู่ดี)
// รอการ์ดจอ compile เสร็จแบบไม่ค้างหน้าจอ (KHR_parallel_shader_compile) แล้วค่อยวาด: วาดก่อนเสร็จ = CPU ค้างรอ 100-300 ms
function glReady(max){const t0=performance.now();return new Promise(res=>{const chk=()=>{let ok=true;try{ok=gl.info.programs.every(p=>p.isReady());}catch(e){}if(ok||performance.now()-t0>(max||4000))res();else setTimeout(chk,30);};chk();});}
function warmCompile(scenes){const prev=gl.getRenderTarget();gl.setRenderTarget(composer.renderTarget1);
  try{for(const sc of scenes){sc.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material))flatMark(o.material,o.geometry);});gl.compile(sc,cam);}return [glReady()];}finally{gl.setRenderTarget(prev);}}   // compile (ไม่ใช่ compileAsync): r160 compileAsync โยน isReady of undefined ถ้าวัสดุไม่มี program → ค้างรอ 4 วิทุกแมตช์ • ไดรเวอร์ compile ขนานอยู่แล้ว
// compile อย่างเดียวไม่ส่ง vertex/index buffer ขึ้น GPU: วาดลงภาพเล็กที่ไม่แสดงไว้ด้วย
function warmDraw(){
  WARM.rt=WARM.rt||new THREE.WebGLRenderTarget(32,32,{type:composer.renderTarget1.texture.type,colorSpace:composer.renderTarget1.texture.colorSpace});
  const prev=gl.getRenderTarget(),hidden=[],culled=[],auto=gl.shadowMap.autoUpdate;
  scene.add(WARM.hold);fxScene.add(WARM.holdF);
  for(const sc of [scene,fxScene])sc.traverse(o=>{if(!o.visible&&!o.isLight){hidden.push(o);o.visible=true;}});
  for(const root of [WARM.hold,WARM.holdF])root.traverse(o=>{if(o.isMesh||o.isPoints){culled.push([o,o.frustumCulled]);o.frustumCulled=false;}});
  try{gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=gl.shadowMap.enabled;gl.setRenderTarget(WARM.rt);gl.render(scene,cam);gl.shadowMap.needsUpdate=false;gl.render(fxScene,cam);}   // ให้เงาวาดด้วย: program ของเงาไม่ถูก compile ล่วงหน้าโดย compileAsync
  finally{gl.setRenderTarget(prev);gl.shadowMap.autoUpdate=auto;gl.shadowMap.needsUpdate=true;for(const o of hidden)o.visible=false;for(const [o,c] of culled)o.frustumCulled=c;scene.remove(WARM.hold);fxScene.remove(WARM.holdF);}
}
// ไฟล์เอฟเฟกต์: สร้างทุกชั้นพร้อมกัน → ของที่สร้างย้ายไป hold แล้วตัดออกจาก instance (fxKill จะได้ไม่ลบทิ้ง)
const WARM_SKIP=new Set(['sound','screen','light','code','use']);
// fetch FX/โมเดล/ภาพให้ครบก่อนสร้างตัวอย่าง มิฉะนั้นคิวที่เริ่มเร็วจะจบด้วย fx:<สาย> 0ms
// แล้วถูกทำเครื่องหมาย done ทั้งที่ยังไม่มีชั้นใดถูกเตรียมเลย
async function warmAssets(dirs){
  const names=Object.keys(FXR.index.fx).filter(n=>dirs.includes(n.split('/')[0]));
  const data=await Promise.all(names.map(n=>fxLoad(n))),jobs=[];
  for(const d of data)for(const L of d&&d.layers||[]){
    if(L.model&&((L.t==='mesh'&&L.shape==='model')||(L.t==='emit'&&L.look==='model')))jobs.push(fxMeshLoad(L.model));
    if(L.t==='mesh'&&L.shape==='glb'&&L.glb)jobs.push(loadModel(L.glb));
    for(const n of [L.tex,L.fb])if(typeof n==='string'&&n.startsWith('tex/'))jobs.push(fxTexLoad(n));
  }
  await Promise.all(jobs);
}
function warmFx(dirs){const out=[];if(!FXR.ready)return out;const p0=PARTS.length;
  for(const n in FXR.index.fx){if(!dirs.includes(n.split('/')[0]))continue;const d=fxData(n);if(!d)continue;
    const I=fxStart(d,{x:WARM_X,y:WARM_Y,h:0,gh:0},n);if(!I)continue;
    for(const S of I.L){const L=S.d;if(WARM_SKIP.has(L.t)){S.st=2;continue;}
      S.st=1;S.life=Math.max(0.02,fxV(fxG(L,'life'),I,0));S.age=0;S.dt=1/60;
      try{fxSpawn(S,I,fxPos(I,S,0));
        // emit แบบ rate ไม่มี burst: ยังไม่เกิดเม็ดตอนเริ่ม จึงต้องเตรียมวัสดุ instanced ไว้เอง
        if(L.t==='emit'&&fxG(L,'look')==='model'){const c=fxCol(fxG(L,'col'),I),c2=fxCol(fxG(L,'c2'),I);fxMPGroup(fxG(L,'model'),fxG(L,'mmat'),c,c2||c);}
      }catch(e){S.st=2;}}
    out.push(I);}
  PARTS.length=Math.min(PARTS.length,p0);return out;}
// Compile these objects right now (their effect may remove them before the queue's compile step). Materials get the
// warmKeep treatment so a later dispose cannot delete the program. Used by builders that have to run an effect's timeline.
function warmNow(objs){const byScene=new Map();
  for(const r of objs)if(r&&r.isObject3D)r.traverse(o=>{if(!o.material)return;let t=o;while(t.parent)t=t.parent;const sc=t===fxScene?fxScene:scene;
    (byScene.get(sc)||byScene.set(sc,[]).get(sc)).push(o);
    for(const m of [].concat(o.material))if(m&&!m.userData.warm){m.userData.warm=1;m.dispose=()=>{};}
    if(o.isMesh&&!Array.isArray(o.material))flatMark(o.material,o.geometry);});
  const prev=gl.getRenderTarget();gl.setRenderTarget(composer.renderTarget1);
  try{for(const [sc,L] of byScene)gl.compile({traverse(f){for(const o of L)f(o);},traverseVisible(){}},cam,sc);}catch(e){console.warn('warmNow',e);}finally{gl.setRenderTarget(prev);}}
// Run one FX instance's timeline (dt steps) and compile whatever its layers build on the way (code layers patch materials as it plays).
function warmFxRun(I,dur,dt,each){if(!I)return;for(let t=0;t<=dur;t+=dt){try{updateFx(dt);}catch(e){}if(each)try{each(I,t);}catch(e){}
  warmNow(I.L.map(S=>S.obj).concat(I.L.map(S=>S.inner)));}
  for(const S of I.L){if(S.d.t==='trail'&&S.obj)trailStop(S.obj);}try{fxKill(I);}catch(e){}}
function warmFxEnd(fxI){for(const I of fxI){for(const S of I.L){if(S.d.t==='trail'&&S.obj)trailStop(S.obj);S.obj=null;S.mats=null;}fxKill(I);}}
// เก็บทุกอย่างที่อยู่ไกล (ของจากไฟล์เอฟเฟกต์/ตัวช่วยสร้างเองลง scene หรือ fxScene)
// lights are skipped: rehearsed effects park the shared LPOOL lights at the warm spot, and moving them into the hold took them out of
// the scene = point-light count 14 -> 12 = every material recompiled mid-match (9-16 s freeze headless) (freeze hunt 2026-12-13)
function warmGather(){for(const sc of [scene,fxScene])for(const o of sc.children.slice())if(!o.isLight&&Math.abs(o.position.x-tx(WARM_X))<200&&Math.abs(o.position.z-tz(WARM_Y))<200)warmKeep(o,sc===fxScene);}
// สายในแมตช์ (จาก kit ของทุกคนในสแนปช็อต)
function warmPaths(v){const s=new Set();for(const p of (v&&v.P)||[]){const k=getKit(p.id);if(k&&PATHS[k.path])s.add(PATHS[k.path].id);}return [...s];}
// Keep shader slices scheduled when the headless harness freezes the match loop.
const warmFrame=requestAnimationFrame.bind(window);
// งาน 1 ขั้น: 'common' / 'fx:<สาย>' / 'reg:<สาย>:<i>' / 'compile'
function warmStep(step){
  if(step==='compile'){WARM.busy=true;const t0=performance.now(),jobs=[];
    const fin=()=>{try{warmDraw();}catch(e){console.warn('warm draw',e);}WARM.busy=false;WARM.log.push('compile/upload '+(performance.now()-t0).toFixed(0)+'ms');};
    // compile in ~5 ms slices, one per frame (2026-11-22): the one-shot compile of scene + fxScene + hold froze the lobby/countdown
    //   for 0.6–1.5 s. three's compile() visits materials whether visible or not, so nothing has to be un-hidden; lights come from the
    //   real scene (visible ones only, same as before). `?nowarmslice` = old one-shot path.
    if(WARM_SLICE){
      for(const [sc,h] of [[scene,WARM.hold],[fxScene,WARM.holdF]]){const L=[];sc.traverse(o=>{if(o.material)L.push(o);});if(h.parent!==sc)h.traverse(o=>{if(o.material)L.push(o);});jobs.push([sc,L]);}
      let ji=0,i=0,part=[];const fk={traverse(f){for(const o of part)f(o);},traverseVisible(){}};
      const tick=()=>{const tEnd=performance.now()+5,prev=gl.getRenderTarget();gl.setRenderTarget(composer.renderTarget1);
        try{while(ji<jobs.length&&performance.now()<tEnd){const [sc,L]=jobs[ji];part=L.slice(i,i+24);i+=24;
          for(const o of part)if(o.isMesh&&!Array.isArray(o.material))flatMark(o.material,o.geometry);
          if(part.length)gl.compile(fk,cam,sc);if(i>=L.length){ji++;i=0;}}}
        catch(e){console.warn('warm compile',e);ji=jobs.length;}finally{gl.setRenderTarget(prev);part=[];}
        if(ji<jobs.length)warmFrame(tick);else Promise.race([glReady(),new Promise(r=>setTimeout(r,4000))]).then(fin,fin);};
      tick();return;}
    scene.add(WARM.hold);fxScene.add(WARM.holdF);const hid=[];
    for(const sc of [scene,fxScene])sc.traverse(o=>{if(!o.visible&&!o.isLight){o.visible=true;hid.push(o);}});   // ไฟที่ซ่อนอยู่ห้ามเปิด (จำนวนไฟเปลี่ยน = เชดเดอร์คนละชุดกับตอนเล่น)
    let ps=[];
    try{ps=warmCompile([scene,fxScene]);}finally{for(const o of hid)o.visible=false;scene.remove(WARM.hold);fxScene.remove(WARM.holdF);}
    Promise.race([Promise.all(ps),new Promise(r=>setTimeout(r,4000))]).then(fin,fin);return;}
  if(WARM.done.has(step))return;
  if((step==='common'||step.startsWith('fx:'))&&!WARM.prepared.has(step)){
    if(!FXR.ready){WARM.q.unshift(step);return;}
    WARM.busy=true;
    const finish=()=>{WARM.prepared.add(step);WARM.q.unshift(step);WARM.busy=false;};
    warmAssets(step==='common'?WARM_COMMON:[WARM_FXDIR[step.slice(3)]]).then(finish,e=>{console.warn('warm assets',step,e);finish();});return;
  }
  // cracked look of this map's own breakable pieces (real material + geometry: uv/colour attributes change the shader too) — was compiled at the first hit mid-fight (2026-11-22)
  //   per map: the group is rebuilt for every new map (old map's geometry is not kept alive)
  if(step==='brk'){const B=WARM.brk||(WARM.brk=new THREE.Group());if(!B.parent)WARM.hold.add(B);B.clear();const seen=new Set();
    for(const q of BRKV.grp||[])for(const p of (q&&q.parts)||[]){const k=p.geo.uuid+'|'+p.mat.uuid;if(seen.has(k)||seen.size>=48)continue;seen.add(k);
      for(const lv of [1,2]){const o=new THREE.Mesh(p.geo,brkCrackMat(p.mat,lv));o.castShadow=!!(p.e&&p.e.cs);o.receiveShadow=true;o.position.set(tx(WARM_X),-1000,tz(WARM_Y));o.frustumCulled=false;B.add(o);}}
    WARM.log.push('brk '+seen.size);return;}
  if(step==='evload'){WARM.busy=true;   // fetch recorded samples, then one step per 12 events
    fetch('assets/warm-events.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[]).then(L=>{PRE.ev=Array.isArray(L)?L:[];
      // flag variants the bench may not have hit (marked hit, held dash, broken wall …): replay each sample with the flag flipped too
      for(const ev of PRE.ev.slice())for(const f of WARM_EVFLAGS)if(f in ev||(f==='marked'&&/^dark/.test(ev.z||'')))PRE.ev.push({...ev,[f]:ev[f]?0:1});
      const k=WARM.q.indexOf('compile');const st=[];for(let i=0;i<PRE.ev.length;i+=12)st.push('evr:'+i);
      WARM.q.splice(k<0?WARM.q.length:k,0,...st);PRE.n+=st.length;WARM.busy=false;});return;}
  if(step.startsWith('evr:')){const i=+step.slice(4),t0=performance.now(),n=warmRehearse((PRE.ev||[]).slice(i,i+12));WARM.log.push(step+' '+n+' '+(performance.now()-t0).toFixed(0)+'ms');return;}
  WARM.done.add(step);const t0=performance.now();
  if(step==='common'){const T=trailLayer();if(!T.mesh.parent)WARM.holdF.add(T.mesh);
    // เศษหินใช้ได้ทุกสาย (ไฟ/ของพังด้วย) ทั้ง mesh เดี่ยวและ instanced ไม่ใช่เฉพาะ Earth
    for(const o of [new THREE.Mesh(_rockGeo,_rockMat()),new THREE.InstancedMesh(_rockGeo,_rockMat(),1)]){o.position.set(tx(WARM_X),-1000,tz(WARM_Y));warmKeep(o);}
    // shader ที่ยังโผล่กลางไฟต์ (วัดจากบอท 12 ตัว 2026-11-06): ซับในเสื้อคลุมของตัวละคร (ด้านหลัง) + รอยร้าวบ้าน 2 ระดับ
    const warmM=[sMat({color:'#444444',roughness:0.8,side:THREE.BackSide})],bms=new Map();
    scene.traverse(o=>{for(const m of [].concat(o.material||[])){if(!m||!m.isMeshStandardMaterial||!m.map||m.transparent)continue;const k=[!!m.emissiveMap,!!m.roughnessMap,!!m.metalnessMap,!!m.normalMap,!!m.aoMap,!!m.vertexColors,m.flatShading].join();if(!bms.has(k))bms.set(k,m);}});
    if(!bms.size){const t=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1);t.needsUpdate=true;bms.set('',new THREE.MeshStandardMaterial({map:t}));}
    for(const bm of bms.values())for(const sd of [THREE.FrontSide,THREE.DoubleSide])for(const em of [false,true]){const b=bm.clone();b.side=sd;if(em)b.emissiveMap=bm.map;warmM.push(brkCrackMat(b,1),brkCrackMat(b,2));}   // ทุกแบบวัสดุในแมพ ทั้งหน้าเดียว/สองหน้า + palette เรืองแสงของแมพไฟล์ (โหลดทีหลังรอบนี้)
    {const t=new THREE.Data3DTexture(new Uint8Array(1),1,1,1);t.format=THREE.RedFormat;t.needsUpdate=true;const v=fireSeqVol({tex:t,m:{nx:1,frames:1}},{hx:1,h:1,hz:1});v.position.set(tx(WARM_X),0,tz(WARM_Y));fxScene.add(v);}   // ไฟ bake (ใช้แบบเดียวกันทุกไฟล์ จึงไม่ต้องรอไฟล์จริง)
    for(const m of warmM){const o=new THREE.Mesh(_rockGeo,m);o.position.set(tx(WARM_X),-1000,tz(WARM_Y));warmKeep(o);}
    const fxI=warmFx(WARM_COMMON);warmGather();warmFxEnd(fxI);}
  else if(step.startsWith('fx:')){const fxI=warmFx([WARM_FXDIR[step.slice(3)]]);warmGather();warmFxEnd(fxI);}
  else if(step==='chars'){const g=warmCharVariants();if(g){g.position.set(tx(WARM_X),0,tz(WARM_Y));warmKeep(g);}}
  else if(step.startsWith('reg:')){const [,id,i]=step.split(':'),f=WARM.reg[id][+i];
    const place=r=>{for(const o of [].concat(r||[]))if(o&&o.isObject3D){if(!o.parent)scene.add(o);o.position.set(tx(WARM_X),0,tz(WARM_Y));}warmGather();};
    const r=f();if(r&&typeof r.then==='function'){WARM.busy=true;   // async builder (needs a model file first)
      r.then(place,e=>console.warn('warm reg',step,e)).finally(()=>{WARM.busy=false;});return;}
    place(r);}
  WARM.log.push(step+' '+(performance.now()-t0).toFixed(0)+'ms');}
// เรียกทุกเฟรมจาก render loop — ตอนเข้านับถอยหลังสร้างคิวงาน แล้วทำเฟรมละ 1 ขั้น
// Character material variants that only appear mid-fight (2026-11-23, user: freezes in siege fights, F3 shader+2..6 at 0.4–1 s each):
// hit flash (basic on skinned), ghost body (transparent clone), slash-split death pieces (clip plane + single-pass transparent),
// death dissolve of wand/attachments, Darkness body tint (opaque + soft fade, stDarkTintMat). Built once per new variant on copies
// of the loaded character meshes (lobby warm-up chars + players) so the countdown compile covers them. Kept in WARM.hold.
WARM.cv=new Set();WARM.cvx=[];
// Materials a system puts on (or as a shell over) character body meshes: preloadCharMat(name, material | src=>material, mesh=>bool)
function preloadCharMat(n,mk,ok){WARM.cvx.push([n,typeof mk==='function'?mk:()=>mk,ok||(()=>true)]);}
preloadCharMat('eol',()=>_eOlMat);preloadCharMat('wol',()=>_wtOlMat);preloadCharMat('onf',()=>onfOutlineMat);preloadCharMat('blz',()=>blzOutlineMat);preloadCharMat('fol',()=>foeOlMat);preloadCharMat('nol',()=>natOutlineMat);preloadCharMat('lge',()=>lgEmpOlMat);
// outline shells fade out by switching transparent on the shared material (= another program): warm the see-through copy too
function warmTrCopy(src){const c=src.clone();c.transparent=true;c.opacity=.5;c.onBeforeCompile=src.onBeforeCompile;const k=src.customProgramCacheKey();c.customProgramCacheKey=()=>k;return c;}
for(const [n,f] of [['onfT',()=>onfOutlineMat],['blzT',()=>blzOutlineMat],['nolT',()=>natOutlineMat]]){let c=null;preloadCharMat(n,()=>c||(c=warmTrCopy(f())));}
{let ink=null;preloadCharMat('ink',()=>ink||(ink=new THREE.MeshBasicMaterial({color:0x121019,toneMapped:false,transparent:true,depthWrite:false})));}   // Darkness chase echo body (studio/darkness-chase.js)
function warmCharVariants(){
  const g=new THREE.Group(),one={value:1},plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  const flash=new THREE.MeshBasicMaterial({color:hdr('#ffffff',1.15)});
  const one4={value:new THREE.Vector4(0,1,0,1e9)};
  const fade=src=>{const m=src.clone();m.transparent=true;m.depthWrite=false;m.forceSinglePass=true;m.onBeforeCompile=src.onBeforeCompile;const k=src.customProgramCacheKey();m.customProgramCacheKey=()=>k;return m;};
  const V=[['flash',()=>flash,m=>m.isSkinnedMesh||m.isMesh],['ghost',ghostOf,()=>true],['clip',src=>deathClipMat(src,one4),()=>true],['fade',fade,m=>!m.isSkinnedMesh],
    ['dark',src=>stDarkTintMat(src,false,one,one),()=>true],['darkS',src=>stDarkTintMat(src,true,one,one),()=>true],
    ['darkF',()=>stDarkTintMat(flash,false,one,one),()=>true],
    ['tf',()=>tfMat(),()=>true],   // Storm Thunderflash lightning copy (js/20 tfCoat): flat yellow Lambert on the same skeleton
    ['darkClip',src=>deathClipMat(stDarkTintMat(src,false,one,one),one4),()=>true],   // slash-split death of a Darkness-tinted body   // Darkness tint over a hit flash
    ['darkFClip',()=>deathClipMat(stDarkTintMat(flash,false,one,one),one4),()=>true],   // slash-split death while hit-flashed under the Darkness tint
    ...WARM.cvx,   // registered body overlays (preloadCharMat: class outline shells etc.)
    ...WARM.cvx.map(([n,mk,ok])=>['c'+n,src=>deathClipMat(mk(src),one4),ok]),   // slash-split death of a body still wearing a shell (gate 2026-11-24: outline × dclip on greathall)
    ...WARM.cvx.flatMap(([n,mk,ok])=>[['d'+n,src=>stDarkTintMat(mk(src),false,one,one),ok],['dS'+n,src=>stDarkTintMat(mk(src),true,one,one),ok]])];   // Darkness tint copies every material of the model, shells included
  const roots=[...PM3.values(),...GWARM.chars.values()];
  for(const o of roots){const r=o&&o.g;if(!r||!o.fileModel)continue;   // whole actor: body + wand + darkness gear (scythe) etc.
    r.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.material||Array.isArray(m.material)||m.material.isShaderMaterial)return;const src=m.material;
      const base=(m.isSkinnedMesh?'S':'M')+src.type+'|'+src.customProgramCacheKey()+'|'+src.transparent+src.side+!!src.map+!!src.normalMap+!!src.emissiveMap+!!src.alphaMap+(src.vertexColors?1:0)+!!m.geometry.attributes.color;
      for(const [n,mk,ok] of V){if(!ok(m))continue;const k=n+'|'+base;if(WARM.cv.has(k))continue;WARM.cv.add(k);
        try{const c=m.clone();c.material=mk(src);c.frustumCulled=false;if(n==='clip'||n==='fade')c.castShadow=false;g.add(c);}catch(e){console.warn('warm char variant',n,e);}}});}
  return g.children.length?g:null;}
function warmQueue(ps,key){
  // A quick join or preload timeout can hand unfinished rehearsals to the match queue.
  const rehearsals=WARM.q.filter(s=>s==='evload'||s.startsWith('evr:'));
  WARM.key=key;WARM.late=false;WARM.q=['common'];
  for(const p of ps){if(WARM_FXDIR[p])WARM.q.push('fx:'+p);(WARM.reg[p]||[]).forEach((f,i)=>WARM.q.push('reg:'+p+':'+i));}
  WARM.q=WARM.q.filter(s=>!WARM.done.has(s));WARM.q.push('brk','chars',...rehearsals,'compile');}
// Same queue while players wait in the lobby (2026-11-22): the 3 s countdown was too short — in a 10-player match the class
// effects + compile (1.2–2 s) ran into the first seconds of the fight. Starts once the lobby's game-scene warm-up is done; the
// countdown then finds the same key and only adds the late compile. `?nolobbywarm` = old path.
const WARM_LOBBY=!/[?&]nolobbywarm/.test(location.search);
function warmLobbyTick(){
  if(PRE.st===1||!WARM_LOBBY||GWARM.busy||!GWARM.key||!LOBBY||LOBBY.ph!=='lobby'||!world||screen!=='lobby')return;
  const ps=[...new Set(LOBBY.players.map(p=>{const k=getKit(p.id);return k&&PATHS[k.path]?PATHS[k.path].id:null;}).filter(Boolean))].sort(),key=builtKey+'|'+ps.join(',');
  if(key!==WARM.key)warmQueue(ps,key);
  if(!WARM.q.length||WARM.busy)return;
  const step=WARM.q.shift();try{warmStep(step);}catch(e){console.warn('warmup',step,e);WARM.busy=false;}
}
function warmTick(v){
  if(PRE.st===1&&v.ph==='count')preFin();   // match starting while still preloading: per-match queue takes over (done steps skipped)
  if(PRE.st===1)return;
  const ph0=WARM.ph;WARM.ph=v.ph;
  if(v.ph==='count'){const ps=warmPaths(v).sort(),key=builtKey+'|'+ps.join(',');
    if(key!==WARM.key)warmQueue(ps,key);
    if(ph0!=='count')WARM.late=false;
    if(!WARM.late&&v.cd<=(PRE.on?2.5:1)){WARM.late=true;if(PRE.on)WARM.q.push('chars');WARM.q.push('compile');}}   // real player actors exist only from the countdown: their variants (dedup by recipe) + one sliced compile
  if(!WARM.q.length||WARM.busy)return;
  const step=WARM.q.shift();try{warmStep(step);}catch(e){console.warn('warmup',step,e);WARM.busy=false;}
}
// ---------- Entry loader (PRELOAD-STANDARD step 3, 2026-11-23) ----------
// Warms every path at page load (during the title logo), not per match: FX files of all classes, code visuals (WARM.reg),
// character fight variants on two sample students (plain + batched, own look), then one sliced compile + draw. CLICK TO BEGIN
// waits on it with a progress bar. Lobby/countdown then only add what depends on the map (brk, map pieces) or on new looks
// (chars). New systems register code-built visuals with preloadReg(pathId, builder...) (builder returns Object3D or array;
// it is placed far off-map and kept in WARM.hold). `?nopreload` = old per-match path.
const PRE={on:!/[?&]nopreload/.test(location.search),st:0,n:0,best:0,t0:0,ms:0,cb:[],smp:[],max:45000};
function preloadReg(id,...f){(WARM.reg[id]||(WARM.reg[id]=[])).push(...f);}
// See-through copies like deathDissolve (js/48) makes of whatever a dying player carries (weapon FX, orbs): returns a group to add
function warmDissolve(root){const out=new THREE.Group(),L=[];root.updateMatrixWorld(true);
  root.traverse(p=>{if(!(p.isMesh||p.isPoints||p.isLine)||p.isSkinnedMesh||!p.material||Array.isArray(p.material))return;const s=p.material,m=s.clone();
    m.transparent=true;m.depthWrite=false;m.forceSinglePass=true;if(!s.isShaderMaterial){m.onBeforeCompile=s.onBeforeCompile;const k=s.customProgramCacheKey();m.customProgramCacheKey=()=>k;}
    const c=p.clone(false);c.material=m;c.frustumCulled=false;p.matrixWorld.decompose(c.position,c.quaternion,c.scale);L.push(c);});
  for(const c of L)out.add(c);return out;}
// Dragon Flame / storm slam circle: runes go through instz (instanced, no instance colour) — never built by the FX-file warm-up
preloadReg('frost',()=>new THREE.Mesh(new THREE.PlaneGeometry(1,1),frGuardMat()));   // frost knight Sword Guard sheet (built on first block)
preloadReg('storm',()=>{const o={g:new THREE.Group()};stormWaveMake(o,{g:0,id:0});return o.g;});   // storm bow wave (ShaderMaterial + bolt tubes)
preloadReg('pyro',()=>{const g=makeDfCircle(false);g.visible=true;return g;});preloadReg('storm',()=>{const g=makeDfCircle(true);g.visible=true;return g;});
preloadReg('storm',()=>[stArcBatch(false),stArcBatch(true)].map(mesh=>{
  mesh.geometry.setDrawRange(0,ST_ARC.seg*6);
  return mesh;
}));
// Countdown first-frame programs (2026-11-25, bench-entry): built on players / the map at match start, never warmed before.
preloadReg('frost',()=>loadModel('mesh_ice_sword').then(()=>fileWeapon('mesh_ice_sword',-0.66,0.5)),   // file ice sword (DoubleSide ice shader)
  ()=>Promise.all([loadModel('mesh_ice_sword'),loadModel('mesh_ice_axe')]).then(()=>{const g=new THREE.Group();for(const w of [fileWeapon('mesh_ice_sword',-0.66,0.5),fileWeapon('mesh_ice_axe',-0.45,0.9,-1.55)])if(w)g.add(w);const d=warmDissolve(g);d.add(g);return d;}),   // a Frost dying with sword/axe in hand: death dissolve copies (metal part = 0.4–0.5 s compile mid-fight, freeze hunt 2026-12-13)
  ()=>{const m=mistMesh(),c=new THREE.InstancedMesh(m.geometry,m.material,1);c.frustumCulled=false;fxScene.add(c);return c;});   // frost mist puffs (fxScene)
// pose-driven ribbons / auras built on the player object (no event = the rehearsal never meets them; freeze hunt 2026-12-13: 20–70 ms each at first use)
preloadReg('frost',()=>flgSpinMesh({}).m,   // Frost Lunge spin ring
  ()=>{const o={sword:new THREE.Object3D()};fw3SmearView(o,FW3.q,false);return o.fw3S&&o.fw3S.m;});   // beat-3 chop smear
preloadReg('storm',()=>[soDiscMesh(SO_AURA_FS,12,96),new THREE.Mesh(new THREE.SphereGeometry(1,8,6),soShMat(1,1,0))]);   // Storm orb aura disc + shield shell
preloadReg('wind',()=>{const wings=makeWindWings(),d=wings.userData;
  d.sup={t:0,dis:-1};windWingSup(d,W_UL.chg*0.75);
  return wings;
});   // base wings and Sonic Boom charging wings
preloadReg('all',()=>[ambMesh(0),ambMesh(1)],   // ambient dust / mist (fxScene, js/75)
  ()=>{
    const intact=Object.values(PROPDEF).map(D=>D.model);
    const batched=[...PROP_BATCH_TYPES].flatMap(k=>[PROPDEF[k].model,PROPDEF[k].model+'_broken']);
    return Promise.all([...new Set([...intact,...batched])].map(loadModel)).then(()=>{
      const samples=intact.map(modelInst).filter(Boolean);
      for(const name of batched){
        const source=propBatchSource(name);
        if(source)samples.push(propBatchMesh(source,1));
      }
      return samples;
    });
  });
function preProg(){return PRE.st===2?1:PRE.st===1?PRE.best:0;}
function preFin(){if(PRE.st===1){PRE.st=2;PRE.ms=performance.now()-PRE.t0;WARM.log.push('preload '+PRE.ms.toFixed(0)+'ms');}
  const cb=PRE.cb;PRE.cb=[];for(const f of cb)try{f();}catch(e){console.warn('preload cb',e);}}
function preStart(cb){if(cb)PRE.cb.push(cb);
  if(!PRE.on||PRE.st===2){preFin();return;}if(PRE.st===1)return;
  PRE.st=1;PRE.t0=performance.now();
  // samples for warmCharVariants: real file model with my look, one plain and one batched (merged skin) — kept in GWARM.chars
  //   (gameWarmTick reuses them by look, gameWarmFree frees them after the first match)
  try{const L=myLook,k=lookStr(L);for(const b of [0,1]){const key=k+(b?'#b':'');if(GWARM.chars.has(key))continue;
    const o=makeStudent(L,'pre'+b);o.bat=!!b;useFileModel(o,'char_student',lookTint(L),L);o.g.visible=false;o.g.position.set(tx(WARM_X),-1000,tz(WARM_Y));GWARM.chars.set(key,o);PRE.smp.push(o);}}
  catch(e){console.warn('preload chars',e);}
  const ps=[...new Set([...Object.keys(WARM_FXDIR),...Object.keys(WARM.reg)])].sort();
  WARM.key='pre|'+ps.join(',');WARM.late=true;WARM.q=['common'];
  for(const p of ps){if(WARM_FXDIR[p])WARM.q.push('fx:'+p);(WARM.reg[p]||[]).forEach((f,i)=>WARM.q.push('reg:'+p+':'+i));}
  WARM.q=WARM.q.filter(s=>!WARM.done.has(s));WARM.q.push('chars');if(!/[?&]norehearse/.test(location.search))WARM.q.push('evload');WARM.q.push('compile');PRE.n=WARM.q.length+Object.keys(WARM_FXDIR).length+2;
  warmFrame(preTick);}
// ---------- Event rehearsal (PRELOAD-STANDARD step 4, 2026-11-23) ----------
// Code-built skill visuals (ShaderMaterials made in view handlers) are covered without registering each one: a bench run with
// ?warmrec records real event samples per kind (WARM.rec, fx() js/26) → tools/warm-events.js writes assets/warm-events.json.
// At entry every sample is replayed through fx() far off-map (positions shifted, actor id '__warm', sound/shake muted) and
// whatever it built is kept in WARM.hold for the compile. Re-run the tool after adding skills. `?norehearse` = skip.
WARM.rec=/[?&]warmrec\b/.test(location.search)?new Map():null;
const WARM_REC_SKIP=new Set(['sk','emo','kf','pot','die','sgwall','sgcore','sgch','chat','ping']);
function warmRec(ev){if(!ev||WARM_REC_SKIP.has(ev.k)||ev.id==='__warm')return;const k=ev.k+'|'+(ev.z||ev.t||'');let L=WARM.rec.get(k);if(!L)WARM.rec.set(k,L=[]);
  if(L.length>=2)return;try{L.push(JSON.parse(JSON.stringify(ev)));}catch(e){}}
function warmRecDump(){const out=[];for(const L of WARM.rec.values())out.push(...L);return out;}
const WARM_EVFLAGS=['marked','broke','hold'];
const WARM_EVX=/^(x|x\d|tx|ax|bx|cx|ox|sx|ex|px|wx|fx2)$/,WARM_EVY=/^(y|y\d|ty|ay|by|cy|oy|sy|ey|py|wy|fy2)$/;
function warmEvShift(ev){const dx=WARM_X-(ev.x||0),dy=WARM_Y-(ev.y||0),o={};
  for(const k in ev){const v=ev[k];o[k]=typeof v==='number'&&WARM_EVX.test(k)?v+dx:typeof v==='number'&&WARM_EVY.test(k)?v+dy:v;}
  if(o.id!==undefined)o.id='__warm';return o;}
// a sample student (PRE.smp) stands in as actor '__warm' so visuals attached to the caster are built too; afterwards its
// new materials get the warmKeep treatment (dispose = no-op) because gameWarmFree disposes the sample later.
function warmRehearse(list){globalThis.WARM_MUTE=true;let n=0;const smp=PRE.smp.find(o=>o.fileModel);if(smp)PM3.set('__warm',smp);
  try{for(const ev of list){try{fx(warmEvShift(ev));n++;}catch(e){(WARM.rerr||(WARM.rerr=[])).push((ev.k+'|'+(ev.z||ev.t||''))+': '+String(e&&e.message).slice(0,100));}}}finally{globalThis.WARM_MUTE=false;if(smp&&PM3.get('__warm')===smp)PM3.delete('__warm');}
  if(smp)smp.g.traverse(q=>{for(const m of [].concat(q.material||[])){if(!m||m.userData.warm)continue;m.userData.warm=1;m.dispose=()=>{};}});
  PARTS.length=0;TEXTS.length=0;warmGather();return n;}
PRE.ev=null;
// start at page load (the title logo takes ~2.5 s anyway); not in VFX Studio / recorder pages
if(PRE.on&&!/[?&](studio|rec)/.test(location.search))setTimeout(()=>preStart(),0);
function preTick(){if(PRE.st!==1)return;
  const left=WARM.q.length+(WARM.busy?1:0)+WARM.q.filter(s=>s.startsWith('fx:')||s==='common').filter(s=>!WARM.prepared.has(s)).length;
  PRE.best=Math.max(PRE.best,Math.min(0.99,1-left/PRE.n));
  if(performance.now()-PRE.t0>PRE.max){console.warn('preload timeout, left:',WARM.q.join(' '));preFin();return;}   // never block the game: the rest goes on in lobby/countdown
  if(!WARM.q.length&&!WARM.busy){preFin();return;}
  if(!WARM.busy){const step=WARM.q[0];
    // character variants need the loaded model: wait for it (max 10 s)
    if(step==='chars'&&PRE.smp.some(o=>!o.fileModel)&&performance.now()-PRE.t0<10000){warmFrame(preTick);return;}
    WARM.q.shift();try{warmStep(step);}catch(e){console.warn('preload',step,e);WARM.busy=false;}}
  warmFrame(preTick);}
// ---------- ภาพจากโค้ดของแต่ละสาย (เฟรมละฟังก์ชัน) ----------
// ไฟ 3 มิติแบบ raymarch (fireVol) — เดิมไม่ได้อุ่น: compile ครั้งแรกกลางไฟต์ (tools/bench-bots.js 2026-11-02)
// These code-created materials are not covered by the FX JSON layer scan.
// Keep them in the same scene as the real effect (different lighting = different programs).
WARM.reg.pyro=[()=>{const m=fireVol([{c:[0,0,0],ax:[1,0],hx:1,hz:1,h:2}]);fxScene.add(m);return m;},
  ()=>{const g=new THREE.Group();g.add(fireVol([{c:[0,0,0],ax:[1,0],hx:1,hz:1,h:2}]));const d=warmDissolve(g);scene.add(d);return d;},   // burning player dies: death dissolve copies the fire volume into the main scene (gate 2026-11-24, lake)
  ()=>{const out=[new THREE.Mesh(_hzPlane,hazeMat(0)),new THREE.Mesh(_hzRing,hazeMat(1))];for(const m of out)fxScene.add(m);return out;},
  ()=>[new THREE.Mesh(_fbGeo,fireMat({mode:'ball'})),makeFireBall(),makeFireTail()],
];
// Outline shells need both rigid and skinned programs. A tiny one-bone proxy
// prepares the actual material without creating a player or borrowing its skeleton.
function warmOutline(mat){
  const g=new THREE.BoxGeometry(1,1,1),n=g.attributes.position.count,w=new Float32Array(n*4);
  for(let i=0;i<n;i++)w[i*4]=1;
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Uint16Array(n*4),4));
  g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(w,4));
  const root=new THREE.Group(),skin=new THREE.SkinnedMesh(g,mat),bone=new THREE.Bone();
  skin.add(bone);skin.bind(new THREE.Skeleton([bone]));root.add(new THREE.Mesh(g,mat),skin);return root;
}
WARM.reg.earth=[
  ()=>{const S=makeStand(1,false);standOp(S,0.5);return S.g;},
  ()=>{const S=makeStand(1,true);standOp(S,0.5);return S.g;},
  ()=>[makeDrill(),makePillar(),makeWarn(),eAirCone()],
  ()=>[makeSlab(true),makeSlab(false)],
  ()=>{eChunks(WARM_X,WARM_Y,0.3,2,10,1,0.1);},   // เศษหิน (InstancedMesh + ลายหิน) — เดิมไม่ได้อุ่น → กด Dash ครั้งแรก compile shader ใหม่ เกมค้าง
  ()=>{for(const k of [0,1,2,3])eMakeSO([0,k,WARM_X,WARM_Y,WARM_X+200,WARM_Y,30,100]);earthMudZone({x:WARM_X,y:WARM_Y,r:100,t:0.2});},
  ()=>warmOutline(_eOlMat),
  ()=>{earthMudCone({x:WARM_X,y:WARM_Y,a:0,r:120,n:0.3,t:0.4,h:0,warm:1});eSpike(WARM_X,WARM_Y,0,1,0.2,0.2,0,0.05,0.3,0.05);},   // Mud Swamp v3 (swamp + wave crest) + Stone Mark spikes: shReady hid them on the first cast
];
// ---------- อุ่นฉากเกมระหว่างรอในห้อง (ผู้ใช้ 2026-10-23: "กระตุกตอนเริ่มแมตช์แรก" ~1.3 วิ) ----------
// ห้องรอเริ่มวาดฉากของ hub — ฉากเกม (แผนที่ที่สร้างไว้แล้ว + ตัวละคร) ยังไม่เคยถูกวาดเลย → เฟรมแรกของแมตช์ compile ~18 เชดเดอร์
// + อัปโหลด geometry/texture พร้อมกัน • ตอนนี้: อยู่ในห้องครบ 1 วิ → สร้างตัวละครของทุกคนในห้องไว้ก่อน (syncPlayers ใช้ตัวเดิมตอนเริ่ม)
// → compileAsync (scene + fxScene) → วาดฉากเกมครั้งเดียวลงภาพเล็กที่ไม่แสดง ด้วยกล้องมุมกว้างมองทั้งแผนที่ (อัปโหลด + เชดเดอร์เงา)
// ทำใหม่เมื่อแผนที่/คนในห้องเปลี่ยน • ฝั่ง client ล้วน
const GWARM={key:'',t:0,busy:false,rt:null,cam:null,chars:new Map()};
function gameWarmTick(dt){
  if(GWARM.busy||!LOBBY||LOBBY.ph!=='lobby'||!world||screen!=='lobby')return;
  const key=builtKey+'|'+LOBBY.players.map(p=>p.id+':'+(p.lk||'')).join(',');
  if(key===GWARM.key){GWARM.t=0;return;}
  if((GWARM.t+=dt)<1)return;
  GWARM.t=0;GWARM.key=key;GWARM.busy=true;
  try{
    // ตัวละครตัวอย่างตามลุคของคนในห้อง — เก็บเองซ่อนไว้ (ห้ามใส่ PM3: syncPlayers ลบตัวที่ไม่มีในสแนปช็อต + dispose วัสดุ → program ถูกลบ ต้อง compile ใหม่ตอนเริ่ม)
    for(const p of LOBBY.players){const L=getLook(p.id),k=lookStr(L);if(GWARM.chars.has(k))continue;const o=makeStudent(L,'warm'+GWARM.chars.size);o.bat=GWARM.chars.size>0;useFileModel(o,'char_student',lookTint(L),L);GWARM.chars.set(k,o);}
    const ch=[...GWARM.chars.values()].map(o=>o.g);ch.forEach((g,i)=>{g.visible=true;g.position.set((i-2)*1.5,GY(MW/2,MH/2),0);});
    const hid=[];for(const sc of [scene,fxScene])sc.traverse(o=>{if(!o.visible&&!o.isLight){o.visible=true;hid.push(o);}});
    // compile (ไม่ใช่ compileAsync): three r160 compileAsync พังถ้าวัสดุบางชิ้นไม่มี program (isReady of undefined) • ไดรเวอร์ compile ขนานอยู่แล้ว (KHR_parallel_shader_compile)
    //   ฉากเกมกับ fxScene คนละเฟรม (กันห้องสะดุดทีเดียวนาน)
    const comp=sc=>{const pr0=gl.getRenderTarget();gl.setRenderTarget(composer.renderTarget1);try{gl.compile(sc,cam);}finally{gl.setRenderTarget(pr0);}};
    try{comp(scene);}finally{for(const o of hid)o.visible=false;}
    setTimeout(()=>{const h2=[];fxScene.traverse(o=>{if(!o.visible&&!o.isLight){o.visible=true;h2.push(o);}});try{comp(fxScene);}catch(e){}for(const o of h2)o.visible=false;},120);
    const fin=()=>{setTimeout(()=>{   // วาดครั้งเดียว (เฟรมถัดไป ไม่ซ้อนกับ compile)
      try{if(screen==='lobby'){
        GWARM.rt=GWARM.rt||new THREE.WebGLRenderTarget(64,64,{type:composer.renderTarget1.texture.type,colorSpace:composer.renderTarget1.texture.colorSpace});
        if(!GWARM.cam){GWARM.cam=new THREE.PerspectiveCamera(100,1,0.5,4000);}
        const r=Math.max(MW,MH)*S3*0.6;GWARM.cam.position.set(0,r,r*0.4);GWARM.cam.lookAt(0,0,0);
        ch.forEach(g=>g.visible=true);
        const pr=gl.getRenderTarget();gl.setRenderTarget(GWARM.rt);gl.shadowMap.needsUpdate=true;gl.render(scene,GWARM.cam);gl.render(fxScene,GWARM.cam);gl.setRenderTarget(pr);gl.shadowMap.needsUpdate=true;
        ch.forEach(g=>g.visible=false);}
      }catch(e){console.warn('gameWarm draw',e);}
      GWARM.busy=false;},50);};
    setTimeout(fin,800);
    ch.forEach(g=>g.visible=false);
  }catch(e){console.warn('gameWarm',e);GWARM.busy=false;}
}
// Build the next match's map while waiting in the lobby (2026-11-23, user: "สร้างตอนเลือกแมพ"): the host decides it with
// hostMapNext (js/11) and sends it in the lobby message; every client builds it here once its data is loaded, then
// gameWarmTick / warmLobbyTick (keyed on builtKey) compile its pieces. The countdown then finds the map built and warm.
const LMAP={t:0};
function lobbyMapTick(dt){
  if(!LOBBY||LOBBY.ph!=='lobby'||screen!=='lobby')return;
  if((LMAP.t+=dt)<0.5)return;LMAP.t=0;
  if(NET.isHost&&G&&G.ph==='lobby'&&typeof hostMapNext==='function'){const id=hostMapNext(true);if(id&&id!==G.map){G.map=id;broadcastLobby();return;}}
  const id=LOBBY.map;if(id&&id!==LMAP.au){LMAP.au=id;audioPrefetch(id,LOBBY.mode);}
  if(id&&id!==builtMap&&mapReady(id)){setMapVars(id);buildWorld(id);return;}
  if(id&&id===builtMap){grassPrebake();taaWarm();if(typeof WX!=='undefined'&&WX.kind==='rain')fxWetWarm();fcsTorchSync();}}   // torch batch (fcs castle) is built lazily on the first game frame   // grass map bake (~0.4 s) here, not in the first countdown frame
// ตัวละครอุ่นเครื่องหมดหน้าที่เมื่อแมตช์เริ่มวาดแล้ว (เชดเดอร์ถูก pinPrograms ตรึงไว้, geometry/วัสดุของไฟล์เป็น keep) → ทิ้งหลังเข้าเกม 2 วิ
// เดิมเก็บไว้ตลอด + เพิ่มทุกลุคใหม่ (บอทสุ่มลุคทุกครั้งที่เติม) → ค้างในฉากหลายร้อย mesh, three ยังคำนวณ matrix ทุกเฟรม (OPTIMIZE §H)
// รอบหน้าในห้องรอ gameWarmTick สร้างใหม่ตามคนที่อยู่จริง (GWARM.key='' บังคับให้อุ่นใหม่)
function gameWarmFree(dt){
  if(!GWARM.chars.size||GWARM.busy||screen!=='game'){GWARM.ft=0;return;}
  if((GWARM.ft=(GWARM.ft||0)+dt)<2)return;
  for(const o of GWARM.chars.values())disposeObj(o.g);
  GWARM.chars.clear();GWARM.key='';GWARM.ft=0;
}
// ---------- Shader never seen before mid-match: compile in the background, hide that object until the GPU is done (2026-11-22) ----------
// three r160 links a new program at its first draw and then blocks on getProgramParameter (50–500 ms per program on a laptop):
// in a 6v4 bot match that was ~10% of all CPU time and the 0.5–1.2 s freezes. Every object added to the scene (Object3D.add hook,
// whole subtree, hidden pool pieces too) whose material has no program yet is compiled right away (KHR_parallel_shader_compile links
// on a driver thread); while its program is still linking the object is hidden for that frame (usually 2–6 frames, max SHR_MAX ms).
// A new material that reuses an existing shader is ready at once and never hidden. `?noshready` = old path.
// isReady() = getProgramParameter = a synchronous round trip to the GPU process: never asked for a shader that already existed, and at
// most once per frame, only after SHR_MIN ms (most links finish by then).
const SHR={sib:[],seen:new Set(),on:!/[?&]noshready/.test(location.search),q:[],pend:new Map(),wait:[],hid:[],list:[],rdy:new WeakSet(),polled:false,
  fake:{traverse(f){for(const o of SHR.list)f(o);},traverseVisible(){}},lit:new Map()},SHR_MIN=60,SHR_MAX=1500;
// compile() takes the lights from the scene it is given (a full traverse, ~0.25 ms in a fight): a stand-in with the scene's fog/environment
// and its light list (refreshed every 2 s; visibility checked live) gives the same program key
function shrLights(sc,now){let L=SHR.lit.get(sc);
  if(!L||now-L.t>2000){const a=[];sc.traverse(o=>{if(o.isLight)a.push(o);});
    if(!L){L={t:now,a,px:{get fog(){return sc.fog;},get environment(){return sc.environment;},get background(){return sc.background;},isScene:true,
      traverseVisible(f){for(const l of L.a){let v=l;while(v&&v.visible)v=v.parent;if(!v)f(l);}}}};SHR.lit.set(sc,L);}else{L.a=a;L.t=now;}}
  return L.px;}
const IMZ={on:!/[?&]noimz/.test(location.search),set:new Set(),hid:[],scan:0};
{const add0=THREE.Object3D.prototype.add,attach0=THREE.Object3D.prototype.attach;THREE.Object3D.prototype.add=function(o){
  if(SHR.on){for(let i=0;i<arguments.length;i++){const a=arguments[i];if(a&&a!==this&&a.isObject3D)SHR.q.push(a);}}
  if(IMZ.on){for(let i=0;i<arguments.length;i++){const a=arguments[i];if(a&&a.isInstancedMesh)IMZ.set.add(a);}}
  return add0.apply(this,arguments);};
  THREE.Object3D.prototype.attach=function(o){
    const result=attach0.call(this,o);
    if(SHR.on)SHR.q.push(o);
    if(IMZ.on&&o.isInstancedMesh)IMZ.set.add(o);
    return result;
  };}
// Empty instanced pools (count 0: FX pools, debris, marks — ~90 in a TDM fight) still cost program + uniforms + buffers per pass
// in three r160 (no early-out). Hidden for the frame while empty, restored after render. ?noimz = old.
function imzPre(){if(!IMZ.on)return;if(--IMZ.scan<=0){IMZ.scan=120;for(const r of [scene,fxScene])r.traverse(o=>{if(o.isInstancedMesh)IMZ.set.add(o);});}   // also pools built before this file / added via children.push
  for(const im of IMZ.set){if(!im.parent){IMZ.set.delete(im);continue;}if(im.count===0&&im.visible){im.visible=false;IMZ.hid.push(im);}}}
function imzPost(){const H=IMZ.hid;if(!H.length)return;for(let i=0;i<H.length;i++)H[i].visible=true;H.length=0;}
function shrCollect(o){const m=o.material;
  if(m){for(const x of Array.isArray(m)?m:[m]){if(!x||x.userData.shr===1)continue;if(SHR.pend.has(x)){SHR.sib.push(o);continue;}   // another object already compiling this material: it waits too
    if(gl.properties.get(x).currentProgram!==undefined){x.userData.shr=1;continue;}
    if(o.isMesh)flatMark(x,o.geometry);SHR.pend.set(x,{t:0,pg:null});if(SHR.list[SHR.list.length-1]!==o)SHR.list.push(o);}}
  const c=o.children;for(let i=0;i<c.length;i++)shrCollect(c[i]);}
// material still linking? (polls at most one program per frame)
function shrPending(m,now){const e=SHR.pend.get(m);if(!e)return false;
  if(e.pg===null||now-e.t>SHR_MAX||SHR.rdy.has(e.pg)){SHR.pend.delete(m);m.userData.shr=1;return false;}
  if(!SHR.polled&&now-e.t>=SHR_MIN){SHR.polled=true;if(e.pg.isReady()){SHR.rdy.add(e.pg);SHR.pend.delete(m);m.userData.shr=1;return false;}}
  return true;}
function shReadyPre(){
  shReadyPost();imzPre();if(!SHR.on||!SHR.ext){SHR.q.length=0;return;}
  const now=performance.now();SHR.polled=false;
  if(SHR.q.length){const Q=SHR.q;SHR.q=[];const queued=SHR.seen,per=new Map();
    for(const o of Q)queued.add(o);
    // A queued ancestor collects its subtree. Detached objects are queued when added later.
    for(const o of queued){
      let root=o;
      while(root.parent&&!queued.has(root.parent))root=root.parent;
      if(root.parent||(root!==scene&&root!==fxScene))continue;
      let list=per.get(root);if(!list)per.set(root,list=[]);list.push(o);
    }
    queued.clear();
    const prev=gl.getRenderTarget();
    for(const [sc,L] of per){SHR.list.length=0;for(const o of L)shrCollect(o);if(!SHR.list.length)continue;
      const before=new Set(gl.info.programs),vis=SHR.list.map(o=>o.visible);for(const o of SHR.list)o.visible=true;
      gl.setRenderTarget(composer.renderTarget1);try{gl.compile(SHR.fake,cam,shrLights(sc,now));}catch(err){console.warn('shReady',err);}finally{gl.setRenderTarget(prev);}
      SHR.list.forEach((o,i)=>{o.visible=vis[i];let w=false;
        for(const m of [].concat(o.material)){const e=m&&SHR.pend.get(m);if(!e)continue;
          if(e.pg===null){const pg=gl.properties.get(m).currentProgram;if(!pg||before.has(pg)||SHR.rdy.has(pg)){SHR.pend.delete(m);m.userData.shr=1;continue;}e.pg=pg;e.t=now;}
          w=true;}
        if(w)SHR.wait.push(o);});
      SHR.list.length=0;}}
  if(SHR.sib.length){for(const o of SHR.sib){if(SHR.wait.includes(o))continue;for(const m of [].concat(o.material)){const e=m&&SHR.pend.get(m);if(e&&e.pg){SHR.wait.push(o);break;}}}SHR.sib.length=0;}
  if(SHR.wait.length){let j=0;for(const o of SHR.wait){let w=false;for(const m of [].concat(o.material))if(m&&shrPending(m,now))w=true;
      if(!w)continue;SHR.wait[j++]=o;if(o.visible){o.visible=false;SHR.hid.push(o);}}SHR.wait.length=j;}}
function shReadyPost(){imzPost();if(!SHR.hid.length)return;for(const o of SHR.hid)o.visible=true;SHR.hid.length=0;}
SHR.ext=!!gl.getContext().getExtension('KHR_parallel_shader_compile');
if(window.WD){window.WD.SHR=SHR;window.WD.IMZ=IMZ;}
if(window.WD){window.WD.warm=WARM;window.WD.PRE=PRE;window.WD.warmRecDump=warmRecDump;window.WD.warmRehearse=warmRehearse;window.WD.glKeys=()=>gl.info.programs.map(p=>p.cacheKey);window.WD.matKeys=m=>{const pr=gl.properties.get(m);return pr&&pr.programs?[...pr.programs.keys()]:[];};window.WD.warmEval=f=>f({THREE,scene,fxScene,gl,cam,composer,WARM,PM3,tx,tz,WARM_X,WARM_Y,stDarkFlowOrbs,stDarkFlowArm,stDarkFlowFlames});window.WD.warmEvShift=warmEvShift;window.WD.glProgs=()=>gl.info.programs.length;window.WD.glList=()=>gl.info.programs.map(p=>{const k=p.cacheKey.split(',');return k[0].slice(0,24)+'|'+p.name+'|'+k.slice(-3).join(',').slice(0,60);});}
if(window.WD)window.WD.gwarm=GWARM;
if(window.WD)window.WD.WARM=WARM;
