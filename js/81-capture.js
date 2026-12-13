// =====================================================================
//  Capture mode ("ยึดจุด"), overnight 2026-12-12. One point per map (CAPPTS in js/02-data), King-of-the-Hill style.
//  Rules = my starting values (user never answered, decision log in notes/OVERNIGHT-2026-12-12.md): point locked CAPR.unlock s,
//  capture CAPR.capT s solo (more people = faster, max ×CAPR.maxRate), both teams on it = frozen, owner gains CAPR.per %/s,
//  100% wins the round, can't finish while an enemy stands on the point (overtime), best of 3 rounds, respawn CAPR.respawn s.
//  Host: capInit / capTick / capNextRound (modeLogic case 'cap', js/14) • snapshot field cp (js/15-modes) •
//  view: capSync (ring + beacon, called from js/36) + #capHud (DOM under the top bar) • bots: capBotThink (js/15-botnav).
// =====================================================================
const CAPR={unlock:20,capT:7,maxRate:2,per:1,decay:7,rounds:2,respawn:6,roundMax:420,sdMax:60,sdResp:10,rend:4};   // sdMax: sudden-death seconds after an equal-% time limit, sdResp: respawn s during sudden death (user 2026-12-13)   // ⚠ starting values
function capPt(id){return CAPPTS[id||G.map||MAPID]||null;}
function capIn(p,k){return !!k&&p.alive&&!p.downed&&!p.gh&&!(p.awayT>0)&&Math.hypot(p.x-k.x,p.y-k.y)<k.r&&(p.z||0)>=k.lo&&(p.z||0)<=k.hi;}
function capInit(){G.cp={o:-1,p:0,pt:-1,lk:CAPR.unlock,s:[0,0],n:[0,0],ot:0,st:0,rw:[0,0],rd:1,rt:0,w:-1};}
function capTick(dt){
  const c=G.cp,k=capPt();if(!c||!k)return;
  c.rt+=dt;
  const n=[0,0];for(const p of plist())if((p.team===0||p.team===1)&&capIn(p,k))n[p.team]++;c.n=n;
  if(c.lk>0){c.lk-=dt;c.st=0;if(c.lk<=0){c.lk=0;banner('จุดยึดเปิดแล้ว',2);emit({k:'capOpen',x:k.x,y:k.y});}return;}
  const cont=n[0]>0&&n[1]>0,only=cont?-1:n[0]>0?0:n[1]>0?1:-1;
  c.st=cont?2:(only>=0&&only!==c.o)?1:0;   // 0 idle / holding • 1 capturing • 2 contested
  if(!cont){
    if(only>=0&&only!==c.o){
      if(c.pt>=0&&c.pt!==only){c.p=Math.max(0,c.p-dt/CAPR.capT*1.5);if(c.p<=0)c.pt=-1;}   // undo the other team's progress first
      else{c.pt=only;const rate=Math.min(CAPR.maxRate,1+(n[only]-1)*0.5);c.p+=rate*dt/CAPR.capT;
        if(c.p>=1){c.o=only;c.p=0;c.pt=-1;banner(`${TEAMN[only]} ยึดจุดได้`,2);emit({k:'capTake',x:k.x,y:k.y,t:only});}}
    }else if(c.p>0){c.p=Math.max(0,c.p-dt/(only===c.o?CAPR.capT:CAPR.decay));if(c.p<=0)c.pt=-1;}   // empty point / owner back on it: progress drains
  }
  if(c.o>=0){
    const foe=n[1-c.o]>0;c.s[c.o]=Math.min(foe?99:100,c.s[c.o]+CAPR.per*dt);c.ot=foe&&c.s[c.o]>=99?1:0;
    if(c.s[c.o]>=100){capRoundEnd(c.o);return;}
  }else c.ot=0;
  if(c.rt>=CAPR.roundMax&&c.st!==2){   // time limit: higher % wins • equal % = sudden death: first team alone on the point wins, after CAPR.sdMax s a draw (P0 2026-12-13, was: equal % never ended)
    if(c.s[0]!==c.s[1]){capRoundEnd(c.s[0]>c.s[1]?0:1);return;}
    if(!c.sd){c.sd=1;banner('เวลาหมด — sudden death: ทีมแรกที่ยืนบนจุดคนเดียวชนะ',3);}
    if(only>=0){capRoundEnd(only);return;}
    if(c.rt>=CAPR.roundMax+CAPR.sdMax){capRoundEnd(-1);return;}
  }
}
function capRoundEnd(w){   // w = -1: draw round (sudden death ran out) — nobody gets the round
  const c=G.cp;if(w>=0)c.rw[w]++;c.w=w;c.ot=0;c.sd=0;
  banner(w>=0?`${TEAMN[w]} ชนะรอบที่ ${c.rd}`:`รอบที่ ${c.rd} เสมอ`,3);emit({k:'capRound',x:0,y:0,t:w});
  G.ph='rend';G.rendT=CAPR.rend;
}
function capNextRound(){
  const c=G.cp;
  if(c.rw.some(r=>r>=CAPR.rounds)){G.teamScore=c.rw.slice();endMatch();return;}
  c.rd++;G.round=c.rd;Object.assign(c,{o:-1,p:0,pt:-1,lk:CAPR.unlock,s:[0,0],n:[0,0],ot:0,st:0,rt:0,w:-1,sd:0});for(const q of plist())if(q.ai){q.ai.cpw=null;q.ai.cps=null;q.ai.cpUp=null;}
  clearField();
  for(const p of plist()){if(!p.alive){p.alive=true;p.respawn=0;}p.downed=0;p.hp=p.maxHp;}
  placeAll();G.ph='count';G.cdT=3;banner(`รอบที่ ${c.rd}`,2);
}
// ---------- bots: play the point (botThink0, js/15-botnav) ----------
function capBotThink(p,dt){
  const A=p.ai,k=capPt(),c=G.cp;
  if(!k||!c||!p.alive||p.downed){aiBot(p,dt);return;}
  const c0=Object.assign({},p.inp.c);
  aiBot(p,dt);
  if(!A.cps||G.time>A.cpsT){A.cpsT=G.time+rnd(3,6);const a=rnd(0,6.283),r=k.r*0.65*Math.sqrt(Math.random());A.cps={x:k.x+Math.cos(a)*r,y:k.y+Math.sin(a)*r};}
  const inZ=capIn(p,k),need=c.lk<=0&&(c.o!==p.team||c.n[1-p.team]>0||c.p>0),lowHp=p.hp<p.maxHp*0.32;
  let goal=c.lk>0?capWait(p,k):A.cps,direct=false;
  if(k.up&&c.lk<=0&&(p.z||0)<k.lo-0.3){   // raised point: path to a stair foot, then walk straight up it
    let s=A.cpUp;if(!s||(Math.hypot(p.x-s[0],p.y-s[1])>120&&Math.hypot(p.x-s[2],p.y-s[3])>140)){s=null;let bd=1e9;for(const u of k.up){const d=Math.hypot(p.x-u[0],p.y-u[1]);if(d<bd){bd=d;s=u;}}A.cpUp=null;}
    if(A.cpUp||Math.hypot(p.x-s[0],p.y-s[1])<70){A.cpUp=s;goal={x:s[2]+(k.x-s[2])*0.3,y:s[3]+(k.y-s[3])*0.3};direct=true;}else goal={x:s[0],y:s[1]};
  }else A.cpUp=null;
  const pot=lowHp?botPotSpot(p,900):null;if(pot&&!(inZ&&need&&c.n[p.team]<=1))goal=pot;   // hurt: grab a health pack unless I'm the only one holding
  const tg=A.tg&&A.tg.alive&&!A.tg.downed?A.tg:null;
  if(tg){const dd=Math.hypot(tg.x-p.x,tg.y-p.y);
    botNav(p,dt,c0,tg);   // aim + shoot + its own footwork
    if(pot||direct||(need&&!inZ&&dd>150)||(!need&&Math.hypot(p.x-k.x,p.y-k.y)>k.r*3&&dd>520))botWalk(p,dt,goal,direct,true);   // the point comes first: keep shooting while walking there
    return;}
  botWalk(p,dt,goal,direct);
}
function capWait(p,k){   // point locked: wait just outside it, on my side
  const A=p.ai;if(!A.cpw||A.cpwK!==k){const tp=teamPts(p.team),sp=tp&&tp[0]?{x:tp[0][0],y:tp[0][1]}:{x:p.x,y:p.y},a=Math.atan2(sp.y-k.y,sp.x-k.x)+rnd(-0.6,0.6);A.cpwK=k;   // teamPts gives [x,y] (was read as .x/.y = NaN, P0 2026-12-13)
    A.cpw={x:k.x+Math.cos(a)*(k.r+60),y:k.y+Math.sin(a)*(k.r+60)};}
  return A.cpw;
}
function botPotSpot(p,max){   // nearest health pack that is up (js/54 G.potSpots)
  let best=null,bd=max;for(const s of G.potSpots||[]){if(!s.has)continue;const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<bd){bd=d;best=s;}}return best;
}
function botWalk(p,dt,g,direct,fight){   // walk to a goal along the nav grid, unstick when blocked • fight = keep the aim/fire botNav set
  const inp=p.inp;if(!fight){inp.fire=0;inp.sh=0;}
  if(!g){inp.mx=inp.my=0;return;}
  const d=Math.hypot(g.x-p.x,g.y-p.y);if(d<40){inp.mx=inp.my=0;if(fight)return;inp.ax=p.x+Math.cos(p.ang)*300;inp.ay=p.y+Math.sin(p.ang)*300;return;}
  navEnsure();const N=p.bw||(p.bw={path:null,t:0,gx:0,gy:0,sx:p.x,sy:p.y,st:1.5,kick:0});
  N.t-=dt;if(N.t<=0||!N.path||Math.hypot(g.x-N.gx,g.y-N.gy)>60){N.t=rnd(0.7,1.1);N.gx=g.x;N.gy=g.y;N.path=navPath(p.x,p.y,g.x,g.y);}
  const P=N.path;let wx=g.x-p.x,wy=g.y-p.y;
  if(P&&P.length&&!direct){while(P.length>1&&Math.hypot(P[0].x-p.x,P[0].y-p.y)<NAV.c*0.7)P.shift();
    for(let j=Math.min(P.length-1,6);j>0;j--)if(!navRay(p.x,p.y,P[j].x,P[j].y,false)){P.splice(0,j);break;}
    wx=P[0].x-p.x;wy=P[0].y-p.y;}
  const wd=Math.hypot(wx,wy)||1;inp.mx=wx/wd;inp.my=wy/wd;if(!fight){inp.ax=p.x+inp.mx*300;inp.ay=p.y+inp.my*300;}
  N.st-=dt;if(N.st<=0){const mv=Math.hypot(p.x-N.sx,p.y-N.sy);N.st=1.5;if(mv<30){N.path=null;N.t=0;N.kick=0.5;N.ka=Math.random()*6.283;if(Math.random()<0.5)inp.c.sp=(inp.c.sp|0)+1;}N.sx=p.x;N.sy=p.y;}
  if(N.kick>0){N.kick-=dt;inp.mx=Math.cos(N.ka);inp.my=Math.sin(N.ka);}
}
// ---------- view: ring + beacon at the point ----------
const CPV={g:null,map:'',cur:null,ring:null,arc:null,beam:null,mats:[],o:-2,tk:0};
function capClearView(){if(CPV.g){scene.remove(CPV.g);disposeTree(CPV.g);}CPV.g=null;CPV.map='';}
function capBuildView(k){
  capClearView();const g=new THREE.Group(),Y=k.fy,R=k.r/20,X=tx(k.x),Z=tz(k.y);g.position.set(X,Y,Z);
  const gradMat=(h)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    uniforms:{c:{value:new THREE.Color('#e9dcb4')},a:{value:0.5},t:{value:0}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 c;uniform float a,t;varying vec2 vU;void main(){float f=pow(1.-vU.y,3.);float st=smoothstep(.35,1.,.5+.5*sin(vU.x*260.+t*1.5)*sin(vU.x*67.-t));float e=smoothstep(.07,.0,vU.y);gl_FragColor=vec4(c*a*(f*(.25+.55*st)+e*1.2),1.);}'});
  const cur=new THREE.Mesh(new THREE.CylinderGeometry(R,R,2.4,128,1,true),gradMat());cur.position.y=0.7;g.add(cur);CPV.cur=cur;
  const lineM=new THREE.MeshBasicMaterial({color:hdr('#e9dcb4',1.4),transparent:true,opacity:0.5,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(R,0.035,6,128),lineM);ring.rotation.x=Math.PI/2;ring.position.y=1.9;g.add(ring);CPV.ring=ring;
  const arcM=new THREE.MeshBasicMaterial({color:hdr('#ffffff',2),transparent:true,opacity:0.95,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  const arc=new THREE.Mesh(new THREE.RingGeometry(R-0.02,R+0.16,128,1,Math.PI/2,Math.PI*2),arcM);arc.rotation.x=-Math.PI/2;arc.position.y=1.92;g.add(arc);CPV.arc=arc;CPV.pr=-1;
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.18,26,10,1,true),gradMat());beam.material.uniforms.a.value=0.65;beam.position.y=13;g.add(beam);CPV.beam=beam;
  const dia=new THREE.Mesh(new THREE.OctahedronGeometry(0.42,0),new THREE.MeshBasicMaterial({color:hdr('#f2e6c0',1.6),wireframe:true}));dia.position.y=6.5;g.add(dia);CPV.dia=dia;
  scene.add(g);CPV.g=g;CPV.map=MAPID;
}
function capSync(v,me,now,dt){
  const k=v.mode==='cap'&&capPt(v.mp||MAPID),c=v.cp;
  if(!k||!c){if(CPV.g)capClearView();capHud(null);return;}
  if(!CPV.g||CPV.map!==MAPID)capBuildView(k);
  const my=me?me.tm|0:0,tc=t=>t<0?'#e9dcb4':t===my?'#6fb4ff':'#ff5a52';
  const col=c.lk>0?'#8b8f99':c.st===2?(Math.sin(now/90)>0?'#ffb04a':'#ffffff'):c.st===1?tc(c.pt):tc(c.o);
  const t=now/1000;CPV.cur.material.uniforms.c.value.set(col);CPV.cur.material.uniforms.t.value=t;CPV.cur.material.uniforms.a.value=c.lk>0?0.15:c.st?0.5+0.15*Math.sin(now/120):0.32;
  CPV.beam.material.uniforms.c.value.set(col);CPV.beam.material.uniforms.t.value=t;
  CPV.ring.material.color.copy(hdr(col,1.4));CPV.dia.material.color.copy(hdr(col,1.6));CPV.dia.rotation.y+=dt*(c.st?2.4:0.6);CPV.dia.position.y=6.5+Math.sin(t*1.4)*0.25;
  const pr=c.p||0;if(Math.abs(pr-(CPV.pr||0))>0.004){CPV.pr=pr;const R=k.r/20;CPV.arc.geometry.setDrawRange(0,Math.max(1,Math.round(pr*128))*6);}   // one full ring, drawRange = progress (was a new RingGeometry per 0.4%, P0 2026-12-13)
  CPV.arc.material.color.copy(hdr(tc(c.pt),2));CPV.arc.visible=pr>0.001;
  if(c.o!==CPV.o){if(CPV.o!==-2&&c.o>=0){sfx('parry');capFlash(c.o===my);}CPV.o=c.o;}
  capHud(c,my,me&&capIn({x:me.x,y:me.y,z:me.z,alive:me.al!==0,downed:me.dn},k));
}
// ---------- HUD ----------
const CPH={el:null,k:''};
function capFlash(mine){const e=CPH.el;if(!e)return;e.classList.remove('fl0','fl1');void e.offsetWidth;e.classList.add(mine?'fl0':'fl1');}
function capHud(c,my,inZ){
  if(!c){if(CPH.el)CPH.el.hidden=true;return;}
  if(!CPH.el){const e=document.createElement('div');e.id='capHud';e.innerHTML=`<div class="cS a"><b></b><i><u></u></i></div><div class="cP"><svg viewBox="0 0 60 60"><polygon class="bg" points="30,4 53,17 53,43 30,56 7,43 7,17"/><polygon class="pg" points="30,4 53,17 53,43 30,56 7,43 7,17"/></svg><span></span></div><div class="cS b"><b></b><i><u></u></i></div><div class="cT"></div><div class="cR"></div>`;document.body.appendChild(e);CPH.el=e;CPH.q={a:e.querySelector('.a b'),au:e.querySelector('.a u'),b:e.querySelector('.b b'),bu:e.querySelector('.b u'),pg:e.querySelector('.pg'),bg:e.querySelector('.bg'),ic:e.querySelector('.cP span'),t:e.querySelector('.cT'),r:e.querySelector('.cR')};}
  const Q=CPH.q,e=CPH.el;e.hidden=!!(VIEW.cur&&VIEW.cur.ph==='over');
  const key=[my,Math.round(c.s[0]*10),Math.round(c.s[1]*10),c.o,c.pt,c.st,Math.round((c.p||0)*300),Math.ceil(c.lk),c.ot,c.sd|0,inZ?1:0,c.rw[0],c.rw[1],c.rd,e.hidden?1:0].join();
  if(key===CPH.k)return;CPH.k=key;   // write the DOM only when something shown changed (was every frame incl. innerHTML, P0 2026-12-13)
  const sa=Math.floor(c.s[my]),sb=Math.floor(c.s[1-my]);
  Q.a.textContent=sa+'%';Q.b.textContent=sb+'%';Q.au.style.width=c.s[my]+'%';Q.bu.style.width=c.s[1-my]+'%';
  const own=c.o<0?'n':c.o===my?'a':'b',cap=c.pt<0?'':c.pt===my?'a':'b';
  e.dataset.o=own;e.dataset.c=cap;e.dataset.st=c.lk>0?'lk':c.st===2?'ct':c.st===1?'cp':'';
  Q.pg.style.strokeDashoffset=String(158*(1-(c.p||0)));
  Q.ic.textContent=c.lk>0?Math.ceil(c.lk):'';
  Q.t.textContent=c.sd&&c.st!==2?'sudden death — ยืนบนจุดคนเดียวชนะ':c.lk>0?'จุดยึดจะเปิดใน '+Math.ceil(c.lk)+' วิ':c.ot?'ต่อเวลา':c.st===2?'กำลังแย่งจุด':c.st===1?(c.pt===my?'ทีมเรากำลังยึด':'ศัตรูกำลังยึด'):c.o<0?'ไปยึดจุด':c.o===my?(inZ?'ป้องกันจุด':'ทีมเรายึดจุดอยู่'):'ยึดจุดคืน';
  Q.r.innerHTML=[0,1,2].map(i=>`<i class="${i<c.rw[my]?'a':i>=3-c.rw[1-my]?'b':''}"></i>`).join('')+`<em>ROUND ${c.rd}</em>`;
}
Object.assign(WD,{capPt,capIn,CAPR,capTick,capWait,lobbyBotAdd,botAiFresh,endMatch,hostMapNext,spawnPts,frostGuardSync,frostGuardGain,progAward});   // tests (PROG getter already in js/41) (tools/probes/p0-core.js)
