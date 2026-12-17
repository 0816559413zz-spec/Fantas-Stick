// ---------- efxFX: ภาพของ event "efx" ทุกคาถา (หนึ่ง case ต่อหนึ่งเอฟเฟกต์) ----------
// efxState: ส่วนที่ไม่ใช่ภาพชั่วคราว (ท่าทาง, ของที่อยู่นาน: สันน้ำแข็ง/คลื่นดาบ/ร่างเงา) — รันทุกครั้งก่อน bind.json
// เพื่อให้ไฟล์เอฟเฟกต์ (assets/fx/frost/*) แทนภาพเดิมได้ทั้งหมดโดยไม่ทำท่า/วัตถุพัง
function efxState(ev){
  const x=ev.x,y=ev.y,o=ev.id!==undefined?PM3.get(ev.id):null;
  switch(ev.z){
    case 'slamgo':if(o){o.slamT=1.5;o.slamA=0;o.slamP=0;}break;
    case 'slam':if(o){o.slamT=0;o.slamP=FSLM.plant;}break;
    case 'gwave':{if(o&&!ev.cl)o.grDown=0.3;if(!(ev.len>0))break;if(o)o.grPt=ev.pt||0;WVV.push({n:ev.n,x,y,a:ev.a,len:ev.len,d:0,pt:ev.pt||0,h:ev.h!==undefined?ev.h:1,gnd:0,m:frostSlashGet()});break;}   // คลื่นดาบบางแบบใหม่ (js/21 frostSlash) แทน fx frost/rend_slash
    case 'gwend':{const w=WVV.find(q=>q.n===ev.n);if(w){w.x=x;w.y=y;w.h=ev.h??w.h;w.hitWall=1;w.d=w.len;}break;}   // คลื่นดาบชนกำแพงกลางอากาศ
    case 'glacier':if(o)o.grUp=0.5;if(ev.len>0)GLV.push(makeGlacier(x,y,ev.a,ev.len,ev.t,H));break;
    case 'mirror':{if(o&&o.mlcCirc){const c=o.mlcCirc;o.mlcCirc=null;later(0.45,()=>fxStop(c));}break;}
    case 'mlcast':if(o){o.mlcT=o.mlcT0=ev.t||1.5;o.mlcU=0;o.mlcN=SKANIM.mirrorlegion;if(o.mlcCirc)fxStop(o.mlcCirc);o.mlcCirc=fxPlay('frost/forge_buff',{x,y,h:H,follow:ev.id});}   // วงเวทใต้เท้าระหว่างร่ายsnd('nova',{x,y,vol:.35});break;   // ไม่มีทางพุ่งฟันแล้ว (ULTV เดิม = เส้นน้ำแข็งตามทางพุ่ง)
    case 'colbolt':if(o)o.colShot=performance.now();break;   // Colossus: เวลาปาล่าสุด → ท่าเหวี่ยงแขนในไฟล์เอฟเฟกต์ (param tw) แม้ bind แบบ replace
    case 'stri':if(o)castStart(o,'',4);break;     // สายฟ้าสามเหลี่ยม = ฟาดไม้จากเหนือหัว
    case 'srail':if(o)skAnim({id:ev.id,s:'railgun_release'});break;
    case 'eaugon':if(o)skAnim({id:ev.id,s:'terraauger'});break;
    case 'eaugfire':if(o)skAnim({id:ev.id,s:'terraauger_release'});break;
    case 'dfboom':if(o&&getKit(ev.id).path===0)skAnim({id:ev.id,s:'dragonfall_land'});break;
  }}
function efxFX(ev){
  if(ev.z?.startsWith('nature_')&&natureEvent(ev))return;
  if(ev.z&&ev.z[0]==='e'&&earthEfx(ev))return;
  if(ev.z&&ev.z[0]==='e'&&ev.z[1]==='b'&&ebEfx(ev))return;   // Earth buff / Boulder Shove (js/47-earth2-view)
  if(ev.z&&ev.z[0]==='r'&&(ev.z[1]==='r'||ev.z[1]==='s')&&earth2Efx(ev))return;   // Rock Ride / Rock Spikes (js/47-earth2-view)
  if(ev.z&&ev.z[0]==='w'&&ev.z[1]==='n'&&windEfx(ev))return;
  if(ev.z&&ev.z[0]==='w'&&ev.z[1]==='t'&&waterEfx(ev))return;
  if(ev.z?.startsWith('dark')&&darknessEfx(ev))return;
  if(ev.z&&ev.z[0]==='s'&&ev.z[1]==='o'&&stormOrbEfx(ev))return;
  if(ev.z&&GL_EV.has(ev.z)&&glEfx(ev))return;   // Fire Dash / Permafrost / Frost Lunge / Sword Guard charge / Glacier Wall (js/72-glide-view GL_EV)
  if(ev.z&&ev.z[0]==='n'&&ev.z[1]==='k'&&nkEfx(ev))return;   // Nature bow kit (js/68-nature-kit-view.js)   // Storm orb kit (js/68-storm-orb-view.js); old sorbXX events fall through
  if(ev.z&&ev.z[0]==='l'&&ev.z[1]==='g'&&lightEfx(ev))return;   // สายแสง (js/68-light-view.js)   // สายน้ำ (js/68-water-view.js)   // สายลม (js/68-wind-view.js)   // สายดิน (js/47-earth-view.js)
  const x=ev.x,y=ev.y,H=ev.h!==undefined?ev.h:1,me=myPos(),near=!me||Math.hypot(x-me.x,y-me.y)<1000;
  switch(ev.z){
    case 'nature_whip_hit':natWhipHit(ev);break;
    case 'swing':{
      const a=ev.a,R=ev.r||120,big=ev.c===2,col=ev.ax?'#e8f8ff':'#cfefff';
      const pts=[[x,y]];if(ev.m){const c=Math.cos(a),s=Math.sin(a);for(const k of [-1,1])pts.push([x+c*30-s*55*k,y+s*30+c*55*k]);}
      pts.forEach(([px,py],i)=>{
        if(big)return;
        // รอยฟันหลัก = ริบบิ้นติดใบดาบ/ขวาน (js/34-frost-view.js) — ไม่มีรอยโค้งนิ่งแล้ว (ผู้ใช้ 2026-10-20: "ต้องตามดาบ")
        if(ev.ax&&!i){for(let j=0;j<7;j++){const an=a+rnd(-0.9,0.9),rr=R*rnd(0.7,1.1);iceChips(px+Math.cos(an)*rr,py+Math.sin(an)*rr,H,2,180,3);}
          burst(px,py,'#eaf8ff',10,R*1.6,0.9,3,{h:H,vh:[0.5,2.5],g:2.4,sh:4,vr:5,c2:'#5ab8ff',a,spread:1});}
        // หมอกเย็นตามแนวฟัน
        if(false)for(let j=0;j<(ev.ax?6:3);j++){const an=a+rnd(-1,1),rr=R*rnd(0.6,1);mistPuff(px+Math.cos(an)*rr,py+Math.sin(an)*rr,Math.max(0.1,H-0.6),{vx:-Math.sin(an)*60,vy:Math.cos(an)*60,vh:0.1,size:ev.ax?2.2:1.5,grow:0.5,life:rnd(0.9,1.4),a:ev.ax?0.4:0.3});}
        for(let j=0;j<(i?0:ev.ax?5:3);j++){   // เอฟเฟกต์ฟันเบาลงมาก เหลือหางดาบเป็นหลัก (ผู้ใช้ 2026-11-15)
const an=a+rnd(-1.05,1.05),rr=R*rnd(0.55,1.05);PARTS.push({x:px+Math.cos(an)*rr,y:py+Math.sin(an)*rr,h:H+(big?rnd(-0.6,1.4):rnd(-0.3,0.5)),vx:Math.cos(an)*rnd(40,140),vy:Math.sin(an)*rnd(40,140),vh:rnd(-0.5,1.5),life:rnd(0.25,0.5),max:0.5,col:j%4===0?'#ffffff':j%4===1?'#e8f8ff':col,size:rnd(1.2,2.4),g:2.5,drag:2.5});}
      });
      if(near&&!big)snd('whoosh',{x,y,vol:0.5});break;}
    case 'iceboom':playFx('ice_impact',x,y,H,{s:ev.r/90,gh:Math.max(0.15,H-1)});smoke(x,y,H,6,'#e8f6ff',1.4,7,ev.r);if(H<1.5)iceBurst(x,y,ev.r*S3*0.85,{life:0.9,hy:0.8});else glacierMist(x,y,ev.r*0.6,8,{h:H-0.5,out:1.5});if(near)snd('break',ev);break;
    case 'slam3':{{const c=Math.cos(ev.a),sn=Math.sin(ev.a),bx=x-c*ev.r*0.8,by=y-sn*ev.r*0.8,col=ev.ax?'#e8f8ff':'#cfefff';const sp=[[bx,by]];if(ev.m)for(const k of [-1,1])sp.push([bx-sn*55*k,by+c*55*k]);
      sp.forEach(([px,py],i)=>{if(!i)playFx('ice_impact',px+c*ev.r*0.8,py+sn*ev.r*0.8,0.5,{s:ev.ax?1.25:0.95});if(!i)iceBurst(px+c*ev.r*0.8,py+sn*ev.r*0.8,(ev.ax?1.4:1.1),{life:0.8,hy:ev.ax?1:0.8,mist:0});if(!i)makeSlash(px,py,0.5,ev.a,(ev.r/0.75)*1.1,true,0.12,col);   /* ทุบ: เหลือชั้นเดียว ไม่มีหมอก (ผู้ใช้ 2026-11-15) */});if(near)snd('whoosh',{x,y,vol:0.6});}
      if(ev.ax){dfCracks(x,y,0.06,ev.r*1.3,'#bfeaff',1.2);mistWave(x,y,ev.r*0.5,18);}
      ICEV.push(makeIceFloor(x,y,ev.r,1.4,1));SHAPES_Q.push({k:'ring',x,y,h:0.15,col:'#bfeaff',s1:ev.r*1.2*S3,life:0.35,op:0.5});burst(x,y,'#dff6ff',36,ev.r*3,0.7,2.8,{h:0.4,vh:[3,9],g:10,sh:4,vr:6,c2:'#4a9ef0'});burst(x,y,'#8fe0ff',10,ev.r*1.6,0.45,4,{h:0.3,vh:[0.5,2],g:1,smoke:true});SHAPES_Q.push({k:'decal',x,y,col:'#e8f6ff',s1:ev.r/24,life:3,op:0.6});FX.flashLight(x,y,1.5,'#8fe0ff',4,16,0.3);if(near){snd('slam',ev);snd('break',{x,y,vol:0.6});shake(ev.id===NET.myId?(ev.ax?7:5):2);}
      if(ev.m){const c=Math.cos(ev.a),s=Math.sin(ev.a);for(const k of [-1,1]){const mx=x-s*55*k,my=y+c*55*k;burst(mx,my,'#dff6ff',20,ev.r*2,0.5,2.4,{h:0.4,vh:[2,6],g:9});ring(mx,my,'#bfeaff',ev.r*0.8,0.3,0.15);}}break;}
    case 'slamgo':foeWarn(ev.id,x,y,FROSTV.slamR,0.4);if(ev.id===NET.myId)camSeq('frostslamgo');burst(x,y,'#dff6ff',16,160,0.4,2,{h:H,g:2});if(near)snd('whoosh',ev);break;
    case 'slam':{fwPlungeIce(x,y,ev.r,ev.ri);const me=ev.id===NET.myId;if(me)camSeq('frostslam');   // plunge (user 2026-12-10): solid ice floor + big edge shards (js/72), and a much heavier impact
      if(me){hitStop(0.13);shake(15);screenFlash('#e8fbff',0.4,0.16);screenKick(1.3);camDip(0.75,0.4);}else if(near)shake(5);   // user 2026-12-10: the sword hitting the floor must hit much harder
      if(impactMe(ev.id,x,y,ev.r||120)){impactFrame(0.9,x,y,1.0,0.12,ev.id);screenRadial(x,y,0.6,0.9,0.4);}   // Impact Standard: caster + the people hit (was everyone near)
      FX.flashSprite(x,y,0.6,'#ffffff',0.22,12,0.07,3.4);FX.flashSprite(x,y,2.5,'#cff6ff',0.18,6,0.05,2.4);FX.flashLight(x,y,1.2,'#9fe8ff',9,32,0.45);
      iceBurst(x,y,1.3,{life:0.6,hy:1.0,mist:0});   // ice bursting up round the sword
      for(let i=0;i<34;i++){const an=i/34*6.283+rnd(-0.08,0.08),sp=rnd(700,1300);PARTS.push({x:x+Math.cos(an)*15,y:y+Math.sin(an)*15,h:rnd(0.1,0.5),vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0,1.5),life:rnd(0.12,0.2),max:0.2,col:i%3?'#dff8ff':'#ffffff',size:rnd(3,5),g:0,drag:5,sh:2});}   // radial speed lines along the floor
      ring(x,y,'#ffffff',ev.r*1.15,0.28,0.25);ring(x,y,'#9ff4ff',ev.r*0.7,0.22,0.2);SHAPES_Q.push({k:'ring',x,y,h:0.2,col:'#e8fbff',s1:ev.r*1.6*S3,life:0.4,op:0.7});
      burst(x,y,'#eef9ff',14,ev.r*4,0.45,2.6,{h:0.15,vh:[0.2,0.8],g:2,smoke:true,grow:1.1});   // snow dust shockwave along the floor
      burst(x,y,'#bff4ff',22,ev.r*2.4,0.8,2.8,{h:0.6,vh:[5,11],g:14,sh:4,vr:8,c2:'#2a86cc'});burst(x,y,'#ffffff',18,ev.r*3,0.45,2.2,{h:0.5,vh:[3,8],g:10,hit:1});   // ice chunks + sparks thrown up
      if(near){snd('slam',ev);snd('impact',{x,y,vol:1});}break;}
    case 'forge':playFx('ice_summon',x,y,H,{s:0.9});forgeRise(x,y);if(near)snd('parry',{x,y,vol:0.5});break;
    case 'fswap':{const o=PM3.get(ev.id);FX.flashSprite(x,y,H,'#dff6ff',0.3,2.2,0.12,2);if(o){o.tip.getWorldPosition(_pw);const t=simOf(_pw);_ev.set(0,-0.66,0);o.armR.localToWorld(_ev);const h=simOf(_ev);
      for(let i=0;i<14;i++){const sx=ev.m?h.x+rnd(-20,20):t.x,sy=ev.m?h.y+rnd(-20,20):t.y,sh=ev.m?h.h+rnd(-0.2,1):t.h,ex=ev.m?t.x:h.x+rnd(-14,14),ey=ev.m?t.y:h.y+rnd(-14,14),eh=ev.m?t.h:h.h+rnd(0,1.1);PARTS.push({x:sx,y:sy,h:sh,vx:(ex-sx)/0.25,vy:(ey-sy)/0.25,vh:(eh-sh)/0.25,life:0.25,max:0.25,col:i%2?'#ffffff':'#bfeaff',size:2,g:0,drag:0});}}
      burst(x,y,ev.m?'#bfeaff':'#ffffff',10,120,0.35,1.8,{h:H,g:0});if(ev.id===NET.myId)snd('ui_click');break;}
    case 'slide':burst(x,y,'#dff6ff',16,200,0.4,2,{h:0.3,vh:[0.5,2],g:3,sh:4,vr:5,c2:'#5ab8ff'});for(let i=0;i<4;i++){const an=i/4*6.283+rnd(-0.2,0.2),r=rnd(12,26);iceBit(_plateG,x+Math.cos(an)*r,y+Math.sin(an)*r,0.1,rnd(0.35,0.55),0.5,rnd(0.35,0.5),{rx:rnd(-0.6,-0.3),ry:-an,life:0.6,up:0.06,down:0.3});}iceChips(x,y,0.3,8,180,4);if(near)snd('whoosh',ev);break;
    case 'ice':
      if(ev.pf)pfPathAdd(ev.o,x,y,ev.h||0,ev.t,ev.r);   // Permafrost: one smooth ice strip per flight (js/19)
      else{const iv=makeIceFloor(x,y,ev.r,ev.t,ev.c,ev.lx,ev.ly,ev.w);if(iv&&iv.g&&ev.h)iv.g.position.y+=ev.h;ICEV.push(iv);}
      if(ev.c)ZV.push({x,y,r:ev.r,t:ev.t,kind:'icering',col:'#8fe0ff',file:null});   // Permafrost: ไม่ใช้ไฟล์โซนเงาวาว (ผู้ใช้ 2026-11-15: สะท้อนแสงเกิน)
      else if(Math.random()<0.5)burst(x,y,'#ffffff',3,60,0.4,1.4,{h:0.2,g:0});
      break;
    case 'perma':for(let k=0;k<5;k++)later(k*0.07,()=>ring(x,y,k%2?'#ffffff':'#bfeaff',ev.r*(0.25+k*0.19),0.45,0.12));playFx('ice_big',x,y,0.6,{s:1.3});iceBurst(x,y,2.6,{life:1.5,hy:0.9,mist:24});mistArea(x,y,ev.r*0.9,6,{rate:6});iceCircle(x,y,ev.r*S3,6);
      later(0.15,()=>{dfCracks(x,y,0.06,ev.r*0.9,'#bfeaff',1.6);});later(0.3,()=>iceRing(x,y,ev.r,22,0.55,5.6,{up:0.25,down:0.4}));FX.flashLight(x,y,1,'#8fe0ff',5,22,0.4);if(near)snd('nova',{x,y,vol:0.6});break;
    case 'cryo':playFx('ice_summon',x,y,H,{s:1.1});iceBurst(x,y,1.4,{h:Math.max(0,H-1),life:0.9,hy:1.1,mist:12});iceRing(x,y,24,8,0.6,0.5,{up:0.2,down:0.25});if(near)snd('break',ev);break;
    case 'cryoend':playFx('ice_big',x,y,H,{s:0.8});smoke(x,y,H,10,'#eef8ff',1,7,60);if(near)snd('break',ev);break;
    case 'auhit':burst(x,y,'#dff6ff',5,90,0.3,1.4,{h:H,vh:[0,2],g:5});if(Math.random()<0.5)iceChips(x,y,H,2,70,2);break;
    case 'aura':ring(x,y,'#bfeaff',180,0.4,0.2);smoke(x,y,H+0.6,14,'#eef8ff',0.9,8,140);for(let i=0;i<20;i++){const an=i/20*6.283;PARTS.push({x,y,h:H+rnd(0.3,1.8),vx:Math.cos(an)*200-Math.sin(an)*120,vy:Math.sin(an)*200+Math.cos(an)*120,vh:rnd(0,1),life:0.5,max:0.5,col:i%2?'#ffffff':'#cfefff',size:2,g:0,drag:2});}if(near)snd('push',{x,y,vol:0.4});break;
    case 'grcharge':if(ev.m){playFx('ice_charge',x,y,H);if(near)snd('buff',ev);}break;   // โหมดประชิดไม่ชาร์จแล้ว
    case 'gwave':{if(ev.cl)break;const c=Math.cos(ev.a),sn=Math.sin(ev.a);if((ev.pt||0)<=0.05)makeSlash(x-c*20,y-sn*20,0.4,ev.a,85,true,0.1,'#cfefff');   // ground slash mark only when slashing at the ground (user 2026-11-23)
      burst(x+c*40,y+sn*40,'#dff6ff',30,320,0.4,2.4,{h:0.6,vh:[1,5],g:6,a:ev.a,spread:0.7});FX.flashLight(x,y,1.2,'#8fe0ff',5,14,0.25);}if(near){snd('whoosh',ev);snd('slam',{x,y,vol:0.4});}break;
    case 'glacier':playFx('ice_impact',x,y,0.8,{s:1});if(near){snd('break',ev);shake(5);}break;
    case 'mirror':if(near){snd('nova',{x,y,vol:0.7});shake(2);}break;   // ไม่มีน้ำแข็งที่พื้นแล้ว (ผู้ใช้ 2026-11-14) — ดาบแยก 3 เล่ม = frostMlCast
    case 'mirrorend':burst(x,y,'#dff6ff',40,200,0.5,2,{h:H,g:3});break;
    // ----- สายไฟ (ออกแบบโดยผู้เล่น) -----
    case 'dfrise':
      for(let i=0;i<60;i++){const an=rnd(0,6.283),r=rnd(4,30);PARTS.push({x:x+Math.cos(an)*r,y:y+Math.sin(an)*r,h:H+0.05,vx:Math.cos(an)*rnd(10,60),vy:Math.sin(an)*rnd(10,60),vh:rnd(7,13),life:rnd(0.35,0.55),max:0.55,col:i%3===0?'#fff0b0':i%3===1?'#ffb347':'#ff5a1a',size:rnd(2.6,4.4),g:-2,drag:2,grow:0.7});}
      for(let i=0;i<20;i++)PARTS.push({x:x+rnd(-10,10),y:y+rnd(-10,10),h:H+0.2,vx:rnd(-40,40),vy:rnd(-40,40),vh:rnd(9,15),life:rnd(0.4,0.7),max:0.7,col:'#fff0b0',size:1.4,g:4,drag:1});
      ring(x,y,'#ff8a2a',55,0.35,H+0.1);smoke(x,y,H+0.1,8,'#3a2a24',0.9,6,80);FX.flashLight(x,y,H+0.5,'#ff8a3a',4,12,0.3);if(near){snd('cast_fire',ev);snd('whoosh',{x,y,vol:0.6});}break;
    // ----- สายฟ้า (ผู้เล่นออกแบบ) — สายฟ้าหนาเหลืองแกนขาว -----
    case 'stgain':burst(x,y,(ev.g?'#23d9ff':'#ffd000'),10,120,0.35,2,{h:H,vh:[0,3],g:0});if(ev.id===NET.myId)snd('buff',{x,y,vol:0.5});break;
    case 'nostack':if(ev.id===NET.myId){floatText(x,y,'Lightning stack ไม่พอ (ต้องการ '+ev.n+')',(ev.g?'#8feeff':'#ffe27a'),16,H);snd('ui_click');}break;
    case 'stri':{const a=ev.a,c=Math.cos(a),sn=Math.sin(a);
      for(let i=0;i<7;i++){const f=rnd(40,250),l=rnd(-1,1)*60*f/250,px=x+c*f-sn*l,py=y+sn*f+c*l;later(i*0.022,()=>{tbolt(px+rnd(-15,15),py+rnd(-15,15),H+10,px,py,H+0.1,0.2,0,0.26,1);burst(px,py,'#ffd000',8,170,0.3,2.2,{h:H+0.2,vh:[1,5],g:6});burst(px,py,'#ffffff',3,120,0.2,1.6,{h:H+0.2,vh:[1,4],g:6});burst(px,py,'#9fd8ff',3,140,0.25,1.6,{h:H+0.2,vh:[1,4],g:6});});}
      FX.flashLight(x+c*140,y+sn*140,H+2,'#ffd23a',5,16,0.25);if(near){snd('zap',ev);snd('boom',{x,y,vol:0.3});}break;}
    case 'sdash':{   // ผู้ใช้ 2026-11-12: ไม่มีแฟลชตอนพุ่ง (เดิมลูกแสงขาวบังตัว)
      ring(x,y,(ev.g?'#23d9ff':'#ffd000'),40,0.2,H-0.9);burst(x,y,(ev.g?'#23d9ff':'#ffd000'),16,200,0.25,2.2,{h:H-0.8,vh:[0,3],g:2});burst(x,y,'#ffffff',8,150,0.2,1.8,{h:H-0.8,g:2});if(near)snd('dash',ev);break;}
    case 'sdashe':{(ev.g?tboltB:tbolt)(x,y,H,ev.x2,ev.y2,H,0.22,0,0.11,2);(ev.g?tboltB:tbolt)(x,y,H+rnd(-0.5,0.5),ev.x2,ev.y2,H+rnd(-0.5,0.5),0.16,0,0.06,1);
      const L=Math.hypot(ev.x2-x,ev.y2-y)||1;for(let d=0;d<L;d+=30)PARTS.push({x:x+(ev.x2-x)*d/L+rnd(-6,6),y:y+(ev.y2-y)*d/L+rnd(-6,6),h:H+rnd(-0.5,0.6),vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(-0.5,1),life:rnd(0.18,0.3),max:0.3,col:ev.g?'#23d9ff':'#ffd000',size:rnd(1.2,2),g:0});
      burst(ev.x2,ev.y2,(ev.g?'#23d9ff':'#ffd000'),10,160,0.25,2,{h:H,g:1});break;}
    case 'sdhit':{if(ev.mark){FX.flashSprite(x,y,H,'#34ddff',0.26,1.25,0.1,1.1);FX.flashLight(x,y,H,'#41dfff',1.2,6,0.13);}
      else{FX.flashSprite(x,y,H,(ev.g?'#38dfff':'#ffd23a'),0.18,0.8,0.08,1);FX.flashLight(x,y,H,(ev.g?'#38dfff':'#ffd23a'),1.2,6,0.12);}
      for(let i=0;i<7;i++){const an=rnd(0,6.283);(ev.g?tboltB:tbolt)(x,y,H,x+Math.cos(an)*rnd(35,60),y+Math.sin(an)*rnd(35,60),H+rnd(-0.8,0.8),0.14,0,0.12);}
      burst(x,y,(ev.g?'#23d9ff':'#ffd000'),22,320,0.3,2.4,{h:H,vh:[-1,4],g:3});burst(x,y,'#9fd8ff',8,220,0.25,1.8,{h:H,g:3});if(near)snd('zap',ev);break;}
    case 'ston':FX.flashSprite(x,y,H+1.2,'#fff7c0',0.3,1.4,0.12,1.2);   /* ไม่มีฟ้าผ่าใส่ตัวเองตอนกางโล่ (ผู้ใช้ 2026-11-16) */FX.flashLight(x,y,H+2,'#ffd23a',2.5,12,0.25);ring(x,y,'#ffd000',60,0.3,H+0.1);if(near){snd('zap',ev);shake(2);}break;
    case 'sthit':{const a=ev.sx!==undefined?Math.atan2(ev.sy-y,ev.sx-x):rnd(0,6.283),q=shellPt(x,y,H,30,a,rnd(-0.3,0.5));
      STHIT[ev.id]=[performance.now(),a];if(fxLoopName('stsh_hit'))fxPlay(fxLoopName('stsh_hit'),{x,y,h:Math.max(0,H-1.2),follow:ev.id,aim:false});   // โดนแล้ว = ระลอกแสงวิ่งบนโดม ไม่มีสายฟ้าแลบ (ผู้ใช้ 2026-11-16)
      burst(q[0],q[1],'#ffd000',8,160,0.25,1.6,{h:q[2],g:2});if(near)snd('zap',{x,y,vol:0.5});break;}
    case 'stbash':STBASH[ev.id]=[performance.now(),(ev.a||0)+Math.PI,1];if(ev.t!==undefined)STBASH[ev.t]=[performance.now(),ev.a||0,0.8];break;   // เรา: ถูกดันถอยหลัง • คนโดน: ถูกดันไปทางที่เราพุ่ง   // ภาพ = assets/fx/storm/shield_bash (bind efx:stbash)
    case 'stoff':burst(x,y,'#ffd000',10,100,0.3,1.8,{h:H+1,g:1});break;
    case 'stblast':{const R=ev.r;
      for(let k=0;k<4;k++)later(k*0.03,()=>{const rr=30-k*6;for(let j=0;j<4;j++){const a1=rnd(0,6.283),e1=rnd(-0.8,1),q=shellPt(x,y,H+1.15,rr,a1,e1),q2=shellPt(x,y,H+1.15,rr,a1+rnd(0.6,1.4),e1);tbolt(q[0],q[1],q[2],q2[0],q2[1],q2[2],0.06,0,0.1);}});
      later(0.13,()=>{ring(x,y,'#ffd000',R,0.35,H+0.1);ring(x,y,'#ffffff',R*0.6,0.25,H+0.1);SHAPES_Q.push({k:'ringv',x,y,h:H+1.1,col:'#ffd23a',s1:R*S3*1.1,life:0.3});
        for(let i=0;i<12;i++){const an=i/12*6.283+rnd(-0.2,0.2);tbolt(x,y,H+1.1,x+Math.cos(an)*R*rnd(0.8,1.05),y+Math.sin(an)*R*rnd(0.8,1.05),H+rnd(0.2,1.4),0.25,0,0.18,1);}
        burst(x,y,'#ffd000',40,R*2.2,0.4,2.4,{h:H+1,vh:[0,4],g:2});burst(x,y,'#9fd8ff',12,R*1.8,0.35,2,{h:H+1,vh:[0,3],g:2});FX.flashSprite(x,y,H+1.1,'#fff7c0',0.5,2.4,0.15,1.8);FX.flashLight(x,y,H+1.5,'#ffd23a',3,16,0.3);
        if(near){snd('boom',ev);snd('zap',ev);shake(5);}});
      if(ev.n)floatText(x,y,'⚡'+ev.n,'#fff27a',18,H+2.6);break;}
    case 'slup':if(near)snd('cast_ebolt',ev);break;
    case 'sline':{
      const a=ev.a,c=Math.cos(a),sn=Math.sin(a),L=ev.len,g=ev.g,bolt=g?tboltB:tbolt;
      const col=g?'#39dcff':'#ffe91a';
      FX.flashSprite(x+c*19,y+sn*19,H,col,.14,.8,.1,1.2);   // round 2: smaller flash (bloomed into a white column)
      const pts=[];
      const n=Math.max(2,Math.ceil(L/32));
      for(let i=0;i<=n;i++){
        const d=L*i/n,w=i&&i<n?rnd(-16,16):0;
        const px=x+c*d-sn*w,py=y+sn*d+c*w;
        pts.push(new THREE.Vector3(tx(px),H+GY(px,py)+(i&&i<n?rnd(-.32,.32):0),tz(py)));
      }
      if(L>0)for(let i=1;i<pts.length;i++){
        const j=i,from=Math.max(0,j-3);
        later(ev.T*j/n,()=>{
          const path=pts.slice(from,j+1);
          if(g)stormDomePath(path,.14,.11,.045,.3,true);
          else tboltP(path,.14,.11,.045).gk=.28;   // thinner, low glow: reads as a line, no white smear
        });
      }
      for(let i=2;i<n;i+=3)later(ev.T*i/n,()=>{
        const d=L*i/n,px=x+c*d,py=y+sn*d,side=i%2?1:-1;
        bolt(px,py,H,px+c*38-sn*20*side,py+sn*38+c*20*side,H+rnd(-.5,.55),.16,i%2?'#9fd8ff':0,.06,1);
      });
      if(near){snd('zap',ev);if(ev.id===NET.myId)shake(2.3);}break;}
    case 'stlinehit':{
      const bolt=ev.g?tboltB:tbolt;
      FX.flashSprite(x,y,H,ev.g?'#70f5ff':'#fff027',.22,1.05,.18,1.2);
      for(let i=0;i<8;i++){
        const a=i*2.39996,r=rnd(14,37);
        bolt(x,y,H+rnd(-.45,.45),x+Math.cos(a)*r,y+Math.sin(a)*r,H+rnd(-.85,.62),rnd(.33,.59),i%3===1?'#9fd8ff':0,.085,2);
      }break;}
    case 'stpulse':
      stormPulseBurst(ev);
      if(near){snd('zap',ev);shake(3.2);}break;
    case 'stdomeaim':stormDomeAim(ev);break;
    case 'stallymark':{
      const o=PM3.get(ev.id);
      if(o){o.caN=ev.ally?'storm_study_send':'storm_study_self';o.caT=0;o.cpT=0;}
      if(ev.ally)(ev.g?tboltB:tbolt)(x,y,H,ev.x2,ev.y2,ev.h2,.16,0,.10,1);
      if(near)snd('zap',ev);
      break;}
    case 'stallyburst':stormAllyBranchFx(ev);if(near){snd('zap',ev);shake(2.2);}break;
    case 'stzap':{   // Lightning Mark tick: a brighter yellow 3D bolt to each enemy hit
      for(const [X,Y,Hh] of ev.hits||[]){smkBolt(x,y,H,X,Y,Hh,.14,.026);FX.flashSprite(X,Y,Hh,'#ffd21a',.16,.6,.1,1.1);}
      if(near)snd('zap',ev);break;}
    case 'stdomeshot':{
      stormDomeMuzzle(ev,near);
      const g=new THREE.Group(),core=new THREE.Sprite(glowMat('#ffffff',2.4)),halo=new THREE.Sprite(glowMat('#ffe600',2.3));
      core.scale.setScalar(.6);halo.scale.setScalar(1.9);g.add(halo,core);g.position.set(tx(x),H+GY(x,y),tz(y));scene.add(g);
      SBV.push({g,x,y,h:H,x2:ev.x2,y2:ev.y2,h2:ev.h2,t:0,max:ev.t,R:13});
      if(near)snd('whoosh',ev);
      break;}
    case 'stdomefield':stormReworkField(ev,false);if(near)snd('zap',ev);break;
    case 'ssiph':{const T=ev.tg||[];
      // ผู้ใช้ 2026-10-23: ใช้ตัวเลือกรอบ 3 แบบ 1 (เทสลา) แต่สีเหลือง — ส่วนต่อศัตรู (siphon_y ยืดตามระยะ) + ส่วนรอบตัวเรา (siphon_yself)
      for(const t of T){const d=Math.hypot(x-t[0],y-t[1]);if(d>20)fxPlay('storm/siphon_y',{x:t[0],y:t[1],h:t[2],a:Math.atan2(y-t[1],x-t[0]),p:{len:d/20}});}
      if(T.length)fxPlay('storm/siphon_yself',{x,y,h:H});
      if(near)snd('zap',ev);if(ev.id===NET.myId&&T.length)snd('buff');break;}
    case 'sorbon':burst(x,y,(ev.g?'#23d9ff':'#ffd000'),20,140,0.4,2.2,{h:H,g:0});FX.flashLight(x,y,H,(ev.g?'#38dfff':'#ffd23a'),3,10,0.25);if(ev.id===NET.myId)snd('buff');break;
    case 'sorbgo':if(ev.T){const o=PM3.get(ev.id);for(let i=0;i<(ev.n||1);i++){let s=[x+(i%2?40:-40),y,H];const sl=o&&o.sOrbs&&o.sOrbs[i%2];if(sl&&sl.parent){sl.getWorldPosition(_tw);const q=simOf(_tw);s=[q.x,q.y,q.h];}
        const fx=fxPlay('storm/orb_fly',{x:s[0],y:s[1],h:s[2],pal:ev.g?'stormCyan':undefined});SBV.push({fx,s,tg:ev.tg,x2:ev.x2,y2:ev.y2,t:0,max:ev.T+i*0.08});}if(near)snd('whoosh',ev);break;}
      for(let i=0;i<(ev.n||1);i++){const g=new THREE.Group(),a1=new THREE.Sprite(glowMat((ev.g?'#38dfff':'#ffd23a'),1.6)),a2=new THREE.Sprite(glowMat('#ffffff',3.2));a1.scale.setScalar(0.85);a2.scale.setScalar(0.32);g.add(a1,a2);scene.add(g);SBV.push({g,x:x+(i?40:-40),y,h:H,x2:ev.x2,y2:ev.y2,h2:0.6,t:0,max:0.18,R:8});}
      if(near)snd('whoosh',ev);break;
    case 'sorbhit':ring(x,y,(ev.g?'#23d9ff':'#ffd000'),60,0.3,0.15);for(let i=0;i<5;i++){const an=rnd(0,6.283);(ev.g?tboltB:tbolt)(x,y,H,x+Math.cos(an)*rnd(40,65),y+Math.sin(an)*rnd(40,65),H+rnd(-0.4,0.8),0.18,0,0.13);}
      burst(x,y,(ev.g?'#23d9ff':'#ffd000'),22,240,0.35,2.4,{h:H,vh:[1,5],g:5});burst(x,y,'#ffffff',8,180,0.25,1.8,{h:H,g:5});FX.flashSprite(x,y,H,'#ffffff',0.4,2.2,0.12,2.2);FX.flashLight(x,y,H+1,(ev.g?'#38dfff':'#ffd23a'),5,14,0.25);if(near){snd('zap',ev);shake(2);}break;
    case 'sorboff':burst(x,y,(ev.g?'#23d9ff':'#ffd000'),8,80,0.3,1.6,{h:H,g:0});break;
    case 'sbow':stormBowFx(ev);break;
    case 'ssta':stormStaffCast(ev);break;
    case 'sswing':stormStaffSwing(ev);break;
    case 'smark':{stormMarkSet(ev.id,ev.n|0,ev.prime,ev.g);for(let i=0;i<(ev.n|0);i++){const an=i*2.094+.5;(ev.g?tboltB:tbolt)(x+Math.cos(an)*14,y+Math.sin(an)*14,H+.26,x+Math.cos(an)*18,y+Math.sin(an)*18,H-.3,.20,i?'#9fd8ff':0,.065,0);}
      ring(x,y,(ev.g?'#23d9ff':'#ffd000'),26+(ev.n|0)*6,.25,.1);if(near)snd('zap',{x,y,vol:.35});break;}
    case 'smkboom':stormWaveBurst(ev,H);if(near){snd('zap',ev);shake(1.4);}break;
    case 'smkoff':stormMarkClear(ev.id);break;
    case 'sbowfail':burst(x,y,'#7df2ff',10,60,.3,1.8,{h:H});if(near)snd('dismount',ev);break;
    case 'srailc':if(near)snd('cast_ebolt',ev);break;
    case 'srail':{const a=ev.a,c=Math.cos(a),sn=Math.sin(a),L=ev.len,ex=x+c*L,ey=y+sn*L;
      const b1=stBeam(x,y,H,a,L,0.2,'#ffffff',1,true);stFade(b1,0.28);const b2=stBeam(x,y,H,a,L,0.42,(ev.g?'#23d9ff':'#ffd000'),0.85,true);stFade(b2,0.32);const b3=stBeam(x,y,H,a,L,0.8,(ev.g?'#089de0':'#ffc800'),0.18);stFade(b3,0.35);STV[STV.length-1].grow=0.7;
      // สายฟ้าเกลียวพันรอบลำ
      for(let k=0;k<3;k++){const P=[],ph=k*2.09;for(let i=0;i<=24;i++){const d=L*i/24,an=ph+i*0.9;_tw.set(tx(x+c*d-sn*Math.cos(an)*12),H+Math.sin(an)*0.6+GY(x+c*d,y+sn*d),tz(y+sn*d+c*Math.cos(an)*12));P.push(_tw.clone());}if(ev.g)stormDomePath(P,0.3,0.1,0.06,1,true);else tboltP(P,0.3,0.1,0.06);}
      for(let d=20;d<L;d+=20){PARTS.push({x:x+c*d+rnd(-10,10),y:y+sn*d+rnd(-10,10),h:H+rnd(-0.4,0.4),vx:rnd(-70,70),vy:rnd(-70,70),vh:rnd(-1,2),life:rnd(0.3,0.6),max:0.6,col:Math.random()<0.6?(ev.g?'#23d9ff':'#ffd000'):Math.random()<0.5?'#ffffff':'#9fd8ff',size:rnd(2,3.4),g:1});}
      // แรงปะทะปลายลำ
      FX.flashSprite(ex,ey,H,'#ffffff',0.5,3.9,0.18,2.2);FX.flashSprite(ex,ey,H,(ev.g?'#38dfff':'#ffd23a'),0.6,5.5,0.32,2);FX.flashLight(ex,ey,H,(ev.g?'#38dfff':'#ffd23a'),5.2,20,0.35);
      for(let i=0;i<9;i++){const an=rnd(0,6.283);(ev.g?tboltB:tbolt)(ex,ey,H,ex+Math.cos(an)*rnd(40,80),ey+Math.sin(an)*rnd(40,80),H+rnd(-1,1.2),0.22,0,0.16,1);}
      burst(ex,ey,(ev.g?'#23d9ff':'#ffd000'),36,360,0.45,2.6,{h:H,vh:[-1,6],g:4});burst(ex,ey,'#9fd8ff',12,260,0.35,2,{h:H,g:4});
      FX.flashSprite(x+c*45,y+sn*45,H,'#ffffff',0.3,2.2,0.1,2.5);FX.flashLight(x+c*60,y+sn*60,H,(ev.g?'#38dfff':'#ffd23a'),4,12,0.25);
      if(near){snd('boom',ev);snd('zap',ev);shake(5);}break;}
    case 'tswarn':{const g=makeDfCircle(true),R=ev.r*S3;g.visible=true;g.position.set(tx(x),H+0.07+GY(x,y),tz(y));g.scale.set(R,1,R);if(ev.g)stormCircleCyan(g);else g.userData.mats[0].color.set('#ffd000');TSV.push({g,age:0,i:ev.i,tgt:null});if(near)snd('cast_ebolt',ev);break;}
    case 'tsmv':{const v=TSV.find(q=>q.i===ev.i);if(v)v.tgt=[x,y,H];break;}
    case 'tstrike':{const R=ev.r;for(let i=0;i<3;i++)(ev.g?tboltB:tbolt)(x+rnd(-14,14),y+rnd(-14,14),H+15,x+rnd(-6,6),y+rnd(-6,6),H+0.1,0.22,0,0.24,2);   // ผู้ใช้ 2026-11-12: ไม่ขาวจ้าทั้งจอ — เส้นบางลง แฟลชเล็ก สี ไม่มีแฟลชขาว ไฟจุดอ่อนลง
      FX.flashSprite(x,y,H+0.6,(ev.g?'#38dfff':'#ffd23a'),0.32,2.2,0.18,1.4);FX.flashLight(x,y,H+3,(ev.g?'#38dfff':'#ffd23a'),2.2,12,0.24);
      ring(x,y,(ev.g?'#23d9ff':'#ffd000'),R*1.3,0.3,H+0.1);ring(x,y,'#ffffff',R*0.7,0.2,H+0.1);
      SHAPES_Q.push({k:'decal',x,y,col:'#1a1408',s1:R*0.06,life:4,op:0.5});for(let k=0;k<14;k++)PARTS.push({x,y,h:H+0.1,vx:rnd(-160,160),vy:rnd(-160,160),vh:rnd(3,7),life:.45,max:.45,col:k%2?'#9a8a70':(ev.g?'#7feaff':'#ffe27a'),size:rnd(1.5,2.6),g:10,drag:1});   // impact: รอยไหม้ + เศษพื้น
      {const me2=myPos();if(me2&&Math.hypot(x-me2.x,y-me2.y)<700)shake(3.2);}
      for(let i=0;i<6;i++){const an=rnd(0,6.283);(ev.g?tboltB:tbolt)(x,y,H+0.15,x+Math.cos(an)*R*rnd(0.9,1.5),y+Math.sin(an)*R*rnd(0.9,1.5),H+0.1,0.2,0,0.12);}
      burst(x,y,(ev.g?'#23d9ff':'#ffd000'),34,R*4,0.45,2.4,{h:H+0.3,vh:[2,8],g:8});burst(x,y,'#ffffff',14,R*3,0.3,2,{h:H+0.3,vh:[2,7],g:8});burst(x,y,'#9fd8ff',10,R*3,0.35,1.8,{h:H+0.3,vh:[1,5],g:6});
      SHAPES_Q.push({k:'decal',x,y,col:'#000000',s1:R/36,life:3,op:0.35});
      if(near){snd('zap',ev);snd('boom',{x,y,vol:0.5});shake(3);}break;}
    case 'sdrise':for(let i=0;i<(ev.tail?2:4);i++)(ev.g?tboltB:tbolt)(x+rnd(-20,20),y+rnd(-20,20),H+0.1,x+rnd(-6,6),y+rnd(-6,6),H+(ev.tail?1.8:7),0.28,0,0.22,1);
      for(let i=0;i<(ev.tail?18:40);i++){const an=rnd(0,6.283),r=rnd(4,30);PARTS.push({x:x+Math.cos(an)*r,y:y+Math.sin(an)*r,h:H+0.05,vx:Math.cos(an)*rnd(10,60),vy:Math.sin(an)*rnd(10,60),vh:rnd(7,13),life:rnd(0.35,0.55),max:0.55,col:i%3===0?'#ffffff':i%3===1?(ev.g?'#23d9ff':'#ffd000'):'#9fd8ff',size:rnd(2.4,4),g:-2,drag:2});}
      ring(x,y,(ev.g?'#23d9ff':'#ffd000'),55,0.35,H+0.1);FX.flashLight(x,y,H+0.5,(ev.g?'#38dfff':'#ffd23a'),ev.tail?2:4,12,0.3);if(near){snd('zap',ev);snd('whoosh',{x,y,vol:0.6});}break;
    case 'sdball':{
      const h2=ev.h2??0;
      const caster=PM3.get(ev.id);
      let sx=x,sy=y,sh=H;
      if(caster?.tip){
        const q=simOf(caster.tip.getWorldPosition(_pw)),h=q.h-GY(q.x,q.y);
        if(Math.hypot(q.x-x,q.y-y)<75&&Math.abs(h-H)<2){sx=q.x;sy=q.y;sh=h;}
      }
      const power=ev.power??1,g=new THREE.Object3D(),length=lerp(0.75,DOME_SPEAR_LEN,power);
      g.position.set(tx(sx),sh+GY(sx,sy),tz(sy));
      const end=new THREE.Vector3(tx(ev.x2),h2+GY(ev.x2,ev.y2),tz(ev.y2));
      const axis=end.clone().sub(g.position).normalize();
      g.quaternion.setFromUnitVectors(_spearUp,axis);
      g.position.addScaledVector(axis,-length*0.5);
      SBV.push({g,power,length,axis,start:g.position.clone(),end,t:0,max:0.3,owner:ev.id});
      if(near)snd('whoosh',ev);break;}
    case 'sdpop':{
      const R=ev.r,power=ev.power,size=lerp(0.6,1,power);
      FX.flashSprite(x,y,H+0.5,'#fff7d3',0.45,4.5*size,0.23,1.8);
      FX.flashLight(x,y,H+0.6,'#ffd23a',2.5*size,12,0.24);
      ring(x,y,'#ffd561',R,0.28,H+0.07);
      burst(x,y,'#ffcc43',Math.round(28*size),R*1.7,0.33,1.8,{h:H+0.25,vh:[1,4],g:5});
      if(near){snd('boom',{x,y,vol:0.52});shake(2*size);}break;}
    case 'sdome':{const R=ev.r*S3,m=new THREE.Mesh(new THREE.SphereGeometry(R,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({color:hdr('#ffd23a',1.2),transparent:true,opacity:0.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
      const w=new THREE.Mesh(new THREE.SphereGeometry(R*1.01,14,6,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffd000',wireframe:true,transparent:true,opacity:0.45,depthWrite:false}));
      m.position.set(tx(x),H+GY(x,y),tz(y));w.position.copy(m.position);scene.add(m,w);
      const rings=[0,1,2,3].map(i=>{const r=new THREE.Mesh(new THREE.RingGeometry(0.9,1,48),new THREE.MeshBasicMaterial({color:i%2?'#2bddff':'#ffcc00',transparent:true,opacity:0.6,depthWrite:false,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(tx(x),H+0.06+GY(x,y),tz(y));r.userData.ph=i/4;scene.add(r);return r;});
      const pit=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:'#2a1a00',transparent:true,opacity:0.35,depthWrite:false}));pit.rotation.x=-Math.PI/2;pit.position.set(tx(x),H+0.05+GY(x,y),tz(y));pit.scale.setScalar(R);scene.add(pit);
      const spear=new THREE.Object3D(),entry=new THREE.Vector3(tx(x),H+GY(x,y),tz(y));
      const flight=SBV.find(b=>b.axis&&b.owner===ev.id&&b.end.distanceToSquared(entry)<0.3);
      const axis=flight?.axis??new THREE.Vector3(entry.x-tx(ev.fromX??x),entry.y-(ev.fromH??H+1)-GY(ev.fromX??x,ev.fromY??y),entry.z-tz(ev.fromY??y)).normalize();
      spear.quaternion.setFromUnitVectors(_spearUp,axis);
      if(flight)SBV.splice(SBV.indexOf(flight),1);
      const dome={m,w,rings,pit,spear,entry,axis,x,y,h:H,r:ev.r,t:ev.t,max:ev.t,owner:ev.id};
      dome.fractures=stormDomeFracture(dome);SDV.push(dome);
      eChunks(x,y,H+0.12,16,155,5.5,0.24);
      smoke(x,y,H+0.12,14,'#67626c',0.55,5.4,135);
      SHAPES_Q.push({k:'ring',x,y,h:H+0.10,col:'#20d5ff',s0:0.34,s1:R*1.02,life:0.32,op:0.46});
      SHAPES_Q.push({k:'ring',x,y,h:H+0.075,col:'#a0f6ff',s0:0.21,s1:R*0.74,life:0.38,delay:0.07,op:0.29});
      FX.flashSprite(x,y,H+0.3,'#ffdd54',0.4,1.75,0.13,1.45);FX.flashLight(x,y,H+0.45,'#ffd23a',3,13,0.28);ring(x,y,'#ffd000',ev.r,0.4,H+0.1);
      burst(x,y,'#ffd000',36,ev.r*1.35,0.42,2.4,{h:H+0.25,vh:[1,5],g:6});
      burst(x,y,'#00d9ff',37,ev.r*1.25,0.45,2.6,{h:H+0.25,vh:[0.5,5],g:5});
      if(near){snd('boom',ev);snd('zap',ev);shake(3);}break;}
    case 'sdboom':{const R=ev.r,g=!!ev.g;FX.flashSprite(x,y,H+0.5,'#ffffff',0.35,g?6:5,0.1,3);FX.flashSprite(x,y,H+0.4,(ev.g?'#38dfff':'#ffd23a'),0.5,g?10:8,0.3,2);FX.flashLight(x,y,H+1,(ev.g?'#38dfff':'#ffd23a'),5.9,26,0.45);
      if(!g)for(const d of SDV)if(d.owner===ev.id&&d.x===x&&d.y===y)d.t=0;
      ring(x,y,'#ffffff',R*0.5,0.22,H+0.06);ring(x,y,(ev.g?'#23d9ff':'#ffd000'),R,0.35,H+0.05);ring(x,y,(ev.g?'#089de0':'#ffc800'),R*1.4,0.5,H+0.05);
      for(let i=0;i<12;i++){const an=i/12*6.283+rnd(-0.15,0.15);(ev.g?tboltB:tbolt)(x,y,H+0.3,x+Math.cos(an)*R*rnd(0.8,1.3),y+Math.sin(an)*R*rnd(0.8,1.3),H+0.1,0.28,0,0.18,1);}
      for(let i=0;i<4;i++)(ev.g?tboltB:tbolt)(x+rnd(-30,30),y+rnd(-30,30),H+16,x,y,H+0.2,0.28,0,0.34,2);
      burst(x,y,(ev.g?'#23d9ff':'#ffd000'),50,R*2.4,0.45,2.6,{h:H+0.3,vh:[2,8],g:6});burst(x,y,'#ffffff',20,R*1.6,0.3,2,{h:H+0.3,vh:[3,8],g:5});burst(x,y,'#9fd8ff',14,R*2,0.35,2,{h:H+0.3,vh:[2,6],g:5});
      SHAPES_Q.push({k:'decal',x,y,col:'#000000',s1:R/36,life:3,op:0.4});
      if(near){snd('boom',ev);snd('boom',{x,y,vol:0.6});snd('zap',ev);shake(g?8:6);}break;}
    case 'godon':{TBLUE=1;try{const o=PM3.get(ev.id);if(o)o.godUp=0.55;
      for(let i=0;i<4;i++)later(i*0.05,()=>{const b=tboltB(x+rnd(-18,18),y+rnd(-18,18),H+18,x+rnd(-4,4),y+rnd(-4,4),H+1.2,0.35,0,0.3,3);if(b)b.gk=0.55;});   // ผู้ใช้ 2026-11-12: เปิดอัลติไม่ขาวทั้งจอ
      later(0.12,()=>{FX.flashSprite(x,y,H+1.2,'#38dfff',0.3,2.6,0.18,1.4);FX.flashLight(x,y,H+2,'#4cd0ff',2.6,14,0.4);ring(x,y,'#3fdcff',140,0.5,H+0.1);burst(x,y,'#3fdcff',60,320,0.6,2.6,{h:H+1,vh:[0,6],g:1});burst(x,y,'#9fd8ff',20,260,0.5,2,{h:H+1,g:1});
        if(near){snd('nova',ev);snd('zap',ev);shake(6);}});}finally{TBLUE=0;}break;}
    case 'tflash':tfView(ev);break;   // Storm ult Thunder Flash (js/20)
    case 'tfhit':FX.flashSprite(x,y,H,'#ffe88a',.3,1.2,.1,2);burst(x,y,'#ffd21a',8,140,.22,1.6,{h:H,g:2});if(near)snd('zap',ev);break;
    case 'tflashe':{const o=PM3.get(ev.id);if(o?.tfl)o.tfl.t=Math.max(o.tfl.t,tfTime(TFLASH.v)-.02);break;}   // no impact on the way back (user round 8)
    case 'godoff':burst(x,y,'#3fdcff',24,160,0.5,2,{h:H,vh:[0,2],g:0});break;
    case 'sclawgo':{const o=PM3.get(ev.id);if(o)o.clLunge=0.12;if(near)snd('whoosh',ev);break;}
    case 'sclaw':{
      const o=PM3.get(ev.id),big=ev.n>=3;
      if(o){stormClawStop(o);o.clSw={t:0,n:ev.n,dur:ev.n===3?0.3:big?0.2:0.15,tr:null};}
      if(ev.n!==3)stormClawRangeFX(ev,H);
      if(near)snd(big?'zap':'whoosh',ev);
      break;}
    case 'sclawhit':{const big=ev.n>=3,c=Math.cos(ev.a),s=Math.sin(ev.a);
      FX.flashSprite(x,y,H,'#e6fcff',big?0.55:0.35,big?3.4:2.4,0.1,2.2);
      burst(x,y,'#2fd6ff',big?18:9,big?260:180,0.28,2,{h:H,g:2});
      if(big){TBLUE=1;try{for(let i=0;i<3;i++)tbolt(x,y,H,x+c*40+rnd(-30,30),y+s*40+rnd(-30,30),H+rnd(-0.6,0.6),0.12,0,0.06,1);}finally{TBLUE=0;}}
      if(ev.id===NET.myId)hitStop(big?0.06:0.035);
      break;}
    case 'dfdive':// ดาวหางไฟพุ่งเฉียงลงจุดกระแทก (bake จาก Blender: assets/src/dragonfall_dive_build.py — ตามภาพที่ผู้เล่นวาด 2026-10-20)
      if(!ev.g&&ev.x2!==undefined&&getKit(ev.id).path===0)fireSeqLine('df_dive',x,y,H+1,ev.x2,ev.y2,groundH(ev.x2,ev.y2,H)+0.6,{life:(ev.t||DRAGONF.v.dive)+0.3,w:2.6,int:1.3,den:1.2});
      burst(x,y,(ev.g?'#4adaff':'#ffb347'),24,160,0.3,2.6,{h:H+1,vh:[-2,2],g:0});FX.flashSprite(x,y,H+1,(ev.g?'#64e7ff':'#ffd27a'),0.25,3,0.12,2);if(near)snd('whoosh',ev);break;
    case 'dfcancel':smoke(x,y,H,10,'#3a2a24',0.8,6,80);break;
    case 'dfboom':{
      const R=ev.r;
      FX.flashSprite(x,y,H+0.5,'#fff2d0',0.3,3,0.07,1.8);FX.flashSprite(x,y,H+0.3,'#ff9a3a',0.45,6,0.28,1.3);
      // ไฟกระแทกทั้งก้อนจาก Blender (assets/src/dragonfall_impact_build.py — ผู้เล่นวาดภาพให้ 2026-10-20): เสาไฟกลาง + วงไฟกลิ้งออกตามพื้น + ไฟลุกขอบวง • โหลดไม่ทันใช้แบบเดิม
      const sq=fireSeqAt('df_impact',x,y,H-0.1,{hx:R*S3*1.1875,hz:R*S3*1.1875,h:R*S3*2,life:2.25,fps:12,int:1.25,den:1.2});
      if(!sq)fireBlast(x,y,H+0.6,R*S3*0.75,0.6);
      FX.flashLight(x,y,H+0.8,'#ffb347',8,24,0.45);
      ring(x,y,'#ffffff',R*0.55,0.22,H+0.06);ring(x,y,'#ffd27a',R,0.35,H+0.05);ring(x,y,'#ff8a2a',R*1.5,0.5,H+0.05);
      // พื้นแตกเป็นใยกว้าง (ร่องดำ + ไฟลุกตามรอยแล้วค่อย ๆ ดับ) + พื้นไหม้ + ก้อนหินกระเด็น 3 มิติ + เสาไฟพุ่งจากพื้นหลายต้น (รอบ Pyro 2026-10-19)
      fireCrackWeb(x,y,0.02,R*1.7,3.4,sq?{n:12,w:0.16}:{n:12,w:0.16,burn:1.7,burnT:2.6});   // ไฟ Blender มีวงไฟแล้ว → รอยแตกดำเฉย ๆscorch(x,y,0.02,R*1.15,2.8);
      rockChunks(x,y,0.02,18,11,{r:R*0.35,s:1.5,life:1.5});
      if(!sq)fireGeyser(x,y,0.02,8.5,1.2,0.75,0);
      if(!sq)for(let i=0;i<4;i++){const an=i/4*6.283+rnd(-0.3,0.3),d=R*rnd(0.45,0.95);fireGeyser(x+Math.cos(an)*d,y+Math.sin(an)*d,0.02,rnd(4,6.5),rnd(0.65,0.9),rnd(0.55,0.7),0.05+i*0.035);}
      // สะบัดปีกไฟออกตอนกระแทก: ปีก shader กางพรึ่บออกกว้างแล้วจางหาย
      {const o=PM3.get(ev.id),W=makeFireWings();if(W){W.position.set(tx(x),H+GY(x,y)+1.2,tz(y));W.rotation.y=o?o.g.rotation.y:0;W.scale.setScalar(1.0);
        fireTemp(W,[W.userData.mat],0.5,(v,k)=>{poseFireWings(W,1,-0.25+0.5*k,0);W.scale.setScalar(1+k*0.8);W.userData.mat.uniforms.uOp.value=1-k;W.userData.mat.uniforms.uHeat.value=0.25-0.4*k;});}}
      {const o=PM3.get(ev.id),fa=o?-o.g.rotation.y+Math.PI/2:0;for(const sd of [-1,1])for(let i=0;i<14;i++){const an=fa+sd*Math.PI/2+rnd(-0.5,0.5);flame(x,y,H+rnd(0.5,1.8),{vx:Math.cos(an)*rnd(250,420),vy:Math.sin(an)*rnd(250,420),vh:rnd(1,4),life:0.35,size:rnd(10,14),drag:4});}}
      // เสาไฟพุ่งขึ้นกลางจุดกระแทก
      if(!sq)for(let i=0;i<46;i++){const an=rnd(0,6.283),r=rnd(0,R*0.3);PARTS.push({x:x+Math.cos(an)*r,y:y+Math.sin(an)*r,h:H+rnd(0,0.4),vx:Math.cos(an)*rnd(5,30),vy:Math.sin(an)*rnd(5,30),vh:rnd(9,18),life:rnd(0.35,0.6),max:0.6,col:i%3===0?'#fff4c8':i%3===1?'#ffb347':'#ff5a1a',size:rnd(3.5,6),g:-1,drag:2.5,grow:0.6});}
      // คลื่นไฟแผ่ราบไปตามพื้น
      if(!sq)for(let i=0;i<40;i++){const an=i/40*6.283+rnd(-0.08,0.08),v=R*rnd(2.6,3.4);PARTS.push({x:x+Math.cos(an)*12,y:y+Math.sin(an)*12,h:H+0.2,vx:Math.cos(an)*v,vy:Math.sin(an)*v,vh:rnd(0.5,2),life:0.4,max:0.4,col:i%2?'#ff7a1a':'#ffc04a',size:rnd(3.5,5),g:0,drag:4,grow:0.9});}
      // เศษหินกระเด็น
      for(let i=0;i<18;i++){const an=rnd(0,6.283),v=rnd(80,R*2);PARTS.push({x:x+Math.cos(an)*rnd(5,R*0.4),y:y+Math.sin(an)*rnd(5,R*0.4),h:H+0.1,vx:Math.cos(an)*v,vy:Math.sin(an)*v,vh:rnd(5,10),life:rnd(0.5,0.7),max:0.7,col:i%2?'#4a3a30':'#2a221c',size:rnd(2.4,3.6),g:22,drag:0.5});}
      burst(x,y,'#ffb347',36,R*2.4,0.45,2.4,{h:H+0.2,vh:[2,7],g:6});burst(x,y,'#fff0b0',20,R*1.6,0.3,1.8,{h:H+0.2,vh:[4,9],g:5});
      // ถ่านไฟค้างบนพื้นแป๊บหนึ่ง
      for(let i=0;i<22;i++){const an=rnd(0,6.283),r=Math.sqrt(Math.random())*R;PARTS.push({x:x+Math.cos(an)*r,y:y+Math.sin(an)*r,h:H+0.06,vx:0,vy:0,vh:rnd(0.3,1.2),life:rnd(0.45,0.6),max:0.6,col:i%2?'#ff6a1a':'#ffd27a',size:rnd(1.8,2.8),g:-0.5});}
      smoke(x,y,H+0.1,12,'#3a2a24',0.6,8,R);
      if(near){snd('boom',ev);snd('boom',{x,y,vol:0.6});shake(8);}break;}
    case 'fblock':break;
    case 'pflick':{fxPlay('fire/flick',{x,y,h:0,a:ev.a||0,aim:false});const o=PM3.get(ev.id);if(o){o.caN='sweep';o.caT=0;o.cpT=0;}if(near)snd('cast_fire',ev);break;}   // โล่ไฟ + คลิก = สะบัดวงไฟ (js/06 pyroFlick)
    case 'orbget':{const o=PM3.get(ev.id),a=o?-o.g.rotation.y+Math.PI/2:0;FX.flashSprite(x,y,H,'#ffd27a',0.4,3.5,0.15,2.4);burst(x,y,'#ffb347',14,120,0.4,2.2,{h:H,g:-1});
      // ลูกไฟ 2 ลูกก่อตัวจากโล่ (หน้าตัว) แล้วลอยไปประจำข้างตัว
      for(const sd of [-1,1]){const sx=x+Math.cos(a)*30,sy=y+Math.sin(a)*30,ex=x-Math.sin(a)*sd*36-Math.cos(a)*15,ey=y+Math.cos(a)*sd*36-Math.sin(a)*15;for(let k=0;k<6;k++)later(k*0.04,()=>{const t=k/5;flame(lerp(sx,ex,t),lerp(sy,ey,t),H-0.3,{vh:1,life:0.2,size:6,g:-1});});}
      if(ev.id===NET.myId)snd('buff');break;}
    case 'orbshot':{const n=ev.n||1;for(let i=0;i<n;i++){const sp=new THREE.Sprite(glowMat('#ffb347',3.2));sp.scale.setScalar(1.3);const cr=new THREE.Sprite(glowMat('#fff2c0',3.5));cr.scale.setScalar(0.55);sp.visible=cr.visible=false;scene.add(sp,cr);OBV.push({x,y,h:H,x2:ev.x2,y2:ev.y2,h2:ev.h2,t:-i*0.07,max:ev.t,s:rnd(-1,1),sp,cr});}if(near)snd('cast_fire',ev);break;}
    case 'orbhit':burst(x,y,'#ffb347',10+ev.n*4,180,0.4,2.4,{h:H,vh:[0,3],g:1});FX.flashLight(x,y,H,'#ff8a3a',3+ev.n*0.5,10,0.2);if(near)snd('boom',{x,y,vol:0.35});break;
    case 'fdtr':PFTR.push({x,y,x2:ev.x2,y2:ev.y2,h:H,t:ev.t||2});scorch((x+ev.x2)/2,(y+ev.y2)/2,H+0.02,Math.max(0.6,Math.hypot(ev.x2-x,ev.y2-y)*S3*0.6),(ev.t||2)+0.6);break;
    // Flame Fist (js/06 FISTF, view js/42): summon spirit / spirit in / back to normal / punch / ground punch / dash punch start / dash punch hit
    case 'pfon':pyroSpiritFX(ev);if(near)snd('cast_fire',ev);break;
    case 'pfin':pyroFistInFX(ev);if(near){snd('buff',ev);snd('boom',{x,y,vol:0.3});}break;
    case 'pfoff':pyroFistOffFX(ev);break;
    case 'pfpunch':pyroPunchFX(ev);if(near)snd(ev.f?'boom':'whoosh',{x,y,vol:ev.f?0.22:0.3});break;
    case 'pfzon':{const o=PM3.get(ev.id);if(o)o.pfZT=ev.t||1.5;}pyroWhirlFX(ev);if(near){snd('cast_fire',ev);snd('whoosh',ev);}break;   // Fire Whirl (fist form Kindle slot)
    case 'pfzhit':pyroWhirlHitFX(ev);if(near){snd('whoosh',ev);snd('boom',{x,y,vol:0.25});}break;
    case 'ckh':{const H=ev.h||1,a=ev.a||0,nx=-Math.sin(a),ny=Math.cos(a);fireBlast(x,y,H,0.28,0.16);   // Flame Chakram slices a foe: a big diagonal fire cut across the body (js/06; r3 2026-12-17 bigger + slash arcs)
      makeSlash(x,y,H-0.6,a+Math.PI/2,34,true,0.6,'#e8460a',0,0.45,true);makeSlash(x,y,H-0.6,a+Math.PI/2,32,true,0.6,'#ffd27a',2.2,0.25);   // dark-orange arc reads on the white floor, hot arc on top
      for(let i=0;i<=20;i++){const u=i/10-1,bw=Math.sin((u+1)*Math.PI/2)*5;PARTS.push({x:x+nx*u*24-Math.cos(a)*bw,y:y+ny*u*24-Math.sin(a)*bw,h:H+u*0.8,vx:0,vy:0,vh:0,life:0.42,max:0.42,col:i%3?'#ff9a2a':'#fff4d0',size:4.4-Math.abs(u)*2,g:0});
        if(i%2===0)flame(x+nx*u*24,y+ny*u*24,H+u*0.8,{vx:Math.cos(a)*50,vy:Math.sin(a)*50,vh:0.9,life:0.32,size:5.5-Math.abs(u)*2.5,g:-2,drag:2});}
      for(let i=0;i<16;i++){const an=a+rnd(-0.6,0.6),sp=rnd(120,260);PARTS.push({x,y,h:H,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(0,3),life:rnd(0.25,0.4),max:0.4,col:i%3?'#ff8a1a':'#ffd27a',size:1.8,g:3,drag:2});}
      if(near)snd('boom',{x,y,vol:0.18});break;}
    case 'ckhold':{const o=PM3.get(ev.id);if(o)o.ckH=ev.t||0.16;break;}   // ring in the hand during the throw wind-up (js/33)
    case 'ckc':{const o=PM3.get(ev.id);if(o){o.ckC=0.28;o.ckF=0.5;o.ckN=ev.n|0;}break;}   // caught: ring spins in the hand, then its fire runs up the arm (js/33)
    case 'pfzoff':{const o=PM3.get(ev.id);if(o)o.pfZT=0;}fireBlast(x,y,(ev.h||0)+1,0.8,0.3);break;
    case 'hafist':hotArmFistFX(ev);if(near){snd(ev.b?'boom':'whoosh',{x,y,vol:ev.b?0.4:0.3});}if(ev.b&&ev.id===NET.myId){shake(8);screenKick(0.9);}break;   // Fire v2 Hot Arm punch
    case 'hahit':hotArmImpactFX(ev);if(near)snd('boom',{x,y,vol:ev.b?0.45:0.28});if(ev.id===NET.myId)hitStop(ev.b?0.08:0.045);break;   // Hot Arm hit: impact burst + short hit-stop for the puncher
    case 'hach':hotArmChargeFX(ev);if(near)snd('cast_fire',ev);break;   // Hot Arm special: charge
    case 'pfspin':pyroSpinFX(ev);if(near)snd('whoosh',ev);break;   // punch 3: fire swirls round the body while spinning
    case 'pfslam':pyroSlamFX(ev);if(near)snd('boom',{x,y,vol:0.5});break;
    case 'pfdash':if(near)snd('whoosh',ev);break;   // the body fire tail comes from the dash itself (js/33 class dash look)
    case 'pfdhit':pyroFistHitFX(ev);if(near){snd('boom',{x,y,vol:0.45});snd('cast_fire',ev);}break;
    case 'plancew':{const o=PM3.get(ev.id);if(o){o.slW=ev.t||0.4;o.slThr=0;}if(near)snd('cast_fire',ev);break;}   // Searing Lance wind-up
    case 'plance':{const o=PM3.get(ev.id);if(o){o.slW=0;o.slThr=0.3;}pyroLanceFX(ev);if(near)snd('whoosh',ev);break;}
    case 'plancex':pyroLanceHit(ev,false);if(near)snd('boom',{x,y,vol:0.3});break;
    case 'plancee':pyroLanceHit(ev,true);break;
    case 'plancecut':fireBlast(x,y,(ev.h||0)+1.2,0.5,0.25);if(ev.id===NET.myId)snd('pickup',{vol:0.5});break;   // all 3 spears hit: Searing Lance cooldown -4 s
    case 'bigboom':explosionFX(x,y,Math.max(0.3,H),0.6);ring(x,y,'#ffb347',ev.r*0.7,0.35,0.15);   // Kindle ระเบิดเล็กลง (ผู้ใช้ 2026-11-11)
      for(let i=0;i<24;i++){const an=i/24*6.283;flame(x+Math.cos(an)*12,y+Math.sin(an)*12,0.15,{vx:Math.cos(an)*ev.r*3,vy:Math.sin(an)*ev.r*3,vh:rnd(1.5,4),life:0.38,size:rnd(9,13),drag:5});}
      for(let i=0;i<10;i++)flame(x+rnd(-15,15),y+rnd(-15,15),0.2,{vh:rnd(6,10),life:0.45,size:rnd(10,14),g:-1});if(near){snd('boom',ev);shake(4);}break;
    // basic cards (js/09-cards): visuals = assets/fx/card/* via bind.json; code adds sound + the lance line
    case 'clance':cardLanceFx(ev);if(near)snd('zap',ev);break;
    case 'clchg':if(near)snd('cast_pull',ev);break;
    case 'cgboom':if(near){snd('boom',ev);shake(4);}break;
    case 'cbarup':if(near)snd('slam',ev);break;
    case 'cbarhit':if(near)snd('block',ev);break;
    case 'cbardn':if(near)snd('break',ev);break;
    case 'cwardon':if(near)snd('buff',ev);break;
    case 'cwardx':if(near)snd('break',ev);break;
    case 'cwardok':if(near)snd('revive',ev);break;
    case 'cblink':if(near)snd('whoosh',ev);break;
    case 'cscout':if(near)snd('portal',ev);break;
    case 'ovht':burst(x,y,'#ff9a5a',10,90,0.5,2,{h:ev.h,smoke:true});if(ev.id===NET.myId||near)snd('hiss',ev);break;   // arcade Rapid Bolt overheat (js/09-weapons)
    case 'djump':if(ev.id===NET.myId||near){djWave(x,y,H);burst(x,y,'#e8f4ff',16,150,0.5,2,{h:H+0.1,vh:[0.1,1.4],g:0.6});burst(x,y,'#bfe6ff',6,70,0.55,2.4,{h:H+0.2,vh:[1,3],g:-0.5});snd('whoosh',{x,y,vol:0.55});}break;   // double jump wave + air burst (visual only)
    case 'jump':if(ev.id===NET.myId||near)burst(x,y,'#d8d0c0',6,70,0.3,2.2,{h:0.15,g:1,smoke:true});break;
    case 'brn':burst(x,y,'#ff8a2a',8,90,0.4,2,{h:H-0.4,vh:[0.5,2],g:-1});break;
    case 'kindle':
      for(let i=0;i<70;i++){const a=rnd(0,6.283),r=rnd(4,26);PARTS.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,h:H+0.05,vx:Math.cos(a)*rnd(5,30),vy:Math.sin(a)*rnd(5,30),vh:rnd(6,12),life:rnd(0.35,0.6),max:0.6,col:i%3===0?'#fff0b0':i%3===1?'#ffb347':'#ff5a1a',size:rnd(2.4,4.2),g:-2,drag:2,grow:0.8});}
      ring(x,y,'#ffb347',45,0.35,H+0.1);for(let i=0;i<14;i++){const an=rnd(0,6.283),r=rnd(4,22);flame(x+Math.cos(an)*r,y+Math.sin(an)*r,H+0.05,{vh:rnd(7,11),life:rnd(0.35,0.5),size:rnd(8,12),g:-1.5});}
      FX.flashLight(x,y,H+1,'#ff8a3a',5,12,0.35);if(near)snd('cast_fire',ev);if(ev.id===NET.myId)snd('buff');break;
    // Ring of Embers ขั้น 1: อุกกาบาตไฟตกลงจุดที่วาง (~0.3 วิ) + เงา/วงเตือนบนพื้น — กระแทกจริงอยู่ที่ 'ering'
    case 'ermet':{const o=PM3.get(ev.id),P=o&&o.g?simOf(o.g.position):null;fireMeteor(x,y,ev.t||0.3,P?P.x:x-1,P?P.y:y);ring(x,y,'#ff7a2a',ev.r*0.3,ev.t||0.3,H-0.08);if(near)snd('whoosh',ev);break;}
    case 'ering':{const own=zoneFx('ering',x,y,ev.r,ev.t,'#ff6a2a',H-0.2),zv={x,y,r:ev.r,t:ev.t,kind:'ering',col:'#ff6a2a',file:own};ZV.push(zv);if(own){if(near)snd('boom',{x,y,vol:0.5});break;}
      // กำแพงไฟ 3 มิติ (shader เปลวเลียขึ้น 3 ชั้น) ปะทุขึ้นจากพื้น
      zv.wall=makeFireWall(ev.r*S3,3.6,{thick:1});zv.wall.position.set(tx(x),GY(x,y)+H-0.2,tz(y));zv.wall.scale.y=0.01;scene.add(zv.wall);}ring(x,y,'#ffb347',ev.r,0.4,0.2);
      // inside: fire rune + scorch (no cracks / rock chunks) • meteor impact: small blast + smoke
      const hb=H-0.2;fireRune(x,y,hb,ev.r*0.9,ev.t+0.3);scorch(x,y,hb,ev.r*1.02,ev.t+0.6);   // no ground cracks (user 2026-12-01)   // hb = ring floor (high ground)
      fireBlast(x,y,hb+0.5,2.4,0.45);FX.flashSprite(x,y,hb+0.8,'#ffb347',0.3,4,0.12,1.5);smoke(x,y,hb+0.3,8,'#3a2a24',0.9,7,70);if(near)shake(3);
      // กำแพงไฟปะทุขึ้นจากพื้นตอนวาง
      for(let i=0;i<48;i++){const a=i/48*6.283;flame(x+Math.cos(a)*ev.r,y+Math.sin(a)*ev.r,hb+0.05,{vh:rnd(9,13),life:rnd(0.35,0.5),size:rnd(10,13),g:-1,fb:'-'});}
      FX.flashLight(x,y,2,'#ff8a3a',6,20,0.35);if(near)snd('boom',{x,y,vol:0.5});break;
    case 'eringhit':burst(x,y,'#ffb347',22,220,0.4,2.2,{h:H,vh:[0,3],g:2});for(let i=0;i<8;i++)flame(x+rnd(-12,12),y+rnd(-12,12),Math.max(0.1,H-1.2),{vx:rnd(-90,90),vy:rnd(-90,90),vh:rnd(4,8),life:0.3,size:rnd(9,12),drag:4});FX.flashLight(x,y,H,'#ff8a3a',3,10,0.2);if(near)snd('block',{x,y,vol:0.5});break;
    case 'blaze':{const o=PM3.get(ev.id);if(o)o.blzIn=0.6;}burst(x,y,'#ff7a2a',30,200,0.6,2.4,{h:H,vh:[1,5],g:-1});ring(x,y,'#ffb347',80,0.4,0.2);FX.flashLight(x,y,H+1,'#ff8a3a',5,16,0.4);if(near)snd('cast_fire',ev);break;
    case 'snapwind':if(near)snd('cast_fire',{x,y,vol:0.5});break;
    case 'snap':{const o=PM3.get(ev.id);let hx=x,hy=y,hh=H+1.2;if(o){o.tip.getWorldPosition(_pw);const q=simOf(_pw);hx=q.x;hy=q.y;hh=q.h;}
      FX.flashSprite(hx,hy,hh,'#ffd8a0',0.22,1.1,0.1,1.4);/* เล็กลง: ดีดนิ้วอยู่หน้ากล้อง (เคยขาวทั้งจอ) */for(let i=0;i<10;i++){const an=rnd(0,6.283);flame(hx,hy,hh-0.2,{vx:Math.cos(an)*rnd(60,140),vy:Math.sin(an)*rnd(60,140),vh:rnd(1,4),life:0.25,size:rnd(4,7),drag:5});}}
      ring(x,y,'#ff8a2a',500,0.3,0.3);FX.flashLight(x,y,H,'#ffb347',2,12,0.2);if(near)snd('parry',{x,y,vol:0.5});break;
    case 'snapfin':{const big=ev.f&&ev.s>=8||ev.kl>=2;if(ev.id===NET.myId){snapBanner(ev);hitStop(ev.kl?0.14:big?0.09:0.04);}if(near&&big){snd('roar',ev);shake(8+Math.min(6,ev.kl*2));}break;}
    case 'snapboom':{const n=Math.max(1,ev.n|0);explosionFX(x,y,H,0.3+0.06*Math.min(5,n),0.08);   // ควันน้อยมาก (ผู้ใช้ 2026-11-14)
      // Heat เต็ม: ระเบิดขาวทองซ้อน + เสาไฟสูงทุกตัว (ผู้ใช้อยากให้ Snap จังหวะเต็มสะใจ)
      if(ev.f){const gh=GY(x,y);fireGeyser(x,y,0.02,3+n*0.5,0.3+n*0.03,0.55,0.05);ring(x,y,'#ffe08a',60+n*20,0.45,Math.max(0.1,H-gh-1));}   // 1 ชั้น = เล็ก, 5 ชั้น = ใหญ่กว่าระเบิดปกติ
      // ระเบิดไฟชัด ๆ บนตัวศัตรู ใหญ่ขึ้นตามจำนวน Burning (รอบ Pyro 2026-10-19): ลูกไฟ shader + แฟลชส้ม + วงกระแทก • 4 ชั้นขึ้นไป = เสาไฟพุ่ง
      {const R=0.8+0.22*n,gh=GY(x,y);fireBlast(x,y,Math.max(0.5,H-gh-0.2),R,0.4+0.03*n,{up:0.9});
        ring(x,y,'#ff8a2a',30+n*14,0.35,Math.max(0.1,H-gh-1));
        fireBurn(x,y,0.02,0.5+0.07*Math.min(5,n),1.5+0.25*Math.min(5,n),0.75+0.07*Math.min(5,n));   // ไฟลุกห่อตัวแบบ Ring of Embers แล้วดับ
        if(n>=4&&!ev.f)fireGeyser(x,y,0.02,3+n*0.5,0.35+n*0.04,0.6,0.05);FX.flashLight(x,y,H,'#ff8a3a',2+n*.5,10+n*2,0.3);}
      // ปะทุเป็นเปลวหลายชั้นตามจำนวน stack + สะเก็ดกระเด็น แล้วเหลือควันกับถ่านไฟ
      for(let L=0;L<Math.min(2,n);L++)later(L*0.07,()=>{for(let i=0;i<6;i++){const an=rnd(0,6.283);flame(x+Math.cos(an)*10,y+Math.sin(an)*10,Math.max(0.1,H-1.1)+L*0.35,{vx:Math.cos(an)*rnd(80,170),vy:Math.sin(an)*rnd(80,170),vh:rnd(3,7),life:0.4,size:rnd(9,13)+L,drag:4});}});
      for(let i=0;i<6+n*2;i++){const an=rnd(0,6.283),sp=rnd(150,380);PARTS.push({x,y,h:H,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(1,6),life:rnd(0.3,0.6),max:0.6,col:i%2?'#ffb347':'#fff0b0',size:1.7,g:8,drag:2});}
      later(0.25+n*0.07,()=>{smoke(x,y,H-0.6,2,'#3a2a22',0.8,5,40);for(let i=0;i<8;i++)PARTS.push({x:x+rnd(-20,20),y:y+rnd(-20,20),h:H-0.8,vx:rnd(-20,20),vy:rnd(-20,20),vh:rnd(0.5,1.5),life:0.8,max:0.8,col:'#ff6a1a',size:1.6,g:-0.3});});
      if(near){snd('boom',ev);shake(3+n);}break;}
    case 'colossus':for(let i=0;i<6;i++){const an=i/6*6.283;for(let j=0;j<10;j++)flame(x+Math.cos(an)*150,y+Math.sin(an)*150,0.1,{vh:rnd(8,14),life:rnd(0.4,0.6),size:rnd(12,16),g:-1});}burst(x,y,'#ff6a2a',40,300,1,3,{h:H+1,vh:[2,8],g:-1});ring(x,y,'#ffb347',140,0.6,0.2);FX.flashLight(x,y,H+3,'#ff7a2a',8,30,0.6);if(near){snd('roar',ev);shake(6);}break;
    case 'colbolt':{const o=PM3.get(ev.id);if(o)o.colShot=performance.now();}FX.flashSprite(x,y,H,'#ffd27a',0.5,4,0.15,2.4);COLB.push({x,y,h:H,x2:ev.x2,y2:ev.y2,h2:ev.h2,t:0,max:ev.t});if(near)snd('cast_fire',ev);break;
    case 'novawind':{const o=PM3.get(ev.id);if(o){o.novaT=ev.t||0.8;o.novaT0=o.novaT;}if(near)snd('cast_fire',{x,y,vol:0.7});break;}
    case 'infnova':{const o=PM3.get(ev.id);const hx=x,hy=y,hh=H+2.5;if(o)o.novaT=0;const R=ev.r||350;   // ปลายไม้ตอนชูสุด = เหนือหัว ~2.5 ม.
      // ระเบิดเป็นโดมพลังงานจากปลายไม้ ขยายครอบรัศมีทั้งหมด (ไม่มีไฟ ไม่มีพื้นแตก)
      FX.flashSprite(hx,hy,hh,'#ffe2b0',0.1,1.4,0.05,1.2);FX.flashSprite(hx,hy,hh,'#ff7a2a',0.25,2.6,0.12,1);
      novaDome(hx,hy,hh,H,R);ring(x,y,'#ff7a2a',R,0.7,H+0.12);
      FX.flashLight(hx,hy,hh,'#ff7a2a',2.5,30,0.5);if(near){snd('roar',ev);shake(7);}if(ev.id===NET.myId)hitStop(0.06);break;}
    case 'colboom':explosionFX(x,y,H+0.1);
      for(let i=0;i<40;i++)flame(x+rnd(-30,30),y+rnd(-30,30),H-0.2,{vh:rnd(10,18),life:rnd(0.5,0.8),size:rnd(14,20),g:-1,drag:1.5});
      for(let i=0;i<18;i++){const an=rnd(0,6.283),sp=rnd(150,350);PARTS.push({x,y,h:H+0.2,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,vh:rnd(5,11),life:rnd(0.7,1),max:1,col:i%2?'#3a2418':'#ff7a2a',size:rnd(2.4,3.6),g:16,drag:0.4});}
ring(x,y,'#ff9a4a',ev.r,0.55,0.2);ring(x,y,'#ffd27a',ev.r*0.6,0.45,0.2);burst(x,y,'#ff6a2a',90,ev.r*2.6,1,5,{h:0.5,vh:[2,10],g:9});if(H<1.5)SHAPES_Q.push({k:'decal',x,y,col:'#000000',s1:ev.r/30,life:6,op:0.55});FX.flashLight(x,y,H+2.7,'#ff7a2a',9,32,0.5);shake(10);snd('boom',ev);break;
    case 'colend':smoke(x,y,H,14,'#3a2a22',2,9,120);
      for(let i=0;i<70;i++){const an=rnd(0,6.283),r=rnd(10,70);flame(x+Math.cos(an)*r,y+Math.sin(an)*r,H-2+rnd(0,6),{vx:Math.cos(an)*rnd(20,80),vy:Math.sin(an)*rnd(20,80),vh:rnd(2,5),life:rnd(0.6,1.1),size:rnd(6,11),g:-1,drag:1});}
      for(let i=0;i<30;i++){const an=rnd(0,6.283),r=rnd(10,70);PARTS.push({x:x+Math.cos(an)*r,y:y+Math.sin(an)*r,h:H-1+rnd(0,5),vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(1.5,4),life:rnd(0.8,1.3),max:1.3,col:i%2?'#ff7a2a':'#ffd27a',size:rnd(2,3.2),g:-0.5});}break;
    case 'pboom':{const k=Math.min(1,(ev.n||0)/5);explosionFX(x,y,H*0.5);burst(x,y,'#ffb347',30+40*k,300+300*k,0.5,3,{h:H,a:ev.a+Math.PI,spread:0.9,g:2});smoke(x,y,0.4,10+10*k,'#2a2522',1.6,8,100);if(near){snd('boom',{x,y,vol:0.5+0.4*k});shake(2+5*k);}break;}
    case 'ember':
      ring(x,y,'#ff9a4a',ev.r,0.4,H);ring(x,y,'#ffd27a',ev.r*0.6,0.3,H);
      SHAPES_Q.push({k:'dome',x,y,h:H,col:'#ff7a2a',s0:0.4,s1:ev.r*S3,life:0.35,op:0.3,full:1});
      burst(x,y,'#ffb347',50,ev.r*3,0.7,2.4,{h:H,vh:[0,4],g:3});burst(x,y,'#ff5a1a',20,ev.r*1.5,0.5,5,{h:H,vh:[0,2],g:-1});
      FX.flashLight(x,y,H+0.5,'#ff8a3a',5,18,0.35);if(near){snd('boom',ev);shake(4);}break;
    case 'inferno':
      ring(x,y,'#ff7a2a',ev.r,0.7,H);ring(x,y,'#ffd27a',ev.r*0.7,0.55,H);
      SHAPES_Q.push({k:'dome',x,y,h:H,col:'#ff5a1a',s0:0.5,s1:ev.r*S3*0.9,life:0.6,op:0.28,full:1});
      burst(x,y,'#ffb347',110,ev.r*2.2,1,2.8,{h:H,vh:[1,8],g:4});burst(x,y,'#ff4a10',50,ev.r,0.8,6,{h:H,vh:[0,3],g:-1.5});smoke(x,y,H,26,'#2a2522',2,10,220);
      FX.flashLight(x,y,H+2,'#ff7a2a',9,34,0.7);shake(12);snd('boom',ev);snd('nova',ev);break;
    case 'melt':smoke(x,y,H,10,'#e8eef0',1.2,7,60);burst(x,y,'#ffb347',12,160,0.4,2,{h:H,g:2});floatText(x,y,'ละลาย!','#ffb36a',17,H+1);break;
    case 'freeze':burst(x,y,'#bfeaff',26,160,0.6,2.4,{h:H,vh:[0,3],g:1});FX.flashLight(x,y,H,'#8fe0ff',3,10,0.3);floatText(x,y,'แข็ง!','#9fe8ff',18,H+1.2);if(near)snd('parry',{x,y,vol:0.4});break;
    case 'wallbreak':burst(x,y,'#dff6ff',34,260,0.7,2.4,{h:1.5,vh:[0,5],g:8});ring(x,y,'#bfeaff',ev.r+10,0.3,0.2);if(near)snd('break',ev);break;
    case 'wallhit':burst(x,y,'#dff6ff',6,140,0.3,1.8,{h:ev.h||1,g:4});break;
    case 'vine':
      for(let i=0;i<7;i++){const a=i/7*Math.PI*2;for(let k=0;k<5;k++)PARTS.push({x:x+Math.cos(a)*(10+k*5),y:y+Math.sin(a)*(10+k*5),h:0.1+k*0.35,vx:0,vy:0,vh:0.6,life:1,max:1,col:'#3f9a45',size:3,g:0,drag:2});}
      burst(x,y,'#6fd57f',20,160,0.6,2,{h:0.4,vh:[1,4],g:3});ring(x,y,'#6fd57f',55,0.4,0.2);if(near)snd('splat',ev);break;
    case 'silence':burst(x,y,'#b57dff',18,120,0.6,2,{h:H,vh:[0,2],g:0});floatText(x,y,'🤐 ปิดปาก','#d0a8ff',16,H+0.6);break;
    case 'terror':ring(x,y,'#b57dff',ev.r,0.5,H);ring(x,y,'#6a2a9a',ev.r*0.6,0.4,H);SHAPES_Q.push({k:'dome',x,y,h:H,col:'#7a3aaa',s0:0.4,s1:ev.r*S3,life:0.45,op:0.25,full:1});burst(x,y,'#b57dff',60,ev.r*2.2,0.8,2.4,{h:H,vh:[0,4],g:0});smoke(x,y,H,16,'#1a0a2a',1.4,9,ev.r*1.6);FX.flashLight(x,y,H+1,'#9a4aff',5,18,0.4);if(near){snd('roar',{x,y,small:1});shake(4);}break;
    case 'blind':burst(x,y,'#2a1a3a',50,200,1,4,{h:H,vh:[0,2],g:-0.3,smoke:true,grow:1.2});burst(x,y,'#b57dff',20,160,0.7,1.8,{h:H,g:0});ring(x,y,'#7a3aaa',ev.r,0.4,H-0.6);if(near)snd('push',{x,y,vol:0.4});break;
    case 'mark':ring(x,y,'#ff4060',50,0.5,H);burst(x,y,'#ff4060',16,100,0.7,1.8,{h:H,vh:[0,2],g:0});floatText(x,y,'🎯 ตรามรณะ','#ff7a8a',16,H+0.6);break;
    case 'worldtree':
      ring(x,y,'#6fd57f',ev.r,0.7,0.2);ring(x,y,'#ff9ad5',ev.r*0.6,0.5,0.2);
      for(let i=0;i<14;i++){const a=i/14*Math.PI*2,d=rnd(80,ev.r*0.9);for(let k=0;k<6;k++)PARTS.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,h:0.1+k*0.5,vx:0,vy:0,vh:1.5,life:1.2,max:1.2,col:k%2?'#3f9a45':'#6f4a2a',size:4,g:-0.2,drag:2});}
      burst(x,y,'#9aff9a',80,ev.r*1.6,1,2.6,{h:0.6,vh:[1,6],g:2});burst(x,y,'#ff9ad5',40,ev.r*1.2,1.2,2.4,{h:0.8,vh:[1,5],g:1});
      FX.flashLight(x,y,2,'#7dff9a',8,32,0.6);shake(7);snd('revive',ev);break;
    case 'curse':
      ring(x,y,'#7a3aaa',ev.r,0.7,H);ring(x,y,'#b57dff',ev.r*0.6,0.5,H);
      SHAPES_Q.push({k:'dome',x,y,h:H,col:'#3a1a5a',s0:0.5,s1:ev.r*S3*0.95,life:0.6,op:0.35,full:1});
      burst(x,y,'#2a1a3a',90,ev.r*1.6,1.6,7,{h:H,vh:[0,3],g:-0.4,smoke:true,grow:1.3});burst(x,y,'#b57dff',70,ev.r*2,1,2.4,{h:H,vh:[0,5],g:0});
      FX.flashLight(x,y,H+2,'#8a4aff',8,32,0.6);shake(9);snd('nova',ev);snd('imp',{x,y});break;
    case 'summon':
      ring(x,y,'#9fd0ff',70,0.5,0.2);SHAPES_Q.push({k:'rune',x,y,col:'#9fd0ff',s1:70*S3,life:0.9,op:0.8});
      burst(x,y,'#cfe8ff',30,160,0.7,2.2,{h:0.5,vh:[1,5],g:-0.5});FX.flashLight(x,y,1.2,'#9fd0ff',4,14,0.4);if(near)snd('portal',ev);break;
    case 'unsummon':burst(x,y,'#cfe8ff',20,100,0.6,2,{h:H,vh:[0,3],g:-0.5});break;
    case 'legion':
      ring(x,y,'#9fd0ff',ev.r,0.7,0.2);ring(x,y,'#ffffff',ev.r*0.6,0.5,0.2);
      burst(x,y,'#cfe8ff',80,ev.r*2,1,2.6,{h:H,vh:[1,6],g:-0.5});FX.flashLight(x,y,2,'#9fd0ff',8,30,0.6);shake(6);snd('nova',ev);break;
    case 'wispheal':FX.bolt(x,y,H,ev.x2,ev.y2,ev.h2,0.25,'#7dff9a');burst(ev.x2,ev.y2,'#7dff9a',8,60,0.6,1.6,{h:ev.h2,vh:[0.5,2],g:-0.4});break;
    case 'flare':{const v=VIEW.cur,p=v&&v.P.find(q=>q.id===ev.id);if(p){burst(p.x,p.y,'#ffb066',26,160,0.7,2.2,{h:(p.z||0)+1,vh:[0,3],g:0});ring(p.x,p.y,'#ff8a3a',60,0.4,0.2);}if(ev.id===NET.myId)snd('buff');break;}
    case 'siphon':
      FX.bolt(x,y,H,ev.x2,ev.y2,ev.h2,0.3,ev.m?'#ff4a6a':'#b57dff');
      for(let i=0;i<10;i++){const u=i/10;PARTS.push({x:ev.x2+(x-ev.x2)*u,y:ev.y2+(y-ev.y2)*u,h:ev.h2+(H-ev.h2)*u,vx:rnd(-20,20),vy:rnd(-20,20),vh:rnd(-0.5,0.5),life:0.5,max:0.5,col:ev.m?'#ff4a6a':'#b57dff',size:2.2,g:0});}
      burst(ev.x2,ev.y2,ev.m?'#ff4a6a':'#b57dff',16,160,0.5,2,{h:ev.h2,vh:[0,2],g:0});if(near)snd('imp',{x,y});break;
    case 'thorn':ring(x,y,'#6fd57f',ev.r,0.45,0.2);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;PARTS.push({x:x+Math.cos(a)*30,y:y+Math.sin(a)*30,h:0.5,vx:Math.cos(a)*ev.r*2.4,vy:Math.sin(a)*ev.r*2.4,vh:0.5,life:0.45,max:0.45,col:'#3f9a45',size:3.4,g:0,drag:2});}burst(x,y,'#9aff9a',24,260,0.5,2,{h:H,vh:[0,3],g:2});if(near)snd('splat',ev);break;
    case 'soulburst':ring(x,y,'#ff9ad5',ev.r,0.4,0.3);burst(x,y,'#ffd0ee',30,260,0.6,2.4,{h:H,vh:[0,5],g:2});burst(x,y,'#9fd0ff',20,200,0.5,2,{h:H,vh:[0,3],g:0});FX.flashLight(x,y,H,'#ff9ad5',4,14,0.3);if(near)snd('boom',{x,y,vol:0.5});break;
  }
}
