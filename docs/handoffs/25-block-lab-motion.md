# Handoff — issue #25: Block Lab and motion landing

## Owner and status
- @kadee99; lead/unified-app-preview; draft #24. Initial implementation verified; program files increment pending CI.
- Related #25, #17, #21. Date 2026-12-08.

## What is done
- Explicit local program save and automatic reopen, versioned JSON import with preview/confirmation, cancel and malformed-file handling. Drafts may be structurally incomplete; execution validation remains separate. One local save per browser; best-effort stale-tab guard, unreadable-data preservation and raw recovery download. Unsaved-change browser navigation warning. Program backup separate from lecture workspace backup. No server upload or new dependencies.
- /block-lab: visual command palette, draggable/reorderable block list, repeat and if-clear groups, forward/turn/wait, bounded deterministic grid interpreter, run/step/stop/reset, active block/position feedback, JSON download. Accessible keyboard reorder controls. Navigation from welcome, dashboard and Studio.
- Original animated landing typography, staged robot assembly reveal, scroll-driven chapter/robot movement where supported, responsive reduced-motion fallback. Inspired by motion storytelling rather than copied assets.
- No additional runtime dependencies. Simulator does not control hardware, execute arbitrary code, implement the organization's actual block platform. Program JSON is a separate preview format; program import now supported, but no insertion into lectures yet.

## Exact current state
- src/RobotLab.tsx, robot-lab.css, robot-program.ts/test.ts; app entry and nav, Welcome.tsx, welcome.css; entry browser tests.
- npm ci; npm run dev; /block-lab and / for preview.

## Checks run
- Initial head e5e3f7dd: npm ci (0 reported vulnerabilities), npm run lint, npm test (80/80), npm run build, application entry and Studio browser suites all passed (47907966332, 47907966380, 47907966357). New local-program-file increment CI pending.

## Decisions and context
- User explicitly requested executable block coding and richer landing motion. Grid model chosen as local safe prototype, no actual device or platform assumptions.
- No main merge, no visual signoff. No external assets, dependencies or accounts.

## Open questions or blockers
- Official kit, block API, export contract, auth and database still unresolved. Real hardware simulator and production integration not established.

## Next concrete step
- Verify combined CI and review actual browser screenshots. Confirm platform contract before hardware integration and final export.

## How the next contributor can continue
- Keep interpreter bounded and pure. Add actual kit adapter only after contract approval; preserve separate teaching plates.
