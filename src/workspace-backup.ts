import { starterWorkspace } from './seed'
import type { WorkspaceState } from './domain'
import { STORAGE_KEY } from './storage'
import { summarizeWorkspace } from './workspace-overview'

export interface WorkspaceBackupFile {
  filename: string
  mimeType: string
  content: string
  raw: boolean
}

// Read current storage at the moment of an explicit download; never write or repair it.
export function createWorkspaceBackup(storage: Pick<Storage, 'getItem'>, exportedAt = new Date().toISOString()): WorkspaceBackupFile {
  const raw = storage.getItem(STORAGE_KEY)
  let workspace: unknown
  try {
    workspace = raw === null ? structuredClone(starterWorkspace) : JSON.parse(raw)
    summarizeWorkspace(workspace)
  } catch (error) {
    if (raw === null) throw error
    return { filename: 'codnbots-workspace-unreadable.txt', mimeType: 'text/plain;charset=utf-8', content: raw, raw: true }
  }
  return {
    filename: 'codnbots-workspace-backup.json',
    mimeType: 'application/json;charset=utf-8',
    raw: false,
    content: JSON.stringify({
      format: 'codnbots-workspace-backup',
      schemaVersion: '1.0',
      exportedAt,
      source: raw === null ? 'starter-sample' : 'browser-local',
      workspace,
    }, null, 2),
  }
}


export const MAX_BACKUP_PREVIEW_BYTES = 24 * 1024 * 1024

export interface BackupPreview {
  source: 'starter-sample' | 'browser-local' | 'server-workspace'
  exportedAt: string
  grades: number
  subjects: number
  lectures: number
  sections: number
  blocks: number
  visuals: number
  overlappingLectures: number | null
  externalOrUnsupportedVisuals: number
}

// This inspects a versioned backup without restoring it, rendering its media,
// or returning its lecture content to the UI. Counts are structural, not
// certification of file integrity, image safety or import compatibility.
export function inspectWorkspaceBackup(text: string, current: unknown = null): BackupPreview {
  if (new TextEncoder().encode(text).byteLength > MAX_BACKUP_PREVIEW_BYTES) throw new Error('Choose a backup smaller than 24 MiB.')
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('This file is not valid JSON. A raw recovery file cannot be previewed as a workspace backup.')
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('This is not a CodnBots workspace backup.')
  const envelope = parsed as Record<string, unknown>
  if (envelope.format !== 'codnbots-workspace-backup') throw new Error('Choose a CodnBots workspace backup, not an individual lecture export.')
  if (envelope.schemaVersion !== '1.0') throw new Error('This backup version is not supported.')
  if ((envelope.source !== 'starter-sample' && envelope.source !== 'browser-local' && envelope.source !== 'server-workspace') ||
      typeof envelope.exportedAt !== 'string' || !Number.isFinite(Date.parse(envelope.exportedAt))) {
    throw new Error('The backup metadata is invalid.')
  }
  let overview
  try {
    overview = summarizeWorkspace(envelope.workspace)
  } catch {
    throw new Error('The backup has an invalid curriculum or media structure.')
  }
  const workspace = envelope.workspace as WorkspaceState
  let sections = 0
  let blocks = 0
  let externalOrUnsupportedVisuals = 0
  const checkIds = (items: { id: string }[]) => {
    const ids = new Set<string>()
    for (const item of items) {
      if (!item.id.trim() || ids.has(item.id)) throw new Error('The backup contains missing or duplicate identifiers.')
      ids.add(item.id)
    }
  }
  const checkVisual = (src: string | undefined) => {
    // Never load any image from an untrusted backup. This is a format warning,
    // not base64 decoding, image inspection or a complete media safety check.
    if (!src || !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(src)) externalOrUnsupportedVisuals++
  }
  checkIds(workspace.grades)
  checkIds(workspace.mediaAssets)
  for (const asset of workspace.mediaAssets) checkVisual(asset.src)
  for (const grade of workspace.grades) {
    checkIds(grade.subjects)
    for (const subject of grade.subjects) {
      checkIds(subject.lectures)
      for (const lecture of subject.lectures) {
        checkIds(lecture.sections)
        sections += lecture.sections.length
        for (const section of lecture.sections) {
          checkIds(section.blocks)
          blocks += section.blocks.length
          for (const block of section.blocks) {
            if (block.type === 'image' || block.type === 'snippet') checkVisual(block.src)
          }
        }
      }
    }
  }
  let overlappingLectures: number | null = null
  if (current !== null) {
    try {
      const existing = new Set(summarizeWorkspace(current).entries.map(entry => JSON.stringify([entry.gradeId, entry.subjectId, entry.lectureId])))
      overlappingLectures = overview.entries.filter(entry => existing.has(JSON.stringify([entry.gradeId, entry.subjectId, entry.lectureId]))).length
    } catch {
      // Current data is unavailable. Do not claim there are no overlaps.
    }
  }
  return {
    source: envelope.source,
    exportedAt: envelope.exportedAt,
    grades: overview.grades.length,
    subjects: overview.subjectCount,
    lectures: overview.entries.length,
    sections, blocks, visuals: overview.mediaCount, overlappingLectures, externalOrUnsupportedVisuals,
  }
}
