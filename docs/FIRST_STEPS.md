# First Steps

## Arrival

The player washes ashore on an unfamiliar coastline. What brought them here
remains undecided. There is no inheritance, promised home or established
place in the community. Exploration leads to an abandoned cottage, eventually
a small rural town, and the chance to build a life. Driftwood is the journey
from being carried here by the sea to finding somewhere to belong. Keep the
tone cozy, curious and atmospheric. Avoid survival pressure. The town and
story events are future direction. Play starts immediately on the sand.

## Controls and camera

Walk with WASD or arrows. Hold either Shift to run. On touch screens steer
with the left stick and hold Run on the right. Beyond the 14% dead zone,
direction is continuous and speed is constant for the selected gait. Losing
focus or canceling touch clears input. Use +, − or the 1×–4× buttons to zoom.
The default is 2×. Zoom persists under driftwood.zoom in local storage.
Since v0.0.8 a reload also resumes [the current walk](RECLAIMING_HOME.md). Escape or the Driftwood button opens the menu.
Grid opacity starts at zero in play and adjusts up to 40%.

The foot pivot follows a continuous world position. The camera and sprite
use the same rounded pixel, keeping the pivot centered until an edge clamps
the view. Changing zoom leaves the position intact. The Field guide link
opens ?guide with its own free camera, 7% grid and inspection marker.
?home&study opens the Cottage Lab. These previews have independent state.

## Replace the traveler

The mustard coat is an original development placeholder. Only use artwork
cleared for public distribution. Keep the supplied private reference, every
extracted frame, composite and every recording of those tests outside Git,
web, build directories and review uploads.

1. Open a copy of assets/player/traveler.png in a sprite editor. Keep a
   transparent 72 × 160 RGBA canvas, divided into 24 × 40 cells. Disable
   smoothing, trimming, rotation, margins and spacing.
2. Use rows south, east, north and west from the top. Each row holds rest,
   step A and step B from the left. Place the pivot at (12,39) measured
   from the cell's top left. The last opaque foot pixel is row 38. Leave
   clear space at the sides, top and bottom. Keep head height and clothing
   aligned. Preview A, rest, B, rest as a loop.
3. Export the same filename. No gameplay edit is needed. Run npm run
   test:assets and npm run dev. Check each direction at 1× and 4×, then
   assess 2× beside the porch door, fence, well, beds and canopy. Review
   ankle immersion at the beach. Run npm run check before release.

The native frame spans 0.75 by 1.25 terrain tiles. The visible figure fits
the gate and reads below the cottage door lintel. Keep the environment at
native scale. A different sheet format requires updating appearance in
src/data/player.ts and its contract in tests/assets/test_player.py. The
renderer validates the frame grid. For separate layers, preload aligned
sheets in GrassPreview, register them by slot in traveler.ts and add their
offsets to appearance.layers. All enabled slots share facing, stride and
pivot. Order runs from body through footwear, lower and upper clothing,
face, hair, outerwear, accessories and equipment. Only body is loaded now.

## Movement and ground contact

src/data/player.ts holds plain editable data. Speeds are 85 and 146 native
pixels per second with 1,150 px/s² acceleration. Release stops immediately.
Input vectors are normalized. Equal diagonals keep a compatible last facing.
The sequence [1,0,2,0] advances every eight pixels traveled, about 94 ms
walking and 55 ms running on land. Blocked feet return to frame 0. Animation
therefore also slows in water. Simulation caps a single update at 150 ms
and tests at most one pixel of travel per step. On a blocked diagonal it
tries the clear component along the obstacle.

An 8 × 6 foot box interacts with propertyBounds (center offsets and half
extents from the cottage pivot), shared fencePlan geometry including swung
gate leaves, and the existing nearby world ellipses expanded by foot radii.
The spatial index skips removed and zero-radius items. The center steps and
porch reach the exterior door. The wall blocks interior entry. Sorting uses
world foot Y. Crown and upper wood fade together to 40% over the traveler.
A local silhouette cutout keeps the traveler readable behind structures.

| Relative depth at feet | Walking and running multiplier |
| --- | --- |
| ≤ 0, including wet sand and exposed bars | 1 |
| Above 0 through 0.18 | 0.93 |
| Above 0.18 through 1.35 | 0.63 |
| Greater than 1.35 | Blocked |

Use the existing coast sampler. The center and four foot extremities must
all clear the limit. The center sets the movement multiplier. Wave phase
modulates the visible waterline. Up to about 13 lower pixels fade to 32%
opacity. Waves cannot move the collision boundary. On seed 42 the northern
bar has a walkable connection near row 10.5. No special bar crossings exist.

## Reproduction and future editing

The default seed 42 starts at (5156,1848) native pixels, west of the surf
near the southern pools. Use ?seed=17 to test another world (1–999999).
The search samples around row 60 for a sheltered shore with six clear dry
tiles to the west. The house lies well inland. The configuration objects,
species radii, property boxes and shared fence geometry are the source for
future editor controls. Preserve stable IDs and native coordinates. For the
active tool hitboxes and reach see src/data/reclaim.ts. Entrance triggers
remain inactive.

Under npm run dev only, ?playtest accepts a playtest CustomEvent containing
detail {x,y} in world pixels. Positions must pass collision. The same hook
can test a compatible decoded image and look in memory. The browser tests
and tools/measure_play.mjs use this path. Inspect canvas data-player for
x,y,depth,nominal speed, data-frame for animation and data-blocked for
crown IDs. The production bundle omits this hook.
