# Handoff — Teacher Guide and Usability Checklist

## Scope

- Repository: `kadee99/CondBots`
- Working branch: `docs/user-guide-usability`
- Base branch: `lead/unified-app-preview`
- Related work: integration context PR #24; Studio header review #27
- Deliverables: `docs/user-guide.md`, `docs/usability-checklist.md` and this handoff

## Documentation coverage

The teacher guide describes the integrated local preview's Home page, Workspace curriculum index, Studio lecture editing, section-scoped Drafting desk, visual resources, Block Lab missions and program editor, lecture snapshot workflow, export, local backup inspection, and the boundary between browser-local and server workspace data.

The usability checklist records screenshot-observed outcomes separately from code-inspected behavior, pending interaction checks and integrations that have not been verified. It includes responsive/accessibility checks and a Studio header/banner review.

## Evidence reviewed

The integrated-preview target branch `lead/unified-app-preview` already contains the sample-content screenshot assets `docs/images/workspace.jpg`, `docs/images/studio.jpg`, `docs/images/block-lab.jpg` and `docs/images/studio-arabic.jpg`. The teacher guide and checklist now link to these existing assets. They support screenshot-observed descriptions only; they are not evidence of completed interaction, keyboard, screen-reader or responsive testing.

## Source review

The guide was checked against the `lead/unified-app-preview` implementation and existing operator documentation, including:

- `README.md`
- `src/Welcome.tsx`
- `src/WorkspaceDashboard.tsx`
- `src/RobotLab.tsx`
- `src/WorkspaceTransfer.tsx`
- `docs/account-deployment.md`

The Workspace dashboard implementation confirms that backup inspection is read-only, capped at 24 MiB and does not restore or upload the selected file. The server transfer implementation is a separate workflow with a 7 MB import limit, supported JPEG content, explicit confirmation, an empty revision-zero destination requirement and revision conflict handling. These workflows are intentionally not conflated.

## Verification status

- Required documentation paths reviewed: complete.
- Relevant implementation and deployment boundary reviewed: complete.
- Teacher guide drafted and pushed: complete.
- Usability checklist drafted and pushed: complete.
- Handoff drafted and pushed: complete.
- Workspace, Studio and Block Lab screenshot walkthrough: complete.
- Screenshot image assets: present on the PR target branch and linked from the guide/checklist; not duplicated in this documentation branch.
- Full keyboard and screen-reader walkthrough: pending.
- Responsive viewport review: pending.
- Full end-to-end interaction pass: pending.
- Live identity-provider/database/AI integration verification: not claimed.
- Automated tests, lint and build: not run for this documentation change.

No unrun tests are represented as passed. The checklist distinguishes screenshot-observed, code-inspected, pending and not-verified items.

## Known boundaries

- The local preview's curriculum is browser-local and separate from server workspaces.
- Live identity-provider and production database configuration require operator approval and staging verification.
- Live AI provider connectivity is not verified; the Studio screenshot showed Demo mode.
- Block Lab is a virtual simulator, not a physical robot controller.
- Program snapshots are static lecture visuals.
- Workspace backup inspection is read-only, not a restore or authenticity guarantee.
- The current lecture JSON export still requires platform compatibility review.

## Next steps before PR

1. Complete the pending QA checks or retain their pending status.
2. Confirm the linked target-branch screenshot assets meet the reviewer's annotation/evidence requirement; replace or supplement them only if the reviewer identifies a specific gap.
3. Run applicable quality checks if required by the project lead and record exact commands and outcomes.
4. Open a documentation PR from `docs/user-guide-usability` into `lead/unified-app-preview`.
5. Do not merge without the required project review.
