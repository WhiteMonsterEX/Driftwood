"""Rebuild or check only the Tides & Shorelines candidates."""
import hashlib
import json
import sys
from pathlib import Path
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[1] / 'assets'
SRC, DEST = ROOT / 'references/coast', ROOT / 'coast'
# Coordinates from half-size proofs. Native sizes are independent of sheet labels.
TREES = [
 ('sabal_0',(27,125,55,152),15,16), ('sabal_1',(71,106,126,154),32,32),
 ('sabal_2',(127,82,191,154),46,68), ('sabal_3',(191,64,255,154),65,110),
 ('sabal_4',(259,47,333,155),80,140), ('sabal_5',(354,64,428,164),68,116),
 ('sabal_6',(432,61,505,164),73,118), ('sabal_7',(509,58,591,166),82,134),
 ('weathered_palm',(604,60,689,164),77,119), ('dead_palm',(703,77,761,164),52,84),
 ('windswept_0',(318,199,473,288),139,84),('windswept_1',(476,199,610,285),137,81)]
BUSH = [('saw0',(10,220,110,277),44),('saw1',(111,209,209,277),51),('saw2',(212,201,305,278),48)]
GROUPS = [
 ('oats',[(8,57,74,121),(74,58,126,111),(126,65,189,115)],32),
 ('muhly',[(195,61,261,121),(261,58,319,111),(319,65,375,116)],34),
 ('vine',[(8,144,74,182),(74,148,129,177),(129,144,188,181)],34),
 ('elder',[(198,140,263,182),(263,138,317,179),(317,141,375,181)],40),
 ('purslane',[(8,215,74,250),(74,214,129,245),(129,209,187,249)],26),
 ('panic',[(198,197,262,254),(262,199,316,250),(316,196,376,251)],26),
 ('cord',[(391,57,462,110),(462,55,510,108),(510,57,567,110)],30),
 ('rush',[(584,58,650,114),(650,54,702,111),(702,57,757,115)],28),
 ('meadow',[(391,132,458,166),(458,130,512,163),(512,134,568,165)],28),
 ('glass',[(586,130,644,168),(645,131,702,164),(703,130,758,168)],22),
 ('turtle',[(393,217,429,257),(434,216,469,257),(475,217,508,258)],22),
 ('shoal',[(522,218,555,258),(561,216,593,258),(601,217,633,257)],17),
 ('algae',[(649,214,681,257),(687,214,720,257),(728,215,757,257)],19)]
DETAILS = [
 ('drift',(11,57,123,96),67),('branch_salt',(126,62,239,102),51),
 ('sprig',(241,57,310,99),26),('sticks_salt',(313,64,371,100),23),
 ('shells',(16,114,83,143),17),('fragments',(83,114,148,143),15),('shell',(149,115,179,137),7),
 ('wrack',(187,107,260,142),34),('weed',(260,111,314,141),24),('tangle',(314,112,371,142),25),
 ('pebbles',(393,59,459,94),30),('round',(459,63,510,91),26),
 ('barnacle',(515,57,565,94),46),('crag',(589,56,639,94),38),('tide',(643,62,685,92),39),
 ('reef',(706,60,757,93),34),('dollar',(162,194,200,228),10),('oyster',(201,192,249,227),22),
 ('cluster',(250,194,293,227),17),('conch',(339,194,381,227),13),
 ('worn',(393,186,481,228),57),('bleached',(482,185,562,228),56),
 ('mossy',(562,184,634,228),52),('lichen',(634,183,701,227),55),('salt_stump',(703,178,763,230),39)]
# Clean sediment interiors, free of sheet labels, props and surf.
TILES=[(1,(21,70,84,123)),(1,(110,74,161,123)),(1,(204,72,249,123)),
       (1,(265,66,325,125)),(1,(26,180,77,211)),(1,(118,173,161,211)),
       (1,(184,162,215,195)),(1,(264,162,326,212)),(2,(81,74,124,114)),
       (3,(560,72,608,104))]


def sources():
    sheets={}
    for line in (SRC/'README.txt').read_text().splitlines()[-6:]:
        digest,name=line.split()
        path=SRC/name
        if hashlib.sha256(path.read_bytes()).hexdigest()!=digest:
            raise ValueError(name)
        sheets[int(name[:2])]=Image.open(path).convert('RGB')
    if set(sheets)!=set(range(1,7)):
        raise ValueError('Missing sheet')
    return sheets


def crop(sheet,rect):
    return sheet.crop(tuple(v*2 for v in rect))


def cut(sheet,rect,w,h=None,marine=False):
    im=crop(sheet,rect)
    mask=Image.new('L',im.size)
    # Separate green blades from cyan water and remove near-black paper.
    mask.putdata([255 if (g>b+15 and r>b*.6 and g>44 if marine else
                         max(r,g,b)>57 or max(r,g)-b>21) else 0
                  for r,g,b in im.get_flattened_data()])
    im.putalpha(mask)
    im=im.crop(im.getbbox())
    im=im.resize((w,h or max(2,round(w*im.height/im.width))),Image.Resampling.BOX)
    alpha=im.getchannel('A').point(lambda a:255 if a>96 else 0)
    rgb=ImageEnhance.Color(im.convert('RGB')).enhance(.78)
    rgb=ImageEnhance.Sharpness(rgb).enhance(1.45)
    rgb.putalpha(alpha)
    return rgb.crop(rgb.getbbox())


def extract(sheets):
    for name,rect,w,h in TREES:
        im=cut(sheets[4],rect,w,h)
        # Use radial fan clusters from 04 over the arching frond centers.
        if name.startswith('sabal') and w>=46:
            fan=cut(sheets[4],(217,203,301,251),round(w*.83),round(w*.42))
            im.alpha_composite(fan,((im.width-fan.width)//2,1))
        base=im.copy()
        crown=Image.new('RGBA',im.size)
        pivot={'windswept_0':.42,'windswept_1':.31,'weathered_palm':.39}.get(name,.5)
        ax,ay=round(im.width*pivot),im.height
        if name not in ['sabal_0','sabal_1','dead_palm']:
            for y in range(ay):
                for x in range(im.width):
                    r,g,b,a=im.getpixel((x,y))
                    if not a or y>=ay*(.86 if name.startswith('wind') else .54): continue
                    if r>g*1.13 and y>ay*.27 and b<105: continue
                    crown.putpixel((x,y),(r,g,b,a))
                    base.putpixel((x,y),(0,0,0,0))
            yield name+'_crown',crown,ax,ay
        yield name,base,ax,ay
    for sheet,entries in [(4,BUSH),(6,DETAILS)]:
        for name,rect,w in entries:
            im=cut(sheets[sheet],rect,w)
            yield name,im,im.width//2,im.height-1
    for name,rects,w in GROUPS:
        for i,rect in enumerate(rects):
            im=cut(sheets[5],rect,w-i*2,marine=name in ['turtle','shoal','algae'])
            yield name+str(i),im,im.width//2,im.height-1


def build():
    sheets=sources()
    tiles=Image.new('RGB',(320,32))
    for i,(n,rect) in enumerate(TILES):
        tiles.paste(crop(sheets[n],rect).resize((32,32),Image.Resampling.BOX),(32*i,0))
    atlas=Image.new('RGBA',(1024,1024))
    frames={}
    x=y=1
    row=0
    for key,im,ax,ay in extract(sheets):
        if not im.getbbox() or key in frames: raise ValueError(key)
        w,h=im.size
        if x+w>=atlas.width:
            x=1
            y+=row+2
            row=0
        atlas.paste(im,(x,y))
        frames[key]=[x,y,w,h,ax,ay]
        x+=w+2
        row=max(row,h)
    return tiles,atlas.crop((0,0,1024,y+row+1)),frames


if __name__=='__main__':
    tiles,atlas,frames=build()
    meta=DEST/'frames.json'
    for name,img in [('sediment',tiles),('shore',atlas)]:
        path=DEST/(name+'.png')
        if sys.argv[1]=='build': img.save(path)
        actual=Image.open(path)
        if actual.size!=img.size or actual.tobytes()!=img.tobytes(): raise ValueError(name)
    if sys.argv[1]=='build': meta.write_text(json.dumps(frames,indent=2)+'\n')
    if json.loads(meta.read_text())!=frames: raise ValueError('Frame catalog differs')
    print(len(frames),'coastal frames validated')
