"""Retarget Quaternius Universal Animation Library (CC0) clips onto Student B's rig.
python tools/retarget-ual.py <AnimationLibrary_Godot_Standard.glb> <in student glb> <out glb> [clip=newname ...]
World-space transfer: target world rot(t) = src world rot(t) * src rest^-1 * A * target rest, A = rest-direction alignment
(the source is a T-pose, ours hangs the arms down). Hips translation scaled by hip height."""
import sys,json,struct
import numpy as np
sys.path.insert(0,__import__('os').path.dirname(__file__))
import ual_glb as U
SRC,TIN,TOUT=sys.argv[1:4]
CLIPS=dict(a.split('=') for a in sys.argv[4:]) or {'Walk_Loop':'ual_walk','Jog_Fwd_Loop':'ual_jog','Sprint_Loop':'ual_sprint','Jump_Start':'ual_jump_start','Jump_Loop':'ual_jump_loop','Jump_Land':'ual_jump_land','Idle_Loop':'ual_idle','Roll':'ual_roll'}
MAP={'hips':'DEF-hips','spine':'DEF-spine.001','chest':'DEF-spine.003','neck':'DEF-neck','head':'DEF-head'}
for S in 'LR':
    for a,b in [('upper_arm','upper_arm'),('forearm','forearm'),('hand','hand'),('thigh','thigh'),('shin','shin'),('foot','foot')]:MAP[f'{a}_{S}']=f'DEF-{b}.{S}'
CHILD={'upper_arm':'forearm','forearm':'hand','thigh':'shin','shin':'foot'}
gs,ds=U.load(SRC);gt,dt=U.load(TIN)
Ps,Pt=U.parents(gs),U.parents(gt);Ts,Rs=U.rest(gs);Tt,Rt=U.rest(gt)
ns={n['name']:i for i,n in enumerate(gs['nodes'])};
if 'mixamorig:Hips' in ns:   # Mixamo (converted by tools/mixamo-fbx2glb.py)
    MAP={'hips':'mixamorig:Hips','spine':'mixamorig:Spine','chest':'mixamorig:Spine2','neck':'mixamorig:Neck','head':'mixamorig:Head'}
    for S,M in [('L','Left'),('R','Right')]:
        for a2,b2 in [('upper_arm','Arm'),('forearm','ForeArm'),('hand','Hand'),('thigh','UpLeg'),('shin','Leg'),('foot','Foot')]:MAP[f'{a2}_{S}']=f'mixamorig:{M}{b2}'
elif 'pelvis' in ns and 'DEF-hips' not in ns:   # UAL2 uses Unreal-style bone names
    MAP={'hips':'pelvis','spine':'spine_01','chest':'spine_03','neck':'neck_01','head':'Head'}
    for S in 'LR':
        for a2,b2 in [('upper_arm','upperarm'),('forearm','lowerarm'),('hand','hand'),('thigh','thigh'),('shin','calf'),('foot','foot')]:MAP[f'{a2}_{S}']=f'{b2}_{S.lower()}'
nt={n.get('name',''):i for i,n in enumerate(gt['nodes'])}
Cs,Ct={},{}
W0s={k:U.world(gs,Ps,Ts,Rs,ns[v],Cs) for k,v in MAP.items()}
W0t={k:U.world(gt,Pt,Tt,Rt,nt[k],Ct) for k in MAP}
# facing: rotate the source frame onto the target frame (UAL2 faces another way than UAL1)
def fwd(W):
    l=W['thigh_L'][1]-W['thigh_R'][1];f=np.cross(l,[0,1,0]);f[1]=0;return f/np.linalg.norm(f)
F=U.qbetween(fwd(W0s),fwd(W0t));Fi=U.qinv(F)
A={}
for k in MAP:
    base,side=(k[:-2],k[-1]) if k[-2]=='_' else (k,'')
    ch=CHILD.get(base)
    if base=='hand':ch=None
    if ch:
        dT=W0t[f'{ch}_{side}'][1]-W0t[k][1];dS=W0s[f'{ch}_{side}'][1]-W0s[k][1];A[k]=U.qmul(U.qbetween(U.qrot(Fi,dT),dS),Fi)
    else:A[k]=Fi
for S in 'LR':A[f'hand_{S}']=A[f'forearm_{S}']
hs=W0t['hips'][1][1]/W0s['hips'][1][1]
# target bones in hierarchy order (parents first)
skin=gt['skins'][0]['joints'];order=[];seen=set()
def visit(i):
    if i in seen:return
    if i in Pt and Pt[i] in skin:visit(Pt[i])
    seen.add(i);order.append(i)
for j in skin:visit(j)
rev={v:k for k,v in nt.items()}
data=bytearray(dt)
def add(arr,kind):
    a=np.asarray(arr,dtype='<f4')
    while len(data)%4:data.append(0)
    gt['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=a.nbytes));data.extend(a.tobytes())
    ac=dict(bufferView=len(gt['bufferViews'])-1,componentType=5126,type=kind,count=len(a))
    if kind=='SCALAR':ac.update(min=[float(a.min())],max=[float(a.max())])
    gt['accessors'].append(ac);return len(gt['accessors'])-1
anims={a['name']:a for a in gs['animations']}
# MIRROR=1 (env): bake the clip mirrored (a right-hand punch becomes a left-hand one; user 2026-12-15 Fire Hot Arm = left arm)
import os
MIRROR=os.environ.get('MIRROR')=='1'
def WU(name,T,R,C):qs=U.world(gs,Ps,T,R,ns[MAP[name]],C)[0];return U.qmul(F,U.qmul(U.qmul(U.qmul(qs,U.qinv(W0s[name][0])),A[name]),W0t[name][0]))
def OPP(n):return n[:-1]+('R' if n[-1]=='L' else 'L') if n[-2:] in('_L','_R') else n
_lat=W0t['thigh_L'][1]-W0t['thigh_R'][1];_lat[1]=0;_lat=_lat/np.linalg.norm(_lat)
def MQ(q):   # mirror a rotation across the plane whose normal is the body's side axis
    v=np.array(q[:3]);v=v-2*np.dot(v,_lat)*_lat;return np.array([-v[0],-v[1],-v[2],q[3]])
gt['animations']=[a for a in gt.get('animations',[]) if a['name'] not in CLIPS.values()]
for cname,newname in CLIPS.items():
    tracks,dur=U.sample(gs,ds,anims[cname]);fps=30;N=max(2,int(round(dur*fps))+1);times=np.linspace(0,dur,N)
    outR={i:[] for i in order};outT=[]
    for t in times:
        R=dict(Rs);T=dict(Ts)
        for node,tr in tracks.items():
            if 'rotation' in tr:R[node]=U.at(tr['rotation'],t,True)
            if 'translation' in tr:T[node]=U.at(tr['translation'],t,False)
        C={};Wt={}
        for i in order:
            name=rev[i];par=Pt.get(i)
            pq=Wt[par] if par in Wt else (U.world(gt,Pt,Tt,Rt,par,{})[0] if par is not None else np.array([0,0,0,1.]))
            if name in MAP:
                w=WU(name,T,R,C)
                if MIRROR:   # left/right swapped: the other side's rest-relative turn, mirrored across the body's side plane
                    op=OPP(name);w=U.qmul(MQ(U.qmul(WU(op,T,R,C),U.qinv(W0t[op][0]))),W0t[name][0])
                loc=U.qmul(U.qinv(pq),w);loc/=np.linalg.norm(loc)
            else:loc=Rt[i];w=U.qmul(pq,loc)
            Wt[i]=w;outR[i].append(loc)
        hp=U.qrot(F,U.world(gs,Ps,T,R,ns[MAP['hips']],C)[1]-W0s['hips'][1])
        par=Pt.get(nt['hips']);pq=U.world(gt,Pt,Tt,Rt,par,{})[0] if par is not None else np.array([0,0,0,1.])
        if MIRROR:hp=hp-2*np.dot(hp,_lat)*_lat
        outT.append(hp*hs)   # world offset (y up); to the hips' parent space below
    oT=np.array(outT)
    if 'RM' not in cname:   # root motion out: remove the straight-line ground drift, centre the sway (world x/z)
        drift=oT[-1]-oT[0];drift[1]=0
        print('  root speed',round(float(np.linalg.norm(drift))/max(dur,1e-3),2),'u/s')
        for k in range(len(oT)):oT[k]-=drift*k/(len(oT)-1)
        oT[:,[0,2]]-=oT[:,[0,2]].mean(0)
    par=Pt.get(nt['hips']);pq=U.world(gt,Pt,Tt,Rt,par,{})[0] if par is not None else np.array([0,0,0,1.])
    outT=[Tt[nt['hips']]+U.qrot(U.qinv(pq),h) for h in oT]
    ti=add(times,'SCALAR');an=dict(name=newname,channels=[],samplers=[])
    for i in order:
        q=np.array(outR[i])
        for k in range(1,len(q)):
            if np.dot(q[k],q[k-1])<0:q[k]=-q[k]
        an['samplers'].append(dict(input=ti,output=add(q,'VEC4'),interpolation='LINEAR'));an['channels'].append(dict(sampler=len(an['samplers'])-1,target=dict(node=i,path='rotation')))
    an['samplers'].append(dict(input=ti,output=add(outT,'VEC3'),interpolation='LINEAR'));an['channels'].append(dict(sampler=len(an['samplers'])-1,target=dict(node=nt['hips'],path='translation')))
    gt['animations'].append(an);print(cname,'->',newname,round(dur,2),'s')
gt['buffers'][0]['byteLength']=len(data)
out=json.dumps(gt,separators=(',',':')).encode();out+=b' '*(-len(out)%4)
open(TOUT,'wb').write(struct.pack('<4sIII4s',b'glTF',2,28+len(out)+len(data),len(out),b'JSON')+out+struct.pack('<I4s',len(data),b'BIN\0')+data)
