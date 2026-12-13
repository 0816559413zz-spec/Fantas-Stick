"""Build the reusable Sun Court Map Builder kit. Run from repo root with numpy and Pillow."""
import io, json, struct
from pathlib import Path
from math import pi, sin, cos
import numpy as np
from PIL import Image, ImageDraw

rng = np.random.default_rng(873)
def paint(w,h,color):
    v,u=np.mgrid[:h,:w].astype('f')
    n=sum(np.asarray(Image.fromarray(rng.normal(0,k,(h//s,w//s)).astype('f')).resize((w,h),Image.Resampling.BILINEAR)) for s,k in [(5,3),(21,4),(64,6)])
    return u/w,v/h,np.broadcast_to(np.array(color,dtype='f'),(h,w,3)).copy()+n[...,None]

def finish(c):
    return Image.fromarray(np.clip(c,0,255).astype('uint8'))

def crest(d,x,y,s):
    def pts(a): return [(x+s*i,y+s*j) for i,j in a]
    d.polygon(pts([(-1,-.54),(-.43,-.08),(0,-.85),(.43,-.08),(1,-.54),(.72,.47),(-.72,.47)]),'#f7b346')
    d.polygon(pts([(-.72,.47),(0,-.85),(.05,.47)]),'#ffda82')
    d.polygon(pts([(1,-.54),(.72,.47),(.36,.47)]),'#c07936')
    d.line(pts([(-.72,.56),(.72,.56)]),'#ffe5a0',max(2,int(s*.075)))
    d.polygon(pts([(0,.78),(.1,1.08),(.39,1.19),(.1,1.26),(0,1.64),(-.1,1.26),(-.39,1.19),(-.1,1.08)]),'#ffc059')

def textile():
    u,v,c=paint(768,1536,[14,28,63])
    c+=((1-v)*14+np.cos(u*22)*7-14*np.exp(-u*9))[...,None]
    im=finish(c); d=ImageDraw.Draw(im)
    for m,col,t in [(14,'#bf8032',20),(33,'#ffde87',6),(57,'#c39042',4)]:
        d.line([(m,0),(m,1160),(384,1536-m-24),(768-m,1160),(768-m,0)],col,t)
    d.polygon([(42,10),(726,10),(384,238)],'#121930')
    d.line([(42,35),(384,244),(726,35)],'#f1ba6d',13)
    for x in [95,384,673]:
        d.polygon([(x,20),(x+17,55),(x,90),(x-17,55)],'#e7b054')
    for x in [120,648]:
        d.polygon([(x,862),(x+18,912),(x,962),(x-18,912)],'#ffd781')
    crest(d,384,596,255)
    d.line([(95,1000),(384,1286),(673,1000)],'#d39950',9)
    return im

def glass():
    u,v,c=paint(256,512,[98,151,217])
    im=finish(c);d=ImageDraw.Draw(im)
    for i in range(-1,6):
        for j in range(-1,9):
            x=i*64+(j%2)*32; y=j*64
            pts=[(x,y-64),(x+32,y),(x,y+64),(x-32,y)]
            d.polygon(pts,['#ffc086','#cc97bc','#aab8ff','#72b8ed','#908ae3'][(i+j*2)%5])
            d.line(pts+[pts[0]],'#584372',5)
    d.rectangle((1,1,254,510),outline='#9a653c',width=9)
    crest(d,128,220,77)
    return im

def pavement():
    u,v,c=paint(1536,1024,[75,74,105])
    x,z=(u-.5)*36,(v-.5)*26
    a=x+z*.68
    c+=np.exp(-((a+7)/2.1)**2)[...,None]*[152,91,28]
    c+=np.exp(-((a-5)/3.5)**2)[...,None]*[93,58,26]
    c+=np.exp(-((a+10.1)/.32)**2)[...,None]*[65,46,19]
    for i in [-9,9]:
        for j in [-7,7]:
            c*=1-.52*np.exp(-((x-i)**2+(z-j)**2)/4)[...,None]
    c[(x%2<.028)|(z%2<.028)]*=.66
    c[(x%2>.969)|(z%2>.969)]+=12
    r=np.hypot(x,z)
    c[(abs(r-8.38)<.04)|(abs(r-8.6)<.02)|((abs(abs(z)-5.4)<.034)&(abs(x)>6.5))]=[236,172,84]
    return finish(c)

def marble():
    u,v,c=paint(512,1024,[184,143,119])
    c+=((np.cos(u*pi*2-.9)*.5+.5)*66-42*np.exp(-v*12)-50*np.exp(-(1-v)*10))[...,None]*[1,.84,.62]
    c+=np.exp(-((v-.55-u*.35)/.09)**2)[...,None]*[33,24,7]
    return finish(c)

doc=dict(asset={'version':'2.0'},scenes=[{'nodes':[]}],scene=0,nodes=[],meshes=[],materials=[],bufferViews=[],accessors=[],textures=[],images=[])
blob=bytearray()
def view(data):
    ix=len(doc['bufferViews'])
    doc['bufferViews'].append(dict(buffer=0,byteOffset=len(blob),byteLength=len(data)))
    blob.extend(data);blob.extend(bytes(-len(blob)%4))
    return ix

def mat(pic,em=0):
    k=len(doc['materials'])
    buf=io.BytesIO();alpha=pic.mode=='RGBA'
    pic.save(buf,format='PNG' if alpha else 'JPEG',quality=96 if pic.width==768 else 91)
    doc['images'].append(dict(bufferView=view(buf.getvalue()),mimeType='image/png' if alpha else 'image/jpeg'))
    doc['textures'].append(dict(source=k))
    doc['materials'].append(dict(name='court'+str(k),doubleSided=True,emissiveTexture=dict(index=k),emissiveFactor=[em]*3,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.84,baseColorTexture=dict(index=k))))
    if alpha: doc["materials"][-1]["alphaMode"]="BLEND"
    return k

def acc(data):
    a=np.array(data,dtype='<f4')
    doc['accessors'].append(dict(bufferView=view(a.tobytes()),componentType=5126,type='VEC'+str(a.shape[1]),count=len(a),min=a.min(0).tolist(),max=a.max(0).tolist()))
    return len(doc['accessors'])-1

def mesh(name,material,quads):
    xyz,uv,norm=[],[],[]
    for points,coords in quads:
        a,b,c=map(np.array,points[:3])
        n=np.cross(b-a,c-a);n=n/np.linalg.norm(n)
        for i in [0,1,2,0,2,3]:
            xyz.append(points[i]);uv.append(coords[i]);norm.append(n)
    # Share matching vertices across the two triangles of a quad.
    lookup={}
    indices=[]
    for p,n,t in zip(xyz,norm,uv):
        key=(tuple(p),tuple(n),tuple(t))
        indices.append(lookup.setdefault(key,len(lookup)))
    xyz,norm,uv=zip(*lookup)
    doc['accessors'].append(dict(bufferView=view(np.array(indices,dtype='<u2').tobytes()),componentType=5123,count=len(indices),type='SCALAR'))
    doc['scenes'][0]['nodes'].append(len(doc['nodes']))
    doc['nodes'].append(dict(name=name,mesh=len(doc['meshes'])))
    doc['meshes'].append(dict(primitives=[dict(indices=len(doc['accessors'])-1,attributes=dict(POSITION=acc(xyz),NORMAL=acc(norm),TEXCOORD_0=acc(uv)),material=material)]))

rect=[(0,1),(1,1),(1,0),(0,0)]
mesh('sunstone',mat(pavement(),.23),[([(-18,0,13),(18,0,13),(18,0,-13),(-18,0,-13)],rect)])
mesh('azure',mat(glass(),1.35),[([(-1.1,0,0),(1.1,0,0),(1.1,5,0),(-1.1,5,0)],rect)])
stone=mat(marble(),.21)
u,v,c=paint(512,256,[172,96,29])
c+=((np.sin(u*19)*.5+.5)*62+np.exp(-((v-.32)/.18)**2)*115)[...,None]*[1,1,.8]
gold=mat(finish(c),.59)
def lathe(name,m,profile):
    def p(i,r,y): return (r*sin(i*pi/16),y,r*cos(i*pi/16))
    mesh(name,m,[([p(i,r,y),p(i+1,r,y),p(i+1,R,Y),p(i,R,Y)],[(i/32,1-y/profile[-1][1]),((i+1)/32,1-y/profile[-1][1]),((i+1)/32,1-Y/profile[-1][1]),(i/32,1-Y/profile[-1][1])]) for (r,y),(R,Y) in zip(profile,profile[1:]) for i in range(32)])
lathe('ivory',stone,[(1.316,0),(1.316,19)])
lathe('arcade',stone,[(.509,0),(.509,3.72)])
# A textile sleeve over a projecting brass rail, with two wall brackets.
def pennant():
    def corner(i,j):
        u=i/20
        t=j/6
        v=t*(1-abs(u-.5)*.45)
        z=.14*t+.11*sin(7*pi*u+.7*t)*(.62+.6*t)+.07*sin(t*pi)
        return (3*u-1.5+.13*t*t,6*(1-v),z),(u,v)
    quads=[]
    for i in range(20):
        for j in range(6):
            quads.append(list(zip(*(corner(i+x,j+y) for x,y in [(0,1),(1,1),(1,0),(0,0)]))))
    mesh('velvet',mat(textile(),.23),quads)
    rail=[]
    def spindle(profile,origin,axis):
        def p(t,r,a):
            h,v=r*cos(a*pi/4),r*sin(a*pi/4)
            xyz=(t,h,v) if axis=='x' else (h,v,t)
            return tuple(a+b for a,b in zip(origin,xyz))
        for (t,r),(s,R) in zip(profile,profile[1:]):
            for i in range(8):
                rail.append(([p(t,r,i),p(t,r,i+1),p(s,R,i+1),p(s,R,i)],rect))
    right=[(1.57,.073),(1.59,.141),(1.69,.141),(1.73,.075),(1.87,.15),(2.07,.005)]
    spindle([(-a,b) for a,b in right[::-1]]+right,(0,6,0),'x')
    for x in [-.37,.37]:
        spindle([(-.80,.10),(-.63,.10),(-.59,.063),(0,.063)],(x,6,0),'z')
    mesh('finials',gold,rail)
    children=doc['scenes'][0]['nodes'][-2:]
    doc['scenes'][0]['nodes'][-2:]=[len(doc['nodes'])]
    doc['nodes'].append(dict(name='pennant',children=children))

pennant()
lathe('crown',stone,[(1.117,0),(1.117,4.72)])
lathe('band',gold,[(.92,0),(1,.04),(1,.09),(.96,.125),(.94,.18),(.94,.22)])
# Soft shafts high above the playable lane. Fade before the camera can intersect.
v,u=np.mgrid[:512,:256].astype('f')
u/=256
v/=512
a=(np.sin(pi*u)**2+.32*np.exp(-((u-.15)/.024)**2)+.19*np.sin(22*u)**8)
a*=np.minimum(1,v*10)*(1-v)**1.5*np.sin(pi*u)**.35
rgba=np.zeros((512,256,4),dtype='uint8')
rgba[:,:,:3]=[255,186,86]
rgba[:,:,3]=(130*a).astype('uint8')
mesh('sunshaft',mat(Image.fromarray(rgba),1.1),[([(-6,0,0),(-1,0,0),(6,10,0),(2,10,0)],rect)])
doc['buffers']=[dict(byteLength=len(blob))]
j=json.dumps(doc).encode();j+=b' '*(-len(j)%4)
Path('assets/mapkit/suncourt.glb').write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(j)+len(blob),len(j),0x4e4f534a)+j+struct.pack('<II',len(blob),0x004e4942)+blob)
