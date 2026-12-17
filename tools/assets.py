"""Deterministic sprite processing. Only assets/processed is writable."""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageChops

if __package__:
    from .earth import extract
    from .grass import balance_grass, repair_mask
else:
    from earth import extract
    from grass import balance_grass, repair_mask

ASSETS = Path(__file__).resolve().parents[1] / "assets"
NAME = re.compile(r"[a-z][a-z0-9]*(?:_[a-z0-9]+)*\.png")
FILTERS = {f.name.lower(): f for f in Image.Resampling}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def numbers(values, length, minimum=0):
    require(isinstance(values, list) and len(values) == length and
            all(type(v) is int and v >= minimum for v in values), f"invalid coordinates {values}")
    return tuple(values)


def file_in(root, folder, name):
    require(isinstance(name, str) and NAME.fullmatch(name), f"invalid filename {name}")
    path = root / folder / name
    require(path.resolve() == path, "symlinks are not allowed in the pipeline")
    return path


def read_png(path):
    with Image.open(path) as image:
        require(image.format == "PNG", f"{path.name} must be PNG")
        return image.convert("RGBA")


def inspect(image, size, alpha):
    require(image.size == size, f"dimensions {image.size}, expected {size}")
    low, high = image.getchannel("A").getextrema()
    require(high > 0, "empty image")
    if alpha == "opaque":
        require(low == 255, "unexpected transparency")
    elif alpha == "transparent":
        require(low == 0, "missing transparent pixels")
    else:
        raise ValueError("specify transparent or opaque")


def palette_map(frame, colors):
    require(1 <= len(colors) <= 256 and all(re.fullmatch("#[0-9a-fA-F]{6}", c)
                                             for c in colors), "invalid palette")
    swatches = Image.new("P", (1, 1))
    rgb = [bytes.fromhex(c[1:]) for c in colors]
    swatches.putpalette(b"".join(rgb + [rgb[0]] * (256 - len(rgb))))
    mapped = frame.convert("RGB").quantize(palette=swatches, dither=Image.Dither.NONE)
    result = mapped.convert("RGBA")
    result.putalpha(frame.getchannel("A"))
    return result


def render(source, spec):
    """Slice a regular sheet, transform individual frames and repack row-major."""
    sw, sh = numbers(spec.get("cell", list(source.size)), 2, 1)
    tw, th = numbers(spec["size"], 2, 1)
    require(source.width % sw == source.height % sh == 0, "incomplete source cells")
    count = source.width // sw * (source.height // sh)
    indices = spec.get("frames", list(range(count)))
    require(isinstance(indices, list) and indices and
            all(type(i) is int and 0 <= i < count for i in indices), "invalid frame selection")
    columns = spec.get("columns", len(indices))
    require(type(columns) is int and columns > 0 and len(indices) % columns == 0,
            "sheet must contain complete rows")
    sheet = Image.new("RGBA", (tw * columns, th * (len(indices) // columns)))
    x, y, w, h = numbers(spec.get("crop", [0, 0, sw, sh]), 4)
    require(w and h and x + w <= sw and y + h <= sh, "crop outside source cell")
    left, top, right, bottom = numbers(spec.get("pad", [0] * 4), 4)
    target = (tw - left - right, th - top - bottom)
    require(min(target) > 0, "padding consumes frame")
    offsets = spec.get("offsets", [[0, 0]] * len(indices))
    require(len(offsets) == len(indices), "one alignment offset per output frame")
    anchor = numbers(spec.get("anchor", [tw // 2, th]), 2)
    require(anchor[0] <= tw and anchor[1] <= th, "anchor outside frame")
    flags = ["Visual review required before approval"]
    if (w, h) != target:
        flags.append("Resampled pixels. Inspect native density and edge quality")
    if w * target[1] != h * target[0]:
        flags.append("Aspect ratio changed. Correct proportions before approval")
    if spec.get("palette") is not None:
        flags.append("Check remapped colors")
    method = FILTERS[spec.get("resample", "nearest")]
    for n, i in enumerate(indices):
        sx, sy = (i * sw) % source.width + x, (i * sw // source.width) * sh + y
        tile = source.crop((sx, sy, sx + w, sy + h)).resize(target, method)
        if "palette" in spec:
            tile = palette_map(tile, spec["palette"])
        dx, dy = numbers(offsets[n], 2, -max(tw, th))
        px, py = left + dx, top + dy
        box = tile.getbbox()
        require(box and px + box[0] >= 0 and py + box[1] >= 0 and
                px + box[2] <= tw and py + box[3] <= th, "empty or clipped frame")
        frame = Image.new("RGBA", (tw, th))
        frame.paste(tile, (px, py))
        inspect(frame, (tw, th), spec["alpha"])
        sheet.paste(frame, (n % columns * tw, n // columns * th))
    return sheet, {
        "frameSize": [tw, th], "anchor": list(anchor), "frames": indices,
        "columns": columns, "review": flags, "sheetSize": list(sheet.size),
        "rgbaSHA256": hashlib.sha256(sheet.tobytes()).hexdigest(),
    }


def process(root, spec, write):
    name, folder = spec["name"], spec["from"]
    require(folder in ("source", "temporary"), "source or temporary input required")
    temporary = folder == "temporary"
    require(name.startswith("test_") == temporary, "reserve test_ for temporary assets")
    if "earth" in spec:
        require(folder == "source" and spec["input"] == "earth_sheet.webp", "invalid Earth source")
        source = root / folder / spec["input"]
        require(source.resolve() == source, "invalid Earth path")
    else:
        source = file_in(root, folder, spec["input"])
    dest = file_in(root, "processed", name)
    metadata = dest.with_suffix(".json")
    require(not metadata.is_symlink(), "invalid metadata path")
    if "sourceSHA256" in spec:
        require(hashlib.sha256(source.read_bytes()).hexdigest() == spec["sourceSHA256"],
                "original artwork changed")
    if "earth" in spec:
        with Image.open(source) as sheet:
            require(sheet.format == "WEBP", "Earth source must be WebP")
            original = extract(sheet.convert("RGB"), spec["earth"])
    else:
        original = read_png(source)
    if spec.get("balanceGrass"):
        original = balance_grass(original)
    if "maskEdits" in spec:
        original = repair_mask(original, spec["maskEdits"])
    sheet, info = render(original, spec)
    info.update(status="temporary" if temporary else "candidate", recipe=spec,
                sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest())
    if write:
        dest.parent.mkdir(exist_ok=True)
        sheet.save(dest)
        metadata.write_text(json.dumps(info, indent=2) + "\n", encoding="utf-8")
    actual = read_png(dest)
    inspect(actual, sheet.size, spec["alpha"])
    require(not ImageChops.difference(sheet, actual).getbbox(alpha_only=False),
            "stale sprite pixels")
    require(json.loads(metadata.read_text(encoding="utf-8")) == info, "stale metadata")
    return info["review"]


def run(root=ASSETS, write=False):
    root = root.resolve()
    config = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
    errors, reviews = [], {}
    expected = {key: set() for key in ("processed", "temporary", "source", "approved")}
    for group in ("processed", "approved"):
        for spec in config[group]:
            name = spec.get("name", "")
            try:
                require(name not in expected[group], "duplicate asset")
                expected[group].add(name)
                if group == "approved":
                    require(not name.startswith("test_"), "temporary asset in approved")
                    path = file_in(root, group, name)
                    inspect(read_png(path), numbers(spec["size"], 2, 1), spec["alpha"])
                    require(hashlib.sha256(path.read_bytes()).hexdigest() == spec["sha256"],
                            "approved file changed")
                else:
                    expected[group].add(Path(name).with_suffix(".json").name)
                    expected[spec["from"]].add(spec["input"])
                    reviews[name] = process(root, spec, write)
            except (KeyError, OSError, ValueError, TypeError) as exc:
                errors.append(f"{name}: {exc}")
    for folder, entries in expected.items():
        for path in (root / folder).rglob("*"):
            if path.is_file() and path.name != ".gitkeep" and path.relative_to(root / folder).as_posix() not in entries:
                errors.append(f"unregistered or incorrectly named file {folder}/{path.name}")
    return {"errors": errors, "review": reviews}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("build", "validate"))
    args = parser.parse_args()
    try:
        report = run(write=args.command == "build")
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
        report = {"errors": [str(error)]}
    print(json.dumps(report, indent=2))
    sys.exit(int(bool(report["errors"])))
