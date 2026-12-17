# Driftwood development state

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

Before resuming, inspect the latest [main workflow](https://github.com/WhiteMonsterEX/Driftwood/actions/workflows/foundation.yml?query=branch%3Amain).
Its deploy and verify-pages jobs record publication and byte checks.
If either failed, resume from that gate using the
[release procedure](docs/DEVELOPMENT_WORKFLOW.md). Never retag v0.0.1.

## Pending decision

The owner must approve the visual reference before production artwork.
The next milestone is a visual review and a separate scope decision.
Stop development at v0.0.1.
