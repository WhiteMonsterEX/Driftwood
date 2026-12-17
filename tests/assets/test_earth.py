import json
import unittest
from PIL import ImageStat
from tools.assets import ASSETS, read_png


class EarthTests(unittest.TestCase):
    def test_approved_grass_copies(self):
        catalog = json.loads((ASSETS / 'manifest.json').read_text())
        approved = [r for r in catalog['approved'] if r['name'].endswith('_v002.png')]
        self.assertEqual(len(approved), 14)
        for item in approved:
            original = item['name'].replace('_v002.png', '.png')
            self.assertEqual((ASSETS / 'processed' / original).read_bytes(),
                             (ASSETS / 'approved' / item['name']).read_bytes())

    def test_native_earth_candidates(self):
        for key, count in [('ground', 16), ('details', 4)]:
            path = ASSETS / 'processed' / f'earth_{key}.png'
            metadata = json.loads(path.with_suffix('.json').read_text())
            self.assertEqual(metadata['status'], 'candidate')
            atlas = read_png(path)
            self.assertEqual(atlas.size, (128, count * 8))
            frames = []
            for i in range(count):
                x, y = i % 4 * 32, i // 4 * 32
                tile = atlas.crop((x, y, x+32, y+32))
                self.assertNotIn(tile.tobytes(), frames)
                frames.append(tile.tobytes())
                if key == 'details':
                    self.assertEqual(set(tile.getchannel('A').get_flattened_data()), {0, 255})
                    self.assertGreater(tile.getbbox()[0], 0)
                    self.assertLess(tile.getbbox()[2], 32)
                else:
                    self.assertEqual(tile.getchannel('A').getextrema(), (255, 255))
                    if i < 10:
                        target = 119 if i < 4 else 145 if i < 8 else 81
                        self.assertAlmostEqual(ImageStat.Stat(tile.convert('L')).mean[0], target, delta=5)
