import type { WorkspaceState } from './domain'
import { starterWorkspace } from './seed'

export const STORAGE_KEY = 'codnbots-workspace-v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isContentBlock(value: unknown): boolean {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.type === 'string' &&
    ['text', 'heading', 'subheading', 'image', 'snippet', 'divider', 'spacer'].includes(value.type) &&
    typeof value.content === 'string' &&
    (value.caption === undefined || typeof value.caption === 'string') &&
    (value.src === undefined || typeof value.src === 'string')
  )
}

function isWorkspaceState(value: unknown): value is WorkspaceState {
  if (!isRecord(value) || !Array.isArray(value.grades) || !Array.isArray(value.mediaAssets)) {
    return false
  }

  const validAssets = value.mediaAssets.every(
    (asset) =>
      isRecord(asset) &&
      typeof asset.id === 'string' &&
      typeof asset.name === 'string' &&
      typeof asset.src === 'string' &&
      (asset.kind === 'image' || asset.kind === 'snippet'),
  )
  if (!validAssets) return false

  return value.grades.every(
    (grade) =>
      isRecord(grade) &&
      typeof grade.id === 'string' &&
      typeof grade.name === 'string' &&
      typeof grade.ageRange === 'string' &&
      typeof grade.learningScope === 'string' &&
      Array.isArray(grade.subjects) &&
      grade.subjects.every(
        (subject) =>
          isRecord(subject) &&
          typeof subject.id === 'string' &&
          typeof subject.name === 'string' &&
          typeof subject.description === 'string' &&
          Array.isArray(subject.lectures) &&
          subject.lectures.every(
            (lecture) =>
              isRecord(lecture) &&
              typeof lecture.id === 'string' &&
              typeof lecture.title === 'string' &&
              typeof lecture.updatedAt === 'string' &&
              Array.isArray(lecture.sections) &&
              lecture.sections.every(
                (section) =>
                  isRecord(section) &&
                  typeof section.id === 'string' &&
                  typeof section.title === 'string' &&
                  Array.isArray(section.blocks) &&
                  section.blocks.every(isContentBlock),
              ),
          ),
      ),
  )
}

export function loadWorkspace(raw = localStorage.getItem(STORAGE_KEY)): WorkspaceState {
  if (raw === null) return structuredClone(starterWorkspace)

  const state: unknown = JSON.parse(raw)
  if (!isWorkspaceState(state)) {
    throw new Error('The saved workspace has an invalid format.')
  }
  return state
}

export function saveWorkspace(
  state: WorkspaceState,
  options: { loadFailed?: boolean; confirmOverwrite?: boolean } = {},
): string {
  if (options.loadFailed && !options.confirmOverwrite) {
    throw new Error('The saved workspace could not be loaded. Confirm replacement before saving.')
  }
  const serialized = JSON.stringify(state)
  localStorage.setItem(STORAGE_KEY, serialized)
  return serialized
}
