import {useEffect,useState} from 'react'
import App from './App'
import {openServerWorkspace,type ServerWorkspace} from './server-workspace'
import './account-page.css'
function Reader({workspace}:{workspace:ServerWorkspace}){
  const [selected,setSelected]=useState(0)
  const lectures=workspace.curriculum.grades.flatMap(g=>g.subjects.flatMap(s=>s.lectures.map(l=>({grade:g.name,subject:s.name,lecture:l}))))
  const current=lectures[selected]
  return <main className="server-entry"><a href="/account">Back to account</a><p>SERVER WORKSPACE · READ ONLY</p><h1>{workspace.name}</h1><p>Revision {workspace.revision}. You have viewer access, so editing is unavailable.</p>{lectures.length?<><label>Lecture<select value={selected} onChange={e=>setSelected(Number(e.target.value))}>{lectures.map(({grade,subject,lecture},i)=><option key={i} value={i}>{grade} / {subject} / {lecture.title}</option>)}</select></label><article className="server-reader"><h2>{current.lecture.title}</h2>{current.lecture.sections.map(s=><section key={s.id}><h3>{s.title}</h3>{s.blocks.map(b=>b.type==='heading'?<h4 key={b.id}>{b.content}</h4>:b.type==='divider'?<hr key={b.id}/>:b.type==='spacer'?<div key={b.id} className="reader-space"/>:b.type==='image'||b.type==='snippet'?<figure key={b.id}><img src={b.src} alt={b.caption||'Lecture visual'}/>{b.caption&&<figcaption>{b.caption}</figcaption>}</figure>:<p key={b.id}>{b.content}</p>)}</section>)}</article></>:<p>No lectures are available in this workspace.</p>}</main>
}
export function ServerStudio(){
  const [id]=useState(()=>new URLSearchParams(window.location.search).get('workspace')??'')
  const [state,setState]=useState<{kind:'loading'}|{kind:'error';message:string}|{kind:'ready';workspace:ServerWorkspace}>({kind:'loading'})
  const [attempt,setAttempt]=useState(0)
  useEffect(()=>{
    const controller=new AbortController()
    openServerWorkspace(id,controller.signal).then(workspace=>{if(!controller.signal.aborted)setState({kind:'ready',workspace})}).catch(error=>{if(!controller.signal.aborted)setState({kind:'error',message:error instanceof Error?error.message:'Workspace unavailable.'})})
    return ()=>controller.abort()
  },[id,attempt])
  if(state.kind==='ready')return state.workspace.role==='viewer'?<Reader workspace={state.workspace}/>:<App key={id} serverWorkspace={state.workspace}/>
  return <main className="server-entry"><a href="/account">Back to account</a><h1>Server Studio</h1>{state.kind==='loading'?<p role="status">Checking session and workspace access…</p>:<><p role="alert">{state.message}</p><p>No local workspace has been opened or uploaded.</p><button className="account-retry" type="button" onClick={()=>{setState({kind:'loading'});setAttempt(n=>n+1)}}>Check again</button></>}</main>
}
