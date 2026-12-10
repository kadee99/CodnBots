import {validateCurriculumWrite} from './curriculum-validation.mjs'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function validateDocumentWrite(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) ||
      Object.keys(payload).length !== 2 ||
      !Number.isInteger(payload.revision) || payload.revision < 0 || payload.revision >= 2147483647) return null
  const d = payload.document
  if (!d || typeof d !== 'object' || Array.isArray(d) ||
      Object.keys(d).length !== 2 || typeof d.title !== 'string' ||
      typeof d.notes !== 'string' || d.title.length > 160 ||
      d.notes.length > 100000 || Buffer.byteLength(JSON.stringify(d)) > 524288) return null
  return { revision: payload.revision, document: { title: d.title, notes: d.notes } }
}

// No browser-provided account ID, role, or identity headers are trusted.
// verifyIdentity must validate a real provider credential/session before
// returning {issuer,subject}. Without it the account API is unavailable.
export function createAccountApi({ verifyIdentity, repository, origin, logoutSession = null, workspaceDrafts = null } = {}) {
  if (typeof verifyIdentity !== 'function' || !repository || !origin) throw new TypeError('Verified identity, repository and origin required.')
  const parsedOrigin = new URL(origin)
  if (parsedOrigin.origin !== origin || !['https:', 'http:'].includes(parsedOrigin.protocol) ||
      (parsedOrigin.protocol === 'http:' && !['localhost','127.0.0.1','[::1]'].includes(parsedOrigin.hostname))) throw new TypeError('Use an exact HTTPS application origin (HTTP only for loopback).')
  return async ({ request, pathname, readJson, sendJson }) => {
    const accountRoute = pathname === '/api/account'
    const logoutRoute = pathname === '/api/account/logout'
    const match = /^\/api\/workspaces\/([^/]+)\/(document|curriculum|draft)$/.exec(pathname)
    if (!accountRoute && !match && !logoutRoute) return false
    if(logoutRoute){
      if(request.method!=='POST'){sendJson(405,{error:'Method not allowed.'});return true}
      if(request.headers.origin!==origin){sendJson(403,{error:'Same-origin request required.'});return true}
      if(typeof logoutSession!=='function'){sendJson(503,{error:'Session service unavailable.'});return true}
      try{const cookie=await logoutSession(request);sendJson(200,{signedOut:true},{'Set-Cookie':cookie})}
      catch{sendJson(503,{error:'Could not revoke session. Try again.'})}
      return true
    }
    const draftRoute=match?.[2]==='draft'
    if (accountRoute ? request.method !== 'GET' : draftRoute ? request.method !== 'POST' : !['GET', 'PUT'].includes(request.method)) {
      sendJson(405, {error:'Method not allowed.'}); return true
    }
    if (match && !UUID.test(match[1])) { sendJson(400,{error:'Invalid workspace identifier.'});return true }
    if ((request.method === 'PUT'||draftRoute) && (request.headers.origin !== origin || request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json')) {
      sendJson(403,{error:'Same-origin JSON request required.'});return true
    }
    try {
      const identity = await verifyIdentity(request)
      if (!identity || typeof identity.issuer !== 'string' || !identity.issuer || identity.issuer.length > 512 ||
          typeof identity.subject !== 'string' || !identity.subject || identity.subject.length > 512) {
        sendJson(401,{error:'Authentication required.'});return true
      }
      const accountId = await repository.resolveAccount({issuer:identity.issuer,subject:identity.subject})
      if (!UUID.test(accountId ?? '')) {sendJson(403,{error:'Account unavailable.'});return true}
      if (accountRoute) {
        const workspaces = await repository.listWorkspaces(accountId)
        sendJson(200,{workspaces:workspaces.map(({id,name,role})=>({id,name,role})),...(workspaceDrafts?{workspaceDraftMode:workspaceDrafts.mode}:{})});return true
      }
      const workspaceId=match[1]
      if(draftRoute){
        if(!workspaceDrafts){sendJson(503,{error:'Server drafting is not configured.'});return true}
        const result=await workspaceDrafts.run({repository,accountId,workspaceId,payload:await readJson(),stillAuthenticated:async()=>{
          const current=await verifyIdentity(request)
          return current?.issuer===identity.issuer&&current?.subject===identity.subject&&await repository.resolveAccount(current)===accountId
        }})
        sendJson(result.status,result.payload,result.headers);return true
      }
      const curriculumRoute=match[2]==='curriculum'
      if(curriculumRoute){
        if(request.method==='GET'){
          const record=await repository.readCurriculum(accountId,workspaceId)
          if(!record)sendJson(404,{error:'Workspace curriculum unavailable.'})
          else sendJson(200,{revision:record.revision,curriculum:record.curriculum})
          return true
        }
        const payload=validateCurriculumWrite(await readJson())
        if(!payload){sendJson(400,{error:'Invalid curriculum. Only bounded JPEG visuals, supported blocks and valid identifiers are accepted.'});return true}
        const result=await repository.writeCurriculum(accountId,workspaceId,payload.revision,payload.curriculum)
        if(result?.status==='saved')sendJson(200,{revision:result.revision})
        else if(result?.status==='denied')sendJson(404,{error:'Workspace curriculum unavailable.'})
        else if(result?.status==='conflict')sendJson(409,{error:'Curriculum changed. Reload before saving.'})
        else sendJson(503,{error:'Account storage unavailable.'})
        return true
      }
      if (request.method === 'GET') {
        const record=await repository.readDocument(accountId,workspaceId)
        if(!record)sendJson(404,{error:'Workspace document unavailable.'})
        else sendJson(200,{revision:record.revision,document:record.document,updatedAt:record.updated_at})
        return true
      }
      const payload=validateDocumentWrite(await readJson())
      if(!payload){sendJson(400,{error:'Invalid versioned document.'});return true}
      const saved=await repository.writeDocument(accountId,workspaceId,payload.revision,payload.document)
      if(saved?.status==='saved')sendJson(200,{revision:saved.revision})
      else if(saved?.status==='denied')sendJson(404,{error:'Workspace document unavailable.'})
      else if(saved?.status==='conflict')sendJson(409,{error:'Document changed. Reload before saving.'})
      else sendJson(503,{error:'Account storage unavailable.'})
      return true
    } catch(error) {
      if(error?.name==='ApiRequestError')sendJson(error.statusCode,{error:error.message})
      else sendJson(503,{error:'Account service unavailable.'})
      return true
    }
  }
}
