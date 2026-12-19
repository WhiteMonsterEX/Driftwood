# Settling In review

## Cottage

![Abandoned cottage](cottage-before.jpg)
![Restored cottage with the limestone kitchen, chestnut bedroom and sage plaster](cottage-after.jpg)

## Workshop

![Abandoned shed](shed-before.jpg)
![Restored working shed with the lamp on](shed-after.jpg)

The comparison pairs are 2× gameplay renders of controlled local save
fixtures on seed 42, at 1260 × 1120. They use the production sprites and
layout. The after fixtures set the repairs, lighting and cleared flags
directly to compare the entire property. New players begin outside with
an empty pack. There is no public furnished preview or free-item mode.

## Playwright touch sequence

| Bench | Placement | Storage |
| --- | --- | --- |
| ![Workbench](review-touch-craft.jpg) | ![Chest preview](review-touch-placement.jpg) | ![Split stack](review-touch-storage.jpg) |

| Turned chair | Resting under the quilt |
| --- | --- |
| ![Chair](review-touch-chair.jpg) | ![Resting](review-touch-rest.jpg) |

The two tests in tests/browser/interior.spec.ts load an equipped v1 fixture
with harvested and repaired state. They move the traveler between test
sites with the existing development positioning hook. Door actions, repairs,
materials, crafting, packing UI, placement, transfers, utilities and reloads
use the game. ROOM_REVIEW=1 writes action captures beside the checkout.
Separately, a walk written by the staged v0.0.8 site loaded on the same
origin. All old fields survived migration. From the porch approach, walking
up, entering and continuing north crossed the threshold successfully.

## Inspection and performance

Reviewed both conditions of both rooms at each integer zoom on desktop
and a 390 × 844 emulated touch phone. Inspected the native plate. The first
pass had repetitive floor tears, excessive plaster flecks, generic patches
and spill from window gradients. Fixed those, preserved the transparency
of board damage overlays, lowered shelf flowers and softened foreground
occlusion while seated.

Milliseconds in local Chromium at 2×. Each row samples 30 animation frames
during a northward walk after three warm-up frames. The update column is
the median game tick reported by the canvas. Frame intervals measure
requestAnimationFrame separately. This short emulation sample includes
browser scheduling variation. It cannot establish sustained device FPS.

| View | Update | Median interval | p95 interval |
| --- | ---: | ---: | ---: |
| Desktop cottage, abandoned | 0.80 | 16.50 | 18.90 |
| Desktop cottage, restored | 0.70 | 16.70 | 30.60 |
| Desktop shed, abandoned | 0.40 | 16.80 | 19.50 |
| Desktop shed, restored | 0.30 | 16.60 | 17.30 |
| Touch cottage, abandoned | 0.60 | 16.70 | 17.90 |
| Touch cottage, restored | 0.50 | 16.70 | 20.80 |
| Touch shed, abandoned | 0.40 | 16.70 | 17.40 |
| Touch shed, restored | 0.30 | 16.60 | 19.40 |

[Controls, recipes and limitations](../../SETTLING_IN.md)
