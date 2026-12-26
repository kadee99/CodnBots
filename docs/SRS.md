# Software Requirements Specification (SRS)
## CodnBots — AI Lecture Generation Tool

| Document field | Value |
|---|---|
| Version | 1.1 — requirements and implementation traceability update |
| Source requirements | CodnBots, *AI Lecture Generation Tool — Product Requirement Document*, Version 1.0 (Draft), 5 pages |
| Product area | Lecture creation / authoring tool |
| Prepared by | Maryam Ateeq — documentation and QA |
| Status | Working SRS for team review; production/platform questions remain open |

## 1. Purpose and scope

### 1.1 Purpose
This SRS turns the supplied five-page Lecture Generation Tool PRD into uniquely identified, testable requirements. It is intended for the project team, project lead, reviewers, and QA contributors. The linked test matrix maps every PRD Definition of Done (DoD) item to requirements and reproducible tests.

### 1.2 Product scope
The product is a human-controlled, canvas-based lecture authoring tool. A creator enters a topic, receives a structured lecture skeleton, edits the lecture on a live canvas, asks AI for section-level drafts, reviews and inserts content, adds images or static workspace captures, reorders blocks, and exports a standardized lecture file.

The authoring tool exports a lecture file for upload to the CodnBots platform. It does not publish a lecture directly. The PRD does not specify public landing pages, account registration, password recovery, multi-user collaboration, cloud persistence, or platform administration as requirements of this module. The wider full-application direction is documented separately in `docs/lead-product-scope.md` and must not be confused with the supplied lecture-tool PRD.

### 1.3 Intended users and stakeholders
- **Teacher / lecture creator:** creates, edits, prompts, reviews, adds media, and exports lectures.
- **Curriculum designer:** maintains grade/subject organization and curriculum progression.
- **Content or localization contributor:** creates standardized lecture content for assigned curriculum areas.
- **Student:** consumes the resulting lecture during class delivery; student authoring behavior is not specified by this PRD.
- **Project lead / platform owner:** confirms product decisions and external platform contracts.
- **Developers and QA contributors:** implement and verify requirements.

### 1.4 Terms
| Term | Meaning |
|---|---|
| Grade | Curriculum level defining age group, difficulty, and learning scope. |
| Subject | Collection of lectures belonging to a grade. |
| Lecture | Structured lesson belonging to one subject. |
| Section | A named part of a lecture. |
| Content block | Selectable item within a section, such as text, heading, image, snippet, divider, or spacer. |
| Skeleton | Initial lecture structure containing chapters/sections/headings and placeholders, not a completed lecture. |
| Workspace snippet | Static visual capture of the parallel workspace at a particular point in time. |
| AI context chain | Grade, subject concepts, prior lectures, and current lecture content supplied before a section draft is generated. |
| Demo mode | Deterministic local draft behavior used when no live provider is configured; it is not a real AI-provider response. |
| Export | Download of a standardized lecture file for later platform upload. |

### 1.5 Source precedence
The supplied PRD is the source for the module's product requirements. Repository implementation notes and README describe what the current demo does; they do not silently amend the PRD. Where the PRD is silent, this SRS records a question or dependency rather than inventing behavior. The current export JSON is an initial implementation contract, not a confirmed platform import contract.

## 2. Product overview

### 2.1 Core workflow
1. The creator selects a grade and subject and enters a lecture topic.
2. The system creates an empty structured skeleton using the curriculum context.
3. The live canvas displays the lecture in the fixed CodnBots appearance.
4. The creator selects a section or placeholder to open the AI prompt panel.
5. The creator requests a section draft; AI receives the complete context chain.
6. The creator reviews, edits, refines, or regenerates the draft and explicitly chooses Insert.
7. The creator can insert images and static captures of the active parallel workspace.
8. The creator reorders and edits blocks; changes are saved continuously during the session.
9. The creator exports one standardized lecture file for platform upload.

### 2.2 Curriculum ownership
The required hierarchy is **Grade → Subject → Lecture**. Every lecture belongs to one subject, and every subject belongs to one grade. The hierarchy must remain associated with the lecture and inform AI context.

### 2.3 Design constraints
- Lecture appearance is fixed to the CodnBots standard.
- Creators cannot customize output colors, typography, layout, or spacing.
- AI assists section by section on creator request; it does not autonomously write a complete lecture.
- Workspace snippets are static captures, not interactive embedded workspaces.
- Snippet capture requires the parallel workspace to be active and running.
- The tool exports a file; direct publishing is outside scope.

## 3. Functional requirements

Status terms used below:
- **Demo implemented (code evidence):** corresponding behavior is present in the repository implementation, but this SRS does not claim a complete manual acceptance pass.
- **Partially demonstrated:** some of the requirement is implemented, but a PRD condition or production dependency is not fully proven.
- **External dependency:** requires a platform service, decision, or integration not confirmed by the repository.
- **Manual verification pending:** a human browser/device check is still required.

| ID | Requirement | Current evidence / status |
|---|---|---|
| FR-001 | The system shall organize lecture content using Grade → Subject → Lecture, with each lecture belonging to one subject and each subject belonging to one grade. | Demo implemented in the `Grade`, `Subject`, and `Lecture` data model and workspace navigation; manual hierarchy checks pending. |
| FR-002 | The system shall allow a creator to enter a lecture topic within the selected grade and subject. | Demo implemented in the lecture-creation flow; manual verification pending. |
| FR-003 | On topic submission, the system shall create a structured skeleton containing sections/headings and placeholder content, without generating a completed lecture. | Partially demonstrated: `createSkeleton` creates four predefined sections with instructional hint text. Confirm with product lead whether these hints satisfy the intended placeholder behavior. |
| FR-004 | The system shall render the lecture on a live canvas in the fixed CodnBots format and update the preview when content changes. | Demo implementation documented in README; manual visual and interaction checks pending. |
| FR-005 | Each supported content block shall be independently selectable and editable. Supported types shall include text, heading/subheading, image, workspace snippet, divider, and spacer. | Data model supports text, heading, image, snippet, divider, and spacer; verify subheading behavior and independent editing in browser. |
| FR-006 | Selecting a section or placeholder shall open a section-scoped AI prompt panel. | Demo implementation documented in App; manual selection checks pending. |
| FR-007 | Before generating a draft, the system shall supply grade level/age/scope, subject concepts, prior lecture content, current lecture content, and selected section context. | Partially demonstrated: `buildLectureContext` includes grade, subject description, all other lectures returned for the subject, current lecture, and selected section. Whether this fully represents every subject concept and the intended prior-lecture ordering needs product/QA confirmation. |
| FR-008 | The AI panel shall accept free-form creator prompts and support draft generation, regeneration, and refinement for the selected section. | Demo mode and server-side OpenAI-compatible adapter exist. The refinement prompt now includes the complete existing draft in PR #36, with unit regression coverage; live provider requires configuration and the browser end-to-end flow remains pending. |
| FR-009 | AI-generated content shall remain a draft until the creator reviews it and explicitly selects Insert; AI shall not silently replace lecture content or generate a whole finished lecture. | Human-controlled draft/insert flow is present in the UI. PR #36 adds regression coverage for including the current draft in refinement; manual confirmation that the canvas remains unchanged until Insert is selected is pending. |
| FR-010 | AI output shall avoid repeating concepts already covered in earlier lectures of the same subject and shall match the assigned grade's vocabulary and complexity. | Partially demonstrated: context and provider instructions express these goals. A prompt instruction is not proof of guaranteed zero repetition or grade-level correctness; content-quality acceptance testing is pending. |
| FR-011 | The creator shall be able to capture the current visual state of the active parallel workspace and insert it as a static inline snippet at the selected canvas position. | Demo supports static screen capture/upload fallback per README; true parallel-workspace integration and source selection require platform confirmation. |
| FR-012 | The creator shall be able to upload an image or select an image from the asset library and insert it at the chosen position. | Demo image processing and reusable asset library are documented; manual upload/library/placement checks pending. |
| FR-013 | Canvas blocks shall be reorderable by drag and drop, and the rendered order shall reflect the new sequence. | Demo implementation documented in README; manual reorder checks pending. |
| FR-014 | The system shall save lecture/workspace changes continuously during the active session and communicate when saving is unavailable. | Demo saves to browser localStorage after a short debounce. This is session-local browser persistence, not shared/cloud persistence or a guarantee against all browser/device loss. Manual failure/reload checks pending. |
| FR-015 | The system shall export one lecture file using the fixed CodnBots appearance and a consistent format regardless of creator. | Demo creates a JSON file using `codnbots-lecture` schema version `1.0` and `codnbots-standard` appearance marker. Platform compatibility is unconfirmed and must be validated with the platform owner. |
| FR-016 | The exported lecture shall remain associated with its grade and subject, preserving the required curriculum hierarchy. | Demo export includes grade and subject names/descriptions; stable platform IDs and import mapping are not part of the current payload and require platform confirmation. |

## 4. Non-functional requirements

The PRD gives qualitative expectations but does not provide numeric service-level targets. The requirements below are testable without inventing latency, availability, or scale thresholds.

| ID | Requirement | Verification approach |
|---|---|---|
| NFR-001 | The authoring workflow shall preserve creator control: AI drafts must not be inserted without explicit approval. | Observe generation, refinement, cancellation, and insertion; verify canvas content changes only after Insert. |
| NFR-002 | All exported lectures shall use the same system-controlled visual standard; creator controls shall not expose custom colors, typography, or layout. | Inspect editor controls and compare exports from different creators/lectures when platform fixtures are available. |
| NFR-003 | The canvas shall provide a live rendered preview that reflects successful edits and block-order changes. | Perform edit and reorder scenarios and compare the rendered result with editor state. |
| NFR-004 | The system shall clearly distinguish demo AI from live-provider output. | Run without provider configuration and verify demo labeling; configure a test provider and verify mode indication. |
| NFR-005 | Failure handling shall preserve existing lecture content and provide an actionable recovery path wherever the feature can fail. | Exercise AI, media, workspace capture, storage, and export failures; compare lecture state before and after. |
| NFR-006 | The AI context shall be curriculum-aware and scoped to the selected section while retaining the required broader context chain. | Inspect generated request payloads in controlled tests; verify grade, subject, prior lectures, current lecture, and selected section. |
| NFR-007 | The interface shall support the target desktop and mobile layouts and keyboard-accessible operation. | Manual responsive checks and keyboard/accessibility review. Exact browser/device support is a stakeholder question. |
| NFR-008 | The system shall avoid exposing provider credentials in browser code, repository files, or client-visible API responses. | Review configuration flow and inspect built assets/API responses; ensure test credentials are synthetic. |
| NFR-009 | Export output shall be deterministic in structure and validate against the approved platform contract once that contract is supplied. | Unit tests for the current JSON shape; platform schema validation and round-trip import are pending external contract availability. |

## 5. Data and interface requirements

### 5.1 Core data relationships
- Grade contains one or more subjects.
- Subject belongs to one grade and contains lectures.
- Lecture belongs to one subject and contains ordered sections.
- Section contains ordered content blocks.
- Image and snippet blocks may reference embedded media data or an asset reference, depending on the implementation and eventual platform contract.

### 5.2 Current demo data behavior
The current repository models grades, subjects, lectures, sections, blocks, and media assets in the client. Workspace state is saved under a browser localStorage key. This is local to the browser profile and is not shared storage, cloud persistence, or multi-user synchronization.

### 5.3 Current demo AI interface
The browser sends a prompt, lecture context, and selected section title to the local API. The server selects demo mode when no provider is configured, or uses a configured OpenAI-compatible provider. Provider credentials are server-side. Demo output must not be described as a real provider response.

### 5.4 Current demo media behavior
The repository README describes image upload, a reusable asset library, screen capture of a selected window/tab, and screenshot-upload fallback. Source code applies client-side image processing. Workspace capture is static; it is not an interactive workspace embed. Production workspace integration and shared media storage remain dependencies.

### 5.5 Current demo export behavior
The current export is JSON with:
- `format: "codnbots-lecture"`
- `schemaVersion: "1.0"`
- export timestamp
- grade and subject descriptive fields
- lecture title, update timestamp, sections, and blocks
- `appearance: { theme: "codnbots-standard", customizable: false }`

This is the current demo contract only. The PRD does not define the platform's final production schema, file extension, media packaging, stable identifiers, or import validator. Platform compatibility must not be claimed until validated.

## 6. Error and empty states to verify

| ID | Scenario | Expected behavior |
|---|---|---|
| ERR-01 | No topic entered when creating a lecture. | Prevent invalid creation and explain that a topic is required. |
| ERR-02 | No section selected before requesting AI. | Keep the request scoped to a valid section; show a clear prompt to select one. |
| ERR-03 | AI provider is not configured. | Use visibly labelled demo mode; do not imply a live AI response. |
| ERR-04 | AI provider is unreachable, times out, returns an error, or returns an empty response. | Show an actionable error; retain prompt and existing canvas content; do not insert a failed draft. |
| ERR-05 | Invalid/unreadable image or unsupported upload. | Reject the file with a clear message; preserve existing blocks. |
| ERR-06 | Workspace is inactive or screen capture is denied/unavailable. | Explain that capture could not be completed; do not insert a broken/partial snippet. |
| ERR-07 | Browser storage is unavailable or saved workspace data is malformed. | Show a visible save/load warning and advise exporting a backup where possible. |
| ERR-08 | Export is requested with empty placeholders or incomplete content. | The PRD/SRS expects an export check; exact warning/allow-export behavior needs product confirmation and testing. |
| ERR-09 | User has no grade/subject/lecture selected or the hierarchy is empty. | Provide a usable empty state and prevent actions that require missing context. |

## 7. Use cases

### UC-01 — Create a lecture skeleton
**Actor:** Teacher / creator  
**Preconditions:** A grade and subject are selected.  
**Main flow:** Enter topic → submit → system creates structured sections and placeholders → canvas displays skeleton.  
**Postcondition:** A lecture exists under the selected subject and grade; no completed lecture content has been generated automatically.

### UC-02 — Generate and insert section content
**Actor:** Teacher / creator  
**Preconditions:** A lecture section is selected.  
**Main flow:** Open AI panel → enter prompt → request draft → review/edit/refine/regenerate → select Insert.  
**Postcondition:** Only approved content is inserted into the selected section.

### UC-03 — Add media
**Actor:** Teacher / creator  
**Preconditions:** A lecture and insertion position are available.  
**Main flow:** Choose image upload/library or workspace snippet → select/capture media → insert inline.  
**Postcondition:** A media block appears at the selected position. Snippet output is static.

### UC-04 — Reorder and export
**Actor:** Teacher / creator  
**Preconditions:** A lecture contains sections/blocks.  
**Main flow:** Reorder blocks → verify canvas → allow autosave → export lecture file.  
**Postcondition:** The downloaded file reflects the current lecture structure and fixed appearance marker; actual platform import remains separately validated.

## 8. Out of scope and dependencies

### 8.1 Not requirements of the supplied module PRD
- Public landing pages and company website.
- User registration, login, password recovery, route guards, and account administration.
- Cloud database, shared persistence, multi-user collaboration, and role-based access.
- Direct lecture publishing.
- Interactive embedded workspace snippets.
- Creator-controlled visual theme customization.

The full application may pursue some of these as a separate product phase, but they are not acceptance criteria for this PRD-derived lecture-authoring module.

### 8.2 External dependencies / decisions
1. Platform-owned final lecture export schema, extension, MIME type, and validator.
2. Production curriculum data and authoritative grade/subject/lecture identifiers.
3. Actual parallel-workspace capture API and supported capture permissions.
4. Production asset library and media storage contract.
5. Approved AI provider/model and production configuration.
6. Supported browsers, devices, screen sizes, and accessibility target.
7. Expected behavior for empty placeholders at export.
8. Whether the AI context should exclude the active lecture from prior-lecture context and how prior lectures are ordered.

## 9. Acceptance and traceability

The complete PRD DoD-to-requirement-to-test mapping is maintained in [`docs/test-matrix.md`](test-matrix.md). The AI refinement prompt-construction fix and unit regression tests are tracked separately in PR #36; they are recorded as code/unit-test evidence, not as completed browser acceptance for this SRS branch. The matrix distinguishes:
- code evidence and automated unit/API coverage;
- manual browser checks not yet executed;
- production/platform dependencies not testable from the current demo.

A requirement is not considered fully accepted merely because related code exists. Manual and integration evidence must be recorded separately. No unrun browser test is marked passed.

## 10. References
1. CodnBots, *AI Lecture Generation Tool — Product Requirement Document*, Version 1.0 (Draft), 5 pages, supplied project source.
2. Repository `README.md` — current demo setup and behavior.
3. Repository `src/domain.ts`, `src/domain.test.ts`, `src/storage.ts`, `src/App.tsx`, `server/app.mjs`, and `server/ai-provider.mjs` — implementation evidence.
4. `docs/lead-product-scope.md` and `docs/lead-export-media-contract.md` — wider product boundary and current export/media limitations.
