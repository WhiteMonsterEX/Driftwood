# The Forgotten Cottage · browser review

[Open the meadow](https://whitemonsterex.github.io/Driftwood/?home) · [Open the cottage lab](https://whitemonsterex.github.io/Driftwood/?home&study)

All three views use the same position and seed 42. Only discovery is
canonical. Click through for native screenshots.

| Discovered | Recovered | Flourishing |
| --- | --- | --- |
| ![Broken shingles and a sagging porch](discovered.png) | ![Patches and mixed repairs](recovered.png) | ![Slate, pickets and borders](flourishing.png) |

[1× surroundings](meadow.png) · [4× porch](detail.png) · [Touch emulation](touch.png) · [Planning overlay and side room](plan.png)

## Review findings

The first extraction showed divider bars and label fragments on several
stations. Trimmed their source rectangles and checked transparency. The
first cottage render showed a flat gallery and a regular brick-like roof.
Varied the shake widths, grain and broken ends, gave the gallery a shaded
recess, offset the broken panes, tipped a shutter, corrected chimney overlap
and added climbing growth along the flashing. Opened the view of the
well, kept a fragment of roof, broke up the heavy bushes and gave the
walk a worn bed. Checked the result against the woodland and coast at
1×–4× in desktop and emulated mobile Chromium. The [coastal review](../v0.0.5/)
remains the previous performance reference.

## Measurements

Headless Chromium 158.0.8127.0 at 1200 × 810 and 390 × 844 touch emulation.
Production preview at port 4180, seed 42, 1×, 80 timed pan samples after
five warmups, alternating four 32-pixel steps each way. Reproduce with
`node tools/measure.mjs`. Draw time measures the renderer. Jump is the
first draw on a plot change, including any uncached materials. Times in ms.

| Plot | Desktop median / p95 | Touch median / p95 | Jump desktop / touch |
| --- | ---: | ---: | ---: |
| Oak hammock | 6.9 / 14.9 | 2.9 / 5.8 | 85 / 22.1 |
| Homestead | 6.7 / 10.7 | 2.7 / 4.5 | 115.1 / 76 |
| Beach | 5.0 / 19.7 | 1.6 / 13.6 | 768.2 / 344.5 |
| Marsh | 9.4 / 27.5 | 3.8 / 12.8 | 389.7 / 302.4 |
| Deep shelf | 4.2 / 18.5 | 0.2 / 2.9 | 107.9 / 193.9 |

The cottage frame interval was 16.7 median on both, p95 33.3 and 16.8.
Scene readiness was 1,483 and 1,276. Previous woodland medians were 7.5
and 4.0. The prior beach jump was 721.6 and 511.0. The desktop beach
remains the slowest first visit, about 47 ms longer in this run. The
coastal material pass is unchanged and still synchronous. Machine load
and cache history vary. No speedup or physical phone performance is
inferred. The site plan, component isolation and decoration display are
inspection tools. They can show intentionally incompatible arrangements.
