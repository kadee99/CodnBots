import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Code2,
  Download,
  FileImage,
  FilePlus2,
  GripVertical,
  ImagePlus,
  Layers3,
  Lightbulb,
  LoaderCircle,
  MoreHorizontal,
  PanelRightClose,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  WandSparkles,
  X,
} from 'lucide-react'
import {
  buildLectureContext,
  createId,
  createLectureExport,
  createSkeleton,
  getPreviousLectures,
  insertBlockIntoSection,
  moveBlockBefore,
  moveBlockToEnd,
  moveSectionBy,
  updateLectureInWorkspace,
  type BlockKind,
  type ContentBlock,
  type Grade,
  type Lecture,
  type LectureSection,
  type MediaAsset,
  type Subject,
} from './domain'
import { starterWorkspace } from './seed'
import { loadWorkspace, saveWorkspace } from './storage'
import './App.css'

type SaveState = 'saved' | 'saving' | 'error'
type DialogKind = 'grade' | 'subject' | 'lecture' | null
type ChatMessage = { id: string; role: 'user' | 'assistant'; content: string; isDemo?: boolean }
type DraftTarget = {
  gradeId: string
  subjectId: string
  lectureId: string
  sectionId: string
  sectionTitle: string
}

const blockKinds: { type: BlockKind; label: string; icon: typeof FilePlus2 }[] = [
  { type: 'text', label: 'Text', icon: FilePlus2 },
  { type: 'heading', label: 'Heading', icon: BookOpen },
  { type: 'divider', label: 'Divider', icon: MoreHorizontal },
  { type: 'spacer', label: 'Spacer', icon: ArrowDown },
]

function initializeWorkspace() {
  try {
    return { workspace: loadWorkspace(), error: '' }
  } catch (error) {
    return {
      workspace: structuredClone(starterWorkspace),
      error: error instanceof Error ? error.message : 'The saved workspace could not be loaded.',
    }
  }
}

function resizeImage(file: File): Promise<string> {
  return new Promise((resolveImage, rejectImage) => {
    if (!file.type.startsWith('image/')) {
      rejectImage(new Error('Choose an image file to add it to the lecture.'))
      return
    }
    if (file.size > 12_000_000) {
      rejectImage(new Error('Choose an image smaller than 12 MB.'))
      return
    }
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      const ratio = Math.min(1, 1500 / image.width, 1100 / image.height)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.width * ratio)
      canvas.height = Math.round(image.height * ratio)
      const context = canvas.getContext('2d')
      if (!context) {
        URL.revokeObjectURL(objectUrl)
        rejectImage(new Error('This browser could not process the selected image.'))
        return
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(objectUrl)
      resolveImage(canvas.toDataURL('image/jpeg', 0.78))
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      rejectImage(new Error('The selected image could not be opened.'))
    }
    image.src = objectUrl
  })
}

function App() {
  const [initial] = useState(initializeWorkspace)
  const [workspace, setWorkspace] = useState(initial.workspace)
  const [recoveryConfirmed, setRecoveryConfirmed] = useState(!initial.error)
  const [activeGradeId, setActiveGradeId] = useState(initial.workspace.grades[0]?.id ?? '')
  const [activeSubjectId, setActiveSubjectId] = useState(
    initial.workspace.grades[0]?.subjects[0]?.id ?? '',
  )
  const [activeLectureId, setActiveLectureId] = useState(
    initial.workspace.grades[0]?.subjects[0]?.lectures.at(-1)?.id ?? '',
  )
  const [activeSectionId, setActiveSectionId] = useState(
    initial.workspace.grades[0]?.subjects[0]?.lectures.at(-1)?.sections[0]?.id ?? '',
  )
  const [saveState, setSaveState] = useState<SaveState>(initial.error ? 'error' : 'saved')
  const [notice, setNotice] = useState('')
  const [apiMode, setApiMode] = useState<'ai' | 'demo' | 'offline'>('demo')
  const [assistantOpen, setAssistantOpen] = useState(true)
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [dialog, setDialog] = useState<DialogKind>(null)
  const [formName, setFormName] = useState('')
  const [formDetail, setFormDetail] = useState('')
  const [assetPickerOpen, setAssetPickerOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: createId(),
      role: 'assistant',
      content:
        'I’m ready when you are. Pick a section, tell me what learners should understand, and I’ll draft just that part.',
    },
  ])
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [draft, setDraft] = useState('')
  const [draftTarget, setDraftTarget] = useState<DraftTarget | null>(null)
  const [draggedBlockId, setDraggedBlockId] = useState('')
  const [dragOverBlockId, setDragOverBlockId] = useState('')
  const imageInputRef = useRef<HTMLInputElement>(null)
  const snippetInputRef = useRef<HTMLInputElement>(null)

  const activeGrade = workspace.grades.find((grade) => grade.id === activeGradeId) ?? workspace.grades[0]
  const activeSubject =
    activeGrade?.subjects.find((subject) => subject.id === activeSubjectId) ??
    activeGrade?.subjects[0]
  const activeLecture =
    activeSubject?.lectures.find((lecture) => lecture.id === activeLectureId) ??
    activeSubject?.lectures.at(-1)
  const activeSection =
    activeLecture?.sections.find((section) => section.id === activeSectionId) ??
    activeLecture?.sections[0]
  const draftTargetIsActive =
    !!draftTarget &&
    activeGrade?.id === draftTarget.gradeId &&
    activeSubject?.id === draftTarget.subjectId &&
    activeLecture?.id === draftTarget.lectureId &&
    activeSection?.id === draftTarget.sectionId

  const lectureContext = useMemo(() => {
    if (!activeGrade || !activeSubject || !activeLecture || !activeSection) return ''
    return buildLectureContext({
      grade: activeGrade,
      subject: activeSubject,
      lecture: activeLecture,
      section: activeSection,
      previousLectures: getPreviousLectures(activeSubject, activeLecture.id),
    })
  }, [activeGrade, activeSubject, activeLecture, activeSection])

  useEffect(() => {
    if (!recoveryConfirmed) return

    const timeout = window.setTimeout(() => {
      try {
        saveWorkspace(workspace, {
          loadFailed: Boolean(initial.error),
          confirmOverwrite: recoveryConfirmed,
        })
        setSaveState('saved')
        setNotice('')
      } catch (error) {
        setSaveState('error')
        setNotice(
          error instanceof Error
            ? `Autosave is unavailable: ${error.message}`
            : 'Autosave is unavailable. Export a copy of your lecture before leaving.',
        )
      }
    }, 350)
    return () => window.clearTimeout(timeout)
  }, [workspace, recoveryConfirmed, initial.error])

  useEffect(() => {
    let active = true
    fetch('/api/health')
      .then((response) => {
        if (!response.ok) throw new Error('API unavailable')
        return response.json() as Promise<{ mode: 'ai' | 'demo' }>
      })
      .then((health) => {
        if (active) setApiMode(health.mode)
      })
      .catch(() => {
        if (active) setApiMode('offline')
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 6000)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const currentBlockCount = activeLecture?.sections.reduce(
    (total, section) => total + section.blocks.length,
    0,
  ) ?? 0

  function chooseGrade(grade: Grade) {
    const subject = grade.subjects[0]
    const lecture = subject?.lectures.at(-1)
    setActiveGradeId(grade.id)
    setActiveSubjectId(subject?.id ?? '')
    setActiveLectureId(lecture?.id ?? '')
    setActiveSectionId(lecture?.sections[0]?.id ?? '')
  }

  function chooseSubject(subject: Subject) {
    const lecture = subject.lectures.at(-1)
    setActiveSubjectId(subject.id)
    setActiveLectureId(lecture?.id ?? '')
    setActiveSectionId(lecture?.sections[0]?.id ?? '')
  }

  function chooseLecture(lecture: Lecture) {
    setActiveLectureId(lecture.id)
    setActiveSectionId(lecture.sections[0]?.id ?? '')
    setDraft('')
  }

  function updateActiveLecture(update: (lecture: Lecture) => Lecture) {
    if (!activeGrade || !activeSubject || !activeLecture) return
    setSaveState('saving')
    setWorkspace((previous) =>
      updateLectureInWorkspace(previous, activeGrade.id, activeSubject.id, activeLecture.id, update),
    )
  }

  function addBlock(type: BlockKind, content = '') {
    if (!activeSection) return
    const block: ContentBlock = {
      id: createId(),
      type,
      content:
        content ||
        (type === 'heading'
          ? 'New idea'
          : type === 'text'
            ? 'Start writing here, or ask CodnBots for a first draft.'
            : ''),
    }
    updateActiveLecture((lecture) => ({
      ...lecture,
      updatedAt: new Date().toISOString(),
      sections: lecture.sections.map((section) =>
        section.id === activeSection.id ? { ...section, blocks: [...section.blocks, block] } : section,
      ),
    }))
    setShowAddMenu(false)
  }

  function updateBlock(blockId: string, patch: Partial<ContentBlock>) {
    if (!activeSection) return
    updateActiveLecture((lecture) => ({
      ...lecture,
      updatedAt: new Date().toISOString(),
      sections: lecture.sections.map((section) =>
        section.id === activeSection.id
          ? {
              ...section,
              blocks: section.blocks.map((block) =>
                block.id === blockId ? { ...block, ...patch } : block,
              ),
            }
          : section,
      ),
    }))
  }

  function deleteBlock(blockId: string) {
    if (!activeSection) return
    updateActiveLecture((lecture) => ({
      ...lecture,
      updatedAt: new Date().toISOString(),
      sections: lecture.sections.map((section) =>
        section.id === activeSection.id
          ? { ...section, blocks: section.blocks.filter((block) => block.id !== blockId) }
          : section,
      ),
    }))
  }

  function reorderActiveSectionBlocks(reorder: (blocks: ContentBlock[]) => ContentBlock[]) {
    if (!activeSection) return
    updateActiveLecture((lecture) => {
      const section = lecture.sections.find((item) => item.id === activeSection.id)
      if (!section) return lecture
      const blocks = reorder(section.blocks)
      if (blocks === section.blocks) return lecture
      return {
        ...lecture,
        updatedAt: new Date().toISOString(),
        sections: lecture.sections.map((item) =>
          item.id === section.id ? { ...item, blocks } : item,
        ),
      }
    })
  }

  function moveBlock(blockId: string, targetId: string) {
    if (blockId === targetId) return
    reorderActiveSectionBlocks((blocks) => moveBlockBefore(blocks, blockId, targetId))
  }

  function moveBlockToFinalPosition(blockId: string) {
    reorderActiveSectionBlocks((blocks) => moveBlockToEnd(blocks, blockId))
  }

  function reorderSection(direction: -1 | 1) {
    if (!activeLecture || !activeSection) return
    updateActiveLecture((lecture) => {
      const sections = moveSectionBy(lecture.sections, activeSection.id, direction)
      if (sections === lecture.sections) return lecture
      return { ...lecture, updatedAt: new Date().toISOString(), sections }
    })
  }

  function addSection() {
    if (!activeLecture) return
    const section: LectureSection = {
      id: createId(),
      title: 'Untitled section',
      blocks: [{ id: createId(), type: 'text', content: 'Add a thought or generate a draft for this section.' }],
    }
    updateActiveLecture((lecture) => ({
      ...lecture,
      updatedAt: new Date().toISOString(),
      sections: [...lecture.sections, section],
    }))
    setActiveSectionId(section.id)
  }

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = formName.trim()
    if (!name) return
    if (dialog === 'grade') {
      const grade: Grade = {
        id: createId(),
        name,
        ageRange: formDetail.trim() || 'Age range not set',
        learningScope: 'Add a short description of the learning scope for this grade.',
        subjects: [],
      }
      setSaveState('saving')
      setWorkspace((previous) => ({ ...previous, grades: [...previous.grades, grade] }))
      chooseGrade(grade)
    } else if (dialog === 'subject' && activeGrade) {
      const subject: Subject = {
        id: createId(),
        name,
        description: formDetail.trim() || 'A new subject in your curriculum.',
        lectures: [],
      }
      setSaveState('saving')
      setWorkspace((previous) => ({
        ...previous,
        grades: previous.grades.map((grade) =>
          grade.id === activeGrade.id ? { ...grade, subjects: [...grade.subjects, subject] } : grade,
        ),
      }))
      setActiveSubjectId(subject.id)
      setActiveLectureId('')
      setActiveSectionId('')
    } else if (dialog === 'lecture' && activeSubject) {
      const lecture = createSkeleton(name)
      setSaveState('saving')
      setWorkspace((previous) =>
        updateLectureInWorkspace(
          {
            ...previous,
            grades: previous.grades.map((grade) =>
              grade.id === activeGrade?.id
                ? {
                    ...grade,
                    subjects: grade.subjects.map((subject) =>
                      subject.id === activeSubject.id
                        ? { ...subject, lectures: [...subject.lectures, lecture] }
                        : subject,
                    ),
                  }
                : grade,
            ),
          },
          activeGrade?.id ?? '',
          activeSubject.id,
          lecture.id,
          (item) => item,
        ),
      )
      setActiveLectureId(lecture.id)
      setActiveSectionId(lecture.sections[0]?.id ?? '')
      setMessages((previous) => [
        {
          id: createId(),
          role: 'assistant',
          content: `Your “${name}” skeleton is ready. Choose a section to start shaping it.`,
        },
        ...previous,
      ])
    }
    setDialog(null)
    setFormName('')
    setFormDetail('')
    setNotice('Your new curriculum item is ready.')
  }

  async function addMedia(file: File, kind: 'image' | 'snippet') {
    if (!activeSection) {
      setNotice('Create or select a lecture section before adding media.')
      return
    }
    try {
      const src = await resizeImage(file)
      const asset: MediaAsset = { id: createId(), name: file.name || 'Workspace capture', src, kind }
      const block: ContentBlock = {
        id: createId(),
        type: kind,
        content: '',
        caption: kind === 'snippet' ? 'Workspace snapshot — add a build-stage note.' : '',
        src,
      }
      setSaveState('saving')
      setWorkspace((previous) => ({
        ...previous,
        mediaAssets: [asset, ...previous.mediaAssets],
      }))
      updateActiveLecture((lecture) => ({
        ...lecture,
        updatedAt: new Date().toISOString(),
        sections: lecture.sections.map((section) =>
          section.id === activeSection.id ? { ...section, blocks: [...section.blocks, block] } : section,
        ),
      }))
      setNotice(kind === 'snippet' ? 'Workspace snapshot added to the canvas.' : 'Image added to the canvas.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The selected media could not be added.')
    }
  }

  function handleMediaInput(event: ChangeEvent<HTMLInputElement>, kind: 'image' | 'snippet') {
    const file = event.target.files?.[0]
    if (file) void addMedia(file, kind)
    event.target.value = ''
  }

  async function captureWorkspace() {
    const capture = navigator.mediaDevices?.getDisplayMedia
    if (!capture) {
      snippetInputRef.current?.click()
      return
    }
    let stream: MediaStream | undefined
    let video: HTMLVideoElement | undefined
    try {
      stream = await capture.call(navigator.mediaDevices, { video: true, audio: false })
      video = document.createElement('video')
      video.srcObject = stream
      await video.play()
      await new Promise((resolveFrame) => requestAnimationFrame(() => resolveFrame(undefined)))
      const ratio = Math.min(1, 1500 / video.videoWidth, 1100 / video.videoHeight)
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(video.videoWidth * ratio))
      canvas.height = Math.max(1, Math.round(video.videoHeight * ratio))
      const context = canvas.getContext('2d')
      if (!context) throw new Error('This browser could not capture the workspace.')
      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      const src = canvas.toDataURL('image/jpeg', 0.78)
      const asset: MediaAsset = { id: createId(), name: 'Workspace snapshot', src, kind: 'snippet' }
      const block: ContentBlock = {
        id: createId(),
        type: 'snippet',
        content: '',
        caption: 'Workspace snapshot — add a build-stage note.',
        src,
      }
      if (!activeSection) {
        setNotice('Create or select a lecture section before adding a snapshot.')
        return
      }
      setSaveState('saving')
      setWorkspace((previous) => ({ ...previous, mediaAssets: [asset, ...previous.mediaAssets] }))
      updateActiveLecture((lecture) => ({
        ...lecture,
        updatedAt: new Date().toISOString(),
        sections: lecture.sections.map((section) =>
          section.id === activeSection.id ? { ...section, blocks: [...section.blocks, block] } : section,
        ),
      }))
      setNotice('A static snapshot of your selected workspace has been added.')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setNotice('Screen sharing was cancelled. You can upload a screenshot instead.')
      } else {
        setNotice(error instanceof Error ? error.message : 'The workspace could not be captured.')
      }
    } finally {
      stream?.getTracks().forEach((track) => track.stop())
      video?.pause()
      if (video) video.srcObject = null
    }
  }

  function insertAsset(asset: MediaAsset) {
    if (!activeSection) return
    const block: ContentBlock = {
      id: createId(),
      type: asset.kind,
      content: '',
      caption: asset.kind === 'snippet' ? 'Workspace snapshot — add a build-stage note.' : '',
      src: asset.src,
    }
    updateActiveLecture((lecture) => ({
      ...lecture,
      updatedAt: new Date().toISOString(),
      sections: lecture.sections.map((section) =>
        section.id === activeSection.id ? { ...section, blocks: [...section.blocks, block] } : section,
      ),
    }))
    setAssetPickerOpen(false)
  }

  function exportLecture() {
    if (!activeGrade || !activeSubject || !activeLecture || !activeSection) {
      setNotice('Select a lecture before exporting.')
      return
    }
    const content = createLectureExport({ grade: activeGrade, subject: activeSubject, lecture: activeLecture })
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${activeLecture.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.codnbots-lecture.json`
    anchor.click()
    URL.revokeObjectURL(url)
    setNotice('Standard CodnBots lecture file exported.')
  }

  async function requestDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeGrade || !activeSubject || !activeLecture || !activeSection) {
      setNotice('Select or create a lecture section before asking for a draft.')
      return
    }
    if (!prompt.trim() || isGenerating) return
    const request = prompt.trim()
    const target: DraftTarget = {
      gradeId: activeGrade.id,
      subjectId: activeSubject.id,
      lectureId: activeLecture.id,
      sectionId: activeSection.id,
      sectionTitle: activeSection.title,
    }
    setPrompt('')
    setDraft('')
    setDraftTarget(target)
    setIsGenerating(true)
    setMessages((previous) => [...previous, { id: createId(), role: 'user', content: request }])
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: request,
          context: lectureContext,
          sectionTitle: activeSection.title,
        }),
      })
      const result = (await response.json()) as { content?: string; error?: string; mode?: 'ai' | 'demo' }
      if (!response.ok) throw new Error(result.error || 'Draft generation failed.')
      if (!result.content) throw new Error('The drafting service returned an empty response.')
      setDraft(result.content)
      setApiMode(result.mode ?? 'demo')
      setMessages((previous) => [
        ...previous,
        {
          id: createId(),
          role: 'assistant',
          content: result.content!,
          isDemo: result.mode !== 'ai',
        },
      ])
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Draft generation failed.'
      setMessages((previous) => [...previous, { id: createId(), role: 'assistant', content: message }])
      setNotice(message)
    } finally {
      setIsGenerating(false)
    }
  }

  function insertDraft() {
    if (!draft.trim()) return
    if (!draftTarget || !draftTargetIsActive) {
      setNotice(
        `This draft was written for “${draftTarget?.sectionTitle ?? 'another section'}”. Switch to that section to insert it.`,
      )
      return
    }
    const block: ContentBlock = { id: createId(), type: 'text', content: draft.trim() }
    setSaveState('saving')
    setWorkspace((previous) =>
      updateLectureInWorkspace(
        previous,
        draftTarget.gradeId,
        draftTarget.subjectId,
        draftTarget.lectureId,
        (lecture) => insertBlockIntoSection(lecture, draftTarget.sectionId, block),
      ),
    )
    setDraft('')
    setDraftTarget(null)
    setNotice('Draft inserted. It is now yours to edit.')
  }

  function adjustSectionTitle(sectionId: string, title: string) {
    updateActiveLecture((lecture) => ({
      ...lecture,
      updatedAt: new Date().toISOString(),
      sections: lecture.sections.map((section) =>
        section.id === sectionId ? { ...section, title } : section,
      ),
    }))
  }

  function confirmWorkspaceReplacement() {
    try {
      saveWorkspace(workspace, { loadFailed: true, confirmOverwrite: true })
      setRecoveryConfirmed(true)
      setSaveState('saved')
      setNotice('')
    } catch (error) {
      setSaveState('error')
      setNotice(
        error instanceof Error
          ? `Workspace replacement failed: ${error.message}`
          : 'Workspace replacement failed. The saved workspace was not changed.',
      )
    }
  }

  const selectedSectionIndex = activeLecture?.sections.findIndex(
    (section) => section.id === activeSection?.id,
  ) ?? -1
  const displayedSaveState = recoveryConfirmed ? saveState : 'error'

  return (
    <div className={`studio-app ${assistantOpen ? '' : 'assistant-collapsed'}`}>
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark"><span /></div>
          <span className="brand-name">codnbots<span>.</span></span>
          <span className="brand-divider" />
          <span className="product-name">Studio</span>
        </div>
        <div className="topbar-center">
          <span className="crumb-muted">Workspace</span>
          <ChevronRight size={14} />
          <span className="crumb-current">{activeSubject?.name ?? 'New subject'}</span>
          <ChevronRight size={14} />
          <span className="crumb-current">{activeLecture?.title ?? 'New lecture'}</span>
        </div>
        <div className="topbar-actions">
          <span className={`save-indicator ${displayedSaveState}`}>
            {displayedSaveState === 'saving' ? <LoaderCircle size={13} className="spin" /> : <Check size={13} />}
            {displayedSaveState === 'saving'
              ? 'Saving'
              : displayedSaveState === 'error'
                ? 'Not saved'
                : 'All changes saved'}
          </span>
          <button className="avatar-button" type="button" title="Project lead: kadee99">K</button>
        </div>
      </header>

      <div className="studio-layout">
        <aside className="sidebar">
          <div className="workspace-switcher">
            <div className="workspace-avatar"><Layers3 size={16} /></div>
            <div className="workspace-copy">
              <span className="workspace-eyebrow">YOUR WORKSPACE</span>
              <strong>CodnBots Academy</strong>
            </div>
            <ChevronDown size={15} className="switcher-chevron" />
          </div>

          <div className="sidebar-label-row">
            <span className="sidebar-label">CURRICULUM</span>
            <button
              className="icon-button subtle-button"
              type="button"
              aria-label="Add grade"
              title="Add grade"
              onClick={() => setDialog('grade')}
            >
              <Plus size={15} />
            </button>
          </div>

          <div className="grade-list">
            {workspace.grades.map((grade) => (
              <div className="grade-group" key={grade.id}>
                <button
                  type="button"
                  className={`grade-row ${grade.id === activeGrade?.id ? 'active' : ''}`}
                  onClick={() => chooseGrade(grade)}
                >
                  <span className="grade-dot" />
                  <span>{grade.name}</span>
                  <ChevronDown size={14} />
                </button>
                {grade.id === activeGrade?.id && (
                  <div className="subject-list">
                    {grade.subjects.map((subject) => (
                      <div className="subject-group" key={subject.id}>
                        <div className={`subject-row ${subject.id === activeSubject?.id ? 'active' : ''}`}>
                          <button
                            type="button"
                            className="subject-select"
                            onClick={() => chooseSubject(subject)}
                          >
                            <span className="subject-glyph"><BookOpen size={13} /></span>
                            <span>{subject.name}</span>
                          </button>
                          <button
                            className="icon-button add-lecture-button"
                            type="button"
                            aria-label={`Add lecture to ${subject.name}`}
                            title="Add lecture"
                            onClick={() => {
                              setActiveSubjectId(subject.id)
                              setDialog('lecture')
                            }}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        {subject.id === activeSubject?.id && (
                          <div className="lecture-list">
                            {subject.lectures.map((lecture, index) => (
                              <button
                                type="button"
                                className={`lecture-link ${lecture.id === activeLecture?.id ? 'active' : ''}`}
                                key={lecture.id}
                                onClick={() => chooseLecture(lecture)}
                              >
                                <span className="lecture-line" />
                                <span>{lecture.title}</span>
                                {index === subject.lectures.length - 1 && <span className="latest-dot" />}
                              </button>
                            ))}
                            {!subject.lectures.length && (
                              <button
                                type="button"
                                className="empty-lecture-link"
                                onClick={() => setDialog('lecture')}
                              >
                                <Plus size={13} /> Create first lecture
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    <button className="add-subject-link" type="button" onClick={() => setDialog('subject')}>
                      <Plus size={14} /> {grade.subjects.length ? 'Add a subject' : 'Add the first subject'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="sidebar-spacer" />
          <div className="sidebar-progress">
            <div className="progress-icon"><Sparkles size={15} /></div>
            <div>
              <strong>Thoughtful by design</strong>
              <span>Every lesson, one idea at a time.</span>
            </div>
          </div>
          <div className="sidebar-footer">
            <span className="status-pulse" />
            <span>Private workspace</span>
            <CircleHelp size={15} />
          </div>
        </aside>

        <main className="main-workspace">
          <div className="canvas-toolbar">
            <div className="toolbar-leading">
              <span className="canvas-kicker"><span className="kicker-square" /> LECTURE EDITOR</span>
              <span className="toolbar-separator" />
              <span className="canvas-format"><span className="format-dot" /> CodnBots standard</span>
            </div>
            <div className="toolbar-actions">
              <button className="toolbar-action" type="button" onClick={() => setAssetPickerOpen(true)}>
                <ImagePlus size={15} /> Asset library
              </button>
              <button className="toolbar-action" type="button" onClick={captureWorkspace}>
                <Code2 size={15} /> Capture workspace
              </button>
              <button className="export-button" type="button" onClick={exportLecture}>
                <Download size={15} /> Export lecture
              </button>
            </div>
          </div>

          {initial.error && !recoveryConfirmed && (
            <div className="workspace-recovery-banner" role="alert">
              <div className="workspace-recovery-copy">
                <strong>Saved workspace could not be loaded</strong>
                <span>
                  Your saved data has not been changed. You are viewing a temporary starter workspace;
                  edits will not be saved unless you choose to replace the saved workspace.
                </span>
              </div>
              <button type="button" onClick={confirmWorkspaceReplacement}>
                Replace saved workspace
              </button>
            </div>
          )}

          {notice && (
            <div className={`notice-banner ${saveState === 'error' ? 'notice-error' : ''}`} role="status">
              <span>{notice}</span>
              <button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}><X size={14} /></button>
            </div>
          )}

          <div className="canvas-scroll">
            <div className="canvas-inner">
              <div className="lecture-heading">
                <div className="lecture-heading-overline">
                  <span className="grade-pill">{activeGrade?.name ?? 'Choose a grade'}</span>
                  <span className="overline-divider">/</span>
                  <span>{activeSubject?.name ?? 'Choose a subject'}</span>
                  <span className="overline-divider">/</span>
                  <span className="lecture-time"><Clock3 size={13} /> 8 min read</span>
                </div>
                <h1>{activeLecture?.title ?? 'Your next great lesson starts here.'}</h1>
                <p className="lecture-subtitle">
                  A living lesson canvas. Shape the story, invite a little AI, keep every decision yours.
                </p>
                <div className="lecture-meta">
                  <div className="author-avatar">K</div>
                  <span>Drafted by <strong>kadee99</strong></span>
                  <span className="meta-dot">·</span>
                  <span>Updated just now</span>
                  <span className="meta-spacer" />
                  <span className="block-count"><Layers3 size={13} /> {currentBlockCount} blocks</span>
                  <button className="icon-button more-lecture" type="button" aria-label="Lecture options">
                    <MoreHorizontal size={17} />
                  </button>
                </div>
              </div>

              {activeLecture ? (
                <div className="section-stack">
                  {activeLecture.sections.map((section, index) => (
                    <section
                      className={`lecture-section ${section.id === activeSection?.id ? 'selected-section' : ''}`}
                      key={section.id}
                      onClick={() => setActiveSectionId(section.id)}
                    >
                      <div className="section-heading">
                        <div className="section-number">{String(index + 1).padStart(2, '0')}</div>
                        <input
                          className="section-title-input"
                          aria-label={`Section ${index + 1} title`}
                          value={section.title}
                          onFocus={() => setActiveSectionId(section.id)}
                          onChange={(event) => adjustSectionTitle(section.id, event.target.value)}
                        />
                        {section.id === activeSection?.id && (
                          <div className="section-controls">
                            <button
                              className="icon-button"
                              type="button"
                              aria-label="Move section up"
                              disabled={index === 0}
                              onClick={(event) => { event.stopPropagation(); reorderSection(-1) }}
                            ><ArrowUp size={14} /></button>
                            <button
                              className="icon-button"
                              type="button"
                              aria-label="Move section down"
                              disabled={index === activeLecture.sections.length - 1}
                              onClick={(event) => { event.stopPropagation(); reorderSection(1) }}
                            ><ArrowDown size={14} /></button>
                          </div>
                        )}
                      </div>
                      <div className="block-list">
                        {section.blocks.map((block) => (
                          <div
                            className={`content-block ${dragOverBlockId === block.id ? 'drag-target' : ''}`}
                            key={block.id}
                            onDragOver={(event) => { event.preventDefault(); setDragOverBlockId(block.id) }}
                            onDragLeave={() => setDragOverBlockId('')}
                            onDrop={(event) => {
                              event.preventDefault()
                              moveBlock(draggedBlockId, block.id)
                              setDraggedBlockId('')
                              setDragOverBlockId('')
                            }}
                          >
                            {section.id === activeSection?.id && (
                              <button
                                className="drag-handle"
                                type="button"
                                aria-label="Drag to reorder block"
                                draggable
                                onDragStart={() => setDraggedBlockId(block.id)}
                                onDragEnd={() => { setDraggedBlockId(''); setDragOverBlockId('') }}
                              ><GripVertical size={16} /></button>
                            )}
                            {block.type === 'text' && (
                              <textarea
                                className="text-block-editor"
                                aria-label="Lecture text"
                                value={block.content}
                                rows={Math.max(2, Math.min(7, block.content.split('\n').length + Math.ceil(block.content.length / 90)))}
                                onFocus={() => setActiveSectionId(section.id)}
                                onChange={(event) => updateBlock(block.id, { content: event.target.value })}
                              />
                            )}
                            {block.type === 'heading' && (
                              <input
                                className="heading-block-editor"
                                aria-label="Lecture heading"
                                value={block.content}
                                onFocus={() => setActiveSectionId(section.id)}
                                onChange={(event) => updateBlock(block.id, { content: event.target.value })}
                              />
                            )}
                            {(block.type === 'image' || block.type === 'snippet') && (
                              <div className={`media-block ${block.type}`}>
                                <div className="media-image-wrap">
                                  {block.src ? <img src={block.src} alt={block.caption || 'Lecture visual'} /> : (
                                    <div className="media-empty"><FileImage size={24} /><span>Add a visual to this block</span></div>
                                  )}
                                  <span className="media-badge">{block.type === 'snippet' ? <><Code2 size={12} /> WORKSPACE SNAPSHOT</> : <><FileImage size={12} /> LECTURE IMAGE</>}</span>
                                </div>
                                <textarea
                                  className="media-caption"
                                  aria-label="Image caption"
                                  placeholder="Add a caption or build-stage note…"
                                  value={block.caption ?? ''}
                                  onFocus={() => setActiveSectionId(section.id)}
                                  onChange={(event) => updateBlock(block.id, { caption: event.target.value })}
                                />
                              </div>
                            )}
                            {block.type === 'divider' && <div className="divider-block"><span>SECTION BREAK</span></div>}
                            {block.type === 'spacer' && <div className="spacer-block"><span>Breathing room</span></div>}
                            {section.id === activeSection?.id && (
                              <button className="delete-block" type="button" aria-label="Remove block" onClick={() => deleteBlock(block.id)}>
                                <X size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                        {section.id === activeSection?.id && draggedBlockId && (
                          <div
                            className={`block-end-drop-zone ${dragOverBlockId === 'end' ? 'active' : ''}`}
                            onDragOver={(event) => {
                              event.preventDefault()
                              setDragOverBlockId('end')
                            }}
                            onDragLeave={() => setDragOverBlockId('')}
                            onDrop={(event) => {
                              event.preventDefault()
                              moveBlockToFinalPosition(draggedBlockId)
                              setDraggedBlockId('')
                              setDragOverBlockId('')
                            }}
                          >
                            Drop to move to the final position
                          </div>
                        )}
                        {section.id === activeSection?.id && (
                          <div className="add-block-row">
                            <div className="add-menu-wrap">
                              <button className="add-block-button" type="button" onClick={() => setShowAddMenu((value) => !value)}>
                                <Plus size={15} /> Add a block <ChevronDown size={13} />
                              </button>
                              {showAddMenu && (
                                <div className="add-block-menu">
                                  {blockKinds.map(({ type, label, icon: Icon }) => (
                                    <button type="button" key={type} onClick={() => addBlock(type)}>
                                      <Icon size={15} /> {label}
                                    </button>
                                  ))}
                                  <button type="button" onClick={() => imageInputRef.current?.click()}><ImagePlus size={15} /> Image</button>
                                  <button type="button" onClick={captureWorkspace}><Code2 size={15} /> Workspace snippet</button>
                                </div>
                              )}
                            </div>
                            <span className="add-block-hint">Make this lesson yours</span>
                          </div>
                        )}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="empty-canvas">
                  <div className="empty-canvas-icon"><BookOpen size={24} /></div>
                  <h2>This subject is ready for its first lecture.</h2>
                  <p>Start with a topic. CodnBots will make a clean skeleton—no lesson content is written for you.</p>
                  <button className="export-button" type="button" onClick={() => setDialog('lecture')}>
                    <Plus size={15} /> Create a lecture
                  </button>
                </div>
              )}

              {activeLecture && (
                <button className="add-section-button" type="button" onClick={addSection}>
                  <Plus size={15} /> Add another section
                </button>
              )}
              <div className="canvas-endnote">
                <span className="endnote-line" />
                <span>That’s the canvas so far</span>
                <span className="endnote-line" />
              </div>
              <footer className="canvas-footer">
                <span>CODNBOTS STANDARD · VERSION 1.0</span>
                <span>Thoughtfully made for curious minds <span className="footer-spark">✳</span></span>
              </footer>
            </div>
          </div>
        </main>

        {assistantOpen ? (
          <aside className="assistant-panel">
            <div className="assistant-header">
              <div className="assistant-title-wrap">
                <div className="assistant-logo"><Sparkles size={16} /></div>
                <div><strong>CodnBots AI</strong><span>Your thoughtful co-writer</span></div>
              </div>
              <button className="icon-button" type="button" aria-label="Close AI panel" onClick={() => setAssistantOpen(false)}>
                <PanelRightClose size={17} />
              </button>
            </div>
            <div className="assistant-context">
              <div className="context-header"><span>CONTEXT CHAIN</span><span className="context-active"><span /> ACTIVE</span></div>
              <div className="context-chain">
                <div className="context-node"><span className="context-node-icon grade-node"><Layers3 size={13} /></span><span><strong>{activeGrade?.name ?? 'No grade'}</strong><small>{activeGrade?.ageRange ?? 'Choose a grade'}</small></span><CheckCircle2 size={14} /></div>
                <div className="context-connector" />
                <div className="context-node"><span className="context-node-icon subject-node"><BookOpen size={13} /></span><span><strong>{activeSubject?.name ?? 'No subject'}</strong><small>Subject scope loaded</small></span><CheckCircle2 size={14} /></div>
                <div className="context-connector" />
                <div className="context-node"><span className="context-node-icon history-node"><Clock3 size={13} /></span><span><strong>Previous lectures</strong><small>{activeSubject ? `${getPreviousLectures(activeSubject, activeLecture?.id ?? '').length} lessons remembered` : 'None loaded'}</small></span><CheckCircle2 size={14} /></div>
                <div className="context-connector" />
                <div className="context-node"><span className="context-node-icon current-node"><Lightbulb size={13} /></span><span><strong>Current section</strong><small>{activeSection?.title ?? 'Select a section'}</small></span><CheckCircle2 size={14} /></div>
              </div>
              <div className="context-note"><Lightbulb size={13} /><span>Ideas stay connected to what your class already knows.</span></div>
            </div>
            <div className="assistant-focus">
              <div className="focus-label"><span className="focus-dot" /> WRITING FOR</div>
              <strong>{activeSection?.title ?? 'Choose a section'}</strong>
              <span>{activeLecture?.title ?? 'Create a lecture to begin'}</span>
            </div>
            <div className="chat-log" aria-live="polite">
              {messages.map((message) => (
                <div className={`chat-message ${message.role}`} key={message.id}>
                  {message.role === 'assistant' && <div className="chat-avatar"><Sparkles size={12} /></div>}
                  <div className="chat-bubble">
                    {message.role === 'assistant' && <span className="chat-role">CODNBOTS</span>}
                    <p>{message.content}</p>
                    {message.isDemo && <span className="demo-caption">Demo draft · add a provider key for live AI</span>}
                    {message.role === 'user' && <span className="chat-role you-role">YOU</span>}
                  </div>
                </div>
              ))}
              {isGenerating && (
                <div className="chat-message assistant">
                  <div className="chat-avatar"><Sparkles size={12} /></div>
                  <div className="chat-bubble thinking"><span className="thinking-dots"><i /><i /><i /></span> Thinking through the context…</div>
                </div>
              )}
            </div>
            {draft && (
              <div className="draft-actions">
                {!draftTargetIsActive && (
                  <p role="status">
                    This draft is for “{draftTarget?.sectionTitle ?? 'another section'}”. Switch to that section to insert it.
                  </p>
                )}
                <button
                  type="button"
                  className="insert-draft-button"
                  onClick={insertDraft}
                  disabled={!draftTargetIsActive}
                ><Check size={14} /> Insert into canvas</button>
                <button type="button" className="regenerate-button" disabled={isGenerating} onClick={() => {
                  setPrompt('Refine this draft to make it clearer and more engaging for this grade.')
                }}><RefreshCw size={13} /> Refine</button>
              </div>
            )}
            <div className="prompt-area">
              <form className="prompt-form" onSubmit={requestDraft}>
                <label className="sr-only" htmlFor="ai-prompt">Ask CodnBots for a section draft</label>
                <textarea
                  id="ai-prompt"
                  placeholder="Ask for an analogy, explanation, activity…"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  rows={3}
                />
                <div className="prompt-controls">
                  <span className={`ai-mode ${apiMode}`}>
                    <span /> {apiMode === 'ai' ? 'Live AI' : apiMode === 'offline' ? 'Offline' : 'Demo mode'}
                  </span>
                  <button className="send-prompt" type="submit" disabled={!prompt.trim() || isGenerating || !activeSection} aria-label="Generate draft">
                    {isGenerating ? <LoaderCircle size={15} className="spin" /> : <Send size={15} />}
                  </button>
                </div>
              </form>
              <p className="ai-disclaimer"><WandSparkles size={12} /> AI drafts are a starting point. You’re always the author.</p>
            </div>
          </aside>
        ) : (
          <button className="open-assistant-tab" type="button" onClick={() => setAssistantOpen(true)}>
            <Sparkles size={16} /> Open AI
          </button>
        )}
      </div>

      <input ref={imageInputRef} className="hidden-input" type="file" accept="image/*" onChange={(event) => handleMediaInput(event, 'image')} />
      <input ref={snippetInputRef} className="hidden-input" type="file" accept="image/*" onChange={(event) => handleMediaInput(event, 'snippet')} />

      {dialog && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null) }}>
          <form className="modal-card" onSubmit={submitCreate}>
            <button className="modal-close icon-button" type="button" aria-label="Close" onClick={() => setDialog(null)}><X size={17} /></button>
            <div className="modal-icon">{dialog === 'lecture' ? <BookOpen size={18} /> : <Layers3 size={18} />}</div>
            <span className="modal-eyebrow">CURRICULUM BUILDER</span>
            <h2>{dialog === 'lecture' ? 'Start with a topic.' : dialog === 'subject' ? 'Add a subject.' : 'Add a grade.'}</h2>
            <p>
              {dialog === 'lecture'
                ? 'We’ll create a useful, empty structure. The ideas inside stay yours.'
                : dialog === 'subject'
                  ? `This subject will live inside ${activeGrade?.name ?? 'your curriculum'}.`
                  : 'Give this grade a name and a helpful age range.'}
            </p>
            <label className="modal-field">
              <span>{dialog === 'lecture' ? 'Lecture topic' : dialog === 'subject' ? 'Subject name' : 'Grade name'}</span>
              <input autoFocus value={formName} onChange={(event) => setFormName(event.target.value)} placeholder={dialog === 'lecture' ? 'e.g. Build a robot that senses its world' : dialog === 'subject' ? 'e.g. Robotics' : 'e.g. Grade 9'} required />
            </label>
            {dialog !== 'lecture' && (
              <label className="modal-field">
                <span>{dialog === 'grade' ? 'Age range' : 'What will learners explore?'}</span>
                <input value={formDetail} onChange={(event) => setFormDetail(event.target.value)} placeholder={dialog === 'grade' ? 'e.g. 14–15 years' : 'A short subject description'} />
              </label>
            )}
            <div className="modal-actions">
              <button type="button" className="cancel-button" onClick={() => setDialog(null)}>Not now</button>
              <button type="submit" className="export-button"><Plus size={15} /> {dialog === 'lecture' ? 'Create skeleton' : 'Add to curriculum'}</button>
            </div>
          </form>
        </div>
      )}

      {assetPickerOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAssetPickerOpen(false) }}>
          <div className="asset-modal">
            <div className="asset-modal-header">
              <div><span className="modal-eyebrow">YOUR MEDIA</span><h2>Asset library</h2><p>Reuse visuals from this workspace, or add a new one.</p></div>
              <button className="icon-button" type="button" aria-label="Close asset library" onClick={() => setAssetPickerOpen(false)}><X size={18} /></button>
            </div>
            <button className="asset-upload-button" type="button" onClick={() => imageInputRef.current?.click()}><ImagePlus size={16} /> Upload an image</button>
            {workspace.mediaAssets.length ? (
              <div className="asset-grid">
                {workspace.mediaAssets.map((asset) => (
                  <button className="asset-card" type="button" key={asset.id} onClick={() => insertAsset(asset)}>
                    <img src={asset.src} alt="" />
                    <span>{asset.name}</span>
                    <small>{asset.kind === 'snippet' ? 'Workspace snapshot' : 'Image'}</small>
                  </button>
                ))}
              </div>
            ) : (
              <div className="asset-empty"><FileImage size={22} /><strong>Your library is waiting.</strong><span>Uploaded images and workspace captures will be ready to reuse here.</span></div>
            )}
          </div>
        </div>
      )}

      <div className="section-location" aria-live="polite">
        <button type="button" aria-label="Previous section" disabled={selectedSectionIndex <= 0} onClick={() => activeLecture?.sections[selectedSectionIndex - 1] && setActiveSectionId(activeLecture.sections[selectedSectionIndex - 1].id)}><ChevronLeft size={14} /></button>
        <span>{selectedSectionIndex >= 0 ? `${selectedSectionIndex + 1} / ${activeLecture?.sections.length ?? 0}` : '—'}</span>
        <button type="button" aria-label="Next section" disabled={!activeLecture || selectedSectionIndex >= activeLecture.sections.length - 1} onClick={() => activeLecture?.sections[selectedSectionIndex + 1] && setActiveSectionId(activeLecture.sections[selectedSectionIndex + 1].id)}><ChevronRight size={14} /></button>
      </div>
    </div>
  )
}

export default App
