# Handoff — issue #6: export and media integration readiness

## Owner and status

- **Owner / GitHub handle:** `@kadee99`
- **Branch:** `lead/export-media-contract`
- **Status:** Ready for review
- **Related issue / requirement:** Lead checklist #6
- **Last updated (date/time):** 2026-11-27

## What is done

- Documented the current demo JSON export fields, filename, and embedded media behavior in `docs/lead-export-media-contract.md`.
- Added a focused domain test proving image/snapshot data in lecture blocks survives into the current export object.
- Updated the screen-capture cleanup path so acquired display tracks are stopped on success and processing failures.
- Linked the contract note from the README and kept the distinction between the demo format and an unconfirmed platform contract explicit.

## Exact current state

- **Files or components changed:** `src/App.tsx`, `src/domain.test.ts`, `README.md`, `docs/lead-export-media-contract.md`, this handoff.
- **Behavior that works now:** Current demo exports JSON with embedded media block sources; screen-capture streams are released if processing fails.
- **Behavior not yet complete:** The CodnBots platform schema, final file format, import validator, and production media-storage rules have not been provided or verified.

## Checks run

- **Commands / tests:** `npm test`, `npm run lint`, `npm run build`, `git diff --check`
- **Results:** 21 tests passed across 3 files; lint passed; type-check/build passed; diff check passed.
- **Manual or browser checks:** Simulated a workspace-capture processing failure in the running browser; the UI showed the expected error and the mock video track ended.

## Decisions and context

- Do not change the export schema or claim platform compatibility until the platform owner provides an authoritative sample/schema and import test path.
- The repository did not contain a platform-owned schema, export example, API contract, or PRD file at review time.

## Open questions or blockers

- **Blocker:** Need the platform's authoritative export schema/example, media packaging/storage policy, limits, and import validation behavior.
- **Who can resolve it:** CodnBots platform owner/teacher; the project lead coordinates confirmation.

## Next concrete step

1. Obtain and validate a platform-owned example/schema, then add a compatibility test before changing the current export contract.

## How the next contributor can continue

- Setup or test data needed: Approved platform schema or sanitized valid export fixture; no credentials required for the local tests.
- Where to start: `docs/lead-export-media-contract.md`.
- Expected result: A tested platform-compatible export and explicit, verified media handling—not an assumed conversion of the current demo JSON.
