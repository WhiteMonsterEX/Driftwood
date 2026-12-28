"""Compile the registered architectural parts. Coordinates are native pixels."""
from random import Random
from math import sin
from PIL import Image, ImageDraw, ImageColor

W, H = 224, 192
INK = '#2b231e'
GAP = '#211d1a'
OAK = '#99683d'
TRIM = ['#c7a675','#eee0b8','#92533a','#47705d']
WALL = ['#ad9069','#a47849','#e3d2ac','#a55b44']
DOOR = ['#745336','#546a43','#557275','#95462d']
SHADE = ['#708254','#385843','#52696d','#9e503b']
ROOF = ['#625e58','#565560','#938875']
PARTS = ['support','foundation','frame','west','east','trim','rafters',
         'deck','shingles','chimney','door','left','right','shutterL','shutterR','floor',
         'posts','rail','steps','stains','ivy']
MATERIAL = {'foundation':2,'west':4,'east':4,'trim':4,'chimney':2,'shingles':3,
            'door':4,'shutterL':4,'shutterR':4,'rail':4}


def tone(c, n):
    return tuple(max(0,min(255,x+int(n))) for x in ImageColor.getrgb(c))


def paint(part, state, m):
    im = Image.new('RGBA',(W,H))
    pen = ImageDraw.Draw(im)
    box, line, dot = pen.rectangle, pen.line, pen.point
    rng = Random(part)
    r, pick = rng.randint, rng.choice
    wear = 3-state

    def plank(x,y,w,h,c=OAK,light=0,vertical=False):
        box((x,y,x+w-1,y+h-1),INK)
        box((x+1,y+1,x+w-2,y+h-2),tone(c,light))
        line((x+1,y+h-2,x+1,y+1,x+w-2,y+1),tone(c,light+48))
        if h>=6:
            line((x+1,y+h-2,x+w-2,y+h-2),tone(c,light-36))
        if vertical and w>=5:
            line((x+w-2,y+1,x+w-2,y+h-2),tone(c,light-32))
        for _ in range(max(w,h)//2):
            a,b = r(x+1,x+w-2),r(y+1,y+h-2)
            line((a,b,a if vertical else min(x+w-2,a+r(0,6)),
                  min(y+h-2,b+r(0,6)) if vertical else b),tone(c,light+r(-34,22)))

    def post(x,y,h,c=OAK):
        plank(x,y,7,h,c,-22*wear,True)
        plank(x-1,y,9,5,c,-14*wear)
        plank(x-1,y+h-6,9,6,c,-16*wear)

    def stone(x,y,w,h):
        base = '#a66042' if not m else '#8b8170'
        box((x,y,x+w-1,y+h-1),INK)
        stride = 10 if not m else 15
        for j in range(0,h,5):
            for i in range(-stride//2 if j%2 else 0,w,stride):
                a,b = x+max(1,i),x+min(i+stride-2,w-2)
                if b-a<1 or (not state and r(0,13)==0): continue
                v=r(-24,19)-wear*8
                line((a,y+j+1,b,y+j+1),tone(base,v+44))
                box((a,y+j+2,b,y+j+4),tone(base,v))
                dot((a+1,y+j+2),tone(base,v+28))
        # Irregular rising mortar faces and weathered stone pores.
        for _ in range(w*h//20):
            a,b=r(x+1,x+w-2),r(y+2,y+h-2)
            pixel=im.getpixel((a,b))
            if pixel[3] and pixel[:3]!=ImageColor.getrgb(INK):
                dot((a,b),tuple(max(0,min(255,c+r(-13,9))) for c in pixel[:3]))
        if wear>=2: line((x+w//2,y+2,x+w//2-2,y+7,x+w//2+2,y+10,x+w//2,y+15),INK)

    def lost(x,y):
        return any(((x-a)/b)**2+((y-c)/d)**2 < (1 if not state else 1.32)+.33*sin(x+y)+.16*sin(x*.8)
                   for a,b,c,d in [(78,20,47,14),(165,21,68,13),(49,9,80,7)])

    def runner(points, density=3):
        # Stems follow load-bearing timbers. Lateral shoots grip the surface
        # while the unsupported tips turn down past the drip edge.
        shoots=[]
        for (x,y),(a,b) in zip(points,points[1:]):
            n=max(abs(x-a),abs(y-b))
            line((x+1,y+1,a+1,b+1),'#302b19')
            line((x,y,a,b),'#69632a')
            for j in range(0,n,r(3,5)):
                if r(1,4)>density: continue
                u=x+round((a-x)*j/n)
                v=y+round((b-y)*j/n)
                dx,dy=r(-5,5),r(-4,4)
                if v>167: dx,dy=1,-1
                line((u,v,u+dx,v+dy),'#41461e')
                shoots.append((u+dx,v+dy,r(-13,13)))
        for u,v,t in shoots:
            pen.ellipse((u-3,v-1,u+4,v+4),'#253116')
            for dx,dy in [(-3,1),(2,2),(-2,-1),(2,-1),(0,-3)]:
                a,b=u+dx,v+dy
                c=pick(['#697b26','#76882a','#556f27','#526426','#879433'])
                light=t-dy*6
                pen.polygon([(u,v),(a-1,b),(a,b-1),(a+1,b),(a,b+1)],tone(c,light-12))
                line((a-1,b,a,b-1),tone(c,light+15))
                if r(0,3)==0: dot((a,b-1),'#c9c550')
            dot((u,v),'#3b501d')

    if part=='support':
        box((14,137,203,172),GAP)
        for i in range(16,200,22): post(i,140,35)
    elif part=='foundation':
        for i in (14,45,76,134,165,187): stone(i,155,18,20)
        if state: stone(16,154,184,20)
        else:
            stone(15,146,44,25)
            stone(133,152,65,20)
        # Receding side face and the stone water table under the porch.
        for i in range(16):
            y=173-i
            line((203+i,y-24,203+i,y),INK)
            for j in range(4):
                v=-36 if (i+j*5)%9 else -69
                line((203+i,y-j*5-4,203+i,y-j*5-1),tone('#a66042' if not m else '#8b8170',v))
        for x in range(15,201,19):
            line((x,167,x+16,167),'#a18b6d')
            line((x,168,x+16,168),'#594335')
        line((204,167,218,153),'#786351',2)
    elif part=='frame':
        pen.polygon([(199,68),(206,21),(219,76),(219,155),(199,170)],INK)
        box((14,88,201,145),'#392c22')
        pen.polygon([(12,90),(39,54),(68,90)],'#644733')
        for i,x in enumerate(range(14,201,16)):
            if state==1 and i in (2,7):continue
            plank(x,88,6,60,OAK,-43+(state*7),True)
            if state==0 and i in (2,7):line((x,123,x+4,131,x,139),GAP,3)
            if state==2 and i in (2,7):plank(x-2,111,9,15,OAK,-7,True)
        for x in [16,49,148]: line((x,128,x+37,93),'#755036',4)
        for y in (97,139): plank(13,y,190,7,OAK,-32)
    elif part in ('west','east'):
        a,b=(14,111) if part=='west' else (112,201)
        for j,y in enumerate(range(85,146,6)):
            for i in range(a-(j%3)*16,b,50):
                x,z=max(a,i),min(i+49,b)
                v=r(-10,7)-max(0,107-y)*3-wear*(r(5,11)+max(0,y-125)//2)
                if wear>=2 and (y>=127 or i==14 or x>=160) and r(0,5)<wear-1: continue
                c=WALL[m]
                if state==0 and y>=115 and r(0,3)==1:
                    z=max(x+2,z-r(3,10))
                if x>34: v-=max(0,42-int((y-103)*1.7))
                box((x,y,z,y+5),tone(c,v-60))
                box((x,y+1,z-1,y+5),tone(c,v))
                line((x,y+1,z-1,y+1),tone(c,v+23))
                for _ in range(6+wear*3):
                    u=r(x,z)
                    t=r(y+1,y+5)
                    line((u,t,min(z,u+r(0,5)),t),tone(c,v+r(-12*wear-6,13)))
                if z-x>6: dot((x+2,y+3),'#805d40')
        if m==2:
            for i in range(a+3,b,12): plank(i,93,4,54,WALL[m],-wear*16,True)
        if part=='east':
            for j in range(14):
                y=73+j*6
                c=WALL[m]
                v=-72-wear*5+r(-8,6)
                for i in range(17):
                    u=202+i
                    b=y-i
                    line((u,b,u,b+4),tone(c,v))
                    dot((u,b),tone(c,v+32))
                    if i==14 or (m==2 and i==6): line((u,b,u,b+5),tone(c,v-30))
            for i in range(10):
                a=205+i
                y=112-i
                line((a,y,a,y+20),INK,1)
                if i not in [0,4,9]:
                    line((a,y+3,a,y+15),'#41443b')
                    dot((a,y+8),'#75796b')
            line((204,134,215,123),tone(c,-40),2)
        if a==14:
            for i in range(6): line((14+i*4,87-4*i,49,87-4*i),tone(WALL[m],-28-i*5),3)
    elif part=='trim':
        for i in [12,41,198]: plank(i,88,6,55,TRIM[m],-12*wear,True)
        plank(12,139,192,5,TRIM[m],-12*wear)
        box((21,105,34,130),GAP)
        for i in range(2):
            for j in range(2):
                box((22+i*6,107+10*j,26+i*6,115+10*j),'#35433b')
                line((22+i*6,111+10*j,25+i*6,108+10*j),'#8d917f')
        plank(19,128,17,5,TRIM[m],-25)
        line((6,96,40,55,46,55),INK,8)
        line((6,94,40,53,46,53),tone(TRIM[m],-20*wear),5)
        line((5,92,40,51),tone(TRIM[m],25-15*wear),2)
    elif part=='chimney':
        brick='#aa6242' if not m else '#867968'
        # Counterflashing, running bond, shaded return, oversailing cap and flue.
        pen.polygon([(168,49),(176,36),(205,36),(208,43),(196,51)],INK)
        line((170,47,196,48,206,41),'#8d7863',2)
        stone(173,10,23,35)
        for j in range(7):
            y=10+j*5
            for i in range(8):
                x=196+i
                b=y-i//2
                line((x,b,x,b+4),INK)
                if i!=(3 if j%2 else 7):
                    line((x,b+1,x,b+4),tone(brick,-38-wear*5+r(-7,5)))
                    dot((x,b+1),tone(brick,-10))
        box((171,7,196,13),INK)
        for x in [172,180,188]:
            box((x,8,x+6,11),tone(brick,r(-8,15)))
            line((x,8,x+6,8),tone(brick,54))
        pen.polygon([(196,7),(205,3),(205,9),(196,13)],INK)
        line((197,9,204,6),tone(brick,-24),3)
        pen.polygon([(170,7),(178,1),(206,1),(197,7)],'#c59668',INK)
        line((172,6,197,6),'#ebbe86')
        pen.polygon([(176,5),(180,2),(200,2),(195,5)],GAP)
        line((180,3,197,3),'#54402f')
        if wear>=2: line((186,8,184,12,186,16,184,20),GAP)
    elif part=='rafters':
        box((40,22,203,98),GAP)
        for y in range(27,98,17): plank(40,y,164,4,OAK,-47+state*7)
        for i in range(40,190,48): line((i,24,i+26,73),'#3c2e27',3)
        for x in range(43,204,13):
            if state==1 and x in (69,147):continue
            plank(x,20,4,80,OAK,-25+state*5,True)
            if not state and x in (69,147):line((x,45,x+4,54),GAP,3)
            if state==2 and x in (69,147):plank(x-1,45,7,12,OAK,6,True)
        for x in (50,71,152,167): line((x,59,x+14,56),'#9f693c',2)
        for i in range(10): line((10+i*3,85-4*i,39,59-4*i),'#554433',5)
    elif part=='deck':
        for i in range(8):
            line((10+i*4,86-5*i,38,56-5*i),tone(ROOF[0],-15+i*2),4)
            line((10+i*4,88-5*i,38,58-5*i),INK)
        for y in range(22,99,6):
            for x in range(39,204):
                if state>=2 or not lost(x,y):
                    line((x,y,x,y+5),tone(OAK,-34+state*5+r(-9,6)))
                    dot((x,y+5),INK)
    elif part=='shingles':
        # Roof return sits behind the face. The projecting lower pitch
        # shades the gallery and runs past the side fascia.
        pen.polygon([(201,19),(207,19),(222,83),(210,106),(203,99)],INK)
        for i in range(10):
            line((205,21,210+i,100-i*2),tone(ROOF[m],-29-i*3))
        line((206,20,221,82,210,102),tone(ROOF[m],-10),2)
        line((207,102,220,81),tone(OAK,-16),2)
        for row in range(12):
            y=21+row*7
            left,right=40-row//2,203+row//2
            i=left-row%2*3
            while i<right:
                end=i+(7 if m==2 else r(6,9))
                x,z=max(i,left),min(end-1,right)
                i=end
                if z<=x: continue
                if state<2 and (lost(x+3,y+3) or r(0,36)==0):
                    if r(0,2)==0: line((x,y,x+1,y+4),tone(OAK,5),2)
                    continue
                c=ROOF[m]
                shade=r(-17,17)-row//3*3+(12 if row>=9 else 0)+round(sin(x*.039+y*.061)*8)
                b=y+r(0,1)
                if m==2:
                    box((x,y,z,y+7),tone(c,shade))
                    line((x,y,x,y+7),tone(c,-36))
                    line((x+1,y,x+1,y+7),tone(c,32))
                    if wear and r(0,4)==0: line((x+2,y,x+2,y+6),'#925838')
                    continue
                for j in range(x,z+1):
                    n=shade+r(-9,8)
                    length=b+6-(1 if j==z else 0)
                    if j==x: n-=28
                    line((j,y,j,length),tone(c,n-21))
                    line((j,y+2,j,length-1),tone(c,n))
                    dot((j,length-1),tone(c,n+r(16,43)))
                    dot((j,length),tone(c,n-53))
                    if r(0,3)==0: dot((j,length-2),tone(c,n-23))
        if m!=2:
            for j in range(wear*130):
                x,y=r(42,201),r(24,97)
                if im.getpixel((x,y))[3]:
                    line((x,y,x+r(0,2),y),pick(['#584332','#755637','#a48149','#3c3427','#766930']))
        for i in range(40,201,12): plank(i,18,13,6,ROOF[m],r(4,20))
        if not state:
            for x,y in [(56,52),(74,60),(174,70),(149,75)]:
                line((x,y,x+8,y-2),INK,4)
                line((x,y-1,x+8,y-3),tone(OAK,-15),2)
        for y in [79,100]:
            plank(34,y,177,5,TRIM[0] if y==100 else ROOF[m],-26-10*wear)
        line((39,20,34,99),tone(ROOF[m],24),3)
        for i in range(38,204,12):
            line((i,101,i+9,101),tone(TRIM[0],r(-39,30)))
            dot((i+2,102),INK)
        for i in range(40,201,10):
            line((i,79,i+7,79),tone(OAK,r(-34,16)))
        line((204,20,210,99),tone(ROOF[m],-36),3)
        line((205,22,211,99),tone(ROOF[m],8))
        for i in range(39,205,13):
            box((i,104,i+5,107),INK)
            line((i,104,i+3,104),'#a57950')
            line((i,105,i+2,105),'#725134')
        for x in range(35,209):
            y=98+r(-1,1)
            line((x,y,x,99),tone(ROOF[m],r(-27,0)))
        line((34,100,210,100),tone(TRIM[0],8-wear*10))
        line((34,103,209,103),'#462f21')
        if state==2:
            for x,y,w in [(63,39,32),(144,62,39)]:
                for k in range(3): plank(x+r(-4,4),y+5*k,w,6,OAK,r(-4,15))
        # A projecting front-facing gable frames the porch entrance.
        # Native tile orthogonal construction; only the roof surface changes
        # with covering work. Its timber plate and weathered edges stay aligned.
        peak=(111,49)
        pen.polygon([(70,100),peak,(153,100)],'#2e2924')
        pen.polygon([(76,98),(111,56),(146,98)],tone(OAK,-17-wear*6))
        for y in range(63,98,5):
            inset=max(0,round((98-y)*.81))
            a,b=76+inset,146-inset
            if b<=a: continue
            line((a,y,b,y),tone(OAK,-46-wear*5))
            for x in range(a,b,5):
                dot((x,y+1),tone(OAK,r(-15,20)-wear*6))
        # Decorative structural framing around a small loft vent.
        box((105,77,118,95),INK)
        for j in range(79,94,3):
            line((107,j,116,j),tone(OAK,-33-wear*4))
            line((107,j+1,116,j+1),tone(OAK,10-wear*9))
        line((72,100,111,51,151,100),INK,9)
        line((73,97,111,51,150,97),tone(ROOF[m],-8-wear*6),6)
        line((74,95,111,50,149,95),tone(ROOF[m],34-wear*4),2)
        line((76,100,111,57,146,100),tone(TRIM[0],-17-wear*10),2)
        if state<2:
            for x,y in [(86,82),(123,73),(141,94)]:
                box((x,y,x+3,y+4),GAP)
        if state==2:
            line((94,74,99,81),tone(OAK,32),3)
        plank(77,98,69,5,TRIM[0],-29-wear*8)
    elif part=='door':
        box((94,103,130,148),GAP)
        line((95,109,95,145),tone(TRIM[0],-44))
        line((129,109,129,146),tone(TRIM[0],-83))
        plank(96,104,5,44,TRIM[0],-33-wear*11,True)
        plank(124,104,5,44,TRIM[0],-33-wear*11,True)
        for i in range(4):
            plank(101+i*6,107+(i if not state else 0),6,39,DOOR[m],-wear*10,True)
        for y in (110,129):
            for x in (102,113):
                plank(x,y,10,15,DOOR[m],-wear*9)
                box((x+2,y+2,x+7,y+11),tone(DOOR[m],-wear*11-13))
        if not state:
            line((110,107,113,117,110,130,112,145),GAP,2)
            line((115,146,118,134,119,146),GAP,2)
        if not state: line((121,144,121,135,123,139),GAP,2)
        if state==2: plank(100,132,25,5)
        box((120,125,122,129),INK)
        dot((121,126),'#ffca68')
        line((100,145,124,145),'#473427',2)
        line((98,147,126,147),'#c5955e')
        for u in (102,113):
            for v in (111,130):
                line((u+2,v+11,u+7,v+11),tone(DOOR[m],18))
                line((u+2,v+1,u+7,v+1),INK)
        im=im.crop((0,5,W,H+5))
    elif part in ('left','right'):
        x=52 if part=='left' else 151
        box((x-3,104,x+26,139),'#372a1e')
        box((x-2,105,x+24,136),GAP)
        for i in (x-1,x+21): plank(i,105,4,32,TRIM[0],-18*wear,True)
        plank(x-3,133,30,5,TRIM[0],-15*wear)
        plank(x-2,104,28,5,TRIM[0],-34)
        for j in range(2):
            for i in range(2):
                u=x+4+i*8
                v=110+j*11
                if state<2 and ((j+i==1 if x==52 else i==j) or (not state and i==0)):
                    if x==151 and i==j:
                        pen.polygon([(u,v),(u+6,v),(u+4,v+4),(u+2,v+2),(u,v+6)],'#526660')
                        line((u,v+6,u+2,v+2,u+4,v+4,u+6,v),'#acb3a0')
                        continue
                    pen.polygon([(u+6,v+2),(u+6,v+9),(u+1,v+9),(u+4,v+7),(u+3,v+5)],'#40504e')
                    line((u+1,v+9,u+4,v+7,u+3,v+5,u+6,v+2),'#acb3a0')
                    if (x+u+v)%3:
                        pen.polygon([(u,v),(u+4,v),(u+1,v+r(1,4))],'#758478')
                    else: line((u+2,v+9,u+6,v+6),'#617478')
                else:
                    box((u,v,u+6,v+9),'#364644')
                    line((u,v+6,u+5,v+1),'#83988a',2)
                    box((u,v+8,u+6,v+9),'#655337')
        line((x+11,109,x+11,133 if state else 120),'#93734c',2)
        if not state:
            line((x+13,120,x+16,127),'#c0a06c')
            line((x+1,135,x+6,135),'#637337',2)
        if state: line((x+2,120,x+21,120),'#967651',2)
        if state==2: plank(x-2,126,28,5)
        line((x+2,109,x+2,132),'#5a3b28',2)
        line((x+20,109,x+20,132),'#af895d')
        line((x-2,133,x+25,133),'#d6bb8e',2)
        line((x-2,137,x+25,137),'#493322')
    elif part.startswith('shutter'):
        for x in ([41,77] if part.endswith('L') else [140,176]):
            if not state and x==77: continue
            if x==176 and wear>1:
                for j in range(32):
                    u=x+4-j//5
                    line((u,108+j,u+8,108+j),INK)
                    line((u+1,108+j,u+7,108+j),tone(SHADE[m],-14 if j%3 else 12))
                continue
            offset=0
            plank(x,105+offset,9,31,SHADE[m],-12*wear,True)
            for j in range(109+offset,133+offset,3):
                if wear>1 and r(0,4)==0: continue
                line((x+2,j,x+6,j),tone(SHADE[m],23-wear*12))
    elif part=='floor':
        pen.polygon([(33,142),(201,142),(218,137),(206,165),(33,165)],GAP)
        for j in range(5):
            y=142+4*j
            for x in range(34,205):
                if state==0 and ((j==2 and 60<x<78) or (j>=3 and 167<x<183)): continue
                v=j*11-wear*5-33+r(-7,7)
                if (x+3*j)%48==0:v-=28
                if any(0<=x-u+j*2<=6 for u in (44,98,140,209)): v-=31
                line((x,y,x,y+2),tone(OAK,v))
                dot((x,y),tone(OAK,v+24))
            line((205,y,217,y-12),tone(OAK,-40+j*3),3)
        for x in range(34,204,34): plank(x,161+(2 if x==68 and wear>1 else 0),35,6,OAK,-11*wear)
        line((205,162,217,150),tone(OAK,-27),3)
        line((205,160,217,148),tone(OAK,17))
    elif part=='posts':
        for x in [34,88,130,199]:
            post(x,102,60,TRIM[0])
            line((x+1,107,x+1,154),tone(TRIM[0],37-12*wear))
            line((x+5,109,x+5,155),tone(TRIM[0],-64-10*wear))
            for d in (-1,1):
                if 34<=x+d*8<=199:
                    line((x+3,116,x+3+d*10,104),INK,5)
                    line((x+3,116,x+3+d*10,104),tone(TRIM[0],-12*wear),3)
            line((x,156,x+6,156),tone(TRIM[0],20-wear*8),2)
            if state==0 and x in (34,199):
                line((x+2,141,x+4,148,x+1,154),GAP,3)
            elif state==1:
                plank(x-1,140,9,9,TRIM[0],-42)
            elif state>=2:
                plank(x-1,145,9,8,TRIM[0],-12 if state==3 else -32)
            if state==3:
                dot((x+2,148),'#d2ba88')
                dot((x+4,148),'#4d3d2d')
    elif part=='rail':
        for x in (207,212,216):
            plank(x,343-x,3,20,TRIM[m],-55,True)
        line((205,142,218,129),INK,4)
        line((205,141,218,128),tone(TRIM[m],-12*wear),2)
        for a,b in [(39,89),(135,200)]:
            for x in range(a+4,b,7):
                if wear>=2 and r(0,4)<wear: continue
                plank(x,144,4,16,TRIM[m],-18*wear,True)
            plank(a,157,b-a,5,TRIM[m],-20*wear)
            for x in range(a,b):
                y=141+round(5*sin((x-a)*3.14/(b-a))) if wear>=2 and a==39 else 141
                if wear>=2 and 158<x<180: continue
                line((x,y,x,y+4),INK)
                line((x,y,x,y+2),tone(TRIM[m],-wear*16))
                dot((x,y),tone(TRIM[m],36-wear*12))
    elif part=='steps':
        for i in range(4):
            x,y=94-2*i,161+i*6
            plank(x,y,37+i*4,8,OAK,-wear*9-i*4)
            line((x+2,y+2,x+34+i*4,y+2),tone(OAK,38-wear*9))
            line((x+1,y+5,x+35+i*4,y+5),tone(OAK,-51))
            if not state and i==2:
                pen.polygon([(x+23,y),(x+33,y),(x+31,y+6),(x+26,y+6)],GAP)
                line((x+24,y+2,x+29,y+2),'#805435')
    elif part=='stains':
        for _ in range(wear*31):
            x,y=r(15,198),r(130,166)
            line((x,y,x+r(1,3),y),pick([(33,28,15,128),(147,138,78,150)]))
        for x in (15,29,50,77,146,178,190):
            for _ in range(wear*4):
                a=x+r(0,8)
                y=92 if a<38 else 105
                line((a,y,a,y+r(5,27)),(50,45,19,r(22,85)),r(1,3))
        if wear:
            for _ in range(wear*47):
                a,b=r(39,199),r(20,96)
                if not lost(a,b): line((a,b,a+r(0,4),b),(143,134,65,r(28,98)))
    elif part=='ivy' and wear:
        runner([(15,172),(19,156),(13,141),(16,121),(13,97)][:2+wear])
        runner([(200,172),(195,159),(201,152),(202,132),(198,120)][:2+wear])
        runner([(40,168),(42,157),(53,153),(66,156)][:1+wear])
        if wear>=2:
            runner([(13,98),(20,82),(31,77),(41,64),(38,46),(41,22)][:wear+3])
            runner([(35,159),(38,141),(34,126),(40,114),(38,100)],2)
            runner([(201,121),(205,106),(192,100),(183,104),(169,99)],3)
            runner([(194,102),(193,114),(189,121)],2)
            runner([(202,162),(188,154),(172,159),(155,156)],3)
        if wear==3:
            runner([(41,22),(55,23),(63,29),(76,21),(94,22)])
            runner([(41,24),(53,34),(59,49)],2)
            runner([(198,119),(204,101),(201,82),(190,77),(195,65)],2)
            runner([(198,79),(180,81),(165,77),(150,85)],2)
            runner([(14,96),(32,87),(44,78),(61,81),(72,76)])
            runner([(38,101),(57,98),(70,105),(86,99),(102,102),(116,97)])
            runner([(88,164),(93,142),(88,126),(93,119)],2)
            runner([(37,110),(45,121),(41,134)],3)
            runner([(168,101),(152,99),(141,107),(144,121)],2)
            for x,y,n in [(49,99,21),(64,103,8),(81,101,12),(105,99,10),(161,101,18),(179,102,8),(78,23,9)]:
                runner([(x,y),(x-2,y+n//2),(x+1,y+n)],2)
    # Restrained timber grain, eave recess and chipped lower edges.
    if part not in ('ivy','stains','shingles'):
        a1,b1,a2,b2=im.getbbox()
        for x,y in ((x,y) for y in range(b1,b2) for x in range(a1,a2) if im.getpixel((x,y))[3]==255):
            red,g,b,a=im.getpixel((x,y))
            v=r(-10,10)+round(4*sin(x*.19+y*.26))
            if 104<=y<=126 and x>33:
                v-=int((127-y)*(.6 if part=='posts' else 1.65))
            if part in ('left','right','door','east','west') and 105<y<=146:
                if 0<(x-38)%55<6: v-=12
            if y>146 and x<202: v-=6
            if wear>=2 and part in ('posts','west','east','rail','steps','door','trim') and r(0,15)==0:
                v+=pick([-44,-26,29])
            if red<53:v//=3
            # Group values into repeatable pigment steps instead of near-duplicates.
            dot((x,y),tuple(max(0,min(255,(c+v+3)//7*7)) for c in (red,g,b)))
    return im


def workshop(part, state):
    """Original, registered 88×92 workshop layers; north roof, south door."""
    im = Image.new('RGBA',(88,92))
    d=ImageDraw.Draw(im)
    rng=Random(401)
    wear=3-state
    def rect(x,y,w,h,c):
        d.rectangle((x,y,x+w-1,y+h-1),c)
    def plank(x,y,w,h,c,vertical=False):
        rect(x,y,w,h,INK)
        rect(x+1,y+1,w-2,h-2,tone(c,-wear*9))
        d.line((x+1,y+h-2,x+1,y+1,x+w-2,y+1),tone(c,21-wear*8))
        for _ in range(w*h//16):
            a,b=rng.randrange(x+1,x+w-1),rng.randrange(y+1,y+h-1)
            d.line((a,b,a if vertical else min(x+w-2,a+3),min(y+h-2,b+3) if vertical else b),tone(c,rng.randint(-32,24)-wear*9))
    if part=='shell':
        d.polygon([(8,43),(72,43),(84,35),(84,75),(72,86),(8,86)],INK)
        for y in range(43,78,6):
            for x in range(8,72,16):
                if state==0 and rng.random()<.18: continue
                plank(x,y,16,6,'#a67c50')
            d.line((73,y,82,y-9),tone('#80623f',-20-wear*10),4)
        for x in (8,35,65):
            plank(x,42,7,40,'#987048',True)
        for x in range(7,72,12):
            rect(x,78,11,8,tone('#8f8170',rng.randint(-22,12)-wear*7))
            rect(x,78,11,1,'#b29d81')
        rect(14,50,17,19,INK);rect(16,52,13,15,'#384744')
        d.line((17,57,27,52), '#718f83')
        if state<2:d.line((17,52,24,60,19,67),INK,2)
        else:d.line((22,52,22,67),'#906d4b',2)
        if state==0:
            for x,y in [(11,72),(69,65),(79,56),(8,79)]:
                for _ in range(13):
                    u,v=x+rng.randint(-4,5),y+rng.randint(-5,4)
                    rect(u,v,2,2,rng.choice(['#32441d','#586b2d','#7d833b']))
    elif part=='roof':
        d.polygon([(3,44),(27,11),(72,11),(86,35),(75,47),(6,47)],INK)
        for y in range(12,44,6):
            a=max(5,27-(y-12)*2//3)
            b=min(83,72+(y-12)//3)
            for x in range(a,b,8):
                if state<2 and (17<x<37 and y<29 or 56<x<70 and 24<y<38):
                    if state==0 and rng.random()<.5:continue
                    plank(x,y,min(8,b-x)+1,5,'#806043')
                else:
                    v=rng.randint(-15,15)-wear*7
                    rect(x,y,min(8,b-x),6,tone('#69645a',v))
                    rect(x,y+4,min(8,b-x),1,tone('#69645a',v+26))
                    rect(x,y+5,min(8,b-x),1,INK)
        d.line((4,44,27,11,72,11,85,35),tone('#a79677',-wear*8),2)
        plank(5,43,71,6,'#90653e')
        if state==2:
            plank(24,23,19,6,'#ae8957')
        if state==0:
            for x,y in [(12,37),(21,25),(72,35)]:
                for _ in range(12):
                    rect(x+rng.randint(-5,5),y+rng.randint(-4,4),2,2,rng.choice(['#364822','#626f32','#929447']))
    elif part=='entry':
        rect(38,48,26,34,INK)
        plank(38,48,5,34,'#a37b4a',True)
        plank(59,48,5,34,'#a37b4a',True)
        plank(39,48,24,5,'#a37b4a')
        for x in range(43,59,4):
            if state==0 and x in (47,55): continue
            plank(x,53,4,27,'#765537',True)
        if state:plank(43,62,16,4,'#997043')
        if state>=2:rect(54,66,2,3,'#e0b469')
        plank(39,80,25,5,'#97734e')
        plank(35,85,32,4,'#81603e')
    return im
