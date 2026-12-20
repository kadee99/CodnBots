import {afterEach,describe,it,expect,vi} from 'vitest'
import {createWorkspaceDraftService,buildStoredDraftContext} from './account-drafts.mjs'
import {createAccountApi} from './account-api.mjs'
import {createAppServer} from './app.mjs'
import {createGenerationLimiter} from './generation-limits.mjs'
import {createAccountRuntime} from './account-runtime.mjs'
const id='20000000-0000-4000-8000-000000000001',account='10000000-0000-4000-8000-000000000001',origin='https://example.test'
const payload={revision:3,gradeId:'g',subjectId:'s',lectureId:'l',sectionId:'sec',prompt:'Explain movement'}
const sec=(id,content)=>({id,title:id,blocks:[{type:'text',content},{type:'image',src:'data:SECRET_MEDIA',content:'SECRET_IMAGE'}]})
const lec=(id,content)=>({id,title:id,sections:[sec(id==='l'?'sec':id+'-section',content)]})
const curriculum={grades:[{id:'g',name:'Grade 7',ageRange:'12',learningScope:'Robotics',subjects:[{id:'s',name:'Robotics',description:'Motion',lectures:[lec('previous','EARLIER'),lec('l','TARGET_TEXT'),lec('future','FUTURE_SECRET')]},{id:'other',name:'Other',lectures:[lec('private','OTHER_SUBJECT_SECRET')]}]}],mediaAssets:[]}
const servers=[]
afterEach(async()=>{await Promise.all(servers.splice(0).map(s=>new Promise(resolve=>{s.close(resolve);s.closeAllConnections()})))})
async function fixture({role='editor',mode='demo',limiter,enabled=true}={}){
  const repo={resolveAccount:vi.fn(async()=>account),listWorkspaces:vi.fn(async()=>[{id,name:'Class',role}]),readCurriculum:vi.fn(async()=>({revision:3,curriculum}))}
  const verify=vi.fn(async()=>({issuer:'fixture',subject:'teacher'}))
  const generate=vi.fn(async()=>({content:'Teacher draft',mode}))
  const workspaceDrafts=enabled?createWorkspaceDraftService({generateDraft:generate,mode,limiter}):null
  const app=createAppServer({accountApi:createAccountApi({verifyIdentity:verify,repository:repo,origin,workspaceDrafts}),generateDraft:generate})
  await new Promise((resolve,reject)=>{app.once('error',reject);app.listen(0,'127.0.0.1',resolve)})
  servers.push(app)
  const url='http://127.0.0.1:'+app.address().port
  const post=(data=payload,site=origin,path='/api/workspaces/'+id+'/draft')=>fetch(url+path,{method:'POST',headers:{origin:site,'content-type':'application/json'},body:JSON.stringify(data)})
  return {repo,verify,generate,post,url}
}
describe('authorized server drafts',()=>{
  it('keeps a full teacher revision separate from the short prompt and trusted curriculum',async()=>{
    const {generate,post}=await fixture()
    const previousDraft='x'.repeat(19995)+'end'
    for(const invalid of [null,42,{},'  ','a'.repeat(20001)]){
      expect((await post({...payload,previousDraft:invalid})).status).toBe(400)
    }
    expect((await post({...payload,previousDraft,context:'forged'})).status).toBe(400)
    expect(generate).not.toHaveBeenCalled()
    expect((await post({...payload,previousDraft:' '+previousDraft+' '})).status).toBe(200)
    const request=generate.mock.calls[0][0]
    expect(request.prompt).toBe(payload.prompt)
    expect(request.context.endsWith(previousDraft)).toBe(true)
    expect(request.context).toContain('TARGET_TEXT')
    expect(request.context).not.toContain('SECRET')
    expect(request.context.length).toBeLessThanOrEqual(50000)
  })
  it('builds bounded context from stored selected and earlier text only',()=>{
    const context=buildStoredDraftContext(curriculum,payload)
    expect(context.context).toContain('TARGET_TEXT')
    expect(context.context).toContain('EARLIER')
    expect(context.context).not.toMatch(/SECRET/)
    expect(context.context.length).toBeLessThan(50000)
    expect(buildStoredDraftContext(curriculum,{...payload,sectionId:'wrong'})).toBeNull()
  })
  it('requires explicit enablement and disables public generation when account API configured',async()=>{
    const {post,generate,url}=await fixture({enabled:false})
    expect((await post()).status).toBe(503)
    expect((await post(payload,origin,'/api/generate')).status).toBe(403)
    expect(await(await fetch(url+'/api/account')).json()).not.toHaveProperty('workspaceDraftMode')
    expect(generate).not.toHaveBeenCalled()
  })
  it('rejects missing identity, cross-origin, viewer access, fabricated context and stale targets',async()=>{
    const {post,verify,repo,generate}=await fixture()
    verify.mockResolvedValueOnce(null)
    expect((await post()).status).toBe(401)
    expect((await post(payload,'https://evil.test')).status).toBe(403)
    expect((await post({...payload,context:'fabricated'})).status).toBe(400)
    repo.listWorkspaces.mockResolvedValueOnce([{id,role:'viewer'}])
    expect((await post()).status).toBe(404)
    expect((await post({...payload,revision:2})).status).toBe(409)
    expect((await post({...payload,sectionId:'wrong'})).status).toBe(404)
    expect(generate).not.toHaveBeenCalled()
  })
  it('returns reviewable draft at exact saved revision without writing curriculum',async()=>{
    const {post,generate,url}=await fixture()
    expect((await(await fetch(url+'/api/account')).json()).workspaceDraftMode).toBe('demo')
    expect(await(await post()).json()).toEqual({content:'Teacher draft',mode:'demo',revision:3})
    expect(generate).toHaveBeenCalledTimes(1)
    expect(generate.mock.calls[0][0].context).toContain('TARGET_TEXT')
  })
  it('withholds stale or revoked results and releases capacity after provider failure',async()=>{
    const {post,repo,generate}=await fixture({limiter:createGenerationLimiter({maxConcurrent:1})})
    repo.readCurriculum.mockResolvedValueOnce({revision:3,curriculum}).mockResolvedValueOnce({revision:4,curriculum})
    expect((await post()).status).toBe(409)
    generate.mockImplementationOnce(async()=>{repo.listWorkspaces.mockResolvedValueOnce([]);return {content:'secret draft',mode:'demo'}})
    expect((await post()).status).toBe(404)
    generate.mockRejectedValueOnce(Error('private error'))
    const failed=await post()
    expect(failed.status).toBe(502)
    expect(await failed.text()).not.toContain('private error')
    expect((await post()).status).toBe(200)
  })
  it('enforces generation budget and configured provider mode',async()=>{
    const {post,generate}=await fixture({limiter:createGenerationLimiter({maxRequests:1})})
    generate.mockResolvedValueOnce({content:'Wrong mode',mode:'ai'})
    expect((await post()).status).toBe(502)
    const next=await post()
    expect(next.status).toBe(429)
    expect(next.headers.get('retry-after')).toBeTruthy()
  })
  it('composes session and repository adapters without issuing a browser identity',()=>{
    const runtime=createAccountRuntime({query:vi.fn(),origin})
    expect(typeof runtime.accountApi).toBe('function')
    expect(typeof runtime.sessionService.issueAfterVerifiedIdentity).toBe('function')
    expect(()=>createAccountRuntime({query:vi.fn(),origin,drafting:{mode:'ai'}})).toThrow('configured')
  })
})
