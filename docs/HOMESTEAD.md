# The Forgotten Cottage

Nature shaped the world. The player shapes their home.

## Principles

Atmosphere over complexity. Depth over quantity. Ownership through restoration.
Knowledge through relationships. Proficiency through practice. Freedom through
progression. Natural environmental integration. Meaningful functionality rather
than superficial upgrades. The place persists while individual parts change.

## Evidence and design choices

- The [Nelmar Terrace survey, p. 40](https://npgallery.nps.gov/GetAsset/b7f73ba1-4a01-4205-9664-efdbd314fd6a#page=40)
  records a one-story frame cottage on piers. Keep the low silhouette, lifted
  floor and sheltered threshold. Use brick, the offset chimney and the deep
  shingle plane from sheet 01. This is a fictional place.
- [NPS Preservation Brief 45](https://home.nps.gov/orgs/1739/upload/preservation-brief-45-wood-porches.pdf)
  describes linked failures of porch floors, posts and supports. Expose end
  grain, break the lower boards and sag a rail near a weakened pier. Show
  water tracks beneath the eaves, missing mortar at joints and a few large
  shingle losses that reveal rafters. These are visual cues, not engineering.
- [Virginia Tech on old fields](https://forestupdate.frec.vt.edu/content/dam/forestupdate_frec_vt_edu/real-estate/resources/presentations/landusehistory.pdf#page=11)
  and [Penn State on succession](https://extension.psu.edu/wildlife-habitat-relationships)
  inform the mix of herbs and encroaching shrubs. Leave discontinuous furrows
  and open sunny ground. Concentrate woody growth around the margins.
- [Illinois Extension](https://extension.illinois.edu/flowers/attachment-methods)
  distinguishes clinging roots and wrapping stems. Follow posts and eaves
  with vines. [UC Agriculture and Natural Resources](https://ucanr.edu/datastoreFiles/268-477.pdf)
  links moss on hard surfaces to shade and moisture. Favor the sheltered
  foundation and damp joints. These are stylized patterns at a fixed moment.

## Siting

The preserved generator reserves the meadow between columns 51 and 66
and rows 56 and 68. At 1× the earlier view shows open turf, woodland to
the south and the principal route bending west. Use a short buried spur to
reach the porch. Leave the eastern yard open for change. No new land is needed.

## Implemented exterior

The south-facing cottage has one raised story. Set cream horizontal siding
behind sage shutters, an inset timber door, a covered gallery and four steps.
The offset chimney cuts the long roof plane. The small west gable stays
parallel to the terrain grid. A portion of the porch has sagged but the
posts and surviving frame still carry the building visually.

Each part has an independent condition and an optional finish. Render
structural supports and foundation first, then the wall frame, two siding
sections, trim, rafters, roof deck, shingle plane, chimney, door, two window
assemblies, two shutter sets, porch floor, posts, rail, steps, wear and vines.
Left and right include their own window frames. The four choices are
decayed, damaged, patched and restored. Fully restored wear and ivy draw
nothing. A frame or support may be obscured by intact outer layers.
Isolate it or hide the covering. A missing board exposes framing. Shingle
holes can show intact decking or matching missing sections over the rafters.
The study allows improbable combinations for inspection.

| Part | Compatible surfaces |
| --- | --- |
| West and east | Weathered cream clapboard, rough timber, warm white board and batten, painted red |
| Roof | Wood shakes, cool slate, corrugated sheet |
| Trim and rail | Weathered lumber, warm white, brick red, forest |
| Door | Timber, sage, muted blue, red |
| Each shutter set | Sage, forest, muted blue, red |
| Foundation and chimney | Brick or natural stone |

Three examples use the same coordinates. Discovery has a damaged shed,
well, barrel, bench, failed trellis, eroded beds, broken rails and remnants
of household work. Recovered illustrates an uneven repair effort. Flourishing
shows a maintained garden, arch, seating and new finishes. No preset is a
required sequence. Reloading or changing seed restores discovery. Preview
controls do not write a save.

## Geometry and connections

Coordinates use zero-based tiles and half-open extents. The cottage is
`meadow.cottage`. Its 7 × 4 placement starts at (55,57), the 7 × 3 solid core
leaves the front gallery accessible, and the door is (58,60). Reserve a
3 × 2 approach starting at (57,61). The art pivot is (1872,1952) native
pixels. Its 224 × 192 composition includes overhangs outside the solid core.
Construction bounds start at (50,55) and span 18 × 13 tiles. The 2 × 2
ghost tests building reservations, access, obstacles and bounds. It never
commits a placement or changes the user's grid preference. This is a site
study, so the ghost does not check every loose prop, fence or temporary
sample. The visual outline is a conservative review envelope.

The western and eastern sockets take a 3 × 3 study. A rear strip is reserved.
Only the side room can be attached in this preview. Other additions and
station types have reference art and data for later design. The sample
picker shows one object on the lawn, even for a future buildable structure.
The station catalog records use, local tile size, discovery status and
approach orientation. Samples have no interaction.

The path mask uses N/E/S/W bits 1,2,4,8 and a distance to connected
centerlines. Erode material into grass in world coordinates. Seven surface
choices cover cobbles, flagstone, brick, gravel, stepping stones, boards and
patio. The edge graph joins timber, split rail, pickets, refined wood, stone,
brick or hedge to shared endpoints. Switch to recovered for unbroken runs,
corners, a T junction and gates. The gate control changes both openings
between single and double leaves, open and closed. Wear changes both paving
and boundaries. Missing runs in discovery are intentional.

Moisture, fertility and cultivation are distinct soil properties. Seven
example settings drive a combination of five source textures, shading,
furrows and remnants. The dry and moist examples share a tilled base.
The raised beds and soil preview do not grow anything.

## Future design only

**Interior.** Reserve CottageInterior as a persistent scene entered from
the door, with its own dimensions and return point. Allow extra rooms,
upper and lower floors and a cellar. Keep furniture, floors, wall finishes,
lights, kitchen appliances, storage and personal collections persistent.
A surface can host decorations. A seat can be used, a book taken down to
read and a meal prepared. No playable room or interior artwork ships here.

**Restoration.** Let players cut vines, clear debris, recover useful material,
replace rotten boards, shore up posts, reglaze windows, mend shingles,
repoint masonry and furnish rooms independently. Process timber into rough
boards, refined lumber and finished pieces. Track salvage when dismantling
a structure. Price each future job separately. A dormer can need supported
rafters without requiring an unrelated garden project. Attached additions
and freestanding workshops, sheds and garden structures are separate choices.

**Progression.** Meaningful quests and milestones open opportunities.
Relationships and instruction from a carpenter can unlock refined work or
equipment. Practice improves speed and reduces waste. A gardener can teach
cultivation, fertilizer or new crops. Repeating garden tasks improves
efficiency without imparting unrelated recipes. Equipment should remove
repetition and broaden choices. Costs, experience curves and unlock
thresholds remain undecided. There are no skills, NPCs, quests, inventories,
crafting, farming or construction mechanics in this release.

## Refinement notes · v0.0.6.1

[NC State Extension on Virginia creeper](https://plants.ces.ncsu.edu/plants/parthenocissus-quinquefolia/)
and [Illinois Extension on attachment](https://extension.illinois.edu/flowers/attachment-methods)
informed the climbing layer. Virginia creeper attaches to surfaces with
pads on tendrils. Suggest the five leaflets with small clusters. Run stems
from the foundation up the posts, turn at the eaves and let unsupported
tips hang. Keep that layer removable at every stage.

All registered coordinates above remain unchanged. The east return fits
inside the original canvas. Recess the door above five courses of porch
boards. Cap the chimney with an open flue and flash it into the roof.
In the field, set tall structures back, move equipment to the grass and
let short remnants sit across the foreground. Keep the 5 × 3 plot and
clear access. Leave some wild margins between the furrows.

The walk still follows the same cell centers. Cobble, flagstone, stepping
stones and patio now use irregular native courses sampled from the existing
swatches, with sediment, moss and wear near the edges. Brick, boards and
gravel retain cardinal masks. An intact rail meets a shared post. A bowed,
split or fallen rail signals deterioration. Discovery also omits entire
spans on the west and south runs. A double gate has no center post.
