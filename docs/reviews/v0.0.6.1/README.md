# Homestead Refinement

Browser captures at identical camera positions, seed 42, default 7% grid.
**Left is v0.0.6. Right is v0.0.6.1.** Open an image at its original size
for native pixels. These are playfield crops from the built game.

## Property at 1×

![The yard before and after](yard.png)

## Gallery, chimney and climbers at 3×

![Cottage before and after](cottage.png)

## Fence and abandoned planting rows at 2×

![Farmstead before and after](east.png)

## Road junction and walk at 2×

![Walk before and after](walk.png)

## Shed at 4×

![Shed before and after](shed.png)

## Inspection

The first pass exposed regular stone sizes, weak contact under field props
and overly narrow north runs. Staggered stone widths, buried road stones,
two offset rails and local contact shade improved the second pass. Removing
the source soil margins eliminated a stripe in the recovered plot. Checked
all four zooms on desktop and emulated touch, all three examples, the
construction overlay, mixed materials, different wear levels, single and
double gates, independent parts, extension and seed changes to 17 and 91.
The foreground canopy still covers some of the southern fence and western
gate. This is normal depth sorting. The existing tree toggle exposes them.
The study permits combinations that would be structurally implausible.

## Measurements

Production preview, tools/measure.mjs, headless Chromium 158.0.8127.0,
seed 42, 1×, 80 timed pan samples following five warmups. Desktop is
1200 × 810. Touch is a 390 × 844 emulation. No physical device was tested.
Each entry shows median / p95 draw time in milliseconds.

| Location | Desktop | Touch | First draw desktop / touch |
| --- | ---: | ---: | ---: |
| [Homestead v0.0.6](../v0.0.6/) | 6.7 / 10.7 | 2.7 / 4.5 | 115.1 / 76.0 |
| Homestead v0.0.6.1 | 5.7 / 9.9 | 2.4 / 3.2 | 133.6 / 98.9 |
| Oak hammock | 5.8 / 8.7 | 2.3 / 3.2 | 34.4 / 20.3 |
| Beach | 4.2 / 16.2 | 1.5 / 11.9 | 497.6 / 309.8 |
| Marsh | 9.3 / 24.3 | 3.2 / 12.3 | 375.1 / 255.2 |
| Deep shelf | 3.7 / 15.9 | 0.2 / 2.3 | 85.1 / 197.4 |

The homestead frame interval median was 16.7 ms on both. The p95 was
16.8 ms on desktop and 16.7 ms on touch. The first visit took longer in
this run. Both terrain and property caches populate synchronously.
Results vary with host load and previous visits. A first jump to the beach
remains the largest observed delay. The coastal renderer is unchanged.
