# Settling In · v0.0.9

## Your first visit

Walk up the middle of the front steps or stand just below the shed door.
Press **E** or tap the entrance button. Both buildings begin abandoned.
Use **R** or the building button to see nearby objects first, then the
remaining cleaning jobs, surfaces and furnishings. Tap directly on the
room to pick the first object at that location. Use the list to reach
overlapping items. Return to the south threshold and use **Go outside**
or **E**. Walking alone never triggers a transition.

Repairs and room arrangement are available throughout the active room.
Stand near a container, bench, seat, lamp, hearth or bed to use it.
The hammer is near the shed. Equip it on the hotbar and look for
**Repair**. The workbench needs six wood in total. Once it is restored,
process six more wood to yield four lumber, then make a chest for three.
The unused board and the chest stay in your pack.

## Property plan

The cottage measures 16 × 12 and the workshop 10 × 8 including their
rear wall bands. Each cell is 32 native pixels. Cottage cooking and dining
occupy the northwest, with a lounge to the south. Cross the open hall for
the bedroom and pantry. The workshop has a bank of tools, a north-facing
bench window and open floor space flanked by supplies. The two rooms
share a coordinate system but have independent origins.

| Site | Outside return | Arrival | Repair groups | Cleaning jobs |
| --- | --- | --- | --- | --- |
| Cottage | 1872, 1941 | 256, 354 | 15 | 11 |
| Shed | 2064, 1861 | 160, 226 | 7 | 7 |

For each building, src/data/interior.ts defines a door location and two
trigger rectangles in pixels, tile rectangles for partitions and finishes,
a future connection point, debris and instances. The connection point is
reserved metadata. There are no navigable extra levels. The builder uses
the shared traveler, joystick, keys, 1×–4× zoom, grid preference and
feet collision. Small rooms center and larger ones scroll within padded
bounds. Placement focuses the cursor. The floor stays clear of the HUD
around the south arrival.

## Repairs and cleanup

Each hammer payment advances one step from deteriorated to damaged to
rough repair to restored. Floors and interior windows cost two wood per
step. A wall costs one wood and one fiber. The shed frame costs three
wood, its doorway two. A furniture repair costs one wood, or two for the
bench. Cottage supports, both front windows and the doorway read the
original exterior part ranks and prices. Back windows are separate.
Use the material buttons only after full repair. Floors offer honey,
chestnut, slate and limestone. Wall panels offer lime, sage, cedar and
walnut with corresponding trim. Finishes are cosmetic and free.

Clear webs and loose debris by hand. Use an axe on boards, pick on rubble,
hammer on disposable crates or sickle on vines. Salvage goes straight
to the pack. A full pack leaves the object in place. Clearing does not
advance repair state.

## Furnishings

Select **Move** for an existing piece or **Pack** to carry it between
buildings. Open **I** inside, select a packed item and choose **Place**.
Tap a tile or use the arrows. Turn a dining chair with **R** or **Turn**.
Confirm with **Enter** or **Place**, cancel with **Esc** or **Cancel**.
The grid is temporary. Green means the proposed position is legal.
Red includes a reason. Remove supported decorations before their base.

The 23 designs include a bed, chair, stool, settee, table, counter, bench,
bookcase, cabinet, chest, crate, barrel, hearth, fern, two rugs, curtains,
shelf, landscape painting, tool rack, lamp, flowers and jugs. Each design
has its own anchor and footprint. Chairs have distinct north and south
sprites. The joiner's bench stays in the shed. Reclaim unique pieces
such as the painting by packing them.

- Rugs occupy the floor layer under furniture.
- Solid furniture checks the player's feet, other solids and partitions.
  The validator reserves the entire exit and flood fills every open cell
  from the threshold. It deliberately keeps a full tile of circulation.
- Shelves, the painting, the tool rail and curtains mount on the rear wall.
  Drapes fit rear windows. Other mounts leave the windows clear.
- Lamps, flowers and jugs use the surface layer on tables, washstands,
  crates and shelves. A shelf decoration uses the shelf's wall cell.
- Select **Sit** or **Rest & save** after repair. Moving or **Stand up**
  returns to the safe position beside the furnishing. Rest saves locally
  and leaves time unchanged. Repaired lamps and hearths toggle independently.
  Draw and lower the well bucket outdoors. It adds no inventory item.

## Storage and production

Crates hold six stacks, barrels eight, chests twelve and cabinets sixteen.
Select a source and a destination to merge or swap. Choose **Split half**
between selections to move the larger half of an odd stack. Tools and
furniture stay in the pack. Each stored stack belongs to a stable furniture
ID even while that container is packed. Workbench transactions simulate
payment and output on a copy, then commit together. A full pack can craft
if payment frees enough room. Recipes are immediate, with reserved unlock
and duration fields.

| Bench output | Inputs |
| --- | --- |
| 2 dressed lumber | 3 wood |
| Chest or table | 3 lumber |
| Shelf | 2 lumber |
| Chair | 1 lumber |
| Stool | 2 wood |
| Crate | 4 wood |
| Lamp | 2 wood, 2 stone |
| Jugs | 3 stone |
| Flowers | 1 stone, 3 fiber |
| Fern | 3 fiber |
| Sea glass rug | 5 fiber |
| Drapes | 4 fiber |
| Settee | 4 fiber, 3 lumber |
| Bookcase | 4 lumber |

## Local persistence

The same driftwood.walk.SEED journal reads v1 and v2. A valid v1 walk
starts outdoors, preserving inventory, harvest changes, part ranks, hits,
drops, grid and coordinates. The next write saves v2. One previous save
rotates as before. See [recovery steps](RECLAIMING_HOME.md). Browser data
remains local to this origin and profile. Save a copy before downgrading.
v0.0.8 cannot read v2.

The scene selects the coordinate space. Invalid finite positions fall back
to that space's arrival or beach. Invalid scenes, stacks, duplicate packed
identities, mismatched containers and impossible layouts trigger the
journal's previous-save view with writes paused. The inside record stores
changed pieces, next crafted identity, storage by ID, ranks, selected
finishes and cleared IDs. An untouched site is derived from the plan.
Placement previews, sitting and resting are transient. Do not rename site
keys, station IDs, recipe IDs, item IDs or part links without a migration.

## Consolidated refinement backlog

Review balance and gesture comfort on physical phones, particularly in
landscape. Check long-session storage pressure and more player-designed
layouts. Review selection among crowded supports, additional directional
art, bespoke seated poses, exterior first-view latency and the deferred
traveler and field icon pass with the owner. Window response to weather,
curtains, seasonal views, fire animation and varying daylight are future
art directions. No simulation, expansion or visual editor is included.
