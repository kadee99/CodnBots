import { describe, expect, it } from 'vitest'
import { starterWorkspace } from './seed'
import { exactLectureDestination, filterLectures, lectureDestinationHref, lectureHref, resolveStudioSelection, summarizeWorkspace } from './workspace-overview'

describe('read-only local workspace overview', () => {
  it('derives counts and orders lectures by timestamp without mutating workspace', () => {
    const state = structuredClone(starterWorkspace)
    const before = JSON.stringify(state)
    const overview = summarizeWorkspace(state)
    expect(overview.grades).toHaveLength(2)
    expect(overview.subjectCount).toBe(2)
    expect(overview.entries).toHaveLength(2)
    expect(overview.entries[0].lectureId).toBe('lecture-active')
    expect(overview.mediaCount).toBe(0)
    expect(JSON.stringify(state)).toBe(before)
  })
  it('filters by search terms and grade and handles no matches', () => {
    const { entries } = summarizeWorkspace(starterWorkspace)
    expect(filterLectures(entries, '  MOTOR Robotics ', 'grade-7').map(item => item.lectureId)).toEqual(['lecture-motors'])
    expect(filterLectures(entries, 'motor', 'grade-8')).toEqual([])
    expect(filterLectures(entries, '', '')).toHaveLength(2)
  })
  it('handles an empty workspace and rejects malformed nested data', () => {
    expect(summarizeWorkspace({ grades: [], mediaAssets: [] })).toEqual({ grades: [], entries: [], subjectCount: 0, mediaCount: 0 })
    expect(() => summarizeWorkspace({ grades: [null], mediaAssets: [] })).toThrow()
    const malformed = structuredClone(starterWorkspace)
    const block = malformed.grades[0].subjects[0].lectures[0].sections[0].blocks[0]
    Object.assign(block, { type: ['text'] })
    expect(() => summarizeWorkspace(malformed)).toThrow()
  })
  it('opens the exact lecture with a complete hierarchy and otherwise falls back visibly', () => {
    const entry = summarizeWorkspace(starterWorkspace).entries.find(item => item.lectureId === 'lecture-motors')!
    expect(resolveStudioSelection(starterWorkspace, new URL(lectureHref(entry), 'https://example.test').search)).toEqual({ gradeId: 'grade-7', subjectId: 'robotics', lectureId: 'lecture-motors', sectionId: 'motor-core', unavailable: false })
    expect(resolveStudioSelection(starterWorkspace, '?grade=grade-8&subject=robotics&lecture=lecture-motors').unavailable).toBe(true)
    expect(resolveStudioSelection(starterWorkspace, '?lecture=missing').lectureId).toBe('lecture-active')
    expect(resolveStudioSelection(starterWorkspace, '').unavailable).toBe(false)
  })
  it('encodes nontrivial identifiers instead of treating them as URL syntax', () => {
    expect(new URL(lectureHref({ gradeId: 'a & b', subjectId: 'q?', lectureId: 'a#b' }), 'https://example.test').searchParams.get('lecture')).toBe('a#b')
  })
})

describe('section-aware Studio and Block Lab navigation', () => {
  it('round trips the exact nondefault section without accepting arbitrary destinations', () => {
    const lecture = starterWorkspace.grades[0].subjects[0].lectures[1]
    const target = { gradeId: 'grade-7', subjectId: 'robotics', lectureId: lecture.id, sectionId: lecture.sections[1].id }
    const href = lectureDestinationHref('/block-lab', target)
    const search = new URL(href, 'https://example.test').search
    expect(exactLectureDestination(starterWorkspace, search)).toMatchObject(target)
    expect(resolveStudioSelection(starterWorkspace, search)).toMatchObject({...target, unavailable:false})
    const capture = new URL(lectureDestinationHref('/studio', target, true), 'https://example.test')
    expect(capture.pathname).toBe('/studio')
    expect(capture.searchParams.get('capture')).toBe('program')
    expect(capture.searchParams.get('section')).toBe(target.sectionId)
  })
  it('rejects a stale section as an exact return destination, with a visible fallback for Studio', () => {
    const search = '?grade=grade-7&subject=robotics&lecture=lecture-active&section=missing'
    expect(exactLectureDestination(starterWorkspace, search)).toBeNull()
    expect(resolveStudioSelection(starterWorkspace, search)).toMatchObject({ lectureId:'lecture-active', sectionId:'section-idea', unavailable:true })
    expect(exactLectureDestination(starterWorkspace, '?return=https://example.test')).toBeNull()
  })
})
