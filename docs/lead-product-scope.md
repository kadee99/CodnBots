# Lead Product Scope and Release Gates

Owner: `@kadee99`

This document is the lead-owned scope boundary for the CodnBots product. It preserves the supplied lecture-generation PRD and separates the current working demo from future platform integration work.

## Mission

Build a complete, reliable CodnBots web application that lets authorized educators and curriculum contributors create standards-compliant CodnBots lectures through a human-controlled, section-by-section authoring experience.

The initial Studio demo already proves the core interaction. The next milestone must preserve that behavior while adding the account, persistence, media, security, platform, and navigation layers required for real use.

## Scope tiers

### Tier 1 — Working Studio demo

Tier 1 is complete only when the implementation is usable, testable, and clearly labelled.

- Grade → subject → lecture navigation.
- Topic-based creation of an empty, structured skeleton.
- Live lecture canvas with heading, text, image, workspace-snapshot, divider, and spacer blocks.
- Editable section titles and reorderable sections/blocks.
- Section-scoped AI drafting with full curriculum context.
- Teacher review, refine, and insert control.
- Browser-local autosave with an accurate saved/saving/error state.
- Static image/workspace assets in the current demo.
- Fixed CodnBots-standard lecture appearance.
- CodnBots lecture export from the approved current format.
- Demo provider fallback that is explicitly labelled and never represented as live AI.

The browser-local demo is not shared storage or a production account system.

### Tier 2 — Full CodnBots web application

Tier 2 becomes the production target.

- Public landing and product entry pages.
- Sign-up, sign-in, sign-out, password recovery, session renewal, and route guards.
- Account and role model for supported CodnBots users.
- Shared, authorized access to grades, subjects, lectures, media, and workspace state.
- Persistent media storage and static workspace-snapshot storage.
- Server-side AI-provider configuration and resilient generation services.
- Real export integration using the final platform lecture contract.
- Responsive, accessible, localized-ready public and authenticated experiences.
- Auditability, privacy controls, backups, environment configuration, and operational monitoring.
- Production deployment and rollback procedures.

No login or landing-page work should be presented as complete until it provides real authentication and protected data boundaries.

## Accepted product principles

1. AI assists by section. It never silently creates an entire lecture or replaces teacher judgment.
2. The AI context includes grade, subject scope, prior lectures, current lecture, and the selected section.
3. AI drafts do not bypass concept repetition, age-level language, or curriculum continuity checks.
4. The creator can edit every inserted draft and decide what remains in the lecture.
5. The creator has no control over the exported CodnBots design, typography, color, or layout.
6. Workspace snippets are static captures, not interactive embedded workspaces.
7. The tool exports a platform-ready lecture file; it does not publish directly.
8. Secrets and private user data remain server-side or in approved secret stores.
9. The team records uncertainty and external dependencies instead of inventing product behavior.

## Milestone acceptance gates

A milestone is accepted only when all applicable gates pass.

### Product gate

- The user flow matches the supplied PRD.
- The hierarchy and permissions are unambiguous.
- Empty, loading, error, and recovery states are intentional.
- Demo-only and production-only behavior are clearly labelled.

### Engineering gate

- `npm ci` completes reproducibly.
- `npm run lint` passes.
- `npm test` passes.
- `npm run build` succeeds.
- The quality-gate GitHub workflow passes.
- The pull request contains focused, reviewed changes.

### Security gate

- No API key, session secret, private credential, or sensitive data is committed.
- Authentication and protected resources are authorization-tested.
- Provider requests use server-side credentials.
- Upload, export, error, and logging boundaries are reviewed.
- Dependencies and deployment configuration receive appropriate checks.

### Visual gate

- Shahmeer's frontend implementation receives a desktop/mobile visual review.
- `@kadee99` gives explicit final approval or a precise written revision list.
- Accessibility, contrast, keyboard navigation, responsive behavior, and reduced motion are checked.
- The futuristic visual direction remains usable and does not weaken the teacher workflow.

### Integration gate

- The final lecture export contract is confirmed with the platform owner.
- The real workspace-snapshot source is confirmed.
- Real AI provider behavior is tested or a live-provider blocker is recorded.
- Landing/auth/persistence limitations are documented when credentials or platform decisions are unavailable.

### Release gate

- The complete teacher journey is demonstrated end to end.
- Known blockers have owners and issue links.
- The handoff is current.
- The merge has the required independent approval for teammate work.
- Lead-authored PRs can use the lead-only PR bypass; teammates cannot merge directly to `main`.

## Open decisions requiring product-owner answers

1. Is CodnBots Studio standalone or embedded within an existing CodnBots platform?
2. Which account roles exist, and what can each role create, edit, publish, or export?
3. Is curriculum hierarchy owned globally, by organization, by user, or by workspace?
4. Which authentication provider and session model will be used?
5. Which AI provider and model are approved, and who manages the provider account/key?
6. What is the exact production lecture-export schema and file extension?
7. Where do media and static workspace snapshots persist?
8. Which public landing pages and login routes are required for the next milestone?
9. What privacy, retention, backup, localization, and student-data rules apply?
10. What deployment environment and rollback target are approved?

These questions must be answered by a named owner. They must not be silently resolved by scaffold code or demo behavior.

## Ownership boundaries

- `@kadee99` — product scope, architecture decisions, integration seams, provider/export approval, security review, visual sign-off, PR review, and merge.
- `@hghazi24` — issue #1, core editor and curriculum behavior.
- `@shahmeer0806` — issue #2, frontend implementation and visual lead.
- `@Maryamateeq` — issue #3, SRS and QA traceability.
- Issue #5 — planning and future sequencing for the full app.

The team may extend this scope only through a lead-approved issue and acceptance criteria.
