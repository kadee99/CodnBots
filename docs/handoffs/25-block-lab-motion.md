# Handoff — issue #25: Block Lab and motion landing

## Owner and status
- @kadee99; lead/unified-app-preview; draft #24. Implementation pending CI.
- Related #25, #17, #21. Date 2026-12-08.

## What is done
- /block-lab: visual command palette, draggable/reorderable block list, repeat and if-clear groups, forward/turn/wait, bounded deterministic grid interpreter, run/step/stop/reset, active block/position feedback, JSON download. Accessible keyboard reorder controls. Navigation from welcome, dashboard and Studio.
- Original animated landing typography, staged robot assembly reveal, scroll-driven chapter/robot movement where supported, responsive reduced-motion fallback. Inspired by motion storytelling rather than copied assets.
- No additional runtime dependencies. Simulator does not control hardware, execute arbitrary code, persist programs or implement the organization's actual block platform. Program JSON is a separate preview format; no import or insertion into lectures yet.

## Exact current state
- src/RobotLab.tsx, robot-lab.css, robot-program.ts/test.ts; app entry and nav, Welcome.tsx, welcome.css; entry browser tests.
- npm ci; npm run dev; /block-lab and / for preview.

## Checks run
- New CI pending. Existing source combined quality/entry checks passed; Studio acceptance status checked separately.

## Decisions and context
- User explicitly requested executable block coding and richer landing motion. Grid model chosen as local safe prototype, no actual device or platform assumptions.
- No main merge, no visual signoff. No external assets, dependencies or accounts.

## Open questions or blockers
- Official kit, block API, export contract, auth and database still unresolved. Real hardware simulator and production integration not established.

## Next concrete step
- Verify combined CI and review actual browser screenshots. Confirm platform contract before hardware integration and final export.

## How the next contributor can continue
- Keep interpreter bounded and pure. Add actual kit adapter only after contract approval; preserve separate teaching plates.
