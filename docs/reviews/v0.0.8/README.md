# Reclaiming Home review

[Play Driftwood](https://whitemonsterex.github.io/Driftwood/) ·
[Watch the tree fall and stump removal](timber.mp4) ·
[Controls, tuning and recovery](../../RECLAIMING_HOME.md)

Seed 42 at 2×. The first three views are from a keyboard walk from the
beach to the cottage. The traveler used the fence opening to reach the
shed, picked up six wood from the loose boards and spent three on the
first step repair. After reload, those boards were gone, the steps were
at rank one, and three wood, the axe and hammer remained in the pack.
The pack and video reviews use local test placement to reach the sites.
All views use the independent public symbols.

![First arrival with an empty pack](arrival.jpg)
![Selecting the porch steps](steps.jpg)
![First repair completed](repair.jpg)
![The four tools](pack.jpg)
![Touch pack and stack quantities](touch.jpg)

## Validation and observations

- Moved ground pickups below the traveler after a head overlap on touch.
  Prioritized loose boards over weeds on precise taps. Accept slot changes
  after impact while retaining the current swing cooldown.
- Tested repeated hits and release, a falling tree, a second pass to remove
  its stump, breaking stone, clearing dry vegetation, dismantling a chair,
  reloading changed collision and re-inspecting the steps. The recorded
  live oak yielded 10 wood, then four from the stump.
- Touch emulation covered tool discovery, stack splitting, merging and
  swaps, direct selection, repair and reset confirmation. No physical
  phone testing. Inspected all four tools and their approach positions
  in the simulations for 42, 17, 91, 1 and 999999. Other seeds may vary.
- Finite salvage and glazing supply cover all three passes on the parts
  that require them. The test checks resource totals, not a full manual
  restoration on every seed. The scenery generator and base art are unchanged.

## Warm frame timing

Headless Chromium, seed 42, 2×. Run npm run dev and node tools/measure_reclaim.mjs.
Samples taken during development before the final pickup layer correction.
Median / p95 milliseconds from the start of the play tick through drawing.

| Scenario | Desktop 1200 × 810 | Emulated phone 390 × 844 |
| --- | ---: | ---: |
| Dense hammock | 3.1 / 6.6 | 1.5 / 2.3 |
| Homestead | 3.0 / 6.8 | 1.4 / 2.7 |
| Repeated axe strikes | 1.8 / 3.0 | 0.7 / 2.2 |

Allow 400 ms and ten warmup frames, then sample 80 animation frames per
plot. The two movement samples alternate keys every eight frames. The axe
sample faces the oak, holds E and verifies recorded damage. Both viewport
sizes use the same key sequence. Median frame interval was 16.7 ms. The
v0.0.7 measurements for the same two desktop walks were 2.6 and 2.4 ms.
This comparison includes ordinary run-to-run variation. It excludes cold
chunk generation and browser compositing. Newly seen regions can still hitch.
