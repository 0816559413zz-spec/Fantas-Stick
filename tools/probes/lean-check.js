// Walk lean check: 8 move directions, chest side tilt / forward lean in the facing frame (deg).
//   node tools/headless.js --game --url "index.html?nosw&cls=earth" --js tools/probes/lean-check.js --timeout 400 --quiet
const q=new URLSearchParams(location.search),id=q.get('cls')||'pyro',path=WD.PATHS.findIndex(p=>p.id===id);
await HL.solo({kit:String(path),mode:'train'});
for(let i=0;i<200&&WD.PRE&&WD.PRE.st!==2;i++){HL.step(1);await HL.sleep(30);}
for(let i=0;i<40&&!HL.o().fileModel;i++){HL.step(2);await HL.sleep(150);}
if(WD.G.en)for(const e of WD.G.en){e.x=-9999;e.y=-9999;}
const p=HL.me(),I=WD.INPUT,T=WD.THREE;const out={};
const D={fwd:[1,0,0,0],back:[0,1,0,0],left:[0,0,1,0],right:[0,0,0,1],fl:[1,0,1,0],fr:[1,0,0,1],bl:[0,1,1,0],br:[0,1,0,1]};
const up=new T.Vector3(),qi=new T.Quaternion(),qc=new T.Quaternion();
const X0=p.x,Y0=p.y;for(const k in D){p.x=X0;p.y=Y0;HL.aim(0,0.02);I.u=I.d=I.l=I.r=0;HL.step(40);
  let sMax=0,sSum=0,fSum=0,n=0;
  for(let i=0;i<90;i++){[I.u,I.d,I.l,I.r]=D[k];HL.step(1);if(i<30)continue;
    const o=HL.o(),ch=o.fileModel.getObjectByName('chest');ch.getWorldQuaternion(qc);(o.b||o.g).getWorldQuaternion(qi);qi.invert();qc.premultiply(qi);   // chest in the model frame
    up.set(0,1,0).applyQuaternion(qc);const side=Math.atan2(up.x,up.y)*57.3,fw=Math.atan2(up.z,up.y)*57.3;sMax=Math.max(sMax,Math.abs(side));sSum+=side;fSum+=fw;n++;}
  out[k]={sideAvg:+(sSum/n).toFixed(1),sideMax:+sMax.toFixed(1),fwdAvg:+(fSum/n).toFixed(1)};}
I.u=I.d=I.l=I.r=0;return {id,out:JSON.stringify(out)};
