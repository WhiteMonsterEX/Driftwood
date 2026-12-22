# Canopy Refinement · motion review

## Watch at original size

The first three clips use three panels. The left is v0.0.11.1, the centre
is this patch and the right is the unchanged surf. All are game canvas
crops with the public traveler. The comparison keeps the source scale at
2×. No frame interpolation, motion smoothing or blur was added.

- [Live oak](oak.mp4) · Look along the two low arms and across the upper rim.
- [Loblolly pine](pine.mp4) · Follow a side tuft against the straight trunk.
- [Cabbage palm](palm.mp4) · Watch the two hanging fans as the gust eases.
- [Magnolia and longleaf](stands.mp4) · Two more silhouettes in the new renderer.
- [Walk behind the oak](walk.mp4) · Real-time 2× previous and current
  runs. These separate recordings share an input timetable. The camera
  and key events can differ by a frame or two.

The fixed cameras use 216 browser draws over 5.4 simulated seconds, played
at 40 fps. Wind rises from 0.12 to 0.90 and settles back down. Seed 42,
noon, 0.19 radians. The isolated test clock stepped the surf at its usual
50 ms interval. The moving comparison comes from canvas capture requested
at 60 Hz and retains elapsed time. Held frames count toward video duration.
These are compressed review copies. Performance was measured separately.

## What caused the old motion

The canvas paints at native resolution and enlarges it with nearest
sampling. The old whole-tree path merged bark and leaves, then assigned
one rounded offset to each entire horizontal strip. Several consecutive
updates could pick exactly the same offset. A change of one pixel then
moved a strip by two display pixels at 2×. The cache held the composite
source. The small herb pose cache did not limit mature trees. Changing
the 25 ms normal idle refresh alone could not separate the branches.

The surf redraws local foam coverage, glints and moving boundaries. It
reads as continuous even with its slower clock. That suggested varying
coverage within the native grid, with distinct local timing. Drawing an
entire enlarged world or adding a WebGL pipeline would bypass the existing
canvas scale, compositing and occlusion paths.

## Trials before rollout

The isolated build used oak_7, loblolly_7 and sabal_7. For each trial
we captured a forced-wind pass at 1× through 4× plus real-time 2× camera
movement. The interim 2× sweeps used 92 samples per 5.4 seconds. Their
numbers are comparable to one another. The final and previous releases
use the denser matched sequence below.

| Trial | Observation in the oak crop | Decision |
| --- | --- | --- |
| Eight procedural key poses | 38 of 91 intervals nearly still, peak luma step 13.52 | Obvious changes at pose boundaries. No hand-painted frame set was made. |
| Anchored 2D displacement field, nearest sample | 38 quiet intervals, peak 2.70 | Better outline but detail still twitched as samples crossed texels. |
| Field with partial coverage | No quiet intervals, peak 1.94 | Local horizontal contrast fell to 21.14 from about 27.3. The full image looked soft and cost more to process. |
| Sparse branches, leaves and tips | No quiet intervals, peak 0.69 | Preserved more texture. First palm pass looked too much like surface flutter. |
| Radial delay and bounded travel | No quiet intervals, peak 0.66 | Fronds now turn from their attachment toward the tip. Shared wind evaluation among adjacent tiers reduced overhead. |

## How the trees respond

The [species notes](../../SPECIES_CATALOG.md) describe the approved forms.
[Jackson and colleagues](https://discovery.ucl.ac.uk/10078184/1/Jackson%20et%20al%20%282019%29%20An%20architectural%20understanding%20of%20natural%20sway%20frequencies%20in%20trees%20-%20accepted.pdf)
relate crown architecture to sway modes. [Tadrist and colleagues](https://yakari.polytechnique.fr/Django-pub/documents/tadrist2018rp-1pp.pdf)
distinguish leaf flutter from branch buffeting. [UF/IFAS](https://gardeningsolutions.ifas.ufl.edu/plants/trees-and-shrubs/palms-and-cycads/palm-leaf-structure/)
describes fan leaves and their supports. The renderer uses these structural
ideas. Frequencies, delays and weights are artistic judgments, with no
claim of measured wind resistance for any individual species.

- Live oak spreads motion along broad, slow arms. Magnolia uses the same
  branching model on a more compact crown with the higher existing flex.
- Loblolly and longleaf share a stronger central rhythm, with side tiers
  trailing the leader. Longleaf's looser needle tufts have greater flex.
- Cabbage palm uses angular sectors, vertical outer sweeps and increasing
  delay with distance from the fan centre.

The branch groups are inferred from the disjoint atlas masks and tree
proportions. They approximate attachments. The engine has no anatomical
branch skeleton. Roots, lower trunks and cast pivots stay fixed. The
compressed rest shadow does not trace individual leaf tips. No edits to
the grass, weather, water, lighting, world, assets or save data.

## Frame comparison

For each pair of consecutive uncompressed frames, measure mean absolute
8-bit luma change at native sampling in a fixed crown or shoreline region.
A quiet pair is below 0.035. The row statistic is the 95th percentile of
the share of change in the three most active rows. These crops can include
grass, other trees or particles. These are diagnostics for holds and strip
motion. They cannot establish artistic quality on their own.

| 2× view | Quiet pairs out of 215 | Peak step | Three-row share |
| --- | --- | --- | --- |
| Oak | 118 → 0 | 3.06 → 0.34 | 100% → 22% |
| Loblolly | 25 → 0 | 3.85 → 0.46 | 100% → 22% |
| Palm | 20 → 0 | 7.90 → 0.75 | 100% → 13% |
| Approved ocean | 108 | 1.47 | 9% |

The ocean holds frames between its 50 ms updates. Its foam changes over
a much larger area. The trees should show a quieter movement, especially
in light wind. The central comparison is continuity of moving detail.

## Motion verdict

In the 2× camera passes the border of the oak flexed in small groups.
The pine leader stayed grounded while the side tufts shifted at separate
times. The palm fans moved out of phase through the crest and eased back.
The trunk and crown remained one image through occlusion. Looking across
the three panels, I judge the continuity of the leaf motion comparable to
the surf. I did not see the old sliding strips, visible resets or sharp
changes of pose. The effect is deliberately restrained. A gust changes the
coverage of tips and the light within a crown more than its outline.
That is a visual judgment, pending owner review.

I checked the 1×, 3× and 4× sweeps with 54 captures per species per zoom,
including maps of where image changes accumulate. I also recorded a
61-second 2× oak run with normal wind, including a move under the tree
after 48 seconds. The captured stream contained 2,835 frames. Comparing
successive windows in the stationary portion found no exact repeating
opening sequence. Other moving details and compression limit what that
check can establish. Branches still follow a periodic wind source.

## Performance in dense woodland

Local headless Chromium, default seed, unthrottled desktop 960×700 and
touch emulation 390×844. No physical phone or battery measurements.
Two passes per renderer, 74 frame intervals per pass, moving east from
(618, 1338) at wind 0.64. The instrumented browser alternated previous,
current, current and previous within a shared warmed view. Each row shows
previous → current in ms. The tree timer includes large-tree occlusion,
compositing and drawing, excluding the separate shadow pass.

| View | Frame median | Frame p95 | Draw median | Draw p95 | Tree median |
| --- | --- | --- | --- | --- | --- |
| Desktop 2× | 17.7 → 16.5 | 33.8 → 26.7 | 7.2 → 7.9 | 16.6 → 13.9 | 0.6 → 2.3 |
| Touch 2× | 16.5 → 16.5 | 21.8 → 21.3 | 4.3 → 5.1 | 7.7 → 8.1 | 0.5 → 1.5 |
| Desktop 1× | 40.3 → 47.8 | 56.0 → 76.8 | 28.3 → 35.0 | 39.0 → 59.2 | 1.0 → 6.4 |
| Touch 1× | 24.6 → 27.1 | 37.2 → 48.8 | 11.9 → 15.4 | 20.8 → 25.1 | 0.7 → 4.3 |

**Costs and variability.** The initial full rollout took 10.8 ms median
in the desktop 1× tree pass. Sharing the wind computation across the three
response tiers, packing sparse points, reusing scratch surfaces and using
the tighter sprite cull brought that down to about 6 ms in the warmed
comparison. The 1× view remains the most demanding. A second 1× test over
a fixed 181-pixel walk under heavier host load measured desktop frame
median 65.3 → 71.1 ms and p95 84.1 → 140.7 ms, with tree p95 3.9 → 15.9 ms.
Touch median was 26.9 → 30.8 ms. This confirms additional tree work and
substantial variation elsewhere. The 2× medians do not imply a speedup.

Separate cold runs with the original renderer and the complete replacement
measured 2× desktop median 16.5 → 22.8 ms and touch 16.6 → 16.7 ms. Desktop
3× and 4× medians stayed near 16–17 ms. First dense draw after a direct
jump at 2× took 29.5 → 108.0 ms desktop and 37.5 → 52.7 ms touch. First
coastal palm draw took 203.7 → 229.9 ms desktop. Direct jumps bypass most
preparation time available to a walking camera. Highest sampled JS heap
across these locations was 71 → 78 MiB desktop and 52 → 60 MiB touch.
Heap snapshots include unrelated game state and garbage awaiting collection.
They exclude native canvas and GPU allocation. The plan cache grows only
with unique designs encountered. There is no per-world-pixel motion field.
