"""Reproduce the geometric alpha / alignment fixture. Never writes real artwork."""
from pathlib import Path
from PIL import Image, ImageDraw

if __name__ == "__main__":
    strip = Image.new("RGBA", (64, 32))
    for i, fill in enumerate(("#ffcc77", "#70928c")):
        frame = Image.new("RGBA", (32, 32))
        draw = ImageDraw.Draw(frame)
        draw.ellipse((3, 24, 29, 30), fill=(3, 21, 30, 95))
        draw.rectangle((13, 10, 18, 27), "#19383a")
        draw.rectangle((14, 10, 15, 26), "#cfdfc6")
        for radius, color in [(11, "#152e33"), (9, "#f6e7b6"), (7, "#254649"), (5, fill)]:
            draw.polygon([(16, 12-radius), (16+radius, 12), (16, 12+radius),
                          (16-radius, 12)], color)
        strip.paste(frame, (32*i, 0))
    strip.save(Path(__file__).resolve().parents[1] / "assets/temporary/test_marker_strip.png")
