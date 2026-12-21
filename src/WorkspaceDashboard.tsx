import { DisplayControls } from './Language'
import { useLocale } from './locale'
import { ApplicationNav } from './ApplicationNav'
import { BrandLogo } from './BrandLogo'
import { useRef, useState, type ChangeEvent } from 'react'
import { ArrowRight, BookOpen, Layers3, Search, FileImage, Download } from 'lucide-react'
import { loadWorkspace, STORAGE_KEY } from './storage'
import { createWorkspaceBackup, inspectWorkspaceBackup, MAX_BACKUP_PREVIEW_BYTES, type BackupPreview } from './workspace-backup'
import { filterLectures, lectureHref, summarizeWorkspace } from './workspace-overview'
import './welcome.css'
import './workspace-dashboard.css'

function readOverview() {
  try {
    if (localStorage.getItem(STORAGE_KEY) === '') throw new Error('Saved workspace is unreadable.')
    return { overview: summarizeWorkspace(loadWorkspace()), error: false }
  } catch {
    return { overview: null, error: true }
  }
}

function formatDate(value: string, language: string) {
  const date = new Date(value)
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(date) : 'Date unavailable'
}

export function WorkspaceDashboard() {
  const { t, language } = useLocale()
  const [loaded] = useState(readOverview)
  const [query, setQuery] = useState('')
  const [grade, setGrade] = useState('')
  const [backupNotice, setBackupNotice] = useState('')
  const [inspection, setInspection] = useState<BackupPreview | null>(null)
  const [inspectionError, setInspectionError] = useState('')
  const [inspecting, setInspecting] = useState(false)
  const inspectionRequest = useRef(0)
  const overview = loaded.overview
  const matches = overview ? filterLectures(overview.entries, query, grade) : []
  async function inspectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    const request = ++inspectionRequest.current
    setInspection(null)
    setInspectionError('')
    setInspecting(false)
    if (!file) return
    if (file.size > MAX_BACKUP_PREVIEW_BYTES) {
      setInspectionError('Choose a backup smaller than 24 MiB.')
      return
    }
    setInspecting(true)
    try {
      const text = await file.text()
      let current: unknown = null
      try { current = loadWorkspace() } catch { /* Overlap is unknown. */ }
      const result = inspectWorkspaceBackup(text, current)
      if (request === inspectionRequest.current) setInspection(result)
    } catch (error) {
      if (request === inspectionRequest.current) setInspectionError(error instanceof Error ? error.message : 'The file could not be read.')
    } finally {
      if (request === inspectionRequest.current) setInspecting(false)
    }
  }

  function clearInspection() {
    inspectionRequest.current++
    setInspection(null)
    setInspectionError('')
    setInspecting(false)
  }

  function downloadBackup() {
    try {
      const file = createWorkspaceBackup(localStorage)
      const url = URL.createObjectURL(new Blob([file.content], { type: file.mimeType }))
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = file.filename
      document.body.append(anchor)
      try {
        anchor.click()
        setBackupNotice(file.raw ? 'Raw data download requested. Keep this file private; it is not a validated backup.' : 'Backup download requested. Keep this file private.')
      } finally {
        anchor.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
    } catch {
      setBackupNotice(t('Could not prepare a backup. Your browser storage has not been changed.'))
    }
  }

  return (
    <div className="welcome-page workspace-dashboard">
      <a className="welcome-skip" href="#workspace-main">{t("Skip to content")}</a>
      <header className="welcome-header">
        <a className="welcome-wordmark" href="/welcome" aria-label={t("CodnBots welcome")}>
          <BrandLogo className="welcome-mark-image" alt="" />
          <span>CODNBOTS <small>{t("FIELD STUDIO")}</small></span>
        </a>
        <ApplicationNav current="workspace" studioUnavailable={loaded.error}/>
        <DisplayControls />
      </header>
      <main id="workspace-main" tabIndex={-1}>
        <section className="workspace-intro">
          <div><p className="welcome-kicker"><span/> {t("LOCAL WORKSPACE / CURRICULUM INDEX")}</p><h1>{t("Your workspace")}<span>.</span></h1><p>{t("Find a lecture, continue a lesson, or open Studio to organize your curriculum.")}</p></div>
          {!loaded.error && <div className="workspace-quick-actions"><a className="welcome-primary" href="/studio?new=1">{t("Create new lecture")} <ArrowRight size={20} aria-hidden="true"/></a><a className="welcome-overview-link" href="/studio">{t("Open Studio")}</a><a className="welcome-overview-link" href="/block-lab">{t("Build a robot program")}</a><a className="welcome-overview-link" href="/account">{t("Account access")}</a></div>}
        </section>
        {overview ? <>
          <dl className="workspace-stats" aria-label={t("Workspace totals")}>
            <div><dt>{t("Grades")} <Layers3 size={18} aria-hidden="true"/></dt><dd>{overview.grades.length}</dd></div>
            <div><dt>{t("Subjects")} <BookOpen size={18} aria-hidden="true"/></dt><dd>{overview.subjectCount}</dd></div>
            <div><dt>{t("Lectures")} <BookOpen size={18} aria-hidden="true"/></dt><dd>{overview.entries.length}</dd></div>
            <div><dt>{t("Saved visuals")} <FileImage size={18} aria-hidden="true"/></dt><dd>{overview.mediaCount}</dd></div>
          </dl>
          <section className="workspace-index" aria-labelledby="lecture-index-title">
            <div className="workspace-index-head"><div><p className="welcome-kicker">{t("01 / CURRICULUM")}</p><h2 id="lecture-index-title">{t("Lecture index")}</h2></div><p role="status">{matches.length} {t("of")} {overview.entries.length} {t("lectures · Recent first")}</p></div>
            <div className="workspace-filters">
              <label>{t("Search lectures")}<span className="workspace-search"><Search size={17} aria-hidden="true"/><input dir="auto" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t("Title, subject or grade")}/></span></label>
              <label>{t("Grade")}<select aria-label={t("Grade")} value={grade} onChange={event => setGrade(event.target.value)}><option value="">{t("All grades")}</option>{overview.grades.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
            </div>
            {matches.length ? <ul className="workspace-lecture-list">
              {matches.map((entry, index) => <li key={lectureHref(entry)}><a href={lectureHref(entry)}>
                <span className="workspace-lecture-no">{String(index + 1).padStart(2, '0')}</span>
                <span className="workspace-lecture-copy"><small>{entry.gradeName} / {entry.subjectName}</small><strong>{entry.title || t('Untitled lecture')}</strong></span>
                <span className="workspace-lecture-meta"><span>{entry.sectionCount} {t(entry.sectionCount === 1 ? 'section' : 'sections')}</span><span>{t(formatDate(entry.updatedAt, language))}</span></span>
                <ArrowRight size={21} aria-hidden="true"/>
              </a></li>)}
            </ul> : <div className="workspace-empty">
              <h3>{overview.entries.length ? t('No matching lectures.') : t('No lectures yet.')}</h3>
              <p>{overview.entries.length ? t('Try another search or grade.') : t('Open Studio to create your first grade, subject and lecture.')}</p>
              {overview.entries.length ? <button type="button" onClick={() => { setQuery(''); setGrade('') }}>{t("Clear filters")}</button> : <a href="/studio">{t("Open Studio")} <ArrowRight size={17} aria-hidden="true"/></a>}
            </div>}
          </section>
        </> : <section className="workspace-error" role="alert"><h2>Workspace unavailable.</h2><p>{t("Saved data could not be read safely. This dashboard has not changed it. Do not reset browser storage; preserve a copy and resolve recovery before opening the editor.")}</p><a href="/welcome">{t("Return to welcome")} <ArrowRight size={17} aria-hidden="true"/></a></section>}
        <section className="workspace-backup" aria-labelledby="lab-link-title"><div><p className="welcome-kicker">{t("ROBOTICS / EXPERIMENT 01")}</p><h2 id="lab-link-title">{t("Build a robot program.")}</h2><p>{t("Arrange command blocks and test their behavior in the virtual grid.")}</p></div><a className="welcome-primary" href="/block-lab">{t("Open Block Lab")} <ArrowRight size={18}/></a></section>
        <section className="workspace-backup" aria-labelledby="workspace-backup-title">
          <div><p className="welcome-kicker">{t("02 / PORTABLE DATA")}</p><h2 id="workspace-backup-title">{t("Keep a local copy.")}</h2><p>{loaded.error ? t('Preserve the exact stored text without attempting to repair it.') : t('Download all saved grades, subjects, lectures and embedded visuals in one versioned JSON file.')} {t("This file may contain private lesson content. Keep it secure. No upload or restore is performed.")}</p></div>
          <button type="button" className="workspace-backup-button" onClick={downloadBackup}>{loaded.error ? t('Download raw saved data') : t('Download workspace backup')} <Download size={18} aria-hidden="true"/></button>
          {backupNotice && <p className="workspace-backup-notice" role="status">{t(backupNotice)}</p>}
        </section>
        <section className="workspace-backup" aria-labelledby="backup-preview-title">
          <div><p className="welcome-kicker">{t("03 / BACKUP INSPECTION")}</p><h2 id="backup-preview-title">{t("Inspect a backup.")}</h2><p>{t("Choose a previously downloaded workspace JSON (up to 24 MiB). The file is read only in this browser; no content is restored, rendered or uploaded. This checks structure, not authenticity or production import compatibility.")}</p></div>
          <label className="workspace-inspect-file">{t("Choose backup file")}<input type="file" accept=".json,application/json" aria-label={t("Choose backup file")} onChange={inspectFile}/></label>
          {inspecting && <p className="workspace-backup-notice" role="status">{t("Reading backup…")}</p>}
          {inspectionError && <p className="workspace-backup-notice workspace-inspection-error" role="alert">{t(inspectionError)} {t("Current workspace unchanged.")}</p>}
          {inspection && <div className="workspace-inspection" aria-label={t("Backup preview")}>
            <h3 role="status">{t("Backup structure readable")}</h3>
            <p>{inspection.source === 'starter-sample' ? t('Starter sample') : t('Browser-local backup')} · {t(formatDate(inspection.exportedAt, language))}</p>
            <dl>{([[t('Grades'), inspection.grades], [t('Subjects'), inspection.subjects], [t('Lectures'), inspection.lectures], [t('Sections'), inspection.sections], [t('Blocks'), inspection.blocks], [t('Saved visuals'), inspection.visuals]] as const).map(([name, count]) => <div key={name}><dt>{name}</dt><dd>{count}</dd></div>)}</dl>
            <p>{inspection.overlappingLectures === null ? t('Current workspace overlap could not be determined.') : inspection.overlappingLectures + t(' lecture IDs overlap with the current hierarchy. No data will be overwritten.')}</p>
            {inspection.externalOrUnsupportedVisuals > 0 && <p role="status">{t("Review required:")} {inspection.externalOrUnsupportedVisuals} {t("visual references are missing or outside the supported inline image format. No images were loaded.")}</p>}
            <button type="button" className="workspace-backup-button" onClick={clearInspection}>{t("Clear preview")}</button>
          </div>}
        </section>
        <aside className="welcome-boundary" aria-label={t("Local storage limitations")}><strong>{t("Local preview")}</strong><p>{t("This index reads browser-local curriculum data. Sample lectures appear in a new browser; no account, shared storage or production permissions are connected.")}</p></aside>
      </main>
      <footer className="welcome-footer"><span>{t("CODNBOTS / FIELD STUDIO")}</span><span>{t("CURRICULUM INDEX · LOCAL PREVIEW")}</span></footer>
    </div>
  )
}
