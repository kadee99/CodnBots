# CodnBots Studio — Usability and Accessibility Checklist

## Scope and result labels

This checklist records observed behavior in the integrated local preview and the remaining checks needed for QA. It complements the SRS and test matrix; it does not replace them.

- **Observed — screenshot:** directly visible in a screenshot captured from the running app.
- **Code-inspected:** the implementation contains the described behavior, but the interaction has not been independently exercised in this QA pass.
- **Pending:** requires a further runtime, keyboard, assistive-technology or responsive check.
- **Not verified:** depends on an external integration or deployment that is not configured here.

No item is marked passed solely because a control exists in source code. No automated test, full keyboard audit, screen-reader audit or production integration test is claimed as run.

## 1. Navigation and page structure

| ID | Check and reproduction | Observed result |
|---|---|---|
| NAV-01 | Open Home and inspect the primary navigation. | **Observed — screenshot:** Home, Workspace, Studio and Block Lab are visible in the supplied Home/Workspace/Block Lab captures. |
| NAV-02 | Open each destination and identify the active page. | **Observed — screenshot:** the supplied Workspace and Block Lab captures show the selected navigation item. Studio capture supplied in chat also shows the Studio view. |
| NAV-03 | On Home, use the skip link with keyboard focus. | **Code-inspected:** a Skip to content link targets the main content. Keyboard behavior pending. |
| NAV-04 | At narrow widths, check navigation wrapping, focus visibility and control overlap. | **Pending:** no narrow-viewport evidence captured. |
| NAV-05 | Attempt navigation during an unfinished save or modal operation. | **Code-inspected:** navigation protection is implemented in the application flow. Runtime edge cases pending. |

## 2. Workspace and curriculum

| ID | Check and reproduction | Observed result |
|---|---|---|
| WS-01 | Open Workspace and inspect curriculum totals. | **Observed — screenshot:** the supplied capture shows totals for grades, subjects, lectures and saved visuals. |
| WS-02 | Search for a known lecture title, subject and grade. | **Code-inspected:** the search filters lecture entries by these fields. Interaction result pending. |
| WS-03 | Select a grade filter and compare the lecture list. | **Code-inspected:** grade filtering is implemented. Interaction result pending. |
| WS-04 | Select a lecture from the index. | **Observed — screenshot:** lecture rows and their open affordance are visible. Successful navigation not independently recorded in this checklist. |
| WS-05 | Search for a value with no matches, then clear the filters. | **Code-inspected:** a no-match state and Clear filters action are present. Runtime result pending. |
| WS-06 | Open Workspace when stored data is unreadable. | **Code-inspected:** dashboard displays a recovery warning and avoids changing stored data. Controlled failure test pending. |

## 3. Studio and lesson authoring

| ID | Check and reproduction | Observed result |
|---|---|---|
| ST-01 | Open the sample lecture *How sensors help robots understand the world*. | **Observed — screenshot:** curriculum panel, selected lecture, section outline and editing canvas were visible in the supplied Studio capture. |
| ST-02 | Select a different section and edit a content block. | **Pending:** the supplied screenshot shows the editor but does not document this interaction. |
| ST-03 | Reorder a content block and use section controls. | **Code-inspected:** editor controls are present. Runtime interaction pending. |
| ST-04 | Edit content and wait for the save indicator. | **Observed — screenshot:** Studio displayed **All changes saved**. A save transition was not captured. |
| ST-05 | Trigger a controlled save failure and follow recovery guidance. | **Pending:** do not simulate by deleting real browser data. Use an isolated test profile. |
| ST-06 | Use Export lecture and inspect the downloaded file. | **Code-inspected:** export action exists; file content and downstream platform compatibility not verified. |

## 4. AI drafting and visuals

| ID | Check and reproduction | Observed result |
|---|---|---|
| AI-01 | Select a section, open Drafts and inspect the prompt workflow. | **Observed — screenshot:** Drafting desk asks the teacher to select a section and describe the learning goal. |
| AI-02 | Inspect the displayed drafting mode. | **Observed — screenshot:** the Studio capture labels the mode **Demo mode**. |
| AI-03 | Request a draft, review it and explicitly insert it. | **Code-inspected:** section-scoped drafting and teacher-controlled insertion are implemented. Draft generation and insertion interaction not recorded here. |
| AI-04 | Configure and test a live external AI provider. | **Not verified:** no live provider connectivity is claimed. |
| VIS-01 | Add an image to a section and review its caption. | **Code-inspected:** image/media workflow exists. Runtime interaction pending. |
| VIS-02 | Open Asset library and insert a reusable resource. | **Code-inspected:** toolbar entry exists. Runtime interaction pending. |
| VIS-03 | Use Capture workspace and review the capture before insertion. | **Code-inspected:** capture workflow and screenshot fallback are documented in repository implementation. Runtime interaction pending. |

## 5. Block Lab

| ID | Check and reproduction | Observed result |
|---|---|---|
| LAB-01 | Open Block Lab and inspect its environment label. | **Observed — screenshot:** page states **LOCAL SIMULATION · NO HARDWARE**. |
| LAB-02 | Select an arena and inspect its brief and hint. | **Observed — screenshot:** five supplied arenas and the mission brief/hint control are visible. |
| LAB-03 | Add commands from the palette. | **Observed — screenshot:** movement, turning, wait and Repeat commands are visible in the palette. |
| LAB-04 | Reorder program blocks using arrows or drag-and-drop. | **Observed — screenshot:** each block shows up/down and remove controls; the panel explains drag-to-reorder. Actual movement interaction pending. |
| LAB-05 | Enter a numeric value and close a Repeat/If group with End group. | **Observed — screenshot:** a Repeat value and End group block are visible. Input validation interaction pending. |
| LAB-06 | Run, Step, Stop and Reset a program. | **Code-inspected:** all four controls are implemented. Runtime behavior pending. |
| LAB-07 | Inspect robot position, obstacles and mission progress. | **Observed — screenshot:** virtual grid, robot and obstacles are visible. Mission completion behavior not independently tested. |
| LAB-08 | Save locally, download JSON and inspect a selected JSON before opening. | **Code-inspected:** local save, download and preview-before-open flows are implemented. Runtime behavior pending. |
| LAB-09 | Open Block Lab from a lecture section and use Save & preview in lecture. | **Observed — screenshot:** lecture/section context and the Save & preview in lecture action are visible. Snapshot insertion interaction pending. |
| LAB-10 | Confirm that the inserted lecture snapshot is static. | **Code-inspected:** snapshot is a static visual. Runtime review pending. |

## 6. Backup, account access and transfer

| ID | Check and reproduction | Observed result |
|---|---|---|
| BK-01 | Open Workspace and locate Keep a local copy. | **Observed — screenshot:** Download workspace backup action is visible. |
| BK-02 | Locate Inspect a backup and check its explanatory text. | **Observed — screenshot:** file selection is visible; text states up to 24 MiB and read-only inspection without restore, render or upload. |
| BK-03 | Select a valid and invalid backup in an isolated test profile. | **Code-inspected:** structural validation and error handling are implemented. File-selection outcomes pending. |
| BK-04 | Confirm inspection leaves the current workspace unchanged. | **Code-inspected:** inspection is read-only. Controlled before/after runtime comparison pending. |
| AC-01 | Open Account access with the account service unavailable. | **Code-inspected:** unavailable, signed-out and restricted states are handled. Runtime state depends on server configuration. |
| AC-02 | Verify a real identity-provider login and logout. | **Not verified:** external identity integration is not configured/approved by this QA pass. |
| AC-03 | Open a server workspace as viewer and confirm read-only behavior. | **Code-inspected:** viewer is routed to a read-only reader view. Runtime integration pending. |
| AC-04 | Attempt transfer into an eligible empty revision-zero workspace. | **Code-inspected:** import requires supported backup, explicit confirmation and eligible empty workspace. Integration test pending. |
| AC-05 | Change server revision before import and confirm conflict handling. | **Code-inspected:** revision conflict returns without overwriting server data. Integration test pending. |

## 7. Accessibility and responsive review

| ID | Check and reproduction | Observed result |
|---|---|---|
| A11Y-01 | Navigate Home, Workspace, Studio and Block Lab using keyboard only. | **Pending:** full keyboard-only walkthrough not recorded. |
| A11Y-02 | Verify visible focus on navigation, links, buttons, selects and file inputs. | **Pending:** focus-visibility audit not recorded. |
| A11Y-03 | Verify all form controls expose accessible names. | **Code-inspected:** several controls have explicit labels/ARIA names. Complete accessibility-tree review pending. |
| A11Y-04 | Verify status and error messages are announced by assistive technology. | **Code-inspected:** live/status and alert roles are used in key flows. Screen-reader test pending. |
| A11Y-05 | Use Block Lab without drag-and-drop. | **Code-inspected:** up/down block controls provide an alternative. Keyboard interaction pending. |
| A11Y-06 | Check dialog focus management and Escape/close behavior. | **Pending:** no dialog focus audit recorded. |
| A11Y-07 | Test at desktop, tablet and mobile widths and at increased browser zoom. | **Pending:** responsive measurements and screenshots not captured. |
| A11Y-08 | Enable reduced motion and verify animated Home content respects the preference. | **Code-inspected:** Home includes a motion pause control. System reduced-motion behavior requires runtime review. |

## 8. Header/banner review — related to the Studio navigation polish

| ID | Check and reproduction | Observed result |
|---|---|---|
| HDR-01 | Open Studio and distinguish branding/context from primary navigation. | **Observed — screenshot:** the Studio capture shows the branded top area, curriculum context and application navigation. |
| HDR-02 | Locate the save status while editing. | **Observed — screenshot:** **All changes saved** is visible in the supplied Studio capture. |
| HDR-03 | Check whether stacked header/navigation rows create visual competition. | **Pending visual review:** capture and compare desktop and narrow layouts before proposing a final design change. |
| HDR-04 | Check header controls for overlap or loss of access at 1440, 1024, 390 and 320 px widths. | **Pending:** no viewport-specific evidence recorded. |

## 9. Evidence captured

Screenshots use sample curriculum content and contain no visible student records, credentials or API keys.

- `docs/images/workspace-backup.png` — Workspace curriculum overview, backup download and read-only inspection sections.
- `docs/images/block-lab-overview.png` — arena choices and lecture-context snapshot workflow.
- `docs/images/block-lab-program.png` — command palette, program editor and virtual test arena.
- Studio editor and Drafting desk were also shown in the conversation; a repository image file for that capture has not been added in this draft.

## 10. Completion criteria

Before final QA sign-off:

1. Complete the pending keyboard, focus, screen-reader and responsive checks.
2. Exercise the main editing, save, draft, export, Block Lab and backup flows in an isolated test profile.
3. Verify external identity, database and AI integrations only in an approved staging environment; otherwise keep them marked not verified.
4. Add any further original screenshots required by the reviewer, with captions and alternative text.
5. Record actual failures with reproduction steps and do not convert pending items into passes without evidence.
