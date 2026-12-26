# CodnBots Studio — Usability and Accessibility Checklist

## Scope and result labels

This checklist records observed behavior in the integrated local preview and remaining QA checks. It complements the SRS and test matrix.

- **Observed — screenshot:** directly visible in a screenshot from the running app.
- **Code-inspected:** implementation contains the behavior, but the interaction was not independently exercised in this QA pass.
- **Pending:** requires runtime, keyboard, assistive-technology or responsive review.
- **Not verified:** depends on an external integration or deployment not configured here.

No item is marked passed solely because a control exists in source code. No automated test, full keyboard audit, screen-reader audit or production integration test is claimed as run.

## 1. Navigation and page structure

| ID | Check and reproduction | Observed result |
|---|---|---|
| NAV-01 | Open Home and inspect primary navigation. | **Observed — screenshot:** Home, Workspace, Studio and Block Lab are visible in the supplied captures. |
| NAV-02 | Open each destination and identify the active page. | **Observed — screenshot:** Workspace and Block Lab captures show the selected navigation item; Studio capture shows the Studio view. |
| NAV-03 | Use the Home skip link with keyboard focus. | **Code-inspected:** Skip to content link targets the main content. Keyboard behavior pending. |
| NAV-04 | Check navigation wrapping, focus and overlap at narrow widths. | **Pending:** no narrow-viewport evidence captured. |
| NAV-05 | Attempt navigation during an unfinished save or modal operation. | **Code-inspected:** navigation protection exists. Runtime edge cases pending. |

## 2. Workspace and curriculum

| ID | Check and reproduction | Observed result |
|---|---|---|
| WS-01 | Open Workspace and inspect curriculum totals. | **Observed — screenshot:** totals for grades, subjects, lectures and saved visuals are visible. |
| WS-02 | Search by lecture title, subject and grade. | **Code-inspected:** search filters these fields. Interaction result pending. |
| WS-03 | Select a grade filter and compare the lecture list. | **Code-inspected:** grade filtering exists. Interaction result pending. |
| WS-04 | Select a lecture from the index. | **Observed — screenshot:** lecture rows and open affordance are visible. Successful navigation not independently recorded. |
| WS-05 | Search for a value with no matches, then clear filters. | **Code-inspected:** no-match state and Clear filters action exist. Runtime result pending. |
| WS-06 | Open Workspace with unreadable stored data in an isolated test profile. | **Code-inspected:** recovery warning is displayed without changing stored data. Controlled test pending. |

## 3. Studio and lesson authoring

| ID | Check and reproduction | Observed result |
|---|---|---|
| ST-01 | Open the sample lecture *How sensors help robots understand the world*. | **Observed — screenshot:** curriculum panel, selected lecture, section outline and editing canvas are visible. |
| ST-02 | Select another section and edit a content block. | **Pending:** screenshot shows editor but not this interaction. |
| ST-03 | Reorder a content block and use section controls. | **Code-inspected:** editor controls exist. Runtime interaction pending. |
| ST-04 | Edit content and wait for the save indicator. | **Observed — screenshot:** Studio displayed **All changes saved**. A save transition was not captured. |
| ST-05 | Trigger a controlled save failure in an isolated profile and follow recovery guidance. | **Pending:** not tested against real browser data. |
| ST-06 | Export a lecture and inspect the downloaded file. | **Code-inspected:** export action exists; file content and downstream compatibility not verified. |

## 4. AI drafting and visuals

| ID | Check and reproduction | Observed result |
|---|---|---|
| AI-01 | Select a section, open Drafts and inspect the prompt workflow. | **Observed — screenshot:** Drafting desk asks the teacher to select a section and describe the learning goal. |
| AI-02 | Inspect the displayed drafting mode. | **Observed — screenshot:** Studio capture labels the mode **Demo mode**. |
| AI-03 | Request a draft, review it and explicitly insert it. | **Code-inspected:** section-scoped drafting and teacher-controlled insertion exist. Runtime interaction pending. |
| AI-04 | Configure and test a live external AI provider. | **Not verified:** live provider connectivity is not claimed. |
| VIS-01 | Add an image to a section and review its caption. | **Code-inspected:** image/media workflow exists. Runtime interaction pending. |
| VIS-02 | Open Asset library and insert a reusable resource. | **Code-inspected:** toolbar entry exists. Runtime interaction pending. |
| VIS-03 | Use Capture workspace and review the capture before insertion. | **Code-inspected:** capture workflow exists. Runtime interaction pending. |

## 5. Block Lab

| ID | Check and reproduction | Observed result |
|---|---|---|
| LAB-01 | Open Block Lab and inspect its environment label. | **Observed — screenshot:** page states **LOCAL SIMULATION · NO HARDWARE**. |
| LAB-02 | Inspect arena choices, brief and hint. | **Observed — screenshot:** five supplied arenas and mission brief/hint control are visible. |
| LAB-03 | Inspect commands available in the palette. | **Observed — screenshot:** movement, turning, wait and Repeat commands are visible. |
| LAB-04 | Reorder blocks using arrows or drag-and-drop. | **Observed — screenshot:** up/down and remove controls are visible; panel explains drag-to-reorder. Actual movement pending. |
| LAB-05 | Enter a numeric value and close a Repeat/If group with End group. | **Observed — screenshot:** Repeat value and End group block are visible. Input validation pending. |
| LAB-06 | Run, Step, Stop and Reset a program. | **Code-inspected:** controls exist. Runtime behavior pending. |
| LAB-07 | Inspect robot position, obstacles and mission progress. | **Observed — screenshot:** virtual grid, robot and obstacles are visible. Mission completion not independently tested. |
| LAB-08 | Save locally, download JSON and preview a selected JSON before opening. | **Code-inspected:** these flows exist. Runtime behavior pending. |
| LAB-09 | Open Block Lab from a lecture section and use Save & preview in lecture. | **Observed — screenshot:** lecture/section context and action are visible. Snapshot insertion pending. |
| LAB-10 | Confirm inserted lecture snapshot is static. | **Code-inspected:** snapshot is a static visual. Runtime review pending. |

## 6. Backup, account access and transfer

| ID | Check and reproduction | Observed result |
|---|---|---|
| BK-01 | Open Workspace and locate Keep a local copy. | **Observed — screenshot:** Download workspace backup action is visible. |
| BK-02 | Locate Inspect a backup and read its explanatory text. | **Observed — screenshot:** file selection is visible; text states up to 24 MiB and read-only inspection without restore, render or upload. |
| BK-03 | Select valid and invalid backups in an isolated profile. | **Code-inspected:** structural validation and error handling exist. File-selection outcomes pending. |
| BK-04 | Confirm inspection leaves current workspace unchanged. | **Code-inspected:** inspection is read-only. Controlled before/after comparison pending. |
| AC-01 | Open Account access with account service unavailable. | **Code-inspected:** unavailable, signed-out and restricted states are handled. Runtime state depends on server configuration. |
| AC-02 | Verify real identity-provider login and logout. | **Not verified:** external identity integration is not configured/approved in this QA pass. |
| AC-03 | Open a server workspace as viewer and confirm read-only behavior. | **Code-inspected:** viewer is routed to a read-only view. Runtime integration pending. |
| AC-04 | Attempt transfer into an eligible empty revision-zero workspace. | **Code-inspected:** import requires supported backup, explicit confirmation and eligible empty workspace. Integration test pending. |
| AC-05 | Change server revision before import and confirm conflict handling. | **Code-inspected:** revision conflict returns without overwriting server data. Integration test pending. |

## 7. Accessibility and responsive review

| ID | Check and reproduction | Observed result |
|---|---|---|
| A11Y-01 | Navigate Home, Workspace, Studio and Block Lab using keyboard only. | **Pending:** full keyboard walkthrough not recorded. |
| A11Y-02 | Verify visible focus on navigation, links, buttons, selects and file inputs. | **Pending:** focus-visibility audit not recorded. |
| A11Y-03 | Verify form controls expose accessible names. | **Code-inspected:** explicit labels/ARIA names exist on several controls. Complete accessibility-tree review pending. |
| A11Y-04 | Verify status and error messages are announced. | **Code-inspected:** live/status and alert roles are used in key flows. Screen-reader test pending. |
| A11Y-05 | Use Block Lab without drag-and-drop. | **Code-inspected:** up/down controls provide an alternative. Keyboard interaction pending. |
| A11Y-06 | Check dialog focus management and Escape/close behavior. | **Pending:** dialog focus audit not recorded. |
| A11Y-07 | Test desktop, tablet and mobile widths and increased zoom. | **Pending:** responsive measurements not captured. |
| A11Y-08 | Enable reduced motion and inspect Home animation behavior. | **Code-inspected:** Home includes a motion pause control. System reduced-motion behavior requires runtime review. |

## 8. Header/banner review

| ID | Check and reproduction | Observed result |
|---|---|---|
| HDR-01 | Open Studio and distinguish branding/context from primary navigation. | **Observed — screenshot:** branded top area, curriculum context and application navigation are visible. |
| HDR-02 | Locate save status while editing. | **Observed — screenshot:** **All changes saved** is visible. |
| HDR-03 | Check whether stacked header/navigation rows create visual competition. | **Pending visual review:** compare desktop and narrow layouts before proposing a design change. |
| HDR-04 | Check controls for overlap at 1440, 1024, 390 and 320 px widths. | **Pending:** no viewport-specific evidence recorded. |

## 9. Repository screenshot evidence

The target branch `lead/unified-app-preview` already contains these sample-content screenshots under `docs/images/`; the teacher guide links to them using relative paths:

- `docs/images/workspace.jpg` — Workspace curriculum index and summary.
- `docs/images/studio.jpg` — Studio editor and Drafting desk.
- `docs/images/block-lab.jpg` — Block Lab local simulator.
- `docs/images/studio-arabic.jpg` — Arabic Studio view.

These images support only the checklist items explicitly labelled **Observed — screenshot**. They do not establish that buttons, navigation, save transitions, keyboard operation, screen-reader announcements or responsive layouts were exercised. Those checks remain pending unless separately recorded with reproducible results.

## 10. Completion criteria

Before final QA sign-off:

1. Complete pending keyboard, focus, screen-reader and responsive checks.
2. Exercise editing, save, draft, export, Block Lab and backup flows in an isolated test profile.
3. Verify external identity, database and AI integrations only in an approved staging environment; otherwise keep them marked not verified.
4. Add repository-hosted screenshots if the reviewer requires image assets.
5. Record actual failures with reproduction steps and do not convert pending items into passes without evidence.
