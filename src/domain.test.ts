import { describe, expect, it } from 'vitest'
import { buildLectureContext, createLectureExport, createSkeleton, getPreviousLectures } from './domain'
import { starterWorkspace } from './seed'

describe('lecture authoring domain', () => {
  it('creates an empty, structured skeleton for a topic', () => {
    const lecture = createSkeleton('Build a better sensor')
    expect(lecture.title).toBe('Build a better sensor')
    expect(lecture.sections.length).toBeGreaterThan(1)
    expect(lecture.sections.every((section) => section.blocks.length > 0)).toBe(true)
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
