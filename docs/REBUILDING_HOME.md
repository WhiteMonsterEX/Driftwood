# Rebuilding Home · v0.0.14 candidate

## Restore in the world

Point or tap a cottage component. The first inspection records its problem,
requirements and dependency in the Field journal → Restoration. Stand near
the corresponding left, center or right porch worksite, equip the tool
shown, then tap the part again or use its contextual repair button. R
inspects the selected component; E acts on nearby objects, or the selected
component when there is no other target. Each impact checks current rank,
reach, tool, dependency and materials before advancing. No journal buttons
perform any repairs. The journal lists current and completed construction
stages from the actual saved ranks.

Three-stage construction uses existing resources. Preparation clears
damaged material; structural work uses timber, masonry or fibers; final
work completes the surface. Roof rafters require stable framing, decking
requires rafters, and final roofing requires sound decking. Stabilization
does not impose a global house order. Clay and stone finish masonry;
window glass and fittings are salvaged. Completed exterior components
with finish choices can be inspected near their worksite to select a
cosmetic finish. Inside, tap structural surfaces with the appropriate
tool and repeat the contextual action; room panels remain available for
storage, furniture, crafting and finish information. Direct furnishing
repair uses the same tool animation. Only existing resources are used.

The workshop's shell, roofing and doorway reflect the interior wall,
brace and doorway repairs. Its position and collision contract are
unchanged. Cottage supports and porch windows share their saved ranks
inside and outside. Interior cutaway partitions stay registered to existing
collision footprints; the visual update preserves the existing room
dimensions and stable furnishing locations rather than relocating saved
property. Furniture placement remains directly selectable on the canvas;
keyboard nudge/confirm and touch buttons remain available.

## Interface and assets

Inventory uses a 32×32 native icon for every obtainable ID, built from
original material/tool drawings and fitted inventory-only representations
of the existing crop and furniture sprites. Existing world crop art and
equipment motion are preserved. Click/tap source and destination to
transfer, stack or split; desktop pack also accepts drag-and-drop. Recipe
cards show the material bill and the quantity supported by the materials
(pack capacity is still checked by the transaction). Shared walnut,
leather and brass styling leaves the existing journal's physical page
layout and responsive reading mode intact. No new HUD meters were added.

New traveler: original 72×160 transparent atlas; 24×40 frames, 4 headings,
3 frames per heading, fixed bottom contact and existing hand pivots.
Generated independently of private reference artwork by tools/traveler.py.
No changes to movement, speed, collision, water or camera behavior.

## Save migration and progression

Schema v6 retains all old part ranks, furniture IDs, container contents,
crops, world coordinates, known specimens, tool status and inventory.
Existing repaired components become discovered projects. The first
successful save writes the exact original record to .pre-restoration
before replacing the current save. Previous saves and old pre-mining and
pre-clock backups remain supported. Existing earned attribute level and
fractional progress are mapped to a longer experience curve.

Thresholds: 0, 12, 36, 84, 168, 288, 432. A novel action awards 2 points
(up to 4 for a challenge), the next two repetitions award 1 each and
further repetitions of that subject award none. Existing subjects and
practice history are retained. Use ?progression → Attribute tuning to
adjust the session's experience rate from 0.5× to 3×, or reset to 1×.
No skill points, new attributes or equipment systems.

## Asset regeneration

All six owner reference boards remain private. Do not publish original
sheets. tools/homestead.py rebuild-parts preserves unrelated atlas crops
and anchors; tools/rooms.py build compiles the new indoor material artwork;
tools/inventory_icons.py and tools/traveler.py compile the independent
native sprites. The underlying environment remains unchanged.
