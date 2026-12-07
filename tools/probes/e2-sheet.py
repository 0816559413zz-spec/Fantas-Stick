import sys,subprocess
# usage: python tools/probes/e2-sheet.py <seg> <start> <step> <out> [cols] [rows]
seg,start,step,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
cols=int(sys.argv[5]) if len(sys.argv)>5 else 5;rows=int(sys.argv[6]) if len(sys.argv)>6 else 2
n=cols*rows
args=['ffmpeg','-y','-loglevel','error']
for i in range(n):args+=['-i','shots/e2_%s_%04d.jpg'%(seg,start+i*step)]
fl=''.join('[%d:v]'%i for i in range(n))+'xstack=inputs=%d:layout=%s'%(n,'|'.join('%d_%d'%((i%cols)*640,(i//cols)*360) for i in range(n)))
subprocess.run(args+['-filter_complex',fl,'-frames:v','1',out])
