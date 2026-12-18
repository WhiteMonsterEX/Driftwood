# Tides & Shorelines

**Water must possess its own geography, ecology and visual depth, just like the woodland. Every coastal feature should feel like a natural consequence of its environment rather than a randomly placed decoration.**

Driftwood is fictional. Its eastern margin compresses several southeastern
Atlantic and Gulf Coastal Plain settings. Use these sources to inform the
art direction. The distances, thresholds and abundance are design choices.

## Observations and choices

- Compare the two [Cumberland Island beach photographs](https://www.nps.gov/cuis/learn/nature/beaches.htm)
  with sheets 01 and 05. The photos show bare crests, runners on open sand
  and concentrated straw-colored grass. Keep broad gaps and uneven dune
  ridges. [UF/IFAS dune restoration](https://ask.ifas.ufl.edu/publication/SG156)
  describes sand trapping by sea oats, bitter panicgrass and beach elder.
  Low pioneers tolerate moving sand. Higher, older ridges shelter scrub
  and [wind-pruned maritime woods](https://home.nps.gov/cuis/learn/nature/forests.htm).
- [USGS barrier island profiles](https://pubs.usgs.gov/pp/pp1827/pp1827.pdf)
  show bars and troughs. Wave attack can remove beach sand and redistribute
  it offshore and alongshore. Build an interrupted ridge broadly following
  the shore, a deeper landward trough and a shelf break beyond. Vary wave
  energy at headlands and in the lee of bars. No sediment simulation.
- [USGS marsh research](https://www.usgs.gov/publications/numerical-models-salt-marsh-evolution-ecological-geomorphic-and-climatic-factors)
  connects water movement, elevation and vegetation. Drain the protected
  embayment through sinuous creeks. Narrow [NOAA tide pools](https://oceanservice.noaa.gov/facts/tide-pool.html)
  retain seawater in depressions. Include a few shallow basins among sand
  and patchy rock. This is a snapshot of retained water at a fixed level.
- Follow [NOAA's wrack line](https://coast.noaa.gov/estuaries/estuary-resources/glossary.html)
  with intermittent seaweed, wood and shell fragments, favoring collecting
  coves. Place [oyster clusters](https://coast.noaa.gov/data/estuaries/pdf/salt-marsh-activity-book.pdf)
  on firm creek margins, barnacles on intertidal rock, and algae on wet or
  submerged surfaces. Leave living wildlife out of the study.

## Habitat inventory

| Habitat | Basis and translation |
| --- | --- |
| Maritime backshore | [Cabbage palm](https://ask.ifas.ufl.edu/publication/ST575) has folded fan leaves and tolerates spray better than salt around its roots. Use a sheltered dry belt. [Saw palmetto](https://edis.ifas.ufl.edu/publication/FP547/pdf) forms low spreading clumps. Keep live oak spread and uneven crowns. |
| Dunes | Use sea oats, beach elder and bitter panicgrass on open sand, [muhly](https://ask.ifas.ufl.edu/publication/FP415) in stable upland patches. [Railroad vine and sea purslane](https://blogs.ifas.ufl.edu/volusiaco/2024/06/21/ten-important-plants-that-make-up-our-sand-dunes-in-coastal-florida/) are low runners. Reserve lower damp sandy margins for purslane. |
| Sheltered marsh | [Florida DEP](https://floridadep.gov/rcp/rcp/content/salt-marshes) distinguishes low smooth cordgrass from higher saltmeadow cordgrass and black needlerush. Use [perennial glasswort](https://www.fnps.org/native-plant-community-details/salt-flat) as the pickleweed analogue on saline flats with less frequent flooding. |
| Marine beds | [Florida FWC](https://myfwc.com/research/habitat/seagrasses/) and [DEP](https://floridadep.gov/rcp/rcp/content/florida-seagrasses) describe light-limited beds and shallow shoal grass. Reserve turtle grass for clear, marine, sheltered sand, shoal grass for shallower margins and low algae for hard bottom. No kelp forest. |

Species names identify the intended analogues. Tiny cutouts cannot establish
botanical identity. These assemblages represent a warm reach of the fictional
coast rather than the full range of each plant.

## From land to sea

The elevation field in `src/world/coast.ts` uses tile coordinates and
relative heights. Follow a cross-section from the pine belt eastward.
Sand gradually takes over from grass. Two broken ridges interrupt the
beach slope. To the north a sheltered depression and a forked creek cut
through it. To the south two smaller hollows retain water near a rocky
point. Offshore, an elongated ridge has a higher northern crest and a lower
submerged reach. A trough separates the ridge from shore. The deeper shelf
falls away along a different curve. These landmarks keep their broad
location across seeds so the Field guide has reliable destinations.

1. Blend the upland slope, ridges and drainage cuts into the offshore bed.
   Vary grain, shoreline and shelf at different spatial scales.
2. Take positive depth below a fixed datum of zero. Estimate exposure from
   position relative to the lee, point, basins, channel and marsh.
3. Derive moisture, salinity, inundation, clarity, sand and rock suitability.
   Low wet ground represents slow drainage. These indices range from zero
   to one. They have no real-world units. No water or sediment is transported.
4. In `littoral.ts`, append trees to the existing population, use their shade
   to screen colony sites, then recheck individual offsets for light,
   exposure, spacing and substrate. Keep paths clear. Filter submerged
   colonies by depth and clarity. Add hard substrate, attached details and
   sparse deposits last. A host and its attached cluster count separately.
5. Validate old placements, inspect all three seeds, then use **Probe depth**
   and the layer switches to check water and habitat in the browser. An
   ecological classification describes a patch. A ridge can be submerged.

## Water rendering

Each 256 px chunk samples the same world lattice at eight-pixel intervals.
The last samples are shared with the next chunk. Interpolate the fields
and shade native pixels with smaller grain offsets. This preserves texture
and permits sub-tile edges. Probe values omit this fine surface roughness.

Draw sediment, submerged leaves and the lower part of rock silhouettes,
then the depth tint. Attenuation rises exponentially. Creek silt shifts the
color toward olive, pools are quieter and the outer shelf darkens. Add
thin glints, a broken moving wash and damp sand at the upper edge. Draw dry
rock tops with short foam arcs and finally the depth-sorted land sprites.
Rock coverage estimates height from the sprite. Foam follows that local
waterline approximately, without tracing each rock pixel.

A single clock advances when water is visible and unpaused, at intervals
of at least 50 ms. Several directional waves use absolute world coordinates.
The narrow edge mask stores height, exposure and texture samples. A lookup
table and a cached wash reduce work between updates. Wet sand follows the
wave phase and elevation without a persistent moisture simulation. Pausing
freezes the clock while allowing camera moves and layer comparisons.

The 64-entry terrain cache evicts old chunks. The first visit still builds
pixels synchronously. Busy marshes cost more because they have more edge
pixels and overlapping vegetation. See the [timings and captures](reviews/v0.0.5/).

## Extension points

Sample `coast(x,y,seed)` for the bed, habitat and future suitability queries.
Keep the elevation datum separate from future water-level inputs. Rebuild
affected masks, cover and placement suitability if that datum changes.
The clock and exposure can take future weather inputs. Keep plant anchors
and detail identities independent from wind, season and any future uses
of those objects. The preview implements no tides, wildlife or gameplay.
