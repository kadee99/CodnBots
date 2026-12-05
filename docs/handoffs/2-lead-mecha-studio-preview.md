# Handoff — issue #2: lead Studio visual preview

## Owner and status

- **Owner / GitHub handle:** `@kadee99` (product direction and preview)
- **Branch:** `feat/lead-mecha-studio-preview`
- **Status:** Ready for review
- **Related issue / requirement:** Issue #2 — responsive Studio visual direction
- **Last updated (date/time):** 2026-12-05

## What is done

- Added a subject-aware, original SVG field sketch of a proximity-sensor rover to the desktop Robotics lecture view; it is hidden below 1200px to protect editing space.
- Shifted the palette to graphite, warm earth, warm paper, and safety-orange signals. These are the intended 30-30-30-10 design roles, not a measured per-pixel ratio.
- Replaced the previous slash mark with a draft robot-head SVG mark and removed generic AI-style copy/icons. The mark is a proposal, not a final brand identity.
- Fixed the mobile breakpoint so the editor returns to a single column; added accessible names to toolbar controls that become icon-only on phones.
- Used MechaCorp only as a high-level reference. No logos, photos, layouts, copy, or code were copied; no dependencies or external assets were added.
- The original visual direction was approved for a reference preview; this latest palette/art revision still needs `@kadee99`'s review and is not approval to merge.

## Exact current state

- **Files or components changed:** `src/App.css`, `src/App.tsx`, `index.html`, and this handoff.
- **Behavior that works now:** Existing Studio editor remains in place; the Robotics subject shows the original field sketch on desktop, while other subjects omit it. Curriculum navigation, the lecture canvas, assistant panel, save indicator, and toolbar retain their existing behavior.
- **Behavior not yet complete:** Shahmeer still owns integrating the approved visual direction into his frontend work. The merged implementation must receive a final visual review before merge. Landing and sign-in pages remain out of scope (issue #5).

## Checks run

- **Commands / tests:** Runtime plan replayed in standalone mode; setup (`npm ci`), `npm run lint`, `npm test`, `npm run build`, and the `studio-home-200` / `studio-ai-health-200` HTTP probes. `git diff --check`.
- **Results:** All 5 runtime-plan assertions passed; Vitest: 21 passed, 0 failed. `git diff --check` passed. Contrast ratios: body text 7.99:1, heading 13.93:1, button text 4.99:1, and orange signal on assistant panel 5.05:1.
- **Manual or browser checks:** At 1440px the Robotics rover art is visible; at 1024px and 390px it is hidden. No horizontal overflow at any of the three widths. Switching to Creative coding removes the rover art.

## Decisions and context

- Treat MechaCorp as high-level inspiration for field-study imagery and earthy/charcoal color—not as a source to reproduce. The app remains a lesson-authoring workspace, not a marketing-page redesign.
- The rover sketch is hand-authored SVG artwork for the demo context. The repository has no project-owned robotics photography; this preview does not pretend the SVG is a photographic hero image.
- The 30-30-30-10 rule defines palette roles: graphite structure, earth-toned workspace, warm-paper lesson canvas, and orange highlights. The rendered pixel share is not instrumented or claimed to match exact percentages.

## Open questions or blockers

- **Blocker:** No project-owned robotics photos or approved diagrams are available for a photographic field-scene treatment.
- **Who can resolve it:** The team can provide original CodnBots robotics imagery; Shahmeer can coordinate visual integration.

## Next concrete step

1. Shahmeer reviews this preview and integrates the selected visual decisions into his frontend branch. Keep this PR unmerged; request final review from `@kadee99` on the integrated result.

## How the next contributor can continue

- Setup or test data needed: Use the repository's existing demo workspace; no credentials or external assets are needed.
- Where to start: Compare `src/App.css` and `src/App.tsx` on `feat/lead-mecha-studio-preview` with the current frontend branch.
- Expected result: A CodnBots-specific, responsive Studio that retains all existing authoring behavior and receives final product-lead visual approval before merge.
