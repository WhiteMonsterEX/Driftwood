# First Steps review

[Walk into the shallows and run inland](shore.mp4) · [Play](https://whitemonsterex.github.io/Driftwood/)

Seed 42, original public traveler, 2×. Captures use the public sheet and
the local placement hook for distant views. The video uses the production
build and ordinary movement from spawn. The private reference and private
test captures are excluded.

![South beach](beach.jpg)
![Cottage and garden approach](cottage.jpg)
![Moving behind a dense crown](woodland.jpg)
![Wading near the sandbar](shallows.jpg)
![Touch layout](touch.jpg)

## Findings

- Reviewed 1×–4× at 1100 × 730 and 390 × 844. The first shoreline choice
  led west through a pool. The search now requires 192 dry pixels of clear
  approach. No pool, obstacle, tree or building moved.
- Checked the porch, stairs, door, rails, gate, well and garden. Split the
  porch foreground and kept a soft reveal confined to the traveler's
  silhouette behind structures. Checked the crown fade and return in the
  woodland. Adjusted the side stride arm alignment.
- Reached the northern sandbar across the shallow ridge and checked the stop
  offshore. Darker channels stay closed. Shoreline motion modulates the
  visible leg depth without changing the water limit.

## Warm gameplay timing

Milliseconds, median / 95th percentile. Run npm run dev and then
node tools/measure_play.mjs with Playwright Chromium installed. These local
samples used headless Chromium with a 1200 × 810 desktop and 390 × 844
emulated phone, 2× zoom. Each plot starts with 400 ms settling time and
ten warmup frames. Alternate left and right every eight frames, then
measure 80 frames during movement. The same keyboard sequence is used for
both sizes. Multitouch is tested separately.

| Area | Desktop tick | Emulated phone tick | Desktop draw | Emulated phone draw |
| --- | ---: | ---: | ---: | ---: |
| Dense hammock | 2.6 / 5.6 | 1.3 / 2.3 | 2.5 / 5.1 | 1.2 / 2.2 |
| Meadow | 2.4 / 5.7 | 0.8 / 1.3 | 2.3 / 5.6 | 0.8 / 1.1 |
| Homestead | 2.4 / 5.5 | 0.9 / 1.6 | 2.3 / 5.4 | 0.8 / 1.5 |
| Beach | 1.1 / 8.3 | 0.5 / 8.4 | 1.0 / 8.2 | 0.5 / 8.3 |
| Salt marsh | 2.1 / 9.3 | 1.1 / 3.9 | 2.0 / 9.0 | 1.0 / 3.7 |
| Shallows | 0.3 / 5.2 | 0.3 / 6.9 | 0.2 / 5.0 | 0.2 / 6.8 |

Tick includes the draw. Movement, collision, camera and bookkeeping outside
draw took 0–0.1 ms median and ≤0.3 ms at p95 at this timer resolution.
Draw includes terrain, actor rendering, depth order and waves. The median
animation frame interval was 16.7 ms in every sample. These numbers exclude
initial terrain generation and browser compositing. New regions may hitch
on first view. Physical device performance and every seed remain unverified.
