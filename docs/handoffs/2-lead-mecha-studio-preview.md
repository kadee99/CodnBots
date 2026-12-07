# Handoff — issue #2: lead Studio visual preview

## Owner and status

- **Owner / GitHub handle:** `@kadee99` (product direction and preview)
- **Branch:** `feat/lead-mecha-studio-preview`
- **Status:** Draft visual preview — latest increment awaiting review
- **Related issue / requirement:** Issue #2 — responsive Studio visual direction
- **Last updated (date/time):** 2026-12-07

## What is done

- Visual programming reference: nine original static concept plates covering events/sequences, loops, if/else, variables, functions/procedures, Boolean logic, bounded obstacle response, debugging and lists. Six categories, 35 total. No executable block engine or platform-specific syntax introduced. Extended browser acceptance with all nine new insertions, search, embedded JPEG export and reload in a fresh synthetic workspace. Latest electronics documentation head `50f065cd` had both checks green (47779340385, 47779340597). `npm ci` passed (0 reported vulnerabilities), `npm run lint` passed (0 warnings/errors), `npm test` passed (43/43 across 6 files), `npm run build` passed at `ac2255fe` in [quality gate 47863606532](https://github.com/kadee99/CondBots/actions/runs/47863606532). `python tests/browser_acceptance.py` passed all thirteen logged scenarios in [47863606240](https://github.com/kadee99/CondBots/actions/runs/47863606240), including all nine programming insertions, export/reload and responsive checks. No live hardware, simulator or AI tested. Next scope: application entry/navigation planning under #5, with unresolved account/platform contracts recorded; remaining curriculum modules tracked separately.

- Electronics expansion: eight original generic diagrams (capacitor, diode, transistor, breadboard, H-bridge, battery/regulator distribution, series/parallel, PWM). Total 26, ten in electronics/control. Exact normalized titles take precedence over broad keyword matches; prefix/alias filtering remains available. Separate synthetic workspace browser regression covers insertion/export/reload of all eight new plates without overloading the existing sensor lesson. At `377a3994`, `npm ci` passed (0 vulnerabilities reported), `npm run lint` passed (0 warnings/errors), `npm test` passed (43/43 across 6 files), `npm run build` passed. [Quality gate 47779106791](https://github.com/kadee99/CondBots/actions/runs/47779106791). `python tests/browser_acceptance.py` passed all twelve logged scenarios, including every new electronics plate, filtering, embedded JPEG export and reload in a separate synthetic workspace, and 1440/1024/390px checks. [Browser run 47779106739](https://github.com/kadee99/CondBots/actions/runs/47779106739). Separate workspace deliberately avoids conflating this check with localStorage quota stress testing. No live AI, kit-specific hardware or simulator verification. No kit-specific wiring or ratings assumed.

- Synchronized the independent preview with exact main `232759b9` (merged provider readiness, generation limits and team documentation) using a two-parent merge commit; no overlapping changed paths. Added eight sensor plates (ultrasonic, IR reflectance, touch, light/color, encoder, IMU, temperature, camera). Library now contains 18 diagrams, nine sensor plates. Search/export schema remains unchanged; extended existing browser journey to exercise real demo readiness endpoint and all new sensor insertions, reload and export. Combined CI passed: `npm ci`, `npm run lint` (0 warnings/errors), `npm test` (43/43 across 6 files), `npm run build` in [47685445593](https://github.com/kadee99/CondBots/actions/runs/47685445593); all eleven browser scenarios passed in [47685445563](https://github.com/kadee99/CondBots/actions/runs/47685445563). Static concepts only; official kit/BOM and hardware-specific verification still required.

- Component reference expansion: ten original insertable plates across structures/mechanisms, actuators, electronics/control, sensors and motion. Adds category/keyword filtering and updated coverage matrix, with no new export block kinds or simulator claims. Eight new generic diagrams: chassis, gears, belt drive, DC motor, position servo, stepper, LED/resistor circuit, microcontroller I/O. Unit test and full browser insert/export/reload regression added. `npm ci` passed (0 vulnerabilities reported), `npm run lint` passed (0 warnings/errors), `npm test` passed (24/24 across 4 files), `npm run build` passed. [Quality gate 47640242930](https://github.com/kadee99/CondBots/actions/runs/47640242930). `python tests/browser_acceptance.py` passed all ten logged scenarios, including all eight new diagram insertions, filtering, no-match results, export/reload, and responsive checks at 1440/1024/390px. [Browser run 47640242917](https://github.com/kadee99/CondBots/actions/runs/47640242917) at `3459b89d`. Earlier browser attempts exposed an accessible-name issue and a substring search collision (DC versus ADC); both corrected without weakening acceptance assertions. Generic illustrations still require hardware/teacher review; no live AI or simulator verification.

- Draft target safety follow-up: retain the original grade/subject/lecture/section IDs while the generation request is in flight; disable insertion/refinement if selection differs, explain where the draft belongs, and allow insertion after returning. Added a real-demo request interception regression to browser acceptance. `npm ci` passed (0 vulnerabilities reported), `npm run lint` passed (0 warnings/errors), `npm test` passed (23/23 across 4 files), `npm run build` passed. [Quality gate 47630376394](https://github.com/kadee99/CondBots/actions/runs/47630376394). `python tests/browser_acceptance.py` passed all nine logged scenarios, including in-flight draft target isolation with real demo API, [browser run 47630376414](https://github.com/kadee99/CondBots/actions/runs/47630376414), at `3f4f7c36`. Live provider, real hardware, full keyboard/contrast and reorder audit remain outstanding.

- Added a subject-aware, original SVG field sketch of a proximity-sensor rover to the desktop Robotics lecture view; it is hidden below 1200px to protect editing space.
- Shifted the palette to graphite, warm earth, warm paper, and safety-orange signals. These are the intended 30-30-30-10 design roles, not a measured per-pixel ratio.
- Replaced the previous slash mark with a draft robot-head SVG mark and removed generic AI-style copy/icons. The mark is a proposal, not a final brand identity.
- Fixed the mobile breakpoint so the editor returns to a single column; added accessible names to toolbar controls that become icon-only on phones.
- Used MechaCorp only as a high-level reference. No logos, photos, layouts, copy, or code were copied; no dependencies or external assets were added.
- The original visual direction was approved for a reference preview; this latest palette/art revision still needs `@kadee99`'s review and is not approval to merge.

- Improved assistant typography, context wrapping, prompt readability, mobile touch target sizes and operator-console hierarchy using CSS only; no application behavior, exported design, or provider contract changed in this increment.

- Proposed WORKSHOP 01 visual identity: graphite, mineral alloy, limestone and vermilion palette roles (30/30/30/10); original angular CB mark and concept drawing; less rounded dashboard chrome and more editorial typography. Replace misleading hardcoded reading time/author/update text with real section count and a working-copy label. New identity stylesheet loads after existing styles. No editing/API/export behavior changed.

- Component grammar revision (Dec 6): retain the accepted palette direction, replace decorative sidebar widgets with a numbered curriculum index, flatten section boundaries and draft transcript, disclose curriculum metadata on demand, and expose a labeled drafting form. Removed inert avatar and overflow controls and misleading privacy copy. Mobile index exposes all grades and creation controls. Existing editor, provider requests, export and save handlers unchanged.

- PRESS 02 color experiment: replace muted workshop colors with oxblood (#42232f), ultramarine (#273bb7), unbleached stock (#f7ebce), and fluorescent chartreuse (#d9f542). Solid ink fields, dark action text, no gradients or new dependencies. Earlier palette superseded, not approved.

- PRESS 03 replaces the rejected ultramarine with deep olive ink (#454923), including hover surfaces, rules, and the rover drawing. Oxblood, paper and chartreuse remain unchanged. No component or behavior changes.

- FIELD STUDIO: lead delegated creative direction. Replaces imported preview styles with one standalone stylesheet; removes the rigid palette ratio; uses paper, carbon, warm alloy and restrained oxide. Original exploded rover assembly concept, more prominent document spread, dark drafting workbench, real clickable section index, responsive draft toggle. Existing authoring handlers and API/export unchanged. Prior styles remain available for rollback; visual approval pending.

- FIELD STUDIO interaction refinement: retain the design direction after positive lead feedback (not final visual/merge approval); pin editing controls, replace floating previous/next controls with a labeled section navigator, and use a shared selection-and-scroll path from the navigator and sidebar. All existing authoring handlers, AI, media, storage and exports remain unchanged. On short screens the toolbar returns to normal flow.

- Field Studio creation/media refinement: native modal dialogs with Escape dismissal and browser-managed modal focus; reset cancelled create forms, clarify location and optional fields, disable empty submit. Asset library shows the target section, separates photo/diagram upload, existing screenshot upload, and static screen capture, and supports searching/reusing saved visuals. Successful capture/upload closes the picker; capture errors can be read inside the modal. No simulator, external workspace integration or export-schema change.

- Content insertion refinement: one-click Text / Heading / Visual, optional Layout tools, correct empty-state hierarchy actions, and two original static robotics teaching plates (proximity sensing and differential drive) in the asset library. Plates rasterize via existing image pipeline and export as normal image blocks. No new block schema or interactive robot simulator.

## Exact current state

- **Files or components changed:** `src/fieldbook.css`, `src/index.css`, `src/App.tsx`, `index.html` (earlier styles retained, not imported), and this handoff.
- **Behavior that works now:** Existing Studio editor remains in place; the Robotics subject shows the original field sketch on desktop, while other subjects omit it. Curriculum navigation, the lecture canvas, assistant panel, save indicator, and toolbar retain their existing behavior.
- **Behavior not yet complete:** The lead and Shahmeer develop independent previews. Selected elements will be integrated only after coordination and lead approval. The merged implementation must receive a final visual review before merge. Landing and sign-in pages remain out of scope (issue #5).

## Checks run

Browser acceptance attempt: local Chromium navigation to the built V4 artifact returned ERR_BLOCKED_BY_ADMINISTRATOR. Added an isolated Playwright CI teacher journey (no production dependencies or provider secrets) and a proposed [robotics component coverage matrix](../robotics-curriculum-coverage.md). First CI job failed during browser install on unsupported ubuntu-latest (Ubuntu 26.04); pinned the runner to Ubuntu 24.04. [Browser acceptance run 47630102598](https://github.com/kadee99/CondBots/actions/runs/47630102598) at `4ff1a716` passed all eight logged scenarios: initial render, hierarchy creation/cancel, section/block editing, both plate rasterizations and reuse, demo drafting/export, persistence and 1024/390px viewport checks. Desktop 1440 and narrower widths had no horizontal overflow in tested states. Screenshots of desktop, mobile and asset library inspected. [Quality gate run 47630102610](https://github.com/kadee99/CondBots/actions/runs/47630102610): npm ci (0 vulnerabilities), lint (0 warnings/errors), 23/23 tests, build all passed. No live AI, real hardware integration or comprehensive keyboard/contrast/reorder audit claimed.

Content insertion refinement: `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (23/23 across 4 files, including 2 plate tests); `npm run build` passed. [CI run 47629422007](https://github.com/kadee99/CondBots/actions/runs/47629422007) at `1a87f708`. Browser verification of insert, caption editing, reload and export remains required. Static plate tests cover IDs, safe authored markup, preview encoding and unchanged export shape, not actual browser rasterization.

Creation/media refinement: `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (21/21 across 3 files); `npm run build` passed. [CI run 47574180659](https://github.com/kadee99/CondBots/actions/runs/47574180659) at `89c74876`. No fresh browser interaction verification; prior environment denied local navigation. Browser validation of keyboard focus, file-picker cancellation, successful upload/capture, search, insert, and narrow screens still required.

Interaction refinement: `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (21/21 across 3 files); `npm run build` passed. [CI run 47572954426](https://github.com/kadee99/CondBots/actions/runs/47572954426) at `6cdeb70c`. Browser environment denied local preview navigation (`ERR_BLOCKED_BY_ADMINISTRATOR`); rendered interaction verification remains outstanding. Earlier evidence is historical.

FIELD STUDIO: `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (21/21 across 3 files); `npm run build` passed. [CI run 47572392517](https://github.com/kadee99/CondBots/actions/runs/47572392517) at `6460c4d4`. Browser verification attempted on downloaded production artifact; browser denied navigation (`ERR_BLOCKED_BY_ADMINISTRATOR`), so no fresh screenshot or interaction results. Build artifact available from CI; standalone HTML preview inlines build assets for local visual review only, without a backend.

PRESS 03: `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (21/21 across 3 files); `npm run build` passed. [CI run 47571717115](https://github.com/kadee99/CondBots/actions/runs/47571717115) at `a6cbef02`. Calculated key text/background pair contrasts #f7ebce on #454923: 7.95:1; #d9f542 on #454923: 7.66:1; #f7ebce on #555b2b: 6.08:1; #f7ebce on #42232f: 11.72:1; #2e2028 on #d9f542: 12.63:1. No rendered browser check.

PRESS 02: `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (21/21 across 3 files); `npm run build` passed. [CI run 47571411233](https://github.com/kadee99/CondBots/actions/runs/47571411233) at `ae0c96d6`. Calculated key color-pair contrast ratios: 6.02:1–13.10:1. No rendered browser verification or exact pixel-share measurement.

Component grammar revision: `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (21/21 across 3 files); `npm run build` passed. [CI run 47571179231](https://github.com/kadee99/CondBots/actions/runs/47571179231) at `32b1af9f`. No fresh browser screenshot or interaction verification yet. Previous checks below apply to earlier commits.

WORKSHOP 01 increment: `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (21/21 across 3 files); `npm run build` passed. [CI run 47565773107](https://github.com/kadee99/CondBots/actions/runs/47565773107) at `e8626e39`. No new browser screenshots, pixel-share measurements, or full contrast audit yet. Earlier evidence below is for earlier commits.

Latest assistant CSS increment: `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (21/21 across 3 files); `npm run build` passed. [CI run 47556807266](https://github.com/kadee99/CondBots/actions/runs/47556807266) at `f82f8742`. No fresh browser/viewport screenshots or contrast measurements. The following results apply to the previous preview, not the new increment.

- **Commands / tests:** Runtime plan replayed in standalone mode; setup (`npm ci`), `npm run lint`, `npm test`, `npm run build`, and the `studio-home-200` / `studio-ai-health-200` HTTP probes. `git diff --check`.
- **Results:** All 5 runtime-plan assertions passed; Vitest: 21 passed, 0 failed. `git diff --check` passed. Contrast ratios: body text 7.99:1, heading 13.93:1, button text 4.99:1, and orange signal on assistant panel 5.05:1.
- **Manual or browser checks:** At 1440px the Robotics rover art is visible; at 1024px and 390px it is hidden. No horizontal overflow at any of the three widths. Switching to Creative coding removes the rover art.

## Decisions and context

- Lead requested automated testing before further development and comprehensive robotics coverage. The proposed matrix distinguishes actual implemented plates from planned components and requires organization kit/grade verification.

- Delivery clarification (Dec 6, lead): deliver a full working application with configuration, setup instructions and deployment-ready build to the receiving organization; they handle public hosting, domains and launch. Landing/entry, authentication and persistence remain future application scope under issue #5, not marketing/SEO work. Platform workspace and final export/auth contracts still need confirmation.

- Treat MechaCorp as high-level inspiration for field-study imagery and earthy/charcoal color—not as a source to reproduce. The app remains a lesson-authoring workspace, not a marketing-page redesign.
- The revised top-view rover sketch is hand-authored SVG concept artwork for the demo context. The repository has no project-owned robotics photography; this preview does not pretend the SVG is a photographic hero image.
- Historical PRESS 03 30-30-30-10 rule assigned oxblood structure, deep olive work surfaces, unbleached document stock, and chartreuse action ink. Earlier palettes are historical. The rendered pixel share is not instrumented or claimed to match exact percentages.

## Open questions or blockers

- **Blocker:** No project-owned robotics photos or approved diagrams are available for a photographic field-scene treatment. Live MechaCorp site was inaccessible for direct reference review; the identity is an original interpretation of the documented direction.
- **Who can resolve it:** The team can provide original CodnBots robotics imagery; Shahmeer can coordinate visual integration.

## Next concrete step

1. Verify the new draft-target regression, then extend the robotics teaching library module by module against the coverage matrix; add reorder, keyboard/contrast and short-viewport checks. Confirm the real kit inventory before claiming completeness. Compare independent versions with Shahmeer and select changes only after coordination. Keep this PR unmerged.

## How the next contributor can continue

- Setup or test data needed: Use the repository's existing demo workspace; no credentials or external assets are needed.
- Where to start: Compare `src/App.css` and `src/App.tsx` on `feat/lead-mecha-studio-preview` with the current frontend branch.
- Expected result: A CodnBots-specific, responsive Studio that retains all existing authoring behavior and receives final product-lead visual approval before merge.
