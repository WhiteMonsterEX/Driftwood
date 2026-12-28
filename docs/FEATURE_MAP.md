# Feature and test dependency map · v0.0.14.1 candidate

Start here, then read the named implementation and its direct dependencies.
Paths in the table are relative to src/ unless stated otherwise. This is a
navigation and impact guide, not a complete import graph. Unit and browser
names are relative to tests/unit/ (`*.test.ts`) and tests/browser/
(`*.spec.ts`); asset test names are relative to tests/assets/ (`test_*.py`).

| Feature | Start here | Adjacent contracts | Focused tests (unit / browser / asset) |
| --- | --- | --- | --- |
| Startup, camera, preview | main.ts, core/start.ts, core/mode.ts, scenes/GrassPreview.ts, rendering/camera.ts, ui/meadow.ts | input/meadow.ts, data/metrics.ts, explore | render, meadow / foundation, grass / grass, pipeline |
| Terrain, paths, vegetation | world/terrain.ts, world/pathways.ts, world/meadow.ts, rendering/earth.ts, rendering/meadow.ts | habitat, spatial, approved terrain atlases | terrain, meadow / grass / earth, grass |
| Woodland, shadows, wind | world/woodland.ts, rendering/woodland.ts, rendering/boughs.ts, rendering/canopy.ts, rendering/shadows.ts | data/woodland.ts, data/living.ts, effects/weather.ts, traversal | woodland, boughs, canopy, living / grass, living, play / woodland |
| Coast, water, traversal | world/coast.ts, world/littoral.ts, world/traversal.ts, rendering/surf.ts, effects/water.ts | player, spatial, terrain, explore | coast, player / play, grass / coast |
| Character, movement, controls | core/explore.ts, entities/player.ts, input/player.ts, data/player.ts, rendering/traveler.ts, ui/play.ts | traversal, camera, canopy, rooms, progress | player, canopy, render / play, interior, cavern / player |
| Homestead, harvesting, repairs | world/homestead.ts, world/harvest.ts, world/restore.ts, core/work.ts, data/reclaim.ts, ui/work.ts | inventory, progress, traversal, property art | homestead, reclaim / reclaim, play / homestead, items |
| Cottage restoration | data/restoration.ts, core/restoration.ts, world/restore.ts, rendering/homestead.ts, world/cottageMigration.ts | core/house.ts, ui/rooms.ts, ui/work.ts, ui/fieldbook.ts, architecture/hit atlas | reclaim, interior / cottage-review, reclaim, interior / cottage_redesign |
| Interiors, storage, crafting | core/house.ts, world/interior.ts, data/interior.ts, rendering/room.ts, ui/rooms.ts | work, inventory, progress, fieldbook | interior, reclaim / interior, mining / interior, items |
| Agriculture | core/garden.ts, world/farm.ts, data/agriculture.ts, rendering/farm.ts | work, clock, inventory, progress, rooms | farm / farm / farm |
| Time, lighting, ambient effects | world/clock.ts, data/living.ts, effects/weather.ts, effects/light.ts, effects/grass.ts, effects/life.ts, ui/conditions.ts | explore, boughs, farm, cavern | living, boughs / living, play / as affected |
| Cavern environment, visibility | world/cavern.ts, world/sight.ts, world/flight.ts, rendering/cavern.ts, rendering/karst.ts, rendering/karstWorker.ts, rendering/dripstone.ts, ui/caveControls.ts | explore, traversal, water effects, mining, lighting | cavern, player / cavern, mining / as affected |
| Mining and tool refitting | core/mining.ts, data/minerals.ts, rendering/minerals.ts | work, fieldbook, progress, inventory, rooms, cavern | mining, reclaim / mining, cavern / items |
| Journal, discovery, proficiency | core/fieldbook.ts, ui/fieldbook.ts | mining, house, garden, work, progress | mining, farm, interior / mining, farm, interior / items |
| Inventory and save migration | entities/inventory.ts, core/progress.ts, data/reclaim.ts | house, garden, mining, fieldbook, clock, work | reclaim, interior, farm, mining, living / reclaim, interior, farm, mining / items |

## Shared boundaries

- GrassPreview and explore compose the scenes; explore links movement,
  rendering, environmental effects, interaction UI and persistence. Avoid
  reading or editing the entire scene to change one leaf feature.
- Work is the action coordinator; mining and garden depend on its contract.
  House owns furniture/crafting transactions. UI work and rooms are shared
  integration points; changes to these merit adjacent browser regressions.
- Progress owns the persistent record and migration, including mining and
  journal state. Preserve IDs, version compatibility and current journal
  behavior. Check transaction failures and reloads when altering these.
- Rendering is separate from physical footprints. Use existing spatial
  queries and data configuration; do not alter generation to fix a visual
  issue. Active feature guides: [First Steps](FIRST_STEPS.md),
  [Reclaiming Home](RECLAIMING_HOME.md), [Settling In](SETTLING_IN.md),
  [Agriculture](AGRICULTURE.md), [Living World](LIVING_WORLD.md),
  [Veins](VEINS.md), [Coast](COAST.md), [World](WORLD_DESIGN.md).

## Test selection

Use the row nearest the change and trace its actual imports/callers.
For shared save, rendering, input or inventory changes expand across all
affected rows, including integration and migration paths. The table gives
starting points, not permission to skip required checks. The full release
gate remains `npm run check`; see [workflow](DEVELOPMENT_WORKFLOW.md).
Asset processing and provenance follow [Asset pipeline](ASSET_PIPELINE.md).
Update this map when new public contracts or test suites appear.
