import json
from pathlib import Path
from unittest import TestCase
from PIL import Image


class FarmAtlas(TestCase):
    @classmethod
    def setUpClass(cls):
        folder = Path('assets/farm')
        cls.frames = json.loads((folder / 'harvest.ts').read_text().split('number]>=')[1])
        with Image.open(folder / 'harvest.png') as source:
            cls.atlas = source.copy()

    def test_cell_bounds_and_transparency(self):
        self.assertEqual(self.atlas.mode, 'RGBA')
        self.assertEqual(len(self.frames), 320)
        for name, (x, y, w, h) in self.frames.items():
            self.assertTrue(0 <= x <= self.atlas.width-w and 0 <= y <= self.atlas.height-h)
            cell = self.atlas.crop((x, y, x+w, y+h))
            soil = name[:-1] in ('wet', 'dry', 'fresh', 'fallow', 'rich', 'poor')
            self.assertEqual(cell.getchannel('A').getextrema(), (255 if soil or name in ('rail', 'peg') else 0, 255), name)
            if soil or name.startswith('sow_'):
                self.assertEqual((w, h), (32, 32))

    def test_growth_frames_keep_pivot_and_distinct_silhouettes(self):
        for seed in self.frames:
            if not seed.startswith('sow_'):
                continue
            crop = seed[4:]
            images = set()
            for stage in range(8):
                x, y, w, h = self.frames[crop+str(stage)]
                self.assertEqual((w, h), tuple(self.frames[crop+'0'][2:]))
                images.add(self.atlas.crop((x, y, x+w, y+h)).tobytes())
            self.assertEqual(len(images), 8, crop)
