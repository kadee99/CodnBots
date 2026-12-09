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

## Connected workflow increment
- Shared responsive navigation across home, workspace, Studio and Block Lab, explicit active-page state. Studio page switching respects save/draft/modal guards.
- Landing quick-start cards and dashboard/Studio new-lecture action. Empty curriculum guides grade → subject → lecture; existing curriculum shows the creation destination.
- Studio → Block Lab passes validated grade/subject/lecture/section IDs, Save & preview returns to the exact section and opens the existing snapshot preview. No auto-insertion or arbitrary return URL. Invalid target remains local and explicit.
- Studio validates saved workspace before editing; unreadable data opens recovery guidance and is not autosaved over. No production restore/migration or comprehensive concurrency guarantee.
- Prior snapshot head e0e48bd6: 91/91 tests, quality gate 48126501631, entry 48126501581 and Studio 48126501564 all green. New workflow CI pending. No main merge, teammate branch changes or final visual approval.

## Basic editor management and reliability audit (2026-12-09)
- Selected grade/subject/lecture/section management: rename, deep duplicate (fresh nested IDs), delete with explicit descendant warning and nearest surviving selection. Retains saved library assets; allows empty curriculum and empty lectures. Block keyboard move/duplicate controls, saved-asset removal (keeps embedded copies), discard AI draft, failed-save retry and current-memory workspace download, beforeunload warning. Block Lab preset/clear protects unsaved changes. No production database or full undo history. Prior head bb137eef passed all three workflows (48341224738, 48341224776, 48341224909). New CI pending.

## Selective frontend integration — Shahmeer's contribution (2026-12-09)
- Read-only review of @shahmeer0806's exact branch head 158c59906579a185b05a44c3cd7828e34821f546, src/App.css, src/App.tsx and Issue #2 handoff. The branch is two commits ahead and 16 behind main; no PR or CI runs for that head. His reported local lint/build/20 tests and desktop/mobile verification are not independent evidence. His mobile in-flow AI panel, larger readable controls, visible curriculum creation actions, strong keyboard focus and selected-state contrast are useful ideas.
- Adapted those ideas in Field Studio's active src/fieldbook.css and src/App.tsx. Phone drafting desk now appears after the canvas, with focus/scroll on explicit opening and a return-to-lecture action. Tablet overlay and desktop panel retained. Expanded mobile touch targets, focus rings and active markers; no blue palette replacement, no changes to old App.css or teammate branch. Browser assertions cover inline layout, focus and return.
- Previous head fbca13a3 passed all three workflows (48357380301 quality: npm ci zero reported vulnerabilities, lint 0/0, 112/112 tests, build; 48357380268 Studio, 48357380259 entry). New integration verification pending. Not final visual approval of teammate work. Shahmeer still owns his PR, before/after evidence, tablet/accessibility and final visual QA.
