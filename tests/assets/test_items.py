"""The public symbol strip is self-contained, with nine equal cells."""
from pathlib import Path
import unittest
from xml.etree import ElementTree


class PublicItems(unittest.TestCase):
    def test_strip(self):
        folder = Path("assets/items")
        self.assertEqual(sorted(p.name for p in folder.iterdir()), ["field.svg","inventory.png","inventory.ts"])
        root = ElementTree.parse(folder / "field.svg").getroot()
        self.assertEqual(root.get("viewBox"), "0 0 180 20")
        for tag in root.iter():
            self.assertIn(tag.tag.split("}")[-1], {"svg", "defs", "path", "g", "use"})
            for name, value in tag.attrib.items():
                if name.endswith("href"):
                    self.assertTrue(value.startswith("#"))
        self.assertEqual([g.get("transform") for g in root.findall("{*}g")],
                         [f"translate({x})" for x in range(20, 180, 20)])

    def test_native_inventory(self):
        from PIL import Image
        from tools.inventory_icons import build
        expected, frames = build()
        with Image.open("assets/items/inventory.png") as atlas:
            self.assertEqual(atlas.mode, "RGBA")
            self.assertEqual(atlas.tobytes(), expected.tobytes())
            for x,y in frames.values():
                self.assertTrue(atlas.crop((x,y,x+32,y+32)).getchannel("A").getbbox())
