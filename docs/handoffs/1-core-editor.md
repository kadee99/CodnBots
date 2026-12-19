# Handoff — Issue #1: Core editor and curriculum flows

## Owner and status

- **Owner / GitHub handle:** Hassan / `@hghazi24`
- **Branch:** `feat/1-core-editor`
- **Status:** Ready for review
- **Related issue / requirement:** [Issue #1 — Complete and test lecture editing flows](https://github.com/kadee99/CondBots/issues/1)
- **Last updated (date/time):** 2026-12-14

## What is done

- Moved lecture-update logic into a tested domain helper that only changes the lecture belonging to the selected grade and subject; missing IDs leave the workspace untouched.
- Fixed forward block reordering so the dragged block is placed before its target, and added a drop zone for moving a block to the final position. Both block moves and section moves use immutable helpers with boundary checks.
- Refreshes a lecture's `updatedAt` timestamp after block/section reorder and asset insertion.
- Keeps each AI draft visible across grade, subject, lecture, and section navigation while binding it to its originating target. Insert and Refine stay disabled away from that section and are re-enabled when returning; inserting a draft consumes it.
- Replaced duplicate “add subject” controls for empty grades with one clear first-subject action.
- Added nested workspace validation and tests for local storage reload/order retention, corrupted data (including non-string block types), and surfaced storage write failures. After a failed load, autosave stays blocked and saved data is preserved until the user explicitly confirms replacing it with the workspace shown.
- Added focused tests ensuring the new lecture skeleton contains only section placeholders, not generated topic content, and reviewed drafts are appended only to their target section.
- Integrated the latest `main` baseline without removing the core-editor changes.

## Exact current state

- **Files or components changed:** `src/App.tsx`, `src/domain.ts`, `src/domain.test.ts`, `src/storage.ts`, `src/storage.test.ts`, `docs/handoffs/1-core-editor.md`
- **Behavior that works now:** Existing curriculum creation/navigation, section selection/editing, supported block types, image/snapshot insertion, and browser-local autosave are retained. Ordered sections and blocks persist in the storage round trip.
- **Behavior not yet complete:** This remains a browser-local demo. Shared persistence, authentication, and cloud recovery are outside issue #1.

## Checks run

- **Commands / tests:** `npm test`; `npm run lint`; `npm run build`; `git diff --check`
- **Results:** PR checkout checks passed: 54 tests across 6 files, lint, production build, and `git diff --check`.
- **Manual or browser checks:** The project lead independently verified the issue #1 browser journey: create a Robotics lecture; edit its title, section, and text; add and reorder a heading block; add and reorder a section; refresh; and confirm the content and order persist. A browser check also moved a block to the final position and confirmed the saved order. Generated a demo draft, verified it remains visible while navigating to another section, confirmed Insert and Refine are disabled there, and confirmed both re-enable on return.

## Decisions and context

- Reorder behavior remains within the selected section and uses move-before-target semantics.
- Storage remains browser-local; this does not add cloud or multi-user persistence.
- Latest `main` baseline passed 20 tests, lint, and build before changes.

## Open questions or blockers

- **Blocker:** Hassan's final review of the AI-generated changes and the project lead's approval are still required before merge. The requested code and regression-test changes are implemented; the PR review thread still needs reviewer confirmation.
- **Who can resolve it:** Hassan and the project lead.

## Next concrete step

1. Hassan reviews the complete AI-generated diff and requests the lead's final review; the reviewer confirms the addressed PR thread before merge.

## How the next contributor can continue

- Setup or test data needed: Use the repository's Node.js 24+ and npm toolchain.
- Where to start: `src/App.tsx`, `src/domain.ts`, and `src/storage.ts`.
- Expected result: Create a lecture under the selected subject; edit and reorder its sections and blocks; refresh; confirm both selection and saved order are retained.
