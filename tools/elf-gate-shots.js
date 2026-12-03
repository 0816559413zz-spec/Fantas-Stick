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
if (WD.PAINT && WD.PAINT.maps[map]) WD.PAINT.relight(map);
const setFog = () => { const F = WD.scene.fog, mf = (WD.PAINT && WD.PAINT.maps[map] && WD.PAINT.maps[map].fog) || ['#93a898', 10, 95]; if (F) { F.color.set(mf[0]); F.near = mf[1]; F.far = mf[2]; } };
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
  { const p = P(95, 46), q = P(102, 46), r = Math.abs(q[0] - p[0]); g.fillStyle = 'rgba(255,205,40,.40)'; g.strokeStyle = '#9a7400'; g.lineWidth = 3; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.stroke(); }
  line([[57, 128], [57, 100], [57, 77]], '#d0202a', 6); line([[57, 63], [57, 50], [76, 46], [86, 46]], '#d0202a', 4, [10, 6]);
  line([[52, 104], [44, 92], [38.5, 80]], '#8a5a2a', 4); line([[62, 104], [70, 92], [72, 85], [72, 74], [84, 72], [97, 72], [98, 62]], '#e07a10', 4, [8, 5]);
  line([[186, 46], [150, 46], [104, 46]], '#1060e0', 4, [10, 6]); line([[66, 72], [86, 70], [99, 68], [98, 56]], '#1060e0', 4, [4, 6]); line([[62, 50], [44, 50], [38, 59]], '#1060e0', 3, [4, 6]);
  badge(57, 70, 'C1', '#c01828'); badge(38, 70, 'F', '#7a1890');
  for (const [x, z, t, c] of [[60, 135, 'ค่ายฝ่ายบุก', '#a00010'], [176, 38, 'บ้านพักฝ่ายรับ', '#0a5a90'], [100, 34, 'ศาลาจุดยึด (4 ประตู)', '#8a6d00'], [16, 60, 'ต้นไม้เฝ้าประตู'], [16, 84, 'F = ลานปะทะ → บันไดหลัก', '#7a1890'],
    [60, 61, 'สะพาน +6.5'], [67, 66, 'เนินสูง'], [86, 64, 'เนินถอย'], [76, 90, 'อุโมงค์ถ้ำ', '#b05a00'], [60, 92, 'ซุ้มราก'], [26, 104, 'ลำธาร (แช่แข็งข้าม)', '#1f6f8a'], [62, 82, 'หินลม'], [64, 50, 'ที่กำบังทางเหนือ']]) label(x, z, t, c);
  images.elfgate_top = cv.toDataURL('image/jpeg', 0.88); } }
for (const o of hid) o.visible = true;
setFog();
// eye-level views [name, x, z, eye h, target x, z, target h, fov]
const SHOTS = [
  ['01_approach', 57, 118, 1.7, 57, 70, 5, 70],
  ['02_stream_log', 36, 108, 1.8, 46, 92, 1, 72],
  ['03_under_bridge', 56, 79, 1.7, 57, 60, 4, 75],
  ['04_tree_south_door', 37.4, 78.6, 1.7, 38, 70, 2.8, 85],
  ['05_faceoff_landing', 36.5, 72.6, 3.7, 37.5, 66, 3.2, 85],
  ['06_main_stair_up', 39.5, 70, 3.7, 50, 70, 7.5, 80],
  ['07_gate_look_down', 49.6, 70, 8.2, 35, 70, 2, 80],
  ['08_plateau_to_bridge', 66, 74, 1.7, 44, 70, 0.5, 72],
  ['09_tunnel_mouth', 72, 93, 1.7, 72, 80, 2, 70],
  ['10_tunnel_exit', 100, 72, 1.7, 82, 72, 0, 70],
  ['11_shrine', 74, 46, 1.7, 95, 46, 3, 72],
  ['12_shrine_inside', 95, 40.8, 1.7, 95, 52, 2.5, 85],
  ['13_invader_camp', 57, 120, 2.2, 57, 136, 1.2, 75],
  ['14_elf_lodge', 174, 44, 1.7, 191, 46, 3, 72],
  ['15_overview', 22, 122, 42, 72, 62, 0, 55],
];
for (const [name, cx, cz, h, tcx, tcz, th, fov] of SHOTS) {
  const ey = gy(cx, cz) + h, ty = gy(tcx, tcz) + th;
  WD.camHook = cam => { cam.fov = fov; cam.far = 3000; cam.near = 0.1; cam.up.set(0, 1, 0); cam.updateProjectionMatrix(); cam.position.set(tx(cx), ey, tz(cz)); cam.lookAt(tx(tcx), ty, tz(tcz)); };
  HL.step(8);
  cells.push({ c: HL.snap(640), label: name });
}
images.elfgate_sheet = HL.sheet(cells, 3, 'ด่านแรก • ทางเข้าหมู่บ้านเอลฟ์ (' + map + ')');
return { map, errs: HL.errs, images };
