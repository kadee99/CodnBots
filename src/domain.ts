export type BlockKind = 'text' | 'heading' | 'subheading' | 'image' | 'snippet' | 'divider' | 'spacer'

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

export interface DraftTarget {
  gradeId: string
  subjectId: string
  lectureId: string
  sectionId: string
  sectionTitle: string
}

export function isDraftTargetActive(
  target: DraftTarget | null,
  active: Partial<Pick<DraftTarget, 'gradeId' | 'subjectId' | 'lectureId' | 'sectionId'>>,
): boolean {
  return (
    target !== null &&
    target.gradeId === active.gradeId &&
    target.subjectId === active.subjectId &&
    target.lectureId === active.lectureId &&
    target.sectionId === active.sectionId
  )
}

export const createId = () => crypto.randomUUID()

// Keep the existing on-disk contract. The millisecond value is the lecture version.
export function lectureVersion(lecture: Lecture): number {
  return Date.parse(lecture.updatedAt) || 0
}

export function nextLectureTime(lecture: Lecture, now: string): string {
  const previous = lectureVersion(lecture)
  const proposed = Date.parse(now)
  if (previous >= 8640000000000000) return now
  return new Date(Math.max(previous + 1, proposed || Date.now())).toISOString()
}

export function updateLectureInWorkspace(
  workspace: WorkspaceState,
  gradeId: string,
  subjectId: string,
  lectureId: string,
  update: (lecture: Lecture) => Lecture,
): WorkspaceState {
  let updated = false
  const grades = workspace.grades.map((grade) => {
    if (grade.id !== gradeId) return grade
    return {
      ...grade,
      subjects: grade.subjects.map((subject) => {
        if (subject.id !== subjectId) return subject
        return {
          ...subject,
          lectures: subject.lectures.map((lecture) => {
            if (lecture.id !== lectureId) return lecture
            updated = true
            const next = update(lecture)
            return next === lecture ? lecture : { ...next, updatedAt: nextLectureTime(lecture, next.updatedAt) }
          }),
        }
      }),
    }
  })

  return updated ? { ...workspace, grades } : workspace
}

export function moveBlockBefore(blocks: ContentBlock[], blockId: string, targetId: string): ContentBlock[] {
  const from = blocks.findIndex((block) => block.id === blockId)
  const target = blocks.findIndex((block) => block.id === targetId)
  if (from < 0 || target < 0 || from === target) return blocks

  const reordered = [...blocks]
  const [block] = reordered.splice(from, 1)
  const insertionIndex = from < target ? target - 1 : target
  reordered.splice(insertionIndex, 0, block)
  return reordered
}

export function moveBlockToEnd(blocks: ContentBlock[], blockId: string): ContentBlock[] {
  const from = blocks.findIndex((block) => block.id === blockId)
  if (from < 0 || from === blocks.length - 1) return blocks

  const reordered = [...blocks]
  const [block] = reordered.splice(from, 1)
  reordered.push(block)
  return reordered
}

export function moveSectionBy(
  sections: LectureSection[],
  sectionId: string,
  direction: -1 | 1,
): LectureSection[] {
  const from = sections.findIndex((section) => section.id === sectionId)
  const to = from + direction
  if (from < 0 || to < 0 || to >= sections.length) return sections

  const reordered = [...sections]
  reordered.splice(to, 0, ...reordered.splice(from, 1))
  return reordered
}

export function insertBlockIntoSection(
  lecture: Lecture,
  sectionId: string,
  block: ContentBlock,
  updatedAt = new Date().toISOString(),
): Lecture {
  const sectionIndex = lecture.sections.findIndex((section) => section.id === sectionId)
  if (sectionIndex < 0) return lecture

  return {
    ...lecture,
    updatedAt,
    sections: lecture.sections.map((section, index) =>
      index === sectionIndex ? { ...section, blocks: [...section.blocks, block] } : section,
    ),
  }
}

export function createSkeleton(topic: string, localize: (label: string) => string = label => label): Lecture {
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
      title: localize(section.title),
      blocks: [{ id: createId(), type: 'text', content: localize(section.hint) }],
    })),
  }
}

export function getPreviousLectures(subject: Subject, activeLectureId: string): Lecture[] {
  const index = subject.lectures.findIndex(lecture => lecture.id === activeLectureId)
  return index > 0 ? subject.lectures.slice(0, index) : []
}

export function buildLectureContext(context: LectureContext): string {
  const previous = context.previousLectures.length
    ? context.previousLectures.slice(-4)
        .map((lecture) => {
          const sections = lecture.sections
            .map((section) => {
              const content = section.blocks
                .filter((block) => block.type === 'text' || block.type === 'heading' || block.type === 'subheading')
                .map((block) => block.content.slice(0, 600))
                .filter(Boolean)
                .join('\n')
              return `${section.title}: ${content}`
            })
            .join('\n')
          return `Lecture "${lecture.title}":\n${sections}`
        })
        .join('\n\n')
    : 'No earlier lectures are available in this subject.'

  const current = [context.section, ...context.lecture.sections.filter(s => s.id !== context.section.id)]
    .map((section) => {
      const content = section.blocks.filter(block => ['text', 'heading', 'subheading'].includes(block.type)).map(block => block.content.slice(0, 12000)).filter(Boolean).join('\n')
      return `${section.title}: ${content}`
    })
    .join('\n')

  return [
    `Grade: ${context.grade.name} (${context.grade.ageRange}). Learning scope: ${context.grade.learningScope.slice(0, 1200)}`,
    `Subject: ${context.subject.name}. ${context.subject.description.slice(0, 1200)}`,
    `Selected section: ${context.section.title}`,
    `Current lecture: ${context.lecture.title}\n${current.slice(0, 15000)}`,
    `Previous lectures:\n${previous.slice(-10000)}`,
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
