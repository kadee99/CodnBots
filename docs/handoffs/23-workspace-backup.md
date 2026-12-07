# Handoff — issue #23: local workspace backup

## Owner and status
- Owner: @kadee99
- Branch: `lead/application-entry-preview`; draft PR #21.
- Status: implementation preview; CI pending.
- Related: #23, #22, #5.
- Last updated: 2026-12-07.

## What is done
- Explicit download of a versioned whole-workspace JSON envelope (format codnbots-workspace-backup, schemaVersion 1.0, exportedAt, source, workspace). Reads current local storage, preserving hierarchy, blocks and embedded media. Distinguishes new sample data from saved empty data.
- Unreadable stored data is preserved as plain text, never repaired or written back. Privacy warning and explicit action; errors do not invent backups.
- Fixed grade filter accessible name and added mobile-visible workspace link.

## Exact current state
- Files: src/workspace-backup.ts and tests, src/storage.ts (export existing key only), src/WorkspaceDashboard.tsx, scoped CSS, src/Welcome.tsx, browser acceptance workflow/script, handoffs.
- /workspace provides download. No import, restore, cloud migration, account system, encryption at rest, or platform-approved export format. Backup may contain private data.

## Checks run
- Pending: npm ci, npm run lint, npm test, npm run build and python tests/entry_acceptance.py.
- Previous dashboard browser failed on accessible Grade label. Corrected label; same assertion retained.

## Decisions and context
- A portable local backup is the first step toward explicit migration. No automatic upload, deletion or overwrite.
- Reads at click time; backup is saved data, not unsaved drafts. Raw backup is not a validated restore artifact.
- Existing core-editor recovery and production ownership/identity remain separate.

## Open questions or blockers
- Final visual approval; real account/ownership/storage/export contract under #5. No live AI or quota stress validation.
- No restore or cloud import until validation, preview, consent and conflict handling are defined.

## Next concrete step
1. Verify browser acceptance and quality gate.
2. Define migration validation and organization account contracts before shared persistence.

## How the next contributor can continue
- Use createWorkspaceBackup with a read-only storage reader; do not introduce automatic migration or storage mutation.
- Preserve raw stored text on parse or structural validation errors.
