"""The public traveler has a fixed foot line across headings and strides."""
import unittest
from pathlib import Path

from PIL import Image


class PlayerSheet(unittest.TestCase):
    def test_public_frames(self):
        folder = Path("assets/player")
        self.assertEqual(sorted(p.name for p in folder.iterdir()), ["traveler.png"])
        with Image.open(folder / "traveler.png") as sheet:
            self.assertEqual((sheet.mode, sheet.size), ("RGBA", (72, 160)))
            for y in range(0, 160, 40):
                for x in range(0, 72, 24):
                    with self.subTest(x=x, y=y):
                        alpha = sheet.crop((x, y, x + 24, y + 40)).getchannel("A")
                        self.assertEqual(alpha.getextrema(), (0, 255))
                        left, top, right, bottom = alpha.getbbox()
                        self.assertEqual(bottom, 39)
                        self.assertTrue(left > 0 and top > 0 and right < 24)
