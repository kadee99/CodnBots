import { starterWorkspace } from './seed'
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
