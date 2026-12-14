// =====================================================================
//  Nature bow (user 2026-12-07): the user's bow design (designs/nature-bow/ref-bow.png) traced into an outline and extruded,
//  green neon look (deep green body, bright pale-green edge lines, soft additive green hull) + small green orbs sparking round it.
//  Always held while the player is Nature (left hand, the wand is hidden). Units: metres, bow plane = local XY, string at x<0 (toward
//  the archer), body bulges to +x, top nock = +y. Outline + string ends come from tools-free trace (designs/nature-bow/trace.json).
// =====================================================================
const NB_POLY=[-0.0917,0.8332,-0.0553,0.7375,-0.0107,0.6439,-0.0062,0.6432,-0.0007,0.6492,0.0031,0.644,0.0057,0.6242,0.0174,0.5973,0.1058,0.4547,0.1179,0.43,0.1167,0.4153,0.1268,0.4069,0.1253,0.3901,0.1088,0.3721,0.0976,0.3146,0.0753,0.2667,0.0789,0.2536,0.0761,0.2279,0.0789,0.2023,0.0727,0.1919,0.0885,0.1758,0.0854,0.1637,0.0879,0.1359,0.1207,0.0829,0.121,0.0772,0.1326,0.064,0.1274,0.0602,0.1142,0.0703,0.0811,0.0777,0.0683,0.0683,0.0652,0.0562,0.0601,0.0525,0.0497,0.0587,0.0336,0.0509,0.0247,0.0227,0.0237,-0.0273,0.0305,-0.0421,0.0316,-0.0571,0.0496,-0.0656,0.0596,-0.0603,0.0702,-0.0802,0.0787,-0.0838,0.1113,-0.0798,0.1254,-0.0694,0.1292,-0.0746,0.0889,-0.1356,0.0821,-0.1642,0.0844,-0.1862,0.0715,-0.1956,0.0705,-0.2022,0.0743,-0.2074,0.0716,-0.2389,0.0752,-0.26,0.071,-0.265,0.0715,-0.2765,0.079,-0.2868,0.0934,-0.3255,0.1042,-0.3808,0.1202,-0.4027,0.1187,-0.4195,0.11,-0.4239,0.1098,-0.4398,0.1013,-0.4579,0.0031,-0.6124,-0.0089,-0.6527,-0.0141,-0.6565,-0.0223,-0.6507,-0.0773,-0.7618,-0.1035,-0.8421,-0.1086,-0.8458,-0.1124,-0.8407,-0.1058,-0.7767,-0.0896,-0.7314,-0.0871,-0.7078,-0.0934,-0.7045,-0.1069,-0.7104,-0.1128,-0.7049,-0.1031,-0.6939,-0.1001,-0.6818,-0.117,-0.6803,-0.1264,-0.6675,-0.1293,-0.6499,-0.1272,-0.6286,-0.1145,-0.6135,-0.1036,-0.6311,-0.0855,-0.6317,-0.0809,-0.6244,-0.0726,-0.6223,-0.05,-0.6019,0.0162,-0.5062,0.0267,-0.4611,0.0486,-0.4451,0.0524,-0.391,0.0448,-0.3453,0.0283,-0.312,0.0244,-0.2931,-0.0061,-0.2621,-0.023,-0.2606,-0.043,-0.2792,-0.0483,-0.2692,-0.0433,-0.2518,-0.0291,-0.2414,0.0067,-0.2311,0.0164,-0.22,0.0345,-0.1259,0.0223,-0.0875,0.006,-0.0679,-0.0108,-0.0584,-0.0164,-0.0507,-0.0058,-0.041,0.0,-0.0111,-0.0015,0.0233,-0.0045,0.0329,-0.0161,0.0461,0.0215,0.0756,0.0325,0.1093,0.0359,0.1315,0.0295,0.1485,0.0241,0.2018,0.0182,0.2152,-0.0195,0.2291,-0.0412,0.2507,-0.0439,0.2626,-0.0365,0.2739,-0.0271,0.2611,-0.0016,0.256,0.007,0.2603,0.0281,0.2855,0.0318,0.302,0.0491,0.3324,0.0567,0.3597,0.058,0.4336,0.0344,0.4578,0.0223,0.5042,-0.0494,0.6077,-0.0705,0.6258,-0.0766,0.6234,-0.0803,0.6285,-0.087,0.6296,-0.1061,0.6097,-0.1164,0.6239,-0.1184,0.6402,-0.1129,0.6678,-0.1049,0.6757,-0.0938,0.6739,-0.0864,0.6773,-0.1007,0.7024,-0.0956,0.7061,-0.0772,0.6998,-0.0752,0.7052,-0.0765,0.726,-0.0925,0.7695,-0.0968,0.8295],NB_NOCK=[[-0.0765,0.625],[-0.0765,-0.625]];
const NB_HOLD={pos:[.45,.75,-.12],rot:[0,0,.12],s:1.8,dx:1.35};   // dx = extra depth limb-to-string (user 2026-12-07: deeper, not taller)   // o.g local offset from the wand hand (x = outward), tilt, size offset / turn / size (tuned from the review pictures)
let _nbGeo=null,_nbEdge=null;
function nbGeo(){if(_nbGeo)return _nbGeo;const s=new THREE.Shape(),P=NB_POLY;s.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2)s.lineTo(P[i],P[i+1]);s.closePath();
  _nbGeo=new THREE.ExtrudeGeometry(s,{depth:.028,bevelEnabled:true,bevelThickness:.01,bevelSize:.007,bevelSegments:1,curveSegments:1});_nbGeo.translate(0,0,-.014);
  _nbGeo.userData.keep=true;_nbEdge=new THREE.EdgesGeometry(_nbGeo,35);_nbEdge.userData.keep=true;return _nbGeo;}
function nbPush(m,d){m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*'+d.toFixed(3)+';');};m.customProgramCacheKey=()=>'nbPush'+d;return m;}
function nbMake(){
  const F=natFx(),g=new THREE.Group();g.name='Nature bow';
  // neon: deep green body + bright rim (back-face hull pushed out along the normals, so the rim is even all round) + faint wide halo
  const body=new THREE.Mesh(nbGeo(),new THREE.MeshBasicMaterial({color:hdr('#18a848',1.1),toneMapped:false}));
  const rim=new THREE.Mesh(_nbGeo,nbPush(new THREE.MeshBasicMaterial({color:hdr('#9dffb6',2.8),side:THREE.BackSide,toneMapped:false}),.011));
  const hull=new THREE.Mesh(_nbGeo,nbPush(new THREE.MeshBasicMaterial({color:hdr('#35ff78',1),transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.BackSide,toneMapped:false}),.05));
  const edge=new THREE.LineSegments(_nbEdge,new THREE.LineBasicMaterial({color:hdr('#d2ffd9',1.8),toneMapped:false,transparent:true,opacity:.6}));
  body.castShadow=false;
  const sg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(NB_NOCK[0][0],NB_NOCK[0][1],0),new THREE.Vector3(NB_NOCK[0][0],0,0),new THREE.Vector3(NB_NOCK[1][0],NB_NOCK[1][1],0)]);   // 3 points: the middle one is pulled on a draw (js/68-nature-kit-view)
  const str=new THREE.Line(sg,new THREE.LineBasicMaterial({color:hdr('#e8ffec',1.7),toneMapped:false,transparent:true,opacity:.9}));
  g.add(hull,rim,body,edge,str);
  const orbs=[];for(let i=0;i<40;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:F.GLOWG,color:hdr('#a6ffbe',2.2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));g.add(m);orbs.push({m,t:Math.random(),T:1});}
  for(const c of g.children)c.frustumCulled=false;
  return {g,orbs,mats:[body.material,edge.material,hull.material,str.material],t:0,str,body,rim,hull,edge,orbN:18};}
// one orb: pops out beside a random point of the outline, drifts up and outward with a small swirl, twinkles, fades
function nbOrbReset(O){const P=NB_POLY,i=(Math.random()*P.length/2|0)*2;O.x=P[i]+(Math.random()-.5)*.08;O.y=P[i+1];O.z=(Math.random()-.5)*.12;
  O.vx=(P[i]>0?1:-1)*(.03+.05*Math.random());O.vy=.08+.12*Math.random();O.T=.7+.7*Math.random();O.t=0;O.s=.07+.06*Math.random();O.ph=Math.random()*9;}
function natBowView(o,p,dt,now){
  const on=!!(p&&p.al&&!p.dn&&o.g.visible&&o.tip&&getKit(p.id).path===NATUREP);
  if(!on){if(o.nkv&&o.nkv.arrow)o.nkv.arrow.visible=false;if(o.nb){o.nb.g.visible=false;if(o.nb.hide)for(const h of o.nb.hide)h.visible=true;o.nb.hide=null;}return;}
  if(!o.nb){o.nb=nbMake();for(const O of o.nb.orbs){nbOrbReset(O);O.t=Math.random()*O.T;}}
  const B=o.nb,arm=o.tip.parent;if(B.g.parent!==o.g)o.g.add(B.g);
  // idle: upright in the wand hand, pushed out past the robe, face turned to the camera behind (a real bow plane is edge-on from there)
  if(!B.hide){B.hide=arm.children.filter(c=>(c.isGroup||c===o.tip)&&c.visible);const hf=o.fileModel&&o.fileModel.getObjectByName('hand_R');if(hf)B.hide.push(...hf.children.filter(c=>/^wand_/.test(c.name)&&c.visible));}   // file models (Student B): their own wand toofor(const h of B.hide)h.visible=false;   // bow replaces the wand
  arm.updateWorldMatrix(true,false);_nbS.set(0,-.62,0);arm.localToWorld(_nbS);o.g.worldToLocal(_nbS);
  const sd=Math.sign(_nbS.x)||1,H=NB_HOLD;B.g.visible=true;
  B.g.position.set(_nbS.x+sd*H.pos[0],_nbS.y+H.pos[1],_nbS.z+H.pos[2]);B.g.rotation.set(H.rot[0],H.rot[1],H.rot[2]*sd);B.g.scale.set(H.s*(H.dx||1),H.s,H.s);
  B.t+=dt;B.mats[1].opacity=.82+.13*Math.sin(B.t*5.3);B.mats[2].opacity=.28+.08*Math.sin(B.t*3.1);B.orbN=18;B.orbSp=1;
  nkBowPose(o,p,B,dt,now);   // draw / shoot / skill forms (js/68-nature-kit-view)
  if(o.nkLv&&o.nkLv.w>.002){const k=1-Math.min(1,o.nkLv.w*1.6);B.g.scale.multiplyScalar(k);B.g.visible=k>.03;if(o.nkv&&o.nkv.arrow)o.nkv.arrow.visible=false;}   // Leafveil: the bow is put away
  B.orbs.forEach((O,i)=>{if(i>=B.orbN){O.m.visible=false;return;}O.m.visible=true;O.t+=dt*B.orbSp;if(O.t>=O.T)nbOrbReset(O);const k=O.t/O.T,sw=Math.sin(O.ph+O.t*6)*.02;
    O.m.position.set(O.x+O.vx*O.t+sw,O.y+O.vy*O.t,O.z+Math.cos(O.ph+O.t*5)*.02);
    O.m.scale.setScalar(O.s*(1-.4*k));O.m.material.opacity=Math.sin(k*Math.PI)*(.55+.45*Math.max(0,Math.sin(O.ph*3+O.t*22)));});}
const _nbS=new THREE.Vector3();
if(window.WD)WD.NB_HOLD=NB_HOLD;   // tools: tune the carry from headless shots
