# Integrated teaching preview

20 December 2026 · @kadee99 · lead/unified-app-preview · draft PR #24

## Sources and decisions

| Contributor | Source | Integration |
|---|---|---|
| Hassan | [Editor #16](https://github.com/kadee99/CodnBots/pull/16) at 1874d961 | Adapted domain helpers, reorder behavior, validation and tests. Unreadable storage keeps the existing read-only recovery flow. |
| Shahmeer | [Theme branch](https://github.com/kadee99/CodnBots/tree/457d4d7) | Shared theme control next to language selection, with contrast fixes and consistent server views. |
| Maryam | [Header #32](https://github.com/kadee99/CodnBots/pull/32), [guide #33](https://github.com/kadee99/CodnBots/pull/33), [requirements](https://github.com/kadee99/CodnBots/tree/22e5a9c/docs) | Adapted the header to one responsive layout. Integrated the requirements, teacher guide and checklist with actual preview evidence. Kept the Markdown SRS once. |
| Lead integration | [Arabic interface](24-arabic-interface.md) | Combined the controls, guarded stale saves and failed requests, added draft editing, upload restrictions, capture deadline, pre-export checks and regression tests. |

This is a selective integration. Source PRs have their own history and review status. Do not apply their older diffs again over the combined editor.

## Integrated follow-up

Maryam’s logo landed through #34. The [test matrix](../test-matrix.md) maps her #35 acceptance scenarios to the integrated SRS. The editor implements the refinement goal from #36 by keeping teacher edits separate from the 4,000-character instruction. Local and authorized server drafting both retain up to 20,000 characters of reviewed text. The server continues to derive curriculum context from the saved selection and checks membership and revision.

Apply migrations through 005 before enabling server editing. The new block type is subheading. Existing lecture timestamps retain their JSON shape and supply the numeric version displayed in Studio.

## Reproduce

With Node 24 and npm 11 in a clean checkout, run `npm ci`, `npm run build` and `npm start`. Open http://127.0.0.1:8787/ and follow the [teacher guide](../user-guide.md). Use the same browser and origin to reopen saved work. Use synthetic examples only.

## Verification

The local TypeScript check and both Chromium journeys completed with the demo server. The entry suite printed 30 passing checkpoints and the Studio suite printed 14. The local build used esbuild and the available Chromium executable. For the locked npm checks and disposable PostgreSQL verification, consult the current [PR workflows](https://github.com/kadee99/CodnBots/pull/24/checks).

## Remaining review

Read the [test matrix](../test-matrix.md) before signing off. Review the [screenshots](../user-guide.md#10-visual-walkthrough) against the current interface. Earlier screenshots predate the approved logo. No live credentials, production deployment or main-branch changes are part of this candidate.
