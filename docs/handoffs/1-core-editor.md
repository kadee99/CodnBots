# Handoff — Issue #1: Core editor and curriculum flows

## Owner and status

- **Owner / GitHub handle:** Hassan / `@hghazi24`
- **Branch:** `feat/1-core-editor`
- **Status:** In progress
- **Related issue / requirement:** [Issue #1 — Complete and test lecture editing flows](https://github.com/kadee99/CondBots/issues/1)
- **Last updated (date/time):** 2026-11-30

## What is done

- Moved lecture-update logic into a tested domain helper that only changes the lecture belonging to the selected grade and subject; missing IDs leave the workspace untouched.
- Fixed forward block reordering so the dragged block is placed before the target, with immutable helpers and bounds checks for both block and section moves.
- Refreshes a lecture's `updatedAt` timestamp after block/section reorder and asset insertion.
- Ties each AI draft to its originating grade, subject, lecture, and section. Insertion is disabled after navigating elsewhere and writes only to the original section.
- Replaced duplicate “add subject” controls for empty grades with one clear first-subject action.
- Added nested workspace validation and tests for local storage reload/order retention, corrupted data, and surfaced storage write failures. Invalid saved data is preserved on first load instead of being silently overwritten by starter data.
- Added focused tests ensuring the new lecture skeleton contains only section placeholders, not generated topic content, and reviewed drafts are appended only to their target section.

## Exact current state

- **Files or components changed:** `src/App.tsx`, `src/domain.ts`, `src/domain.test.ts`, `src/storage.ts`, `src/storage.test.ts`, `docs/handoffs/1-core-editor.md`
- **Behavior that works now:** Existing curriculum creation/navigation, section selection/editing, supported block types, image/snapshot insertion, and browser-local autosave are retained. Ordered sections and blocks persist in the storage round trip.
- **Behavior not yet complete:** A full browser scenario creating a lecture, editing it, reordering content, refreshing, and inspecting the restored saved state has not been executed.

## Checks run

- **Commands / tests:** `npm test`; `npm run lint`; `npm run build`; `git diff --check`
- **Results:** 29 tests passed across 4 files; lint passed with no warnings; TypeScript check and production build passed; `git diff --check` passed.
- **Manual or browser checks:** App launched in demo mode and returned HTTP 200 at `http://localhost:5173/`. Full create/edit/reorder/reload browser scenario pending.

## Decisions and context

- Reorder behavior remains within the selected section and uses move-before-target semantics.
- Storage remains browser-local; this does not add cloud or multi-user persistence.
- Latest `main` baseline passed 20 tests, lint, and build before changes.

## Open questions or blockers

- **Blocker:** Full browser acceptance and successful branch push/PR creation remain unverified.
- **Who can resolve it:** Project lead/repository owner if repository write access is unavailable.

## Next concrete step

1. Run the full browser create/edit/reorder/refresh acceptance journey, then open a PR to `main` linking issue #1 and this handoff.

## How the next contributor can continue

- Setup or test data needed: Use the repository's Node.js 24+ and npm toolchain.
- Where to start: `src/App.tsx`, `src/domain.ts`, and `src/storage.ts`.
- Expected result: Create a lecture under the selected subject; edit and reorder its sections and blocks; refresh; confirm both selection and saved order are retained.
