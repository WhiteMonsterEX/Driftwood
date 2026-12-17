# Driftwood development state

## v0.0.1 · Foundation · 2026-12-17

Started from main at 4fc66b3. The first implementation checkpoint contains the
Phaser preview, development-only asset lab, strict TypeScript, locked npm
dependencies, Pillow processing, local checks and a proposed GitHub Actions gate.
No approved assets, map or gameplay exist.

The standard Playwright browser download returned HTTP 403 in the workspace.
Local browser checks use Chromium 158 via CHROMIUM_PATH. Initial testing found a
stale portrait canvas after rotation. Explicitly matching the canvas to its
parent corrected the 375 × 740 to 740 × 375 reproduction.

Pending checkpoint work includes verification of remote Actions, documentation
and Pages status. Resume from develop. The next milestone requires a separate
owner decision on the visual reference. Do not start production art.
