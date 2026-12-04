// ---------- Arcade weapon types (Castle Strike, user 2026-12-04, notes/arcade-strike.md) ----------
// Loadout field wt (js/03 parseKit, 6th number): 0 = element basic attack (PBASIC) • 1 = Laser • 2 = Rapid Bolt.
// Element only gives colour/look: numbers are the same for every element. No ragdoll, no element status.
// Laser: click/hold = short pulse of hitscan ticks (broomBeam with o, js/69) then a short pause.
// Rapid Bolt: hold = auto-fire small fast bolts; heat builds per shot, overheat locks fire until cooled.
const WEAP={
  1:{n:'Laser Pulse',ic:'⚡',d:'ยิงลำแสงเป็นช่วงสั้น 0.4 วิ (4 จังหวะ) แล้วพัก • กดค้าง = ยิงต่อเนื่อง • ถึงทันที ไม่ต้องดักทาง',
     rng:720,dmg:8,w:16,tick:0.1,ticks:4,cd:0.6,br:[300,560]},
  2:{n:'Rapid Bolt',ic:'🔫',d:'กดค้าง = ยิงรัวลูกเล็ก • ร้อนขึ้นทุกนัด ร้อนเต็ม = ยิงไม่ได้ 1.5 วิ • ปล่อยมือ = เย็นลง',
     type:'rbolt',rate:0.14,heat:8,cool:40,coolDelay:0.3,lock:1.5,br:[260,520]},
};
const WEAP_N=['ธาตุ'].concat([1,2].map(i=>WEAP[i].n));
// Element basic attack in arc modes for melee elements (Dark scythe, Nature whip): ranged bolt instead (user 2026-12-05)
let ARCV=false;   // client: current snapshot is an arc mode (set in js/37 render loop) — Dark hides the scythe
const EBA={type:'abolt',rate:0.32,br:[280,560],d:'คลิก/กดค้าง = ยิงลูกเวทสีธาตุ ทุก 0.32 วิ • ดาเมจ 10 • ระยะ ~700 • ไม่ปลิว (ใน Castle Strike แทนเคียว/แส้หนาม)'};
function arcElemBA(p){return !p.wt&&arcMode()&&(p.pathIdx===DARKP||p.pathIdx===NATUREP);}
function elemBoltTick(p,inp,setCd){if(inp.fire&&p.cd.basic<=0){darkReveal(p);shoot(p,EBA.type,{hand:1,pc:p.pathIdx|0});setCd('basic',EBA.rate);}}
// Host: one frame of the weapon (replaces PBASIC tick/shoot when p.wt>0)
function weaponTick(p,inp,dt,setCd){
  const W=WEAP[p.wt];if(!W)return false;
  if(p.wt===1){
    if(p.lzN>0){p.lzT-=dt;if(p.lzT<=0){p.lzT+=W.tick;darkReveal(p);broomBeam(p,{rng:W.rng,dmg:W.dmg,w:W.w,f:p.lzN===W.ticks});p.lzN--;if(p.lzN<=0)setCd('basic',W.cd);}}
    else if(inp.fire&&p.cd.basic<=0){p.lzN=W.ticks;p.lzT=0;emit({k:'cast',t:'bolt',x:p.x,y:p.y,h:p.z+1.4,a:Math.round(p.ang*100)/100,id:p.id});}
    return true;
  }
  if(p.wt===2){
    if(p.whL>0){p.whL-=dt;p.wh=Math.max(0,(p.wh||0)-W.cool*dt);if(p.whL<=0)p.wh=Math.min(p.wh,30);}
    else if(inp.fire&&p.cd.basic<=0){
      darkReveal(p);shoot(p,W.type,{hand:1,pc:p.pathIdx|0,quiet:(p.wsN=(p.wsN|0)+1)%2?1:undefined});   // cast event (pose+sound) every 2nd shot = less net traffic
      setCd('basic',W.rate);p.wh=(p.wh||0)+W.heat;p.whC=W.coolDelay;
      if(p.wh>=100){p.wh=100;p.whL=W.lock;emit({k:'efx',z:'ovht',x:p.x,y:p.y,h:p.z+1.4,id:p.id});}
    }else{p.whC=(p.whC||0)-dt;if(p.whC<=0)p.wh=Math.max(0,(p.wh||0)-W.cool*dt);}
    return true;
  }
  return false;
}
function weaponReset(p){p.lzN=0;p.lzT=0;p.wh=0;p.whL=0;p.whC=0;}
// Name for UI (lobby box / picker)
function wpnName(wt,path){return wt>0?WEAP[wt].n:(path===DARKP||path===NATUREP)?'ลูกเวท'+PATHS[path].n.replace('สาย',''):((PBASIC[path]||{}).n||PATHS[path].n);}
