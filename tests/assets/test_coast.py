import hashlib
import json
import unittest
from PIL import Image, ImageChops
from tools.coast import ROOT, DEST


class Coast(unittest.TestCase):
    def test_inland_immutable(self):
        digest = hashlib.sha256()
        for group in ['approved','woodland']:
            for p in sorted((ROOT/group).glob('*')):
                digest.update(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  assets/{group}/{p.name}\n'.encode())
        self.assertEqual(digest.hexdigest(),'8135d625419b9f104bfbffacdc3459f30f8632bac81cd0425d8ad7eb7b607a2e')

    def test_registration(self):
        frames = json.loads((DEST/'frames.json').read_text())
        self.assertEqual(len(frames),88)
        atlas = Image.open(DEST/'shore.png')
        with Image.open(DEST/'sediment.png') as strip:
            self.assertEqual(strip.size,(320,32))
        def mask(key):
            x,y,w,h,ax,ay=frames[key]
            self.assertTrue(0<ax<w and 0<ay<=h and x+w<=atlas.width and y+h<=atlas.height)
            return atlas.crop((x,y,x+w,y+h)).getchannel('A')
        for key in frames:
            self.assertEqual(set(mask(key).get_flattened_data()),{0,255})
            if key.endswith('_crown'):
                stem=key[:-6]
                self.assertEqual(frames[stem][2:],frames[key][2:])
                self.assertIsNone(ImageChops.multiply(mask(stem),mask(key)).getbbox())
