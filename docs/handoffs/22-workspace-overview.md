# Handoff — issue #22: local workspace overview

## Owner and status
- Owner: @kadee99
- Branch: `lead/application-entry-preview`; draft PR #21.
- Status: implementation preview; tests passed; final visual approval pending.
- Related: #22, #20, parent #5.
- Last updated: 2026-12-07.

## What is done
- Read-only overview of actual local curriculum at /workspace, including counts, sorted lecture list, search, grade filters and empty/error states.
- Deep links validate the requested grade/subject/lecture hierarchy. Unavailable target falls back with an explicit notice. Default / editor selection retained.
- Studio return control replaces the inactive demo avatar; disabled while saving, generating, or holding a draft or unsent prompt. It is not a general browser-unload protection mechanism.
- Dashboard reads and projects existing data only; malformed data produces an error and no editor link. No new account/provider/storage dependency.

## Exact current state
- Files: src/WorkspaceDashboard.tsx, src/workspace-dashboard.css, src/workspace-overview.ts and tests, src/entry-route.ts and tests, src/main.tsx, src/Welcome.tsx, src/App.tsx (selection + return control), entry acceptance workflow/script, handoffs.
- Run npm ci and npm run dev, open /welcome or /workspace. / opens existing editor.
- No shared persistence, account roles, migration, production auth, complete storage recovery, platform import or final visual approval.

## Checks run
- At `92a20e45`, [quality gate 47867637431](https://github.com/kadee99/CondBots/actions/runs/47867637431) passed npm ci (0 reported vulnerabilities), npm run lint (0 warnings/errors), npm test (56/56 across 7 files), npm run build. [Browser run 47867637399](https://github.com/kadee99/CondBots/actions/runs/47867637399) failed to locate the exact accessible Grade label. Added explicit aria-label, preserved the exact browser assertion and added mobile-visible workspace entry. At `41d5969f`, `npm ci` passed (0 reported vulnerabilities), `npm run lint` passed (0 warnings/errors), `npm test` passed (62/62 across 8 files), `npm run build` passed in [quality gate 47880635984](https://github.com/kadee99/CondBots/actions/runs/47880635984). [Browser acceptance 47880636044](https://github.com/kadee99/CondBots/actions/runs/47880636044) passed all ten logged checks: entry and dashboard journeys at 1440/1024/390/320px, exact lecture link and return, actual saved edit and reopen, unsent-prompt navigation guard, versioned backup matching saved workspace, stale-link fallback, empty workspace and exact unreadable-text download without storage writes. No live AI, account or shared persistence test. Screenshot artifacts captured; not visually inspected in this increment.

## Decisions and context
- Read-only overview uses current seed for fresh browsers and saved local data otherwise. No fabricated analytics or progress metrics.
- Local data validation here is only a defensive read projection. Core-editor storage recovery remains separate (PR #16); do not interpret this as a repair or production data safety guarantee.
- Separate entry branch preserves independent frontend candidates. Integrate navigation with chosen Studio after approval.

## Open questions or blockers
- #5 organization/platform identity, permissions, database and media contracts, official kit/export and AI decisions.
- Comprehensive accessibility, browser-unload safety, storage-capacity testing and final frontend approval remain pending.

## Next concrete step
1. Implementation CI and browser tests passed; inspect captured desktop/mobile dashboard during final visual review.
2. Resolve actual account/platform boundaries under #5 before building real sign-in and persistence.

## How the next contributor can continue
- Use workspace-overview.ts for pure selection/projection helpers; maintain exact ID links and keep dashboard read-only.
- Preserve root editor fallback and both independent frontend branches.
