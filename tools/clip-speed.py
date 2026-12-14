# natural ground speed of locomotion clips in a GLB: stance-foot horizontal speed relative to the hips
# usage: python tools/clip-speed.py <glb> [clip prefix]
import sys,numpy as np;sys.path.insert(0,__file__.rsplit('\\',1)[0].rsplit('/',1)[0]);import ual_glb as U
g,d=U.load(sys.argv[1]);P=U.parents(g);T0,R0=U.rest(g);idx={n.get('name'):i for i,n in enumerate(g['nodes'])}
pre=sys.argv[2] if len(sys.argv)>2 else ''
for a in g['animations']:
    if not a['name'].startswith(pre):continue
    S,dur=U.sample(g,d,a);N=90;fr=[]
    for t in np.linspace(0,dur,N,endpoint=False):
        T=dict(T0);R=dict(R0)
        for n,c in S.items():
            if 'rotation' in c:R[n]=U.at(c['rotation'],t,True)
            if 'translation' in c:T[n]=U.at(c['translation'],t,False)
        C={};h=U.world(g,P,T,R,idx['hips'],C)[1];fr.append([U.world(g,P,T,R,idx[f],C)[1]-[h[0],0,h[2]] for f in ('foot_L','foot_R')])
    fr=np.array(fr);dt=dur/N;sp=[]
    for k in range(N):
        j=0 if fr[k,0,1]<fr[k,1,1] else 1;v=(fr[(k+1)%N,j]-fr[k,j])/dt;sp.append(np.hypot(v[0],v[2]))
    print(f"{a['name']:16s} {dur:.2f}s  stance speed {np.median(sp):.2f}")
