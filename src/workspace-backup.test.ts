import { describe, expect, it, vi } from 'vitest'
import { starterWorkspace } from './seed'
import { STORAGE_KEY } from './storage'
import { createWorkspaceBackup } from './workspace-backup'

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
