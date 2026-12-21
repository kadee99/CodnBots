# CodnBots Studio

CodnBots Studio is a human-led lecture authoring workspace. Teachers build a lesson section by section on a live canvas; AI offers drafts only when asked. The teacher remains the editor and decides what goes into the final lecture.

> **Project lead:** `@kadee99` — product direction, architecture, integration, and final review of changes to `main`.

## Integrated teaching preview

Start with the [illustrated teacher guide](docs/user-guide.md). The [requirements](docs/SRS.md), [test results](docs/test-matrix.md), [usability checks](docs/usability-checklist.md) and [integration handoff](docs/handoffs/24-final-integration.md) describe this candidate. The local demo works without an account or an AI key.

## What works locally

- Switch between English and العربية, with right-to-left layout and independent light and dark themes.
- Find lessons in Workspace, inspect backups and move between Studio and the robot simulator.
- Build and run programs in Block Lab, then insert a static snapshot into the selected lesson.
- Review, edit and refine section drafts before inserting them. Recover failed saves and download uncommitted work if another tab changes the workspace.

- Grade → subject → lecture curriculum navigation, with new grades, subjects, and lectures.
- A structured lecture skeleton with editable sections and content blocks.
- Drag-to-reorder blocks, section ordering controls, and continuous local autosave.
- A curriculum-aware AI panel with a clearly labelled demo mode when no provider key is configured.
- An OpenAI-compatible server-side provider adapter; provider credentials never go into browser code.
- Image upload, a reusable workspace asset library, screen capture of a selected window/tab, and screenshot upload fallback.
- A fixed CodnBots lecture JSON export (`.codnbots-lecture.json`).

The local preview stores workspace data in browser local storage. The lead branch additionally includes a PostgreSQL account/workspace foundation, explicit backup transfer, revision-checked server Studio and authorized server drafting. The account runtime requires an operator-approved database and identity adapter; a live multi-user deployment has not been certified. See [account deployment](docs/account-deployment.md).

## Run locally

Requirements: Node.js 24+ and npm 11+.

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL printed in the terminal. The API server runs alongside it on IPv4 loopback, port 8787. The local preview is not intended for public internet or LAN exposure. Without a provider configured, the app uses a clearly marked deterministic demo draft, so the complete authoring flow can be tried without credentials.

### Connect a model provider

Set server-only values in `.env`:

```dotenv
AI_API_KEY=your-key
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4.1-mini
PORT=8787
```

The adapter expects an OpenAI-compatible `/chat/completions` endpoint. Keep `.env` private; it is ignored by Git. Never put a provider key in a `VITE_*` variable, source file, issue, or pull request. `AI_BASE_URL` and `AI_MODEL` can be changed for a compatible provider.

For local model testing with LM Studio, see [docs/local-lm-studio.md](docs/local-lm-studio.md). Its OpenAI-compatible loopback endpoint can be used without a token by default; when the AI server is explicitly set to a loopback address, the app uses the local model instead of silently falling back to demo mode. A remote provider must have its approved key configured.

## Commands

```powershell
npm run dev       # Vite UI and local API
npm run build     # Type-check and create dist/
npm test          # Focused domain tests
npm run lint      # Lint source files
npm start         # Serve the production build and API
```

## Team workflow

The four-person role plan and task acceptance criteria are in [docs/team-work-plan.md](docs/team-work-plan.md). `@kadee99` is project lead, main-branch reviewer, and final approver of user-facing visual design. `@shahmeer0806` leads frontend and visual implementation. Other contributors are `@hghazi24` and `@Maryamateeq`.

1. Pick a work package from the team plan and open an issue for it.
2. Create a branch from the latest `main`, for example `feat/42-section-editor` or `docs/51-srs`.
3. Use a separate handoff note for each issue: copy [docs/handoffs/TEMPLATE.md](docs/handoffs/TEMPLATE.md) to `docs/handoffs/<issue>-<short-name>.md`.
4. Update the handoff before opening a PR: completed work, exact current state, checks run, blockers, and the next concrete step.
5. Open a PR into `main` and link the handoff. The project lead reviews it before it can land on `main`.
6. Do not push directly to `main`, force-push shared branches, or commit secrets. Keep PRs focused and review AI-generated changes yourself.

The repository's `main` protection requires a pull request, passing CI, and a code-owner approval for teammate changes. The project lead can merge lead-authored pull requests without self-review. Force-push and branch deletion are disabled; teammates can work on their own branches and propose changes by PR.

## Export contract

Exports use the `codnbots-lecture` format at schema version `1.0`, include the grade/subject/lecture hierarchy, and carry the fixed `codnbots-standard` appearance marker. The PRD does not define the platform's final production file contract, so this initial JSON contract should be reviewed against the CodnBots platform before integration.

See [the lead's current export and media integration notes](docs/lead-export-media-contract.md) for the exact demo payload, embedded-media behavior, and platform questions that remain open.

## Known next steps

- Connect and validate the approved live database and identity adapter; verify deployment readiness before enabling real accounts.
- Validate the final export schema with the CodnBots platform.
- Finish assistive technology checks and the remaining acceptance cases in the test matrix.
- Add the production AI provider key through deployment secrets, never through Git.
