// Hall Arena: try to leave the play area at each outer wall (walk + dash + jump + dash 2), and from a tower top. Reports max height and whether outside.
//   node tools/headless.js --game --url "index.html?nosw&playmap=hall-arena" --js tools/probes/edge-escape.js --timeout 300 --quiet
let out0;
for(let i=0;i<100&&!WD.MAPS['hall-arena'];i++)await HL.sleep(100);
await HL.solo({kit:'1',mode:'train'});for(let k=0;k<5&&WD.screen!=='game';k++){WD.hostStart();HL.step(30);await HL.sleep(500);}for(let i=0;i<600&&WD.G.ph!=='play';i++)HL.step(1);HL.step(30);out0=WD.MAPID+' '+WD.G.ph;
const me=HL.me(),I=WD.INPUT,out=[out0];
const inside=()=>me.x>320&&me.x<3120&&me.y>320&&me.y<2160;
const T=[['N wall',1000,520,0,-Math.PI/2],['E wall',2920,1000,0,0],['S wall',1000,1960,0,Math.PI/2],['W wall',520,1000,0,Math.PI],
  ['tower N',1910,600,7.2,-Math.PI/2],['tower S',1520,1880,7.2,Math.PI/2],['pad N',1910,540,0,-Math.PI/2],['corner NE',3000,440,0,-Math.PI/4],['high N 14m',1000,420,14,-Math.PI/2],['high E 20m',3020,1000,20,0]];
for(const [name,x,y,z,a] of T){me.x=x;me.y=y;me.z=z;me.vz=0;me.cd.dodge=0;HL.aim(a,0);I.u=1;let mz=0;
  for(let f=0;f<160;f++){if(f===8||f===40)I.c.sp=(I.c.sp|0)+1;if(f===20||f===50)I.c.jp=(I.c.jp|0)+1;HL.step(1);mz=Math.max(mz,me.z||0);}
  I.u=0;out.push(name+': end '+Math.round(me.x)+','+Math.round(me.y)+' z'+(me.z||0).toFixed(1)+' maxZ '+mz.toFixed(1)+(inside()?' inside':' OUTSIDE'));HL.step(30);}
return out;
