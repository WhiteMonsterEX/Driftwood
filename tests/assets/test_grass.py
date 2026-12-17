"""Quantitative guardrails complement the manual browser and pair review."""
import hashlib
import itertools
import json
import unittest
from PIL import Image, ImageChops, ImageStat
from tools.assets import ASSETS, read_png


class GrassTests(unittest.TestCase):
    def test_source_integrity_and_native_frames(self):
        catalog = json.loads((ASSETS / "manifest.json").read_text())
        grass = [s for s in catalog["processed"] if s["name"].startswith("grass_")]
        self.assertEqual(len(grass), 14)
        for spec in grass:
            original = ASSETS / "source" / spec["name"]
            target = ASSETS / "processed" / spec["name"]
            self.assertEqual(hashlib.sha256(original.read_bytes()).hexdigest(), spec["sourceSHA256"])
            self.assertEqual(read_png(original).size, read_png(target).size)
            self.assertEqual(json.loads(target.with_suffix(".json").read_text())["status"], "candidate")

    def test_vegetation_masks(self):
        paths = [p for p in (ASSETS / "processed").glob("grass_*.png") if "base" not in p.name]
        self.assertEqual(len(paths), 10)
        for path in paths:
            alpha = read_png(path).getchannel("A")
            self.assertEqual(set(alpha.get_flattened_data()), {0, 255})
            self.assertEqual(alpha.getbbox()[3], 31)
            self.assertGreaterEqual(alpha.getbbox()[1], 15)

    def test_all_directed_edges_against_interior_steps(self):
        tiles = [read_png(p).convert("L") for p in
                 sorted((ASSETS / "processed").glob("grass_base*.png"))]
        self.assertEqual(len(tiles), 4)

        def difference(a, b):
            return ImageStat.Stat(ImageChops.difference(a, b)).mean[0]

        for axis in ("x", "y"):
            if axis == "y":
                tiles = [t.transpose(Image.Transpose.TRANSPOSE) for t in tiles]
            interior = sum(difference(t.crop((0, 0, 31, 32)), t.crop((1, 0, 32, 32)))
                           for t in tiles) / len(tiles)
            for a, b in itertools.product(tiles, repeat=2):
                boundary = difference(a.crop((31, 0, 32, 32)), b.crop((0, 0, 1, 32)))
                self.assertLess(boundary, 1.35 * interior)

    def test_consistent_tone(self):
        tiles = [read_png(p).convert("L") for p in (ASSETS / "processed").glob("grass_base*.png")]
        for values in [[ImageStat.Stat(t).mean[0] for t in tiles],
                       [ImageStat.Stat(t).stddev[0] for t in tiles]]:
            self.assertLess(max(values) - min(values), 1)
