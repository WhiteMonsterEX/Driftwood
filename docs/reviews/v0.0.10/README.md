# Seeds of Tomorrow · review

Chromium, seed 42, public traveler. These are actual browser renders.
Prepared saves provide controlled side-by-side comparisons without
altering the starting world. Production begins with an abandoned garden.

| View | Evidence |
| --- | --- |
| Previous garden, v0.0.9 | ![Before](garden-before.jpg) |
| Same location and zoom, v0.0.10 | ![Abandoned garden](abandoned.jpg) |
| Dry and moist soil, right bed framed | ![Soil](soil.jpg) |
| Planted beds at 3× | ![Reclaimed garden](garden.jpg) |
| Mixed crop load fixture | ![Large plot](field.jpg) |
| Six successive stages from left to right | ![Growth](growth.jpg) |
| Regrowth, dry soil, wilting and death | ![Stress](stress.jpg) |
| Till, plant, water and harvest, cropped from 4× gameplay | ![Actions](actions.jpg) |
| All seventeen produce icons | ![Pack](pack.jpg) |
| Portrait touch emulation | ![Touch](touch.jpg) |

Inspected desktop and touch layouts at 1×, 2×, 3× and 4×. Adjusted leaf
shapes, corn ears, tuber foliage and ripeness cues. Drawing the whole
pod outline before shading corrected the diagonal striping on elongated
fruit. Moved the hoe pivot to the grip, connected the sleeve and added
a seed arc and rising produce. Tall crop cover fades close to the player.
A tree can still shade the south edge of the garden from a distance.
The woodlands remain unchanged.

## 2× movement measurements

One local pass per layout in headless Chromium. The figures show median
and sampled upper (29th of 30) update and draw times in milliseconds as
reported by the canvas during a northward input, after three warm-up
frames. These short samples include camera work. They exclude loading
and browser compositing. Mobile is Chromium emulation on the same host.

| Prepared state | Desktop 960 × 700 | Touch 390 × 844 |
| --- | ---: | ---: |
| 12 empty cultivated cells | 1.6 / 3.2 | 1.3 / 2.1 |
| 12 planted cells | 1.7 / 3.3 | 1.6 / 3.1 |
| 91 cells, 84 plants | 2.1 / 3.4 | 1.3 / 3.1 |

Median animation-frame intervals were 16.6–16.7 ms. The larger case
uses a different meadow view and artificial planting density to stress
the renderer. It does not establish that every depicted cell is legal
for tilling. The browser tests separately exercise ordinary placement,
the seed box, watering, harvesting, refills, crafting, support, neglect
and reloading. Measurements are indicative, with no physical phone run.
