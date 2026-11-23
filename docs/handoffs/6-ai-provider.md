# Handoff — issue 6: AI provider adapter

## Owner and status

- **Owner / GitHub handle:** `@kadee99`
- **Branch:** `feat/ai-provider-contract`
- **Status:** Ready for review
- **Related issue / requirement:** [Lead checklist #6](https://github.com/kadee99/CondBots/issues/6), AI/provider integration
- **Last updated (date/time):** 2026-11-23

## What is done

- Extracted AI request handling into a mockable provider adapter.
- Added server-side validation for prompt, context, selected section, and endpoint configuration.
- Included the selected section explicitly in the provider request while retaining curriculum context.
- Normalized upstream connectivity, timeout, HTTP, invalid JSON, and empty-draft failures.
- Removed logging of upstream response bodies, which might echo private prompt or lecture content.
- Kept no-key mode explicitly marked as a demo.
- Added focused tests for demo mode, real-provider request shape, input limits, sanitized errors, response failures, timeout handling, and unsafe endpoints.

## Exact current state

- **Files or components changed:** `server/ai-provider.mjs`, `server/index.mjs`, `server/ai-provider.test.mjs`
- **Behavior that works now:** Mocked AI-provider contract and failure paths are tested. The browser continues to use demo mode if no key is configured.
- **Behavior not yet complete:** No provider key is available, so no live provider call, provider/model approval, rate-limit policy, or production AI behavior has been verified.

## Checks run

- **Commands / tests:** `npm test`; `npm run lint`; `npm run build`; `git diff --check`
- **Results:** All passed. Two test files, 15 tests.
- **Manual or browser checks:** Not run; the change is server-side adapter extraction and mocked contract coverage.

## Decisions and context

- The provider remains OpenAI-compatible and server-configured through `AI_API_KEY`, `AI_BASE_URL`, and `AI_MODEL`.
- The actual provider/model must be selected by the team before production use.
- Provider response bodies are intentionally not logged.

## Open questions or blockers

- **Blocker:** No approved live provider account/key is configured.
- **Who can resolve it:** Project lead / account owner.

## Next concrete step

1. After an approved key is configured through a local/deployment secret, verify one controlled live request, provider failures, and server-side secret handling; never put the key in Git or the browser bundle.

## How the next contributor can continue

- Setup or test data needed: No key needed for the current mocked tests.
- Where to start: `server/ai-provider.mjs` and `server/ai-provider.test.mjs`.
- Expected result: Approved provider configuration succeeds while demo mode remains available without credentials.
