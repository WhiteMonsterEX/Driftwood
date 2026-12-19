import json
import unittest
from PIL import Image
from tools.homestead import OUT, ROOT, source_check, digest


class Cottage(unittest.TestCase):
    def test_alpha_and_registration(self):
        frames=json.loads((OUT/'frames.json').read_text())
        self.assertEqual(len(frames),284)
        with Image.open(OUT/'yard.png') as atlas:
            for key,(x,y,w,h,ax,ay) in frames.items():
                mask=atlas.crop((x,y,x+w,y+h)).getchannel('A')
                self.assertIsNotNone(mask.getbbox(),key)
                self.assertEqual(atlas.getpixel((x-1,y))[3],0)
                if key.startswith(('soil','pave')):
                    self.assertEqual((w,h),(32,32))
                elif not key.startswith('stains_'):
                    self.assertEqual(mask.getextrema()[1],255)
                if key.endswith(('_0','_1','_2','_3')):
                    self.assertTrue(0<=112-ax<=224-w and 0<=184-ay<=192-h,key)

    def test_source_catalog_and_coast(self):
        lines=(ROOT/'cottage.sha256').read_text().splitlines()
        self.assertEqual(len([v for v in lines if v.endswith('.png')]),10)
        if (ROOT/'cottage').exists():
            source_check()
        self.assertEqual(digest(ROOT.parent/'coast'/'shore.png'),'b5b4b8efa851f3eff90d9186c3ac0f12caa8fa16611b9264535dbecdbf025282')
        self.assertEqual(digest(ROOT.parent/'coast'/'sediment.png'),'07458b638198e057229b641b3fbb74ce96516ddfe87bfcce3a8e2d6dfcd14b4c')
