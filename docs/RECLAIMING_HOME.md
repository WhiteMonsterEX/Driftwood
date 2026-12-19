# Reclaiming Home · v0.0.8

## First walk

A fresh world opens on the same quiet beach. The traveler has an empty
pack. Explore inland. Four worn tools lie where their previous owner might
have left them. Nothing has to be bought, made or unlocked.

| Action | Desktop | Touch |
| --- | --- | --- |
| Walk and run | WASD or arrows, hold Shift | Stick and Run |
| Select | 1–8 or click a slot | Tap a slot |
| Take or use | E, contextual button or click the object | Tap the object or action button |
| Repeat one target | Hold E or the pointer until finished | Hold the action button |
| Field pack | I or bag icon | Bag icon |
| Inspect the exterior | R near the cottage or click the facade | Cottage button or tap the facade |
| Close | Escape or × | × |
| Zoom | +, − or buttons | 1×–4× buttons |

In the pack, select a source and then a destination. Unlike items swap,
matching stacks merge to their limit and **Split half** moves the rounded-up
half into a compatible slot. The first eight cells are the hotbar.
Move a tool into that row to equip it. **Set down** leaves a resource stack
by your feet for explicit pickup. A full pack leaves excess on the ground.
Tools cannot be discarded. Inspection and inventory suspend movement.

Inspect a part on the small facade or use the part selector for overlapping
or concealed pieces. Its work area is highlighted. Move to the indicated
side of the front porch, select the right tool and confirm a single step.
You can repair the steps using loose boards found outside.

## Data and replacement art

The serializable registry in src/data/reclaim.ts defines stable IDs, names,
descriptions, category, limits and action verbs. Saves contain IDs and
integer quantities. src/entities/inventory.ts manages 24 slots including
the hotbar. Tools occupy one full slot. Materials stack to 99.

| ID | Discovery | Use |
| --- | --- | --- |
| axe | Stacked boards west of the porch | Trees, stumps and deadwood |
| pick | Well path | Loose inland mineral obstacles |
| sickle | Abandoned garden | Weeds, brush and climbing vines |
| hammer | Workbench near shed | Dismantling and exterior repairs |
| wood | Boards, branches, logs, trees | Timber work |
| stone | Pebbles, rubble, inland rocks | Masonry |
| fiber | Weeds, brush, vines | Surface repairs |
| salvage | Hinges and broken furniture | Hardware |
| glass | Broken pane below the right window | Glazing |

The original public test symbols live in assets/items/field.svg in the
table order, nine transparent 20 × 20 cells. Keep crisp edges. Use only
publicly cleared art. Change a cell to replace every view using that symbol.
To decouple views, append a cell and set just icon, pickup or equipped to its
zero-based column in the registry. When extending the strip, also update
the SVG width and viewBox, the CSS background size and positioning in
src/ui/work.ts and work.css, and tests/assets/test_items.py. Keep item IDs
unchanged. Preview the pack, ground and all four swing directions.
Private source coordinates are in the owner's separate reference notes.
No private originals, extracts, contact sheets or captures belong in Git.

## Targeting and harvesting

src/world/harvest.ts queries the local index. E favors nearby finds, then
compatible targets in front. A pointer uses the actual world coordinates,
including at clamped camera edges. Gold marks and a contextual button
identify the nearby action. A line of collision probes to the pivot ignores
only the target's own obstacle. Distance and compatibility are checked
again at impact. Hold repeats on that same target and stops on completion.
Release, blur and interrupted touch cancel repetition.

| Tool | Reach in px, plus natural obstacle radius | Swing / cooldown in ms | Contact |
| --- | ---: | ---: | ---: |
| Axe | 45 | 430 / 65 | 61% |
| Pickaxe | 44 | 410 / 60 | 62% |
| Sickle | 40 | 310 / 50 | 50% |
| Hammer | 40 | 380 / 65 | 59% |

Hand reach is 44 px. Drops appear on the clear side of a target, then
pull toward the traveler within 38 px after 300 ms. Set-down stacks wait
for deliberate collection. The grip, pivot, rotation, swing and layer
settings are in the registry. North passes behind the body. Chips, a
strike and one falling tree have bounded lifetimes. No particle history
is serialized.

| Object | Hits | Yield |
| --- | ---: | --- |
| Seedling / sapling / young / mature / old | 2 / 3 / 5 / 7 / 10 | 2 / 3 / 6 / 10 / 15 wood |
| Stump / deadwood | 3 / 4 | 4 / 6 wood |
| Loose branch / pebbles | Hand | 2 wood / 3 stone |
| Ordinary / large inland rock | 4 / 6 | 9 / 13 stone |
| Weed / bush | 1 / 2 | 1 / 3 fiber |
| Chair / rocker / cart | 2 / 3 / 4 | 4 / 3 / 6 salvage plus 3 / 5 / 5 wood |

From young trees onward, the original trunk and crown rotate together
over 730 ms before conversion to the existing cut stump. The stump needs
a separate action. Updates preserve array IDs and unlink removed objects
from spatial buckets. Attached log growth is removed with its host.
Only selected inland rock keys qualify. Coastal formations, waves and
terrain remain intact. No regrowth, upgrades, durability or stamina.

## Component work

src/world/restore.ts maps each plans entry to a facade rectangle and a
front work point within 65 px. These are native offsets from the cottage
pivot. A confirmed swing rechecks the rank, tool, position, prerequisite
and entire bill before debiting inventory and changing just one registered
layer. Materials and architecture remain as discovered. All 21 layers use
the existing four indices. Deteriorated advances to damaged, rough repair,
then restored. Each step costs the amounts below.

| Part | Per step | Prerequisite at damaged or better |
| --- | --- | --- |
| Supports | 6 wood | — |
| Foundation / chimney | 6 / 3 stone | — |
| Frame | 4 wood | Supports |
| Rafters | 5 wood | Frame |
| Roof boards | 4 wood | Rafters |
| Roof covering | 6 wood, 2 salvage | Roof boards |
| Each siding panel | 5 wood | — |
| Trim or either shutter set | 2 wood | — |
| Door | 3 wood, 1 salvage | — |
| Each window | 2 wood, 1 glass | — |
| Porch floor, posts or railing | 4 wood | — |
| Steps | 3 wood | — |
| Surface wear | 2 fiber | — |
| Climbing vines | Sickle, yields 3 fiber | — |

Hinges and three dismantlable props supply 17 salvage against 9 required.
The broken pane supplies all six glass. Both remain retrievable at full
capacity. Most components are independent. The structural chain only
gates frame and roof work. The approved Lab remains a separate sandbox.

## Local persistence and recovery

Each seed has a localStorage record named driftwood.walk.SEED, default
driftwood.walk.42. Reopen the same browser, origin and seed. Version 1
stores position, seed, pack, selection, grid, partial hits, drops, component
ranks and object changes. Tool ownership follows unique pack entries. Zoom
retains the previous driftwood.zoom key. The deterministic base is generated
again on load. World keys use w plus the stable array ID. Property props use
their names. Fixed yard growth uses g plus canonical placement order.
Any generator or ordering change needs an ID migration before release.

Save on changes, stops, roughly every three seconds while moving and on
page hide. A reload during felling resumes at the preceding committed hit.
Verify foot clearance and an escape step after applying changes. Invalid
positions return to the beach without losing the pack. Keep one previous
autosave in .previous. If validation fails, keep the unreadable record,
show a warning and pause writes. A second writer also pauses a stale tab.

1. If another tab changed the record, close the stale tab and reload.
2. For corruption or an accidental change, open Driftwood and confirm
   **Recover previous save**. The previous record must pass validation.
   The replaced record is copied to .recovery.
3. If necessary, copy the raw keys from browser storage before any reset.
   To start again choose **Reset walk** and confirm. This archives the
   current record to .recovery and clears this seed and its previous copy.
   It keeps zoom. Recovery is local and the archive rotates on the next reset
   or recovery. Clearing browser data can permanently erase progress.

Private browsing, blocked storage or quota limits can prevent saving.
There is no cloud sync. Views reached through ?guide, ?home, ?home&study
and ?coast do not edit a walk. For future Developer Studio controls, keep
the registry, property bounds, gate geometry, part IDs and version rules in
sync. No visual editor ships in this release.
