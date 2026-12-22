# Living World · review walk

Seed 42. All pictures show the public traveler and existing game artwork.
The restored cottage and planted garden use a test walk carried forward
from v0.0.10. A new player still begins on the beach.

![Early sun in the inland woods](morning.jpg)
![Restored windows after sunset](cottage.jpg)

## Motion evidence

These silent MP4s are sequences from actual Chromium gameplay at 2×.
Download or use **View raw** if GitHub shows a file page. Frames are
sampled, cropped or reduced for inspection. Playback rates are editorial.
The clock, gust and wildlife passes use the development controls to sample
repeatable conditions. They illustrate behavior and cannot measure FPS.
All six clips together contain 276 captured frames.

| Sequence | What to look for |
| --- | --- |
| [Foot contact](steps.mp4) | Walk, then run through a meadow, stop to watch recovery, cross a dusty path, then run from sand into shallow water. Camera tracks across spatial cells. |
| [Changing light](light.mp4) | Accelerated woodland dawn, mist dispersing in the marsh, evening at the cottage and lights indoors. Sampled every 18 world minutes except mist, about 11. |
| [Gust response](woodland.mp4) | Broadleaf crowns first, then coastal pines and palms. Watch tips against the grounded trunks. |
| [Dusk signals](fireflies.mp4) | 96 samples over 32.3 seconds at 8:12 pm. Look closely for small yellow-green lights. In 51 frames there was no active pulse even in the sampled margin. |
| [Flower visit](butterfly.mp4) | Enlarged crop of the meadow. Watch for a pause by a yellow flower. |
| [Under the surface](shoal.mp4) | Enlarged shallow water detail. Watch the dark silhouette, brief leap and two rings. A selected event, not typical continuous activity. |

<img src="marsh.jpg" width="280" alt="Portrait marsh walk with touch controls">

## Inspection and changes

- Inspected 1× through 4× across ten locations in both desktop and
  portrait touch emulation. Reviewed 294 sampled frames across thirteen
  sequences using contact sheets and selected native details. The reed
  sequence was used for density tuning, outside the six clips above.
- The first 2× meadow pass spent too much bend on transparent source
  rows. Limited shear to visible blade height. The second pass showed
  stronger run displacement and recovery without terrain motion.
  Short clumps stay short and some grass ground has no independent blades.
- Moved the plume onto the right-hand chimney. Lightened the darkest
  clear-night curve after inspecting the traveler against the front door.
  Checked the fixed camera angle at sunrise, sunset, in moonlight and
  inside both rooms. Movement remains visible away from active lamps.
- Reduced wetland activity after a first pass regularly reached 20
  insect samples. The revised marsh sequence held 4–7 including margins.
  Narrowed fish activity, tapered the airborne silhouette and anchored
  its rings to takeoff and landing. Shoreline impressions fade or wash
  away. Ground litter is a bounded visual approximation.
- Matched integer wood and foliage offsets to preserve the canopy fade.
  Reused merged full-opacity designs and cached recurring small wind poses.
  Removed near-neutral midday compositing. An intermediate desktop 1×
  median tick of 9.9 ms returned to 8.2 ms in the matched rerun.
  Timing varies across runs and includes browser scheduling effects.

## Timing and limits

Playwright, headless Chromium in this workspace, development build,
960 × 700 and emulated 390 × 844 touch. No physical phone or Safari test.
Baseline bed20d5 and this build used matching locations, input and
garden fixture. The new build ran under a strong test wind, at 10 am
outdoors and 9 pm at home and inside. The prior renderer had no such
lighting or gust. For each of 80 cases per build, hold Shift and D and
sample 24 animation-frame intervals plus the latest instrumented gameplay
tick. The tick covers update and drawing before browser presentation.
Repeated values can occur. These are short comparative samples,
not a sustained FPS guarantee.

Each cell lists **median / 95th percentile** in ms. The four zoom rows
pool ten locations per viewport. Location rows pool the four zooms.

### Desktop

| Coverage | Prior tick | New tick | Prior frame interval | New frame interval |
| --- | ---: | ---: | ---: | ---: |
| 1× | 8.2 / 31.1 | 8.2 / 30.6 | 18.9 / 52.3 | 17.0 / 44.2 |
| 2× | 2.3 / 11.5 | 3.7 / 10.9 | 16.5 / 29.4 | 16.6 / 26.6 |
| 3× | 1.3 / 9.4 | 1.9 / 10.3 | 16.5 / 28.3 | 16.7 / 26.8 |
| 4× | 0.9 / 9.9 | 1.6 / 7.2 | 16.7 / 25.5 | 16.6 / 23.8 |
| Woodland | 2.2 / 11.5 | 3.7 / 11.0 | 16.7 / 24.0 | 16.8 / 20.7 |
| Meadow | 1.6 / 12.1 | 4.0 / 11.2 | 16.7 / 26.8 | 16.5 / 28.0 |
| Maritime wood | 1.4 / 21.1 | 4.6 / 15.4 | 16.9 / 47.3 | 16.8 / 30.3 |
| Marsh | 6.7 / 43.6 | 5.2 / 35.9 | 19.5 / 67.9 | 19.2 / 52.4 |
| Shallows | 3.5 / 18.2 | 3.8 / 23.9 | 16.4 / 31.0 | 16.8 / 35.3 |
| Beach | 4.0 / 21.9 | 4.7 / 17.5 | 16.5 / 51.5 | 16.8 / 33.1 |
| Growing beds | 3.7 / 12.3 | 3.0 / 9.6 | 16.3 / 30.4 | 16.4 / 25.1 |
| Cottage yard | 2.4 / 10.5 | 3.2 / 9.7 | 16.6 / 24.7 | 16.7 / 20.6 |
| Cottage room | 0.9 / 2.5 | 1.2 / 3.4 | 16.7 / 22.0 | 16.6 / 23.8 |
| Shed | 0.5 / 0.8 | 0.5 / 1.2 | 16.7 / 18.1 | 16.5 / 19.6 |

### Touch emulation

| Coverage | Prior tick | New tick | Prior frame interval | New frame interval |
| --- | ---: | ---: | ---: | ---: |
| 1× | 3.6 / 12.0 | 5.8 / 18.6 | 16.6 / 27.0 | 16.5 / 31.1 |
| 2× | 1.5 / 7.0 | 2.8 / 11.5 | 16.5 / 23.1 | 16.4 / 29.5 |
| 3× | 1.1 / 4.5 | 1.6 / 7.5 | 16.6 / 21.1 | 16.6 / 23.3 |
| 4× | 1.0 / 4.7 | 1.3 / 6.7 | 16.6 / 21.3 | 16.7 / 22.7 |
| Woodland | 1.7 / 5.4 | 3.7 / 12.9 | 16.6 / 19.6 | 16.6 / 33.9 |
| Meadow | 1.1 / 10.7 | 2.2 / 10.3 | 16.6 / 24.6 | 16.7 / 26.7 |
| Maritime wood | 1.0 / 4.6 | 3.0 / 11.1 | 16.6 / 21.4 | 16.3 / 26.3 |
| Marsh | 2.5 / 11.7 | 4.5 / 22.8 | 16.3 / 27.3 | 16.7 / 30.9 |
| Shallows | 1.6 / 13.3 | 3.3 / 16.1 | 16.6 / 27.0 | 16.4 / 29.8 |
| Beach | 1.0 / 11.1 | 2.3 / 14.5 | 16.6 / 25.5 | 16.4 / 35.7 |
| Growing beds | 1.6 / 4.5 | 2.8 / 7.8 | 16.6 / 19.6 | 16.6 / 20.5 |
| Cottage yard | 2.0 / 6.8 | 2.3 / 9.1 | 16.5 / 21.0 | 16.3 / 21.7 |
| Cottage room | 3.9 / 4.6 | 0.7 / 1.5 | 16.6 / 22.5 | 16.6 / 19.7 |
| Shed | 0.4 / 1.9 | 0.5 / 1.5 | 16.5 / 19.7 | 16.6 / 18.8 |

### Cold draws and repeated travel

The highest first sampled tick went from 315.1 to 449.7 ms on desktop
and from 120.3 to 42.9 ms in emulation. The desktop outlier was the
1× coastal water zoom change. These are first observed ticks after
travel or zoom. Synchronous terrain and water chunk construction can
stall the camera. The sample can miss a cold draw and does not isolate
its exact cause. Mobile tick costs and tail latency rose, especially
in wet habitats, even where median frame spacing held steady.

A separate 2× run cycled rapidly through eight exterior locations seven
times, including running at each stop. The terrain cache stayed at 45
chunks after the first loop. Forced-GC JavaScript heap samples were
17.1–17.5 MiB, with roughly 45.2 MiB of backing storage. This excludes
total browser and GPU memory. The sampled buffer peaked at 1,074 items
and tracks at eight. Tracks returned to zero after resting for 11.2 s.
This short stress check cannot rule out longer-term memory growth.

In the matched strong-wind run the 2× desktop marsh sampled 467 drawing
candidates out of 1,314 buffered objects. The touch view sampled 246 of
872. Buffer counts include underwater objects and off-camera anchors.
They vary with movement and viewport size.

## Owner review

Please judge the feel of short grass, signal frequency, clear-night
readability, the 20-minute day, eight-hour sleep and reserve-seed delay.
The lighting, occlusion and habitat models are approximations. There
is no season, weather simulation, fatigue penalty or fishing mechanic.
See [implementation and research](../../LIVING_WORLD.md).
