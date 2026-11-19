# Team work plan

## Team and ownership

| Contributor | Role | Owns |
| --- | --- | --- |
| `@kadee99` | Project lead & product approver | Product direction, architecture and export/AI contracts, provider configuration, integration, security checks, review/merge to `main`, and final approval of the user-facing design and visuals. |
| `@hghazi24` | Core application engineer | Primary implementation of the editor and curriculum flows; finish and harden hierarchy, section/block editing, reorder behavior, and autosave. |
| `@shahmeer0806` | Frontend & visual lead | Primary owner of the frontend look and feel, graphics, responsive visual system, and interaction polish; add browser-level checks with the QA partner. Changes to the final visual direction require `@kadee99`'s sign-off before merge. |
| `@Maryamateeq` | Documentation & testing | Write the SRS from the supplied PRD, maintain acceptance criteria and manual test matrix, and verify documentation against the shipped behavior. |

This is an explicit ownership map, not a hidden allocation. Each contributor authors their work on a branch and documents it in a handoff note. All AI-assisted code must be reviewed and validated by the human submitting it.

## Work packages

| ID | Owner | Work | Acceptance / handoff |
| --- | --- | --- | --- |
| W-01 | `@kadee99` | Lead the architecture decisions for shared persistence, user/auth model, provider choice, and production export contract. Keep secrets server-side. | Record decisions and open questions in the SRS/architecture notes; validate the export contract with the platform before integration. Final review and merge are owned by the lead; no unreviewed work goes to `main`. |
| W-02 | `@hghazi24` | Complete the core editor: grade/subject/lecture management, section editing, all block types, block ordering, and reliable autosave. [Issue #1](https://github.com/kadee99/CondBots/issues/1) | Demonstrate a new lecture from topic through reorder/edit/reload; add focused tests for any new state behavior and link a handoff. |
| W-03 | `@kadee99` | Finish and verify the real AI provider connection once the team chooses a provider and configures a server secret. Refine prompt/context behavior with teacher review in mind. | Demo mode remains usable without a key; live mode reports provider failures clearly; no key appears in browser output or Git history. |
| W-04 | `@shahmeer0806` | Own and lead frontend visual refinement: typography, palette, composition, responsive behavior, interaction polish, and appropriate graphics. Pair with `@Maryamateeq` on browser checks for creation, editing, AI draft insertion, media, autosave, and export. [Issue #2](https://github.com/kadee99/CondBots/issues/2) | Shahmeer presents the result and test evidence to `@kadee99`; the lead explicitly signs off on the final visual direction before merge. Include a keyboard/accessibility pass and desktop/mobile evidence. |
| W-05 | `@Maryamateeq` | Produce the SRS and acceptance criteria from the supplied CodnBots lecture-generation PRD; maintain setup, user-flow, and manual regression docs. [Issue #3](https://github.com/kadee99/CondBots/issues/3) | Every PRD definition-of-done item maps to a requirement and a test or a recorded integration dependency. |
| W-06 | All, coordinated by `@kadee99` | Validate platform integration boundaries: live workspace capture, asset library, cloud persistence, and final export compatibility. | Each boundary has a named decision, owner, test evidence, and no placeholder presented as production-ready. |

## Suggested order

1. **W-05** extracts and numbers the SRS requirements; **W-01** records architecture questions in parallel.
2. **W-02** hardens the editor against those requirements; **W-04** adds UX/accessibility feedback and regression coverage.
3. **W-03** connects a chosen provider after the key is configured outside Git.
4. **W-06** closes platform integration gaps and updates the acceptance matrix.

The existing starter already covers the basic canvas, local persistence, demo drafting, media insertion, and JSON export. Work packages are follow-up ownership, not a claim that those remaining production integrations are already complete.

## Definition of done for each work package

- The issue describes the user-visible result and links its requirement(s).
- Work is on a named branch; `main` is changed only through an approved PR.
- The PR explains what changed, how it was checked, and any remaining limitation.
- A per-issue handoff note is current and linked from the PR.
- Tests and lint/build checks relevant to the change pass, or failures are explicitly documented.
- AI-generated code has been reviewed by the submitting contributor; no credentials or user data are pasted into prompts or committed.
