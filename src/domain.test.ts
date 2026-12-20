import { describe, expect, it } from 'vitest'
import {
  buildLectureContext,
  createLectureExport,
  createSkeleton,
  getPreviousLectures, lectureVersion, nextLectureTime,
  isDraftTargetActive,
  insertBlockIntoSection,
  moveBlockBefore,
  moveBlockToEnd,
  moveSectionBy,
  updateLectureInWorkspace,
} from './domain'
import { starterWorkspace } from './seed'

describe('lecture authoring domain', () => {
  it('creates an empty, structured skeleton for a topic', () => {
    const lecture = createSkeleton('Build a better sensor')
    expect(lecture.title).toBe('Build a better sensor')
    expect(lecture.sections.length).toBeGreaterThan(1)
    expect(lecture.sections.every((section) => section.blocks.length > 0)).toBe(true)
    expect(
      lecture.sections.every((section) =>
        section.blocks.every((block) => !block.content.includes('Build a better sensor')),
      ),
    ).toBe(true)
  })

  it('moves a block before its target in either direction without mutating the original list', () => {
    const blocks = ['a', 'b', 'c'].map((id) => ({ id, type: 'text' as const, content: id }))

    expect(moveBlockBefore(blocks, 'a', 'c').map((block) => block.id)).toEqual(['b', 'a', 'c'])
    expect(moveBlockBefore(blocks, 'c', 'a').map((block) => block.id)).toEqual(['c', 'a', 'b'])
    expect(blocks.map((block) => block.id)).toEqual(['a', 'b', 'c'])
    expect(moveBlockBefore(blocks, 'missing', 'a')).toBe(blocks)
    expect(moveBlockBefore(blocks, 'a', 'a')).toBe(blocks)
  })

  it('moves a block to the final position without mutating the original list', () => {
    const blocks = ['a', 'b', 'c'].map((id) => ({ id, type: 'text' as const, content: id }))

    expect(moveBlockToEnd(blocks, 'a').map((block) => block.id)).toEqual(['b', 'c', 'a'])
    expect(moveBlockToEnd(blocks, 'b').map((block) => block.id)).toEqual(['a', 'c', 'b'])
    expect(moveBlockToEnd(blocks, 'c')).toBe(blocks)
    expect(moveBlockToEnd(blocks, 'missing')).toBe(blocks)
    expect(blocks.map((block) => block.id)).toEqual(['a', 'b', 'c'])
  })

  it('keeps a draft active only for its original grade, subject, lecture, and section', () => {
    const target = {
      gradeId: 'grade-1',
      subjectId: 'subject-1',
      lectureId: 'lecture-1',
      sectionId: 'section-1',
      sectionTitle: 'Original section',
    }

    expect(isDraftTargetActive(target, target)).toBe(true)
    expect(isDraftTargetActive(null, target)).toBe(false)
    expect(isDraftTargetActive(target, { ...target, gradeId: 'grade-2' })).toBe(false)
    expect(isDraftTargetActive(target, { ...target, subjectId: 'subject-2' })).toBe(false)
    expect(isDraftTargetActive(target, { ...target, lectureId: 'lecture-2' })).toBe(false)
    expect(isDraftTargetActive(target, { ...target, sectionId: 'section-2' })).toBe(false)
  })

  it('moves sections one place and leaves invalid or boundary moves unchanged', () => {
    const sections = starterWorkspace.grades[0].subjects[0].lectures[1].sections

    expect(moveSectionBy(sections, sections[1].id, -1).map((section) => section.id)).toEqual([
      sections[1].id,
      sections[0].id,
      ...sections.slice(2).map((section) => section.id),
    ])
    expect(moveSectionBy(sections, sections[0].id, -1)).toBe(sections)
    expect(moveSectionBy(sections, 'missing', 1)).toBe(sections)
  })

  it('updates only the lecture within its grade and subject', () => {
    const workspace = structuredClone(starterWorkspace)
    const grade = workspace.grades[0]
    const subject = grade.subjects[0]
    const lecture = subject.lectures[1]
    const originalTitle = lecture.title

    const updated = updateLectureInWorkspace(
      workspace,
      grade.id,
      subject.id,
      lecture.id,
      (item) => ({ ...item, title: 'Updated lesson' }),
    )

    expect(updated).not.toBe(workspace)
    expect(updated.grades[0].subjects[0].lectures[0].title).toBe(subject.lectures[0].title)
    expect(updated.grades[0].subjects[0].lectures[1].title).toBe('Updated lesson')
    expect(workspace.grades[0].subjects[0].lectures[1].title).toBe(originalTitle)
    expect(updateLectureInWorkspace(workspace, 'wrong', subject.id, lecture.id, (item) => item)).toBe(
      workspace,
    )
  })

  it('inserts a reviewed draft only into its original section', () => {
    const lecture = structuredClone(starterWorkspace.grades[0].subjects[0].lectures[1])
    const targetSection = lecture.sections[0]
    const otherSection = lecture.sections[1]
    const block = { id: 'draft', type: 'text' as const, content: 'Reviewed draft' }

    const updated = insertBlockIntoSection(lecture, targetSection.id, block, '2026-01-02T00:00:00.000Z')

    expect(updated.sections[0].blocks.at(-1)).toEqual(block)
    expect(updated.sections[1]).toEqual(otherSection)
    expect(updated.updatedAt).toBe('2026-01-02T00:00:00.000Z')
    expect(lecture.sections[0].blocks).not.toContain(block)
    expect(insertBlockIntoSection(lecture, 'missing-section', block)).toBe(lecture)
  })

  it('excludes later lectures and advances versions across simultaneous edits', () => {
    const subject = starterWorkspace.grades[0].subjects[0]
    const first = subject.lectures[0]
    expect(getPreviousLectures(subject, first.id)).toEqual([])
    expect(getPreviousLectures(subject, 'missing')).toEqual([])
    expect(getPreviousLectures(subject, subject.lectures[1].id)).toEqual([first])
    expect(Date.parse(nextLectureTime(first, first.updatedAt))).toBe(lectureVersion(first) + 1)
  })

  it('includes curriculum, prior lecture, and active-section context', () => {
    const grade = starterWorkspace.grades[0]
    const subject = grade.subjects[0]
    const lecture = subject.lectures[1]
    const section = lecture.sections[0]
    const previousLectures = getPreviousLectures(subject, lecture.id)
    const context = buildLectureContext({ grade, subject, lecture, section, previousLectures })

    expect(context).toContain(grade.name)
    expect(context).toContain(subject.name)
    expect(context).toContain(subject.lectures[0].title)
    expect(context).toContain(section.title)
  })

  it('exports the fixed CodnBots format without allowing custom appearance', () => {
    const grade = starterWorkspace.grades[0]
    const subject = grade.subjects[0]
    const lecture = subject.lectures[1]
    const exported = createLectureExport({ grade, subject, lecture }, '2026-01-01T00:00:00.000Z')

    expect(exported.format).toBe('codnbots-lecture')
    expect(exported.appearance).toEqual({ theme: 'codnbots-standard', customizable: false })
    expect(exported.lecture.sections).toHaveLength(lecture.sections.length)
  })

  it('preserves embedded image and snapshot data in exported section blocks', () => {
    const grade = starterWorkspace.grades[0]
    const subject = grade.subjects[0]
    const sourceLecture = subject.lectures[1]
    const lecture = {
      ...sourceLecture,
      sections: sourceLecture.sections.map((section, index) =>
        index === 0
          ? {
              ...section,
              blocks: [
                ...section.blocks,
                {
                  id: 'media-block',
                  type: 'snippet' as const,
                  content: '',
                  caption: 'Workspace snapshot',
                  src: 'data:image/jpeg;base64,c25hcHNob3Q=',
                },
              ],
            }
          : section,
      ),
    }

    const exported = createLectureExport({ grade, subject, lecture }, '2026-01-01T00:00:00.000Z')

    expect(exported.lecture.sections[0].blocks.at(-1)).toEqual({
      id: 'media-block',
      type: 'snippet',
      content: '',
      caption: 'Workspace snapshot',
      src: 'data:image/jpeg;base64,c25hcHNob3Q=',
    })
  })
})
