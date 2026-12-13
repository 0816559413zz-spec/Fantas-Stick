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
    u,v,c=paint(512,1024,[21,39,76])
    c+=((1-v)*17+np.cos(u*19)*6-12*np.exp(-u*9))[...,None]
    im=finish(c); d=ImageDraw.Draw(im)
    for m,col,t in [(17,'#c1884a',7),(30,'#f6c87a',2)]:
        d.line([(m,0),(m,792),(256,1024-m),(512-m,792),(512-m,0)],col,t)
    d.polygon([(30,22),(480,22),(256,158)],'#192340')
    d.line([(24,28),(256,165),(488,28)],'#ac7d44',4)
    crest(d,256,429,152)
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
    pic.save(buf,format='PNG' if alpha else 'JPEG',quality=91)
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
    doc['scenes'][0]['nodes'].append(len(doc['nodes']))
    doc['nodes'].append(dict(name=name,mesh=len(doc['meshes'])))
    doc['meshes'].append(dict(primitives=[dict(attributes=dict(POSITION=acc(xyz),NORMAL=acc(norm),TEXCOORD_0=acc(uv)),material=material)]))

rect=[(0,1),(1,1),(1,0),(0,0)]
mesh('sunstone',mat(pavement(),.23),[([(-18,0,13),(18,0,13),(18,0,-13),(-18,0,-13)],rect)])
mesh('azure',mat(glass(),1.35),[([(-1.1,0,0),(1.1,0,0),(1.1,5,0),(-1.1,5,0)],rect)])
mesh('pennant',mat(textile(),.32),[([(x,abs(x)*.9,0),(x+1.5,abs(x+1.5)*.9,0),(x+1.5,6,0),(x,6,0)],[(q,1-abs(q-.5)*.45),(q+.5,1-abs(q)*.45),(q+.5,0),(q,0)]) for x,q in [(-1.5,0),(0,.5)]])
stone=mat(marble(),.21)
u,v,c=paint(512,256,[172,96,29])
c+=((np.sin(u*19)*.5+.5)*62+np.exp(-((v-.32)/.18)**2)*115)[...,None]*[1,1,.8]
gold=mat(finish(c),.59)
def lathe(name,m,profile):
    def p(i,r,y): return (r*sin(i*pi/16),y,r*cos(i*pi/16))
    mesh(name,m,[([p(i,r,y),p(i+1,r,y),p(i+1,R,Y),p(i,R,Y)],[(i/32,1-y/profile[-1][1]),((i+1)/32,1-y/profile[-1][1]),((i+1)/32,1-Y/profile[-1][1]),(i/32,1-Y/profile[-1][1])]) for (r,y),(R,Y) in zip(profile,profile[1:]) for i in range(32)])
lathe('ivory',stone,[(1.316,0),(1.316,19)])
lathe('arcade',stone,[(.509,0),(.509,3.72)])
def royal():
    pic=marble();d=ImageDraw.Draw(pic)
    for x in [128,384]:
        for r,col in [(83,'#bf7926'),(74,'#ffdf85'),(70,'#233360')]:
            d.polygon([(x-r,285),(x,285-r*2),(x+r,285),(x+r,545),(x,545+2*r),(x-r,545)],col)
        crest(d,x,372,45)
    # Compensate for the cylinder's UV aspect.
    pic=pic.resize((512,1376)).crop((0,135,512,1159))
    return pic
lathe('crown',mat(royal(),.45),[(1.117,0),(1.117,4.72)])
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
