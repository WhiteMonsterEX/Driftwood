"""Original grounded coastal traveler, 24×40 native pixels, 4 headings × 3 strides."""
from PIL import Image, ImageDraw
from pathlib import Path

INK='#30251f'
HAIR=['#3e2923','#624332','#845b41','#a47c55']
SKIN=['#a4704e','#cc976d','#ecc09a']
JACKET=['#59452f','#8d6a42','#b88e58','#d6b174']
DENIM=['#26343a','#394c50','#536664']
BOOT=['#322b26','#564337','#81654b']

def frame(facing,stride):
    im=Image.new('RGBA',(24,40))
    d=ImageDraw.Draw(im)
    def poly(pts,c):d.polygon(pts,fill=c,outline=INK)
    def rect(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),fill=c)
    def line(pts,c,w=1):d.line(pts,fill=c,width=w)
    # Leg strides keep one ground contact at row 38 in every frame.
    side=facing in ('east','west')
    back=facing=='north'
    step=0 if stride==0 else (-1 if stride==1 else 1)
    if side:
        far=12+step*3;near=10-step*3
        poly([(10,26),(15,26),(far+3,34),(far+3,37),(far-1,37),(far-2,33)],DENIM[0])
        rect(far-2,35,5,3,BOOT[0])
        poly([(9,26),(13,26),(near+4,34),(near+4,37),(near-1,37),(near-2,33)],DENIM[1])
        line([(10,28),(near+1,34)],DENIM[2],2)
        rect(near-1,35,6,3,BOOT[1]);rect(near+1,38,6,1,INK);rect(near,36,4,1,BOOT[2])
        rect(far,38 if step==-1 else 37,4,1,INK)
    else:
        for x,k in [(7,-1),(12,1)]:
            lift=1 if step==k else 0
            poly([(x,26),(x+5,26),(x+5,34-lift),(x+4,36-lift),(x,36-lift)],DENIM[1])
            line([(x+1,29),(x+1,34-lift)],DENIM[2])
            rect(x-1,35-lift,6,3,BOOT[1]);rect(x-1,38-lift,6,1,INK)
            rect(x,36-lift,4,1,BOOT[2])
    # Jacket, rolled seams, contrasting collar and waistband.
    if side:
        poly([(9,13),(15,14),(18,18),(17,26),(14,29),(8,28),(6,23),(6,17)],JACKET[1])
        line([(8,16),(8,25)],JACKET[2],2)
        rect(10,26,6,2,JACKET[0])
        poly([(11,15),(15,15),(16,18),(13,19)],JACKET[3])
        # visible sleeve tracks the stride independently from legs
        dx=-step*2
        poly([(11,16),(15,17),(15+dx,23),(13+dx,27),(10+dx,25),(10,20)],JACKET[2])
        line([(12,17),(12+dx,23)],JACKET[3])
        rect(11+dx,25,4,3,SKIN[0]);rect(12+dx,25,2,2,SKIN[1])
        # small canvas pack and strap behind
        poly([(7,15),(4,17),(4,24),(7,27),(10,25),(10,17)],'#665943')
        rect(5,18,3,5,'#948263');line([(5,17),(8,17),(8,24)],'#b49b70')
    else:
        poly([(7,14),(10,13),(14,13),(17,15),(18,23),(16,29),(8,29),(6,23)],JACKET[1])
        rect(8,16,2,10,JACKET[2]);rect(15,17,1,9,JACKET[0])
        rect(8,27,8,1,JACKET[0])
        for x,k in [(4,-1),(17,1)]:
            lift=1 if step==k else 0
            poly([(x+1,15),(x+4,16),(x+3,22),(x+4,25-lift),(x,25-lift),(x,19)],JACKET[1])
            line([(x+1,17),(x+1,23-lift)],JACKET[3])
            rect(x,25-lift,4,3,INK);rect(x+1,25-lift,2,2,SKIN[1])
        if back:
            poly([(8,16),(15,16),(17,19),(16,27),(8,27),(7,23)],'#595440')
            rect(9,17,6,5,'#978363');line([(9,22),(15,22)],'#423929',2)
            rect(11,22,2,3,'#b78e53');rect(8,25,8,1,'#867557')
        else:
            rect(11,15,2,12,DENIM[0]);line([(10,15),(12,18),(14,15)],JACKET[3])
            for y in (19,23,26):rect(13,y,1,1,'#d9b474')
            rect(8,22,2,3,JACKET[0]);rect(15,22,2,3,JACKET[0])
            line([(8,22),(9,22)],JACKET[2])
    # Head size is ten native pixels high, with a smaller jaw and neck.
    rect(10,11,4,4,SKIN[0]);rect(11,11,2,3,SKIN[1])
    if side:
        poly([(7,6),(10,3),(15,4),(17,7),(17,9),(19,10),(17,11),(16,13),(13,14),(9,12)],SKIN[1])
        rect(15,8,1,1,INK);rect(16,9,1,2,SKIN[2]);rect(13,11,3,1,SKIN[0])
        poly([(7,10),(6,6),(8,3),(12,2),(16,3),(18,6),(16,7),(13,5),(11,9),(9,12)],HAIR[1])
        line([(8,5),(10,3),(14,3),(16,5)],HAIR[2]);line([(8,8),(10,5),(13,4)],HAIR[3])
        rect(10,9,2,3,SKIN[1]);rect(10,10,1,1,SKIN[0])
    elif back:
        poly([(6,6),(8,3),(12,2),(16,3),(18,6),(17,11),(15,13),(9,13),(6,10)],HAIR[1])
        line([(8,5),(11,3),(15,4),(16,6)],HAIR[2],2)
        line([(8,7),(10,5),(12,5)],HAIR[3]);line([(8,10),(10,12),(15,11)],HAIR[0])
        rect(7,10,1,2,SKIN[0]);rect(17,10,1,2,SKIN[0])
    else:
        poly([(7,6),(10,3),(14,3),(17,6),(17,11),(14,14),(10,14),(7,11)],SKIN[1])
        rect(10,11,4,2,SKIN[2]);rect(9,9,1,1,INK);rect(14,9,1,1,INK)
        rect(11,12,2,1,SKIN[0])
        poly([(6,8),(6,5),(9,3),(13,2),(17,4),(18,7),(17,9),(15,6),(13,7),(11,5),(9,8),(7,10)],HAIR[1])
        line([(8,5),(11,3),(14,4),(16,5)],HAIR[2],2)
        line([(8,6),(11,4),(13,4)],HAIR[3])
    if facing=='west':im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return im

if __name__=='__main__':
    atlas=Image.new('RGBA',(72,160))
    for row,direction in enumerate(('south','east','north','west')):
        for col in range(3):
            atlas.alpha_composite(frame(direction,col),(col*24,row*40))
    atlas.save(Path(__file__).resolve().parents[1]/'assets/player/traveler.png')
