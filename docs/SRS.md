# Software Requirements Specification (SRS)
## CodenBots — AI Lecture Generation Tool

| Field | Detail |
|---|---|
| Project | CodenBots |
| Module | AI Lecture Generation Tool (Lecture Creation) |
| Course | SE-200 Software Engineering, BESE-16B |
| Instructor | Dr. Mehvish Rashid |
| Prepared by | Kareem Azzam, Hassan Ghazi, Muhammad Shahmeer Shaheedi, Maryam Ateeq |
| Source | Supplied CodenBots AI Lecture Generation Tool PRD and approved 13-page SRS PDF |

## 1. Introduction

### 1.1 Purpose
This SRS defines the functional and non-functional requirements for the CodenBots AI Lecture Generation Tool. It is the reference for implementation, testing, review, and evaluation.

### 1.2 Scope
The tool helps teachers and content creators build structured lectures in a canvas-based editor with section-level AI assistance. It covers lecture creation, curriculum organization, editing, AI drafting and refinement, image and workspace-snippet insertion, automatic saving, failure recovery, and standardized export.

The tool exports a lecture file for upload to the CodenBots platform. It does not publish lectures directly. The wider CodenBots public website and Arabic localization module are outside this module's scope.

### 1.3 Intended audience
Developers, project supervisors and instructors, teachers, curriculum designers, content contributors, testers/QA personnel, and CodenBots stakeholders.

### 1.4 Definitions
- **Canvas:** Visual editor used to create and arrange lecture content.
- **Lecture:** Structured educational lesson.
- **Grade:** Curriculum level defining age group and learning scope.
- **Subject:** Collection of lectures belonging to a grade.
- **Content block:** Individual element placed on the canvas.
- **Placeholder:** Empty block reserved for future content.
- **AI prompt panel:** Interface for requesting AI-generated content.
- **Workspace snippet:** Static visual capture of the current workspace state.
- **Asset library:** Collection of images and visual resources available for insertion.
- **Export:** Generation of a standard CodenBots lecture file.
- **Human-in-the-loop:** User reviews and controls AI output before insertion.
- **Auto-save:** Continuous background saving of changes during a session.
- **p95:** 95th percentile; 95% of measured operations complete within the stated time.

### 1.5 References
- CodenBots project proposal.
- CodenBots AI Lecture Generation Tool Product Requirement Document (PRD).
- Supplied 13-page CodenBots SRS PDF.

## 2. Overall description

### 2.1 Need and objectives
Manual lecture creation is time-consuming because creators must organize content, maintain consistent structure, write explanations, and match the intended learning level. The tool supports this work while keeping the creator in control.

Objectives:
1. Simplify creation of structured educational lectures.
2. Provide AI-assisted content generation and refinement.
3. Maintain consistent lecture structure and design.
4. Organize lectures by grade and subject.
5. Reduce repetition of concepts across lectures.
6. Support images and workspace snapshots.
7. Produce a standard lecture file for platform upload.
8. Preserve existing work when an operation fails.

### 2.2 Major functions
- Create an empty lecture skeleton from a topic.
- Display the lecture on a live canvas and allow block editing.
- Generate, refine, regenerate, review, and insert section-level AI content.
- Insert images and static workspace snippets.
- Reorder blocks using drag and drop.
- Save changes automatically and handle save failures/conflicts.
- Validate and export a standard CodenBots lecture file.

### 2.3 User classes
| User class | Description |
|---|---|
| Teacher | Creates and edits lectures, requests AI help, inserts media/snippets, and exports lectures. |
| Curriculum designer | Organizes lectures by grade and subject and maintains logical progression. |
| Content contributor | Prepares standardized lectures while following the fixed platform design. |

### 2.4 Operating environment
The tool runs within the CodenBots platform and interacts with curriculum data, the lecture canvas, an AI generation service, an active workspace for snippet capture, image upload/asset library facilities, and the export mechanism.

### 2.5 Constraints
- All lectures follow the CodenBots output standard; creators cannot customize visual design.
- Lectures are exported and uploaded; the tool does not publish directly.
- Workspace snippet capture requires an active, running workspace.
- Image uploads are limited to PNG, JPEG, or WebP and a maximum size of 5 MB.

### 2.6 Assumptions and dependencies
1. The platform provides the required grade and subject structure.
2. The creator has access to the lecture creation module.
3. The AI component is available when requested; AI failure behavior is defined by FR-015 and FR-016.
4. The workspace is active during snippet capture; otherwise FR-020 applies.
5. The creator reviews AI content before insertion.
6. The standard CodenBots lecture format is available for export.

## 3. System architecture

### 3.1 Components
| Component | Responsibility |
|---|---|
| Lecture Management | Creates and organizes lectures and maintains grade/subject/lecture relationships. |
| Canvas Editor | Displays the structure, edits/selects blocks, reorders blocks, and renders the live preview. |
| AI Assistance | Sends the prompt and lecture context to the AI service for the selected section. |
| Workspace Snippet | Captures the active workspace as a static visual block. |
| Image Management | Uploads/selects images, validates them, and inserts them. |
| Auto-Save | Saves changes and detects save failures and version conflicts. |
| Export | Validates the lecture and generates the standard CodenBots file. |

### 3.2 Component interaction
1. The creator creates or opens a lecture.
2. Lecture Management loads the grade and subject.
3. The Canvas Editor displays the lecture.
4. The creator selects a section and requests AI assistance.
5. AI Assistance sends the prompt and relevant curriculum context.
6. The creator reviews and inserts the generated content.
7. The creator may insert images or workspace snippets.
8. Auto-Save stores changes.
9. Export validates and generates the lecture file when requested.

## 4. User requirements

### 4.1 Functional user requirements
| ID | User requirement |
|---|---|
| UR-01 | Create a lecture by entering a topic. |
| UR-02 | Create a lecture within an existing subject and grade. |
| UR-03 | View the generated lecture structure on a canvas. |
| UR-04 | Select and edit individual sections and content blocks. |
| UR-05 | Request AI-generated content for a selected section. |
| UR-06 | Review, edit, refine, or regenerate AI content before insertion. |
| UR-07 | Insert finalized content into the selected canvas section. |
| UR-08 | Insert a workspace snippet at a selected position. |
| UR-09 | Insert images from upload or the asset library. |
| UR-10 | Rearrange content blocks using drag and drop. |
| UR-11 | Preview the lecture in its final standardized format. |
| UR-12 | Continue working after progress has been automatically saved. |
| UR-13 | Export the completed lecture as a standard CodenBots lecture file. |
| UR-14 | Receive clear failure information and retry/recover without losing work. |

### 4.2 Non-functional user requirements
| ID | User expectation | System requirement |
|---|---|---|
| UNFR-01 | A first-time teacher can create and export a lecture without outside help. | NFR-01 |
| UNFR-02 | Preview edits feel immediate. | NFR-03 |
| UNFR-03 | Work is not lost after browser closure or connection loss. | NFR-04, FR-017 |
| UNFR-04 | Every lecture looks consistent. | NFR-02, NFR-08 |
| UNFR-05 | AI never changes a lecture without approval. | NFR-07 |
| UNFR-06 | AI content is grade-appropriate and avoids repetition. | NFR-06, FR-014 |
| UNFR-07 | Failures explain what happened and what to do next without damaging existing work. | NFR-09, FR-015–FR-021 |

### 4.3 Product and process standard
The output standard fixes colors, typography, section layout and spacing, snippet display, image placement, and export format. Creators must not be offered controls to customize these elements.

## 5. System requirements

### 5.1 Functional requirements
| ID | Name | Requirement |
|---|---|---|
| FR-001 | Lecture creation | The system shall accept a topic and generate an empty skeleton of chapters, sections, headings, and placeholder blocks. It shall not generate the complete lecture automatically at this stage. |
| FR-002 | Curriculum organization | Content shall follow Grade → Subject → Lecture. Each lecture belongs to one subject, and each subject belongs to one grade. |
| FR-003 | Lecture canvas | The system shall display the lecture on a live rendered canvas that updates when content is inserted or modified. |
| FR-004 | Content block management | Supported blocks shall include Text, Heading, Subheading, Image, Workspace Snippet, Divider, and Spacer. Each block shall be independently selectable and editable. |
| FR-005 | AI prompt panel | Selecting a section shall open the AI panel. It shall accept free-form prompts and support generation, regeneration, and refinement. |
| FR-006 | AI context management | Before generation, the system shall provide grade, subject, concepts covered in the subject, previous lectures in the subject, and current lecture content. |
| FR-007 | Content review and insertion | The user shall be able to review, edit, refine, or regenerate AI output. Content shall be inserted only after the user selects Insert. |
| FR-008 | Workspace snippet capture | Insert Snippet shall capture the active workspace's current visual state and insert it as a static block at the selected position. The workspace must be active and running. |
| FR-009 | Image insertion | The user shall be able to upload an image or select one from the asset library and place it at the selected position, subject to FR-019. |
| FR-010 | Canvas reordering | Blocks shall be rearrangeable by drag and drop, after which the preview updates. |
| FR-011 | Standardized design | All lectures shall use fixed CodenBots colors, typography, layout, spacing, and image placement. Creator-controlled visual customization shall not be available. |
| FR-012 | Automatic saving | Changes shall be saved continuously during the session while preserving lecture organization and content. Failure/conflict behavior is defined in FR-017 and FR-018. |
| FR-013 | Lecture export | The system shall export a completed lecture in the standard CodenBots file format. It shall not publish directly to the platform. Pre-export checks are defined in FR-021. |
| FR-014 | Grade-appropriate content | AI shall adjust vocabulary and complexity to the assigned grade and use curriculum context to avoid repeating concepts already covered. |

### 5.1.1 Error handling and edge cases
In every failure case, existing canvas content shall remain unchanged and no partial or failed result shall be inserted.

| ID | Name | Requirement |
|---|---|---|
| FR-015 | AI generation failure | If the AI service is unreachable, returns an error, or does not respond within 30 seconds, the system shall stop the request, show a message in the AI panel, retain the prompt, and offer Retry. After three consecutive failures for the same prompt, it shall suggest trying later. |
| FR-016 | Unusable AI output | Empty, malformed, or unsupported AI output shall be discarded, reported, and not be insertable. The user shall be offered Regenerate. |
| FR-017 | Auto-save failure | On save failure, the system shall retry up to three times at five-second intervals, keep unsaved changes in a local buffer, show a persistent Unsaved changes indicator, and warn before navigation away. After recovery, the buffer shall be saved and the indicator cleared. |
| FR-018 | Save conflict | Each lecture shall carry a version number. A save from an outdated version shall not silently overwrite newer work. The user shall be offered reload of the latest version or saving their changes as a copy. |
| FR-019 | Image validation | Uploads shall be PNG, JPEG, or WebP and at most 5 MB. Unsupported, oversized, or corrupted files shall be rejected with a clear message. Failure shall leave the canvas unchanged and allow retry. An unavailable asset-library image shall be reported. |
| FR-020 | Snippet capture failure | If the workspace is inactive, disconnected, or capture exceeds 10 seconds, the system shall identify the failure, insert no block, retain the selected position, and allow retry after the workspace is running. |
| FR-021 | Export validation and failure | Before export, the system shall check for empty placeholders and unresolved errors, list them, and let the user return to the canvas or export anyway. If file generation fails, the system shall report it, preserve the lecture, and allow retry. |

### 5.2 Non-functional requirements
Targets below are proposed in the supplied SRS and require verification during testing.

| ID | Category | Measurable requirement | Verification |
|---|---|---|---|
| NFR-01 | Usability | After a 10-minute introduction, at least 90% of at least five teachers/creators shall complete the core workflow without assistance; System Usability Scale (SUS) score shall be at least 70. | Moderated usability test and SUS. |
| NFR-02 | Consistency | 100% of exported lectures shall pass automated design conformance for colors, typography, spacing, and image placement; UI shall offer no style controls. | Automated sample check and UI inspection. |
| NFR-03.1 | Performance | Preview refresh shall be within 500 ms p95 after insert, edit, or reorder for lectures up to 200 blocks. | Timed 200-block test. |
| NFR-03.2 | Performance | Skeleton generation shall complete within 10 seconds p95. | Timed test. |
| NFR-03.3 | Performance | AI draft shall appear within 20 seconds p95, with a hard timeout at 30 seconds. | Timed AI-service test. |
| NFR-03.4 | Performance | Snippet capture shall complete within 5 seconds p95, with a hard timeout at 10 seconds. | Timed test. |
| NFR-03.5 | Performance | A 5 MB image shall upload and appear within 10 seconds on a 10 Mbps connection; export of a 200-block lecture shall complete within 30 seconds. | Timed upload/export test. |
| NFR-04 | Reliability | Changes shall save within 5 seconds of the last edit; at most 5 seconds of work may be lost after abrupt session end. At least 99.9% of save attempts shall succeed when network is available; monthly availability shall be at least 99%, excluding external AI service. | Fault injection and monitoring. |
| NFR-05 | Maintainability | Each component shall expose a documented interface. Replacing the AI provider shall require changes only in AI Assistance. Adding a block type shall require changes in at most Canvas Editor and Export. Core logic shall have at least 70% unit-test coverage. | Design review and coverage report. |
| NFR-06 | AI context accuracy | 100% of AI requests shall carry grade, subject, previous lectures, and current lecture content. If context is shortened, grade and current lecture content take priority. In at least 20 sampled outputs per grade, 90% or more shall be grade-appropriate and no more than 10% shall repeat covered concepts. | Log inspection and reviewer ratings. |
| NFR-07 | Content control | No canvas change may result from an AI response until the user selects Insert. | Test every AI flow, including retry and regenerate. |
| NFR-08 | Output uniformity | All exports shall use one file schema and one design-resource set; 100% shall pass schema validation. | Automated schema validation. |
| NFR-09 | Error feedback and data safety | Every failed operation shall show a message within 2 seconds explaining the failure and next step. Failures covered by FR-015–FR-021 shall not cause loss of existing content. | Fault-injection test for each failure case. |

### 5.3 External interface requirements
| Interface | Requirement |
|---|---|
| User interface | Provides lecture canvas, section selection, AI panel, content insertion, image and snippet controls, export controls, error status, and save indicator. |
| AI interface | Sends prompts and lecture context; receives draft content for review/insertion; reports errors and timeouts. |
| Workspace interface | Captures the active workspace as a static visual element and reports inactive/disconnected state. |
| Export interface | Generates a standard CodenBots lecture file. |

## 6. System models

### 6.1 Primary use cases
The primary actor is the Lecture Creator. Use cases include Create Lecture, Select Grade and Subject, Generate Lecture Skeleton, Edit Lecture Content, Rearrange Content Blocks, Request AI Content, Review and Insert AI Content, Insert Workspace Snippet, Insert Image, Save Lecture, and Export Lecture.

### 6.2 Lecture creation workflow
1. The creator enters a lecture topic.
2. The system loads grade, subject, previous lecture content, and current lecture state.
3. The system generates an empty lecture skeleton.
4. The canvas displays the structure.
5. The creator selects a section and opens the AI panel.
6. The creator enters a prompt and requests a draft; failures follow FR-015 and FR-016.
7. The creator reviews, refines, and inserts finalized content.
8. The creator may insert images (FR-019) or workspace snippets (FR-020).
9. The system automatically saves changes; failures follow FR-017 and FR-018.
10. The creator exports the lecture; validation follows FR-021.

### 6.3 Curriculum data model
Grade → Subject → Lecture → Section → Content Block. A grade has many subjects, a subject has many lectures, a lecture has many sections, and a section has many content blocks.

### 6.4 AI context model
| Context item | Contents |
|---|---|
| Grade | Learning level, age group, and expected complexity. |
| Subject | Subject scope and concepts covered. |
| Previous lectures | Earlier lecture content used to maintain progression and avoid repetition. |
| Current lecture | Content already written in the active lecture. |

### 6.5 Content block model
Text (explanations/theory/analogies), Heading (main title), Subheading (subsection title), Image (educational visual), Workspace Snippet (static workspace capture), Divider (separation), and Spacer (layout spacing).

## 7. System evolution
Future extensions may add block types, improve AI generation, extend curriculum structures and editing, improve workspace integration, and add export/platform integration options. All extensions must preserve standardized output and creator control.

## 8. Limitations and acceptance criteria

### 8.1 Known product limitations
1. Creators cannot customize canvas design, colors, or typography.
2. AI assistance is section-by-section and prompt-driven; it does not generate a complete lecture automatically.
3. Workspace snippets are static captures, not interactive embedded workspaces, and require an active workspace.
4. Lectures are exported and uploaded; the tool does not publish directly.
5. Images are PNG, JPEG, or WebP up to 5 MB.

### 8.2 Acceptance criteria
The creator can:
1. Enter a topic and receive an empty structured skeleton.
2. See the lecture on a live rendered canvas.
3. Select a section and open the AI prompt panel.
4. Have AI use grade, subject, previous lecture, and current lecture context.
5. Generate, refine, and insert AI-assisted content.
6. Insert workspace snippets at selected positions.
7. Insert images from upload or the asset library.
8. Rearrange blocks by drag and drop.
9. Have changes saved automatically during the session.
10. Export a standard lecture file that follows the design standard.
11. Find the lecture organized under its subject and grade.
12. Recover from AI failure with prompt and existing content intact.
13. Have invalid images and failed snippet captures rejected clearly without changing the canvas.
14. See an Unsaved changes indicator on save failure and receive a save-conflict warning.
15. Be warned about empty placeholders before export.
16. Meet the verification targets in NFR-01 through NFR-09.

### 8.3 Requirements traceability
| User requirement | System requirement(s) |
|---|---|
| UR-01 | FR-001 |
| UR-02 | FR-002 |
| UR-03 | FR-003 |
| UR-04 | FR-004 |
| UR-05 | FR-005, FR-006, FR-014, NFR-06 |
| UR-06, UR-07 | FR-007, NFR-07 |
| UR-08 | FR-008, FR-020 |
| UR-09 | FR-009, FR-019 |
| UR-10 | FR-010 |
| UR-11 | FR-003, FR-011 |
| UR-12 | FR-012, FR-017, FR-018, NFR-04 |
| UR-13 | FR-013, FR-021, NFR-08 |
| UR-14 | FR-015–FR-021, NFR-09 |

## 9. Open questions and verification notes
- The numerical targets in the supplied SRS are proposed defaults and should be confirmed by the relevant stakeholders before being treated as contractual release thresholds.
- The final production export schema and design resources require platform-owner confirmation.
- The real workspace capture integration and asset-library interface depend on the host platform.
- Browser-local storage in the current demo is not shared/cloud persistence. The current demo AI mode must not be described as a live provider response unless independently verified.
- Requirements must be tested against the actual integrated application; this document defines expected behavior and does not itself claim implementation completion.


## 10. Implementation and Verification Status

This section summarizes the current implementation and verification status of the backend components. It distinguishes between functionality that has been implemented, functionality tested in isolation, and work that still requires production configuration or integration testing.

| Component | Current Status |
|---|---|
| Authentication and user accounts | Account architecture, session management, and logout are implemented. Live authentication provider integration is pending. |
| Database and lecture persistence | PostgreSQL schema, curriculum persistence, lecture saving, and revision conflict handling are implemented and tested using an isolated PostgreSQL database. |
| Backend APIs | Account management, curriculum retrieval, saving, and AI generation APIs are implemented and tested. |
| AI provider integration | Server-side integration is implemented, with demo mode available. Live provider configuration and testing are pending. |
| Media and snapshot storage | Image and snapshot storage, private PostgreSQL storage, and workspace backup/import are implemented. Production object storage is pending. |
| Authorization | Owner, editor, and viewer permissions, workspace isolation, and access validation are implemented and tested. |
| Automated CI | The development team reports that all four automated CI workflows are passing. |

### 10.1 Remaining Integration Work

The following activities remain outstanding:

- Live authentication provider configuration and testing.
- Live AI provider configuration and testing.
- Production object storage configuration.
- End-to-end verification of lecture persistence and revision handling.
- Integrated authorization testing.
- Media and snapshot workflow acceptance testing.
- Final application acceptance testing against the documented requirements.

### 10.2 Verification Notes

The implementation status of a component does not necessarily indicate that its complete application workflow has passed acceptance testing.

Components tested using isolated environments should undergo integration testing with the complete application before being considered fully verified.

The test matrix in `docs/test-matrix.md` provides the corresponding test cases and verification status.

### 10.3 Implementation Reference

The backend implementation and handoff are available in Pull Request #24 on the `lead/unified-app-preview` branch.

The implementation information in this section is based on the development team's reported backend status.
