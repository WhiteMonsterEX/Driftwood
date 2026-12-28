import json
from pathlib import Path
from unittest import TestCase
from PIL import Image


class CottageRedesign(TestCase):
    def test_registered_partitions_and_all_four_stages(self):
        root = Path('assets/cottage')
        frames = json.loads((root / 'architecture.json').read_text())
        mask = json.loads((root / 'hit.json').read_text())
        self.assertEqual(len(mask['parts']), 21)
        self.assertEqual(len(mask['rows']), 192)
        with Image.open(root / 'architecture.png') as atlas:
            self.assertEqual(atlas.mode, 'RGBA')
            for part_id, part in enumerate(mask['parts']):
                ranks = []
                for rank in range(4):
                    x,y,w,h,ax,ay = frames[f'{part}_{rank}_0']
                    self.assertTrue(0 <= x <= atlas.width-w and 0 <= y <= atlas.height-h)
                    self.assertTrue(0 <= 112-ax <= 224-w and 0 <= 184-ay <= 192-h)
                    sprite = atlas.crop((x,y,x+w,y+h))
                    self.assertIsNotNone(sprite.getbbox())
                    self.assertTrue(set(sprite.getchannel('A').getdata()) <= {0,255})
                    for u,v in ((u,v) for v in range(h) for u in range(w) if sprite.getpixel((u,v))[3]):
                        row = mask['rows'][184-ay+v]
                        region = [row[i+1] for i in range(0,len(row),2) if row[i] <= 112-ax+u][-1]
                        self.assertEqual(region,part_id)
                    canvas = Image.new('RGBA',(224,192))
                    canvas.paste(sprite,(112-ax,184-ay))
                    ranks.append(canvas.tobytes())
                self.assertEqual(len(set(ranks)),4,part)

    def test_cottage_room_uses_independent_atlas_at_existing_registration(self):
        root = Path('assets/interior')
        frames = json.loads((root/'joinery.ts').read_text().split('number]>=')[1])
        with Image.open(root/'joinery.png') as original, Image.open(root/'cottage_room.png') as new:
            self.assertEqual(new.mode,'RGBA')
            self.assertEqual(new.size,original.size)
            for key,(x,y,w,h) in frames.items():
                self.assertIsNotNone(new.crop((x,y,x+w,y+h)).getbbox(),key)
            for key in ['bed','hearth','settee','bookcase','counter','table','honey0','cedar']:
                x,y,w,h=frames[key]
                self.assertNotEqual(original.crop((x,y,x+w,y+h)).tobytes(),new.crop((x,y,x+w,y+h)).tobytes())
