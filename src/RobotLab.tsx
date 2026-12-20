import { ArenaDesigner } from './ArenaDesigner'
import { presets } from './robot-presets'
import { ApplicationNav } from './ApplicationNav'
import { exactLectureDestination, lectureDestinationHref, summarizeWorkspace } from './workspace-overview'
import { loadWorkspace } from './storage'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ArrowRight, Download, Play, Square, RotateCcw } from 'lucide-react'
import { commands, exampleProgram, simulate, arenas, getArena, missionResult, hasAmount, isGroup, defaultCustomArena, type CustomArena, type ArenaId, type RobotBlock, type Command, type Frame } from './robot-program'
import { MAX_PROGRAM_BYTES, PROGRAM_KEY, parseProgramDocument, readSavedProgram, saveProgram, serializeProgram } from './robot-program-storage'
import './robot-lab.css'

export function RobotLab() {
  const [initial] = useState(() => {
    try { return { ...readSavedProgram(localStorage), issue: '' } }
    catch { return { raw: null, blocks: exampleProgram(), arenaId: undefined, customArena: undefined, issue: 'Saved program unavailable. Its original data has not been changed.' } }
  })
  const [blocks, setBlocks] = useState<RobotBlock[]>(initial.blocks)
  const [arenaId, setArenaId] = useState<ArenaId>(initial.arenaId ?? 'practice')
  const [customArena,setCustomArena]=useState<CustomArena>(initial.customArena ?? defaultCustomArena())
  const [designer,setDesigner]=useState(false)
  const [hasCustom,setHasCustom]=useState(initial.arenaId==='custom')
  const [presetId,setPresetId]=useState('square')
  const arena = getArena(arenaId,customArena)
  const {start:START,obstacles:OBSTACLES,size:GRID_SIZE} = arena
  const cell = 350 / GRID_SIZE
  const [speed,setSpeed] = useState(320)
  const [savedRaw, setSavedRaw] = useState(initial.raw)
  const [baseline, setBaseline] = useState(() => serializeProgram(initial.blocks, initial.arenaId, initial.customArena))
  const [storageNotice, setStorageNotice] = useState(initial.issue)
  const [importNotice, setImportNotice] = useState('')
  const [pending, setPending] = useState<ReturnType<typeof parseProgramDocument> | null>(null)
  const [reading, setReading] = useState(false)
  const importRequest = useRef(0)
  const dirty = serializeProgram(blocks, arenaId, customArena) !== baseline
  const leavingAfterSave = useRef(false)
  const [returnTarget] = useState(() => {
    try {
      const workspace = loadWorkspace()
      summarizeWorkspace(workspace)
      return exactLectureDestination(workspace, window.location.search)
    } catch { return null }
  })
  const requestedTarget = new URLSearchParams(window.location.search).has('section')
  const returnHref = returnTarget ? lectureDestinationHref('/studio', returnTarget) : '/studio'
  const [frames, setFrames] = useState<Frame[]>([])
  const [cursor, setCursor] = useState(0)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const [dragged, setDragged] = useState('')
  const robot = cursor > 0 ? frames[cursor - 1] ?? START : START
  const active = cursor > 0 ? frames[cursor - 1]?.blockId : ''
  useEffect(() => {
    if (!running) return
    if (cursor >= frames.length) return
    const timer = window.setTimeout(() => {
      setCursor(cursor + 1)
      if (cursor + 1 >= frames.length) setRunning(false)
    }, speed)
    return () => window.clearTimeout(timer)
  }, [running, cursor, frames.length, speed])
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => { if (leavingAfterSave.current) return; event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  function replaceProgram(next:RobotBlock[],nextArena:ArenaId=arenaId){if(dirty&&!window.confirm('Replace the unsaved program? Download or save it first if you need it.'))return;setArenaId(nextArena);edit(next)}
  function clearTrace() { setRunning(false); setFrames([]); setCursor(0); setError('') }
  function edit(next: RobotBlock[]) { clearTrace(); setBlocks(next) }
  function add(kind: Command) {
    if (blocks.length >= 100) return
    edit([...blocks, { id: crypto.randomUUID(), kind, amount: commands.find(c => c.kind === kind)!.amount }])
  }
  function move(index: number, destination: number) {
    if (index < 0 || index >= blocks.length || destination < 0 || destination >= blocks.length || destination === index) return
    const next = [...blocks]
    const [item] = next.splice(index, 1)
    next.splice(destination, 0, item)
    edit(next)
  }
  function run(step = false) {
    try {
      const next = simulate(blocks, arena)
      setError(''); setFrames(next)
      if (step) { setRunning(false); setCursor(Math.min(cursor + 1, next.length)) }
      else { setCursor(0); setRunning(next.length > 0) }
    } catch (cause) { clearTrace(); setError(cause instanceof Error ? cause.message : 'Program invalid.') }
  }
  function downloadText(content: string, filename: string, mimeType: string) {
    const url = URL.createObjectURL(new Blob([content], { type: mimeType }))
    const a = document.createElement('a'); a.href = url; a.download = filename
    document.body.append(a)
    try { a.click() } finally { a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000) }
  }
  function download() { downloadText(serializeProgram(blocks, arenaId, customArena), 'robot-program.json', 'application/json') }
  function save() {
    try {
      const raw = saveProgram(localStorage, blocks, savedRaw, arenaId, customArena)
      setSavedRaw(raw); setBaseline(raw); setStorageNotice('Program saved in this browser.')
      return true
    } catch (cause) { setStorageNotice(cause instanceof Error ? cause.message : 'Save failed. Download your program instead.'); return false }
  }

  function saveAndReturn() {
    if (!returnTarget || running || initial.issue) return
    try {
      if (!blocks.length) throw new Error('Add at least one block before preparing a lecture snapshot.')
      simulate(blocks, arena)
      const workspace = loadWorkspace()
      summarizeWorkspace(workspace)
      if (!exactLectureDestination(workspace, window.location.search)) throw new Error('The original lecture section is unavailable. Save locally and choose a section in Studio.')
      if (!save()) return
      leavingAfterSave.current = true
      window.location.assign(lectureDestinationHref('/studio', returnTarget, true))
    } catch (cause) { setStorageNotice(cause instanceof Error ? cause.message : 'Could not prepare a lecture snapshot.') }
  }
  function downloadOriginal() {
    try {
      const raw = localStorage.getItem(PROGRAM_KEY)
      if (raw === null) throw new Error('No saved program text is available.')
      downloadText(raw, 'robot-program-recovery.txt', 'text/plain;charset=utf-8')
    } catch (cause) { setStorageNotice(cause instanceof Error ? cause.message : 'Could not read original data.') }
  }
  async function inspectImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    const request = ++importRequest.current
    setPending(null); setImportNotice(''); setReading(false)
    if (!file) return
    if (file.size > MAX_PROGRAM_BYTES) { setImportNotice('Choose a program file up to 128 KiB.'); return }
    setReading(true)
    try {
      const next = parseProgramDocument(await file.text())
      if (request === importRequest.current) setPending(next)
    } catch (cause) {
      if (request === importRequest.current) setImportNotice(cause instanceof Error ? cause.message : 'File unavailable.')
    } finally {
      if (request === importRequest.current) setReading(false)
    }
  }
  function cancelImport() { importRequest.current++; setPending(null); setReading(false); setImportNotice('') }

  const indents = blocks.reduce<{ depth: number; values: number[] }>((result, block) => {
    const depth = block.kind === 'end' ? Math.max(0, result.depth - 1) : result.depth
    return { depth: depth + (isGroup(block.kind) ? 1 : 0), values: [...result.values, Math.min(depth, 4)] }
  }, { depth: 0, values: [] }).values
  return <div className="robot-lab">
    <header className="lab-top"><strong>CODNBOTS <span>/ BLOCK LAB</span></strong><ApplicationNav current="lab" studioHref={returnHref}/></header>
    <main className="lab-main">
      <div className="lab-title"><div><p>EXPERIMENT 01 / GRID ROBOTICS</p><h1>Make it move<span>.</span></h1><p>Build a program with blocks, then run it in a safe virtual grid.</p></div><span className="lab-local">LOCAL SIMULATION · NO HARDWARE</span></div>
      {returnTarget ? <section className="lab-return-context" aria-label="Lecture connection"><div><strong>Building for: {returnTarget.lectureTitle}</strong><p>Section: {returnTarget.sectionTitle}. Save the program and preview its snapshot in this exact section.</p></div><button className="lab-secondary" type="button" disabled={running || !!initial.issue || !blocks.length} onClick={saveAndReturn}>Save &amp; preview in lecture <ArrowRight size={17} aria-hidden="true"/></button></section> : requestedTarget ? <p className="lab-return-context">Original lecture section unavailable. You can still save your program locally and choose a lecture in Studio.</p> : <p className="lab-return-context">Tip: open Block Lab from a lecture section to return directly to that section with a saved program snapshot.</p>}
      <section className="lab-mission-select" aria-labelledby="mission-title">
        <div className="lab-mission-head"><div><p>FIELD MISSIONS / SIMULATED CHALLENGES</p><h2 id="mission-title">Choose your arena.</h2></div><label>Mission arena<select aria-label="Mission arena" value={arenaId} disabled={running} onChange={e=>{clearTrace();setArenaId(getArena(e.target.value,customArena).id)}}>{arenas.map(a=><option key={a.id} value={a.id}>{a.title} — {a.difficulty}</option>)}{hasCustom&&<option value="custom">{customArena.title} — Teacher designed</option>}</select></label></div>
        <div className="lab-mission-cards">{arenas.map(a=><button key={a.id} type="button" disabled={running} aria-pressed={arenaId===a.id} onClick={()=>{clearTrace();setArenaId(a.id)}}><small>{a.difficulty} / {a.size}×{a.size}</small><strong>{a.title}</strong><span>{a.checkpoints.length ? a.checkpoints.length+' checkpoints' : 'Open practice'}</span></button>)}</div>
        <p><strong>Brief:</strong> {arena.brief} {arena.goal && 'Success requires all checkpoints scanned, final position at the green dock, and zero blocked moves.'}</p>
        <details><summary>Mission hint</summary><p>{arena.hint}</p></details><small>Changing arenas keeps your program but resets its trace. Save to retain the selected arena.</small>
        <button className="lab-secondary" type="button" disabled={running} onClick={()=>setDesigner(v=>!v)}>Design your own arena</button>
        {designer&&<ArenaDesigner initial={customArena} onCancel={()=>setDesigner(false)} onApply={next=>{clearTrace();setCustomArena(next);setHasCustom(true);setArenaId('custom');setDesigner(false)}}/>}
      </section>
      <div className="lab-columns">
        <section className="lab-palette" aria-label="Block palette"><h2>01 / Commands</h2><p>Choose a block to add it. Close every Repeat or If with End group.</p>
          {commands.map(c => <button key={c.kind} type="button" className={'lab-block lab-' + c.category.toLowerCase()} disabled={running || blocks.length >= 100} onClick={() => add(c.kind)}><span>{c.label}</span><b>+</b></button>)}
          <div className="lab-presets"><h3>Ready-made programs</h3><label>Program template<select aria-label="Program template" value={presetId} disabled={running} onChange={e=>setPresetId(e.target.value)}>{presets.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label><p>{presets.find(p=>p.id===presetId)?.description} Loading replaces the current blocks and arena; the saved copy is unchanged.</p><button className="lab-secondary" disabled={running} onClick={()=>{const p=presets.find(p=>p.id===presetId)!;replaceProgram(p.blocks(),p.arenaId)}}>Load template</button></div>
          <button className="lab-secondary" disabled={running} onClick={() => {replaceProgram(exampleProgram(),'practice')}}>Load square example</button>
          <button className="lab-secondary" disabled={running} onClick={() => replaceProgram([])}>Clear program</button>
        </section>
        <section className="lab-program" aria-label="Program blocks"><div className="lab-heading"><h2>02 / Program</h2><span>{blocks.length} blocks</span></div>
          <p>Drag to reorder, or use the arrow buttons. Movement, Repeat and While accept values 1–9. While rechecks the front cell before each bounded iteration.</p>
          {blocks.length === 0 && <p className="lab-empty">Add a command to begin.</p>}
          <ol className="lab-stack">{blocks.map((block, index) => {
            const inset = indents[index]
            const command = commands.find(c => c.kind === block.kind)!
            return <li key={block.id} style={{ marginLeft: inset * 12 }} className={'lab-block lab-' + command.category.toLowerCase() + (active === block.id ? ' lab-active' : '')}
              draggable={!running} onDragStart={event => { setDragged(block.id); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', block.id) }} onDragEnd={() => setDragged('')} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (!running && dragged) move(blocks.findIndex(b => b.id === dragged), index); setDragged('') }}>
              <span className="lab-block-label">{command.label}</span>
              {hasAmount(block.kind) && <input aria-label={'Value for block ' + (index + 1)} type="number" min={1} max={9} value={block.amount} disabled={running} onChange={event => edit(blocks.map(b => b.id === block.id ? { ...b, amount: Math.max(1, Math.min(9, Math.trunc(Number(event.target.value) || 1))) } : b))}/>}
              <div className="lab-order"><button type="button" aria-label={'Move block ' + (index + 1) + ' up'} disabled={running || index === 0} onClick={() => move(index, index - 1)}>↑</button><button type="button" aria-label={'Move block ' + (index + 1) + ' down'} disabled={running || index === blocks.length - 1} onClick={() => move(index, index + 1)}>↓</button><button type="button" aria-label={'Remove block ' + (index + 1)} disabled={running} onClick={() => edit(blocks.filter(b => b.id !== block.id))}>×</button></div>
            </li>
          })}</ol>
          <button className="lab-secondary" onClick={download}><Download size={15}/> Download program JSON</button>
          <div className="lab-files">
            <h3>Program files</h3>
            <p className="lab-file-state">{dirty ? 'Unsaved changes' : savedRaw !== null ? 'Matches local save' : 'Starter program — not saved yet'}</p>
            <button className="lab-secondary" disabled={running || !!initial.issue} onClick={save}>Save program locally</button>
            {storageNotice && <p className="lab-file-notice" aria-live="polite">{storageNotice}</p>}
            {initial.issue && <button className="lab-secondary" onClick={downloadOriginal}>Download original saved text</button>}
            <label className="lab-file-input">Open program JSON<input type="file" accept=".json,application/json" aria-label="Open program JSON" disabled={running} onChange={inspectImport}/></label>
            {reading && <p aria-live="polite">Checking file…</p>}
            {importNotice && <p role="alert" className="lab-error">{importNotice} Current program unchanged.</p>}
            {pending !== null && <div className="lab-import-preview" aria-label="Program import preview">
              <p>{pending.blocks.length} blocks ready to open in {getArena(pending.arenaId,pending.customArena).title}. This replaces only the current editor program; the saved copy stays unchanged until you save.</p>
              {dirty && <p>Unsaved edits will be replaced. Download them first if you need to keep them.</p>}
              <button className="lab-secondary" disabled={running} onClick={() => { setArenaId(pending.arenaId); if(pending.customArena){setCustomArena(pending.customArena);setHasCustom(true)}; edit(pending.blocks); cancelImport() }}>Open in editor</button>
              <button className="lab-secondary" onClick={cancelImport}>Cancel import</button>
            </div>}
            <p>One local saved program per browser. Program files are separate from lecture workspace backups. No server upload or physical robot control.</p>
          </div>
        </section>
        <section className="lab-simulator" aria-label="Robot simulator"><div className="lab-heading"><h2>03 / Test arena</h2><span>{GRID_SIZE} × {GRID_SIZE} CELLS</span></div>
          <svg viewBox="0 0 350 350" role="img" aria-label={'Robot at column ' + (robot.x + 1) + ', row ' + (robot.y + 1) + ', heading ' + ['north','east','south','west'][robot.heading]} className="lab-arena">
            <rect width="350" height="350" fill="#e8e7da"/>
            {Array.from({length: GRID_SIZE + 1}, (_, i) => <path key={i} d={'M' + i*cell + ' 0V350 M0 ' + i*cell + 'H350'} stroke="#b8bbae" strokeWidth="1"/>)}
            {OBSTACLES.map(([x,y]) => <rect key={x+','+y} x={x*cell+3} y={y*cell+3} width={cell-6} height={cell-6} fill="#292d26"/>)}
            {arena.goal && <rect x={arena.goal[0]*cell+3} y={arena.goal[1]*cell+3} width={cell-6} height={cell-6} fill="#c4d7ad" stroke="#536b60" strokeWidth="2"/>}
            {arena.checkpoints.map(([x,y],i)=><g key={i}><circle cx={(x+.5)*cell} cy={(y+.5)*cell} r={cell*.29} fill={robot.scanned.includes(i)?'#536b60':'#d9a24c'}/><text x={(x+.5)*cell} y={(y+.5)*cell+4} textAnchor="middle" fontSize="12" fill={robot.scanned.includes(i)?'white':'#292d26'}>{i+1}</text></g>)}
            <polyline points={[START, ...frames.slice(0,cursor)].map(s => ((s.x+.5)*cell)+','+((s.y+.5)*cell)).join(' ')} fill="none" stroke="#a83520" strokeWidth="3" strokeDasharray="5 4"/>
            <g transform={'translate('+((robot.x+.5)*cell)+' '+((robot.y+.5)*cell)+') rotate('+robot.heading*90+') scale('+cell/50+')'}><rect x="-18" y="-20" width="36" height="40" rx="5" fill="#52685a" stroke="#292d26" strokeWidth="2"/><rect x="-22" y="-14" width="6" height="27" rx="2" fill="#292d26"/><rect x="16" y="-14" width="6" height="27" rx="2" fill="#292d26"/><path d="M-10 -7L0 -17L10 -7Z" fill="#f7f4eb"/><circle cy="9" r="5" fill="#e6b36b"/></g>
          </svg>
          <div className="lab-controls"><button className="lab-run" disabled={running || !blocks.length} onClick={() => run()}><Play size={17}/> Run</button><button disabled={running || !blocks.length || (frames.length > 0 && cursor >= frames.length)} onClick={() => run(true)}>Step</button><button disabled={!running} onClick={() => setRunning(false)}><Square size={14}/> Stop</button><button onClick={clearTrace}><RotateCcw size={16}/> Reset</button></div>
          {error && <p role="alert" className="lab-error">{error}</p>}
          <p role="status" className="lab-status">{running ? 'Running · ' : ''}{cursor > 0 && cursor === frames.length ? 'Complete · ' : ''}{robot.message}</p>
          <p className="lab-position">Step {cursor} / {frames.length} · Cell ({robot.x+1}, {robot.y+1})</p>
          <label className="lab-speed">Playback speed<select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={640}>Slow</option><option value={320}>Normal</option><option value={100}>Fast</option></select></label>
          {arena.goal && <div className="lab-mission-result" aria-label="Mission progress"><strong>{cursor>0&&cursor===frames.length ? missionResult(arena,frames).success?'Mission complete':'Mission incomplete' : 'Mission progress'}</strong><p>{robot.scanned.length}/{arena.checkpoints.length} checkpoints scanned · {missionResult(arena,frames.slice(0,cursor)).blocked} blocked moves</p><p>Dock reached: {missionResult(arena,frames.slice(0,cursor)).atGoal?'Yes':'No'}</p></div>}
          <p>Dark cells are obstacles. Numbered circles are checkpoints; green square is the dock. Scan only while on a checkpoint. This is an idealized simulator, not a physical robot controller.</p>
        </section>
      </div>
    </main>
  </div>
}
