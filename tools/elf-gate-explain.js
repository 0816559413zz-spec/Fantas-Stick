// Explain picture of the current elf gate layout: cutaway top view + invisible boundary walls (red) + routes + labels.
//   node tools/headless.js --url "index.html?nosw" --js tools/elf-gate-explain.js --w 960 --h 540 --quiet --timeout 120
// needs designs/img/elfgate_top_inside_full.jpg (tools/elf-gate-top.js &clip=6.9&tag=full). out: shots/elfgate_explain.jpg
const img = new Image(); img.src = 'designs/img/elfgate_top_inside_full.jpg?' + Date.now(); await new Promise(r => { img.onload = r; img.onerror = r; });
const M = await (await fetch('maps/build/test-elfgate.json?' + Date.now())).json();
const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 0, cv.width, cv.height);
const span = M.H * 1.04, spanX = span * cv.width / cv.height, P = (x, z) => [((x - M.W / 2) / spanX + 0.5) * cv.width, ((z - M.H / 2) / span + 0.5) * cv.height];
// invisible walls
g.strokeStyle = 'rgba(230,20,20,0.95)'; g.lineWidth = 3;
for (const o of M.objs) if (o.t === 'box' && o.vis === 0) { const a = P(o.x - o.sx / 2, o.z - o.sz / 2), b = P(o.x + o.sx / 2, o.z + o.sz / 2); g.beginPath(); if (o.sx > o.sz) { g.moveTo(a[0], (a[1] + b[1]) / 2); g.lineTo(b[0], (a[1] + b[1]) / 2); } else { g.moveTo((a[0] + b[0]) / 2, a[1]); g.lineTo((a[0] + b[0]) / 2, b[1]); } g.stroke(); }
const line = (pts, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); pts.forEach((q, i) => { const p = P(q[0], q[1]); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke(); g.setLineDash([]);
  const a = P(...pts[pts.length - 2]), b = P(...pts[pts.length - 1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]); g.fillStyle = col; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - 18 * Math.cos(an - .45), b[1] - 18 * Math.sin(an - .45)); g.lineTo(b[0] - 18 * Math.cos(an + .45), b[1] - 18 * Math.sin(an + .45)); g.closePath(); g.fill(); };
const label = (x, z, t, bg, fg) => { const p = P(x, z); g.font = 'bold 17px Tahoma, sans-serif'; const w = g.measureText(t).width + 14; g.fillStyle = bg || 'rgba(255,255,255,0.93)'; g.fillRect(p[0] - 7, p[1] - 15, w, 24); g.fillStyle = fg || '#111'; g.fillText(t, p[0], p[1] + 3); };
const badge = (x, z, t, col) => { const p = P(x, z); g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(p[0], p[1], 17, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 17px sans-serif'; g.textAlign = 'center'; g.fillText(t, p[0], p[1] + 6); g.textAlign = 'left'; };
// routes as they are now
line([[57, 128], [57, 100], [57, 77]], '#e01020', 6); line([[57, 63], [57, 50], [76, 46], [85, 46]], '#e01020', 6);                 // main road under the bridge
line([[62, 102], [70, 92], [72, 86], [72, 68], [63, 68], [58.5, 66]], '#ff8a00', 6, [12, 7]);                                    // cave tunnel (L) → out under the bridge
line([[44, 104], [39, 96], [38, 82]], '#8a4a10', 5, [8, 5]);                                                                         // stream → tree south door
line([[178, 35], [178, 30], [118, 30], [104, 45]], '#1460e0', 5, [10, 6]);                                                     // defender road
badge(57, 70, 'C1', '#c01828'); { const a = P(36, 52), b = P(80, 58); g.strokeStyle = '#ffd400'; g.lineWidth = 5; g.setLineDash([14, 8]); g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.setLineDash([]); }
for (const [x, z, t, bg, fg] of [[60, 136, 'ค่ายฝ่ายบุก', '#a00010', '#fff'], [166, 50, 'บ้านพักฝ่ายรับ', '#0a4a9a', '#fff'], [99, 36, 'ศาลา = จุดยึด', '#8a6d00', '#fff'],
  [14, 62, 'ต้นไม้เฝ้าประตู'], [60, 60, 'สะพาน'], [64, 66, 'เนินสูง'], [86, 64, 'เนินถอย'], [72, 90, 'ปากถ้ำ'], [60, 94, 'ซุ้มราก'], [24, 104, 'ลำธาร'],
  [66, 72, 'ทางออกอุโมงค์ (ใต้สะพาน)', '#ff8a00', '#fff'], [84, 52, 'เส้นเหลือง = ทางออกคอขวดชั้น 1 (ทุกทางต้องผ่าน)', '#b08a00', '#fff'], [2, 96, 'ทางเข้าประตูใต้', '#8a4a10', '#fff'], [120, 92, 'เส้นแดงบาง = กำแพงล่องหน (ขอบเขตเดินได้)', '#e01020', '#fff']]) label(x, z, t, bg, fg);
return { images: { elfgate_explain: cv.toDataURL('image/jpeg', 0.9) } };
