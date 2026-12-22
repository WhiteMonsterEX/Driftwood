# Living World Refinement · review

## Motion

- [Wind and fish](breeze.mp4) shows moving crowns above the traveler,
  the taller grass along the western approach and a fish to the right
  of the traveler. Three sequences of 40 frames sampled at 65 ms.
- [Parting grass](footsteps.mp4) follows a walk, run and stop beside
  the homestead fence. This is a sequence of browser captures at 7 fps.
- [Fireflies](dusk.mp4) shows a 2× woodland at 9 pm. Look just right
  of the trunk and among the plants at left. Frames sampled at 120 ms.

These compressed review clips show motion and positioning. They do
not measure the browser frame rate. The samples use the public traveler
and a local test walk with a repaired homestead. Time and wind are held
or stepped for comparisons. The release excludes the test controls.

## In the field

![Grass west of the cottage at 3×](patch.jpg)

[Phone view on day 181](phone-tall.jpg) uses an advanced test clock at
the same location. Growth depends only on world time and patch position.
Checks cover the first day, midpoint, 180 days and the height cap.
A scan every six pixels across eligible ground on seed 42 put about
85% of initial locations at 5–6 pixels, with about 1% at 15–20 pixels.
This samples potential height across ground, before scattering clumps.

![A fully opaque roof above the hidden traveler](roof.jpg)

![Waterline and attenuated feet](water.jpg)

![Firefly signals among the trees at 9 pm](wide.jpg)

## Signals

With seed 42 at 9 pm and light wind, 56 samples per scene spaced 210 ms
apart gave these peak counts. Flash events include partially lit pulses
and anchors within the narrow edge margin of the camera.

| View | Peak concurrent flashes |
| --- | ---: |
| Meadow beside homestead, 2× | 2 |
| Woodland, 2× | 3 |
| Homestead and surroundings, 1× | 4 |
| Woodland, 1× | 11 |
| Beach, 2× | 0 |

The first 2× homestead pass had no signals. Eligibility now includes
sheltered flowers and ferns. Dormant sites leave the draw budget available
for active signals. An individual patch may still be quiet between pulses.

## Rendering checks

Local headless Chromium, seed 42, stationary, 1 pm, wind speed 0.25.
Each cell gives median / p95 milliseconds of measured game work on
redraws during a 1.4 second sample after 600 ms of settling. These are
short diagnostic samples. They exclude display and browser composition.
The narrow viewport timings use desktop Chromium. Separate touch
emulation covered 1–4× and the day 181 clock. No physical phone was used.

| View | Homestead | Woodland | Meadow |
| --- | ---: | ---: | ---: |
| 1366 × 624 at 1× | 14.1 / 23.5 | 14.8 / 23.1 | 14.7 / 22.0 |
| 1366 × 624 at 2× | 4.6 / 7.5 | 5.1 / 12.5 | 5.4 / 12.7 |
| 390 × 844 at 2× | 3.0 / 8.5 | 3.1 / 8.4 | 2.5 / 7.7 |

An early 1× prototype drew every blade group independently. Its median
meadow redraw took 33 ms. Grouping resting blades preserves individual
movement on contact and during gusts. Strong gusts and newly visible
patches can still cost more. The first post-change timing pass inherited
the paused capture clock and produced no redraw samples. The figures
above come from a fresh run with the clock moving.
