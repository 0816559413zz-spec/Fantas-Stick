"""Build only student-b.glb. Preserve student rig, wand variants and actions."""
import json, math, struct
from pathlib import Path
import numpy as np
folder=Path(__file__).resolve().parents[1]/'assets'/'chars'
src=(folder/'student.glb').read_bytes()
n=struct.unpack_from('<I',src,12)[0]
g=json.loads(src[20:20+n])
data=bytearray(src[28+n:])
bones=[g['nodes'][i]['name'] for i in g['skins'][0]['joints']]
for node in g['nodes']:
    if node.get('name','').startswith(('hair_','tie_')):
        node.pop('mesh',None)
def attr(a,kind='VEC3',dtype='<f4'):
    a=np.asarray(a,dtype=dtype)
    while len(data)%4:data.append(0)
    view=len(g['bufferViews'])
    g['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=a.nbytes))
    data.extend(a.tobytes())
    ac=dict(bufferView=view,componentType=5126 if dtype=='<f4' else 5123,type=kind,count=len(a))
    if kind=='VEC3':ac.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
    g['accessors'].append(ac)
    return len(g['accessors'])-1
sin,cos,pi=math.sin,math.cos,math.pi
ink='242231'; trim='393445'; pants='34313e'; sole='15141e'; skin='f8c9a1'; hair='221c23'; red='ab2631'; gold='ffb537'
parts=[]
def begin():
    global pos,cols,joints,weights,faces,deltas
    pos,cols,joints,weights,faces,deltas=[],[],[],[],[],[[],[]]
def vertex(pt,color,bone,delta=None):
    pos.append(pt)
    cols.append([(int(color[i:i+2],16)/255)**2.2 for i in [0,2,4]])
    w={bone:1} if isinstance(bone,str) else bone
    joints.append(([bones.index(k) for k in w]+[0]*4)[:4])
    weights.append((list(w.values())+[0]*4)[:4])
    for side in range(2):deltas[side].append(delta[side] if delta else (0,0,0))
    return len(pos)-1
def quad(a,b,c,d,reverse=False):
    for f in [(a,b,c),(a,c,d)]:faces.append(f[::-1] if reverse else f)
def loft(rows,c,b,x=0,z=0,ratio=1,N=14,tilt=0):
    # horizontal rings, top down
    for i,(y,r) in enumerate(rows):
        for k in range(N):
            a=2*pi*k/N
            p=vertex((x+r*sin(a),y+tilt*r*sin(a),z+r*ratio*cos(a)),c,b(y) if callable(b) else b)
            if i:
                q=p+1 if k<N-1 else p+1-N
                quad(p-N,p,q,q-N)
def oval(x,y,z,rx,ry,rz,c,b,N=12,tilt=0):
    loft([(y+ry*cos(pi*k/8),rx*max(.001,sin(pi*k/8))) for k in range(9)],c,b,x,z,rz/rx,N,tilt)
def blend(a,b,lo,hi):
    def w(y):
        t=max(0,min(1,(y-lo)/(hi-lo)))
        return {a:t,b:1-t}
    return w
def end(name,tail=False):
    xyz=np.array(pos); f=np.array(faces)
    normals=np.zeros_like(xyz,dtype=float)
    u=np.cross(xyz[f[:,1]]-xyz[f[:,0]],xyz[f[:,2]]-xyz[f[:,0]])
    for k in range(3):np.add.at(normals,f[:,k],u)
    normals/=np.maximum(1e-10,np.linalg.norm(normals,axis=1)[:,None])
    m=len(g['materials'])
    g['materials'].append(dict(name=name,doubleSided=not tail,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.86)))
    p=dict(material=m,indices=attr(f.ravel(),'SCALAR','<u2'),attributes=dict(POSITION=attr(pos),NORMAL=attr(normals),COLOR_0=attr(cols),JOINTS_0=attr(joints,'VEC4','<u2'),WEIGHTS_0=attr(weights,'VEC4')))
    if tail:p['targets']=[dict(POSITION=attr(d)) for d in deltas]
    parts.append(p)
begin()
for s,S in [(1,'L'),(-1,'R')]:
    x=s*.12
    leg=blend('thigh_'+S,'shin_'+S,.40,.54)
    loft([(1,.01),(.93,.104),(.79,.107),(.6,.095),(.52,.089),(.47,.088),(.42,.087),(.34,.088),(.15,.075),(.11,.078),(.1,.04)],pants,leg,x)
    oval(x,.077,.051,.09,.076,.162,sole,'foot_'+S)
    loft([(.052,.084),(.028,.092),(.012,.087),(.011,0)],'302b34','foot_'+S,x,.052,1.81)
    x=s*.33
    arm=blend('upper_arm_'+S,'forearm_'+S,1.11,1.25)
    oval(s*.305,1.52,0,.122,.1,.115,ink,'upper_arm_'+S)
    loft([(1.575,.065),(1.52,.106),(1.42,.098),(1.3,.086),(1.22,.08),(1.18,.081),(1.13,.079),(1.06,.073),(.98,.066),(.94,.065),(.94,.001)],ink,arm,x)
    loft([(.985,.073),(.975,.08),(.925,.08),(.917,.064)],trim,'forearm_'+S,x)
    oval(x,.862,.014,.068,.09,.072,skin,'hand_'+S)
    oval(x-s*.054,.872,.05,.032,.047,.034,skin,'hand_'+S)
def body(y):
    return blend('chest','spine',1.19,1.44)(y) if y>1.16 else blend('spine','hips',.94,1.14)(y)
loft([(1.64,.085),(1.615,.215),(1.585,.29),(1.53,.318),(1.44,.282),(1.4,.268),(1.26,.232),(1.18,.211),(1.1,.206),(1.01,.225),(.94,.246),(.88,.248),(.85,.214),(.84,.001)],ink,body,ratio=.759,N=20)
loft([(1.113,.214),(1.105,.222),(1.038,.234),(1.031,.23)],sole,body,ratio=.81,N=24)
for y,r,c in [(1.073,.052,'a78154'),(1.073,.036,sole)]:oval(0,y,.181 if c!=sole else .189,r,r*.82,.013,c,body(y),8)
oval(0,1.655,0,.093,.075,.096,skin,'neck')
# scarf collar with alternating woven blocks
for k in range(10):
    for i,(y,r) in enumerate([(1.672,.142),(1.668,.172),(1.645,.2),(1.6,.212),(1.588,.2),(1.592,.15)]):
        for j in range(4):
            a=(k+j/3-.5)*pi/5
            v=vertex((sin(a)*r,y+.016*sin(a),cos(a)*r),red if k%2==0 else gold,'chest')
            if i and j:quad(v-5,v-1,v,v-4)
for i in range(5):
    y=1.6-i*.083
    for j in range(2):
        for k in range(2):
            v=vertex((.006+.142*k-.019*(i+j),y-j*.083,.262-.011*(i+j)),red if i%2==0 else gold,(lambda f:{'chest':1-f,'scarf_1':f})(min(1,(i+j)/4)*.9))   # tail hangs from scarf_1 (flutters in js/72-loco)
    quad(v-3,v-1,v,v-2)
# compact face and swept, layered hair
# head shape (user 2026-12-14: the round head looks odd). HEADV=<key> picks a preview variant; '' = current round head
import os
HEADV=os.environ.get('HEADV','fringe')   # user 2026-12-15 picked E: egg head + bangs
def headpt(dx,dy,dz,rx,ry,rz,sq=2,jaw=1,chinZ=0,back=0,top=1,**_):
    n=(abs(dx)**sq+abs(dy)**sq+abs(dz)**sq)**(1/sq);dx,dy,dz=dx/n,dy/n,dz/n
    x,y,z=dx*rx,dy*ry,dz*rz
    if dy<0:kk=1-(1-jaw)*(-dy)**1.4;x*=kk;z*=kk;z+=chinZ*(-dy)
    else:x*=1+(top-1)*dy
    if dz<0:z+=back*dz*max(0,1-abs(dy+.1)*1.6)
    return x,y,z
def frontz(x,y,P):   # face surface depth at (x, y-from-centre): densest sample of the front half
    best=None
    for i in range(60):
        for k in range(60):
            th=pi*i/59;ph=-pi/2+pi*k/59;p=headpt(sin(th)*sin(ph),cos(th),sin(th)*cos(ph),**P)
            d=(p[0]-x)**2+(p[1]-y)**2
            if p[2]>0 and (best is None or d<best[0]):best=(d,p[2])
    return best[1]
def headmesh(cx,cy,cz,c,b,rx,ry,rz,sq=2,jaw=1,chinZ=0,back=0,top=1,NU=24,NV=18):
    ids=[]
    for i in range(NV+1):
        th=pi*i/NV;row=[]
        for k in range(NU):
            ph=2*pi*k/NU;dx,dy,dz=sin(th)*sin(ph),cos(th),sin(th)*cos(ph)
            x,y,z=headpt(dx,dy,dz,rx,ry,rz,sq,jaw,chinZ,back,top)
            row.append(vertex((cx+x,cy+y,cz+z),c,b))
        ids.append(row)
    for i in range(NV):
        for k in range(NU):quad(ids[i][k],ids[i+1][k],ids[i+1][(k+1)%NU],ids[i][(k+1)%NU])
HEADS={'':None,'round':None,'egg':dict(rx=.178,ry=.206,rz=.18,jaw=.7,chinZ=.03,back=.03),'box':dict(rx=.178,ry=.19,rz=.174,sq=4,jaw=.88,chinZ=.01),
  'chibi':dict(rx=.2,ry=.2,rz=.19,top=1.06,jaw=.6,chinZ=.035,back=.02),'fringe':dict(rx=.178,ry=.206,rz=.18,jaw=.7,chinZ=.03,back=.03)}
BASEH=dict(rx=.183,ry=.194,rz=.176)
HP=HEADS.get(HEADV)
fz=(lambda x,y:frontz(x,y-1.806,HP)-frontz(x,y-1.806,BASEH)) if HP else (lambda x,y:0)   # face features ride on the new surface
if HP:headmesh(0,1.806,0,skin,'head',**HP)
else:oval(0,1.806,0,.183,.194,.176,skin,'head',20)
for s in (-1,1):
    oval(.179*s,1.792,-.004,.026,.043,.031,skin,'head')
    oval(.067*s,1.803,.163+fz(.067,1.803),.016,.022,.01,'241922','head')
    oval(.068*s,1.846,.159+fz(.068,1.846),.035,.006,.01,hair,'head',8,.13*s)
oval(0,1.742,.165+fz(0,1.742),.023,.004,.005,'663d35','head')
oval(0,1.881,-.039,.201,.172,.175,hair,'head',14)
for x,y,z,r,t,c in [(-.073,1.961,.073,.139,.32,'2e262c'),(.061,1.963,.089,.143,.29,'352b32'),(-.1,1.923,.119,.096,.39,'30272c'),(.146,1.904,.05,.062,-.68,'271f26')]:
    oval(x,y,z,r,.071,.079,c,'head',10,t)
if HEADV=='fringe':   # bangs + side locks break the round outline
    for x,t,l in [(-.12,.5,.05),(-.06,.25,.058),(0,-.05,.062),(.06,-.3,.058),(.12,-.55,.05)]:oval(x,1.928,.15+fz(x,1.9)*.5,.045,l,.03,hair,'head',8,t)
    for s_ in (-1,1):oval(.168*s_,1.82,.04,.03,.085,.05,hair,'head',8)
end('Duelist')
# Separate left and right panels with red reverse and rolled hems
begin()
for side,s in enumerate([1,-1]):
    for inner in [0,1]:
        for i in range(13):
            t=i/12
            for j in range(13):
                a=j/12
                phi=.02+.31*t+(1.71-.24*t)*a
                r=.222+.25*t-.006*inner
                x=s*r*sin(phi)
                y=1.04-t*(.76-.13*a-.07*sin(a*pi))
                z=-r*.84*cos(phi)-t*.18+.044*t*sin(2*pi*a)
                d=[(0,0,0)]*2
                d[side]=(s*t*.113,t*t*(.39+.06*a),-t*.52)
                tw=.75*t*t   # hem follows its own leg a little (user 2026-12-14: coat stiff while running)
                v=vertex((x,y,z),red if inner else ink,{'hips':1-tw,('thigh_L' if s==1 else 'thigh_R'):tw},d)
                if i and j:quad(v-14,v-1,v,v-13,(s==1)!=bool(inner))
end('SplitCoat',True)
# All primitives in a glTF mesh need equal target counts. Put coat on its own node.
g['meshes'][0]['primitives']=[parts[0]]
g['meshes'].append(dict(name='SplitCoat',primitives=[parts[1]],weights=[0,0]))
g['nodes'][-1]['children'].append(len(g['nodes']))
g['nodes'].append(dict(name='SplitCoat',skin=0,mesh=len(g['meshes'])-1))
g['buffers'][0]['byteLength']=len(data)
out=json.dumps(g,separators=(',',':')).encode()
out+=b' '*(-len(out)%4)
(folder/'student-b.glb').write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(out)+len(data),len(out),b'JSON')+out+struct.pack('<I4s',len(data),b'BIN\0')+data)
if os.environ.get('PREVIEW'):sys.exit(0) if (sys:=__import__('sys')) else 0   # head previews: mesh only, no clips
# mocap walk/run/jump from Quaternius Universal Animation Library (CC0, assets/source/ual) retargeted onto this rig (user 2026-12-14)
import subprocess,sys
subprocess.run([sys.executable,str(Path(__file__).parent/'retarget-ual.py'),str(folder.parent/'source'/'ual'/'AnimationLibrary_Godot_Standard.glb'),
  str(folder/'student-b.glb'),str(folder/'student-b.glb'),'Walk_Loop=walk','Sprint_Loop=run','Jump_Start=jump_start','Jump_Loop=jump_loop','Jump_Land=jump_land','Idle_Loop=idle','Jog_Fwd_Loop=jog'],check=True)
# UAL2 (CC0, assets/source/ual2): livelier ninja jump
subprocess.run([sys.executable,str(Path(__file__).parent/'retarget-ual.py'),str(folder.parent/'source'/'ual2'/'UAL2_Standard.glb'),
  str(folder/'student-b.glb'),str(folder/'student-b.glb'),'NinjaJump_Start=njump_start','NinjaJump_Idle_Loop=njump_loop','NinjaJump_Land=njump_land'],check=True)
# Mixamo Magic Locomotion Pack (user 2026-12-14: 4-direction walk/run + jump; FBX -> GLB by tools/mixamo-fbx2glb.py)
MX=folder.parent/'source'/'mixamo'/'glb'
for f,n in [('standing_idle','mx_idle'),('Standing_Walk_Forward','mx_walk_f'),('Standing_Walk_Back','mx_walk_b'),('Standing_Walk_Left','mx_walk_l'),('Standing_Walk_Right','mx_walk_r'),
  ('Standing_Run_Forward','mx_run_f'),('Standing_Run_Back','mx_run_b'),('Standing_Run_Left','mx_run_l'),('Standing_Run_Right','mx_run_r'),('Standing_Sprint_Forward','mx_sprint'),
  ('Standing_Jump_Running','mx_jump_start'),('Standing_Jump_Running_Landing','mx_jump_land'),('Standing_Jump','mx_jump_stand')]:
    subprocess.run([sys.executable,str(Path(__file__).parent/'retarget-ual.py'),str(MX/(f+'.glb')),str(folder/'student-b.glb'),str(folder/'student-b.glb'),f.replace('_',' ')+'='+n],check=True)
# Mixamo Pro Magic Pack + Quick Roll To Run (user 2026-12-14: casts, hits, turns, idles, roll); converted into assets/source/mixamo/glb2
MX2=folder.parent/'source'/'mixamo'/'glb2'
for f,n in [('Standing_1H_Magic_Attack_01','mx_atk1'),('Standing_1H_Magic_Attack_02','mx_atk2'),('Standing_1H_Magic_Attack_03','mx_atk3'),('standing_1H_cast_spell_01','mx_cast1'),
  ('Standing_2H_Magic_Attack_01','mx_atk2h1'),('Standing_2H_Magic_Attack_02','mx_atk2h2'),('Standing_2H_Magic_Attack_03','mx_atk2h3'),('Standing_2H_Magic_Attack_04','mx_atk2h4'),('Standing_2H_Magic_Attack_05','mx_atk2h5'),('Standing_2H_Cast_Spell_01','mx_cast2h'),('Standing_2H_Magic_Area_Attack_01','mx_area1'),('Standing_2H_Magic_Area_Attack_02','mx_area2'),('Standing_Block_Start','mx_block_in'),
  ('Standing_React_Small_From_Front','mx_hit_f'),('Standing_React_Large_From_Front','mx_hit_big'),('Standing_React_Small_From_Back','mx_hit_b'),('Standing_React_Small_From_Left','mx_hit_l'),('Standing_React_Small_From_Right','mx_hit_r'),
  ('standing_idle_02','mx_idle2'),('Standing_Idle_03','mx_idle3'),('Standing_Idle_04','mx_idle4'),('Standing_Turn_Left_90','mx_turn_l'),('Standing_Turn_Right_90','mx_turn_r'),('Quick_Roll_To_Run','mx_roll')]:
    if (MX2/(f+'.glb')).exists():
        subprocess.run([sys.executable,str(Path(__file__).parent/'retarget-ual.py'),str(MX2/(f+'.glb')),str(folder/'student-b.glb'),str(folder/'student-b.glb'),f.replace('_',' ')+'='+n],check=True)
# Mixamo Pro Longbow Pack + Great Sword Pack + Skateboarding (user 2026-12-15: bow draw, Frost Lunge/Permafrost, Overload dash, Rock Ride); converted into assets/source/mixamo/glb3
MX3=folder.parent/'source'/'mixamo'/'glb3'
for f,n in [('standing_draw_arrow','mx_bow_draw'),('standing_aim_overdraw','mx_bow_aim'),('standing_aim_recoil','mx_bow_shot'),('standing_dodge_forward','mx_dodge_f'),
  ('great_sword_slide_attack','mx_gs_slide'),('great_sword_attack','mx_gs_atk'),('great_sword_jump_attack','mx_gs_jump'),('great_sword_slash','mx_gs_slash'),('great_sword_high_spin_attack','mx_gs_spin'),('great_sword_casting','mx_gs_cast'),('great_sword_power_up','mx_gs_power'),
  ('Skateboarding','mx_skate')]:
    if (MX3/(f+'.glb')).exists():
        subprocess.run([sys.executable,str(Path(__file__).parent/'retarget-ual.py'),str(MX3/(f+'.glb')),str(folder/'student-b.glb'),str(folder/'student-b.glb'),f.replace('_',' ')+'='+n],check=True)
