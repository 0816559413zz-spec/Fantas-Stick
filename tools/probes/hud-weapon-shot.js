const T=WD.THREE,gl=WD.gl,out={},W=280,H=112;
const pick={frost:o=>o.sword,storm:o=>o.soV&&o.soV.root,nature:o=>o.nb&&o.nb.g,darkness:o=>o.darkWeapon,wind:o=>o.wpG,earth:o=>o.eRing&&o.eRing.g,water:o=>fileWand(o),light:o=>fileWand(o)};
// classes with no held weapon object: use the wand mesh baked into the character file model
const fileWand=o=>{let w=null;[o.wandLM,o.fileModel].forEach(r=>r&&r.traverse(m=>{if(!w&&m.isMesh&&/^wand/.test(m.name))w=m;}));return w;};
// box of visible meshes only (hidden/zero-size helpers made some pictures tiny)
const visBox=r=>{const b=new T.Box3();r.updateMatrixWorld(true);r.traverseVisible(m=>{if(m.isMesh){m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));}});return b;};
const only=(window.__wp&&window.__wp.only)||null,rot=(window.__wp&&window.__wp.rot)||{};
for(const P of WD.PATHS){if(only&&!only.includes(P.id))continue;const i=WD.PATHS.indexOf(P);
 await HL.solo({mode:'train',kit:i+'.'+(P.def||[]).map(d=>WD.SPELL_LIST.findIndex(s=>s.id===d)).join('.')});
 const me=HL.me();me.inp.fire=true;await HL.sleep(P.id==='darkness'?2500:500);   // the scythe model loads late
 const o=WD.PM3.get(me.id),src=P.id==='light'&&window.__wp&&window.__wp.crystal?WD.scene.getObjectByName('Radiance own crystal'):(pick[P.id]||(o=>o.wandG))(o);me.inp.fire=false;
 if(!src){out[P.id]='none';continue;}
 if(P.id==='darkness'){[o.darkBuffBlade,o.darkVeilBlade,o.darkBATrail].forEach(x=>{if(x&&x.isObject3D)x.visible=false;});}   // pure scythe: no charged-blade / veil VFX
 const c=src.clone(true);c.position.set(0,0,0);c.rotation.set(0,0,0);c.visible=true;c.updateMatrixWorld(true);
 const hide=[];c.traverse(m=>{if(m===c)return;const mt=m.material;if(m.isLine||m.isPoints||m.isSprite||(P.id==='darkness'&&mt&&mt.transparent)||(mt&&(mt.blending===T.AdditiveBlending||(mt.transparent&&mt.opacity<.35))))hide.push(m);});
 hide.forEach(m=>m.visible=false);
 const sc=new T.Scene();sc.add(c);
 let b=visBox(c);const sz=b.getSize(new T.Vector3());
 const ax=[['x',sz.x],['y',sz.y],['z',sz.z]].sort((a,b)=>b[1]-a[1]).map(a=>a[0]);
 const V={x:new T.Vector3(1,0,0),y:new T.Vector3(0,1,0),z:new T.Vector3(0,0,1)};
 const ex=V[ax[0]],ey=V[ax[1]],ez=new T.Vector3().crossVectors(ex,ey);
 const M=new T.Matrix4().makeBasis(ex,ey,ez).invert();const piv=new T.Group();sc.remove(c);piv.add(c);sc.add(piv);piv.quaternion.setFromRotationMatrix(M);
 const r=rot[P.id];if(r)piv.rotation.set(piv.rotation.x+(r[0]||0),piv.rotation.y+(r[1]||0),piv.rotation.z+(r[2]||0));
 piv.updateMatrixWorld(true);b=visBox(piv);const s2=b.getSize(new T.Vector3()),cc=b.getCenter(new T.Vector3());
 const hw=Math.max(s2.x/2,s2.y/2*W/H)*1.08,hh=hw*H/W,cam=new T.OrthographicCamera(-hw,hw,hh,-hh,-50,50);cam.position.set(cc.x,cc.y,cc.z+10);cam.lookAt(cc);
 sc.add(new T.HemisphereLight(0xffffff,0x303030,.9));const dl=new T.DirectionalLight(0xffffff,1.6);dl.position.set(cc.x-3,cc.y+5,cc.z+6);sc.add(dl);
 const rl=new T.DirectionalLight(0xffffff,.5);rl.position.set(cc.x+5,cc.y-1,cc.z-2);sc.add(rl);
 sc.overrideMaterial=new T.MeshStandardMaterial({color:0xc8c8c8,roughness:.55,metalness:0,flatShading:true});
 const rt=new T.WebGLRenderTarget(W,H,{samples:4});rt.texture.colorSpace=T.SRGBColorSpace;
 const was=gl.getRenderTarget(),cc0=gl.getClearColor(new T.Color()),ca0=gl.getClearAlpha();
 gl.setRenderTarget(rt);gl.setClearColor(0,0);gl.clear();gl.render(sc,cam);
 const buf=new Uint8Array(W*H*4);gl.readRenderTargetPixels(rt,0,0,W,H,buf);gl.setRenderTarget(was);gl.setClearColor(cc0,ca0);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),im=x.createImageData(W,H);
 for(let y=0;y<H;y++)im.data.set(buf.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);x.putImageData(im,0,0);
 {const r=await fetch('/api/shot?name=wp_'+(src.name==='Radiance own crystal'?'crystal':P.id),{method:'POST',body:cv.toDataURL('image/png')});out[P.id]=r.status;}rt.dispose();}
return out;
