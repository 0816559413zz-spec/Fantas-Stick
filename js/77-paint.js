// =====================================================================
//  Paint 🎨 — ลุค "ภาพวาด" (branch graphics-painterly, ทดลอง): ป่ากลางวันแดดลอดใบไม้แบบภาพอ้างอิงของผู้ใช้ (2026-11-10)
//  ทำ 5 อย่างกับแมพที่อยู่ใน PAINT.maps (ตอนนี้ = forest) — ปิดทั้งหมด: ?nopaint
//   ① ฟ้ากลางวัน + แดดอุ่น + เงาอมเขียวฟ้า + หมอกเขียวอ่อน (paintMap ทับ sky/fog/look ของไฟล์แมพ, paintLights ตั้งไฟ, พรีเซ็ต Look 'paint')
//   ② ต้นไม้/พุ่มไม้ใหม่ (paintScene): ลำต้นสูงเปลือกไม้ทาสี + พุ่มใบเป็นแผ่นใบไม้ปาดพู่กัน (alpha) เรียงเป็นก้อน — แทน geometry ของ forest_tree / forest_far / forest_bush
//      ใช้โหนดเดิมของแมพ → ระบบชน/พัง (brk) ทำงานเหมือนเดิม • ใบทอดเงาจริง = แดดลอดเป็นดวง ๆ บนพื้น
//   ③ ลายพู่กันบนผิวทุกชิ้นของแมพ (paintApply): สี/ความสว่างแปรเป็นรอยปาดในพิกัดโลก (รอยสว่างอมเหลือง รอยมืดอมฟ้า)
//   ④ ฟิลเตอร์ภาพวาดทั้งจอ (Kuwahara 4 ทิศ) ก่อนแสงฟุ้ง — เกลี่ยสีเป็นปื้นแบบสีโปสเตอร์ ขอบยังคม • ปิดในกราฟิกประหยัด
//   ⑤ ฉากหลังไกล (js/67) เปลี่ยนเป็นสีกลางวัน
//  ค่าปรับได้: tune.html → 🎨 Paint • debug: WD.PAINT
// =====================================================================
var PAINT={on:!/[?&]nopaint\b/.test(location.search),cur:null,kit:null,
  kuw:1,kuwR:1.0,shaft:0.2,grass:[1.3,1.28,0.9],ground:[1.5,1.3,0.55],stroke:0.5,strokeHue:0.6,sat:1.32,sun:3.4,
  maps:{'fcs-file':{sky:'clear',fog:['#c4e2f6',320,1300],look:'clear',weather:'clear:100',sun:1.5,hemi:0.55,hemiC:'#cfe2f2',hemiG:'#7e8a62',ground:null},   // siege castle (Map Builder file map), user 2026-11-24: clear day (clear look, neutral sky fill) • coast look steps aside (js/67 backdropLook)
    fcs:{sky:'day',fog:['#b4e0d0',220,1300],look:'paint',weather:'clear:100'},   // old code castle: sky/fog/light only
    'test-1':{sky:'clear',fog:['#e9e3d3',90,420],look:'watercolor',weather:'clear:100',sun:1.7,sunC:'#ffe6b8',hemi:0.75,hemiC:'#dfe8f2',hemiG:'#b9b29a',ground:null,wc:1},   // watercolor test (concepts/CONCEPTS.md main style, user 2026-12-01)
    'test-elfgate':{sky:'clear',fog:['#e6e4d4',160,700],look:'wcclear',weather:'clear:100',sun:1.6,sunC:'#ffe4b4',hemi:0.75,hemiC:'#dce8ee',hemiG:'#a9a78a',ground:null,wc:1,wcU:{far:[260,900],vig:0.12,wash:0.02},noAO:1},   // elf village gate blockout: clear forest, no mist (user 2026-12-03)
    // TDM maps round 4 (user 2026-12-11: main art style = watercolor): own palette each, same watercolor pass
    'sunken-ring':{sky:'clear',fog:['#d3e4cc',160,700],look:'wcclear',weather:'clear:100',sun:1.6,sunC:'#fff0c8',hemi:0.75,hemiC:'#dcebe0',hemiG:'#8fa27a',ground:null,wc:1,wcU:{far:[260,900],vig:0.12,wash:0.02},noAO:1},
    'crystal-quarry':{sky:'clear',fog:['#e2dcec',160,700],look:'wcclear',weather:'clear:100',sun:1.6,sunC:'#fff0dc',hemi:0.75,hemiC:'#e2def0',hemiG:'#8a8478',ground:null,wc:1,wcU:{far:[200,800],vig:0.12,wash:0.02},noAO:1},
    'crown-hall':{sky:'clear',fog:['#d8d6e4',160,600],look:'wcclear',weather:'clear:100',sun:1.5,sunC:'#fff0dc',hemi:1.05,hemiC:'#e8e4f4',hemiG:'#a89c8c',ground:null,wc:1,wcU:{far:[200,800],vig:0.14,wash:0.02},noAO:1},
    'sun-court':{sky:'clear',fog:['#d8d6e4',160,600],look:'wcclear',weather:'clear:100',sun:1.75,sunC:'#ffe3b3',hemi:1.05,hemiC:'#ffe3cf',hemiG:'#bea0ad',ground:null,wc:1,wcU:{far:[200,800],vig:0.14,wash:0.02},noAO:1},
    'clock-spire':{sky:'clear',fog:['#e4d8cc',200,800],look:'wcclear',weather:'clear:100',sun:1.5,sunC:'#fff0dc',hemi:1.05,hemiC:'#f0e6dc',hemiG:'#a08c7c',ground:null,wc:1,wcU:{far:[200,800],vig:0.14,wash:0.02},noAO:1},
    'twin-bridges':{sky:'clear',fog:['#f0e2cc',160,700],look:'wcclear',weather:'clear:100',sun:1.65,sunC:'#ffe2b0',hemi:0.75,hemiC:'#e6e6dc',hemiG:'#a99a7a',ground:null,wc:1,wcU:{far:[260,900],vig:0.12,wash:0.02},noAO:1},
    'hex-keep':{sky:'clear',fog:['#dfe4ec',160,700],look:'wcclear',weather:'clear:100',sun:1.5,sunC:'#fff4e0',hemi:0.75,hemiC:'#dfe6f0',hemiG:'#9aa0a8',ground:null,wc:1,wcU:{far:[260,900],vig:0.12,wash:0.02},noAO:1},
    'lantern-canal':{sky:'night',fog:['#2c3150',120,520],look:'wcclear',weather:'clear:100',sun:0.55,sunC:'#a8b8ff',hemi:0.5,hemiC:'#7080b0',hemiG:'#2a2a38',ground:null,wc:1,wcU:{far:[260,900],vig:0.12,wash:0.0,paper:'#262b45'},noAO:1},   // night: dark paper so the sky stays night
    'shibuya-demo':{sky:'night',fog:['#1a2030',35,380],look:'citynight',weather:'rain:100',sun:0.35,sunC:'#9fb2ff',hemi:0.32,hemiC:'#5a6a98',hemiG:'#1e1e28',ground:null},   // rainy city night test map (js/76 weather + reflections)
    forest:{sky:'day',fog:['#9fdccc',30,260],look:'paint',weather:'clear:100',
    back:{near:{col:'#4a8a3c',col2:'#35703a'},trees:{col:['#2f6e3c','#3d8440','#28603a']},mid:{col:'#5f9c88',lit:'#b4dcb0',tint:'#8cc4a6'},
      mist:[{d:235,h:45,col:'#d4f0dc',a:0.6}],far:{col:'#8cbcc0',lit:'#e0f4e0',tint:'#b0dcd0',snow:'#f6fff4'}}}},
  cel:1,vivid:1,fxcel:1,blob:1,blobThr:0.42,blobSize:1.45,bloom:0.4,U:{tPt:{value:null},uPt:{value:new THREE.Vector4(1/3.2,1/9,0.5,0.6)}},
  KU:{tDiffuse:{value:null},uPx:{value:new THREE.Vector2(1,1)},uR:{value:1.0},uK:{value:1}}};
PAINT.relight=id=>paintLights(id||builtMap);   // debug: re-apply lights after tuning PAINT.maps[id]
function paintOn(id){return !!(PAINT&&PAINT.on&&SET.paint&&PAINT.maps[id]);}   // SET.paint = Settings > Graphics (applies on next map load)
// ทับค่าของไฟล์แมพก่อนสร้างฉาก (เรียกจาก buildWorld js/28) — เก็บค่าเดิมไว้คืนเมื่อปิด
function paintMap(id,FM){
  if(!PAINT||!FM)return;const o=PAINT.maps[id];if(!o)return;
  if(!FM._pt0)FM._pt0={sky:FM.sky,fog:FM.fog,look:FM.look,weather:FM.weather};
  Object.assign(FM,(PAINT.on&&SET.paint)?{sky:o.sky,fog:o.fog,look:o.look,weather:o.weather}:FM._pt0);
  const B=typeof BACKDROP!=='undefined'&&BACKDROP[id];
  if(B&&o.back){if(!B._pt0)B._pt0=JSON.parse(JSON.stringify(B,(k,v)=>v instanceof RegExp?undefined:v));
    const src=(PAINT.on&&SET.paint)?o.back:B._pt0;for(const k of Object.keys(o.back)){if(Array.isArray(src[k]))B[k]=src[k].map(x=>Object.assign({},x));else Object.assign(B[k],src[k]);}}
}
// ไฟของแมพภาพวาด (เรียกท้าย buildWorld) — เงาได้สีจากแสงฟ้า (เขียวอมฟ้า) ส่วนโดนแดดอุ่นเหลือง
function kuwOn(){return !!PAINT.cur&&PAINT.kuw>0&&gq('paint')>0&&!qDyn(1);}
function paintLights(id){
  if(!PAINT)return;PAINT.cur=paintOn(id)?id:null;
  if(PAINT.pass)PAINT.pass.enabled=kuwOn();
  if(PAINT.wcPass)PAINT.wcPass.enabled=!!(PAINT.cur&&PAINT.maps[PAINT.cur].wc);   // watercolor pass (below), opt-in per map
  try{aoApply();}catch(e){}   // per-map AO opt-out (noAO): ink lines + baked contact shade instead, ~6 ms GPU at 1080p
  if(PAINT.WC){const wo=(PAINT.cur&&PAINT.maps[PAINT.cur].wcU)||{};PAINT.WC.uFar2.value.set((wo.far||[80,320])[0],(wo.far||[80,320])[1]);PAINT.WC.uVig.value=wo.vig!=null?wo.vig:0.65;PAINT.WC.uWash.value=wo.wash!=null?wo.wash:0.05;PAINT.WC.uPaper.value.set(wo.paper||'#f3eee2');}   // per-map wc overrides: far paper fade [near,far] m, vignette
  paintGrass();paintVfx();
  if(!PAINT.cur){PTG.x=0;return;}   // saturation: Look preset (js/74 GFX.sat)
  const mo=PAINT.maps[PAINT.cur]||{};hemi.color.set(mo.hemiC||'#86dcea');hemi.groundColor.set(mo.hemiG||'#4f9a58');hemi.intensity=mo.hemi!==undefined?mo.hemi:LOOK.P.paint.hemi;   // per-map overrides: sun / hemi / exp / ground
  moonL.color.set(mo.sunC||'#fff0bc');moonL.intensity=mo.sun!==undefined?mo.sun:PAINT.sun;if(mo.exp!==undefined)gl.toneMappingExposure=mo.exp;GFX.sat=GRADEU.uSat.value=PAINT.sat;
  PAINT.KU.uK.value=PAINT.kuw;PTG.x=PAINT.cel;
}
// ---------- VFX สีสด (ทดลอง): บนแมพสว่าง เอฟเฟกต์เรืองแสงเดิมซีดเป็นขาว-เหลืองอ่อน → ดันความสด + กดสีซีดให้เข้ม, ไฟไล่ เหลือง→ส้ม→แดง→ม่วงแดง, แสงฟุ้งเบาลง ----------
const _ptHSL={h:0,s:0,l:0};
function paintVivid(c){c.getHSL(_ptHSL,THREE.SRGBColorSpace);let {h,s,l}=_ptHSL;
  if(s>0.12){s=Math.min(1,s*1.5+0.1);if(l>0.6)l=0.6+(l-0.6)*0.35;c.setHSL(h,s,l,THREE.SRGBColorSpace);}return c;}
function paintVfx(){
  if(typeof FLAMELUT==='undefined')return;const on=!!(PAINT.cur&&PAINT.vivid);
  if(!PAINT.lut0){PAINT.lut0=FLAMELUT.map(c=>c.clone());
    const st=[[0,'#fff59a'],[0.12,'#ffc814'],[0.3,'#ff7a00'],[0.5,'#ff2e12'],[0.72,'#c80f1e'],[0.9,'#7a0a12'],[1,'#3a0808']].map(([t,c])=>[t,new THREE.Color(c)]);
    PAINT.lut1=PAINT.lut0.map((_,i)=>{const t=i/63;let k=0;while(k<st.length-2&&st[k+1][0]<t)k++;const [t0,c0]=st[k],[t1,c1]=st[k+1];return c0.clone().lerp(c1,Math.min(1,Math.max(0,(t-t0)/(t1-t0))));});}
  FLAMELUT.forEach((c,i)=>c.copy(on?PAINT.lut1[i]:PAINT.lut0[i]));
  PCEL.value=PAINT.cur&&PAINT.fxcel?1:0;   // ไฟ/จุดแสงแบบ cel (js/30, js/42)
  const fu=PSYS[2].mat&&PSYS[2].mat.uniforms.uFL;   // ตารางสีเปลวของอนุภาคบน GPU
  if(fu){if(!PAINT.fl0)PAINT.fl0=fu.value.map(c=>c.clone());const V=['#fff59a','#ffc814','#ff7a00','#ff2e12','#e0181a','#b01010','#7a0c0c'];fu.value.forEach((c,i)=>on?c.set(V[i]):c.copy(PAINT.fl0[i]));}
  if(PAINT.bloom0===undefined)PAINT.bloom0=bloom.strength;bloom.strength=on?PAINT.bloom:PAINT.bloom0;}
// ---------- ไฟก้อนหลอมรวม (blob / metaball) — ภาพอ้างอิงผู้ใช้ 2026-11-11: ไฟเป็นก้อนเดียวขอบโค้งมน แกนขาวเหลืองสว่าง ขอบส้มแดงบาง เรืองแสงรอบ ๆ ----------
// เม็ดเปลว (PSYS[2] js/30) ไม่วาดตรง ๆ: วาดเป็นก้อนความร้อนนุ่มบวกสะสมลงแผ่นครึ่งความละเอียด (blobFire) แล้วตัดขอบที่ระดับเดียว + ไล่สีตามความลึกเข้าไปในก้อน
const BLOB={rt:null,on:false,U:{t:{value:null},uB:{value:new THREE.Vector4(0.42,4.0,0,0)}},q:null,cc:new THREE.Color()};
function blobPre(){const F=PSYS[2];BLOB.on=!!(PAINT&&PAINT.cur&&PAINT.blob&&F&&F.pts);if(F&&F.pts)F.pts.visible=!BLOB.on;}
function blobFire(r,write){
  if(!BLOB.on)return;const F=PSYS[2],pts=F.pts,m=F.mat,w=Math.max(1,write.width>>1),h=Math.max(1,write.height>>1);pts.visible=true;
  if(!F.n&&!PGPU)return;
  if(!BLOB.rt){BLOB.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false});
    BLOB.q=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:BLOB.U,depthTest:false,depthWrite:false,transparent:true,
      blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
      fragmentShader:'uniform sampler2D t;uniform vec4 uB;varying vec2 vUv;void main(){vec4 s=texture2D(t,vUv);float d=s.a;if(d<0.02)discard;vec3 base=s.rgb/max(d,1e-3);float thr=uB.x;'+
        'float e=smoothstep(thr,thr+0.08,d),hh=1.0-exp(-(d-thr)/uB.y),L=dot(base,vec3(0.3,0.5,0.2));'+
        'float hot=smoothstep(0.12,0.5,L);vec3 hue=base/max(max(base.r,max(base.g,base.b)),1e-3);'+                       // hot = ยังร้อน (เม็ดใหม่) • hue = สีย้อมของเปลว (ไฟสีอื่น)
        'vec3 col=mix(vec3(0.95,0.2,0.02),vec3(1.0,0.48,0.03),smoothstep(0.03,0.16,hh));col=mix(col,vec3(1.0,0.72,0.08),smoothstep(0.2,0.42,hh));'+   // ขอบแดงส้ม → ส้ม → เหลืองส้ม
        'col=mix(col,vec3(1.06,0.93,0.36),smoothstep(0.5,0.75,hh)*hot);col=mix(col,vec3(1.12,1.04,0.74),smoothstep(0.86,0.96,hh)*hot);'+             // เหลืองสด → แกนขาวเหลือง (เฉพาะส่วนที่ยังร้อน)
        'col=mix(col*vec3(0.9,0.42,0.3),col,hot)*mix(vec3(1.0),hue*1.25,0.3);'+                                          // ส่วนที่เย็นแล้ว = ส้มแดงเข้ม
        'float g=smoothstep(0.03,thr,d)*(1.0-e)*0.14;gl_FragColor=vec4(col*e+col*g,e*0.97);}'}));}
  if(BLOB.rt.width!==w||BLOB.rt.height!==h)BLOB.rt.setSize(w,h);
  const vis=[];for(const o of fxScene.children)if(o!==pts&&o.visible){o.visible=false;vis.push(o);}
  const sc=m.uniforms.scale.value,rx=SOFTU.uRes.value.x,ry=SOFTU.uRes.value.y,bd=m.blendDst,bda=m.blendDstAlpha,ca=r.getClearAlpha();r.getClearColor(BLOB.cc);
  PBLOB.value=1;m.uniforms.scale.value=sc*0.5*PAINT.blobSize;SOFTU.uRes.value.set(w,h);m.blendDst=m.blendDstAlpha=THREE.OneFactor;
  // second fxScene render this frame: matrices were just updated by the FX pass → skip the scene-wide matrix walk
  r.setRenderTarget(BLOB.rt);r.setClearColor(0x000000,0);r.clear(true,false,false);const mu=fxScene.matrixWorldAutoUpdate;fxScene.matrixWorldAutoUpdate=false;try{r.render(fxScene,cam);}finally{fxScene.matrixWorldAutoUpdate=mu;}
  PBLOB.value=0;m.uniforms.scale.value=sc;SOFTU.uRes.value.set(rx,ry);m.blendDst=bd;m.blendDstAlpha=bda;r.setClearColor(BLOB.cc,ca);for(const o of vis)o.visible=true;
  BLOB.U.t.value=BLOB.rt.texture;BLOB.U.uB.value.x=PAINT.blobThr;r.setRenderTarget(write);BLOB.q.render(r);}
// ใบหญ้า (js/50): ย้อมเขียวเหลืองสว่าง + โคนไม่มืด เฉพาะแมพภาพวาด (mesh หญ้าสร้างทีหลังได้ → PaintPass เรียกซ้ำทุกเฟรม)
function paintGrass(){const m=typeof GRASS!=='undefined'&&GRASS.mesh;if(!m)return;const u=m.material.userData.U.uGrPt.value,g=PAINT.grass;const c=m.material.userData.U.uGrCl.value;if(PAINT.cur){u.set(g[0],g[1],g[2],1);c.set(0.42,0.93);}else{u.set(1,1,1,0);c.set(0,0.78);}}
// ---------- ภาพผิว: เปลือกไม้ (ครึ่งซ้าย) + ใบไม้ปาดพู่กัน 4 แบบ (ครึ่งขวา 2×2) ----------
function paintAtlas(){
  const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),R=mulberry(7701);
  // เปลือกไม้: พื้นน้ำตาลเขียวเข้ม + รอยปาดแนวตั้งหลายโทน + ตะไคร่เขียวเหลืองเป็นจุด ๆ (ต่อกันแนวตั้ง)
  g.fillStyle='#4a3326';g.fillRect(0,0,512,H);
  const bark=['#33221a','#281a15','#5c3f2c','#6e4a30','#3f2a1f','#80583a','#21161a'];
  for(let i=0;i<520;i++){const x=R()*512,y=R()*H,l=40+R()*150,w=3+R()*11;g.fillStyle=bark[Math.floor(R()*bark.length)];g.globalAlpha=0.35+R()*0.5;
    for(const oy of [0,-H,H]){g.beginPath();g.ellipse(x,y+oy,w,l,(R()-0.5)*0.12,0,6.2832);g.fill();}}
  const moss=['#6f8a3a','#8aa84a','#55702f','#a4bd58'];
  for(let i=0;i<900;i++){const x=R()*512,y=R()*H,s=1.5+R()*4.5;g.fillStyle=moss[Math.floor(R()*moss.length)];g.globalAlpha=0.25+R()*0.55;
    for(const oy of [0,-H,H]){g.beginPath();g.ellipse(x,y+oy,s*(0.6+R()*0.6),s,R()*3,0,6.2832);g.fill();}}
  g.globalAlpha=1;
  // ใบไม้: กลุ่มรอยปาดรูปใบ (ชั้นล่างเข้ม → ชั้นบนอ่อน) ในวงกลม พื้นโปร่งใส • สีเกือบขาว (สีจริงมาจากสีจุดยอด)
  for(let t=0;t<4;t++){const ox=512+(t%2)*256,oy=Math.floor(t/2)*256,cx=ox+128,cy=oy+128,n=t<2?46:34;
    for(let L=0;L<3;L++)for(let i=0;i<n;i++){
      const a=R()*6.2832,rr=Math.sqrt(R())*(L===0?96:L===1?88:74),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*0.92,len=13+R()*15,wd=5+R()*6,rot=a+(R()-0.5)*1.6+(t%2?0.6:-0.3);
      const v=L===0?150+R()*40:L===1?195+R()*35:228+R()*27;g.fillStyle='rgb('+Math.round(v*0.93)+','+Math.round(v)+','+Math.round(v*(0.78+R()*0.14))+')';
      g.beginPath();g.ellipse(x,y,len,wd,rot,0,6.2832);g.fill();}}
  const im=g.getImageData(0,0,W,H),s=im.data,D=new Uint8Array(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(y*W+x)*4,q=((H-1-y)*W+x)*4;let a=x<512?255:s[p+3];
    if(a<8){D[q]=200;D[q+1]=215;D[q+2]=170;D[q+3]=0;}else{D[q]=s[p];D[q+1]=s[p+1];D[q+2]=s[p+2];D[q+3]=a;}}   // พื้นโปร่งใส = สีใบ (ขอบไม่ดำตอนย่อภาพ)
  const tx=new THREE.DataTexture(D,W,H,THREE.RGBAFormat);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=THREE.ClampToEdgeWrapping;tx.wrapT=THREE.RepeatWrapping;
  tx.magFilter=THREE.LinearFilter;tx.minFilter=THREE.LinearMipmapLinearFilter;tx.generateMipmaps=true;tx.anisotropy=4;tx.needsUpdate=true;tx.userData.keep=true;return tx;
}
// ลายพู่กัน (เทา, ต่อกันไร้รอยต่อ): รอยปาดสั้น ๆ เอียงไปทางเดียวกันเป็นส่วนใหญ่
function paintStrokeTex(){
  const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),R=mulberry(9917);
  g.fillStyle='#808080';g.fillRect(0,0,N,N);
  for(let i=0;i<1100;i++){const x=R()*N,y=R()*N,l=9+R()*20,w=2.5+R()*5,rot=0.5+(R()-0.5)*1.3,v=Math.round(60+R()*140);
    g.fillStyle='rgb('+v+','+v+','+v+')';g.globalAlpha=0.3+R()*0.4;
    for(const ox of [0,-N,N])for(const oy of [0,-N,N]){if(x+ox<-40||x+ox>N+40||y+oy<-40||y+oy>N+40)continue;g.beginPath();g.ellipse(x+ox,y+oy,l,w,rot,0,6.2832);g.fill();}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.userData.keep=true;return t;
}
// ---------- ต้นไม้ ----------
function paintTreeGeo(o){
  const R=mulberry(o.seed),P=[],Nn=[],UV=[],C=[],I=[],col=new THREE.Color();
  const v=(x,y,z,nx,ny,nz,u,w,r,g,b)=>{P.push(x,y,z);Nn.push(nx,ny,nz);UV.push(u,w);C.push(r,g,b);return P.length/3-1;};
  const bend=t=>[Math.sin(t*2.2+o.seed)*o.lean*t,Math.cos(t*1.7+o.seed*2)*o.lean*t];
  // ลำต้น: วงแหวน 8 เหลี่ยม เรียวขึ้น โคนบาน โค้งนิด ๆ • สีจุดยอด: โคนเข้ม/ชื้น → บนสว่างขึ้น
  if(o.H>0){const S=8,rings=10;
    for(let j=0;j<=rings;j++){const t=j/rings,y=t*o.H,[bx,bz]=bend(t),r=(o.r0*(1-t)+o.r1*t)*(1+1.1*Math.pow(Math.max(0,1-y/1.3),2)),k=0.62+0.5*t;
      for(let i=0;i<=S;i++){const a=i/S*6.2832,ca=Math.cos(a),sa=Math.sin(a);v(bx+ca*r,y,bz+sa*r,ca,0.12,sa,0.03+0.44*Math.abs(1-2*i/S),y/4.5,k,k,k*0.96);}}
    for(let j=0;j<rings;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+1,c2=a+S+1,d=c2+1;I.push(a,c2,b,b,c2,d);}
    // กิ่งแห้งสั้น ๆ ข้างลำต้น (แบบป่าสนในภาพ)
    for(let s=0;s<(o.stubs||0);s++){const t=0.2+R()*0.45,y=t*o.H,[bx,bz]=bend(t),a=R()*6.2832,len=0.9+R()*1.7,r=0.07+R()*0.05,dx=Math.cos(a),dz=Math.sin(a),dy=-0.12+R()*0.3;
      const tip=v(bx+dx*len,y+dy*len,bz+dz*len,dx,0.3,dz,0.25,y/4.5+0.2,0.5,0.5,0.46),base=[];
      for(let i=0;i<4;i++){const q=i/4*6.2832,px=-dz*Math.cos(q)*r,pz=dx*Math.cos(q)*r,py=Math.sin(q)*r;base.push(v(bx+px,y+py,bz+pz,px/r,py/r,pz/r,0.1+i*0.08,y/4.5,0.55,0.55,0.5));}
      for(let i=0;i<4;i++)I.push(base[i],tip,base[(i+1)%4]);}
  }
  // พุ่มใบ: ก้อน (blob) หลายก้อน แต่ละก้อนมีแผ่นใบหันออกจากกลางก้อน • normal = ชี้ออกจากกลางก้อน+เงยขึ้น (แสงเนียนทั้งก้อน)
  // สีจุดยอด: ล่าง/ใน = เขียวเข้มอมฟ้า → บน = เขียวเหลืองสว่าง
  const pal=o.pal||['#17463a','#2a7a3a','#5cab3a','#b9d94e'];
  const ramp=h=>{const n=pal.length-1,f=Math.max(0,Math.min(0.9999,h))*n,i=Math.floor(f);col.set(pal[i]).lerp(new THREE.Color(pal[i+1]),f-i);return col;};
  for(const B of o.blobs){const [bx0,bz0]=o.H>0?bend(Math.min(1,B[1]/o.H)):[0,0];
    for(let k=0;k<B[4];k++){
      const u=R(),th=R()*6.2832,cy=1-u*1.55,sy=Math.sqrt(Math.max(0,1-cy*cy));let dx=Math.cos(th)*sy,dy=cy,dz=Math.sin(th)*sy;   // เน้นครึ่งบน + ลงใต้ก้อนนิดหน่อย
      const rad=B[3]*(0.72+R()*0.3),px=B[0]+bx0+dx*rad,py=B[1]+dy*rad*(B[5]||0.8),pz=B[2]+bz0+dz*rad;
      // แกนของแผ่น: หันออก (เอียงสุ่ม) + หมุนรอบตัวเอง
      let fx=dx+(R()-0.5)*0.7,fy=dy*0.7+0.25+(R()-0.5)*0.5,fz=dz+(R()-0.5)*0.7;const fl=Math.hypot(fx,fy,fz)||1;fx/=fl;fy/=fl;fz/=fl;
      let rx=fz,ry=0,rz=-fx;const rl=Math.hypot(rx,rz);if(rl<0.05){rx=1;rz=0;}else{rx/=rl;rz/=rl;}
      let ux=fy*rz-fz*ry,uy=fz*rx-fx*rz,uz=fx*ry-fy*rx;
      const ro=R()*6.2832,cr=Math.cos(ro),sr=Math.sin(ro),ax=rx*cr+ux*sr,ay=ry*cr+uy*sr,az=rz*cr+uz*sr,bx=-rx*sr+ux*cr,by=-ry*sr+uy*cr,bz=-rz*sr+uz*cr;
      const s=B[6]*(0.8+R()*0.45)*0.5,tile=Math.floor(R()*4),u0=0.5+(tile%2)*0.25,v0=Math.floor(tile/2)*0.5;
      let nx=dx*0.75,ny=dy*0.75+0.55,nz=dz*0.75;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
      const h=(py-o.ly0)/(o.ly1-o.ly0),c0=ramp(h*0.82+(R()-0.5)*0.22+(dy>0.2?0.12:0)),r=c0.r,g2=c0.g,b=c0.b;
      const a0=v(px-ax*s-bx*s,py-ay*s-by*s,pz-az*s-bz*s,nx,ny,nz,u0+0.004,v0+0.004,r*0.86,g2*0.86,b*0.92),
        a1=v(px+ax*s-bx*s,py+ay*s-by*s,pz+az*s-bz*s,nx,ny,nz,u0+0.246,v0+0.004,r*0.86,g2*0.86,b*0.92),
        a2=v(px+ax*s+bx*s,py+ay*s+by*s,pz+az*s+bz*s,nx,ny,nz,u0+0.246,v0+0.496,r,g2,b),
        a3=v(px-ax*s+bx*s,py-ay*s+by*s,pz-az*s+bz*s,nx,ny,nz,u0+0.004,v0+0.496,r,g2,b);
      I.push(a0,a1,a2,a0,a2,a3,a0,a2,a1,a0,a3,a2);   // สองหน้า (ลำดับจุดกลับด้าน) ใช้ normal เดียวกัน → ด้านหลังไม่มืด
    }}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  geo.setIndex(I);geo.computeBoundingSphere();geo.computeBoundingBox();return geo;
}
// ก้อนใบ = [x, y, z, รัศมี, จำนวนแผ่น, ความแบนแนวตั้ง, ขนาดแผ่น]
function paintCanopy(R,y0,y1,spread,n,rad,cards,size){const L=[];
  for(let i=0;i<n;i++){const t=n>1?i/(n-1):0.5,a=i*2.4+R()*1.2,d=spread*(i===n-1?0.15:0.45+R()*0.55)*(1-t*0.45);
    L.push([Math.cos(a)*d,y0+(y1-y0)*t+(R()-0.5)*0.6,Math.sin(a)*d,rad*(0.8+R()*0.45)*(1-t*0.25),cards,0.72,size]);}
  return L;}
function paintKit(){
  if(PAINT.kit)return PAINT.kit;
  const R=mulberry(31337),map=paintAtlas();
  const mat=new THREE.MeshStandardMaterial({map,vertexColors:true,alphaTest:0.42,roughness:1,metalness:0,side:THREE.FrontSide,name:'paint_tree'});
  mat.userData.noSurf=true;mat.userData.keep=true;mat.userData.noBake=true;mat.envMapIntensity=0.55;
  // wind (whole tree bends with height², travelling gust bands, cluster wobble, leaf flutter, skill gusts) + light through leaves — ptWindVS / ptLeafFS
  mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,PTW.U);
    sh.vertexShader=PTW_HEAD+'varying float vPtLeaf;varying vec3 vPtWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+PTW_BODY+'vPtLeaf=uv.x>0.5?1.0:0.0;')
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vPtWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader='uniform vec3 uPtSun;uniform vec3 uPtSunC;uniform float uPtTr;varying float vPtLeaf;varying vec3 vPtWP;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',PTW_FS+'#include <opaque_fragment>');};
  mat.customProgramCacheKey=()=>'ptree2';
  const dmat=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:0.42});dmat.userData.keep=true;   // shadows sway with the tree
  dmat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,PTW.U);sh.vertexShader=PTW_HEAD+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+PTW_BODY);};dmat.customProgramCacheKey=()=>'ptreeD';
  const tree=[
    paintTreeGeo({seed:11,H:14.5,r0:0.42,r1:0.14,lean:0.9,stubs:6,ly0:7,ly1:17,blobs:paintCanopy(R,9.2,15.6,3.6,8,2.5,17,2.5)}),
    paintTreeGeo({seed:23,H:12,r0:0.38,r1:0.13,lean:1.4,stubs:4,ly0:6,ly1:14.5,blobs:paintCanopy(R,7.6,13,3.2,7,2.3,16,2.4)}),
    paintTreeGeo({seed:37,H:8.5,r0:0.5,r1:0.2,lean:0.7,stubs:1,ly0:4.5,ly1:11.5,blobs:paintCanopy(R,6,10,3.4,8,2.6,17,2.6)}),
    paintTreeGeo({seed:41,H:16.5,r0:0.46,r1:0.14,lean:0.6,stubs:7,ly0:9,ly1:19,blobs:paintCanopy(R,11,17.6,3.4,7,2.4,16,2.5)})];
  const far=[
    paintTreeGeo({seed:51,H:13,r0:0.4,r1:0.15,lean:0.8,stubs:0,ly0:6,ly1:15,blobs:paintCanopy(R,8,14,3.2,5,2.8,9,3.6)}),
    paintTreeGeo({seed:57,H:10,r0:0.4,r1:0.16,lean:1,stubs:0,ly0:5,ly1:12,blobs:paintCanopy(R,6,11,3.2,5,2.8,9,3.6)})];
  const bush=[
    paintTreeGeo({seed:61,H:0,ly0:-0.2,ly1:1.9,pal:['#1c5238','#2f8438','#6ab83c','#c6e055'],blobs:[[0,0.45,0,0.75,10,0.75,1.15],[0.6,0.35,0.3,0.55,7,0.75,1.0],[-0.5,0.4,-0.4,0.6,7,0.75,1.0]]}),
    paintTreeGeo({seed:67,H:0,ly0:-0.2,ly1:1.7,pal:['#1a4c3c','#2a7a40','#58a83a','#b4d850'],blobs:[[0,0.4,0,0.7,10,0.7,1.1],[-0.55,0.3,0.35,0.5,7,0.7,0.95]]})];
  return PAINT.kit={mat,dmat,tree,far,bush,stroke:(PAINT.U.tPt.value=paintStrokeTex())};
}
PAINT.T={value:0};
// ---------- tree wind (user 2026-11-23: trees more alive) ----------
// PTW.amp = bend at 14 m height per unit of wind (m) • gust = how hard skill gusts (AIR.G, js/50) push trees • tr = light through leaves (sun behind)
const PTW={amp:1.1,flut:0.09,gust:1.6,tr:0.55,
  U:{uPtT:PAINT.T,uPtW:{value:new THREE.Vector4(1,0,0.3,0)},uPtWG:{value:Array.from({length:12},()=>new THREE.Vector4(0,0,1,0))},uPtWB:{value:Array.from({length:12},()=>new THREE.Vector4())},
    uPtN:{value:0},uPtK:{value:new THREE.Vector3(1.1,0.09,1.6)},uPtSun:{value:new THREE.Vector3(0,1,0)},uPtSunC:{value:new THREE.Color(1,1,1)},uPtTr:{value:0.55}}};
const PTW_HEAD='uniform float uPtT;uniform vec4 uPtW;uniform vec4 uPtWG[12];uniform vec4 uPtWB[12];uniform float uPtN;uniform vec3 uPtK;\n';
// world offset at the tree top, then back into the tree's local space (rotation + uniform scale) — mesh-per-tree or InstancedMesh (Map Builder ptree kit), origin = trunk base
const PTW_BODY=`{
#ifdef USE_INSTANCING
 mat4 ptM=modelMatrix*instanceMatrix;
#else
 mat4 ptM=modelMatrix;
#endif
 vec3 wo=ptM[3].xyz;float sc=length(ptM[0].xyz);float h=max(transformed.y,0.0)*sc;float k=h/14.0;
 vec2 wd=uPtW.xy;float t=uPtW.w;float st=uPtW.z;
 float band=smoothstep(-0.2,1.0,sin(dot(wo.xz,wd)*0.045-t*0.55+sin(dot(wo.xz,vec2(-wd.y,wd.x))*0.03)*1.6));
 float ph=dot(wo.xz,wd)*0.07-t*0.9;
 vec2 off=wd*st*(0.35+0.2*sin(ph)+0.75*band)+vec2(sin(t*0.83+wo.x*0.31),cos(t*0.71+wo.z*0.27))*0.1*(st+0.25);
 for(int i=0;i<12;i++){if(float(i)>=uPtN)break;vec4 g=uPtWG[i];vec4 gb=uPtWB[i];vec2 dd=wo.xz-g.xy;float L=length(dd);float R=g.z*1.7+3.0;float fl=1.0-smoothstep(R*0.5,R,L);
   off+=(dd/(L+1.0)*g.w+vec2(-dd.y,dd.x)/(L+1.0)*gb.x+gb.yz)*fl*uPtK.z;}
 float cw=sin(t*1.7+dot(position,vec3(0.37,0.21,0.33)))*0.22*(st+0.3);
 vec2 wofs=off*k*k*uPtK.x+wd*cw*k;
 float fl2=uv.x>0.5?uPtK.y*(1.0+st*2.0+length(off)*0.6):0.0;float pf=position.x*0.7+position.z*0.9+position.y*0.5;
 vec3 w3=vec3(wofs.x,-0.5*dot(wofs,wofs)/(h+1.0),wofs.y)+vec3(sin(t*2.6+pf),sin(t*3.1+pf*0.7)*0.4,cos(t*2.2+pf*1.3))*fl2;
 transformed+=transpose(mat3(ptM))*w3/(sc*sc);}
`;
// light through leaves: sun behind the leaf (view toward sun) → leaf glows with its own colour
const PTW_FS=`if(vPtLeaf>0.5){vec3 V=normalize(cameraPosition-vPtWP);float bk=pow(max(0.0,dot(-V,uPtSun)),3.0);
 outgoingLight+=diffuseColor.rgb*uPtSunC*bk*uPtTr*(0.5+0.5*smoothstep(0.0,0.8,diffuseColor.g));}
`;
function ptWindTick(){const U=PTW.U;U.uPtW.value.set(AIR.dir.x,AIR.dir.y,AIR.str,AIR.t);U.uPtK.value.set(PTW.amp,PTW.flut,PTW.gust);U.uPtTr.value=PTW.tr;
  U.uPtSun.value.copy(LDIR).normalize();U.uPtSunC.value.copy(moonL.color).multiplyScalar(moonL.intensity*0.35);
  let n=0;for(let i=0;i<12;i++){const g=AIR.G[i],u=U.uPtWG.value[i],b=U.uPtWB.value[i];if(g){const e=airEnv(g);u.set(g.x,g.z,g.R,airGv(g));b.set(g.sw*e,g.dx*e,g.dz*e,0);n=i+1;}else{u.w=0;b.set(0,0,0,0);}}
  U.uPtN.value=n;}
// ---------- ลายพู่กันบนผิว (ต่อท้าย onBeforeCompile เดิมของวัสดุ เหมือน js/76) ----------
const PT_VS='varying vec3 vPtP;varying vec3 vPtN;\n';
const PT_VS_BODY='\n{vec4 ptl=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\n ptl=instanceMatrix*ptl;\n#endif\n vPtP=(modelMatrix*ptl).xyz;vPtN=normalize(mat3(modelMatrix)*objectNormal);}\n';
const PT_FS='varying vec3 vPtP;varying vec3 vPtN;uniform sampler2D tPt;uniform vec4 uPt;\n';
const PT_FS_BODY=`
{vec3 pa=abs(vPtN);vec2 pp=(pa.y>=pa.x&&pa.y>=pa.z)?vPtP.xz:((pa.x>=pa.z)?vPtP.zy:vPtP.xy);
 float ps=(texture2D(tPt,pp*uPt.x).r-0.5)*0.65+(texture2D(tPt,pp.yx*uPt.y+0.37).r-0.5)*0.35;
 vec3 pc=diffuseColor.rgb;pc*=1.0+ps*uPt.z*2.0;
 pc=mix(pc,pc*vec3(1.2,1.08,0.7),smoothstep(0.04,0.26,ps)*uPt.w);
 pc=mix(pc,pc*vec3(0.7,0.96,1.14),smoothstep(-0.04,-0.26,ps)*uPt.w);
 diffuseColor.rgb=pc;}
`;
// cel-shade lives in the shared lighting chunk (js/27 PTG.x) — no per-material patch, no extra shader recipes
// brush strokes on map pieces only (paintScene, before warm-up); cel is shared (js/27)
function paintPatch(m,strokes){
  if(!strokes||!m||!m.isMeshStandardMaterial||m.userData.pt)return m;
  if(m.transparent||m.alphaTest||/water|glass|sky|glow|emit|ice|fire|paint_tree/i.test(m.name||''))return m;
  m.userData.pt=2;
  const prior=m.onBeforeCompile,def=THREE.Material.prototype.onBeforeCompile,pk=m.customProgramCacheKey,pkDef=THREE.Material.prototype.customProgramCacheKey;
  m.onBeforeCompile=function(sh,r){
    if(prior&&prior!==def)prior.call(this,sh,r);
    Object.assign(sh.uniforms,PAINT.U);
    let f=sh.fragmentShader;
    {sh.vertexShader=PT_VS+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>'+PT_VS_BODY);
      f=PT_FS+f.replace('#include <alphatest_fragment>',PT_FS_BODY+'#include <alphatest_fragment>');}
    sh.fragmentShader=f;};
  m.customProgramCacheKey=function(){return (pk&&pk!==pkDef?pk.call(this):(prior&&prior!==def?prior.toString().length:''))+'|pt2s';};
  m.needsUpdate=true;return m;}
function paintApply(m){return paintPatch(m,true);}
// Map Builder wind trees (kit ptree/*, tools/ptree-export.js): pieces whose material is 'paint_tree' → one InstancedMesh per
// tree shape with the shared wind material (any map, paint look or not). Called from buildFileMap before brkSetup/batchStatic.
function ptreeScene(sc){
  const K=paintKit(),G=new Map(),m4=new THREE.Matrix4();sc.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(sc.matrixWorld).invert();
  sc.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.material&&o.material.name==='paint_tree'){const vp=phOf(o),k=o.geometry.uuid+'|'+(vp||'');let L=G.get(k);if(!L)G.set(k,L=Object.assign([],{geo:o.geometry,vp}));L.push(o);}});   // vp = phase layer (js/28-maps-build): one instanced mesh per range
  let n=0;
  for(const L of G.values()){const geo=L.geo,im=new THREE.InstancedMesh(geo,K.mat,L.length);im.name='ptree_inst';im.customDepthMaterial=K.dmat;if(L.vp)im.userData.vp=L.vp;
    L.forEach((o,i)=>im.setMatrixAt(i,m4.multiplyMatrices(inv,o.matrixWorld)));im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();
    im.castShadow=L.some(o=>o.castShadow);im.receiveShadow=true;sc.add(im);for(const o of L)o.parent.remove(o);n+=L.length;}
  return n;}
// ---------- ฉากของแมพ (เรียกจาก buildFileMap ก่อน brkSetup/batchStatic) ----------
function paintScene(id,sc){
  if(!paintOn(id))return;const K=paintKit();let n=0;
  const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;};
  sc.traverse(o=>{if(!o.isMesh)return;const nm=o.name||'';
    const set=(L)=>{const bb=o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox);o.userData.ptY=bb.min.y;
      o.geometry=L[(hash(nm)+n++)%L.length];o.material=K.mat;o.customDepthMaterial=K.dmat;o.castShadow=true;o.receiveShadow=true;};
    if(/^forest_tree/i.test(nm))set(K.tree);
    else if(/^forest_far/i.test(nm))set(K.far);
    else if(/^forest_bush/i.test(nm))set(K.bush);
    else{const ms=Array.isArray(o.material)?o.material:[o.material];
      const gt=PAINT.maps[id].ground!==undefined?PAINT.maps[id].ground:PAINT.ground;if(gt&&/^ground/i.test(nm))for(const m of ms)if(m.color&&!m.userData.ptG){m.userData.ptG=1;m.color.multiply(new THREE.Color(gt[0],gt[1],gt[2]));}   // พื้นหญ้า: เขียวเหลืองสดแบบโดนแดด (สีใบหญ้าตามพื้น)
      ms.forEach(paintApply);}});
  PAINT.n=n;sc.add(paintShafts(sc));
}
// ลำแสงลอดใบไม้ (round 2, user 2026-11-25 "แก้ให้เนียนขึ้น"): only in gaps between trees inside a forest (>= 3 trees within 9 m,
// no trunk closer than 1.6 m, never under a ceiling / near castle floors), one sheet per beam that turns round the sun axis to face
// the camera (no edge-on lines / X shapes), soft sides, fades near the ground, near the camera (3-12 m) and far away (55-105 m),
// slow shimmer. One mesh, one draw.
function paintTreePts(sc){const P=[],m4=new THREE.Matrix4(),v=new THREE.Vector3();sc.updateMatrixWorld(true);
  sc.traverse(o=>{if(o.isInstancedMesh&&o.name==='ptree_inst'){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);v.setFromMatrixPosition(m4);P.push(v.x,v.z);}}
    else if(o.isMesh&&/^forest_tree/i.test(o.name||'')){o.getWorldPosition(v);P.push(v.x,v.z);}});
  return P;}
function paintShafts(sc){
  const T=paintTreePts(sc),nT=T.length/2,R=mulberry(5150),a=LDIR.clone().normalize();
  const near=(x,z,r)=>{let n=0,dmin=1e9;for(let i=0;i<T.length;i+=2){const d=Math.hypot(T[i]-x,T[i+1]-z);if(d<r)n++;if(d<dmin)dmin=d;}return [n,dmin];};
  const built=(gx,gy)=>{if(typeof fcsCeilAt==='function'&&fcsCeilAt(gx,gy,0)<Infinity)return true;
    for(const o of OBS)if(o.k!=='col'){const rr=(o.r||0)+Math.max(Math.abs(o.hx||0),Math.abs(o.hy||0))+60;if(Math.abs(o.x-gx)<rr&&Math.abs(o.y-gy)<rr)return true;}return false;};
  const P=[],C=[],I=[],N=Math.min(220,Math.round(nT/3));
  for(let k=0,tries=0;k<N&&tries<N*30;tries++){const ti=Math.floor(R()*nT)*2,an=R()*Math.PI*2,rd=2.5+R()*3.5,x=T[ti]+Math.cos(an)*rd,z=T[ti+1]+Math.sin(an)*rd;
    const [n,dmin]=near(x,z,9);if(n<3||dmin<1.6)continue;
    const gx=x/S3+MW/2,gy=z/S3+MH/2;if(gx<0||gy<0||gx>MW||gy>MH||built(gx,gy))continue;
    const y=GY(gx,gy),L=11+R()*7,w=1.4+R()*2.4,sd=R()*6.283,q=P.length/3;
    for(const [u,t] of [[-1,0],[1,0],[1,1],[-1,1]]){P.push(x,y,z);C.push(u,t,w,L,sd);}
    I.push(q,q+1,q+2,q,q+2,q+3);k++;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const ib=new THREE.InterleavedBuffer(new Float32Array(C),5);g.setAttribute('aC',new THREE.InterleavedBufferAttribute(ib,4,0));g.setAttribute('aS',new THREE.InterleavedBufferAttribute(ib,1,4));
  g.setIndex(I);
  const U={uT:{value:0},uA:{value:a},uC:{value:new THREE.Color('#fff3b8').multiplyScalar(PAINT.shaft)}};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,
    vertexShader:'attribute vec4 aC;attribute float aS;uniform vec3 uA;varying vec2 vU;varying float vF,vS;'+
      'void main(){float d=-1.5+aC.y*aC.w;vec3 mid=position+uA*(aC.w*0.45);vec3 V=cameraPosition-mid;float dv=length(V);vec3 sd=cross(uA,V/dv);float sl=length(sd);sd=sl>1e-3?sd/sl:vec3(1.,0.,0.);'+
      'vec3 w=position+uA*d+sd*(aC.x*0.5*aC.z);vU=aC.xy;vS=aS;vF=smoothstep(.12,.45,sl)*smoothstep(3.,12.,dv)*(1.-smoothstep(55.,105.,dv));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader:'uniform float uT;uniform vec3 uC;varying vec2 vU;varying float vF,vS;'+
      'void main(){float e=1.-vU.x*vU.x;e=e*e*e;float t=vU.y;float a=e*smoothstep(0.,.12,t)*pow(1.-t,1.2)*vF*(.72+.28*sin(uT*.45+vS)*sin(uT*.31+vS*1.7));'+
      'gl_FragColor=vec4(uC*a*1.7,1.);}'}));
  m.material.name='paint_glow_shaft';m.material.userData.noBake=true;m.userData.noBatch=1;
  m.onBeforeRender=()=>{U.uT.value=performance.now()/1000;};
  m.renderOrder=5;m.frustumCulled=false;m.name='paint_shafts';m.visible=P.length>0;return m;}
// ---------- ฟิลเตอร์ภาพวาด (Kuwahara 4 ทิศ, 64 จุด) — เลือกค่าเฉลี่ยของมุมที่สีเรียบที่สุด = ปื้นสีเรียบ ขอบคม ----------
// PAINT.kuwQ: 'full' = 4×13 taps (QUAL high) • 'fast' = 4×4 bilinear taps, each tap averages a 2×2 texel block (auto)
// • off on low and on auto once it steps down (QUAL.lvl>=1). One program per session (mode is fixed at entry).
function kuwQ(){return gq('paint')>=2?'full':'fast';}
const KUW_LOOP={full:'float W=0.0;for(int j=0;j<=3;j++)for(int i=0;i<=3;i++){float d2=float(i*i+j*j);if(d2>10.5)continue;float w=exp(-d2/9.0);W+=w;vec2 o=vec2(float(i),float(j))*uPx*uR;',
  fast:'float W=0.0;for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){vec2 t=vec2(float(i),float(j))*2.0+0.5;float d2=dot(t,t);float w=exp(-d2/9.0);W+=w;vec2 o=t*uPx*uR;'};
function kuwMat(q){return new THREE.ShaderMaterial({uniforms:PAINT.KU,depthTest:false,depthWrite:false,name:'paint_kuwahara_'+q,
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
      fragmentShader:'uniform sampler2D tDiffuse;uniform vec2 uPx;uniform float uR;uniform float uK;varying vec2 vUv;const vec3 LW=vec3(0.2126,0.7152,0.0722);'+
        'vec3 tm(vec2 o){vec3 c=max(texture2D(tDiffuse,vUv+o).rgb,0.0);return c/(1.0+dot(c,LW));}'+
        'void main(){vec3 src=texture2D(tDiffuse,vUv).rgb;'+
        'vec3 m0=vec3(0.0),m1=vec3(0.0),m2=vec3(0.0),m3=vec3(0.0),s0=vec3(0.0),s1=vec3(0.0),s2=vec3(0.0),s3=vec3(0.0),c;'+
        KUW_LOOP[q]+
          'c=tm(vec2(-o.x,-o.y));m0+=c*w;s0+=c*c*w;c=tm(vec2(o.x,-o.y));m1+=c*w;s1+=c*c*w;c=tm(vec2(-o.x,o.y));m2+=c*w;s2+=c*c*w;c=tm(o);m3+=c*w;s3+=c*c*w;}'+
        'm0/=W;m1/=W;m2/=W;m3/=W;'+
        'float v0=dot(abs(s0/W-m0*m0),vec3(1.0))+1e-6,v1=dot(abs(s1/W-m1*m1),vec3(1.0))+1e-6,v2=dot(abs(s2/W-m2*m2),vec3(1.0))+1e-6,v3=dot(abs(s3/W-m3*m3),vec3(1.0))+1e-6;'+
        'float vm=min(min(v0,v1),min(v2,v3)),a0=pow(vm/v0,5.0),a1=pow(vm/v1,5.0),a2=pow(vm/v2,5.0),a3=pow(vm/v3,5.0);'+   // ผสมนุ่มระหว่าง 4 มุม (ไม่เป็นบล็อกเหลี่ยม)
        'vec3 b=(m0*a0+m1*a1+m2*a2+m3*a3)/(a0+a1+a2+a3);'+
        'b=b/max(1.0-dot(b,LW),0.02);if(!(b.r+b.g+b.b>=0.0))b=src;'+
        'gl_FragColor=vec4(mix(src,b,uK),1.0);}'});}
// PAINT.fxAfter (user 2026-11-24 "skill particles fewer/gone with Painterly"): FXPass (js/27) filters the scene with paintKuw before
// drawing particles, so sparks/small dots stay sharp • false = old order (filter over everything, here in PaintPass)
PAINT.fxAfter=true;
function paintRT(w,h){const t=PAINT.rt||(PAINT.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false}));if(t.width!==w||t.height!==h)t.setSize(w,h);return t;}
function paintKuw(r,tex,target,w,h){const P=PAINT.pass;P.q.material=P.mat();const U=PAINT.KU;U.tDiffuse.value=tex;U.uPx.value.set(1/w,1/h);U.uR.value=PAINT.kuwR*Math.max(1,h/720);U.uK.value=typeof screen==='string'&&screen!=='game'?0:PAINT.kuw;
  r.setRenderTarget(target);P.q.render(r);}
class PaintPass extends Pass{
  constructor(){super();this.needsSwap=true;this.M={};this.q=new FullScreenQuad(this.mat());}
  mat(){const q=PAINT.kuwQ||kuwQ();return this.M[q]||(this.M[q]=kuwMat(q));}
  render(r,write,read){PAINT.T.value=performance.now()*0.001;ptWindTick();paintGrass();
    this.needsSwap=!PAINT.fxAfter;if(PAINT.fxAfter)return;   // filter already done inside FXPass
    paintKuw(r,read.texture,this.renderToScreen?null:write,read.width,read.height);}
}
PAINT.pass=new PaintPass();PAINT.pass.enabled=false;
// entry preload: draw the filter once into a tiny target so its program is linked before the first paint map
preloadReg('paint',()=>{const K=paintKit(),im=new THREE.InstancedMesh(K.tree[0],K.mat,1);im.setMatrixAt(0,new THREE.Matrix4());im.customDepthMaterial=K.dmat;im.castShadow=im.receiveShadow=true;im.frustumCulled=false;return im;},()=>{const rt=new THREE.WebGLRenderTarget(8,8),pr=gl.getRenderTarget();gl.setRenderTarget(rt);try{PAINT.pass.q.render(gl);}finally{gl.setRenderTarget(pr);rt.dispose();}return [];});
composer.insertPass(PAINT.pass,composer.passes.indexOf(bloom));
// พรีเซ็ต Look ของลุคภาพวาด: ฟ้ากลางวัน • เงาอมเขียวฟ้า ไฮไลต์อมเหลือง (lo/hi) • ลำแสง + หมอก + ละอองลอย
lookPreset('paint','dusk',{sky:'noon',warm:true,env:0.75,tr:0.86,tg:1.06,tb:1.02,hemi:0.82,amb:0.14,exp:1.0,con:1.12,split:0.14,tone:0,rays:1.1,haze:0.75,hazeK:1.5,hazeH:0.08,
  dust:0.6,dustS:0.8,dustK:1.5,mist:0.5,mistA:0.07,mistS:1.1,mistH:2.4,mistL:0.6,mistK:1.4,flow:1,lo:[0.74,1.03,1.2],hi:[1.10,1.08,0.80]});
// ---------- ปรับค่า (tune.html / F8) ----------
(function(){const G=['paint','🎨 Paint (ลุคภาพวาด)'],S='ลุคภาพวาด',Rg=(k,l,g,s,o)=>tuneNum(G,S,'paint.'+k,l,g,v=>{s(v);paintLights(PAINT.cur||builtMap);},o);
  {const W=(k,l,o)=>tuneNum(G,'ต้นไม้ไหวตามลม','paint.tree.'+k,l,()=>PTW[k],v=>{PTW[k]=v;},o);
    W('amp','ต้นไม้ • เอนตามลม (เมตรที่ยอด 14 ม. ต่อแรงลม 1)',{min:0,max:4,step:0.05});W('flut','ใบไม้ • สั่นระริก',{min:0,max:0.4,step:0.01});
    W('gust','ต้นไม้ • แรงผลักจากสกิล (ลมกระโชก)',{min:0,max:5,step:0.05});W('tr','ใบไม้ • แสงทะลุใบเมื่อย้อนแดด',{min:0,max:2,step:0.05});}
  Rg('kuw','ฟิลเตอร์ภาพวาด • ความแรง (0 = ปิด)',()=>PAINT.kuw,v=>{PAINT.kuw=v;},{min:0,max:1,step:0.05});
  Rg('kuwR','ฟิลเตอร์ภาพวาด • ขนาดปื้นสี',()=>PAINT.kuwR,v=>{PAINT.kuwR=v;},{min:0.5,max:3,step:0.05});
  Rg('stroke','ลายพู่กันบนผิว • ความเข้ม',()=>PAINT.U.uPt.value.z,v=>{PAINT.U.uPt.value.z=v;},{min:0,max:1.5,step:0.05});
  Rg('strokeHue','ลายพู่กันบนผิว • สีอุ่น/เย็น',()=>PAINT.U.uPt.value.w,v=>{PAINT.U.uPt.value.w=v;},{min:0,max:1.5,step:0.05});
  Rg('cel','แสงเงา cel-shade • ความแรง (0 = ไล่เฉดเรียบแบบเดิม)',()=>PAINT.cel,v=>{PAINT.cel=v;},{min:0,max:1,step:0.05});
  Rg('blob','ไฟก้อนหลอมรวม (1 = เปิด)',()=>PAINT.blob,v=>{PAINT.blob=v;},{min:0,max:1,step:1});
  Rg('blobThr','ไฟก้อน • ระดับตัดขอบ (มาก = ก้อนเล็กลง)',()=>PAINT.blobThr,v=>{PAINT.blobThr=v;},{min:0.1,max:1.5,step:0.01});
  Rg('blobSize','ไฟก้อน • ขนาดเม็ด ×',()=>PAINT.blobSize,v=>{PAINT.blobSize=v;},{min:0.6,max:3,step:0.05});
  Rg('fxcel','ไฟ/จุดแสงแบบ cel-shade (1 = เปิด)',()=>PAINT.fxcel,v=>{PAINT.fxcel=v;},{min:0,max:1,step:1});
  Rg('vivid','VFX สีสด (1 = เปิด)',()=>PAINT.vivid,v=>{PAINT.vivid=v;},{min:0,max:1,step:1});
  Rg('bloom','แสงฟุ้งบนแมพภาพวาด',()=>PAINT.bloom,v=>{PAINT.bloom=v;},{min:0,max:1.2,step:0.01});
  Rg('sat','ความสดของสี',()=>PAINT.sat,v=>{PAINT.sat=v;},{min:0.8,max:1.6,step:0.01});
  Rg('sun','ความแรงแดด',()=>PAINT.sun,v=>{PAINT.sun=v;},{min:0.5,max:5,step:0.05});})();
// ---------- Watercolor 🖌 (user 2026-12-01, team main art style = watercolor & ink, concepts/CONCEPTS.md) ----------
// Opt-in per map: PAINT.maps[id].wc = 1. Runs right after FXPass (linear colours, before bloom/grade):
//  sepia ink lines from depth edges • pale washes + soft wet-edge wobble • pigment pooling on colour edges
//  • cold-press paper grain • far things and the sky fade into paper • ragged white paper vignette
const WCU={tDiffuse:{value:null},tD:{value:null},uPx:{value:new THREE.Vector2(1,1)},uNear:{value:0.25},uFar:{value:700},uT:{value:0},
  uInk:{value:0.8},uWash:{value:0.05},uPool:{value:0.6},uGrain:{value:0.06},uFar2:{value:new THREE.Vector2(80,320)},uVig:{value:0.65},uHasD:{value:0},
  uPaper:{value:new THREE.Color('#f3eee2')},uInkC:{value:new THREE.Color('#4a3f34')}};
PAINT.WC=WCU;
const WC_FS='uniform sampler2D tDiffuse;uniform sampler2D tD;uniform vec2 uPx;uniform float uNear,uFar,uT,uInk,uWash,uPool,uGrain,uVig,uHasD;uniform vec2 uFar2;uniform vec3 uPaper,uInkC;varying vec2 vUv;'+
  'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
  'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}'+
  'float fb(vec2 p){return vn(p)*0.5+vn(p*2.03+3.1)*0.25+vn(p*4.01+7.7)*0.125+vn(p*8.07+1.3)*0.0625;}'+
  'float f2(vec2 p){return vn(p)*0.62+vn(p*2.03+3.1)*0.38;}'+   // perf: 2 octaves for low-frequency washes
  'float lz(vec2 uv){float d=texture2D(tD,uv).x;return (uNear*uFar)/(uFar-d*(uFar-uNear));}'+
  'float lu(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}'+
  'void main(){vec2 res=1.0/uPx;vec2 sp=vUv*res;'+
    'vec2 w=(vec2(f2(sp*0.012),f2(sp*0.012+19.3))-0.5)*uPx*3.0;vec2 uv=vUv+w;'+          // wet-edge wobble (~1.5 px)
    'vec3 c=texture2D(tDiffuse,uv).rgb;'+
    'float L=lu(c);float g=0.0;for(int i=0;i<4;i++){vec2 o=vec2(i==0?1.5:i==1?-1.5:0.0,i==2?1.5:i==3?-1.5:0.0)*uPx;g+=abs(lu(texture2D(tDiffuse,uv+o).rgb)-L);}'+
    'c=mix(c,vec3(L),0.18);c=mix(c,uPaper,uWash*(0.6+0.4*L));'+                         // pale, slightly desaturated washes
    'c*=1.0-uPool*smoothstep(0.03,0.22,g)*0.35;'+
    'float bl=f2(sp*0.004+vec2(3.7,1.1));c*=mix(vec3(0.9,0.94,1.04),vec3(1.05,1.0,0.9),bl)*(0.94+0.12*f2(sp*0.02));'+   // pigment blotches: warm/cool, uneven density
                                          // pigment pooling at wash edges
    'float z=0.0,far=0.0,ink=0.0;'+
    'if(uHasD>0.5){float d0=texture2D(tD,vUv).x;z=lz(vUv);'+
      'vec2 o1=uPx*1.6;float zl=lz(vUv-vec2(o1.x,0.0)),zr=lz(vUv+vec2(o1.x,0.0)),zu=lz(vUv-vec2(0.0,o1.y)),zd=lz(vUv+vec2(0.0,o1.y));'+
      'float e=abs(zl+zr+zu+zd-4.0*z)/max(z,0.5);'+                                       // depth discontinuity = silhouette / crease
      'float brk=smoothstep(0.25,0.6,f2(sp*0.05+11.0));'+                                 // broken, hand-drawn line
      'ink=smoothstep(0.035,0.12,e)*brk*(1.0-smoothstep(60.0,140.0,z));'+
      'far=d0>0.99999?0.35:smoothstep(uFar2.x,uFar2.y,z)*0.6;}'+
    'c=mix(c,uInkC,ink*uInk);'+
    'c=mix(c,uPaper,far);'+                                                               // distance + sky melt into paper
    'float pg=fb(sp*0.45)*0.7+h1(floor(sp))*0.3;c*=1.0-uGrain*(pg-0.5)*2.0;'+       // cold-press grain
    'c+=uGrain*0.6*smoothstep(0.78,0.95,f2(sp*0.18+5.0));'+                               // paper showing through
    'vec2 q=(vUv-0.5)*vec2(1.0,0.86);float r=length(q)+(vn(sp*0.008)-0.5)*0.12;'+
    'c=mix(c,uPaper,uVig*smoothstep(0.44,0.72,r));'+                                       // ragged paper vignette
    'gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);}';
class WatercolorPass extends Pass{
  // draws into its own target (no depth attachment) then copies back into `read`: the scene depth texture we sample is attached
  // to one of the composer targets, so drawing straight into it would be a feedback loop (black frame)
  constructor(){super();this.needsSwap=false;const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
    this.q=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:WCU,depthTest:false,depthWrite:false,name:'paint_watercolor',vertexShader:vs,fragmentShader:WC_FS}));
    this.cu={t:{value:null}};this.cp=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:this.cu,depthTest:false,depthWrite:false,vertexShader:vs,
      fragmentShader:'uniform sampler2D t;varying vec2 vUv;void main(){gl_FragColor=texture2D(t,vUv);}'}));this.rt=null;}
  render(r,write,read){const w=read.width,h=read.height;if(!this.rt)this.rt=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false,type:read.texture.type});else if(this.rt.width!==w||this.rt.height!==h)this.rt.setSize(w,h);
    WCU.tDiffuse.value=read.texture;const D=SOFTU.uDepth.value,ok=!!(D&&SOFTU.uSoftOn.value);WCU.tD.value=ok?D:null;WCU.uHasD.value=ok?1:0;
    WCU.uNear.value=cam.near;WCU.uFar.value=cam.far;WCU.uPx.value.set(1/w,1/h);WCU.uT.value=performance.now()*0.001;
    r.setRenderTarget(this.rt);this.q.render(r);this.cu.t.value=this.rt.texture;r.setRenderTarget(this.renderToScreen?null:read);this.cp.render(r);}
}
PAINT.wcPass=new WatercolorPass();PAINT.wcPass.enabled=false;
composer.insertPass(PAINT.wcPass,composer.passes.indexOf(bloom));   // right after FXPass: scene depth still intact (later full-screen passes overwrite it)
lookPreset('watercolor','dusk',{sky:'clear',warm:true,env:0.7,tr:1.0,tg:1.0,tb:1.04,hemi:0.85,amb:0.16,exp:0.88,con:1.02,split:0.12,tone:1,rays:0.35,haze:0.7,hazeK:1.3,hazeH:0.1,
  dust:0.25,dustS:0.7,dustK:0.8,mist:0.45,mistA:0.06,mistS:1.0,mistH:2.6,mistL:0.5,mistK:1.2,flow:0.8,lo:[0.86,0.94,1.12],hi:[1.08,1.03,0.9]});
lookPreset('wcclear','watercolor',{haze:0.16,hazeK:1.0,hazeH:0.05,mist:0,mistA:0,dust:0,rays:0,exp:0.95,con:1.06});   // watercolor without distance haze / ground mist (elf gate, user 2026-12-03)
(function(){const G=['paint','🎨 Paint (ลุคภาพวาด)'],S='สีน้ำ (แมพที่เปิด wc)',R=(k,l,o)=>tuneNum(G,S,'paint.wc.'+k,l,()=>WCU[k].value,v=>{WCU[k].value=v;},o);
  R('uInk','เส้นหมึก • ความเข้ม',{min:0,max:1,step:0.05});R('uWash','สีจาง (ผสมสีกระดาษ)',{min:0,max:0.5,step:0.01});R('uPool','สีกองที่ขอบ',{min:0,max:1.5,step:0.05});
  R('uGrain','เนื้อกระดาษ',{min:0,max:0.3,step:0.01});R('uVig','ขอบภาพจางเป็นกระดาษ',{min:0,max:1,step:0.05});})();
if(typeof builtMap==='string'&&builtMap)paintLights(builtMap);
window.WD&&Object.assign(window.WD,{PAINT,paintLights,paintKit,PTW,ptreeScene,PTW_SRC:{PTW_HEAD,PTW_BODY,PTW_FS}});
