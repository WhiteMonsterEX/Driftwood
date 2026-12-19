"""The public symbol strip is self-contained, with nine equal cells."""
from pathlib import Path
import unittest
from xml.etree import ElementTree


class PublicItems(unittest.TestCase):
    def test_strip(self):
        folder = Path("assets/items")
        self.assertEqual([p.name for p in folder.iterdir()], ["field.svg"])
        root = ElementTree.parse(folder / "field.svg").getroot()
        self.assertEqual(root.get("viewBox"), "0 0 180 20")
        for tag in root.iter():
            self.assertIn(tag.tag.split("}")[-1], {"svg", "defs", "path", "g", "use"})
            for name, value in tag.attrib.items():
                if name.endswith("href"):
                    self.assertTrue(value.startswith("#"))
        self.assertEqual([g.get("transform") for g in root.findall("{*}g")],
                         [f"translate({x})" for x in range(20, 180, 20)])
