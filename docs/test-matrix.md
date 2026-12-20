# CodenBots Test Matrix

## 1. Purpose

This document defines the test cases used to verify the functional requirements, backend functionality, and integration requirements of CodenBots.

The test matrix provides a record of completed testing, pending integration tests, and outstanding acceptance tests.

## 2. Test Status Definitions

| Status | Meaning |
|---|---|
| Implemented and tested in isolation | The functionality has been implemented and tested separately. |
| Implemented; integration pending | The functionality exists but requires testing with the complete application. |
| Pending production configuration | The functionality requires production credentials or infrastructure. |
| Acceptance testing pending | Final end-to-end verification has not been completed. |
| Not confirmed | There is insufficient evidence to confirm implementation or testing. |

## 3. Functional Requirements Test Matrix

| Test ID | Feature | Expected Result | Status |
|---|---|---|---|
| TC-001 | Curriculum hierarchy | Users can organize lectures within the curriculum structure. | Pass in local Studio. Created and reopened the hierarchy. |
| TC-002 | Lecture creation | A new lecture is created with the required initial structure. | Pass locally. A topic produced editable sections and placeholders. |
| TC-003 | Canvas preview | The lecture canvas displays the content being created or edited. | Pass locally. Typed text and inserted media appeared on the canvas. |
| TC-004 | Section selection | Selecting a lecture section displays the relevant editing controls. | Pass. Changing sections updated the editor and protected a draft in progress. |
| TC-005 | AI context | AI generation uses the relevant curriculum and lecture context. | Partial. The demo sent curriculum context and a draft for revision. Live relevance is unverified. |
| TC-006 | AI generation | Users can request AI-generated lecture content. | Demo passed. Live inference pending. |
| TC-007 | AI refinement | Users can request changes to generated content. | Pass for the local revision request. Live model quality pending. |
| TC-008 | Content approval | Users can review generated content before inserting it into the lecture. | Pass. The edited draft appeared only after explicit insertion. |
| TC-009 | Workspace snippets | Users can capture and reuse relevant workspace content. | Partial. Block Lab snapshots passed. Native screen sharing needs manual permission testing. |
| TC-010 | Image insertion | Users can insert images into lecture content. | Pass for diagram insertion and reuse. Invalid GIF rejected. Full upload format matrix pending. |
| TC-011 | Block reordering | Users can change the order of lecture content blocks. | Pass for move controls. Drag helpers have focused tests. |
| TC-012 | Autosaving | Changes are saved and can be recovered when required. | Pass for local save, reload, retry after simulated failure and stale-tab protection. |
| TC-013 | Standardized output | Lecture content can be exported in the required format. | Pass for JSON download, unfinished lesson warning and embedded media. Platform import pending. |

## 4. Backend Implementation and Verification Matrix

The following statuses are based on the backend implementation update provided by the development team.

| Test ID | Backend Component | Implementation and Verification Status |
|---|---|---|
| BE-001 | Authentication and user accounts | Account architecture, session management, and logout are implemented. Live authentication provider integration is pending. |
| BE-002 | Database and lecture persistence | PostgreSQL schema, curriculum persistence, lecture saving, and revision conflict handling are implemented and tested using an isolated PostgreSQL database. |
| BE-003 | Backend APIs | Account management, curriculum retrieval, saving, and AI generation APIs are implemented and tested. |
| BE-004 | AI provider integration | Server-side integration is implemented. Demo mode is available. Live provider configuration and testing are pending. |
| BE-005 | Media and snapshot storage | Image and snapshot storage, private PostgreSQL storage, and workspace backup/import are implemented. Production object storage is pending. |
| BE-006 | Authorization | Owner, editor, and viewer permissions, workspace isolation, and access validation are implemented and tested. |
| BE-007 | Automated CI | Check the workflow results on the current [PR head](https://github.com/kadee99/CondBots/pull/24/checks) for the exact revision under review. |

## 5. Integration Test Matrix

| Test ID | Integration Test | Expected Result | Status |
|---|---|---|---|
| IT-001 | Live authentication | Users can authenticate through the configured authentication provider. | Pending production configuration |
| IT-002 | Persistent lecture workflow | Users can create, save, retrieve, and update lectures through the application. | Pass for browser-local creation, saving, reopening and edits. Live database pending. |
| IT-003 | Role-based access | Owners, editors, and viewers receive the correct permissions. | Synthetic owner, editor and viewer flows passed. Live membership checks pending |
| IT-004 | Live AI generation | The application successfully communicates with the configured live AI provider. | Pending production configuration |
| IT-005 | Media and snapshot workflow | Images and snapshots can be stored, retrieved, and restored correctly. | Local image and snapshot persistence passed. Production recovery pending. |
| IT-006 | Production storage | Production object storage works with the application. | Pending production configuration |
| IT-007 | Full application acceptance | Complete user workflows satisfy the documented requirements. | Pending |

## 6. Continuous Integration

Check the workflow results on the current [PR head](https://github.com/kadee99/CondBots/pull/24/checks) for the exact revision under review.

Passing CI workflows provide evidence that the configured automated checks are successful. They do not independently confirm that every functional requirement or production integration has passed acceptance testing.

## 7. Evidence and limitations

On 20 December 2026 the integration run exercised the compiled preview in Chromium against the Node demo server. Only synthetic examples were used. The account and server workspace tests supplied controlled HTTP responses. Previous database workflow results are recorded separately in [the lead delivery record](lead-delivery.md).

| Evidence | Checks |
|---|---|
| [Application entry](../tests/entry_acceptance.py) | Navigation, local storage, failed saves, stale copies, Arabic, theme, Block Lab, media, role and revision fixtures |
| [Studio](../tests/browser_acceptance.py) | Editing, draft refinement, insertion, export warnings, embedded images, reload and mobile drafting |
| [Usability checks](usability-checklist.md) | Keyboard and layout observations, limitations and follow-up |

The local run used an esbuild bundle and a TypeScript check. GitHub Actions is the source for the locked npm build, lint, unit and PostgreSQL results.

## 8. Open acceptance items

- FR-004 and FR-005 need a separate subheading type across the shared data contract and a decision about automatically opening the drafting panel on small screens.
- FR-014 through FR-016 need live output quality and timeout evaluation. Server drafting uses saved context and limits revision features.
- FR-017 and FR-018 have local retries and protection against a changed workspace. Server saves remain explicit. Revisions apply to workspaces, with per-lecture versioning still open.
- FR-019 through FR-021 need additional file, native screen capture and operating-system download failure tests.
- Complete live identity, PostgreSQL, media retention, provider, platform import, human visual, accessibility and non-functional acceptance before a production release.
