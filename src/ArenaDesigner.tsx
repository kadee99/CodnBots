import { useState } from 'react'
import { defaultCustomArena,validateCustomArena,type CustomArena } from './robot-program'
type Tool='wall'|'checkpoint'|'start'|'dock'|'erase'
export function ArenaDesigner({initial,onApply,onCancel}:{initial:CustomArena;onApply:(arena:CustomArena)=>void;onCancel:()=>void}){
  const [draft,setDraft]=useState(initial)
  const [tool,setTool]=useState<Tool>('wall')
  const [error,setError]=useState('')
  const same=(p:readonly number[],x:number,y:number)=>p[0]===x&&p[1]===y
  function paint(x:number,y:number){
    setError('')
    const wall=draft.obstacles.some(p=>same(p,x,y)),checkpoint=draft.checkpoints.some(p=>same(p,x,y)),start=draft.start.x===x&&draft.start.y===y,dock=same(draft.goal,x,y)
    if((start||dock)&&tool!=='start'&&tool!=='dock'){setError('Move the start or dock using its own tool.');return}
    if((start&&tool==='dock')||(dock&&tool==='start')){setError('Start and dock must be different.');return}
    const obstacles=draft.obstacles.filter(p=>!same(p,x,y)),checkpoints=draft.checkpoints.filter(p=>!same(p,x,y))
    if(tool==='wall'&&!wall)obstacles.push([x,y])
    if(tool==='checkpoint'&&!checkpoint){if(checkpoints.length>=12){setError('Use at most 12 checkpoints.');return}checkpoints.push([x,y])}
    setDraft({...draft,obstacles,checkpoints,start:tool==='start'?{...draft.start,x,y}:draft.start,goal:tool==='dock'?[x,y]:draft.goal})
  }
  function apply(){try{validateCustomArena(draft);onApply(draft)}catch(cause){setError(cause instanceof Error?cause.message:'Invalid arena.')}}
  return <section className="arena-designer" aria-label="Arena designer">
    <div className="lab-heading"><h2>Design a mission</h2><button type="button" className="lab-secondary" onClick={onCancel}>Close designer</button></div>
    <p>Choose a tool, then click or keyboard-select a cell. Design is applied only when you choose Use this arena.</p>
    <div className="arena-fields"><label>Arena name<input value={draft.title} maxLength={60} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label>Grid size<select value={draft.size} onChange={e=>{const size=Number(e.target.value);setDraft({...defaultCustomArena(),title:draft.title,size,start:{x:1,y:size-2,heading:0},goal:[size-2,1]});setError('Grid resized; layout reset.')}}>{[6,7,8,9,10,11,12].map(n=><option key={n}>{n}</option>)}</select></label><label>Start heading<select value={draft.start.heading} onChange={e=>setDraft({...draft,start:{...draft.start,heading:Number(e.target.value)}})}>{['North','East','South','West'].map((n,i)=><option key={n} value={i}>{n}</option>)}</select></label></div>
    <div className="arena-tools">{([['wall','Obstacle'],['checkpoint','Checkpoint'],['start','Robot start'],['dock','Dock'],['erase','Erase']] as const).map(([id,name])=><button type="button" className="lab-secondary" key={id} aria-pressed={tool===id} onClick={()=>setTool(id)}>{name}</button>)}</div>
    <div className="arena-edit-grid" style={{gridTemplateColumns:'repeat('+draft.size+',minmax(0,1fr))'}}>{Array.from({length:draft.size*draft.size},(_,i)=>{
      const x=i%draft.size,y=Math.floor(i/draft.size),n=draft.checkpoints.findIndex(p=>same(p,x,y)),kind=draft.start.x===x&&draft.start.y===y?'start':same(draft.goal,x,y)?'dock':draft.obstacles.some(p=>same(p,x,y))?'wall':n>=0?'checkpoint':'empty'
      return <button type="button" key={i} className={'arena-cell arena-'+kind} aria-label={'Cell '+(x+1)+', '+(y+1)+' — '+kind} onClick={()=>paint(x,y)}>{kind==='start'?'R':kind==='dock'?'D':kind==='wall'?'×':n>=0?String(n+1):'·'}</button>
    })}</div>
    <p>R = start · D = dock · numbers = checkpoints · × = obstacle</p>
    {error&&<p role="alert" className="lab-error">{error}</p>}
    <button type="button" className="lab-secondary" onClick={apply}>Use this arena</button>
  </section>
}
