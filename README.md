# Driftwood

**Small world. Rich atmosphere. Meaningful progression.**

Driftwood is an original browser RPG about reclaiming an overgrown coastal
homestead. The long-term setting connects woodland, wild meadows and shoreline
to a small town along a worn path.

[Open the grass preview](https://whitemonsterex.github.io/Driftwood/) ·
[Development state](DEVELOPMENT_STATE.md) · [Change log](CHANGELOG.md)

## v0.0.2 · Grass integration test

Inspect the same 20 × 20 patch on every visit. Four weighted grass textures
sit below an independent layer of five tufts and five flowers. All 14 supplied
assets remain candidates pending visual review. This is a rendering study
without gameplay or a production map.

| Action | Control |
| --- | --- |
| Pan | Drag with mouse or touch, or use arrows or WASD |
| Center | Target button or Home |
| Zoom | 1× through 4× buttons or − and + |
| Inspect seams | Hide plants with the eye button and set Grid to 0% |
| Adjust grid | 0–40% slider, initially 7%. Arrow keys adjust a focused slider. |
| Edit one plant | Click or tap it, then choose a replacement or Remove |
| Restore | Undo in reverse order. Reload to reset the entire study. |

### Run locally

Use Node 24, npm, Python 3.12 and a virtual environment. From the project root
run the following commands. On Windows, activate the environment with
`.venv\Scripts\Activate.ps1` in PowerShell instead of the source command.

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
npx playwright install chromium --only-shell
npm run dev
```

Open [the preview](http://localhost:5173/Driftwood/) or
[the asset lab](http://localhost:5173/Driftwood/?lab). Use the port printed by
Vite if different. The lab exists only in development. It compares frames of
one synthetic marker with a third overlapping copy for depth inspection.

| Shortcut | Lab control |
| --- | --- |
| G / A / B | Toggle tile grid, contact points or sample collision footprints |
| P / L | Preview the two frames or compare a dusk overlay |
| D | Move the overlapping sample behind or in front |
| − / + | Step through 1×, 2×, 3×, 4×, 6× and 8× |

All controls also accept touch. Stop the dev server before running
`npm run check`. This runs strict type checks, lint, unit tests, Python tests,
asset validation, a production build and desktop and mobile Chromium checks.
The test servers reserve ports 5173 and 4173. Use `npm run preview` to inspect
an existing build locally.

### Project guides

- [Contributor instructions](AGENTS.md) and [architecture](docs/ARCHITECTURE.md)
- [Art bible](docs/ART_BIBLE.md) and [asset pipeline](docs/ASSET_PIPELINE.md)
- [Release workflow and rollback](docs/DEVELOPMENT_WORKFLOW.md)
- [Roadmap](docs/ROADMAP.md)
