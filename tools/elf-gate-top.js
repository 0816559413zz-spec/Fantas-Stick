// Clean top-down picture of a map (no lines, labels or grid) for the team to draw on.
//   node tools/headless.js --game --url "index.html?nosw&playmap=test-elfgate&clip=9&cx=70&cz=86&span=118&tag=main" --js tools/elf-gate-top.js --w 1200 --h 1300 --quiet --timeout 300
// url opts: clip = cut away everything above this height in m (canopies, roofs → see inside), cx/cz/span = frame centre + height in map metres, tag = file suffix
// out: shots/<map>_top_<tag>.jpg (bigger snaps than ~1920 px or PNG output hang the headless run) • north up
for (let i = 0; i < 100 && WD.screen !== 'game'; i++) await HL.sleep(100);
await HL.sleep(1500); HL.freeze();
for (let i = 0; i < 600 && WD.G.ph !== 'play'; i++) HL.step(1);
HL.step(30);
for (let i = 0; i < 400; i++) { HL.step(2); await HL.sleep(100); let v = 0; WD.scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position) v += o.geometry.attributes.position.count; }); if (v > 600000 && i > 20) break; }   // wait for the map .glb (proxies alone are small)
HL.step(60);
const map = WD.G.map, MW = WD.MAPS[map].W, MH = WD.MAPS[map].H;
if (WD.PAINT && WD.PAINT.maps[map]) WD.PAINT.relight(map);
const tx = x => x - MW / 40, tz = z => z - MH / 40;
const me = HL.me && HL.me(); if (me) { me.x = 2 * 20; me.y = 2 * 20; }   // player in the far corner (under the trees)
const hid = []; WD.scene.traverse(o => { if (o.isMesh && o.geometry) { o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); const r = o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z); if (r > 3000 && o.visible) { o.visible = false; hid.push(o); } } });
const Q = new URLSearchParams(location.search), qn = (k, d) => Q.has(k) ? +Q.get(k) : d, CX = qn('cx', MW / 40), CZ = qn('cz', MH / 40), SPAN = qn('span', MH / 20 * 1.04), CLIP = qn('clip', 0), TAG = Q.get('tag') || 'clean';
const fov = 60, dist = SPAN / 2 / Math.tan(fov / 2 * Math.PI / 180);
if (CLIP) WD.gl.clippingPlanes = [new WD.THREE.Plane(new WD.THREE.Vector3(0, -1, 0), CLIP)];   // cutaway: keep y <= CLIP
WD.camHook = cam => { cam.fov = fov; cam.far = dist + 200; cam.near = Math.max(1, dist - 60); cam.near = 1; cam.up.set(0, 0, -1); cam.updateProjectionMatrix(); cam.position.set(tx(CX), dist, tz(CZ)); cam.lookAt(tx(CX), 0, tz(CZ)); };
const fg = WD.scene.fog; if (fg) { fg.far = 1e6; fg.near = 1e6; }
const wcp = WD.PAINT && WD.PAINT.wcPass; if (wcp) wcp.enabled = false;   // no paper fade from the camera height
const SW = Math.min(1920, innerWidth);
let src; if (!CLIP) { HL.step(8); src = HL.snap(SW); } else {
  // cutaway pass with a magenta background, then a normal pass: clipped-away ground (tall hills outside play) is filled from the normal pass
  const bg0 = WD.scene.background; WD.scene.background = new WD.THREE.Color(1, 0, 1); HL.step(8); const cut = HL.snap(SW); WD.scene.background = bg0;
  WD.gl.clippingPlanes = []; HL.step(8); const full = HL.snap(SW);
  const c2 = document.createElement('canvas'); c2.width = cut.width; c2.height = cut.height; const x2 = c2.getContext('2d'); x2.drawImage(cut, 0, 0); const A = x2.getImageData(0, 0, c2.width, c2.height);
  const c3 = document.createElement('canvas'); c3.width = full.width; c3.height = full.height; const x3 = c3.getContext('2d'); x3.drawImage(full, 0, 0); const B = x3.getImageData(0, 0, c3.width, c3.height).data, D = A.data;
  for (let i = 0; i < D.length; i += 4) if (D[i] > 170 && D[i + 2] > 170 && D[i + 1] < Math.min(D[i], D[i + 2]) - 60) { D[i] = B[i]; D[i + 1] = B[i + 1]; D[i + 2] = B[i + 2]; }
  x2.putImageData(A, 0, 0); src = c2; }
const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; const g = cv.getContext('2d'); g.filter = 'contrast(1.4) saturate(1.4) brightness(0.95)'; g.drawImage(src, 0, 0);
for (const o of hid) o.visible = true; WD.gl.clippingPlanes = [];
return { map, w: cv.width, h: cv.height, images: { [map.replace(/-/g, '') + '_top_' + TAG]: cv.toDataURL('image/jpeg', 0.95) } };
