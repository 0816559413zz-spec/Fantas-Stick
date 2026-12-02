// Builds notes/skill-breakdown.md from game data. Step 1 (export):
//   node tools/headless.js --game --quiet --timeout 120 --eval "await HL.solo({kit:'0'});const S=WD.SPELLS,out=[];const pick=s=>s&&({id:s.id,n:s.n,ult:s.ult?1:0,cd:s.cd,role:s.role,d:s.d,fx:s.fx,shd:s.shd,dsd:s.dsd,v:s.v,vn:s.vn});WD.PATHS.forEach((P,i)=>{if(P.off)return;out.push({cls:P.id,n:P.n,d:P.d,combo:P.combo,v:P.v,vn:P.vn,basic:pick(S['b_'+P.id]),sk:WD.SPELL_LIST.filter(s=>s.path===i).map(pick)})});return {files:{'skills.json':JSON.stringify(out)}}"
// Step 2: node tools/skill-breakdown.js   (TTK numbers below come from notes/balance-ttk.md; update by hand)
const fs=require('fs');const j=JSON.parse(fs.readFileSync('shots/skills.json','utf8'));
const ttk={pyro:5.9,frost:7.2,storm:9.3,nature:7.4,earth:6.0,wind:8.6,water:6.4,light:11.5,darkness:5.8};
const cost={colossus:80,mirrorlegion:100,worldtree:130,wrath:70,dragondeep:90,darkrift:60,eyeofheaven:70,radiantsovereign:130,godlightning:'40 ต่อชาร์จ (เก็บ 2)'};
const role={builder:'สร้างจังหวะ',damage:'ดาเมจ',control:'คุม',utility:'ยูทิลิตี้',support:'ซัพพอร์ต',finisher:'ปิดจ๊อบ',mobility:'เคลื่อนที่',ult:'อัลติ'};
const SH=['frost','light'];   // SHIELD_OFF: only Frost + Light keep a right-click shield
const clean=t=>String(t||'').replace(/\s+/g,' ').trim();
const DEAD=/^(sh|shDelay|shRegen|standOff|punch\w*|rockCd|cb\w*|ramp\w*|slam\w*|boost\w*)$/;const vals=(v,vn,earth,noSh)=>{if(!v)return '';const r=[];for(const k in v){if(earth&&DEAD.test(k))continue;if(noSh&&vn&&/^โล่/.test(vn[k]||''))continue;const x=v[k];if(typeof x!=='number'&&typeof x!=='boolean'&&typeof x!=='string')continue;r.push('| '+((vn&&vn[k])||k)+' | '+x+' |');}return r.length?'\n| ค่า | ตัวเลข |\n|---|---|\n'+r.join('\n')+'\n':'';};
let o='# รายละเอียดสกิลทุกคลาส (ดึงจากข้อมูลในเกม '+new Date().toISOString().slice(0,10)+')\n\nสร้างอัตโนมัติจากข้อมูลในเกม: ข้อความ = ที่ผู้เล่นเห็นในเกม • ตาราง = ตัวเลขจริงในโค้ด (ชื่อค่าแบบในแผงปรับตัวเลข)\nเวลาฆ่า = เป้า 200 HP ยืนนิ่ง ใช้สกิลครบ ไม่ใช้อัลติ (`notes/balance-ttk.md`) • อัลติใช้แต้มตามคลาส (`ULT_COST`)\n\n';
for(const c of j){o+='---\n\n## '+c.n+' ('+c.cls+') — เวลาฆ่า ~'+ttk[c.cls]+' วิ\n\n'+clean(c.d)+'\n\n**คอมโบ:** '+clean(c.combo)+'\n';
  if(c.basic){const b=c.basic;o+='\n### โจมตีปกติ: '+(b.n||'')+'\n\n'+clean(b.d)+'\n';if(b.shd&&SH.includes(c.cls))o+='\n**คลิกขวา/โล่:** '+clean(b.shd)+'\n';if(b.dsd)o+='\n**Dash (Shift):** '+clean(b.dsd)+'\n';}
  o+='\n**ค่าของคลาส (BA/Dash/อื่น ๆ):**\n'+vals(c.v,c.vn,c.cls==='earth',!SH.includes(c.cls));
  for(const s of c.sk){o+='\n### '+(s.ult?'⭐ อัลติ: ':'')+s.n+' (`'+s.id+'`)\n\n';
    o+=(s.ult?'แต้มอัลติ: '+(cost[s.id]||100):'คูลดาวน์ '+s.cd+' วิ')+' • บทบาท: '+(role[s.role]||s.role)+(s.v&&s.v.cost?' • ใช้ '+s.v.cost+' stack':'')+'\n\n'+clean(s.d)+'\n';
    if(s.fx)o+='\n**ผลเพิ่มเติม:** '+clean(s.fx)+'\n';o+=vals(s.v,s.vn);}
  o+='\n';}
fs.writeFileSync('notes/skill-breakdown.md',o.replace(/\n/g,'\r\n'));console.log(o.length);
