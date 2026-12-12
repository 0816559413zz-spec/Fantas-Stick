// Two-client online test (real PeerJS): one headless Chrome, host tab + guest tab.
// Run: python tools/serve.py, then node tools/probes/mp2-online.js
// Env: MODE=cap|tdm|ffa (room mode), MAP=<id> (force map), CLOSEW=1 (guest closes first-visit Grimoire/creator before READY), NOSTART=1 (stop after the lobby).
// Output: log in shots/mp2.log + shots/mp_host_*.jpg / mp_guest_*.jpg. Both tabs share localStorage, so both get the same random name.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..','..'),BASE='http://localhost:8765/';
const CHROME='C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=1600,H=900,PORT=9400+Math.floor(Math.random()*400);
const out=[];const log=(...a)=>{const s=a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ');console.log(s);out.push(s);};
async function tab(url,name){
  const t=await (await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent('about:blank')}`,{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let id=0;const pend={},errs=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id];return;}
    if(d.method==='Runtime.exceptionThrown'){const e=d.params.exceptionDetails;errs.push('uncaught: '+((e.exception&&e.exception.description)||e.text).slice(0,300));}
    if(d.method==='Runtime.consoleAPICalled'&&(d.params.type==='error'))errs.push('console.error: '+d.params.args.map(a=>a.value??a.description).join(' ').slice(0,300));};
  const cmd=(method,params)=>new Promise((r,j)=>{const i=++id;pend[i]=d=>d.error?j(new Error(method+': '+d.error.message)):r(d.result);ws.send(JSON.stringify({id:i,method,params:params||{}}));});
  const ev=async js=>{const r=await cmd('Runtime.evaluate',{expression:`(async()=>{const PL=g=>{const x=g&&g.players;return Array.isArray(x)?x:x instanceof Map?[...x.values()]:Object.values(x||{});};${js}\n})()`,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(name+': '+((r.exceptionDetails.exception||{}).description||r.exceptionDetails.text));return r.result.value;};
  await cmd('Runtime.enable');await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
  await cmd('Page.navigate',{url:BASE+url});
  for(let i=0;i<240;i++){await sleep(250);try{if(await ev(`return !!(window.WD&&window.WD.G!==undefined&&document.readyState==='complete')`))break;}catch(e){}}
  const shot=async f=>{await cmd('Page.bringToFront');await sleep(1500);const s=await cmd('Page.captureScreenshot',{format:'jpeg',quality:82});fs.mkdirSync(ROOT+'/shots',{recursive:true});fs.writeFileSync(ROOT+'/shots/'+f+'.jpg',Buffer.from(s.data,'base64'));log('shot shots/'+f+'.jpg');};
  return {ev,shot,errs,name};
}
async function waitFor(t,js,ms=20000){const t0=Date.now();while(Date.now()-t0<ms){try{const v=await t.ev(js);if(v)return v;}catch(e){}await sleep(300);}return null;}
const click=sel=>`const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'missing '+${JSON.stringify(sel)};e.click();return 'ok';`;
(async()=>{
  const prof=fs.mkdtempSync(path.join(os.tmpdir(),'mp2-'));
  const ch=spawn(CHROME,['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+prof,'--window-size='+W+','+H,'--no-first-run','--mute-audio','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore'});
  const kill=c=>{try{ch.kill();}catch(e){}setTimeout(()=>{try{fs.rmSync(prof,{recursive:true,force:true});}catch(e){}process.exit(c);},500);};
  setTimeout(()=>{log('TIMEOUT');kill(1);},420000);
  try{
    for(let i=0;i<60;i++){try{await fetch(`http://127.0.0.1:${PORT}/json/version`);break;}catch(e){await sleep(250);}}
    const A=await tab('index.html?nosw','host');
    log('host loaded', await A.ev(`return {scr:WD.screen,look:!!localStorage.getItem('wd_look'),peer:typeof Peer}`));
    // look for guest: copy host's (or default) so ?join auto-joins
    await A.ev(`localStorage.setItem('wd_name','HostA');return 1`);
    log('host btnHost', await A.ev(click('#btnHost')));
    const code=await waitFor(A,`return WD.screen==='lobby'&&WD.NETo.code`,30000);
    log('room code',code);
    if(!code){await A.shot('mp_host_fail');throw new Error('host no room');}
    await sleep(1500);
    const look=await A.ev(`return localStorage.getItem('wd_look')`);
    log('wd_look present',!!look);
    await A.ev(`document.querySelector('#intro')&&(document.querySelector('#intro').style.display='none');return 1`);
    await A.ev(`window.__toasts=[];new MutationObserver(()=>{const t=document.querySelector('#toast').textContent;if(t&&window.__toasts[window.__toasts.length-1]!==t)window.__toasts.push(Math.round(performance.now()/1000)+'s '+t+' scr='+WD.screen);}).observe(document.querySelector('#toast'),{childList:true,characterData:true,subtree:true});return 1`);
    const B=await tab('index.html?nosw&join='+code,'guest');
    await B.ev(`localStorage.setItem('wd_name','GuestB');return 1`);
    let inRoom=await waitFor(B,`return WD.screen==='lobby'&&WD.NETo.hostConn&&WD.NETo.hostConn.open&&WD.NETo.myId`,25000);
    if(!inRoom){log('guest screen',await B.ev(`return {scr:WD.screen,st:document.querySelector('#status')?.textContent,code:WD.NETo.code}`));
      // maybe needs manual join (no look saved)
      log('guest join click', await B.ev(`document.querySelector('#codeIn').value=${JSON.stringify(code)};document.querySelector('#btnJoin').click();return 1`));
      inRoom=await waitFor(B,`return WD.screen==='lobby'&&WD.NETo.hostConn&&WD.NETo.myId`,25000);}
    log('guest in room',inRoom);await B.ev(`const x=[...document.querySelectorAll('button')].find(b=>/เสร็จ/.test(b.textContent)&&b.offsetParent);x&&x.click();document.querySelector('#intro')&&(document.querySelector('#intro').style.display='none');return !!x`).then(v=>log('guest close grimoire',v));
    await sleep(2500);
    const hostView=()=>A.ev(`return {players:PL(WD.G).map(p=>({id:String(p.id).slice(-6),n:p.name,tm:p.lteam,rd:!!p.rd,bot:!!p.ai})),mode:WD.G.mode,plates:document.querySelectorAll('#hRoom .lP:not(.g)').length,ghosts:document.querySelectorAll('#hRoom .lP.g').length}`);
    const guestView=()=>B.ev(`const L=WD.G;return {scr:WD.screen,players:L&&L.players?PL(L).map(p=>({id:String(p.id).slice(-6),n:p.name,tm:p.team,rd:!!p.rd})):null,mode:L&&L.mode,plates:document.querySelectorAll('#hRoom .lP:not(.g)').length,v3:!!document.querySelector('#hRoom.v3'),ready:!!document.querySelector('#hrReady'),start:!!document.querySelector('#hrStart'),readyTx:document.querySelector('#hrReady')?.textContent}`);
    await B.ev(`window.__ch=[];new MutationObserver(()=>{const L=document.querySelector('#chatLog');const t=L&&L.lastChild&&L.lastChild.textContent;if(t&&window.__ch[window.__ch.length-1]!==t)window.__ch.push(Math.round(performance.now()/1000)+'s '+t+' scr='+WD.screen);}).observe(document.body,{childList:true,subtree:true});const c=WD.NETo.hostConn;c&&c.on&&c.on('close',()=>window.__ch.push('CONN CLOSE '+Math.round(performance.now()/1000)+' scr='+WD.screen));return 1`);
    log('HOST after join',await hostView());
    log('GUEST after join',await guestView());
    await A.shot('mp_host_lobby');await B.shot('mp_guest_lobby');
    // host switch to capture mode via drawer chip
    const MODE=process.env.MODE||'cap';log('host mode '+MODE, await A.ev(click('[data-rmode="'+MODE+'"]')));if(process.env.MAP){await sleep(500);log('map',await A.ev(`WD.G.mapPick=${JSON.stringify(process.env.MAP)};WD.broadcastLobby();return WD.G.mapPick`));}
    await sleep(1500);
    log('GUEST mode seen',(await guestView()).mode);
    // host adds a bot to each team
    log('host add bots', await A.ev(`const g=[...document.querySelectorAll('#hRoom [data-gadd]')];if(!g.length)return 'no ghost';g[0].click();return g.length`));
    await sleep(800);
    log('host add bot2', await A.ev(`const g=[...document.querySelectorAll('#hRoom .lP.g[data-gadd]')];const r=g.find(e=>e.dataset.gadd!==g[0].dataset.gadd)||g[0];r&&r.click();return g.length`));
    await sleep(1500);
    if(process.env.CLOSEW){await sleep(1500);log('guest close wheel',await B.ev(`const b=[...document.querySelectorAll('#skw button')].find(x=>/เสร็จ|ร็จ/.test(x.textContent.replace(/\\s/g,'')));b&&b.click();return b?b.textContent:null`));log('guest confirm look',await B.ev(`const b=[...document.querySelectorAll('#creator button')].find(x=>/ยืนยัน/.test(x.textContent));b&&b.click();return !!b`));await A.ev(`const b=[...document.querySelectorAll('#skw button')].find(x=>/ร็จ/.test(x.textContent.replace(/\\s/g,'')));b&&b.click();return 1`);await sleep(1500);}
    // guest ready
    log('guest ready', await B.ev(click('#hrReady')));
    await sleep(1500);
    log('HOST after ready',await hostView());
    log('GUEST after ready',await guestView());
    await A.shot('mp_host_ready');await sleep(6000);await A.shot('mp_host_ready2');log('host chars',await A.ev(`const out=[];WD.scene&&0;return typeof HUB!=='undefined'?Object.keys(HUB).slice(0,40):'noHUB'`));await B.shot('mp_guest_ready');
    // start match
    await A.ev(`window.__big=[];for(const c of WD.NETo.conns.values()){if(c.__w)continue;c.__w=1;const o=c.send.bind(c);c.send=d=>{let n=0;try{n=JSON.stringify(d).length;}catch(e){}if(n>12000)window.__big.push((d&&d.t)+':'+n+'@'+Math.round(performance.now()/1000));return o(d);};c.on('close',()=>window.__big.push('HOSTSIDE CLOSE '+Math.round(performance.now()/1000)));c.on('error',e=>window.__big.push('HOSTSIDE ERR '+(e&&e.message)));const pc=c.peerConnection;pc&&pc.addEventListener('connectionstatechange',()=>window.__big.push('pc '+pc.connectionState));c.dataChannel&&c.dataChannel.addEventListener('error',e=>window.__big.push('dc err '+(e.error&&e.error.message)));}return WD.NETo.conns.size`).then(v=>log('wrapped conns',v));
    if(process.env.NOSTART){fs.writeFileSync(ROOT+'/shots/mp2.log',out.join('\n'));return kill(0);}
    log('host start', await A.ev(click('#hrStart')));
    const gs=await waitFor(B,`return WD.screen==='game'`,40000);
    log('guest in game',gs, 'host scr', await A.ev(`return WD.screen`));
    await sleep(9000);
    const gameInfo=t=>t.name==='guest'?t.ev(`const V=WD.VIEW&&WD.VIEW.cur;const me=V&&V.P&&(Array.isArray(V.P)?V.P:Object.values(V.P)).find(p=>p.id===WD.NETo.myId);return {scr:WD.screen,me:me&&{x:Math.round(me.x),y:Math.round(me.y),hp:me.hp,tm:me.tm},rtt:Math.round(WD.NETo.rtt||0),cp:V&&V.cp?JSON.stringify(V.cp):null}`):t.ev(`const G=WD.G;const me=PL(G).find(p=>p.id===WD.NETo.myId);return {scr:WD.screen,mode:G.mode,map:G.map||G.mapPick,n:PL(G).length,me:me&&{hp:Math.round(me.hp),tm:me.team,x:Math.round(me.x),z:Math.round(me.z||me.y)},cp:G.cp?JSON.stringify(G.cp):null,rtt:Math.round(WD.NETo.rtt||0)}`);
    log('HOST game',await gameInfo(A));log('GUEST game',await gameInfo(B));
    await A.shot('mp_host_game');await B.shot('mp_guest_game');
    // guest moves forward a bit (input) and fires
    await B.ev(`return JSON.stringify(Object.keys(WD.INPUT)).slice(0,300)`);await B.ev(`WD.INPUT.u=1;return 1`).catch(e=>log('input err',e.message));
    await sleep(3000);
    await B.ev(`WD.INPUT.u=0;return 1`).catch(()=>{});
    log('GUEST after move',await gameInfo(B));
    log('HOST sees guest',await A.ev(`const q=PL(WD.G).find(p=>String(p.id).length>20);return q&&{x:Math.round(q.x),y:Math.round(q.y),hp:Math.round(q.hp)}`));
    for(let k=0;k<5;k++){await sleep(9000);log('t+'+(k+1)*9,'HOST',await gameInfo(A));log('t+'+(k+1)*9,'GUEST',await gameInfo(B));}
    await A.shot('mp_host_game2');await B.shot('mp_guest_game2');
    log('arena-sys host',await A.ev(`const g=WD.scene.getObjectByName('arena-sys');return g?g.children.length:0`));log('arena-sys guest',await B.ev(`const g=WD.scene.getObjectByName('arena-sys');return g?g.children.length:0`));log('host big sends',await A.ev(`return window.__big`));log('guest chatlog',await B.ev(`return window.__ch`));log('host toasts',await A.ev(`return window.__toasts`));log('host chat',await A.ev(`return [...document.querySelectorAll('#chatLog *,#chat *,.chatLine,.cl')].map(e=>e.textContent).filter(Boolean).slice(-12)`));log('guest chat',await B.ev(`return [...document.querySelectorAll('#chatLog *,#chat *,.chatLine,.cl')].map(e=>e.textContent).filter(Boolean).slice(-12)`));
    log('host errors',[...new Set(A.errs)].slice(0,15));log('guest errors',[...new Set(B.errs)].slice(0,15));
    fs.writeFileSync(ROOT+'/shots/mp2.log',out.join('\n'));
    kill(0);
  }catch(e){log('FAIL',e.message);fs.writeFileSync(ROOT+'/shots/mp2.log',out.join('\n'));kill(1);}
})();
