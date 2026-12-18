# Tides & Shorelines · visual review

[Visit the pools](https://whitemonsterex.github.io/Driftwood/?coast) · [Six seconds of surf](https://raw.githubusercontent.com/WhiteMonsterEX/Driftwood/v0.0.5/docs/reviews/v0.0.5/tides.mp4) · [Research and rendering](../../COAST.md)

These are seed 42 browser captures. The video records the native Phaser
canvas at the pools, encoded to H.264. The recording excludes the HTML
controls. The earlier [crossroads](../v0.0.4/crossroads.png) and
[woodland comparison](../v0.0.4.1/) remain inland references.

| Maritime woodland · 1× | Beach · 2× |
| --- | --- |
| ![Trail through the oak and palm transition](maritime.png) | ![Moving wash over damp sand](beach.png) |
| Marsh and branching creek · 1× | Outer bar and channel · 1× |
| ![Marsh banks and colonies](marsh.png) | ![Emergent ridge and shelf break](sandbar.png) |
| Pools · 2× | Seagrass · 3× |
| ![Retained water among rock ledges](pools.png) | ![Rooted grass under the tint](seagrass.png) |
| Rocky cove · 4× | Marker off and on · 1× |
| ![Exposed tops and submerged rock](rocks.png) | ![Coordinated palm fade](palm.png) |

[Portrait phone emulation at the pools](phone.png)

## Review record

Compared seeds 42, 17 and 91 across woodland, dune, marsh, bar and offshore
views. Inspected desktop and touch layouts at 1×–4×. Broke up repeating
mud and sand stamps, warped regular wave spacing, opened gaps in dune
colonies, separated large driftwood, corrected cutout spill and added
fan-shaped palm centers. Compared the marker against an unobstructed palm.
Adjusted the rock waterline by frame height to recover full submergence
where appropriate. The arc of froth approximates a rock silhouette.
Coastal artwork remains pending owner review.

Seed 42 has 10,824 indexed objects. The first 7,292 match the inland
release. Of the 3,532 added, 188 are trees, 2,027 are ground plants,
1,203 are bed plants, 66 are rocks or associated details and 48 are
deposits or dead wood. There are 116 living cabbage palms across the
five stages (25, 16, 16, 35, 24), 30 coastal and 15 other live oaks
and 27 pines. The beds contain 671 shoal grass, 514 turtle grass and
18 algae placements. Seeds 17 and 91 total 10,596 and 10,914 objects.
Rare forms can be absent from a seed.

## Timings

Local production build, headless Chromium 158.0.8127.0. Run Vite preview
on port 4180 then run `node tools/measure.mjs`. Use CHROMIUM_PATH to select
a local browser. Each run visits oak, beach, marsh and shelf at 1× in
sequence. Alternate four steps right and four left. Discard the first
five samples, then collect 80. Draw measures the renderer. The browser
frame interval includes scheduling. Jump is the first draw after a move
and depends on cache state. All numbers are milliseconds.

| Layout and plot | Draw median / p95 | Frame interval median / p95 | Jump |
| --- | ---: | ---: | ---: |
| Desktop 1200 × 810 · oak v0.0.4.1 | 8.8 / 17.2 | 33.2 / 33.4 | 41.1 |
| Desktop · oak | 7.5 / 12.2 | 16.7 / 33.4 | 93.8 |
| Desktop · beach | 11.3 / 24.2 | 16.7 / 66.6 | 721.6 |
| Desktop · marsh | 19.6 / 34.0 | 33.3 / 66.7 | 493.5 |
| Desktop · shelf | 6.6 / 25.2 | 16.7 / 50.0 | 134.7 |
| Touch 390 × 844 · oak v0.0.4.1 | 2.9 / 4.8 | 16.7 / 16.7 | 21.9 |
| Touch · oak | 4.0 / 12.0 | 16.7 / 50.0 | 20.9 |
| Touch · beach | 2.9 / 20.7 | 16.7 / 33.3 | 511.0 |
| Touch · marsh | 4.6 / 15.4 | 16.7 / 16.8 | 359.2 |
| Touch · shelf | 0.4 / 3.9 | 16.7 / 16.8 | 185.0 |

Initial scene readiness rose from 1,394 to 2,131 desktop and 1,705 to
2,006 touch. The larger population and extra textures add startup work.
The touch oak median rose by 1.1 ms. Both layouts use the same virtual
host. CPU contention varies, so individual differences cannot be
attributed to code alone. Earlier desktop stress runs reached 1.65 s
on a cold marsh jump. The native sediment and tint are built on first
view. Cache misses and the large moving marsh perimeter can cause visible
hitches even after optimizing those passes. Pausing removes wave updates.
Touch used Chromium emulation with a smaller canvas. Physical devices,
Safari and sustained battery use remain unmeasured.
