# Veins of the Earth

## First visit

Pick up the old pick west of the cottage steps. Walk north into the
limestone ridge northwest of the cottage. Near the entrance, try the
pitted block on the left. Move within 39 native pixels, select the pick,
then hold E, the action button or the deposit. A pair of short ochre marks
indicates the auto target. Step closer to collect. If the pack fills, the
remaining pieces stay at the break site, even across visits and saves.

A fragile seam opens a warning with **Leave intact** focused. Choosing
**Break for stone** commits the pick to that seam, giving one stone instead
of a sample. Moving out of reach interrupts work. Damage persists.

In the shed open **Shed → Study & refit**. It works before repairs.
Bring the pick, three wood, four stone and two plant fiber. A fresh haft,
binding and a dressed point improve force from 1 to 1.7 and precision
from 0.25 to 0.74. The same tool keeps its slot and ID. Loose boards,
brush and ordinary stone suffice. Only the fitted pick preserves iron
and quartz. No smelting takes place.

## Specimens and uses

|Material|Starting pick|Hardness|Base yield|Active sites|Return in game hours|Use|
|---|---|---:|---:|---:|---:|---|
|Limestone|Intact|3|6|7|6|Existing stone stack. Six for a foundation step or three for the chimney|
|Clay|Intact|2|3|5|9|Two clay and four stone make a working stone hearth|
|Iron ore|Stone only|6|2|4|16|One earthy ore as ochre, two wood and one fiber make a framed sunset|
|Quartz|Stone only|7|1|4|21|One quartz as abrasive and two wood produce three dressed lumber|

Limestone is familiar on first contact. For other materials, inspect a
carried sample at the shed window and, if needed, test uses there. Neither
step consumes the sample. Distinct exposures also teach recognition and
uses. Unlocked recipes appear at the repaired joiner’s bench alongside
the original recipes. Equip the hammer and use wood to repair the bench.
Use the pack to place the hearth on free floor or the landscape on a wall.
The regular lumber recipe stays available.

The [Florida Geological Survey](https://floridadep.gov/fgs/geologic-topics/content/floridas-geologic-history-and-formations)
informed the coastal limestone, silt and quartz context. Its
[rock guide](https://floridadep.gov/fgs/geologic-topics/content/florida-rocks-minerals)
describes quartz in limestone cavities. [Special Publication 8](https://ufdcimages.uflib.ufl.edu/UF/00/09/92/86/00001/SP8revLaneRocksMinerals.pdf)
informed the iron-rich concretions and pigment use. Driftwood compresses
these environments and abstracts processing. Copper and separately
collectible calcite are deferred. Decorative dripstone stays intact.

## Practice and discovery

Open the menu’s **Field journal** or press **J**. The diary uses world
time. Field notes distinguish unfamiliar, identified and understood
samples. Questions collect unfinished observations. Knowledge changes
labels across the pack and containers without changing underlying stacks.

Committed actions train pairs of traits. Each subject awards two points
initially, then one up to five events, with a challenge bonus for tree
felling and hard seams. The descent counts once. Each five points earns
a level up to seven. Strength adds 10% base impact and one pixel of
pickup reach per extra level. Dexterity adds five percentage points per
extra level to the seeded chance of one bonus piece after subtracting
fragility. Neither changes tool compatibility. There is no weight tax.
Perception reduces distinct sites needed for identification to a minimum
of two. Intelligence at the material difficulty lets examination teach
the use directly. Endurance and Wisdom record experience only.

## Review and tuning

With the Vite dev server, open /Driftwood/?geology and expand Mining
trials. Density (recruitment cap), recovery (next cooldown), yield and
impact are multipliers starting at 1. Reset or copy all four together.
Use a separate test profile. Density reductions leave existing finds intact.
The 17 cavern rendering parameters are independent.

The 40 hand-selected floor positions are grouped by material. Low
walkable exposures never enter collision. On return, an exhausted seam
can shift to another unoccupied position of its kind, using seed and
cycle. Timings vary by up to 14%. Checks run once a second underground
using saved world hours including sleep. There is no real-time growth.
This represents fresh exposure of loose material, not mineral formation.
