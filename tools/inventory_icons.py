"""Native inventory art compiler. World sprites remain untouched."""
import json
from pathlib import Path
from PIL import Image, ImageDraw
from random import Random

ROOT=Path(__file__).resolve().parents[1]/'assets'
OUT=ROOT/'items'
INK='#302621'
def draw_item(key):
    im=Image.new('RGBA',(32,32))
    d=ImageDraw.Draw(im)
    def poly(points,fill,outline=INK):d.polygon(points,fill=fill,outline=outline)
    def line(points,fill,width=1):d.line(points,fill,width)
    def rect(box,color):d.rectangle(box,fill=color)
    rng=Random(key)
    if key in ['axe','pick','hammer','sickle']:
        poly([(3,27),(5,30),(25,10),(22,7)],'#997045')
        line([(5,27),(23,9)],'#d6b07a',2)
        line([(7,25),(10,22)],'#6c462e')
        if key=='axe':
            poly([(17,6),(20,3),(27,5),(30,11),(27,17),(22,15),(16,9)],'#79867e')
            poly([(23,5),(27,6),(29,11),(27,15),(25,13)],'#c8cbb9')
            line([(17,7),(21,11)],'#535e56',2)
        elif key=='pick':
            poly([(10,5),(15,3),(21,4),(26,8),(29,15),(27,19),(25,13),(21,9),(16,7)],'#88918a')
            line([(12,5),(18,5),(24,8)],'#d9d8c2',2)
            rect((20,8,23,11),'#9f7049')
        elif key=='hammer':
            poly([(15,5),(20,2),(28,9),(29,14),(25,13),(21,9),(18,10)],'#777f79')
            poly([(15,5),(19,3),(22,6),(18,8)],'#c6cab9')
            line([(23,9),(27,12)],'#aab09d')
        else:
            poly([(10,7),(16,2),(23,2),(29,8),(29,15),(25,20),(17,21),(15,17),(22,16),(25,12),(24,7),(19,5),(14,7)],'#b5beb0')
            line([(21,3),(26,6),(28,11)],'#e2e1cc')
            line([(28,15),(24,19),(18,20)],'#73847e')
    elif key in ['wood','lumber']:
        for dx,dy in [(0,4),(5,0)]:
            poly([(3+dx,12+dy),(16+dx,5+dy),(25+dx,8+dy),(25+dx,14+dy),(12+dx,23+dy),(3+dx,20+dy)],'#92633d')
            poly([(3+dx,12+dy),(16+dx,5+dy),(25+dx,8+dy),(12+dx,17+dy)],'#b88a53')
            poly([(3+dx,12+dy),(12+dx,17+dy),(12+dx,23+dy),(3+dx,20+dy)],'#c8a270')
            line([(5+dx,16+dy),(9+dx,18+dy),(9+dx,20+dy)],'#8a633f')
            line([(13+dx,19+dy),(24+dx,12+dy)],'#67472f')
            line([(8+dx,12+dy),(17+dx,7+dy)],'#dfbf87')
    elif key in ['stone','clay','iron','quartz']:
        colors={'stone':('#8d8b7c','#bcb7a0','#55594f'),'clay':('#a66e50','#cd9870','#694332'),
                'iron':('#79756a','#b18970','#574338'),'quartz':('#8ba39c','#c7d9c3','#526c6a')}
        mid,light,shade=colors[key]
        poly([(3,20),(7,11),(15,7),(24,10),(29,19),(25,25),(11,27)],mid)
        poly([(7,11),(15,7),(24,10),(19,17),(10,18)],light)
        poly([(10,18),(19,17),(24,10),(29,19),(25,25),(11,27)],shade)
        for _ in range(17):
            x,y=rng.randrange(7,25),rng.randrange(11,25)
            if im.getpixel((x,y))[3]:rect((x,y,x,y),rng.choice([mid,light,shade]))
        if key=='iron':
            for x,y in [(9,16),(17,22),(20,15),(23,21)]:line([(x,y),(x+3,y+1)],'#bf7950',2)
        if key=='quartz':
            for x,y in [(11,8),(18,11),(22,8)]:
                poly([(x-3,y+8),(x-3,y+1),(x,y-3),(x+3,y+1),(x+2,y+9)],light,'#3c5656')
                line([(x,y-2),(x,y+7)],'#e1f1dc')
    elif key=='fiber':
        for i in range(7):
            x=9+i*2; y=4+rng.randrange(4)
            line([(x,y),(14+i//2,18),(7+i,27)],'#465a31',3)
            line([(x,y),(13+i//2,17),(7+i,26)],'#a4aa60',1)
        poly([(8,16),(22,19),(21,23),(7,20)],'#ae865b')
    elif key=='salvage':
        poly([(5,9),(10,5),(22,11),(27,19),(22,25),(15,24),(4,15)],'#826d53')
        poly([(8,13),(14,11),(21,15),(20,20),(15,22),(9,19)],'#a8a899')
        rect((13,15,16,18),'#554d42')
        line([(21,8),(26,4),(28,5),(24,12)],'#bbb9a3',2)
    elif key=='glass':
        poly([(5,7),(24,4),(22,19),(11,28),(8,18)],'#78a7a0','#3f615d')
        poly([(9,9),(20,7),(14,18),(11,15)],'#c2d7bd','#9cbda9')
        poly([(17,25),(26,12),(28,23),(23,28)],'#79a6a0','#3f615d')
        line([(18,24),(26,14)],'#dfedda')
    else:raise KeyError(key)
    return im

def atlas_frames(folder,ts,name):
    content=(ROOT/folder/ts).read_text()
    return json.loads(content.split(name)[1].split('>=',1)[1]),Image.open(ROOT/folder/(ts.split('.')[0]+'.png')).convert('RGBA')

def fitted(src,box):
    x,y,w,h=box
    src=src.crop((x,y,x+w,y+h))
    src=src.crop(src.getbbox())
    # Preserve near-native sprite silhouettes, only reduce large furniture.
    src.thumbnail((28,28),Image.Resampling.NEAREST)
    out=Image.new('RGBA',(32,32))
    out.alpha_composite(src,((32-src.width)//2,(32-src.height)//2))
    return out

def build():
    farm,plants=atlas_frames('farm','harvest.ts','farmFrames')
    rooms,furniture=atlas_frames('interior','joinery.ts','roomsAtlas')
    keys=['axe','pick','sickle','hammer','wood','stone','fiber','salvage','glass','lumber','clay','iron','quartz']
    images={k:draw_item(k) for k in keys}
    for k in farm:
        if (k.startswith('sow_') or k.isalpha() and 'sow_'+k in farm or k in ['stake','trellis','rim','compost','hoe','can']):
            images[k]=fitted(plants,farm[k])
    for k in ['bed','chair','stool','settee','table','counter','workbench','bookcase','cabinet','chest','crate','barrel','hearth','fern','rug','runner','curtains','shelf','portrait','rack','lamp','posy','jug']:
        images[k]=fitted(furniture,rooms[k])
    cols=8
    rows=(len(images)+cols-1)//cols
    atlas=Image.new('RGBA',(cols*32,rows*32))
    index={}
    for i,(key,im) in enumerate(images.items()):
        x,y=i%cols*32,i//cols*32
        atlas.alpha_composite(im,(x,y));index[key]=[x,y]
    return atlas,index

if __name__=='__main__':
    im,frames=build()
    im.save(OUT/'inventory.png')
    (OUT/'inventory.ts').write_text('export const iconSize=['+str(im.width)+','+str(im.height)+'] as const\nexport const iconFrames:Record<string,[number,number]>='+json.dumps(frames,indent=1)+'\n')
    print(len(frames),'item icons',im.size)
