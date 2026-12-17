# Countryside and routes

**Paths should suggest destinations, not reveal every secret.**

A broad, lighter track should be readable at a glance. Let lesser routes
branch at different points and wind out of sight. Leave the player room to
wander across open grass. Avoid symmetrical forks, signposted grids and a
trail to every interesting feature.

| Route | Typical width | Visual cue |
| --- | --- | --- |
| Main | 2–3 tiles | Lighter, well-worn center with changing width and an open tread |
| Secondary | 1–2 tiles | Darker packed dirt, irregular banks and a few encroaching tufts |
| Faint | Part of a tile to one tile | Broken stretches of bare earth disappearing into grass |

## Earth & Pathways study

The 40 × 40 study has a southwest-to-northeast track, one western trail,
one eastern trail and a faint spur north of the western trail. The spur
narrows and dissolves before reaching the upper meadow. Small irregular
soil patches are separate from the routes. Vegetation should form groups,
leave quiet areas and build up along the margins. Scatter pebbles, roots
and fallen leaves sparingly. Space repeated root and leaf silhouettes apart.

Target 85–90% path-free **area** here. Count grass and exposed soil samples
in the initial 160 × 160 material field before feathering. A tile crossed by
a narrow trail contributes only its actual sampled trail area. The current
layout leaves 22,673 of 25,600 samples path-free (88.57%). Recheck this
ratio after changing waypoints or radii in src/world/pathways.ts.

Inspect the hierarchy at 1×, then follow each edge at 2×–4×. Hide plants
and turn the grid down to zero to check texture joins. Restore both to judge
the composition. Edit isolated tiles, concave turns, islands and junctions,
then undo in reverse order. This is a temporary layout for evaluating art
and transitions. It establishes no final destinations or travel constraints.

## Roots & Wilderness

The 40 × 40 figures describe the earlier earth study. In the expanded
120 × 80 study, preserve the route hierarchy, extend the worn road through
the landscape, and leave broad unmarked areas to explore. Protect the
southern meadow from woody obstacles. Follow the [generation guide](WORLD_GENERATION.md)
and retain the permanent principle above across future layouts.
