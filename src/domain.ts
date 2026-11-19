export type BlockKind = 'text' | 'heading' | 'image' | 'snippet' | 'divider' | 'spacer'

export interface ContentBlock {
  id: string
  type: BlockKind
  content: string
  caption?: string
  src?: string
}

export interface LectureSection {
  id: string
  title: string
  blocks: ContentBlock[]
}

export interface Lecture {
  id: string
  title: string
  updatedAt: string
  sections: LectureSection[]
}

export interface Subject {
  id: string
  name: string
  description: string
  lectures: Lecture[]
}

export interface Grade {
  id: string
  name: string
  ageRange: string
  learningScope: string
  subjects: Subject[]
}

export interface MediaAsset {
  id: string
  name: string
  src: string
  kind: 'image' | 'snippet'
}

export interface WorkspaceState {
  grades: Grade[]
  mediaAssets: MediaAsset[]
}

export interface LectureContext {
  grade: Grade
  subject: Subject
  lecture: Lecture
  section: LectureSection
  previousLectures: Lecture[]
}

export const createId = () => crypto.randomUUID()

export function createSkeleton(topic: string): Lecture {
  const title = topic.trim()
  const sections = [
    { title: 'The big idea', hint: 'Start with the central concept and why it matters.' },
    { title: 'Let’s explore', hint: 'Break the topic into a clear, hands-on explanation.' },
    { title: 'Build it together', hint: 'Connect the idea to a practical example or project.' },
    { title: 'Check your thinking', hint: 'Add a short recap, question, or next step.' },
  ]

  return {
    id: createId(),
    title,
    updatedAt: new Date().toISOString(),
    sections: sections.map((section) => ({
      id: createId(),
      title: section.title,
      blocks: [{ id: createId(), type: 'text', content: section.hint }],
    })),
  }
}

export function getPreviousLectures(subject: Subject, activeLectureId: string): Lecture[] {
  return subject.lectures.filter((lecture) => lecture.id !== activeLectureId)
}

export function buildLectureContext(context: LectureContext): string {
  const previous = context.previousLectures.length
    ? context.previousLectures
        .map((lecture) => {
          const sections = lecture.sections
            .map((section) => {
              const content = section.blocks
                .filter((block) => block.type === 'text' || block.type === 'heading')
                .map((block) => block.content)
                .filter(Boolean)
                .join('\n')
              return `${section.title}: ${content}`
            })
            .join('\n')
          return `Lecture "${lecture.title}":\n${sections}`
        })
        .join('\n\n')
    : 'No earlier lectures are available in this subject.'

  const current = context.lecture.sections
    .map((section) => {
      const content = section.blocks.map((block) => block.content).filter(Boolean).join('\n')
      return `${section.title}: ${content}`
    })
    .join('\n')

  return [
    `Grade: ${context.grade.name} (${context.grade.ageRange}). Learning scope: ${context.grade.learningScope}`,
    `Subject: ${context.subject.name}. ${context.subject.description}`,
    `Previous lectures:\n${previous}`,
    `Current lecture: ${context.lecture.title}\n${current}`,
    `Selected section: ${context.section.title}`,
  ].join('\n\n')
}

export function createLectureExport(
  context: Omit<LectureContext, 'previousLectures' | 'section'>,
  exportedAt = new Date().toISOString(),
) {
  return {
    format: 'codnbots-lecture',
    schemaVersion: '1.0',
    exportedAt,
    curriculum: {
      grade: {
        name: context.grade.name,
        ageRange: context.grade.ageRange,
        learningScope: context.grade.learningScope,
      },
      subject: { name: context.subject.name, description: context.subject.description },
    },
    lecture: {
      title: context.lecture.title,
      updatedAt: context.lecture.updatedAt,
      sections: context.lecture.sections,
    },
    appearance: {
      theme: 'codnbots-standard',
      customizable: false,
    },
  }
}
