// =====================================================================
//  สายธรรมชาติ — ป้อมพืช แส้ และการคุ้มครองทีม
// =====================================================================
defSpell(3,{id:'poisondart',ic:'🌱',n:'ป้อมฝักหนาม',role:'utility',cd:10,d:'ปลูกป้อมยิงหนาม 80 HP ยิงไกล 650 อยู่ถาวรจนแตก วางได้ 2 ต้น ยิงเร็วขึ้นเมื่อได้บัฟ',cast:p=>natureCastPlant(p,'turret')});
defSpell(3,{id:'vinelash',ic:'↔',n:'ย้ายพืช',role:'utility',cd:14,d:'ย้ายพืชมาอ้างอิงตำแหน่งเรา ฟื้น HP 50% และบัฟป้อม 4 วิ',cast:natureMovePlants});
defSpell(3,{id:'sporecloud',ic:'🌰',n:'บอลไม้หนาม',role:'control',cd:16,d:'โยนบอลไม้โค้งลงตามจุดเล็ง ไกล 450 ดึงเป้ารอบจุดตกเข้าหาลูก ใส่พิษและสโลว์',cast:natureBall});
defSpell(3,{id:'bloom',ic:'🌸',n:'ดอกบัว',role:'utility',cd:22,d:'วางดอกบัว 100 HP นาน 15 วิ ฮีล 5 ต่อวิ กดซ้ำสลับเป็นบัฟป้อมและเพื่อนตีปกติเร็วขึ้น 30%ในรัศมี 220 หน่วย',toggle:natureLotusToggle,cast:p=>p.bot?natureCastPlant(p,'lotus'):(naturePlants(p,'lotus').length?false:natureAimStart(p,'lotus'))});
defSpell(3,{id:'thornburst',ic:'🪵',n:'กำแพงไม้',role:'control',cd:18,d:'เลือกจุดวางกำแพงไม้ (มี 2 ชาร์จ) กดซ้ายค้างหมุน คลิกยืนยัน 175 HP อยู่ 14 วิ มี 3 โซนที่ติดไฟได้',toggle:p=>{if(p.natAim?.k!=='wall')return false;p.natAim=null;return true;},cast:natureCastWall});
defSpell(3,{id:'worldtree',ic:'🌲',ult:true,cd:0,n:'ต้นไม้โลก',role:'ult',d:'ต้นไม้ 350 HP คุ้มครองทีมในระยะ 500 หน่วย 12 วิ รับดาเมจแทน 65% ฮีลทีม 5 ต่อวิ ทุก 3 วิรากพุ่งใส่ศัตรูในวง 10 ดาเมจ ช้าลง 30% ถ้าต้นแตกจะฮีล 125',cast:natureTree});

// =====================================================================
//  สายคำสาป — ตรามรณะ: ตีตรา (ดาเมจ +25%) → คำสาปทุกชนิดแรงขึ้นกับคนมีตรา → ดูดวิญญาณปิดจบ
// =====================================================================
defSpell(4,{id:'hexmark',role:'builder',n:'ตรามรณะ',ic:'🎯',cd:8,d:'ตีตราเป้าหมาย 5 วิ โดนดาเมจ +12% จากทุกคน และรักษาเลือดได้ครึ่งเดียว',fx:'คำสาปอื่นๆ ของสายนี้แรงขึ้นกับคนมีตรา',
  cast(p,S){shoot(p,'hex',{sp:S.id,dmg:8});},
  hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');addMark(t,5);emit({k:'efx',z:'mark',x:t.x,y:t.y,h:cH(t)+1});}});
defSpell(4,{id:'silencecurse',role:'control',n:'คำสาปปิดปาก',ic:'🤐',cd:8,d:'คำสาปพุ่งตรง ทำให้ร่ายคาถาไม่ได้ 1.6 วิ (ยิงปกติและโล่ยังใช้ได้)',fx:'ใส่คนมีตรา = ปิดปาก 2.2 วิ',
  cast(p,S){shoot(p,'hex',{sp:S.id,dmg:10});},
  hit(pr,t){damage(t,pr.dmg,pr.owner,'proj');addSil(t,t.mrk>0?2.2:1.6);emit({k:'efx',z:'silence',x:t.x,y:t.y,h:cH(t)+1});}});
defSpell(4,{id:'blinddust',role:'control',n:'ผงมืดบอด',ic:'🕶️',cd:16,d:'โปรยผงมืดบอด ณ จุดเล็ง เป้าหมายเล็งไม่แม่น 2 วิ',fx:'คนมีตรา: มืดบอด 2.8 วิ และช้าลงด้วย',
  cast(p,S){
    const q=aimPoint(p,520),qh=surfH(p,q.x,q.y);emit({k:'efx',z:'blind',x:q.x,y:q.y,h:qh+0.8,r:130});
    for(const t of foesIn(p.team,q.x,q.y,130,qh+4,qh-1.5))aoeHit(p,t,4,t=>{const mk=t.mrk>0;addBlind(t,mk?2.8:2.0);if(mk)addSlow(t,0.8,1.5);});
  }});
defSpell(4,{id:'terror',role:'control',n:'ความหวาดกลัว',ic:'😱',cd:14,d:'คลื่นความกลัวรอบตัว ศัตรูวิ่งหนี 1.5 วิ (บังคับทิศเดินเท่านั้น)',fx:'คนมีตรา: กลัว 2.2 วิ • ศัตรูที่กลัวยังร่ายเวทได้',
  cast(p,S){
    emit({k:'efx',z:'terror',x:p.x,y:p.y,h:p.z+1,r:210});
    for(const t of foesIn(p.team,p.x,p.y,210,p.z+5,p.z-2))aoeHit(p,t,6,t=>addFear(t,t.mrk>0?2.2:1.5,p.x,p.y));
  }});
defSpell(4,{id:'soulsiphon',role:'finisher',n:'ดูดวิญญาณ',ic:'🩸',cd:8,d:'ดูดวิญญาณเป้าหมายตรงหน้า (พิสัย 650): คนมีตรา = ดาเมจ 18 + กินตรา + ปิดปาก 1.2 วิ + ฟื้นเลือดเรา',fx:'ไม่มีตรา = ดาเมจแค่ 10 และไม่ฟื้น — ต้องตีตราก่อน',
  cast(p,S){
    const tg=aimTarget(p,650);if(!tg)return false;
    const mk=tg.mrk>0,dm=mk?18:10;
    damage(tg,dm,p.id,'pierce');
    if(mk){tg.mrk=0;addSil(tg,1.2);healT(p,dm*0.4);}
    emit({k:'efx',z:'siphon',x:p.x,y:p.y,h:p.z+1.2,x2:tg.x,y2:tg.y,h2:cH(tg),m:mk?1:0});
  }});
defSpell(4,{id:'darkness',role:'ult',n:'ความมืดมิด',ic:'🌑',cd:0,ult:true,d:'เวทโบราณสายคำสาป: ตีตราทุกคนในวงกว้าง + ปิดปาก + มืดบอด + ชะลอ',fx:'บอสทนได้ แต่ศัตรูทั่วไปหมดทางสู้ — ตามด้วยดูดวิญญาณ',
  cast(p,S){
    emit({k:'efx',z:'curse',x:p.x,y:p.y,h:p.z+1,r:360});
    for(const t of foesIn(p.team,p.x,p.y,360,p.z+6,p.z-3))aoeHit(p,t,20,t=>{addMark(t,6);addSil(t,3);addBlind(t,2.2);addSlow(t,0.55,3);});
  }});

// ---------- สัตว์เวท (minion): AI ฝั่งโฮสต์ ----------
const MIND={
  wolf:{n:'หมาป่าวิญญาณ',hp:24,spd:270,r:16,life:14,max:1},
  sprite:{n:'สไปรท์ไฟ',hp:14,spd:200,r:12,life:12,max:1,fly:true},
  golem:{n:'ยักษ์หิน',hp:75,spd:105,r:30,life:12,max:1},
  wisp:{n:'วิญญาณรักษา',hp:16,spd:230,r:11,life:9,max:1,fly:true}
};
function summonMin(p,type,o){
  const D=MIND[type];o=o||{};
  const mine=G.mins.filter(m=>m.owner===p.id&&m.type===type&&!m.dead);
  if(!o.force&&mine.length>=D.max){mine.sort((a,b)=>a.life-b.life)[0].dead=true;}
  const a=p.ang+rnd(-1,1),m={id:++G.mid,isM:true,type,owner:p.id,team:p.team,x:p.x+Math.cos(a)*70,y:p.y+Math.sin(a)*70,h:D.fly?2.2:0,z:D.fly?2.2:0,r:D.r,hp:D.hp,maxHp:D.hp,spd:D.spd,life:o.life||D.life,cd:1.0+rnd(0,0.3),vx:0,vy:0,stun:0,od:0};
  const q={x:m.x,y:m.y};collideWorld(q,m.r);m.x=q.x;m.y=q.y;
  G.mins.push(m);emit({k:'efx',z:'summon',x:m.x,y:m.y,h:0.6});
  return m;
}
function minTarget(m){
  const own=G.players[m.owner];
  if(own&&own.focusT&&G.time<own.focusUntil&&!own.focusT.dead&&own.focusT.alive!==false&&own.focusT.team!==m.team)return own.focusT;
  let b=null,bd=(m.type==='golem'?520:850)**2;
  for(const t of foesOf(m.team)){const d=(t.x-m.x)**2+(t.y-m.y)**2;if(d<bd){bd=d;b=t;}}
  return b;
}
function minShoot(m,t,type,dmg){
  const pd=PDEF[type],a=Math.atan2(t.y-m.y,t.x-m.x),dd=Math.hypot(t.x-m.x,t.y-m.y)||1,h=(m.h||0)+0.8,vh=(cH(t)+terrT(t.x,t.y)-terrT(m.x,m.y)-h)/(dd/pd.spd);
  G.proj.push({id:++G.pid,type,x:m.x+Math.cos(a)*14,y:m.y+Math.sin(a)*14,h,vh,vx:Math.cos(a)*pd.spd,vy:Math.sin(a)*pd.spd,r:pd.r,dmg,life:pd.life,owner:m.owner,team:m.team,src:'p'});
  emit({k:'cast',t:type,x:m.x,y:m.y,h,a:Math.round(a*100)/100});
}
function updateMins(dt){
  for(const m of G.mins){
    if(m.dead)continue;
    m.life-=dt;if(m.life<=0){m.dead=true;emit({k:'efx',z:'unsummon',x:m.x,y:m.y,h:(m.h||0)+0.6});continue;}
    tickStatus(m,dt);if(m.od>0)m.od-=dt;
    if(m.burn>0){m.burn-=dt;m.bt-=dt;if(m.bt<=0){m.bt=1;damage(m,4,m.burnSrc,'burn');if(m.dead)continue;}}
    m.ox=m.x;m.oy=m.y;
    m.x+=m.vx*dt;m.y+=m.vy*dt;const fr=Math.exp(-5*dt);m.vx*=fr;m.vy*=fr;
    m.cd-=dt;
    if(m.stun>0){m.stun-=dt;continue;}
    const own=G.players[m.owner],spd=m.spd*moveMul(m)*(m.root>0?0:1)*(m.od>0?1.3:1),od=m.od>0?0.7:1;
    const mv=(x,y,k)=>{const dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy)||1;m.x+=dx/d*spd*dt*(k||1);m.y+=dy/d*spd*dt*(k||1);};
    const follow=()=>{if(own&&Math.hypot(own.x-m.x,own.y-m.y)>150)mv(own.x,own.y);};
    if(m.fear>0){mv(m.fearX,m.fearY,-1);}
    else switch(m.type){
      case 'wolf':{
        const tg=minTarget(m);
        if(tg){const d=Math.hypot(tg.x-m.x,tg.y-m.y);if(d>m.r+(tg.r||PR)+8)mv(tg.x,tg.y);else if(m.cd<=0){m.cd=0.9*od;damage(tg,5,m.owner,'melee');emit({k:'claw',x:tg.x,y:tg.y,h:cH(tg),t:'wolf'});}}
        else follow();break;}
      case 'sprite':{
        const tg=minTarget(m);
        if(tg){const d=Math.hypot(tg.x-m.x,tg.y-m.y);if(d>340)mv(tg.x,tg.y);else if(d<220)mv(tg.x,tg.y,-1);if(d<720&&m.cd<=0){m.cd=1*od;minShoot(m,tg,'ember',4);}}
        else follow();
        m.h=2.2+Math.sin(G.time*3+m.id)*0.4;break;}
      case 'golem':{
        const tg=minTarget(m);
        if(tg){const d=Math.hypot(tg.x-m.x,tg.y-m.y);if(d>m.r+(tg.r||PR)+30)mv(tg.x,tg.y);
          if(d<m.r+(tg.r||PR)+90&&m.cd<=0){m.cd=2.2*od;emit({k:'slam',x:m.x,y:m.y,r:100});for(const t of foesIn(m.team,m.x,m.y,100,(m.z||0)+3.5,(m.z||0)-1.5)){damage(t,12,m.owner,'aoe');knock(t,m.x,m.y,350);}}}
        else follow();break;}
      case 'wisp':{
        for(const o2 of G.mins)if(o2!==m&&!o2.dead&&o2.owner===m.owner&&Math.hypot(o2.x-m.x,o2.y-m.y)<230)o2.od=Math.max(o2.od,0.4);
        if(own){const d=Math.hypot(own.x-m.x,own.y-m.y);if(d>110)mv(own.x,own.y);
          if(m.cd<=0){m.cd=1.2*od;for(const q of plist())if(q.team===m.team&&q.alive&&!q.downed&&Math.hypot(q.x-m.x,q.y-m.y)<170){healT(q,2.5);emit({k:'efx',z:'wispheal',x:m.x,y:m.y,h:m.h+0.3,x2:q.x,y2:q.y,h2:(q.z||0)+1.2});}}}
        m.h=2+Math.sin(G.time*2.4+m.id)*0.3;break;}
    }
    const q={x:m.x,y:m.y};collideWorld(q,m.r,m.h>1?5:0);m.x=q.x;m.y=q.y;m.z=m.h;
    if(TERR&&!MIND[m.type].fly)terrMove(m,m.ox,m.oy,0,true);
  }
  G.mins=G.mins.filter(m=>!m.dead);
}
function aimTarget(p,range){
  let best=null,bs=1e9;
  for(const t of foesOf(p.team)){
    const dx=t.x-p.x,dy=t.y-p.y,dd=Math.hypot(dx,dy);if(dd>range||dd<1)continue;
    const da=Math.abs(angDiff(Math.atan2(dy,dx),p.ang));if(da<0.4&&da+dd/4000<bs){bs=da+dd/4000;best=t;}
  }
  return best;
}

// =====================================================================
//  สายอัญเชิญ — สัตว์เวท: เรียกกองทัพ → วิญญาณเสริมพลัง → ระเบิดวิญญาณปิดจบ
// =====================================================================
defSpell(5,{id:'spiritwolf',role:'summon',n:'หมาป่าวิญญาณ',ic:'🐺',cd:14,d:'เรียกหมาป่าวิญญาณ 14 วิ วิ่งไล่กัดศัตรู (มีได้ 1 ตัว เรียกซ้ำจะแทนตัวเก่า)',fx:'เลือดน้อยแต่เร็วมาก',
  cast(p,S){summonMin(p,'wolf');}});
defSpell(5,{id:'firesprite',role:'summon',n:'สไปรท์ไฟ',ic:'🧚',cd:16,d:'เรียกสไปรท์ลอยตามเรา ยิงลูกไฟเล็กใส่ศัตรูทุกวินาที 12 วิ (มีได้ 1 ตัว)',fx:'บินได้ อยู่ห่างศัตรู',
  cast(p,S){summonMin(p,'sprite');}});
defSpell(5,{id:'stonegolem',role:'summon',n:'ยักษ์หิน',ic:'🗿',cd:22,d:'เรียกยักษ์หินตัวหนา 12 วิ ทุบพื้นผลักศัตรูและรับดาเมจแทนเรา (มีได้ 1 ตัว)',fx:'ช้า แต่ตายยาก',
  cast(p,S){summonMin(p,'golem');}});
defSpell(5,{id:'wispheal',role:'utility',n:'วิญญาณพิทักษ์',ic:'💚',cd:18,d:'วิญญาณลอยตามเรา 9 วิ ฟื้นเลือดเรากับเพื่อนใกล้ๆ และ "เสริมพลัง" สัตว์เวทที่อยู่ใกล้ (ตีไว เร็วขึ้น)',fx:'ฆ่าง่าย ต้องคอยปกป้อง',
  cast(p,S){summonMin(p,'wisp');}});
defSpell(5,{id:'soulburst',role:'finisher',n:'ระเบิดวิญญาณ',ic:'💀',cd:10,d:'จุดระเบิดสัตว์เวทของเราทุกตัว: แต่ละตัวระเบิดรอบตัว (หมาป่า 14 / สไปรท์ 12 / ยักษ์ 26) แล้วฟื้นเลือดเราตัวละ 4',fx:'ไม่มีสัตว์เวท = ใช้ไม่ได้ (ไม่เสียคูลดาวน์) • วิญญาณพิทักษ์ระเบิดฟื้นเลือดเพื่อนรอบตัว',
  cast(p,S){
    const mine=G.mins.filter(m=>m.owner===p.id&&!m.dead);if(!mine.length)return false;
    for(const m of mine){
      m.dead=true;emit({k:'efx',z:'soulburst',x:m.x,y:m.y,h:(m.h||0)+0.8,r:110});
      if(m.type==='wisp'){for(const q of plist())if(q.team===p.team&&q.alive&&!q.downed&&Math.hypot(q.x-m.x,q.y-m.y)<170)healT(q,10);}
      else{const dm=({wolf:14,sprite:12,golem:26})[m.type]||12;for(const t of foesIn(p.team,m.x,m.y,110,(m.z||0)+5,(m.z||0)-1.5))aoeHit(p,t,dm,t=>knock(t,m.x,m.y,220));}
      healT(p,4);
    }
  }});
defSpell(5,{id:'legion',role:'ult',n:'กองทัพวิญญาณ',ic:'👻',cd:0,ult:true,d:'เวทโบราณสายอัญเชิญ: เรียกหมาป่า 3 ตัว + สไปรท์ 2 ตัวพร้อมกัน นาน 12 วิ',fx:'ไม่นับรวมโควตาสัตว์เวทปกติ — ตามด้วยระเบิดวิญญาณ',
  cast(p,S){
    for(let i=0;i<3;i++)summonMin(p,'wolf',{force:1,life:12});
    for(let i=0;i<2;i++)summonMin(p,'sprite',{force:1,life:12});
    emit({k:'efx',z:'legion',x:p.x,y:p.y,h:p.z+0.5,r:200});
  }});
// สายฟ้า: ลูกสายฟ้าโดม (ต่อท้ายสุดเพื่อไม่ให้ลำดับ index ของคาถาสายอื่นเลื่อน — kit ที่บันทึกไว้ยังใช้ได้)
const SDOME=defSpell(2,{id:'stormdome',v:{cost:4,godCost:3,range:600,speed:2000,r:120,time:6,tick:10,shockT:.3,aim:.6},vn:{cost:'ใช้ stack',godCost:'ใช้ stack ในร่างเทพ',range:'ระยะยิง',speed:'ความเร็วลูกสายฟ้า',r:'รัศมีโดม',time:'เวลาโดม (วิ)',tick:'ดาเมจทุก 0.5 วิ',shockT:'Shock ต่อจังหวะ (วิ)'},role:'control',n:'ลูกสายฟ้าโดม',ic:'🔵',cd:16,d:'ใช้ 4 stacks: ยิงลูกสายฟ้าตามที่เล็ง • โดนฉากหรือถึงสุดระยะจะกางโดมรัศมี 120 นาน 6 วิ',fx:'ทุก 0.5 วิ ทำ 10 ดาเมจ + Shock • ร่างเทพใช้ 3 stacks และยังใช้ท่าทุบเดิม',
  cast(p,S){
    if(p.sdome||p.dfall||!stSpend(p,stormDomeCost(p)))return false;
    if(!(p.god>0)){p.sdW=SDOME.v.aim;emit({k:'efx',z:'stdomeaim',x:p.x,y:p.y,h:p.z,id:p.id,t:SDOME.v.aim});return;}   // aim, short delay, then the shot (user 2026-11-28)
    const g0=groundH(p.x,p.y,p.z),q=aimPoint(p,S.v.range);
    p.sdome={ph:1,t:.35,g0,H:g0+6,tx:q.x,ty:q.y,god:true};
    p.stS=null;p.hover=0;p.vz=0;p.beam=0;
    emit({k:'efx',z:'sdrise',x:p.x,y:p.y,h:p.z,id:p.id,g:1});
  }});

// ---------- ร่ายคาถา ----------
function castSlot(p,i){
  const S=SPELLS[p.kitIds[i]];if(!S)return false;
  if(p.aug||p.ramp||p.ecb||p.wr||waterCageBusy(p))return false;
  const k=SLOTK[i];
  if(S.toggle&&S.toggle(p)){emit({k:'sk',id:p.id,s:S.id+'_2'});return true;}   // กดครั้งที่ 2 (เช่น Tectonic Crush บีบ) → ท่าร่าย
  if(S.melee&&p.fmode===1)return false;
  if(p.cryo>0&&S.id!=='frostaura')return false;
  if(p.stMarkAim&&S.id==='railgun'){p.stMarkAim=null;emit({k:'efx',z:'stmkx',x:p.x,y:p.y,h:p.z+1.3,id:p.id});return false;}   // Lightning Mark: press again = cancel (no cooldown)
  if(p.nkLV>0)return false;   // Nature Leafveil: no skills (Dash is separate)
  if(p.grT>0||p.dfall||p.sdome||p.stMarkAim||p.slnT>0||p.stPulse>0||p.sdW>0||p.pfW>0||p.pfD||p.pfZ)return false;
  if(p.cd[k]>0||p.sil>0)return false;
  if(p.shieldOn&&p.pathIdx===LIGHTP)return false;   // Crystal Aegis: ระหว่างกางโล่ใช้สกิลไม่ได้
  if(G.mode==='br'&&!(p.unl&&p.unl[BRMAP[k]]))return false;
  if(S.cast(p,S,i)===false){if(S.id!=='crystalbond'){p.cd[k]=0.5;p.cdMax[k]=0.5;}return false;}
  if(!S.cdLater){const cd=(S.cdOf?S.cdOf(p):S.cd)*p.buffs.cdr;   // cdOf: cooldown that depends on the caster state (Pyro dash punch)
   p.cd[k]=cd;p.cdMax[k]=cd;}   // cdLater: the spell starts its own cooldown later (Lightning Mark: on apply)
  if(S.role!=='support')darkReveal(p);
  emit({k:'sk',id:p.id,s:S.skOf?S.skOf(p):S.id,...(S.id==='stormdome'&&p.sdome?.god?{g:1}:null)});   // ภาพ: ท่าร่ายสกิล (js/35 skAnim)
  return true;
}
function castUlt(p){if(NO_ULT||p.kp||p.wr||waterCageBusy(p))return false;   // p.kp = arcade loadout: no personal ult (squad Ultimate Spells instead)
  const S=SPELLS[p.ultId];if(!S||p.ult<100||p.sil>0||p.cryo>0)return false;if(S.cast(p,S)===false)return false;p.ult=Math.max(0,p.ult-100);darkReveal(p);emit({k:'sk',id:p.id,s:S.id});return true;}
