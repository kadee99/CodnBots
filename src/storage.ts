import type { WorkspaceState } from './domain'
import { starterWorkspace } from './seed'

export const STORAGE_KEY = 'codnbots-workspace-v1'

export function loadWorkspace(): WorkspaceState {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return structuredClone(starterWorkspace)

  const state: unknown = JSON.parse(raw)
  if (
    typeof state !== 'object' ||
    state === null ||
    !('grades' in state) ||
    !Array.isArray(state.grades) ||
    !('mediaAssets' in state) ||
    !Array.isArray(state.mediaAssets)
  ) {
    throw new Error('The saved workspace has an invalid format.')
  }
  return state as WorkspaceState
}

export function saveWorkspace(state: WorkspaceState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
