import type { WorkspaceState } from './domain'

export interface LectureEntry {
  gradeId: string
  gradeName: string
  subjectId: string
  subjectName: string
  lectureId: string
  title: string
  updatedAt: string
  sectionCount: number
}

export interface WorkspaceOverview {
  grades: { id: string; name: string }[]
  subjectCount: number
  entries: LectureEntry[]
  mediaCount: number
}

const invalid = () => new Error('The saved workspace could not be read safely.')
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const strings = (value: Record<string, unknown>, fields: string[]) =>
  fields.every(field => typeof value[field] === 'string')
const timestamp = (value: string) => Number.isFinite(Date.parse(value)) ? Date.parse(value) : 0

// This is a read-only projection, not a storage migration or a replacement for core-editor validation.
export function summarizeWorkspace(value: unknown): WorkspaceOverview {
  if (!isRecord(value) || !Array.isArray(value.grades) || !Array.isArray(value.mediaAssets)) throw invalid()
  const grades: WorkspaceOverview['grades'] = []
  const entries: LectureEntry[] = []
  let subjectCount = 0
  const validKinds = ['text', 'heading', 'subheading', 'image', 'snippet', 'divider', 'spacer']
  const gradeIds = new Set<string>()
  for (const grade of value.grades) {
    if (!isRecord(grade) || !strings(grade, ['id', 'name', 'ageRange', 'learningScope']) || !Array.isArray(grade.subjects)) throw invalid()
    const g = grade as unknown as WorkspaceState['grades'][number]
    if (gradeIds.has(g.id)) throw invalid()
    gradeIds.add(g.id)
    grades.push({ id: g.id, name: g.name })
    const subjectIds = new Set<string>()
    for (const subject of g.subjects) {
      if (!isRecord(subject) || !strings(subject, ['id', 'name', 'description']) || !Array.isArray(subject.lectures) || subjectIds.has(subject.id)) throw invalid()
      subjectIds.add(subject.id)
      subjectCount++
      const lectureIds = new Set<string>()
      for (const lecture of subject.lectures) {
        if (!isRecord(lecture) || !strings(lecture, ['id', 'title', 'updatedAt']) || !Array.isArray(lecture.sections) || lectureIds.has(lecture.id)) throw invalid()
        lectureIds.add(lecture.id)
        for (const section of lecture.sections) {
          if (!isRecord(section) || !strings(section, ['id', 'title']) || !Array.isArray(section.blocks)) throw invalid()
          for (const block of section.blocks) {
            if (!isRecord(block) || !strings(block, ['id', 'type', 'content']) || !validKinds.includes(block.type) ||
              (block.caption !== undefined && typeof block.caption !== 'string') ||
              (block.src !== undefined && typeof block.src !== 'string')) throw invalid()
          }
        }
        entries.push({ gradeId: g.id, gradeName: g.name, subjectId: subject.id, subjectName: subject.name, lectureId: lecture.id, title: lecture.title, updatedAt: lecture.updatedAt, sectionCount: lecture.sections.length })
      }
    }
  }
  for (const asset of value.mediaAssets) {
    if (!isRecord(asset) || !strings(asset, ['id', 'name', 'src', 'kind']) || (asset.kind !== 'image' && asset.kind !== 'snippet')) throw invalid()
  }
  entries.sort((a, b) => timestamp(b.updatedAt) - timestamp(a.updatedAt) || a.title.localeCompare(b.title))
  return { grades, subjectCount, entries, mediaCount: value.mediaAssets.length }
}

export function filterLectures(entries: LectureEntry[], query: string, gradeId: string): LectureEntry[] {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  return entries.filter(entry => (gradeId === '' || entry.gradeId === gradeId) &&
    words.every(word => [entry.title, entry.gradeName, entry.subjectName].join(' ').toLowerCase().includes(word)))
}

export type LectureDestination = Pick<LectureEntry, 'gradeId' | 'subjectId' | 'lectureId'> & { sectionId?: string }

export function lectureDestinationHref(path: '/studio' | '/block-lab', entry: LectureDestination, capture = false): string {
  const params = new URLSearchParams({ grade: entry.gradeId, subject: entry.subjectId, lecture: entry.lectureId })
  if (entry.sectionId) params.set('section', entry.sectionId)
  if (path === '/studio' && capture && entry.sectionId) params.set('capture', 'program')
  return path + '?' + params.toString()
}

export function lectureHref(entry: LectureDestination): string {
  return lectureDestinationHref('/studio', entry)
}

export function exactLectureDestination(workspace: WorkspaceState, search: string) {
  const params = new URLSearchParams(search)
  const grade = workspace.grades.find(item => item.id === params.get('grade'))
  const subject = grade?.subjects.find(item => item.id === params.get('subject'))
  const lecture = subject?.lectures.find(item => item.id === params.get('lecture'))
  const section = lecture?.sections.find(item => item.id === params.get('section'))
  return grade && subject && lecture && section ? {
    gradeId: grade.id, subjectId: subject.id, lectureId: lecture.id, sectionId: section.id,
    lectureTitle: lecture.title, sectionTitle: section.title,
  } : null
}

export function resolveStudioSelection(workspace: WorkspaceState, search: string) {
  const params = new URLSearchParams(search)
  const requested = ['grade', 'subject', 'lecture', 'section'].some(key => params.has(key))
  const grade = workspace.grades.find(item => item.id === params.get('grade'))
  const subject = grade?.subjects.find(item => item.id === params.get('subject'))
  const lecture = subject?.lectures.find(item => item.id === params.get('lecture'))
  const requestedSection = params.has('section')
  const section = lecture?.sections.find(item => item.id === params.get('section'))
  const valid = !!grade && !!subject && !!lecture
  const selectedGrade = valid ? grade : workspace.grades[0]
  const selectedSubject = valid ? subject : selectedGrade?.subjects[0]
  const selectedLecture = valid ? lecture : selectedSubject?.lectures.at(-1)
  return { gradeId: selectedGrade?.id ?? '', subjectId: selectedSubject?.id ?? '', lectureId: selectedLecture?.id ?? '', sectionId: (valid && section ? section.id : selectedLecture?.sections[0]?.id) ?? '', unavailable: requested && (!valid || (requestedSection && !section)) }
}
