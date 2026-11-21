# Lead Architecture and Data Model

Owner: `@kadee99`

This document defines the recommended architecture for the CodnBots web application. It does not replace the current product decision process or implement a provider, account system, or database without owner approval.

## Architectural goals

- Preserve the human-controlled, section-by-section lecture workflow.
- Keep provider keys, authentication secrets, authorization decisions, and platform credentials off the browser.
- Support a clear migration path from browser-local demo data to shared persistent data.
- Isolate public pages, authenticated pages, APIs, media storage, AI generation, and lecture export.
- Make authorization, data ownership, and export behavior independently testable.
- Keep the implementation understandable by an undergraduate team using AI-assisted development.

## Recommended system shape

```text
Browser / React + TypeScript
  ├── public landing and account entry
  ├── protected Studio editor
  └── API client
           |
           v
Application API / TypeScript
  ├── session and authorization middleware
  ├── curriculum and lecture operations
  ├── media and workspace-capture operations
  ├── AI provider adapter
  ├── lecture export service
  └── audit and structured logging
           |
           ├── PostgreSQL
           ├── approved object storage
           └── OpenAI-compatible AI provider
```

The existing Vite/React frontend and Node server can remain the base implementation. A server framework may be added only if it reduces security and maintenance risk. The team should not replace working editor code merely to introduce a framework.

## Recommended boundaries

### Frontend

- React and TypeScript remain the UI implementation.
- Public routes and protected routes must be separate.
- Protected routes must verify authentication and authorization with the server, not only with UI redirects.
- Local storage may remain for the demo and for an explicitly migrated fallback. It must not be described as shared or durable multi-user storage.
- The browser holds no provider key or authorization bypass.
- The editor displays server-authoritative save/status/error states.

### Application API

- Use JSON APIs with explicit request validation and stable error shapes.
- Authorize every curriculum and lecture operation for the active user/workspace.
- Keep AI-provider, authentication, media-storage, and export credentials server-side.
- Expose no internal provider responses or secret-bearing configuration.
- Apply request limits, upload limits, timeout budgets, and structured error logs.

### Persistence

- PostgreSQL is the recommended relational store for curriculum hierarchy and ordered editor content.
- Object storage is recommended for images and static workspace snapshots.
- Database records should store object-storage references, not large image bodies.
- Add optimistic concurrency or version numbers to avoid silently overwriting active lecture edits.
- Define retention and deletion behavior before storing learner or organization data.

### AI provider

- Keep an OpenAI-compatible adapter behind a server-side interface.
- Store provider credentials in deployment secrets or an approved secret manager.
- Send only the minimum curriculum context and selected-section request.
- Enforce provider/model configuration, timeout, response-size, and user-friendly error handling.
- Preserve the demo fallback only when it is explicitly labelled and used for a non-live environment.
- Never log full provider credentials or private/learner content unnecessarily.

### Export

- Export generation belongs in a versioned server-side or library service.
- The stored export schema and generated file must be validated by the target CodnBots platform.
- Export appearance is system-owned and not configurable by creators.
- The final platform contract supersedes the starter JSON contract.
- Export operations should be logged without duplicating private lecture content unnecessarily.

## Core data model

The following entities are the minimum production model. Field names and provider-specific IDs will be finalized during implementation.

| Entity | Purpose |
| --- | --- |
| `User` | Authenticated person with profile and account status |
| `Workspace` | Institution/team/user boundary that owns curriculum content |
| `RoleAssignment` | Workspace membership and role/permission relationship |
| `Grade` | Top curriculum level, including name, age range, and learning scope |
| `Subject` | Mid curriculum level owned by a workspace and associated with a grade |
| `Lecture` | Lesson title, status, owner, ordering, and workspace/subject relationship |
| `LectureSection` | Ordered section belonging to a lecture |
| `ContentBlock` | Ordered typed block: text, heading, image, snippet, divider, or spacer |
| `MediaAsset` | Uploaded image or static snapshot metadata and storage reference |
| `LectureSnapshot` | Optional versioned lecture state for recovery/history |
| `ExportArtifact` | Export format version, status, storage reference, and audit metadata |
| `AuditEvent` | Security-relevant user/action/resource/event history |

### Ownership rules

- A workspace owns grades, subjects, lectures, and assets unless the approved product owner chooses a different hierarchy.
- A grade belongs to one workspace.
- A subject belongs to one grade and one workspace.
- A lecture belongs to one subject and one workspace.
- Sections and blocks belong to their lecture and must preserve order.
- Media and snapshots must be linked to both their storage owner and the allowed workspace.
- Every data read/write must be authorized against the active workspace and user role.
- Deletion requires a recoverable or explicitly confirmed policy.

### Minimum relationships

```text
Workspace 1 ── * RoleAssignment * ── 1 User
Workspace 1 ── * Grade
Grade 1 ── * Subject
Subject 1 ── * Lecture
Lecture 1 ── * LectureSection
LectureSection 1 ── * ContentBlock
Lecture 1 ── * LectureSnapshot
Lecture 1 ── * ExportArtifact
Workspace 1 ── * MediaAsset
MediaAsset 1 ── 0..* ContentBlock
```

## API design

Use resource-oriented APIs and authorization middleware. A first implementation may include:

- `GET/POST /v1/grades`
- `GET/PATCH/DELETE /v1/grades/:gradeId`
- `GET/POST /v1/grades/:gradeId/subjects`
- `GET/PATCH/DELETE /v1/subjects/:subjectId`
- `GET/POST /v1/subjects/:subjectId/lectures`
- `GET/PATCH/DELETE /v1/lectures/:lectureId`
- `POST /v1/lectures/:lectureId/skeleton`
- `GET/PATCH /v1/sections/:sectionId`
- `POST/PATCH/DELETE /v1/sections/:sectionId/blocks`
- `POST /v1/media`
- `POST /v1/lectures/:lectureId/snapshots`
- `POST /v1/ai/drafts`
- `POST /v1/lectures/:lectureId/exports`

Exact routes may change, but every route must define authentication, authorization, validation, limits, idempotency where relevant, and error behavior.

## Authorization model

Start with explicit workspace roles instead of broad ad hoc checks:

- `owner`: workspace administration and content responsibility.
- `editor`: create/edit lectures and sections.
- `contributor`: create/edit only assigned content.
- `viewer`: read approved workspace content.
- `admin`: platform-level administration only if this role is approved.

The product owner must confirm whether contributors can edit other contributors' work, which role owns published content, and whether exports are available to viewers.

## Migration from the demo

Before implementing shared persistence:

1. Define an exported/imported demo workspace format and version.
2. Add an account/workspace selection step.
3. Avoid automatic cloud migration that could overwrite server data.
4. Give the user a preview and explicit migration confirmation.
5. Preserve the current block and section IDs or create a deterministic mapping.
6. Import assets into approved object storage.
7. Record migration success/failure and partial state.
8. Delete browser-local copies only after confirmed successful migration.

## Security and reliability baseline

- Secure, HTTP-only, same-site session cookies or an equivalent reviewed session system.
- CSRF protection for browser cookie authentication.
- Server-side authorization on every resource.
- Strict input validation and output encoding.
- Upload MIME/type, size, dimensions, malware scanning policy if available, and storage isolation.
- Provider, database, object storage, and deployment secrets outside Git.
- Request/response limits and upstream/provider timeout handling.
- Structured logs with secret redaction and minimal private content.
- Database transactions for hierarchy/section/block mutations.
- Optimistic concurrency/version checks for concurrent lecture editing.
- Backups, restore testing, and migration rollback plan before production use.
- Dependency audit, build/lint/test gates, and incident/failure reporting.

## AI context contract

The AI service receives a structured server-built context:

- Grade name, age range, and learning scope.
- Subject name and description.
- Sanitized/authorized prior lecture content.
- Current lecture title and current content.
- Selected section title and content.
- Explicit teacher prompt.

The server must enforce context limits and must not allow the browser to submit hidden claims of grade, ownership, or prior lecture data outside the authorized server records.

## Deployment recommendation

Use a reviewable production package with separate environments:

- Frontend static build.
- Server/API service.
- Managed PostgreSQL.
- Approved object storage.
- Secret manager.
- AI provider configuration.
- Health/readiness endpoints.
- Structured logs and basic metrics.

The final hosting provider should be chosen with deployment cost, team account access, regional/data requirements, and school/platform constraints. Azure is not assumed unless the CodnBots organization approves it.

## Implementation sequence

1. Finalize auth, workspace ownership, and role decisions.
2. Introduce schema migrations and repositories.
3. Implement authentication/session middleware.
4. Implement workspace and curriculum authorization.
5. Implement lecture/section/block persistence.
6. Add a local migration tool and conflict/version behavior.
7. Integrate server-owned media storage.
8. Integrate the approved AI-provider adapter.
9. Validate the platform export contract and export service.
10. Add operational monitoring and deployment verification.

## Architecture acceptance

This architecture is accepted only after:

- Product roles and workspace ownership are named.
- Auth/session and database/storage choices are approved.
- AI/provider and export owners confirm external contracts.
- Security and privacy decisions have an owner.
- The implementation sequence has issue numbers and testable acceptance criteria.
