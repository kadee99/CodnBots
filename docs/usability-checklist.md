# CodnBots Studio — Usability and Accessibility Checklist

## Scope and result labels

This checklist records observed behavior in the integrated local preview and remaining QA checks. It complements the SRS and test matrix.

- **Observed — screenshot:** directly visible in a screenshot from the running app.
- **Code-inspected:** implementation contains the behavior, but the interaction was not independently exercised in this QA pass.
- **Pending:** requires runtime, keyboard, assistive-technology or responsive review.
- **Not verified:** depends on an external integration or deployment not configured here.

No item is marked passed solely because a control exists in source code. The 20 December integration review added Chromium checks with synthetic data. The full keyboard, screen-reader and production audits remain open.

## 1. Navigation and page structure

| ID | Check and reproduction | Observed result |
|---|---|---|
| NAV-01 | Open Home and inspect primary navigation. | **Observed — screenshot:** Home, Workspace, Studio and Block Lab are visible in the supplied captures. |
| NAV-02 | Open each destination and identify the active page. | **Observed — screenshot:** Workspace and Block Lab captures show the selected navigation item; Studio capture shows the Studio view. |
| NAV-03 | Use the Home skip link with keyboard focus. | **Browser check** Tab focused Skip to content and Enter moved focus to main. |
| NAV-04 | Check navigation wrapping, focus and overlap at narrow widths. | **Browser check** Desktop and phone headers fit the viewport at the tested sizes. |
| NAV-05 | Attempt navigation during an unfinished save or modal operation. | **Browser check** Unsent prompt disabled navigation. Clearing it restored access. |

## 2. Workspace and curriculum

| ID | Check and reproduction | Observed result |
|---|---|---|
| WS-01 | Open Workspace and inspect curriculum totals. | **Observed — screenshot:** totals for grades, subjects, lectures and saved visuals are visible. |
| WS-02 | Search by lecture title, subject and grade. | **Browser check** Searching for motors narrowed the list to one matching lecture. |
| WS-03 | Select a grade filter and compare the lecture list. | **Browser check** Grade 8 excluded the Grade 7 match. |
| WS-04 | Select a lecture from the index. | **Browser check** The selected Motors lecture opened and returned to the index. |
| WS-05 | Search for a value with no matches, then clear filters. | **Browser check** Clearing filters restored both sample lectures. |
| WS-06 | Open Workspace with unreadable stored data in an isolated test profile. | **Browser check** Malformed storage remained available for raw download without being overwritten. |

## 3. Studio and lesson authoring

| ID | Check and reproduction | Observed result |
|---|---|---|
| ST-01 | Open the sample lecture *How sensors help robots understand the world*. | **Observed — screenshot:** curriculum panel, selected lecture, section outline and editing canvas are visible. |
| ST-02 | Select another section and edit a content block. | **Browser check** Edited text in a selected section survived reload. |
| ST-03 | Reorder a content block and use section controls. | **Browser check** Used move controls and changed sections. |
| ST-04 | Edit content and wait for the save indicator. | **Browser check** Edited content reached All changes saved and was reopened. |
| ST-05 | Trigger a controlled save failure in an isolated profile and follow recovery guidance. | **Browser check** Injected a failed write. The automatic retry persisted the edit. A separate conflict retained the newer data and offered an unsaved copy. |
| ST-06 | Export a lecture and inspect the downloaded file. | **Browser check** Parsed the downloaded JSON and checked embedded JPEGs and fixed appearance. |

## 4. AI drafting and visuals

| ID | Check and reproduction | Observed result |
|---|---|---|
| AI-01 | Select a section, open Drafts and inspect the prompt workflow. | **Observed — screenshot:** Drafting desk asks the teacher to select a section and describe the learning goal. |
| AI-02 | Inspect the displayed drafting mode. | **Observed — screenshot:** Studio capture labels the mode **Demo mode**. |
| AI-03 | Request a draft, review it and explicitly insert it. | **Browser check** The demo accepted an edited draft after explicit insertion. The refinement request included the original text. |
| AI-04 | Configure and test a live external AI provider. | **Not verified:** live provider connectivity is not claimed. |
| VIS-01 | Add an image to a section and review its caption. | **Browser check** Edited a caption and verified its exported value. |
| VIS-02 | Open Asset library and insert a reusable resource. | **Browser check** Searched for a diagram and reused the saved image. |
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
| LAB-08 | Save locally, download JSON and preview a selected JSON before opening. | **Browser check** Saved, reloaded and downloaded the program. Confirmed import and rejected invalid JSON. |
| LAB-09 | Open Block Lab from a lecture section and use Save & preview in lecture. | **Browser check** Returned to the selected section with the saved preview. |
| LAB-10 | Confirm inserted lecture snapshot is static. | **Browser check** The downloaded lecture contained a static JPEG snippet. |

## 6. Backup, account access and transfer

| ID | Check and reproduction | Observed result |
|---|---|---|
| BK-01 | Open Workspace and locate Keep a local copy. | **Observed — screenshot:** Download workspace backup action is visible. |
| BK-02 | Locate Inspect a backup and read its explanatory text. | **Observed — screenshot:** file selection is visible; text states up to 24 MiB and read-only inspection without restore, render or upload. |
| BK-03 | Select valid and invalid backups in an isolated profile. | **Browser check** Inspected a valid backup and rejected an unsupported schema. |
| BK-04 | Confirm inspection leaves current workspace unchanged. | **Browser check** The stored workspace was unchanged after inspection. |
| AC-01 | Open Account access with account service unavailable. | **Browser check** The demo displayed an unavailable service and a local continuation link. |
| AC-02 | Verify real identity-provider login and logout. | **Not verified:** external identity integration is not configured/approved in this QA pass. |
| AC-03 | Open a server workspace as viewer and confirm read-only behavior. | **Browser check** A simulated viewer session opened a read-only workspace. |
| AC-04 | Attempt transfer into an eligible empty revision-zero workspace. | **Browser check** The simulated owner reviewed and confirmed import to an empty workspace. |
| AC-05 | Change server revision before import and confirm conflict handling. | **Browser check** Simulated conflicts prevented silent replacement. |

## 7. Accessibility and responsive review

| ID | Check and reproduction | Observed result |
|---|---|---|
| A11Y-01 | Navigate Home, Workspace, Studio and Block Lab using keyboard only. | **Pending:** full keyboard walkthrough not recorded. |
| A11Y-02 | Verify visible focus on navigation, links, buttons, selects and file inputs. | **Pending:** focus-visibility audit not recorded. |
| A11Y-03 | Verify form controls expose accessible names. | **Code-inspected:** explicit labels/ARIA names exist on several controls. Complete accessibility-tree review pending. |
| A11Y-04 | Verify status and error messages are announced. | **Code-inspected:** live/status and alert roles are used in key flows. Screen-reader test pending. |
| A11Y-05 | Use Block Lab without drag-and-drop. | **Code-inspected:** up/down controls provide an alternative. Keyboard interaction pending. |
| A11Y-06 | Check dialog focus management and Escape/close behavior. | **Browser check** Escape closed the creation dialog and reopening cleared discarded text. |
| A11Y-07 | Test desktop, tablet and mobile widths and increased zoom. | **Pending:** responsive measurements not captured. |
| A11Y-08 | Enable reduced motion and inspect Home animation behavior. | **Code-inspected:** Home includes a motion pause control. System reduced-motion behavior requires runtime review. |

## 8. Header/banner review

| ID | Check and reproduction | Observed result |
|---|---|---|
| HDR-01 | Open Studio and distinguish branding/context from primary navigation. | **Observed — screenshot:** branded top area, curriculum context and application navigation are visible. |
| HDR-02 | Locate save status while editing. | **Observed — screenshot:** **All changes saved** is visible. |
| HDR-03 | Check whether stacked header/navigation rows create visual competition. | **Browser check** Navigation shares the top bar on desktop and wraps inside the same header on phones. Visual approval remains open. |
| HDR-04 | Check controls for overlap at 1440, 1024, 390 and 320 px widths. | **Browser check** The header geometry test found no overlap at 320, 390, 1024, 1280 and 1440 CSS pixels. |

## 9. Evidence and follow-up

See the [illustrated guide](user-guide.md#10-visual-walkthrough) and [test matrix](test-matrix.md). Earlier screenshot and source observations remain labelled where the integration run did not cover every step. Finish assistive technology, increased zoom, native screen capture, final visual approval and live service checks separately.
