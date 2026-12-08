// =====================================================================
//  สายน้ำแข็ง — ความเย็น: สะสม 3 ชั้น = แข็ง • ปิดจบด้วยหอกน้ำแข็ง (ยิ่งเย็นยิ่งแรง ถ้าแข็ง = แตก)
// =====================================================================
const FROSTF=defSpell(1,{id:'frostforge',v:{time:6,spdK:0.72,wDmg:12,wRange:800,wSpd:1800,a1:15,a2:15,a3:30,axeR:160,axeCd:0.57,heal3:15,slamDmg:50,dmg:20,r:100,cd2:0.8,slow:30,slowT:2,env:30},vn:{time:'บัฟนาน (วิ)',spdK:'ดาบ • เว้นฟัน (เท่า)',wDmg:'คลื่นดาบ • ดาเมจ',wRange:'คลื่นดาบ • ระยะ',wSpd:'คลื่นดาบ • ความเร็ว',a1:'ขวาน • ดาเมจจังหวะ 1',a2:'ขวาน • ดาเมจจังหวะ 2',a3:'ขวาน • ดาเมจจังหวะ 3',axeR:'ขวาน • ระยะ',axeCd:'ขวาน • เว้นฟัน (วิ)',heal3:'ขวาน • ฮีลจังหวะ 3',slamDmg:'ขวาน • ฟาดจากที่สูง ดาเมจ',dmg:'ก้อนน้ำแข็งใหญ่ • ดาเมจ',r:'ก้อนน้ำแข็งใหญ่ • รัศมี',cd2:'ก้อนน้ำแข็งใหญ่ • เว้นยิง (วิ)',slow:'ก้อนน้ำแข็งใหญ่ • สลอว์ (%)',slowT:'ก้อนน้ำแข็งใหญ่ • สลอว์นาน (วิ)',env:'ก้อนน้ำแข็งใหญ่ • ดาเมจใส่บ้าน/ของ'},role:'utility',dual:1,n:'Frostforge',ic:'🪓',cd:18,d:'6 วิ: ประชิด = ดาบตัวเองแข็งแกร่งขึ้น ฟันไวขึ้น 28% ทุกครั้งที่ฟันมีคลื่นดาบแบนพุ่งตามไป ~40 ม. (12 ดาเมจ ทะลุตัว) • ไกล = ก้อนน้ำแข็งใหญ่ระเบิด (วง ~100) 20 ดาเมจ ช้าลง 30% 2 วิ',fx:'ใช้ได้ทั้ง 2 โหมด สลับโหมดระหว่างบัฟได้ • คูลดาวน์ 12 วิหลังบัฟหมด • ฟาดจากที่สูงด้วยขวาน = 50',
  cast(p,S){p.ffT=S.v.time;emit({k:'efx',z:'forge',x:p.x,y:p.y,h:p.z+1,id:p.id,ml:p.fmode===1?0:1});}});
const GREND=defSpell(1,{id:'glacierrend',v:{charge:1,waveDmg:30,waveLen:780,waveSpd:750,waveSlow:5,waveFan:20,nearWind:0.3,len:910,height:8,time:6.3,dmg:15,freeze:1,knock:220},vn:{charge:'ชาร์จ (วิ)',waveFan:'คลื่นดาบ • อัลติแยกพัด (องศา)',nearWind:'คลื่นดาบ • หน่วงก่อนฟันงัดขึ้น (วิ)',waveDmg:'คลื่นดาบ (ประชิด) • ดาเมจ',waveLen:'คลื่นดาบ • ระยะ',waveSpd:'คลื่นดาบ • ความเร็ว',waveSlow:'คลื่นดาบ • สลอว์ (%)',len:'ภูเขาน้ำแข็ง (ไกล) • ยาว',height:'ภูเขาน้ำแข็ง • สูงสุด',time:'ภูเขาน้ำแข็ง • อยู่นาน (วิ)',dmg:'ภูเขาน้ำแข็ง • ดาเมจ',freeze:'ภูเขาน้ำแข็ง • แช่แข็ง (วิ)',knock:'ภูเขาน้ำแข็ง • แรงกระเด็น'},role:'control',dual:1,n:'Glacier Rend',ic:'🏔️',cd:10,d:'ประชิด: ชาร์จดาบ 1 วิ แล้วส่งคลื่นดาบ 30 ดาเมจ ไกล ~600 ทะลุหลายคน ทิ้งทางน้ำแข็ง • ไกล: ชาร์จ 1 วิ (ชี้มือไปที่เล็ง) แล้วยกมือขึ้น = ภูเขาน้ำแข็งแหลมพุ่งเป็นแนว ~700 สูงถึง ~8 เมตร 6 วิ เดินขึ้นไปได้',fx:'โดนภูเขาน้ำแข็ง = 15 ดาเมจ + แช่แข็ง 1 วิ + กระเด็นเล็กน้อย • อยู่บนที่สูงแล้วฟัน = กระโดดฟาดลงพื้น',
  cast(p,S){
    p.grM=p.fmode===1?1:0;p.grT=p.grM?S.v.charge:S.v.nearWind;emit({k:'efx',z:'grcharge',x:p.x,y:p.y,h:p.z+1,id:p.id,m:p.grM});
  }});
// Glacier Rend โหมดไกล (หลังชาร์จ 1 วิ): ภูเขาน้ำแข็งแหลมพุ่งเป็นแนวตามทิศที่เล็งตอนปล่อย
function frostGlacier(p){
  const V=GREND.v,L=Math.max(45,V.len),a=p.ang,c=Math.cos(a),s=Math.sin(a),grp=new Set(),ref=(p.z||0)+0.5;
  for(let d=70;d<=70+L;d+=45){const x=p.x+c*d,y=p.y+s*d;if(x<30||x>MW-30||y<30||y>MH-30)break;(G.glac||(G.glac=[])).push({x,y,r:52,a,b:groundH(x,y,ref),H:1+(V.height-1)*(d-70)/L,h:0,age:0,delay:(d-70)/(L*2),t:V.time,team:p.team,owner:p.id,grp});}
  emit({k:'efx',z:'glacier',x:p.x+c*70,y:p.y+s*70,h:groundH(p.x+c*70,p.y+s*70,ref),a:Math.round(a*1000)/1000,len:L,t:V.time,id:p.id});
}
const PERMA=defSpell(1,{id:'permafrost',v:{time:3,spd:2.25,turn:9,pitch:1.15,ice:5,iceR:50,iceGap:0.07,slow:20,selfSpd:0.3},vn:{time:'บินนาน (วิ)',spd:'ความเร็ว (เท่าของเดิน)',turn:'เลี้ยวไว',pitch:'เงย/ก้มได้สุด (rad)',ice:'พื้นน้ำแข็งอยู่นาน (วิ)',iceR:'พื้นน้ำแข็ง • รัศมี',iceGap:'วางพื้นทุก (วิ)',slow:'ศัตรูบนพื้น • สลอว์ (%)',selfSpd:'เราบนพื้น • เดินเร็วขึ้น (เท่า)'},role:'mobility',n:'Permafrost',ic:'❄️',cd:10,d:'บินพุ่งตามกล้อง 3 วิ เร็ว 2.25 เท่า กดอีกทีหยุด (เงยขึ้น/ก้มลงได้ไว) ทิ้งพื้นน้ำแข็งไว้ตลอดทาง ยืนบนพื้นได้ 5 วิ • อยู่บนพื้นก้มลงไม่ได้ (ขึ้นได้อย่างเดียว) ลงได้ตอนอยู่กลางอากาศ',fx:'ศัตรูบนพื้นน้ำแข็งช้าลง 20% • เราบนพื้นเดินเร็วขึ้น 30%',
  toggle(p){if(p.gl&&p.gl.k===2){glEnd(p,0);return true;}return false;},   // press again = stop (cooldown already running from the cast, user 2026-12-08)
  cast(p,S){if(p.gl||p.esurf)return false;glStart(p,2);}});   // flight (user 2026-12-07, was a big ice circle) — js/09-glide
const CRYO=defSpell(1,{id:'cryoshell',v:{time:5,heal:3.75},vn:{time:'แช่แข็งตัวเองนาน (วิ)',heal:'ฮีลทุก 0.5 วิ'},role:'utility',melee:1,n:'Cryo Shell',ic:'🧊',cd:28,d:'แช่แข็งตัวเอง 5 วิ: อมตะ ล้างดีบัฟทั้งหมด ฮีล 7.5/วิ (ขยับ/ตี/ร่ายไม่ได้ ยกเว้น Frostbite Aura)',fx:'กดซ้ำเพื่อออกก่อนได้ (ฮีลหยุด) • ใช้ได้เฉพาะโหมดประชิด',
  toggle(p){if(p.cryo>0){p.cryo=0;p.inv=0;emit({k:'efx',z:'cryoend',x:p.x,y:p.y,h:p.z+1,id:p.id});return true;}return false;},
  cast(p,S){
    for(const k of ['stun','slowT','chl','chlT','frz','shk','root','sil','fear','bld','mrk','burn','brn','brnT','xb','psn','psnT','heat','fsl','fslT','fslBigT','fslR','fslP','fslUltT','slip'])p[k]=0;
    p.cryo=S.v.time;p.cryoTk=0.5;p.inv=S.v.time;p.shieldOn=false;p.slideT=0;
    emit({k:'efx',z:'cryo',x:p.x,y:p.y,h:p.z+1,id:p.id});
  }});
const FAURA=defSpell(1,{id:'frostaura',retired:1,v:{time:5,r:180,dmg:10},vn:{cast:'ร่าย (วิ ยืนนิ่ง)',time:'อยู่นาน (วิ)',r:'รัศมี',dmg:'ดาเมจทุก 0.5 วิ'},role:'control',melee:1,n:'Frostbite Aura',ic:'🌨️',cd:15,d:'ออร่าเยือกแข็งรอบตัว 5 วิ (รัศมี ~180): 20 ดาเมจ/วิ (ไม่สลอว์)',fx:'ใช้ได้แม้ตอนแช่แข็งตัวเอง • ใช้ได้เฉพาะโหมดประชิด',
  cast(p,S){p.auraT=S.v.time;p.auraTk=0;emit({k:'efx',z:'aura',x:p.x,y:p.y,h:p.z,id:p.id});}});
const MIRROR=defSpell(1,{id:'mirrorlegion',v:{cast:0.8,time:10,xhp:100,dmgMul:2,clone:0.5,heal:15,healAxe:22},vn:{time:'อยู่นาน (วิ)',xhp:'HP เสริม',dmgMul:'ดาเมจเรา (เท่า)',clone:'อาวุธลอย • ดาเมจ (เท่าของเรา)',heal:'ฮีลจังหวะ 3 (ดาบ)',healAxe:'ฮีลจังหวะ 3 (ขวาน)'},role:'ult',n:'Mirror Legion',ic:'⚔️',cd:0,ult:true,d:'เวทโบราณสายน้ำแข็ง: เสกดาบ/ขวานน้ำแข็งลอยเพิ่ม 2 เล่มข้างตัว (รวม 3 เล่ม) 10 วิ (ฟันตามเราทุกครั้ง เล่มละ 50%) + HP เสริม 100 • ดาเมจเรา ×2 • ฟันจังหวะ 3 ฮีล 15 (ขวาน 22)',fx:'ตอนเปิด: ร่ายเรียกอาวุธลอย 2 เล่ม (ไม่มีพุ่งฟันแล้ว)',
  // ร่าย 1 วิ ยืนนิ่ง (ผู้ใช้ 2026-11-14) แล้วค่อยได้อาวุธลอย — ท่าร่ายเลือกจาก SKANIM.mirrorlegion
  cast(p,S){p.mlCast=S.v.cast;p.shieldOn=false;p.fmode=0;emit({k:'efx',z:'mlcast',x:p.x,y:p.y,h:p.z,t:S.v.cast,id:p.id});}});
function mirrorStart(p){
    const V=MIRROR.v;p.mirror=V.time;p.xhp=V.xhp;p.fmode=0;
    p.shieldOn=false;   // ไม่มีพุ่งฟันตอนเปิดแล้ว (ผู้ใช้ 2026-11-14): ร่ายแล้วได้อาวุธลอยเพิ่มอย่างเดียว
    emit({k:'efx',z:'mirror',x:p.x,y:p.y,h:p.z,a:Math.round(p.ang*100)/100,id:p.id});
}
