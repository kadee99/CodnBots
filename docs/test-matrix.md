# CodnBots — PRD Requirements and QA Test Matrix

## 1. Purpose and status rules

This matrix maps every Definition of Done (DoD) item in the supplied *CodnBots AI Lecture Generation Tool PRD v1.0* to SRS requirement IDs and reproducible test cases. It records existing automated test coverage separately from manual acceptance checks.

**Important:** The current application is a working demo. Browser-local storage is not cloud storage; demo AI is not a live provider response; the JSON export is an initial contract pending platform validation; and workspace captures are static images. A code path or unit test does not prove the complete user journey.

### Status definitions

| Status | Meaning |
|---|---|
| Code evidence present | Related implementation is present in the repository; manual acceptance may still be pending. |
| Automated test exists | A named automated test covers at least part of the behavior. |
| Manual verification pending | A person still needs to execute the stated browser/device steps and record the actual result. |
| External dependency | Verification requires a platform decision, service, credential, or contract not available in this repository. |
| Not verified | No sufficient evidence is available yet. |
| Pass / Fail | Use only after a test has actually been executed and the observed result recorded. |

## 2. PRD Definition of Done traceability

| PRD DoD # | PRD acceptance statement (short form) | SRS requirement(s) | Test case(s) | Current status |
|---|---|---|---|---|
| DOD-01 | Enter a topic and receive a structured empty skeleton with chapters, sections, and placeholders. | FR-002, FR-003 | TC-001, TC-002 | Code evidence present; manual verification pending. Confirm that starter hints count as placeholders. |
| DOD-02 | Canvas renders a live CodnBots-standard preview in real time. | FR-004, NFR-002, NFR-003 | TC-003, TC-004 | Code evidence present; manual verification pending. |
| DOD-03 | Select any section and open its AI prompt panel. | FR-005, FR-006 | TC-005 | Code evidence present; manual verification pending. |
| DOD-04 | AI panel has grade, subject, previous-lecture, and current-lecture context before generation. | FR-007, NFR-006 | TC-006, AT-002 | Context builder and API tests exist; completeness of all subject concepts and browser flow need verification. |
| DOD-05 | Prompt, refine, and insert AI content into any section. | FR-008, FR-009, NFR-001 | TC-007, TC-008, TC-009, AT-007 | The refinement implementation and regression tests are present in PR #36 (`fix/maryam-ai-refinement`): the refinement prompt includes the complete existing draft and trims surrounding whitespace. PR #36's automated quality gate passed. Full browser workflow and explicit-insert behavior remain manual verification items; do not mark the end-to-end requirement passed until TC-008/TC-009 are executed. |
| DOD-06 | Insert a live parallel-workspace snippet at any canvas position. | FR-011 | TC-010 | Static capture/upload path documented; real parallel workspace integration is an external dependency. |
| DOD-07 | Insert uploaded or library images at any position. | FR-012 | TC-011 | Code evidence present; manual upload/library/placement verification pending. |
| DOD-08 | Reorder canvas blocks with drag and drop. | FR-013 | TC-012 | Code evidence present; manual verification pending. |
| DOD-09 | Canvas auto-saves continuously during the session. | FR-014, NFR-005 | TC-013, TC-014 | Browser localStorage autosave code present; reload/failure checks pending. Not cloud persistence. |
| DOD-10 | Export one standardized lecture file regardless of creator. | FR-015, NFR-002, NFR-009 | TC-015, AT-003 | Current JSON export and unit test exist; platform contract validation is an external dependency. |
| DOD-11 | Lecture remains grouped under its subject and grade. | FR-001, FR-016 | TC-016 | Demo data model/export fields present; manual hierarchy checks and platform ID mapping pending. |
| DOD-12 | AI avoids repeating concepts from earlier lectures in the subject. | FR-007, FR-010 | TC-017, AT-002 | Context and prompt instruction exist; quality cannot be guaranteed by prompt text alone. Content-quality evaluation pending. |
| DOD-13 | AI adjusts vocabulary and complexity to the assigned grade. | FR-007, FR-010 | TC-018, AT-002 | Grade context and prompt instruction exist; grade-level content evaluation pending. |

## 3. Reproducible manual acceptance tests

**Common setup:** Use the latest branch under review, install dependencies with `npm ci` when the lockfile is current, and start the application with `npm run dev`. Use a fresh browser profile or clear only the app's test workspace data before tests that require a clean state. Do not use real student data or real provider credentials in test evidence.

| Test ID | Setup | Actions | Expected result | Execution | Status |
|---|---|---|---|---|---|
| TC-001 | Open the app with a grade and subject available. | Select a grade and subject; open lecture creation. | Selected grade and subject are clear and remain the parent of the new lecture. | Manual desktop | Pending |
| TC-002 | Same as TC-001. | Enter a distinct topic and create the lecture. Inspect the initial sections and blocks. | A structured skeleton is created; no complete AI-written lecture appears automatically. Clarify whether predefined hint text is acceptable placeholder content. | Manual desktop | Pending |
| TC-003 | Open a lecture with multiple sections. | Change a section title and edit text in a block. | Canvas reflects the edit without requiring a separate preview refresh. | Manual desktop | Pending |
| TC-004 | Open a lecture. | Inspect typography, color, spacing, and layout; look for user-facing theme customization controls. | Standardized appearance is applied and creator cannot customize output design. | Manual desktop and mobile | Pending |
| TC-005 | Open a lecture containing at least two sections. | Select one section, then select another. | AI panel opens for the selected section and changes its section context when selection changes. | Manual desktop | Pending |
| TC-006 | Use a subject with at least one earlier lecture and a current lecture. | Trigger generation; inspect a safe test request/log or controlled test fixture. | Request context contains grade name/age/scope, subject, prior lecture content, current lecture content, and selected section. No unrelated subject/grade content is included. | Automated context test plus manual flow | Partial coverage; manual pending |
| TC-007 | Run with no provider key configured. | Submit a valid prompt. | A draft is returned with an explicit demo-mode indication; it is not presented as a live AI response. | Manual desktop | Pending |
| TC-008 | Use demo or a configured test provider on a build containing PR #36's refinement fix. | Request a draft; select Refine; inspect the populated prompt and submit it; inspect the revised draft and canvas before inserting. | The refinement request contains the complete prior draft; the revised draft is returned for review; the canvas remains unchanged until Insert is selected. | Automated regression coverage added in PR #36 (`src/ai.test.ts`): verifies complete draft inclusion and whitespace trimming. PR #36 CI passed. Browser execution and explicit-insert observation: Pending. |
| TC-009 | Have a draft ready in one section. | Select Insert and inspect the target section. | Approved draft is inserted into the selected section only; unrelated sections remain unchanged. | Manual desktop | Pending |
| TC-010 | Use an available capture source or screenshot-upload fallback. | Capture a workspace state and insert it between existing blocks; inspect the result. | A static visual block appears at the chosen position. It is not interactive. If no live parallel workspace is available, record the production capture integration as blocked rather than claiming full PRD completion. | Manual; platform integration | External dependency / pending |
| TC-011 | Prepare one valid image and one invalid/unreadable file. | Insert a valid image from upload; repeat using asset library; attempt invalid file. | Valid image appears at the chosen position; invalid file is rejected with a clear message and existing content is preserved. | Manual desktop | Pending |
| TC-012 | Use a section with at least three different blocks. | Drag the last block before the first; then move another block. | Visual order and stored/exported order match the new sequence. | Manual desktop | Pending |
| TC-013 | Edit a lecture block. | Wait for save status to settle; reload the page. | Save indicator reports completion and the edit is restored from the same browser's local storage. This does not demonstrate cloud or cross-device persistence. | Manual desktop | Pending |
| TC-014 | Use browser settings/test harness to make localStorage unavailable or malformed. | Reload with malformed stored data or simulate a storage write failure. | App displays a visible load/save warning and does not silently claim the data was saved. Existing recoverable data is not overwritten without warning. | Manual / controlled test | Pending |
| TC-015 | Create a lecture with text, headings, and media blocks. | Export the lecture; inspect downloaded JSON and compare fields/order with the canvas. | One JSON file is downloaded using the current demo contract; hierarchy, sections, blocks, and fixed appearance marker are present. Do not claim platform import compatibility. | Manual plus automated unit test | Automated partial coverage; manual pending |
| TC-016 | Create or open lectures under different grades and subjects. | Navigate between hierarchy levels; export a lecture from each selected subject. | Lecture appears under the correct subject and grade; exported descriptive hierarchy matches the selected parent. Stable platform IDs remain an open contract question. | Manual desktop | Pending |
| TC-017 | Prepare earlier and current lectures with deliberately overlapping concepts. | Request a draft for the current lecture using a prompt that would otherwise repeat the earlier concept. | Draft should avoid unnecessary repetition and maintain progression. Record the prompt, prior content, draft, and human assessment; one example does not prove a universal guarantee. | Manual content-quality evaluation | Pending |
| TC-018 | Prepare equivalent prompts for at least two grade levels with different learning scopes. | Generate drafts using the same topic and compare vocabulary, sentence complexity, and concept depth against the grade descriptions. | Drafts are suitable for the assigned grade and show an appropriate difference in complexity. Record reviewer and rationale. | Manual content-quality evaluation | Pending |

## 4. Automated test coverage already present in the repository

The following test files exist on the repository's `main` branch. Their existence is code evidence; actual pass/fail results must come from running the commands on the branch under review.

| Automated test ID | Test file / named coverage | What it checks | Related SRS requirements | Coverage boundary |
|---|---|---|---|---|
| AT-001 | `src/domain.test.ts` — creates an empty, structured skeleton | Topic becomes lecture title; sections and blocks are created. | FR-002, FR-003 | Does not test full browser creation flow or confirm placeholder wording. |
| AT-002 | `src/domain.test.ts` — includes curriculum, prior lecture, and active-section context | Context contains grade, subject, previous lecture title, and selected section. | FR-007, FR-010, NFR-006 | Does not prove all subject concepts are represented or that generated content never repeats. |
| AT-003 | `src/domain.test.ts` — export format and embedded media | Export format, fixed appearance marker, section count, and embedded snapshot block preservation. | FR-015, FR-016, NFR-009 | Does not validate against the platform's production schema or import the file. |
| AT-004 | `server/ai-provider.test.mjs` — demo/live provider behavior | Demo mode is labelled; loopback/live provider request path and server-side key use are tested; payload validation, safe errors, invalid/empty responses, and timeout behavior are covered. | FR-008, FR-009, NFR-004, NFR-005, NFR-008 | Does not prove production provider credentials/configuration or browser UX. |
| AT-005 | `server/app.test.mjs` — API routes | Health mode, AI status, generation route, malformed/oversized request handling, method errors, and local provider integration are tested. | FR-008, NFR-004, NFR-005, NFR-008 | Does not test the complete UI journey or real external provider. |
| AT-006 | `server/generation-limits.test.mjs` — generation limits | Request-generation limits and validation behavior. | FR-008, NFR-005 | Does not cover all user-visible failure states. |
| AT-007 | `src/ai.test.ts` on PR #36 — AI refinement prompt | Confirms the refinement prompt contains the complete existing draft and trims surrounding whitespace before submission. | FR-008, FR-009, NFR-001 | Unit-level prompt construction coverage only; does not replace browser verification of the request/response flow or proof that canvas content changes only after Insert. |

## 5. Desktop, mobile, keyboard, and accessibility coverage

| Test ID | Area | Actions | Expected result | Status |
|---|---|---|---|---|
| UX-001 | Desktop layout | Run the full create/edit/AI/media/reorder/export flow at the project's normal desktop viewport. | Controls remain visible, content is readable, and no blocking overlap occurs. | Not run |
| UX-002 | Mobile layout | Repeat the main flow at a narrow mobile viewport; inspect navigation, canvas, AI panel, dialogs, and media controls. | Layout remains usable without clipped critical controls or horizontal overflow. | Not run; source review found `.lecture-list`, `.add-lecture-button`, and `.add-subject-link` are hidden at widths up to 680px. No alternate lecture navigation/create control was identified in the reviewed JSX; confirm in browser and treat as a likely mobile workflow blocker. |
| A11Y-001 | Keyboard navigation | Navigate menus, dialogs, section selection, prompt panel, media controls, and export using keyboard only. | Focus order is logical; all actions are reachable; focus is visible; dialogs can be operated and dismissed. | Not run |
| A11Y-002 | Accessible names and semantics | Inspect interactive controls, icon-only buttons, form labels, status messages, and images. | Controls have meaningful accessible names/labels; status/error feedback is announced appropriately; images have suitable alternative text. | Not run |
| A11Y-003 | Contrast and reduced motion | Review text/control contrast and test reduced-motion preference. | Text and controls remain perceivable; motion does not prevent use. | Not run |

## 6. Regression checklist

Before a release or a significant UI change, rerun:
- [ ] Create a lecture under the correct grade and subject.
- [ ] Edit a section and at least two block types.
- [ ] Generate a demo draft and verify it is labelled demo.
- [ ] Review/refine a draft and verify explicit Insert is required.
- [ ] Insert an image and a static workspace capture.
- [ ] Reorder blocks and verify the resulting order.
- [ ] Confirm local autosave status and reload recovery.
- [ ] Export and inspect the JSON file.
- [ ] Verify error/empty states relevant to the changed feature.
- [ ] Repeat key layout and keyboard checks on desktop and mobile.

## 7. Commands and verification record

Run these from the repository root on the final issue branch:

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

Record the exact output and date in the handoff. Do not mark a command passed until it has actually completed successfully. If the environment cannot run a command, record **Not run** with the reason.

### Current record for this documentation update
- **PR #35 GitHub Actions quality gate:** Passed on 20 December 2026 for the PR #35 merge-candidate commit `a6dcf4f373beaab0a722503225d1ed9adfba8547`. [PR #35 workflow run](https://github.com/kadee99/CodnBots/actions/runs/50643442344).
- **PR #36 AI-refinement quality gate:** Passed on 26 December 2026 for the refinement-fix branch; dependency installation, lint, focused tests, and production build completed successfully. [PR #36 workflow run](https://github.com/kadee99/CodnBots/actions/runs/50650548048). This is separate-branch evidence and must not be represented as a test run of PR #35's exact commit.
- `npm ci`: **Passed**; 70 packages installed, 0 vulnerabilities reported.
- `npm run lint`: **Passed**; 0 warnings and 0 errors.
- `npm test`: **Passed**; 5 test files and 40 tests passed.
- `npm run build`: **Passed**; TypeScript and Vite production build completed successfully.
- Manual desktop/mobile/keyboard checks: **Not run; still pending.**
- Source review: repository README, package scripts, domain model/tests, storage module, app entry, and server AI/API modules inspected.
- Platform export validation and live workspace integration: **External dependencies; not verified.**

### AI draft refinement — implementation update
The defect identified in the original source review was addressed separately in PR #36 (`fix/maryam-ai-refinement`). `src/ai.ts` now builds a refinement prompt containing the complete existing draft, and `src/ai.test.ts` covers both draft inclusion and whitespace trimming. PR #36's automated quality gate passed. This resolves the identified prompt-construction defect at code/unit-test level; TC-008 and TC-009 still require browser execution to verify the complete request/response flow and that the canvas changes only after the creator selects Insert. PR #36 is a separate branch, so its checks are not evidence that the same fix is already present in PR #35's branch.

### Source-review finding to verify during mobile QA
At `src/App.css` under `@media (max-width: 680px)`, the lecture list, add-lecture button, and add-subject link are hidden. The reviewed `src/App.tsx` does not show an alternate mobile control for choosing or creating a lecture. This is a likely mobile workflow blocker, but the actual browser behavior still needs confirmation. Do not mark UX-002 as passed until this is resolved or an alternate path is demonstrated.

## 8. Open QA questions

1. Does the project lead accept the current predefined section hint text as placeholder blocks for DOD-01, or should the skeleton contain visibly empty placeholders?
2. What is the authoritative production lecture export schema and validator?
3. What live parallel-workspace API should be used for snippet capture?
4. Which browsers, device widths, and accessibility standard are required?
5. How should the system behave when exporting a lecture with empty placeholders?
6. Should the active lecture be excluded from prior-lecture context, and what ordering should be used for previous lectures?
7. What test data or approved test environment can be used for real AI-provider and platform integration checks?
