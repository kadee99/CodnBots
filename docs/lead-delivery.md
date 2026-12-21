# Project lead delivery — independent scope

Owner: @kadee99  
Review branch: `lead/unified-app-preview`  
Integration candidate: [draft PR #24](https://github.com/kadee99/CondBots/pull/24)  
Verified engineering checkpoint: [b6a73315fae5b9561ce53f8327775e8ba105996e](https://github.com/kadee99/CondBots/commit/b6a73315fae5b9561ce53f8327775e8ba105996e)

## Delivery decision

The lead-owned, independently implementable scope is delivered at the checkpoint above. This is a local demonstration and a tested, provider-neutral backend integration foundation, **not** a production launch or a completed team-wide acceptance. The project lead retains final review, visual approval and merge authority. This record does not represent personal human approval or a security certification.

## Lead acceptance matrix

| Responsibility | Delivered evidence | Disposition |
| --- | --- | --- |
| Product architecture and integrated preview | Landing, workspace dashboard, Field Studio, Block Lab, explicit transitions and editable lecture/robotics workflow | Implemented; browser CI passed |
| AI architecture and controls | Server-only OpenAI-compatible adapter, labelled demo, bounded inputs/outputs, redirect/HTTPS checks; authorized saved-context server drafting, teacher insertion, process-local limits | Implemented and tested; live provider acceptance pending |
| Database and access architecture | Four PostgreSQL migrations, restricted SQL functions, workspace membership, session digests and expiry, ordered curriculum, private bounded JPEG persistence, revision conflicts | Implemented; disposable PostgreSQL CI passed |
| Server integration | Explicit deployment runtime, privileged-role rejection, trusted provider callback interface, server Studio and explicit transfer/recovery | Implemented and tested; concrete operator adapter and live credentials not supplied |
| Security baseline | Restricted DB role, origin validation, bounded request/response bodies and timeouts, loopback binding, safe cookie attributes, callback-only issuance, protective headers | Regression tested; independent production security review remains required |
| Export architecture | Versioned lecture JSON, embedded image/snapshot export; versioned program JSON | Local contract implemented; platform compatibility not asserted |
| Release documentation | README, operator deployment contract, architecture and issue handoffs, this delivery record | Delivered |
| Final team acceptance | Review and reconcile teammate PRs, final visual approval, full integrated regression | Explicitly outside this independent checkpoint |

## Verified checks

All four workflow runs below completed successfully on the exact checkpoint SHA above. The quality job also verified locked dependency installation, lint, focused tests, production build and production artifact upload. No claim is made that the disposable tests used live organization credentials.

- [Quality gate — 48590542812](https://github.com/kadee99/CondBots/actions/runs/48590542812)
- [PostgreSQL foundation acceptance — 48590542573](https://github.com/kadee99/CondBots/actions/runs/48590542573)
- [Studio browser acceptance — 48590542603](https://github.com/kadee99/CondBots/actions/runs/48590542603)
- [Application entry acceptance — 48590542612](https://github.com/kadee99/CondBots/actions/runs/48590542612)

These are checkpoint-specific results. Any later source-code changes require fresh verification. A documentation-only delivery commit does not change the tested executable source.

## Reproduce the local demonstration

Requirements: Node 24+, npm 11+, a local desktop browser. Use a clean checkout, not a teammate's working branch. From a fresh PowerShell terminal:

```powershell
git clone --branch lead/unified-app-preview https://github.com/kadee99/CondBots.git
cd CondBots
git checkout --detach b6a73315fae5b9561ce53f8327775e8ba105996e
npm ci
npm run lint
npm test
npm run build
npm start
```

Open http://127.0.0.1:8787/ in the browser. No AI key, external service or database is required for the local demonstration. Account access intentionally reports unconfigured. Use synthetic content only. The preview should not be hosted publicly.

Suggested walkthrough:
1. Open the welcome page and navigate to the workspace dashboard.
2. Open Field Studio, create a lecture, add and reorder content, request a labelled demo draft and explicitly insert it.
3. Add a teaching graphic, open Block Lab, run a bounded robot program, save it locally and insert a static program snapshot into a lecture.
4. Reload the local Studio and verify persistence; download a lecture export.
5. Explain the server-backed account architecture and show the automated PostgreSQL and browser evidence. Do not present a synthetic fixture as a live authentication service.

## External acceptance gates (not silently waived)

| Dependency | Required evidence before release |
| --- | --- |
| Organization identity provider | Approved provider, maintained SDK and verified callback implementation; real sign-in, account provisioning/recovery, replay rejection and logout validation |
| Organization database | Approved PostgreSQL deployment and driver, migration-owner/runtime separation, actual runtime readiness check, backup/restore drill and retention policy |
| Live AI provider | Approved provider and secret configuration, privacy/cost/retention review and authorized real inference acceptance; keep disabled until approved |
| CodnBots platform | Authoritative export schema/media limits and successful staging round trip |
| Team integration | Review of teammate contributions, explicit visual approval, full checks on combined candidate, authorized PR merge |

Known limitations: local Block Lab is not shared server program storage or physical robot control; interim bounded JPEG database storage is not production object storage or a complete malware scanner; quotas are process-local, not distributed; account mode requires an operator adapter; no external production service or live credential is included.

## Handover index

- [Account deployment and operator adapter](account-deployment.md)
- [Account foundation and security history](handoffs/26-account-foundation.md)
- [Unified app preview](handoffs/6-unified-app-preview.md)
- [Block Lab and motion](handoffs/25-block-lab-motion.md)
- [Platform export and media contract](lead-export-media-contract.md)
- [Team ownership and work plan](team-work-plan.md)

The lead branch is intentionally preserved for review; no production deployment or main-branch merge is implied. The remaining release gates must be closed with their actual owners rather than by broadening the independent development scope.
