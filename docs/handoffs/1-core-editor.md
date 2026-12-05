# Handoff — Issue #1: Core editor and curriculum flows

## Owner and status

- **Owner / GitHub handle:** Hassan / `@hghazi24`
- **Branch:** `feat/1-core-editor`
- **Status:** Ready for review
- **Related issue / requirement:** [Issue #1 — Complete and test lecture editing flows](https://github.com/kadee99/CondBots/issues/1)
- **Last updated (date/time):** 2026-12-05

## What is done

- Moved lecture-update logic into a tested domain helper that only changes the lecture belonging to the selected grade and subject; missing IDs leave the workspace untouched.
- Fixed forward block reordering so the dragged block is placed before the target, with immutable helpers and bounds checks for both block and section moves.
- Refreshes a lecture's `updatedAt` timestamp after block/section reorder and asset insertion.
- Ties each AI draft to its originating grade, subject, lecture, and section. Insertion is disabled after navigating elsewhere and writes only to the original section.
- Replaced duplicate “add subject” controls for empty grades with one clear first-subject action.
- Added nested workspace validation and tests for local storage reload/order retention, corrupted data, and surfaced storage write failures. Invalid saved data is preserved on first load instead of being silently overwritten by starter data.
- Added focused tests ensuring the new lecture skeleton contains only section placeholders, not generated topic content, and reviewed drafts are appended only to their target section.
- Integrated the latest `main` export/media contract updates without removing the core-editor changes.

## Exact current state

- **Files or components changed:** `src/App.tsx`, `src/domain.ts`, `src/domain.test.ts`, `src/storage.ts`, `src/storage.test.ts`, `docs/handoffs/1-core-editor.md`
- **Behavior that works now:** Existing curriculum creation/navigation, section selection/editing, supported block types, image/snapshot insertion, and browser-local autosave are retained. Ordered sections and blocks persist in the storage round trip.
- **Behavior not yet complete:** This remains a browser-local demo. Shared persistence, authentication, and cloud recovery are outside issue #1.

## Checks run

- **Commands / tests:** `npm test`; `npm run lint`; `npm run build`; `git diff --check`
- **Results:** After syncing with `main`, `npm test` passed (30 tests across 4 files), `npm run lint` passed, `npm run build` passed, and `git diff --check` passed. The previous PR head's GitHub Quality gate passed; a new run is expected for the updated head.
- **Manual or browser checks:** The project lead independently verified the issue #1 browser journey: create a Robotics lecture; edit its title, section, and text; add and reorder a heading block; add and reorder a section; refresh; and confirm the content and order persist.

## Decisions and context

- Reorder behavior remains within the selected section and uses move-before-target semantics.
- Storage remains browser-local; this does not add cloud or multi-user persistence.
- Latest `main` baseline passed 20 tests, lint, and build before changes.

## Open questions or blockers

- **Blocker:** PR #16 needs a fresh passing Quality gate after this branch update and the project lead's final review.
- **Who can resolve it:** GitHub Actions / project lead.

## Next concrete step

1. Review the final diff and PR description, then ask the project lead to confirm the new Quality gate and merge PR #16.

## How the next contributor can continue

- Setup or test data needed: Use the repository's Node.js 24+ and npm toolchain.
- Where to start: `src/App.tsx`, `src/domain.ts`, and `src/storage.ts`.
- Expected result: Create a lecture under the selected subject; edit and reorder its sections and blocks; refresh; confirm both selection and saved order are retained.
