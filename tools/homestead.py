"""Pack native architecture and keyed concept selections. Source images stay intact."""
import hashlib
import json
import sys
from pathlib import Path
from PIL import Image, ImageEnhance
if __package__:
    from .remnants import SIZES, remnant, mend_shed
    from .cottage import PARTS, MATERIAL, paint, workshop
else:
    from remnants import SIZES, remnant, mend_shed
    from cottage import PARTS, MATERIAL, paint, workshop

ASSETS=Path(__file__).resolve().parents[1]/'assets'
ROOT=ASSETS/'references'
OUT=ASSETS/'cottage'
# x1,y1,x2,y2 on half-size registration proofs, final native width
CUTS={
 4:{
 'shed':(331,222,391,274,87),'workshop':(396,219,468,274,106),
 'woodstore':(332,301,395,346,83),'lean_to':(400,302,468,346,91),
 'coop':(562,222,622,274,76),'barn':(626,217,687,275,112),
 'glasshouse':(562,299,629,346,99),'pergola':(289,401,356,462,72),
 'arch':(359,400,410,461,55),'wing':(501,57,556,105,86),
 'cellar':(700,132,759,170,51),'dormer':(644,128,692,169,43),
 'porch':(500,131,565,170,92),'old_shed':(12,398,77,467,83)},
 6:{'edge':(516,61,576,96,51),'planter':(700,114,761,158,43),
 'wall':(518,115,575,158,49),'seat':(438,325,487,362,47),'stones':(350,402,419,446,47)},
 7:{'raised':(590,223,666,249,73),'beds':(677,263,756,297,75),
 'trellis':(17,337,77,378,58),'stakes':(198,335,256,378,52),
 'wood_ditch':(476,337,553,376,72),'ditch':(394,341,473,377,76),
 'dead':(15,425,55,466,33),'border':(101,431,151,466,52),
 'marker':(189,428,222,465,17),'barrow':(331,431,373,465,37),
 'tools':(266,424,300,465,29),'sack':(302,432,332,466,22)},
 8:{'bench':(18,63,88,104,53),'horse':(159,65,218,104,40),
 'hand_saw':(224,62,289,105,47),'table_saw':(296,61,357,104,52),
 'old_bench':(20,129,87,164,52),'old_saw':(225,124,289,164,45),
 'stonebench':(371,64,448,104,56),'wheel':(451,62,527,104,49),
 'mortar':(529,64,599,104,41),'kiln':(601,60,670,104,61),
 'cold_kiln':(602,130,671,165,61),'well':(64,214,120,259,54),
 'pump':(122,219,169,260,34),'barrel':(172,219,218,260,26),
 'cistern':(268,217,331,260,52),'old_well':(18,287,72,317,54),
 'old_pump':(79,285,135,317,39),'old_barrel':(137,284,192,317,42),
 'potting':(342,220,397,260,46),'seeds':(461,220,515,260,43),
 'compost':(515,219,566,260,40),'old_compost':(516,284,564,317,42),
 'lumber':(17,373,73,404,53),'logs':(73,372,118,405,40),
 'stone_pile':(118,373,162,405,37),'bricks':(162,369,211,405,36),
 'crates':(211,370,260,405,41),'rack':(262,363,311,405,41),
 'old_rack':(205,430,259,467,41),'drying':(324,365,379,405,47),
 'grinder':(433,366,480,405,40),'oven':(481,365,527,405,49),
 'smoker':(528,364,576,405,55),'trough':(193,285,259,317,51)},
 9:{'can':(14,62,67,102,18),'bucket':(71,63,110,103,14),
 'toolbox':(161,66,213,102,23),'handtools':(214,66,269,103,21),
 'lamp':(277,57,310,103,15),'rocker':(332,58,379,102,25),
 'old_rocker':(382,58,431,102,25),'chair':(433,62,479,102,22),
 'basin':(574,61,619,102,24),'pot':(444,127,482,162,14),
 'basket':(568,127,618,163,22),'cart':(141,217,205,264,44),
 'vine_chair':(15,214,71,264,31),'leaves':(262,278,313,317,35),
 'birdhouse':(444,214,473,254,15),'chime':(534,210,564,254,14),
 'hanging':(329,273,372,316,24),'flowers':(260,373,314,402,33),
 'shells':(13,370,66,403,24),'sign':(16,426,59,466,25),
 'shards':(575,370,619,401,19),'shingles':(330,370,379,400,27),
 'boards':(380,370,429,401,34),'scatter':(479,369,528,401,24),
 'hinges':(424,424,476,458,14)},
}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def source_check():
    lines=(ROOT/'cottage.sha256').read_text().splitlines()
    if len(lines)!=11: raise ValueError('Incomplete source inventory')
    for line in lines:
        sha,name=line.split()
        if digest(ROOT/'cottage'/name)!=sha: raise ValueError(name)


def props():
    canopy=None
    for n,group in CUTS.items():
        sheet=Image.open(next((ROOT/'cottage').glob(f'{n:02}*.png'))).convert('RGB')
        for key,(*rect,w) in group.items():
            if key in SIZES:
                sprite=remnant(key)
                yield key,sprite,sprite.width//2,sprite.height-2
                continue
            sprite=sheet.crop(tuple(v*2 for v in rect))
            alpha=Image.new('L',sprite.size)
            alpha.putdata([255 if max(rgb)>52 or rgb[0]>32 or rgb[1]-rgb[2]>19 else 0
                           for rgb in sprite.get_flattened_data()])
            sprite.putalpha(alpha)
            sprite=sprite.crop(sprite.getbbox())
            sprite=sprite.resize((w,round(w*sprite.height/sprite.width)),Image.Resampling.BOX)
            a=sprite.getchannel('A').point(lambda v:255 if v>86 else 0)
            # Fill keyed pinholes in dark timber, keeping open trellis and tool silhouettes.
            if key in ('shed','old_shed','barn','workshop','wing','well','old_well'):
                from PIL import ImageFilter
                filled=a.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
                base=Image.new('RGBA',sprite.size,'#34281c')
                base.alpha_composite(sprite)
                sprite=base
                a=filled
                if key in ('old_shed','shed','wing','well','old_well'):
                    # Dark interiors are opaque. Only key holes connected
                    # to the exterior background on these closed structures.
                    from PIL import ImageDraw, ImageOps, ImageChops
                    outside=ImageOps.expand(a,1)
                    ImageDraw.floodfill(outside,(0,0),127)
                    closed=outside.crop((1,1,a.width+1,a.height+1)).point(lambda v:0 if v==127 else 255)
                    a=ImageChops.lighter(a,closed)
            sprite=ImageEnhance.Color(sprite.convert('RGB')).enhance(.67)
            sprite=ImageEnhance.Sharpness(sprite).enhance(1.38)
            sprite.putalpha(a)
            sprite=sprite.crop(sprite.getbbox())
            if key=="beds": sprite=sprite.crop((0,4,sprite.width,sprite.height))
            if key in ('old_shed','shed'): sprite=mend_shed(sprite,key=='old_shed')
            if key=='well':
                canopy=sprite.crop((0,0,sprite.width,round(sprite.height*.61)))
            if key=='old_well':
                # Retain a short, leaking roof above the original broken ring.
                for j in range(10):
                    for i in range(19+j//3,27-j//2): canopy.putpixel((i,j),(0,0,0,0))
                patched=Image.new('RGBA',(54,canopy.height+sprite.height-4))
                patched.alpha_composite(canopy,(0,0))
                patched.alpha_composite(sprite,(0,canopy.height-4))
                sprite=patched
            yield key,sprite,sprite.width//2,sprite.height-2


def surfaces():
    for n,rects in [
        (6,[(121,62),(121,95),(121,128),(121,161),(121,195),(121,229),(523,211)]),
        (7,[(82,60),(116,88),(82,116),(82,144),(82,171)])]:
        sheet=Image.open(next((ROOT/'cottage').glob(f'{n:02}*.png')))
        for i,(x,y) in enumerate(rects):
            d=31 if n==6 else 28
            tile=sheet.crop((2*x,2*y,2*(x+d),2*(y+d))).convert('RGB')
            tile=tile.resize((32,32),Image.Resampling.BOX)
            tile=ImageEnhance.Color(tile).enhance(.63)
            yield ('pave' if n==6 else 'soil')+str(i),tile.convert('RGBA'),16,30


def parts():
    for part in PARTS:
        for s in range(4):
            if s==3 and part in ('stains','ivy'): continue
            for m in range(MATERIAL.get(part,1)):
                im=paint(part,s,m)
                bounds=im.getbbox()
                yield f'{part}_{s}_{m}',im.crop(bounds),112-bounds[0],184-bounds[1]


    for group in ('shell','roof','entry'):
        for rank in range(4):
            im=workshop(group,rank)
            yield f'workshop_{group}_{rank}',im,44,90


def pack(entries):
    atlas=Image.new('RGBA',(1024,2048))
    catalog={}
    used={}
    rows=[]
    next_y=1
    # Best-fit shelves fill gaps left by the wider structural plates.
    for name,im,ax,ay in sorted(entries,key=lambda e:(-e[1].height,-e[1].width)):
        if name in catalog: raise ValueError(name)
        w,h=im.size
        identity=(im.size,im.tobytes())
        if identity not in used:
            fits=[row for row in rows if row[0]+w<atlas.width and row[2]>=h]
            if fits:
                row=min(fits,key=lambda row:atlas.width-row[0]-w)
            else:
                if next_y+h>=atlas.height: raise ValueError('Atlas overflow')
                row=[1,next_y,h]
                rows.append(row)
                next_y+=h+2
            x,y,_=row
            atlas.paste(im,(x,y))
            used[identity]=x,y
            row[0]+=w+2
        catalog[name]=[*used[identity],w,h,ax,ay]
    return atlas.crop((0,0,1024,next_y-1)),catalog


def validate():
    frames=json.loads((OUT/'frames.json').read_text())
    atlas=Image.open(OUT/'yard.png')
    if atlas.mode!='RGBA' or atlas.width!=1024: raise ValueError('Yard dimensions')
    expected={k:(im,ax,ay) for k,im,ax,ay in parts()}
    keys=set(expected)|{k for d in CUTS.values() for k in d}
    keys.update('pave'+str(i) for i in range(7))
    keys.update('soil'+str(i) for i in range(5))
    if set(frames)!=keys: raise ValueError('Catalog mismatch')
    for k,(x,y,w,h,ax,ay) in frames.items():
        if min(x,y,w,h)<1 or x+w>=atlas.width or y+h>=atlas.height: raise ValueError(k)
        sprite=atlas.crop((x,y,x+w,y+h))
        if not sprite.getbbox() or sprite.getchannel('A').getextrema()[1]==0: raise ValueError(k)
        if k.startswith(('soil','pave')) and (w,h)!=(32,32): raise ValueError(k)
        if k in expected:
            im,u,v=expected[k]
            if (w,h,ax,ay)!=(im.width,im.height,u,v) or im.tobytes()!=sprite.tobytes(): raise ValueError(k)
        elif (ax,ay)!=(w//2,h-2): raise ValueError(k)
    if digest(OUT/'yard.png')!=(OUT/'yard.sha256').read_text().strip(): raise ValueError('Damaged atlas')
    print(len(expected),'registered parts,',len(keys)-len(expected),'property frames,',len(set(tuple(v[:4]) for v in frames.values())),'unique rectangles')


if __name__=='__main__':
    if sys.argv[1]=='build':
        source_check()
        atlas,frames=pack([*parts(),*props(),*surfaces()])
        atlas.save(OUT/'yard.png')
        (OUT/'yard.sha256').write_text(digest(OUT/'yard.png')+'\n')
        (OUT/'frames.json').write_text(json.dumps(frames,indent=1)+'\n')
    elif sys.argv[1]=='rebuild-parts':
        # Recompile only the changed cottage part frames. Preserve every
        # existing approved property cutout, source-free, byte-for-byte.
        old=Image.open(OUT/'yard.png')
        previous=json.loads((OUT/'frames.json').read_text())
        new=list(parts())
        replacing={k for k,*_ in new}
        for k,(x,y,w,h,ax,ay) in previous.items():
            if k not in replacing:
                new.append((k,old.crop((x,y,x+w,y+h)),ax,ay))
        atlas,frames=pack(new)
        atlas.save(OUT/'yard.png')
        (OUT/'yard.sha256').write_text(digest(OUT/'yard.png')+'\n')
        (OUT/'frames.json').write_text(json.dumps(frames,indent=1)+'\n')
    elif sys.argv[1]!='validate': raise SystemExit('Use build or validate')
    validate()
