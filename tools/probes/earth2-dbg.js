const path=WD.PATHS.findIndex(p=>p.id==='earth');
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
const me=HL.me(),out={};const slot=id=>me.kitIds.indexOf(id);
me.cd.e=0;WD.castSlot(me,slot('rockspikes'));for(let i=0;i<30;i++)HL.step(2);
const o=HL.o();out.rs=JSON.stringify(me.rsp);out.o=!!o;out.V=o&&o.rsV?{ph:o.rsV.ph,vis:o.rsV.sp.map(s=>[s.g.visible,s.g.position.x.toFixed(1),s.g.position.y.toFixed(2),s.g.position.z.toFixed(1),s.m.scale.y.toFixed(2),s.g.parent&&s.g.parent.type])}:null;
out.keys=Object.keys(o||{}).filter(k=>/^rs|rr/.test(k));
const v=WD.VIEWo?WD.VIEWo:null;out.v=!!v;
return out;
