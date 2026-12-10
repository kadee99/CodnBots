# Account deployment contract (operator handover)

**Status:** implementation boundary; not an approved production deployment. The local preview remains independently runnable and no real account provider or database is configured in this repository.

## Runtime selection

`npm run dev` / `npm run build` and `npm start` keep the existing demo by default. Do not expose the demo or its public generation endpoint to the internet. For an account-mode deployment the operator must supply:

| Environment variable | Meaning |
| --- | --- |
| CODNBOTS_RUNTIME | Set to account; demo is the default for local development. |
| CODNBOTS_ORIGIN | Exact HTTPS application origin, no trailing slash/path/query/fragment. |
| CODNBOTS_ACCOUNT_ADAPTER | Absolute filesystem path of a reviewed operator-owned ES module. |
| CODNBOTS_SESSION_SECONDS | Absolute lifetime, 60–28800 seconds; default 1800. |
| CODNBOTS_WORKSPACE_DRAFTING | disabled (default), demo, or ai. Must match provider mode. |
| AI_API_KEY, AI_BASE_URL, AI_MODEL | Server-only approved provider configuration when drafting is enabled. |
| PORT | Listening port; default 8787. |

Configure secrets through the operator's secret manager. Keep the adapter and its dependencies under deployment control, not user uploads or editable public storage. Do not store live credentials in this repository. TLS terminates at an approved HTTPS reverse proxy; preserve the expected public origin and prevent direct public access to the Node listener. The Node listener and Vite development server bind to IPv4 loopback; run the approved TLS reverse proxy on the same host (or shared network namespace). Account mode fails startup if configuration or the database readiness check fails. The check requires the codnbots_runtime role, denies privileged role flags, requires schema usage and all nine function grants, and rejects direct application-table or column access. It is not a complete security or migration certification.

## Adapter contract

Export an async `createAdapter({ origin })` function returning:

- `query(sql, parameters)`: execute parameterized PostgreSQL SQL as the dedicated restricted runtime login, return `{ rows: [...] }`. Use a vetted driver, TLS with verified certificates, bounded pool and query timeouts. Do not emulate authorization in the adapter or run as a database owner.
- `handleAuth({ request, response, pathname, issueSession })`: handle only `/api/account/login` and `/api/account/callback`. Use the approved provider's maintained SDK. Validate allowed methods, state/CSRF, PKCE, nonce, issuer, audience, expiry, signature and callback origin/redirect restrictions as applicable. Reject untrusted claims or identities, prevent callback replay, and do not log tokens. On a successfully verified identity, call `await issueSession({ issuer, subject })`; if it returns null, reject sign-in. Otherwise return its exact Set-Cookie value and redirect to the fixed same-origin /account page. Never accept issuer/subject as identity from client headers, query, or request body. End the HTTP response. Session issuance is permitted only during the callback and once per request. Provider-level replay prevention remains the adapter's responsibility.
- `close()`: release the database pool and any other resources. Make cleanup idempotent.

No sample identity verifier is provided: a synthetic identity fixture is only present in tests, never an acceptable deployment adapter. Provider credentials, provider-level logout, identity enrollment/recovery, and account ownership are organization decisions.

## Database and rollout checklist

1. Provision PostgreSQL 16 in an isolated staging environment. Run reviewed migrations in numeric order as a separate migration owner; create non-superuser, non-owner, restricted runtime login and apply db/runtime-grants.sql. No application auto-migration.
2. Run SQL acceptance tests in a disposable database; run db/runtime-readiness.sql as the actual runtime login and require a single boolean true. Verify grants and account/workspace membership independently. Provision test identities/workspaces through an administrator, not public signup. Verify deny-by-default and expiry. Configure backup, restore drill, session cleanup, audit/retention policy and monitoring.
3. Install the approved driver and provider SDK in the operator adapter package. Configure account-mode environment; test misconfiguration failure and successful startup.
4. Exercise real sign-in, rejection of forged/expired/replayed callbacks, session rotation, sign-out and membership isolation. Verify server Studio load/save/revision conflicts, media limits and manual backup/recovery. Do not enter student data before approval.
5. Keep workspace AI disabled until approved provider privacy, cost quotas, retention, model, and network policy are established. Confirm authorization and timeout/failure behavior using synthetic lessons.
6. Confirm the platform's export contract using a platform-owned example and staging import. Record remaining limitations, test evidence, and approvals before declaring release readiness.

Account mode disables public demo generation and model-list probes. Browser-local Studio and Block Lab remain local preview features, not authenticated shared program storage. Deployment must not treat them as production workspace routes. The application does not yet implement distributed quotas, provider-specific logout, production object storage, or a provider-specific adapter. No live service is provisioned by this handover.

## Verification

Run `npm ci`, `npm run lint`, `npm test`, `npm run build` and the repository's PostgreSQL and browser acceptance workflows. Review the latest CI evidence on the exact release commit; tests with synthetic identity and query adapters do not prove real provider connectivity.
