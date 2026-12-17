import json
import unittest
from PIL import Image, ImageChops
from tools.woodland import DEST, ROOT, TREES


class Woodland(unittest.TestCase):
    def test_layer_registration_and_integrity(self):
        data = json.loads((DEST/'frames.json').read_text())
        self.assertEqual(data['status'], 'candidate')
        frames = data['frames']
        atlas = Image.open(DEST/'woodland.png')
        self.assertEqual(len(frames), 120)
        def alpha(k):
            x,y,w,h,ax,ay = frames[k]
            self.assertTrue(0 < ax < w and 0 < ay <= h)
            self.assertTrue(x+w <= atlas.width and y+h <= atlas.height)
            mask = atlas.crop((x,y,x+w,y+h)).getchannel('A')
            self.assertEqual(set(mask.get_flattened_data()), {0,255})
            return mask
        for k in frames:
            mask = alpha(k)
            if k.endswith('_crown'):
                base = k.removesuffix('_crown')
                self.assertEqual(frames[k][2:], frames[base][2:])
                self.assertIsNone(ImageChops.multiply(mask,alpha(base)).getbbox())
        for species,_,_ in TREES:
            for i in range(9):
                key = f'{species}_{i}'
                self.assertEqual(alpha(key).getbbox()[3],frames[key][5])

    def test_approved_earth(self):
        for stem in ['earth_ground','earth_details']:
            self.assertEqual((ROOT/f'assets/approved/{stem}_v003.png').read_bytes(),
                             (ROOT/f'assets/processed/{stem}.png').read_bytes())
