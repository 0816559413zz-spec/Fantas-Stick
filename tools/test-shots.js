// Shots of the "test" blockout map in the real game (headless):
//   node tools/headless.js --game --url "index.html?nosw&playmap=test-1" --js tools/test-shots.js --w 1280 --h 720 --quiet --timeout 200
// out: shots/test_<name>.jpg + shots/test_top.jpg (top-down, north up)
for (let i = 0; i < 100 && WD.screen !== 'game'; i++) await HL.sleep(100);
await HL.sleep(1500); HL.freeze();
for (let i = 0; i < 600 && WD.G.ph !== 'play'; i++) HL.step(1);
HL.step(30);
for (let i = 0; i < 120; i++) { HL.step(2); await HL.sleep(100); let n = 0; WD.scene.traverse(o => { if (o.isMesh) n++; }); if (n > 80) break; }
HL.step(60);
const map = WD.G.map, MW = WD.MAPS[map].W, MH = WD.MAPS[map].H;
const tx = x => x - MW / 40, tz = z => z - MH / 40, gy = (x, z) => WD.terrT(x * 20, z * 20);
const me = HL.me && HL.me(); if (me) { me.x = 2 * 20; me.y = 2 * 20; }
const images = {}, cells = [];
// top-down
const hid = []; WD.scene.traverse(o => { if (o.isMesh && o.geometry) { o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); const r = o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z); if (r > 3000 && o.visible) { o.visible = false; hid.push(o); } } });
{ const fov = 60, dist = (MH / 20 * 1.04) / 2 / Math.tan(fov / 2 * Math.PI / 180);
  WD.camHook = cam => { WD.cam0 = cam; cam.fov = fov; cam.far = dist + 200; cam.near = 1; cam.up.set(0, 0, -1); cam.updateProjectionMatrix(); cam.position.set(tx(MW / 40), dist, tz(MH / 40)); cam.lookAt(tx(MW / 40), 0, tz(MH / 40)); };
  const fg = WD.scene.fog, f0 = fg && fg.far, n0 = fg && fg.near; if (fg) { fg.far = 1e6; fg.near = 1e6; }
  const wcp = WD.PAINT && WD.PAINT.wcPass, wc0 = wcp && wcp.enabled; if (wcp) wcp.enabled = false;   // map view: no paper fade from height
  HL.step(8); if (wcp) wcp.enabled = wc0; const src = HL.snap(1100), c0 = WD.cam0, T = WD.THREE, cc = new T.PerspectiveCamera(); cc.projectionMatrix.copy(c0.projectionMatrix); cc.matrixWorldInverse.copy(c0.matrixWorldInverse); cc.matrixWorld.copy(c0.matrixWorld);
  if (fg) { fg.far = f0; fg.near = n0; }
  const cv = document.createElement('canvas'), Wd = src.width, Hd = src.height; cv.width = Wd; cv.height = Hd; const g = cv.getContext('2d'); g.filter = /noov/.test(location.search) ? 'contrast(1.25) saturate(1.3)' : 'contrast(1.55) saturate(1.5) brightness(0.92)'; g.drawImage(src, 0, 0); g.filter = 'none';
  const P = (x, z) => { const v = new T.Vector3(tx(x), gy(x, z), tz(z)).project(cc); return [(v.x + 1) / 2 * Wd, (1 - v.y) / 2 * Hd]; };
  const line = (pts, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); pts.forEach((q, i) => { const p = P(q[0], q[1]); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke(); g.setLineDash([]);
    const a = P(...pts[pts.length - 2]), b = P(...pts[pts.length - 1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]); g.fillStyle = col; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - 16 * Math.cos(an - .45), b[1] - 16 * Math.sin(an - .45)); g.lineTo(b[0] - 16 * Math.cos(an + .45), b[1] - 16 * Math.sin(an + .45)); g.closePath(); g.fill(); };
  const badge = (x, z, t, col) => { const p = P(x, z); g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(p[0], p[1], 15, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.fillText(t, p[0], p[1] + 5); g.textAlign = 'left'; };
  const label = (x, z, t, col) => { const p = P(x, z); g.font = 'bold 15px Tahoma, sans-serif'; const w = g.measureText(t).width + 10; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(p[0] - 5, p[1] - 15, w, 21); g.fillStyle = col || '#222'; g.fillText(t, p[0], p[1] + 1); };
  if (/noov/.test(location.search)) {   // plan base: 10 m grid (labels every 20 m) + mode markers, for drawing on in sketch.html
    const Wm = MW / 20, Hm = MH / 20; g.lineWidth = 1;
    for (let x = 0; x <= Wm; x += 10) { const a = P(x, 0), b = P(x, Hm); g.strokeStyle = x % 50 === 0 ? 'rgba(20,30,40,.5)' : 'rgba(20,30,40,.18)'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); if (x % 20 === 0) { g.fillStyle = '#111'; g.font = 'bold 13px sans-serif'; g.fillText(x + '', a[0] + 3, a[1] + 14); } }
    for (let z = 0; z <= Hm; z += 10) { const a = P(0, z), b = P(Wm, z); g.strokeStyle = z % 50 === 0 ? 'rgba(20,30,40,.5)' : 'rgba(20,30,40,.18)'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); if (z % 20 === 0 && z) { g.fillStyle = '#111'; g.font = 'bold 13px sans-serif'; g.fillText(z + '', a[0] + 3, a[1] - 3); } }
    const S = WD.MAPS[map].fcs; const lab = (x, z, t, bg) => { const p = P(x, z); g.font = 'bold 15px Tahoma, sans-serif'; const w = g.measureText(t).width + 14; g.fillStyle = bg; g.beginPath(); g.arc(p[0], p[1], 8, 0, 7); g.fill(); g.fillRect(p[0] + 10, p[1] - 12, w, 24); g.fillStyle = '#fff'; g.fillText(t, p[0] + 17, p[1] + 5); };
    if (S) { for (const c of S.cores || []) { const p = P(c.x / 20, c.y / 20), q = P(c.x / 20 + 7, c.y / 20); g.fillStyle = 'rgba(255,205,40,.45)'; g.strokeStyle = '#9a7400'; g.lineWidth = 3; g.beginPath(); g.arc(p[0], p[1], Math.abs(q[0] - p[0]), 0, 7); g.fill(); g.stroke(); lab(c.x / 20, c.y / 20, 'จุดยึด', '#8a6d00'); }
      for (const t of ['A', 'B']) for (const k in (S.sp && S.sp[t]) || {}) { const v = S.sp[t][k]; lab(v.x / 20, v.y / 20, t === 'A' ? 'เกิดฝ่ายบุก' : 'เกิดฝ่ายรับ', t === 'A' ? '#b01020' : '#1040b0'); } }
    g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(8, Hd - 34, 330, 26); g.fillStyle = '#111'; g.font = 'bold 14px Tahoma, sans-serif'; g.fillText(map + ' • ตาราง 10 ม. (ตัวเลข = เมตร) • เหนือ = บน', 14, Hd - 16);
    images.test_top = cv.toDataURL('image/jpeg', 0.9); } else {
  { const p = P(60, 22), q = P(67, 22), r = Math.abs(q[0] - p[0]); g.fillStyle = 'rgba(255,205,40,.45)'; g.strokeStyle = '#9a7400'; g.lineWidth = 3; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.stroke(); }
  const G = '#09a64c'; for (const r of window.__ROUTES || [[[17, 118], [27, 104], [38, 86], [46, 81], [58, 72], [59, 52], [60, 33]], [[17, 118], [14, 90], [14, 79], [20, 66], [37, 57], [37, 46], [36, 30], [44, 19], [47, 19]], [[17, 118], [36.5, 88], [36.5, 77], [38, 67], [46, 66.5], [80, 66], [93, 58], [93, 38], [87.5, 34.5], [87.5, 24], [74.5, 18]]]) line(r, G, 5);
  line([[110, 38], [112, 22], [112, 4], [66, 4], [66, 9]], '#1060e0', 4, [10, 6]); line([[66, 4], [43, 4], [42, 12]], '#1060e0', 3, [10, 6]);
  for (const [x, z, t] of [[46, 81, 'C1'], [15, 79, 'C2'], [36.5, 78, 'C3'], [59, 48, 'B1'], [37, 50, 'B2'], [93, 46, 'B3']]) badge(x, z, t, '#c01828');
  for (const [x, z, t] of [[60, 32, 'Z1'], [46, 19, 'Z2'], [74, 18, 'Z3'], [66, 8, 'Z4']]) badge(x, z, t, '#7a1890');
  for (const [x, z, t, c] of [[8, 124, 'เกิดฝ่ายบุก', '#a00010'], [104, 42, 'เกิดฝ่ายรับ', '#0a5a90'], [22, 100, 'ลาน A (ปะทะแรก)'], [62, 62, 'ลานกลาง B'], [48, 70, 'ทะลุโรงเตี๊ยม'], [8, 70, 'เนินหิน +3'], [28, 36, 'ระเบียงสวน +3'], [52, 54, 'สะพาน +5 เหนือซุ้ม'], [78, 38, 'ลานหน้าศาลา'], [52, 20, 'ศาลา = จุดยึด'], [77, 28, 'คอกม้า'], [76, 36.6, 'พังได้'], [91, 62, 'ตรอกตะวันออก'], [50, 3.5, 'ถนนหลัง (ฝั่งรับ)', '#0a5a90']]) label(x, z, t, c);
  images.test_top = cv.toDataURL('image/jpeg', 0.88); } }
for (const o of hid) o.visible = true;
// eye-level views [name, x, z, eye h, target x, z, target h, fov]
const SHOTS = [
  ['01_spawn_out', 22, 108, 1.7, 40, 82, 2, 70],
  ['02_street_mouth', 34, 86, 1.7, 60, 70, 2, 70],
  ['03_ledge_view', 24, 66, 4.8, 66, 64, 1, 70],
  ['04_plaza_to_arch', 66, 74, 1.7, 59, 44, 3, 70],
  ['05_bridge_down', 60, 49, 6.8, 62, 74, 0, 75],
  ['06_court_to_hall', 60, 43, 1.7, 60, 22, 3, 70],
  ['07_terrace_high', 32, 38, 4.8, 60, 30, 1, 70],
  ['08_inside_hall', 60, 30, 1.7, 60, 10, 4, 75],
  ['09_overview', 15, 125, 45, 62, 45, 0, 55],
];
for (const [name, cx, cz, h, tcx, tcz, th, fov] of SHOTS) {
  const ey = gy(cx, cz) + h, ty = gy(tcx, tcz) + th;
  WD.camHook = cam => { cam.fov = fov; cam.far = 3000; cam.near = 0.1; cam.up.set(0, 1, 0); cam.updateProjectionMatrix(); cam.position.set(tx(cx), ey, tz(cz)); cam.lookAt(tx(tcx), ty, tz(tcz)); };
  HL.step(8);
  cells.push({ c: HL.snap(640), label: name });
}
images.test_sheet = HL.sheet(cells, 3, 'test blockout (' + map + ')');
return { map, errs: HL.errs, images };
