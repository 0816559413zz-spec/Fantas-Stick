// HUD rect probe: runs hud-shot then reports element boxes
const src=await (await fetch('tools/probes/hud-shot.js')).text();
const r0=await (new (Object.getPrototypeOf(async function(){}).constructor)(src))();
const q=s=>[...document.querySelectorAll(s)].map(e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return [s,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),cs.display,cs.flexDirection].join(' ');});
return [r0,...['#hm .hmTop','#hm .hmTop .sc','#hm .hmTop .sc b','#hm .hmTop .mid','#hm .hmMap','#hm .hmPf','#hm .hmInfo','#hm .hmL','#h4'].flatMap(q),document.getElementById('hm').querySelector('.hmTop').outerHTML.slice(0,600)];
