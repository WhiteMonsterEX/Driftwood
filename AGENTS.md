# Working on Driftwood

## Start and resume

1. Read DEVELOPMENT_STATE.md, README.md and the relevant guides under docs.
   Inspect git status, recent history, current branch, remote heads, tags and
   applicable Actions runs. Read each existing file before modifying it.
2. Resume at the last verified checkpoint. Compare pending changes with the
   intended milestone and preserve owner edits and approved work. Never
   discard a dirty working tree or restart a release because a tool timed out.
3. If a command fails, record its exact failure, environment and last good
   step. Diagnose it and try a justified recovery. Report persistent blockers
   with remaining work. Never repeatedly regenerate or rebuild to mask errors.
4. Respect the requested release boundary. Do not start the next milestone
   without direction. Keep this repository and its history intact.

## Character privacy

Keep the supplied private character sheets, extracts, composites, testing
scripts containing sprites and all captures showing them outside the checkout.
Only ship art cleared for public use. Review the Git tree and built files,
including media, before publishing. Follow docs/FIRST_STEPS.md.

Apply the same boundary to all private tool and object references. Use
only public placeholders for recordings and docs. Preserve save IDs and
validate migrations before changing population order or versioned records.

## Engineering

- Keep TypeScript strict. Use PascalCase for scene and class names, camelCase
  for functions and variables, UPPER_SNAKE_CASE for shared constants and
  lowercase snake_case for PNG files. Keep code grouped by responsibility.
- Prefer small focused changes. Avoid unrelated rewrites, speculative systems
  and new dependencies without a concrete use. Update package-lock.json with
  npm and pin Python tooling. Document significant decisions and tradeoffs in
  docs/ARCHITECTURE.md.
- Preserve backward compatibility for published file formats, URLs and future
  saves. Document and test migrations before introducing breaking changes.
- Guard development imports with import.meta.env.DEV. Keep paths compatible
  with /Driftwood/. Edit web/index.html and source modules. Root index.html
  and published/ are generated release outputs only.
- Prioritize visual consistency, stability, accessible controls, integer pixel
  alignment and frame time on desktop and mobile. Inspect the actual browser
  output after visual changes. Release listeners and timers with their scenes.
- Never commit credentials, local configuration, tokens, private references
  or secret values in logs, screenshots, tests, documentation or artifacts.
  Keep automation permissions scoped to the jobs that need them.

## Art and verification

- Follow docs/ART_BIBLE.md and docs/ASSET_PIPELINE.md. Preserve original bytes
  and provenance. Never automatically replace approved work or unnecessarily
  regenerate accepted art. Obtain explicit reference approval before production
  art and explicit asset approval before promotion. Keep fixtures visibly
  temporary and outside production imports.
- Add regression tests with fixes. From a clean install run npm run check
  before release. Inspect CI for the exact candidate and ensure the staged
  output matches its build. Stop promotion on any failure. Never describe
  skipped, unavailable or unexecuted checks as passed.
- Work on develop or a topic branch. Follow docs/DEVELOPMENT_WORKFLOW.md for
  release staging, main promotion and rollback. Never force-push stable history,
  move release tags or promote untested files. Confirm the prior stable tag.
- At meaningful checkpoints update DEVELOPMENT_STATE.md with completed work,
  evidence, limitations, pending steps and next milestone. Keep CHANGELOG.md
  and relevant guides current. Distinguish local verification, remote CI,
  staging, tagging and a verified live deployment.

## Permanent environmental guidance

- Read docs/ENVIRONMENTAL_ECOLOGY.md, docs/SPECIES_CATALOG.md and
  docs/WORLD_GENERATION.md alongside the art bible. Keep regional research,
  stylized scale and placement weights distinct. Verify species claims before
  naming cutouts. Avoid uniform seasonal changes across evergreens.
- Preserve the approved v0.0.2 grass and v0.0.3 earth bytes. Owner approval
  of a reference sheet is separate from acceptance of its rendered sprites.
- Maintain ground pivots, separate canopy alpha, small obstacle footprints,
  bounded caches and localized queries. Keep the underlying meadow intact.
  Compare multiple seeds, all zooms and hidden layers in the actual browser.
  Record physical device coverage separately from emulation. Save meaningful
  verified checkpoints so recovery never requires regenerating approved art.
- Preserve the approved v0.0.4.1 woodland and its original 120 × 80 sites.
  Read docs/COAST.md before editing the east. Keep the six source sheets
  intact. Candidate cutouts still require owner approval. Check submerged
  silhouettes below tint and dry tips above, paused and moving surf,
  world-space chunk joins, relative depth and habitat across seeds.
  Record new-view latency separately from pan timings. Keep the water
  clock shared and avoid updates on invisible tiles.
- Preserve the approved v0.0.5 coast. For the meadow, read docs/HOMESTEAD.md.
  Honor the owner's private reference-pack decision. Never publish the ten
  originals, their archive or a branch containing them in history. Keep
  derivatives, metadata and checksums separate. Use the registered pivot
  and reserve access independently of the roof. Reset temporary studies
  when comparing the canonical property. Preserve the owner's separate
  treatment of practical proficiency, mentorship and progression.

## Interiors

Preserve the approved v0.0.8 exterior and its stable save keys. Read
docs/SETTLING_IN.md for the interior coordinate system and journal v2.
Keep all eleven concept boards, their checksums and private archives out
of Git and deploy artifacts. Only the independent production atlas ships.
Validate both UI paths and reload a version one fixture when changing
inventory or housing. Keep all supported arrangements connected to their
doorway. A packed container retains its ID and contents.

## Agriculture

Read docs/AGRICULTURE.md before changing growth, placement or the v3
journal. Preserve the v0.0.9 structures, harvested IDs, furniture and
container contents. Keep original farming references and checksums
private. Change the original production master only for requested art
changes. Avoid offline growth and use the same action validation on
desktop and touch. Keep development stock and controlled time out of
the public build. Challenge transactions, overhang and reload behavior
in actual gameplay. The owner makes final art and balance decisions.
