"""Compile the registered architectural parts. Coordinates are native pixels."""
from random import Random
from math import sin
from PIL import Image, ImageDraw, ImageColor

W, H = 224, 192
INK = '#2b231e'
GAP = '#211d1a'
OAK = '#99683d'
TRIM = ['#c7a675','#eee0b8','#92533a','#47705d']
WALL = ['#d5b885','#a47849','#e3d2ac','#a55b44']
DOOR = ['#745336','#546a43','#557275','#95462d']
SHADE = ['#708254','#385843','#52696d','#9e503b']
ROOF = ['#706055','#565560','#938875']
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
        if wear>=2: line((x+w//2,y+2,x+w//2-2,y+7,x+w//2+2,y+10,x+w//2,y+15),INK)

    def lost(x,y):
        return any(((x-a)/b)**2+((y-c)/d)**2 < (1 if not state else .45)+.33*sin(x+y)+.16*sin(x*.8)
                   for a,b,c,d in [(78,20,47,14),(165,21,68,13),(49,9,80,7)])

    def leaf(x,y,size=1):
        c=pick(['#365020','#536321','#738425','#677728','#88912c'])
        box((x-1,y,x+size,y+size+1),'#283519')
        line((x-1,y,x+size,y),c)
        dot((x,y-1),tone(c,45))
        if r(0,4)==0: dot((x-1,y-1),'#c4bc4c')

    def cascade(x,y,w,h):
        for i in range(w):
            a=x+i
            b=y+r(-3,2)+round(sin(i*.26)*2)
            n=r(2,6)+(r(3,h) if r(0,4)==0 else 0)
            line((a,b,a,b+n),'#41451f')
            for j in range(0,n,2): leaf(a+r(-2,2),b+j,r(0,2))

    if part=='support':
        box((14,138,203,175),GAP)
        for i in range(16,200,22): post(i,140,37)
    elif part=='foundation':
        for i in (14,45,76,134,165,187): stone(i,155,18,20)
        if state: stone(16,154,184,20)
        else:
            stone(15,146,44,25)
            stone(133,152,65,20)
    elif part=='frame':
        box((14,88,201,145),'#392c22')
        pen.polygon([(12,90),(39,54),(68,90)],'#644733')
        for x in range(14,201,16): plank(x,88,6,60,OAK,-43,True)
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
        if a==14:
            for i in range(6): line((14+i*4,87-4*i,49,87-4*i),tone(WALL[m],-28-i*5),3)
    elif part=='trim':
        for i in [12,41,198]: plank(i,88,6,62,TRIM[m],-12*wear,True)
        plank(12,146,192,6,TRIM[m],-12*wear)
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
        stone(175,6,25,40)
        box((195,7,199,44),(39,25,20,108))
        stone(172,3,31,10)
        box((173,2,201,5),'#c68d61')
        box((177,2,197,4),GAP)
        plank(173,43,29,5,'#524339',-16)
        if state==0: box((172,0,179,4),0)
    elif part=='rafters':
        box((40,22,203,98),GAP)
        for y in range(27,98,17): plank(40,y,164,4,OAK,-47)
        for i in range(40,190,48): line((i,24,i+26,73),'#3c2e27',3)
        for x in range(43,204,13): plank(x,20,4,80,OAK,-25,True)
        for x in (50,71,152,167): line((x,59,x+14,56),'#9f693c',2)
        for i in range(10): line((10+i*3,85-4*i,39,59-4*i),'#554433',5)
    elif part=='deck':
        for y in range(22,99,6):
            for x in range(39,204):
                if state>=2 or not lost(x,y):
                    line((x,y,x,y+5),tone(OAK,-34+r(-9,6)))
                    dot((x,y+5),INK)
    elif part=='shingles':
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
        if state==2:
            for x,y,w in [(63,39,32),(144,62,39)]:
                for k in range(3): plank(x+r(-4,4),y+5*k,w,6,OAK,r(-4,15))
    elif part=='door':
        box((96,104,128,147),GAP)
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
    elif part in ('left','right'):
        x=52 if part=='left' else 151
        box((x-2,105,x+24,136),GAP)
        for i in (x-1,x+21): plank(i,105,4,32,TRIM[0],-18*wear,True)
        plank(x-3,133,30,5,TRIM[0],-15*wear)
        plank(x-2,104,28,5,TRIM[0],-34)
        for j in range(2):
            for i in range(2):
                u=x+4+i*8
                v=110+j*11
                if state<2 and ((j+i==1 if x==52 else i==j) or (not state and i==0)):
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
        box((34,148,205,163),GAP)
        for x in range(34,201,7):
            if state==0 and x in (62,69,181): continue
            plank(x,148,8,14+(r(0,3) if wear>1 else 0),OAK,r(-13,10)-10*wear,True)
        for x in range(34,204,34): plank(x,161+(2 if x==68 and wear>1 else 0),35,6,OAK,-11*wear)
    elif part=='posts':
        for x in [34,88,130,199]:
            post(x,102,60,TRIM[0])
            for d in (-1,1):
                if 34<=x+d*8<=199: line((x+3,116,x+3+d*10,104),tone(TRIM[0],-21*wear),3)
    elif part=='rail':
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
            if not state and i==2: box((x+24,y+1,x+33,y+6),GAP)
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
        for x,y,length in [(15,171,87),(35,162,70),(198,171,79),(89,166,49),(131,161,28)]:
            for i in range(length*wear//3):
                u=x+round(sin(i*.2)*3)
                line((u,y-i,u+1,y-i),'#484d21')
                if r(0,2): leaf(u+r(-4,4),y-i,r(1,2))
        for x,y,w,h in [(37,20,46,27),(20,79,62,23),(34,101,60,27),(150,99,52,14),
                       (163,23,32,19),(37,157,37,13),(159,155,45,13),(100,34,22,8)]:
            cascade(x,y,w*wear//3,h)
        if wear==3:
            for i in range(72): leaf(41+r(-6,7),22+i)
            for i in range(100):
                leaf(62+i,96+round(6*sin(i*.085))+r(-1,2))
            for i in range(52): leaf(199+r(-3,4),56+i)
            for i in range(33): leaf(12+i,89-i+r(-3,3))
            cascade(93,98,19,19)
            cascade(151,100,24,21)
            cascade(82,69,35,10)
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
