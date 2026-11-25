# Handoff — issue 13: repeatable demo acceptance checks

## Owner and status

- **Owner / GitHub handle:** `@kadee99`
- **Branch:** `test/release-acceptance-plan`
- **Status:** Ready for review
- **Related issue / requirement:** [Lead release acceptance issue #13](https://github.com/kadee99/CondBots/issues/13), lead checklist #6
- **Last updated (date/time):** 2026-11-25

## What is done

- Added a reusable standalone runtime-validation plan.
- Covered lockfile-preserving install, lint, test-results, production build, Studio home HTTP 200, and proxied AI health HTTP 200.
- Removed an overlapping shared devServer from the plan; each `http-probe` owns and stops its own dev server.
- Configured generated standalone results to be ignored while keeping the eval plan in Git.

## Exact current state

- **Files or components changed:** `.tsupgrader/runtime-validation/eval-plan.json`, `.gitignore`
- **Behavior that works now:** Corrected standalone validation completed with all five assertions passing: lint; 20 tests across three files; production build; home route; AI health route.
- **Behavior not yet complete:** This uses HTTP/API probes rather than a recorded browser interaction. Real LM Studio inference, full responsive/accessibility flows, production auth/storage, and platform export validation are separate acceptance work.

## Checks run

- **Commands / tests:** Standalone `typescript_validate_runtime`, `npm ci`, `npm run lint`, `npm test`, `npm run build`, Studio home route probe, AI health route probe
- **Results:** Corrected plan passed all five assertions; 20 tests passed. `git diff --check` passed.
- **Manual or browser checks:** No browser recording; no LM Studio server was enabled. HTTP/API checks are reproducible without those prerequisites.

## Decisions and context

- `http-probe` starts its own server, so the final plan must not also start a shared `devServer`.
- The existing `server/app.test.mjs` integration test drives the generation endpoint through an OpenAI-compatible local test endpoint without a real provider key.
- Standalone results are generated artifacts and are intentionally not committed.

## Open questions or blockers

- **Blocker:** Real local-model inference and responsive browser verification await a separate final end-to-end pass when LM Studio is available.
- **Who can resolve it:** Project lead / local model owner.

## Next concrete step

1. At final full-app acceptance, run the LM Studio and responsive-browser flows in addition to this standalone plan.

## How the next contributor can continue

- Setup or test data needed: No real API key; the plan uses the existing locked dependencies and mock HTTP tests.
- Where to start: `.tsupgrader/runtime-validation/eval-plan.json`.
- Expected result: All five stable assertions pass and generated result output remains untracked.
