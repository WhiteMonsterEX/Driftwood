import hashlib
import json
import shutil
import tempfile
import unittest
from pathlib import Path
from PIL import Image
from tools.assets import ASSETS, render, run


class PipelineTests(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name) / "assets"
        shutil.copytree(ASSETS, self.root)
        self.dest = self.root / "processed/test_marker.png"
        self.src = self.root / "temporary/test_marker_strip.png"
        self.manifest = self.root / "manifest.json"

    def invalid(self, token):
        self.assertIn(token, str(run(self.root)["errors"]))

    def test_preservation(self):
        before = self.src.read_bytes()
        self.dest.unlink()
        self.assertFalse(run(self.root, True)["errors"])
        self.assertEqual(before, self.src.read_bytes())
        self.assertFalse(run(self.root)["errors"])

    def test_dimensions(self):
        Image.new("RGBA", (1, 1), "red").save(self.dest)
        self.invalid("dimensions")

    def test_transparency(self):
        Image.new("RGB", (64, 32)).save(self.dest)
        self.invalid("transparent")
        Image.new("RGBA", (64, 32)).save(self.dest)
        self.invalid("empty")

    def test_missing_and_misnamed(self):
        self.dest.rename(self.dest.with_name("Wrong Name.PNG"))
        self.invalid("No such file")
        self.invalid("incorrectly named")

    def test_stale_metadata(self):
        self.dest.with_suffix(".json").write_text("{}")
        self.invalid("stale metadata")

    def test_stale_pixels(self):
        with Image.open(self.dest) as png:
            altered = png.copy()
        altered.putpixel((0, 0), (255, 0, 0, 255))
        altered.save(self.dest)
        self.invalid("stale sprite")

    def test_approval_guard(self):
        approved = self.root / "approved/example.png"
        shutil.copy(self.dest, approved)
        before = approved.read_bytes()
        data = json.loads(self.manifest.read_text())
        data["approved"].append(dict(name=approved.name, size=[64, 32], alpha="transparent",
                                     sha256=hashlib.sha256(before).hexdigest()))
        self.manifest.write_text(json.dumps(data))
        self.assertFalse(run(self.root, True)["errors"])
        data["processed"][0]["name"] = "../approved/example.png"
        self.manifest.write_text(json.dumps(data))
        self.assertTrue(run(self.root, True)["errors"])
        self.assertEqual(before, approved.read_bytes())

    def test_transform_and_align(self):
        source = Image.new("RGBA", (8, 4), "red")
        source.paste((0, 0, 255, 255), (4, 0, 8, 4))
        spec = dict(cell=[4, 4], frames=[1, 0], columns=1, crop=[1, 1, 2, 2],
                    size=[8, 8], pad=[2, 1, 2, 1], offsets=[[1, 0], [-1, 0]],
                    resample="bilinear", palette=["#ff0000", "#0000ff"], alpha="transparent")
        sheet, meta = render(source, spec)
        self.assertEqual(sheet.size, (8, 16))
        self.assertEqual(sheet.getpixel((3, 1)), (0, 0, 255, 255))
        self.assertEqual(sheet.getpixel((1, 9)), (255, 0, 0, 255))
        self.assertIn("Aspect ratio", str(meta["review"]))
        spec["offsets"][0][0] = 4
        with self.assertRaisesRegex(ValueError, "clipped"):
            render(source, spec)
