# Architecture · v0.0.2

## Runtime

Vite serves web/ at /Driftwood/. Its entry imports src/main.ts. GrassPreview
is the public candidate review scene. Development-only query parameters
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
| src/entities, src/audio | Reserved directories, no systems running |
| assets, tools | Asset catalog, originals, review stages and Pillow utilities |
| tests | Vitest unit tests, Python pipeline tests and Playwright browser tests |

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
A single 640 × 640 native texture is painted on load. A separate grid avoids
double opacity at intersections. The scene sorts plants by ground contact,
then scales and positions the entire stack together. Plant groups use minimum
spacing and avoid nearby repeats when alternatives are available. Selection
uses the closest plant near a pointer release. Only the selected sprite's key
or visibility changes. Undo history lives for the scene lifetime.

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
