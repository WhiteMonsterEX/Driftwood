"""Compile independent original cottage sprites into native component layers.

Input masters stay private. Pass restored, abandoned and furniture sheet paths
explicitly. Only processed sprites and metadata are written. No baseline asset
is touched. Native 224x192 registration, bottom anchor (112,184).
"""
import hashlib
import json
import random
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT=Path(__file__).resolve().parents[1]/'assets'
W,H=224,192
PARTS=['support','foundation','frame','west','east','trim','rafters','deck','shingles','chimney',
       'door','left','right','shutterL','shutterR','floor','posts','rail','steps','stains','ivy']
MATERIAL={'trim':4,'rail':4,'foundation':2,'chimney':2,'west':4,'east':4,'door':4,
          'shingles':3,'shutterL':4,'shutterR':4}

def crisp(im,size):
    im=im.convert('RGBA').resize(size,Image.Resampling.BOX)
    im.putalpha(im.getchannel('A').point(lambda n:255 if n>=128 else 0))
    # Make transparent pixels deterministic and remove isolated one-pixel debris.
    alpha=im.getchannel('A')
    for y in range(1,im.height-1):
        for x in range(1,im.width-1):
            if alpha.getpixel((x,y)) and not any(alpha.getpixel((x+a,y+b)) for a,b in [(-1,0),(1,0),(0,-1),(0,1)]):
                im.putpixel((x,y),(0,0,0,0))
    out=Image.new('RGBA',size);out.alpha_composite(im)
    return out

def part(x,y):
    if 172<=x<202 and y<60:return 'chimney'
    if y<102:
        if x<32 and y>=28:return 'ivy'
        if 79<=x<=143 and 40<=y<=90:
            # The dormer and near eave are treated as roof trim/frame.
            if abs(x-111)>(y-35)*.73 or y<60:return 'trim'
            return 'shingles'
        if 20<=x<78 and 39<=y<94:return 'rafters'
        if 145<=x<211 and 59<=y<95:return 'deck'
        return 'shingles'
    if y<106:return 'stains' if x>145 else 'trim'
    if 85<=x<=138 and y>=158:return 'steps'
    if y>=169:return 'support' if x<84 else 'foundation'
    if y>=160:return 'floor'
    if any(a<=x<=b for a,b in [(12,23),(79,88),(137,147),(203,214)]):return 'posts'
    if y>=142 and (x<80 or x>147):return 'rail'
    if 94<=x<=128 and 111<=y<=158:return 'door'
    if 43<=x<=67 and 114<=y<=143:return 'left'
    if 158<=x<=182 and 114<=y<=143:return 'right'
    if (31<=x<43 or 67<x<=77) and 113<=y<=143:return 'shutterL'
    if (148<=x<158 or 182<x<=194) and 113<=y<=143:return 'shutterR'
    if 89<=x<=136:return 'frame'
    return 'west' if x<112 else 'east'

def shade(rgb,part,material):
    if not material:return rgb
    target={
      'shingles':[(0,0,0),(58,75,81),(84,99,88)],
      'foundation':[(0,0,0),(114,105,94)],'chimney':[(0,0,0),(113,112,109)],
      'west':[(0,0,0),(115,91,65),(174,166,143),(116,64,51)],
      'east':[(0,0,0),(115,91,65),(174,166,143),(116,64,51)],
      'door':[(0,0,0),(90,112,84),(83,106,119),(125,66,49)],
      'shutterL':[(0,0,0),(73,105,80),(85,109,122),(133,68,50)],
      'shutterR':[(0,0,0),(73,105,80),(85,109,122),(133,68,50)],
      'trim':[(0,0,0),(176,167,145),(132,79,65),(75,105,78)],
      'rail':[(0,0,0),(176,167,145),(132,79,65),(75,105,78)]
    }[part][material]
    g=sum(rgb[:3])/3
    return tuple(max(0,min(255,round(c*.46+(g-95)*.54+t*.54))) for c,t in zip(rgb,target))+(rgb[3],)

def pack(entries,maxwidth=1024):
    atlas=Image.new('RGBA',(maxwidth,4096));frames={};x=y=1;row=0;seen={}
    for key,im,ax,ay in sorted(entries,key=lambda e:(-e[1].height,e[0])):
        w,h=im.size;token=(im.size,im.tobytes())
        if token not in seen:
            if x+w>=atlas.width:x=1;y+=row+2;row=0
            if y+h>=atlas.height:raise ValueError('atlas capacity')
            atlas.paste(im,(x,y));seen[token]=(x,y);x+=w+2;row=max(row,h)
        frames[key]=[*seen[token],w,h,ax,ay]
    return atlas.crop((0,0,maxwidth,y+row+1)),frames

def exterior(restored,abandoned):
    good=crisp(Image.open(restored),(W,H));bad=crisp(Image.open(abandoned),(W,H))
    points={k:[] for k in PARTS};rows=[]
    for y in range(H):
        spans=[];last=-2
        for x in range(W):
            # Even a hole is a registered part if the other rank has material.
            k=part(x,y);n=PARTS.index(k) if good.getpixel((x,y))[3] or bad.getpixel((x,y))[3] else -1
            if n!=-1:points[k].append((x,y))
            if n!=last:spans.extend([x,n]);last=n
        rows.append(spans)
    entries=[]
    for k,pts in points.items():
        if not pts:raise ValueError(k)
        for rank in range(4):
            im=Image.new('RGBA',(W,H))
            for x,y in pts:
                # New/old regions change in contiguous plank/stone-size clusters,
                # never crossfade; retains actual broken geometry at partial ranks.
                rng=random.Random(x//9*347+y//7*967+PARTS.index(k)*71)
                restored_pixel=rank==3 or rank==2 and rng.random()<.77 or rank==1 and rng.random()<.25
                im.putpixel((x,y),(good if restored_pixel else bad).getpixel((x,y)))
            for m in range(MATERIAL.get(k,1)):
                img=im.copy()
                if rank==3 and m:
                    for x,y in pts:
                        c=img.getpixel((x,y))
                        if c[3]:img.putpixel((x,y),shade(c,k,m))
                box=img.getbbox()
                if not box:raise ValueError((k,rank,m))
                entries.append((f'{k}_{rank}_{m}',img.crop(box),112-box[0],184-box[1]))
    atlas,frames=pack(entries);out=ROOT/'cottage'
    atlas.save(out/'architecture.png');(out/'architecture.json').write_text(json.dumps(frames,separators=(',',':'))+'\n')
    (out/'hit.json').write_text(json.dumps({'parts':PARTS,'rows':rows},separators=(',',':'))+'\n')
    print('architecture',atlas.size,len(frames),'registered frames')

FURN=['bed','table','chair','settee','hearth','counter','bookcase','cabinet','chest','crate','barrel','shelf','rug','fern','lamp','curtains']

def furniture(sheet):
    source=Image.open(sheet).convert('RGBA');base=ROOT/'interior'
    catalog=json.loads((base/'joinery.ts').read_text().split('>=',1)[1].strip())
    atlas=Image.open(base/'joinery.png').convert('RGBA')
    # New in-room atlas, identical registration. Original remains untouched for
    # shed, inventory and all shared item icon rendering.
    rng=random.Random(82)
    def paste(key,sprite):
        x,y,w,h=catalog[key]
        atlas.paste((0,0,0,0),(x,y,x+w,y+h));atlas.alpha_composite(sprite,(x,y))
    for j,key in enumerate(FURN):
        x=j%4;y=j//4
        crop=source.crop((round(x*source.width/4),round(y*source.height/4),round((x+1)*source.width/4),round((y+1)*source.height/4)))
        a=crop.getchannel('A').point(lambda n:255 if n>128 else 0);crop.putalpha(a);crop=crop.crop(a.getbbox())
        for alias in [key]+({'chair':['chair1'],'rug':['runner']}.get(key,[])):
            w,h=catalog[alias][2:]
            scale=min(w/crop.width,h/crop.height)
            obj=crisp(crop,(max(1,round(crop.width*scale)),max(1,round(crop.height*scale))))
            if alias=='chair1':obj=obj.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            if alias=='runner':
                obj=ImageEnhance.Color(obj).enhance(.65);obj=ImageEnhance.Brightness(obj).enhance(.85)
            good=Image.new('RGBA',(w,h));good.alpha_composite(obj,((w-obj.width)//2,h-obj.height))
            if key=='lamp':
                lit=good.copy()
                # Dim lantern glass on the unlit version.
                for v in range(h//2,h):
                    for u in range(w):
                        r,g,b,a=good.getpixel((u,v))
                        if a and r>140 and g>80 and r>g*1.25:good.putpixel((u,v),(r//2,g//2,b//2,a))
                paste('lamp_lit',lit)
            if key=='hearth':
                lit=good.copy();d=ImageDraw.Draw(lit)
                d.polygon([(w//2-10,h-6),(w//2-7,h-16),(w//2-4,h-11),(w//2,h-23),(w//2+5,h-11),(w//2+9,h-16),(w//2+11,h-6)],fill='#e59246')
                d.polygon([(w//2-5,h-6),(w//2,h-16),(w//2+6,h-6)],fill='#ffda86');paste('hearth_lit',lit)
            paste(alias,good)
            for rank in range(3):
                altered=ImageEnhance.Color(good).enhance(.68+rank*.10)
                altered=ImageEnhance.Brightness(altered).enhance(.60+rank*.12)
                d=ImageDraw.Draw(altered)
                # Physical cracks, chips and worn surface, reduced by stage.
                for i in range(3-rank):
                    xx=rng.randrange(max(1,w//4),max(2,3*w//4));yy=rng.randrange(max(1,h//3),max(2,h-4))
                    for q in range(4+2*(2-rank)):
                        u=xx+q//3;v=min(h-1,yy+q)
                        if altered.getpixel((u,v))[3]:d.point((u,v),fill='#362923')
                    if rank==0 and key not in ('rug','curtains','fern','lamp'):
                        for u in range(xx,min(w,xx+3)):
                            for v in range(yy,min(h,yy+3)):
                                if altered.getpixel((u,v))[3]:d.point((u,v),fill='#211b18')
                paste(alias+'_'+str(rank),altered)
    # Newly drawn native plank/stone surfaces. Horizontally staggered boards,
    # localized knots, fine wood grain and bevels; no global image upscaling.
    palettes={'honey':(124,88,55),'chestnut':(101,65,43),'slate':(92,91,86),'limestone':(139,127,103)}
    for key,rgb in palettes.items():
        for j in range(6):
            rng=random.Random(100+j*37+len(key)*3);im=Image.new('RGBA',(32,32));d=ImageDraw.Draw(im)
            for y in range(0,32,8):
                shift=rng.randrange(-13,14);c=tuple(max(0,v+shift) for v in rgb)
                d.rectangle((0,y,31,y+7),fill=c)
                d.line((0,y,31,y),fill=tuple(min(255,v+23) for v in c))
                d.line((0,y+7,31,y+7),fill=tuple(max(0,v-28) for v in c))
                if (j+y//8)%3!=0:
                    x=rng.randrange(4,28);d.line((x,y+1,x,y+6),fill=tuple(max(0,v-25) for v in c))
                for n in range(10):
                    x=rng.randrange(0,31);v=rng.randrange(y+1,y+7);s=rng.randrange(-12,12)
                    d.line((x,v,min(31,x+rng.randrange(1,7)),v),fill=tuple(max(0,min(255,a+s)) for a in c))
            paste(key+str(j),im)
    for key,rgb in {'cedar':(112,78,48),'walnut':(85,61,47),'lime':(142,124,97),'sage':(107,119,91)}.items():
        im=Image.new('RGBA',(32,64));d=ImageDraw.Draw(im);rng=random.Random(77)
        for y in range(0,64,8):
            c=tuple(max(0,v+rng.randrange(-5,6)) for v in rgb)
            d.rectangle((0,y,31,y+7),fill=c);d.line((0,y,31,y),fill=tuple(min(255,v+23) for v in c));d.line((0,y+7,31,y+7),fill=tuple(max(0,v-20) for v in c))
            for n in range(9):
                x=rng.randrange(0,31);v=rng.randrange(y+1,y+7);d.line((x,v,min(31,x+5),v),fill=tuple(max(0,a-8) for a in c))
        d.rectangle((0,55,31,59),fill='#59402c');d.line((0,55,31,55),fill='#ad8458')
        paste(key,im)
    atlas.save(base/'cottage_room.png')
    print('cottage room',atlas.size,'independent furniture and materials')

if __name__=='__main__':
    if len(sys.argv)!=4:raise SystemExit('cottage_redesign.py RESTORED ABANDONED FURNITURE')
    exterior(*sys.argv[1:3]);furniture(sys.argv[3])
    for p in [ROOT/'cottage'/'architecture.png',ROOT/'cottage'/'architecture.json',ROOT/'cottage'/'hit.json',ROOT/'interior'/'cottage_room.png']:
        print(hashlib.sha256(p.read_bytes()).hexdigest(),p.relative_to(ROOT))
