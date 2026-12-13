// After Map Builder export: node tools/suncourt-pack.mjs
// Preserve physical data. Consolidate constant colours before the runtime static mesh batch.
import fs from 'node:fs';
const path='assets/maps/sun-court.glb';
const file=fs.readFileSync(path), head=20+file.readUInt32LE(12);
const doc=JSON.parse(file.subarray(20,head)), data=file.subarray(head+8);
if(doc.asset.extras?.courtPacked) throw Error('Already packed');
const extra=[];
let size=data.length;
function add(bytes,target){
  const id=doc.bufferViews.push({buffer:0,byteOffset:size,byteLength:bytes.length,target})-1;
  extra.push(bytes,Buffer.alloc((-bytes.length)&3));size+=(bytes.length+3)&~3;
  return id;
}
const pal=new Map();
let shared;
for(const mesh of doc.meshes)for(const prim of mesh.primitives){
  const m=doc.materials[prim.material],p=m.pbrMetallicRoughness;
  if(!m.name.startsWith('prim_'))continue;
  if(m.doubleSided||p.roughnessFactor!==.92||p.metallicFactor!==0||p.baseColorTexture||m.alphaMode||prim.attributes.COLOR_0!=null)throw Error(m.name);
  shared??=doc.materials.push({name:'Sun Court stone',pbrMetallicRoughness:{roughnessFactor:.92,metallicFactor:0}})-1;
  const count=doc.accessors[prim.attributes.POSITION].count;
  const key=m.name+':'+count;
  if(!pal.has(key)){
    const floats=new Float32Array(count*3);
    for(let i=0;i<count;i++)floats.set(p.baseColorFactor.slice(0,3),i*3);
    pal.set(key,doc.accessors.push({bufferView:add(Buffer.from(floats.buffer),34962),componentType:5126,count,type:'VEC3'})-1);
  }
  prim.attributes.COLOR_0=pal.get(key);
  prim.material=shared;
}
// Skip fully occluded tiles only. Keep a half-metre overlap at all seams.
const src=JSON.parse(fs.readFileSync('maps/build/sun-court.json'));
const blockers=src.objs.filter(o=>o.t==='box'&&o.y===0&&o.col===1&&!o.rot&&!o.brk&&o.sy>=9);
if(!src.objs.some(o=>o.t==='kit:suncourt/sunstone'&&o.x===60&&o.z===45&&o.s===1&&!o.rot))throw Error('Check paving bounds');
blockers.push({x:60,z:45,sx:36,sz:26});
const prim=doc.meshes[doc.nodes.find(n=>n.name==='ground').mesh].primitives[0];
const get=i=>{const a=doc.accessors[i],v=doc.bufferViews[a.bufferView];return data.subarray((v.byteOffset||0)+(a.byteOffset||0))};
const points=get(prim.attributes.POSITION),index=get(prim.indices),a=doc.accessors[prim.indices];
if(a.componentType!==5123||doc.accessors[prim.attributes.POSITION].max[1]!==0)throw Error('Unexpected terrain');
let n=0;
for(let i=0;i<a.count;i+=6){
  const p=index.readUInt16LE(i*2)*12;
  const x=points.readFloatLE(p)+.25,z=points.readFloatLE(p+8)+.25;
  if(x>=0&&z>=0&&x<120&&z<90&&blockers.some(b=>Math.abs(b.x-x)<b.sx/2-.5&&Math.abs(b.z-z)<b.sz/2-.5))continue;
  index.copy(index,n*2,i*2,i*2+12);n+=6;
}
console.log('Ground triangles saved:',(a.count-n)/3);
a.count=n;
// Opaque solids have outward winding. Cloth and light shafts must remain two sided.
for(const m of doc.materials)if(['court0','court2'].includes(m.name))m.doubleSided=false;
// Compact the ground buffers without changing any surviving triangle attributes.
const ids=Object.values(prim.attributes).concat(prim.indices);
const views=ids.map(id=>doc.bufferViews[doc.accessors[id].bufferView]);
if(views.some((v,i)=>v!==doc.bufferViews[i]||doc.accessors[ids[i]].byteOffset))throw Error('Unexpected ground layout');
const used=new Set();
for(let i=0;i<n;i++)used.add(index.readUInt16LE(i*2));
const order=[...used].sort((a,b)=>a-b), remap=new Map(order.map((v,i)=>[v,i]));
for(let i=0;i<n;i++)index.writeUInt16LE(remap.get(index.readUInt16LE(i*2)),i*2);
a.max=[order.length-1];
const oldEnd=views[3].byteOffset+views[3].byteLength;
let start=0;
for(let i=0;i<4;i++){
  const v=views[i],attr=doc.accessors[ids[i]],stride=v.byteStride||2;
  const buf=get(ids[i]);
  if(i<3){
    if(![4,12].includes(stride))throw Error('Unsupported vertex layout');
    attr.count=order.length;
    const lo=Array(stride===4?4:3).fill(Infinity),hi=lo.map(()=>-Infinity);
    for(let j=0;j<order.length;j++){
      const off=order[j]*stride;
      for(let k=0;k<lo.length;k++){
        const val=stride===4?buf[off+k]:buf.readFloatLE(off+k*4);
        lo[k]=Math.min(lo[k],val);hi[k]=Math.max(hi[k],val);
      }
      buf.copy(buf,j*stride,off,off+stride);
    }
    attr.min=lo;attr.max=hi;
  }
  v.byteLength=attr.count*stride;
  data.copy(data,start,v.byteOffset,v.byteOffset+v.byteLength);
  v.byteOffset=start;start+=v.byteLength;
}
const saved=oldEnd-start;
data.copy(data,start,oldEnd);
size-=saved;
for(const v of doc.bufferViews.slice(4))v.byteOffset-=saved;
doc.buffers[0].byteLength=size;
doc.asset.extras={...doc.asset.extras,courtPacked:true};
const json=Buffer.from(JSON.stringify(doc)),len=(json.length+3)&~3;
const h=Buffer.alloc(28+len,32);file.copy(h,0,0,20);h.writeUInt32LE(h.length+size,8);h.writeUInt32LE(len,12);
json.copy(h,20);h.writeUInt32LE(size,len+20);h.writeUInt32LE(0x004e4942,len+24);
fs.writeFileSync(path,Buffer.concat([h,data.subarray(0,data.length-saved),...extra]));
