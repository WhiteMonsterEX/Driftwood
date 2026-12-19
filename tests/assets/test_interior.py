import json
from pathlib import Path
from unittest import TestCase
from PIL import Image


class InteriorAtlas(TestCase):
    def test_sheet_coordinates_and_alpha(self):
        root = Path('assets/interior')
        metadata = (root / 'joinery.ts').read_text().split('number]>=')[1]
        frames = json.loads(metadata)
        with Image.open(root / 'joinery.png') as im:
            self.assertEqual(im.mode, 'RGBA')
            self.assertEqual(len(frames), 150)
            for key, (x, y, w, h) in frames.items():
                self.assertGreater(min(w, h), 0)
                self.assertTrue(0 <= x <= im.width-w and 0 <= y <= im.height-h)
                tile = im.crop((x, y, x+w, y+h))
                self.assertIsNotNone(tile.getbbox())
                if key.startswith(('tear', 'breach', 'crack', 'web', 'scraps')):
                    self.assertEqual(tile.getchannel('A').getextrema(), (0, 150 if key == 'web' else 255))
                if key.startswith(('slate', 'honey', 'limestone', 'chestnut')):
                    self.assertEqual((w, h), (32, 32))
                    self.assertEqual(tile.getchannel('A').getextrema(), (255, 255))
