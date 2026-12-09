# Handoff — Issue #26: account and database foundation

## Owner and status
- @kadee99; lead/unified-app-preview; draft PR #24; new CI pending.
- Related #26, #5, #6. 2026-12-09.

## What is done
- PostgreSQL 16 migration creates provider-neutral account identities, workspaces, membership roles and a versioned text-only checkpoint. Restricted functions enforce membership, disabled account checks, owner/editor writes and atomic revision checks. Runtime role gets function execution, not table access.
- Parameterized repository adapter and account/document API boundaries. Verified identity adapter is required; browser identity headers are not trusted. Exact same-origin JSON PUT, bounded payload, generic failures, 401/403/404/409 handling.
- New SQL CI with real disposable PostgreSQL and synthetic fixtures. Six HTTP/repository regression tests. Fixed a prior browser test that incorrectly expected keyboard focus styling after a pointer interaction.

## Exact current state
- db/migrations/001_accounts_workspaces.sql, db/runtime-grants.sql, db/tests/accounts_workspaces.sql, .github/workflows/database-acceptance.yml.
- server/account-api.mjs, server/account-repository.mjs, server/account-api.test.mjs, server/app.mjs.
- The normal npm run dev and production-build preview still use browser-local demo data. Account routes return 503 until a trusted identity adapter and repository are wired. No provisioned database or real credentials.
- Document is a small text-only checkpoint, not a complete stored curriculum or media migration. No browser UI calls these routes. Existing generation endpoint is unchanged and not production-authenticated.

## Checks run
- Previous head e8623a77: quality and entry CI passed; Studio failed its new focus-visible test after mouse interaction (48358272850). Corrected the assertion to test keyboard focus explicitly.
- New quality, database and browser runs pending.

## Decisions and context
- User approved starting the backend milestone. PostgreSQL follows the existing architecture plan. Owner/editor/viewer are provisional roles, not a final school/organization contract. External provider choice intentionally uncommitted.
- Database functions use a trusted server-resolved account identifier, not a browser-visible RPC. Never expose runtime credentials or call these functions directly from a client. Migration owner and runtime login must be distinct.
- No dependency additions, no external services provisioned, no auto-migration or final visual approval.

## Open questions or blockers
- Approved identity provider, verified session/credential implementation, account lifecycle/recovery, tenant ownership and permissions, real PostgreSQL connection/secret, normalized curriculum and object storage, migration/restore, authoritative AI context and production route guards remain required. Do not deploy as an authenticated production application.
- A live database driver and provisioning workflow still need approval/configuration. SQL tests are isolated fixtures only.

## Next concrete step
- Verify CI, confirm identity provider and ownership, wire a real database connection and server-verified sessions; add protected entry and curriculum persistence with explicit migration.

## How the next contributor can continue
- Run migrations only in a disposable database first. Read db/runtime-grants.sql; create restricted runtime role separately. See server/account-api.test.mjs for injected test adapter; do not use the fixture verifier in production.
