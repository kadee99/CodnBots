import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  FileImage,
  FilePlus2,
  GripVertical,
  ImagePlus,
  LoaderCircle,
  MoreHorizontal,
  PanelRightClose,
  Plus,
  RefreshCw,
  Send,
  X,
} from 'lucide-react'
import {
  buildLectureContext,
  createId,
  createLectureExport,
  createSkeleton,
  getPreviousLectures,
  type BlockKind,
  type ContentBlock,
  type Grade,
  type Lecture,
  type LectureSection,
  type MediaAsset,
  type Subject,
  type WorkspaceState,
} from './domain'
import { starterWorkspace } from './seed'
import { findPlates, roboticsPlates, plateCategories, platePreview, type PlateCategory, type RoboticsPlate } from './robotics-plates'
import { loadWorkspace, saveWorkspace, STORAGE_KEY } from './storage'
import { lectureDestinationHref, resolveStudioSelection, summarizeWorkspace } from './workspace-overview'
import { ApplicationNav } from './ApplicationNav'
import {editCurriculum,findItem,stepBlock,type Target,type Edit} from './curriculum-edit'
import { LectureDesignPanel } from './LectureDesignPanel'
import { sectionPresets } from './lecture-design'
import { PROGRAM_KEY } from './robot-program-storage'
import { createProgramSnapshots, type ProgramSnapshot } from './robot-program-snapshot'
import './fieldbook.css'
import {saveServerWorkspace,WorkspaceAccessError,type ServerWorkspace} from './server-workspace'

type SaveState = 'saved' | 'saving' | 'error'
type DialogKind = 'grade' | 'subject' | 'lecture' | null
type ChatMessage = { id: string; role: 'user' | 'assistant'; content: string; isDemo?: boolean; sectionTitle?: string }
type DraftTarget = { gradeId: string; subjectId: string; lectureId: string; sectionId: string; sectionTitle: string; lectureTitle: string }

function initializeWorkspace() {
  try {
    if (localStorage.getItem(STORAGE_KEY) === '') throw new Error('Saved workspace data is empty and unreadable.')
    const workspace = loadWorkspace()
    summarizeWorkspace(workspace)
    return { workspace, error: '' }
  } catch (error) {
    return {
      workspace: structuredClone(starterWorkspace),
      error: error instanceof Error ? error.message : 'The saved workspace could not be loaded.',
    }
  }
}

function updateLectureInWorkspace(
  workspace: WorkspaceState,
  gradeId: string,
  subjectId: string,
  lectureId: string,
  update: (lecture: Lecture) => Lecture,
): WorkspaceState {
  return {
    ...workspace,
    grades: workspace.grades.map((grade) =>
      grade.id !== gradeId
        ? grade
        : {
            ...grade,
            subjects: grade.subjects.map((subject) =>
              subject.id !== subjectId
                ? subject
                : {
                    ...subject,
                    lectures: subject.lectures.map((lecture) =>
                      lecture.id === lectureId ? update(lecture) : lecture,
                    ),
                  },
            ),
          },
    ),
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

function ModalSurface({ labelId, onDismiss, children }: { labelId: string; onDismiss: () => void; children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialogRef.current
    if (!element) return
    element.showModal()
    element.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
    return () => { if (element.open) element.close() }
  }, [])
  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog"
      aria-labelledby={labelId}
      onCancel={(event) => { event.preventDefault(); onDismiss() }}
      onClick={(event) => { if (event.target === event.currentTarget) onDismiss() }}
    >
      {children}
    </dialog>
  )
}

function App({serverWorkspace}:{serverWorkspace?:ServerWorkspace}={}) {
  const [initial] = useState(()=>serverWorkspace?{workspace:serverWorkspace.curriculum,error:''}:initializeWorkspace())
  const [workspace, setWorkspace] = useState(initial.workspace)
  const [selection] = useState(() => resolveStudioSelection(initial.workspace, window.location.search))
  const [activeGradeId, setActiveGradeId] = useState(selection.gradeId)
  const [activeSubjectId, setActiveSubjectId] = useState(selection.subjectId)
  const [activeLectureId, setActiveLectureId] = useState(selection.lectureId)
  const [activeSectionId, setActiveSectionId] = useState(selection.sectionId)
  const [saveStatus, setSaveState] = useState<SaveState>(initial.error ? 'error' : 'saved')
  const [lastPersistedWorkspace,setLastPersistedWorkspace]=useState(initial.workspace)
  const [serverRevision,setServerRevision]=useState(serverWorkspace?.revision??0)
  const [remoteBusy,setRemoteBusy]=useState(false)
  const [remoteBlocked,setRemoteBlocked]=useState(false)
  const remoteLock=useRef(false)
  const saveState:SaveState=saveStatus==='error'?'error':saveStatus==='saved'&&workspace===lastPersistedWorkspace?'saved':'saving'
  const [notice, setNotice] = useState(initial.error || (selection.unavailable ? 'That lecture is no longer available. Showing the default lecture.' : ''))
  const [apiMode, setApiMode] = useState<'ai' | 'demo' | 'offline'>(serverWorkspace?serverWorkspace.draftMode??'offline':'demo')
  const [assistantOpen, setAssistantOpen] = useState(() => !serverWorkspace&&window.matchMedia('(min-width: 1100px)').matches)
  const draftingDeskRef=useRef<HTMLElement>(null)
  const draftsToggleRef=useRef<HTMLButtonElement>(null)
  const jumpToDesk=useRef(false)
  const [guidedCreate, setGuidedCreate] = useState(() => !initial.error && new URLSearchParams(window.location.search).get('new') === '1')
  const [dialog, setDialog] = useState<DialogKind>(() => guidedCreate ? !selection.gradeId ? 'grade' : !selection.subjectId ? 'subject' : 'lecture' : null)
  const [formName, setFormName] = useState('')
  const [formDetail, setFormDetail] = useState('')
  const [manage,setManage]=useState<Target|null>(null)
  const [manageName,setManageName]=useState('')
  const [manageDetail,setManageDetail]=useState('')
  const [manageScope,setManageScope]=useState('')
  const [confirmDelete,setConfirmDelete]=useState(false)
  const [manageError,setManageError]=useState('')
  const [saveRetry,setSaveRetry]=useState(0)
  const [captureIntent] = useState(() => !serverWorkspace&&new URLSearchParams(window.location.search).get('capture') === 'program')
  const [initialCapture] = useState(() => {
    const opened = captureIntent && !initial.error && !selection.unavailable && !!selection.sectionId
    let snapshots: ProgramSnapshot[] = []
    let error = ''
    if (opened) {
      try {
        const raw = localStorage.getItem(PROGRAM_KEY)
        if (raw === null) throw new Error('No saved Block Lab program. Save a program in Block Lab first.')
        snapshots = createProgramSnapshots(raw)
      } catch (cause) { error = cause instanceof Error ? cause.message : 'The saved program could not be read.' }
    }
    return { opened, snapshots, error }
  })
  const [assetPickerOpen, setAssetPickerOpen] = useState(initialCapture.opened)
  const [assetQuery, setAssetQuery] = useState('')
  const [plateCategory, setPlateCategory] = useState<PlateCategory | 'All'>('All')
  const [plateQuery, setPlateQuery] = useState('')
  const visiblePlates = findPlates(plateCategory, plateQuery)
  const [plateBusy, setPlateBusy] = useState(false)
  const [designOpen,setDesignOpen]=useState(false)
  const [programSnapshots, setProgramSnapshots] = useState<ProgramSnapshot[]>(initialCapture.snapshots)
  const [snapshotIndex, setSnapshotIndex] = useState(0)
  const [snapshotError, setSnapshotError] = useState(initialCapture.error)
  const programSnapshot = programSnapshots[snapshotIndex]
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: createId(),
      role: 'assistant',
      content:
        'Select a section, describe what your learners should understand, and ask for a draft you can edit.',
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

  const navigationLocked = remoteBusy || saveState !== 'saved' || isGenerating || !!draft.trim() || !!prompt.trim() || plateBusy || assetPickerOpen || !!dialog || !!manage
  const labHref = activeGrade && activeSubject && activeLecture && activeSection ? lectureDestinationHref('/block-lab', { gradeId: activeGrade.id, subjectId: activeSubject.id, lectureId: activeLecture.id, sectionId: activeSection.id }) : '/block-lab'

  const draftMatchesSection = !!draftTarget && draftTarget.gradeId === activeGrade?.id &&
    draftTarget.subjectId === activeSubject?.id && draftTarget.lectureId === activeLecture?.id &&
    draftTarget.sectionId === activeSection?.id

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
    if (initial.error||serverWorkspace) return
    const timeout = window.setTimeout(() => {
      try {
        saveWorkspace(workspace)
        setLastPersistedWorkspace(workspace)
        setSaveState('saved')
        // Keep operation feedback visible until its normal dismissal timer.
      } catch {
        setSaveState('error')
        setNotice('Autosave is unavailable. Export a copy of your lecture before leaving.')
      }
    }, 350)
    return () => window.clearTimeout(timeout)
  }, [workspace, initial.error, selection.unavailable, saveRetry,serverWorkspace])

  useEffect(() => {
    if(serverWorkspace)return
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
  }, [serverWorkspace])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 6000)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const currentBlockCount = activeLecture?.sections.reduce(
    (total, section) => total + section.blocks.length,
    0,
  ) ?? 0

  const managed=manage?findItem(workspace,manage):null
  const manageKind=manage?.sectionId?'section':manage?.lectureId?'lecture':manage?.subjectId?'subject':'grade'
  const manageDisabled=isGenerating||!!draft.trim()||!!prompt.trim()||plateBusy
  function openManage(target:Target){
    const item=findItem(workspace,target)
    if(!item||manageDisabled)return
    setManage(target);setManageName(item.name);setManageDetail('ageRange' in item.item?item.item.ageRange:'description' in item.item?item.item.description:'')
    setManageScope('learningScope' in item.item?item.item.learningScope:'');setConfirmDelete(false);setManageError('')
  }
  function applyManage(edit:Edit){
    if(!manage||manageDisabled)return
    try{
      const result=editCurriculum(workspace,manage,edit)
      const t=result.selection
      const g=result.workspace.grades.find(g=>g.id===t?.gradeId)
      const s=g?.subjects.find(s=>s.id===t?.subjectId)??g?.subjects[0]
      const l=s?.lectures.find(l=>l.id===t?.lectureId)??s?.lectures.at(-1)
      const section=l?.sections.find(s=>s.id===t?.sectionId)??l?.sections[0]
      setWorkspace(result.workspace);setSaveState('saving')
      setActiveGradeId(g?.id??'');setActiveSubjectId(s?.id??'');setActiveLectureId(l?.id??'');setActiveSectionId(section?.id??'')
      const url=new URL(window.location.href)
      for(const key of ['grade','subject','lecture','section','capture','new'])url.searchParams.delete(key)
      if(g&&s&&l){url.searchParams.set('grade',g.id);url.searchParams.set('subject',s.id);url.searchParams.set('lecture',l.id);if(section)url.searchParams.set('section',section.id)}
      window.history.replaceState(null,'',url.pathname+url.search+url.hash)
      setManage(null);setConfirmDelete(false);setNotice(edit.kind==='delete'?'Item deleted. Saved visuals remain in the asset library.':edit.kind==='duplicate'?'Independent copy created.':serverWorkspace?'Curriculum updated. Save to server to persist.':'Changes saved to curriculum.')
    }catch(cause){setManageError(cause instanceof Error?cause.message:'Unable to change this item.')}
  }
  function alterBlock(id:string,action:'duplicate'|-1|1){
    if(!activeSection)return
    updateActiveLecture(l=>({...l,updatedAt:new Date().toISOString(),sections:l.sections.map(s=>{
      if(s.id!==activeSection.id)return s
      if(action!=='duplicate')return {...s,blocks:stepBlock(s.blocks,id,action)}
      const index=s.blocks.findIndex(b=>b.id===id)
      if(index<0)return s
      const blocks=[...s.blocks];blocks.splice(index+1,0,{...blocks[index],id:createId()});return {...s,blocks}
    })}))
  }

  useEffect(()=>{
    if(saveState==='saved'&&!draft.trim()&&!prompt.trim()&&!isGenerating)return
    if(initial.error)return
    const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=''}
    window.addEventListener('beforeunload',warn)
    return ()=>window.removeEventListener('beforeunload',warn)
  },[saveState,draft,prompt,isGenerating,initial.error])

  useEffect(()=>{
    if(!assistantOpen||!jumpToDesk.current)return
    jumpToDesk.current=false
    draftingDeskRef.current?.scrollIntoView({block:'start',behavior:'auto'})
    draftingDeskRef.current?.focus({preventScroll:true})
  },[assistantOpen])
  function toggleDraftingDesk(){
    if(serverWorkspace&&!serverWorkspace.draftMode)return
    if(assistantOpen){closeDraftingDesk();return}
    jumpToDesk.current=window.matchMedia('(max-width: 760px)').matches
    setAssistantOpen(true)
  }
  function closeDraftingDesk(){
    setAssistantOpen(false)
    if(window.matchMedia('(max-width: 760px)').matches)draftsToggleRef.current?.focus()
  }

  async function persistServer(){
    if(!serverWorkspace||remoteLock.current||remoteBlocked||workspace===lastPersistedWorkspace)return
    const snapshot=workspace
    remoteLock.current=true;setRemoteBusy(true);setSaveState('saving')
    try{
      const next=await saveServerWorkspace(serverWorkspace.id,serverRevision,snapshot)
      setServerRevision(next);setLastPersistedWorkspace(snapshot);setSaveState('saved')
      setNotice('Server confirmed revision '+next+'.')
    }catch(error){
      setSaveState('error')
      // A validation rejection is safe to correct. Any uncertain outcome,
      // authorization failure or revision conflict requires reopening.
      if(!(error instanceof WorkspaceAccessError)||![400,413].includes(error.status))setRemoteBlocked(true)
      setNotice(error instanceof Error?error.message:'Server save failed.')
    }finally{remoteLock.current=false;setRemoteBusy(false)}
  }
  function downloadCurrentWorkspace(){
    const url=URL.createObjectURL(new Blob([JSON.stringify({format:'codnbots-workspace-backup',schemaVersion:'1.0',exportedAt:new Date().toISOString(),source:serverWorkspace?'server-workspace':'browser-local',workspace},null,2)],{type:'application/json'}))
    const link=document.createElement('a');link.href=url;link.download='codnbots-current-workspace.json';document.body.append(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  function returnToAccount(){
    if(remoteBusy||isGenerating)return
    if((workspace!==lastPersistedWorkspace||!!draft.trim()||!!prompt.trim())&&!window.confirm('Leave without saving these server workspace edits? Download a backup first if needed.'))return
    window.location.assign('/account')
  }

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

  function moveBlock(blockId: string, targetId: string) {
    if (!activeSection || blockId === targetId) return
    updateActiveLecture((lecture) => ({
      ...lecture,
      sections: lecture.sections.map((section) => {
        if (section.id !== activeSection.id) return section
        const blocks = [...section.blocks]
        const from = blocks.findIndex((block) => block.id === blockId)
        const to = blocks.findIndex((block) => block.id === targetId)
        if (from < 0 || to < 0) return section
        blocks.splice(to, 0, ...blocks.splice(from, 1))
        return { ...section, blocks }
      }),
    }))
  }

  function reorderSection(direction: -1 | 1) {
    if (!activeLecture || !activeSection) return
    const from = activeLecture.sections.findIndex((section) => section.id === activeSection.id)
    const to = from + direction
    if (to < 0 || to >= activeLecture.sections.length) return
    updateActiveLecture((lecture) => {
      const sections = [...lecture.sections]
      sections.splice(to, 0, ...sections.splice(from, 1))
      return { ...lecture, sections }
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

  function dismissCreate() {
    setDialog(null)
    setFormName('')
    setFormDetail('')
    setGuidedCreate(false)
    const url = new URL(window.location.href)
    if (url.searchParams.has('new')) {
      url.searchParams.delete('new')
      window.history.replaceState(null, '', url.pathname + url.search + url.hash)
    }
  }

  function startNewLecture() {
    setGuidedCreate(true)
    setFormName('')
    setFormDetail('')
    setDialog(!activeGrade ? 'grade' : !activeSubject ? 'subject' : 'lecture')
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
    if (guidedCreate && (dialog === 'grade' || dialog === 'subject')) {
      setFormName('')
      setFormDetail('')
      setDialog(dialog === 'grade' ? 'subject' : 'lecture')
    } else {
      dismissCreate()
    }
    setNotice('Your new curriculum item is ready.')
  }

  async function addMedia(file: File, kind: 'image' | 'snippet', caption = '') {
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
        caption: caption || (kind === 'snippet' ? 'Workspace snapshot — add a build-stage note.' : ''),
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
      setAssetPickerOpen(false)
      setNotice(kind === 'snippet' ? 'Workspace snapshot added to the canvas.' : 'Image added to the canvas.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The selected media could not be added.')
    }
  }

  async function insertPlate(plate: RoboticsPlate) {
    if (plateBusy || !activeSection) return
    setPlateBusy(true)
    try {
      await addMedia(new File([plate.svg], `${plate.id}.svg`, { type: 'image/svg+xml' }), 'image', plate.caption)
    } finally {
      setPlateBusy(false)
    }
  }

  function loadProgramSnapshots() {
    if(serverWorkspace)return
    setProgramSnapshots([])
    setSnapshotIndex(0)
    setSnapshotError('')
    try {
      const raw = localStorage.getItem(PROGRAM_KEY)
      if (raw === null) throw new Error('No saved Block Lab program. Save a program in Block Lab first.')
      setProgramSnapshots(createProgramSnapshots(raw))
    } catch (error) {
      setSnapshotError(error instanceof Error ? error.message : 'The saved program could not be read.')
    }
  }

  async function insertProgramSnapshot(snapshot: ProgramSnapshot) {
    if (plateBusy || !activeSection || saveState === 'error') return
    setPlateBusy(true)
    try {
      await addMedia(new File([snapshot.svg], snapshot.filename, { type: 'image/svg+xml' }), 'snippet', snapshot.caption)
    } finally {
      setPlateBusy(false)
    }
  }

  useEffect(() => {
    const url = new URL(window.location.href)
    if (!captureIntent) return
    url.searchParams.delete('capture')
    window.history.replaceState(null, '', url.pathname + url.search + url.hash)
  }, [captureIntent])

  function openAssetLibrary() {
    setDesignOpen(false)
    setAssetQuery('')
    setPlateQuery('')
    setPlateCategory('All')
    setProgramSnapshots([])
    setSnapshotIndex(0)
    setSnapshotError('')
    setAssetPickerOpen(true)
  }

  function openSlideDesigner(){openAssetLibrary();setDesignOpen(true)}
  async function insertDesignedGraphic(svg:string,caption:string){
    if(plateBusy||!activeSection||saveState==='error')return
    setPlateBusy(true)
    try{await addMedia(new File([svg],'teaching-graphic.svg',{type:'image/svg+xml'}),'image',caption)}
    finally{setPlateBusy(false)}
  }
  function insertLessonComponent(id:string){
    const preset=sectionPresets.find(p=>p.id===id)
    if(!preset||!activeSection||plateBusy||saveState==='error')return
    const blocks=preset.blocks.map(block=>({...block,id:createId()}))
    updateActiveLecture(lecture=>({...lecture,updatedAt:new Date().toISOString(),sections:lecture.sections.map(section=>section.id===activeSection.id?{...section,blocks:[...section.blocks,...blocks]}:section)}))
    setAssetPickerOpen(false)
    setNotice(preset.name+' added to the section.')
  }

  function handleMediaInput(event: ChangeEvent<HTMLInputElement>, kind: 'image' | 'snippet') {
    const file = event.target.files?.[0]
    if (file) void addMedia(file, kind)
    event.target.value = ''
  }

  async function captureWorkspace() {
    if (!activeSection) {
      setNotice('Create or select a lecture section before adding a snapshot.')
      return
    }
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
      setAssetPickerOpen(false)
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
    if(serverWorkspace&&(!serverWorkspace.draftMode||remoteBlocked||saveState!=='saved'||remoteBusy)){setNotice('Save the server curriculum before drafting.');return}
    if (!activeGrade || !activeSubject || !activeLecture || !activeSection) {
      setNotice('Select or create a lecture section before asking for a draft.')
      return
    }
    if (!prompt.trim() || isGenerating) return
    const request = prompt.trim()
    const target: DraftTarget = {
      gradeId: activeGrade.id, subjectId: activeSubject.id, lectureId: activeLecture.id,
      sectionId: activeSection.id, sectionTitle: activeSection.title, lectureTitle: activeLecture.title,
    }
    setPrompt('')
    setDraft('')
    setDraftTarget(target)
    setIsGenerating(true)
    setMessages((previous) => [...previous, { id: createId(), role: 'user', content: request, sectionTitle: target.sectionTitle }])
    try {
      const response = await fetch(serverWorkspace?'/api/workspaces/'+encodeURIComponent(serverWorkspace.id)+'/draft':'/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials:'same-origin',
        body: JSON.stringify(serverWorkspace?{revision:serverRevision,gradeId:target.gradeId,subjectId:target.subjectId,lectureId:target.lectureId,sectionId:target.sectionId,prompt:request}:{
          prompt: request,
          context: lectureContext,
          sectionTitle: activeSection.title,
        }),
      })
      const result = (await response.json()) as { content?: string; error?: string; mode?: 'ai' | 'demo';revision?:number }
      if (!response.ok) throw new Error(result.error || 'Draft generation failed.')
      if (!result.content) throw new Error('The drafting service returned an empty response.')
      if(serverWorkspace&&(result.revision!==serverRevision||result.mode!==serverWorkspace.draftMode))throw new Error('Server draft revision or mode mismatch. Reopen before drafting.')
      setDraft(result.content)
      setApiMode(result.mode ?? 'demo')
      setMessages((previous) => [
        ...previous,
        {
          id: createId(),
          role: 'assistant',
          content: result.content!,
          isDemo: result.mode !== 'ai',
          sectionTitle: target.sectionTitle,
        },
      ])
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Draft generation failed.'
      if(serverWorkspace)setPrompt(current=>current||request)
      setMessages((previous) => [...previous, { id: createId(), role: 'assistant', content: message }])
      setNotice(message)
    } finally {
      setIsGenerating(false)
    }
  }

  function insertDraft() {
    if (!draft.trim() || !draftMatchesSection || (serverWorkspace&&(remoteBlocked||saveState!=='saved'||remoteBusy))) return
    addBlock('text', draft.trim())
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

  const selectedSectionIndex = activeLecture?.sections.findIndex(
    (section) => section.id === activeSection?.id,
  ) ?? -1
  const showRoboticsIllustration = activeSubject?.name.toLowerCase().includes('robot') ?? false

  function navigateToSection(sectionId: string) {
    if (!activeLecture?.sections.some((section) => section.id === sectionId)) return
    setActiveSectionId(sectionId)
    document.getElementById(`lecture-section-${sectionId}`)?.scrollIntoView({ block: 'start' })
  }

  if (initial.error) return <div className="studio-app">
    <div className="studio-navigation"><ApplicationNav current="studio" studioUnavailable/></div>
    <main className="studio-recovery"><h1>Workspace needs recovery.</h1><p>The saved curriculum could not be opened safely. Nothing has been overwritten. Download a recovery copy from the workspace before changing browser storage.</p><a href="/workspace">Open workspace recovery</a></main>
  </div>

  return (
    <div className={`studio-app ${assistantOpen ? '' : 'assistant-collapsed'}`}>
      <header className="topbar">
        <div className="topbar-leading">
          <div className="brand-lockup">
            <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
              <path d="M15 7H8L4 11v10l4 4h7v-4H10l-2-2v-6l2-2h5z" fill="currentColor" stroke="none" />
              <path d="M18 7h6l4 4v4l-2 2 2 2v2l-4 4h-6V7zm4 4v4h2l1-1v-2l-1-1zm0 8v2h2l1-1-1-1z" fill="currentColor" stroke="none" fillRule="evenodd" />
            </svg>
            <span className="brand-name">CodnBots</span>
            <span className="product-name">{serverWorkspace?'SERVER STUDIO':'FIELD STUDIO'}</span>
          </div>
          {!serverWorkspace && <div className="studio-topbar-nav"><ApplicationNav current="studio" locked={navigationLocked} labHref={labHref}/></div>}
        </div>
        <div className="topbar-center">
          <span className="crumb-muted">Workspace</span>
          <ChevronRight size={14} />
          <span className="crumb-current">{activeSubject?.name ?? 'New subject'}</span>
          <ChevronRight size={14} />
          <span className="crumb-current">{activeLecture?.title ?? 'New lecture'}</span>
        </div>
        <div className="topbar-actions">
          <span className={`save-indicator ${saveState}`}>
            {(serverWorkspace?remoteBusy:saveState==='saving') ? <LoaderCircle size={13} className="spin" /> : saveState==='saved'?<Check size={13}/>:null}
            {serverWorkspace?(remoteBusy?'Saving to server':saveState==='saved'?'Server revision '+serverRevision:'Unsaved server edits'):(saveState === 'saving' ? 'Saving' : saveState === 'error' ? 'Not saved' : 'All changes saved')}
          </span>
          {serverWorkspace?<button type="button" className="studio-workspace-return" disabled={remoteBusy||isGenerating} onClick={returnToAccount}>Account</button>:<button type="button" className="studio-workspace-return" aria-label="Workspace dashboard" title="Return to workspace (after saving and finishing drafts)" disabled={saveState !== 'saved' || isGenerating || !!draft.trim() || !!prompt.trim() || plateBusy || assetPickerOpen || !!dialog} onClick={() => window.location.assign('/workspace')}><ChevronLeft size={16} aria-hidden="true"/><span>Workspace</span></button>}
        </div>
      </header>
      {serverWorkspace && <div className="studio-navigation">
        <div className="server-studio-controls"><div><strong>{serverWorkspace.name}</strong><small>Private server workspace · revision {serverRevision} · {serverWorkspace.role}</small></div><button className="export-button" type="button" onClick={()=>void persistServer()} disabled={remoteBusy||isGenerating||!!draft.trim()||remoteBlocked||workspace===lastPersistedWorkspace}>{remoteBusy?'Saving…':'Save to server'}</button><button className="toolbar-action" type="button" onClick={downloadCurrentWorkspace}>Download backup</button>{remoteBlocked&&<p role="alert">Saving is blocked. Download your edits and reopen the workspace from Account. No conflict is overwritten.</p>}<p>Changes stay in memory until saved. {serverWorkspace.draftMode?'Drafts use the saved revision only.':'Server drafting is not configured.'} Local Block Lab links are disabled in server mode.</p></div>
      </div>}
      {!serverWorkspace&&navigationLocked && <p className="studio-navigation-note">Finish saving, close the current dialog or resolve the draft to switch pages.</p>}

      <div className="studio-layout">
        <aside className="sidebar">
          <div className="workspace-switcher">
            <div className="workspace-copy">
              <strong>Curriculum<span>.</span></strong>
              <span className="workspace-eyebrow">{workspace.grades.length} {workspace.grades.length === 1 ? 'grade' : 'grades'}</span>
            </div>
          </div>

          <div className="sidebar-label-row">
            <span className="sidebar-label">Grades</span>
            <button
              className="icon-button subtle-button"
              type="button"
              aria-label="Add grade"
              title="Add grade"
              onClick={() => setDialog('grade')}
            >
              <Plus size={15} /> <span>Add</span>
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
                  <span className="index-marker" aria-hidden="true">{String(workspace.grades.indexOf(grade) + 1).padStart(2, '0')}</span>
                  <span>{grade.name}</span>
                  <ChevronDown size={14} />
                </button>
                {grade.id===activeGrade?.id&&<button type="button" className="curriculum-manage" disabled={manageDisabled} onClick={()=>openManage({gradeId:grade.id})}>Manage grade <MoreHorizontal size={14}/></button>}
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
                            <span className="subject-index" aria-hidden="true">{String(grade.subjects.indexOf(subject) + 1).padStart(2, '0')}</span>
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
                            <button type="button" className="curriculum-manage" disabled={manageDisabled} onClick={()=>openManage({gradeId:grade.id,subjectId:subject.id})}>Manage subject <MoreHorizontal size={14}/></button>
                            {subject.lectures.map((lecture, index) => (
                              <button
                                type="button"
                                className={`lecture-link ${lecture.id === activeLecture?.id ? 'active' : ''}`}
                                key={lecture.id}
                                onClick={() => chooseLecture(lecture)}
                              >
                                <span className="lecture-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                                <span>{lecture.title}</span>
                              </button>
                            ))}
                            {activeLecture&&<button type="button" className="curriculum-manage" disabled={manageDisabled} onClick={()=>openManage({gradeId:grade.id,subjectId:subject.id,lectureId:activeLecture.id})}>Manage lecture <MoreHorizontal size={14}/></button>}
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

          {activeLecture && (
            <nav className="lecture-outline" aria-label="Lecture sections">
              <h2>In this lecture <span>{String(activeLecture.sections.length).padStart(2, '0')}</span></h2>
              {activeLecture.sections.map((section, index) => (
                <button
                  className={section.id === activeSection?.id ? 'outline-link active' : 'outline-link'}
                  key={section.id}
                  type="button"
                  aria-current={section.id === activeSection?.id ? 'location' : undefined}
                  onClick={() => navigateToSection(section.id)}
                >
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>{section.title || 'Untitled section'}</span>
                </button>
              ))}
            </nav>
          )}
          {!serverWorkspace&&saveState==='error'&&<div className="save-recovery-actions"><p>Autosave failed. Your changes are still in memory.</p><button type="button" className="cancel-button" onClick={()=>{setSaveState('saving');setSaveRetry(n=>n+1)}}>Retry save</button><button type="button" className="cancel-button" onClick={()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({format:'codnbots-workspace-backup',schemaVersion:'1.0',exportedAt:new Date().toISOString(),source:'browser-local',workspace},null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='codnbots-unsaved-workspace.json';link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000)}}>Download current workspace</button></div>}
          <div className="sidebar-spacer" />
          <div className="sidebar-footer"><span>{serverWorkspace?'Server workspace · explicit save':'Workspace stored in this browser.'}</span></div>
        </aside>

        <main className="main-workspace">
          <div className="canvas-toolbar">
            <div className="toolbar-leading">
              <span className="canvas-kicker">Lecture editor</span>
              <span className="toolbar-section-count">{activeLecture ? `${activeLecture.sections.length} sections` : 'No lecture selected'}</span>
            </div>
            <div className="toolbar-actions">
              <button className="toolbar-action studio-quick-create" type="button" onClick={startNewLecture}><Plus size={15} aria-hidden="true"/><span>New lecture</span></button>
              <button className="toolbar-action studio-lab-launch" type="button" disabled={!!serverWorkspace||navigationLocked} onClick={() => window.location.assign(labHref)}><Code2 size={15} aria-hidden="true"/><span>Block Lab</span></button>
              <button
                className="toolbar-action"
                type="button"
                aria-label="Open asset library"
                title="Asset library"
                disabled={!activeSection}
                onClick={openAssetLibrary}
              >
                <ImagePlus size={15} /> Asset library
              </button>
              <button
                className="toolbar-action"
                type="button"
                aria-label="Capture workspace"
                title="Capture workspace"
                disabled={!activeSection}
                onClick={captureWorkspace}
              >
                <Code2 size={15} /> Capture workspace
              </button>
              <button className="toolbar-action assistant-toggle" ref={draftsToggleRef} disabled={!!serverWorkspace&&!serverWorkspace.draftMode} type="button" aria-expanded={assistantOpen} aria-controls={assistantOpen?'drafting-desk':undefined} onClick={toggleDraftingDesk}>
                <BookOpen size={15} /> <span>Drafts</span>
              </button>
              <button className="export-button" type="button" onClick={exportLecture}>
                <Download size={15} /> Export lecture
              </button>
            </div>
            {activeLecture && activeLecture.sections.length > 0 && (
              <nav className="section-navigator" aria-label="Navigate lecture sections">
                <span className="section-navigator-label">Section</span>
                <button className="icon-button" type="button" aria-label="Previous section" title="Previous section" disabled={selectedSectionIndex <= 0} onClick={() => {
                  const previous = activeLecture.sections[selectedSectionIndex - 1]
                  if (previous) navigateToSection(previous.id)
                }}><ChevronLeft size={16} /></button>
                <select
                  aria-label="Jump to section"
                  value={activeSection?.id ?? ''}
                  onChange={(event) => navigateToSection(event.target.value)}
                >
                  {activeLecture.sections.map((section, index) => (
                    <option key={section.id} value={section.id}>{String(index + 1).padStart(2, '0')} — {section.title || 'Untitled section'}</option>
                  ))}
                </select>
                <button className="icon-button" type="button" aria-label="Next section" title="Next section" disabled={selectedSectionIndex < 0 || selectedSectionIndex >= activeLecture.sections.length - 1} onClick={() => {
                  const next = activeLecture.sections[selectedSectionIndex + 1]
                  if (next) navigateToSection(next.id)
                }}><ChevronRight size={16} /></button>
                <span className="section-navigator-count" aria-live="polite">{selectedSectionIndex + 1} / {activeLecture.sections.length}</span>
              </nav>
            )}
          </div>

          {notice && (
            <div className={`notice-banner ${saveState === 'error' ? 'notice-error' : ''}`} role="status">
              <span>{notice}</span>
              <button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}><X size={14} /></button>
            </div>
          )}

          <div className="canvas-scroll">
            <div className="canvas-inner">
              <div className={`lecture-heading ${showRoboticsIllustration ? 'has-field-study' : ''}`}>
                <div className="lecture-intro">
                  <div className="lecture-heading-overline">
                    <span className="grade-pill">{activeGrade?.name ?? 'Choose a grade'}</span>
                    <span className="overline-divider">/</span>
                    <span>{activeSubject?.name ?? 'Choose a subject'}</span>
                    <span className="overline-divider">/</span>
                    <span className="lecture-time">Lecture</span>
                  </div>
                  <h1>{activeLecture?.title ?? 'Create a lecture'}</h1>
                  {activeLecture && <p className="lecture-subtitle">{activeLecture.sections.length} sections · {currentBlockCount} blocks</p>}
                </div>
                {showRoboticsIllustration && (
                  <figure className="field-study">
                    <svg viewBox="0 0 420 300" role="img" aria-labelledby="field-study-title">
                      <title id="field-study-title">Original exploded axonometric concept of a wheeled educational robot, with chassis, controller and sensor</title>
                      <defs>
                        <pattern id="drawing-dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="#aba79b" /></pattern>
                        <pattern id="drawing-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v5" stroke="#9e9a8d" strokeWidth=".8" /></pattern>
                      </defs>
                      <rect width="420" height="300" fill="var(--drawing)" />
                      <rect x="16" y="16" width="388" height="268" fill="url(#drawing-dots)" />
                      <g fill="none" stroke="#9e9a8d" strokeWidth=".8">
                        <path d="M20 35V20h15m350 0h15v15M20 265v15h15m350 0h15v-15" />
                        <path d="M68 240 205 160l150 85M205 160V28" strokeDasharray="5 5" />
                        <path d="M86 252 195 289m-103-41-9 10m106 27 9 6M317 253l64-39m-58 44-9-8m63-31 7-8" />
                      </g>
                      <g stroke="#242622" strokeWidth="1.6" strokeLinejoin="round">
                        <ellipse cx="215" cy="244" rx="119" ry="32" fill="#d7d2c5" stroke="none" opacity=".75" />
                        <path d="m108 187 101-57 116 66-101 59z" fill="#b5b6aa" />
                        <path d="m108 187 116 68v12l-116-68z" fill="#8b8f83" />
                        <path d="m224 255 101-59v12l-101 59z" fill="#666e61" />
                        <path d="m132 184 77-43 91 52-77 45z" fill="url(#drawing-hatch)" />
                        <g fill="#242622">
                          <path d="M92 198c-12 7-10 27 1 35l9 6 14-9v-30l-10-7z" />
                          <path d="M169 241c-12 7-10 27 1 35l9 6 14-9v-30l-10-7z" />
                          <path d="M294 216c-12 7-10 27 1 35l9 6 14-9v-30l-10-7z" />
                          <path d="M335 189c-10 6-8 23 1 30l8 5 12-8v-26l-9-5z" />
                        </g>
                        <g fill="#e9e6db">
                          <ellipse cx="104" cy="217" rx="10" ry="17" transform="rotate(-28 104 217)" />
                          <ellipse cx="181" cy="260" rx="10" ry="17" transform="rotate(-28 181 260)" />
                          <ellipse cx="306" cy="235" rx="10" ry="17" transform="rotate(-28 306 235)" />
                          <ellipse cx="345" cy="203" rx="8" ry="14" transform="rotate(-28 345 203)" />
                        </g>
                        <g stroke="#54594d" strokeWidth=".9"><path d="m98 208 12 18m-16-10 20 3m61 32 12 18m-16-10 20 3m109-33 12 18m-16-10 20 3" /></g>
                        <g stroke="#747a6b" strokeDasharray="3 5" fill="none">
                          <path d="M120 174v-55M210 122V68M311 183v-55M224 236v-55" />
                        </g>
                        <path d="m120 119 89-51 102 60-89 51z" fill="#f7f4eb" />
                        <path d="m120 119 102 60v10l-102-60z" fill="#bfc1b4" />
                        <path d="m222 179 89-51v10l-89 51z" fill="#90998a" />
                        <path d="m146 119 62-35 76 44-62 35z" fill="#d3d8cd" />
                        <path d="m174 119 35-20 45 26-35 20z" fill="#2b342c" />
                        <path d="m187 119 22-12 30 18-21 12z" fill="#9da795" />
                        <g stroke="#f7f4eb" strokeWidth="1"><path d="m177 118 9 5m-4-8 9 5m-4-8 9 5m21 22 9-5m-4 8 9-5m-4 8 9-5" /></g>
                        <g fill="#e24727">
                          <path d="m274 129 20-11 8 5-20 12z" />
                          <path d="m285 134 17-10v8l-17 10z" />
                          <path d="m146 113 9-5 8 5-9 5z" />
                        </g>
                        <path d="m244 83 29-17 36 21-29 17z" fill="#dedfd2" />
                        <path d="m244 83 36 21v13l-36-21z" fill="#a4a99a" />
                        <path d="m280 104 29-17v13l-29 17z" fill="#434c40" />
                        <g fill="#f2d4a0"><ellipse cx="289" cy="102" rx="4" ry="5" transform="rotate(25 289 102)" /><ellipse cx="300" cy="96" rx="4" ry="5" transform="rotate(25 300 96)" /></g>
                        <path d="M271 112v26M304 101v26" fill="none" stroke="#747a6b" strokeDasharray="3 4" />
                      </g>
                      <g fill="none" stroke="#b23a21" strokeWidth="1.2"><path d="M302 86h56V58M177 115H65V91M307 233h51v29" /><circle cx="302" cy="86" r="2.5" fill="#b23a21" /><circle cx="177" cy="115" r="2.5" fill="#b23a21" /><circle cx="307" cy="233" r="2.5" fill="#b23a21" /></g>
                      <g fill="#373a31" fontFamily="ui-monospace, monospace" fontSize="9" fontWeight="600">
                        <text x="24" y="36">ASSEMBLY / EXPLODED</text>
                        <text x="24" y="87">02 / CONTROL</text>
                        <text x="324" y="51">01 / SENSOR</text>
                        <text x="321" y="274">03 / DRIVE</text>
                        <text x="24" y="273">NTS</text>
                      </g>
                    </svg>
                    <figcaption>
                      <span>PLATE A / ROVER ASSEMBLY</span>
                      <strong>Concept illustration · not to scale</strong>
                    </figcaption>
                  </figure>
                )}
                <div className="lecture-meta">
                  <span className="document-label">Teaching notes</span>
                  <span className="meta-spacer" />
                  <span className="block-count">{activeLecture?.sections.length ?? 0} sections / {currentBlockCount} blocks</span>
                </div>
              </div>

              {activeLecture ? (
                <div className="section-stack">
                  {activeLecture.sections.map((section, index) => (
                    <section
                      className={`lecture-section ${section.id === activeSection?.id ? 'selected-section' : ''}`}
                      key={section.id}
                      id={`lecture-section-${section.id}`}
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
                            <button type="button" className="icon-button" aria-label="Manage section" title="Rename, duplicate or delete section" disabled={manageDisabled} onClick={event=>{event.stopPropagation();if(activeGrade&&activeSubject&&activeLecture)openManage({gradeId:activeGrade.id,subjectId:activeSubject.id,lectureId:activeLecture.id,sectionId:section.id})}}><MoreHorizontal size={16}/></button>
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
                            {block.type === 'spacer' && <div className="spacer-block"><span>Space</span></div>}
                            {section.id === activeSection?.id && (
                              <div className="block-edit-actions">
                                <button type="button" aria-label="Move block up" title="Move up" disabled={section.blocks[0]?.id===block.id} onClick={()=>alterBlock(block.id,-1)}><ArrowUp size={13}/></button>
                                <button type="button" aria-label="Move block down" title="Move down" disabled={section.blocks.at(-1)?.id===block.id} onClick={()=>alterBlock(block.id,1)}><ArrowDown size={13}/></button>
                                <button type="button" aria-label="Duplicate block" title="Duplicate block" onClick={()=>alterBlock(block.id,'duplicate')}><Plus size={13}/></button>
                                <button type="button" aria-label="Remove block" title="Remove block" onClick={()=>deleteBlock(block.id)}><X size={14}/></button>
                              </div>
                            )}
                          </div>
                        ))}
                        {section.id === activeSection?.id && (
                          <div className="add-block-row" aria-label="Add content to this section">
                            <span className="block-insert-label">Add content</span>
                            <button className="add-block-button" type="button" onClick={() => addBlock('text')}><FilePlus2 size={16} /> Text</button>
                            <button className="add-block-button" type="button" onClick={() => addBlock('heading')}><BookOpen size={16} /> Heading</button>
                            <button className="add-block-button" type="button" onClick={openAssetLibrary}><ImagePlus size={16} /> Visual</button>
                            <button className="add-block-button" type="button" onClick={openSlideDesigner}><Plus size={16}/> Slide design</button>
                            <details className="layout-blocks">
                              <summary>Layout</summary>
                              <div className="layout-block-options">
                                <button type="button" onClick={() => addBlock('divider')}><MoreHorizontal size={15} /> Divider</button>
                                <button type="button" onClick={() => addBlock('spacer')}><ArrowDown size={15} /> Space</button>
                              </div>
                            </details>
                          </div>
                        )}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="empty-canvas">
                  <h2>{!activeGrade ? 'Start your curriculum' : !activeSubject ? 'Add a subject' : 'No lectures yet'}</h2>
                  <p>{!activeGrade ? 'Create a grade to organize teaching material.' : !activeSubject ? 'Choose a subject name to start organizing lectures.' : 'Create a lecture from a topic to start editing its sections.'}</p>
                  <button className="export-button" type="button" onClick={() => setDialog(!activeGrade ? 'grade' : !activeSubject ? 'subject' : 'lecture')}>
                    <Plus size={15} /> {!activeGrade ? 'Add grade' : !activeSubject ? 'Add subject' : 'Create lecture'}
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
                <span>END OF LECTURE</span>
                <span className="endnote-line" />
              </div>
              <footer className="canvas-footer">
                <span>CODNBOTS / FIELD STUDIO</span>
                <span>END OF WORKING COPY</span>
              </footer>
            </div>
          </div>
        </main>

        {assistantOpen ? (
          <aside id="drafting-desk" ref={draftingDeskRef} tabIndex={-1} className="assistant-panel" aria-label="Drafting desk">
            <div className="assistant-header">
              <div className="assistant-title-wrap">
                <div><span>SECTION WORKBENCH</span><strong>Drafting<br />desk.</strong></div>
              </div>
              <button className="icon-button" type="button" aria-label="Close AI panel" onClick={closeDraftingDesk}>
                <PanelRightClose size={17} />
              </button>
            </div>
            <details className="assistant-context context-inspector">
              <summary>Curriculum context</summary>
              <dl className="context-register">
                <dt>Grade</dt><dd>{activeGrade?.name ?? 'Not selected'}{activeGrade?.ageRange ? ` · ${activeGrade.ageRange}` : ''}</dd>
                <dt>Subject</dt><dd>{activeSubject?.name ?? 'Not selected'}</dd>
                <dt>Earlier lectures</dt><dd>{activeSubject ? getPreviousLectures(activeSubject, activeLecture?.id ?? '').length : 0}</dd>
                <dt>Section</dt><dd>{activeSection?.title ?? 'Not selected'}</dd>
              </dl>
            </details>
            <div className="assistant-focus">
              <div className="focus-label">Draft for</div>
              <strong>{activeSection?.title ?? 'Choose a section'}</strong>
              <span>{activeLecture?.title ?? 'Create a lecture to begin'}</span>
            </div>
            <div className="chat-log" aria-live="polite">
              {messages.map((message) => (
                <div className={`chat-message ${message.role}`} key={message.id}>
                  <div className="chat-bubble">
                    <span className="chat-role">{message.role === 'assistant' ? 'Drafting desk' : 'Your request'}{message.sectionTitle ? ` · ${message.sectionTitle}` : ''}</span>
                    <p>{message.content}</p>
                    {message.isDemo && <span className="demo-caption">Demo · no live model</span>}
                  </div>
                </div>
              ))}
              {isGenerating && (
                <div className="chat-message assistant">
                  <div className="chat-bubble thinking"><LoaderCircle size={14} className="spin" /> Generating draft…</div>
                </div>
              )}
            </div>
            {draft && (
              <div className="draft-actions">
                {draftTarget && !draftMatchesSection && (
                  <p className="draft-target-note" role="status">This draft belongs to “{draftTarget.sectionTitle}” in “{draftTarget.lectureTitle}”. Return to that section to insert it.</p>
                )}
                <button type="button" className="insert-draft-button" disabled={!draftMatchesSection||!!serverWorkspace&&(remoteBlocked||saveState!=='saved'||remoteBusy)} onClick={insertDraft}><Check size={14} /> Insert into canvas</button>
                <button type="button" className="regenerate-button" onClick={()=>{setDraft('');setDraftTarget(null);setPrompt('')}}>Discard draft</button>
                <button type="button" className="regenerate-button" disabled={!!serverWorkspace||isGenerating || !draftMatchesSection} onClick={() => {
                  setPrompt('Refine this draft to make it clearer and more engaging for this grade.')
                }}><RefreshCw size={13} /> Refine</button>
              </div>
            )}
            <div className="mobile-desk-return"><button type="button" onClick={()=>draftsToggleRef.current?.focus()}><ArrowUp size={15} aria-hidden="true"/> Return to lecture controls</button></div>
            <div className="prompt-area">
              <form className="prompt-form" onSubmit={requestDraft}>
                <label className="prompt-label" htmlFor="ai-prompt">Draft instructions</label>
                <textarea
                  id="ai-prompt"
                  placeholder="Describe what this section should explain."
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  rows={3}
                />
                <div className="prompt-controls">
                  <span className={`ai-mode ${apiMode}`}>
                    <span /> {apiMode === 'ai' ? 'Live AI' : apiMode === 'offline' ? 'Offline' : 'Demo mode'}
                  </span>
                  <button className="send-prompt" type="submit" disabled={!prompt.trim() || isGenerating || !activeSection || !!serverWorkspace&&(saveState!=='saved'||remoteBusy||remoteBlocked)} aria-label="Generate draft">
                    {isGenerating ? <LoaderCircle size={15} className="spin" /> : <>Draft <Send size={14} /></>}
                  </button>
                </div>
              </form>
              <p className="ai-disclaimer">{serverWorkspace?'Save first. Only saved text from this workspace is sent to its configured drafting provider. Review before inserting.':'Review drafts before inserting.'}</p>
            </div>
          </aside>
        ) : null}
      </div>

      {!assetPickerOpen && <>
      <input ref={imageInputRef} className="hidden-input" type="file" accept="image/*" onChange={(event) => handleMediaInput(event, 'image')} />
      <input ref={snippetInputRef} className="hidden-input" type="file" accept="image/*" onChange={(event) => handleMediaInput(event, 'snippet')} />
      </>}

      {manage&&managed&&<ModalSurface labelId="manage-title" onDismiss={()=>setManage(null)}>
        <form className="modal-card" onSubmit={e=>{e.preventDefault();applyManage({kind:'rename',name:manageName,detail:manageDetail,scope:manageScope})}}>
          <span className="modal-eyebrow">Curriculum management</span><h2 id="manage-title">Manage {manageKind}</h2>
          <p>{managed.name}</p>
          <label className="modal-field"><span>Name</span><input data-initial-focus value={manageName} maxLength={160} onChange={e=>setManageName(e.target.value)} required/></label>
          {manageKind==='grade'&&<><label className="modal-field"><span>Age range</span><input value={manageDetail} onChange={e=>setManageDetail(e.target.value)}/></label><label className="modal-field"><span>Learning scope</span><textarea value={manageScope} onChange={e=>setManageScope(e.target.value)}/></label></>}
          {manageKind==='subject'&&<label className="modal-field"><span>Description</span><textarea value={manageDetail} onChange={e=>setManageDetail(e.target.value)}/></label>}
          {manageError&&<p role="alert">{manageError}</p>}
          <div className="modal-actions"><button className="cancel-button" type="button" onClick={()=>setManage(null)}>Cancel</button><button className="export-button" type="submit" disabled={!manageName.trim()}>Save changes</button></div>
          <div className="manage-extra"><button type="button" className="cancel-button" onClick={()=>applyManage({kind:'duplicate'})}>Duplicate {manageKind}</button>
          {!confirmDelete?<button type="button" className="danger-action" onClick={()=>setConfirmDelete(true)}>Delete {manageKind}</button>:<div className="manage-confirm"><p><strong>Permanently delete “{managed.name}”?</strong> {manageKind==='grade'?'All subjects, lectures and sections in this grade will be removed.':manageKind==='subject'?'All lectures and sections in this subject will be removed.':manageKind==='lecture'?'All sections and content in this lecture will be removed.':'All blocks in this section will be removed.'} Saved library visuals are kept. Download a workspace backup first if needed.</p><button type="button" className="cancel-button" onClick={()=>setConfirmDelete(false)}>Keep item</button><button type="button" className="danger-action" onClick={()=>applyManage({kind:'delete'})}>Confirm deletion</button></div>}</div>
        </form>
      </ModalSurface>}

      {dialog && (
        <ModalSurface key={dialog} labelId="create-title" onDismiss={dismissCreate}>
          <form className="modal-card" onSubmit={submitCreate}>
            <button className="modal-close icon-button" type="button" aria-label="Close" onClick={dismissCreate}><X size={17} /></button>
            <span className="modal-eyebrow">{dialog === 'grade' ? 'Curriculum' : dialog === 'subject' ? activeGrade?.name : `${activeGrade?.name ?? 'Grade'} / ${activeSubject?.name ?? 'Subject'}`}</span>
            <h2 id="create-title">{dialog === 'lecture' ? 'New lecture' : dialog === 'subject' ? 'New subject' : 'New grade'}</h2>
            <p>{dialog === 'lecture' ? 'Enter a topic. We’ll create an editable lesson outline without generating its content.' : dialog === 'subject' ? 'Organize lectures under a subject.' : 'Organize subjects by learner grade.'}</p>
            {guidedCreate && <p className="create-guide">{dialog === 'grade' ? 'Step 1: create a grade. Next, create its subject and lecture.' : dialog === 'subject' ? 'Next: create a subject in '+(activeGrade?.name ?? 'this grade')+'. Then enter a lecture topic.' : 'Creating in '+(activeGrade?.name ?? 'Grade')+' / '+(activeSubject?.name ?? 'Subject')+'. To change the destination, cancel and select another subject in the curriculum.'}</p>}
            <label className="modal-field">
              <span>{dialog === 'lecture' ? 'Lecture topic' : dialog === 'subject' ? 'Subject name' : 'Grade name'}</span>
              <input data-initial-focus value={formName} onChange={(event) => setFormName(event.target.value)} placeholder={dialog === 'lecture' ? 'e.g. Build a robot that senses its world' : dialog === 'subject' ? 'e.g. Robotics' : 'e.g. Grade 9'} required />
            </label>
            {dialog !== 'lecture' && (
              <label className="modal-field">
                <span>{dialog === 'grade' ? 'Age range' : 'Subject description'} <small>(optional)</small></span>
                <input value={formDetail} onChange={(event) => setFormDetail(event.target.value)} placeholder={dialog === 'grade' ? 'e.g. 14–15 years' : 'A short subject description'} />
              </label>
            )}
            <div className="modal-actions">
              <button type="button" className="cancel-button" onClick={dismissCreate}>Cancel</button>
              <button type="submit" className="export-button" disabled={!formName.trim()}>{dialog === 'lecture' ? 'Create lecture' : dialog === 'subject' ? 'Add subject' : 'Add grade'}</button>
            </div>
          </form>
        </ModalSurface>
      )}

      {assetPickerOpen && (
        <ModalSurface labelId="assets-title" onDismiss={() => setAssetPickerOpen(false)}>
          <div className="asset-modal">
            <div className="asset-modal-header">
              <div><span className="modal-eyebrow">Lecture media</span><h2 id="assets-title">Asset library</h2><p>Insert an image or a static workspace capture into your lecture.</p></div>
              <button className="icon-button" type="button" aria-label="Close asset library" onClick={() => setAssetPickerOpen(false)}><X size={18} /></button>
            </div>
            <div className="asset-destination"><span>Insert into</span><strong>{activeSection?.title ?? 'No section selected'}</strong></div>
            <div className="asset-source-list">
              <button type="button" className="asset-source" disabled={!activeSection} onClick={() => imageInputRef.current?.click()}>
                <ImagePlus size={22} /><span><strong>Upload image</strong><small>Photos, diagrams or illustrations</small></span><ChevronRight size={16} />
              </button>
              <button type="button" className="asset-source" disabled={!activeSection} onClick={captureWorkspace}>
                <Code2 size={22} /><span><strong>Capture workspace</strong><small>Take a static image of an open robotics or coding workspace</small></span><ChevronRight size={16} />
              </button>
              <button type="button" className="asset-source" disabled={!activeSection} onClick={() => snippetInputRef.current?.click()}>
                <FileImage size={22} /><span><strong>Upload workspace screenshot</strong><small>Use an existing screenshot as a build-stage illustration</small></span><ChevronRight size={16} />
              </button>
              <button type="button" className="asset-source" disabled={!!serverWorkspace||!activeSection || plateBusy || saveState === 'error'} onClick={loadProgramSnapshots}>
                <Code2 size={22} /><span><strong>Saved Block Lab program</strong><small>Preview a static snapshot of your saved blocks and simulated path</small></span><ChevronRight size={16} />
              </button>
            </div>
            {snapshotError && <p className="asset-feedback" role="alert">{snapshotError}</p>}
            {programSnapshot && <section className="program-snapshot-preview" aria-label="Block Lab snapshot preview">
              <div className="asset-library-heading"><h3>Saved program preview</h3><span>{snapshotIndex+1} / {programSnapshots.length}</span></div>
              <p>Shows the program at the time you loaded this preview. Only a static image and caption will be inserted.</p>
              {programSnapshots.length > 1 && <label className="asset-search">Program page<select aria-label="Program page" value={snapshotIndex} disabled={plateBusy} onChange={event=>setSnapshotIndex(Number(event.target.value))}>{programSnapshots.map((_,i)=><option key={i} value={i}>Page {i+1} of {programSnapshots.length}</option>)}</select></label>}
              <img src={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(programSnapshot.svg)} alt={programSnapshot.caption}/>
              <button type="button" className="export-button" disabled={plateBusy || !activeSection || saveState === 'error'} onClick={()=>void insertProgramSnapshot(programSnapshot)}>{plateBusy ? 'Preparing…' : 'Insert program snapshot'}</button>
            </section>}
            {notice && <p className="asset-feedback" role="status">{notice}</p>}
            <LectureDesignPanel initialOpen={designOpen} busy={!activeSection||plateBusy||saveState==='error'} onGraphic={(svg,caption)=>void insertDesignedGraphic(svg,caption)} onSection={insertLessonComponent}/>
            <div className="asset-library-heading"><h3>Robotics component reference</h3><span>{visiblePlates.length} / {roboticsPlates.length}</span></div>
            <p className="plate-description">Choose a concept diagram to insert. These are generic illustrations, not kit-specific build instructions.</p>
            <div className="plate-filters">
              <label className="asset-search">Search robotics diagrams<input type="search" value={plateQuery} onChange={(event) => setPlateQuery(event.target.value)} placeholder="e.g. servo, gear or sensor" /></label>
              <label className="asset-search">Category<select aria-label="Category" value={plateCategory} onChange={(event) => setPlateCategory(event.target.value as PlateCategory | 'All')}>
                <option value="All">All categories</option>
                {plateCategories.map(category => <option key={category}>{category}</option>)}
              </select></label>
            </div>
            {visiblePlates.length === 0 && <p className="asset-empty" role="status">No matching robotics diagrams. Try another term or category.</p>}
            <div className="plate-grid">
              {visiblePlates.map((plate) => (
                <button className="plate-card" key={plate.id} type="button" disabled={!activeSection || plateBusy} onClick={() => void insertPlate(plate)}>
                  <img src={platePreview(plate)} alt={plate.alt} />
                  <span><small className="plate-category">{plate.category}</small><strong>{plate.title}</strong><span className="plate-insert">{plateBusy ? 'Preparing…' : 'Insert diagram'} <Plus size={13} /></span></span>
                </button>
              ))}
            </div>
            <div className="asset-library-heading"><h3>Saved visuals</h3><span>{workspace.mediaAssets.length}</span></div>
            {workspace.mediaAssets.length > 0 ? (
              <>
                <label className="asset-search">Find a saved visual<input type="search" value={assetQuery} onChange={(event) => setAssetQuery(event.target.value)} placeholder="Search by filename or type" /></label>
                <div className="asset-grid">
                  {workspace.mediaAssets.filter((asset) => `${asset.name} ${asset.kind === 'snippet' ? 'workspace snapshot screenshot' : 'image'}`.toLowerCase().includes(assetQuery.trim().toLowerCase())).map((asset) => (
                    <div key={asset.id} className="saved-asset-entry"><button className="asset-card" type="button" disabled={!activeSection} onClick={() => insertAsset(asset)}>
                      <img src={asset.src} alt="" />
                      <span>{asset.name}</span>
                      <small>{asset.kind === 'snippet' ? 'Workspace snapshot' : 'Image'}</small>
                      <span className="asset-insert-label">Insert <Plus size={12} /></span>
                    </button><button className="remove-saved-asset" type="button" aria-label={'Remove saved visual '+asset.name} onClick={()=>{if(!window.confirm('Remove this saved visual from the library? Images already inserted into lectures will remain.'))return;setSaveState('saving');setWorkspace(w=>({...w,mediaAssets:w.mediaAssets.filter(item=>item.id!==asset.id)}))}}>Remove saved copy</button></div>
                  ))}
                </div>
                {!workspace.mediaAssets.some((asset) => `${asset.name} ${asset.kind === 'snippet' ? 'workspace snapshot screenshot' : 'image'}`.toLowerCase().includes(assetQuery.trim().toLowerCase())) && <p className="asset-empty">No matching visuals. Try another search.</p>}
              </>
            ) : (
              <p className="asset-empty">No saved visuals yet. Add an image or capture a workspace to start your library.</p>
            )}
            <input ref={imageInputRef} className="hidden-input" type="file" accept="image/*" onChange={(event) => handleMediaInput(event, 'image')} />
            <input ref={snippetInputRef} className="hidden-input" type="file" accept="image/*" onChange={(event) => handleMediaInput(event, 'snippet')} />
          </div>
        </ModalSurface>
      )}

     </div>
  )
}

export default App
