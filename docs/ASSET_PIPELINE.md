# Asset processing and approval

Run from the repository root using the Python environment in the README.
The input catalog is assets/manifest.json. Inspect the existing marker recipe
and tests/assets/test_pipeline.py for working examples.

| Location under assets/ | Purpose |
| --- | --- |
| references/ | Approved direction and review references, never imported by the game |
| source/ | Original PNG and WebP inputs preserved byte for byte |
| temporary/ | Synthetic lab inputs only |
| processed/ | Rebuildable PNG sheets and matching JSON metadata |
| approved/ | Explicitly accepted PNGs, read-only to the processor |

Only commit originals and references you have permission to distribute in this
public repository. Preserve original layered work separately if the PNG is
an export. Keep the four cataloged folders flat. Use lowercase snake_case.
One source may feed multiple output recipes. Use test_ only for temporary
output. The v0.0.2 grass pack is approved.

## Build and check

```sh
python tools/assets.py build
python tools/assets.py validate
npm run test:assets
```

Build refreshes processed files only. Validate recomputes expected pixels
in memory and checks files, dimensions, alpha, metadata and approved checksums
without refreshing them. Both commands print a JSON report and return a
nonzero status on errors. To save a report, redirect the Python command to
a file outside assets/, for example `python tools/assets.py validate > review.log`.
Review flags require human inspection even when validation passes.
`python tools/fixture.py` reproduces the temporary input only. Run it only
when intentionally changing or recovering that fixture.

## Recipe fields

Each processed entry requires name, from (source or temporary), input, size
and alpha. Size is [width, height] per output frame. Alpha must be opaque
(all pixels opaque) or transparent (at least one fully clear pixel and one
visible pixel per frame). Additional fields apply in this order.

1. Set cell to [width, height] to slice an evenly spaced source sheet.
   Default is the whole image. Select zero-based row-major frames with
   frames, for example [2, 0, 1]. A one-element list extracts one frame.
2. Set crop to [x, y, width, height] within every cell. Set pad to
   [left, top, right, bottom] in the output. The cropped region is resized
   to the target size minus padding. Start at native size and use explicit
   padding to avoid unintended scaling.
3. Set resample to nearest (default), box, bilinear, hamming, bicubic or
   lanczos. Color remapping is optional. Supply palette as a list of up to
   256 hexadecimal RGB strings such as ["#204449", "#eed89a"]. Alpha is
   preserved. Filtering can introduce unwanted edge colors.
4. Supply offsets as one [dx, dy] pair per selected frame. Positive values
   move right and down. Visible clipping fails. The shared anchor defaults
   to the bottom center. Offsets align poses to that anchor.
5. Set columns for an evenly packed sheet with complete rows. The default
   places all selected frames in one row. The adjacent JSON records the
   recipe, source checksum, decoded pixel checksum, sheet and frame sizes,
   frame order, pivot, status and review warnings.

## Grass study recipes

The supplied driftwood_grass_test ZIP has SHA-256
`c077da1e0be892d0e35be2ff02689d05588c87d84452d2ae952aa30e1c58b087`.
Each of the 14 original PNGs has a pinned sourceSHA256 in the catalog.
The regular build and validate commands apply these opt-in corrections
from tools/grass.py before sheet processing.

- balanceGrass accepts opaque 32 × 32 tiles. It reduces broad light bands,
  moderates edge contrast and blends a wrapped (9, 13) sample from the same
  tile at 32%. Selected columns shift vertically by one pixel. Matching
  average tone and contrast reduces alternating dark and light squares.
- maskEdits lists native pixel coordinates. [x, y] clears an isolated pixel.
  [x, y, sx, sy] copies a pixel from the same original frame to reconnect a
  stem. The five flowers and tuft 05 have corrections. Other tufts retain
  their original pixels. All outputs retain native dimensions.

The owner approved the 14 v0.0.2 outputs on 2026-12-17. Runtime imports
use the versioned copies in approved/. Historical processed metadata still
records the original candidate stage. The approved manifest entries and
checksums identify the accepted files.

## Earth sheet

assets/source/earth_sheet.webp preserves the 1536 × 1024 supplied image
byte for byte. The manifest pins its SHA-256. Only the named Earth recipes
accept that WebP. tools/earth.py records the crop rectangles and mask rules.
The regular build and validate commands reproduce both candidate PNGs.
The preview explicitly loads them for review.

| Atlas | Row-major frames | Purpose |
| --- | --- | --- |
| earth_ground | 0–3 | Packed bases with reduced vignetting |
| earth_ground | 4–7 | Bare portions of the four worn tracks |
| earth_ground | 8–9 | Dark patch and exposed earth with native grain |
| earth_ground | 10–15 | Transition samples for grass edge color and grain |
| earth_details | 0–3 | Small stones, pebble cluster, leaves and root |

The sheet is a presentation image. The listed samples are normalized with
box filtering and local exposure correction. The small dark swatch borrows
grain from the first packed base. Details use transparent 32 × 32 frames,
a centered anchor and a binary cutout mask. Keep the original WebP intact
when revising crops. Rebuild only the affected candidates, then validate
the full catalog. See [art review](ART_BIBLE.md) before promotion.

## Review and promotion

1. Obtain explicit visual reference approval before producing any final art.
   Record the provenance and review decision. Keep the original unchanged.
2. Build a candidate. Resolve errors and review warnings, particularly aspect
   ratio changes, remapped colors and resampling. Inspect native pixels,
   transparency, contact points, frame jitter, edge seams and adjacent scale.
   The current lab is wired to the temporary marker only. A different sheet
   needs a deliberate development-only import and frame configuration.
3. After explicit acceptance, manually copy the accepted PNG into approved/
   using a fresh versioned name. Add an approved entry with name, size
   (full sheet dimensions), alpha and sha256 (lowercase file digest from
   `sha256sum` or equivalent). Record the decision in DEVELOPMENT_STATE.md.
   Never silently replace earlier revisions or copy a test fixture.
4. Revalidate, run the release checks and review the diff. Only approved
   production assets may enter future game imports. Revert references to
   a previous approved revision if a regression appears.

## Woodland sheets and approved terrain

The owner subsequently approved both v0.0.3 earth atlases. Runtime uses
versioned copies under approved/. The manifest pins them alongside the 14
v0.0.2 grass assets. Preserve the historical review metadata.

The separate woodland recipe in tools/woodland.py verifies SHA-256 for the
original PNGs in assets/references/woodland/. Sheets 01–06 are oak,
loblolly, longleaf, magnolia, deadwood and understory. The alternate oak
reference is preserved unused. Source labels and display sizes are not
native game dimensions.

- `python tools/woodland.py validate` reconstructs the cutouts in memory and
  checks packed pixels and frame metadata. Included in npm run check.
- `python tools/woodland.py export` also writes 120 individual transparent
  PNGs to reports/sprites for local inspection.
- `python tools/woodland.py build` replaces only the candidate atlas and
  frames.json in assets/woodland/. Use only for intentional recipe changes.
  Frame fields are x, y, width, height, anchor X and anchor Y in pixels.

Crop each sample separately, exclude neighboring labels and key pale and dark
backgrounds separately. Normalize using alpha-aware box sampling, reduce
saturation slightly, restore edge contrast and threshold alpha. Separate
warm limbs and lower trunks from crowns. Use the root flare for horizontal
alignment. Remap pale blossom pixels for matching green magnolia variants.
Inspect gaps, thin branches and silhouettes at native scale before promotion.

The atlas contains 36 tree designs, four extra blooming states, 32 matched
crown layers, 20 timber and obstacle frames and 28 ground or understory
frames. The two earliest stages are single cutouts. The owner approved the v0.0.4
woodland. Preserve the atlas, frame data and original candidate metadata
unchanged. Do not run the build command over these accepted files.

## Coastal candidates

The six untouched PNGs and original notes live in assets/references/coast.
Run `python tools/coast.py validate` to check the sources and outputs.
Only use `python tools/coast.py build` for deliberate candidate revisions.
It rebuilds assets/coast, separate from inland sources and approved art.

Half-size proof coordinates select original-resolution rectangles. Remove
background and stray label pixels, isolate marine plants from the water
color, normalize color and contrast, reduce with BOX sampling, then
separate crowns at matching pivots. The fan study supplies additional
folded leaves on the arching palm designs. The atlas has 12 tree forms,
nine registered crowns, three saw palmettos, 39 other plant frames and
25 detail frames. Check the silhouettes against grass, sand and water.

The ten-cell sediment strip keeps two comparison swatches. Runtime uses
six terrain samples from sheet 01 and grain and foam from 02 and 03.
Vary small patches in world space. Shading derives wetness, dune relief
and water depth. The illustrated six frames guide a continuous wash.
A repeated sequence would make adjacent waves advance in lockstep.
Use the [review captures](reviews/v0.0.5/) before promoting any candidate.

## Private cottage references

The owner retains the original ten PNGs and README in the supplied ZIP.
Keep them outside public history. For an authorized local rebuild only,
unpack into the ignored assets/references/cottage/ directory. The digest
list in assets/references/cottage.sha256 verifies every original. Never
publish the pack, even in an intermediate commit.

Run `python tools/homestead.py validate` on a normal checkout. It rebuilds
the native structural components in memory, verifies registered rectangles
and checks the production sheet digest. Python tests additionally verify
source digests when the private pack is present. Rebuilding the derived
atlas with `python tools/homestead.py build` requires the originals and
replaces the current candidate. Preserve approved files before any future
revision. The compiled atlas is sufficient for the game and CI.

Sheet 01 guides authored geometry in tools/cottage.py. Sheets 02 and 03
guide damage and palettes. Sheet 05 informs runtime edge geometry.
Sheet 10 guides composition. Half-scale selection coordinates for 04 and
06–09 identify full-resolution cutouts. Key dark paper, fill unwanted
pinholes in buildings, trim, reduce by area, restrain saturation and
sharpen edges. The old well retains a damaged roof section. Use ground
pivots for props and the shared architectural pivot for cropped parts.
Deduplicate identical pixels across registered variants.

For v0.0.6.1, tools/remnants.py supplies eight native field replacements
and repairs both keyed sheds. Fill enclosed holes on selected closed
surfaces before detailing the panes. Keep open spaces between trellis
slats. Sort candidate frames by decreasing height before packing. Atlas
positions may change, so compare by ID, unpacked RGBA, dimensions and pivot.
All 284 IDs survive. The 141 changed frames include 127 architectural
variants, eight farm remnants and six other props. Unchanged frames moved
within the sheet. No source originals are needed to validate the atlas,
registered architecture or the eight rebuilt field props in CI.

## Player sheet

Follow [the replacement guide](FIRST_STEPS.md). The current public traveler
is an original placeholder. Keep private sheets and all derivatives outside
this tree. The Python test checks RGBA dimensions, transparency and the
foot baseline. The renderer checks enabled layer grids on load. Verify
public media and the production build separately before a release.

## Tools and materials

Use [the field symbol contract](RECLAIMING_HOME.md) and tests/assets/test_items.py.
Only original, self-contained public artwork belongs in assets/items.
Keep the supplied reference pack and every crop, test strip and screenshot
showing it outside the checkout. The coordinate notes stay private. An art
change must preserve stable item IDs and pass both desktop and touch review.

## Original interior atlas

tools/rooms.py is the editable pixel source. It reads no external artwork.
The reference archive and its digest file stay private. Use the pinned
Pillow environment and run python tools/rooms.py validate to compare the
committed atlas and TypeScript index with an in-memory render. Only use
python tools/rooms.py build for a deliberate art change in a working
branch. Review the diff before accepting any replacement. Both files live
in assets/interior. joinery.ts maps each stable frame key to x, y, width,
height. The runtime paints the registered rectangle at native size. UI
icons clip that same artwork. Suffixes _0 through _2 represent wear, no
suffix is restored, and _lit is a working light. chair1 is the reverse
view. Validate missing frames with Vitest and alpha with the Python suite.

## Farming

Keep all eleven source references, archives and their checksums private.
The original pixel drawing source in tools/farm.py requires no reference
files at build time. Run python tools/farm.py validate to reproduce the
atlas and index in memory and compare the pixels and coordinates. Use
python tools/farm.py build on a working branch only for deliberate edits.
Inspect the new atlas and game before replacing any approved crop art.

assets/farm/harvest.ts locates rectangles in harvest.png. Each species
has frames 0–5 (establishment through maturity), 6 (alternate maturity)
and 7 (dead). Suffix _w marks stressed versions of 1–6. Item IDs index
the matching icons. The atlas also contains 30 soil samples, support
and edging pieces, debris, tools and directional grips. The game shares
these pixels across the pack, workbench and ground drops. Test alpha,
frame bounds, coverage and the journal when adding a new crop.
