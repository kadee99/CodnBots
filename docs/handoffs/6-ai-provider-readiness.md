# Handoff — issue #6: configurable AI provider readiness

## Owner and status

- **Owner / GitHub handle:** @kadee99
- **Branch:** `lead/ai-provider-readiness`
- **Status:** Draft PR #18 — implementation CI passed
- **Related issue / requirement:** [Lead checklist #6](https://github.com/kadee99/CondBots/issues/6)
- **Last updated (date/time):** 2026-12-05

## What is done

- Add an optional on-demand provider model-list probe without requiring a running model at startup.
- Preserve existing demo and generation contracts; never send prompts or provider credentials to the browser through readiness.
- Add mocked-provider and HTTP route regression coverage.

## Exact current state

- **Files or components changed:** `server/ai-provider.mjs`, `server/app.mjs`, `server/ai-status.test.mjs`, `server/app.test.mjs`, `docs/local-lm-studio.md`, this handoff.
- **Behavior that works now:** Implementation provides `GET /api/ai/status` independent of health and generation. Implementation CI passed.
- **Behavior not yet complete:** Live AI inference deliberately deferred; no frontend integration or production auth/storage changes.

## Checks run

- **Commands / tests:** `npm ci`, `npm run lint`, `npm test`, `npm run build` (GitHub Actions).
- **Results:** `npm ci` passed (0 vulnerabilities reported); `npm run lint` passed (0 warnings, 0 errors); `npm test` passed (34/34 across 4 files); `npm run build` passed. [CI run 47539014073](https://github.com/kadee99/CondBots/actions/runs/47539014073) at `5546cfb6`.
- **Manual or browser checks:** Not run; no visual changes. Real provider intentionally not required.

## Decisions and context

- Keep API keys and model configuration server-side in ignored environment configuration.
- Model-list success is not proof of inference. Unsupported list endpoints remain unverified; generation is not gated by this check.
- Keep lead backend work separate from Hassan's editor and Shahmeer's frontend branches.

## Open questions or blockers

- **Blocker:** Eventual real inference; platform export contract remains a separate dependency.
- **Who can resolve it:** Project lead.

## Next concrete step

1. After lead review, later configure the chosen AI and perform live inference. Frontend can optionally consume readiness without changing its generation flow.

## How the next contributor can continue

- Setup or test data needed: Node 24+, npm 11+; tests use mocked responses, no real credentials.
- Where to start: `server/ai-provider.mjs`, `server/app.mjs`, and `docs/local-lm-studio.md`.
- Expected result: An honest readiness status for a configured provider even when it is unavailable or does not expose a model-list endpoint.
