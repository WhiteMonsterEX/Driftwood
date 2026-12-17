# Roots & Wilderness · visual review

Open the original PNGs at 100% for pixel checks. These are Chromium captures
of the production preview. The controls and marker are temporary. All new
woodland assets await owner approval.

| View | Seed | What to inspect |
| --- | --- | --- |
| [Crossroads](crossroads.png) | 42 | 2×, established earth, 7% grid, open tread and oak shadows |
| [Marker](marker.png) | 42 | Same framing with the marker behind the left oak. Compare neighboring crowns and branches. |
| [Hammock](hammock.png) | 42 | 2×, overlapping hardwoods and sheltered growth |
| [Clearing](clearing.png) | 17 | 1×, grid off, uneven edge and open ground |
| [Longleaf ridge](ridge.png) | 42 | 3×, grid off, exposed boles and young trees |
| [Mixed woods](mixed.png) | 42 | 4×, grid off, foliage edges and ground contact |
| [Phone](longleaf-mobile.png) | 42 | 390 × 844 emulation at 2× |

## Inspection notes

Reviewed all eight field-guide locations, including the path junction and
meadow, with additional seed 17 and 91 comparisons. Compared the hammock
with plants disabled, shadows disabled and grid at 0% and 7%. Checked
portrait and rotated phone layouts and inspected marker placement in the
actual browser. Unit fixtures also test two overlapping opaque masks and a
transparent gap. All four zoom levels have canvas pixel checks.

The first pass produced repeated brown piles and concentric circles at tree
bases. Reduced litter frequency, separated deposits, lowered the contrast
of leaf and needle piles and replaced the broad ellipses with compressed
silhouette shadows. Revisited the plots after these changes. The revised
views leave broken light between the pines and a denser mass of interlocking
broad crowns around the clearing, closer to the photo references in
[Environmental ecology](../../ENVIRONMENTAL_ECOLOGY.md). The bright grass
and compressed perspective keep more of the woodland floor visible than in
the hammock photograph. Small branches embedded in leaf clusters may still
fade with the foliage. Repeated designs are easiest to see in pine groups.
The canopy marker does not suppress a solid trunk.

## Performance sample

Run a production build, start Vite preview on 127.0.0.1 port 4180, then run
`node tools/measure.mjs`. The script honors CHROMIUM_PATH. Linux headless
Chromium 158.0.8127.0, local HTTP, seed 42, default layers. Each viewport
jumps to Oak hammock at 1× and pans four 32-pixel steps each way, repeatedly.
Discard the first five animation callbacks and sample the next 80.
Draw measures the viewport compositor on the main thread. Callback intervals
also reflect browser scheduling and presentation. All times below are ms.

| Viewport | Ready | First 2× draw | Cold oak draw | Pan draw median / p95 | Callback median / p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1200 × 810 desktop | 1632 | 214.1 | 139.5 | 7.5 / 11.4 | 16.7 / 33.4 |
| 390 × 844 emulated touch | 1344 | 33.4 | 10.7 | 3.3 / 9.6 | 16.7 / 33.3 |

A separate early desktop comparison reduced cold oak work from 219.5 to
88.5 ms by skipping vacant earth kernels. Fourteen before/after PNGs
matched byte for byte. The table includes the later, costlier silhouette
shadows. Uncached jumps can hitch, particularly across path-heavy regions.
One separate cold mixed-woods jump took 354 ms. Results vary with host load.
Mobile emulation uses the same CPU as desktop. Physical phones and Safari
remain untested. These samples do not establish a guaranteed frame rate.
