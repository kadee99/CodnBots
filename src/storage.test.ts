import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { starterWorkspace } from './seed'
import { loadWorkspace, saveWorkspace } from './storage'

describe('workspace storage', () => {
  let entries: Map<string, string>

  beforeEach(() => {
    entries = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => {
        entries.set(key, value)
      },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns an independent starter workspace when storage is empty', () => {
    const first = loadWorkspace()
    first.grades[0].name = 'Changed grade'

    expect(loadWorkspace().grades[0].name).toBe(starterWorkspace.grades[0].name)
  })

  it('preserves edited block and section order after saving and reloading', () => {
    const workspace = structuredClone(starterWorkspace)
    const lecture = workspace.grades[0].subjects[0].lectures[1]
    lecture.sections.reverse()
    lecture.sections[0].blocks.reverse()

    saveWorkspace(workspace)

    expect(loadWorkspace()).toEqual(workspace)
  })

  it.each([
    ['an unsupported string', 'unknown'],
    ['an array containing a supported type', ['text']],
  ])('rejects a block with %s instead of exposing an invalid workspace', (_description, blockType) => {
    localStorage.setItem(
      'codnbots-workspace-v1',
      JSON.stringify({
        grades: [
          {
            id: 'grade',
            name: 'Grade',
            ageRange: '12-13',
            learningScope: 'Learning scope',
            subjects: [
              {
                id: 'subject',
                name: 'Subject',
                description: 'Description',
                lectures: [
                  {
                    id: 'lecture',
                    title: 'Lecture',
                    updatedAt: '2026-01-01T00:00:00.000Z',
                    sections: [
                      {
                        id: 'section',
                        title: 'Section',
                        blocks: [{ id: 'block', type: blockType, content: '' }],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
        mediaAssets: [],
      }),
    )

    expect(() => loadWorkspace()).toThrow('The saved workspace has an invalid format.')
  })

  it('surfaces invalid JSON instead of replacing it with starter data', () => {
    localStorage.setItem('codnbots-workspace-v1', '{')

    expect(() => loadWorkspace()).toThrow()
    expect(localStorage.getItem('codnbots-workspace-v1')).toBe('{')
  })

  it.each([
    ['malformed JSON', '{'],
    ['an invalid workspace shape', JSON.stringify({ grades: [], mediaAssets: 'invalid' })],
  ])('requires confirmation before replacing saved data after a failed load (%s)', (_label, raw) => {
    localStorage.setItem('codnbots-workspace-v1', raw)

    expect(() => loadWorkspace()).toThrow()
    expect(() =>
      saveWorkspace(starterWorkspace, { loadFailed: true, confirmOverwrite: false }),
    ).toThrow('Confirm replacement before saving.')
    expect(localStorage.getItem('codnbots-workspace-v1')).toBe(raw)

    saveWorkspace(starterWorkspace, { loadFailed: true, confirmOverwrite: true })
    expect(loadWorkspace()).toEqual(starterWorkspace)
  })

  it('surfaces local storage write failures to the caller', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('Storage quota exceeded')
      },
    })

    expect(() => saveWorkspace(starterWorkspace)).toThrow('Storage quota exceeded')
  })
})
