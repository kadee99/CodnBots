import { ApplicationNav } from './ApplicationNav'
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

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(date) : 'Date unavailable'
}

export function WorkspaceDashboard() {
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
      setBackupNotice('Could not prepare a backup. Your browser storage has not been changed.')
    }
  }

  return (
    <div className="welcome-page workspace-dashboard">
      <a className="welcome-skip" href="#workspace-main">Skip to content</a>
      <header className="welcome-header">
        <a className="welcome-wordmark" href="/welcome" aria-label="CodnBots welcome">
          <span className="welcome-mark" aria-hidden="true"><span/><span/><span/></span>
          <span>CODNBOTS <small>FIELD STUDIO</small></span>
        </a>
        <ApplicationNav current="workspace" studioUnavailable={loaded.error}/>
      </header>
      <main id="workspace-main" tabIndex={-1}>
        <section className="workspace-intro">
          <div><p className="welcome-kicker"><span/> LOCAL WORKSPACE / CURRICULUM INDEX</p><h1>Your workspace<span>.</span></h1><p>Find a lecture, continue a lesson, or open Studio to organize your curriculum.</p></div>
          {!loaded.error && <div className="workspace-quick-actions"><a className="welcome-primary" href="/studio?new=1">Create new lecture <ArrowRight size={20} aria-hidden="true"/></a><a className="welcome-overview-link" href="/studio">Open Studio</a><a className="welcome-overview-link" href="/block-lab">Build a robot program</a><a className="welcome-overview-link" href="/account">Account access</a></div>}
        </section>
        {overview ? <>
          <dl className="workspace-stats" aria-label="Workspace totals">
            <div><dt>Grades <Layers3 size={18} aria-hidden="true"/></dt><dd>{overview.grades.length}</dd></div>
            <div><dt>Subjects <BookOpen size={18} aria-hidden="true"/></dt><dd>{overview.subjectCount}</dd></div>
            <div><dt>Lectures <BookOpen size={18} aria-hidden="true"/></dt><dd>{overview.entries.length}</dd></div>
            <div><dt>Saved visuals <FileImage size={18} aria-hidden="true"/></dt><dd>{overview.mediaCount}</dd></div>
          </dl>
          <section className="workspace-index" aria-labelledby="lecture-index-title">
            <div className="workspace-index-head"><div><p className="welcome-kicker">01 / CURRICULUM</p><h2 id="lecture-index-title">Lecture index</h2></div><p role="status">{matches.length} of {overview.entries.length} lectures · Recent first</p></div>
            <div className="workspace-filters">
              <label>Search lectures<span className="workspace-search"><Search size={17} aria-hidden="true"/><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Title, subject or grade"/></span></label>
              <label>Grade<select aria-label="Grade" value={grade} onChange={event => setGrade(event.target.value)}><option value="">All grades</option>{overview.grades.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
            </div>
            {matches.length ? <ul className="workspace-lecture-list">
              {matches.map((entry, index) => <li key={lectureHref(entry)}><a href={lectureHref(entry)}>
                <span className="workspace-lecture-no">{String(index + 1).padStart(2, '0')}</span>
                <span className="workspace-lecture-copy"><small>{entry.gradeName} / {entry.subjectName}</small><strong>{entry.title || 'Untitled lecture'}</strong></span>
                <span className="workspace-lecture-meta"><span>{entry.sectionCount} {entry.sectionCount === 1 ? 'section' : 'sections'}</span><span>{formatDate(entry.updatedAt)}</span></span>
                <ArrowRight size={21} aria-hidden="true"/>
              </a></li>)}
            </ul> : <div className="workspace-empty">
              <h3>{overview.entries.length ? 'No matching lectures.' : 'No lectures yet.'}</h3>
              <p>{overview.entries.length ? 'Try another search or grade.' : 'Open Studio to create your first grade, subject and lecture.'}</p>
              {overview.entries.length ? <button type="button" onClick={() => { setQuery(''); setGrade('') }}>Clear filters</button> : <a href="/studio">Open Studio <ArrowRight size={17} aria-hidden="true"/></a>}
            </div>}
          </section>
        </> : <section className="workspace-error" role="alert"><h2>Workspace unavailable.</h2><p>Saved data could not be read safely. This dashboard has not changed it. Do not reset browser storage; preserve a copy and resolve recovery before opening the editor.</p><a href="/welcome">Return to welcome <ArrowRight size={17} aria-hidden="true"/></a></section>}
        <section className="workspace-backup" aria-labelledby="lab-link-title"><div><p className="welcome-kicker">ROBOTICS / EXPERIMENT 01</p><h2 id="lab-link-title">Build a robot program.</h2><p>Arrange command blocks and test their behavior in the virtual grid.</p></div><a className="welcome-primary" href="/block-lab">Open Block Lab <ArrowRight size={18}/></a></section>
        <section className="workspace-backup" aria-labelledby="workspace-backup-title">
          <div><p className="welcome-kicker">02 / PORTABLE DATA</p><h2 id="workspace-backup-title">Keep a local copy.</h2><p>{loaded.error ? 'Preserve the exact stored text without attempting to repair it.' : 'Download all saved grades, subjects, lectures and embedded visuals in one versioned JSON file.'} This file may contain private lesson content. Keep it secure. No upload or restore is performed.</p></div>
          <button type="button" className="workspace-backup-button" onClick={downloadBackup}>{loaded.error ? 'Download raw saved data' : 'Download workspace backup'} <Download size={18} aria-hidden="true"/></button>
          {backupNotice && <p className="workspace-backup-notice" role="status">{backupNotice}</p>}
        </section>
        <section className="workspace-backup" aria-labelledby="backup-preview-title">
          <div><p className="welcome-kicker">03 / BACKUP INSPECTION</p><h2 id="backup-preview-title">Inspect a backup.</h2><p>Choose a previously downloaded workspace JSON (up to 24 MiB). The file is read only in this browser; no content is restored, rendered or uploaded. This checks structure, not authenticity or production import compatibility.</p></div>
          <label className="workspace-inspect-file">Choose backup file<input type="file" accept=".json,application/json" aria-label="Choose backup file" onChange={inspectFile}/></label>
          {inspecting && <p className="workspace-backup-notice" role="status">Reading backup…</p>}
          {inspectionError && <p className="workspace-backup-notice workspace-inspection-error" role="alert">{inspectionError} Current workspace unchanged.</p>}
          {inspection && <div className="workspace-inspection" aria-label="Backup preview">
            <h3 role="status">Backup structure readable</h3>
            <p>{inspection.source === 'starter-sample' ? 'Starter sample' : 'Browser-local backup'} · {formatDate(inspection.exportedAt)}</p>
            <dl>{([['Grades', inspection.grades], ['Subjects', inspection.subjects], ['Lectures', inspection.lectures], ['Sections', inspection.sections], ['Blocks', inspection.blocks], ['Saved visuals', inspection.visuals]] as const).map(([name, count]) => <div key={name}><dt>{name}</dt><dd>{count}</dd></div>)}</dl>
            <p>{inspection.overlappingLectures === null ? 'Current workspace overlap could not be determined.' : inspection.overlappingLectures + ' lecture IDs overlap with the current hierarchy. No data will be overwritten.'}</p>
            {inspection.externalOrUnsupportedVisuals > 0 && <p role="status">Review required: {inspection.externalOrUnsupportedVisuals} visual references are missing or outside the supported inline image format. No images were loaded.</p>}
            <button type="button" className="workspace-backup-button" onClick={clearInspection}>Clear preview</button>
          </div>}
        </section>
        <aside className="welcome-boundary" aria-label="Local storage limitations"><strong>Local preview</strong><p>This index reads browser-local curriculum data. Sample lectures appear in a new browser; no account, shared storage or production permissions are connected.</p></aside>
      </main>
      <footer className="welcome-footer"><span>CODNBOTS / FIELD STUDIO</span><span>CURRICULUM INDEX · LOCAL PREVIEW</span></footer>
    </div>
  )
}
