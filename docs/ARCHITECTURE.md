# Architecture

Start with the current [feature and test map](FEATURE_MAP.md) for targeted
work. This document contains detailed design contracts and historical
decisions; the map and current development checkpoint describe the
v0.0.13 entry points.

## Runtime

Vite serves web/ at /Driftwood/. Its entry imports src/main.ts. GrassPreview
owns one environment shared between play and inspection. core/mode.ts
selects full-screen play by default. The Field guide and existing location
links open the free camera. Only play preloads the traveler. core/explore.ts
binds input, advances entities/player.ts against world/traversal.ts and
passes the same feet to the camera, depth pass and canopy test. The static
property index shares world/boundary.ts with the renderer. Existing natural
obstacles use the world's index. See [First Steps](FIRST_STEPS.md) for
configuration, artwork and the private testing boundary. Development-only query parameters
?lab and ?foundation load the synthetic marker lab and original horizon.
Dynamic imports exclude both fixtures from the Pages build in dist/.

| Directory | Current responsibility |
| --- | --- |
| src/core | Phaser boot, Canvas renderer, sizing and observer lifetime |
| src/scenes | GrassPreview, Foundation and AssetLab lifecycles |
| src/world | Seeded meadow layout, camera limits, snapping and depth |
| src/rendering | Terrain texture, grid and lab zoom |
| src/effects | Temporary procedural horizon and ripples |
| src/input | Pointer gestures, keyboard shortcuts and lab actions |
| src/ui | DOM layout, styles, inspection controls and FPS output |
| src/data | Tile size and supported lab magnifications |
| src/entities | Player movement, facing and distance-based animation |
| src/audio | Reserved |
| assets, tools | Asset catalog, originals, review stages and Pillow utilities |
| tests | Vitest unit tests, Python pipeline tests and Playwright browser tests |

## Reclaiming Home

Only play creates the progress journal and Work controller. The existing
walker and procedural world run unchanged. Reapply the seed-specific delta
to the new world and footprint index before validating the foot position.
The app stores deltas on mutation and movement checkpoints, keeping the
previous local record. Never write these changes to a guide world.

The registry in src/data/reclaim.ts maps stable IDs to visuals and tuning.
src/entities/inventory.ts handles stacks. world/harvest.ts and restore.ts
resolve object queries and work positions. core/work.ts owns impact timing,
depletion, rewards and bounded effects. Tool art renders inside the actor's
depth pass. The cottage compositor reads existing component states and skips
removed props. The renderer registers deterministic yard plant pivots for
the sickle. The index can now unlink entries while world.items retains its
stable offsets. See [gameplay and save contracts](RECLAIMING_HOME.md).

## Decisions

Phaser Canvas runs without requiring a GPU. Keep pixelArt and pixelated CSS.
GrassPreview rounds positions itself and disables camera.roundPixels because
Phaser 3.90 Canvas adds half a pixel to sprite extents with that option enabled.
A browser test checks uniform pixel blocks at each integer zoom. ResizeObserver
tracks the parent after a rotation. The view clamps each axis independently
and centers any dimension smaller than its viewport.

Independent seeded generators keep terrain reproducible across plant edits.
The terrain picks bases 01–04 with probabilities 40%, 30%, 18% and 12%.
Each tile wraps at an integer offset to interrupt repeating silhouettes.
The 6,400 × 2,560 field uses 256-pixel terrain chunks in a 64-entry
least-recently-used cache (16 MiB of base color at capacity, plus coastal masks, tint, wash and edge samples). A
three-cell halo around each tile guards the earth sampling fast path.
The viewport composites visible sprites from a spatial index and atlas
onto one native Phaser texture. Redraws occur for changes, active
fades and visible unpaused water. A shared shadow mask bounds overlap. See the
[generation guide](WORLD_GENERATION.md) for layer order and optional passes.
The scene loads the same atlas URL as the swatches via HTMLImageElement.
The grid is independent of the terrain and avoids doubled intersections.
Ground decorations sit below plants sorted by ground contact.

## Eastern extension

The inland generator remains independent. coast.ts supplies continuous
site data and littoral.ts adds to the same spatial index. The original and
coastal atlases share one drawing surface and ground-based sort. surf.ts
holds chunk-local masks and cached animation while the scene owns the
shared clock. Seed changes invalidate the terrain cache. See [water
layer order](COAST.md#water-rendering) for the submerged drawing pass.

## Terrain transitions

src/world/terrain.ts accepts a material sampler independent of the preview
layout. At 8-pixel spacing, four by four samples per tile preserve thin
trails and mixed tiles. A normalized five-sample tent filter on both axes
produces shared weights. Grass fills the remainder. Bilinear sampling of
weights rounds islands, corners and junctions. Texture reads stay on whole
native pixels. The compositor uses world-coordinate noise to break up banks
and vary sample positions, plus edge pixels from the reference sheet.
Site-specific waypoints, width changes and patches live in pathways.ts.

One brush edit replaces the selected tile's 16 samples, recomputes affected
weights and evicts chunks touching the tile and its eight neighbors.
Visible chunks rebuild on demand. The renderer reads the original grass under each changed region.
Plants and decorations are independent of these pixels. Changes have a
shared last-in-first-out undo stack. A terrain action retains the previous
16 samples. Plant actions retain the sprite and its previous texture.
No edit survives reload.

The lab draws a grid below the samples, sorts sprites by ground contact, and
draws diagnostic guides and an optional color overlay above them. Bounds are
illustrations of foot collisions. No physics engine runs. FPS is sampled twice
per second in the lab. Use separate scene-owned effects layers for future
lighting, weather or particles and measure their cost before adding render
passes. No weather, particle system or gameplay simulation ships here.

Native HTML buttons provide pointer, touch and keyboard activation without
capturing the entire document. Shortcut subscriptions are removed on scene
shutdown. Scene ownership avoids a global event bus or persistent game state.

TypeScript checks all application, test and config TypeScript in strict mode.
Third-party declaration internals are skipped. Playwright exercises both the
development server and the built preview under the same repository base path.
The release workflow checks the committed static output byte for byte.

## Homestead

Use src/world/homestead.ts for the plan, the session-only model and
local additions after population. src/data/property.ts catalogs possible
facilities. src/rendering/grounds.ts caches native-size paths and plot
materials by condition and seed. src/rendering/homestead.ts composites
registered cropped parts into one 224 × 192 canvas when they change.
Reuse the small surface and cull outside the yard. Draw contact and
projected shade at the foundation, then merge a local queue with the
existing sorted woodland by ground y. Paint the optional plan last.
No new animation tick or permanent full-map canvas. Roof and vegetation
can be hidden independently. See [property design](HOMESTEAD.md).

The v0.0.6.1 renderer keeps a single yard raster keyed by seed, wear,
surface, cultivation and effective vegetation visibility. Stone courses
use distance to connected tile centers in yard pixels. Soil samples
exclude their black margins. Cache boundary spans and shared posts
separately on small canvases by example, material, gate and wear.
Submit them to the same sorted queue as the plant sprites. This keeps
paving and fence generation out of steady camera movement.

## Settling In

The play scene keeps one active logical space. src/core/explore.ts switches
the traversal adapter and draw call together. drawRoom uses the existing
Phaser surface and image. Indoors, the field stays in memory and the game
skips outdoor harvesting, terrain, water and object rendering. The canvas
is cleared near black before each cutaway pass. The shared abort signal
controls keyboard, transition timer and resize lifetimes. Room activation
never binds another movement loop.

| Module | Role |
| --- | --- |
| data/interior.ts | Serializable plans, links, surfaces, furniture, crafting and light settings |
| world/interior.ts | Trigger selection, surface support, feet bounds and tile connectivity |
| core/house.ts | Layout edits, repair bills, crafting, transfers and validation |
| core/progress.ts | Version migration, autosaves, conflict protection and recovery |
| rendering/room.ts | Integer camera, floor variation, occlusion, rest poses and illumination |
| ui/rooms.ts | Context actions, edit preview, touch controls and room transitions |

Keep the same data contract for future Developer Studio controls. Elevation,
footprint, seat offsets, anchors and orientation keys are separate. Add
stable plan IDs and default entries before linking a future connection.
Test graph connectivity and migration against existing saved layouts.
See [plans, costs and save format](SETTLING_IN.md).

## Seeds of Tomorrow

Read the [agricultural model and journal v4](AGRICULTURE.md). The active
walk owns one farm. Work delegates soil actions to Garden. Direct taps
and facing actions share the same plan and commit path. The existing
pack, shed recipes, well action, house storage and journal carry farm
items. A seed stock discovery and successful reserve claims use the
same pack capacity rules. Storage keeps tools on the player.

The farm advances independently of rendering. The exterior scans only
visible tile coordinates with overhang margins. A bounded cache of 384
native patches uses eight neighbours to join soil edges. The renderer
queues plant and support layers at the base, separates feet collision
from visual overhang and attenuates nearby foreground crops. A tile
may hold a frame, support and plant together. A narrow collision check
reads the local support through traversal. The editable guide uses the
older preview props and has no access to a walk's farm.

## Living World

The walk owns the persistent clock in world/clock.ts. core/explore.ts
gates active deltas, batches farm time and passes the same climate to both
renderers through Gear. Sleeping commits one explicit time advance.
Saving, reading and changing scenes never infer elapsed wall time.
Clock migration preserves the first pre-clock raw journal separately.

Effects use native canvas coordinates. The world index supplies a buffered
list for nearby life, plus a tighter sorted list with crown and shadow
margins. The coast pass admits fish between the bed and tint. Prints and
rings share the ground plane. Tree shade and dapple precede the sorted
player and foliage. Ambient light precedes exterior lamps and dusk flashes.
Rooms share daylight and use projected occlusion masks on warm pools.
The Field Guide and old labs still render independently.

See [Living World](LIVING_WORLD.md) for data ownership, bounds, controls,
research and limitations. Keep diagnostic controls behind Vite's DEV gate.

### Refinement pass

The play renderer calls effects/meadow.ts before homestead depth sorting.
It defers foreground clumps near the feet until the traveler draws. A
bounded cache holds up to 300 seeded 128-pixel patches. A resting sheet
groups five-pixel tufts in calm conditions and refreshes when the short
count changes. Gusts, local foot contact, cleared cells and plots bypass
the sheet. The clock drives height without adding records to saves or
changing the object index. The original cuttable plants remain separate.

The house and shed fully hide a traveler behind them. Tall utilities retain their
small reveal. Fish follow the tangent of their existing swim corridor.
The player waterline uses a shallow arc above the existing depth mask.

## Tree animation · v0.0.11.2

The grass wind switch and weather clock still control both kinds of
vegetation. Only trees use rendering/boughs.ts. Each view prepares a
bounded set of plans keyed by the finite artwork manifest. Each design
owns a padded RGBA canvas, rest image, fade mask and sparse lists of
responsive points. Each point records its native location and the four
possible neighbouring colour or silhouette samples. The current atlases
have binary alpha and disjoint wood and foliage. Packed channel operations
assume little-endian RGBA ImageData. Retest these assumptions if the atlas
pipeline or target platform changes.

At preparation time the plan groups points by offset branch tiers, spreading
limbs or angular fans. Position and distance from the stem estimate attachment
and exposure. At draw time the clock, tree ID, location, wind vector, species
flexibility, coastal multiplier and motion preferences set the response.
Sprays share a slower parent motion. Distal points respond later and
receive extra flutter. Each point shifts coverage by up to two native
pixels. The rest of the source stays untouched. Render the complete pose
before applying the branchLine opacity ramp. The same draw works inside
the existing hit and falling transforms.

Only the local spatial query feeds the renderer. Animated trees have an
extra tight visibility check after the falling transform. When the draw
is under 9 ms the renderer prepares up to one additional design in the
nearby buffer. A direct jump can still pay preparation costs on first use.
No per-tree phase history, full-world update, revised geometry or save
migration is needed. The hit mask and compressed daylight cast keep the
rest silhouette and ground pivot. They omit individual tip movements.
Inspection uses the original still images when the weather layer is off.
See the [motion study](reviews/v0.0.11.2/) for the prototypes and limits.

In v0.0.11.5 the live tree panel closes the pause menu and adjusts only the current climate’s canopy settings. The browser stores them in driftwood.canopy independently of progress.

## Beneath the Surface · v0.0.12

The western spur peters out under the oak belt. At (976,835), a dry clearing
above that trail offers room for an exposed limestone lens, well inland of
the low sandy east and away from the homestead. This is inferred relief.
The world has no elevation simulation. world/cavern.ts defines the ledge,
landings, floor lobes, pool rims and light settings in native pixels. expose
reserves just the formation and passage after population, retaining IDs.
An older outdoor position caught inside bedrock moves to the apron.

ui/rooms.ts handles signed travel near door centers after collision.
The shared fade locks movement, changes destination under cover, commits,
then releases input. South exits require southward input. Existing building
shortcuts remain. The v4 journal stores the optional cave feet independently
from the outside fallback. The world clock advances while underground.
Surface actions and targeting are suspended there.

rendering/limestone.ts is the original procedural artwork source. It paints
a fixed 960 × 736 panel from the collision field in small batches near the
ridge. Direct loads finish remaining work synchronously. The scene holds a
single panel and ledge. The viewport composites the public traveler, timed
sky light, recess shading and bounded motes, drips and a passing bat.
Reduced motion suppresses moving effects. Audio is deferred as the game
has no shared sound or mute lifecycle. No ore, excavation or mythology
is exposed. Future prospecting should reward finding natural exposures.

The explicit ?geology link adds Tune cavern to the Driftwood menu. Adjust
ambient, entrance, reach, shadow, dust, drift or fade (milliseconds).
Reset restores the defaults. Copy settings exports JSON. Changes last
until reload. The menu is absent on ordinary visits.

Natural references used for placing near-surface roots and localized seepage
- https://home.nps.gov/grba/learn/nature/airflow-and-cave-climate.htm
- https://home.nps.gov/articles/000/what-s-dripping-in-the-cave.htm

## Cavern Refinement · v0.0.12.1

The cavern now spans 2016 × 1600 native pixels, extending north to y = −864
and east without translating v4 feet or the southern threshold. Unusable
saved positions still resolve to the dry landing. On the surface the original
entrance is the datum for the shelves. Exposure skips local objects within
the new footprint after population without renumbering harvest records.

world/cavern.ts indexes limestone lobes and basins in 128-pixel cells. The
same signed shore field drives the pool mask and wading. Depth above 1.35
blocks movement. The existing walking controller handles short collision
steps, speed bands and foot anchoring. The traveler uses a still waterline
underground. Tapered pendant clusters and solid towers are rendered by
ground depth with local fading. Disturbances move a few rigid sprites by a
pixel and shed grit. There is no hazard simulation.

The karst worker transfers one rock and one pool bitmap per visit to the
world, released at scene shutdown. Preparation starts on approach. Direct
reloads may hold the fade while the panels finish. Browsers without worker
canvas support fall back to the same generator on the main thread. The
surface bluff remains a single cached native panel. Only visible formations
and local effects are composited. Footfall rings are capped at twelve.

Use ?geology and Tune cavern. Controls include ambient, entrance, reach,
shadow, dust, drift, clarity, depth tint, ripples, drops, bats, tremor,
events and fade. Reset and Copy settings cover the whole session configuration.
The settings are experimental and do not write to saves.

Field references for the wooded bluff, erosion, stream sediment and calcite
- https://www.floridastateparks.org/learn/natural-and-cultural-history-florida-caverns
- https://www.nps.gov/articles/000/solution-caves.htm
- https://www.nps.gov/maca/learn/nature/stalactites-stalagmites-and-cave-formations.htm

## Geological Immersion · v0.0.12.2

The karst worker samples the existing relief once at native resolution. It
transfers the two panels, the opaque bedrock grid and the positions of
substantial wall boulders. The extra crown does not consume random numbers
from the rubble stream. A horizontal taper on projected strata removes the
vertical cuts left by abrupt changes in projected height. The original
overworld sprites and underground coordinates remain unchanged.

world/sight.ts casts 2,560 rays in eight octants from the rounded foot
position, checking both sides of diagonal crossings. Each ray stops at
solid rock. A 241 × 305 light mask samples those depths every three native
pixels, with extra rows above the floor for vertical faces. A new floor
stops a face projection. Inward feathering fades the visible edge, with
no stored exploration history. The mask updates only after movement to
another native pixel. The renderer smooths the mask alone. Ground art and
sprites retain nearest-neighbor sampling. Future light sources can reuse
the obstruction grid independently of the view mask.

Render ground and pool effects through the mask. Sample formation and
bat visibility at their ground anchors. Composite the traveler between
the sorted formations before applying ambient shade, local shadows and
light. In the previous release the foreground missed this pass. The
entrance beam depends on daylight and a sightline to the opening.
Formation brightness grades the original sprite colors before scene
lighting and only remaps pixels when the gain changes.

The bat follows a continuous quadratic route over the spring, southern
bend and north passage. It climbs into darkness before the idle interval.
The wing cycle and geological tremor are unchanged. There is one bat.
Cave traversal alone enables a short checked glancing step on a blocked
axis. The original depth test of 1.35 still applies to every step. The
wall margin drops from 6 to 3 pixels except at substantial boulder bases.
The new tower ellipses are narrower than their decorative aprons.

Open ?geology and choose Tune cavern. Formation brightness defaults to
1.00 with a 0–2 range. All 15 values live in world/cavern.ts and are
included in Reset and Copy settings. No save migration is needed.

Regional references for flowstone, limestone bluffs and weathering

- https://www.floridastateparks.org/learn/geology-florida-caverns
- https://www.floridastateparks.org/learn/geology-torreya-state-park

## Final Cavern Polish · v0.0.12.3

The visibility grid stays aligned to world coordinates. Nine angular lookup
tables account for the traveler's position within a three-pixel cell. The
ray origin still follows each native pixel. Reproject the last opacity by
whole cells and blend toward the current field, closing blocked samples
immediately. Large jumps reset history. Only blending continues after a
stop, until the last changing value settles. The smoothing setting in
milliseconds approximates the time to reach 95% of a change. Zero disables
temporal blending. The default is 180 ms.

The karst bake records the existing terrace pixels on a small tint mask.
It is applied under the pool and before shared lighting. Mineral band
brightness defaults to 0.55. Setting it to 1 restores the prior bands.
The separate 450 ms scene fade and all earlier settings remain in place.

Cavern movement now uses a wet flag in the shallow speed band. The optical
depth field only shades water. Entry and exit ramp the traveler's waterline
over 135 ms to or from 17 native pixels. The optional impassableWater
predicate has no configured regions. Coastal depth, speed, collision and
immersion still follow their existing rules.

## Veins of the Earth · v0.0.13

Version five of the walk record adds mine and book to the same localStorage
write as pack, interiors and clock. Versions one through four migrate in
sequence. The first successful migration preserves the old serialized walk
under the original key plus .pre-mining. Earlier pre-clock, previous-save
and conflict behavior remains. For rollback, archive the current walk and
restore the pre-mining bytes to the original key before opening v0.0.12.3.
A fresh v5 game cannot be represented fully by v4.

The pick uses Work's strike clock, single impact flag and input latch. The
Mining adapter tests a short segment against the cavern's free predicate,
persists fractional damage and exchanges a spent exposure for a physical
drop at impact. Collection removes only the portion accepted by give.
Cave finds occupy a separate coordinate space from surface drops.
An exposure combines a permanent slot ID and a rotating site index. The
40 positions are part of the save contract. Tests walk the site network.

The cavern pass renders cached native stamps before the existing sight
mask. Static reference images are never imported. The impact cue is a
trimmed mono Sound effect, SHA-256
6953a3e4d4c4878dd48515d370c5f38addee5a6f02a39cd844d9352fa5152698.
Playback rate and level vary by material. Browser audio policy can mute it.

See [Veins](VEINS.md) for tuning and recipe costs. Typed practice events
come from completed work. First visits, milestone keys and distinct sample
positions prevent duplicate notes. Notes are escaped before rendering.
Knowledge is indexed independently of item quantities. Both display and
payment use the same bench recipe filter. The journal uses the existing
modal, pause checks, clock and input reset.
