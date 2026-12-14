import sys,json,numpy as np
sys.path.insert(0,sys.argv[3]);from bvh import parse,fk
J,ft,D=parse(sys.argv[1]);P,R=fk(J,D);ix={j['name']:i for i,j in enumerate(J)}
h=P[:,ix['Hips']];F=len(D)
leg=np.linalg.norm(J[ix['LeftLeg']]['off'])+np.linalg.norm(J[ix['LeftFoot']]['off'])
fwd=h[-1]-h[0];fwd[1]=0;fwd/=np.linalg.norm(fwd);up=np.array([0,1,0.]);lat=np.cross(up,fwd)   # lat = left
fy=P[:,ix['LeftFoot'],1];thr=fy.min()+0.04*leg
lo=fy<thr;st=[i for i in range(1,F) if lo[i]and not lo[i-1]]
a,b=st[0],st[1];print('cycle frames',a,b,'dur',(b-a)*ft,'steps/s',2/((b-a)*ft),file=sys.stderr)
def fr(v):return [float(v@fwd)/leg,float(v@up)/leg,float(v@lat)/leg]
N=32;out={'leg':float(leg),'dur':(b-a)*ft,'speed':float(np.linalg.norm((h[b]-h[a])[[0,2]])/((b-a)*ft)/leg),'k':[]}
ground=min(P[:,ix['LeftFoot'],1].min(),P[:,ix['RightFoot'],1].min())
for s in range(N):
  t=a+(b-a)*s/N;i=int(t);w=t-i;L=lambda n:P[i,ix[n]]*(1-w)+P[min(i+1,F-1),ix[n]]*w
  hp=L('Hips');row={}
  for sd,pre in (('L','Left'),('R','Right')):
    H=L(pre+'UpLeg');K=L(pre+'Leg');A=L(pre+'Foot');T=L(pre+'ToeBase')
    row['a'+sd]=fr(A-H);row['k'+sd]=fr(K-H);row['t'+sd]=fr(T-A)
    S=L(pre+'Arm');E=L(pre+'ForeArm');W=L(pre+'Hand');row['u'+sd]=fr(E-S);row['f'+sd]=fr(W-E)
    row['c'+sd]=1 if L(pre+'Foot')[1]<ground+0.04*leg else 0
  sp=L('Spine1')-L('LowerBack');nk=L('Head')-L('Neck');row['sp']=fr(sp/np.linalg.norm(sp)*leg);row['hd']=fr(nk/np.linalg.norm(nk)*leg)
  sh=L('RightArm')-L('LeftArm');hip=L('RightUpLeg')-L('LeftUpLeg');row['sh']=fr(sh/np.linalg.norm(sh)*leg);row['hp']=fr(hip/np.linalg.norm(hip)*leg)
  row['y']=float((hp[1]-ground)/leg)
  out['k'].append({k:[round(x,3) for x in v] if isinstance(v,list) else round(v,3) for k,v in row.items()})
json.dump(out,open(sys.argv[2],'w'))
c=[r['cL'] for r in out['k']];print('contactL',''.join(map(str,c)),file=sys.stderr);print('contactR',''.join(str(r['cR']) for r in out['k']),file=sys.stderr)
print('speed legs/s',round(out['speed'],2),'y',[r['y'] for r in out['k']][::4],file=sys.stderr)
