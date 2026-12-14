import numpy as np,re,sys
def parse(path):
    txt=open(path).read().split('MOTION')
    toks=txt[0].split();i=0;joints=[];stack=[];ch=[]
    while i<len(toks):
        t=toks[i]
        if t in('ROOT','JOINT'):joints.append({'name':toks[i+1],'parent':stack[-1] if stack else -1,'ch':[]});i+=2;continue
        if t=='End':joints.append({'name':joints[stack[-1]]['name']+'_end','parent':stack[-1],'ch':[],'end':1});i+=2;continue
        if t=='{':stack.append(len(joints)-1);i+=1;continue
        if t=='}':stack.pop();i+=1;continue
        if t=='OFFSET':joints[-1]['off']=np.array([float(x) for x in toks[i+1:i+4]]);i+=4;continue
        if t=='CHANNELS':n=int(toks[i+1]);joints[-1]['ch']=toks[i+2:i+2+n];i+=2+n;continue
        i+=1
    lines=txt[1].strip().split('\n');ft=float(lines[1].split(':')[1]);data=np.array([[float(x) for x in l.split()] for l in lines[2:]])
    return joints,ft,data
def rot(axis,deg):
    a=np.radians(deg);c,s=np.cos(a),np.sin(a)
    if axis=='X':return np.array([[1,0,0],[0,c,-s],[0,s,c]])
    if axis=='Y':return np.array([[c,0,s],[0,1,0],[-s,0,c]])
    return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def fk(joints,data):
    F=len(data);n=len(joints);P=np.zeros((F,n,3));R=np.zeros((F,n,3,3))
    for f in range(F):
        k=0
        for j,J in enumerate(joints):
            r=np.eye(3);pos=J['off'].copy()
            for c in J['ch']:
                v=data[f,k];k+=1
                if c.endswith('position'):pos['XYZ'.index(c[0])]=v if J['parent']==-1 else pos['XYZ'.index(c[0])]
                else:r=r@rot(c[0],v)
            if J['parent']==-1:
                pos=np.array([data[f,J['ch'].index('Xposition')],data[f,J['ch'].index('Yposition')],data[f,J['ch'].index('Zposition')]]) if 'Xposition' in J['ch'] else pos
                R[f,j]=r;P[f,j]=pos
            else:
                p=J['parent'];R[f,j]=R[f,p]@r;P[f,j]=P[f,p]+R[f,p]@J['off']
    return P,R
if __name__=='__main__':
    for path in sys.argv[1:]:
        J,ft,D=parse(path);P,R=fk(J,D);names=[j['name'] for j in J];ix={n:i for i,n in enumerate(names)}
        h=P[:,ix['Hips']];v=np.diff(h[:,[0,2]],axis=0)/ft;sp=np.linalg.norm(v,axis=1).mean()
        leg=np.linalg.norm(J[ix['LeftLeg']]['off'])+np.linalg.norm(J[ix['LeftFoot']]['off'])
        fy=P[:,ix['LeftFoot'],1];lo=fy<fy.min()+0.6
        # contacts: count rising edges
        edges=np.sum((lo[1:]&~lo[:-1]));print(path.split('/')[-1],'frames',len(D),'speed',round(sp,1),'leg',round(leg,2),'speed/leg',round(sp/leg,2),'Lcontacts',edges,'dur',round(len(D)*ft,2),'duty',round(lo.mean(),2))
    print(names)
