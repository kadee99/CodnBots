import {useRef,useState} from 'react'
import {inspectWorkspaceBackup,type BackupPreview} from './workspace-backup'
import type {WorkspaceState} from './domain'
import {serverStudioHref} from './server-workspace'
const MAX_BYTES=7000000
type ServerSnapshot={revision:number;curriculum:WorkspaceState}
type Preview={workspace:WorkspaceState;summary:BackupPreview}
export function WorkspaceTransfer({id,name,role}:{id:string;name:string;role:string}){
  const [snapshot,setSnapshot]=useState<ServerSnapshot|null>(null)
  const [preview,setPreview]=useState<Preview|null>(null)
  const [confirmed,setConfirmed]=useState(false)
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  const request=useRef(0)
  const url='/api/workspaces/'+encodeURIComponent(id)+'/curriculum'
  const canImport=role!=='viewer'&&snapshot?.revision===0&&snapshot.curriculum.grades.length===0&&snapshot.curriculum.mediaAssets.length===0
  async function refresh(){
    setBusy(true);setConfirmed(false);setMessage('')
    try{
      const response=await fetch(url,{credentials:'same-origin',cache:'no-store'})
      if(!response.ok)throw Error('Server curriculum unavailable.')
      const data=await response.json() as ServerSnapshot
      if(!Number.isInteger(data.revision)||data.revision<0||!Array.isArray(data.curriculum?.grades)||!Array.isArray(data.curriculum?.mediaAssets))throw Error('Invalid server response.')
      setSnapshot(data)
    }catch{setSnapshot(null);setMessage('Could not check the server curriculum.')}
    finally{setBusy(false)}
  }
  async function inspect(file:File|undefined){
    const seq=++request.current
    setPreview(null);setConfirmed(false);setMessage('')
    if(!file)return
    try{
      if(file.size>MAX_BYTES)throw Error('Choose a backup up to 7 MB.')
      const text=await file.text(),summary=inspectWorkspaceBackup(text)
      const data=JSON.parse(text)
      if(summary.externalOrUnsupportedVisuals)throw Error('Unsupported visuals found. Convert images to JPEG before migration.')
      const workspace=data.workspace as WorkspaceState
      const sources=[...workspace.mediaAssets.map(a=>a.src),...workspace.grades.flatMap(g=>g.subjects.flatMap(s=>s.lectures.flatMap(l=>l.sections.flatMap(sec=>sec.blocks.filter(b=>b.type==='image'||b.type==='snippet').map(b=>b.src)))))]
      if(sources.some(src=>!src?.startsWith('data:image/jpeg;base64,')))throw Error('This storage version accepts JPEG images only.')
      if(new TextEncoder().encode(JSON.stringify(workspace)).byteLength>MAX_BYTES)throw Error('Workspace exceeds the migration size limit.')
      if(seq===request.current)setPreview({workspace,summary})
    }catch(error){if(seq===request.current)setMessage(error instanceof Error?error.message:'Backup unavailable.')}
  }
  async function migrate(){
    if(!canImport||!preview||!confirmed||busy)return
    setBusy(true);setMessage('')
    try{
      const response=await fetch(url,{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:0,curriculum:preview.workspace})})
      if(response.status===409){setSnapshot(null);throw Error('Server data changed. Nothing was overwritten; check the workspace again.')}
      if(!response.ok){setSnapshot(null);throw Error('Import rejected or unavailable. Your local backup is unchanged; check the workspace again.')}
      const result=await response.json()
      if(result.revision!==1)throw Error('Import outcome unclear. Check the server workspace before retrying.')
      setSnapshot({revision:1,curriculum:preview.workspace});setPreview(null);setConfirmed(false)
      setMessage('Server confirmed the import at revision 1. Your local copy is unchanged.')
    }catch(error){setSnapshot(null);setConfirmed(false);setMessage(error instanceof Error?error.message:'Import outcome unclear. Check the server workspace.')}
    finally{setBusy(false)}
  }
  function download(){
    if(!snapshot)return
    const content=JSON.stringify({format:'codnbots-workspace-backup',schemaVersion:'1.0',exportedAt:new Date().toISOString(),source:'server-workspace',workspace:snapshot.curriculum},null,2)
    const href=URL.createObjectURL(new Blob([content],{type:'application/json'})),link=document.createElement('a')
    link.href=href;link.download='codnbots-server-workspace.json';document.body.append(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(href),1000)
  }
  return <section className="workspace-transfer" aria-label={'Transfer '+name}>
    <h3>{name}</h3><p>Server curriculum · {role}. The local editor remains separate.</p><a className="welcome-overview-link" href={serverStudioHref(id)}>{role==='viewer'?'View server lectures':'Open server Studio'}</a>
    <button type="button" className="account-retry" disabled={busy} onClick={()=>void refresh()}>Check server curriculum</button>
    {snapshot&&<><p>Revision {snapshot.revision} · {snapshot.curriculum.grades.length} grades · {snapshot.curriculum.mediaAssets.length} saved visuals</p><button type="button" className="account-retry" disabled={busy} onClick={download}>Download server backup</button></>}
    {canImport&&<div className="transfer-import"><p>Import is available only into a never-saved, empty workspace. Select a previously downloaded browser backup. No data is uploaded until you confirm.</p>
      <label>Choose workspace backup<input type="file" accept=".json,application/json" disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value='';void inspect(file)}}/></label>
      {preview&&<><p>Preview: {preview.summary.grades} grades, {preview.summary.lectures} lectures, {preview.summary.blocks} blocks, {preview.summary.visuals} saved visuals.</p><label><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/> Import this backup into {name}. Keep my local copy.</label><button type="button" className="account-retry" disabled={!confirmed||busy} onClick={()=>void migrate()}>Import confirmed backup</button></>}
    </div>}
    {message&&<p role="status">{message}</p>}
  </section>
}
