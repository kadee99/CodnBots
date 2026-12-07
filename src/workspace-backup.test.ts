import { describe, expect, it, vi } from 'vitest'
import { starterWorkspace } from './seed'
import { STORAGE_KEY } from './storage'
import { createWorkspaceBackup, inspectWorkspaceBackup, MAX_BACKUP_PREVIEW_BYTES } from './workspace-backup'

const date = '2026-12-07T00:00:00.000Z'
const reader = (raw: string | null) => ({ getItem: vi.fn(() => raw), setItem: vi.fn(), removeItem: vi.fn() })

describe('explicit local workspace backup', () => {
  it('preserves hierarchy, ids, order and embedded visuals in a versioned envelope', () => {
    const workspace = structuredClone(starterWorkspace)
    const src = 'data:image/jpeg;base64,example'
    workspace.mediaAssets.push({ id: 'asset-1', name: 'example.jpg', kind: 'image', src })
    workspace.grades[0].subjects[0].lectures[0].sections[0].blocks.push({ id: 'visual-1', type: 'image', content: '', caption: 'Sample', src })
    const storage = reader(JSON.stringify(workspace))
    const backup = createWorkspaceBackup(storage, date)
    expect(backup.raw).toBe(false)
    expect(backup.filename).toBe('codnbots-workspace-backup.json')
    expect(JSON.parse(backup.content)).toEqual({ format: 'codnbots-workspace-backup', schemaVersion: '1.0', exportedAt: date, source: 'browser-local', workspace })
    expect(storage.getItem).toHaveBeenCalledWith(STORAGE_KEY)
    expect(storage.getItem).toHaveBeenCalledTimes(1)
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(storage.removeItem).not.toHaveBeenCalled()
  })
  it.each(['not valid JSON\n', '{"grades":[null],"mediaAssets":[]}', ''])('preserves unreadable text: %s', raw => {
    const storage = reader(raw)
    expect(createWorkspaceBackup(storage, date)).toEqual({ filename: 'codnbots-workspace-unreadable.txt', mimeType: 'text/plain;charset=utf-8', content: raw, raw: true })
    expect(storage.setItem).not.toHaveBeenCalled()
  })
  it('distinguishes new sample data from an empty saved workspace', () => {
    const fresh = JSON.parse(createWorkspaceBackup(reader(null), date).content)
    expect(fresh.source).toBe('starter-sample')
    expect(fresh.workspace).toEqual(starterWorkspace)
    const empty = JSON.parse(createWorkspaceBackup(reader('{"grades":[],"mediaAssets":[]}'), date).content)
    expect(empty.source).toBe('browser-local')
    expect(empty.workspace).toEqual({ grades: [], mediaAssets: [] })
  })
  it('surfaces storage access failure', () => {
    expect(() => createWorkspaceBackup({ getItem: () => { throw new Error('unavailable') } }, date)).toThrow('unavailable')
  })
})


describe('read-only backup inspection', () => {
  const file = () => JSON.parse(createWorkspaceBackup(reader(JSON.stringify(starterWorkspace)), date).content)
  it('round trips the actual backup, counts sections and blocks, and reports exact hierarchy overlap', () => {
    const state = structuredClone(starterWorkspace)
    const before = JSON.stringify(state)
    const result = inspectWorkspaceBackup(JSON.stringify(file()), state)
    expect(result).toEqual({ source: 'browser-local', exportedAt: date, grades: 2, subjects: 2, lectures: 2, sections: 5, blocks: 9, visuals: 0, overlappingLectures: 2, externalOrUnsupportedVisuals: 0 })
    expect(JSON.stringify(state)).toBe(before)
    expect(inspectWorkspaceBackup(JSON.stringify(file()), { grades: [], mediaAssets: [] }).overlappingLectures).toBe(0)
    expect(inspectWorkspaceBackup(JSON.stringify(file()), { grades: [null], mediaAssets: [] }).overlappingLectures).toBeNull()
  })
  it.each(['not JSON', 'null', '[]', '{"format":"codnbots-lecture"}'])('rejects non-workspace files: %s', text => {
    expect(() => inspectWorkspaceBackup(text)).toThrow()
  })
  it('rejects unsupported versions, bad metadata and corrupt nested content', () => {
    const backup = file()
    expect(() => inspectWorkspaceBackup(JSON.stringify({ ...backup, schemaVersion: '2.0' }))).toThrow('version')
    expect(() => inspectWorkspaceBackup(JSON.stringify({ ...backup, exportedAt: 'invalid' }))).toThrow('metadata')
    backup.workspace.grades[0].subjects[0].lectures[0].sections[0].blocks[0].type = ['text']
    expect(() => inspectWorkspaceBackup(JSON.stringify(backup))).toThrow('structure')
  })
  it('rejects duplicate section IDs and blank block IDs', () => {
    const backup = file()
    const lecture = backup.workspace.grades[0].subjects[0].lectures[0]
    lecture.sections.push(structuredClone(lecture.sections[0]))
    expect(() => inspectWorkspaceBackup(JSON.stringify(backup))).toThrow('identifiers')
    lecture.sections.pop()
    lecture.sections[0].blocks[0].id = ' '
    expect(() => inspectWorkspaceBackup(JSON.stringify(backup))).toThrow('identifiers')
  })
  it('flags external visual sources and never returns the media or content', () => {
    const backup = file()
    backup.workspace.mediaAssets.push({ id: 'asset', name: 'external', kind: 'image', src: 'https://example.test/image.png' })
    backup.workspace.grades[0].subjects[0].lectures[0].sections[0].blocks.push({ id: 'visual', type: 'image', content: '', src: 'data:image/jpeg;base64,YWJj' })
    const result = inspectWorkspaceBackup(JSON.stringify(backup))
    expect(result.visuals).toBe(1)
    expect(result.externalOrUnsupportedVisuals).toBe(1)
    expect(JSON.stringify(result)).not.toContain('https://')
    expect(JSON.stringify(result)).not.toContain('base64')
    expect(result.overlappingLectures).toBeNull()
  })
  it('rejects oversized input before parsing', () => {
    expect(() => inspectWorkspaceBackup(' '.repeat(MAX_BACKUP_PREVIEW_BYTES + 1))).toThrow('24 MiB')
  })
})
