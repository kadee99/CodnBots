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

## Session lifecycle and account entry increment (2026-12-09)
- Database migration 002 and runtime grants add expiring session digests, issued only by trusted server code after a provider callback verifies identity. Database-enforced lifetime 60 seconds to eight hours, default 30-minute absolute lifetime; lookup denies expired/revoked/disabled accounts. Schedule expired-row cleanup before production. No idle renewal or all-device revocation yet.
- server/account-sessions.mjs issues 256-bit opaque random tokens; stores SHA-256 hashes only, rejects malformed/duplicate cookies, uses HttpOnly/SameSite=Strict, Secure/__Host- on HTTPS, explicit loopback-only HTTP name. Rotates previous browser cookie on sign-in. Same-origin POST logout deletes server session then clears cookie; failure does not claim logout. OWASP reference: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html .
- /account is linked from welcome/dashboard, reads real server account status, retries, lists verified memberships if configured and signs out. No fake credential form. Default demo reports service not configured; it does not authenticate or protect the local Studio/Block Lab. No provider callback route or production connection yet. No new dependencies or real credentials.
- Prior head 57174a3b quality 48359288209 passed 118/118 tests across 17 files, npm ci zero reported vulnerabilities, lint 0/0 and production build; database 48359288677 passed isolated PostgreSQL permission tests. New sessions, HTTP and browser checks pending.
- Operational next step: approved provider SDK/OIDC integration, actual PostgreSQL driver and secret configuration, transactional account provisioning/recovery and protected curriculum routes. Provider logout semantics and session retention require approval.

## Ordered curriculum persistence increment (2026-12-09)
- Migration 003 implements workspace-owned relational grades, subjects, lectures, sections and ordered text/heading/divider/spacer blocks, composite parent FKs, cascading deletion, preserved IDs and per-workspace revision. Explicit whole-snapshot replacement is transactional; membership and workspace locks guard role changes and competing writes. SQL functions are restricted to the trusted runtime role. New GET/PUT /api/workspaces/:id/curriculum uses the existing verified-session boundary, exact same-origin JSON PUT, strict bounded nested validation and 409 conflicts.
- MediaAssets must be empty; image/snippet blocks and unknown properties are rejected, not dropped. This deliberately does not migrate any existing local lectures containing images. No browser calls the curriculum API yet. Full migration, object storage, identity provider, real connection and provisioning are still required. Whole-workspace writes are a transitional checkpoint, not fine-grained collaborative editing or undo history. No real data, external provisioning or new dependencies.
- Prior c2ec110e: all four workflows passed, 128/128 tests, lint 0/0, npm ci zero reported vulnerabilities and production build (48360197650), PostgreSQL sessions and permissions (48360197920), entry (48360197571), Studio (48360197655). New curriculum SQL and HTTP regression runs pending.
- Lead estimate after this increment: approximately 85% of lead responsibilities and 80% of total delivery scope implemented; estimates include local preview work, not a production-readiness certification. Remaining: identity/provider/driver, media, explicit migration, live AI and platform contracts, team QA/integration.
