"""Review-only corrections for the supplied Driftwood grass candidates."""
from PIL import Image, ImageFilter, ImageStat, ImageChops


def balance_grass(tile):
    """Reduce the common bright central band without smoothing blade detail."""
    if tile.size != (32, 32) or tile.getchannel("A").getextrema() != (255, 255):
        raise ValueError("grass balance needs opaque native 32px terrain")
    tone = tile.filter(ImageFilter.GaussianBlur(2))
    means = ImageStat.Stat(tile).mean
    target = (104, 125, 43)
    result = Image.new("RGBA", tile.size)
    for y in range(32):
        for x in range(32):
            rgb = tile.getpixel((x, y))
            base = tone.getpixel((x, y))
            # Keep a little local shade, especially in the interior. Reduce
            # contrast at the outermost pixels to soften unrelated neighbors.
            edge = min(x, y, 31-x, 31-y)
            gain = (0.72, 0.91)[edge] if edge < 2 else 1
            adjusted = [round(target[c] + gain * (rgb[c] - base[c]) * .83
                              + .21 * (base[c] - means[c])) for c in range(3)]
            result.putpixel((x, y), (*adjusted, 255))
    # Mirrored diagonals still line up even after mean correction. Break their
    # symmetry using a second, integer-offset sample of this same crop.
    details = Image.blend(result, ImageChops.offset(result, 9, 13), .32)
    # Stagger adjacent blade groups by one native pixel vertically. This
    # breaks the long chevrons of the reflected crop without resampling.
    columns = (0, 0, 1, 1, 0, -1, -1, 0, 0, 1, 1, 1, 0, 0, -1, -1,
               0, 1, 1, 0, 0, -1, -1, -1, 0, 1, 1, 0, 0, -1, 0, 0)
    for x, shift in enumerate(columns):
        if shift:
            strip = details.crop((x, 0, x + 1, 32))
            details.paste(ImageChops.offset(strip, 0, shift), (x, 0))
    stats = ImageStat.Stat(details)
    contrast = 9.2 / max(1, ImageStat.Stat(details.convert("L")).stddev[0])
    channels = [channel.point(lambda v: round(target[i] + (v - stats.mean[i]) * contrast))
                for i, channel in enumerate(details.split()[:3])]
    return Image.merge("RGB", channels).convert("RGBA")


def repair_mask(tile, edits):
    """Restore gaps by cloning a named source pixel, or clear a stray speck."""
    result = tile.copy()
    for edit in edits:
        if len(edit) not in (2, 4) or any(type(n) is not int or n < 0 for n in edit):
            raise ValueError("invalid mask edit")
        point = tuple(edit[:2])
        if any(x >= tile.width or y >= tile.height for x, y in zip(edit[::2], edit[1::2])):
            raise ValueError("mask edit outside native frame")
        replacement = (0, 0, 0, 0) if len(edit) == 2 else tile.getpixel(tuple(edit[2:]))
        if tile.getpixel(point)[3] == replacement[3]:
            raise ValueError("mask edit must change coverage")
        result.putpixel(point, replacement)
    return result
