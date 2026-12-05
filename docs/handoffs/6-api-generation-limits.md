# Handoff — issue #6: demo generation abuse limits

## Owner and status

- **Owner / GitHub handle:** @kadee99
- **Branch:** `lead/api-generation-limits`
- **Status:** Draft PR #19 — implementation checks passed
- **Related issue / requirement:** [Lead checklist #6](https://github.com/kadee99/CondBots/issues/6)
- **Last updated (date/time):** 2026-12-05

## What is done

- Bound generation attempts to 30 per fixed 60-second window per server process and cap simultaneous generation calls at 3.
- Return HTTP 429 with Retry-After and do not call the provider when a permit is denied.
- Release permits after success or failure; keep health and other routes independent.
- Add focused limiter and HTTP integration tests.

## Exact current state

- **Files or components changed:** `server/app.mjs`, `server/generation-limits.mjs`, `server/generation-limits.test.mjs`, this handoff.
- **Behavior that works now:** Implementation bounds generation attempts after JSON parsing and preserves the existing success/error response contract. Implementation checks passed.
- **Behavior not yet complete:** No user-specific quotas, distributed limiter, auth, or proxy-level protections. Fixed windows allow bursts at a boundary; restart resets counters. Invalid parsed requests also consume an attempt.

## Checks run

- **Commands / tests:** GitHub Actions ran `npm ci`, `npm run lint`, `npm test`, `npm run build`.
- **Results:** `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (27/27 across 4 files); `npm run build` passed. [CI run 47556473683](https://github.com/kadee99/CondBots/actions/runs/47556473683) at `87b57b50`.
- **Manual or browser checks:** Not run; backend-only and no real model required.

## Decisions and context

- Defaults are conservative demo choices, adjustable through the injectable limiter constructor; no provider keys or credentials needed.
- Shared global limit avoids trusting spoofable forwarded IP headers and bounds single-process resource use, but users share one budget.
- This PR starts from main independently of draft PR #18. Integrate both via reviewed PRs; recheck after merging either one.

## Open questions or blockers

- **Blocker:** Production authorization/distributed abuse controls; live AI intentionally deferred.
- **Who can resolve it:** Project lead when the deployment and identity contracts are agreed.

## Next concrete step

1. Review the draft and verify the integration with PR #18 after explicit merge authorization. Add identity-based quotas and edge request controls before public deployment.

## How the next contributor can continue

- Setup or test data needed: Node 24+ and npm 11+, mocked provider.
- Where to start: `server/generation-limits.mjs` and `server/app.mjs`.
- Expected result: Rejected generation does not consume provider resources; normal requests and health remain compatible.
