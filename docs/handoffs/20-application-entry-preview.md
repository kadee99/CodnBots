# Handoff — issue #20: local application entry preview

## Owner and status
- **Owner / GitHub handle:** @kadee99
- **Branch:** `lead/application-entry-preview`
- **Status:** Draft preview; implementation CI and browser acceptance passed; final visual approval pending.
- **Related issue / requirement:** #20, parent #5.
- **Last updated:** 2026-12-07

## What is done
- #22: local workspace overview at `/workspace`, counts and recent-first lecture index from actual local storage, grade/search filtering, empty/error states, hierarchy-validated lecture links, and Studio return button disabled while saving or drafting. Existing default editor route remains unchanged. Dashboard itself never writes storage. New unit/browser checks pending. This is not a production workspace or auth implementation.
- Original Field Studio-inspired application entry at `/welcome`, linked to the actual Studio at `/`.
- Accessible semantic header, skip link, explicit demo limitations, responsive layout and original static vector concept illustration.
- Preserves the main editor and existing backend; no account forms, fake sign-in, new service, or external dependency.
- Separate branch from main `232759b9`, independent of #17 and teammate frontend; default root editor behavior retained; narrow initial-selection and return-button integration only. No PR #17 code changes.

## Exact current state
- Files: `src/main.tsx`, `src/entry-route.ts`, `src/entry-route.test.ts`, `src/Welcome.tsx`, `src/welcome.css`, `tests/entry_acceptance.py`, `.github/workflows/application-entry-acceptance.yml`, this handoff.
- With Node 24/npm 11, run `npm ci` and `npm run dev`; open the local Vite URL with `/welcome`. The production Node server serves the same route through its existing SPA fallback.
- Not complete: production landing/auth, shared accounts, cloud persistence and platform import. Demo data is browser-local. No marketing, hosting or domain task.

## Checks run
- At `3f35ef85`, `npm ci` passed (0 vulnerabilities reported), `npm run lint` passed (0 warnings/errors), `npm test` passed (46/46 across 6 files), `npm run build` passed. [Quality gate 47864988798](https://github.com/kadee99/CondBots/actions/runs/47864988798). `python tests/entry_acceptance.py` passed all four viewport journeys (1440/1024/390/320px), including skip-link focus, keyboard navigation into the real Studio, reload/back, demo API health/readiness and no horizontal overflow. [Browser run 47864988556](https://github.com/kadee99/CondBots/actions/runs/47864988556). Initial Chromium download retry recovered; final job successful. Inspected captured desktop and 390px screenshots; diagram labels are small on mobile, but decorative illustration has an accessible description. No comprehensive accessibility audit, live AI, or authentication test claimed.
- Browser acceptance targets 1440, 1024, 390 and 320px, keyboard navigation, reload/back, Studio and demo health/readiness.

## Decisions and context
- Per lead continuation, this is a reversible entry-page preview under #20, not a silent selection of the platform account or identity architecture. Default editor remains at / to avoid breaking existing links and #17 tests.
- A final route structure, login/register, account lifecycle, role model, database/media, workspace migration and integration require explicit contract decisions under #5.
- Deliver a working application to the organization; they own public deployment.

## Open questions or blockers
- Organization identity/platform contract, official kit inventory, final export and AI provider remain unconfirmed.
- Final visual approval and integration with both frontend candidates pending.
- Owner: project lead and receiving organization's product owner.

## Next concrete step
1. Browser acceptance passed and desktop/mobile screenshots inspected; proceed to visual review.
2. Verify dashboard tests and review with the lead; integrate the entry route with the final chosen Studio frontend only after its own approval.
3. Resolve #5 account/authorization/storage decisions before creating real account infrastructure.

## How the next contributor can continue
- See `src/Welcome.tsx` and `src/welcome.css`. Keep styles scoped to the welcome page.
- Use the demo-only route as a temporary entry; do not represent it as a protected production account flow.
