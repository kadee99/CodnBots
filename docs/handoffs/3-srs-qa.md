# Handoff — Issue #3: SRS and QA Traceability

## Owner and status

- **Owner / GitHub handle:** Maryam Ateeq / `@maryamateeq`
- **Branch:** `docs/3-srs-test-matrix`
- **Status:** In progress — documentation revised; local automated and manual verification still required
- **Related issue:** [#3 — Trace PRD requirements and regression tests](https://github.com/kadee99/CodnBots/issues/3)
- **Last updated:** 20 December 2026

## What is done

- Reviewed the supplied five-page *CodnBots AI Lecture Generation Tool — Product Requirement Document*, Version 1.0 (Draft).
- Reviewed repository README, team work plan, lead product-scope notes, export/media boundary notes, domain model/tests, storage module, app entry, and server AI/API implementation.
- Reworked `docs/SRS.md` to separate PRD requirements from current demo behavior and wider full-app direction.
- Added stable functional requirement IDs (FR-001–FR-016) and non-functional requirement IDs (NFR-001–NFR-009).
- Mapped all 13 PRD Definition of Done items to SRS requirements and test cases in `docs/test-matrix.md`.
- Added reproducible manual acceptance cases, existing automated test references, desktop/mobile/keyboard/accessibility checks, and a regression checklist.
- Explicitly documented current demo boundaries: browser localStorage is not cloud persistence; demo AI is not a live provider response; current JSON export is not yet platform-validated; workspace snippets are static captures.
- Kept authentication, landing pages, cloud accounts, and multi-user collaboration out of the supplied module PRD acceptance scope.

## Exact current state

### Files updated
- `docs/SRS.md`
- `docs/test-matrix.md`
- `docs/handoffs/3-srs-qa.md`

### Evidence reviewed
- `README.md`
- `docs/team-work-plan.md`
- `docs/lead-product-scope.md`
- `docs/lead-export-media-contract.md`
- `src/domain.ts`
- `src/domain.test.ts`
- `src/storage.ts`
- `src/App.tsx`
- `server/app.mjs`
- `server/ai-provider.mjs`
- `server/app.test.mjs`
- `server/ai-provider.test.mjs`
- `server/generation-limits.test.mjs`

### Behavior status
Code evidence exists for the curriculum model, topic skeleton creation, AI context construction, demo/live provider adapter, export generation, and browser-local autosave. The documentation does not claim that all these behaviors have passed manual browser acceptance.

## Checks run

- **Source/document review:** completed against the files listed above.
- **Automated tests:** not run in this documentation-editing session.
- **Lint:** not run in this documentation-editing session.
- **Build:** not run in this documentation-editing session.
- **Manual desktop/mobile/keyboard checks:** not run in this documentation-editing session.
- **Platform export import and live workspace capture:** not verified; external dependencies.

Run the commands below locally and add the exact results before requesting final review:

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

## Decisions and context

- The five-page PRD is the source of the 13 DoD items in the test matrix.
- The current demo's JSON export is not assumed to be the production CodnBots import format.
- The current demo's localStorage behavior must not be described as shared/cloud persistence.
- AI context and prompt instructions support repetition avoidance and grade-level adaptation, but cannot guarantee perfect output; content-quality evaluation is still required.
- PRs #30 and #31 are duplicate uploads of the same `CodenBots SRS.pdf` file, not completed issue #3 documentation PRs. This branch contains the actual SRS, test matrix, and handoff deliverables. The duplicate PRs should be reviewed/closed by the project lead; they are not used as the issue #3 delivery.

## Open questions / blockers

1. Confirm whether predefined skeleton hint text satisfies the PRD's placeholder requirement.
2. Obtain the authoritative production export schema and a validator or sample import fixture.
3. Confirm the live parallel-workspace capture contract.
4. Confirm supported browsers/devices and the required accessibility target.
5. Confirm empty-placeholder export behavior and previous-lecture context ordering.

## Next concrete step

1. On the local machine, switch to this branch and pull the latest remote documentation changes.
2. Run `npm.cmd ci`, `npm.cmd test`, `npm.cmd run lint`, and `npm.cmd run build`; send the terminal output if any command fails.
3. Perform the manual tests marked pending in `docs/test-matrix.md`, recording actual results rather than assumed passes.
4. Commit/push any local handoff result updates and open one PR to `main` linking Issue #3.

## How the next contributor can continue

- Start with `docs/test-matrix.md`, Sections 2–8.
- Use the existing starter workspace and demo mode for reproducible local checks.
- Coordinate live workspace and platform export questions with the project lead.
- Do not modify application implementation as part of this documentation-only issue unless the team explicitly approves a separate implementation issue.
