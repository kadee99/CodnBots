# Final Project Report

## CodnBots Studio – AI Lecture Generation Tool

| Field | Detail |
|---|---|
| Project | CodnBots Studio |
| Module | AI Lecture Generation Tool (Lecture Creation) |
| Course | SE-200 Software Engineering, BESE-16B |
| Instructor | Dr. Mehvish Rashid |
| Prepared by | Kareem Azzam, Hassan Ghazi, Muhammad Shahmeer Shaheedi, Maryam Ateeq |
| Report date | 21 December 2026 |

## 1. Introduction

### 1.1 Purpose

CodnBots Studio helps teachers prepare structured lectures. A teacher selects a grade and subject, enters a topic and develops the lecture one section at a time. This report describes the final classroom prototype, the decisions behind its design and the results of testing the integrated application.

### 1.2 Problem Statement

A robotics teacher may need a lesson outline, a diagram and the result of a robot program to explain a single concept. When the program changes, the teacher must keep the illustration and the explanation consistent. The teacher must also check that new material builds on what the class has already covered.

### 1.3 Objectives

1. Organize lectures by grade and subject so teachers can find and reuse earlier work.
2. Give teachers control over the wording and placement of every suggested passage.
3. Bring diagrams and robot simulation results into the relevant lecture section.
4. Preserve edits through interruptions and export a lecture with its supporting visuals.

### 1.4 Scope of Delivery

The classroom version runs locally. It includes the lecture editor, a reusable image library, a robot simulator and an English and Arabic interface. Teachers can complete the demonstration without a service account or provider key. The delivered workflow ends with a downloaded lecture file. Publication to the wider CodnBots platform remains outside the module.

## 2. Project Planning and Management

### 2.1 Development Approach

The team converted the product requirements into a Software Requirements Specification (SRS) and a test matrix. Work on architecture and requirements proceeded in parallel. Once the team agreed on the lecture structure, the editor and interface could use the same data model.

The team divided the work into six packages. The first five covered architecture, editing, AI integration, interface design and testing with documentation. The sixth brought the team together to check how the editor, storage, drafting service and export file worked together.

### 2.2 Division of Work

| Team member | Responsibilities |
|---|---|
| Kareem Azzam | Led the project, defined the architecture and service interfaces, integrated the Arabic interface and reviewed the combined build. |
| Hassan Ghazi | Developed curriculum and editor operations, block ordering, validation and tests for saving and reopening work. |
| Muhammad Shahmeer Shaheedi | Led visual design, responsive layouts, theme controls and interaction improvements across screen sizes. |
| Maryam Ateeq | Prepared the SRS, test matrix and teacher guide. Contributed the responsive header and project logo. |

### 2.3 Version Control and Review

Contributors worked on separate Git branches. Each handoff identified the change, the checks performed and any remaining limitations. The team used [pull request #24](https://github.com/kadee99/CodnBots/pull/24) to review the integrated application. The report refers to revision [`69947cb`](https://github.com/kadee99/CodnBots/tree/69947cbad9e3cdca62a6c5eb1a3e799a80b3528c) so that the source and test evidence can be compared directly.

### 2.4 Changes During Integration

An early refinement design combined the teacher’s instruction and the edited draft in a single field. A long draft could exceed the 4,000-character instruction limit. The team separated the two inputs. The teacher can now submit up to 20,000 characters of reviewed text alongside the instruction. A regression test checks that the next request includes the earlier draft.

The documentation and implementation branches used different requirement numbers. The team retained the integrated SRS identifiers and mapped all 13 acceptance scenarios to the corresponding tests. This preserved the links between each requirement and its evidence.

### 2.5 Managing the Risk of Data Loss

The team retained a recovery path for unreadable browser data when combining the editor changes. Workspace offers a copy of the original data before any repair attempt. A browser test checks that the downloaded copy matches the damaged input and that the stored data remains unchanged.

## 3. System Design and Implementation

### 3.1 Application Architecture

The React and TypeScript interface handles editing and preview. Vite builds the application, and a Node.js server serves the compiled files and handles API requests. The local classroom version stores work in the browser. Account-based workspaces use a separate server connection when configured.

| Component | Responsibility |
|---|---|
| Workspace | Indexes lectures by grade and subject. Search and filters help the teacher reopen a particular lecture. |
| Studio | Displays the section outline, editing canvas and drafting controls. Changes to block order appear in the preview. |
| Drafting service | Builds a request for one section. Demo mode returns a sample response. A configured server can contact an external provider. |
| Media library | Stores reusable visuals and validates image files. Teachers can add a diagram, a screen capture or a saved simulation result. |
| Block Lab | Runs a sequence of robot commands in a simulated arena and records movement, scans and the final position. |
| Export | Checks for unfinished work and packages the lecture and embedded visuals in a versioned JSON file. |

### 3.2 Curriculum Data Model

A grade contains subjects. Each subject contains lectures, each lecture contains sections and each section holds an ordered list of content blocks. Every item has an identifier. Moving a block changes its position while preserving its identity. The seven block types are text, heading, subheading, image, workspace snippet, divider and spacer.

### 3.3 Persistence and Access Control

Local Studio saves edits automatically in the current browser profile. If another tab has saved a newer copy, Studio stops the older tab from overwriting it. The teacher can download the unsaved workspace before reloading the latest copy. Conflict detection applies to the whole workspace.

In the server version, the teacher saves explicitly. The server checks the session, workspace membership, role and revision before accepting a write. Owners and editors can save changes. Viewers have read-only access. PostgreSQL transactions keep related changes together so that a failed operation can roll back without leaving a partial lecture.

### 3.4 Image Validation and Export

Studio accepts PNG, JPEG and WebP uploads up to 5 MB. Before export, it flags unfinished sections so the teacher can correct them or continue. A `.codnbots-lecture.json` file carries one lecture and its visuals in schema version 1.0. A separate workspace backup preserves the full local collection.

## 4. Lecture Creation in Studio

### 4.1 Creating and Editing a Lecture

A teacher opens Workspace, selects a grade and subject and enters a topic. Studio creates four editable sections with prompts. The teacher can rename a section, add content and move blocks using drag and drop or the move buttons. Figure 1 shows a Grade 7 Robotics lecture in the editor.

![Grade 7 Robotics lecture, with a curriculum outline, editing canvas and drafting desk](images/studio.jpg)

*Figure 1. A Grade 7 lecture on robot sensors in Studio, from the teacher guide.*

### 4.2 Reviewing a Suggested Passage

The drafting desk gives priority to the selected section and includes the grade, subject, current lecture and material from up to four earlier lectures in the same subject. The teacher can edit, refine, regenerate or discard a suggestion. The passage enters the lecture only when the teacher selects “Insert into canvas.”

If the teacher changes sections while a request is in progress, the reply remains attached to the original section. This prevents a delayed answer from appearing under the wrong heading.

### 4.3 Language and Layout

Switching to Arabic changes the interface to right-to-left reading order. Existing lecture text and drafts keep their original wording. On a phone, the drafting desk appears below the canvas so that teachers can review a passage without covering the section they are editing.

## 5. Prototype Demonstration

### 5.1 Grade 7 Robotics Activity

The demonstration uses a lecture titled “Two scans and a dock.” The teacher asks whether driving through a checkpoint counts as scanning it. In the Block Lab warehouse, the robot must scan two stations and reach the dock. The class can step through the program to see which commands run at each station.

### 5.2 Test Runs and Observations

| Program | Steps | Stations scanned | Blocked moves | At dock | Result |
|---|---|---|---|---|---|
| Original route | 16 | 1 of 2 | 0 | Yes | Fail |
| Corrected route | 17 | 2 of 2 | 0 | Yes | Pass |

In the first run the robot reached the second station and turned south immediately. The teacher inserted a Scan command just before that turn and ran the program again. The route stayed the same. The extra step recorded the missing scan and satisfied the last mission condition.

![Block Lab mission selection, commands, program and test arena](images/block-lab.jpg)

*Figure 2. Block Lab controls and arena selection. Choose Warehouse inventory to reproduce the two runs above.*

### 5.3 Returning the Result to the Lecture

The teacher selects “Save & preview in lecture”, checks the destination section and inserts a static image of the result. The program remains separately editable. Students can compare both runs and explain why checking the final position alone would have missed the error.

## 6. Testing and Results

### 6.1 Automated Verification

On 20 December 2026, all four GitHub Actions workflows passed for the source tree corresponding to revision [`69947cb`](https://github.com/kadee99/CodnBots/tree/69947cbad9e3cdca62a6c5eb1a3e799a80b3528c). The table separates test cases, browser checkpoints and database checks.

| Workflow | Recorded result |
|---|---|
| [Quality checks](https://github.com/kadee99/CodnBots/actions/runs/50664184520) | All 179 tests in 24 files passed. The linter reported no errors or warnings, and the production build completed. |
| [Studio](https://github.com/kadee99/CodnBots/actions/runs/50664184513) | 14 Chromium checkpoints passed, including editing, draft refinement, section selection, image reuse, export and reload. |
| [Application entry](https://github.com/kadee99/CodnBots/actions/runs/50664184510) | 30 Chromium checkpoints passed across navigation, Arabic layout, save recovery, Block Lab and simulated account responses. |
| [PostgreSQL](https://github.com/kadee99/CodnBots/actions/runs/50664184588) | Four groups of checks passed in a temporary database. They covered sessions, workspace isolation, curriculum changes and private media. |

### 6.2 Functional Test Results

The 13 functional test cases below use the identifiers from the integrated SRS and test matrix.

| Test cases | SRS reference | Result and scope |
|---|---|---|
| TC-001–004 | FR-001–005, 011 | Local checks passed for creation, reopening, preview and section selection. |
| TC-005–008 | FR-006, 007, 014–016 | Demo drafting, refinement and approval passed. Studio rejected a malformed response. Live output quality and timeouts need testing. |
| TC-009–010 | FR-008, 009, 019, 020 | Snapshot insertion and image reuse passed. Studio rejected a GIF. Capture permissions and other upload cases need manual checks. |
| TC-011 | FR-010 | Move buttons passed. Drag logic has automated tests. Manual drag and drop still needs checking. |
| TC-012 | FR-012, 017, 018 | Local reload, retry after a simulated save failure and protection against stale edits passed. |
| TC-013 | FR-013, 021 | Studio flagged unfinished work and exported JSON with images. External import remains unverified. |

### 6.3 Interpretation

Browser tests covered widths from 320 to 1440 pixels and simulated account responses. Database tests used real transactions and verified rollback. Live sign-in remains unverified.

## 7. Evaluation and Conclusion

### 7.1 Assessment Against the Objectives

The local prototype supports the complete classroom exercise. A teacher can reopen a lecture, review and insert a suggested passage, add a simulation result and export the lesson. During the demonstration, the selected section gained exactly one block after approval. It gained none when the draft first arrived. This directly tested the teacher’s control over generated content.

### 7.2 Remaining Evaluation

The SRS defines the following targets for further evaluation. The automated tests do not establish whether teachers can complete the task unaided or whether the content fits their grade level.

| Requirement | Evaluation still required |
|---|---|
| Usability (NFR-01) | After a ten-minute introduction, observe at least five teachers. At least 90% should complete the task unaided, with a System Usability Scale score of 70 or above. |
| Performance (NFR-03) | Measure edits in a lecture with 200 blocks. At least 95% of preview updates should complete within 500 milliseconds. The export target is 30 seconds. |
| Content quality (NFR-06) | Review at least 20 live responses per grade. At least 90% should suit the grade and no more than 10% should repeat earlier concepts. |

### 7.3 Conclusion

The project delivered a local lecture authoring tool that keeps the teacher in control of each insertion. The main integration lesson was to test what happens to the teacher’s work when conditions change. Switching sections during drafting and editing from two tabs exposed risks that a straightforward create-and-export test would miss.

## 8. Project Files and Reproduction

### 8.1 Running the Classroom Version

Extract `CodnBots-Release.zip` and use Node.js 24 or later. On Windows, open `Start-CodnBots.cmd`. Alternatively, run `node demo.mjs` from the extracted folder. Open http://127.0.0.1:8787/ and keep the terminal open. Reopen the same address in the same browser profile to retrieve local edits.

To reproduce the build from GitHub, download revision [`69947cb`](https://github.com/kadee99/CodnBots/tree/69947cbad9e3cdca62a6c5eb1a3e799a80b3528c) from the first reference. With Node.js 24 and npm 11, run `npm ci`, `npm run build` and `npm start` in that order from the project folder. Use the same local address to open the application.

### 8.2 References

1. [CodnBots Studio source code](https://github.com/kadee99/CodnBots/tree/69947cbad9e3cdca62a6c5eb1a3e799a80b3528c), GitHub repository kadee99/CodnBots, revision [`69947cb`](https://github.com/kadee99/CodnBots/tree/69947cbad9e3cdca62a6c5eb1a3e799a80b3528c).
2. [Software Requirements Specification](SRS.md) and [Test Matrix](test-matrix.md), including the acceptance scenarios.
3. [Team Work Plan](team-work-plan.md), [Final Integration Record](handoffs/24-final-integration.md) and [Teacher User Guide](user-guide.md).
