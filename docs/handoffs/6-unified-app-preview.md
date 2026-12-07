# Handoff — lead: unified application preview

## Owner and status
- Owner: @kadee99
- Branch: lead/unified-app-preview
- Status: combined review preview, CI pending; not approved or merged.
- Related: #5, #6, #17, #21, #22, #23.
- Last updated: 2026-12-08.

## What is done
- Combined tested heads of #17 (542d7338) and #21 (cf3560de) with a two-parent commit. Retained redesigned Field Studio and all 35 teaching diagrams; carried entry, dashboard, backup and inspection code.
- Homepage / and /welcome show landing; /workspace shows curriculum index; /studio shows redesigned editor. Exact lecture links target /studio. Studio has guarded workspace return.
- Kept both candidate branches unchanged; no main merge, final frontend decision or deployment.

## Exact current state
- Run git fetch origin, git switch --track origin/lead/unified-app-preview, npm ci, npm run dev. Open Vite's printed URL at root.
- Existing browser-local storage uses same origin/key. Back up before switching. No reset or migration.
- Files from both source PRs retained; integration changes App.tsx, fieldbook.css, entry-route.ts/test, Welcome.tsx, WorkspaceDashboard.tsx, workspace-overview.ts/test, browser acceptance scripts and this handoff. Other handoffs describe their source branches' older routes.

## Checks run
- Both source heads passed their quality and browser checks. Combined checks pending.

## Decisions and context
- Lead requested a unified preview after seeing the old editor on entry branch. Root homepage is intentional in this preview only. Direct editor is /studio.
- No final visual approval or production authentication.

## Open questions or blockers
- Account, data ownership, database, hardware and export contracts remain unconfirmed. No live AI or official full-syllabus verification.
- Core-editor recovery and PR #16 remain separate.

## Next concrete step
- Verify combined quality and both browser acceptance suites; lead can inspect all three pages on one branch.

## How the next contributor can continue
- Preserve original PRs for independent comparison. Resolve final integration and main merge separately.
