import type {WorkspaceState} from './domain'
import {summarizeWorkspace} from './workspace-overview'
export type ServerWorkspace={id:string;name:string;role:'owner'|'editor'|'viewer';revision:number;curriculum:WorkspaceState;draftMode?:'ai'|'demo'}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const jpeg=/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/
export class WorkspaceAccessError extends Error{
  readonly status:number
  constructor(message:string,status:number){super(message);this.status=status}
}
const messages:Record<number,string>={401:'Your session has expired. Return to account access.',403:'Your account cannot access this workspace.',404:'Workspace unavailable or access revoked.',409:'The server workspace changed. Download your edits before reopening it.',413:'The workspace is too large for this storage version.',400:'The server rejected the curriculum. Check names, text and JPEG size limits.'}
function failure(status:number){return new WorkspaceAccessError(messages[status]??'Server workspace unavailable. Keep a backup of your edits.',status)}
function endpoint(id:string){if(!uuid.test(id))throw failure(400);return '/api/workspaces/'+id+'/curriculum'}
export async function openServerWorkspace(id:string,signal:AbortSignal,request:typeof fetch=fetch):Promise<ServerWorkspace>{
  const path=endpoint(id)
  const account=await request('/api/account',{signal,credentials:'same-origin',cache:'no-store'})
  if(!account.ok)throw failure(account.status)
  const data=await account.json()
  const member=Array.isArray(data?.workspaces)?data.workspaces.find((w:Record<string,unknown>)=>w&&w.id===id&&typeof w.name==='string'&&typeof w.role==='string'&&['owner','editor','viewer'].includes(w.role)):null
  if(!member)throw failure(404)
  const response=await request(path,{signal,credentials:'same-origin',cache:'no-store'})
  if(!response.ok)throw failure(response.status)
  const snapshot=await response.json()
  if(!Number.isInteger(snapshot?.revision)||snapshot.revision<0||snapshot.revision>2147483647)throw failure(503)
  summarizeWorkspace(snapshot.curriculum)
  const c=snapshot.curriculum as WorkspaceState
  // Never render a server-provided external image URL or active SVG.
  const images=[...c.mediaAssets.map(a=>a.src),...c.grades.flatMap(g=>g.subjects.flatMap(s=>s.lectures.flatMap(l=>l.sections.flatMap(sec=>sec.blocks.filter(b=>b.type==='image'||b.type==='snippet').map(b=>b.src)))))]
  if(images.some(src=>typeof src!=='string'||src.length>1400000||!jpeg.test(src)))throw failure(503)
  return {id,name:member.name,role:member.role,revision:snapshot.revision,curriculum:c,...(data.workspaceDraftMode==='ai'||data.workspaceDraftMode==='demo'?{draftMode:data.workspaceDraftMode}:{})}
}
export async function saveServerWorkspace(id:string,revision:number,curriculum:WorkspaceState,request:typeof fetch=fetch):Promise<number>{
  if(!Number.isInteger(revision)||revision<0||revision>=2147483647)throw failure(400)
  const path=endpoint(id)
  const response=await request(path,{method:'PUT',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,curriculum})})
  if(!response.ok)throw failure(response.status)
  const data=await response.json()
  if(data?.revision!==revision+1)throw new Error('Save outcome unclear. Download your edits before reopening the workspace.')
  return data.revision
}
export function serverStudioHref(id:string){return '/server-studio?workspace='+encodeURIComponent(id)}
