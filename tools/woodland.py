"""Derive the woodland review atlas and optional individual PNGs from the originals."""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / 'assets/references/woodland'
DEST = ROOT / 'assets/woodland'
# Reviewed rectangles in a 510-wide coordinate system. Sizes are native pixels.
OAK = [(40,93,65,114),(99,74,142,128),(172,62,254,135),(278,60,366,135),
       (6,170,154,264),(154,167,254,269),(255,169,393,264),(3,298,200,416),(201,306,392,416)]
PINE = [(44,66,62,85),(101,45,134,87),(162,31,216,88),(239,31,293,88),
        (28,104,114,182),(140,104,198,182),(222,104,304,182),(50,198,160,307),(184,196,286,307)]
LONG = [(36,61,69,84),(99,47,131,84),(161,31,205,85),(232,31,285,85),
        (42,102,116,179),(144,101,195,179),(218,101,293,179),(60,194,165,307),(184,194,280,307)]
MAG = [(33,63,61,87),(93,48,134,88),(153,31,214,88),(230,31,304,88),
       (22,107,103,182),(111,106,205,182),(206,106,322,182),(14,197,154,307),(158,197,325,307)]
TREES = [
 ('oak', OAK, [(14,14),(21,32),(48,50),(60,55),(132,92),(97,99),(123,91),(154,112),(152,106)]),
 ('loblolly', PINE, [(13,16),(20,37),(36,67),(42,72),(74,133),(59,140),(70,135),(86,155),(82,152)]),
 ('longleaf', LONG, [(19,13),(19,32),(31,73),(38,79),(67,142),(51,145),(66,140),(82,162),(79,157)]),
 ('magnolia', MAG, [(15,14),(23,31),(40,49),(49,53),(78,94),(90,98),(101,96),(109,116),(118,112)])
]
# Name, rectangle, target width. Leave small details at their proper ground scale.
WOOD = [
 ('hardwood',(6,47,89,84),88),('weathered',(90,47,171,84),77),('rotten',(173,46,246,84),65),
 ('pine_log',(258,47,337,83),92),('pine_old',(340,47,420,83),84),('pine_rot',(421,43,503,83),79),
 ('cut',(6,133,59,173),34),('broken',(59,131,107,173),32),('aged',(108,131,155,173),34),
 ('hollow',(156,131,205,173),35),('snag',(214,122,260,186),50),
 ('snag_old',(262,122,316,186),60),('snag_hollow',(318,122,368,186),54),
 ('branch',(8,225,58,248),38),('sticks',(59,223,118,249),36),('bough',(118,223,168,249),41),
 ('stone',(180,224,217,250),23),('rock',(218,223,264,250),34),
 ('moss_rock',(266,221,317,250),41),('boulder',(317,220,370,250),53)]
FLOOR = [
 ('shrub',(7,51,54,80),32),('bush',(55,45,105,80),41),('bloom',(106,46,156,80),35),
 ('berry',(157,44,206,80),36),('thicket',(207,42,262,80),52),
 ('frond',(276,49,319,81),21),('fern',(321,45,375,80),31),('fern_full',(375,41,439,80),37),
 ('fern_old',(440,36,503,80),39),('caps',(10,121,56,151),15),('fungi',(57,122,105,151),16),
 ('shelf',(148,118,203,151),17),('gold',(205,123,240,150),11),
 ('grass',(256,123,294,150),20),('reeds',(296,120,337,150),22),('clover',(338,122,377,150),19),
 ('herb',(378,120,421,150),21),('wild',(423,121,463,150),19),('vine',(465,120,503,150),21),
 ('goldenrod',(53,189,93,226),19),('purple',(95,189,136,226),21),('spike',(138,187,175,226),17),
 ('leaves',(6,270,38,302),26),('needles',(40,271,71,302),30),('twigs',(102,270,131,302),24),
 ('acorns',(129,270,156,302),12),('cones',(157,270,185,302),15),('moss',(215,268,240,302),27)]


def isolate(image, rect, light):
    ratio = image.width / 510
    rgb = image.crop(tuple(round(x*ratio) for x in rect)).convert('RGB')
    # Key the two paper tones separately, including enclosed background.
    mask = Image.new('L', rgb.size)
    if light:
        mask.putdata([0 if b > 150 and min(r,g)>163 and max(r,g)-b < 47 else 255
                      for r,g,b in rgb.get_flattened_data()])

    else:
        mask.putdata([255 if max(r,g,b)>61 or max(r,g)-b>21 else 0
                      for r,g,b in rgb.get_flattened_data()])
    rgb.putalpha(mask)
    return rgb.crop(rgb.getbbox())


def normalize(src, size, pale=False):
    # Premultiplied BOX filtering excludes the presentation background.
    scaled = src.resize(size, Image.Resampling.BOX)
    rgb = ImageEnhance.Color(scaled.convert('RGB')).enhance(.88)
    rgb = ImageEnhance.Sharpness(rgb).enhance(1.55)
    out = Image.new('RGBA', size)
    for y in range(out.height):
        for x in range(out.width):
            if scaled.getpixel((x,y))[3] < 99:
                continue
            r,g,b = rgb.getpixel((x,y))
            if pale and r>176 and g>160 and b>100:
                r,g,b = 81,100,39
            out.putpixel((x,y), (r,g,b,255))
    return out


def sprites():
    for n,(species,rects,sizes) in enumerate(TREES,1):
        sheet = Image.open(SOURCES / f'sheet_{n:02}.png')
        for i,(rect,size) in enumerate(zip(rects,sizes)):
            src = isolate(sheet,rect,True)
            for flower in ([False,True] if n==4 and i in (3,5,6,7) else [False]):
                im = normalize(src,size,n==4 and not flower)
                x,y,w,h = im.getbbox()
                im = im.crop((x,y,w,h))
                base = im.copy()
                crown = Image.new('RGBA', im.size)
                # Warm exposed limbs and the root flare stay solid. Retain dark
                # wood along the lower bole, including the thin pine leaders.
                for u in range(im.width):
                    for v in range(im.height):
                        r,g,b,a = im.getpixel((u,v))
                        wood = (r>g*1.09 and g<148 and b<120) or (
                            v>im.height*.6 and g<58 and r>=g*.9)
                        if a and (i < 2 or wood or v>im.height*(.71 if species in ("loblolly","longleaf") else .91)):
                            continue
                        crown.putpixel((u,v),(r,g,b,a))
                        base.putpixel((u,v),(0,0,0,0))
                root = base.crop((0,int(base.height*.94),base.width,base.height)).getbbox()
                anchor = round((root[0]+root[2])/2)
                key = f'{species}_{i}' + ('_flower' if flower else '')
                yield key, base, anchor, base.height
                if i>=2:
                    yield key+'_crown',crown,anchor,base.height
    for n,items in [(5,WOOD),(6,FLOOR)]:
        sheet = Image.open(SOURCES / f'sheet_{n:02}.png')
        for name,rect,w in items:
            src = isolate(sheet,rect,False)
            h = round(w*src.height/src.width)
            if name.startswith('snag'):
                h = round(h*1.32)
            im = normalize(src,(w,h))
            im = im.crop(im.getbbox())
            yield name,im,im.width//2,im.height-1


def pack(export=None):
    atlas = Image.new('RGBA',(1024,2048))
    x=y=1
    row=0
    frames={}
    for name,im,ax,ay in sprites():
        assert name not in frames and im.getbbox()
        if x+im.width>=atlas.width:
            x=1
            y+=row+2
            row=0
        assert y+im.height<atlas.height
        atlas.paste(im,(x,y))
        frames[name]=[x,y,im.width,im.height,ax,ay]
        if export:
            export.mkdir(exist_ok=True,parents=True)
            im.save(export / (name+'.png'))
        x+=im.width+2
        row=max(row,im.height)
    return atlas.crop((0,0,atlas.width,y+row+1)),frames


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command',choices=['build','validate','export'])
    command=parser.parse_args().command
    for line in (SOURCES/'checksums.txt').read_text().splitlines():
        digest,path=line.split()
        if hashlib.sha256((ROOT/path).read_bytes()).hexdigest()!=digest:
            raise ValueError('changed woodland input')
    atlas,frames=pack(ROOT/'reports/sprites' if command=='export' else None)
    metadata = dict(status='candidate',frames=frames)
    png, data = DEST/'woodland.png', DEST/'frames.json'
    if command=='build':
        atlas.save(png)
        data.write_text(json.dumps(metadata,indent=2)+'\n')
    if Image.open(png).convert('RGBA').tobytes()!=atlas.tobytes() or json.loads(data.read_text())!=metadata:
        raise ValueError('stale woodland atlas or frame catalog')
    print(len(frames),'frames validated at',atlas.size)


if __name__=='__main__':
    main()
