# Top-down plan sketches for TDM maps round 2 (design pictures, not the game). python tools/tdm-plan-sketch.py
from PIL import Image, ImageDraw, ImageFont
import math
F=ImageFont.truetype('C:/Windows/Fonts/tahoma.ttf',15);FB=ImageFont.truetype('C:/Windows/Fonts/tahomabd.ttf',22);FS=ImageFont.truetype('C:/Windows/Fonts/tahoma.ttf',12)
H={-8:(40,70,110),-5:(70,85,110),-4:(85,95,115),0:(150,140,115),3.5:(190,170,120),4:(195,175,125),6:(225,205,150),7:(235,215,160)}
def hc(h):
    k=min(H,key=lambda a:abs(a-h));return H[k]
class S:
    def __init__(s,W,D,title,sub,base=(150,140,115)):
        s.W,s.D=W,D;s.k=3.2;s.ox=40;s.oy=84;s.im=Image.new('RGB',(int(W*s.k)+80,int(D*s.k)+165),(24,26,32));s.d=ImageDraw.Draw(s.im)
        s.d.rectangle([s.p(0,0),s.p(W,D)],fill=base,outline=(0,0,0));s.d.text((40,12),title,font=FB,fill=(255,220,120));import textwrap
        for i,l in enumerate(textwrap.wrap(sub,int((W*s.k)/7.6))):s.d.text((40,40+i*17),l,font=F,fill=(220,220,220))
        for x in range(0,int(W)+1,20):s.d.line([s.p(x,0),s.p(x,D)],fill=tuple(max(0,c-18) for c in base))
        for z in range(0,int(D)+1,20):s.d.line([s.p(0,z),s.p(W,z)],fill=tuple(max(0,c-18) for c in base))
    def p(s,x,z):return (s.ox+x*s.k,s.oy+z*s.k)
    def rect(s,x0,z0,x1,z1,h=0,lab=None,ol=(0,0,0),fill=None):
        s.d.rectangle([s.p(x0,z0),s.p(x1,z1)],fill=fill or hc(h),outline=ol,width=2)
        if lab:s.lab((x0+x1)/2,(z0+z1)/2,lab)
    def poly(s,pts,h=0,lab=None,fill=None):
        s.d.polygon([s.p(*q) for q in pts],fill=fill or hc(h),outline=(0,0,0))
        if lab:s.lab(sum(q[0] for q in pts)/len(pts),sum(q[1] for q in pts)/len(pts),lab)
    def lab(s,x,z,t,c=(10,10,10)):
        x,y=s.p(x,z);w=s.d.textlength(t,font=FS);s.d.rectangle([x-w/2-3,y-9,x+w/2+3,y+8],fill=(255,255,255));s.d.text((x-w/2,y-8),t,font=FS,fill=c)
    def lane(s,pts,c,w=4):
        P=[s.p(*q) for q in pts];s.d.line(P,fill=c,width=w,joint='curve')
        a,b=P[-2],P[-1];ang=math.atan2(b[1]-a[1],b[0]-a[0])
        for sg in(-1,1):s.d.line([b,(b[0]-14*math.cos(ang+sg*.45),b[1]-14*math.sin(ang+sg*.45))],fill=c,width=w)
    def spawn(s,x,z,t):
        c=(70,140,255) if t=='A' else (255,80,80);x,y=s.p(x,z);s.d.ellipse([x-9,y-9,x+9,y+9],fill=c,outline=(255,255,255),width=2)
    def hp(s,x,z,big=0):
        x,y=s.p(x,z);r=9 if big else 6;s.d.rectangle([x-r,y-r,x+r,y+r],fill=(255,70,120),outline=(255,255,255),width=2);s.d.line([x-r+3,y,x+r-3,y],fill=(255,255,255),width=2);s.d.line([x,y-r+3,x,y+r-3],fill=(255,255,255),width=2)
    def star(s,x,z,lab):
        x,y=s.p(x,z);pts=[(x+13*math.cos(a*math.pi/5-math.pi/2)*(1 if a%2==0 else .45),y+13*math.sin(a*math.pi/5-math.pi/2)*(1 if a%2==0 else .45)) for a in range(10)];s.d.polygon(pts,fill=(255,230,60),outline=(0,0,0))
        if lab:s.lab(*(( (x-s.ox)/s.k,(y-s.oy)/s.k+6)),lab)
    def pad(s,x,z,ang):
        x,y=s.p(x,z);s.d.ellipse([x-7,y-7,x+7,y+7],fill=(120,255,200),outline=(0,0,0));s.d.line([x,y,x+20*math.cos(ang),y+20*math.sin(ang)],fill=(120,255,200),width=3)
    def legend(s):
        y=s.im.height-62;x=40
        for t,c in [('-8 / -5 low',hc(-5)),('0 ground',hc(0)),('+3.5..4 mid',hc(4)),('+6..7 high',hc(6.5))]:
            s.d.rectangle([x,y,x+18,y+14],fill=c,outline=(0,0,0));s.d.text((x+24,y),t,font=FS,fill=(230,230,230));x+=130
        for t,c in [('high lane',(255,200,40)),('mid lane',(90,220,255)),('close lane',(255,110,200))]:
            s.d.line([x,y+7,x+30,y+7],fill=c,width=4);s.d.text((x+36,y),t,font=FS,fill=(230,230,230));x+=120
        s.d.text((40,y+22),'blue/red dot = spawn cluster  pink cross = health (big = large)  star = landmark / timed orb  green = jump pad   grid 20 m   (sketch for review, not final)',font=FS,fill=(200,200,200))
    def save(s,n):s.legend();s.im.save(n);print(n)
YL,CY,PK=(255,200,40),(90,220,255),(255,110,200)
def sym(fn,W,D):  # draw item and its 180-degree twin
    fn(lambda x,z:(x,z));fn(lambda x,z:(W-x,D-z))

# 1 Sunken Temple 280x180
W,D=280,180;s=S(W,D,'1) Sunken Temple  280 x 180 m  (replaces Sunken Ring)','Desert temple at sunset. No ring: 3 lanes W->E, sunken court is the hub with the timed orb + big health. Team terraces overlook it (counter perches).',(205,180,135))
def t1(f):
    s.rect(*f(0,0),*f(1,1),0) if 0 else None
s.rect(4,40,52,140,0,'A base (3 spawn yards)');s.rect(228,40,276,140,0,'B base')
s.rect(116,66,164,114,-5,'SUNKEN COURT -5');s.star(140,90,'obelisk 35 m + orb 60 s');s.hp(140,100,1)
for x0 in (62,186):s.rect(x0,62,x0+32,118,3.5,'terrace +3.5')
s.rect(56,22,224,34,6,'colonnade walkway +6 (arches every 14 m)')
s.rect(60,150,220,162,-4,'cistern tunnel -4 (roofed, light shafts)')
for x in (125,155):s.rect(x-4,114,x+4,150,-4)
for x in (120,160):s.rect(x-3,34,x+3,66,3.5)
s.rect(98,40,182,60,0,'north market');s.rect(98,120,182,146,0,'south garden')
for P in [(30,60),(30,90),(30,120)]:s.spawn(*P,'A')
for P in [(250,60),(250,90),(250,120)]:s.spawn(*P,'B')
for P in [(140,156),(70,28),(210,28)]:s.hp(*P)
s.pad(100,100,-1.2);s.pad(180,80,1.9)
s.lane([(52,40),(60,30),(220,30),(228,40)],YL);s.lane([(52,90),(116,90),(164,90),(228,90)],CY);s.lane([(52,140),(62,156),(218,156),(228,140)],PK)
s.save('designs/tdm-maps-v2/1-sunken-temple.png')

# 2 Twin Bridges 300x190
W,D=300,190;s=S(W,D,'2) Twin Bridges  300 x 190 m  (bigger, 3 real lanes)','Mountain gorge with river -8 across the middle. North: long stone bridge (long lane). Middle: floating rock islands + jump pads up from the river. South: roofed wooden bridge (close lane).',(120,150,110))
s.rect(132,0,168,190,-8,'');s.lab(150,100,'GORGE + river -8')
s.rect(110,34,190,46,4,'stone bridge +4 (gatehouse mid)');s.rect(144,28,156,52,7)
s.rect(110,146,190,158,4,'roofed bridge (close)')
for (x,z) in [(138,82),(150,96),(162,110)]:s.rect(x-6,z-6,x+6,z+6,2)
s.lab(150,72,'rock islands +2');s.star(150,96,'orb 60 s');s.hp(150,128,1)
s.rect(40,30,110,160,0,'A village (houses, alleys)');s.rect(190,30,260,160,0,'B village')
s.rect(70,60,100,90,6,'A perch +6');s.rect(200,100,230,130,6,'B perch +6')
for P in [(12,50),(12,95),(12,140)]:s.spawn(*P,'A')
for P in [(288,50),(288,95),(288,140)]:s.spawn(*P,'B')
for P in [(55,170),(245,20),(140,40),(160,152)]:s.hp(*P)
s.pad(140,120,-1.57);s.pad(160,72,-1.57)
s.lane([(20,50),(110,40),(190,40),(280,50)],YL);s.lane([(20,95),(126,95),(174,95),(280,95)],CY);s.lane([(20,140),(110,152),(190,152),(280,140)],PK)
s.save('designs/tdm-maps-v2/2-twin-bridges.png')

# 3 High Keep 280x200
W,D=280,200;s=S(W,D,'3) Highkeep  280 x 200 m  (replaces Hex Keep)','Castle town. Centre keep = hub (gallery +5, cellar -4 big health, great gates open/close on a timer). North ramparts = high lane. South lower town = close lane.',(140,140,150))
s.rect(0,14,280,30,6,'rampart wall-walk +6 with 3 towers');s.rect(60,10,76,34,7);s.rect(132,10,148,34,7);s.rect(204,10,220,34,7)
s.rect(118,78,162,122,0,'KEEP hall');s.rect(118,78,162,86,5);s.rect(118,114,162,122,5);s.lab(140,74,'gallery +5')
s.rect(126,90,154,110,-4,'cellar -4');s.hp(140,100,1);s.star(140,82,'keep spire 40 m')
s.rect(96,60,184,140,0) if 0 else None
s.rect(20,140,260,190,0,'LOWER TOWN: houses, market, breakable walls');s.rect(4,50,46,150,0,'A gatehouse yard');s.rect(234,50,276,150,0,'B gatehouse yard')
s.rect(60,60,110,140,0,'A courtyard');s.rect(170,60,220,140,0,'B courtyard')
s.rect(64,64,84,80,4,'');s.rect(196,120,216,136,4,'')
for P in [(20,70),(20,100),(20,130)]:s.spawn(*P,'A')
for P in [(260,70),(260,100),(260,130)]:s.spawn(*P,'B')
for P in [(140,22),(80,170),(200,170)]:s.hp(*P)
s.pad(100,40,-1.57);s.pad(180,40,-1.57)
s.lane([(40,55),(60,22),(220,22),(240,55)],YL);s.lane([(46,100),(118,100),(162,100),(234,100)],CY);s.lane([(40,145),(70,170),(210,170),(240,145)],PK)
s.save('designs/tdm-maps-v2/3-highkeep.png')

# 4 Lantern Canal (new) 300x200, corner spawns, point symmetric
W,D=300,200;s=S(W,D,'4) Lantern Canal  300 x 200 m  (NEW)','Night canal city, spawns in opposite corners. Centre diagonal = canal plaza with lantern tower (orb + big health). Each team owns one covered bazaar on its flank (close lane). The raised lantern viaduct +7 crosses the other diagonal over the plaza and links both flanks (high lane). Climbable caravan bridges over the canal = mobility shortcuts.',(110,105,125))
s.poly([(0,118),(110,64),(190,136),(300,82),(300,100),(196,152),(104,48),(0,136)],-4,None,(60,110,150));s.lab(60,100,'canal -1.5 (shallow, slows)');s.lab(240,100,'canal')
s.poly([(36,36),(52,30),(264,158),(248,170)],7);s.lab(90,62,'lantern viaduct +7');s.lab(210,138,'viaduct +7')
s.rect(150,140,250,190,0,'A bazaar (roofed, 3 exits)');s.rect(50,10,150,60,0,'B bazaar (roofed, 3 exits)')
s.rect(122,84,178,116,0,'CANAL PLAZA');s.star(150,100,'lantern tower 38 m + orb');s.hp(150,110,1)
s.rect(96,92,104,140,3.5);s.rect(196,60,204,108,3.5);s.lab(100,146,'caravan bridge');s.lab(200,54,'caravan bridge')
s.rect(0,150,50,200,0,'A spawn');s.rect(250,0,300,50,0,'B spawn')
for P in [(14,186),(36,166),(60,192)]:s.spawn(*P,'A')
for P in [(286,14),(264,34),(240,8)]:s.spawn(*P,'B')
for P in [(20,20),(280,180),(70,120),(230,80)]:s.hp(*P)
s.pad(40,48,-.8);s.pad(260,152,2.3)
s.lane([(40,150),(30,60),(44,40),(150,100),(256,160),(270,50)],YL);s.lane([(50,170),(122,100),(178,100),(250,30)],CY);s.lane([(55,190),(200,175),(270,120),(275,50)],PK);s.lane([(25,150),(30,120),(100,35),(250,25)],PK)
s.save('designs/tdm-maps-v2/4-lantern-canal.png')
