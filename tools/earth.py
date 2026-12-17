"""Extract the owner-supplied presentation sheet into native review atlases."""
from PIL import Image, ImageFilter, ImageStat

# (left, top, width, height). Worn samples come from the bare inner tracks.
PACKED = [(44, 138, 152, 152), (222, 138, 152, 152),
          (400, 138, 152, 152), (579, 138, 152, 152)]
WORN = [(97, 407, 68, 56), (281, 365, 44, 60),
        (616, 431, 56, 40), (450, 402, 57, 42)]
SOIL = [(526, 792, 22, 22), (451, 179, 74, 74)]
EDGES = [(x, 588, 99, 101) for x in [44, 165, 285, 405, 525, 644]]
# center the cutouts inside equal cells. Preserve the upper-left highlights.
DETAILS = [((356, 769, 81, 64), 14), ((53, 771, 110, 65), 19),
           ((346, 864, 104, 80), 19), ((631, 756, 99, 80), 22)]


def crop(sheet, rect):
    x, y, w, h = rect
    return sheet.crop((x, y, x + w, y + h))


def material(sheet, rect, target):
    source = crop(sheet, rect)
    # Sample native grains from each crop. Remove broad vignette and exposure
    # differences without smoothing individual highlights or contact shadows.
    tile = source.resize((32, 32), Image.Resampling.BOX)
    tone = tile.filter(ImageFilter.GaussianBlur(3))
    spread = ImageStat.Stat(tile.convert("L")).stddev[0]
    gain = min(1.3, 15 / max(1, spread))
    result = Image.new("RGB", tile.size)
    result.putdata([tuple(round(t + (v - b) * gain) for v, b, t in zip(pixel, base, target))
                    for pixel, base in zip(tile.get_flattened_data(), tone.get_flattened_data())])
    return result


def cutout(sheet, rect, width):
    detail = crop(sheet, rect)
    detail = detail.resize((width, round(width * detail.height / detail.width)),
                           Image.Resampling.BOX).convert("RGBA")
    for y in range(detail.height):
        for x in range(detail.width):
            r, g, b, _ = detail.getpixel((x, y))
            if r < 54 or r < b:
                detail.putpixel((x, y), (0, 0, 0, 0))
            else:
                detail.putpixel((x, y), (int(r * 1.14), int(g * 1.12), int(b * 1.1), 255))
    # Drop isolated remnants of the background. Preserve connected outlines.
    for y in range(detail.height):
        for x in range(detail.width):
            if sum(detail.getpixel((u, v))[3] > 0
                   for u in range(max(0, x-1), min(detail.width, x+2))
                   for v in range(max(0, y-1), min(detail.height, y+2))) == 1:
                detail.putpixel((x, y), (0, 0, 0, 0))
    return detail


def extract(sheet, kind):
    if sheet.size != (1536, 1024):
        raise ValueError("unexpected Earth sheet size")
    if kind == "ground":
        frames = [material(sheet, r, (164, 107, 61)) for r in PACKED]
        frames += [material(sheet, r, (192, 134, 79)) for r in WORN]
        frames += [material(sheet, r, (112, 72, 45)) for r in SOIL]
        # The small dark swatch supplies the hue and broad value pattern.
        # Recover native grain from a packed base rather than enlarging specks.
        grain = material(sheet, PACKED[0], (112, 72, 45))
        frames[8] = Image.blend(frames[8], grain, .66)
        frames += [crop(sheet, r).resize((32, 32), Image.Resampling.BOX) for r in EDGES]
    elif kind == "details":
        frames = [cutout(sheet, r, width) for r, width in DETAILS]
    else:
        raise ValueError("unknown Earth recipe")
    atlas = Image.new("RGBA", (128, 32 * (len(frames) // 4)))
    for i, tile in enumerate(frames):
        atlas.paste(tile, (32 * (i % 4) + (32 - tile.width) // 2,
                           32 * (i // 4) + (32 - tile.height) // 2))
    return atlas
