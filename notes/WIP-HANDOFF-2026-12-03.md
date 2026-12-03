# งานค้าง ส่งต่อทีม (2026-12-03)

ผู้ใช้สั่งให้ push งานค้างขึ้นไปด้วย (2026-12-03): ไฟล์ทั้งหมดของข้อ 1 อยู่บน `main` แล้วในสถานะ **WIP (ยังไม่เสร็จ ยังไม่ได้ทดสอบ)** ดึง `git pull` แล้วทำต่อได้จากทุกเครื่อง.
งานที่เสร็จแล้วรอบนี้ (collision อัตโนมัติของ Elf Village kit, `tools/kit-autocol.mjs`) commit + push แยกไปแล้ว: ดู HANDOFF "Latest notes".

---

## 1. Elf Gate รอบ 3 "Mossrun Gate" — กำลังทำ (ยังไม่เสร็จ)

**คำสั่งผู้ใช้ (2026-12-03):** สร้างแผนที่ `test-elfgate` ใหม่ให้สมเหตุสมผลและสวยขึ้น ใช้หลักการออกแบบด่านแบบ OW / Valorant / BF, สะพาน **ยาวขึ้นและกว้างขึ้น**.
แผนที่นี้เป็น **concept / ภาพอธิบาย ไม่ใช่ผังที่อนุมัติแล้ว** (CLAUDE.md ข้อ 5).

### ไฟล์ที่เกี่ยว (push แล้วแบบ WIP)
| ไฟล์ | สถานะ |
|---|---|
| `tools/elf-assets.mjs` | เพิ่มชิ้น kit รอบ 3 (ดูรายการด้านล่าง) + `Mesh.scaleZ`, plateau รับพารามิเตอร์ (`TH`, `nGap`, `bSide`), collision ดันออกจากหน้าหิน 1 m |
| `tools/elf-gate-map.mjs` | วางผังแผนที่รอบ 3 ใหม่ทั้งหมด |
| `assets/mapkit/elfgate.glb`, `elfgate.info.json` | ผลจาก `node tools/elf-assets.mjs` (glb 11.8 → 22.9 MB) |
| `assets/mapkit/kit.json` | แถว `elfgate/*` |
| `maps/build/test-elfgate.json`, `assets/maps/test-elfgate.json/.glb` | แผนที่ที่สร้างแล้วส่งเข้าเกม (manifest `test-elfgate` v 14 → 17) |
| `assets/manifest.json` | `test-elfgate` v17 |

### สิ่งที่สร้างแล้ว (จาก comment ในโค้ด)
- **เรื่องของโลก:** ถนนการค้าขึ้นเหนือผ่านหุบ Mossrun, เอลฟ์สร้างสะพานไม้มีชีวิต 56 × 28 m (พื้นสูง 7.5 m) จาก Gate Tree (ตะวันตก) ไป Lantern Terrace (ชั้นหินตะวันออก).
- **Gate Tree r15:** ประตู → ลานพื้น → บันไดสั้น S/N → ลาน face-off 2 m → บันไดหลักกว้าง 10 → ประตูสะพาน 7.5 m, มีลานหน้าประตูทั้งสอง.
- **สะพาน:** 4 ช่วง, pavilion ตรงกลางแบ่งพื้นเป็น 2 แถบ 9 m (หลังคา = จุดเกาะของสายบิน), hedge box เป็นที่กำบัง.
- **ใต้สะพาน:** Gate Market (แผงตลาดมีหลังคา กันยิงจากสะพาน), เกวียนคว่ำขวางถนน, ลังไม้, แนวกั้นของฝ่ายรับ.
- **Lantern Terrace + ถ้ำ:** ถ้ำ = ร่องน้ำเก่าลอดใต้ terrace (กว้าง 9, สูง 6.5, โล่ง) → เลนตะวันออก → ศาล; มีทางลาดถอย + บันไดหน้าผา (Cliff Stair) เป็นทางบุกที่โล่ง.
- **หุบฝั่งบุก:** ต้นไม้ยักษ์ล้ม + รากถอนขึ้น (landmark เลนตะวันตก), แนว stake barricade, Split Rock 14 × 12 × 6 บังค่ายจากสะพาน, wagon shed, pavise.
- **ฝั่งรับ:** ศาล (จุดยึด), โกดัง, ตลาดหมู่บ้าน, lodge (จุดเกิด), บ้านรอบแอ่งอยู่นอกขอบเล่น (ฉากหลัง ไม่มี collision).
- **ค่ายบุก:** palisade มีทางออก 3 ทาง W / N / E ทางใต้สุด.

### ที่ยังไม่ได้ทำ / ยังไม่ได้ตรวจ
1. **เอกสารออกแบบ:** โค้ดอ้างถึง `designs/cliffside-p1-elf-bridge.md` §round 3 แต่ **section นี้ยังไม่มี** → ต้องเขียน (ผัง, เลน, เหตุผลของแต่ละจุด) และบอกชัดว่าเป็นภาพอธิบาย ไม่ใช่ผังอนุมัติ.
2. **ทดสอบ (ยังไม่ได้รันกับรอบ 3):**
   - `node tools/elf-gate-walk.js` — test เดิมอ้างทางออกอุโมงค์ / plateau แบบรอบ 2 ต้องแก้จุดทดสอบให้ตรงผังใหม่ (สะพาน 7.5 m, ถ้ำใหม่, cliff stair, ทางลาดถอย).
   - `node tools/elf-gate-collide.js` — 16 เคสเดิม ต้องเพิ่มเคสชิ้นใหม่ (pavilion, market stall, wagon shed, fallen trunk, split rock).
   - `node tools/elf-gate-bots.js` — บอท 5v5 siege (บอทไม่ขึ้นชั้นบน: สะพาน/ต้นไม้ต้อง playtest คน).
   - `node tools/elf-gate-perf.js` — glb ใหญ่ขึ้นเกือบเท่าตัว (22.9 MB) ผู้ใช้เคยแจ้งแลคที่ 1.4 M tris → ต้องวัด tris/calls ใหม่.
3. **ภาพให้ผู้ใช้ดู:** `tools/elf-gate-shots.js` + `tools/elf-gate-top.js` (เก็บใน `designs/img/`) แล้วเพิ่มรายการ `wait` ใน Review Board.
4. **เสร็จแล้วค่อย:** `node tools/check.js`, `node tools/codemap.js`, อัปเดต HANDOFF + `notes/CHANGELOG.md`, commit + push.

---

## 2. การแก้แผนที่ด้วยมือของผู้ใช้ — commit + push แล้ว (ผู้ใช้สั่ง "เอาขึ้นทั้งหมด")

`fcs-file` (manifest v73), `firstcastlestrike` (รวมต้นไม้ o41 ขนาด 1×17 ตามที่ผู้ใช้แก้ไว้), `maps/build/dsfds.json` ขึ้นไปแล้ว.

---

## 3. หมายเหตุสำหรับ Elf Village collision (commit แล้ว)
- ถ้ารัน `node tools/elf-register.mjs` ใหม่ แถว `elf/*` อาจถูกเขียนทับ → ให้รัน `node tools/kit-autocol.mjs --src mapkit/elf.glb` ซ้ำหลังจากนั้น (เก็บ shape มือเดิมไว้ใน `row.hand`).
- ยังไม่ได้เดินทดสอบในเกมหลังใส่ collision ใหม่ (`tools/elf-walk.js` ควรรันอีกรอบ). ดูภาพเทียบ shape vs collision: `python tools/elf-col-sheet.py build`.
