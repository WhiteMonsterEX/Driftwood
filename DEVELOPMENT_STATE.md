# Driftwood development state

## v0.0.14 · Rebuilding Home · deployed · 2026-12-28

Base documentation: 0c4db91; stable runtime recovery: c5038dd (v0.0.13).
Work branch: work/rebuilding-home-014. The six approved concept sheets
passed their supplied SHA-256 manifest outside the checkout; originals
remain private. Owner approved promotion after validated staging.

### Phase A — first implementation checkpoint (High reasoning)
- Stage-specific cottage and interior construction plans, direct component
  selection and contextual repair, informational journal restoration pages,
  persistent finish choices, v6 migration and pre-restoration backup.
- New native porch gable, material detail, four-rank modular workshop shell,
  roof and doorway, and revised partition presentation. Original homestead
  atlas repacked with 102 unaffected property frames/pivots byte-identical.
- Files: data/restoration, core/restoration/progress/work/house, world/restore,
  ui/work/rooms/fieldbook and work.css, rendering/homestead/room, cottage
  compiler and targeted tests. Existing geometry retained for save safety.
- Checks: strict typecheck and lint passed after A integration; 23 focused
  unit tests passed; 3 homestead asset tests passed; Vite build passed.
  Cottage composite inspected. Browser suite could not launch because
  /usr/bin/chromium is a wrapper with no binary. Standard Playwright
  download failed through the restricted CDN; alternate local browser
  acquisition in progress. No gameplay visual approval or release claim.
- Browser recovery: Chromium 158 via registry package outside checkout.
  First focused pass: 2/4 passed; mobile interior interrupted by reload during
  artwork edit, touch reclaim found a redundant context action. Removed the
  redundant action and reran focused suite on the integrated candidate.
- Refinements after checkpoint 56543ae: workshop layers and cottage rank
  differentiation, best-fit 1024px atlas pack, revised indoor material atlas,
  direct interior impact actions and repair prompts. Existing floorplan
  coordinates and stable furniture positions retained to preserve saves.

### Phase B — interface and items (Medium reasoning)
- Native 76-item icon atlas; first inventory icon map test and both asset
  checks passed. Walnut/brass shared surface styling, recipe material
  quantities, desktop drag-and-drop and existing touch stack selection.
  World equipment strip remains independent.
- New assets/items inventory atlas and compiler; src/ui/work, rooms and
  work.css. Journal retains physical book with a restoration bookmark.

### Phase C — traveler and progression (Medium reasoning)
- Original 24×40 traveler, 12 registered frames; native alignment test
  passed. Movement and environment untouched.
- XP thresholds extended, repetition capped, old level progress mapped
  on v5 migration; optional session tuning. 9 focused unit cases passed
  across mining, progression, restoration, item coverage.
- Focused browser: existing desktop/touch interior and reclaim journeys
  passed (4/4). New direct restoration/journal journeys passed (2/2)
  after correcting a test click that selected debris instead of floor.
  Inspected desktop and touch screenshots at 1–4× and indoor repair.
- Full unit gate initially exposed two legacy fixtures missing newly
  discovered restoration entries; corrected expectations to check
  preservation plus discovery. Full integrated gate running.
- Integrated release gate passed on candidate tree f4bd567: strict types,
  lint, 102/102 unit tests, 27/27 asset tests, validators, production
  build and 42/42 browser cases (7 minutes; desktop and emulated touch).
  Candidate commit 876ea35 on GitHub; release/v0.0.14 workflow
  52342445464 completed validation and staging successfully. Tested
  static commit ecb692b on release/v0.0.14; main remains c5038dd and
  v0.0.13 recovery tag verified. Deploy and tag jobs skipped.
  Owner approved release. Main and develop advanced to ecb692b; v0.0.14
  tag points to that exact commit. Workflow 52345784159 passed validation,
  tag, Pages deployment and live byte-for-byte verification. Previous
  recovery tag v0.0.13 remains c5038dd. This final checkpoint lives on the
  work branch to avoid another deployment; no gameplay changes made.

## v0.0.13.1 · Development Efficiency · 2026-12-24

Current playable release: v0.0.13 at c5038dd (main, develop and release tag
matched at the completed audit). Preserve v0.0.12.3 at 36d4f60. This is a
documentation-only milestone; no runtime version or release tag change.

| Phase | Checkpoint |
| --- | --- |
| Baseline | Completed read-only audit reused; clean c5038dd base |
| Implementation | Feature/test map, AGENTS, workflow and state updated; CI, pipeline and runtime unchanged |
| Verification | Diff/whitespace and feature-map path checks passed; no runtime tests rerun |
| Next | Integrate the documentation with the next authorized milestone; await owner direction before v0.0.14 |

For each subsequent phase record the base and actual commit (or dirty-file
scope), completed/pending work, exact validation evidence, asset preservation,
limitations and next action here. Keep detailed history below. Reuse completed
checks only when their inputs remain valid. Use Light for routine work,
Medium for bounded implementation and High for risky cross-system work.

## v0.0.13 · Veins of the Earth · deployed

Verified v0.0.12.3 at 36d4f60 against live HTML and GitHub Actions.
Local recovery/pre13 at 6d4d64f includes the mobile double-tap patch.
Verified all eight private input checksums outside the checkout. The first
browser pass acquired the pick, mined limestone and confirmed stone-only
loss. Version five uses a pre-mining backup. Approved geology is untouched.
Checkpoint f839229 added the first playable loop. Subsequent work refined
pick contact and page navigation, added migration, recovery and recipe tests
and moved the sound into assets/audio to respect the item strip guard.

Local Node 24 clean install used the registry after an offline cache miss.
Strict TypeScript, lint, 97 unit checks, 26 Python tests, asset validation
and production build passed. Targeted Chromium keyboard and emulated
touch runs verified loss, refit, intact pickup, identification, reload and
crafting. Checked all four zoom levels, portrait and landscape layouts,
tuning reset and copy. The v4 test fixture is not an owner's personal
save. Physical devices and owner art and balance review remain outstanding.
See [Veins](docs/VEINS.md) for rates and recipes. The release branch is
the staging boundary. Owner authorized publication; the completed audit
confirmed main, develop and tag v0.0.13 at c5038dd and live deployment.
The final local log recorded 97/97 unit, 26/26 Python and 40/40 browser
tests (browser suite 11.3 min), along with the other release checks.
These are historical results, not new executions for the documentation
milestone. Physical-device and owner gameplay review remain outstanding.

## v0.0.12.3 · Final Cavern Polish · 2026-12-23

Wade through all 15 cavern pools. Stone still blocks movement. Muted the
terrace bands and stabilized the sight mask during movement. Tune cavern
now has 17 controls including mineral band brightness and visibility
smoothing. No changes to the coast or saved data.

Recovery verified at v0.0.12.2 (ed82e0b). Reviewed the spring crossing and
the southern divider in moving Chromium captures at 1×–4×. Checked control
export and tested the basin centers and blocked rays. Local npm run check
passed 92 unit, 26 Python and 38 browser tests. See Actions for the
final regression and release status. Physical mobile testing remains
outstanding. Await owner approval before mining.

## v0.0.12.2 · Geological Immersion · 2026-12-23

Refined the bluff, rock faces, calcite and sediment. Added rock-based
sightlines, shared formation and player lighting, smaller physical bases,
glancing steps and continuous bat flight. Applied the fourteen playtest
defaults and added formation brightness. Retained the v4 save, cavern
layout, depth thresholds and geological tremor.

Recovery verified at v0.0.12.1 (dab9bf1). Reviewed the entrance, spring,
grotto, divider and column gallery in Chromium at native zoom through 4×.
The opening hides the far passage again after it leaves sight. The bat
crossed the spring and continued around the bend in a keyboard playtest.
Local npm run check passed with 92 unit, 26 Python and 38 browser tests.
The 2× moving median tick rose from 0.6 to 3.8 ms desktop and 0.5 to
4.5 ms emulated mobile. Median frame intervals across 1×–4× remained
16.6–16.7 ms for 100-frame samples. Physical devices remain untested.
Initial branch CI caught a keyboard test issuing its return command
480 ms into the 600 ms entry lock. The test now waits through the configured
fade and input reset. Runtime, checks and staged game files are unchanged.
See Actions for final validation, staging and publication status.
Await the owner's environment review. No mining work is authorized.

## v0.0.12.1 · Cavern Refinement · 2026-12-23

Recovery v0.0.12 (00dcdae). Expanded the ridge, passages and spring, added wading and revised dripstone, shading and geology controls. Existing save coordinates retained. Environmental playtest pending. No mining or hazards.

## v0.0.12 · Beneath the Surface · 2026-12-23

Walk-through cottage, shed and cavern doors. Western limestone shelf, stepped spring, daylight spill, tuned ambient effects and optional ?geology controls. Recovery v0.0.11.6 (605653d). Await owner review before any mining.

## v0.0.11.6 · Wind Tuning · 2026-12-23

Approved tree wind defaults are 2.76× branches, 4.30× foliage, 1.33× flutter and 27% gust boost. Saved slider settings take precedence.

## v0.0.11.5 · Wind Tuning · 2026-12-22

Recovery tag v0.0.11.4 at 1583951. Added a two-pixel sampling range and live tree controls. Updated the anchor test to derive the wider buffer margin. Await owner playtest.

## v0.0.11.4 · Wind Tuning · 2026-12-22

Branch strength 1.82 and foliage strength 2.25. Recovery tag v0.0.11.3 at f3249b6. Mandatory workflow checks only. Await owner playtest.

## v0.0.11.3 · Wind Tuning · 2026-12-22

Tree-only tuning for owner playtesting. Recovery tag v0.0.11.2 at a28806d. Standard release workflow checks only. Await owner feedback.

## v0.0.11.2 · Canopy Refinement · 2026-12-22

- Release candidate · clean installation, strict types, lint, 84 unit and 26 Python tests, six asset validators and a production build passed. All 35 browser scenarios passed across the initial run and targeted corrections. Rechecked types, lint, build, planting, felling and pickups after the fixes. [Motion review](docs/reviews/v0.0.11.2/) includes the comparison, limitations and measured cost of 1×. The 2× motion gate passed local review. Verified touch movement, cancel, canopy fade and all four zooms on the local production build. External Chromium and mobile emulation only. No private artwork or new dependencies. Confirm publication through the release job, tag, matching branches and live build. Stop for owner approval.
- Browser checkpoint · the first run passed 33 of 35. The trace showed a fixed 500 ms wait sending a trellis click during the compost action. The test now checks consumption and waits for idle. A second failure reproduced with a held touch. Pickup hid the button and Chromium delivered a synthetic click to Cottage underneath. Suppressed the duplicate event only on Use, and strengthened the existing touch test to release after the button hides. Both ordinary and held pickup probes left the sheet closed. No change to item, building or farming rules.
- Implementation checkpoint · compared keyed, mesh, coverage and clustered prototypes in an isolated worktree. Chose clustered wind with radial lag for palms. Shared calculations by spray after the first full woodland version proved too costly. Fixed clear-edge colour selection and measured the reduced-motion test in visible premultiplied colour after it counted hidden RGB. All five focused tests passed. Preserve original art, public traveler, v4 saves and rest silhouettes. Stop after this patch.
- Recovery and baseline · verified main, develop, v0.0.11.1 and local recovery/v0.0.11.1 at e541da1. Prior Actions run 51131317899 passed. Recorded native and moving captures and frame timings on desktop and touch emulation. The previous path moves entire horizontal rows and then magnifies that displacement. The ocean uses continuously changing local coverage. Tested alternatives in an isolated worktree on oak_7, loblolly_7 and sabal_7. Keep approved grass and water unchanged. Deployment requires technical and motion acceptance.

## v0.0.11.1 · Living World Refinement · 2026-12-22

- Release checkpoint · clean install, TypeScript, lint, 79 unit, 26 Python and 35 browser tests, six asset validators and production build passed. The initial new soil test looked for a soil patch on a row without any. Replaced that fixture with all three explicit non-grass materials. Local browser checks used external Chromium. No physical device coverage. No changes under assets/. Use the v0.0.11.1 tag, Pages verification and matching branch heads to confirm publication. Stop for owner motion review.
- [Visual evidence](docs/reviews/v0.0.11.1/) · checked 1–4×, day 181 on touch emulation, a run through the grass, the opaque roof, firefly coverage and the softened wading shadow. Short resting grass now draws in groups. Growth is cosmetic and bounded at 180 world days. No change to existing harvesting or saves.
- Implementation checkpoint · v0.0.11 at 4fc6a2d remains the recovery point. Preserved the clock, darkness, ocean, trails, existing artwork and v4 format. Added growing meadow blades and finer wind poses, an opaque roof, a softer waterline, turning fish and more visible dusk signals. First 2× inspection found no fireflies at the homestead fringe. Extended eligible cover to inland flowering plants and counted active flashes against the budget.

## v0.0.11 · Living World · 2026-12-22

- Local release gate passed. Clean install, strict typing, lint, 75 unit, 26 Python and 35 browser checks, all asset validators and the production build passed. Unchanged assets directory. No private originals, reference hashes or climate controls in the bundle. v0.0.10 remains the recovery tag. Use the staged release workflow and verify the live bytes before calling this deployed. Confirm publication via the v0.0.11 tag and Pages run. Stop for owner review of nights, grass, wildlife and agricultural pace before any further milestone.

- Visual checkpoint · reviewed 294 sampled frames and the 80-case comparison. See [review evidence](docs/reviews/v0.0.11/) and [research and tuning](docs/LIVING_WORLD.md). Cached small wind poses and whole crowns, matched branch offsets during fade and trimmed midday compositing. Repeated travel cleared temporary trails. Desktop 1× cold coastal draw reached 449.7 ms. Touch emulation still has slower tail frames. Physical hardware remains untested.
- Integrated v4 migration, shared world and agricultural time, voluntary bed rest, atmosphere, habitat activity, wildlife, dynamic lighting and water response. Narrowed the short grass shear to its visible rows after the first 2× walk. Refined night readability, chimney alignment, fish leaps, stationary surface rings and marsh density.
- Recovery checkpoint · verified v0.0.10 at bed20d5 on the tag and both remote branches, prior Actions and live entry. Reviewed all twelve private sheets and verified checksums outside Git. Captured a v3 walk with 12 growing plots, stock, restoration and storage. Recorded desktop and touch baselines at four zooms. Git needed the runtime CA bundle. The system Chromium launcher lacked its binary, so local checks used an external Chromium executable.

## v0.0.10 · Seeds of Tomorrow · 2026-12-19

- Release checkpoint · clean npm install, strict typing, lint, 65 unit, 26 Python and 32 Chromium cases passed. All asset checks and production build passed. Compared 90 distinct private files against the staged tree and build. No match. See [gallery and measurements](docs/reviews/v0.0.10/). Runner results track staging and deployment in [Actions](https://github.com/WhiteMonsterEX/Driftwood/actions). Verify the [published release](https://github.com/WhiteMonsterEX/Driftwood/releases/tag/v0.0.10) before resuming. Stop for owner review. Timings and reserve rotation are provisional, mobile coverage is emulated.

- Journal v3, tilling, shed and well, 17 crop records, workbench fittings, rendering and isolated preview implemented. Twelve farm unit cases passed. Two new Python cases pass after correcting the alpha expectation for solid edging. Desktop, touch, indoor clock and climbing/vine browser cases passed. Tested at four zooms. Reworked pod outlines and connected the reaching sleeve to the tool.

- Original crop, support, soil and tool source in tools/farm.py. Inspected the plate and refined pod contrast, leaf heights, ears and mature silhouettes. 320 native frames validated. No previous art regenerated.

- Verified v0.0.9 at f0e4509 on both branches and tag. Captured the old plot and a real v2 save. Inspected the farm references privately, verified ten archive hashes and recorded the separate vine sheet digest. The attached v0.0.9 archive contains interiors and remains unused. See docs/AGRICULTURE.md for crop research. Private reference checks complete.

## v0.0.9 · Settling In · 2026-12-19

- Owner approved Reclaiming Home. Verified main, develop and v0.0.8 at b8e566a. Preserve that recovery tag. Verified all eleven concept sheets privately. No reference inputs to the sprite pipeline.
- Native visual pass and validation complete for 142 frames. Increased temporary packing canvas after bounds assertion. Replaced generic repairs on quilts, cushions, pottery and lamps. First browser pass exposed repetitive tears and plaster noise. Reworked the surfaces, clipped light to room bounds, corrected alpha on damaged boards and validated 150 frames. Eight new unit scenarios passed after separating the backup fixture from the damaged inventory. Desktop and touch Chromium completed the version one walk. A review helper mistakenly resolved Playwright as TypeScript, then tested blank-page storage. Both were isolated to the local harness. Adjusted chair visibility after the pose review. The full run corrected a test-only slot narrowing error and the translucency expectation for web strands.
- Verified migration from an actual v0.0.8 browser record and from populated fixtures. Reviewed 1×–4× at 1260 × 1120 and 390 × 844. Clean npm ci and npm run check passed locally. Strict types, lint, 53 unit tests, 24 Python tests, asset checks, production build and 28 Chromium scenarios passed. Preserved all prior asset files. No private byte matches in the release build. See [evidence](docs/reviews/v0.0.9/) and [limits and backlog](docs/SETTLING_IN.md).
- Release gate for [v0.0.9](https://github.com/WhiteMonsterEX/Driftwood/releases/tag/v0.0.9) requires the tested bot snapshot, fast-forward of both branches and live verification. Use Actions for current remote status. Stop here for owner review. No physical handset tested.

## v0.0.8 · Reclaiming Home · 2026-12-19

- Owner approved First Steps. Verified 5510e2e against main, develop, release workflow and tag v0.0.7. Preserve it. Reference sheets, coordinates and native test strip remain outside Git. Only independently drawn symbols may ship.
- Added the four tools, five materials, backpack, contextual aiming and strikes, falling trees, independent repairs and version 1 local journal. Kept the guide separate. Verified supply and clear approach points on five seeds. The default walk reached the porch using normal movement. Follow the fence opening to the shed. Confirmed the first repair, deductions and retained position on reload.
- Resolved a mistyped tool union, premature browser placement before world load, a test position inside a raised bed and a selection race during hammer recovery. Adjusted overlapping weeds and loose board targeting. The local SVG conversion utility lacked its delegate, so reviewed the actual browser-rendered strip. The final touch pass moved ground pickups behind the traveler.
- Clean install and npm run check passed locally with strict types, lint, 45 unit, 23 Python, asset validators, build and 26 browser checks. After the last layer edit repeated typecheck, lint, build and all six play browser tests successfully. Identical approved PNGs and no private file matches in the build or review media. [Evidence and timings](docs/reviews/v0.0.8/) · [Local recovery](docs/RECLAIMING_HOME.md).
- Follow the release gates for [v0.0.8](https://github.com/WhiteMonsterEX/Driftwood/releases/tag/v0.0.8). Check remote Actions and the staged tree before promotion, verify Pages, then pause for owner review. No physical phone testing. Browser storage is local. First visits may hitch. Preserve IDs and registered placement order for future saves.

## v0.0.7 · First Steps · 2026-12-19

- Owner approved Homestead Refinement. Verified de5400f at v0.0.6.1, main and develop. Preserve this tag. Verified the owner pack privately and tested one 16 × 32 layered composite outside the repository. Only the independent public token belongs in Git.
- Integrated walking, running, controls, the foot collision pass, actor sorting, shallow traversal and the follow camera. First in-game review at all zooms found a route through a tidal pool and full occlusion behind buildings. The second review confirmed a dry six-tile approach and selective occlusion relief. Checked all zoom levels, doorway scale, stairs, well, gates, beds, woodland, marsh and sandbar. No environment changes.
- Clean npm ci and npm run check passed locally. Strict TypeScript, lint, 37 unit, 22 Python and 24 browser checks, asset validators and production build passed. The initial wall test assumed subpixel precision beyond the one-pixel step. It now checks clearance and the blocked next step. Desktop and touch emulation only. Existing environment PNGs match the previous release. The public traveler matches the independent source and the test event is absent from dist.
- [Review and timing](docs/reviews/v0.0.7/) · [Story, controls and replacement](docs/FIRST_STEPS.md). First views may hitch. Tested five seeds. Physical phones and all possible layouts remain unverified.
- Release gate for [v0.0.7](https://github.com/WhiteMonsterEX/Driftwood/releases/tag/v0.0.7) follows docs/DEVELOPMENT_WORKFLOW.md. Verify the staged bytes, sync main and develop, then confirm Pages and release publication. Resume from the last verified remote ref and matching Actions run. Stop for owner review. No saves or interaction systems.

## v0.0.6.1 · Homestead Refinement · 2026-12-19

- Verified v0.0.6 (7e92d5e) against main, develop and the live entry point. Matched all private checksums. Captured baseline views with seed 42.
- Rebuilt the native cottage and field props with unchanged IDs. Initial atlas overflow was resolved by packing rows by height. Validated 284 frames at 1024 × 1821. Preserved construction coordinates.
- First browser review found overly regular stones, weak equipment contact and thin vertical rails.
- Second and final passes verified staggered stones, repaired joins, contact shading and removal of the dark source margin from the soil. Reviewed seed 42 at 1×–4× on desktop and touch emulation, additional seeds 17 and 91, all examples, mixed finishes, plan and gates with and without foreground foliage.
- Clean install and npm run check passed with 32 unit, 21 Python and 20 browser tests plus types, lint, validators and production build. A workspace restart interrupted the upload session. Verified the files, test results and stable remote refs before resuming.
- The release workflow must compare staged bytes with dist before promotion and verify the live site before publication. See the [release](https://github.com/WhiteMonsterEX/Driftwood/releases/tag/v0.0.6.1) and [comparisons, performance and limitations](docs/reviews/v0.0.6.1/). First visits were slower than the previous benchmark. Keep the ten original sheets private. Stop for owner visual review.

## v0.0.6 · The Forgotten Cottage · 2026-12-19

The owner approved Tides & Shorelines. Its tag, main, develop and the
served entry point matched 999dc13 before work began. Preserve this
checkpoint and the original environmental art. The architectural
references are approved, the rendered homestead awaits review.

- Verified recovery, the 10 conceptual sheets and the existing clearing in the browser. Recorded site selection and sources in docs/HOMESTEAD.md.

- Built and reviewed native part proofs, cleaned label spill and aligned the chimney. Verified 182 part variants, 90 props and 12 surface samples in 277 unique atlas rectangles.

- Integrated the site and inspection controls. Across seeds 42, 17 and 91 the clearing adds 110, 102 and 96 fringe objects. Recropped workstations, refined roof grain, glass, shadows and well after two browser passes. The owner confirmed the reference pack must stay private. Only checksums and derived game assets may be published.

- Final browser review across seeds 17, 42 and 91 and all zooms on desktop and emulated touch. Measured the site and original plots. Clean install, types, lint, 30 unit, 20 Python and 19 browser tests, validators and production build passed.

The release branch is a single source snapshot based directly on 999dc13.
The [workflow](https://github.com/WhiteMonsterEX/Driftwood/actions) stages
the site and checks the live bytes before [publishing the tag](https://github.com/WhiteMonsterEX/Driftwood/releases/tag/v0.0.6).
Verify both heads and the tag match the staging commit. Check ?home on
desktop and touch. See [visual review and limitations](docs/reviews/v0.0.6/)
and [architecture notes](docs/HOMESTEAD.md). The earlier coastal first-visit
hitch remains. Stop for owner review. No further milestone authorized.

## v0.0.5 · Tides & Shorelines · 2026-12-18

Owner approved the woodland rendering corrections at v0.0.4.1 (a75651c).
Preserve this recovery tag and all inland assets, geography and populations.
New coastal work requires separate in-world visual approval. Resume from
the last recorded step after checking Git and Actions.

- 1. Matched main, develop and the recovery tag. Confirmed the previous deployment, the six reference digests and a baseline pan in Chromium 158. Compared both NPS beach photos with sheets 01 and 05. See docs/COAST.md for sources and the plan for an independent 80-column extension.

- 2. Preserved six original PNGs. Keyed backgrounds, corrected label spill, adapted fan crowns and checked native-scale proofs. The coastal validator and two new asset tests passed for ten 32px samples, 88 layers, crown registration and approved inland hashes.

- 3. The separate eastern fields passed continuity, depth, pool and bar checks at 200 × 80. All three combined terrain and population hashes matched v0.0.4.1. Inspected elevation maps and broke up the two dune ridges.

- 4. Built and checked separate bed, tint, wash, wetness and ripple controls. Verified animated and paused pixels in Chromium, shared wave coordinates across boundaries, and initial beach, pool, marsh and shelf views. Replaced repetitive mirrored mud, sand and water motifs with irregular small samples. Cold coast jumps need optimization.

- 5. Verified all five palm stages, habitat and host checks and deterministic replay. Replaced crowded palm and dune placements with mixed stands and bare openings. Tied rock cover to actual sprite height after a fixed threshold left no submerged rocks in two samples. Spaced large logs after reviewing the seagrass shore.

- 6. Reviewed seeds 42, 17 and 91, 1×–4× and touch layouts. Checked paired palm fades and recorded six seconds of moving surf. Narrowed the active wash, reused frames, isolated the pixel pass and skipped empty shadow masks. Cold jumps remain visible. See docs/reviews/v0.0.5 for captures and measurements.

- 7. Clean npm install and full check passed locally. Strict types, lint, 24 Vitest, 18 Python and 16 browser tests, asset validation and production build passed. Release gate and recovery instructions below.

[Release record](https://github.com/WhiteMonsterEX/Driftwood/releases/tag/v0.0.5)
and [Actions](https://github.com/WhiteMonsterEX/Driftwood/actions) are the
remote checkpoints. Stage the validated source, compare site bytes, then
fast-forward main and develop to the same staged revision. The release job
publishes only after the live byte comparison. Confirm the tag, both branch
heads and a desktop and touch smoke test before closing the handoff.
Recover from v0.0.4.1 using docs/DEVELOPMENT_WORKFLOW.md if needed.

Known limits include synchronous first-view terrain generation, a fixed
sea level and emulated mobile testing. See [timings and visual evidence](docs/reviews/v0.0.5/).
Next decision is owner approval of the coast. Stop at this milestone.

## v0.0.4.1 · Woodland Refinement · 2026-12-17

The owner accepted the woodland art, proportions, distribution and terrain
integration at v0.0.4 (9535ee8). Preserve that tag for recovery. The original
candidate metadata remains intact. No asset, generator or collision changes.

Connected compressed projections to the ground pivot, weighted shade by
existing tree influence and added compact root contact. Crown and upper
wood fade together to 40%. A per-design ramp keeps the roots solid.
Reviewed [seed 42 comparisons](docs/reviews/v0.0.4.1/) across all species.
Each test tree restored its initial pixels exactly. Stop after live verification
for owner review of these two rendering changes.

One clean local validation passed strict types, lint, 20 unit, 16 asset and
13 browser checks, asset validation and the Vite build. On recovery, check
release/v0.0.4.1 and main Actions before repeating any steps. The GitHub
release job follows live byte verification.

## v0.0.4 · Roots & Wilderness · 2026-12-17

Recovery tag v0.0.3 at a60e896 is preserved. The owner approved the existing
terrain, transitions, grass, plants and ground details. The six woodland sheets
set direction only. New in-world artwork awaits separate owner review.
Resume at the next unchecked phase after reading this log and the Git history.

- 1. Research completed. Checked the four profiles against forestry, extension and botanical sources. Reviewed hammock and pine photographs. See docs/SPECIES_CATALOG.md and docs/ENVIRONMENTAL_ECOLOGY.md.

- 2. Preserved the original references and approved Earth atlases. Reviewed 36 tree designs plus four bloom variants, 20 wood and obstacle frames and 28 understory cutouts. Corrected paper edges and label spill. Exported and validated 120 component PNGs and their packed atlas. All 16 asset tests passed.

- 3. The 120 × 80 generator passed strict types and 16 unit tests, including three seeds, every species and stage, route continuity, obstacle clearance, habitat and deterministic replay. Fixed a footprint rounding discrepancy.

- 4. Rendering complete. Typecheck, lint, 18 unit and 11 Chromium tests passed after fixing the Node JSON import. Verified alpha-mask occlusion and restoration, anchored sort, zoom, seed replay, layer switches, editing and rotation. Initial frames showed overly regular shadows and litter for phase 6 review.

- 5. Measured a cold oak jump at 219.5 ms on desktop. Added a three-cell material guard, reused grass buffers and kept the 64-chunk limit. Rechecked 19 unit tests and matched all 14 desktop and emulated phone PNGs byte for byte. Cold desktop jump in the repeat was 88.5 ms. Recheck performance after art tuning.

- 6. Browser QA complete on seeds 42, 17 and 91. Reduced piled litter, projected actual silhouettes into a shared shadow mask and inspected the corrected views. Both new decoration and touch tests passed. See docs/reviews/v0.0.4 for screenshots, timing and limitations. Added optional shared wind and rendering slots without enabling simulation.

- 7. Final local gate passed. Clean npm ci, strict TypeScript, lint, 19 Vitest cases, 16 Python tests, both asset validators, Vite production build and 13 Playwright tests. Prior approved files are intact. For remote status check the Actions run for the staged revision, the v0.0.4 release and Pages. The release job requires successful live byte verification.

### Review and recovery

The release workflow records final remote status. If interrupted, inspect
release/v0.0.4 and its Actions before retrying. If the [release](https://github.com/WhiteMonsterEX/Driftwood/releases/tag/v0.0.4)
is published and the main workflow succeeded, stop for owner visual approval.
Keep main and develop on the staged commit. Use the versioned previous tag
for [rollback](docs/DEVELOPMENT_WORKFLOW.md). No later milestone is started.

See [review notes](docs/reviews/v0.0.4/) for remaining limitations, including
uncached camera jumps, approximate foliage masks and mobile emulation.
Specific understory identities and seasonal imagery remain unconfirmed or
absent. Earlier approval notes below describe the state at that release.

## v0.0.3 · Earth & Pathways · 2026-12-17

The owner approved all four grass bases, five tufts and five flowers from
[v0.0.2](https://github.com/WhiteMonsterEX/Driftwood/tree/v0.0.2) at
65533f4. This is the stable recovery point. The 14 approved files match
that tag's processed PNGs byte for byte. Original and historical files
remain intact. Runtime grass references now use the approved copies.

### Completed

- Preserved the supplied WebP and extracted two candidate atlases. Documented
  the source, crops and adjustments in the [asset guide](docs/ASSET_PIPELINE.md).
- Built the 40 × 40 field with one main path, two trails and a fading spur.
  88.57% of sampled terrain is path-free. The 948 plants and separate
  decorations stay in place during terrain edits. Undo restores mixed tiles.
- Inspected atlas frames and browser views at 1× through 4× with grid and
  plant comparisons, including mobile rotation. Fixed spill from the sheet
  background, green contamination, a repeated rock in the soil, overly
  light track centers, repeated roots and sparse banks. Checked painted
  islands and corners separately from the demonstration layout.

### Verification and recovery

Local npm ci and npm run check passed with strict types, lint, 12 Vitest,
14 Python and 10 Playwright tests, catalog validation and production build.
Transition tests exercise 32 directed joins and all 256 two-by-two material
arrangements. The browser resource test initially flagged Phaser's temporary
blob URL. Loading the atlas directly resolved it without changing that test.
Mobile coverage is Chromium emulation. Physical devices remain untested.

For the publication checkpoint, check the [release branch runs](https://github.com/WhiteMonsterEX/Driftwood/actions/workflows/foundation.yml?query=branch%3Arelease%2Fv0.0.3)
for staging and the [main workflow](https://github.com/WhiteMonsterEX/Driftwood/actions/workflows/foundation.yml?query=branch%3Amain)
for tag, deployment, live byte verification and [release notes](https://github.com/WhiteMonsterEX/Driftwood/releases/tag/v0.0.3).
If interrupted, resume from the first incomplete gate per the
[release procedure](docs/DEVELOPMENT_WORKFLOW.md). No subsequent milestone
is authorized. After publication await owner visual review of dirt, wear,
soil, transitions and ground decorations. Edits last only until reload.

## v0.0.2 · Grass integration test · 2026-12-17

Previous stable tag v0.0.1 remains at b090086. The base de7ee75 includes
the [verified deployment repair](https://github.com/WhiteMonsterEX/Driftwood/actions/runs/50110685702).
Preserve both when resuming.

### Implementation and visual review

- Compared all 14 original PNG files directly with the ZIP. They are identical.
  All processed outputs remain candidates. No generated or approved artwork
  was added. See the [processing notes](docs/ASSET_PIPELINE.md).
- Reviewed individual crops, neighboring variations and all 32 directional
  joins. The fourth base was darker and mirrored highlights made a repeated V.
  After the first tone pass a checker pattern persisted in the browser.
  Matched contrast and staggered blade groups reduced the repeated marks.
  The worst mean absolute luminance change across the original horizontal
  and vertical pairs fell from 15.2 and 20.3 to 7.8 and 9.4 out of 255.
  Fixed stray alpha specks and disconnected stems at native scale.
- Reviewed the 20 × 20 field at 1×–4× on desktop and emulated touch screens.
  All ten vegetation types occur independently of the ground. The current
  seed places 239 plants. Hide them and lower the grid from 7% to 0% to
  inspect joins. Faint directional grain is still visible at 4×. Review
  that texture before approving any artwork. Edits reset on reload.

### Verification and release

Local npm ci and npm run check succeeded. Strict types, lint, 8 Vitest,
12 Python tests, catalog validation, Vite and 8 Playwright tests passed.
Pixel comparisons initially detected uneven blocks above 1× on desktop and
mobile. Disabling Phaser's half-pixel expansion in GrassPreview fixed both.
Touch coverage includes rotation in Chromium emulation. Physical devices
and Safari remain unverified.

Use [release runs](https://github.com/WhiteMonsterEX/Driftwood/actions/workflows/foundation.yml?query=branch%3Arelease%2Fv0.0.2)
to identify the validated source and staging job. Verify the staged bytes
before promotion. Check [main runs](https://github.com/WhiteMonsterEX/Driftwood/actions/workflows/foundation.yml?query=branch%3Amain)
and the [release tag](https://github.com/WhiteMonsterEX/Driftwood/releases/tag/v0.0.2)
for publication evidence. If a gate is incomplete resume there using the
[release procedure](docs/DEVELOPMENT_WORKFLOW.md). After deployment stop
for owner review of the rendered candidates. No further milestone is scoped.

## v0.0.1 · Foundation · 2026-12-17

| Checkpoint | Evidence |
| --- | --- |
| Prior main | 4fc66b3, initial README and Node ignore rules |
| First implementation | 16f032d on develop, [GitHub validation passed](https://github.com/WhiteMonsterEX/Driftwood/actions/runs/50108217621) |
| Release preparation | Editable entry moved to web/ for branch-based Pages. All 16 local tests passed again under /Driftwood/. |
| Release snapshot | [Validated and staged](https://github.com/WhiteMonsterEX/Driftwood/actions/runs/50109511740) as b090086. Main validation passed and tag v0.0.1 was verified at that SHA. |

Completed the modular Phaser preview, dev-only marker lab, keyboard and touch
controls, art bible, Pillow asset workflow, documentation and release checks.
No production assets, map, saves or gameplay exist. Source and approved folders
are empty apart from directory markers.

## Verification and recovery

A clean npm ci and pinned Pillow install succeeded. Strict types, lint,
four Vitest cases, eight Python cases, validation, Vite build and four
Playwright cases passed locally. Browser tests launch dev and preview servers.
Rotation initially left a portrait canvas and blurred odd-height pixels.
The parent observer and top-left preview origin fixed both reproductions.

The local Playwright browser CDN returned HTTP 403. Local tests used Chromium
158 through CHROMIUM_PATH. GitHub's first validation installed Playwright's
standard Chromium. Mobile coverage is Chromium emulation. Physical phones,
Safari and sustained gameplay performance remain unverified.

A second clean installation reproduced all four static files byte for byte.
The release branch, main and develop were synchronized at b090086. The
original Pages site still served the README after promotion and no new
automatic branch build was observed. The connector lacks a Pages source
setting and the browser was signed out. The follow-up workflow explicitly
deploys the same validated site using GitHub Pages and OIDC permissions.
Only deployment automation and documentation differ from the release tag.
