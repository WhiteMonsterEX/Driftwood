# Driftwood art bible · initial production standards

Keep the world small and richly observed. Reclaiming and personalizing an
overgrown homestead should be legible through changes in vegetation, paths
and structures. Woodland gives way to wild grass, coastal meadow, a narrow
shoreline and a worn lane toward town. Favor quiet rural warmth, weathered
materials and subtle hints of mystery. The owner approved the four v0.0.2
grass bases, five tufts and five flower sprites as the visual foundation.
Keep their bytes, anchors, colors and pixel density unchanged. The owner also
approved the v0.0.3 earth surfaces, transitions, paths and details.
The Foundation horizon and marker are technical fixtures only.

## Native grid

| Asset | Native pixels |
| --- | --- |
| Terrain tile | 32 × 32 |
| Character | 24 × 40 |
| Grass and flowers | 16 × 32 |
| Crops | 32 × 32 |
| Small environmental props | 32 × 32 |
| Large rocks and bushes | Up to 64 × 64 |
| Mature trees | About 96 × 128 |
| Starter cottage | About 160 × 160 |
| Inventory icons | 32 × 32 |

One native pixel occupies one world pixel at 1×. A generated or scanned
source can be much larger. Judge its clusters and silhouettes at native scale
beside the character and a 32-pixel tile before approval. Multi-tile trees and
buildings use the same pixel density. A mature tree is about three character
heights and a cottage about five tiles wide. Reserve finer detail for still
surfaces without mixing pixel sizes or adding subpixel outlines.

## Intentional tile visibility

A faint, regular grid is part of Driftwood's visual direction. Default to
7% opacity with a 0–40% inspection range. Draw one native pixel at each
internal 32-pixel boundary above ground and below plants. Composite each
intersection once. Keep the grid out of the source artwork.

Inspect all ordered terrain pairs in both directions, including self-pairs.
Turn off both vegetation and grid to check for color steps, cut edges and
repeating motifs. Restore the grid and vegetation to judge the composition at
1× through 4×. Treat a subtle regular line at 7% as intentional. Fix texture
breaks that persist at 0%. Anchor this grass pack at (8, 31) within each
16 × 32 frame, immediately below the last occupied row. Keep all four bases
at 32 × 32. These review settings do not confer asset approval.

## Earth and pathways

**Paths should suggest destinations, not reveal every secret.**

Follow the [route hierarchy](WORLD_DESIGN.md). Work in 32 × 32 cells.
Reconstruct missing straight banks and inner and outer corners with shared
pixel masks. Avoid hard squares, uniform outlines and identical edge stamps.
Wear lightens the center. Lessen it near the grass, let earth show in small
gaps and preserve irregular green margins. Retain the sheet's upper-left
highlights. Keep stones, leaves and roots on a separate layer at native
scale. Do not rotate the lighting or bake vegetation into the ground.

Inspect repeated materials, every ordered pair on both axes, four-way
junctions and islands at 1×–4×. Check with plants and grid independently
hidden, then restore both. Pin approved versions before using them as input
to future studies. Preserve the approved earth bytes and anchors.

## Composition and color

- Use a fixed three-quarter top-down view. Show roofs, front walls and ground.
  Keep verticals upright and tile edges on an orthogonal grid. Maintain one
  camera angle and comparable visible ground depth across assets.
- Favor moderately muted moss, sage, straw, weathered timber, sea glass and
  slate blue. Use local value contrast to separate silhouettes. Reserve warm
  highlights for points of attention. No final numeric palette is approved.
- Default light comes from the upper left. Place compact cool contact shadows
  at the base and cast shadows toward the lower right. Keep long or changing
  shadows separable from sprites. Avoid baking a second light direction into art.
- Terrain is opaque. Export cutouts as transparent PNG with clean zero-alpha
  margins. Use crisp edges and reserve partial alpha for deliberate effects
  such as translucent shadow. Inspect against light and dark backdrops.
- Break up terrain borders with hand-placed clusters and compatible edge and
  corner variants. Test repeated tiles and all seams at 1× and 3×. Keep
  collision footprints legible under grass, shadows and decorative overlaps.

## Placement and export

Use top-left tile origins and a bottom-center ground point for standing
sprites. Record a per-frame anchor in pixels from the top left. Align feet,
trunks or foundations to it. Keep identical cell sizes and a stable pivot
throughout an animation. Transparent padding preserves overhang. Verify frame
order, baseline, silhouette and the loop seam.

Draw terrain, ground details and shadows first. Sort objects by contact Y
with a stable insertion order for ties. Separate foreground canopy or roof
pieces when needed. Keep light and weather layers separate from interface
elements. Use nearest filtering, integer zoom and whole-pixel positioning
where practical. Inspect at 1× and enlarged integer steps without smoothing.

Use lowercase ASCII snake_case PNG names such as terrain_meadow_edge_n.png.
Reserve test_ for temporary assets. Record dimensions, origin and review status
using the [asset workflow](ASSET_PIPELINE.md).

## Approved woodland artwork

Use [regional ecology](ENVIRONMENTAL_ECOLOGY.md) and the
[species catalog](SPECIES_CATALOG.md) as permanent companions. Preserve the
fixed angle and native density. The approximate tree target above permits
species-specific proportions. Mature live oaks span 97–132 × 91–99 pixels,
loblollies 59–74 × 133–140, longleaf pines 51–67 × 140–145 and magnolias
78–101 × 94–98. Veteran forms can extend to 154 pixels wide or 162 high.
Sizes compress vertical scale. Never upscale a seedling to represent age.

Preserve oak spread, elevated pine crowns, longleaf grass and bottlebrush
forms and the magnolia's glossy evergreen mass. Limit blossoms. Keep outer
foliage, lower trunk, root flare and ground shadow separable when practical.
Project shade down and right into a single mask, with compact contact shade
under the obstacle. Use the frame's ground anchor, including asymmetric
crowns. Keep edges crisp at all four zoom levels. See the
[review captures](reviews/v0.0.4/) before any replacement or approval.

## Tides & Shorelines · v0.0.5

**Water must possess its own geography, ecology and visual depth, just like the woodland. Every coastal feature should feel like a natural consequence of its environment rather than a randomly placed decoration.**

Woodland Refinement is approved. The six coastal sheets guide the look.
Rendered coastal derivatives await review. Use 32 × 32 terrain even where
sheet 01 says 16. Keep sand warm, with darker damp and wet margins and
unbroken open patches between runners. Use muted green shallows, silt in
marsh water and a blue-green drop-off. Preserve native pixel edges at
1×–4×. Check the surf with the 7% grid and at zero. Keep foam, wrack,
plants and rocks off repeating terrain. Maintain fan palms, broad low
wind-shaped oaks and the same root shadows and coordinated fade inland
and on the coast. See [coastal review](reviews/v0.0.5/).

## The Forgotten Cottage · v0.0.6

The owner approved the coast. Sheet 01 of the private cottage pack governs
identity. Keep the cream coastal frame, mossy shingle breaks, sagging
gallery, recessed door, sage shutters, raised brick and offset chimney.
Use the same elevated orthogonal projection as the trees. A 224 × 192
canvas accommodates the gallery and small gable wing while keeping the door
near a character's height. Register every variant to (112,184) before
cropping. Keep wear and climbing vegetation independent. Prefer legible
breaks over fine surface noise. Compare [the in-world examples](reviews/v0.0.6/).

## Homestead Refinement · v0.0.6.1

Preserve the approved cottage identity, palette and modular exterior.
The south wall stays parallel to the grid. Show the shaded east return,
porch soffit, highlights on the tread edges and the dark space behind
the supports. Protect the chimney cap and window interiors when keying.
Keep creeper leaves in irregular groups connected to stems. Avoid hiding
the openings or disguising a break in the frame. A missing fence span
should read differently from a rail that failed at one end. Preserve
open ground between recognizable remnants. Allow individual stones to
cross tile boundaries. The [comparisons](reviews/v0.0.6.1/) await review.

## First Steps

The v0.0.6.1 environment is approved. Keep all of its native pixels and
placement. Use a 24 × 40 cell and a (12,39) foot pivot for the temporary
public traveler. Compare against the gate, well, stairs and door in motion.
Keep the same pivot at all four zooms. The faint grid remains intentional
in inspection. Gameplay starts with the grid off. See [the format](FIRST_STEPS.md).

## Interior cutaways

Reference plans 01 and 02 govern perspective. Read later boards for motifs
and craft. Use 32 px square floors, rear wall bands 64 px high, low side
edges and a south cutaway opening against #08090e. Compose rooms at native
resolution. Favor upper-left rim highlights on jointed timber, brass pins,
muted reds and sea greens in cushions and rugs, warm plaster and restrained
stone joints. Use shadows below occupied surfaces, window shafts and small
warm pools on separate passes. Keep every light within the building.
Deterioration has its own silhouette and value changes. Keep dust, vines
and removable clutter separate from damage. Preserve alpha on cuts and
cracks even when their dimensions equal a floor tile. Match condition
variants at one anchor. Use a dedicated drawn direction for each rotation.
Inspect each plate, then both restored and abandoned rooms at 1× through
4× and check active sitting and rest positions behind tabletop objects.

## Agricultural art · Seeds of Tomorrow

Use the private concept boards to study form, lighting and habitat.
Draw original pixels at game scale. Preserve the existing fences, gate,
sight lines and approach. Two broken beds flank a clear aisle. Plants,
loose stones and failed lattice interrupt a few cells. Each improvement
must read on its own. Keep soil subtly furrowed, with irregular grass
edges, dark damp earth, sparse warm highlights, dry ochres and a small
compost accent. Timber joins outline the perimeter of connected edging.

Use a 32 px grid with a root reference of (16,26). Short growth uses
32 × 38 frames, tall growth 32 × 72 and runners 64 × 38. Reserve space
above the same foot point through every stage. Leave roots partially
buried. Use plant habit, flower colour, immature fruit and ripening to
distinguish stages. Vary mature plants deterministically. Keep wilted
foliage ochre and spent plants visibly skeletal. Use 32 × 32 icons with
legible silhouettes. Keep restrained highlights above and to the left.
Inspect wet and dry neighbours, tall foreground rows, hotbar and pack
at 1× through 4×. See the [in-game review](reviews/v0.0.10/).

## Living World refinement

Keep the approved darkness and hour transitions. Give fireflies short
warm yellow-green pulses with gaps between them. Preserve quiet shorelines.
Trees keep a fixed foot and sharp pixel edges as moving bands progress
through the crown. Keep occupied roofs solid. A wading traveler needs only
a soft, uneven surface highlight and the existing foot ripples.

Place fine grass in mixed inland stands with most tips around ankle height.
Knee-high patches and rare waist-high centers should interrupt open ground
without hiding the routes or swallowing crops. Allow gradual height change
over months of world time. Preserve open spaces and the original clumps.
