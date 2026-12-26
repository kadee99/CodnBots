# Handoff — Issue #3: SRS and QA Traceability

## Owner and status

- **Owner / GitHub handle:** Maryam Ateeq / `@maryamateeq`
- **Branch:** `docs/3-srs-test-matrix`
- **Status:** Documentation and automated CI verification complete; manual acceptance and external integration checks remain pending
- **Related issue:** [#3 — Trace PRD requirements and regression tests](https://github.com/kadee99/CodnBots/issues/3)
- **Last updated:** 26 December 2026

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
- **GitHub Actions quality gate:** passed on 20 December 2026 for the latest PR #35 merge-candidate commit `a6dcf4f373beaab0a722503225d1ed9adfba8547` (PR head `4646bb37e465e3028f12733e6fc828369b630bce` merged into base `232759b977a7a33c7ad9399bab37b47ffd9b5080`). [View latest workflow run](https://github.com/kadee99/CodnBots/actions/runs/50643442344).
- **Dependency installation (`npm ci`):** passed; 70 packages installed and 0 vulnerabilities reported.
- **Lint (`npm run lint`):** passed; 0 warnings and 0 errors.
- **Automated tests (`npm test`):** passed; 5 test files and 40 tests passed.
- **Production build (`npm run build`):** passed; TypeScript compilation and Vite production build completed successfully.
- **Manual desktop/mobile/keyboard checks:** not run; remain pending.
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

## Source-review findings added during follow-up

- **AI refinement follow-up (PR #36):** The previously identified refinement-prompt defect has been addressed on `fix/maryam-ai-refinement`. `src/ai.ts` now includes the complete existing draft in the refinement prompt, and `src/ai.test.ts` verifies full-draft inclusion and whitespace trimming. PR #36's GitHub Actions quality gate passed on 26 December 2026 (dependency installation, lint, focused tests, and production build). This is separate-branch evidence; it does not prove the fix is included in this documentation branch or PR #35. Browser verification of the full refine-and-insert journey remains pending. This is an application-code change, not part of the documentation-only edits already approved.

- The mobile breakpoint (`max-width: 680px`) hides `.lecture-list`, `.add-lecture-button`, and `.add-subject-link` in `src/App.css`. In the reviewed `src/App.tsx`, no alternate mobile lecture selection/creation control was identified. This is a likely blocker for the mobile lecture workflow; confirm in a real browser before recording UX-002 as pass.
- `createSkeleton()` creates four sections with instructional hint sentences as their initial text blocks. This is documented as a product decision question because the PRD asks for placeholders and the project lead must confirm whether these hints qualify.

## Open questions / blockers

1. Confirm whether predefined skeleton hint text satisfies the PRD's placeholder requirement.
2. Obtain the authoritative production export schema and a validator or sample import fixture.
3. Confirm the live parallel-workspace capture contract.
4. Confirm supported browsers/devices and the required accessibility target.
5. Confirm empty-placeholder export behavior and previous-lecture context ordering.

## Next concrete step

1. Execute TC-008 and TC-009 in a browser on a build that includes PR #36; record whether the full prior draft is sent for refinement and whether the canvas remains unchanged until Insert is selected.
2. Execute the remaining manual cases in `docs/test-matrix.md` and record actual results, especially desktop/mobile, keyboard, image insertion, reorder, autosave/reload, and export.
3. Confirm the production export schema and live parallel-workspace capture contract with the project lead, or keep these items explicitly marked as external dependencies.
4. Complete the desktop, mobile, keyboard, and accessibility checks and update this handoff with observed outcomes. Do not mark unexecuted checks as passed.
5. PR #35's own automated quality gate passed for its recorded merge-candidate commit; PR #36 has a separate passing quality gate for the refinement fix. Keep those evidence records separate.

## How the next contributor can continue

- Start with `docs/test-matrix.md`, Sections 2–8.
- Use the existing starter workspace and demo mode for reproducible local checks.
- Coordinate live workspace and platform export questions with the project lead.
- Do not modify application implementation as part of this documentation-only issue unless the team explicitly approves a separate implementation issue.
