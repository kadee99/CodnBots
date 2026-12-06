# Handoff — issue 11: HTTP API and local AI integration

## Owner and status

- **Owner / GitHub handle:** `@kadee99`
- **Branch:** `test/ai-and-api-integration`
- **Status:** Ready for review
- **Related issue / requirement:** [Lead integration issue #11](https://github.com/kadee99/CondBots/issues/11)
- **Last updated (date/time):** 2026-11-24

## What is done

- Extracted the HTTP app into an injectable server factory.
- Added JSON 400/413 responses for malformed and oversized request bodies and safely drain oversized requests.
- Return 405 for unsupported methods on known API routes and 404 for unknown API routes.
- Support unauthenticated inference only when the configured provider URL is a loopback host; remote providers without a key remain in demo mode.
- Added an HTTP integration test that calls the CodnBots API, a real provider adapter, and an in-process OpenAI-compatible local HTTP endpoint.
- Documented LM Studio server startup, port, model ID lookup, `.env`, optional token auth, and troubleshooting.

## Exact current state

- **Files or components changed:** `server/app.mjs`, `server/index.mjs`, `server/app.test.mjs`, `server/ai-provider.mjs`, `server/ai-provider.test.mjs`, `README.md`, `docs/local-lm-studio.md`
- **Behavior that works now:** Mocked local OpenAI-compatible HTTP integration returns an AI-mode draft through the app API. Demo mode still works without provider configuration.
- **Behavior not yet complete:** A real LM Studio model was not tested because no server responded at `127.0.0.1:1234` during this task.

## Checks run

- **Commands / tests:** `npm test`; `npm run lint`; `npm run build`; `git diff --check`
- **Results:** All passed. Three test files, 20 tests.
- **Manual or browser checks:** Real LM Studio inference not run; local model server was unavailable.

## Decisions and context

- Local no-token inference is allowed only for `localhost`, `127.0.0.1`, or `[::1]`.
- Enabling LM Studio API-token authentication requires setting the token in ignored `.env`.
- The mock integration verifies the OpenAI-compatible API contract; it does not prove a specific model's quality or performance.

## Open questions or blockers

- **Blocker:** LM Studio server/model unavailable for a live inference check.
- **Who can resolve it:** Project lead / local model owner.

## Next concrete step

1. Start LM Studio's local server, set the exact model ID in `.env`, and run a single live draft through the UI; record response-time and quality observations without committing the token.

## How the next contributor can continue

- Setup or test data needed: No real key is required for automated tests. Real model testing requires the user to start LM Studio.
- Where to start: `docs/local-lm-studio.md`, `server/app.test.mjs`, and `server/ai-provider.mjs`.
- Expected result: Health reports configured local AI mode and the selected local model produces a teacher-reviewable section draft.
