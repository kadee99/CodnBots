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

## Media and explicit workspace transfer (2026-12-09)
- Migration 004 stores bounded JPEG bytes privately in PostgreSQL, deduplicated by SHA-256 within each workspace, with ordered saved-asset metadata and block references. Curriculum saves replace hierarchy/media in the same revision-checked transaction; no public image URLs. This is an interim small-workspace storage choice, not approved large-scale object storage. Strict JPEG data URL/header/dimension checks (not full decoding or malware scanning), 1 MiB per unique image, 4 MiB unique bytes, 7 MB serialized curriculum. Other formats are rejected rather than dropped. Existing SQL/runtime scope preserved.
- Account page can explicitly check a server workspace, download a versioned backup, and preview and confirm a selected local backup import into a never-saved empty workspace. The server's revision check prevents overwrites on races; local data never deleted or uploaded automatically. Read-only viewers cannot use the UI import. Server-backed Studio editing and real provider/driver configuration remain pending. No new dependency or service. npm registry lookup failed with EAI_AGAIN in working environment; driver installation not performed.
- Previous head 3020f436: database and quality passed; Studio browser 48363962644 failed after reload (7 of 8 electronics images). Added assertion that actual persisted data has all eight before reloading; underlying cause not yet independently established. New media SQL/HTTP and browser checks pending. No main/teammate changes.

- Follow-up: replaced malformed hand-copied JPEG fixture with verified 4×4 grayscale JPEG; simplified SQL fixture JSON. Save indicator now ties the saved result to the actual persisted workspace object, rather than treating an older asynchronous save as proof that a newer edit was persisted. Added synthetic HTTP browser transfer checks for explicit confirmation, viewer restriction, conflict, server backup and unchanged local state. These UI tests are not a substitute for live identity/provider integration. New CI pending.

## Server-backed Studio integration (2026-12-09)
- /server-studio?workspace=<uuid> resolves actual server account memberships and loads only the assigned server curriculum. No browser-local fallback, autosave, or automatic upload in this mode. Existing Studio supports manual explicit Save to server with expected revision and one request in flight. Retains newer in-memory edits during save; on conflict, access failure, or uncertain result, blocks more saves, preserves edits and offers backup download and return to account. Viewer gets read-only lecture rendering. Local Studio and Block Lab remain unchanged. Server AI and local saved-program insertion disabled pending authorized AI and server program storage; explicit file upload still available.
- Client response checks reject external image URLs. UI synthetic HTTP tests exercise server edit/save/reload, conflicts and recovery, read-only view, local data isolation. No real identity service or deployed database driver yet; no production certification. Prior head 10aeb49b passed all four workflows: quality 48366573757 (136/136, lint 0/0, build), database 48366573675, entry 48366573690, Studio 48366573666. Latest checks pending.

- Follow-up: initial d9bb5f3c quality run 48377893287 passed 140/140 unit tests and lint 0/0, but TypeScript erasableSyntaxOnly rejected a parameter-property constructor; both browser builds failed for the same reason. Replaced it with an ordinary field assignment; tightened role parsing, clarified unsaved server state, and handled browser leave confirmation in the new test. Final CI pending.

## Authorized server drafting and deployment composition (2026-12-10)
- Prior head 20b64372 passed all four workflows: quality 48378206392 (140/140, lint 0/0, build), database 48378206374, entry 48378206739 and Studio 48378206812. Server Studio synthetic session verified; live identity and DB not connected.
- Added opt-in workspace draft endpoint POST /api/workspaces/:id/draft. Same-origin JSON, verified account, owner/editor role, saved revision, exact stored grade/subject/lecture/section identifiers, bounded text-only context from current subject and up to four earlier lectures. Rejects client-supplied context and stale targets; rechecks account/session, membership and revision before returning results. No automatic insertion or persistence. Global process-local generation budget; distributed quotas and provider response-size/timeout review remain. No student data or real inference performed. Explicit provider mode required, public /api/generate rejected when account API is configured. Existing no-account local demo remains unchanged.
- Server Studio enables drafting only when server reports the configured mode, sends identifiers/revision/prompt only, requires saved state, disables refine in server mode (no unsaved draft context contract), and keeps teacher-controlled insertion. Local Block Lab remains separate. Account runtime composition accepts a trusted parameterized query and configured provider; existing server entry does not instantiate it until approved driver/identity configuration exists. Added unit HTTP and synthetic browser regressions. Final CI pending. No external service provisioned, no main or teammate changes.

## Explicit deployment entry and provider hardening (2026-12-10)
- AI adapter rejects remote HTTP, URL query/fragment and generation redirects; bounds decoded response bodies (256 KB draft / 2 MB status), rejects draft text over 20,000 characters, cancels failed/oversized streams. Five additional regression tests. Quality, Studio and database passed on ffa7d312; entry was still running at last check.
- Server startup now selects demo or account explicitly via CODNBOTS_RUNTIME. Account mode requires exact HTTPS origin, absolute trusted adapter path, valid session lifetime and explicit workspace drafting policy. Missing/invalid configuration or failed database reachability probe rejects startup; no automatic demo downgrade.
- Trusted operator adapter owns the verified provider flow, exposes a parameterized PostgreSQL query function and cleanup, and may issue an opaque session only through the internal verified-identity interface. Exact login/callback paths reserved; response caching disabled and provider probing/generation denied on public demo endpoints when account mode is configured. The account page advertises sign-in only when server configuration enables it.
- Added synthetic runtime and browser tests; latest CI pending. Provider choice, concrete driver/SDK, database provisioning, migration/privilege verification, provider sign-out behavior, production security review, and actual platform contract remain external dependencies. No provider, secrets, paid service, or real student data provisioned. No main/teammate changes. See docs/account-deployment.md for operator contract.

## Lead-only release hardening (2026-12-10)
- Verified exact preceding head a3dac86d: all four CI workflows passed (quality 48530320726, database 48530318318, Studio browser 48530318343, entry 48530318287).
- Startup now executes db/runtime-readiness.sql rather than SELECT 1: checks dedicated runtime role, dangerous role attributes, schema usage/no create, all nine required function grants and absence of direct application-table/column privileges. Rejects false or invalid readiness result and closes the adapter. Disposable PostgreSQL workflow checks allowed runtime, denied owner, unexpected table grant and missing function grant.
- Node and Vite dev listeners are loopback-only; Vite proxy uses IPv4 loopback explicitly. Port validation, bounded header/request timeouts, no-referrer, no-frame, nosniff and same-origin resource policy; HTML is not cached. Unexpected generation errors log a generic message. Trusted adapter session issuance limited to callback and one attempt per request. Tests extended for readiness, callback issuance and HTTP headers.
- Updated operator documentation and README to match actual current architecture. No new dependencies, external services, credential changes, production release, main merge or teammate edits. Latest CI pending. The privilege check does not prove schema content, absence of indirect role escalation, migration integrity or production readiness; provider adapter, actual deployment and platform contract still require external evidence.
