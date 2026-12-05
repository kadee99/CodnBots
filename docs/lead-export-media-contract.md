# Current Export and Media Integration Boundary

Owner: `@kadee99`

**Status:** This documents the current demo implementation only. It is not the CodnBots platform's approved production contract.

## Evidence reviewed

- `src/domain.ts` — `createLectureExport` and the lecture/content-block types.
- `src/App.tsx` — export download, image upload, and workspace capture.
- `src/storage.ts` — browser-local workspace persistence.
- `src/domain.test.ts` — current export tests.
- `README.md` — current demo behavior and limitations.

No platform-owned schema, import example, API contract, or PRD file is present in this repository. Therefore the production file extension, payload, media limits, and import behavior cannot be confirmed here.

## Current demo export

The Studio downloads JSON with the filename `<sanitized-lecture-title>.codnbots-lecture.json` and MIME type `application/json`. The current payload is produced by `createLectureExport` and contains:

- `format`: `codnbots-lecture`
- `schemaVersion`: `1.0`
- `exportedAt`: an ISO timestamp
- `curriculum.grade`: grade name, age range, and learning scope
- `curriculum.subject`: subject name and description
- `lecture`: title, update timestamp, and sections
- `appearance`: fixed `codnbots-standard` theme marker with `customizable: false`

Section and content-block objects are copied from the editor state. The lecture's internal ID and grade/subject IDs are not included. Section and block IDs remain present. A block can contain `id`, `type`, `content`, optional `caption`, and optional `src`.

## Current demo media behavior

- Image and screenshot uploads accept image MIME types up to 12,000,000 bytes before processing.
- Uploaded images are resized to at most 1500 × 1100 pixels and converted to JPEG data URLs at quality `0.78`.
- Screen capture is static: the selected display is sampled into one JPEG at the same maximum dimensions and quality. The capture stream is stopped after processing, including when processing fails.
- Media data URLs are stored in browser `localStorage` as part of the workspace. Lecture image/snapshot blocks also carry their `src`, so those inline data URLs are included in the exported section blocks.
- The asset-library collection itself is not a separate top-level export field.
- This is a local demo strategy, not an approved shared-storage or platform-media strategy.

## Platform decisions still required

Before adapting the export or media code, obtain a platform-owned example or schema and confirm:

1. The authoritative extension, MIME/container, schema versioning, and required top-level fields.
2. Whether the platform requires stable grade, subject, lecture, section, block, workspace, or creator identifiers.
3. Supported content-block types and the exact fields/ordering semantics for each type.
4. Whether media must be embedded, packaged as separate files, or represented by platform-owned asset references.
5. Image and snapshot MIME types, byte/pixel/count limits, allowed capture sources, and caption/alt-text requirements.
6. The approved visual/appearance marker and how the platform validates its fixed lecture standard.
7. Import validation errors, backward-compatibility policy, and a staging/test path for round-trip verification.

The platform owner or teacher should provide a valid exported/imported sample, schema or validator, and the name/contact of the contract owner. Do not treat the current `codnbots-lecture` JSON as platform-compatible until that evidence is checked.

## Acceptance when the platform contract is available

- Save the authoritative contract and a sanitized valid fixture in a platform-approved location.
- Validate the emitted file against the platform schema or validator, including invalid/missing fields.
- Exercise text, headings, images, and static workspace snapshots with the agreed media boundary.
- Import the result in a staging environment and verify lecture order, media rendering, and fixed appearance.
- Record compatibility/version behavior and any rejected media limits before changing the demo defaults.
