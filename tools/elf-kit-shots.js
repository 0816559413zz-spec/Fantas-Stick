// Elf kit showcase shots (watercolour look borrowed from test-1):
//   node tools/headless.js --game --url "index.html?nosw&playmap=test-elfkit" --js tools/elf-kit-shots.js --w 1280 --h 720 --quiet --timeout 300
// out: shots/elfkit_parts.jpg (each piece apart, labelled) + shots/elfkit_bridge.jpg (assembled bridge views)
for (let i = 0; i < 100 && WD.screen !== 'game'; i++) await HL.sleep(100);
await HL.sleep(1500); HL.freeze();
for (let i = 0; i < 600 && WD.G.ph !== 'play'; i++) HL.step(1);
HL.step(30);
for (let i = 0; i < 120; i++) { HL.step(2); await HL.sleep(100); let n = 0; WD.scene.traverse(o => { if (o.isMesh) n++; }); if (n > 60) break; }
HL.step(60);
const map = WD.G.map, MW = WD.MAPS[map].W, MH = WD.MAPS[map].H;
if (WD.PAINT && WD.PAINT.maps['test-1']) { WD.PAINT.maps[map] = Object.assign({}, WD.PAINT.maps['test-1']); WD.PAINT.relight(map); }
const fg = WD.scene.fog; if (fg) { fg.near = 200; fg.far = 900; }
const tx = x => x - MW / 40, tz = z => z - MH / 40, gy = (x, z) => WD.terrT(x * 20, z * 20);
const me = HL.me && HL.me(); if (me) { me.x = 2 * 20; me.y = 2 * 20; }
const L = await (await fetch('shots/elfkit_layout.json?' + Date.now())).json();
const NAME = { trunk_wall: 'ผนังลำต้นกลวง', trunk_door: 'ประตูโพรงไม้', stair_curve: 'บันไดโค้ง', landing: 'ชานกลม', root_bump: 'ปุ่มรากไม้ (กำบัง)', beam: 'คานกิ่งไม้',
  deck: 'พื้นสะพาน 8x4', rail: 'ราวสะพาน', planter: 'กระบะดอกไม้', trunk_pillar: 'เสาลำต้นไม้', vine_curtain: 'ม่านเถาวัลย์', banner: 'เสาธงใบไม้',
  giant_tree_a: 'ต้นไม้ใหญ่ A (แขนรับสะพาน)', giant_tree_b: 'ต้นไม้ใหญ่ B', bracket: 'กิ่งค้ำสะพาน', root_arch: 'ซุ้มรากไม้', root_seg: 'ท่อนรากไม้', cave_mouth: 'ปากถ้ำ',
  lantern_post: 'เสาโคมเอลฟ์', glow_mush: 'เห็ดเรืองแสง', giant_mush: 'เห็ดยักษ์ (กำบัง)', leaf_stall: 'แผงร้านหลังคาใบไม้', crate: 'ลังตลาด', stone_lantern: 'โคมหิน', rune_stone: 'หินรูน', signpost: 'ป้ายทาง' };
const cells = [];
const shot = (cx, cz, cy, px, pz, py, fov, w) => { WD.camHook = cam => { cam.fov = fov; cam.far = 3000; cam.near = 0.1; cam.up.set(0, 1, 0); cam.updateProjectionMatrix(); cam.position.set(tx(px), py, tz(pz)); cam.lookAt(tx(cx), cy, tz(cz)); }; HL.step(8); return HL.snap(w); };
for (const [id, x, z, h] of L.lay) { const d = Math.max(h, 4) * 1.55 + 3, g = gy(x, z); cells.push({ c: shot(x, z, g + h * 0.45, x + d * 0.55, z + d * 0.85, g + h * 0.55 + d * 0.3, 50, 420), label: NAME[id] || id }); }
const images = { elfkit_parts: HL.sheet(cells, 5, 'Elf village kit • ชิ้นส่วนแยก (ปั้นในเครื่อง สไตล์สีน้ำ)') };
const { ax, az, dx } = L, g0 = gy(dx, az), B = [];
B.push({ c: shot(dx, az, g0 + 7, dx - 4, az + 34, g0 + 6, 60, 640), label: 'มองจากถนน (ฝั่งบุก)' });
B.push({ c: shot(dx, az, g0 + 5, dx + 20, az + 22, g0 + 16, 60, 640), label: 'มุมเฉียงจากบน' });
B.push({ c: shot(dx, az - 2, g0 + 5, dx - 2, az + 9, g0 + 1.7, 75, 640), label: 'ยืนใต้สะพาน' });
B.push({ c: shot(dx + 4, az, g0 + 6.5, ax + 3, az + 1, g0 + 8.2, 70, 640), label: 'บนสะพาน' });
images.elfkit_bridge = HL.sheet(B, 2, 'สะพานเอลฟ์ประกอบจากชิ้นส่วน');
return { map, errs: HL.errs, images };
