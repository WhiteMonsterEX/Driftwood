"""Native replacements for the eight worn field props and shed repairs."""
from random import Random
from PIL import Image, ImageDraw

DARK='#37291f'
WOOD='#946139'
SUN='#dba460'
RUST='#805134'
IRON='#676863'
SIZES={'trellis':(48,38),'stakes':(40,27),'wood_ditch':(48,14),
       'border':(48,22),'barrow':(41,26),'dead':(25,23),'tools':(19,28),'marker':(13,17)}


def remnant(key):
    im=Image.new('RGBA',SIZES[key])
    pen=ImageDraw.Draw(im)
    line,box,dot,poly=pen.line,pen.rectangle,pen.point,pen.polygon
    rand=Random(key)
    pick=rand.choice

    def beam(x,y,u,v,w=4):
        dx,dy=(0,-1) if abs(x-u)>abs(y-v) else (-1,0)
        line((x,y,u,v),DARK,w)
        line((x,y,u,v),pick([WOOD,'#885837','#ac7949']),w-2)
        line((x+dx,y+dy,u+dx,v+dy),SUN)
        dot((x,y),DARK)
        dot((u,v),DARK)

    def sprig(x,y,h):
        for dx in [-4,-1,2,5]:
            line((x,y,x+dx,y-h+rand.randint(0,4)),pick(['#565623','#8a8b30','#b3ac42']))
            dot((x+dx,y-h+2),'#b1ae4b')

    if key=='trellis':
        for x in range(10,42,7):
            line((x,6,x-3,32),'#553922',2)
            line((x,6,x-3,28),'#b58a57')
        for y in (6,14,22):
            beam(1,y,21,y+1)
            beam(21,y+1,46,y+3)
        beam(3,35,6,1,5)
        beam(40,36,43,4,5)
        for x,y in [(6,6),(5,14),(43,9),(42,17)]: box((x-1,y,x+1,y+1),DARK)
        line((10,35,5,26,14,20,9,12,18,6,26,12,33,11),'#565324',2)
        for x,y in [(5,26),(12,22),(9,15),(11,10),(18,6),(26,12),(35,10)]:
            for _ in range(5):
                a,b=x+rand.randint(-3,3),y+rand.randint(-2,2)
                line((a,b,a-2,b+2),pick(['#73742a','#586625','#909239']),2)
                dot((a,b-1),'#cec15d')
        sprig(7,36,7)
    if key=='stakes':
        for x,dx,h in [(4,2,18),(15,-4,24),(22,3,14),(33,4,22)]:
            beam(x,25,x+dx,26-h,4)
            line((x+dx,26-h,x+dx+1,24-h),SUN)
            box((x+dx-1,28-h,x+dx+2,29-h),'#634735')
        line((6,12,11,5,16,17,24,16,36,9),'#c6ad79')
        sprig(19,26,6)
    if key in ('border','wood_ditch'):
        y=11 if key=='wood_ditch' else 19
        poly([(2,y),(10,2),(46,2),(38,y)],'#493020')
        for _ in range(83):
            a,b=rand.randint(8,39),rand.randint(4,y-2)
            line((a,b,a+2,b),pick(['#573722','#784a2f','#916235','#38261c']))
        beam(9,2,44,3)
        beam(2,y,9,2)
        beam(38,y,45,3)
        beam(2,y,22,y-1,5)
        beam(26,y,38,y,5)
        if key=='border':
            beam(6,18,19,13,4)
            for i in (14,23,34):sprig(i,12 if i!=23 else 15,7)
        else: line((13,6,25,7,31,6),'#777863')
    if key=='barrow':
        for x in (14,24): beam(x,15,x+3,23,3)
        beam(4,18,36,4)
        poly([(3,8),(12,2),(36,1),(28,14),(8,17)],WOOD,DARK)
        poly([(5,8),(13,3),(33,2),(26,7)],'#513523')
        for i in (0,3):
            line((5,8+i,26,7+i,34,2+i),SUN)
            line((6,10+i,26,9+i,33,4+i),'#5d3826')
        beam(7,18,40,11,3)
        pen.ellipse((0,13,12,25),DARK)
        pen.ellipse((2,15,10,23),'#533a27',SUN)
        for a,b in [(4,0),(0,4),(3,3)]: line((6-a,19-b,6+a,19+b),WOOD)
        box((5,18,7,20),IRON)
        sprig(17,9,7)
    if key=='tools':
        beam(3,26,14,2,3)
        poly([(0,26),(2,19),(9,21),(6,27)],IRON,DARK)
        line((2,20,1,24),'#b4b6a0')
        beam(14,27,6,5,3)
        beam(1,7,12,3,4)
        for i in range(1,13,3): line((i,7-i//3,i+1,10-i//3),IRON)
    if key=='dead':
        for x,h in [(5,14),(11,20),(21,12)]:
            line((12,22,x,22-h,x-3,25-h),DARK,2)
            line((11,22,x-1,22-h,x-3,25-h),SUN)
            for d in (-1,1):
                y=29-h+d*2
                line((x,y,x+d*4,y-3,x+d*5,y+1),'#9d6e38',2)
                dot((x+d*4,y-3),'#f2bb67')
    if key=='marker':
        beam(5,16,7,1)
        beam(1,3,12,5,6)
        line((3,3,8,4),'#553726')
    return grain(im).crop(im.getbbox())


def grain(im):
    # Match neighboring reclaimed wood without softening the outlines.
    rand=Random(61)
    for y in range(im.height):
        for x in range(im.width):
            red,g,b,a=im.getpixel((x,y))
            if not a or red<66: continue
            light=rand.randint(-13,13)-(13 if y>im.height*.82 else 0)
            im.putpixel((x,y),tuple(min(255,max(0,v+light)) for v in (red,g,b))+(a,))
    return im


def mend_shed(im,old):
    pen=ImageDraw.Draw(im)
    line,box,dot=pen.line,pen.rectangle,pen.point
    if old:
        # Keep the lean and patches. The concept has a wisp above the stack.
        # Replace the keyed wisp with a solid lintel and recessed flue.
        box((56,0,82,12),0)
        box((60,6,76,25),DARK)
        for y in (9,13,17,21):
            for x in range(61,76):
                if (x+y//4*3)%7:
                    line((x,y,x,y+2),RUST if x>71 else '#aa6440')
                    dot((x,y),'#d79965' if x<72 else '#915234')
        box((58,4,77,8),DARK)
        box((59,5,74,6),'#bf7950')
        pen.polygon([(58,4),(62,1),(79,1),(75,4)],SUN,DARK)
        line((63,3,73,3),DARK)
        for y in [25,33,41]:
            for x in range(15,63,9):
                a=x-(y-25)//3
                line((a,y,a+5,y),DARK)
                line((a,y-1,a+4,y-1),'#b99a71')
        line((13,47,59,48,72,24),DARK,2)
        line((15,46,59,47,72,23),'#c09365')
        for x in (19,38,54):
            line((x,48,x,51),DARK,3)
        for x in (17,54):
            line((x,51,x,76),DARK,4)
            line((x-1,52,x-1,74),'#b37a49')
            line((x,52,x,74),WOOD)
        box((26,54,45,73),'#2a2420')
        for x in (28,37):
            for y in (56,64):
                box((x,y,x+5,y+5),'#404a42')
                line((x,y+4,x+4,y),'#819286')
        line((35,54,35,72),'#ba8349',2)
        line((26,62,44,62),WOOD)
        line((25,73,46,73),'#d09a61',2)
        for x in (28,37):
            line((x,56,x+5,56),'#2d3931')
            line((x,70,x+5,70),'#655437')
        pen.polygon([(38,56),(42,56),(40,59),(42,61),(37,61)],DARK)
        line((37,61,40,59,39,57),'#99a594')
        line((65,2,73,2),'#e2af70')
        line((62,6,71,6),'#e2af70')
        line((61,22,76,22),'#523522')
        line((61,24,73,24,76,22),'#372a23')
        line((59,46,72,23,81,43),'#402d1f',2)
        line((60,46,72,24),'#b18e61')
        grain(im)
    else:
        line((3,37,28,9,59,37),DARK,3)
        line((3,36,28,8,59,36),'#bf966a')
        line((59,36,84,34),DARK,2)
        for x in (13,43,55):
            line((x,40,x,im.height-7),DARK,3)
            line((x-1,40,x-1,im.height-9),'#b98a5c')
    return im
