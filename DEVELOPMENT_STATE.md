# Driftwood development state

## v0.0.1 · Foundation · 2026-12-17

| Checkpoint | Evidence |
| --- | --- |
| Prior main | 4fc66b3, initial README and Node ignore rules |
| First implementation | 16f032d on develop, [GitHub validation passed](https://github.com/WhiteMonsterEX/Driftwood/actions/runs/50108217621) |
| Release preparation | Editable entry moved to web/ for branch-based Pages. All 16 local tests passed again under /Driftwood/. |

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

The original site published the README from main. The connector has no Pages
settings operation and the browser was signed out. Keep the existing source.
Use the tested release-branch snapshot and the release procedure in
[DEVELOPMENT_WORKFLOW](docs/DEVELOPMENT_WORKFLOW.md). The staged commit,
tag and live checks are recorded by GitHub. To resume, inspect
[release runs](https://github.com/WhiteMonsterEX/Driftwood/actions/workflows/foundation.yml),
the release/v0.0.1 head, main and tag v0.0.1. If staging or publication is
incomplete, finish the first missing gate. Never repeat a completed release.

## Pending decision

The owner must approve the visual reference before production artwork.
The next milestone is a visual review and a separate scope decision.
Stop development at v0.0.1.
