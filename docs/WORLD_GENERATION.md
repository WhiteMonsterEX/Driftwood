# World generation · The Forgotten Cottage

Run the approved coastal population first. The [property](HOMESTEAD.md)
then suppresses objects anchored on occupied ground or the short spur to
the main road. IDs stay stable. A separate stream using seed + 889 adds
trees and understory at the margin. The local illustration uses seed + 331.
No inland material samples or offshore placements change. Seed 42 keeps
10,824 source records, hides 41 and adds 110 fringe records, including
eight trees. This yields 10,934 indexed records, 10,893 active before
layer switches. Fixed architecture and yard drawings are counted separately.

## Tides & Shorelines

The full field is 200 × 80 tiles or 6,400 × 2,560 native pixels. Use
WORLD_WIDTH from coast.ts for the camera. WIDTH in habitat.ts still
describes the inland sample. Generate its original sites first. Append
the east using a separate random stream seeded with the world seed plus
4307. The eastern trail resumes beyond an unmarked stretch of pines.
It stops behind the dunes. Preserving the original interior leaves that
gap intact. Brush edits change material without moving the elevation field.

See [coast](COAST.md) for the generation order, substrate and depth
rules and [review](reviews/v0.0.5/) for seed counts and limitations.

## Preserved inland study · Roots & Wilderness

The study has 120 columns and 80 rows, 3,840 × 2,560 native pixels. All
coordinates below use native pixels unless described as tiles. Use Field
guide to change seeds (1–999999, default 42). Applying a seed restores the
unedited terrain, clears the undo stack and reconstructs the population.
This is a static stand snapshot. Growth, decomposition and succession are
represented through form and association, with no clock or persistence.

## Construction order

1. Keep the approved terrain materials and four grass weights. Shift the
   old route origin by 40 columns and 20 rows. Extend the main route to both
   map boundaries and taper the side trails. The road geometry stays fixed
   between seeds. Its worn samples are connected by four-way adjacency.
2. Sample habitat.ts in world coordinates. Interpolate seeded noise at
   multiple scales to shape moisture, sand, drainage, disturbance, potential
   sun, openings and margins. Bias hardwoods west, loblolly north and
   northeast, and open sandy longleaf stands southeast. A spur brings woods
   to the path. A protected meadow interior spans tile coordinates 51–66
   by 56–68, exclusive. Small vegetation can still grow there.
3. Place selected oak landmarks, then propose overstory positions. Density,
   habitat, neighboring crown spread and trunk clearance govern acceptance.
   Veteran forms are occasional. Competition favors narrower forms in close
   stands. Longleaf uses wider spacing. The habitat weights in woodland.ts
   are composition choices. See the [catalog](SPECIES_CATALOG.md) for the
   evidence behind them.
4. For recruitment, multiply local canopy transmission by site sun. Reject
   unsuitable light levels. Proximity to a mature tree of the same species
   favors establishment while a smaller share can arrive from farther away.
   This approximates dispersal and competition. Shade uses radial distance,
   stage and species. It differs from the projected visual shadow.
5. Select downed wood, snags, stumps and uncommon rocks. Match logs to nearby
   trees, favor damp decay forms where appropriate, avoid obstructing routes
   and keep cut stumps near the historical working area. Log clearance
   favors gaps. Attach shelf fungi and moss to suitable damp logs. No live
   tree is simulated falling. Existing gaps can contain both recruits and
   deadwood.
6. Populate clusters around common centers. Sheltered damp sites favor ferns
   and ground fungi near roots. Sunny banks support flowers, shrubs and
   grass. Relate acorns, cones and litter to host species, then place sparse
   earth details. A separate shedding stream keeps litter tuning independent.
7. Verify deterministic replay, species constraints, all maturity stages,
   overstory clearance, protected ground and the north–south route. Inspect
   several seeds visually. The preview allows deliberate edits anywhere and
   does not automatically move trees or revalidate a route after painting.

## Baseline at seed 42

| Population | Instances |
| --- | ---: |
| Live oak | 770 |
| Loblolly | 404 |
| Longleaf | 294 |
| Magnolia, including 22 flowering | 618 |
| Wood and obstacles | 158 |
| Woodland floor plants and fungi | 2,090 |
| Approved tufts and flowers | 2,043 |
| Ground details | 915 |
| Total | 7,292 |

Counts include seedlings and saplings. They have no direct conversion to
trees per acre. A different seed may omit rare obstacle forms.

## Render and inspect

Use 128-pixel spatial buckets for local queries. Expand the viewport query
for crowns and cast shadows. Draw the ground, grid, details, optional raised
cover and shadows, then sort standing objects by ground Y and insertion ID.
Collision tests use the small base ellipse. Some seedlings and loose branches
are walk-through. This is a geometry API, with no character or physics loop.

Insert the marker at ground depth. Test its inner 7 × 16 area against the
actual alpha pixels of each intervening crown. Fade intersecting layers toward
40% and restore on exit. Upper branches follow the crown. The wood mask
returns to full opacity from the lower crown to the root flare. Limit the
time step after stalls. Roots, unsplit juveniles and shadows stay solid. Selecting a tree exposes
species, maturity and design index. Hide trees to edit a covered plant.
The density overlay visualizes habitat suitability for a stand, independent
of the number of actual survivors.

## Future extension points

- Use the species-specific seasonal metadata for foliage swaps, flowering,
  shedding, dormancy, frost, snow and ground cover. Empty entries mean no
  matching art yet. Keep all four evergreen. Follow the regional climate
  guidance in [Environmental ecology](ENVIRONMENTAL_ECOLOGY.md).
- The optional passes in rendering/environment.ts share world coordinates,
  wind and a visible rectangle. Use the local tree index and shadeAt for
  canopy-aware sunlight, shafts and fog. Coordinate subtle swaying, pollen,
  leaves and litter with the same wind. Keep motion pixel-aligned and
  invalidate moving views explicitly. No weather or motion pass runs yet.
- Reserve the raised grass pass for chunked short blades below prominent
  tufts, flowers and ferns. Future flattening, cutting, wear and regrowth
  should affect a separate cover buffer. Removing blades must reveal the
  approved grass beneath them. Avoid one game object per blade.
