# Handoff — Teacher Guide and Usability Checklist

## Scope

- Repository: `kadee99/CondBots`
- Working branch: `docs/user-guide-usability`
- Base branch: `lead/unified-app-preview`
- Related work: issue #29; integration context PR #24; Studio header review #27
- Deliverables: `docs/user-guide.md`, `docs/usability-checklist.md`, this handoff, and annotated screenshots under `docs/images/`

## What this change documents

The teacher guide describes the integrated local preview's Home page, Workspace curriculum index, Studio lecture editing, section-scoped Drafting desk, visual resources, Block Lab missions and program editor, lecture snapshot workflow, export, local backup inspection, and the boundary between browser-local and server workspace data.

The usability checklist records screenshot-observed outcomes separately from code-inspected behavior, pending interaction checks and integrations that have not been verified. It includes responsive/accessibility checks and the Studio header/banner review associated with #27.

## Evidence included

The following annotated screenshots were captured from the running application using sample content:

- `docs/images/workspace-backup.png`
- `docs/images/block-lab-overview.png`
- `docs/images/block-lab-program.png`

The Studio editor and Drafting desk were also shown during the walkthrough, but a separate image file for that capture is not included in this draft. No student records, credentials or API keys are intentionally included in the committed evidence.

## Source review

The guide was checked against the `lead/unified-app-preview` implementation and existing operator documentation, including:

- `README.md`
- `src/Welcome.tsx`
- `src/WorkspaceDashboard.tsx`
- `src/RobotLab.tsx`
- `src/WorkspaceTransfer.tsx`
- `docs/account-deployment.md`

The Workspace dashboard implementation confirms that backup inspection is read-only, capped at 24 MiB and does not restore or upload the selected file. The server transfer implementation is a separate workflow with a 7 MB import limit, supported JPEG content, explicit confirmation, an empty revision-zero destination requirement and revision conflict handling. These two limits and workflows are intentionally not conflated in the teacher guide.

## Verification status

- Issue scope and required paths reviewed: complete.
- Relevant implementation and deployment boundary reviewed: complete.
- Teacher guide drafted: complete.
- Usability checklist drafted: complete.
- Annotated Workspace and Block Lab screenshots prepared: complete.
- Full keyboard and screen-reader walkthrough: pending.
- Responsive viewport review: pending.
- Full end-to-end interaction pass: pending.
- Live identity-provider/database/AI integration verification: not claimed.
- Automated tests, lint and build: not run for this documentation draft.

No unrun tests are represented as passed. The checklist uses separate labels for screenshot-observed, code-inspected, pending and not-verified items.

## Known boundaries

- The local preview's curriculum is browser-local and separate from server workspaces.
- Live identity-provider and production database configuration require operator approval and staging verification.
- Live AI provider connectivity is not verified; the Studio screenshot showed Demo mode.
- Block Lab is a virtual simulator, not a physical robot controller.
- Program snapshots are static lecture visuals.
- Workspace backup inspection is read-only, not a restore or authenticity guarantee.
- The current lecture JSON export still requires platform compatibility review.

## Next steps before PR

1. Review the complete contents of all three documentation files.
2. Confirm the annotated screenshots are acceptable for the repository.
3. Run the repository's applicable quality checks if required by the project lead; record exact commands and outcomes.
4. Update any wording that does not match the final integrated UI.
5. Open a documentation PR from `docs/user-guide-usability` into `lead/unified-app-preview` and link issue #29 and integration PR #24.
6. Do not merge without the required project review.
