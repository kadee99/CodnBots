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
| TC-001 | Curriculum hierarchy | Users can organize lectures within the curriculum structure. | Acceptance testing pending |
| TC-002 | Lecture creation | A new lecture is created with the required initial structure. | Acceptance testing pending |
| TC-003 | Canvas preview | The lecture canvas displays the content being created or edited. | Acceptance testing pending |
| TC-004 | Section selection | Selecting a lecture section displays the relevant editing controls. | Acceptance testing pending |
| TC-005 | AI context | AI generation uses the relevant curriculum and lecture context. | Acceptance testing pending |
| TC-006 | AI generation | Users can request AI-generated lecture content. | Implemented; live integration testing pending |
| TC-007 | AI refinement | Users can request changes to generated content. | Implemented; live integration testing pending |
| TC-008 | Content approval | Users can review generated content before inserting it into the lecture. | Acceptance testing pending |
| TC-009 | Workspace snippets | Users can capture and reuse relevant workspace content. | Acceptance testing pending |
| TC-010 | Image insertion | Users can insert images into lecture content. | Acceptance testing pending |
| TC-011 | Block reordering | Users can change the order of lecture content blocks. | Acceptance testing pending |
| TC-012 | Autosaving | Changes are saved and can be recovered when required. | Acceptance testing pending |
| TC-013 | Standardized output | Lecture content can be exported in the required format. | Acceptance testing pending |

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
| BE-007 | Automated CI | The development team reports that all four automated CI workflows are passing. |

## 5. Integration Test Matrix

| Test ID | Integration Test | Expected Result | Status |
|---|---|---|---|
| IT-001 | Live authentication | Users can authenticate through the configured authentication provider. | Pending production configuration |
| IT-002 | Persistent lecture workflow | Users can create, save, retrieve, and update lectures through the application. | Acceptance testing pending |
| IT-003 | Role-based access | Owners, editors, and viewers receive the correct permissions. | Full application integration testing pending |
| IT-004 | Live AI generation | The application successfully communicates with the configured live AI provider. | Pending production configuration |
| IT-005 | Media and snapshot workflow | Images and snapshots can be stored, retrieved, and restored correctly. | Acceptance testing pending |
| IT-006 | Production storage | Production object storage works with the application. | Pending production configuration |
| IT-007 | Full application acceptance | Complete user workflows satisfy the documented requirements. | Pending |

## 6. Continuous Integration

The development team reports that all four automated CI workflows are passing.

Passing CI workflows provide evidence that the configured automated checks are successful. They do not independently confirm that every functional requirement or production integration has passed acceptance testing.

## 7. Outstanding Work

The remaining verification activities include:

- Configure and test the live authentication provider.
- Configure and test the live AI provider.
- Complete production object storage configuration.
- Perform end-to-end testing of lecture creation, saving, retrieval, and editing.
- Verify permissions across complete application workflows.
- Complete media and snapshot acceptance testing.
- Perform final application acceptance testing against the SRS requirements.

## 8. Acceptance Test Record

The following information should be recorded when an acceptance test is performed:

| Field | Description |
|---|---|
| Test ID | Identifier of the test case |
| Test Date | Date the test was performed |
| Tester | Person performing the test |
| Actual Result | Observed application behavior |
| Pass/Fail | Whether the expected result was achieved |
| Remarks | Issues, observations, or required follow-up |
