# Rebuilding Home: Cottage — replacement candidate

The rejected v0.0.14 build remains at ecb692b and its immutable release tag.
This candidate is technically version 0.0.14.1 to avoid moving that tag. It
restores the approved v0.0.13 visuals and runtime outside cottage-specific
features and retains the v0.0.13.1 workflow documentation.

## Cottage art and repair

Fresh original architectural and furniture masters were produced with both
owner-supplied boards as art-direction references, not direct sprite crops.
The original boards and masters are private. Architecture is registered
at 224×192 native pixels, ground anchor (112,184), with 21 independent
component masks and four physical conditions; new sections replace old
sections rather than crossfade. Material variants are restricted to
completed components. The existing yard, shed and joinery sheet are not
altered. The cottage room alone selects its new furniture/surface atlas;
shared UI/item icons still reference the approved original sheet.

Use the hammer (sickle for vines) and click/tap an actual damaged part.
First interaction discovers and plans; the contextual action executes the
next construction stage after reach, tool, dependency and material checks.
Preparation, stabilization and finishing are explicit; completed components
offer appropriate finishes. Support → frame → rafters → deck → covering
requires predecessor stabilization and completion at the relevant stage.
The journal's restoration pages are read-only. Interior structural repair
also uses direct physical targeting and the existing tool swing/impact.
Shared exterior windows, supports and door have one persistent rank.

## New interior and saves

The 18×12 floor plan has a kitchen/hearth, sitting room and clear entry
circulation, partitioned bedroom and study/stores. All furniture and
container identities are retained. New positions, depth-sorted cutaway
partitions, collision footprints and exit clearance are independent.
Furniture placement and storage retain the original system. Existing
captured repairs, materials, furnishings and contents migrate by key.
Unmoved legacy pieces map to their new default locations; custom pieces
stay where valid or relocate to the closest legal cell. On impossible
migration the game pauses saving instead of discarding items. Existing
v1–v6 saves migrate to v7; the raw pre-migration record is backed up at
`driftwood.walk.<seed>.pre-cottage`. Legacy indoor positions relocate
to the new safe doorway. The rejected build's different XP scale is
mapped back to the approved level and fractional progression, rounded
down to an integer point.

## Private asset pipeline

Run `python tools/cottage_redesign.py RESTORED ABANDONED FURNITURE` only
with the private replacement masters and explicit owner approval to reprocess.
It emits architecture.png/json, hit.json, and interior/cottage_room.png.
Original source hashes (SHA-256):
- restored: 8eb55de35beb92989c76e868d1461adf0ea6e43983931a168e6cc1e34312b236
- abandoned: 83d9d58fb1344b1fb5e830def9ff3043447dc4c2db61f2b0ac6a07a02b803dd9
- furniture: ae2f4c16a13fcdc085123b9dfa549d80f56a7089c4cdb4590d348f28efa78cc2

`test_cottage_redesign.py` validates registration, alpha, ownership,
condition variation and atlas compatibility. The owner can review all
four zooms with desktop/touch via `COTTAGE_REVIEW=1` and the focused
`cottage-review.spec.ts` (local screenshots kept out of Git).
The candidate has not received owner visual approval or deployment authority.
