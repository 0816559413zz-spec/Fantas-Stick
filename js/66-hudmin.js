// ---------- Minimal HUD = the only in-game HUD (user 2026-11-25, redesign 2026-12-10) ----------
// Clean shooter style with a light fantasy touch: thin lines, white text, small dark backing, element colour only as an accent.
// Top centre (team modes) = Valorant-style bar: my team's class heads | my score • timer • their score | their heads (dead = grey + respawn s).
// Bottom-left = fixed portrait (shot once, then frozen) or minimap (non FFA/TDM) + name + HP number/bar + shield.
// Bottom-right = 4 skill slots (SKORD order) + small slots (shield / dash / broom) + weapon panel (Overwatch-style BA picture per class).
// Bottom centre = ultimate. A skill that can be pressed again shows a small tag above its slot (icon + key).
// Data = the same helpers as HUD round 4 (mySlots, slotState, h4Shield).
const HM={el:null,lay:'',q:null,cache:{},rdy:{},drawn:false,pf:{t0:0,done:false,n:0},top:'',face:{},faceT:0};
const hudMin=()=>true;   // full HUD (round 4) retired 2026-12-10: minimal is the only HUD
function hmSet(k,v,fn){if(HM.cache[k]===v)return;HM.cache[k]=v;fn(v);}
const hmHs=()=>Math.max(0.62,Math.min(1.15,SH/900,SW/1400));
// minimap square (screen px) — matches .hmMap in css/hudmin.css (left 44, bottom 46, 150 × --hs)
function hmMapBox(hs){const S=150*hs;return {x:44*hs,y:SH-46*hs-S,S,hide:false};}
// class marks for the top bar heads (24×24, fill = currentColor)
const HM_GLYPH={
  pyro:'<path d="M12 22.5c-4.4 0-7.5-3-7.5-7.2 0-3.4 2-5.4 3.4-7.6.4 2 1.2 3.2 2.3 3.6C9.8 7.4 11.3 4 14.6 1.5c-.5 3.6 1 5.6 2.6 7.6 1.3 1.7 2.3 3.6 2.3 6.2 0 4.2-3.1 7.2-7.5 7.2z"/><path d="M12 21c-1.9 0-3.2-1.3-3.2-3.1 0-1.7 1.2-2.8 2-4 .2 1 .7 1.6 1.4 1.8 0-1.6.6-3 1.9-4 .1 1.5.7 2.4 1.3 3.3.5.8.9 1.6.9 2.9 0 1.8-1.4 3.1-4.3 3.1z" fill="rgba(0,0,0,.35)"/>',
  frost:'<path d="M12 1.5v21M2.9 6.8l18.2 10.4M2.9 17.2L21.1 6.8M9 3.6l3 2.4 3-2.4M9 20.4l3-2.4 3 2.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  storm:'<path d="M13.6 1.5L4 13.6h6.6L8.8 22.5l9.6-12.3h-6.7z"/>',
  earth:'<path d="M2 20.5l5.6-10.8 3.6 5.2 3.2-6.4 7.6 12z"/><path d="M7.6 9.7l1.4 2.2 1.6-1.4" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="1.2"/>',
  nature:'<path d="M3.5 20.5C3.5 9.8 10.4 3.5 21 3.5c0 10.6-6.3 17-17.5 17z"/><path d="M4 20L15 9" stroke="rgba(0,0,0,.45)" stroke-width="1.4" fill="none"/>',
  water:'<path d="M12 1.8C8.4 7.4 5 10.6 5 15.2a7 7 0 0 0 14 0c0-4.6-3.4-7.8-7-13.4z"/><path d="M8.6 15.4a3.4 3.4 0 0 0 3 3.3" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.5" stroke-linecap="round"/>',
  wind:'<path d="M2.5 8.5h11.2a3.2 3.2 0 1 0-3.1-3.9M2.5 12.5h16a3.2 3.2 0 1 1-3 4.2M2.5 16.5h7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  light:'<path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z"/>',
  darkness:'<path d="M15.5 2.2a10 10 0 1 0 6.4 16.6A8.6 8.6 0 0 1 15.5 2.2z"/>'};
const hmGlyph=id=>`<svg viewBox="0 0 24 24" fill="currentColor">${HM_GLYPH[id]||HM_GLYPH.frost}</svg>`;
// Weapon panel pictures (Overwatch-style weapon silhouette, 140×56): .w = white body, .a = element accent, .s = accent stroke
const HM_BA={
  pyro:'<path class="a" d="M104 13C82 14 58 20 20 28c38 8 62 14 84 15z" opacity=".55"/><path class="a" d="M104 18c-17 1-34 5-60 10 26 5 43 9 60 10z"/><circle class="a" cx="104" cy="28" r="15"/><path class="w" d="M104 21c-12 1-24 4-40 7 16 3 28 6 40 7z" opacity=".6"/><circle class="w" cx="105" cy="28" r="9"/>',
  frost:'<path class="w" d="M38 23.5L116 21l16 7-16 7-78-2.5z"/><path class="s" d="M42 28h84" stroke-width="1.4" opacity=".8"/><path class="a" d="M36 10l5 12.5v11L36 46l-5-12.5v-11z"/><rect class="a" x="13" y="25" width="18" height="6" rx="2" opacity=".8"/><path class="w" d="M5 28l5-5 5 5-5 5z"/>',
  frostbolt:'<path class="w" d="M30 22l76-3 14 9-14 9-76-3z"/><path class="a" d="M24 12l46-2 10 6-10 6-46-2z" opacity=".75"/><path class="a" d="M24 34l46 2 10 6-10 6-46-2z" opacity=".75"/><path class="s" d="M34 28h80" stroke-width="1.2"/>',
  storm:'<circle class="a" cx="24" cy="28" r="15" opacity=".4"/><circle class="a" cx="24" cy="28" r="11"/><circle class="w" cx="24" cy="28" r="6"/><path class="s zap" d="M37 28l15-8 10 12 14-11 11 12 15-10 12 6 12-1" stroke-width="3.2" stroke-linejoin="round"/><path class="w zap2" d="M37 28l15-8 10 12 14-11 11 12 15-10 12 6 12-1" fill="none" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>',
  earth:'<path class="a" d="M64 12l30-5 20 13-4 20-28 8-22-11z"/><path class="w" d="M64 12l30-5 20 13-24 4z" opacity=".75"/><path class="s" d="M90 24l-6 22M90 24l20 16" stroke-width="1.2" opacity=".7"/><path class="a" d="M34 20l10-2 4 7-8 4-7-3z" opacity=".7"/><path class="a" d="M16 32l7-1 2 5-6 2z" opacity=".5"/>',
  nature:'<path class="s" d="M44 5c22 12 22 34 0 46" stroke-width="4.4" stroke-linecap="round"/><path d="M40 12l-4-3M43 22l-5-1M43 34l-5 1M40 44l-4 3" stroke="var(--ac)" stroke-width="2" stroke-linecap="round"/><path d="M44 5L30 28l14 23" fill="none" stroke="#fff" stroke-width="1.1" opacity=".8"/><path d="M30 28h94" stroke="#fff" stroke-width="2.6"/><path class="w" d="M122 22l13 6-13 6z"/><path class="a" d="M30 28c4-7 10-8 14-7-3 4-8 6-14 7zM30 28c4 7 10 8 14 7-3-4-8-6-14-7z"/>',
  water:'<path class="s" d="M10 36c18-16 34-17 50-6s32 12 52-6" stroke-width="7" stroke-linecap="round" opacity=".55"/><path d="M10 36c18-16 34-17 50-6s32 12 52-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path class="w" d="M126 10c-5 7-9 11-9 16a9 9 0 0 0 18 0c0-5-4-9-9-16z"/>',
  wind:'<path class="a" d="M18 32C46 8 100 8 132 22 104 30 62 42 18 32z"/><path d="M18 32L132 22" stroke="#fff" stroke-width="2"/><path d="M50 26l-6-10M70 24l-6-12M90 22l-5-10M50 30l-4 7M70 29l-3 8M90 27l-3 7" stroke="rgba(255,255,255,.55)" stroke-width="1.3"/>',
  light:'<path class="a" d="M46 25l86-7v20l-86-7z" opacity=".55"/><path d="M46 28h86" stroke="#fff" stroke-width="2.2"/><path class="w" d="M14 44l17-32 17 32z"/><path d="M31 12v32M14 44l17-12 17 12" stroke="var(--ac)" stroke-width="1.3" fill="none"/>',
  darkness:'<path class="a" d="M100 28c-18-3-44-3-82-10 30 10 30 10 30 10s0 0-30 10c38-7 64-7 82-10z" opacity=".5"/><circle class="a" cx="104" cy="28" r="15"/><path class="w" d="M110 16a12 12 0 1 0 6 21 10 10 0 0 1-6-21z" opacity=".9"/>'};
// Weapon art in assets/hud/ba. Remaining animated icons use VFX Studio flipbooks.
const HM_BAIMG={frost:'svg',earth:'svg',nature:'svg','nature-draw':'svg',storm:'svg',darkness:'png'},HM_BACV={pyro:1,water:1,light:1};
function hmBaPic(id){
  if(HM_BAIMG[id])return `<img class="wp" src="assets/hud/ba/${id}.${HM_BAIMG[id]}" width="140" height="56" alt="">`;
  if(HM_BACV[id])return `<canvas class="wp hmBaCv" data-c="${id}" width="280" height="112" style="width:140px;height:56px"></canvas>`;
  const s=HM_BA[id];
  return s?`<svg class="wp" viewBox="0 0 140 56" width="140" height="56">${s}</svg>`:`<div class="ic">${icoHTML('b_'+P.id,'#fff',30)}</div>`;}
// flipbook textures: name -> [cols, rows]
const HMB_TX={hud_fire_v1:[4,4],hud_fire_a:[4,4],hud_fire_b:[4,4],hud_storm_bolt:[4,4],fire_toon_ball:[4,4],fire_red_wisp:[4,4],fire_toon_fleck:[4,4],electric_arc:[4,4],storm_mark_bits:[2,1],water_toon_ball:[1,1],water_magic_circle:[1,1],water_beam_burst:[4,1],water_splash_flakes:[1,1],soft_glow:[1,1]};
const HMB={tx:{},parts:[],cv:null,id:'',t0:0,last:0,img:null,tint:{}};
if(window.WD)WD.HMB=HMB;   // probes: WD.HMB.hold = freeze the spell ball at u (0.457 = mid-panel) for a still shot
function hmbTex(n){let t=HMB.tx[n];if(!t){const im=new Image();im.src=n==='crystal'?'assets/hud/ba/crystal.png':'assets/fx/tex/'+n+'.png';t=HMB.tx[n]={im,cr:HMB_TX[n]||[1,1]};}return t.im.complete&&t.im.naturalWidth?t:null;}
// draw frame f of a flipbook centred at x,y (w,h), rotated r
function hmbDraw(g,n,f,x,y,w,h,r,a){const t=hmbTex(n);if(!t)return;const [c,rw]=t.cr,fw=t.im.naturalWidth/c,fh=t.im.naturalHeight/rw,k=((f|0)%(c*rw)+c*rw)%(c*rw);
  g.save();g.globalAlpha=a??1;g.translate(x,y);if(r)g.rotate(r);g.drawImage(t.im,(k%c)*fw,Math.floor(k/c)*fh,fw,fh,-w/2,-h/2,w,h);g.restore();}
// a texture tinted once (soft_glow is white)
function hmbTint(n,col){const k=n+col;if(HMB.tint[k])return HMB.tint[k];const t=hmbTex(n);if(!t)return null;const c=document.createElement('canvas');c.width=t.im.naturalWidth;c.height=t.im.naturalHeight;
  const g=c.getContext('2d');g.drawImage(t.im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return HMB.tint[k]=c;}
function hmbGlow(g,col,x,y,s,a){const c=hmbTint('soft_glow',col);if(!c)return;g.save();g.globalAlpha=a;g.drawImage(c,x-s/2,y-s/2,s,s);g.restore();}
function hmbPart(o){HMB.parts.push(o);if(HMB.parts.length>160)HMB.parts.shift();}
// water drop / beam body: clip a shape and fill it with the scrolling water texture
function hmbWaterFill(g,path,scroll,a){const t=hmbTex('water_toon_ball');g.save();g.globalAlpha=a;path(g);g.clip();
  if(t){const sc=0.22,w=t.im.naturalWidth*sc,h=t.im.naturalHeight*sc,ox=-((scroll%w)+w)%w;for(let x=ox-w;x<150;x+=w)for(let y=-h;y<70;y+=h)g.drawImage(t.im,x,y,w,h);}
  else{g.fillStyle='#4fc3ff';g.fillRect(0,0,140,56);}g.restore();}
function hmBaAnim(me,P){
  let cv=HMB.cv;if(!cv||!cv.isConnected){cv=HMB.cv=HM.el&&HM.el.querySelector('canvas.hmBaCv');HMB.parts.length=0;}
  if(!cv)return;const id=cv.dataset.c,now=performance.now()/1000;if(HMB.id!==id){HMB.id=id;HMB.t0=now;HMB.parts.length=0;}
  const dt=Math.min(0.05,now-(HMB.last||now));HMB.last=now;const t=now-HMB.t0,g=cv.getContext('2d');
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,140,56);
  if(id==='pyro'){const per=1.3,u=HMB.hold??(t%per)/1.0,x=160-280*Math.min(1,u),y=28+Math.sin(t*7)*1;   // toon comet (hud_fire_comet, user ref 2026-12-10), head leads left
    // (flecks behind the comet removed: looked like dirt in grey)
    for(const q of HMB.parts){q.l+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;const k=q.l/q.L;if(k<1)hmbDraw(g,q.n,k*16,q.x,q.y,q.s,q.s,q.r,1-k);}
    HMB.parts=HMB.parts.filter(q=>q.l<q.L);
    if(u<1){const W=124,H=46;hmbDraw(g,HMB.fire||'hud_fire_a',t*20,x-W*0.133+W/2,y,W,H,0,1);}return;}
  if(id==='storm'){const per=1.2,u=HMB.hold??(t%per)/0.8,x=150-175*Math.min(1,u),y=28,on=u<1,f=Math.floor(t*14);   // few, big, harsh bolts (hud_storm_bolt)
    if(on){   // flat one-colour 2D (user): 1 big bolt trailing + 2 small ones, little bolts shocking around the orb
      hmbDraw(g,'hud_storm_bolt',f,x+36,y,66,30,0,1);   // sizes keep the tails inside the 140 px panel when the orb is mid-way
      hmbDraw(g,'hud_storm_bolt',f+5,x+28,y-10,46,14,-0.15,1);hmbDraw(g,'hud_storm_bolt',f+9,x+30,y+10,50,14,0.15,1);
      g.fillStyle='rgb(150,215,255)';g.beginPath();g.arc(x,y,8,0,6.283);g.fill();
      for(let i=0;i<3;i++){const a=((f+i*5)*2.39+i*2.1)%6.283;hmbDraw(g,'hud_storm_bolt',f+i*3+2,x+Math.cos(a)*9,y+Math.sin(a)*9,22,8,a,1);}}
    return;}
  if(id==='water'){const buff=me.wt&&me.wt[2]===1;g.globalCompositeOperation='source-over';
    if(buff){const per=1.1,u=HMB.holdB??t%per,cx=124,cy=28,L=Math.min(1,u/0.14),cut=u<0.4?0:Math.min(1,(u-0.4)/0.3),x0=cx-6-cut*120,x1=cx-6-L*130;
      g.save();g.globalAlpha=0.9;g.translate(cx,cy);g.scale(0.32,1);g.rotate(t*1.5);const mc=hmbTex('water_magic_circle');if(mc)g.drawImage(mc.im,-24,-24,48,48);g.restore();   // circle seen side-on
      if(x1<x0){   // clean straight slender line, same thickness all along (user 2026-12-10): blue body + white core, no texture stripes
        g.save();g.shadowColor='#4fc3ff';g.shadowBlur=5;g.fillStyle='#38b6ff';g.fillRect(x1,cy-1.1,x0-x1,2.2);g.restore();
        g.fillStyle='#f2fdff';g.fillRect(x1,cy-0.45,x0-x1,0.9);
        if(cut<=0)hmbDraw(g,'water_beam_burst',t*20,cx-7,cy,14,10,0,0.85);}
      g.globalCompositeOperation='source-over';return;}
    const per=1.0,DR=[[0,15],[20,41],[40,28]];for(let i=0;i<3;i++){const u=HMB.hold??(t%per)/0.42;if(u>1.4)continue;const x=150-175*u+DR[i][0],y=DR[i][1],len=44;   // big head, long sharp tail (user: longer)   // 1 front+top, 2 bottom middle, 3 middle (user)
      {const r=3.6,tl=x+len,P=gg=>{gg.beginPath();gg.arc(x,y,r,Math.PI*0.5,Math.PI*1.5);gg.lineTo(x+2,y-r);gg.lineTo(tl,y);gg.lineTo(x+2,y+r);gg.closePath();};   // crisp fast drop (user): round head, straight sides to a sharp point
        hmbWaterFill(g,P,t*300+i*40,1);P(g);g.lineWidth=0.8;g.strokeStyle='#1f86d6';g.stroke();   // water texture inside, hard outline = still reads as water
        g.fillStyle='rgba(240,252,255,.9)';g.beginPath();g.moveTo(x-1.5,y-1.6);g.lineTo(x+len*0.5,y-0.5);g.lineTo(x+1,y-0.4);g.closePath();g.fill();}
      g.globalCompositeOperation='lighter';g.globalAlpha=0.85;g.fillStyle='#ffffff';g.beginPath();g.ellipse(x-0.8,y-1.4,1.6,0.9,0,0,6.283);g.fill();g.globalAlpha=1;g.globalCompositeOperation='source-over';}
    return;}
  if(id==='light'){const n=Math.max(0,Math.min(3,me.lt?me.lt[0]|0:0)),L=n===3?[[70,15],[57,40],[83,40]]:n===2?[[54,28],[86,28]]:[[70,28]],h=n===3?24:n===2?36:40;
    for(let i=0;i<L.length;i++){const [x,y]=L[i],b=Math.sin(t*2.2+i*2)*1.5,a=n?1:0.28;
      g.globalCompositeOperation='lighter';hmbGlow(g,'#ffcf4a',x,y+b,h*1.5,0.55*a);g.globalCompositeOperation='source-over';
      const c=hmbTex('crystal');if(c){const w=h*c.im.naturalWidth/c.im.naturalHeight;g.globalAlpha=a;g.drawImage(c.im,x-w/2,y+b-h/2,w,h);g.globalAlpha=1;}}}
}
// Press-again tags: what a second press does right now (from snapshot fields)
const HM_RC_IC={
  stop:'<svg viewBox="0 0 16 16" width="13" height="13"><rect x="3.5" y="3.5" width="9" height="9" rx="1.5" fill="currentColor"/></svg>',
  back:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M6 3L2 7l4 4M2.6 7H10a4 4 0 0 1 0 8H7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fire:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M2 14L12 4M6 3.5h7v7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  zap:'<svg viewBox="0 0 16 16" width="13" height="13"><path d="M9.2 1L3 9h4.4l-1.2 6 6.4-8.2H8.1z" fill="currentColor"/></svg>'};
function hmRecast(me,id){
  const gl=me.gl&&me.gl[0],so=me.so,rk=me.rk,ea=me.ea;
  switch(id){
    case 'firedash':return gl===1?['stop','หยุด']:null;
    case 'permafrost':return gl===2?['stop','หยุด']:null;
    case 'rockride':return gl===3?['stop','ลง']:null;
    case 'flamefist':return (me.pff|0)>0?['back','กลับร่าง']:null;
    case 'rockspikes':return rk&&Array.isArray(rk[11])&&rk[11].includes(-1)?['fire','ยิงหนาม']:null;
    case 'rocksurf':return ea&&ea[4]===2?['fire','ปาหิน']:null;
    case 'orbshot':return so&&so[0]===3?['back','เรียกออร์บ']:null;
    case 'aimmode':return so&&so[5]>0&&so[5]<1000?['zap','ยิง']:null;
  }
  return null;}
function hmBuild(me,v){
  const [P,E]=h4Pal(me),MYS=mySlots(me),k=getKit(me.id),U=SPELL_LIST[k.ult];
  let root=document.getElementById('hm');
  if(!root){root=document.createElement('div');root.id='hm';root.hidden=true;const cvEl=document.getElementById('cv');cvEl.parentNode.insertBefore(root,cvEl.nextSibling);}
  root.style.setProperty('--ac',E.c1);root.style.setProperty('--ac2',E.c2);
  const slot=(key,ic,ci,cls,sz)=>`<div class="hmS ${cls}" data-ci="${ci}"><div class="ic">${h4Ico(ic,sz)}</div><i class="cd"></i><b class="n"></b><span class="k">${esc(h4Key(key))}</span><div class="rc" hidden></div></div>`;
  const cards=MYS.filter(s=>s[3]>=1&&s[3]<=4).sort((a,b)=>SKORD.indexOf(a[3])-SKORD.indexOf(b[3]));
  const ba=MYS.find(s=>s[3]===0),rmb=MYS.find(s=>s[3]===-1);
  const gems=MYS.filter(([, , ,ci])=>{
    if(ci===-1)return !['nature','earth','storm'].includes(P.id);
    if(ci===-3)return P.id!=='storm';
    return ci===5||(ci<0&&ci!==-2);
  });
  const weapon=(id,s,name)=>`<div class="hmS hmW${HM_BAIMG[id]==='svg'?' hmArt':''}" data-ci="${s[3]}">${hmBaPic(id)}<i class="cd"></i><b class="n"></b><span class="k">${esc(h4Key(s[0]))}</span><em class="wn">${esc(name)}</em></div>`;
  const main=P.id==='frost'&&me.fr?.[0]===1?'frostbolt':P.id;
  let wp=ba?weapon(main,ba,P.id==='nature'?'ยิงรัว':ba[2]||''):'';
  if(P.id==='nature'&&ba&&rmb)wp=`<div class="hmPair">${wp}${weapon('nature-draw',rmb,'ง้างธนู')}</div>`;
  const R=`<div class="hmSk">${cards.map(s=>slot(slotKey('QERF'[SKORD.indexOf(s[3])]),s[1],s[3],'sk',30)).join('')}</div>`
    +`<div class="hmGm">${gems.map(s=>slot(s[0],s[1],s[3],'sm',18)).join('')}</div>`+wp;
  const ult=k.arc||!U||NO_ULT?'':`<div class="hmU" data-ci="-2"><svg class="ring" viewBox="0 0 72 72"><path class="bg" d="M36 3L69 36 36 69 3 36z"/><path class="fg" pathLength="100" d="M36 3L69 36 36 69 3 36z"/></svg><div class="ic">${icoHTML(U.id,'#fff',30)}</div><b class="pct">0%</b><span class="k">${esc(h4Key(slotKey('X')))}</span></div>`;
  const L=`<div class="hmMap"><canvas class="hmPf" width="176" height="176"></canvas><i class="cn a"></i><i class="cn b"></i></div><div class="hmInfo"><div class="hmChips"></div>
    <div class="hmNm"><span class="gl">${hmGlyph(P.id)}</span>${esc(me.n||'')}<small>${E.n}</small></div>
    <div class="hmHp"><b class="hp">0</b><small class="mh">/ 0</small><em class="xh"></em></div>
    <div class="hmBar"><i class="tr"></i><i class="f"></i><i class="x"></i></div>
    <div class="hmSub"><small></small><i><b></b></i></div></div>`;
  root.innerHTML=`<div class="hmTop" hidden><div class="tm a"></div><div class="hmSc"><b class="s0">0</b><div class="mid"><span class="t">0:00</span><small class="lb"></small></div><b class="s1">0</b></div><div class="tm b"></div></div>`
    +`<div class="hmL">${L}</div><div class="hmR">${R}</div>${ult}`;
  HM.el=root;HM.cache={};HM.rdy={};HM.top='';HM.pf={t0:performance.now(),done:false,n:0};
  const $q=s=>root.querySelector(s);
  HM.q={hp:$q('.hp'),mh:$q('.mh'),xh:$q('.xh'),bar:$q('.hmBar'),f:$q('.hmBar .f'),tr:$q('.hmBar .tr'),x:$q('.hmBar .x'),sub:$q('.hmSub'),subB:$q('.hmSub b'),subT:$q('.hmSub small'),
    chips:$q('.hmChips'),map:$q('.hmMap'),pf:$q('.hmPf'),u:$q('.hmU'),up:$q('.hmU .pct'),
    top:$q('.hmTop'),ta:$q('.hmTop .tm.a'),tb:$q('.hmTop .tm.b'),s0:$q('.hmTop .s0'),s1:$q('.hmTop .s1'),tt:$q('.hmTop .t'),tl:$q('.hmTop .lb'),
    slots:[...root.querySelectorAll('.hmS')].map(el=>{const ci=+el.dataset.ci,S=ci>=1&&ci<=4?SPELL_LIST[k.ids[ci-1]]:null;
      return {el,ci,n:el.querySelector('.n'),rc:el.querySelector('.rc'),sid:S&&S.id,key:(el.querySelector('.k')||{}).textContent||''};})};
}
// fixed portrait: re-shot only until the file model is in and standing for a moment, then frozen (user 2026-12-10: "fixed pic, no more moving")
function hmPortrait(me,v){
  const pf=h4PfMode(v);hmSet('pf',pf,x=>HM.q.map.classList.toggle('pf',x));
  if(!pf||HM.pf.done)return;
  const o=PM3.get(me.id),now=performance.now();
  if(!o||!me.al)return;
  H4PF.t=0;h4Portrait(me,HM.q.pf,1);HM.pf.n++;
  if(o.fileModel&&now-HM.pf.t0>2500&&HM.pf.n>3)HM.pf.done=true;}
// top bar: class heads in team colour order (mine left), dead = grey + respawn seconds
// Top bar faces: one-off render of each player's real model face (only that model + lights drawn, clear bg), cached as an image
// key = player id + class; shot again once ~4 s later (the file model may load after the first shot)
const HMF={N:72,rt:null,cam:null,buf:null,cv:null};
function hmFaceShot(id){const o=PM3.get(id);if(!o||!o.g||!scene)return null;const N=HMF.N;
  if(!HMF.rt){HMF.rt=new THREE.WebGLRenderTarget(N,N,{samples:4});HMF.rt.texture.colorSpace=THREE.SRGBColorSpace;HMF.cam=new THREE.PerspectiveCamera(22,1,.05,6);
    HMF.buf=new Uint8Array(N*N*4);HMF.cv=document.createElement('canvas');HMF.cv.width=HMF.cv.height=N;}
  const g=o.g,ry=g.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry),P=g.position,c=HMF.cam;
  c.position.set(P.x+fx*1.7,P.y+1.74,P.z+fz*1.7);c.lookAt(P.x,P.y+1.6,P.z);c.updateMatrixWorld();
  const vis=[],bg=scene.background,fog=scene.fog,was=gl.getRenderTarget(),cc=gl.getClearColor(new THREE.Color()),ca=gl.getClearAlpha(),gv=g.visible;
  for(const ch of scene.children)if(ch!==g&&!ch.isLight&&ch.visible){vis.push(ch);ch.visible=false;}
  let url=null;
  try{scene.background=null;scene.fog=null;g.visible=true;gl.setRenderTarget(HMF.rt);gl.setClearColor(0,0);gl.clear();gl.render(scene,c);
    gl.readRenderTargetPixels(HMF.rt,0,0,N,N,HMF.buf);
    const x=HMF.cv.getContext('2d'),im=x.createImageData(N,N);for(let y=0;y<N;y++)im.data.set(HMF.buf.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);
    x.putImageData(im,0,0);url=HMF.cv.toDataURL('image/png');}
  catch(e){}
  finally{for(const ch of vis)ch.visible=true;scene.background=bg;scene.fog=fog;g.visible=gv;gl.setRenderTarget(was);gl.setClearColor(cc,ca);}
  return url;}
function hmFaces(P){const now=performance.now();if(now-HM.faceT<250)return;   // at most one shot per 250 ms
  for(const p of P){const k=p.id+':'+getKit(p.id).path,f=HM.face[k];
    if(f&&(f.n>=2||now-f.t<4000))continue;
    const u=hmFaceShot(p.id);HM.faceT=now;if(u)HM.face[k]={url:u,t:now,n:f?f.n+1:1};return;}}
function hmTopBar(me,v){
  const Q=HM.q,team=v.mode==='tdm'||v.mode==='cap'||v.mode==='quid'||teamOn(v);
  hmSet('topOn',!!team,x=>Q.top.hidden=!x);if(!team)return;
  const P=v.P||[],my=me.tm|0,A=P.filter(p=>(p.tm|0)===my),B=P.filter(p=>(p.tm|0)!==my);
  const head=(p,ally)=>{const pid=PATHS[getKit(p.id).path]?.id||'frost',me2=p.id===me.id;
    return `<div class="hd${me2?' me':''}" data-id="${esc(p.id)}" style="--tc:${TEAMC[p.tm|0]}"><div class="fc"><img alt=""><b class="rs"></b></div><span class="cl">${hmGlyph(pid)}</span><i class="hb"><u></u></i></div>`;};
  const key=A.map(p=>p.id+getKit(p.id).path).join(',')+'|'+B.map(p=>p.id+getKit(p.id).path).join(',');
  if(HM.top!==key){HM.top=key;
    Q.ta.innerHTML=A.map(p=>head(p,1)).join('');Q.tb.innerHTML=B.map(p=>head(p,0)).join('');
    Q.s0.style.color=TEAMC[my];Q.s1.style.color=TEAMC[1-my];
    for(const k of Object.keys(HM.cache))if(k.startsWith('hd'))delete HM.cache[k];}
  for(const p of P){const el=(Q.ta.querySelector(`[data-id="${CSS.escape(p.id)}"]`)||Q.tb.querySelector(`[data-id="${CSS.escape(p.id)}"]`));if(!el)continue;
    const dead=!p.al||p.dn,ally=(p.tm|0)===my,f=HM.face[p.id+':'+getKit(p.id).path];
    if(f){const im=el.querySelector('img');if(im&&im.dataset.u!==String(f.t)){im.dataset.u=String(f.t);im.src=f.url;el.classList.add('hasf');}}
    hmSet('hd'+p.id,dead?'x'+Math.max(0,Math.ceil(p.rs||0)):(ally?clamp(p.hp/p.mh,0,1).toFixed(2):'1'),x=>{const d=x[0]==='x';el.classList.toggle('dead',d);
      el.querySelector('.rs').textContent=d&&+x.slice(1)>0?x.slice(1):'';el.querySelector('u').style.width=(d?0:+x*100)+'%';});}
  hmFaces(P);
  const ts=v.mode==='cap'&&v.cp?v.cp.rw:v.ts||[0,0];   // capture: round wins
  hmSet('s0',ts[my]|0,x=>Q.s0.textContent=x);hmSet('s1',ts[1-my]|0,x=>Q.s1.textContent=x);
  hmSet('tt',v.mode==='cap'&&v.cp?'ROUND '+v.cp.rd:v.ot?'ต่อเวลา':fmtTime(Math.max(0,v.tm|0)),x=>Q.tt.textContent=x);
  hmSet('tl',v.mode==='quid'?'ควิดดิช':v.mode==='cap'?'CAPTURE':'TEAM DEATHMATCH',x=>Q.tl.textContent=x);
  hmSet('tlow',v.mode!=='cap'&&!v.ot&&v.tm<=30,x=>Q.tt.classList.toggle('low',x));}
// js/38 skips its plain top line when this bar is up
const hmTopOn=v=>!!(HM.el&&!HM.el.hidden&&HM.q&&HM.q.top&&!HM.q.top.hidden);
function hudMinDraw(me,v,lay){
  lay+='|'+SKORD.join('');
  if(!HM.el||HM.lay!==lay){HM.lay=lay;hmBuild(me,v);}
  HM.drawn=true;if(HM.el.hidden)HM.el.hidden=false;
  const Q=HM.q,k=getKit(me.id);
  {const P0=PATHS[k.path]||PATHS[0];if(HM_BACV[P0.id])hmBaAnim(me,P0);}
  hmSet('hs',hmHs().toFixed(3),s=>HM.el.style.setProperty('--hs',s));
  // HP: number + one bar (tick every 25 / 50) + trailing damage + extra HP (xh) as a cyan overlay
  const per=me.mh>300?50:25,hr=clamp(me.hp/me.mh,0,1),xh=me.xh|0;
  if(hr>=H4.trail){H4.trail=hr;H4.hold=0.45;}else if((H4.hold-=HUDF.dt)<=0)H4.trail=Math.max(hr,H4.trail-HUDF.dt*0.6);
  hmSet('tk',(per/me.mh*100).toFixed(2),x=>Q.bar.style.setProperty('--tk',x+'%'));
  hmSet('f',hr.toFixed(3),x=>Q.f.style.width=x*100+'%');
  hmSet('tr',H4.trail.toFixed(3),x=>Q.tr.style.width=x*100+'%');
  hmSet('xb',clamp(xh/me.mh,0,1).toFixed(3),x=>Q.x.style.width=x*100+'%');
  hmSet('hp',me.hp,x=>Q.hp.textContent=x);hmSet('mh',me.mh,x=>Q.mh.textContent='/ '+x);hmSet('xh',xh,x=>Q.xh.textContent=x>0?'+'+x:'');
  hmSet('low',hr<0.35&&me.al,x=>HM.el.classList.toggle('low',x));
  {const [sf,stx,sbk,shide]=h4Shield(me,k);
    hmSet('sb',sf.toFixed(3),x=>Q.subB.style.width=x*100+'%');hmSet('st',stx,x=>Q.subT.textContent=x);
    hmSet('sk',sbk,x=>Q.sub.classList.toggle('brk',x));hmSet('sh',shide,x=>Q.sub.style.display=x?'none':'');}
  {let s='';for(const [bit,ic] of STATUS_ICO)if((me.fm|0)&bit)s+=`<span>${ic}</span>`;hmSet('ch',s,x=>Q.chips.innerHTML=x);}
  // skill slots: cooldown shade from the top (--r) + seconds • ready again = short accent flash (one-shot) • press-again tag
  for(const S of Q.slots){const st=slotState(me,v,S.ci),ok=st.ready&&!st.dim,key='c'+S.ci;
    hmSet(key+'c',(st.ready?'':'cd ')+(st.hl?'on ':'')+(st.dim?'dim':''),()=>{S.el.classList.toggle('wait',!st.ready);S.el.classList.toggle('on',!!st.hl);S.el.classList.toggle('dim',!!st.dim);});
    const r=st.bar>0?st.bar:clamp(st.ratio||0,0,1);
    hmSet(key+'r',r.toFixed(3),x=>S.el.style.setProperty('--r',x));
    hmSet(key+'t',st.txt||'',x=>S.n.textContent=x);
    if(ok&&HM.rdy[S.ci]===false){S.el.classList.remove('pop');void S.el.offsetWidth;S.el.classList.add('pop');}
    HM.rdy[S.ci]=ok;
    if(S.rc){const rc=S.sid&&me.al?hmRecast(me,S.sid):null;
      hmSet(key+'rc',rc?rc[0]+rc[1]:'',x=>{S.rc.hidden=!x;S.el.classList.toggle('re',!!x);if(x)S.rc.innerHTML=`${HM_RC_IC[rc[0]]}<span>${esc(rc[1])}</span><kbd>${esc(S.key)}</kbd>`;});}}
  // ultimate (bottom centre): diamond outline fills with the gauge • full = accent + READY
  if(Q.u){const u=Math.min(100,me.u|0);
    hmSet('u',u,x=>{Q.up.textContent=x>=100?'READY':x+'%';Q.u.style.setProperty('--p',x);Q.u.classList.toggle('full',x>=100);});
    hmSet('ud',!!slotState(me,v,-2).dim,x=>Q.u.classList.toggle('dim',x));}
  hmPortrait(me,v);hmTopBar(me,v);
  hmSet('mini',!!SET.mini||h4PfMode(v),x=>Q.map.classList.toggle('off',!x));
}
// end of frame: not drawn this frame (victory, no player) = hidden
function hudMinFrame(){if(HM.el&&!HM.drawn&&!HM.el.hidden)HM.el.hidden=true;HM.drawn=false;}
if(window.WD)Object.assign(window.WD,{SET,HM,hudMin});   // headless tests
