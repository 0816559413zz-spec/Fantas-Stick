"""Sun Court C. Build with blender -b --factory-startup -P assets/src/student_build.py -- --court."""
from _kit import MB, V, trs3, g_sphere
from math import sin, cos, tau


def tailor(pal, tint, bones, zb, lathe):
    skin = tint['skin']
    b = MB([pal, skin, tint['eyes']], bones)

    def ball(pos, scale, color, bone, rot=0, n=10):
        b.grid(g_sphere(1, n, max(5, n//2)), trs3(pos, rot=(0,0,rot), scale=scale),
               pal if isinstance(color,int) else color, color if isinstance(color,int) else None, bone)

    def tube(profile, color, bone, x=0, depth=.76, z=0):
        b.grid(lathe(profile,16),trs3((x,0,z),scale=(1,1,depth)),
               pal if isinstance(color,int) else color, color if isinstance(color,int) else None, bone)

    trunk = zb((1.38,'chest'),(1.18,'spine'),(1.05,'spine'),(.91,'hips'))
    tube([(0,1.586),(.14,1.59),(.274,1.54),(.295,1.46),(.267,1.33),(.212,1.14),
          (.218,1.07),(.249,.93),(.255,.855),(0,.85)],2,trunk,depth=.69)
    tube([(.09,1.66),(.122,1.662),(.136,1.55)],0,'chest',depth=.9)
    tube([(.12,1.658),(.124,1.646)],10,'chest',depth=.9)
    tube([(.206,1.144),(.231,1.14),(.235,1.106),(.229,1.085),(.238,1.046),(.219,1.04)],8,trunk)
    tube([(.234,1.109),(.236,1.10)],14,trunk)
    for x,h in ((.125,.32),(.17,.45)):
        b.box((.065,h,.025),trs3((x,1.092-h/2,.153),rot=(-.15,0,.14)),pal,8,trunk)
    for s, side in ((1,'L'),(-1,'R')):
        x=.12*s
        leg=zb((.58,'thigh_'+side),(.38,'shin_'+side))
        tube([(0,.948),(.094,.93),(.126,.835),(.119,.7),(.104,.56),(.095,.51),
              (.104,.475),(.089,.447),(.102,.43),(.084,.375),(.073,.29),(0,.28)],0,leg,x,1)
        tube([(.078,.363),(.105,.36),(.098,.294),(.088,.295),(.073,.164),(.088,.14),
              (.081,.124),(.086,.08),(0,.072)],1,'shin_'+side,x,1)
        tube([(.099,.31),(.098,.297)],15,'shin_'+side,x,1)
        ball((x,.072,.049),(.09,.067,.163),1,'foot_'+side)
        ball((x,.028,.049),(.094,.031,.17),9,'foot_'+side)
        arm=zb((1.264,'upper_arm_'+side),(1.105,'forearm_'+side))
        x=.327*s
        tube([(0,1.55),(.067,1.536),(.092,1.47),(.083,1.33),(.09,1.219),
              (.106,1.184),(.097,1.155),(.105,1.13),(.084,1.075),(.058,1.06)],11,arm,x,1)
        tube([(.064,1.08),(.075,1.076),(.057,.936),(.052,.89)],2,'forearm_'+side,x,1)
        tube([(.058,.945),(.059,.935)],8,'forearm_'+side,x,1)
        hand='hand_'+side
        ball((x,.835,.008),(.054,.084,.061),skin,hand)
        ball((x-.042*s,.85,.048),(.024,.046,.029),skin,hand,-s*.42)

    tube([(.063,1.795),(.07,1.62)],skin,'neck',depth=1)
    # Keep the jaw just above the collar and scale the entire head as one unit.
    head_scale = .73
    def height(y):
        return 1.714 + (y-1.728)*head_scale
    def skull(profile):
        return [(r*head_scale,height(y)) for r,y in profile]
    tube(skull([(0,2.077),(.121,2.04),(.154,1.97),(.156,1.894),(.148,1.829),
          (.118,1.765),(.071,1.732),(0,1.728)]),skin,'head',depth=1.02,z=.012*head_scale)
    def head(pos,scale,c,r=0):
        x,y,z = pos
        ball((x*head_scale,height(y),z*head_scale),tuple(v*head_scale for v in scale),c,'head',r)
    for s in (-1,1):
        head((s*.151,1.862,0),(.029,.045,.029),skin)
        head((s*.165,1.825,.01),(.009,.012,.009),5)
        head((s*.061,1.879,.153),(.034,.018,.011),3,s*.08)
        head((s*.059,1.879,.162),(.014,.016,.005),4)
        head((s*.064,1.916,.156),(.047,.01,.009),4,s*.215)
    head((0,1.84,.167),(.019,.024,.015),skin)
    head((0,1.792,.148),(.039,.005,.005),6,-.05)
    head((0,1.939,-.035),(.163,.171,.153),4)
    for k,(y,r,num,sz) in enumerate(((1.965,.139,12,.052),(2.032,.134,11,.065),(2.097,.086,7,.06),(2.125,.025,3,.047))):
        for i in range(num):
            a=tau*i/num+k*.32
            d=sz*(1+.13*sin(i*7+k))
            head((r*sin(a),y+.014*sin(5*a)+.044*cos(a),r*cos(a)-.015),(d,d*1.08,d),4 if i%4 else 15)
    for i in range(8):
        r=.032-i*.001
        head((.025+.007*sin(i*2),1.931-.046*i,-.172-.019*i),(r,.034,r),5 if i==5 else 4)

    # Draped left shoulder, with a diagonal inlaid stripe cut into the same grid.
    ball((.244,1.521,0),(.153,.084,.204),12,'chest',-.27)
    ball((.179,1.518,.153),(.054,.054,.025),5,'chest')
    ball((.179,1.518,.174),(.034,.034,.009),14,'chest')
    def fold(co):
        t=min(1,max(0,(1.53-co.z)/1.17))
        return {'chest':(1-t)**2,'spine':2*t*(1-t),'cloak_B':t*t}
    rows=[]
    for i in range(17):
        row=[]
        for j in range(13):
            u=j/12
            mid=.74-.24*u
            t=mid*i/11 if i<=11 else mid+.064+(1-mid-.064)*(i-12)/4
            x=.218+.36*t+(.123+.129*sin(t*2.65))*(2*u-1)+.055*sin(t*6)
            y=1.568-1.034*t-.249*t**3*u-.048*u
            z=-.105-.19*sin(t*2.5)-.26*t+.048*cos(u*14+t*4)-.11*(1-u)*(1-t)
            row.append(V((x,y,z)))
        rows.append(row)
    for a,end,c in ((0,11,12),(11,12,14),(12,16,12)):
        for flip in (False,True):
            b.grid((rows[a:end+1],False),trs3(),pal,c,fold,flip=flip,recalc=False)
    return b
