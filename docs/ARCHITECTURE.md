# Architecture · v0.0.1

## Runtime

Vite serves web/ at /Driftwood/. Its entry imports src/main.ts. Only a
development request with the lab query parameter imports AssetLab and its
PNG and JSON. The public path loads Foundation. Dynamic imports keep the
fixture, lab styles and controls out of the production build. The Vite build
goes to dist/ and is staged separately for the existing branch-based Pages site.

| Directory | Current responsibility |
| --- | --- |
| src/core | Phaser boot, Canvas renderer, sizing and observer lifetime |
| src/scenes | Foundation and AssetLab lifecycles |
| src/world | Tile snapping and ground-contact depth |
| src/rendering | Camera positioning and integer zoom steps |
| src/effects | Temporary procedural horizon and ripples |
| src/input | Lab action bindings for keyboard and native controls |
| src/ui | DOM layout, styles, inspection controls and FPS output |
| src/data | Tile size and supported lab magnifications |
| src/entities, src/audio | Reserved directories, no systems running |
| assets, tools | Asset catalog, originals, review stages and Pillow utilities |
| tests | Vitest unit tests, Python pipeline tests and Playwright browser tests |

## Decisions

Canvas keeps this two-scene build usable without a GPU requirement. Phaser
pixelArt and roundPixels are enabled. CSS preserves nearest-neighbor display.
The preview draws at integer scale with the camera origin at the upper left
to avoid half-pixel offsets on odd viewport sizes. A ResizeObserver compares
the canvas and parent dimensions because mobile orientation events can arrive
before layout stabilizes. The public motion layer updates at 10 Hz. The
browser preference determines its initial pause state.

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
