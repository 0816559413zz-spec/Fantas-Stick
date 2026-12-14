# แผนส่งต่อ Character & Animation • 14 ธ.ค. 2026

## ต้นแบบในเกม รอบ B สูง
เปิด index.html?student=B เพื่อทดลองในเครื่องที่เปิดลิงก์ ใช้โมเดลเดียวกันสำหรับนักเรียนที่เห็นในหน้านั้น เอาพารามิเตอร์ออกเพื่อกลับตัวปกติ ยึดภาพ B แรกเป็นหลักตามคำสั่งล่าสุด ลดสัดส่วนหัว เพิ่มความสูงช่วงขาที่มองเห็น โครงกระดูกและความสูงในเกมคงเดิม ต้นแบบล็อกสี ทรงผม และชุดไว้ ชายผ้าแยกสองฝั่งขยับตามความเร็ว ยังไม่มีการชนแบบผ้าเดิม

สร้าง GLB แยกด้วย `python tools/build-student-b.py` ใช้ NumPy และ assets/chars/student.glb เดิม ดูคำสั่งอัดใน tools/capture-student-b.js เปิด tools/serve.py ก่อน เฟรม shots/studentFinal_<walk|run|jump|twist>_%03d.jpg ที่ 20 fps จากการจำลอง 60 Hz ใช้ฉากแสงกลางและกล้องสามมุมเพื่อตรวจโมเดลโดยไม่มีเอฟเฟกต์ ท่า student_reach เป็นตัวอย่างสำหรับถ่ายเท่านั้น คลิปนี้มาก่อนการปรับขา IK รอบถัดไปของอีกเซสชัน

ขั้นต่อไปหลังผู้เล่นดูรีวิว #283 ให้ตรวจชายผ้ากับเข่าจากกล้องเกมจริงอีกครั้งตอนหมุนเร็ว กลิ้ง และตีลังกา ก่อนพิจารณาใช้จริง ตรวจเครื่องแต่งกายตามคลาสและสีทีมด้วย

## อัปเดตล่าสุด มีผลเหนือแผนเดิม
เลือก B มาลองขยายชายผ้า [วิ่งและเอื้อมมุมหลัง](B-rear.png) ชอบสไตล์ low-poly แสงนุ่ม ยังไม่ได้เปลี่ยนโมเดลจริง งาน body life รอบแรกอยู่ใน ec86d0b1 มีการแก้ต่อในอีกเซสชัน

ใช้ assets/src/student_build.py เป็นหลัก สะโพก 0.84 เข่า 0.47 ไหล่ราว 1.5 ศูนย์กลางหัว 1.86 รัศมี 0.235 สูงราว 2.1 ภาพเป็นแนวทาง ศอกตอนเอื้อมควรงอเพิ่ม ห้ามยืดแขนเพื่อให้ถึงเป้า

ก่อนแทนที่โมเดล ลองแยกไฟล์บน rig เดิม เปลี่ยนทรงผม วัสดุและเสื้อก่อน ทดสอบเอว ไหล่ ศอก จากด้านหลังและด้านข้างทีละท่าขณะหยุดผ้า จากนั้นตรวจ js/49-cloth.js ที่อ่านตารางเดิม 7×29 ให้รอยผ่าหลังแยกจริงทั้ง mesh และเส้นเชื่อมจำลองผ้า เทียบผ้าตัวเอง ผู้เล่นใกล้ และระยะไกล ห้ามทับ student.glb ระหว่างทดลอง

<details><summary>Built-in image_gen prompt for B-rear</summary>

Edit the first reference B into a new wide two-pose 3D character turnaround action study, seen FROM BEHIND in BOTH poses. Use B's exact gorgeous soft low-poly faceted studio game art, warm light gray seamless floor with ambient occlusion under feet, simple black faceted side swept short hair, chunky red and yellow striped scarf collar, black tailored school wizard coat with subtle belt, dark trousers and shoes. Match the actual squat proportions in second and third in-game references very carefully: make B's head larger, round, about ONE QUARTER of full standing height, about four heads tall, compact short legs, hip joint at 40 percent from ground, knees at 22 percent, shoulders at 71 percent. Do not show the bow, effects or ring. Key change from B: widen EACH of the two black coat tails about 35 percent, keep them separate with a deep inverted V open from just below belt at center back so the rear knee and moving legs read. Broad flowing black fabric panels, glimpses of rich dark red inner lining only on curled edges, mid calf resting length, attached at waist, like a split riding coat. No extra cape. Natural folds and clean anatomy. SAME model twice, full body, no crop, identical scale. LEFT HALF: pure rear gameplay camera slightly above shoulder height sees the back of the head, character running directly AWAY from us, caught in a dynamic stride, right shoe sole kicked back very visible, left leg under weight, arms pumping opposite, both elbows bent, lean into run. Two broad tails lifting out and up asymmetrically from air drag, clear space between legs. RIGHT HALF: rear three-quarter view, we mainly see BACK and back of head, looking toward upper right, reaching diagonally to screen right. Weight shifts onto bent lead knee right foot, left heel lifted planted toe. Hips stay almost facing away, upper chest twists and inclines to right, right shoulder visibly travels forward into the reach with RIGHT hand open, right elbow visibly still bent 25 degrees, left arm counterbalances elbow pulled back to screen left with hand beside waist. Scarf hugs neck. Emphasize shoulder line diagonal distinct from belt line, graceful action curve. Never twist waist like rubber. Show both soles or feet, exactly two arms two legs each, no front view, no text, no dividing line, no scenery.

</details>

สถานะ Concept เท่านั้น ผู้เล่นยังไม่ได้เลือกชุดหรืออนุมัติเปลี่ยนโมเดล เกมอยู่บน wip-review-fixes-1208 ตอนเขียน อีกเซสชันกำลังทำ js/72-body-life.js, js/35-sync.js, index.html และ notes/ANIMATION-DIRECTION-RESEARCH.md ตรวจสถานะกับเจ้าของงานก่อนแก้ส่วนร่วม อ่าน CLAUDE.md และเอกสารเริ่มงานของโปรเจกต์ก่อนเสมอ

## ตัดสินใจเรื่องทรงก่อน
ใช้เฟรมแรกจาก [หน้า](../nature-kit/pose_front.gif) [เฉียง](../nature-kit/pose_q34.gif) [หลัง](../nature-kit/pose_game.gif) ในเกมเป็นต้นแบบ ถอดเอฟเฟกต์และอาวุธออกเฉพาะในภาพเพื่อดูตัว
- [A](A.png) เสื้อคลุมยาวผ่าหน้า ใกล้ต้นฉบับที่สุด เสี่ยงบังขาเมื่อมองจากหลัง
- [B](B.png) เอวเข้ารูป ชายแยกสองแฉก เห็นขาและแนวบิดชัด แนะนำลองก่อนโดยใช้ความกว้างไหล่และหัวเดิม เพิ่มความกว้างชายเล็กน้อยให้ยังเป็นชุดนักเวท
- [C](C.png) ผ้าคลุมไหล่เดียว เส้นทแยงช่วยอ่านทิศ ระวังบังแขนซ้าย Nature และท่าถือไม้ซ้ายของ Frost

ข้อจำกัดภาพ AI สัดส่วนบางภาพขายาว หัวเล็ก แขนเอื้อมตรงเกินไป และด้านมืออาจสลับ ให้ยึดโครงจริง สเกลเดิม มือประจำคลาสเดิม และเก็บมุมงอศอกเสมอ

## ขั้นตอนถัดไป
1. คุยเลือกทรง A/B/C หรือผสม ถ้ายังไม่ได้เลือกให้เทียบแบบ B กับต้นฉบับจากด้านหลังและเฉียงก่อน อย่าเพิ่งแทนที่ตัวจริง
2. เก็บภาพฐานด้วย tools/capture-loco.js แบบเดิมและแบบเปิดชั้นขยับตัวใหม่ ใช้ตัวเดิม กล้องเดิม อินพุตเดียวกัน ตรวจว่าเสื้อคลุมตามโมเดลจริงเมื่อสลับ kit ดูข้อจำกัดในสคริปต์ ใช้ export ที่มีอยู่ หลีกเลี่ยงอัดซ้ำ
3. ทำต้นแบบชุดแยกเมื่ออนุมัติ เก็บโครงเดิม ชื่อกระดูก จุดติดอาวุธ สีทีมและสกิน ทดสอบผ้าตรงขาหนีบ ไหล่ ศอก เข่า ขณะย่อและกลับหัว เก็บตัวเดิมให้สลับคืนได้
4. ทดลองท่าเอื้อมข้างเดียวด้วย Nature ก่อน แยกท่าหลักออกจากแรงเฉื่อย ดูรายละเอียดด้านล่าง เทียบก่อนและหลังทั้งแบบไม่มีเอฟเฟกต์และมีของจริง
5. ปรับยืน เดิน วิ่ง เริ่ม หยุด ถอย สลับ A/D และหมุนอยู่กับที่ ให้ขารับน้ำหนักตรงกับทางเคลื่อน รักษาเป้า ตรวจเท้าไถลด้วยกล้องนิ่งและพื้นตาราง
6. กระโดดให้เห็นถีบ ยกเข่า ลอย เหยียดรับ ย่อแล้วต่อก้าว กลิ้งผ่านไหล่ ตีลังกาขดแล้วเปิดรับพื้น ทดสอบเปลี่ยนทิศกลางอากาศ เกาะขอบและร่ายระหว่างลอย ให้ท่าร่ายคุมมือและขาทำงานต่อ
7. หลังผ่านรอบพื้นฐานจึงทำบุคลิกคลาส ทดสอบ Nature ด้วย BA และ Timber Lance ตรวจท่าดึงสายธนูและจุดปล่อยก่อนขยายคลาสอื่น เรื่องความง่าย CA ยังเปิดอยู่ แยกการตัดสินใจบาลานซ์ออกไป

## ท่าเอื้อมที่ผู้เล่นขอ
- มองเป้า เท้าหลังรับน้ำหนัก สะโพกเริ่มหมุนก่อน อกยังเปิดสวนเล็กน้อย
- ถีบพื้น ย้ายเอวไปเหนือเข่าหน้า บิดอกพร้อมเอียงข้างเล็กน้อย ส่งหัวไหล่ฝั่งที่เอื้อมไปข้างหน้า อีกศอกดึงกลับให้เห็นช่องว่างกับเอว
- มือถึงเป้าตอนออกเวท ศอกยังงอ ข้อมือตามปลายแรง หัวนิ่งพอให้รู้ว่าเล็งไหน ผ้าตามหลัง ไหล่คลายแล้วส่งต่อท่าถัดไปโดยไม่ผ่านท่ายืนทุกครั้ง
- ยืนใช้ก้าวสั้น วิ่งให้ดึงแรงจากเท้าที่ลงอยู่ กลางอากาศใช้เข่ากับแขนอีกข้างถ่วง งดก้าวลอย ปรับความแรงตามสกิล ไม่เปลี่ยนตำแหน่งจริง hitbox จังหวะยิง หรือเวลาตอบสนอง
- ตรวจ js/72-loco.js, js/72-dash-pose.js และลำดับใน js/35-sync.js ระวัง spring กับ poseSmoothEnd ทำมือช้าซ้ำ ตรวจทิศหัวตอน flip เพราะแกนตัวหมุนด้วย

## เกณฑ์รีวิว
ดูจากกล้องเล่นจริงก่อน แล้วหมุนดูหน้า เฉียง ข้าง หลัง เทียบความเร็วจริงและช้า ตรวจว่าอ่านทิศทางได้เมื่อปิด VFX ขาแยก มือไม่ทะลุผ้า ปลายไม้ตรงจังหวะยิง ศอกไม่ล็อก ผ้าไม่สะบัดค้างหลังหยุด ทดสอบ 30/60/120 FPS ทั้งตัวเองกับผู้เล่นระยะไกล เช็กต้นทุนต่อเฟรมก่อนขยายทุกคลาส ส่งภาพเทียบให้ผู้เล่นเลือกก่อนเปลี่ยนค่าเริ่มต้น

## Image prompts
Built-in image_gen. Shared prompt followed by one variant per image.

Create a polished 3D game costume and animation concept sheet based closely on the attached actual game screenshots. Landscape, two full-body views of the SAME student at equal scale side by side, head to toe, neutral warm light grey studio, soft contact shadows, no words, no UI, no other characters. Faithfully preserve the existing simple low-poly wizard student, about 5 heads tall, pale ivory round head, black short molded hair swept sideways, tiny black dot eyes and eyebrows, tiny mouth, black school robe with red lining, red and gold striped scarf, dark trousers, simple dark shoes. Preserve the simplicity of the game mesh. No anime illustration, no fancy armor or ornament. Omit floating weapon VFX for silhouette study. LEFT: relaxed front three-quarter ready stance, elbows bent, left hand near low chest, weight on rear leg. RIGHT: expressive three-quarter side view facing screen right, same character reaching forward with bare right hand casting, full-body kinetic weight shift, front foot planted, bent front knee, rear heel lifted pushing off, pelvis turned slightly, ribcage twisting much further to push right shoulder forward, right arm projecting strongly toward screen right with soft elbow, head intent on target, left elbow drawn well back, flowing cloth trailing to left. Show separation of legs and clear empty space between arms and torso.

A. Conservative alteration. Preserve the original long ankle-length black wizard cloak with one deep front split and two side slits revealing stepping shin, red lining only flashes inside, fitted sleeves taper at elbow. Keep broad single sweeping back silhouette.

B. Athletic school duelist. Fitted black uniform jacket to high hip, tapered elbow sleeves. Red lined black riding coat split into two distinct narrow tapered knee-length tails attached at waist, short open front revealing both legs fully, cinched with simple black belt. Show both tails trailing separately in action.

C. Asymmetric wizard. Short black fitted school tunic with a strong diagonal overlap hem, one long flowing red-lined black half-cape draped from LEFT shoulder down the back to mid calf on only one side, casting right shoulder fully free with fitted black sleeve. Clearly show the diagonal silhouette. Both legs highly visible.
