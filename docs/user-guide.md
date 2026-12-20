# CodnBots Studio — Teacher User Guide

This guide covers the integrated local preview on `lead/unified-app-preview`. It is not a production deployment or account-administration manual.

## 1. Start here

Run the application using the repository's [README setup instructions](../README.md), then open the Vite URL printed by the development server. The main navigation links to **Home**, **Workspace**, **Studio** and **Block Lab**. The Home page offers shortcuts to create or continue a lesson, build a robot program and open Account access. The application identifies itself as a local preview.

Select **العربية** to read the interface from right to left. Select **English** to switch back. Use the moon or sun to change the theme independently. Both choices are remembered in this browser when storage is available. Existing lesson text stays in its original language.

## 2. Find or create a lecture

1. Open **Workspace**.
2. Review the totals for grades, subjects, lectures and saved visuals.
3. Search by lecture title, subject or grade, or use the Grade filter.
4. Select a lecture in the Lecture index to open it in Studio.
5. Select **Create new lecture** to start the guided grade, subject and lecture flow.

The Workspace index uses browser-local data. It is not a shared cloud curriculum.

## 3. Edit a lecture in Studio

Open a lecture from Workspace or select one in Studio's curriculum panel. The Studio view contains the curriculum hierarchy, lecture section outline and selected section's editing canvas.

- Select a section in the outline to edit that part of the lecture.
- Use **Heading** for a main idea and **Subheading** for a smaller point. Move the blocks into the order you want. The version under the title changes with each edit.
- The toolbar provides **Block Lab**, **Asset library**, **Capture workspace**, **Drafts** and **Export lecture**.
- Check the save status before leaving. If a save problem appears, preserve your work and follow the recovery message rather than clearing browser storage.

If a save fails, keep Studio open while it retries. If another tab has saved different data, use **Download current workspace** to keep a copy of your unsaved edits before selecting **Reload latest**.

## 4. Use AI-assisted drafts

1. Select the lecture section you want to develop.
2. Open **Drafts** / the Drafting desk.
3. Describe what learners should understand or practise.
4. Request a draft and review the response.
5. Use **Edit draft** to make changes. In local Studio, **Refine** prepares a follow-up instruction. Adjust the instruction and request a new draft.
6. Choose **Insert into canvas** only when the text is ready. If you changed sections, return to the original section first.

The preview can run in **Demo mode**. A demo response is not evidence of a live external AI provider. Live provider connectivity is not verified by this guide. Keep credentials out of browser code and screenshots.

## 5. Add visuals

For uploads, choose a PNG, JPEG or WebP file up to 5 MB. Use **Asset library** to choose reusable workspace visuals, **Capture workspace** to capture supported screen content, or the image/media controls to add an image to a lecture section. Review the result before continuing. Do not use real student information in the local preview.

A saved Block Lab program can be added to a lecture as a static snapshot. It is a teaching visual, not an executable program embedded in the lecture.

## 6. Build and test a robot program in Block Lab

Open **Block Lab** from the main navigation. When opened from a lecture section, the page shows the lecture and section context and offers **Save & preview in lecture**.

### Choose an arena

The supplied arenas are Training floor — Free practice (7 × 7), Warehouse inventory (8 × 8), Disaster survey (9 × 9), Precision agriculture (10 × 10) and Industrial inspection (11 × 11). Each arena provides a brief and mission hint. Some missions include checkpoints and a dock. Changing arenas keeps the program but resets its simulation trace. The page states **LOCAL SIMULATION · NO HARDWARE**.

### Build a program

1. In **01 / Commands**, select a command to add it.
2. In **02 / Program**, arrange blocks by dragging them or using the up/down arrow controls.
3. Enter values where a block accepts a number; the editor describes the supported range as 1–9.
4. Close every Repeat or If group with **End group**.
5. Loading a ready-made template replaces the current editor program.

The command palette includes movement, turning, waiting and control-flow commands. Program blocks include reorder and remove controls.

### Run and save

- **Run** executes the program.
- **Step** advances one step at a time.
- **Stop** stops a running program.
- **Reset** clears the trace.
- **Playback speed** changes simulation speed.

The Test arena shows the robot, grid and obstacles; mission arenas can also show checkpoints and a dock. Block Lab is an idealized simulator, not a physical robot controller.

Use **Save program locally** to store the program in this browser, **Download program JSON** to export it, and **Open program JSON** to inspect a selected file before opening it. There is one locally saved program per browser. Program files are separate from lecture workspace backups.

### Insert a program snapshot into a lecture

1. Open Block Lab from the required Studio lecture section.
2. Build and test the program.
3. Select **Save & preview in lecture**.
4. Review the snapshot and its destination.
5. Use the explicit insertion action in Studio to add the static snapshot.

## 7. Export and protect your work

### Export a lecture

In Studio, select **Export lecture**. If Studio flags unfinished content, use **Back to canvas** to fix it, or **Export anyway** to download the current version. The preview exports the CodnBots lecture JSON format (`.codnbots-lecture.json`, schema version `1.0`). The final platform import contract has not been confirmed; do not assume this is a production interchange format.

### Download a browser workspace backup

1. Open **Workspace** and scroll to **Keep a local copy**.
2. Select **Download workspace backup**.
3. Store the versioned JSON securely. It can contain private lesson content and embedded visuals.

If saved browser data cannot be read, the dashboard offers a raw-data download. That raw download is not a validated backup and does not repair or overwrite the original data.

### Inspect a backup

1. In Workspace, find **Inspect a backup**.
2. Choose a previously downloaded workspace JSON file (up to 24 MiB).
3. Review the read-only structure summary and warnings.
4. Select **Clear preview** when finished.

Inspection does not restore, upload or render the file's content or images. It checks structure, not authenticity or production import compatibility. The current workspace is not overwritten.

## 8. Account access and server workspaces

Open **Account access** to see whether the account service is available and whether a session or workspace membership is present. Server workspace roles include owner, editor and viewer; viewer access is read-only.

Where transfer controls are enabled, the page can check the server curriculum and download a server backup. Import is restricted to an eligible empty server workspace at revision zero, requires a reviewed backup and explicit confirmation, and uses revision checking to avoid silently overwriting concurrent changes. Browser-local and server workspace data remain separate.

A working account screen does not prove that an external identity provider, production database or production deployment is configured. See [account deployment contract](account-deployment.md).

## 9. Known limitations and safe use

- Local curriculum data is stored in the current browser and is not automatically shared with another browser or device.
- Browser-local data and server workspaces are separate.
- Live identity-provider integration and production account deployment require operator configuration and verification.
- Live AI provider connectivity depends on server-side configuration and has not been verified here; Demo mode is preview behavior.
- Block Lab is a virtual simulation and does not control physical hardware.
- Program snapshots are static lecture visuals.
- Workspace backup inspection is read-only, not a restore, authenticity check or production compatibility guarantee.
- Lecture export still requires platform-level compatibility review.
- Do not enter real student data or expose private backups, credentials, API keys or session information.

For technical requirements and test coverage, use the repository's SRS, test matrix and deployment handoff.

## 10. Visual walkthrough

The screenshots predate the new logo and subheading control.

These captures use the built-in example curriculum. Numbered outlines identify controls.

### Workspace

Use **1** to create a lecture, **2** to narrow the list by title or grade and **3** to reopen a lesson.

![Workspace shortcuts, search and lecture list](images/workspace.jpg)

### Studio

Use **1** for navigation and **2** for lesson tools and section selection. Enter your instructions at **3**. The example uses Demo mode.

![Studio navigation, editing toolbar and draft controls](images/studio.jpg)

### Block Lab

Choose a mission at **1** and a command at **2**. Review the program at **3** and watch the robot move at **4**.

![Block Lab missions, commands, program and arena](images/block-lab.jpg)

### Arabic on a phone

The header shows the language and theme controls. The existing English sample stays editable in the Arabic interface.

<img src="images/studio-arabic.jpg" width="320" alt="Arabic Studio in dark mode on a phone">
