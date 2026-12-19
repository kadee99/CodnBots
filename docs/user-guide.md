# CodnBots Studio — Teacher User Guide

This guide covers the integrated local preview on `lead/unified-app-preview`. It describes the interface shown in the current application; it is not a production deployment or account-administration manual.

## 1. Start here

Run the application using the repository's [README setup instructions](../README.md), then open the Vite URL printed by the development server. The local preview is intended for local use, not public internet or LAN exposure.

The main navigation links to **Home**, **Workspace**, **Studio** and **Block Lab**. The Home page offers shortcuts to create a lesson, continue a lesson, build a robot program and open Account access. It also identifies the application as a local preview.

## 2. Find or create a lecture

1. Open **Workspace**.
2. Review the curriculum totals for grades, subjects, lectures and saved visuals.
3. Search by lecture title, subject or grade, or use the Grade filter.
4. Select a lecture in the Lecture index to continue editing it in Studio.
5. To start a lecture, select **Create new lecture**. Studio guides you through the grade, subject and lecture structure.

The Workspace index is browser-local. It shows the data saved in the current browser and is not a shared cloud curriculum.

## 3. Edit a lecture in Studio

Open a lecture from Workspace or open Studio and choose a lecture from the curriculum panel. The Studio view contains the curriculum hierarchy, lecture section outline and the selected section's editing canvas.

- Select a section in the outline to work on that part of the lecture.
- Add or edit content blocks in the canvas. Blocks can be rearranged using the editor controls.
- Use the Studio toolbar for **Block Lab**, **Asset library**, **Capture workspace**, **Drafts** and **Export lecture**.
- Check the save status before leaving. The interface reports when changes are saved; if a save problem appears, preserve your work and follow the recovery message rather than clearing browser storage.

The Studio screenshot supplied for this guide showed the sample lecture *How sensors help robots understand the world*, its section outline and editing canvas, the toolbar actions, and the **All changes saved** status. It also showed the Drafting desk in **Demo mode**.

## 4. Use section-scoped AI drafts

1. In Studio, select the lecture section you want to develop.
2. Open **Drafts** / the Drafting desk.
3. Describe what learners should understand or practise.
4. Request a draft and review the response.
5. Edit it as needed and use the available insertion action only when you want it in the lecture.

The visible preview can run in **Demo mode**. A demo response is not evidence of a live external AI provider. A configured provider uses server-side configuration; keep credentials out of browser code and screenshots. Live provider connectivity and external-provider behavior are not verified by this guide.

## 5. Add visuals and captures

Use the Studio toolbar's **Asset library** to choose reusable workspace visuals, **Capture workspace** to capture supported screen content, or the image/media controls to add an image to a lecture section. Review the result in the selected section before continuing. Do not use real student information in the local preview.

A saved Block Lab program can also be brought into a lecture as a static snapshot; see the next section. A snapshot is a teaching visual, not an executable program embedded in the lecture.

## 6. Build and test a robot program in Block Lab

Open **Block Lab** from the main navigation. If you entered from a lecture section, the page shows the lecture and section context and offers **Save & preview in lecture**.

### Choose an arena

Choose one of the supplied arenas:

- Training floor — Free practice (7 × 7)
- Warehouse inventory (8 × 8)
- Disaster survey (9 × 9)
- Precision agriculture (10 × 10)
- Industrial inspection (11 × 11)

Each arena provides a brief and a mission hint. Some missions include checkpoints and a dock. Changing arenas keeps the program but resets its simulation trace. The page labels this as **LOCAL SIMULATION · NO HARDWARE**.

### Build a program

1. In **01 / Commands**, select a command to add it to the program.
2. In **02 / Program**, arrange blocks by dragging them or using the up/down arrow controls.
3. Enter values where a block accepts a number. The editor describes the supported range as 1–9.
4. Close every Repeat or If group with **End group**.
5. Use a ready-made template if useful; loading a template replaces the current editor program, while the previously saved copy remains unchanged until you save.

The command palette includes movement, turning, waiting and control-flow commands. The visible program editor includes per-block reorder and remove controls.

### Run and save

- **Run** executes the program.
- **Step** advances the simulation one step at a time.
- **Stop** stops a running program.
- **Reset** clears the trace.
- **Playback speed** changes simulation speed.

The Test arena shows the robot, grid, obstacles and (for mission arenas) checkpoints and the dock. Read the status and mission progress below the grid. This is an idealized simulator, not a physical robot controller.

Use **Save program locally** to store the current program in this browser, **Download program JSON** to export it, and **Open program JSON** to inspect a selected file before opening it in the editor. There is one locally saved program per browser. Program files are separate from lecture workspace backups; no server upload or physical robot control is provided by this local tool.

### Insert a program snapshot into a lecture

1. Open Block Lab from the required Studio lecture section.
2. Build and test the program.
3. Select **Save & preview in lecture**.
4. Review the snapshot preview and its lecture-section destination.
5. Use the explicit insertion action in Studio to add the static snapshot to the section.

## 7. Export and protect your work

### Export a lecture

In Studio, select **Export lecture**. The current preview exports the repository's CodnBots lecture JSON format (`.codnbots-lecture.json`, schema version `1.0`). The final platform import contract has not been confirmed; do not assume this is a production interchange format.

### Download a browser workspace backup

1. Open **Workspace** and scroll to **Keep a local copy**.
2. Select **Download workspace backup**.
3. Store the downloaded versioned JSON file securely. It can contain private lesson content and embedded visuals.

If saved browser data cannot be read, the dashboard offers a raw-data download to preserve the stored text. That raw download is not a validated backup and does not repair or overwrite the original browser data.

### Inspect a backup

1. In Workspace, find **Inspect a backup**.
2. Choose a previously downloaded workspace JSON file (up to 24 MiB).
3. Review the read-only structure summary and any warnings.
4. Select **Clear preview** when finished.

Inspection does not restore, upload or render the file's content or images. It checks structure, not authenticity or production import compatibility. The current workspace is not overwritten by inspection.

## 8. Account access and server workspaces

Open **Account access** to see whether the account service is available and whether a session/workspace membership is present. Server workspace roles include owner, editor and viewer; viewer access is read-only.

Where server transfer controls are enabled, the page can check the server curriculum and download a server backup. Import is restricted to an eligible empty server workspace at revision zero, requires a reviewed backup and explicit confirmation, and uses revision checking to avoid silently overwriting concurrent changes. The browser-local workspace remains separate from the server workspace.

A working account screen or transfer control does not prove that an external identity provider, production database, or production deployment has been configured. See [account deployment contract](account-deployment.md) for operator requirements. External integrations and production readiness are not verified by this guide.

## 9. Known limitations and safe use

- The local preview stores its curriculum in the current browser; another browser/device does not automatically share it.
- Browser-local data and server workspaces are separate.
- Live identity-provider integration and production account deployment require operator configuration and verification.
- Live AI provider connectivity depends on server-side configuration and has not been verified here; Demo mode is deterministic preview behavior.
- Block Lab is a virtual simulation and does not control physical hardware.
- Program snapshots are static lecture visuals.
- Workspace backup inspection is read-only; it is not a restore, authenticity check or production compatibility guarantee.
- Lecture export is the current preview contract and still requires platform-level compatibility review.
- Do not enter real student data or expose private backups, credentials, API keys or session information in screenshots.

For technical requirements and test coverage, use the repository's SRS, test matrix and deployment handoff rather than treating this teacher guide as a replacement for them.

## 10. Screenshot references

The following annotated screenshots were captured from the running local preview using sample content:

![Workspace backup download and read-only inspection areas](images/workspace-backup.png)

*Workspace: the local backup download and read-only backup inspection sections.*

![Block Lab mission arena overview](images/block-lab-overview.png)

*Block Lab: mission choices and lecture-context snapshot workflow.*

![Block Lab commands, program editor and test arena](images/block-lab-program.png)

*Block Lab: command palette, editable program blocks and virtual test grid.*
