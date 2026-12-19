"""Original native-pixel master for Seeds of Tomorrow. No raster inputs."""
from pathlib import Path
from math import sin,cos,pi
from random import Random
import sys,json
from PIL import Image, ImageDraw

root=Path(__file__).resolve().parents[1]/'assets/farm'
sprites={}
ink='302023'
def palette(s):return s.split()
green=palette('1e301d 354e1d 597625 8aa331 b5c549 e1de73')
jade=palette('1a2c24 254632 416543 658b49 9ebc68 ccd88a')
cool=palette('25362a 355237 567346 839e54 b7c86b e1e99b')
gold=palette('572727 9c4521 d77720 f59d28 f9c740 fff299')
red=palette('481b29 822030 b7342c e94e34 ff8950 ffce82')
rose=palette('401e2c 702336 982842 bf3c54 ef5970 f7a48a')
white=palette('664038 a47550 d1aa6c eaca88 ffe8af fff8da')
ash=palette('352129 5e372b 854c32 a76b3e d79957 f9ca77')
brass=palette('272028 393639 645253 98816b bfad87 e1d1a2')
metal=palette('20272a 283b3b 3a5954 608381 95b4a3 e2e7ba')
ochre=palette('4a2622 743d23 a26130 be8241 daa356 f8cd7f')
orange=palette('66271b a33e17 d65812 ed781f fca130 ffd26c')
wilt=palette('39281d 565323 747328 90872b b29641 d0ba5d')
ids='radish carrot lettuce potato onion beet spinach cabbage strawberry bean pepper tomato cucumber corn squash pumpkin watermelon'.split()
pals=[rose,orange,green,ochre,white,rose,jade,cool,red,green,red,red,jade,gold,gold,orange,green]
leaves=[green,green,green,cool,jade,jade,jade,cool,green,green,cool,green,green,green,cool,green,jade]

def start(k,w,h):
    global im,d,r
    im=sprites[k]=Image.new('RGBA',(w,h))
    d=ImageDraw.Draw(im)
    r=Random('dw10-'+k)
def box(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def line(c,*xy):d.line(xy,'#'+c)
def dot(x,y,c):d.point((x,y),'#'+c)
def oval(x,y,a,b,c):d.ellipse((x-a,y-b,x+a,y+b),'#'+c)
def poly(c,*xy):d.polygon(xy,'#'+c)
def wood(x,y,w,h,p=ash):
    box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,p[2])
    box(x+1,y+1,w-2,1,p[5]);box(x+1,y+1,1,h-2,p[4])
    for _ in range(w*h//14):
        a,b=r.randint(1,w-2),r.randint(1,h-2)
        box(x+a,y+b,min(w-1-a,4 if w>h else 1),min(h-1-b,4 if w<h else 1),r.choice(p[1:5]))
def fruit(k,x,y,a,p):
    b=max(2,int(a*(1.13 if k in ('pepper','potato','onion','strawberry') else .85)))
    if k in ('bean','cucumber','carrot','squash'):
        points=[]
        for i in range(-a,a+1):
            width={'bean':.20,'carrot':.39,'squash':.49,'cucumber':.42}[k]
            b=max(1,round(a*width*(1-i/(a*1.4) if k=='carrot' else 1)))
            u=x-i*2//3;v=y+i*3//4
            if k=='bean':u+=round(2*cos(i/a*1.5))
            points.append((u,v,b))
        # Outline the whole pod, then shade the curved centre.
        for depth in range(3):
            for u,v,b in points:
                oval(u,v,b+1-depth,b+1-depth,p[[0,2,3][depth]])
        for i,(u,v,b) in enumerate(points):
            if i%4!=2:dot(u-b//2,v-b//2,p[5 if i%4==0 else 4])
            if i%4==0:dot(u+b//2,v+b//2,p[1])
        return
    if k in ('beet','radish','onion'):
        line(white[3] if k!='beet' else p[3],x,y+b,x-1,y+b+2,x+1,y+b+4)
    if k=='pumpkin':
        for i in [-1,1,0]:
            u=x+i*a//2
            oval(u,y,a//2+1,b,p[0]);oval(u,y-1,a//2,b-1,p[2])
            oval(u-1,y-1,max(1,a//2-1),b-2,p[3])
            line(p[4],u-1,y-b+2,u-2,y-1,u-2,y+1)
    else:
        oval(x,y,a,b,p[0]);oval(x,y-1,a-1,b-1,p[2]);oval(x-1,y-1,a-2,b-2,p[3])
        oval(x-a//3,y-b//3,max(1,a//3),max(1,b//3),p[4])
    if k=='watermelon':
        for i in [-2,-1,0,1,2]:
            for j in range(1-b,b):
                u=x+round(i*a*.34*(1-.45*(j/b)**2))
                if ((u-x)/a)**2+(j/b)**2<.85:box(u,y+j,max(1,a//5),1,jade[1 if j>0 else 2])
    if k=='radish':line(white[4],x-2,y+b-1,x,y+b,x+2,y+b-1)
    if k=='pepper':
        for j in [-1,1]:
            oval(x+j*a//2,y+a//2,max(2,a//3),max(2,a//2),p[2])
        for i in [-1,1]:line(p[1],x+i*a//2,y+1,x+i*a//3,y+b-1)
    if k=='corn':
        for u in range(-a+2,a-1,3):
            for v in range(-b+2,b-1,3):box(x+u,y+v,1,2,p[5])
        poly(green[2],x-a,y-2,x,y+b-2,x+a,y+1,x+3,y+b+2,x-2,y+b+3)
        line(green[4],x-a,y-2,x-3,y+b)
    if k in ('onion','beet'):
        for i in (-1,1):line(p[2],x+i*2,y-b+1,x+i*a//2,y,x+i*2,y+b-1)
    if k in ('tomato','pepper','pumpkin','strawberry'):
        line(green[0],x-2,y-b-2,x,y-b+1,x+3,y-b)
        line(green[3],x-2,y-b,x+1,y-b+1,x+1,y-b-2)
    if k in ('strawberry','potato'):
        for _ in range(a):
            dot(x+r.randint(-a//2,a//2),y+r.randint(-b//2,b//2),gold[5] if k=='strawberry' else p[1])
    box(x-a//2,y-b//2,max(1,a//3),1,p[5])

def petal(x,y,p):
    for i,j in [(-1,0),(1,0),(0,-1),(0,1)]:box(x+2*i-1,y+2*j-1,3,3,p[0])
    for i,j in [(-2,0),(2,0),(0,-2),(0,2)]:box(x+i-1,y+j-1,2,2,p[4])
    box(x-1,y-1,2,2,gold[3]);dot(x,y,gold[5])

def leaf(x,y,u,v,b,p,kind='',light=0):
    # Lens between a squared base, raised midrib and pointed tip.
    length=max(1,((x-u)**2+(y-v)**2)**.5)
    dx,dy=(y-v)/length,(u-x)/length
    ribs=[]
    for j in range(round(length)+1):
        f=j/round(length)
        a=x+(u-x)*f;c=y+(v-y)*f
        w=sin(f*pi)**(.45 if kind in ('lettuce','beet','radish','pumpkin','cabbage') else .81)
        if kind in ('watermelon','tomato','carrot','lettuce','radish') and j%4==0:w*=.45
        ribs.append((a,c,max(0,round(w*b))))
    poly(p[2+light],*[(round(a-dx*w),round(c-dy*w)) for a,c,w in ribs],*[(round(a+dx*w),round(c+dy*w)) for a,c,w in reversed(ribs)])
    for edge in (1,0):
        for j,(a,c,w) in enumerate(ribs):
            t=w+edge
            line(p[0] if edge else p[2+light],round(a-dx*t),round(c-dy*t),round(a+dx*t),round(c+dy*t))
    for j,(a,c,w) in enumerate(ribs):
        line(p[3+light],round(a),round(c),round(a-dx*w),round(c-dy*w))
        if j%4==2 and b>=4:line(p[4],a,c,round(a+dx*(w-1)),round(c+dy*(w-1)-1))
    line(p[4+light],x,y,(x+u*2)//3,(y+v*2)//3)
    dot(u,v,p[4])

def tops(k,x,y,L,p,stress=False):
    for i in [-2,2,-1,1,0]:
        u=x+round(i*L*.36);v=y-round(L*(1-abs(i)*.17))
        if stress:v+=L//2
        line(rose[2] if k=='beet' else p[1],x,y,u,v)
        if k=='carrot':
            for a in range(3,L//2+2,3):
                m=u+(x-u)*a//L;n=v+(y-v)*a//L
                for t in (-1,1):leaf(m,n,m+t*3,n-3,1,p)
        elif k=='onion':
            line(p[3],x,y,u-1,v,u-2,v+2)
            line(p[5],u-1,v,u,v+3)
        else:
            leaf((x+u*2)//3,(y+v)//2,u,v,max(1,L//5),p,k,int(i==0))

def rosette(x,y,L,k,p):
    for i in range(8):
        a=(i+1)*pi/4
        leaf(x,y,round(x+cos(a)*L),round(y+sin(a)*L*.64),max(1,L//(4 if k=='spinach' else 3)),p,k,i%2)
    if k!='spinach':
        a=max(2,int(L*(.65 if k=='cabbage' else .45)))
        fruit('head',x,y-2,a,p)
        for j in range(2,a,3):
            line(p[2],x-j,y-j,x-j+1,y,x+j-2,y+1,x+j,y-2)
            box(x-j+1,y-2,2,1,p[5])

def crop(k,stage,stress=False):
    wide=k in ('pumpkin','watermelon')
    tall=k in ('tomato','bean','pepper','corn','cucumber')
    w=64 if wide else 32
    start(k+str(stage)+('_w' if stress else ''),w,72 if tall else 38)
    x,y=15,im.height-8
    p=wilt if stress else leaves[ids.index(k)]
    f=pals[ids.index(k)]
    s=min(5,stage)
    if not s:
        for i in range(14):
            a,b=r.randint(-6,6),r.randint(-2,2)
            box(x+a,y+b,3,2,ash[1]);box(x+a,y+b,2,1,ochre[3])
        for i in [-4,0,4]:box(x+i,y-i%3,2,2,white[4])
        return
    oval(x+1,y+1,min(12,3+s*2),min(4,s+1),'211a197c')
    if stage==7:
        for i in range(6):
            u=x+r.randint(-10,10);v=y-r.randint(5,32 if tall else 14)
            line(ash[0],x,y,u,v,u+3,v+6)
            line(ochre[3],x+1,y,u+1,v)
            leaf(u,v+3,u+4,v+6,1,ash)
        return
    if s==1:
        for i in (-1,1):leaf(x,y,x+5*i,y-(3 if stress else 7),2,p,k)
        return
    if stage==6:
        x+=2 if not wide else -1
        leaf(x,y-2,x-12,y-10,3,p,k,1)
    size=[0,7,11,16,20,23][s]
    if k=='potato' and s==5 and not stress:
        p=palette('30261e 49401b 727326 969133 bab84b dbd570')
    if k in ('onion','carrot','beet','radish'):
        tops(k,x,y-2,size,p,stress)
        if s>=3:
            a=s+(k=='beet') if k!='carrot' else s-1
            oval(x,y-a//2,a,a//2+1,ink);oval(x,y-a//2-1,a-1,a//2,f[3]);box(x-2,y-a,3,1,f[5])
            box(x-a,y,2*a+1,1,ochre[1])
    elif k in ('cabbage','lettuce','spinach'):
        rosette(x,y-6,min(14,size*2//3),k,p)
        if s>=4 and k=='lettuce':
            for i in [-9,-3,4,10]:leaf(x,y-7,x+i,y-15+(stage%2),4,p,k,1)
        if s>=4 and k=='spinach':
            for i in [-8,0,7]:leaf(x,y-4,x+i,y-21+abs(i)//2,3,p,k,1)
    elif k=='corn':
        height=[0,0,19,33,47,57][s]
        box(x-1,y-height,4,height,p[0]);box(x,y-height,2,height,p[4])
        for i in range(2,s*2):
            u=x+(-1 if i%2 else 1)*r.randint(9,14);v=y-i*height//(s*2)+int(stress)*7
            leaf(x,v+5-int(stress)*7,u,v-4,2,p)
            line(p[2],u,v-4,u,v+1)
        if s>=4:
            for j in range(-3,4,2):line(ochre[4],x,y-height,x+j,y-height-6+abs(j))
            fruit(k,x-4,y-22,5,gold if s==5 else green)
            if s==5:fruit(k,x+5,y-33,4,gold)
    elif tall or k=='potato':
        H={'bean':51,'tomato':46,'cucumber':44,'pepper':34,'potato':23}[k]
        h=round(H*[0,0,.35,.78,.95,1][s])
        for j in range(h):
            u=x+(round(3*sin(j*.29)) if k in ('bean','cucumber') else 0)
            box(u-1,y-j,3,2,p[0]);dot(u,y-j,p[4])
        for j in range(s*2+1):
            v=y-4-j*(h-3)//(2*s)
            u=x+(1 if j%2 else -1)*r.randint(7,12)
            leaf(x,v,u,v+(4 if stress else -5),3 if k!='cucumber' else 4,p,k,j%2)
            if k in ('tomato','potato'):leaf((x+u)//2,v-2,u,v+2,2,p)
        if s==3 or k=='potato' and s==4:
            for i in (-1,1):petal(x+7*i,y-h+8+i*3,white if k in ('bean','potato','pepper') else gold)
        if s>=4 and k!='potato':
            for i in range(3):
                u=x+[-6,6,-3][i] if stage==5 else x+[5,-7,2][i]
                fruit(k,u,y-9-i*(h-11)//3,(7 if k in ('cucumber','bean') else 5)-(5-s)*2,(palette('334216 526022 8a9b29 b8cd43 d5df62 faf4a9') if k=='bean' else f) if s==5 else green)
    else:
        n=round([0,0,6,17,29,38][s]) if wide else 0
        if wide:
            for j in range(n):
                box(x+j,y-4+round(sin(j*.3)*3),3,2,p[2])
            for j in range(3,n+1,6):
                leaf(x+j,y-5,x+j+5,y-(14 if j%4==1 else 2),5,p,k)
        for j in range(7):
            a=pi+j*pi/6
            u=x+round(cos(a)*min(size,13))
            v=y-3+round(sin(a)*(size-3))+(4 if stress else 0)
            leaf(x,y-2,u,v,max(2,size//4),p,k,j%2)
        if s>=3:
            for j in (-1,1):petal(x+7*j,y-9+j*2,white if k=='strawberry' else gold)
        if s>=4:
            a=(11 if wide else 8 if k=='squash' else 4)-(5-s)*2
            if wide:fruit(k,x+n-5,y-a+2,a,f if s==5 else green)
            else:
                for j in (-1,1):fruit(k,x+j*6,y-4+(stage-5),a,f if s==5 else green)
def icons():
    global im
    for k,p in zip(ids,pals):
        for packet in (0,1):
            start(('sow_' if packet else '')+k,32,32)
            if packet:
                wood(5,2,23,28,white)
                box(7,5,18,22,white[4]);box(7,7,18,1,ash[2])
                box(8,25,15,1,white[2]);box(7,4,18,2,white[2])
            a=6 if packet else 11
            y=17 if packet else 16
            if k in ('lettuce','spinach','cabbage'):
                rosette(16,y,a+2,k,p)
                for j in [-1,0,1]:
                    if k!='cabbage':leaf(16,y+4,16+j*(a-1),y-a+abs(j)*3,a//3,p,k,int(j==0))
            elif k=='strawberry' and packet:
                tops(k,16,16,7,green)
                for j in range(-2,3):line(ash[2],16,16,16+j*2,22-abs(j))
            else:
                if k in ('radish','beet','carrot','onion'):
                    tops(k,16+(a*2//3 if k=='carrot' else 0),y-a//2,a,green)
                    y+=a//3
                if k=='corn':
                    w=3 if packet else 6
                    oval(16,y,w,a,green[0])
                    oval(16,y-1,w-1,a-1,gold[3])
                    for dx in range(-w+2,w-1,2):
                        for dy in range(-a+3,a-1,3):
                            if (dx/w)**2+(dy/a)**2<.75:box(16+dx,y+dy,1,2,gold[5 if dx<1 else 4])
                    for side in (-1,1):leaf(16,y+a,16+side*(w+2),y-1,2,green,'',int(side<0))
                    continue
                if k=='bean':
                    for i in [-4,4]:fruit(k,16+i,y,a-1,p)
                fruit(k,16,y,a if k!='strawberry' else a-1,p)
    for k in ['hoe','can']:
        start(k,32,32)
        if k=='hoe':
            for i,c in enumerate([ink,ash[4],ash[3],ash[1],ink]):
                line(c,2+i,27,22+i,5)
            poly(ink,11,1,25,4,30,9,28,14,21,11,15,8)
            poly(metal[2],13,2,24,5,29,10,27,12,18,8)
            line(metal[5],14,2,24,5,29,10)
            box(20,6,4,4,ink);box(21,6,2,2,white[4])
        else:
            for i in range(3):
                oval(20,11,8-i,10-i,[ink,metal[4],metal[0]][i])
            oval(20,11,5,7,'00000000')
            for i,c in enumerate([ink,metal[4],metal[3],metal[1],ink]):
                line(c,2,9+i,15,21+i)
            wood(1,8,6,7,brass)
            wood(10,11,19,17,metal)
            oval(19,12,9,3,metal[0]);oval(19,11,8,2,metal[4]);oval(19,11,6,1,metal[1])
            box(13,15,3,10,metal[4]);box(12,23,15,1,brass[4])
        for side in ['north','east','south','west']:
            old=im
            start(k+'_'+side,32,32)
            # Tool is carried on the outside of the leading hand.
            im.alpha_composite(old.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if (side in ('east','north'))==(k=='can') else old)
            im=sprites[k]
    start('stake',32,52)
    wood(13,0,5,52)
    for j in [6,24,36]:box(11,j,10,2,white[2])
    start('trellis',32,56)
    for x in [2,25]:wood(x,0,5,56)
    for y in range(5,47,12):
        wood(0,y,32,4)
        for x in [4,27]:dot(x,y+1,ink)
    start('rim',32,32)
    for y in [6,13,20]:wood(1,y,30,7)
    start('rail',32,6)
    wood(0,0,32,6)
    for x in (3,28):box(x,2,2,2,ink);dot(x,2,white[4])
    start('peg',6,32);wood(0,0,6,32)
    start('compost',32,32)
    oval(16,19,11,11,ink);oval(16,18,10,10,white[2]);oval(14,18,7,9,white[3])
    oval(16,10,11,5,ash[1]);oval(16,9,9,4,white[4]);oval(16,9,8,3,ink)
    leaf(15,20,21,14,2,jade);leaf(15,20,11,15,2,green)
    start('remains',32,28)
    wood(2,4,5,23,ash);wood(26,12,5,15,ash)
    for j,c in enumerate([ink,ash[4],ash[2],ash[1],ink]):line(c,0,j+6,19,j+11)
    line(white[2],6,12,19,18,27,14)
    for i in range(8):leaf(4,25,r.randrange(3,14),r.randrange(12,25),2,jade)
    start('gravel',32,32)
    for i in range(30):
        x=r.randrange(1,30);y=r.randrange(2,29)
        oval(x,y,2,1,ash[1]);box(x-1,y-1,2,1,r.choice([brass[4],ash[3],brass[3]]))

def soil():
    for mode,colors in {
      'fallow':'4b3326 68442b 805638 956842 a47a49 b9905a',
      'fresh':'48281e 623520 884723 9d582b b7723b d59154',
      'dry':'613220 804523 99572f b16a39 c17c43 dd9852',
      'wet':'301b1c 442521 5d3021 713d28 854e31 b06e43',
      'rich':'362020 4c2921 683825 7a432c 975731 b67948',
      'poor':'5e392a 7e5638 946844 a47751 ba9366 cab384',
    }.items():
        p=palette(colors)
        for v in range(5):
            start(mode+str(v),32,32)
            for y in range(32):
                for x in range(0,32,2):
                    n=(y+r.choice([0,0,0,1]))%8
                    i=([2,1,2,3,4,3,3,2][n] if mode!='fallow' else r.choice([2,2,3]))
                    box(x,y,2,1,p[min(5,i+r.choice([-1,0,0,0,0,1]))])
            for _ in range(22):
                x=r.randrange(0,31);y=r.randrange(0,31)
                box(x,y,3,2,p[1]);box(x,y,2,1,p[r.choice([2,3,4,5])])
            if mode=='wet':
                for _ in range(4):box(r.randrange(30),r.randrange(32),2,1,'be8d68')
            if mode=='poor':line(p[1],7,6,12,11,11,16,14,19,16,25)
            if mode=='fallow':
                for _ in range(r.randint(3,6)):
                    x=r.randrange(6,25);y=r.randrange(8,28)
                    leaf(x,y,x+r.choice([-4,5,1,-2]),y-r.randrange(2,7),1,r.choice([wilt,ash,green]))

def render():
    for k in ids:
        for s in range(8):
            crop(k,s)
            if 1<=s<=6:crop(k,s,True)
    icons()
    soil()
    atlas=Image.new('RGBA',(1024,1536))
    x=y=h=0
    index={}
    for name,img in sprites.items():
        w,b=img.size
        assert img.getbbox()
        if x+w>1024:x=0;y+=h+2;h=0
        index[name]=[x,y,w,b]
        atlas.paste(img,(x,y))
        x+=w+2;h=max(h,b)
    assert y+h<=atlas.height
    return atlas.crop((0,0,1024,y+h)),index

if __name__=='__main__':
    atlas,index=render()
    png=root/'harvest.png'
    data=root/'harvest.ts'
    meta=f'export const farmSize=[1024,{atlas.height}] as const\nexport const farmFrames:Record<string,[number,number,number,number]>='+json.dumps(index).replace('], ','],\n')+'\n'
    if sys.argv[1]=='build':
        atlas.save(png);data.write_text(meta)
    else:
        old=Image.open(png)
        assert old.size==atlas.size and old.tobytes()==atlas.tobytes() and data.read_text()==meta
    print(len(index),'farm frames',atlas.size)
