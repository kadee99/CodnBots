# Handoff — issue #23: local workspace backup

## Owner and status
- Owner: @kadee99
- Branch: `lead/application-entry-preview`; draft PR #21.
- Status: implementation preview; CI passed.
- Related: #23, #22, #5.
- Last updated: 2026-12-07.

## What is done
- Read-only backup inspection: bounded 24 MiB input, format/version/metadata and hierarchy validation, duplicate/blank identifier checks, six counts, exact hierarchy lecture-ID overlap, warning for non-inline/unsupported visuals. Never renders imported media, uploads, restores or changes stored content. Preview can be cleared; stale async results ignored. Structure check is not a media integrity/authenticity guarantee. Unit and browser checks pending. Previous documentation head `c5005de5` passed both workflows (47880952245, 47880952254).
- Explicit download of a versioned whole-workspace JSON envelope (format codnbots-workspace-backup, schemaVersion 1.0, exportedAt, source, workspace). Reads current local storage, preserving hierarchy, blocks and embedded media. Distinguishes new sample data from saved empty data.
- Unreadable stored data is preserved as plain text, never repaired or written back. Privacy warning and explicit action; errors do not invent backups.
- Fixed grade filter accessible name and added mobile-visible workspace link.

## Exact current state
- Files: src/workspace-backup.ts and tests, src/storage.ts (export existing key only), src/WorkspaceDashboard.tsx, scoped CSS, src/Welcome.tsx, browser acceptance workflow/script, handoffs.
- /workspace provides download. Read-only inspection only; no import, restore, cloud migration, account system, encryption at rest, or platform-approved export format. Backup may contain private data.

## Checks run
- At `41d5969f`, `npm ci` passed (0 reported vulnerabilities), `npm run lint` passed (0 warnings/errors), `npm test` passed (62/62 across 8 files), `npm run build` passed in [quality gate 47880635984](https://github.com/kadee99/CondBots/actions/runs/47880635984). [Browser acceptance 47880636044](https://github.com/kadee99/CondBots/actions/runs/47880636044) passed all ten logged checks: entry and dashboard journeys at 1440/1024/390/320px, exact lecture link and return, actual saved edit and reopen, unsent-prompt navigation guard, versioned backup matching saved workspace, stale-link fallback, empty workspace and exact unreadable-text download without storage writes. No live AI, account or shared persistence test. Screenshot artifacts captured; not visually inspected in this increment.
- Previous dashboard browser failed on accessible Grade label. Corrected label; same assertion retained.

## Decisions and context
- A portable local backup is the first step toward explicit migration. No automatic upload, deletion or overwrite.
- Reads at click time; backup is saved data, not unsaved drafts. Raw backup is not a validated restore artifact.
- Existing core-editor recovery and production ownership/identity remain separate.

## Open questions or blockers
- Final visual approval; real account/ownership/storage/export contract under #5. No live AI or quota stress validation.
- No restore or cloud import until validation, preview, consent and conflict handling are defined.

## Next concrete step
1. Quality gate and browser acceptance passed; retain evidence for review.
2. Verify the read-only inspection; resolve organization account contracts and define actual restore/conflict semantics before shared persistence.

## How the next contributor can continue
- Use createWorkspaceBackup with a read-only storage reader; do not introduce automatic migration or storage mutation.
- Preserve raw stored text on parse or structural validation errors.
