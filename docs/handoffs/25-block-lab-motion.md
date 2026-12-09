# Handoff — issue #25: Block Lab and motion landing

## Owner and status
- @kadee99; lead/unified-app-preview; draft #24. Initial implementation and local program files verified; lecture snapshot increment pending CI.
- Related #25, #17, #21. Date 2026-12-08.

## What is done
- Studio asset library now explicitly loads the saved Block Lab program, validates and simulates it, previews paginated static program blocks (10 per image) with the full computed path and final position, and inserts a JPEG workspace snapshot with an editable caption into the selected section. No lecture schema change; no live execution in exported lectures. Only saved programs, not unsaved editor drafts, are captured. Missing/invalid/unbounded programs rejected. Source program remains unchanged.
- Explicit local program save and automatic reopen, versioned JSON import with preview/confirmation, cancel and malformed-file handling. Drafts may be structurally incomplete; execution validation remains separate. One local save per browser; best-effort stale-tab guard, unreadable-data preservation and raw recovery download. Unsaved-change browser navigation warning. Program backup separate from lecture workspace backup. No server upload or new dependencies.
- /block-lab: visual command palette, draggable/reorderable block list, repeat and if-clear groups, forward/turn/wait, bounded deterministic grid interpreter, run/step/stop/reset, active block/position feedback, JSON download. Accessible keyboard reorder controls. Navigation from welcome, dashboard and Studio.
- Original animated landing typography, staged robot assembly reveal, scroll-driven chapter/robot movement where supported, responsive reduced-motion fallback. Inspired by motion storytelling rather than copied assets.
- No additional runtime dependencies. Simulator does not control hardware, execute arbitrary code, implement the organization's actual block platform. Program JSON is a separate preview format; program import supported; static lecture snapshot insertion now supported.

## Exact current state
- src/RobotLab.tsx, robot-lab.css, robot-program.ts/test.ts; app entry and nav, Welcome.tsx, welcome.css; entry browser tests.
- npm ci; npm run dev; /block-lab and / for preview.

## Checks run
- Initial head e5e3f7dd: npm ci (0 reported vulnerabilities), npm run lint, npm test (80/80), npm run build, application entry and Studio browser suites all passed (47907966332, 47907966380, 47907966357). Local program files at dcf68a30 passed npm ci (0 reported vulnerabilities), lint, 86/86 tests, build, 15 entry checks and 13 Studio checks (48118422635, 48118422560, 48118422553). Snapshot e0e48bd6: 91/91 tests and both browser suites passed (48126501631, 48126501581, 48126501564).

## Decisions and context
- User explicitly requested executable block coding and richer landing motion. Grid model chosen as local safe prototype, no actual device or platform assumptions.
- No main merge, no visual signoff. No external assets, dependencies or accounts.

## Open questions or blockers
- Official kit, block API, export contract, auth and database still unresolved. Real hardware simulator and production integration not established.

## Next concrete step
- Verify new snapshot CI and review actual browser screenshots. Confirm platform contract before hardware integration and final export.

## How the next contributor can continue
- Keep interpreter bounded and pure. Add actual kit adapter only after contract approval; preserve separate teaching plates.

- Connected workflow: from Studio, Block Lab retains the source section; Save & preview checks the program, exact destination and local save before returning to that section's snapshot preview. Explicit insertion remains required. Shared navigation and guided lesson creation documented in 6-unified-app-preview.md. New CI pending.

## Expanded missions and technical landing (2026-12-09)
- User tested the preview and requested more technical motion, harder arenas and commands. Five arenas: original training floor, warehouse inventory (8x8), disaster survey (9x9), precision agriculture (10x10), industrial inspection (11x11). Four missions require all distinct checkpoints scanned, final dock and no blocked movement. Static obstacles and bounded idealized grid, not actual robotics physics or field operations. Four deterministic solution tests verify solvability. Added reverse, turn-around, bounded while-clear, if-blocked, if-checkpoint, scan and stop. Playback speed and mission feedback; arena change resets trace but preserves blocks.
- Optional arenaId in existing v1 JSON; old files default to practice. Save/import, simulator, lecture snapshots use same arena and computed mission status. Existing one-local-save limitation remains; no hardware API.
- Original large animated SVG rover assembly, signal sweep, annotated sensor/controller/drive sequence, replay and three small signal/program/navigation animations. Responsive and reduced-motion support, no external assets. Concept model, not live telemetry. No final visual approval.
- Prior unified head 3e7edf76: quality, Studio, entry workflows passed (48128395692, 48128395686, 48128395761). New mission and landing quality/browser checks pending. No main merge or teammate changes.

- Main assembly animation is paused until its stage enters the viewport (IntersectionObserver), with manual replay and reduced-motion static fallback. Intermediate arena-only head a0020beb: npm ci (0 reported vulnerabilities), lint (0 warnings/errors), 100/100 tests across 13 files and build; both existing browser suites passed (48321094711, 48321094649, 48321094790). New expanded browser assertions and landing motion awaiting final-head CI.

## Teacher creation toolkit (2026-12-09)
- 20 commands (six new cardinal heading / dock and checkpoint condition commands), seven ready-made programs with all four mission solutions tested. Custom arena designer 6–12 cells, named arena, heading, paint obstacle/checkpoint/start/dock/erase, max 12 checkpoints, reachability and overlap checks. Selected custom arena is embedded in saved program JSON and lecture snapshots. One saved program/custom arena at a time; no shared arena library or physical control.
- Landing hero continuous radar rotation, scanning line, robot float and signal pulse from initial render, pause/resume and reduced-motion. No external assets.
- Slide design toolkit adds 18 ready teaching graphics, 10 configurable layouts, three themes, editable labels before raster insertion, 8 editable lesson-block templates. Uses existing image and text block export; no new schema. Not free-position slide design or editable vector export. Existing 35 robotics diagrams preserved.
- Previous head 05364538 passed all three workflows. New test runs pending. No main/teammate changes or final visual approval.
