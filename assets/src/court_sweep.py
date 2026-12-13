"""Convert the local C-Sweep GLB art master to the student rest pose."""
import heapq
import bpy
import bmesh
from mathutils import Vector
from _kit import mat, palette

COLORS = ['#242137','#202036','#b16d47','#282033','#aaa2ba','#212b54','#8182b4','#212b54',
          '#161322','#e3ba76','#493337','#f7f3ef','#211422','#724037','#52487a','#acaad8']


def ramp(z,a,b):
    t=max(0,min(1,(z-a)/(b-a)))
    return t*t*(3-2*t)


def region(x,y,z):
    # Seed separate material/rig regions, then grow along the scan surface.
    if z>575: return 'neck'
    if x<-182 and -165<z<280 or x<-112 and z>280 and z<485: return 'right'
    if z<-705 or (z<-280 and x<240): return 'legL' if x>32 else 'legR'
    if x>255 and x<363 and y<185 and -186<z<65: return 'left'
    if 211<x<297 and 95<y<189 and 65<z<338: return 'left'
    if x>330 and y>210 or x>237 and z<-190 and y>51 or x>368: return 'cape'
    if 217<x and y>262 or x>231 and y>244: return 'cape'
    if z<-100 and x<219:
        if x>147 and y<23 and z>-258: return 'sash'
        return 'legL' if x>39 else 'legR'
    if -55<x<164 and y<172 and -75<z<480: return 'body'
    return None


def classify(g):
    n=len(g.vertices)
    labels=[None]*n
    dist=[1e9]*n
    links=[[] for _ in labels]
    queue=[]
    for v in g.vertices:
        k=region(*(v.co*1000))
        if k:
            labels[v.index]=k
            dist[v.index]=0
            queue.append((0,v.index))
    heapq.heapify(queue)
    for e in g.edges:
        a,b=e.vertices
        d=(g.vertices[a].co-g.vertices[b].co).length
        links[a].append((b,d))
        links[b].append((a,d))
    while queue:
        cost,i=heapq.heappop(queue)
        if cost>dist[i]: continue
        for j,w in links[i]:
            if cost+w<dist[j]:
                dist[j]=cost+w
                labels[j]=labels[i]
                heapq.heappush(queue,(cost+w,j))
    return labels,links


def paint(k,x,y,z):
    if k=='neck' and z>637: return 2
    if -300<x<-69 and 115<z<469 and x<(-69-.25*(z-115)): return 4
    if x<0 and z>265: return 1
    if 162<z<243 and -78<x<190: return 14
    if k=='cape':
        if z<-60: return 6
        return 5
    if k in ('left','right'):
        if z<25: return 2
        if z<82: return 3
        if z<121: return 8
        if z>377: return 1
        return 4
    if k.startswith('leg'):
        if z<-908: return 8
        if z<-646: return 10
        return 0
    if k=='sash': return 14
    if z>248 and x<0: return 1
    if z>485 and x>114: return 5
    return 1


def fit(k,x,y,z):
    # Convert millimetres to metres, undo the stance and centre on the rig.
    h=(z+947)*.00111
    X=(x-36)*.00111
    Y=(y-149)*.00111
    if k in ('right','left'):
        left=k=='left'
        side='L' if left else 'R'
        t=ramp(z,454,-45)
        X+=t*(.02 if left else -.004)
        Y+=t*(.035 if left else .103)
        h-=t*.09
        a=ramp(h,1.33,1.1)
        b=ramp(h,1,.855)
        weights={'upper_arm_'+side:1-a,'forearm_'+side:a-b,'hand_'+side:b}
    elif k.startswith('leg'):
        side=k[-1]
        t=ramp(z,-85,-765)
        if side=='R':
            X+=.082*t
            Y+=.077*ramp(z,-90,-349)
        else:
            X-=.012*t
            Y-=.078*ramp(z,-127,-549)
        if h<.23:
            import math
            angle=(-.59 if side=='L' else .29)*ramp(h,.23,.095)
            dx=X-(.125 if side=='L' else -.137)
            X+=dx*(math.cos(angle)-1)-Y*math.sin(angle)
            Y=dx*math.sin(angle)+Y*math.cos(angle)
        a=ramp(h,.61,.365)
        b=ramp(h,.17,.065)
        c=ramp(h,.97,.80)
        weights={'hips':1-c,'thigh_'+side:c-a,'shin_'+side:a-b,'foot_'+side:b}
    elif k=='cape':
        t=ramp(h,1.54,.49)
        Y+=.25*t
        X+=.10*t
        weights={'cloak_B':t,'chest':1-t}
    elif k=='neck':
        a=ramp(h,1.67,1.76)
        weights={'chest':1-a,'neck':a}
    else:
        a=ramp(h,1.02,1.21)
        b=ramp(h,1.28,1.47)
        weights={'hips':1-a,'spine':a-b,'chest':b}
    return Vector((X,Y,h)),weights


def build(path,bones):
    original=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    parts=[o for o in bpy.data.objects if o not in original and o.type=='MESH']
    verts=[]; bands={}; faces=[]; colors=[]; weights=[]
    for o in parts:
        g=o.data
        g.transform(o.matrix_world)
        body=len(g.vertices)>30000
        bm=bmesh.new()
        bm.from_mesh(g)
        if body:
            # Remove wand shaft so the game can attach the equipped wand.
            bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.x<-.32 and v.co.y<-.038],context='VERTS')
            bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-6)
            edges=[e for e in bm.edges if e.is_boundary]
            if 0<len(edges)<400: bmesh.ops.holes_fill(bm,edges=edges)
        bm.to_mesh(g);bm.free()
        o.matrix_world.identity()
        if len(g.polygons)>100:
            mod=o.modifiers.new('LOD','DECIMATE')
            mod.ratio=.165 if body else (.085 if len(g.polygons)>10000 else .24)
            bpy.context.view_layer.objects.active=o
            bpy.ops.object.modifier_apply(modifier=mod.name)
        g=o.data
        offset=len(verts)
        if body:
            labels,links=classify(g)
            delta=[]
            for v,k in zip(g.vertices,labels):
                bands[offset+v.index]=1000*(v.co.z-.64*(v.co.x-.30))
                p,w=fit(k or 'body',*(v.co*1000))
                delta.append(p-v.co*1.11)
                weights.append(w)
            for step in range(5):
                ds=[];ws=[]
                for i,neigh in enumerate(links):
                    ids=[i]+[j for j,_ in neigh]
                    ds.append(sum((delta[j] for j in ids),Vector())/len(ids))
                    w={}
                    for j in ids:
                        for b,f in weights[offset+j].items():
                            w[b]=w.get(b,0)+f/len(ids)
                    ws.append(w)
                delta=ds
                weights[offset:]=ws
            verts.extend(v.co*1.11+d for v,d in zip(g.vertices,delta))
        else:
            color={'Clay':2,'Hair':8,'Ink':12,'White':11,'Lip':13,'Iris':10}[g.materials[0].name.split('.')[0]]
            for v in g.vertices:
                verts.append((v.co-Vector((.036,.149,-.947)))*1.11)
                a=ramp(v.co.z,.65,.706)
                weights.append({'neck':1-a,'head':a})
        for f in g.polygons:
            faces.append([offset+i for i in f.vertices])
            if body:
                k=labels[f.vertices[0]] or 'body'
                color=paint(k,*(f.center*1000))
            colors.append(color)
    for o in parts:bpy.data.objects.remove(o,do_unlink=True)
    g=bpy.data.meshes.new('Court B')
    g.from_pydata(verts,[],faces);g.update()
    ob=bpy.data.objects.new('char_student',g)
    bpy.context.scene.collection.objects.link(ob)
    g.materials.append(mat('sweep_palette',img=palette('court_sweep',COLORS),double=True))
    uv=g.uv_layers.new()
    for f,c in zip(g.polygons,colors):
        f.use_smooth=True
        for j in f.loop_indices:
            u=c%4+.5
            if c==6:
                u+=max(-1,min(1,(bands[g.loops[j].vertex_index]+445)/78))
            uv.data[j].uv=(u/4,(c//4+.5)/4)
    groups={b:ob.vertex_groups.new(name=b) for b in bones}
    for i,w in enumerate(weights):
        best=sorted(w.items(),key=lambda x:-x[1])[:4]
        total=sum(x for _,x in best)
        for b,x in best:
            if x>0:groups[b].add([i],x/total,'REPLACE')
    bpy.context.view_layer.update()
    return ob
