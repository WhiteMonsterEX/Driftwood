"""Driftwood • hand specified native sprite plates. No external image inputs."""
from pathlib import Path
from random import Random
import json
import sys
from PIL import Image, ImageDraw

out = Path(__file__).resolve().parents[1]/'assets/interior'
plates = {}
rand = Random(1094)
pick, rn = rand.choice, rand.randint
ink = '291d22'
oak = '392a24 674831 8d603e b18453 c8a36e e3c38e'.split()
ash = '2b2523 443627 654c38 886544 ab8757 c5a675'.split()
tin = '26202b 40333a 655355 93817a bca58a ebcd98'.split()
gold = '41242a 7f4027 a55426 dc8b30 fbc554 fff2a8'.split()
red = '381f2b 632832 913739 b64f3f d8764b f3ae66'.split()
blue = '21202a 25373a 2e5355 447675 72a193 b7ccb0'.split()
linen = '503238 895840 b08460 d4aa7c f3d7a1 fff3cc'.split()
leaf = '26232a 364228 5a702c 839632 bec04b e7d877'.split()
books = [red, blue, leaf, ash, linen]

def start(name,w,h):
    global art,d
    art = plates[name] = Image.new('RGBA',(w,h))
    d = ImageDraw.Draw(art)

def box(x,y,w,h,c):
    if w>0 and h>0:
        d.rectangle((x,y,x+w-1,y+h-1),'#'+c)

def line(c,*pts):
    d.line(pts,'#'+c)

def oval(x,y,w,h,c):
    d.ellipse((x,y,x+w-1,y+h-1),'#'+c)

def panel(x,y,w,h,p=oak,grain=False):
    box(x,y,w,h,ink)
    box(x+1,y+1,w-2,h-2,p[1])
    box(x+1,y+1,w-3,h-3,p[3])
    box(x+1,y+1,w-3,1,p[5])
    box(x+1,y+2,1,h-4,p[4])
    if grain:
        for _ in range(w*h//18):
            a,b=rn(x+2,x+w-3),rn(y+2,y+h-3)
            box(a,b,min(w//2,x+w-a-2,rn(1,6)),1,pick(p[2:5]))
    if grain and w>=10 and h>=9:
        for a in range(x+3,x+w-3,7):
            b=y+2+(a*13+y)%max(1,h-5)
            box(a,b,2,1,p[2])
            box(a+1,b+1,3,1,p[4])
    if w>=9 and h>=7:
        box(x+w-3,y+2,1,h-4,p[2])
        box(x+2,y+h-3,w-4,1,p[2])

def pin(x,y):
    box(x,y,3,3,ink)
    box(x,y,2,2,gold[3])
    box(x,y,2,1,gold[5])

def post(x,y,h,w=7,p=oak):
    panel(x,y,w,h,p)
    for i in range(w-4):
        a=rn(y+2,y+h-4)
        box(x+i+2,a,1,rn(1,y+h-a-2),pick(p[2:5]))
    for a in (y+3,y+h-7):
        box(x+1,a,w-2,3,p[1])
        box(x+1,a,w-2,1,p[4])
        pin(x+2,a)

def cloth(x,y,w,h,p):
    for i,c in enumerate([ink,p[1],p[3]]):
        box(x+i,y+2+i,w-2*i,h-4-2*i,c)
        box(x+2+i,y+i,w-4-2*i,h-2*i,c)
    box(x+3,y+1,w-7,2,p[4])
    box(x+2,y+3,2,h-7,p[4])
    box(x+4,y+2,w//3,1,p[5])
    box(x+4,y+h-4,w-7,2,p[2])
    for a in range(x+6,x+w-4,7):
        box(a,y+4,1,1,p[4])
        box(a+1,y+h-5,1,2,p[2])

def speck(x,y,w,h,n,colors):
    for _ in range(n):
        box(x+rn(0,w-1),y+rn(0,h-1),pick([1,1,2]),1,pick(colors))

def surfaces():
    floors={'honey':('493529','73543a','98774d','b69a70'),
            'chestnut':('42312a','604536','805e45','a57e59'),
            'slate':('383837','51514c','67645a','8b8575'),
            'limestone':('655d50','8b8069','a6977d','c4b394')}
    for name,p in floors.items():
        stone=name in ['slate','limestone']
        for v in range(6):
            start(name+str(v),32,32)
            for row in range(2 if stone else 4):
                h=16 if stone else 8
                y=h*row
                col=pick([1,2,2,2])
                box(0,y,32,h,p[0])
                box(0,y,32,h-2,p[col])
                box(0,y,32,1,p[3])
                box(0,y+h-2,32,1,p[1])
                for _ in range(9):
                    box(rn(0,31),y+rn(1,h-3),rn(1,3 if stone else 12),1,pick([p[col],p[col],p[1],p[2]]))
                for x in range(2,30,5):
                    if stone:
                        box(x,y+rn(2,h-4),2,1,pick([p[1],p[3]]))
                    elif rn(0,2)==0:
                        box(x,y+rn(2,h-3),rn(2,5),1,p[1])
                if stone or rn(0,2)==1:
                    x=(row*16+rn(-4,4)+7)%32
                    box(x,y,1,h,p[0])
                    box(x+1,y+1,1,h-3,p[3])
                    if stone:
                        box(x-1,y+h-2,4,2,p[0])
                        box(x-2,y,6,1,p[1])
                    else:
                        box(x-2,y+2,1,1,p[0])
                        box(x+3,y+5,1,1,p[0])
    for name,col,trim in [('lime','bdad8c',oak),('sage','7c8b70',ash),('cedar',None,oak),('walnut',None,ash)]:
        start(name,32,64)
        box(0,0,32,64,col or ink)
        if col:
            speck(0,10,32,29,39,['bd9569','dbb782'] if name=='lime' else ['788870','95a482'])
        for i in range(0,32,8):
            y=42 if col else 6
            post(i,y,58-y,9,trim)
        for y,h in [(0,10),(54,10)]+([(39,5)] if col else []):
            panel(-2,y,37,h,trim,True)
        for y,h in [(10,6),(44,3)]:
            box(0,y,32,h,'33162538')
            box(0,y,32,2,'33162539')
    for name,w,h in [('upright',12,65),('pillar',14,29),('jamb',13,39),('edge',12,32)]:
        start(name,w,h)
        post(0,0,h,w,ash)
        if name!='edge':
            panel(0,0,w,7,oak)
            panel(0,h-7,w,7,ash)
    start('rail',32,16)
    panel(-2,0,36,16,ash,True)
    panel(-2,0,36,7,oak,True)
    start('step',64,25)
    for i,p in enumerate([oak,ash,tin]):
        panel(i*2,i*8,64-i*4,9,p,True)
    start('pane',40,43)
    panel(1,0,38,40,ash)
    for x in [6,21]:
        for y in [5,20]:
            panel(x-2,y-2,17,17,oak)
            for j in range(13):
                box(x,y+j,13,1,('689fa2','8ac4c1','c3dcc1','fff1c3','fff2c2','c2ca77','788946')[(y+j)//5])
            for i in range(2):
                line('fffbdaa5',x+2+i*4,y+9,x+8+i*4,y+3)
            box(x,y,13,2,'4b36394d')
    panel(0,36,40,7,oak,True)
    for j in range(3):
        start('tear'+str(j),32,32)
        for y in range(0,18,8):
            x=rn(0,12)
            w=rn(5,17)
            box(x,y,w,6,'43292a')
            box(x,y+1,w-2,4,'251b24')
            box(x-1,y+5,w+1,1,oak[3])
            for i in range(3):
                box(x-2,y+i*2,rn(2,8),1,pick(ash[1:4]))
    start('portrait',29,26)
    panel(0,0,29,26,ash,True)
    panel(3,3,23,20,gold)
    box(5,5,19,15,'729b9a')
    box(5,11,19,9,'e6c987')
    oval(15,7,5,5,linen[5])
    for x,y in [(5,12),(17,14),(10,16)]:
        box(x,y,7,20-y,leaf[2])
        box(x,y,4,2,leaf[3])
    box(5,17,19,3,blue[3]);box(13,18,6,1,linen[3])
    for x,y in [(6,7),(10,10),(20,12)]:
        for i in range(4):
            box(x-i//2,y+i*2,2+i,2,leaf[1])
    start('sprig',42,22)
    for x in range(2,37,6):
        line(ash[2],x,1,x+1,14)
        for i in range(4):
            oval(x+rn(-2,2),rn(6,14),6,6,pick([leaf[1],leaf[2],leaf[3],red[3]]))
        box(x,4,5,2,gold[3])
    start('brace',88,53)
    for j in range(9):
        line([ink,*oak[4:5],oak[3],oak[2],oak[3],oak[2],ash[2],ash[1],ink][j],0,43+j,87,j)
    for i in (7,37,70):
        pin(i,45-i//2)

def pattern(x,y,w,h,p,q):
    for i in range(x,x+w,8):
        for j in range(y,y+h,8):
            if (i-x)//8%2==(j-y)//8%2:
                line(p,i,j+3,i+3,j,i+6,j+3,i+3,j+6,i,j+3)
                box(i+2,j+2,3,3,q)
                box(i+3,j+3,1,1,p)
            else:
                box(i+2,j+3,3,1,p)
                box(i+3,j+2,1,3,p)

def vase(x,y,p=blue):
    oval(x,y+3,9,8,ink)
    oval(x+1,y+4,7,6,p[3])
    box(x+2,y+5,2,3,p[5])
    panel(x+1,y,7,5,p)
    box(x+3,y+1,3,1,ink)

def plant(x,y,flowers=False):
    panel(x-7,y+20,14,12,red)
    panel(x-9,y+19,18,6,oak)
    for i in range(16):
        a,b=x+rn(-12,12),y+rn(1,17)
        line(leaf[1],x,y+21,a,b)
        oval(a-3,b,7,6,leaf[1])
        oval(a-3,b,6,4,leaf[rn(2,3)])
        box(a-2,b,3,2,leaf[4])
        if flowers and i%3==0:
            oval(a-2,b-2,5,5,linen[5])
            box(a,b,2,2,gold[3])

def flame(x,y):
    for i,c in enumerate([red[3],gold[3],gold[4],gold[5]]):
        d.polygon([(x-5+i,y),(x-4+i,y-6),(x-1,y-3),(x+2,y-13+i*3),(x+5-i,y-3),(x+3,y)],'#'+c)

def furniture():
    start('bed',62,78)
    panel(2,2,58,32,ash,True)
    panel(8,5,46,18,oak,True)
    pattern(12,7,40,8,oak[1],gold[4])
    for i in [0,54]:
        post(i,0,30,8)
    cloth(3,15,56,55,linen)
    for i in [6,31]:
        cloth(i,17,24,15,linen)
    cloth(2,29,58,44,red)
    pattern(7,35,48,32,red[4],gold[4])
    for y in [34,61]:
        box(5,y,52,1,linen[4])
    cloth(3,28,56,9,red)
    panel(1,65,60,11,oak,True)
    for i in [0,54]:
        post(i,61,17,8)
    for name,p in [('rug',red),('runner',blue)]:
        start(name,96,62)
        for x in range(0,96,2):
            box(x,0,1,62,pick(linen[2:]))
        for i,c in enumerate([ink,p[4],p[1],gold[3],p[1],p[2],p[3],p[1],gold[4],p[2]]):
            box(i,3+i,96-i*2,56-i*2,c)
        pattern(12,15,72,32,p[4],linen[4])
        for i in range(3):
            for a,c in zip([17,15,12,10,7,4,2],[p[1],gold[4],p[2],p[1],p[4],p[2],linen[4]]):
                x=23+24*i
                line(c,x-a,31,x,31-a,x+a,31,x,31+a,x-a,31)
    for name,w in [('chair',26),('stool',24),('chair1',26),('settee',62),('table',62),('workbench',92),('counter',62)]:
        start(name,w,46)
        for x in [3,w-9]:
            post(x,23,23,6,ash)
        if name in ['chair','settee']:
            panel(2,2,w-4,26,oak,True)
            for x in [0,w-6]:
                post(x,0,30,6)
            if w>30:
                for x in [4,31]:
                    cloth(x,4,27,20,blue)
                    pin(x+12,12)
            else:
                for i in range(7,20,5):
                    box(i,8,3,10,ash[1])
        if name in ['chair','stool','chair1','settee']:
            panel(1,21,w-2,15,oak,True)
            cloth(1,19,w-2,14,blue if w>30 else red)
            if w>30:
                for x in (0,w-8):
                    post(x,16,23,8)
                cloth(6,10,16,16,linen)
            if name=='chair1':
                panel(2,13,w-4,24,oak,True)
                for x in [0,w-6]:
                    post(x,11,31,6)
                for i in range(7,20,5):
                    box(i,20,3,10,ash[1])
            continue
        if name!='table':
            panel(2,14,w-4,28,ash,True)
            for i in range(4,w-22,28):
                panel(i,23,26,17,oak,True)
                pin(i+11,26)
        panel(0,3,w,23,tin if name=='counter' else oak,True)
        for i in (10,16):
            box(2,i,w-5,1,ash[2]+'99')
        panel(0,22,w,6,ash,True)
        if name=='workbench':
            for a in range(6):
                box(a*6+36,8,2,6,ash[1])
            panel(31,6,44,6,linen,True)
            for i in [8,76]:
                panel(i,16,10,16,tin)
                pin(i+3,25)
            box(19,10,4,11,ash[1])
            panel(14,7,14,6,tin)
        if name=='counter':
            panel(5,6,22,13,tin)
            box(8,9,16,7,blue[1])
            box(10,11,10,1,blue[3])
            vase(48,3,red)
    for name,w,h in [('chest',56,33),('crate',30,32),('shelf',54,34),('cabinet',48,61),('bookcase',54,62)]:
        start(name,w,h)
        panel(2,1,w-4,h-2,ash,True)
        panel(0,0,w,9,oak,True)
        if name=='chest':
            panel(1,7,w-2,10,oak,True)
            for x in (6,w-11,25):
                panel(x,2,6,28 if x!=25 else 18,tin)
                pin(x+1,13)
            panel(22,13,12,10,gold)
            box(27,16,2,4,ink)
        if name=='crate':
            for a,c in enumerate([ink,oak[4],oak[3],oak[3],ink]):
                line(c,4,24+a,24,7+a)
            for i in (4,22):
                pin(i,25)
        if name=='cabinet':
            for i in [4,24]:
                panel(i,9,20,35,oak,True)
                panel(i+3,12,14,24,ash,True)
                pin(20 if i==4 else 25,29)
            panel(4,44,40,12,oak,True)
            pin(23,48)
        if name in ['shelf','bookcase']:
            for y in range(8,h-8,16):
                box(5,y,44,13,ink)
                panel(2,y+12,50,6,oak,True)
                if y>30 or name=='shelf':
                    for x,p in [(7,linen),(17,red),(36,blue)]:
                        vase(x,y+1,p)
                else:
                    for x in range(6,47,5):
                        col=pick(books)
                        j=rn(0,4)
                        box(x,y+j,4,12-j,col[2])
                        box(x,y+j,1,12-j,col[4])
                        box(x,y+j+2,4,1,gold[4])
    start('barrel',31,36)
    oval(0,0,31,36,ink)
    panel(2,6,27,26,oak,True)
    for i in range(4,29,5):
        box(i,7,2,24,ash[2])
    for y in (12,24):
        panel(1,y,29,6,tin)
        pin(6,y+1)
    for i,c in enumerate([ink,oak[5],oak[3],ash[1],ash[2]]):
        oval(i,i,31-2*i,13-i*2,c)
    for name in ['lamp','lamp_lit']:
        start(name,20,28)
        oval(5,0,10,11,ink)
        oval(7,2,6,7,gold[2])
        panel(2,7,16,18,ash)
        panel(4,8,12,15,gold if name=='lamp_lit' else blue)
        if name=='lamp_lit':
            flame(9,20)
        box(7,11,2,7,'fff5c6ae')
        for y in (5,21):
            panel(1,y,18,6,gold)
    for name in ['hearth','hearth_lit']:
        start(name,64,68)
        for row in range(6):
            for x in range(0 if row%2 else -8,64,16):
                panel(x,2+row*10,17,11,tin,True)
        panel(0,15,64,9,oak,True)
        panel(0,57,64,11,tin,True)
        box(12,34,40,23,ink)
        box(17,30,30,5,ink)
        for x in [14,27]:
            panel(x,50,24,7,ash,True)
        if name.endswith('lit'):
            for x,y in [(19,52),(31,47),(28,53),(42,52)]:
                flame(x,y)
        vase(5,4,blue)
        vase(45,4,linen)
    start('rack',60,32)
    panel(0,5,60,9,oak,True)
    for x in range(6,57,12):
        panel(x,3,5,rn(19,29),oak)
        panel(x-3,1,11,7,tin)
        pin(x+1,8)
    start('curtains',60,44)
    panel(0,0,60,5,gold)
    for x in [1,43]:
        for i in range(16):
            line(red[1+i%5],x+i,4,x+i//2+(8 if x>20 else 0),27,x+i,40+i%3)
        panel(x+(6 if x>20 else 0),24,10,5,gold)
    start('fern',32,34)
    plant(16,1)
    start('posy',32,33)
    plant(16,0,True)
    start('jug',22,20)
    vase(1,6,blue)
    vase(10,8,linen)
    start('lumber',28,26)
    for x,y in [(0,10),(5,16),(3,4)]:
        panel(x,y,23,8,oak,True)
        panel(x+16,y,7,8,linen)
    start('rubble',32,24)
    for i in range(12):
        x,y=rn(1,22),rn(2,17)
        oval(x,y,8,6,tin[1]);oval(x,y,7,4,tin[3])
        box(x+2,y,3,1,tin[5])
    start('scraps',32,24)
    for i in range(26):
        x,y=rn(0,27),rn(0,20)
        line(pick(oak+leaf),x,y,x+3,y+rn(-2,2))
    start('boards',36,30)
    for a in range(3):
        for i,c in enumerate([ink,oak[4],oak[3],oak[2],ash[1],ink]):
            line(c,1,6+a*8+i,32,a*8+i)
        box(7,a*8+6,2,2,ink)
    start('vine',35,65)
    for a in [3,12,21,28]:
        for y in range(1,rn(5,17)):
            x=a+rn(-3,2)
            line(leaf[1],a,y*4-5,x,y*4)
            oval(x,y*4-4,6,6,leaf[1])
            box(x,y*4-4,4,3,pick(leaf[2:5]))
    start('web',51,49)
    for i in range(5):
        line('faeacc96',0,0,49-i*11,4+i*11)
    for a in (1,2,3):
        line('e6deca96',a*16,0,a*11,a*4,a*9,a*9,a*4,a*11,0,a*16)
    start('crack',32,36)
    line(ink,9,1,14,10,11,17,20,21,19,27,26,35)
    line(linen[3],10,1,15,10,12,17,21,21)
    line(ash[1],11,17,7,18,3,25)
    start('breach',32,32)
    for j in range(4):
        x=rn(1,10)
        box(x,5+j*6,28-x,5,ink)
        box(x-1,5+j*6,3,6,ash[1])
        box(x+2,9+j*6,rn(2,6),1,oak[3])
    speck(0,0,30,30,47,['513027a2','cf995296'])
    start('patch',30,13)
    panel(1,2,28,10,oak,True)
    pin(4,5);pin(22,5)

def prepare():
    surfaces()
    furniture()
    # Opaque tile variation has no alpha holes. Pixel glaze over the base.
    for k,img in plates.items():
        if k.startswith(('honey','chestnut','slate','limestone')):
            img.putalpha(255)
    for k,img in list(plates.items()):
        if k=='bed' or k in list(plates)[list(plates).index('bed'):list(plates).index('lumber')] or k in ('pane','portrait'):
            if k.endswith('_lit'):
                continue
            w,h=img.size
            for stage in range(3):
                start(k+'_'+str(stage),w,h)
                for y in range(h):
                    for x in range(w):
                        r,g,b,a=img.getpixel((x,y))
                        if a:
                            t=(r+g+b)//3
                            c=(t*90//100,t*88//100,t*79//100)
                            f=[.78,.46,.2][stage]
                            art.putpixel((x,y),tuple(int(v*(1-f)+q*f) for v,q in zip((r,g,b),c))+(a,))
                if stage==2:
                    if k in ('bed','rug','runner','settee','curtains','chair','stool','chair1'):
                        x,y=(w//2-6 if k!='curtains' else 3),h//2
                        cloth(x,y,12,10,linen)
                        for i in range(x+2,x+11,3):
                            box(i,y+1,1,2,red[1])
                            box(i,y+7,1,2,red[1])
                    elif k in ('lamp','posy','fern','jug','hearth','barrel'):
                        for i in range(5):
                            box(w//2+2-i,h-8+i,3,1,gold[4])
                    else:
                        art.alpha_composite(plates['patch'],(w//2-15,h//2))
                else:
                    if k in ('bed','rug','runner','curtains','settee','chair','chair1','stool'):
                        for i in range(6):
                            box(w//3+i,h//2+i,3,1,ash[1])
                            box(w//3+i,h//2+i+1,2,1,linen[2])
                    elif k not in ('fern','posy','jug','lamp','rack','shelf','barrel'):
                        art.alpha_composite(plates['crack'],(rn(-6,w-22),rn(2,h//2)))
                    else:
                        speck(w//4,h//2,w//2,h//3,10,['63503d','997850'])
                    if stage==0:
                        for _ in range(w*h//55):
                            x,y=rn(0,w-2),rn(0,h-2)
                            box(x,y,2,1,pick(['544036','8b7051','36312e']))
                        if k=='pane':
                            for x,y in [(7,6),(22,21)]:
                                d.polygon([(x,y),(x+10,y),(x+6,y+5),(x+7,y+9),(x+2,y+7),(x,y+10)],'#253336')
                        if k in ('bed','rug','runner','settee','curtains'):
                            for _ in range(5):
                                oval(rn(4,w-10),rn(6,h-8),5,4,ash[1])
                    elif k=='pane':
                        panel(2,21,35,9,ash,True)
                art.putalpha(img.getchannel('A'))
    atlas=Image.new('RGBA',(512,1280))
    index={}
    x=y=row=0
    for k,img in plates.items():
        w,h=img.size
        if x+w>512:
            x=0;y+=row+2;row=0
        atlas.paste(img,(x,y))
        index[k]=[x,y,w,h]
        row=max(h,row)
        x+=w+2
    assert y+row<=atlas.height
    return atlas.crop((0,0,512,y+row)),index

if __name__=='__main__':
    im,frames=prepare()
    meta=f'export const atlasSize=[{im.width},{im.height}] as const\n'+'export const roomsAtlas:Record<string,[number,number,number,number]>='+json.dumps(frames,indent=None).replace('], ','],\n')+'\n'
    image=out/'joinery.png'
    data=out/'joinery.ts'
    if sys.argv[1]=='build':
        im.save(image)
        data.write_text(meta)
    else:
        existing=Image.open(image)
        assert existing.size==im.size and existing.tobytes()==im.tobytes() and data.read_text()==meta
        assert all(img.getchannel('A').getextrema()==((255,255) if k.startswith(('honey','chestnut','slate','limestone')) else (0,255)) for k,img in plates.items() if img.size==(32,32))
        assert all(img.getbbox() for img in plates.values())
    print(len(frames),'registered pieces',im.size)
