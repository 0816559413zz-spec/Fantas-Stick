"""Tiny glTF reader + FK for retargeting (numpy). Quaternions are [x,y,z,w]."""
import json,struct
import numpy as np
def load(path):
    b=open(path,'rb').read();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);data=b[28+n:]
    return g,data
def acc(g,data,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];comp={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    dt={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4'}[a['componentType']];off=v.get('byteOffset',0)+a.get('byteOffset',0)
    stride=v.get('byteStride');cnt=a['count'];sz=np.dtype(dt).itemsize*comp
    if stride and stride!=sz:
        out=np.array([np.frombuffer(data,dtype=dt,count=comp,offset=off+k*stride) for k in range(cnt)])
    else: out=np.frombuffer(data,dtype=dt,count=cnt*comp,offset=off).reshape(cnt,comp) if comp>1 else np.frombuffer(data,dtype=dt,count=cnt,offset=off)
    return out.astype(np.float64) if dt=='<f4' else out
def qmul(a,b):
    x1,y1,z1,w1=a;x2,y2,z2,w2=b
    return np.array([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2])
def qinv(q):return np.array([-q[0],-q[1],-q[2],q[3]])
def qrot(q,v):
    p=np.array([v[0],v[1],v[2],0.]);return qmul(qmul(q,p),qinv(q))[:3]
def qslerp(a,b,t):
    d=np.dot(a,b)
    if d<0:b=-b;d=-d
    if d>.9995:r=a+(b-a)*t;return r/np.linalg.norm(r)
    th=np.arccos(d);return (np.sin((1-t)*th)*a+np.sin(t*th)*b)/np.sin(th)
def qbetween(u,v):
    u=u/np.linalg.norm(u);v=v/np.linalg.norm(v);c=np.cross(u,v);d=np.dot(u,v)
    if d<-.9999:
        ax=np.cross(u,[1,0,0]);ax=ax if np.linalg.norm(ax)>1e-3 else np.cross(u,[0,1,0]);ax/=np.linalg.norm(ax);return np.array([*ax,0.])
    q=np.array([*c,1+d]);return q/np.linalg.norm(q)
def parents(g):
    P={}
    for i,n in enumerate(g['nodes']):
        for c in n.get('children',[]):P[c]=i
    return P
def rest(g):
    T={};R={}
    for i,n in enumerate(g['nodes']):
        T[i]=np.array(n.get('translation',[0,0,0]),float);R[i]=np.array(n.get('rotation',[0,0,0,1]),float)
    return T,R
def world(g,P,T,R,i,cache):
    if i in cache:return cache[i]
    if i in P:
        pq,pt=world(g,P,T,R,P[i],cache);q=qmul(pq,R[i]);t=pt+qrot(pq,T[i])
    else:q=R[i];t=T[i]
    cache[i]=(q,t);return cache[i]
def sample(g,data,anim):
    """-> {node:{'rotation':(times,vals),'translation':...}}, duration"""
    out={};dur=0
    for ch in anim['channels']:
        s=anim['samplers'][ch['sampler']];t=acc(g,data,s['input']);v=acc(g,data,s['output'])
        out.setdefault(ch['target']['node'],{})[ch['target']['path']]=(t,v);dur=max(dur,t[-1])
    return out,dur
def at(tv,t,rot):
    ts,vs=tv
    if t<=ts[0]:return vs[0]
    if t>=ts[-1]:return vs[-1]
    k=np.searchsorted(ts,t)-1;f=(t-ts[k])/(ts[k+1]-ts[k])
    return qslerp(vs[k],vs[k+1],f) if rot else vs[k]+(vs[k+1]-vs[k])*f
